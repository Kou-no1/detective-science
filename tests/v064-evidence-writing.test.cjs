const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews};\n})();");
function verify(S,V,ck){
 const storage={getItem:()=>null,setItem:()=>{throw Error("unexpected write")}};
 for(const m of S.definitions){
  const s=S.create(m),empty=V.evidenceReport(storage,m.id,s);
  ck(empty.includes("証拠から考えるシート"),"worksheet "+m.id);
  ck(empty.includes("現在 0件")&&!empty.includes("evidence-writing-table"),"empty "+m.id);
  const p={...s.params},[id,,,values]=m.params.find(x=>x[3].length>1),q={...p,[id]:values.find(x=>x!==p[id])};
  s.records=[p,q];const before=JSON.stringify(s),e=V.writingEvidence(s),report=V.evidenceReport(storage,m.id,s);
  ck(e.pair?.changed===1,"one variable "+m.id);
  ck(report.includes("証拠A：記録 1 ／ 証拠B：記録 2")&&report.includes("変えた条件：1つ"),"real pair "+m.id);
  ck(report.includes("1　予想と理由")&&report.includes("2　観察した事実")&&report.includes("3　証拠から考えたこと")&&report.includes("4　次に確かめたいこと"),"writing sequence");
  ck(JSON.stringify(s)===before,"read only");
  s.uiCompare={a:1,b:0,slot:"a",page:0};ck(V.evidenceReport(storage,m.id,s).includes("証拠A：記録 2 ／ 証拠B：記録 1"),"current pair selection");
 }
 const s=S.create(S.get("sim-dissolve")),p={...s.params},q={...p,water:p.water===50?100:50,temperature:p.temperature===20?40:20};
 s.records=[p,q];ck(V.evidenceReport(storage,s.model.id,s).includes("どれか1つだけが結果の原因とは言い切れません"),"multiple variables warning");
 s.records=[p];ck(V.evidenceReport(storage,s.model.id,s).includes("現在 1件"),"one observation");
 ck((V.evidenceReport(storage,"solution-series").match(/class="worksheet evidence-writing-paper"/g)||[]).length===3,"three separate writing sheets");
}
test("guided evidence report reflects actual selected pair and separates facts from interpretation for all models",()=>verify(S,V,(ok,msg)=>assert.ok(ok,msg)));
