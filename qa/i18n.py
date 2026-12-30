"""After npm run build, run wrangler pages dev dist --local --port 8788,
then python qa/i18n.py [port] with Playwright + Chromium installed.
Only loopback requests are allowed. No external fonts, analytics or payments.
"""
import json
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

from playwright.sync_api import expect, sync_playwright

ORIGIN = 'https://arcanapair.com'
HOMES = {'en': '/', 'es': '/es/', 'de': '/de/'}
LINKS = {lang: ORIGIN + path for lang, path in {**HOMES, 'x-default': '/'}.items()}
MISSES = ['/es/nonexistent', '/de/nonexistent', '/es/compatibility', '/de/arcana/1',
          '/en/', '/fr/', '/missing', '/arcana/0', '/arcana/023', '/arcana/23', '/404']


def check_http(api):
    sitemap = ET.fromstring(api.get('/sitemap.xml', max_redirects=0).body())
    paths = [url.findtext('{*}loc').removeprefix(ORIGIN) for url in sitemap]
    english = {'/', '/compatibility', '/karmic-tail', '/child-matrix', '/arcana',
               '/sample-report', '/methodology', '/legal', *(f'/arcana/{n}' for n in range(1, 23))}
    assert len(paths) == 32 and set(paths) == english | {'/es/', '/de/'}
    for url, path in zip(sitemap, paths):
        links = url.findall('{http://www.w3.org/1999/xhtml}link')
        expected = LINKS if path in HOMES.values() else {}
        assert len(links) == len(expected) and {a.get('hreflang'): a.get('href') for a in links} == expected
        for method in ['GET', 'HEAD']:
            res = api.fetch(path, method=method, max_redirects=0, headers={'Accept-Language': 'de-AT,es;q=0.9'})
            assert res.status == 200 and 'location' not in res.headers, (path, method, res.status)
            if method == 'GET':
                html = res.text()
                assert html.count('<h1') == 1 and html.count('rel="canonical"') == 1, path
                assert f'rel="canonical" href="{ORIGIN}{path}"' in html
                assert html.count('rel="alternate"') == len(expected), path
                if expected:
                    other = api.get(path, max_redirects=0, headers={'Accept-Language': 'es-MX',
                                    'User-Agent': 'Googlebot', 'Cookie': '__Host-siteLang=off'})
                    assert other.status == 200 and other.text() == html, path
    for method in ['GET', 'HEAD']:
        for source, target in [('/es', '/es/'), ('/de', '/de/'), ('/compatibility/', '/compatibility')]:
            res = api.fetch(source, method=method, max_redirects=0)
            assert res.status == 308 and res.headers['location'] == target, (source, res.status)
        for n in range(1, 23):
            alias = api.fetch(f'/arcana/000{n}/?ref=fixture', method=method, max_redirects=0)
            assert alias.status == 308 and alias.headers['location'] == f'/arcana/{n}?ref=fixture'
        for path in MISSES:
            res = api.fetch(path, method=method, max_redirects=0)
            assert res.status == 404 and 'location' not in res.headers, (path, method, res.status)
            if method == 'GET':
                assert 'noindex' in res.text() and '<script' not in res.text(), path
    print(f'GET + HEAD: 32 canonical pages, 22 aliases and {len(MISSES)} misses passed')


def check_home(page, lang):
    expect(page.locator('html')).to_have_attribute('lang', lang)
    expect(page.locator('h1')).to_have_count(1)
    expect(page.locator('link[rel=canonical]')).to_have_attribute('href', LINKS[lang])
    alternates = page.locator('link[rel=alternate]').evaluate_all('(els) => els.map(a => [a.hreflang, a.href])')
    assert len(alternates) == 4 and dict(alternates) == LINKS
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if lang == 'en':
        return
    faq = page.locator('main details')
    expect(faq).to_have_count(8)
    schemas = json.loads(page.locator('script[type="application/ld+json"]').text_content())
    questions = next(s for s in schemas if s['@type'] == 'FAQPage')['mainEntity']
    assert [q['name'] for q in questions] == faq.locator('summary').all_text_contents()
    assert [q['acceptedAnswer']['text'] for q in questions] == faq.locator('p').all_text_contents()
    expect(page.locator('.ap-local-actions [href="/compatibility"]')).to_be_in_viewport()


