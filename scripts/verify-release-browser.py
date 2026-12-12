"""Release-candidate browser smoke test; only uses synthetic data on localhost.
Run: python scripts/verify-release-browser.py [--chromium /path/to/chrome]
Requires Playwright and Chromium. No external website or account is used.
"""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--chromium")
args = parser.parse_args()

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/index.html"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
        context = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ja-JP", reduced_motion="reduce", service_workers="allow")
        page = context.new_page()
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def click(action, extra=""):
            page.locator(f'button[data-action="{action}"]{extra}:visible').first.click()

        def navigate(fragment=""):
            page.goto(base + fragment)
            expect(page.locator("#academyDashboard" if not fragment else "#academyPanel")).to_be_visible()

        def storage(key):
            return page.evaluate("key=>localStorage.getItem(key)", key)

        navigate()
        expect(page.locator(".learning-desk")).to_be_visible()
        page.evaluate("localStorage.setItem('qa-sentinel','keep')")
        # Wait for the real service worker and its precache, not a mocked register.
        page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=45000)
        expect(page.locator("#appStatus")).to_contain_text("オフライン学習に対応済み", timeout=45000)

        model = "sim-permanent-magnet"
        lab_key = "scidet_simulation_v1:" + model
        note_key = "scidet_inquiry_v1:" + model
        cross_key = "scidet_cross_v1:cross-museum"
        navigate("#sim=" + model)
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model", model)
        click("sim-param", '[data-param="pole"][data-value="0"]')
        for value in [0, 1]:
            click("sim-param", f'[data-param="testPiece"][data-value="{value}"]')
            click("sim-measure")
        assert len(json.loads(storage(lab_key))["records"]) == 2
        lab_before = storage(lab_key)

        # Open-ended research imports explicitly saved rows; printing is a real PDF render.
        click("inquiry-open", f'[data-id="{model}"]')
        page.locator("#inquiry-question").fill("鉄とアルミニウムの反応は？")
        page.locator("#inquiry-prediction").fill("鉄だけ引き付けられると思う。")
        for _ in range(2):
            click("inquiry-add", ":enabled")
        page.locator("#inquiry-conclusion").fill("このモデルでは鉄が引き付けられた。")
        click("inquiry-finish")
        expect(page.locator("#inquiryState")).to_have_text("まとめ完了")
        assert json.loads(storage(note_key))["complete"] is True
        assert storage(lab_key) == lab_before
        click("inquiry-print")
        expect(page.locator("#worksheetModal")).to_be_visible()
        expect(page.locator("#printSheet")).to_contain_text("自由探究報告書")
        page.evaluate("document.body.classList.add('printing')")
        try:
            pdf = page.pdf(format="A4", print_background=True)
            assert pdf.startswith(b"%PDF") and len(pdf) > 1000
        finally:
            page.evaluate("document.body.classList.remove('printing')")
        click("worksheet-close")

        # Cross mission reuses the same records, then records an A/B preset in another lab.
        navigate("#cross=cross-museum")
        expect(page.locator('button[data-action="cross-collect"][data-id="magnet"]')).to_be_enabled()
        click("cross-collect", '[data-id="magnet"]')
        click("cross-infer", '[data-id="magnet"][data-index="1"]')
        assert "magnet" in json.loads(storage(cross_key))["solved"]
        assert storage(lab_key) == lab_before
        click("cross-experiment", '[data-id="mass"]')
        expect(page.locator(".cross-return")).to_be_visible()
        for index in [0, 1]:
            click("cross-preset", f'[data-id="{index}"]')
            click("sim-measure")
        click("cross-return", '[data-id="cross-museum"]')
        expect(page.locator('button[data-action="cross-collect"][data-id="mass"]')).to_be_enabled()

        # Teacher share dialog contains only the material identifier.
        click("mode", '[data-mode="teacher"]')
        expect(page.locator(".learning-teacher")).to_be_visible()
        page.locator(".learning-teacher details").first.locator("summary").click()
        click("cross-share", '[data-id="cross-museum"]')
        expect(page.locator("#shareUrl")).to_have_value(base + "#cross=cross-museum")
        click("close-share")
        page.locator(".learning-teacher details").nth(1).locator("summary").click()
        click("inquiry-share", '[data-id="sim-pendulum"]')
        expect(page.locator("#shareUrl")).to_have_value(base + "#inquiry=sim-pendulum")
        click("close-share")

        # Verify the new integrated classroom and related learning controls.
        click("sim-assessment-sheet", '[data-id="sim-pendulum"]')
        expect(page.locator("#printSheet .assessment-sheet")).to_have_count(2)
        click("worksheet-close")
        navigate("#sim=sim-permanent-magnet")
        expect(page.locator(".learning-links")).to_be_visible()
        page.locator(".learning-links summary").click()
        click("learn-link", '[data-kind="guide"][data-id="magnet"]')
        expect(page.locator("#instrumentGuideModal")).to_be_visible()
        click("tool-guide-close")
        navigate("#sim=sim-dissolve")
        page.locator(".research-art-disclosure summary").click()
        reference = page.locator(".research-art-disclosure img").first
        dimensions = reference.get_attribute("width") + " × " + reference.get_attribute("height") + " px"
        page.locator(".research-art-disclosure button[data-action=art-open]").first.click()
        expect(page.locator("#artModal")).to_be_visible()
        expect(page.locator("#artDimensions")).to_have_text(dimensions)
        click("art-zoom", '[data-id="200"]')
        expect(page.locator("#artModalImage")).to_have_attribute("data-zoom", "200")
        click("art-close")
        navigate("#sim=sim-permanent-magnet")
        click("sim-hint", '[data-id="next"]')
        expect(page.locator("#simHintPanel")).to_contain_text("1 / 3")
        assert storage(lab_key) == lab_before

        # Responsive checks on actual rendered views, in normal and accessible modes.
        layout = []
        for width in [320, 390, 768, 1440]:
            page.set_viewport_size({"width": width, "height": 900})
            for fragment in ["", "#sim=sim-permanent-magnet", "#cross=cross-museum", "#inquiry=sim-permanent-magnet"]:
                navigate(fragment)
                for accessible in [False, True]:
                    page.evaluate("""on=>{document.body.classList.toggle('large-text',on);
                      document.body.classList.toggle('high-contrast',on);
                      document.body.classList.toggle('reduce-motion',on)}""", accessible)
                    metrics = page.evaluate("()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth})")
                    layout.append({"width": width, "page": fragment or "home", "accessible": accessible, **metrics})
                    assert metrics["scroll"] <= width + 1, {"layout": layout[-1]}
                page.evaluate("()=>document.body.classList.remove('large-text','high-contrast','reduce-motion')")

        # Check a real offline revisit and the unchanged source/evidence records.
        navigate()
        prior = {k: storage(k) for k in [lab_key, note_key, cross_key, "qa-sentinel"]}
        context.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        expect(page.locator(".learning-desk")).to_be_visible()
        expect(page.locator("#appStatus")).to_contain_text("オフラインで学習中", timeout=15000)
        assert all(storage(k) == v for k, v in prior.items())
        context.set_offline(False)
        assert errors == [], errors
        print(json.dumps({"browser": browser.version, "layouts": len(layout), "overflow": False, "inquiry": True, "cross_mission": True, "teacher_links": True, "pdf_bytes": len(pdf), "offline_revisit": True, "page_errors": errors}, ensure_ascii=False))
        context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
