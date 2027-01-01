import json
import os
import re
import signal
import socket
import struct
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "qa" / "v5"
OUT_DIR.mkdir(parents=True, exist_ok=True)

PORT = 4189
BASE_URL = f"http://127.0.0.1:{PORT}"

ROUTES = [
    "/",
    "/compatibility",
    "/karmic-tail",
    "/child-matrix",
    "/arcana",
    "/arcana/8",
    "/sample-report",
    "/methodology",
    "/legal",
]

WEBGL_WARN_RX = re.compile(
    r"webgl|swiftshader|readpixels|performance caveat|software webgl|fallback.*webgl|gpu stall",
    re.IGNORECASE,
)


def is_port_open(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.3)
        return s.connect_ex(("127.0.0.1", port)) == 0


def start_vite_preview() -> subprocess.Popen:
    cmd = (
        ["npx.cmd", "vite", "preview", "--port", str(PORT), "--strictPort", "--host", "127.0.0.1"]
        if os.name == "nt"
        else ["npx", "vite", "preview", "--port", str(PORT), "--strictPort", "--host", "127.0.0.1"]
    )
    proc = subprocess.Popen(
        cmd,
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if os.name == "nt" else 0,
    )
    deadline = time.time() + 25.0
    while time.time() < deadline:
        if proc.poll() is not None:
            out, err = proc.communicate(timeout=2)
            raise RuntimeError(
                f"vite preview exited prematurely ({proc.returncode}):\n{out.decode(errors='ignore')}\n{err.decode(errors='ignore')}"
            )
        try:
            with urllib.request.urlopen(f"{BASE_URL}/", timeout=1.0) as resp:
                if resp.status == 200:
                    return proc
        except Exception:
            time.sleep(0.25)
    kill_process_tree(proc)
    raise RuntimeError(f"Timed out waiting for vite preview on port {PORT}")


def kill_process_tree(proc: subprocess.Popen | None):
    if proc is None:
        return
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                capture_output=True,
                timeout=10,
            )
        else:
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass
    try:
        proc.wait(timeout=5)
    except Exception:
        pass


