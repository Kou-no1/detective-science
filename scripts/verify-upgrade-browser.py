"""Real old-to-candidate PWA upgrade on localhost with synthetic data only."""
import argparse
import json
import re
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--baseline", required=True)
parser.add_argument("--chromium")
parser.add_argument("--output", required=True)
args = parser.parse_args()
old_root = Path(args.baseline).resolve()
output = Path(args.output)
output.mkdir(parents=True, exist_ok=True)
assert old_root != ROOT and (old_root / "index.html").is_file()
report = {"baseline": json.loads((old_root/"package.json").read_text())["version"], "candidate": json.loads((ROOT/"package.json").read_text())["version"], "model_definitions_unchanged": 0, "storage_keys_preserved": 0, "cache_upgrade": False, "offline_finder": False, "page_errors": []}
assert report["baseline"] == "0.50.0" and report["candidate"] == "0.70.0"
def cache_version(root):
    return re.search(r"Generated release: ([a-f0-9]{8})", (root/"sw.js").read_text())[1]
old_cache, new_cache = cache_version(old_root), cache_version(ROOT)
assert old_cache != new_cache
report["cache_versions"] = [old_cache, new_cache]

# Compare full model signatures, not just IDs. Old inquiry notes embed these signatures.
model_check = """const fs=require('node:fs'),vm=require('node:vm');
function models(root){const h=fs.readFileSync(root+'/index.html','utf8'),start=h.indexOf('(function(){\\n"use strict";'),end=h.indexOf('(function app(UNITS,PACKS){',start);if(start<0||end<0)throw Error('bundle boundary');return vm.runInNewContext(h.slice(start,end)+'\\nreturn Simulations.definitions;\\n})();');}
const old=models(process.argv[1]),now=models(process.argv[2]);for(const m of old){if(JSON.stringify(m)!==JSON.stringify(now.find(n=>n.id===m.id)))throw Error('Changed baseline model '+m.id);}
if(old.length!==30||now.length!==32)throw Error('Unexpected coverage');console.log(old.length);"""
report["model_definitions_unchanged"] = int(subprocess.check_output(["node","-e",model_check,str(old_root),str(ROOT)],text=True))
active_root = old_root
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):
        super().__init__(*a,directory=str(active_root),**kw)
    def end_headers(self):
        self.send_header("Cache-Control","no-store")
        super().end_headers()
    def log_message(self,*a):
        pass

server = ThreadingHTTPServer(("127.0.0.1",0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/index.html"
scope=f"http://127.0.0.1:{server.server_port}/"
prefix="scidet-shell:"+scope+":"
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        context=browser.new_context(viewport={"width":390,"height":900},locale="ja-JP",reduced_motion="reduce",service_workers="allow")
        def fresh_page():
            p=context.new_page()
            p.set_default_timeout(10000)
            p.on("pageerror",lambda e:report["page_errors"].append(str(e)))
            return p
        page=fresh_page()
        def click(action,extra=""):
            page.locator(f'button[data-action="{action}"]{extra}:visible').first.click()
        def snapshot():
            return page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        page.goto(base)
        page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=45000)
        expect(page.locator("#appStatus")).to_contain_text("オフライン学習に対応済み",timeout=45000)
        assert prefix+old_cache in page.evaluate("caches.keys()")
        # Seed old progress / unrelated and future-format records; actual lab, note and case actions below.
        page.evaluate("""async()=>{
          const progress=JSON.stringify({version:2,solved:["g5_01_n1_1","retired-test-case"],lastCase:"g5_01_n1_1"});
          localStorage.setItem("scidet_progress_v2",progress);
          localStorage.setItem("scidet_progress_backup_v2",progress);
          localStorage.setItem("scidet_simulation_v1:sim-growth",'{"version":8,"future":"keep"}');
          localStorage.setItem("unrelated-qa-record","keep exact bytes");
          await caches.open("qa-unrelated-cache");
        }""")
        model="sim-permanent-magnet"
        lab_key="scidet_simulation_v1:"+model
        note_key="scidet_inquiry_v1:"+model
        cross_key="scidet_cross_v1:cross-museum"
        page.goto(base+"#sim="+model)
        click("sim-param",'[data-param="pole"][data-value="0"]')
        for value in (0,1):
            click("sim-param",f'[data-param="testPiece"][data-value="{value}"]')
            click("sim-measure")
        assert len(json.loads(snapshot()[lab_key])["records"])==2
        click("inquiry-open",f'[data-id="{model}"]')
        page.locator("#inquiry-question").fill("鉄とアルミニウムの反応は？")
        page.locator("#inquiry-prediction").fill("鉄だけ引き付けられると思う。")
        for _ in range(2):
            click("inquiry-add",":enabled")
        page.locator("#inquiry-conclusion").fill("このモデルでは鉄が引き付けられた。")
        click("inquiry-finish")
        expect(page.locator("#inquiryState")).to_have_text("まとめ完了")
        page.goto(base+"#cross=cross-museum")
        click("cross-collect",'[data-id="magnet"]')
        click("cross-infer",'[data-id="magnet"][data-index="1"]')
        before=snapshot()
        assert json.loads(before[note_key])["complete"] is True
        assert "magnet" in json.loads(before[cross_key])["solved"]
        assert prefix+old_cache in page.evaluate("caches.keys()")

        # Same origin, same browser context, actual old worker -> candidate worker.
        active_root=ROOT
        page.evaluate("async()=>{const reg=await navigator.serviceWorker.ready;await reg.update();}")
        page.wait_for_function("""async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r?.waiting;}""",timeout=45000)
        assert prefix+new_cache in page.evaluate("caches.keys()")
        page.close()
        page=fresh_page()
        page.goto(base,wait_until="domcontentloaded")
        page.wait_for_function("""async prefix=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(prefix[0])&&!k.includes(prefix[1]);}""",arg=[prefix+new_cache,prefix+old_cache],timeout=45000)
        expect(page.locator(".footer-note")).to_contain_text("v0.70.0")
        assert "qa-unrelated-cache" in page.evaluate("caches.keys()")
        assert snapshot()==before
        report["cache_upgrade"]=True
        page.goto(base+"#inquiry="+model)
        expect(page.locator("#inquiryState")).to_have_text("まとめ完了")
        expect(page.locator("#inquiry-question")).to_have_value("鉄とアルミニウムの反応は？")
        page.goto(base+"#sim="+model)
        expect(page.locator(".sim-topline")).to_contain_text("2件の記録")
        page.goto(base+"#cross=cross-museum")
        assert snapshot()==before
        page.goto(base)
        context.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("#appStatus")).to_contain_text("オフラインで学習中",timeout=15000)
        click("mode",'[data-mode="finder"]')
        page.locator("#finderSearch").fill("振り子")
        click("finder-kind",'[data-id="sim"]')
        click("learn-link",'[data-kind="sim"][data-id="sim-pendulum"]')
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model","sim-pendulum")
        assert snapshot()==before
        report["storage_keys_preserved"]=len(before)
        report["offline_finder"]=True
        context.set_offline(False)
        assert not report["page_errors"],report["page_errors"]
        context.close()
        browser.close()
finally:
    (output/"upgrade-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    print(json.dumps(report,ensure_ascii=False))
    server.shutdown()
    server.server_close()
