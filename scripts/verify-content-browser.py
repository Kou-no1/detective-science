"""Expanded release audit: real Chromium, local synthetic records, no production writes."""
import argparse
import functools
import json
import re
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--chromium")
parser.add_argument("--output", required=True)
args = parser.parse_args()
output = Path(args.output)
output.mkdir(parents=True, exist_ok=True)
inventory = json.loads(subprocess.check_output(["node", "scripts/release-inventory.cjs"], cwd=ROOT, text=True))
report = {"layout_checks": 0, "layout_issues": [], "skill_tasks": 0, "guide_details": 0, "pdfs": {}, "assets_online": 0, "assets_offline": 0, "page_errors": []}

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/index.html"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
        context = browser.new_context(viewport={"width":390,"height":900}, locale="ja-JP", reduced_motion="reduce", service_workers="allow")
        page = context.new_page()
        page.set_default_timeout(6000)
        page.on("pageerror", lambda e: report["page_errors"].append(str(e)))

        def click(action, extra=""):
            page.locator(f'button[data-action="{action}"]{extra}:visible').first.click()

        def navigate(fragment=""):
            page.goto(base + fragment, wait_until="domcontentloaded")

        def get_storage(key):
            return page.evaluate("key=>localStorage.getItem(key)", key)

        def layout(label, modal=None):
            metrics = page.evaluate("()=>({width:innerWidth,scroll:document.documentElement.scrollWidth})")
            report["layout_checks"] += 1
            if metrics["scroll"] > metrics["width"] + 1:
                report["layout_issues"].append({"page":label, **metrics})
            if modal:
                m = page.locator(modal).evaluate("e=>({width:e.clientWidth,scroll:e.scrollWidth})")
                if m["scroll"] > m["width"] + 2:
                    report["layout_issues"].append({"page":label,"modal":modal,**m})

        navigate()
        page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=45000)
        expect(page.locator("#appStatus")).to_contain_text("オフライン学習に対応済み", timeout=45000)
        page.evaluate("localStorage.setItem('qa-content-sentinel','keep')")

        # Every simulation, mission and inquiry is navigable with its real application route.
        for width, accessible in [(320,False),(320,True),(1440,False)]:
            page.set_viewport_size({"width":width,"height":900})
            page.evaluate("""on=>{document.body.classList.toggle('large-text',on);
                document.body.classList.toggle('high-contrast',on)}""",accessible)
            for mode, group in [("sim",inventory["simulations"]),("cross",inventory["crossCases"]),("inquiry",inventory["inquiries"])]:
                for row in group:
                    fragment = f'#{mode}={row["id"]}'
                    navigate(fragment)
                    expect(page.locator("#academyTitle")).to_have_text(row["title"])
                    layout(f'{fragment}/{width}/{accessible}')
                    if mode == "sim":
                        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model",row["id"])
                    elif mode == "cross":
                        expect(page.locator(".cross-stage")).to_have_count(3)
                    else:
                        expect(page.locator("#inquiry-question")).to_be_visible()
            page.evaluate("()=>document.body.classList.remove('large-text','high-contrast')")

        # Plan and launch a controlled comparison without recording a result.
        navigate("#inquiry=sim-dissolve")
        plan_key = "scidet_inquiry_plan_v1:sim-dissolve"
        sim_key = "scidet_simulation_v1:sim-dissolve"
        note_key = "scidet_inquiry_v1:sim-dissolve"
        old_sim, old_note = get_storage(sim_key), get_storage(note_key)
        click("inquiry-plan-action",'[data-slot="axis"][data-id="water"]')
        expect(page.locator(".inquiry-plan-table")).to_be_visible()
        plan = json.loads(get_storage(plan_key))["plan"]
        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            layout("inquiry-plan/"+str(width))
        click("inquiry-plan-launch",'[data-slot="b"]')
        expect(page.locator('button[data-action="sim-param"][data-param="water"][data-value="'+str(plan["other"])+'"]')).to_have_attribute("aria-pressed","true")
        assert get_storage(sim_key) == old_sim and get_storage(note_key) == old_note
        click("inquiry-return")
        expect(page.locator(".inquiry-plan-table")).to_be_visible()
        click("inquiry-print")
        expect(page.locator("#printSheet")).to_contain_text("実験計画（観察前の条件）")
        click("worksheet-close")

        # All 30 instrument guides render. Exercise all 31 skill tasks using visible controls.
        page.set_viewport_size({"width":390,"height":900})
        navigate("#sim=sim-dissolve")
        # The shelf and the modal intentionally share the card class. Scope checks to their actual container.
        shelf = page.locator(".apparatus-shelf")
        shelf.locator("summary").click()
        expect(shelf.locator("button[data-guide]")).to_have_count(8)
        shelf.locator('button[data-guide="cylinder"]').click()
        expect(page.locator("#guideDetailTitle")).to_have_text("メスシリンダー")
        click("tool-guide-list")
        expect(page.locator("#instrumentGuideModal .guide-card")).to_have_count(8)
        click("tool-guide-close")
        # Reduced-motion setting leaves the result available without visual motion.
        click("sim-dissolve")
        expect(page.locator(".solution-outcome")).not_to_contain_text("混ぜて結果を確かめよう")
        expect(page.locator(".solution-model")).not_to_have_class(re.compile("solution-motion-active"))
        page.emulate_media(reduced_motion="no-preference")
        click("sim-dissolve")
        expect(page.locator(".solution-model")).to_have_class(re.compile("solution-motion-active"))
        page.emulate_media(reduced_motion="reduce")
        navigate("#sim=sim-dissolve")
        click("tool-guide-open",'[data-id="sim-dissolve"]')
        click("tool-guide-all")
        expect(page.locator("#instrumentGuideModal .guide-card")).to_have_count(len(inventory["guides"]))
        for row in inventory["guides"]:
            click("tool-guide-detail",f'[data-id="{row["id"]}"]')
            expect(page.locator("#guideDetailTitle")).to_have_text(row["title"])
            layout("guide/"+row["id"], "#instrumentGuideModal")
            report["guide_details"] += 1
            click("tool-guide-list")

        answers = {"cylinder":[24,36,65,35,18,80],"balance":[8,25,13,32],"filter":[0,0,0],"thermometer":[18,26,36,42],"spring":[1.5,2.5,3,4.5],"meters":[30,150,2,1.5,6,20],"microscope":[0,0,0,0]}
        def skill(action,value=""):
            click("tool-skill-action",f'[data-id="{action}"][data-value="{value}"]')
        for item in inventory["skills"]:
            ident = item["id"]
            assert len(answers[ident]) == item["total"]
            key = "scidet_skill_passport_v1:"+ident
            click("tool-guide-detail",f'[data-id="{ident}"]')
            click("tool-skill-start",f'[data-id="{ident}"]')
            for i, answer in enumerate(answers[ident]):
                click("tool-skill-level",f'[data-id="{i}"]')
                expect(page.locator('button[data-action="tool-skill-action"][data-id="next"]')).to_be_disabled()
                prior = get_storage(key)
                if ident == "cylinder":
                    skill("eye","level")
                elif ident == "balance":
                    skill("place"); skill("tare"); skill("add")
                elif ident == "filter":
                    skill("filter"); skill("solid","paper"); skill("solute","liquid")
                elif ident == "thermometer":
                    skill("place","water"); skill("settle"); skill("eye","level")
                elif ident == "spring":
                    skill("zero"); skill("attach")
                elif ident == "meters":
                    skill("connect","series" if i < 3 else "parallel"); skill("measure")
                elif ident == "microscope":
                    skill("low"); skill("prepare"); skill("focus"); skill("move",["left","right","up","down"][i]); skill("high")
                assert get_storage(key) == prior
                if ident == "filter":
                    skill("check")
                elif ident == "microscope":
                    skill("finish")
                else:
                    skill("read",answer)
                expect(page.locator(".skill-feedback")).to_contain_text("正解！")
                saved = json.loads(get_storage(key))
                assert saved["completed"] == list(range(i+1)), (ident,saved)
                report["skill_tasks"] += 1
                layout(f"skill/{ident}/{i}", "#instrumentGuideModal")
            click("tool-skill-back")
            expect(page.locator(".skill-passport-item")).to_contain_text("修了バッジ獲得")
            click("tool-guide-list")
        expect(page.locator(".skill-passport-summary")).to_contain_text("全技能修了")
        click("tool-guide-close")
        navigate()
        click("mode",'[data-mode="simulations"]')
        click("tool-guide-open",'[data-id="all"]')
        expect(page.locator(".skill-passport-summary")).to_contain_text("31 / 31 題")
        click("tool-guide-close")

        # Print a new evidence-based writing sheet with two synthetic, actually recorded observations.
        navigate("#sim=sim-dissolve")
        click("sim-dissolve")
        click("sim-measure")
        page.locator('button[data-action="sim-param"][data-param="water"][aria-pressed="false"]:visible').first.click()
        click("sim-dissolve")
        click("sim-measure")
        click("sim-evidence-report")
        writing = page.locator(".evidence-writing-paper")
        expect(writing).to_have_count(1)
        expect(writing).to_contain_text("変えた条件：1つ")
        expect(writing).to_contain_text("証拠A：記録 1 ／ 証拠B：記録 2")
        expect(writing.locator(".evidence-writing-prompt")).to_have_count(4)
        layout("evidence-writing", "#worksheetModal")
        page.evaluate("document.body.classList.add('printing')")
        try:
            data = page.pdf(format="A4",prefer_css_page_size=True,print_background=True)
            count = len(re.findall(rb"/Type\s*/Page\b",data))
            assert data.startswith(b"%PDF") and len(data)>1000 and count>=2,(count,len(data))
            (output/"evidence-writing.pdf").write_bytes(data)
            report["pdfs"]["evidence-writing"]={"pages":count,"bytes":len(data)}
        finally:
            page.evaluate("document.body.classList.remove('printing')")
        click("worksheet-close")

        # Four classroom stages reuse the two recorded observations without writing.
        click("sim-project-open",'[data-id="sim-dissolve"]')
        before_projection = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        for width in (320, 390, 1440):
            page.set_viewport_size({"width":width,"height":900})
            click("sim-project-tab",'[data-id="predict"]')
            expect(page.locator(".project-prediction")).to_be_visible()
            expect(page.locator("#simMeasure")).to_have_count(0)
            layout("project-predict/"+str(width))
            click("sim-project-tab",'[data-id="discuss"]')
            expect(page.locator(".project-evidence-table")).to_be_visible()
            expect(page.locator(".project-evidence-summary")).to_contain_text("変えた条件 1つ")
            expect(page.locator("#projectExplanation")).to_be_hidden()
            layout("project-discuss/"+str(width))
            click("sim-project-reveal")
            expect(page.locator("#projectExplanation")).to_be_visible()
        click("sim-project-tab",'[data-id="compare"]')
        click("sim-project-tab",'[data-id="discuss"]')
        expect(page.locator("#projectExplanation")).to_be_hidden()
        click("sim-project-exit")
        after_projection = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        assert before_projection == after_projection

        # Cross-grade thematic map: real links, session selection, and responsive layout.
        navigate()
        click("mode",'[data-mode="learning-map"]')
        expect(page.locator("#academyTitle")).to_have_text("横断学習マップ")
        expect(page.locator(".learning-map-theme")).to_have_count(8)
        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            for theme in ("matter","electric","earth-space"):
                click("learning-theme",f'[data-id="{theme}"]')
                expect(page.locator(f'.learning-map-theme[data-id="{theme}"]')).to_have_attribute("aria-pressed","true")
                layout("learning-map/"+theme+"/"+str(width))
        click("learning-theme",'[data-id="electric"]')
        click("learn-link",'[data-kind="sim"][data-id="sim-circuit"]')
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model","sim-circuit")

        # Global finder: live input, actual links, bounded pages and narrow layouts.
        navigate()
        click("mode",'[data-mode="finder"]')
        expect(page.locator("#academyTitle")).to_have_text("教材検索")
        expect(page.locator(".finder-count")).to_contain_text("415件")
        expect(page.locator(".finder-result")).to_have_count(18)
        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            layout("finder/"+str(width))
        page.locator("#finderSearch").fill("振り子")
        expect(page.locator("#finderSearch")).to_be_focused()
        click("finder-kind",'[data-id="sim"]')
        expect(page.locator('.finder-result[data-id="sim-pendulum"]')).to_be_visible()
        click("learn-link",'[data-kind="sim"][data-id="sim-pendulum"]')
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model","sim-pendulum")
        click("mode",'[data-mode="finder"]')
        expect(page.locator("#finderSearch")).to_have_value("振り子")
        click("finder-reset")
        click("finder-page",'[data-id="next"]')
        expect(page.locator(".finder-count")).to_contain_text("19〜36件")
        page.locator("#finderSearch").fill("不存在xyz000")
        expect(page.locator(".finder-count")).to_have_text("0件")

        # Optional 3D moon: distinguish actual WebGL from fallback.
        navigate("#sim=sim-moon-phase")
        moon_key = "scidet_simulation_v1:sim-moon-phase"
        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            for angle in (90,180,270):
                click("moon-guide", f'[data-id="{angle}"]')
                expect(page.locator(f'button[data-action="moon-guide"][data-id="{angle}"]')).to_have_attribute("aria-pressed","true")
                expect(page.locator(f'button[data-action="moon-guide"][data-id="{angle}"]')).to_be_focused()
                expect(page.locator(f'button[data-action="sim-param"][data-param="moonAngle"][data-value="{angle}"]')).to_have_attribute("aria-pressed","true")
                saved = json.loads(get_storage(moon_key))
                assert saved["params"]["moonAngle"] == angle and saved["records"] == []
            layout("moon-guide/"+str(width))
        page.set_viewport_size({"width":390,"height":900})
        before_moon = get_storage(moon_key)
        click("moon3d-open")
        expect(page.locator("#moon3dModal")).to_be_visible()
        expect(page.locator("#moon3dStatus")).not_to_contain_text("3Dを準備中",timeout=20000)
        click("moon3d-angle",'[data-id="180"]')
        expect(page.locator("#moon3dFallback")).to_contain_text("約 100%")
        report["moon3d_webgl_rendered"] = page.locator("#moon3dCamera").is_visible()
        if report["moon3d_webgl_rendered"]:
            expect(page.locator("#moon3dViewport canvas")).to_have_count(1)
            expect(page.locator("#moon3dDirection b")).to_be_hidden()
            click("moon3d-camera",'[data-id="earth"]')

        def check_sun(container, side):
            hint = container.locator(f'.moon-sun-direction[data-side="{side}"]')
            expect(hint.locator("b")).to_be_visible()
            arrow = hint.locator("span")
            if side in ("same", "opposite"):
                expect(arrow).to_have_count(0)
                return
            expect(arrow).to_have_text("←" if side == "left" else "→")
            rect = arrow.bounding_box()
            disc = container.locator("canvas, svg").first.bounding_box()
            center = disc["x"] + disc["width"] / 2
            assert abs(rect["y"] + rect["height"]/2 - disc["y"] - disc["height"]/2) < 2
            radius = disc["width"] / 2 if container.locator("svg").count() else disc["height"] * .28
            if side == "left":
                assert rect["x"] + rect["width"] <= center - radius + 1
            else:
                assert rect["x"] >= center + radius - 1

        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            for i, side in enumerate(("same","right","right","right","opposite","left","left","left")):
                click("moon3d-angle", f'[data-id="{i*45}"]')
                check_sun(page.locator("#moon3dFallback .moon-earth-view"), side)
                if report["moon3d_webgl_rendered"]:
                    check_sun(page.locator("#moon3dViewport"), side)
            layout("moon-sun/"+str(width), "#moon3dModal")
        click("moon3d-angle",'[data-id="180"]')
        if report["moon3d_webgl_rendered"]:
            click("moon3d-camera",'[data-id="reset"]')
            expect(page.locator("#moon3dDirection b")).to_be_hidden()
        for width in (320,390,1440):
            page.set_viewport_size({"width":width,"height":900})
            layout("moon3d/"+str(width),"#moon3dModal")
        if report["moon3d_webgl_rendered"]:
            page.locator("#moon3dViewport canvas").evaluate("e=>e.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))")
            expect(page.locator("#moon3dStatus")).to_contain_text("3D表示が利用できません")
        expect(page.locator("#moon3dFallback")).to_contain_text("約 100%")
        check_sun(page.locator("#moon3dFallback .moon-earth-view"), "opposite")
        click("moon3d-close")
        expect(page.locator('button[data-action="sim-param"][data-param="moonAngle"][data-value="180"]')).to_have_attribute("aria-pressed","true")
        assert get_storage(moon_key)==before_moon

        # Adult-facing material introductions are separate from free learning.
        navigate()
        click("mode",'[data-mode="teacher"]')
        page.locator('#academyPanel button[data-mode="materials"]').click()
        expect(page.locator("#academyTitle")).to_have_text("家庭・授業の補助教材")
        expect(page.locator(".material-offer-card")).to_have_count(3)
        expect(page.locator("[data-note-purchase]")).to_have_count(0)
        for width in (320, 390, 1440):
            page.set_viewport_size({"width":width,"height":900})
            layout("materials/"+str(width))
        click("sim-open",'[data-id="sim-mass"]')
        expect(page.locator(".sim-workbench")).to_have_attribute("data-sim-model","sim-mass")

        # Actual A4 PDF render of representative classroom materials, with page counts.
        page.set_viewport_size({"width":1440,"height":900})
        click("mode",'[data-mode="teacher"]')
        click("grade",'[data-grade="5"]')
        def print_sample(name,action,ident,minimum):
            click(action,f'[data-id="{ident}"]')
            expect(page.locator("#worksheetModal")).to_be_visible()
            page.evaluate("document.body.classList.add('printing')")
            try:
                data = page.pdf(format="A4",prefer_css_page_size=True,print_background=True)
                count = len(re.findall(rb"/Type\s*/Page\b",data))
                assert data.startswith(b"%PDF") and len(data)>1000 and count>=minimum,(name,count,len(data))
                (output/(name+".pdf")).write_bytes(data)
                report["pdfs"][name]={"pages":count,"bytes":len(data)}
            finally:
                page.evaluate("document.body.classList.remove('printing')")
            click("worksheet-close")
        print_sample("solution-student","sim-worksheet","sim-dissolve",1)
        print_sample("lesson-plan","sim-lesson-plan","sim-dissolve",1)
        print_sample("assessment-40","sim-assessment-sheet","sim-dissolve",2)
        print_sample("cross-student","cross-worksheet","cross-crystal",4)
        print_sample("cross-teacher","cross-lesson-plan","cross-crystal",5)

        # Browser decoding (not merely WebP header parsing), online and real PWA offline.
        def decode_assets():
            results = page.evaluate("""async assets=>Promise.all(assets.map(async a=>{
              try{const img=new Image();img.src=a.path;await img.decode();return {path:a.path,ok:img.naturalWidth===a.width&&img.naturalHeight===a.height,width:img.naturalWidth,height:img.naturalHeight};}
              catch(e){return {path:a.path,ok:false,message:String(e)};}
            }))""",inventory["assets"])
            bad = [r for r in results if not r["ok"]]
            assert not bad,bad
            return len(results)
        report["assets_online"] = decode_assets()
        prior = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        navigate()
        context.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("#appStatus")).to_contain_text("オフラインで学習中",timeout=15000)
        report["assets_offline"] = decode_assets()
        after = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
        assert after == prior and after["qa-content-sentinel"]=="keep"
        context.set_offline(False)
        report["browser"] = browser.version
        assert not report["page_errors"],report["page_errors"]
        assert not report["layout_issues"],report["layout_issues"]
        context.close()
        browser.close()
finally:
    (output/"content-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    print(json.dumps(report,ensure_ascii=False))
    server.shutdown()
    server.server_close()
