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
QA_V3_DIR = ROOT / "qa" / "v3"
PORT = 4181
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


def count_pdf_pages(path: Path) -> int:
    try:
        from pypdf import PdfReader
        return len(PdfReader(str(path)).pages)
    except Exception:
        data = path.read_bytes()
        return len(re.findall(rb"/Type\s*/Page(?!s)\b", data))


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

        // Check SVG text overlaps across Orrery, HarmonicFusionViz, OctagramSvg
        const svgSelectors = 'svg.ap-orrery-svg, svg.ap-plate-svg, .ap-fusion-viz-slot svg';
        const svgs = Array.from(document.querySelectorAll(svgSelectors)).filter(el => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
        });
        const svgReports = [];
        for (let sIdx = 0; sIdx < svgs.length; sIdx++) {
            const svg = svgs[sIdx];
            const svgRect = svg.getBoundingClientRect();
            const isOrrery = svg.classList.contains('ap-orrery-svg');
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
                if (
                    t.left < svgRect.left - 3 ||
                    t.right > svgRect.right + 3 ||
                    t.top < svgRect.top - 3 ||
                    t.bottom > svgRect.bottom + 3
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
                kind: isOrrery ? 'orrery' : svg.classList.contains('ap-plate-svg') ? 'octagram' : 'fusion',
                width: Math.round(svgRect.width),
                height: Math.round(svgRect.height),
                textCount: texts.length,
                issues,
                romansCount: romansPresent ? romansPresent.length : null,
                romansMissing,
            });
        }

        // Above-the-fold Hero Geometry checks
        const boxOf = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const r = el.getBoundingClientRect();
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
            commandDock: boxOf('.ap-command-dock'),
            heroAct: boxOf('.ap-hero-act'),
        };

        // Check button text truncation
        const clippedButtons = [];
        for (const btn of document.querySelectorAll('header button, .ap-command-dock button, .ap-zone-pill-row button')) {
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

        // Mobile touch target sanity
        const tinyTargets = [];
        if (vw <= 450) {
            for (const el of document.querySelectorAll('header button, .ap-command-dock button, .ap-command-dock input, .ap-zone-pill-row button')) {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.height < 32 || r.width < 32) {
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
            headerHeight: headerRect ? Math.round(headerRect.height) : 0,
            navCount: navBoxes.length,
            navOverlaps,
            navMultiline,
            navClipped: navBoxes.filter(b => b.clipped).map(b => b.text),
            svgReports,
            heroMetrics,
            clippedButtons: clippedButtons.slice(0, 15),
            tinyTargets: tinyTargets.slice(0, 20),
        };
    }""",
        {"label": label, "checkRomans": check_romans, "expectedRomans": EXPECTED_ROMANS},
    )


def run_audit():
    QA_V3_DIR.mkdir(parents=True, exist_ok=True)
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

            # 1. v3_desktop_hero.png (1440x900 above the fold)
            page.goto(BASE_URL + "/", wait_until="networkidle")
            report["fonts"] = wait_for_fonts(page)
            page.wait_for_timeout(550)

            hero_metrics = check_layout_metrics(page, "v3_desktop_hero", check_romans=True)
            report["metrics"].append(hero_metrics)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_hero.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_hero.png")

            # 9. v3_desktop_home_full.png (capture clean default full page early before interactions)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_home_full.png"), full_page=True)
            report["screenshots"].append("qa/v3/v3_desktop_home_full.png")

            # 2. v3_desktop_hero_flipped.png (flip Hero 3D Foil Card 180 deg + hover vertex D -> genealogy beams + proof pill)
            hero_card = page.locator(".ap-hero-card-halo .ap-foil-scene").first
            hero_card.click()
            page.wait_for_timeout(720)
            hero_flipped = hero_card.get_attribute("aria-pressed") == "true"

            node_d = page.locator("svg.ap-orrery-svg g.ap-orrery-node[aria-label*='Karmic Root']").first
            if node_d.count() == 0:
                node_d = page.locator("svg.ap-orrery-svg g.ap-orrery-node[aria-label*='Foundation']").first
            node_d.hover()
            page.wait_for_timeout(250)
            proof_pill = page.locator(".ap-orrery-frame [role='status']").first
            proof_pill_visible = proof_pill.is_visible()
            proof_pill_text = proof_pill.inner_text().strip() if proof_pill_visible else ""
            genealogy_beams_count = page.locator("svg.ap-orrery-svg line.ap-energy-flow").count()
            # Assert proof pill does NOT overlap XXII Roman numeral
            xxii_box = page.locator("svg.ap-orrery-svg text", has_text=re.compile(r"^XXII$")).first.bounding_box()
            pill_box = proof_pill.bounding_box() if proof_pill_visible else None
            pill_overlaps_xxii = bool(
                xxii_box and pill_box
                and pill_box["x"] < xxii_box["x"] + xxii_box["width"]
                and xxii_box["x"] < pill_box["x"] + pill_box["width"]
                and pill_box["y"] < xxii_box["y"] + xxii_box["height"]
                and xxii_box["y"] < pill_box["y"] + pill_box["height"]
            )

            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_hero_flipped.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_hero_flipped.png")
            report["interactions"]["hero_flip_and_hover_d"] = {
                "hero_flipped": hero_flipped,
                "proof_pill_visible": proof_pill_visible,
                "proof_pill_text": proof_pill_text,
                "pill_overlaps_xxii": pill_overlaps_xxii,
                "genealogy_beams_count": genealogy_beams_count,
                "passed": hero_flipped and proof_pill_visible and not pill_overlaps_xxii and genealogy_beams_count >= 1,
            }

            # Flip hero card back & move mouse away so subsequent shots are clean
            hero_card.click()
            page.mouse.move(10, 10)
            page.wait_for_timeout(550)

            # 3. v3_desktop_hero_love_zoom.png (click Love & Money in CommandDock)
            page.locator(".ap-command-dock").get_by_role("tab", name="Love & Money", exact=True).click()
            page.wait_for_timeout(600)
            camera_transform = page.locator("svg.ap-orrery-svg g.ap-orrery-camera").evaluate(
                "el => el.style.transform || getComputedStyle(el).transform"
            )
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_hero_love_zoom", check_romans=True))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_hero_love_zoom.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_hero_love_zoom.png")
            report["interactions"]["love_money_zoom"] = {
                "camera_transform": camera_transform,
                "passed": any(tok in str(camera_transform) for tok in ["1.035", "1.04", "1.08"]),
            }

            # Reset zone back to Full Orrery
            page.locator(".ap-command-dock").get_by_role("tab", name="Full Orrery", exact=True).click()
            page.wait_for_timeout(450)

            # 4. v3_desktop_hero_linen.png (toggle Orrery / Linen variant)
            variant_btn = page.locator(".ap-command-dock button[aria-label*='linen' i], .ap-command-dock button[aria-label*='orrery' i]").first
            variant_btn.click()
            page.wait_for_timeout(400)
            linen_attr = page.locator("[data-orrery-variant]").first.get_attribute("data-orrery-variant")
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_hero_linen", check_romans=True))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_hero_linen.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_hero_linen.png")
            report["interactions"]["linen_toggle"] = {
                "variant_after_click": linen_attr,
                "passed": linen_attr == "linen",
            }
            # Toggle back to Orrery
            variant_btn.click()
            page.wait_for_timeout(350)

            # 5. v3_desktop_dock_month.png (open Month 12-grid popover above CommandDock + test Archive preset Frida Kahlo)
            page.locator(".ap-command-dock .ap-dock-month-trigger").click()
            page.wait_for_selector(".ap-dock-popover", state="visible")
            page.wait_for_timeout(250)
            month_cells = page.locator(".ap-dock-popover .ap-month-cell").count()
            month_box = page.locator(".ap-dock-popover").bounding_box()
            dock_box = page.locator(".ap-command-dock").bounding_box()
            month_opens_above = bool(month_box and dock_box and month_box["y"] + month_box["height"] <= dock_box["y"] + 8)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_dock_month.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_dock_month.png")

            # Close Month popover by opening Archive popover and selecting Frida Kahlo
            page.locator(".ap-command-dock").get_by_role("button", name="Archive", exact=True).click()
            page.wait_for_selector(".ap-archive-list", state="visible")
            page.locator(".ap-archive-item", has_text="Frida Kahlo").click()
            page.wait_for_timeout(650)
            frida_core_arcana = page.locator(".ap-hero-card-halo .ap-foil-wrap").first.get_attribute("data-arcana")
            frida_sub = page.locator(".ap-hero-subcaption").inner_text().strip()
            report["interactions"]["dock_month_and_frida"] = {
                "month_cell_count": month_cells,
                "month_opens_above_dock": month_opens_above,
                "frida_core_arcana": frida_core_arcana,
                "frida_subcaption": frida_sub,
                "passed": month_cells == 12 and month_opens_above and frida_core_arcana == "6" and "1907" in frida_sub,
            }

            # Reset back to default 1988-07-14 via Archive -> Reset
            page.locator(".ap-command-dock").get_by_role("button", name="Archive", exact=True).click()
            page.wait_for_selector(".ap-archive-list", state="visible")
            page.locator(".ap-dock-popover").get_by_role("button", name="Reset", exact=True).click()
            page.wait_for_timeout(450)

            # 6. v3_desktop_act2_spread.png & v3_desktop_act2_flipped.png
            spread_sec = page.locator("section[aria-labelledby='spread-act-heading']")
            spread_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(450)
            center_spread_card = page.locator(".ap-fan-slot.is-center .ap-foil-scene")
            center_spread_card.hover()
            page.wait_for_timeout(280)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_act2_spread.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_act2_spread.png")

            center_spread_card.click()
            page.wait_for_timeout(720)
            spread_center_flipped = center_spread_card.get_attribute("aria-pressed") == "true"
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_act2_flipped.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_act2_flipped.png")
            report["interactions"]["act2_spread_flip"] = {
                "center_card_flipped": spread_center_flipped,
                "spread_title_after_reset": page.locator("#spread-act-heading").inner_text().strip(),
                "passed": spread_center_flipped and "Karmic Tail" in page.locator("#spread-act-heading").inner_text(),
            }
            center_spread_card.click()
            page.wait_for_timeout(450)

            # 7. v3_desktop_act3_pair.png (Harmonic Pair Fusion + Wax-Sealed Envelope & Couple Conversation Deck after drawing card 2)
            fusion_sec = page.locator("section[aria-labelledby='fusion-act-heading']")
            fusion_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(400)
            card1_text = page.locator(".ap-deck-prompt-text").inner_text().strip()
            page.locator(".ap-deck-controls").get_by_role("button", name="Draw next card", exact=True).click()
            page.wait_for_timeout(480)
            card2_text = page.locator(".ap-deck-prompt-text").inner_text().strip()
            card_counter = page.locator(".ap-deck-card-foot").inner_text().strip()
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_act3_pair"))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_act3_pair.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_act3_pair.png")
            report["interactions"]["act3_pair_deck"] = {
                "card1": card1_text[:70],
                "card2": card2_text[:70],
                "counter": card_counter,
                "passed": card1_text != card2_text and "Card 2 of" in card_counter,
            }

            # 8. v3_desktop_act4_act5.png (+ separate Act IV and Act V views so every pixel is inspected!)
            horizon_sec = page.locator("section[aria-labelledby='horizon-act-heading']")
            horizon_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(350)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_act4_horizon.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_act4_horizon.png")

            editions_sec = page.locator("section[aria-labelledby='editions-act-heading']")
            editions_sec.evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            page.wait_for_timeout(350)
            editions_text = editions_sec.inner_text()
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_act4_act5.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_act4_act5.png")
            report["interactions"]["act5_pricing"] = {
                "has_999": "$9.99" in editions_text,
                "has_1999": "$19.99" in editions_text,
                "has_499": "$4.99" in editions_text,
                "has_7day_refund": "7-day refund" in editions_text.lower(),
                "passed": "$9.99" in editions_text and "$19.99" in editions_text and "$4.99" not in editions_text,
            }

            # Scroll back to top for modals/drawers
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(350)

            # 10. v3_desktop_formula_drawer.png (Formula Drawer open on node M)
            node_m = page.locator("svg.ap-orrery-svg g.ap-orrery-node[aria-label*='Bridge' i]").first
            if node_m.count() == 0:
                node_m = page.locator("svg.ap-orrery-svg g.ap-orrery-node[aria-label*='Love & Money' i]").first
            node_m.click()
            page.wait_for_selector(".ap-drawer", state="visible")
            page.wait_for_timeout(350)
            drawer_title = page.locator("#formula-drawer-title").inner_text().strip()
            drawer_text = page.locator(".ap-drawer").inner_text()
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_formula_drawer.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_formula_drawer.png")
            report["interactions"]["formula_drawer_m"] = {
                "title": drawer_title,
                "mentions_m_or_bridge": ("Bridge" in drawer_title or "Balance" in drawer_title or "Love & Money" in drawer_text),
                "has_formula": "=" in drawer_text,
                "passed": bool(drawer_title) and "=" in drawer_text,
            }
            page.keyboard.press("Escape")
            page.wait_for_selector(".ap-drawer", state="hidden")

            # 11. v3_desktop_invite_studio.png (Wax-Sealed Invite Studio generating #invite=ap1..., assert ZERO birth date leak)
            page.locator("header .ap-header-invite-pill").click()
            page.wait_for_selector("#invite-panel-title", state="visible")
            page.fill("#invite-name-input", "Claire")
            page.get_by_role("button", name=re.compile(r"Stamp wax-sealed link", re.I)).click()
            page.wait_for_selector("#generated-invite-url", state="visible")
            page.wait_for_timeout(300)
            invite_url = page.locator("#generated-invite-url").input_value()
            invite_selects = page.locator("select").count()
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_invite_studio.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_invite_studio.png")
            invite_has_prefix = "#invite=ap1." in invite_url
            invite_leaks_date = any(s in invite_url for s in ["1988-07-14", "1988", "07-14", "19880714"])
            report["interactions"]["invite_studio"] = {
                "url": invite_url,
                "has_ap1_prefix": invite_has_prefix,
                "leaks_raw_birth_date": invite_leaks_date,
                "native_selects": invite_selects,
                "passed": invite_has_prefix and not invite_leaks_date and invite_selects == 0,
            }
            page.keyboard.press("Escape")
            page.wait_for_selector("#invite-panel-title", state="hidden")

            # 13. v3_desktop_poster_studio.png + 4 actual exported PNGs!
            page.locator(".ap-command-dock .ap-dock-export-btn").click()
            page.wait_for_selector("#poster-export-title", state="visible")
            page.wait_for_selector(".ap-poster-preview img", state="visible")
            page.wait_for_timeout(500)
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_poster_studio.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_poster_studio.png")

            # Download Edition I — Midnight Celestial Gold (1080x1920)
            with page.expect_download() as dl_mid_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl_mid = dl_mid_info.value
            p_mid = QA_V3_DIR / "v3_poster_midnight.png"
            dl_mid.save_as(str(p_mid))
            mid_w, mid_h, mid_b = read_png_dimensions(p_mid)

            # Switch to Edition II — Archival Linen & Copperplate (1080x1920)
            page.get_by_role("radio", name=re.compile(r"Edition II\s*—", re.I)).click()
            page.wait_for_timeout(550)
            with page.expect_download() as dl_lin_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl_lin = dl_lin_info.value
            p_lin = QA_V3_DIR / "v3_poster_linen.png"
            dl_lin.save_as(str(p_lin))
            lin_w, lin_h, lin_b = read_png_dimensions(p_lin)

            # Switch to Edition III — Obsidian Crimson Tarot (1080x1920)
            page.get_by_role("radio", name=re.compile(r"Edition III\s*—", re.I)).click()
            page.wait_for_timeout(550)
            with page.expect_download() as dl_crm_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl_crm = dl_crm_info.value
            p_crm = QA_V3_DIR / "v3_poster_crimson.png"
            dl_crm.save_as(str(p_crm))
            crm_w, crm_h, crm_b = read_png_dimensions(p_crm)

            # Switch Format to Foil Card Keepsake (1080x1500) on Midnight edition
            page.get_by_role("radio", name=re.compile(r"Foil Card Keepsake", re.I)).click()
            page.get_by_role("radio", name=re.compile(r"Edition I —", re.I)).click()
            page.wait_for_timeout(550)
            with page.expect_download() as dl_keep_info:
                page.get_by_role("button", name=re.compile(r"Download PNG", re.I)).click()
            dl_keep = dl_keep_info.value
            p_keep = QA_V3_DIR / "v3_keepsake_card.png"
            dl_keep.save_as(str(p_keep))
            kp_w, kp_h, kp_b = read_png_dimensions(p_keep)

            report["interactions"]["poster_exports"] = {
                "midnight": {"file": dl_mid.suggested_filename, "w": mid_w, "h": mid_h, "bytes": mid_b, "passed": mid_w == 1080 and mid_h == 1920 and mid_b > 20000},
                "linen": {"file": dl_lin.suggested_filename, "w": lin_w, "h": lin_h, "bytes": lin_b, "passed": lin_w == 1080 and lin_h == 1920 and lin_b > 20000},
                "crimson": {"file": dl_crm.suggested_filename, "w": crm_w, "h": crm_h, "bytes": crm_b, "passed": crm_w == 1080 and crm_h == 1920 and crm_b > 20000},
                "keepsake": {"file": dl_keep.suggested_filename, "w": kp_w, "h": kp_h, "bytes": kp_b, "passed": kp_w == 1080 and kp_h == 1500 and kp_b > 20000},
            }
            report["screenshots"].extend([
                "qa/v3/v3_poster_midnight.png",
                "qa/v3/v3_poster_linen.png",
                "qa/v3/v3_poster_crimson.png",
                "qa/v3/v3_keepsake_card.png",
            ])
            page.keyboard.press("Escape")
            page.wait_for_selector("#poster-export-title", state="hidden")

            # 15c. v3_desktop_checkout.png
            editions_sec.scroll_into_view_if_needed()
            page.wait_for_timeout(250)
            page.get_by_role("button", name=re.compile(r"Unlock Personal Folio|Personal Folio", re.I)).first.click()
            page.wait_for_selector("#checkout-modal-title", state="visible")
            page.wait_for_timeout(300)
            modal_text = page.locator(".ap-modal").inner_text()
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_checkout.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_checkout.png")
            page.get_by_role("button", name=re.compile(r"Unlock complete edition locally", re.I)).first.click()
            page.wait_for_timeout(300)
            unlocked_visible = page.locator("#unlocked-report").is_visible()
            report["interactions"]["checkout_modal"] = {
                "has_999": "$9.99" in modal_text,
                "has_7day_refund": "7-day refund" in modal_text.lower(),
                "unlocked_report_visible": unlocked_visible,
                "passed": "$9.99" in modal_text and "7-day refund" in modal_text.lower() and unlocked_visible,
            }
            page.evaluate("() => localStorage.removeItem('arcanapair_demo_unlocks_v1')")

            # 12. v3_desktop_partner_unseal.png & v3_desktop_partner_revealed.png
            partner_page = context.new_page()
            partner_page.on(
                "console",
                lambda msg: report["console_errors"].append("[partner] " + msg.text)
                if msg.type == "error"
                else None,
            )
            partner_page.on("pageerror", lambda err: report["page_errors"].append("[partner] " + str(err)))
            partner_page.on(
                "requestfailed",
                lambda req: report["failed_requests"].append({"url": "[partner] " + req.url, "failure": req.failure}),
            )
            partner_page.goto(invite_url, wait_until="networkidle")
            wait_for_fonts(partner_page)
            partner_page.wait_for_selector(".ap-unseal-envelope", state="visible")
            partner_page.wait_for_timeout(450)
            unseal_text = partner_page.locator(".ap-unseal-envelope").inner_text()
            report["metrics"].append(check_layout_metrics(partner_page, "v3_desktop_partner_unseal", check_romans=True))
            partner_page.screenshot(path=str(QA_V3_DIR / "v3_desktop_partner_unseal.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_partner_unseal.png")

            # Enter Partner B birth date 1992-03-08 & break wax seal -> Twin-Orbit Pair Matrix
            partner_page.locator(".ap-unseal-envelope input[aria-label='Your birth day']").fill("8")
            partner_page.locator(".ap-unseal-envelope .ap-dock-month-trigger").click()
            partner_page.wait_for_selector(".ap-unseal-envelope .ap-dock-popover", state="visible")
            partner_page.locator(".ap-unseal-envelope .ap-month-cell", has_text="Mar").click()
            partner_page.locator(".ap-unseal-envelope input[aria-label='Your birth year']").fill("1992")
            partner_page.locator(".ap-unseal-envelope input[aria-label*='name']").fill("Julian")
            partner_page.locator(".ap-unseal-envelope").get_by_role("button", name=re.compile(r"Break Seal", re.I)).click()

            partner_page.wait_for_selector("text=Seal broken with Claire", state="visible", timeout=3500)
            partner_page.wait_for_timeout(1100)
            revealed_h1 = partner_page.locator("h1").inner_text().strip()
            revealed_sub = partner_page.locator(".ap-hero-subcaption").inner_text().strip()
            has_twin_orbits = partner_page.locator("svg.ap-orrery-svg .ap-orbit-a").count() > 0 and partner_page.locator("svg.ap-orrery-svg .ap-orbit-b").count() > 0
            report["metrics"].append(check_layout_metrics(partner_page, "v3_desktop_partner_revealed", check_romans=True))
            partner_page.screenshot(path=str(QA_V3_DIR / "v3_desktop_partner_revealed.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_desktop_partner_revealed.png")
            report["interactions"]["partner_unseal"] = {
                "mentions_claire": "Claire" in unseal_text,
                "url_hides_1988": "1988" not in partner_page.url,
                "revealed_h1": revealed_h1,
                "revealed_sub": revealed_sub,
                "has_twin_orbits": has_twin_orbits,
                "passed": "Claire" in unseal_text and "1988" not in partner_page.url and "Shared" in revealed_h1 and has_twin_orbits,
            }
            partner_page.close()

            # 14. v3_desktop_sample_report.png + v3_sample_print.pdf (exact 8-page A4 underwriting PDF)
            page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(350)
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_sample_report"))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_sample_report.png"), full_page=True)
            report["screenshots"].append("qa/v3/v3_desktop_sample_report.png")

            page.emulate_media(media="print")
            page.wait_for_timeout(300)
            pdf_path = QA_V3_DIR / "v3_sample_print.pdf"
            page.pdf(path=str(pdf_path), format="A4", print_background=True)
            pdf_pages = count_pdf_pages(pdf_path)
            report["screenshots"].append("qa/v3/v3_sample_print.pdf")
            report["interactions"]["sample_pdf"] = {
                "bytes": pdf_path.stat().st_size,
                "pages": pdf_pages,
                "passed": pdf_pages == 8 and pdf_path.stat().st_size > 100000,
            }
            page.emulate_media(media="screen")

            # 15a. v3_desktop_methodology.png
            page.goto(BASE_URL + "/methodology", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(350)
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_methodology"))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_methodology.png"), full_page=True)
            report["screenshots"].append("qa/v3/v3_desktop_methodology.png")

            # 15b. v3_desktop_legal.png
            page.goto(BASE_URL + "/legal", wait_until="networkidle")
            wait_for_fonts(page)
            page.wait_for_timeout(350)
            report["metrics"].append(check_layout_metrics(page, "v3_desktop_legal"))
            page.screenshot(path=str(QA_V3_DIR / "v3_desktop_legal.png"), full_page=True)
            report["screenshots"].append("qa/v3/v3_desktop_legal.png")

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
            m_page.on("pageerror", lambda err: report["page_errors"].append("[mobile] " + str(err)))
            m_page.on(
                "requestfailed",
                lambda req: report["failed_requests"].append({"url": "[mobile] " + req.url, "failure": req.failure}),
            )

            # 16a. v3_mobile_hero.png
            m_page.goto(BASE_URL + "/", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(450)
            report["metrics"].append(check_layout_metrics(m_page, "v3_mobile_hero", check_romans=True))
            m_page.screenshot(path=str(QA_V3_DIR / "v3_mobile_hero.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_mobile_hero.png")

            # 16b. v3_mobile_spread.png
            m_page.locator("section[aria-labelledby='spread-act-heading']").evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(400)
            report["metrics"].append(check_layout_metrics(m_page, "v3_mobile_spread"))
            m_page.screenshot(path=str(QA_V3_DIR / "v3_mobile_spread.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_mobile_spread.png")

            # 16c. v3_mobile_pair.png
            m_page.locator("section[aria-labelledby='fusion-act-heading']").evaluate("el => el.scrollIntoView({ behavior: 'instant', block: 'start' })")
            m_page.wait_for_timeout(400)
            report["metrics"].append(check_layout_metrics(m_page, "v3_mobile_pair"))
            m_page.screenshot(path=str(QA_V3_DIR / "v3_mobile_pair.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_mobile_pair.png")

            # 16d. v3_mobile_sample.png
            m_page.goto(BASE_URL + "/sample-report", wait_until="networkidle")
            wait_for_fonts(m_page)
            m_page.wait_for_timeout(350)
            report["metrics"].append(check_layout_metrics(m_page, "v3_mobile_sample"))
            m_page.screenshot(path=str(QA_V3_DIR / "v3_mobile_sample.png"), full_page=False)
            report["screenshots"].append("qa/v3/v3_mobile_sample.png")

            m_context.close()
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    report_path = QA_V3_DIR / "audit_v3_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Audit report saved to {report_path}")
    print(f"Console errors: {len(report['console_errors'])}")
    print(f"Page errors: {len(report['page_errors'])}")
    print(f"Failed requests: {len(report['failed_requests'])}")
    print(f"Fonts: {report['fonts']}")
    for k, v in report["interactions"].items():
        print(f"Interaction [{k}]: {json.dumps(v)}")
    for m in report["metrics"]:
        svg_issues = sum(len(s["issues"]) for s in m["svgReports"])
        romans = [s["romansCount"] for s in m["svgReports"] if s["romansCount"] is not None]
        print(
            f"Metrics [{m['label']}]: overflow={m['overflow']} (scrollW={m['scrollW']}/vw={m['vw']}) "
            f"selects={m['nativeSelectCount']} midDot={m['hasMiddleDot']} banned={m['bannedHits']} "
            f"svgIssues={svg_issues} romans={romans} clippedBtns={len(m['clippedButtons'])} tinyTargets={len(m['tinyTargets'])}"
        )
        if m["label"] == "v3_desktop_hero":
            print(f"  Hero boxes: {json.dumps(m['heroMetrics'])}")


if __name__ == "__main__":
    run_audit()
