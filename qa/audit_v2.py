import http.server
import json
import re
import socketserver
import struct
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
QA_V2_DIR = ROOT / "qa" / "v2"
PORT = 4179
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
        raise ValueError(f"Not a valid PNG signature: {path}")
    width, height = struct.unpack(">II", data[16:24])
    return width, height, len(data)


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

        // Native <select> check
        const nativeSelectCount = document.querySelectorAll('select').length;

        // Middle-dot check in visible text
        const bodyText = document.body ? document.body.innerText : '';
        const hasMiddleDot = bodyText.includes('\\u00b7');

        // Banned strings check in live DOM
        const bannedHits = [];
        for (const [k, rx] of [
            ['paddle', /paddle/i],
            ['lemonsqueezy', /lemon\\s*squeezy|lemonsqueezy/i],
            ['price_499', /\\$4\\.99/],
        ]) {
            if (rx.test(bodyText)) bannedHits.push(k);
        }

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
        const navMultiline = navBoxes.filter(b => b.height > 44).map(b => b.text);
        const headerHeight = headerRect ? Math.round(headerRect.height) : 0;

        // Check ALL visible octagram SVGs on page
        const svgs = Array.from(document.querySelectorAll('svg.ap-plate-svg')).filter(el => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
        });
        let svgReports = [];
        for (let sIdx = 0; sIdx < svgs.length; sIdx++) {
            const svg = svgs[sIdx];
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
                    height: r.height,
                };
            }).filter(t => t.width > 0 && t.height > 0);

            const issues = [];
            for (const t of texts) {
                if (t.left < svgRect.left - 1 || t.right > svgRect.right + 1 || t.top < svgRect.top - 1 || t.bottom > svgRect.bottom + 1) {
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
            const romansPresent = checkRomans
                ? expectedRomans.filter(rn => texts.some(t => t.text === rn))
                : null;
            const romansMissing = checkRomans
                ? expectedRomans.filter(rn => !texts.some(t => t.text === rn))
                : null;

            svgReports.push({
                index: sIdx,
                width: Math.round(svgRect.width),
                height: Math.round(svgRect.height),
                textCount: texts.length,
                issues,
                romansCount: romansPresent ? romansPresent.length : null,
                romansMissing,
            });
        }

        // Above-the-fold checks for desktop workbench
        const h1 = document.querySelector('h1');
        const h1Rect = h1 ? h1.getBoundingClientRect() : null;
        const consoleEl = document.querySelector('.ap-console-dock');
        const consoleRect = consoleEl ? consoleEl.getBoundingClientRect() : null;
        const plateEl = document.querySelector('.ap-plate-frame');
        const plateRect = plateEl ? plateEl.getBoundingClientRect() : null;
        const folioEl = document.querySelector('.ap-ivory-folio');
        const folioRect = folioEl ? folioEl.getBoundingClientRect() : null;
        const rulerEl = document.querySelector('.ap-ruler-bar');
        const rulerRect = rulerEl ? rulerEl.getBoundingClientRect() : null;

        // Check button text truncation / clipping inside workbench
        const clippedButtons = [];
        for (const btn of document.querySelectorAll('.ap-atelier-stage button, header button')) {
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

        // Check tiny touch targets on mobile
        const tinyTargets = [];
        if (vw <= 450) {
            for (const el of document.querySelectorAll('header button, .ap-atelier-stage button, .ap-atelier-stage input')) {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.height < 30 || r.width < 30) {
                    tinyTargets.push({
                        tag: el.tagName,
                        aria: el.getAttribute('aria-label') || el.innerText.trim().slice(0, 30),
                        w: Math.round(r.width),
                        h: Math.round(r.height),
                    });
                }
            }
        }

        return {
            label,
            vw,
            vh,
            scrollW,
            overflow,
            nativeSelectCount,
            hasMiddleDot,
            bannedHits,
            headerHeight,
            navCount: navBoxes.length,
            navOverlaps,
            navMultiline,
            navClipped: navBoxes.filter(b => b.clipped).map(b => b.text),
            svgReports,
            clippedButtons: clippedButtons.slice(0, 15),
            tinyTargets: tinyTargets.slice(0, 20),
            aboveFold: {
                h1Text: h1 ? h1.innerText.trim() : null,
                h1Top: h1Rect ? Math.round(h1Rect.top) : null,
                h1Bottom: h1Rect ? Math.round(h1Rect.bottom) : null,
                consoleTop: consoleRect ? Math.round(consoleRect.top) : null,
                consoleBottom: consoleRect ? Math.round(consoleRect.bottom) : null,
                plateTop: plateRect ? Math.round(plateRect.top) : null,
                plateBottom: plateRect ? Math.round(plateRect.bottom) : null,
                plateSize: plateRect ? `${Math.round(plateRect.width)}x${Math.round(plateRect.height)}` : null,
                folioTop: folioRect ? Math.round(folioRect.top) : null,
                folioBottom: folioRect ? Math.round(folioRect.bottom) : null,
                rulerTop: rulerRect ? Math.round(rulerRect.top) : null,
                rulerBottom: rulerRect ? Math.round(rulerRect.bottom) : null,
            },
        };
    }""",
        {"label": label, "checkRomans": check_romans, "expectedRomans": EXPECTED_ROMANS},
    )


def run_audit():
    QA_V2_DIR.mkdir(parents=True, exist_ok=True)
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

            # 1. Default Home Top (Archival Linen)
            page.goto(BASE_URL + "/", wait_until="networkidle")
            report["fonts"] = wait_for_fonts(page)
            page.wait_for_timeout(350)

            # V2.5a: Check header acoustics default OFF, toggle ON, check localStorage + rotating horological dials
            sound_btn = page.locator(".ap-header-actions .ap-acoustic-toggle")
            sound_default_pressed = sound_btn.get_attribute("aria-pressed")
            sound_default_storage = page.evaluate("() => localStorage.getItem('arcanapair_sound_v1')")

            report["metrics"].append(check_layout_metrics(page, "v2_desktop_home_top", check_romans=True))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_home_top.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_home_top.png")

            # 5. Full Page Home (Default Linen Solo — inspect all lower chapters)
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_home_full.png"), full_page=True)
            report["screenshots"].append("qa/v2/v2_desktop_home_full.png")

            # Enable acoustics and test rotating brass dial bezel + engraving reveal settle
            sound_btn.click()
            page.wait_for_timeout(150)
            sound_after_pressed = sound_btn.get_attribute("aria-pressed")
            sound_after_storage = page.evaluate("() => localStorage.getItem('arcanapair_sound_v1')")

            day_angle_before = page.locator(".ap-dial-unit").nth(0).locator(".ap-dial-ring-svg").evaluate(
                "el => getComputedStyle(el).getPropertyValue('--dial-angle').trim() || el.style.getPropertyValue('--dial-angle').trim()"
            )
            page.get_by_role("button", name="Next day", exact=True).click()
            page.wait_for_timeout(350)
            day_angle_after = page.locator(".ap-dial-unit").nth(0).locator(".ap-dial-ring-svg").evaluate(
                "el => getComputedStyle(el).getPropertyValue('--dial-angle').trim() || el.style.getPropertyValue('--dial-angle').trim()"
            )
            page.get_by_role("button", name="Previous day", exact=True).click()
            page.wait_for_timeout(350)

            # Trigger Frida Kahlo preset to verify copperplate engraving reveal settles with 0 stuck-invisible elements
            page.get_by_role("button", name=re.compile(r"Frida Kahlo", re.I)).click()
            page.wait_for_timeout(900)
            stuck_invisible = page.evaluate(
                """() => {
                const svg = document.querySelector('svg.ap-plate-svg');
                if (!svg) return -1;
                let stuck = 0;
                for (const el of svg.querySelectorAll('polygon, rect, circle:not(.ap-node-focus-halo), text')) {
                    const op = parseFloat(getComputedStyle(el).opacity);
                    if (op === 0) stuck += 1;
                }
                return stuck;
            }"""
            )
            page.screenshot(path=str(QA_V2_DIR / "v25_desktop_acoustics_on_frida.png"), full_page=False)
            report["screenshots"].append("qa/v2/v25_desktop_acoustics_on_frida.png")

            # Reset back to default Preview Plate (keeping acoustics ON for remaining desktop interactions)
            reset_init = page.get_by_role("button", name="Reset to preview plate")
            if reset_init.count() > 0:
                reset_init.click()
                page.wait_for_timeout(300)

            report["interactions"]["v25_acoustics_and_dials"] = {
                "default_pressed": sound_default_pressed,
                "default_storage": sound_default_storage,
                "after_toggle_pressed": sound_after_pressed,
                "after_toggle_storage": sound_after_storage,
                "day_angle_before": day_angle_before,
                "day_angle_after": day_angle_after,
                "dial_rotated": bool(day_angle_before and day_angle_after and day_angle_before != day_angle_after),
                "engraving_reveal_stuck_zero_opacity": stuck_invisible,
                "passed": (
                    sound_default_pressed == "false"
                    and sound_after_pressed == "true"
                    and sound_after_storage == "1"
                    and bool(day_angle_before and day_angle_after and day_angle_before != day_angle_after)
                    and stuck_invisible == 0
                ),
            }

            # 2. Midnight Brass plate + Love & Money spotlight
            page.get_by_role("tab", name="Midnight Brass", exact=True).click()
            page.get_by_role("button", name="Love & Money", exact=True).click()
            page.wait_for_timeout(350)
            report["metrics"].append(check_layout_metrics(page, "v2_desktop_midnight_love", check_romans=True))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_midnight_love.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_midnight_love.png")

            # Switch back to Archival Linen & Full Plate for clean Month Popover test
            page.get_by_role("tab", name="Archival Linen", exact=True).click()
            page.get_by_role("button", name="Full Plate", exact=True).click()
            page.wait_for_timeout(200)

            # 3. Month Dial Popover (bespoke dark 12-month matrix)
            page.locator("#solo-a-month").click()
            page.wait_for_selector(".ap-month-popover", state="visible")
            page.wait_for_timeout(200)
            popover_box = page.locator(".ap-month-popover").bounding_box()
            option_count = page.locator(".ap-month-popover [role='option']").count()
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_month_popover.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_month_popover.png")

            # Test live date update via dials + Month popover (22 Nov 1991 -> Core E = 7)
            t0 = time.perf_counter()
            page.locator(".ap-month-popover [role='option']", has_text="Nov").click()
            page.wait_for_selector(".ap-month-popover", state="hidden")
            page.fill("#solo-a-day", "22")
            page.fill("#solo-a-year", "1991")
            page.wait_for_function(
                "() => document.querySelector('.ap-folio-row-val')?.textContent?.trim() === '7'",
                timeout=1500,
            )
            dt_ms = round((time.perf_counter() - t0) * 1000, 1)
            report["interactions"]["month_popover_and_dials"] = {
                "option_count": option_count,
                "popover_box": popover_box,
                "live_update_to_core_7_ms": dt_ms,
                "passed": option_count == 12 and dt_ms < 1000,
            }

            # 4. Claire & Julian Pair Preset
            page.get_by_role("button", name=re.compile(r"Claire & Julian", re.I)).click()
            page.wait_for_timeout(350)
            pair_h1 = page.locator("h1").inner_text().strip()
            pair_core = page.locator(".ap-folio-row-val").first.inner_text().strip()
            report["metrics"].append(check_layout_metrics(page, "v2_desktop_pair_preset", check_romans=True))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_pair_preset.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_pair_preset.png")
            report["interactions"]["pair_preset"] = {
                "h1": pair_h1,
                "shared_core": pair_core,
                "has_export_couple_btn": page.get_by_role("button", name="Export Couple Poster", exact=True).is_visible(),
                "passed": pair_core == "8",
            }

            # 4b. Pair Preset on Midnight Brass (inspect crossed glowing compatibility orbits live on SVG)
            page.get_by_role("tab", name="Midnight Brass", exact=True).click()
            page.wait_for_timeout(350)
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_pair_midnight.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_pair_midnight.png")
            page.get_by_role("tab", name="Archival Linen", exact=True).click()
            page.wait_for_timeout(200)

            # Bonus: Export Edition II Midnight Pair Poster directly from Claire & Julian Pair!
            page.get_by_role("button", name="Export Couple Poster", exact=True).click()
            page.wait_for_selector("#poster-export-title", state="visible")
            page.wait_for_selector(".ap-poster-preview img", state="visible")
            page.get_by_role("radio", name=re.compile(r"Edition II", re.I)).click()
            page.wait_for_timeout(450)
            with page.expect_download() as dl_pair_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl_pair = dl_pair_info.value
            poster_midnight_pair_path = QA_V2_DIR / "v2_poster_midnight_pair.png"
            dl_pair.save_as(str(poster_midnight_pair_path))
            mpw, mph, mpbytes = read_png_dimensions(poster_midnight_pair_path)
            report["interactions"]["poster_midnight_pair"] = {
                "filename": dl_pair.suggested_filename,
                "width": mpw,
                "height": mph,
                "bytes": mpbytes,
                "passed": mpw == 1080 and mph == 1920 and mpbytes > 20000,
            }
            report["screenshots"].append("qa/v2/v2_poster_midnight_pair.png")
            page.keyboard.press("Escape")
            page.wait_for_selector("#poster-export-title", state="hidden")

            # Reset back to default Solo preview plate (1988-07-14)
            reset_btn = page.get_by_role("button", name="Reset to preview plate")
            if reset_btn.count() > 0:
                reset_btn.click()
                page.wait_for_timeout(250)

            # 6. Formula Drawer (click node M or D on SVG)
            target_node = page.locator("svg.ap-plate-svg g[role='button'][aria-label*='Love & Money Bridge'], svg.ap-plate-svg g[role='button'][aria-label*='Foundation']").first
            if target_node.count() == 0:
                target_node = page.locator("svg.ap-plate-svg g[role='button']").nth(3)
            target_node.click()
            page.wait_for_selector(".ap-drawer", state="visible")
            page.wait_for_timeout(300)
            drawer_title = page.locator("#formula-drawer-title").inner_text().strip()
            parent_chips = page.locator(".ap-drawer .ap-parent-chip").count()
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_formula_drawer.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_formula_drawer.png")
            report["interactions"]["formula_drawer"] = {
                "title": drawer_title,
                "parent_chips": parent_chips,
                "has_formula_pills": page.locator(".ap-drawer .ap-formula-pill").count() > 0 or ("=" in page.locator(".ap-drawer").inner_text()),
                "passed": bool(drawer_title) and parent_chips > 0,
            }
            page.keyboard.press("Escape")
            page.wait_for_selector(".ap-drawer", state="hidden")

            # 7. Wax-Sealed Invite Studio + generate #invite=ap1...
            page.get_by_role("button", name="Seal Partner Invite", exact=True).click()
            page.wait_for_selector("#invite-panel-title", state="visible")
            page.fill("#invite-name-input", "Claire")
            page.get_by_role("button", name=re.compile(r"Stamp wax-sealed link", re.I)).click()
            page.wait_for_selector("#generated-invite-url", state="visible")
            page.wait_for_timeout(250)
            invite_url = page.locator("#generated-invite-url").input_value()
            invite_select_count = page.locator("select").count()
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_invite_studio.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_invite_studio.png")
            invite_has_prefix = "#invite=ap1." in invite_url
            invite_leaks_date = any(
                s in invite_url for s in ["1988-07-14", "1988", "07-14", "19880714"]
            )
            report["interactions"]["invite_studio"] = {
                "url": invite_url,
                "has_ap1_prefix": invite_has_prefix,
                "leaks_raw_birth_date": invite_leaks_date,
                "native_selects_in_modal": invite_select_count,
                "passed": invite_has_prefix and not invite_leaks_date and invite_select_count == 0,
            }
            page.keyboard.press("Escape")
            page.wait_for_selector("#invite-panel-title", state="hidden")

            # 9. Collector Print Studio Modal + Export Edition I (Linen) & Edition II (Midnight)
            page.locator(".ap-plate-action-pill").get_by_role("button", name="Export 9:16 poster").click()
            page.wait_for_selector("#poster-export-title", state="visible")
            page.wait_for_selector(".ap-poster-preview img", state="visible")
            page.wait_for_timeout(450)
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_poster_studio.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_poster_studio.png")

            # Download Edition I (Archival Linen)
            with page.expect_download() as dl1_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl1 = dl1_info.value
            poster_linen_path = QA_V2_DIR / "v2_poster_linen.png"
            dl1.save_as(str(poster_linen_path))
            lw, lh, lbytes = read_png_dimensions(poster_linen_path)

            # Switch to Edition II (Midnight Atelier) and download
            page.get_by_role("radio", name=re.compile(r"Edition II", re.I)).click()
            page.wait_for_timeout(500)
            with page.expect_download() as dl2_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl2 = dl2_info.value
            poster_midnight_path = QA_V2_DIR / "v2_poster_midnight.png"
            dl2.save_as(str(poster_midnight_path))
            mw, mh, mbytes = read_png_dimensions(poster_midnight_path)

            report["interactions"]["poster_exports"] = {
                "linen": {
                    "filename": dl1.suggested_filename,
                    "width": lw,
                    "height": lh,
                    "bytes": lbytes,
                    "passed": lw == 1080 and lh == 1920 and lbytes > 20000,
                },
                "midnight": {
                    "filename": dl2.suggested_filename,
                    "width": mw,
                    "height": mh,
                    "bytes": mbytes,
                    "passed": mw == 1080 and mh == 1920 and mbytes > 20000,
                },
            }
            report["screenshots"].extend(["qa/v2/v2_poster_linen.png", "qa/v2/v2_poster_midnight.png"])
            page.keyboard.press("Escape")
            page.wait_for_selector("#poster-export-title", state="hidden")

            # 10. Checkout Modal (verify $9.99 & $19.99, 7-day refund, local preview unlock)
            pricing_text = page.locator("section:has-text('$19.99')").last.inner_text()
            page.get_by_role("button", name=re.compile(r"Unlock Personal Folio|Personal Folio", re.I)).first.click()
            page.wait_for_selector("#checkout-modal-title", state="visible")
            page.wait_for_timeout(250)
            modal_text = page.locator(".ap-modal").inner_text()
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_checkout_modal.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_checkout_modal.png")
            page.get_by_role("button", name=re.compile(r"Unlock complete edition locally", re.I)).first.click()
            page.wait_for_selector("#unlocked-report", state="visible")
            report["interactions"]["checkout_modal"] = {
                "pricing_has_999": "$9.99" in pricing_text,
                "pricing_has_1999": "$19.99" in pricing_text,
                "pricing_has_499": "$4.99" in pricing_text,
                "modal_has_999": "$9.99" in modal_text,
                "modal_has_7day_refund": "7-day refund" in modal_text.lower(),
                "unlocked_report_visible": page.locator("#unlocked-report").is_visible(),
                "passed": (
                    "$9.99" in pricing_text
                    and "$19.99" in pricing_text
                    and "$4.99" not in pricing_text
                    and "$9.99" in modal_text
                    and "7-day refund" in modal_text.lower()
                    and page.locator("#unlocked-report").is_visible()
                ),
            }
            page.evaluate("() => localStorage.removeItem('arcanapair_demo_unlocks_v1')")

            # 8. Partner B Unseal Envelope BEFORE submit + AFTER submit (1992-03-08)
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
            partner_page.wait_for_selector(".ap-unseal-panel", state="visible")
            partner_page.wait_for_timeout(300)
            unseal_text = partner_page.locator(".ap-unseal-panel").inner_text()
            report["metrics"].append(check_layout_metrics(partner_page, "v2_desktop_partner_unseal", check_romans=True))
            partner_page.screenshot(path=str(QA_V2_DIR / "v2_desktop_partner_unseal.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_partner_unseal.png")

            # Enter Partner B date 1992-03-08 using bespoke dials + month popover
            partner_page.fill("#invite-b-name", "Julian")
            partner_page.fill("#invite-b-day", "8")
            partner_page.locator("#invite-b-month").click()
            partner_page.wait_for_selector(".ap-month-popover", state="visible")
            partner_page.locator(".ap-month-popover [role='option']", has_text="Mar").click()
            partner_page.fill("#invite-b-year", "1992")
            partner_page.get_by_role("button", name=re.compile(r"Break Seal", re.I)).click()
            # V2.5: Capture mid-fracture wax breaking ceremony (~220ms into 680ms fracture)
            partner_page.wait_for_timeout(220)
            wax_breaking_seen = partner_page.locator("svg.ap-wax-seal[data-wax-state='breaking']").count() > 0
            partner_page.screenshot(path=str(QA_V2_DIR / "v25_partner_wax_breaking.png"), full_page=False)
            report["screenshots"].append("qa/v2/v25_partner_wax_breaking.png")

            partner_page.wait_for_selector("text=Wax seal broken", state="visible", timeout=3000)
            partner_page.wait_for_timeout(950)
            wax_broken_badge = partner_page.locator("svg.ap-wax-seal[data-wax-state='broken']").count() > 0
            revealed_h1 = partner_page.locator("h1").inner_text().strip()
            companion_year = partner_page.locator(".ap-console-dock input[aria-label*='Birth year']").input_value()
            revealed_metrics = check_layout_metrics(partner_page, "v2_desktop_partner_revealed", check_romans=True)
            report["metrics"].append(revealed_metrics)
            partner_page.screenshot(path=str(QA_V2_DIR / "v2_desktop_partner_revealed.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_desktop_partner_revealed.png")

            # Also verify prefers-reduced-motion: reduce bypasses 680ms delay cleanly
            rm_page = context.new_page()
            rm_page.emulate_media(reduced_motion="reduce")
            rm_page.goto(invite_url, wait_until="networkidle")
            rm_page.wait_for_selector(".ap-unseal-panel", state="visible")
            rm_matches = rm_page.evaluate("() => window.matchMedia('(prefers-reduced-motion: reduce)').matches")
            rm_btn = rm_page.get_by_role("button", name=re.compile(r"Break Seal", re.I))
            t_rm = time.perf_counter()
            rm_btn.evaluate("el => el.click()")
            rm_page.wait_for_selector("text=Wax seal broken", state="visible", timeout=1000)
            rm_ms = round((time.perf_counter() - t_rm) * 1000, 1)
            rm_page.close()

            report["interactions"]["partner_unseal"] = {
                "unseal_mentions_claire": "Claire" in unseal_text,
                "url_hides_1988": "1988" not in partner_page.url,
                "wax_breaking_observed": wax_breaking_seen,
                "wax_broken_badge_observed": wax_broken_badge,
                "reduced_motion_matches": rm_matches,
                "reduced_motion_reveal_ms": rm_ms,
                "revealed_h1": revealed_h1,
                "companion_preserves_1992": companion_year == "1992",
                "ruler_bottom": revealed_metrics["aboveFold"]["rulerBottom"],
                "passed": (
                    "Claire" in unseal_text
                    and "1988" not in partner_page.url
                    and wax_breaking_seen
                    and wax_broken_badge
                    and rm_matches
                    and rm_ms < 250
                    and "Shared Matrix" in revealed_h1
                    and companion_year == "1992"
                    and (revealed_metrics["aboveFold"]["rulerBottom"] or 9999) <= 905
                ),
            }
            partner_page.close()

            # 11. /sample-report (fullPage + A4 PDF)
            page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(300)
            report["metrics"].append(check_layout_metrics(page, "v2_desktop_sample_report"))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_sample_report.png"), full_page=True)
            report["screenshots"].append("qa/v2/v2_desktop_sample_report.png")

            page.emulate_media(media="print")
            page.wait_for_timeout(250)
            pdf_path = QA_V2_DIR / "v2_sample_print.pdf"
            page.pdf(path=str(pdf_path), format="A4", print_background=True)
            report["screenshots"].append("qa/v2/v2_sample_print.pdf")
            report["interactions"]["sample_pdf_bytes"] = pdf_path.stat().st_size
            page.emulate_media(media="screen")

            # 12. /methodology (fullPage)
            page.goto(BASE_URL + "/methodology", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(300)
            report["metrics"].append(check_layout_metrics(page, "v2_desktop_methodology"))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_methodology.png"), full_page=True)
            report["screenshots"].append("qa/v2/v2_desktop_methodology.png")

            # 13. /legal (fullPage)
            page.goto(BASE_URL + "/legal", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(300)
            report["metrics"].append(check_layout_metrics(page, "v2_desktop_legal"))
            page.screenshot(path=str(QA_V2_DIR / "v2_desktop_legal.png"), full_page=True)
            report["screenshots"].append("qa/v2/v2_desktop_legal.png")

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
            m_page.on(
                "requestfailed",
                lambda req: report["failed_requests"].append(
                    {"url": "[mobile] " + req.url, "failure": req.failure}
                ),
            )

            # 14a. Mobile Home Top
            m_page.goto(BASE_URL + "/", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(300)
            m_sound_box = m_page.locator(".ap-mobile-header-controls .ap-acoustic-toggle").bounding_box()
            report["interactions"]["v25_mobile_acoustics_hitbox"] = {
                "box": m_sound_box,
                "passed": bool(m_sound_box and m_sound_box["width"] >= 36 and m_sound_box["height"] >= 36),
            }
            report["metrics"].append(check_layout_metrics(m_page, "v2_mobile_home_top", check_romans=True))
            m_page.screenshot(path=str(QA_V2_DIR / "v2_mobile_home_top.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_mobile_home_top.png")

            # 14b. Mobile scrolled to console & dials
            m_page.locator(".ap-console-dock").scroll_into_view_if_needed()
            m_page.wait_for_timeout(250)
            m_page.screenshot(path=str(QA_V2_DIR / "v2_mobile_home_plate.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_mobile_home_plate.png")

            # Also scroll slightly further to inspect mobile ivory folio
            m_page.locator(".ap-ivory-folio").scroll_into_view_if_needed()
            m_page.wait_for_timeout(200)
            m_page.screenshot(path=str(QA_V2_DIR / "v2_mobile_home_folio.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_mobile_home_folio.png")

            # 14c. Mobile Pair Mode
            m_page.evaluate("window.scrollTo(0, 0)")
            m_page.wait_for_timeout(150)
            m_page.get_by_role("button", name=re.compile(r"Claire & Julian", re.I)).click()
            m_page.wait_for_timeout(300)
            report["metrics"].append(check_layout_metrics(m_page, "v2_mobile_pair", check_romans=True))
            m_page.screenshot(path=str(QA_V2_DIR / "v2_mobile_pair.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_mobile_pair.png")

            # 14d. Mobile /sample-report
            m_page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(300)
            report["metrics"].append(check_layout_metrics(m_page, "v2_mobile_sample"))
            m_page.screenshot(path=str(QA_V2_DIR / "v2_mobile_sample.png"), full_page=False)
            report["screenshots"].append("qa/v2/v2_mobile_sample.png")

            m_context.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    report_path = QA_V2_DIR / "audit_v2_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    run_audit()
