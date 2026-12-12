"""Optional v0.27 browser smoke test. Requires Python Playwright and Chromium.

Serves checked-out files through request interception on an isolated test origin.
Service workers are blocked: this verifies UI/storage, not PWA installation/offline.
Run after npm run build; --chromium accepts an available Chromium/headless-shell.
"""
import argparse
import json
import mimetypes
from pathlib import Path
from urllib.parse import unquote, urlparse

from playwright.sync_api import sync_playwright, expect


ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://scidet.test"
parser = argparse.ArgumentParser()
parser.add_argument("--chromium")
parser.add_argument("--artifacts", type=Path)
args = parser.parse_args()
if args.artifacts:
    args.artifacts.mkdir(parents=True, exist_ok=True)


def files(route):
    rel = unquote(urlparse(route.request.url).path).lstrip("/") or "index.html"
    path = (ROOT / rel).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        route.fulfill(status=404, body="Not found")
        return
    route.fulfill(body=path.read_bytes(), content_type=mimetypes.guess_type(str(path))[0] or "application/octet-stream")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                args=["--no-sandbox", "--disable-gpu", "--single-process", "--no-zygote"])
    context = browser.new_context(viewport={"width": 1440, "height": 1400}, service_workers="block", locale="ja-JP")
    context.route(ORIGIN + "/**", files)
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(ORIGIN + "/index.html")

    # Seed a real legacy simulation after boot; new plant work must not alter it.
    legacy_key = "scidet_simulation_v1:sim-pendulum"
    legacy = json.dumps({"version": 1, "params": {"length": 100, "mass": 50},
                         "records": [{"length": 50, "mass": 50}, {"length": 100, "mass": 50},
                                     {"length": 100, "mass": 100}], "choice": 0, "mastered": True}, ensure_ascii=False)
    page.evaluate("([key,value])=>localStorage.setItem(key,value)", [legacy_key, legacy])

    def click(action, extra=""):
        page.locator(f'button[data-action="{action}"]{extra}:visible').first.click()

    def open_catalog():
        click("mode", '[data-mode="simulations"]')
        expect(page.locator(".sim-entry-card")).to_have_count(16)

    def open_model(model):
        click("sim-open", f'[data-id="{model}"]')
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model", model)

    def set_param(key, value):
        click("sim-param", f'[data-param="{key}"][data-value="{value}"]')

    def observe():
        click("sim-plant-next")
        expect(page.locator("#simMeasure")).to_be_disabled()
        click("sim-plant-next")
        expect(page.locator("#simMeasure")).to_be_enabled()
        expect(page.locator("#simMeasure")).to_be_focused()

    def saved(model):
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", "scidet_simulation_v1:" + model)

    def screenshot(name, locator=None):
        if args.artifacts:
            if locator is None:
                page.screenshot(path=str(args.artifacts / name))
            else:
                locator.screenshot(path=str(args.artifacts / name))

    open_catalog()
    open_model("sim-germination")
    expect(page.locator("#simMeasure")).to_be_disabled()
    # Native keyboard events should complete the same observation and preserve focus.
    next_button = page.locator('[data-action="sim-plant-next"]')
    next_button.focus()
    page.keyboard.press("Enter")
    expect(next_button).to_be_focused()
    expect(page.locator("#simMeasure")).to_be_disabled()
    page.keyboard.press("Enter")
    expect(page.locator("#simMeasure")).to_be_focused()
    expect(page.locator(".plant-observation strong")).to_have_text("発芽した")
    screenshot("germination-desktop.png", page.locator(".sim-layout"))
    click("sim-measure")
    base = {"moisture": 1, "oxygen": 1, "warmth": 1, "light": 1, "fertilizer": 0}
    for key in base:
        for condition, value in base.items():
            set_param(condition, value if condition != key else 1 - value)
        expect(page.locator("#simMeasure")).to_be_disabled()
        observe()
        click("sim-measure")
    assert len(saved("sim-germination")["records"]) == 6
    click("sim-answer", '[data-id="0"]')
    click("sim-submit")
    assert saved("sim-germination")["mastered"] is True
    evidence = page.locator('[data-sim-disclosure="plantEvidence"]')
    if not evidence.evaluate("node=>node.open"):
        evidence.locator("summary").click()
    expect(evidence.locator(".plant-paired")).to_have_count(5)
    screenshot("germination-evidence.png", evidence)

    click("sim-open", '[data-id="sim-growth"]')
    expect(page.locator("#simMeasure")).to_be_disabled()
    for light, fertilizer in [(1, 0), (1, 1), (0, 1)]:
        set_param("light", light)
        set_param("fertilizer", fertilizer)
        observe()
        if light and fertilizer:
            screenshot("growth-desktop.png", page.locator(".sim-layout"))
        click("sim-measure")
    click("sim-answer", '[data-id="1"]')
    click("sim-submit")
    assert len(saved("sim-growth")["records"]) == 3
    assert saved("sim-growth")["mastered"] is True
    assert page.evaluate("key=>localStorage.getItem(key)", legacy_key) == legacy
    saved_before = page.evaluate("()=>({...localStorage})")
    page.reload()
    open_catalog()
    open_model("sim-growth")
    expect(page.locator("#simMeasure")).to_be_disabled()
    expect(page.locator(".sim-topline")).to_contain_text("3件の記録")
    assert saved("sim-growth")["mastered"] is True
    for key, value in saved_before.items():
        assert page.evaluate("key=>localStorage.getItem(key)", key) == value
    click("sim-plant-next")
    click("sim-plant-restart")
    expect(page.locator('[data-action="sim-plant-next"]')).to_be_focused()
    expect(page.locator("#simMeasure")).to_be_disabled()
    assert len(saved("sim-growth")["records"]) == 3

    # Render at narrow phone, tablet, and desktop widths, including accessible settings.
    layouts = []
    for width in [320, 390, 768, 1440]:
        page.set_viewport_size({"width": width, "height": 950})
        for model in ["sim-germination", "sim-growth"]:
            click("sim-open", f'[data-id="{model}"]')
            for accessible in [False, True]:
                page.evaluate("on=>{document.body.classList.toggle('large-text',on);document.body.classList.toggle('high-contrast',on);document.body.classList.toggle('reduce-motion',on)}", accessible)
                metrics = page.evaluate("""()=>{
                  const root=document.documentElement, panel=document.querySelector('.sim-workbench');
                  const outside=[...panel.querySelectorAll('.plant-model,.plant-condition-buttons,.plant-timeline,.plant-time-controls,.plant-observation')]
                    .filter(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1});
                  return {width:innerWidth,scrollWidth:root.scrollWidth,outside:outside.map(el=>el.className),
                    buttons:[...panel.querySelectorAll('.plant-condition-buttons button,.plant-time-controls button')].map(el=>el.getBoundingClientRect().height)};
                }""")
                assert metrics["scrollWidth"] <= width + 1, metrics
                assert not metrics["outside"], metrics
                assert min(metrics["buttons"]) >= 44, metrics
                layouts.append({"width": width, "model": model, "accessible": accessible, "overflow": False})
            page.evaluate("()=>document.body.classList.remove('large-text','high-contrast','reduce-motion')")
            if width == 390:
                observe()
                screenshot(model + "-mobile.png", page.locator(".plant-model"))

    assert errors == [], errors
    result = {"browser": browser.version, "test_origin": ORIGIN, "service_workers": "blocked",
              "germination_records": 6, "growth_records": 3, "legacy_storage_unchanged": True,
              "reload_preserved_records": True, "keyboard_and_focus": True, "layouts": layouts,
              "page_errors": errors}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if args.artifacts:
        (args.artifacts / "browser-results.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    context.close()
    browser.close()
