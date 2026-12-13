const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews};\n})();");
function verify(S,V,ck){
 for(const m of S.definitions){
  const s=S.create(m),initial=JSON.stringify(s),predict=V.view(s,null,false,{tab:"predict"}),discuss=V.view(s,null,false,{tab:"discuss"});
  ck(V.projectionTab("predict")==="predict","fourth scene");
  ck(predict.includes('class="academy-file project-prediction"')&&predict.includes("どうなると予想する？"),"prediction "+m.id);
  ck((predict.match(/class="project-condition-grid"/g)||[]).length===1,"conditions");
  ck(!predict.includes('id="simMeasure"')&&!predict.includes('id="projectExplanation"'),"no result or answer controls");
  ck(discuss.includes("まだ比較できる証拠がありません"),"empty evidence");
  ck(discuss.includes('id="projectExplanation" hidden')&&!discuss.includes("考え方の例"),"hidden teacher explanation");
  ck(JSON.stringify(s)===initial,"read only");
  const a={...s.params},[id,,,values]=m.params.find(x=>x[3].length>1),b={...a,[id]:values.find(x=>x!==a[id])};
  s.records=[a,b];s.uiCompare={a:1,b:0,slot:"a",page:0};const before=JSON.stringify(s),board=V.view(s,null,false,{tab:"discuss"});
  ck(board.includes("A：記録 2")&&board.includes("B：記録 1"),"selected record order");
  ck(board.includes("変えた条件 1つ")&&board.includes("観察した結果（モデル値）"),"real comparison");
  ck(!board.includes("考え方の例"),"answer still hidden");
  ck(V.view(s,null,false,{tab:"discuss",reveal:true}).includes("考え方の例"),"explicit reveal");
  ck(JSON.stringify(s)===before,"no mutation");
 }
 const s=S.create(S.get("sim-dissolve")),a={...s.params},b={...a,water:a.water===50?100:50,temperature:a.temperature===20?40:20};
 s.records=[a,b];ck(V.view(s,null,false,{tab:"discuss"}).includes("どれか1つだけが結果の原因とは言い切れない"),"multiple variables warning");
}
function smoke(js,ck){
 const els=new Map(),events={},writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#sim=sim-dissolve",hash:"#sim=sim-dissolve",protocol:"https:"},win={location:loc,localStorage:{getItem:()=>null,setItem(k,v){writes.push(k)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:1440,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const panel=doc.getElementById("academyPanel"),click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 click("sim-project-open",{id:"sim-dissolve"});
 click("sim-project-tab",{id:"predict"});ck(panel.innerHTML.includes("project-prediction"),"prediction nav");
 click("sim-project-tab",{id:"experiment"});ck(panel.innerHTML.includes('id="simMeasure"'),"experiment nav");
 click("sim-project-tab",{id:"discuss"});ck(panel.innerHTML.includes("project-evidence-empty"),"empty discussion");
 click("sim-project-reveal",{id:"reveal"});ck(panel.innerHTML.includes("考え方の例"),"reveal");
 click("sim-project-tab",{id:"predict"});click("sim-project-tab",{id:"discuss"});ck(!panel.innerHTML.includes("考え方の例"),"reset on return");
 click("sim-project-exit");ck(panel.innerHTML.includes('class="academy-file sim-report"'),"return regular");
 ck(writes.length===0,"no storage writes");
}
test("all 32 classroom predictions and evidence boards are read only",()=>verify(S,V,(ok,msg)=>assert.ok(ok,msg)));
test("four projection scenes and guarded explanation in DOM doubles",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
