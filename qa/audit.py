import http.server
import json
import os
import re
import socketserver
import struct
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
QA_DIR = ROOT / "qa"
PORT = 4173
BASE_URL = f"http://127.0.0.1:{PORT}"


class SpaHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def do_GET(self):
        clean_path = self.path.split("?", 1)[0].split("#", 1)[0]
        target = DIST_DIR / clean_path.lstrip("/")
        if clean_path != "/" and not target.exists() and "." not in Path(clean_path).name:
            self.path = "/index.html"
        return super().do_GET()

    def log_message(self, format, *args):
        pass


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def start_server():
    httpd = ReusableTCPServer(("127.0.0.1", PORT), SpaHandler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd


def read_png_dimensions(path: Path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("Not a valid PNG signature")
    width, height = struct.unpack(">II", data[16:24])
    return width, height, len(data)


def check_layout_metrics(page, label: str):
    return page.evaluate(
        """(label) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const scrollW = document.documentElement.scrollWidth;
        const overflow = scrollW > vw + 1;

        // Check header nav links: single line, no overlap, no right clipping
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
                clipped: headerRect ? (r.right > headerRect.right + 1 || r.left < headerRect.left - 1) : false
            };
        });
        let navOverlaps = [];
        for (let i = 0; i < navBoxes.length; i++) {
            for (let j = i + 1; j < navBoxes.length; j++) {
                const a = navBoxes[i], b = navBoxes[j];
                if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
                    navOverlaps.push([a.text, b.text]);
                }
            }
        }
        const navMultiline = navBoxes.filter(b => b.height > 48).map(b => b.text);

        // Check SVG octagram text bounding boxes
        const svg = document.querySelector('svg.ap-plate-svg');
        let svgTextIssues = [];
        let svgTextCount = 0;
        if (svg) {
            const svgRect = svg.getBoundingClientRect();
            const texts = Array.from(svg.querySelectorAll('text')).map(el => {
                const r = el.getBoundingClientRect();
                return {
                    text: el.textContent.trim(),
                    left: r.left,
                    right: r.right,
                    top: r.top,
                    bottom: r.bottom,
                    width: r.width,
                    height: r.height
                };
            });
            svgTextCount = texts.length;
            for (const t of texts) {
                if (t.left < svgRect.left - 1 || t.right > svgRect.right + 1 || t.top < svgRect.top - 1 || t.bottom > svgRect.bottom + 1) {
                    svgTextIssues.push({ kind: 'clipped_outside_svg', text: t.text });
                }
            }
            for (let i = 0; i < texts.length; i++) {
                for (let j = i + 1; j < texts.length; j++) {
                    const a = texts[i], b = texts[j];
                    // Allow tiny 1px tolerance for anti-aliased glyph boxes
                    const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                    const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                    if (overlapX > 1.5 && overlapY > 1.5) {
                        svgTextIssues.push({ kind: 'overlap', a: a.text, b: b.text, overlapX: Math.round(overlapX), overlapY: Math.round(overlapY) });
                    }
                }
            }
        }

        // Above-the-fold check (H1 + date input + octagram plate)
        const h1 = document.querySelector('h1');
        const h1Rect = h1 ? h1.getBoundingClientRect() : null;
        const dayInput = document.querySelector('#solo-a-day');
        const dayRect = dayInput ? dayInput.getBoundingClientRect() : null;
        const svgRect = svg ? svg.getBoundingClientRect() : null;

        return {
            label,
            vw,
            vh,
            scrollW,
            overflow,
            navCount: navBoxes.length,
            navOverlaps,
            navMultiline,
            navClipped: navBoxes.filter(b => b.clipped).map(b => b.text),
            svgTextCount,
            svgTextIssues,
            aboveFold: {
                h1Visible: h1Rect ? (h1Rect.top >= 0 && h1Rect.bottom <= vh) : null,
                h1Bottom: h1Rect ? Math.round(h1Rect.bottom) : null,
                dateInputVisible: dayRect ? (dayRect.top >= 0 && dayRect.bottom <= vh) : null,
                dateInputBottom: dayRect ? Math.round(dayRect.bottom) : null,
                plateVisible: svgRect ? (svgRect.top < vh && svgRect.bottom > 0) : null,
                plateTop: svgRect ? Math.round(svgRect.top) : null,
                plateBottom: svgRect ? Math.round(svgRect.bottom) : null,
            }
        };
    }""",
        label,
    )


def wait_for_fonts(page):
    return page.evaluate(
        """async () => {
        try {
            await document.fonts.ready;
        } catch (e) {}
        const loaded = [];
        for (const f of document.fonts) {
            if (f.status === 'loaded') {
                loaded.push(`${f.family}:${f.weight}:${f.style}`);
            }
        }
        return {
            total: document.fonts.size,
            loadedCount: loaded.length,
            loadedSample: Array.from(new Set(loaded)).slice(0, 12)
        };
    }"""
    )


def run_audit():
    QA_DIR.mkdir(parents=True, exist_ok=True)
    httpd = start_server()

    report = {
        "console_errors": [],
        "page_errors": [],
        "failed_requests": [],
        "fonts": None,
        "metrics": [],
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
            page = context.new_page()

            page.on(
                "console",
                lambda msg: report["console_errors"].append(msg.text)
                if msg.type == "error"
                else None,
            )
            page.on("pageerror", lambda err: report["page_errors"].append(str(err)))
            page.on(
                "requestfailed",
                lambda req: report["failed_requests"].append(
                    {"url": req.url, "failure": req.failure}
                ),
            )

            # 1a. Home page (1440x900)
            page.goto(BASE_URL + "/", wait_until="networkidle")
            report["fonts"] = wait_for_fonts(page)
            page.wait_for_timeout(250)

            report["metrics"].append(check_layout_metrics(page, "desktop_home"))
            page.screenshot(path=str(QA_DIR / "desktop_home_top.png"), full_page=False)
            report["screenshots"].append("qa/desktop_home_top.png")
            page.screenshot(path=str(QA_DIR / "desktop_home_full.png"), full_page=True)
            report["screenshots"].append("qa/desktop_home_full.png")

            # 1b. Live birth date change responsiveness (< 1000ms)
            initial_core = page.locator(".ap-ledger-row .ap-ledger-value").first.inner_text()
            t0 = time.perf_counter()
            page.fill("#solo-a-day", "22")
            page.select_option("#solo-a-month", "11")
            page.fill("#solo-a-year", "1991")
            # For 1991-11-22: A=22, B=11, C=20, D=8, E=7
            page.wait_for_function(
                "() => document.querySelector('.ap-ledger-row .ap-ledger-value')?.textContent?.trim() === '7'",
                timeout=1500,
            )
            dt_ms = round((time.perf_counter() - t0) * 1000, 1)
            updated_core = page.locator(".ap-ledger-row .ap-ledger-value").first.inner_text()
            report["interactions"]["live_date_update"] = {
                "initial_core": initial_core,
                "updated_core": updated_core,
                "latency_ms": dt_ms,
                "passed": initial_core == "4" and updated_core == "7" and dt_ms < 1000,
            }

            # Reset back to 1988-07-14
            page.get_by_role("button", name="Reset").click()
            page.wait_for_function(
                "() => document.querySelector('.ap-ledger-row .ap-ledger-value')?.textContent?.trim() === '4'",
                timeout=1500,
            )

            # 1c. Formula Drawer (click octagram node D2 or E)
            # Click D2 on SVG (aria-label contains "Karmic Tail Entrance" or similar; find node with value 15 or inspect D2 via aria-label)
            d2_node = page.locator("svg.ap-plate-svg g.ap-plate-node[aria-label*='Karmic']").first
            if d2_node.count() == 0:
                d2_node = page.locator("svg.ap-plate-svg g.ap-plate-node").nth(4)
            d2_node.click()
            page.wait_for_selector(".ap-drawer", state="visible")
            page.wait_for_timeout(250)
            drawer_title = page.locator("#formula-drawer-title").inner_text()
            report["interactions"]["formula_drawer"] = {
                "opened_title": drawer_title,
                "has_formula": page.locator(".ap-drawer").inner_text().count("=") >= 1,
                "parent_chips": page.locator(".ap-drawer .ap-parent-chip").count(),
            }
            page.screenshot(path=str(QA_DIR / "desktop_formula_drawer.png"), full_page=False)
            report["screenshots"].append("qa/desktop_formula_drawer.png")
            page.keyboard.press("Escape")
            page.wait_for_selector(".ap-drawer", state="hidden")

            # 1d. Invite Panel + Link generation & privacy check
            page.get_by_role("button", name="Invite your partner").click()
            page.wait_for_selector("#invite-panel-title", state="visible")
            page.fill("#invite-name-input", "Claire")
            page.get_by_role("button", name="Create invite link").click()
            page.wait_for_selector("#generated-invite-url", state="visible")
            invite_url = page.locator("#generated-invite-url").input_value()
            page.wait_for_timeout(200)
            page.screenshot(path=str(QA_DIR / "desktop_invite_panel.png"), full_page=False)
            report["screenshots"].append("qa/desktop_invite_panel.png")

            invite_has_prefix = "#invite=ap1." in invite_url
            invite_leaks_date = any(
                s in invite_url for s in ["1988-07-14", "1988", "07-14", "19880714"]
            )
            report["interactions"]["invite_link"] = {
                "url": invite_url,
                "has_ap1_prefix": invite_has_prefix,
                "leaks_raw_birth_date": invite_leaks_date,
                "passed": invite_has_prefix and not invite_leaks_date,
            }
            page.keyboard.press("Escape")
            page.wait_for_selector("#invite-panel-title", state="hidden")

            # 1e. Poster Export Modal + real 1080x1920 PNG download
            page.get_by_role("button", name="Export 9:16 poster").click()
            page.wait_for_selector("#poster-export-title", state="visible")
            page.wait_for_selector(".ap-poster-preview img", state="visible")
            page.wait_for_timeout(300)
            page.screenshot(path=str(QA_DIR / "desktop_poster_modal.png"), full_page=False)
            report["screenshots"].append("qa/desktop_poster_modal.png")

            with page.expect_download() as dl_info:
                page.get_by_role("button", name=re.compile(r"Download PNG")).click()
            download = dl_info.value
            poster_path = QA_DIR / "poster_export.png"
            download.save_as(str(poster_path))
            pw, ph, pbytes = read_png_dimensions(poster_path)
            report["interactions"]["poster_export"] = {
                "filename": download.suggested_filename,
                "width": pw,
                "height": ph,
                "bytes": pbytes,
                "passed": pw == 1080 and ph == 1920 and pbytes > 20000,
            }
            report["screenshots"].append("qa/poster_export.png")
            page.keyboard.press("Escape")
            page.wait_for_selector("#poster-export-title", state="hidden")

            # 1f. Checkout Modal + Local Unlock
            page.get_by_role("button", name=re.compile(r"Unlock Personal Folio|Personal Folio", re.I)).first.click()
            page.wait_for_selector("#checkout-modal-title", state="visible")
            page.wait_for_timeout(200)
            modal_text = page.locator(".ap-modal").inner_text()
            page.screenshot(path=str(QA_DIR / "desktop_checkout_modal.png"), full_page=False)
            report["screenshots"].append("qa/desktop_checkout_modal.png")
            page.get_by_role("button", name="Preview complete report locally").click()
            page.wait_for_selector("#unlocked-report", state="visible")
            report["interactions"]["checkout_unlock"] = {
                "modal_has_999": "$9.99" in modal_text,
                "modal_has_7day_refund": "7-day refund" in modal_text.lower(),
                "unlocked_report_visible": page.locator("#unlocked-report").is_visible(),
            }
            # Clear localStorage unlocks so clean state for partner join
            page.evaluate("() => localStorage.removeItem('arcanapair_demo_unlocks_v1')")

            # 1g. Partner B Join Flow via generated #invite=ap1... URL in a fresh page
            partner_page = context.new_page()
            partner_page.on(
                "console",
                lambda msg: report["console_errors"].append("[partner] " + msg.text)
                if msg.type == "error"
                else None,
            )
            partner_page.on(
                "pageerror",
                lambda err: report["page_errors"].append("[partner] " + str(err)),
            )
            partner_page.goto(invite_url, wait_until="networkidle")
            wait_for_fonts(partner_page)
            partner_page.wait_for_selector(".ap-invite-banner", state="visible")
            banner_text = partner_page.locator(".ap-invite-banner").inner_text()
            # Enter Partner B date: 1992-03-08
            partner_page.fill("#invite-b-name", "Julian")
            partner_page.fill("#invite-b-day", "8")
            partner_page.select_option("#invite-b-month", "3")
            partner_page.fill("#invite-b-year", "1992")
            partner_page.get_by_role("button", name="Reveal pair matrix").click()
            partner_page.wait_for_selector("text=Pair synthesis", state="visible")
            partner_page.wait_for_timeout(300)
            partner_h1 = partner_page.locator("h1").inner_text()
            partner_page.screenshot(path=str(QA_DIR / "desktop_partner_join.png"), full_page=False)
            report["screenshots"].append("qa/desktop_partner_join.png")
            report["metrics"].append(check_layout_metrics(partner_page, "desktop_partner_join"))
            report["interactions"]["partner_join"] = {
                "banner_mentions_claire": "Claire" in banner_text,
                "url_still_hides_1988": "1988" not in partner_page.url,
                "h1_after_reveal": partner_h1,
                "pair_synthesis_visible": partner_page.locator("text=Pair synthesis").is_visible(),
            }
            partner_page.close()

            # 1h. /sample-report (fullPage + print emulation + PDF)
            page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(page, "desktop_sample_report"))
            page.screenshot(path=str(QA_DIR / "desktop_sample_report.png"), full_page=True)
            report["screenshots"].append("qa/desktop_sample_report.png")

            # Print emulation screenshot + PDF
            page.emulate_media(media="print")
            page.wait_for_timeout(200)
            page.screenshot(path=str(QA_DIR / "desktop_sample_print.png"), full_page=False)
            report["screenshots"].append("qa/desktop_sample_print.png")
            page.pdf(path=str(QA_DIR / "sample_report_print.pdf"), format="A4", print_background=True)
            report["screenshots"].append("qa/sample_report_print.pdf")
            page.emulate_media(media="screen")

            # 1i. /methodology (fullPage)
            page.goto(BASE_URL + "/methodology", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(page, "desktop_methodology"))
            page.screenshot(path=str(QA_DIR / "desktop_methodology.png"), full_page=True)
            report["screenshots"].append("qa/desktop_methodology.png")

            # 1j. /legal (fullPage)
            page.goto(BASE_URL + "/legal", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(page, "desktop_legal"))
            page.screenshot(path=str(QA_DIR / "desktop_legal.png"), full_page=True)
            report["screenshots"].append("qa/desktop_legal.png")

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
            m_page.on(
                "console",
                lambda msg: report["console_errors"].append("[mobile] " + msg.text)
                if msg.type == "error"
                else None,
            )
            m_page.on(
                "pageerror",
                lambda err: report["page_errors"].append("[mobile] " + str(err)),
            )

            m_page.goto(BASE_URL + "/", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(m_page, "mobile_home"))
            m_page.screenshot(path=str(QA_DIR / "mobile_home_top.png"), full_page=False)
            report["screenshots"].append("qa/mobile_home_top.png")
            m_page.screenshot(path=str(QA_DIR / "mobile_home_full.png"), full_page=True)
            report["screenshots"].append("qa/mobile_home_full.png")

            # Mobile pair / compat mode
            m_page.get_by_role("tab", name="Compare two dates").click()
            m_page.wait_for_selector("text=Pair synthesis", state="visible")
            m_page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(m_page, "mobile_compat"))
            m_page.screenshot(path=str(QA_DIR / "mobile_compat.png"), full_page=False)
            report["screenshots"].append("qa/mobile_compat.png")

            # Mobile /sample-report top
            m_page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(250)
            report["metrics"].append(check_layout_metrics(m_page, "mobile_sample_report"))
            m_page.screenshot(path=str(QA_DIR / "mobile_sample_report.png"), full_page=False)
            report["screenshots"].append("qa/mobile_sample_report.png")

            m_context.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    report_path = QA_DIR / "audit_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    run_audit()