def check_preferences(page, base):
    toggle = page.locator('.ap-language-settings input')
    hint = page.locator('.ap-language-hint')
    expect(toggle).not_to_be_checked()
    assert page.evaluate("localStorage.getItem('i18n:hint:v1')") is None
    other = page.context.new_page()
    other.goto('/de/')
    other_hint = other.locator('.ap-language-hint')
    expect(other_hint).to_be_visible()
    toggle.check()
    expect(other.locator('.ap-language-settings input')).to_be_checked()
    page.locator('header [hreflang=de]').click()
    expect(page).to_have_url(base + '/de/')
    expect(toggle).to_be_checked()
    expect(hint).to_have_count(0)
    expect(other_hint).to_have_count(0)
    remaining = page.evaluate("Number(localStorage.getItem('i18n:hint:v1')) - Date.now()")
    assert 180 * 86400000 - 30000 < remaining <= 180 * 86400000
    page.evaluate("localStorage.setItem('i18n:hint:v1', '1')")
    page.reload()
    hint.locator('button').click()
    page.reload()
    expect(toggle).to_be_checked()
    expect(hint).to_have_count(0)
    page.locator('header [hreflang=en]').click()
    expect(page).to_have_url(base + '/')
    expect(toggle).to_be_checked()
    assert page.evaluate("localStorage.getItem('i18n:hint:v1')") == 'off'
    toggle.uncheck()
    expect(other_hint).to_be_visible()
    other.close()
    expect(hint).to_be_visible()
    assert not page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('i18n:'))")
    page.add_init_script("Object.defineProperty(window, 'localStorage', {get(){throw new Error('disabled')}})")
    page.goto('/de/')
    hint.locator('a').click()
    expect(page).to_have_url(base + '/es/')
    page.locator('header [hreflang=de]').click()
    expect(page).to_have_url(base + '/de/')
    expect(hint).to_be_visible()


def check_analytics_layout(browser, base, width, height):
    # Exercise the production-only choice UI locally. Keep tracking blocked and never accept.
    def fixture(route):
        if route.request.url.startswith(base + '/clarity-consent.js?'):
            src = route.fetch(max_redirects=0)
            route.fulfill(response=src, body=src.text().replace("location.hostname !== 'arcanapair.com'", 'false'))
        elif route.request.url.startswith(base + '/') and not route.request.url.startswith(base + '/metrics/'):
            route.continue_()
        else:
            route.abort()

    context = browser.new_context(base_url=base, viewport={'width': width, 'height': height}, locale='es-MX')
    context.route('**/*', fixture)
    page = context.new_page()
    for lang, path in HOMES.items():
        page.goto(path)
        panel = page.locator('.ap-analytics-choice')
        expect(panel.locator('button').last).to_have_text({'en': 'Decline', 'es': 'Rechazar', 'de': 'Ablehnen'}[lang])
        if lang != 'es':
            expect(page.locator('.ap-language-hint')).to_be_visible()
        sections = ['header', '.ap-analytics-choice'] if lang == 'en' else ['.ap-analytics-choice', 'header']
        if lang != 'es':
            sections.append('.ap-language-hint')
        if lang != 'en':
            sections.extend(['h1', '.ap-local-actions', '.ap-local-hero .ap-local-note'])
        bottom = 0
        for selector in sections:
            box = page.locator(selector).bounding_box()
            assert box['y'] >= bottom - 1, (path, selector, box)
            bottom = box['y'] + box['height']
        assert bottom <= height and page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    panel.locator('button').last.click()
    expect(page.locator('.ap-language-hint')).to_be_visible()
    toggle = page.locator('.ap-language-settings input')
    expect(toggle).not_to_be_checked()
    toggle.check()
    assert page.evaluate("localStorage.getItem('analytics-choice-v2')") == 'no'
    context.close()
    print(f'Chromium {width}x{height}: simulated analytics choice, no overlap')


