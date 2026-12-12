const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("all experiment cards and workbenches share steps, evidence summary and accessible controls",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},list=V.list(store);
 assert.equal((list.match(/class="sim-entry sim-entry-card"/g)||[]).length,S.definitions.length);
 for(const group of ["物質と水","運動と力","電気","音と光"])assert.ok(list.includes(group));
 for(const m of S.definitions){
  const s=S.create(m),html=V.view(s);
  assert.ok(list.includes('data-id="'+m.id+'"'));assert.ok(list.includes(m.title));
  for(const key of ["条件を選ぶ","実験する","観察を比べる","研究報告","次の調査","この条件を記録する","観察記録（モデル値）","この実験について・学校で確かめるなら"])assert.ok(html.includes(key));
  assert.ok(html.includes('data-sim-model="'+m.id+'"'));
  assert.ok(html.includes('data-sim-disclosure="goals" open'));
  assert.ok(html.includes('data-sim-disclosure="records"><summary>'));
  assert.ok(html.includes('data-sim-disclosure="about"><summary>'));
  for(const [id,,unit,values] of m.params){
   if((m.id==="sim-circuit"&&["wire","switch"].includes(id))||(m.id==="sim-electromagnet"&&id==="switch")){assert.ok(html.includes('data-param="'+id+'"'));continue;}
   for(const value of values)assert.ok(html.includes('data-param="'+id+'" data-value="'+value+'"')||html.includes('data-param="'+id+'" data-value="'+value+'"'));
  }
  if(S.isPlant(m)){S.advancePlant(s);S.advancePlant(s);}
  assert.equal(S.measure(s),true);assert.ok(V.view(s).includes("観察記録を追加したよ。"));assert.ok(V.view(s).includes("1件の記録"));
  assert.equal(S.measure(s),false);assert.ok(V.view(s).includes("この条件は記録済み"));
  s.uiOpen={records:true,goals:false,about:true};const expanded=V.view(s);assert.ok(expanded.includes('data-sim-disclosure="records" open'));assert.ok(expanded.includes('data-sim-disclosure="goals"><summary>'));assert.ok(expanded.includes('data-sim-disclosure="about" open'));
  S.save(store,s);assert.equal(S.load(store,m.id).records.length,1);assert.equal(S.load(store,m.id).uiOpen,undefined);
 }
 assert.ok(S.definitions.some(m=>m.id==="sim-optics"));
});
test("disclosure state survives same-model redraw and is isolated from other models",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),panel=el("academyPanel");
 click("sim-open",{id:"sim-optics"});panel.querySelector=()=>({dataset:{simModel:"sim-optics"},querySelectorAll:()=>[{dataset:{simDisclosure:"goals"},open:false},{dataset:{simDisclosure:"records"},open:true},{dataset:{simDisclosure:"about"},open:true}]});
 click("sim-param",{param:"angle",value:"45"});assert.ok(panel.innerHTML.includes('data-sim-disclosure="records" open'));assert.ok(panel.innerHTML.includes('data-sim-disclosure="goals"><summary>'));
 click("sim-measure");assert.ok(panel.innerHTML.includes("観察記録を追加したよ。"));
 click("sim-open",{id:"sim-circuit"});assert.ok(panel.innerHTML.includes('data-sim-disclosure="records"><summary>'));assert.ok(panel.innerHTML.includes('data-sim-disclosure="goals" open'));
});