def read_png_dimensions(path: Path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Invalid PNG header: {path}")
    w, h = struct.unpack(">II", data[16:24])
    return w, h, len(data)


def count_pdf_pages(path: Path) -> int:
    try:
        from pypdf import PdfReader
        return len(PdfReader(str(path)).pages)
    except Exception:
        data = path.read_bytes()
        return len(re.findall(rb"/Type\s*/Page(?!s)\b", data))


def attach_telemetry(page, sink: dict, tag: str):
    def on_console(msg):
        text = msg.text
        mtype = msg.type
        entry = {"tag": tag, "type": mtype, "text": text, "url": page.url}
        if mtype == "error":
            sink["console_errors"].append(entry)
        elif mtype == "warning":
            sink["console_warnings"].append(entry)
        if WEBGL_WARN_RX.search(text):
            sink["webgl_warnings"].append(entry)

    def on_pageerror(err):
        sink["page_errors"].append({"tag": tag, "error": str(err), "url": page.url})

    def on_response(resp):
        if resp.status >= 400:
            sink["failed_requests"].append(
                {"tag": tag, "status": resp.status, "url": resp.url, "page": page.url}
            )

    def on_requestfailed(req):
        failure = req.failure or ""
        if "ERR_ABORTED" in str(failure):
            return
        sink["failed_requests"].append(
            {"tag": tag, "status": "FAILED", "failure": str(failure), "url": req.url, "page": page.url}
        )

    page.on("console", on_console)
    page.on("pageerror", on_pageerror)
    page.on("response", on_response)
    page.on("requestfailed", on_requestfailed)


def settle(page, ms: int = 400):
    try:
        page.evaluate("async () => { try { await document.fonts.ready; } catch {} }")
    except Exception:
        pass
    page.wait_for_timeout(ms)


def audit_route_seo_and_layout(page, route: str, is_desktop: bool):
    return page.evaluate(
        """({ route, isDesktop }) => {
        const vw = window.innerWidth;
        const scrollW = document.documentElement.scrollWidth;
        const overflow = scrollW > vw + 1;
        const overflowPx = Math.max(0, scrollW - vw);

        const title = (document.title || '').trim();
        const descEl = document.querySelector('meta[name="description"]');
        const description = descEl ? (descEl.getAttribute('content') || '').trim() : '';
        const canonEl = document.querySelector('link[rel="canonical"]');
        const canonical = canonEl ? (canonEl.getAttribute('href') || '').trim() : '';

        const jsonLdEl = document.getElementById('ap-route-jsonld');
        let jsonLdValid = false;
        let jsonLdTypes = [];
        let jsonLdError = null;
        if (jsonLdEl && jsonLdEl.textContent) {
            try {
                const parsed = JSON.parse(jsonLdEl.textContent);
                const items = Array.isArray(parsed)
                    ? parsed
                    : Array.isArray(parsed['@graph'])
                        ? parsed['@graph']
                        : [parsed];
                jsonLdValid = items.length > 0 && items.every(x => x && typeof x === 'object' && x['@type']);
                jsonLdTypes = items.map(x => x['@type']);
            } catch (e) {
                jsonLdError = String(e);
            }
        } else {
            jsonLdError = 'missing #ap-route-jsonld';
        }

        const imgs = Array.from(document.querySelectorAll('img')).filter(img => {
            const st = getComputedStyle(img);
            return st.display !== 'none' && st.visibility !== 'hidden';
        });
        const brokenImages = imgs
            .filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => ({ src: img.getAttribute('src'), alt: img.getAttribute('alt') }));

        const nativeSelects = document.querySelectorAll('select').length;
        const bodyText = document.body ? document.body.innerText : '';
        const hasMiddleDot = bodyText.includes('\\u00b7');

        const bannedHits = [];
        for (const [k, rx] of [
            ['paddle', /\\bpaddle\\b/i],
            ['lemonsqueezy', /lemon\\s*squeezy|lemonsqueezy/i],
            ['price_499', /\\$4\\.99/],
            ['no_refund', /\\bno[\\s-]refund/i],
        ]) {
            if (rx.test(bodyText)) bannedHits.push(k);
        }

        // Header nav single-line check on desktop
        let headerNavWrap = [];
        let headerNavBoxes = [];
        if (isDesktop) {
            const header = document.querySelector('header');
            const hRect = header ? header.getBoundingClientRect() : null;
            const links = Array.from(document.querySelectorAll('header nav.ap-nav a')).filter(el => {
                const st = getComputedStyle(el);
                return st.display !== 'none' && el.getBoundingClientRect().width > 0;
            });
            for (const a of links) {
                const r = a.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(a);
                const lineRects = Array.from(range.getClientRects()).filter(lr => lr.width > 1 && lr.height > 1);
                const distinctLines = [];
                for (const lr of lineRects) {
                    if (!distinctLines.some(y => Math.abs(y - lr.top) < 6)) {
                        distinctLines.push(lr.top);
                    }
                }
                const info = {
                    text: a.textContent.trim(),
                    width: Math.round(r.width),
                    height: Math.round(r.height),
                    top: Math.round(r.top),
                    lines: distinctLines.length,
                    clipped: hRect ? (r.right > hRect.right + 1 || r.left < hRect.left - 1) : false,
                };
                headerNavBoxes.push(info);
                if (distinctLines.length > 1 || r.height > 44 || info.clipped) {
                    headerNavWrap.push(info);
                }
            }
            if (headerNavBoxes.length > 1) {
                const baseTop = headerNavBoxes[0].top;
                for (const b of headerNavBoxes) {
                    if (Math.abs(b.top - baseTop) > 6 && !headerNavWrap.includes(b)) {
                        headerNavWrap.push({ ...b, reason: 'misaligned_row' });
                    }
                }
            }
        }

        // Check overflow culprits if overflow detected
        const overflowCulprits = [];
        if (overflow) {
            for (const el of Array.from(document.querySelectorAll('body *'))) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0 && r.right > vw + 1) {
                    overflowCulprits.push({
                        tag: el.tagName.toLowerCase(),
                        cls: typeof el.className === 'string' ? el.className.slice(0, 80) : '',
                        right: Math.round(r.right),
                        width: Math.round(r.width),
                    });
                    if (overflowCulprits.length >= 8) break;
                }
            }
        }

        return {
            route,
            viewportWidth: vw,
            scrollWidth: scrollW,
            overflow,
            overflowPx,
            overflowCulprits,
            title,
            description,
            canonical,
            jsonLdValid,
            jsonLdTypes,
            jsonLdError,
            brokenImageCount: brokenImages.length,
            brokenImages,
            nativeSelects,
            hasMiddleDot,
            bannedHits,
            headerNavWrap,
            headerNavCount: headerNavBoxes.length,
        };
    }""",
        {"route": route, "isDesktop": is_desktop},
    )


def audit_orrery_geometry(page):
    return page.evaluate(
        """() => {
        const svg = document.querySelector('svg.ap-orrery-svg');
        if (!svg) return { found: false };
        const svgRect = svg.getBoundingClientRect();

        const ancestralNodes = Array.from(svg.querySelectorAll('g.ap-orrery-ancestral-node')).map(g => {
            const st = getComputedStyle(g);
            const txt = g.querySelector('text');
            const circles = Array.from(g.querySelectorAll('circle'));
            // Find the visible dome circle (non-transparent fill, non-dashed)
            const dome = circles.find(c => {
                const fill = c.getAttribute('fill') || '';
                return fill !== 'transparent' && fill !== 'none';
            }) || circles[circles.length - 1];
            const dr = dome ? dome.getBoundingClientRect() : g.getBoundingClientRect();
            return {
                label: g.getAttribute('aria-label') || '',
                text: txt ? txt.textContent.trim() : '',
                opacity: parseFloat(st.opacity || g.getAttribute('opacity') || '1'),
                cx: dr.left + dr.width / 2,
                cy: dr.top + dr.height / 2,
                r: dr.width / 2,
                rect: { left: dr.left, right: dr.right, top: dr.top, bottom: dr.bottom },
            };
        });

        const allNodes = Array.from(svg.querySelectorAll('g.ap-orrery-node, g.ap-orrery-ancestral-node')).map(g => {
            const txt = g.querySelector('text');
            const circles = Array.from(g.querySelectorAll('circle'));
            // Use the bezel circle (largest filled non-transparent circle) for collision check
            const filled = circles
                .filter(c => {
                    const fill = c.getAttribute('fill') || '';
                    return fill !== 'transparent' && fill !== 'none';
                })
                .map(c => c.getBoundingClientRect())
                .sort((a, b) => b.width - a.width);
            const r = filled[0] || g.getBoundingClientRect();
            const tr = txt ? txt.getBoundingClientRect() : null;
            return {
                cls: g.getAttribute('class') || '',
                label: g.getAttribute('aria-label') || '',
                text: txt ? txt.textContent.trim() : '',
                cx: r.left + r.width / 2,
                cy: r.top + r.height / 2,
                radius: r.width / 2,
                textRect: tr ? { left: tr.left, right: tr.right, top: tr.top, bottom: tr.bottom } : null,
            };
        });

        const circleOverlaps = [];
        for (let i = 0; i < allNodes.length; i++) {
            for (let j = i + 1; j < allNodes.length; j++) {
                const a = allNodes[i], b = allNodes[j];
                const dist = Math.hypot(a.cx - b.cx, a.cy - b.cy);
                const minDist = a.radius + b.radius - 1.5; // 1.5px subpixel tolerance
                if (dist < minDist) {
                    circleOverlaps.push({
                        a: `${a.text} (${a.label.slice(0, 30)})`,
                        b: `${b.text} (${b.label.slice(0, 30)})`,
                        dist: Number(dist.toFixed(1)),
                        sumR: Number((a.radius + b.radius).toFixed(1)),
                    });
                }
            }
        }

        // All visible text elements in svg
        const allTexts = Array.from(svg.querySelectorAll('text')).map(el => {
            const st = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            const parentG = el.closest('g.ap-orrery-node, g.ap-orrery-ancestral-node');
            return {
                text: el.textContent.trim(),
                left: r.left,
                right: r.right,
                top: r.top,
                bottom: r.bottom,
                width: r.width,
                height: r.height,
                opacity: parseFloat(st.opacity || '1'),
                ownerLabel: parentG ? (parentG.getAttribute('aria-label') || '') : null,
            };
        }).filter(t => t.width > 0 && t.height > 0 && t.opacity > 0.05);

        const textOverlaps = [];
        for (let i = 0; i < allTexts.length; i++) {
            for (let j = i + 1; j < allTexts.length; j++) {
                const a = allTexts[i], b = allTexts[j];
                const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                if (ox > 1.5 && oy > 1.5) {
                    textOverlaps.push({
                        a: a.text,
                        b: b.text,
                        ox: Number(ox.toFixed(1)),
                        oy: Number(oy.toFixed(1)),
                    });
                }
            }
        }

        // Check non-node texts overlapping node circles (or node text overlapping foreign circle)
        const textCircleOverlaps = [];
        for (const t of allTexts) {
            for (const n of allNodes) {
                if (t.ownerLabel && t.ownerLabel === n.label) continue;
                const nearestX = Math.max(t.left, Math.min(n.cx, t.right));
                const nearestY = Math.max(t.top, Math.min(n.cy, t.bottom));
                const d = Math.hypot(n.cx - nearestX, n.cy - nearestY);
                if (d < n.radius - 1.5) {
                    textCircleOverlaps.push({
                        text: t.text,
                        node: `${n.text} (${n.label.slice(0, 28)})`,
                        penetration: Number((n.radius - d).toFixed(1)),
                    });
                }
            }
        }

        return {
            found: true,
            svgSize: { w: Math.round(svgRect.width), h: Math.round(svgRect.height) },
            ancestralNodeCount: ancestralNodes.length,
            ancestralNodesVisible: ancestralNodes.filter(n => n.opacity > 0.5).length,
            totalRenderedNodes: allNodes.length,
            circleOverlaps,
            textOverlaps,
            textCircleOverlaps,
        };
    }"""
    )


def audit_mobile_touch_targets(page, scope_selector: str, scope_label: str):
    return page.evaluate(
        """({ selector, label }) => {
        const root = selector ? document.querySelector(selector) : document.body;
        if (!root) return { label, found: false, total: 0, tinyCount: 0, sub36Count: 0, sub40Count: 0, tinyTargets: [], sub36Targets: [], sub40Targets: [] };

        const candidates = Array.from(
            root.querySelectorAll('button, a[href], [role="tab"], [role="switch"], [role="radio"], [role="checkbox"]')
        );

        const tinyTargets = [];
        const sub36Targets = [];
        const sub40Targets = [];
        let checked = 0;

        for (const el of candidates) {
            // Skip invisible, skip-link, or SVG internal elements
            if (el.closest('svg')) continue;
            if (el.classList.contains('skip-link')) continue;
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity || '1') === 0) continue;
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) continue;
            // Skip elements clipped outside hidden parent (e.g. closed mobile nav drawer)
            if (el.closest('.ap-mobile-nav:not(.is-open)')) continue;

            checked += 1;
            const w = Number(r.width.toFixed(1));
            const h = Number(r.height.toFixed(1));
            const minDim = Math.min(w, h);
            const info = {
                tag: el.tagName.toLowerCase(),
                cls: typeof el.className === 'string' ? el.className.slice(0, 70) : '',
                text: (el.getAttribute('aria-label') || el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60),
                w,
                h,
                minDim,
            };
            if (minDim < 28) tinyTargets.push(info);
            if (minDim < 36) sub36Targets.push(info);
            if (minDim < 40) sub40Targets.push(info);
        }

        return {
            label,
            found: true,
            total: checked,
            tinyCount: tinyTargets.length,
            sub36Count: sub36Targets.length,
            sub40Count: sub40Targets.length,
            tinyTargets,
            sub36Targets,
            sub40Targets,
        };
    }""",
        {"selector": scope_selector, "label": scope_label},
    )


def main():
    report = {
        "telemetry": {
            "console_errors": [],
            "console_warnings": [],
            "webgl_warnings": [],
            "page_errors": [],
            "failed_requests": [],
        },
        "routes_desktop": [],
        "routes_mobile": [],
        "seo_summary": {},
        "desktop_flows": {},
        "mobile_flows": {},
        "screenshots": [],
    }

    proc = None
    try:
        proc = start_vite_preview()
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # ================================================================
            # 1. ALL 9 ROUTES SEO & LAYOUT SWEEP — DESKTOP (1440x900)
            # ================================================================
            ctx_sweep = browser.new_context(viewport={"width": 1440, "height": 900})
            page_sweep = ctx_sweep.new_page()
            attach_telemetry(page_sweep, report["telemetry"], "desktop_sweep")

            # Also verify og-cover.svg loads 200
            og_resp = page_sweep.request.get(f"{BASE_URL}/og-cover.svg")
            report["seo_summary"]["og_cover_status"] = og_resp.status

            for route in ROUTES:
                page_sweep.goto(f"{BASE_URL}{route}", wait_until="networkidle")
                settle(page_sweep, 350)
                metrics = audit_route_seo_and_layout(page_sweep, route, is_desktop=True)
                expected_canon = f"https://arcanapair.com{route}"
                metrics["canonicalExact"] = metrics["canonical"] == expected_canon
                report["routes_desktop"].append(metrics)

            titles = [r["title"] for r in report["routes_desktop"]]
            descs = [r["description"] for r in report["routes_desktop"]]
            report["seo_summary"]["unique_titles"] = len(set(titles)) == len(ROUTES) and all(titles)
            report["seo_summary"]["unique_descriptions"] = len(set(descs)) == len(ROUTES) and all(descs)
            report["seo_summary"]["all_canonicals_exact"] = all(r["canonicalExact"] for r in report["routes_desktop"])
            report["seo_summary"]["all_jsonld_valid"] = all(r["jsonLdValid"] for r in report["routes_desktop"])
            report["seo_summary"]["all_header_no_wrap"] = all(len(r["headerNavWrap"]) == 0 for r in report["routes_desktop"])
            ctx_sweep.close()

            # ================================================================
            # 2. DESKTOP 1440x900 DEEP INTERACTIVE FLOWS
            # ================================================================
            ctx = browser.new_context(
                viewport={"width": 1440, "height": 900},
                accept_downloads=True,
                permissions=["clipboard-read", "clipboard-write"],
            )
            page = ctx.new_page()
            page.set_default_timeout(12000)
            attach_telemetry(page, report["telemetry"], "desktop_deep")

            # 2.1 HomePage Hero + Whole-Date Paste + Solo-to-Pair Bridge + Ancestral Zone
            page.goto(f"{BASE_URL}/", wait_until="networkidle")
            settle(page, 600)

            hero_path = OUT_DIR / "desktop_home_hero.png"
            page.screenshot(path=str(hero_path), full_page=False)
            report["screenshots"].append(str(hero_path))

            # Verify WebGL2 fallback status on desktop headless (no WebGL warnings expected!)
            canvas_info = page.evaluate(
                """() => Array.from(document.querySelectorAll('.ap-hero-canvas-layer canvas')).map(c => ({
                    w: c.width, h: c.height, display: getComputedStyle(c).display
                }))"""
            )

            # Paste 1994-09-23 into CommandDock day input
            day_input = page.locator(".ap-command-dock input.ap-dock-num-input.is-day")
            day_input.click()
            page.evaluate(
                """() => {
                const el = document.querySelector('.ap-command-dock input.ap-dock-num-input.is-day');
                const dt = new DataTransfer();
                dt.setData('text/plain', '1994-09-23');
                const evt = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
                el.dispatchEvent(evt);
            }"""
            )
            settle(page, 450)

            dock_vals = page.evaluate(
                """() => {
                const dayEl = document.querySelector('.ap-command-dock input.ap-dock-num-input.is-day');
                const monthEl = document.querySelector('.ap-command-dock input.ap-dock-month-input');
                const yearEl = document.querySelector('.ap-command-dock input.ap-dock-num-input.is-year');
                const subEl = document.querySelector('.ap-hero-subcaption');
                const bridgeEl = document.querySelector('.ap-solo-pair-bridge');
                return {
                    day: dayEl ? dayEl.value : '',
                    month: monthEl ? monthEl.value : '',
                    monthClientW: monthEl ? monthEl.clientWidth : 0,
                    monthScrollW: monthEl ? monthEl.scrollWidth : 0,
                    monthTextClipped: monthEl ? (monthEl.scrollWidth > monthEl.clientWidth + 1) : false,
                    year: yearEl ? yearEl.value : '',
                    subcaption: subEl ? subEl.innerText : '',
                    soloBridgeVisible: Boolean(bridgeEl && getComputedStyle(bridgeEl).display !== 'none'),
                };
            }"""
            )

            # Click Ancestral zone pill
            page.locator(".ap-zone-pill", has_text="Ancestral").click()
            settle(page, 500)
            ancestral_geom = audit_orrery_geometry(page)
            ancestral_path = OUT_DIR / "desktop_home_ancestral.png"
            page.screenshot(path=str(ancestral_path), full_page=False)
            report["screenshots"].append(str(ancestral_path))

            report["desktop_flows"]["hero_and_ancestral"] = {
                "canvasInfo": canvas_info,
                "paste1994": dock_vals,
                "ancestralGeometry": ancestral_geom,
            }

            # 2.2 FormulaDrawer on an ancestral inner node (F2) + 39-node stepper + S vs E disclosure
            f2_node = page.locator("svg.ap-orrery-svg g.ap-orrery-ancestral-node").nth(1)
            f2_node.click(force=True)
            drawer = page.locator("aside.ap-drawer[aria-labelledby='formula-drawer-title']")
            drawer.wait_for(state="visible", timeout=8000)
            settle(page, 250)
            drawer_open = drawer.is_visible()
            drawer_text_1 = drawer.inner_text() if drawer_open else ""
            has_s_vs_e = "Ancestral center transparency" in drawer_text_1
            has_of_39 = "of 39" in drawer_text_1

            formula_path = OUT_DIR / "desktop_formula_drawer.png"
            page.screenshot(path=str(formula_path), full_page=False)
            report["screenshots"].append(str(formula_path))

            # Step Next and Prev
            drawer.locator("button[aria-label^='Next vertex']").click()
            settle(page, 250)
            drawer_text_next = drawer.inner_text()
            drawer.locator("button[aria-label^='Previous vertex']").click()
            settle(page, 250)
            drawer_text_prev = drawer.inner_text()

            stepper_ok = (drawer_text_next != drawer_text_1) and (
                re.search(r"Vertex \d+ of 39", drawer_text_prev).group(0)
                == re.search(r"Vertex \d+ of 39", drawer_text_1).group(0)
                if (re.search(r"Vertex \d+ of 39", drawer_text_1) and re.search(r"Vertex \d+ of 39", drawer_text_prev))
                else False
            )

            drawer.locator("button[aria-label='Close arithmetic proof folio']").click()
            settle(page, 250)

            # Reset zone back to Full Orrery
            page.locator(".ap-dock-zone-btn", has_text="Full Orrery").click()
            settle(page, 300)

            report["desktop_flows"]["formula_drawer"] = {
                "opened": drawer_open,
                "hasSvsEDisclosure": has_s_vs_e,
                "hasOf39": has_of_39,
                "stepperWorks": stepper_ok,
                "initialTitle": drawer_text_1.splitlines()[:4] if drawer_text_1 else [],
            }

            # 2.3 Mirror Insight + 64-tick CelestialHorizonArc + Personal Year (2026/2027) + MonographVitrine
            mirror_sec = page.locator(".ap-mirror-section")
            mirror_sec.scroll_into_view_if_needed()
            settle(page, 400)
            mirror_heading = page.locator("#mirror-insight-heading").inner_text()
            repeat_pills_count = page.locator(".ap-repeat-pill").count()

            # Scroll through Act III & Act IV to trigger IntersectionObserver lazy boundaries
            page.locator("#act-fusion").scroll_into_view_if_needed()
            settle(page, 500)
            page.locator("#act-horizon").scroll_into_view_if_needed()
            settle(page, 700)

            horizon_svg = page.locator("svg.ap-cha-svg")
            horizon_svg.wait_for(state="visible", timeout=10000)
            horizon_visible = horizon_svg.is_visible()
            # Count 64-interval (65 boundary) Vernier tick lines + verify exactAge jewel + test keyboard ArrowRight
            horizon_metrics = page.evaluate(
                """() => {
                const svg = document.querySelector('svg.ap-cha-svg');
                const root = document.getElementById('act-horizon');
                if (!svg || !root) return { found: false };
                const allLines = svg.querySelectorAll('line').length;
                const txt = root.innerText;
                const hasYouAreHere = /you are here|age \\d+(\\.\\d)?/i.test(txt);
                const ariaValNow = svg.getAttribute('aria-valuenow');
                const ariaValMax = svg.getAttribute('aria-valuemax');
                const ariaValText = svg.getAttribute('aria-valuetext');
                const subChips = root.querySelectorAll('button').length;
                return { found: true, tickLines: allLines, hasYouAreHere, ariaValNow, ariaValMax, ariaValText, subChips };
            }"""
            )
            horizon_before = horizon_svg.get_attribute("aria-valuetext")
            horizon_svg.focus()
            page.keyboard.press("ArrowRight")
            settle(page, 250)
            horizon_after = horizon_svg.get_attribute("aria-valuetext")

            horizon_path = OUT_DIR / "desktop_home_horizon.png"
            page.screenshot(path=str(horizon_path), full_page=False)
            report["screenshots"].append(str(horizon_path))

            # Personal Year 2026 -> 2027 switch
            py_sec = page.locator("#act-personal-year")
            py_sec.scroll_into_view_if_needed()
            settle(page, 400)
            py_2026_heading = page.locator("#personal-year-heading").inner_text()
            py_2026_body = py_sec.inner_text()
            py_sec.locator("button[role='tab']", has_text="2027").click()
            settle(page, 300)
            py_2027_heading = page.locator("#personal-year-heading").inner_text()
            py_2027_body = py_sec.inner_text()

            # MonographVitrine
            vitrine = page.locator("#act-editions")
            vitrine.scroll_into_view_if_needed()
            settle(page, 700)

            vitrine_check = page.evaluate(
                """() => {
                const el = document.getElementById('act-editions');
                if (!el) return { found: false };
                const txt = el.innerText;
                const tocItems = Array.from(el.querySelectorAll('.ap-toc-item'));
                const ch1Open = tocItems[0]?.classList.contains('is-open') && tocItems[0]?.classList.contains('is-free');
                const ch1BodyLen = tocItems[0]?.querySelector('.ap-toc-body')?.innerText?.trim().length || 0;
                const ch2to12Titles = tocItems.slice(1).map(item => item.querySelector('.ap-toc-titles strong')?.textContent?.trim() || '');
                const trustPillars = el.querySelectorAll('.ap-trust-pillar, [class*="trust"]').length;
                return {
                    found: true,
                    chapterCount: tocItems.length,
                    ch1Open,
                    ch1BodyLen,
                    ch1HasMisread: /Why Others Misread You/i.test(tocItems[0]?.innerText || ''),
                    ch2to12Count: ch2to12Titles.filter(Boolean).length,
                    ch2to12Sample: ch2to12Titles.slice(0, 4),
                    has999: txt.includes('$9.99'),
                    has1999: txt.includes('$19.99'),
                    hasCouplesBadge: txt.includes('Recommended for Couples'),
                    hasCouplesValueNote: txt.includes('Includes 2 Personal Folios + Shared Reading'),
                    has2999: txt.includes('$29.99'),
                    hasFamilyValueNote: txt.includes('Up to 5 charts in your local Vault'),
                    hasNoFakeAnchors: !/\$29\.97|\$49\.95|Save \$9\.98|Save \$19\.96|Most Chosen by Pairs/i.test(txt),
                    hasTrust4: /Instant/i.test(txt) && /One-Time/i.test(txt) && /7-Day/i.test(txt) && /Browser/i.test(txt),
                    hasFitCheck: /Made For You/i.test(txt) && /Not Made For You/i.test(txt),
                    trustNodesDetected: trustPillars,
                };
            }"""
            )

            # Capture top of vitrine (Book + 12-Ch TOC) AND slabs + Family Pass / Trust Bar / Fit Check
            page.evaluate("document.getElementById('act-editions')?.scrollIntoView({ block: 'start' })")
            settle(page, 450)
            vitrine_path = OUT_DIR / "desktop_home_vitrine.png"
            page.screenshot(path=str(vitrine_path), full_page=False)
            report["screenshots"].append(str(vitrine_path))

            # Scroll down inside .ap-vitrine-split to Chapter 6 and verify sticky 3D book stays pinned!
            page.evaluate(
                """() => {
                const items = document.querySelectorAll('.ap-toc-item');
                if (items[5]) items[5].scrollIntoView({ block: 'center' });
            }"""
            )
            settle(page, 350)
            vitrine_layout = page.evaluate(
                """() => {
                const book = document.querySelector('.ap-vitrine-book-col');
                const toc = document.querySelector('.ap-vitrine-toc-col');
                if (!book || !toc) return null;
                const br = book.getBoundingClientRect();
                const tr = toc.getBoundingClientRect();
                return {
                    bookHeight: Math.round(br.height),
                    tocHeight: Math.round(tr.height),
                    bookPosition: getComputedStyle(book).position,
                    bookTopWhileScrolledToCh6: Math.round(br.top),
                    tocTopWhileScrolledToCh6: Math.round(tr.top),
                    bookActuallySticky: getComputedStyle(book).position === 'sticky' && br.top >= 70 && br.top <= 130,
                };
            }"""
            )
            vitrine_check["layout"] = vitrine_layout
            vitrine_scrolled_path = OUT_DIR / "desktop_home_vitrine_scrolled.png"
            page.screenshot(path=str(vitrine_scrolled_path), full_page=False)
            report["screenshots"].append(str(vitrine_scrolled_path))

            slabs_el = page.locator(".ap-editions-pair-grid")
            if slabs_el.count() > 0:
                page.evaluate("document.querySelector('.ap-editions-pair-grid')?.scrollIntoView({ block: 'start' })")
                settle(page, 350)
                vitrine_slabs_path = OUT_DIR / "desktop_home_vitrine_slabs.png"
                page.screenshot(path=str(vitrine_slabs_path), full_page=False)
                report["screenshots"].append(str(vitrine_slabs_path))

            # Scroll further to bottom of #act-editions (Family Pass + Trust Bar + Fit Check)
            page.evaluate(
                """() => {
                const ed = document.getElementById('act-editions');
                if (ed) window.scrollTo(0, ed.offsetTop + ed.offsetHeight - window.innerHeight + 20);
            }"""
            )
            settle(page, 350)
            vitrine_bottom_path = OUT_DIR / "desktop_home_vitrine_bottom.png"
            page.screenshot(path=str(vitrine_bottom_path), full_page=False)
            report["screenshots"].append(str(vitrine_bottom_path))

            report["desktop_flows"]["mirror_horizon_py_vitrine"] = {
                "mirrorHeading": mirror_heading,
                "repeatingPills": repeat_pills_count,
                "horizonVisible": horizon_visible,
                "horizonMetrics": horizon_metrics,
                "horizonKeyboardUpdated": horizon_after != horizon_before,
                "personalYear2026": py_2026_heading,
                "personalYear2027": py_2027_heading,
                "personalYearChanged": py_2027_body != py_2026_body and "2027" in py_2027_heading,
                "vitrine": vitrine_check,
            }

            # 2.4 SavedChartsDrawer: Save Chart 1 (1994-09-23), change date & Save Chart 2 (1992-03-11), Compare Pair
            try:
                page.evaluate("window.scrollTo(0, 0)")
                settle(page, 300)
                errors_before_vault = len(report["telemetry"]["console_errors"]) + len(report["telemetry"]["page_errors"])
                page.locator("header button.ap-header-vault-pill").click()
                settle(page, 500)
                vault_drawer = page.locator("aside.ap-vault-drawer")
                name_input = vault_drawer.locator("input[aria-label='Chart label to save']")
                name_input.fill("Elena")
                settle(page, 250)
                name_value_retained = name_input.input_value()
                vault_drawer.locator("button[type='submit']", has_text="Save to Local Vault").click()
                settle(page, 350)
                vault_drawer.locator("button[aria-label='Close Saved Charts Vault']").click()
                settle(page, 250)

                # Change date to 1992-03-11
                day_input.click()
                page.evaluate(
                    """() => {
                    const el = document.querySelector('.ap-command-dock input.ap-dock-num-input.is-day');
                    const dt = new DataTransfer();
                    dt.setData('text/plain', '1992-03-11');
                    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
                }"""
                )
                settle(page, 350)

                page.locator("header button.ap-header-vault-pill").click()
                settle(page, 450)
                vault_drawer.locator("input[aria-label='Chart label to save']").fill("Marcus")
                settle(page, 150)
                vault_drawer.locator("button[type='submit']", has_text="Save to Local Vault").click()
                settle(page, 350)

                # Check saved buttons & select first 2 records
                check_btns = vault_drawer.locator("button.ap-vault-check")
                saved_record_count = check_btns.count()
                saved_labels = [
                    check_btns.nth(i).get_attribute("aria-label") for i in range(saved_record_count)
                ]
                vault_drawer_path = OUT_DIR / "desktop_saved_charts_drawer.png"
                page.screenshot(path=str(vault_drawer_path), full_page=False)
                report["screenshots"].append(str(vault_drawer_path))

                pair_active_after_vault = {
                    "nameInputRetainedAfterFill": name_value_retained,
                    "savedRecordCount": saved_record_count,
                    "savedLabels": saved_labels,
                    "errorsTriggeredByVault": (
                        len(report["telemetry"]["console_errors"]) + len(report["telemetry"]["page_errors"])
                    ) - errors_before_vault,
                }
                if saved_record_count >= 2:
                    check_btns.nth(0).click()
                    settle(page, 150)
                    check_btns.nth(1).click()
                    settle(page, 150)
                    vault_drawer.locator("button", has_text="Compare Pair").click()
                    settle(page, 500)
                    pair_active_after_vault.update(
                        {
                            "h1": page.locator(".ap-hero-h1").inner_text(),
                            "subcaption": page.locator(".ap-hero-subcaption").inner_text(),
                            "mergedTabVisible": page.locator(".ap-pair-lens-btn", has_text="Merged Pair").is_visible(),
                        }
                    )
                else:
                    vault_drawer.locator("button[aria-label='Close Saved Charts Vault']").click()
                    settle(page, 250)
                report["desktop_flows"]["saved_charts_vault"] = pair_active_after_vault
            except Exception as exc:
                report["desktop_flows"]["saved_charts_vault"] = {"error": str(exc)}
                # Ensure drawer closed if stuck
                try:
                    if page.locator("aside.ap-vault-drawer").is_visible():
                        page.keyboard.press("Escape")
                        settle(page, 200)
                except Exception:
                    pass

            # Switch back to solo mode & reset name so we test privacy-safe default export (raw date must NOT prefill!)
            page.locator(".ap-dock-mode-btn", has_text="Solo").click()
            settle(page, 300)
            page.evaluate(
                """() => {
                const el = document.querySelector('.ap-command-dock input.ap-dock-num-input.is-day');
                const dt = new DataTransfer();
                dt.setData('text/plain', '1994-09-23');
                el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
            }"""
            )
            settle(page, 250)
            # Also clear custom name via Archive popover if Elena carried over from Vault Compare Pair
            page.locator(".ap-dock-icon-btn", has_text="Archive").click()
            settle(page, 200)
            label_inp = page.locator("#dock-plate-label")
            if label_inp.is_visible():
                label_inp.fill("")
                settle(page, 150)
            page.keyboard.press("Escape")
            settle(page, 250)

            # 2.5 PosterExport — all 4 tabs & actual file downloads verification
            page.locator("button.ap-dock-export-btn").click()
            poster_dialog = page.locator(".ap-poster-studio")
            poster_dialog.wait_for(state="visible", timeout=8000)
            settle(page, 700)
            initial_export_title = poster_dialog.locator("#poster-label-input").input_value()
            poster_studio_path = OUT_DIR / "desktop_poster_studio.png"
            page.screenshot(path=str(poster_studio_path), full_page=False)
            report["screenshots"].append(str(poster_studio_path))

            export_results = {
                "initialDisplayNameInput": initial_export_title,
                "initialDisplayNameLeakFree": not bool(re.search(r"1994|1992|09-23|03-11", initial_export_title)),
            }
            tab_specs = [
                ("poster", "9:16 Story PNG", "dl_story_9x16.png", (1080, 1920)),
                ("foil-card", "Foil Card PNG", "dl_foil_card.png", (1080, 1500)),
                ("karmic-card", "Karmic Tail PNG", "dl_karmic_tail.png", (1080, 1350)),
                ("vector-svg", "Clean Vector SVG", "dl_matrix_vector.svg", None),
            ]
            for key, label, fname, expected_dims in tab_specs:
                poster_dialog.locator("button[role='radio']", has_text=label).click()
                settle(page, 650)
                dl_btn = poster_dialog.locator("button.ap-btn-wax")
                with page.expect_download(timeout=15000) as dl_info:
                    dl_btn.click()
                dl = dl_info.value
                out_file = OUT_DIR / fname
                dl.save_as(str(out_file))
                if expected_dims:
                    w, h, nbytes = read_png_dimensions(out_file)
                    export_results[key] = {
                        "suggestedFilename": dl.suggested_filename,
                        "width": w,
                        "height": h,
                        "bytes": nbytes,
                        "dimsMatch": (w, h) == expected_dims,
                    }
                else:
                    svg_text = out_file.read_text(encoding="utf-8")
                    export_results[key] = {
                        "suggestedFilename": dl.suggested_filename,
                        "bytes": len(svg_text),
                        "validXml": "<svg" in svg_text and "</svg>" in svg_text,
                        "hasRuleV11": "Rule v1.1" in svg_text and "Rule v1.0" not in svg_text,
                        "rawDateLeaked": any(d in svg_text for d in ("1994-09-23", "1992-03-11")),
                        "filenameDateLeaked": any(d in dl.suggested_filename for d in ("1994-09-23", "1992-03-11")),
                        "nodeCircleCount": svg_text.count("<circle"),
                    }
            poster_dialog.locator("button[aria-label='Close collector print studio']").click()
            settle(page, 250)
            report["desktop_flows"]["poster_export"] = export_results

            # 2.6 InvitePanel -> verify ZERO raw birth-date substring -> fresh context unseal flow
            page.locator("header button.ap-header-invite-pill").click()
            settle(page, 450)
            invite_dialog = page.locator("div.ap-modal[aria-labelledby='invite-panel-title']")
            invite_dialog.locator("#invite-name-input").fill("Elena")
            invite_dialog.locator("button[type='submit']").click()
            settle(page, 450)
            invite_url = invite_dialog.locator("#generated-invite-url").input_value()
            invite_dialog.locator("button[aria-label='Close invitation studio']").click()
            settle(page, 250)

            forbidden_date_parts = ["1994", "09-23", "1993", "05-14", "1988", "07-14", "1992", "03-11"]
            leaked_substrings = [s for s in forbidden_date_parts if s in invite_url]

            # Open invite URL in a fresh context (zero localStorage!)
            ctx_partner = browser.new_context(viewport={"width": 1440, "height": 900})
            page_partner = ctx_partner.new_page()
            attach_telemetry(page_partner, report["telemetry"], "desktop_invite_partner")
            page_partner.goto(invite_url, wait_until="networkidle")
            settle(page_partner, 500)

            unseal_heading = page_partner.locator(".ap-unseal-envelope h2").inner_text()
            # Enter partner date (1993-05-14)
            p_name = page_partner.locator(".ap-unseal-envelope input[placeholder*='name' i]")
            if p_name.count() > 0:
                p_name.fill("Julian")
            page_partner.evaluate(
                """() => {
                const el = document.querySelector('.ap-unseal-envelope input[id$="-day"], .ap-unseal-envelope input[aria-label*="day" i]');
                if (el) {
                    const dt = new DataTransfer();
                    dt.setData('text/plain', '1993-05-14');
                    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
                }
            }"""
            )
            settle(page_partner, 300)
            page_partner.locator(".ap-unseal-envelope button[type='submit']").click()
            settle(page_partner, 900)
            partner_revealed_h1 = page_partner.locator(".ap-hero-h1").inner_text()
            partner_live_strip = (
                page_partner.locator(".ap-invite-live-strip").inner_text()
                if page_partner.locator(".ap-invite-live-strip").count() > 0
                else ""
            )
            ctx_partner.close()

            report["desktop_flows"]["invite_flow"] = {
                "hasInvitePrefix": "#invite=ap1" in invite_url,
                "urlLength": len(invite_url),
                "leakedDateSubstrings": leaked_substrings,
                "unsealHeading": unseal_heading,
                "partnerRevealedH1": partner_revealed_h1,
                "partnerLiveStrip": partner_live_strip,
                "compatRendered": "Shared Celestial Matrix" in partner_revealed_h1 and "Seal broken" in partner_live_strip,
            }

            # 2.7 ArcanaVaultModal -> measure button heights (>= 40px) + Read Full Essay -> /arcana/:num
            page.locator("button", has_text="22 Arcana Vault").first.click()
            settle(page, 500)
            vault_modal_path = OUT_DIR / "desktop_arcana_vault.png"
            page.screenshot(path=str(vault_modal_path), full_page=False)
            report["screenshots"].append(str(vault_modal_path))

            vault_btn_audit = page.evaluate(
                """() => {
                const dlg = document.querySelector('.ap-vault-dialog');
                if (!dlg) return { found: false };
                const btns = Array.from(dlg.querySelectorAll('button')).filter(b => {
                    const st = getComputedStyle(b);
                    const r = b.getBoundingClientRect();
                    return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0;
                });
                const sub40 = [];
                let minH = 9999;
                for (const b of btns) {
                    const r = b.getBoundingClientRect();
                    if (r.height < minH) minH = r.height;
                    if (r.height < 39.5) {
                        sub40.push({
                            text: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 48),
                            cls: b.className.slice(0, 60),
                            w: Number(r.width.toFixed(1)),
                            h: Number(r.height.toFixed(1)),
                        });
                    }
                }
                return { found: true, buttonCount: btns.length, minHeight: Number(minH.toFixed(1)), sub40 };
            }"""
            )
            page.locator(".ap-vault-dialog button", has_text="Read Full Essay").click()
            settle(page, 500)
            essay_nav_path = page.evaluate("window.location.pathname")
            report["desktop_flows"]["arcana_vault_modal"] = {
                "buttonAudit": vault_btn_audit,
                "readFullEssayNavigatedTo": essay_nav_path,
                "navigatedToArcanaDetail": bool(re.match(r"^/arcana/\d+$", essay_nav_path)),
            }

            # 2.8 Dedicated Routes Interactive Flows & Screenshots
            # /compatibility
            page.goto(f"{BASE_URL}/compatibility", wait_until="networkidle")
            settle(page, 550)
            compat_check = page.evaluate(
                """() => {
                const txt = document.body.innerText;
                return {
                    hasFiveChapters: /Five Chapters/i.test(txt),
                    hasConflictScript: /Conflict Repair|Say this instead/i.test(txt),
                    hasCouples1999: txt.includes('$19.99'),
                };
            }"""
            )
            compat_path = OUT_DIR / "desktop_compatibility.png"
            page.screenshot(path=str(compat_path), full_page=False)
            report["screenshots"].append(str(compat_path))
            report["desktop_flows"]["compatibility_page"] = compat_check

            # /karmic-tail -> filter root 15 + expand 5-Step Reset
            page.goto(f"{BASE_URL}/karmic-tail", wait_until="networkidle")
            settle(page, 500)
            page.locator("button[role='tab']", has_text="Inner Root 15").click()
            settle(page, 300)
            # Click first tail item trigger to expand if not already open
            kt_info = page.evaluate(
                """() => {
                const heading = document.getElementById('archive-26-heading')?.innerText || '';
                const items = document.querySelectorAll('.ap-tail-archive-list > *');
                return { heading, itemCount: items.length };
            }"""
            )
            first_tail_btn = page.locator(".ap-tail-archive-list button[aria-expanded]").first
            if first_tail_btn.get_attribute("aria-expanded") != "true":
                first_tail_btn.click()
                settle(page, 300)
            kt_expanded_text = page.locator(".ap-tail-archive-list").inner_text()
            kt_path = OUT_DIR / "desktop_karmic_tail.png"
            page.screenshot(path=str(kt_path), full_page=False)
            report["screenshots"].append(str(kt_path))
            report["desktop_flows"]["karmic_tail_page"] = {
                **kt_info,
                "has5StepReset": "5-Step" in kt_expanded_text or "Step 1" in kt_expanded_text or "Reset" in kt_expanded_text,
            }

            # /child-matrix -> non-clinical banner + toggle Parent Bridge
            page.goto(f"{BASE_URL}/child-matrix", wait_until="networkidle")
            settle(page, 500)
            cm_disclaimer = page.locator("aside[aria-label='Cultural reflection notice']").inner_text()
            bridge_switch = page.locator("button[role='switch']")
            initial_checked = bridge_switch.get_attribute("aria-checked")
            bridge_switch.click()
            settle(page, 250)
            toggled_checked = bridge_switch.get_attribute("aria-checked")
            bridge_switch.click()
            settle(page, 250)
            restored_checked = bridge_switch.get_attribute("aria-checked")
            cm_path = OUT_DIR / "desktop_child_matrix.png"
            page.screenshot(path=str(cm_path), full_page=False)
            report["screenshots"].append(str(cm_path))
            report["desktop_flows"]["child_matrix_page"] = {
                "hasNonClinicalBanner": "not a substitute" in cm_disclaimer.lower() and ("pediatric" in cm_disclaimer.lower() or "healthcare" in cm_disclaimer.lower()),
                "parentBridgeToggle": [initial_checked, toggled_checked, restored_checked],
            }

            # /arcana -> test quadrant filter
            page.goto(f"{BASE_URL}/arcana", wait_until="networkidle")
            settle(page, 500)
            all_cards_count = page.locator(".ap-arcana-plate-card").count()
            page.locator("button[role='tab']", has_text="Architect").click()
            settle(page, 250)
            architect_count = page.locator(".ap-arcana-plate-card").count()
            page.locator("button[role='tab']", has_text="All 22 Arcana").click()
            settle(page, 250)
            arc_lib_path = OUT_DIR / "desktop_arcana_library.png"
            page.screenshot(path=str(arc_lib_path), full_page=False)
            report["screenshots"].append(str(arc_lib_path))
            report["desktop_flows"]["arcana_library_page"] = {
                "allCount": all_cards_count,
                "architectCount": architect_count,
            }

            # /arcana/8 -> verify Justice + test mini chart checker
            page.goto(f"{BASE_URL}/arcana/8", wait_until="networkidle")
            settle(page, 500)
            arc8_h1 = page.locator("h1").inner_text()
            checker_section = page.locator("section[aria-labelledby='arcana-checker-heading']")
            checker_before = checker_section.inner_text()
            page.evaluate(
                """() => {
                const sec = document.querySelector('section[aria-labelledby="arcana-checker-heading"]');
                const el = sec?.querySelector('input[aria-label*="day" i]');
                if (el) {
                    const dt = new DataTransfer();
                    dt.setData('text/plain', '1994-09-23');
                    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
                }
            }"""
            )
            settle(page, 350)
            checker_after = checker_section.inner_text()
            arc8_path = OUT_DIR / "desktop_arcana_detail.png"
            page.screenshot(path=str(arc8_path), full_page=False)
            report["screenshots"].append(str(arc8_path))
            report["desktop_flows"]["arcana_detail_8"] = {
                "h1": arc8_h1,
                "isContinentalJustice": "VIII" in arc8_h1 and "Justice" in arc8_h1,
                "checkerUpdated": checker_after != checker_before,
            }

            # /sample-report -> HW/HN codes, zero H1/H2 collision, 21-day checklist toggle, print PNG + A4 PDF
            page.goto(f"{BASE_URL}/sample-report", wait_until="networkidle")
            settle(page, 600)

            sample_audit = page.evaluate(
                """() => {
                const rows = Array.from(document.querySelectorAll('table.ap-appendix-table tbody tr'));
                const codes = rows.map(r => r.querySelector('td')?.textContent?.trim() || '');
                const counts = {};
                for (const c of codes) counts[c] = (counts[c] || 0) + 1;
                const duplicates = Object.entries(counts).filter(([, n]) => n > 1);
                const checkboxes = document.querySelectorAll('.ap-checklist-grid button[role="checkbox"]').length;
                return {
                    rowCount: rows.length,
                    hasHW: codes.includes('HW'),
                    hasHN: codes.includes('HN'),
                    h1Count: counts['H1'] || 0,
                    h2Count: counts['H2'] || 0,
                    duplicates,
                    checklistCount: checkboxes,
                };
            }"""
            )
            # Toggle first checklist checkbox & verify checked state
            first_cb = page.locator(".ap-checklist-grid button[role='checkbox']").first
            cb_before = first_cb.get_attribute("aria-checked")
            first_cb.click()
            settle(page, 200)
            cb_after = first_cb.get_attribute("aria-checked")

            sample_path = OUT_DIR / "desktop_sample_report.png"
            page.screenshot(path=str(sample_path), full_page=False)
            report["screenshots"].append(str(sample_path))

            # Print media screenshot + A4 PDF
            page.emulate_media(media="print")
            settle(page, 350)
            print_contrast = page.evaluate(
                """() => {
                const reportEl = document.querySelector('.ap-report');
                const bodyBg = getComputedStyle(document.body).backgroundColor;
                const h1 = document.querySelector('.ap-report h1, .ap-report h2');
                const h1Color = h1 ? getComputedStyle(h1).color : '';
                const p = document.querySelector('.ap-report p');
                const pColor = p ? getComputedStyle(p).color : '';
                const headerDisplay = document.querySelector('header') ? getComputedStyle(document.querySelector('header')).display : '';
                return { bodyBg, h1Color, pColor, headerHiddenInPrint: headerDisplay === 'none' };
            }"""
            )
            sample_print_path = OUT_DIR / "desktop_sample_report_print.png"
            page.screenshot(path=str(sample_print_path), full_page=False)
            report["screenshots"].append(str(sample_print_path))

            pdf_path = OUT_DIR / "sample_report_v5.pdf"
            page.pdf(path=str(pdf_path), format="A4", print_background=True)
            pdf_pages = count_pdf_pages(pdf_path)
            pdf_bytes = pdf_path.stat().st_size

            page.emulate_media(media="screen")
            settle(page, 200)

            report["desktop_flows"]["sample_report"] = {
                **sample_audit,
                "checkboxToggled": cb_before == "false" and cb_after == "true",
                "printContrast": print_contrast,
                "pdfPath": str(pdf_path),
                "pdfPages": pdf_pages,
                "pdfBytes": pdf_bytes,
            }

            # /methodology
            page.goto(f"{BASE_URL}/methodology", wait_until="networkidle")
            settle(page, 450)
            meth_text = page.locator("main").inner_text()
            meth_path = OUT_DIR / "desktop_methodology.png"
            page.screenshot(path=str(meth_path), full_page=False)
            report["screenshots"].append(str(meth_path))
            report["desktop_flows"]["methodology_page"] = {
                "mentionsRuleV11": "v1.1" in meth_text,
                "mentions39Nodes": "39" in meth_text,
                "mentions64Point": "64" in meth_text,
                "mentionsPersonalYear": "Personal Year" in meth_text,
            }

            # /legal
            page.goto(f"{BASE_URL}/legal", wait_until="networkidle")
            settle(page, 450)
            legal_text = page.locator("main").inner_text()
            legal_path = OUT_DIR / "desktop_legal.png"
            page.screenshot(path=str(legal_path), full_page=False)
            report["screenshots"].append(str(legal_path))
            report["desktop_flows"]["legal_page"] = {
                "mentionsLocalVault": "vault" in legal_text.lower() or "localstorage" in legal_text.lower(),
                "mentions7DayRefund": "7-day" in legal_text.lower() or "7 day" in legal_text.lower(),
                "mentionsAll3Prices": all(p in legal_text for p in ("$9.99", "$19.99", "$29.99")),
            }

            ctx.close()

            # ================================================================
            # 3. MOBILE 390x844 RUTHLESS AUDIT
            # ================================================================
            ctx_m = browser.new_context(
                viewport={"width": 390, "height": 844},
                device_scale_factor=2,
                has_touch=True,
                is_mobile=True,
            )
            page_m = ctx_m.new_page()
            page_m.set_default_timeout(12000)
            attach_telemetry(page_m, report["telemetry"], "mobile_audit")

            # 3.1 Sweep all 9 routes on mobile for overflow & SEO + capture mobile route PNGs
            mobile_png_routes = {
                "/compatibility": "mobile_compatibility.png",
                "/karmic-tail": "mobile_karmic_tail.png",
                "/child-matrix": "mobile_child_matrix.png",
                "/arcana/8": "mobile_arcana_detail.png",
            }
            for route in ROUTES:
                page_m.goto(f"{BASE_URL}{route}", wait_until="networkidle")
                settle(page_m, 400)
                m_metrics = audit_route_seo_and_layout(page_m, route, is_desktop=False)
                report["routes_mobile"].append(m_metrics)
                if route in mobile_png_routes:
                    mp = OUT_DIR / mobile_png_routes[route]
                    page_m.screenshot(path=str(mp), full_page=False)
                    report["screenshots"].append(str(mp))

            # 3.2 Mobile HomePage P0: MobileCastingBar position, functional casting, screenshots, touch-target audit
            page_m.goto(f"{BASE_URL}/", wait_until="networkidle")
            settle(page_m, 600)

            casting_bar_rect = page_m.evaluate(
                """() => {
                const el = document.querySelector('.ap-mobile-casting-bar');
                if (!el) return { found: false };
                const st = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return {
                    found: true,
                    visible: st.display !== 'none' && r.width > 0 && r.height > 0,
                    top: Number(r.top.toFixed(1)),
                    bottom: Number(r.bottom.toFixed(1)),
                    height: Number(r.height.toFixed(1)),
                };
            }"""
            )

            m_hero_path = OUT_DIR / "mobile_home_hero.png"
            page_m.screenshot(path=str(m_hero_path), full_page=False)
            report["screenshots"].append(str(m_hero_path))

            # Functional date entry & cast on MobileCastingBar
            page_m.evaluate(
                """() => {
                const el = document.querySelector('.ap-mobile-casting-bar input[aria-label*="day" i]');
                if (el) {
                    const dt = new DataTransfer();
                    dt.setData('text/plain', '1994-09-23');
                    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
                }
            }"""
            )
            settle(page_m, 300)
            page_m.locator(".ap-mobile-cast-btn").click()
            settle(page_m, 500)
            m_subcaption_after_cast = page_m.locator(".ap-hero-subcaption").inner_text()

            # Scroll through entire mobile home page so lazy sections mount, capture mobile_home_vitrine.png
            for frac in (0.25, 0.5, 0.72, 0.88):
                page_m.evaluate(f"window.scrollTo(0, document.body.scrollHeight * {frac})")
                settle(page_m, 350)

            page_m.locator("#act-editions").scroll_into_view_if_needed()
            settle(page_m, 600)
            m_vitrine_path = OUT_DIR / "mobile_home_vitrine.png"
            page_m.screenshot(path=str(m_vitrine_path), full_page=False)
            report["screenshots"].append(str(m_vitrine_path))

            # Ruthless Mobile Touch Target Audits
            touch_audits = []
            touch_audits.append(audit_mobile_touch_targets(page_m, "main", "mobile_home_main"))
            touch_audits.append(audit_mobile_touch_targets(page_m, "header", "mobile_header"))
            touch_audits.append(audit_mobile_touch_targets(page_m, "footer.ap-footer", "mobile_footer"))

            # Mobile nav drawer
            page_m.evaluate("window.scrollTo(0, 0)")
            settle(page_m, 250)
            page_m.locator("button.ap-menu-toggle").click()
            settle(page_m, 300)
            touch_audits.append(audit_mobile_touch_targets(page_m, "#mobile-nav-panel", "mobile_nav_drawer"))
            m_nav_path = OUT_DIR / "mobile_nav_drawer.png"
            page_m.screenshot(path=str(m_nav_path), full_page=False)
            report["screenshots"].append(str(m_nav_path))
            page_m.locator("button.ap-menu-toggle").click()
            settle(page_m, 200)

            # Mobile SavedChartsDrawer
            try:
                page_m.locator("button.ap-mobile-vault-btn").click()
                settle(page_m, 450)
                m_vdrawer = page_m.locator("aside.ap-vault-drawer")
                m_vdrawer.locator("input[aria-label='Chart label to save']").fill("Mobile Elena")
                settle(page_m, 150)
                m_vdrawer.locator("button[type='submit']").click()
                settle(page_m, 350)
                touch_audits.append(audit_mobile_touch_targets(page_m, "aside.ap-vault-drawer", "mobile_saved_charts_drawer"))
                m_vdrawer.locator("button[aria-label='Close Saved Charts Vault']").click()
                settle(page_m, 250)
            except Exception as exc:
                touch_audits.append({"label": "mobile_saved_charts_drawer", "error": str(exc), "tinyCount": 0, "sub36Count": 0, "sub40Count": 0})
                try:
                    page_m.keyboard.press("Escape")
                    settle(page_m, 200)
                except Exception:
                    pass

            # Mobile ArcanaVaultModal
            page_m.evaluate("window.scrollTo(0, 0)")
            settle(page_m, 250)
            vault_btn_m = page_m.locator("button", has_text="22 Arcana Vault").first
            vault_btn_m.scroll_into_view_if_needed()
            vault_btn_m.click()
            page_m.locator(".ap-vault-dialog").wait_for(state="visible", timeout=8000)
            settle(page_m, 400)
            touch_audits.append(audit_mobile_touch_targets(page_m, ".ap-vault-dialog", "mobile_arcana_vault_modal"))
            m_vault_path = OUT_DIR / "mobile_arcana_vault.png"
            page_m.screenshot(path=str(m_vault_path), full_page=False)
            report["screenshots"].append(str(m_vault_path))
            page_m.locator(".ap-vault-close-btn").click()
            settle(page_m, 250)

            total_tiny = sum(a.get("tinyCount", 0) for a in touch_audits)
            total_sub36 = sum(a.get("sub36Count", 0) for a in touch_audits)
            total_sub40 = sum(a.get("sub40Count", 0) for a in touch_audits)

            report["mobile_flows"] = {
                "castingBar": casting_bar_rect,
                "castingBarPass": bool(casting_bar_rect.get("visible") and casting_bar_rect.get("bottom", 999) <= 250),
                "castSubcaptionAfter1994": m_subcaption_after_cast,
                "castFunctional": "1994-09-23" in m_subcaption_after_cast,
                "zeroOverflowAll9Routes": all(not r["overflow"] for r in report["routes_mobile"]),
                "touchTargetSummary": {
                    "tinyTargetsTotal": total_tiny,
                    "sub36TargetsTotal": total_sub36,
                    "sub40TargetsTotal": total_sub40,
                },
                "touchAudits": touch_audits,
            }

            ctx_m.close()
            browser.close()

    finally:
        kill_process_tree(proc)

    report["server_port_released"] = not is_port_open(PORT)
    report_path = OUT_DIR / "audit_v5_report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Concise CLI summary
    t = report["telemetry"]
    print(f"REPORT: {report_path}")
    print(
        f"TELEMETRY: console_errors={len(t['console_errors'])} "
        f"console_warnings={len(t['console_warnings'])} "
        f"webgl_warnings={len(t['webgl_warnings'])} "
        f"page_errors={len(t['page_errors'])} "
        f"failed_requests={len(t['failed_requests'])}"
    )
    print(f"SEO: {json.dumps(report['seo_summary'])}")
    print(
        f"DESKTOP OVERFLOWS: {[r['route'] for r in report['routes_desktop'] if r['overflow']]} | "
        f"MOBILE OVERFLOWS: {[r['route'] for r in report['routes_mobile'] if r['overflow']]}"
    )
    print(
        f"MOBILE CASTING BAR: {report['mobile_flows']['castingBar']} "
        f"functional={report['mobile_flows']['castFunctional']}"
    )
    print(f"MOBILE TOUCH TARGETS: {json.dumps(report['mobile_flows']['touchTargetSummary'])}")
    print(f"PORT {PORT} RELEASED: {report['server_port_released']}")


if __name__ == "__main__":
    main()
