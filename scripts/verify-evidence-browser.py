"""証拠の比較と再開を実ブラウザーで確かめる（390px・1366px、再起動、オフライン再訪）。
Run: python3 scripts/verify-evidence-browser.py [--chromium /path/to/chrome] [--shots DIR]
localhost と合成データだけを使う。外部サイトやアカウントは使わない。
"""
import argparse, functools, itertools, json, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--chromium")
parser.add_argument("--shots", help="比較画面の画像を保存するフォルダー")
args = parser.parse_args()
if args.shots:
    Path(args.shots).mkdir(parents=True, exist_ok=True)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *a):
        pass

def run(pw, width, height):
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/index.html"
    profile = tempfile.mkdtemp(prefix="scidet-qa-")
    errors, overflow, per_model = [], [], []

    def launch():
        context = pw.chromium.launch_persistent_context(profile, executable_path=args.chromium, headless=True,
            viewport={"width": width, "height": height}, locale="ja-JP", reduced_motion="reduce",
            service_workers="allow", args=["--no-sandbox", "--disable-dev-shm-usage"])
        page = context.pages[0] if context.pages else context.new_page()
        page.set_default_timeout(10000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        return context, page

    context, page = launch()

    def button(action, extra=""):
        return page.locator(f'button[data-action="{action}"]{extra}:visible')

    def click(action, extra=""):
        button(action, extra).first.click()

    def records(model):
        raw = page.evaluate("k=>localStorage.getItem(k)", "scidet_simulation_v1:" + model)
        return json.loads(raw)["records"] if raw else []

    def snapshot():
        return page.evaluate("JSON.stringify(Object.entries(localStorage).sort())")

    def check_width(label):
        extra = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        if extra > 1:
            overflow.append(f"{label}: {extra}px")

    def shot(name):
        # 要素全体の撮影では固定ヘッダーが途中に写り込むため、撮影中だけ隠す。
        page.locator("#simCompareContent").screenshot(path=f"{args.shots}/compare-{name}-{width}.png",
            style="header, .skip-link { visibility: hidden !important; }")

    def open_list():
        page.goto(base)
        expect(page.locator("#academyDashboard")).to_be_visible()
        click("mode", '[data-mode="simulations"]')
        expect(page.locator(".sim-filter-result")).to_be_visible()

    def open_model(model):
        page.goto("about:blank")
        page.goto(base + "#sim=" + model)
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model", model)

    def observe(model, params):
        for key, value in params.items():
            chosen = f'[data-param="{key}"][data-value="{value}"]'
            target = page.locator(f'button[data-action="sim-param"]{chosen}')
            if not target.count():
                continue  # 切り替え式のボタンは、すでにその値なら出ない
            if not target.first.is_visible():
                page.evaluate("document.querySelectorAll('.sim-workbench details').forEach(d=>d.open=true)")
            target.first.click()
        if button("sim-plant-restart", ":enabled").count():
            click("sim-plant-restart", ":enabled")
        while button("sim-plant-next", ":enabled").count():
            click("sim-plant-next", ":enabled")
        if model in ("sim-crystal-cooling", "sim-crystal-evaporation"):
            for step in (0, 1):
                click("sim-recovery-step", f'[data-step="{step}"]')
        for action in ("sim-dissolve", "sim-indicator-test"):
            if button(action, ":enabled").count():
                click(action)
        click("sim-measure")

    page.goto(base)
    page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=45000)
    expect(page.locator("#appStatus")).to_contain_text("オフライン学習に対応済み", timeout=45000)

    # 探す: 分野と進み具合で絞り込み、該当なしから解除する。
    open_list()
    click("sim-filter", '[data-value="electric"]')
    click("sim-filter", '[data-value="done"]')
    expect(page.locator(".sim-filter-result")).to_have_text("0 / 32 実験を表示")
    check_width("list-empty")
    click("sim-filter-reset")
    expect(page.locator(".sim-filter-result")).to_have_text("32 / 32 実験を表示")
    ids = page.locator('button[data-action="sim-open"].sim-entry-card').evaluate_all("x=>x.map(e=>e.dataset.id)")
    assert len(ids) == 32

    # 全実験: 画面の操作で2記録を作り、比較表を確かめる。
    for model in ids:
        open_model(model)
        expect(page.locator(".sim-compare-empty")).to_contain_text("まず実験をして")
        observe(model, {})
        expect(page.locator(".sim-compare-empty")).to_contain_text("もう1つ")
        first = records(model)[0]
        key = next(iter(first))
        values = page.locator(f'button[data-action="sim-param"][data-param="{key}"]').evaluate_all("x=>x.map(e=>Number(e.dataset.value))")
        other = next(v for v in values if v != first[key])
        observe(model, {**first, key: other})
        rows = records(model)
        assert len(rows) == 2 and [k for k in rows[0] if rows[0][k] != rows[1][k]] == [key], (model, rows)
        expect(page.locator(".sim-compare-summary strong")).to_have_text("変えた条件は1つ！")
        check_width(model)
        per_model.append(model)

    # 条件を変える・比べる: 7件以上のページ移動と手動のA/B。
    model = "sim-dissolve"
    open_model(model)
    keys = list(records(model)[0])
    options = [page.locator(f'button[data-action="sim-param"][data-param="{k}"]').evaluate_all("x=>[...new Set(x.map(e=>Number(e.dataset.value)))]") for k in keys]
    for combo in itertools.product(*options):
        if len(records(model)) >= 7:
            break
        params = dict(zip(keys, combo))
        if params not in records(model):
            observe(model, params)
    assert len(records(model)) == 7
    saved = snapshot()
    picker = page.locator(".sim-compare-picker")
    if picker.count() and picker.get_attribute("open") is None:
        picker.locator("summary").click()
    click("sim-compare-slot", '[data-id="b"]')
    while button("sim-compare-page", '[data-id="prev"]:enabled').count():
        click("sim-compare-page", '[data-id="prev"]')
    click("sim-compare-page", '[data-id="next"]')
    click("sim-compare-pick", '[data-id="6"]')
    expect(page.locator("#simCompareContent")).to_contain_text("B：記録 7")
    click("sim-compare-slot", '[data-id="a"]')
    while button("sim-compare-page", '[data-id="prev"]:enabled').count():
        click("sim-compare-page", '[data-id="prev"]')
    click("sim-compare-pick", '[data-id="0"]')
    expect(page.locator("#simCompareContent")).to_contain_text("A：記録 1")
    assert snapshot() == saved, "比較操作で保存内容が変わった"
    check_width("paging")
    if args.shots:
        shot("manual")
    click("sim-compare-reset")
    expect(page.locator(".sim-compare-summary strong")).to_have_text("変えた条件は1つ！")
    assert snapshot() == saved, "自動組み合わせで保存内容が変わった"
    if args.shots:
        shot("auto")

    # 再設定は実験台だけに反映し、記録・保存済み条件は変更しない。
    def check_params(params):
        for key, value in params.items():
            option = page.locator(f'button[data-action="sim-param"][data-param="{key}"][data-value="{value}"]')
            expect(option.first).to_have_attribute("aria-pressed", "true")

    last = json.loads(dict(json.loads(saved))["scidet_simulation_v1:" + model])["params"]
    pair = button("sim-replay-record").evaluate_all("buttons => buttons.map(b => Number(b.dataset.id))")
    assert len(set(pair)) == 2
    for index in sorted(pair, key=lambda i: records(model)[i] != last):
        click("sim-replay-record", f'[data-id="{index}"]')
        check_params(records(model)[index])
        assert snapshot() == saved, "再設定だけで保存内容が変わった"

    # 再開する: 再読み込み、ブラウザー再起動、オフライン再訪。
    page.reload()
    expect(page.locator(".sim-workbench")).to_be_visible()
    assert snapshot() == saved
    check_params(last)
    context.close()
    server.shutdown(); server.server_close()  # 配信元も止める
    context, page = launch()
    context.set_offline(True)
    page.goto(base + "#sim=" + model)
    expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model", model)
    expect(page.locator("#appStatus")).to_contain_text("オフラインで学習中")
    expect(page.locator(".sim-topline")).to_contain_text("7件の記録")
    assert snapshot() == saved
    open_list()
    click("sim-filter", '[data-value="progress"]')
    expect(page.locator(".sim-filter-result")).to_have_text("32 / 32 実験を表示")
    check_width("offline-list")
    context.close()
    return {"width": width, "models": len(per_model), "pageErrors": errors, "horizontalOverflow": overflow}

with sync_playwright() as pw:
    results = [run(pw, 390, 844), run(pw, 1366, 768)]
print(json.dumps(results, ensure_ascii=False, indent=1))
raise SystemExit(1 if any(r["pageErrors"] or r["horizontalOverflow"] for r in results) else 0)