def exercise(browser, base, width, height, js):
    context = browser.new_context(base_url=base, viewport={'width': width, 'height': height},
                                  java_script_enabled=js, locale='es-MX', reduced_motion='reduce')
    context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    for lang, path in HOMES.items():
        response = page.goto(path)
        assert response.status == 200 and response.request.redirected_from is None
        expect(page).to_have_url(base + path)
        check_home(page, lang)
        hint = page.locator('.ap-language-hint')
        if js and lang != 'es':
            expect(hint.locator('a')).to_have_attribute('href', '/es/')
            assert hint.bounding_box()['y'] >= page.locator('header').bounding_box()['height'] - 1
            hint.locator('button').press('Enter')
            expect(page.locator('main')).to_be_focused()
        expect(hint).to_have_count(0)
        if js and lang != 'en':
            page.locator('h1').click()
            page.screenshot(path=Path(__file__).with_name(f'i18n-{lang}-{width}.png'), full_page=True)
        trigger = page.locator('footer .ap-language-menu > button' if js and width < 640 else 'footer summary')
        trigger.scroll_into_view_if_needed()
        trigger.press('Enter')
        choices = page.locator('footer .ap-languages')
        expect(choices.locator('a')).to_have_count(3)
        expect(choices.locator('[aria-current]')).to_have_text({'es': 'Español', 'de': 'Deutsch', 'en': 'English'}[lang])
        expect(choices.locator('a').last).to_be_in_viewport()
        if js:
            if lang == 'de':
                page.screenshot(path=Path(__file__).with_name(f'i18n-menu-{width}.png'))
            choices.locator('a').first.press('Escape')
            expect(choices).not_to_be_visible()
            expect(trigger).to_be_focused()
        else:
            trigger.press('Enter')
        if lang == 'en':
            continue
        page.locator('main summary').first.click()
        expect(page.locator('main details p').first).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('.ap-local-actions [href="/compatibility"]').click()
        expect(page).to_have_url(base + '/compatibility')
        expect(page.locator('html')).to_have_attribute('lang', 'en')
        expect(page.locator('link[rel=alternate]')).to_have_count(0)
        expect(page.locator('main input').first).to_be_attached()
        if js:
            page.locator('header .ap-brand').click()
            expect(page.locator('link[rel=alternate]')).to_have_count(4)
            page.go_back()
            expect(page.locator('link[rel=alternate]')).to_have_count(0)
    page.goto('/es/?ref=fixture#private')
    with page.expect_request(base + '/de/') as nav:
        page.locator('header [hreflang=de]').click()
    assert 'referer' not in nav.value.all_headers()
    expect(page).to_have_url(base + '/de/')
    if js:
        page.locator('.ap-language-hint a').click()
        expect(page).to_have_url(base + '/es/')
        check_preferences(page, base)
    assert not errors, errors
    context.close()
    print(f'Chromium {width}x{height}, JS={js}: source, language links, FAQ and CTA passed')


if __name__ == '__main__':
    base = 'http://127.0.0.1:' + str(int(sys.argv[1]) if len(sys.argv) > 1 else 8788)
    with sync_playwright() as playwright:
        check_http(playwright.request.new_context(base_url=base))
        browser = playwright.chromium.launch()
        for size in [(1440, 900), (390, 844)]:
            for enabled in [False, True]:
                exercise(browser, base, *size, enabled)
            check_analytics_layout(browser, base, *size)
        browser.close()
