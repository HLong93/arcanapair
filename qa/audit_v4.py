import http.server
import json
import re
import socketserver
import struct
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
QA_V4_DIR = ROOT / "qa" / "v4"
PORT = 4183
BASE_URL = f"http://127.0.0.1:{PORT}"

EXPECTED_ROMANS = [
    "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI",
    "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII",
]


class SpaHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0].split("#", 1)[0]
        target = DIST_DIR / clean_path.lstrip("/")
        if clean_path != "/" and not target.exists() and "." not in Path(clean_path).name:
            self.path = "/index.html"
        try:
            return super().do_GET()
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            return None

    def log_message(self, format, *args):
        pass


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server():
    httpd = ReusableTCPServer(("127.0.0.1", PORT), SpaHandler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def read_png_dimensions(path: Path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"Not a valid PNG signature: {path}")
    width, height = struct.unpack(">II", data[16:24])
    return width, height, len(data)


def count_pdf_pages(path: Path) -> int:
    try:
        from pypdf import PdfReader
        return len(PdfReader(str(path)).pages)
    except Exception:
        data = path.read_bytes()
        return len(re.findall(rb"/Type\s*/Page(?!s)\b", data))


def boxes_overlap(a, b, tolerance=1.0):
    if not a or not b:
        return None
    ox = min(a["right"], b["right"]) - max(a["left"], b["left"])
    oy = min(a["bottom"], b["bottom"]) - max(a["top"], b["top"])
    if ox > tolerance and oy > tolerance:
        return {"overlapX": round(ox, 1), "overlapY": round(oy, 1)}
    return None


def wait_for_fonts(page):
    return page.evaluate(
        """async () => {
        try {
            await document.fonts.ready;
        } catch (e) {}
        const loadedFamilies = new Set();
        const loadedDetails = [];
        for (const f of document.fonts) {
            if (f.status === 'loaded') {
                const fam = f.family.replace(/^['"]|['"]$/g, '');
                loadedFamilies.add(fam);
                loadedDetails.push(`${fam}:${f.weight}:${f.style}`);
            }
        }
        return {
            total: document.fonts.size,
            loadedCount: loadedDetails.length,
            families: Array.from(loadedFamilies).sort(),
            hasCinzel: loadedFamilies.has('Cinzel'),
            hasCormorant: loadedFamilies.has('Cormorant Garamond'),
            hasSourceSans: loadedFamilies.has('Source Sans 3'),
        };
    }"""
    )


def check_layout_metrics(page, label: str, check_romans: bool = False):
    return page.evaluate(
        """({ label, checkRomans, expectedRomans }) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const scrollW = document.documentElement.scrollWidth;
        const overflow = scrollW > vw + 1;

        const nativeSelectCount = document.querySelectorAll('select').length;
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

        // Check WebGL2 canvas status
        const heroCanvases = Array.from(document.querySelectorAll('.ap-hero-canvas-layer canvas')).map((c, idx) => {
            const st = getComputedStyle(c);
            return {
                idx,
                display: st.display,
                width: c.width,
                height: c.height,
                visible: st.display !== 'none' && c.width > 0 && c.height > 0,
            };
        });

        // Header checks
        const header = document.querySelector('header');
        const headerRect = header ? header.getBoundingClientRect() : null;
        const navLinks = Array.from(document.querySelectorAll('header .ap-nav a')).filter(el => {
            const style = getComputedStyle(el);
            return style.display !== 'none' && el.getBoundingClientRect().width > 0;
        });
        const navBoxes = navLinks.map(el => {
            const r = el.getBoundingClientRect();
            return {
                text: el.textContent.trim(),
                left: Math.round(r.left),
                right: Math.round(r.right),
                top: Math.round(r.top),
                bottom: Math.round(r.bottom),
                height: Math.round(r.height),
                clipped: headerRect ? (r.right > headerRect.right + 1 || r.left < headerRect.left - 1) : false,
            };
        });
        const navOverlaps = [];
        for (let i = 0; i < navBoxes.length; i++) {
            for (let j = i + 1; j < navBoxes.length; j++) {
                const a = navBoxes[i], b = navBoxes[j];
                if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
                    navOverlaps.push([a.text, b.text]);
                }
            }
        }
        const navMultiline = navBoxes.filter(b => b.height > 44).map(b => b.text);

        // Check SVG text overlaps across Orrery, Fusion, Horizon Arc, Reflection Meridian, Octagram, Mini Octagram
        const svgSelectors = [
            'svg.ap-orrery-svg',
            'svg.ap-plate-svg',
            '.ap-fusion-viz-slot svg',
            'svg[aria-label*="Horizon Arc"]',
            'svg[aria-label*="meridian" i]',
            'svg[aria-label*="octagram" i]',
        ].join(', ');
        const svgs = Array.from(document.querySelectorAll(svgSelectors)).filter(el => {
            const st = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 10 && r.height > 10;
        });
        const svgReports = [];
        for (let sIdx = 0; sIdx < svgs.length; sIdx++) {
            const svg = svgs[sIdx];
            const svgRect = svg.getBoundingClientRect();
            const isOrrery = svg.classList.contains('ap-orrery-svg');
            const aria = svg.getAttribute('aria-label') || '';
            const kind = isOrrery
                ? 'orrery'
                : svg.classList.contains('ap-plate-svg')
                    ? 'octagram'
                    : aria.includes('Horizon')
                        ? 'horizon_arc'
                        : aria.toLowerCase().includes('meridian')
                            ? 'reflection_meridian'
                            : aria.toLowerCase().includes('octagram')
                                ? 'book_octagram'
                                : 'fusion';

            const texts = Array.from(svg.querySelectorAll('text')).map(el => {
                const st = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return {
                    text: el.textContent.trim(),
                    left: r.left,
                    right: r.right,
                    top: r.top,
                    bottom: r.bottom,
                    width: r.width,
                    height: r.height,
                    opacity: parseFloat(st.opacity || '1'),
                };
            }).filter(t => t.width > 0 && t.height > 0 && t.opacity > 0.05);

            const issues = [];
            for (const t of texts) {
                if (
                    t.left < svgRect.left - 8 ||
                    t.right > svgRect.right + 8 ||
                    t.top < svgRect.top - 8 ||
                    t.bottom > svgRect.bottom + 8
                ) {
                    issues.push({ kind: 'clipped_outside_svg', text: t.text });
                }
            }
            for (let i = 0; i < texts.length; i++) {
                for (let j = i + 1; j < texts.length; j++) {
                    const a = texts[i], b = texts[j];
                    const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                    const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                    if (overlapX > 1.5 && overlapY > 1.5) {
                        issues.push({
                            kind: 'overlap',
                            a: a.text,
                            b: b.text,
                            overlapX: Number(overlapX.toFixed(1)),
                            overlapY: Number(overlapY.toFixed(1)),
                        });
                    }
                }
            }

            const romansPresent = checkRomans && isOrrery
                ? expectedRomans.filter(rn => texts.some(t => t.text === rn))
                : null;
            const romansMissing = checkRomans && isOrrery
                ? expectedRomans.filter(rn => !texts.some(t => t.text === rn))
                : null;

            svgReports.push({
                index: sIdx,
                kind,
                width: Math.round(svgRect.width),
                height: Math.round(svgRect.height),
                textCount: texts.length,
                issues,
                romansCount: romansPresent ? romansPresent.length : null,
                romansMissing,
            });
        }

        const boxOf = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden') return null;
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return null;
            return {
                top: Math.round(r.top),
                bottom: Math.round(r.bottom),
                left: Math.round(r.left),
                right: Math.round(r.right),
                width: Math.round(r.width),
                height: Math.round(r.height),
            };
        };

        const heroMetrics = {
            header: boxOf('header'),
            placard: boxOf('.ap-hero-placard'),
            orrery: boxOf('.ap-orrery-frame'),
            heroCard: boxOf('.ap-hero-card-halo .ap-foil-scene'),
            heroCardCol: boxOf('.ap-hero-card-col'),
            castingCue: boxOf('.ap-casting-cue'),
            commandDock: boxOf('.ap-command-dock'),
            tourRibbon: boxOf('.ap-tour-ribbon'),
            chapterRail: boxOf('.ap-chapter-rail'),
            heroAct: boxOf('.ap-hero-act'),
        };

        // Check eyebrows for leftover ALL-CAPS uppercase styling
        const uppercaseEyebrows = Array.from(document.querySelectorAll('.ap-act-eyebrow, .ap-eyebrow, [class*="eyebrow"]'))
            .map(el => {
                const st = getComputedStyle(el);
                return {
                    cls: el.className,
                    text: el.textContent.trim().slice(0, 60),
                    textTransform: st.textTransform,
                    fontStyle: st.fontStyle,
                };
            })
            .filter(item => item.textTransform === 'uppercase');

        // Check button text truncation
        const clippedButtons = [];
        for (const btn of document.querySelectorAll('header button, .ap-command-dock button, .ap-zone-pill-row button, .ap-tour-ribbon button')) {
            const r = btn.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (btn.scrollWidth > btn.clientWidth + 2) {
                clippedButtons.push({
                    text: btn.innerText.trim().slice(0, 40),
                    scrollW: btn.scrollWidth,
                    clientW: btn.clientWidth,
                });
            }
        }

        // Mobile touch target audit (strict < 32px fail + advisory < 36px report)
        const tinyTargets = [];
        const sub36Targets = [];
        if (vw <= 450) {
            const sel = [
                'header button', 'header a',
                '.ap-command-dock button', '.ap-command-dock input',
                '.ap-zone-pill-row button',
                '.ap-tour-ribbon button',
                '.ap-vault-dialog button',
                '.ap-rm-mobile-bar button',
                '.ap-book-root button',
                'footer a', 'footer button',
            ].join(', ');
            for (const el of document.querySelectorAll(sel)) {
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden') continue;
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                const info = {
                    tag: el.tagName,
                    cls: (el.className || '').toString().slice(0, 40),
                    aria: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 36),
                    w: Math.round(r.width),
                    h: Math.round(r.height),
                };
                if (r.height < 32 || r.width < 32) {
                    tinyTargets.push(info);
                } else if (r.height < 36 || r.width < 36) {
                    sub36Targets.push(info);
                }
            }
        }

        // Check whether any visible .ap-foil-card has a floating "Flip card" pill
        const flipPillsFound = Array.from(document.querySelectorAll('.ap-foil-wrap *'))
            .filter(el => el.children.length === 0 && /flip\s*card/i.test((el.textContent || '').trim()))
            .map(el => el.textContent.trim());

        return {
            label,
            vw,
            vh,
            scrollW,
            overflow,
            nativeSelectCount,
            hasMiddleDot,
            bannedHits,
            heroCanvases,
            headerHeight: headerRect ? Math.round(headerRect.height) : 0,
            navCount: navBoxes.length,
            navOverlaps,
            navMultiline,
            navClipped: navBoxes.filter(b => b.clipped).map(b => b.text),
            svgReports,
            heroMetrics,
            uppercaseEyebrows,
            clippedButtons: clippedButtons.slice(0, 15),
            tinyTargets: tinyTargets.slice(0, 25),
            sub36Targets: sub36Targets.slice(0, 25),
            flipPillsFound,
        };
    }""",
        {"label": label, "checkRomans": check_romans, "expectedRomans": EXPECTED_ROMANS},
    )


def attach_listeners(page, report, tag=""):
    prefix = f"[{tag}] " if tag else ""

    def on_console(msg):
        txt = msg.text
        if msg.type == "error":
            report["console_errors"].append(prefix + txt)
        elif msg.type == "warning":
            report["console_warnings"].append(prefix + txt)
            if re.search(r"webgl|glsl|shader|gl_|angle|swiftshader", txt, re.I):
                report["webgl_warnings"].append(prefix + txt)

    page.on("console", on_console)
    page.on("pageerror", lambda err: report["page_errors"].append(prefix + str(err)))
    page.on(
        "requestfailed",
        lambda req: report["failed_requests"].append({"url": prefix + req.url, "failure": req.failure}),
    )


def run_audit():
    QA_V4_DIR.mkdir(parents=True, exist_ok=True)
    httpd = start_server()

    report = {
        "console_errors": [],
        "console_warnings": [],
        "webgl_warnings": [],
        "page_errors": [],
        "failed_requests": [],
        "fonts": None,
        "metrics": [],
        "overlaps": {},
        "interactions": {},
        "screenshots": [],
    }

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # ========================
            # 1. DESKTOP (1440 x 900)
            # ========================
            context = browser.new_context(
                viewport={"width": 1440, "height": 900},
                accept_downloads=True,
                device_scale_factor=1,
            )
            context.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE_URL)
            page = context.new_page()
            attach_listeners(page, report, "desktop")

            # 1. v4_desktop_hero.png (1440x900)
            page.goto(BASE_URL + "/", wait_until="load")
            report["fonts"] = wait_for_fonts(page)
            page.wait_for_timeout(750)

            hero_metrics = check_layout_metrics(page, "v4_desktop_hero", check_romans=True)
            report["metrics"].append(hero_metrics)

            # Check hero pairwise overlaps & above-the-fold fit
            hm = hero_metrics["heroMetrics"]
            hero_overlaps = {}
            pairs = [
                ("placard", "orrery"),
                ("orrery", "heroCard"),
                ("orrery", "commandDock"),
                ("heroCard", "commandDock"),
                ("heroCardCol", "castingCue"),
                ("orrery", "castingCue"),
                ("castingCue", "commandDock"),
                ("heroCardCol", "chapterRail"),
                ("commandDock", "chapterRail"),
                ("header", "orrery"),
                ("header", "heroCard"),
            ]
            for k1, k2 in pairs:
                ov = boxes_overlap(hm.get(k1), hm.get(k2))
                if ov:
                    hero_overlaps[f"{k1}_vs_{k2}"] = ov
            report["overlaps"]["hero_default"] = {
                "pairs": hero_overlaps,
                "dock_fits_900": bool(hm.get("commandDock") and hm["commandDock"]["bottom"] <= 900),
                "dock_bottom": hm["commandDock"]["bottom"] if hm.get("commandDock") else None,
                "casting_cue_visible": bool(hm.get("castingCue")),
                "chapter_rail_visible": bool(hm.get("chapterRail")),
                "dock_single_row_height": hm["commandDock"]["height"] if hm.get("commandDock") else None,
            }

            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_hero.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_hero.png")

            # 2. v4_desktop_guided_tour.png (Click Guided Tour -> advance to Stop 2 Karmic Tail & check Stop 3 Love & Money)
            initial_hero_arcana = page.locator(".ap-hero-card-halo .ap-foil-wrap").first.get_attribute("data-arcana")
            page.locator(".ap-command-dock").get_by_role("button", name="Guided Tour", exact=True).click()
            page.wait_for_selector(".ap-tour-ribbon", state="visible")
            page.wait_for_timeout(450)
            stop1_arcana = page.locator(".ap-hero-card-halo .ap-foil-wrap").first.get_attribute("data-arcana")

            # Advance to Stop 2 (Karmic Tail)
            page.locator(".ap-tour-ribbon").get_by_role("button", name="Next tour stop").click()
            page.wait_for_timeout(720)
            stop2_id = page.locator(".ap-tour-ribbon").get_attribute("data-tour-stop")
            stop2_arcana = page.locator(".ap-hero-card-halo .ap-foil-wrap").first.get_attribute("data-arcana")
            stop2_camera = page.locator("svg.ap-orrery-svg g.ap-orrery-camera").evaluate(
                "el => el.style.transform || getComputedStyle(el).transform"
            )
            tour_metrics_s2 = check_layout_metrics(page, "v4_desktop_guided_tour_stop2", check_romans=True)
            report["metrics"].append(tour_metrics_s2)

            tm2 = tour_metrics_s2["heroMetrics"]
            tour_overlaps_s2 = {}
            for target_k in ["header", "placard", "orrery", "heroCard", "heroCardCol", "commandDock", "chapterRail"]:
                ov = boxes_overlap(tm2.get("tourRibbon"), tm2.get(target_k))
                if ov:
                    tour_overlaps_s2[f"tourRibbon_vs_{target_k}"] = ov
            report["overlaps"]["guided_tour_stop2"] = tour_overlaps_s2

            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_guided_tour.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_guided_tour.png")

            # Also check Stop 3 (Love & Money)
            page.locator(".ap-tour-ribbon").get_by_role("button", name="Next tour stop").click()
            page.wait_for_timeout(720)
            stop3_id = page.locator(".ap-tour-ribbon").get_attribute("data-tour-stop")
            stop3_arcana = page.locator(".ap-hero-card-halo .ap-foil-wrap").first.get_attribute("data-arcana")
            stop3_camera = page.locator("svg.ap-orrery-svg g.ap-orrery-camera").evaluate(
                "el => el.style.transform || getComputedStyle(el).transform"
            )
            stop3_narration = page.locator(".ap-tour-narration").inner_text().strip()
            tour_metrics_s3 = check_layout_metrics(page, "v4_desktop_guided_tour_stop3", check_romans=True)
            report["metrics"].append(tour_metrics_s3)
            tm3 = tour_metrics_s3["heroMetrics"]
            tour_overlaps_s3 = {}
            for target_k in ["header", "placard", "orrery", "heroCard", "heroCardCol", "commandDock", "chapterRail"]:
                ov = boxes_overlap(tm3.get("tourRibbon"), tm3.get(target_k))
                if ov:
                    tour_overlaps_s3[f"tourRibbon_vs_{target_k}"] = ov
            report["overlaps"]["guided_tour_stop3"] = {
                "pairs": tour_overlaps_s3,
                "dock_fits_900": bool(tm3.get("commandDock") and tm3["commandDock"]["bottom"] <= 900),
                "dock_bottom": tm3["commandDock"]["bottom"] if tm3.get("commandDock") else None,
            }
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_guided_tour_stop3.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_guided_tour_stop3.png")

            report["interactions"]["guided_tour"] = {
                "initial_arcana": initial_hero_arcana,
                "stop1_arcana": stop1_arcana,
                "stop2_id": stop2_id,
                "stop2_arcana": stop2_arcana,
                "stop2_camera": stop2_camera,
                "stop3_id": stop3_id,
                "stop3_arcana": stop3_arcana,
                "stop3_camera": stop3_camera,
                "stop3_narration": stop3_narration,
                "arcana_switched": (stop2_arcana != initial_hero_arcana) or (stop3_arcana != initial_hero_arcana),
                "stop2_overlaps": tour_overlaps_s2,
                "stop3_overlaps": tour_overlaps_s3,
                "dock_fits_900_tour": bool(tm3.get("commandDock") and tm3["commandDock"]["bottom"] <= 900),
                "passed": (
                    stop2_id == "karmic"
                    and stop3_id == "love_money"
                    and len(tour_overlaps_s2) == 0
                    and len(tour_overlaps_s3) == 0
                    and bool(tm3.get("commandDock") and tm3["commandDock"]["bottom"] <= 900)
                    and not stop3_narration.endswith("...")
                ),
            }

            # Exit tour cleanly
            page.locator(".ap-tour-ribbon").get_by_role("button", name="Exit tour", exact=True).click()
            page.wait_for_selector(".ap-tour-ribbon", state="hidden")
            page.wait_for_timeout(450)

            # Test casting cue click -> focuses day input & editing date hides cue, then reset
            cue_btn = page.locator(".ap-casting-cue")
            cue_visible_before = cue_btn.is_visible()
            if cue_visible_before:
                cue_btn.click()
                page.wait_for_timeout(150)
                day_input = page.locator(".ap-command-dock input[aria-label='Birth day']")
                day_input.fill("15")
                page.wait_for_timeout(200)
                cue_visible_after_edit = cue_btn.is_visible()
                # Reset back to default 14/July/1988 via Archive -> Reset
                page.locator(".ap-command-dock").get_by_role("button", name="Archive", exact=True).click()
                page.wait_for_selector(".ap-dock-popover", state="visible")
                page.locator(".ap-dock-popover").get_by_role("button", name="Reset", exact=True).click()
                page.wait_for_timeout(450)
            else:
                cue_visible_after_edit = None
            report["interactions"]["casting_cue"] = {
                "visible_on_default": cue_visible_before,
                "hidden_after_edit": cue_visible_after_edit is False,
                "passed": bool(cue_visible_before and cue_visible_after_edit is False),
            }

            # 3. v4_desktop_act2_spread.png (Act II — re-graded ivory-gold center card VIII — Justice)
            spread_sec = page.locator("section#act-spread")
            spread_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(750)
            spread_in_view = page.locator(".ap-fanned-trio.is-in-view").count() > 0
            center_arcana = page.locator(".ap-fan-slot.is-center .ap-foil-wrap").get_attribute("data-arcana")
            center_finish = page.locator(".ap-fan-slot.is-center .ap-foil-wrap").get_attribute("data-finish")
            act2_metrics = check_layout_metrics(page, "v4_desktop_act2_spread")
            report["metrics"].append(act2_metrics)
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act2_spread.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act2_spread.png")
            report["interactions"]["act2_spread"] = {
                "spread_in_view": spread_in_view,
                "center_arcana": center_arcana,
                "center_finish": center_finish,
                "flip_pills_found": act2_metrics["flipPillsFound"],
                "passed": spread_in_view and center_finish == "ivory-gold" and len(act2_metrics["flipPillsFound"]) == 0,
            }

            # 4. v4_desktop_vault_modal.png (Open 22 Arcana Vault -> inspect all 22 + flip one card + Active filter)
            spread_sec.get_by_role("button", name=re.compile(r"Open 22 Arcana Vault", re.I)).click()
            page.wait_for_selector(".ap-vault-dialog", state="visible")
            page.wait_for_timeout(450)
            vault_all_count = page.locator(".ap-vault-cell").count()
            # Flip Arcana #2 (High Priestess) inside the vault so we visually verify 3D flip inside cabinet
            vault_card_2 = page.locator(".ap-vault-cell[data-vault-arcana='2'] .ap-foil-scene")
            vault_card_2.click()
            page.wait_for_timeout(720)
            vault_card_2_flipped = vault_card_2.get_attribute("aria-pressed") == "true"
            vault_back_clips = page.evaluate(
                """() => {
                const clips = [];
                document.querySelectorAll('.ap-vault-cell').forEach(cell => {
                    const num = cell.getAttribute('data-vault-arcana');
                    const sc = cell.querySelector('.ap-foil-back-scroll');
                    if (sc && sc.scrollHeight > sc.clientHeight + 1) {
                        clips.push({ num, scrollH: sc.scrollHeight, clientH: sc.clientHeight, clippedPx: sc.scrollHeight - sc.clientHeight });
                    }
                });
                return clips;
            }"""
            )
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_vault_modal"))
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_vault_modal.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_vault_modal.png")

            # Click "Active in Your Matrix" filter
            page.locator(".ap-vault-filter-bar").get_by_role("tab", name=re.compile(r"Active in Your Matrix", re.I)).click()
            page.wait_for_timeout(400)
            vault_active_count = page.locator(".ap-vault-cell").count()
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_vault_active.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_vault_active.png")

            report["interactions"]["vault_modal"] = {
                "all_cards_count": vault_all_count,
                "active_cards_count": vault_active_count,
                "card_flipped_inside_vault": vault_card_2_flipped,
                "clipped_vault_cards": vault_back_clips,
                "passed": (
                    vault_all_count == 22
                    and 1 <= vault_active_count < 22
                    and vault_card_2_flipped
                    and len(vault_back_clips) == 0
                ),
            }
            page.keyboard.press("Escape")
            page.wait_for_selector(".ap-vault-dialog", state="hidden")
            page.wait_for_timeout(300)

            # 5. v4_desktop_act3_pair.png + v4_quote_card.png (1080x1350)
            fusion_sec = page.locator("section#act-fusion")
            fusion_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(750)

            # Click Partner A / Shared / Partner B lens on HarmonicFusionViz
            lens_root = page.locator("[data-harmonic-lens]").first
            lens_initial = lens_root.get_attribute("data-harmonic-lens")
            page.locator(".ap-fusion-viz-slot svg g[aria-label*='Spotlight']").nth(0).click()
            page.wait_for_timeout(350)
            lens_after_a = lens_root.get_attribute("data-harmonic-lens")
            synastry_a = page.locator(".ap-synastry-lens-card strong").first.inner_text().strip()

            page.locator(".ap-fusion-viz-slot svg g[aria-label*='Spotlight']").nth(1).click()
            page.wait_for_timeout(350)
            lens_after_b = lens_root.get_attribute("data-harmonic-lens")
            synastry_b = page.locator(".ap-synastry-lens-card strong").first.inner_text().strip()

            # Switch back to Shared Union lens via pill
            page.locator(".ap-synastry-lens-pills").get_by_role("tab", name="Shared Union", exact=True).click()
            page.wait_for_timeout(350)
            lens_after_shared = lens_root.get_attribute("data-harmonic-lens")

            # Click category filter 'Love & Trust', draw next card, test 'Copy question' & 'Save Quote PNG'
            page.locator(".ap-deck-filters").get_by_role("tab", name="Love & Trust", exact=True).click()
            page.wait_for_timeout(320)
            love_card1 = page.locator(".ap-deck-prompt-text").inner_text().strip()
            page.locator(".ap-deck-controls").get_by_role("button", name="Draw next card", exact=True).click()
            page.wait_for_timeout(480)
            love_card2 = page.locator(".ap-deck-prompt-text").inner_text().strip()
            deck_counter = page.locator(".ap-deck-card-foot").inner_text().strip()

            copy_btn = page.locator(".ap-deck-share-row").get_by_role("button", name=re.compile(r"Copy question", re.I))
            copy_btn.click()
            page.wait_for_timeout(250)
            copied_visible = page.locator(".ap-deck-share-row", has_text="Copied").count() > 0

            with page.expect_download() as dl_quote_info:
                page.locator(".ap-deck-share-row").get_by_role("button", name=re.compile(r"Save Quote PNG", re.I)).click()
            dl_quote = dl_quote_info.value
            quote_path = QA_V4_DIR / "v4_quote_card.png"
            dl_quote.save_as(str(quote_path))
            qw, qh, qb = read_png_dimensions(quote_path)

            fusion_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_act3_pair"))
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act3_pair.png"), full_page=False)
            report["screenshots"].extend(["qa/v4/v4_desktop_act3_pair.png", "qa/v4/v4_quote_card.png"])
            report["interactions"]["act3_pair"] = {
                "lens_initial": lens_initial,
                "lens_after_a": lens_after_a,
                "synastry_a": synastry_a,
                "lens_after_b": lens_after_b,
                "synastry_b": synastry_b,
                "lens_after_shared": lens_after_shared,
                "love_card1": love_card1[:70],
                "love_card2": love_card2[:70],
                "deck_counter": deck_counter,
                "copied_toast_visible": copied_visible,
                "quote_png": {"file": dl_quote.suggested_filename, "w": qw, "h": qh, "bytes": qb},
                "passed": (
                    lens_after_a == "A"
                    and lens_after_b == "B"
                    and lens_after_shared == "shared"
                    and love_card1 != love_card2
                    and copied_visible
                    and qw == 1080
                    and qh == 1350
                    and qb > 20000
                ),
            }

            # 6. v4_desktop_act4_horizon.png + v4_desktop_act4_meridian.png
            horizon_sec = page.locator("section#act-horizon")
            horizon_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(550)
            you_are_here_text = horizon_sec.locator("button", has_text="You are here").first.inner_text().strip()
            needle_before = horizon_sec.locator("g.ap-cha-needle").evaluate("el => el.style.transform")
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_act4_horizon"))
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act4_horizon.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act4_horizon.png")

            # Click a different decade (e.g. 50-60) to verify needle sweeps, then click back to You are here
            horizon_sec.locator("g.ap-cha-node").nth(5).click()
            page.wait_for_timeout(600)
            needle_after = horizon_sec.locator("g.ap-cha-needle").evaluate("el => el.style.transform")
            horizon_sec.locator("button", has_text="You are here").first.click()
            page.wait_for_timeout(450)

            # Scroll cleanly to the 7-ring Reflection Meridian & 5-vertex proof strip
            meridian_wrap = page.locator(".ap-act4-meridian-wrap")
            meridian_wrap.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(450)
            meridian_rings_count = meridian_wrap.locator("svg g.ap-rm-ring-btn").count()
            meridian_text = meridian_wrap.inner_text()
            has_raw_camel_ids = ("topHeart" in meridian_text) or ("leftHeart" in meridian_text)
            horizon_text = horizon_sec.inner_text()
            has_unicode_arrow = "\u2192" in horizon_text and "->" not in horizon_text
            proof_plaques_count = page.locator(".ap-proof-strip .ap-proof-plaque").count()
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act4_meridian.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act4_meridian.png")

            # Scroll slightly lower if needed to also inspect 5-vertex arithmetic proof strip cleanly
            page.locator(".ap-proof-strip").evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'center' })")
            page.wait_for_timeout(300)
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act4_proof_strip.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act4_proof_strip.png")

            report["interactions"]["act4_horizon_meridian"] = {
                "you_are_here_text": you_are_here_text,
                "needle_before": needle_before,
                "needle_after": needle_after,
                "has_unicode_arrow": has_unicode_arrow,
                "has_raw_camel_ids": has_raw_camel_ids,
                "meridian_rings_count": meridian_rings_count,
                "proof_plaques_count": proof_plaques_count,
                "passed": (
                    "Age 38" in you_are_here_text
                    and needle_before != needle_after
                    and has_unicode_arrow
                    and not has_raw_camel_ids
                    and meridian_rings_count == 7
                    and proof_plaques_count == 5
                ),
            }

            # 7. v4_desktop_act5_book_closed.png & v4_desktop_act5_book_open.png (+ editions check)
            editions_sec = page.locator("section#act-editions")
            editions_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(500)
            book_root = editions_sec.locator(".ap-book-root")
            book_closed_attr = book_root.get_attribute("data-book-open")
            editions_text = editions_sec.inner_text()
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_act5_book_closed"))
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act5_book_closed.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act5_book_closed.png")

            # Click the 3D hardcover monograph to swing open
            editions_sec.locator(".ap-book-closed-btn").click()
            page.wait_for_selector(".ap-book-spread-shell", state="visible")
            page.wait_for_timeout(650)
            book_open_attr = book_root.get_attribute("data-book-open")
            spread_text = editions_sec.locator(".ap-book-spread-shell").inner_text()
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_act5_book_open"))
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act5_book_open.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act5_book_open.png")

            # Also scroll to view the full Personal Folio ($9.99) + Couples Edition ($19.99) slabs cleanly
            page.locator(".ap-editions-pair-grid").evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'center' })")
            page.wait_for_timeout(300)
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_act5_editions.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_act5_editions.png")

            report["interactions"]["act5_book_and_editions"] = {
                "book_closed_initial": book_closed_attr == "false",
                "book_open_after_click": book_open_attr == "true",
                "spread_has_plate1_and_2": ("Plate I" in spread_text and "Plate II" in spread_text),
                "has_999": "$9.99" in editions_text,
                "has_1999": "$19.99" in editions_text,
                "has_499": "$4.99" in editions_text,
                "passed": (
                    book_closed_attr == "false"
                    and book_open_attr == "true"
                    and "Plate I" in spread_text
                    and "Plate II" in spread_text
                    and "$9.99" in editions_text
                    and "$19.99" in editions_text
                    and "$4.99" not in editions_text
                ),
            }

            # Close book cover cleanly before fullPage screenshot
            editions_sec.locator(".ap-book-close-cover-btn").click()
            page.wait_for_timeout(300)

            # 8. v4_desktop_home_full.png (after scroll observers triggered, scrolled cleanly back to top)
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(500)
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_home_full.png"), full_page=True)
            report["screenshots"].append("qa/v4/v4_desktop_home_full.png")

            # Check Chapter Rail hides cleanly below 1280px (test at 1260x900)
            page.set_viewport_size({"width": 1260, "height": 900})
            page.wait_for_timeout(250)
            rail_display_1260 = page.locator(".ap-chapter-rail").evaluate("el => getComputedStyle(el).display")
            page.set_viewport_size({"width": 1440, "height": 900})
            page.wait_for_timeout(250)
            rail_display_1440 = page.locator(".ap-chapter-rail").evaluate("el => getComputedStyle(el).display")
            report["interactions"]["chapter_rail_responsive"] = {
                "display_1440": rail_display_1440,
                "display_1260": rail_display_1260,
                "passed": rail_display_1440 != "none" and rail_display_1260 == "none",
            }

            # 9. Partner Invite Studio -> v4_desktop_partner_unseal.png & v4_desktop_partner_revealed.png
            page.locator("header .ap-header-invite-pill").click()
            page.wait_for_selector("#invite-panel-title", state="visible")
            page.fill("#invite-name-input", "Claire")
            page.get_by_role("button", name=re.compile(r"Stamp wax-sealed link", re.I)).click()
            page.wait_for_selector("#generated-invite-url", state="visible")
            page.wait_for_timeout(250)
            invite_url = page.locator("#generated-invite-url").input_value()
            invite_has_prefix = "#invite=ap1." in invite_url
            invite_leaks_date = any(s in invite_url for s in ["1988-07-14", "1988", "07-14", "19880714"])
            page.keyboard.press("Escape")
            page.wait_for_selector("#invite-panel-title", state="hidden")

            partner_page = context.new_page()
            attach_listeners(partner_page, report, "partner")
            partner_page.goto(invite_url, wait_until="load")
            wait_for_fonts(partner_page)
            partner_page.wait_for_selector(".ap-unseal-envelope", state="visible")
            partner_page.wait_for_timeout(500)
            unseal_text = partner_page.locator(".ap-unseal-envelope").inner_text()
            report["metrics"].append(check_layout_metrics(partner_page, "v4_desktop_partner_unseal", check_romans=True))
            partner_page.screenshot(path=str(QA_V4_DIR / "v4_desktop_partner_unseal.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_partner_unseal.png")

            partner_page.locator(".ap-unseal-envelope input[aria-label='Your birth day']").fill("8")
            partner_page.locator(".ap-unseal-envelope .ap-dock-month-trigger").click()
            partner_page.wait_for_selector(".ap-unseal-envelope .ap-dock-popover", state="visible")
            partner_page.locator(".ap-unseal-envelope .ap-month-cell", has_text="Mar").click()
            partner_page.locator(".ap-unseal-envelope input[aria-label='Your birth year']").fill("1992")
            partner_page.locator(".ap-unseal-envelope input[aria-label*='name']").fill("Julian")
            partner_page.locator(".ap-unseal-envelope").get_by_role("button", name=re.compile(r"Break Seal", re.I)).click()

            partner_page.wait_for_selector("text=Seal broken with Claire", state="visible", timeout=3500)
            partner_page.wait_for_timeout(1150)
            revealed_h1 = partner_page.locator("h1").inner_text().strip()
            revealed_sub = partner_page.locator(".ap-hero-subcaption").inner_text().strip()
            has_twin_orbits = (
                partner_page.locator("svg.ap-orrery-svg .ap-orbit-a").count() > 0
                and partner_page.locator("svg.ap-orrery-svg .ap-orbit-b").count() > 0
            )
            report["metrics"].append(check_layout_metrics(partner_page, "v4_desktop_partner_revealed", check_romans=True))
            partner_page.screenshot(path=str(QA_V4_DIR / "v4_desktop_partner_revealed.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_desktop_partner_revealed.png")
            report["interactions"]["partner_unseal"] = {
                "invite_has_ap1": invite_has_prefix,
                "invite_leaks_date": invite_leaks_date,
                "mentions_claire": "Claire" in unseal_text,
                "revealed_h1": revealed_h1,
                "revealed_sub": revealed_sub,
                "has_twin_orbits": has_twin_orbits,
                "passed": (
                    invite_has_prefix
                    and not invite_leaks_date
                    and "Claire" in unseal_text
                    and "Shared" in revealed_h1
                    and has_twin_orbits
                ),
            }
            partner_page.close()

            # 10. v4_sample_print.pdf (8-page A4 underwriting PDF)
            page.goto(BASE_URL + "/sample-report", wait_until="load")
            wait_for_fonts(page)
            page.wait_for_timeout(400)
            report["metrics"].append(check_layout_metrics(page, "v4_desktop_sample_report"))
            page.emulate_media(media="print")
            page.wait_for_timeout(350)
            pdf_path = QA_V4_DIR / "v4_sample_print.pdf"
            page.pdf(path=str(pdf_path), format="A4", print_background=True)
            pdf_pages = count_pdf_pages(pdf_path)
            report["screenshots"].append("qa/v4/v4_sample_print.pdf")
            report["interactions"]["sample_pdf"] = {
                "bytes": pdf_path.stat().st_size,
                "pages": pdf_pages,
                "passed": pdf_pages == 8 and pdf_path.stat().st_size > 100000,
            }
            page.emulate_media(media="screen")

            # 11. v4_desktop_methodology.png
            page.goto(BASE_URL + "/methodology", wait_until="load")
            wait_for_fonts(page)
            page.wait_for_timeout(350)
            meth_metrics = check_layout_metrics(page, "v4_desktop_methodology")
            report["metrics"].append(meth_metrics)
            page.screenshot(path=str(QA_V4_DIR / "v4_desktop_methodology.png"), full_page=True)
            report["screenshots"].append("qa/v4/v4_desktop_methodology.png")
            report["interactions"]["methodology_eyebrows"] = {
                "uppercase_eyebrows": meth_metrics["uppercaseEyebrows"],
                "passed": len(meth_metrics["uppercaseEyebrows"]) == 0,
            }

            context.close()

            # ========================
            # 2. MOBILE (390 x 844)
            # ========================
            m_context = browser.new_context(
                viewport={"width": 390, "height": 844},
                device_scale_factor=2,
                is_mobile=True,
                has_touch=True,
            )
            m_page = m_context.new_page()
            attach_listeners(m_page, report, "mobile")

            # 12a. v4_mobile_hero.png
            m_page.goto(BASE_URL + "/", wait_until="load")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(600)
            m_hero_metrics = check_layout_metrics(m_page, "v4_mobile_hero", check_romans=True)
            report["metrics"].append(m_hero_metrics)
            m_page.screenshot(path=str(QA_V4_DIR / "v4_mobile_hero.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_mobile_hero.png")

            # 12b. v4_mobile_horizon.png (+ v4_mobile_meridian.png)
            m_horizon = m_page.locator("section#act-horizon")
            m_horizon.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(500)
            report["metrics"].append(check_layout_metrics(m_page, "v4_mobile_horizon"))
            m_page.screenshot(path=str(QA_V4_DIR / "v4_mobile_horizon.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_mobile_horizon.png")

            m_meridian = m_page.locator(".ap-act4-meridian-wrap")
            m_meridian.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(450)
            m_mobile_bar_visible = m_meridian.locator(".ap-rm-mobile-bar").is_visible()
            report["metrics"].append(check_layout_metrics(m_page, "v4_mobile_meridian"))
            m_page.screenshot(path=str(QA_V4_DIR / "v4_mobile_meridian.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_mobile_meridian.png")

            # 12c. v4_mobile_book_open.png
            m_editions = m_page.locator("section#act-editions")
            m_editions.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(450)
            m_editions.locator(".ap-book-closed-btn").click()
            m_page.wait_for_selector(".ap-book-spread-shell", state="visible")
            m_page.wait_for_timeout(600)
            m_editions.locator(".ap-book-spread-shell").evaluate("el => { el.scrollIntoView({ behavior: 'instant', block: 'start' }); window.scrollBy(0, -72); }")
            m_page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(m_page, "v4_mobile_book_open"))
            m_page.screenshot(path=str(QA_V4_DIR / "v4_mobile_book_open.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_mobile_book_open.png")

            # 12d. v4_mobile_vault.png (also flip Card #2 on mobile to verify 0 clipping & >= 34px touch targets)
            m_spread = m_page.locator("section#act-spread")
            m_spread.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(350)
            m_spread.get_by_role("button", name=re.compile(r"Open 22 Arcana Vault", re.I)).click()
            m_page.wait_for_selector(".ap-vault-dialog", state="visible")
            m_page.wait_for_timeout(450)
            m_page.locator(".ap-vault-cell[data-vault-arcana='2'] .ap-foil-scene").click()
            m_page.wait_for_timeout(650)
            m_vault_clips = m_page.evaluate(
                """() => {
                const clips = [];
                document.querySelectorAll('.ap-vault-cell').forEach(cell => {
                    const num = cell.getAttribute('data-vault-arcana');
                    const sc = cell.querySelector('.ap-foil-back-scroll');
                    if (sc && sc.scrollHeight > sc.clientHeight + 1) {
                        clips.push({ num, scrollH: sc.scrollHeight, clientH: sc.clientHeight, clippedPx: sc.scrollHeight - sc.clientHeight });
                    }
                });
                return clips;
            }"""
            )
            report["metrics"].append(check_layout_metrics(m_page, "v4_mobile_vault"))
            m_page.screenshot(path=str(QA_V4_DIR / "v4_mobile_vault.png"), full_page=False)
            report["screenshots"].append("qa/v4/v4_mobile_vault.png")

            report["interactions"]["mobile_checks"] = {
                "chapter_rail_hidden_mobile": m_hero_metrics["heroMetrics"]["chapterRail"] is None,
                "mobile_meridian_bar_visible": m_mobile_bar_visible,
                "mobile_vault_clips": m_vault_clips,
                "passed": (m_hero_metrics["heroMetrics"]["chapterRail"] is None) and m_mobile_bar_visible and len(m_vault_clips) == 0,
            }

            m_context.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    report_path = QA_V4_DIR / "audit_v4_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"V4 Audit report saved to {report_path}")

    # Print concise summary to stdout
    print(f"console_errors={len(report['console_errors'])}, webgl_warnings={len(report['webgl_warnings'])}, page_errors={len(report['page_errors'])}, failed_requests={len(report['failed_requests'])}")
    print(f"fonts={report['fonts']}")
    for k, v in report["interactions"].items():
        print(f"interaction[{k}]: passed={v.get('passed')} -> {v}")
    for m in report["metrics"]:
        svg_issues = sum(len(s["issues"]) for s in m["svgReports"])
        print(
            f"metric[{m['label']}]: overflow={m['overflow']} (scrollW={m['scrollW']}/{m['vw']}), "
            f"selects={m['nativeSelectCount']}, dot={m['hasMiddleDot']}, banned={m['bannedHits']}, "
            f"svgIssues={svg_issues}, tinyTargets={len(m['tinyTargets'])}, sub36={len(m['sub36Targets'])}, "
            f"upperEyebrows={len(m['uppercaseEyebrows'])}, clippedBtns={len(m['clippedButtons'])}"
        )
        if svg_issues > 0:
            for s in m["svgReports"]:
                if s["issues"]:
                    print(f"   SVG[{s['kind']}] issues: {s['issues']}")
        if m["tinyTargets"]:
            print(f"   tinyTargets: {m['tinyTargets']}")
        if m["sub36Targets"]:
            print(f"   sub36Targets: {m['sub36Targets']}")
        if m["clippedButtons"]:
            print(f"   clippedButtons: {m['clippedButtons']}")
    print("overlaps:", json.dumps(report["overlaps"], indent=2))


if __name__ == "__main__":
    run_audit()
