const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {UNITS,PACKS,Catalog,Academy,AcademyViews,Collection,CollectionViews,Simulations,SimulationViews};\n})();")();
function verify(r){
 const {Simulations:S,SimulationViews:V,AcademyViews:A,Catalog,UNITS,PACKS,Academy,Collection,CollectionViews}=r,cat=Catalog.create(UNITS,PACKS);
 let n=0,combos=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const old=S.get("sim-pendulum"),legacy=S.create(old);S.measure(legacy);S.save(store,legacy);const bytes=mem.get(S.key(old.id));
 ck(S.definitions.length===13&&new Set(S.definitions.map(m=>m.id)).size===13,"13 unique models");
 ck(cat.all().length===267&&Collection.cards.length===77,"unchanged curriculum");
 const expected={"sim-density":["g7_02",1],"sim-average-speed":["g9_01",1],"sim-work":["g9_01",2]};
 const cards=Collection.stats({solved:new Set()},Academy.initial(),cat).items;
 for(const [id,[unit,diff]] of Object.entries(expected)){
  const m=S.get(id),s=S.create(m),[k1,k2]=m.params.map(p=>p[0]),initial={...s.params},q={...initial,[k1]:m.params[0][3].find(v=>v!==initial[k1]),[k2]:m.params[1][3].find(v=>v!==initial[k2])};
  ck(!S.goals(m,[initial,q]).some(Boolean),"confounded");
  ck(S.answer(s,m.correct)&&!S.submit(s),"gate");
  for(const a of m.params[0][3])for(const b of m.params[1][3]){
   combos++;const p={[k1]:a,[k2]:b},v=S.compute(m,p);ck(S.valid(m,p)&&v.length===m.cols.length&&v.every(Number.isFinite),"valid results");
   const e=id==="sim-work"?a*b:a/b;ck(Math.abs(v[0]-e)<.0051,"formula");
   if(id==="sim-density")ck(Math.abs(v[1]-e*1000)<.0051,"kg/m3 conversion");
   if(id==="sim-average-speed")ck(Math.abs(v[1]-e*100)<.0051,"cm/s conversion");
   ck(V.view({...s,params:p}).includes("sim-meter"),"diagram");
  }
  ck(S.compute(m,{...initial,[k1]:-1})===null,"invalid parameter");
  ck(S.measure(s)&&!S.measure(s),"duplicate");
  ck(S.choose(s,k1,q[k1])&&S.measure(s),"first comparison");
  ck(S.goals(m,s.records)[0]&&!S.goals(m,s.records)[1],"only first goal");
  ck(S.choose(s,k2,q[k2])&&S.measure(s),"second comparison");
  ck(S.goals(m,s.records).every(Boolean),"both goals");
  ck(S.answer(s,(m.correct+1)%3)&&!S.submit(s),"incorrect conclusion");
  ck(S.answer(s,m.correct)&&S.submit(s)&&s.mastered,"correct conclusion");
  ck(S.save(store,s),"persist");
  const restored=S.load(store,id);ck(restored.mastered&&restored.records.length===3,"restore");
  ck(V.researchReport(restored).includes("科学鑑定研究報告書")&&V.researchReport(restored).includes("記録1と記録2を比較"),"report");
  ck(!V.researchWorksheet(m,false).includes("教師用：比較条件")&&V.researchWorksheet(m,true).includes("教師用：比較条件"),"worksheets");
  ck(S.byUnit(unit).some(x=>x.id===id)&&S.unitsFor(id).includes(unit),"unit mapping");
  ck(CollectionViews.detail(cards.find(c=>c.id==="knowledge-"+unit),new Set()).includes('data-action="sim-open" data-id="'+id+'"'),"collection link");
  ck(V.view(restored).includes('data-id="knowledge-'+unit+'"'),"reverse link");
  const pack=A.lessonPack(cat,unit+"--"+id);ck(pack&&pack.item.case.diff===diff,"correct case difficulty");
  ck(A.lessonPackSheet(pack,true).includes("教師用解答"),"lesson pack");
  const future='{"version":2,"data":true}';store.setItem(S.key(id),future);ck(!S.save(store,s)&&store.getItem(S.key(id))===future,"future data protected");
 }
 ck(mem.get(S.key(old.id))===bytes,"old record unchanged");
 ck(A.lessonPacks(cat).length===14,"14 packs");ck(combos===27,"27 conditions");
 return {n,combos};
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 for(const [id,k1,v1,k2,v2,correct] of [["sim-density","mass","60","volume","20","0"],["sim-average-speed","distance","8","duration","8","1"],["sim-work","force","4","distance","4","2"]]){
  click("sim-open",{id});ck(el("academyPanel").innerHTML.includes("sim-meter"),"visual");click("sim-answer",{id:correct});click("sim-submit");ck(el("academyPanel").innerHTML.includes("まだ足りない"),"gate");
  click("sim-measure");click("sim-param",{param:k1,value:v1});click("sim-measure");click("sim-param",{param:k2,value:v2});click("sim-measure");click("sim-submit");
  ck(el("academyPanel").innerHTML.includes("研究報告を受理しました"),"pass");ck(JSON.parse(mem.get("scidet_simulation_v1:"+id)).mastered,"save");click("sim-report");ck(el("printSheet").innerHTML.includes("科学鑑定研究報告書"),"report");click("worksheet-close");click("home");boot();click("sim-open",{id});ck(el("academyPanel").innerHTML.includes("3件の記録"),"resume");
 }
 return n;
}
test("three new science models: calculations, controlled comparison, reporting and legacy storage",()=>{const r2=verify(r);assert.equal(r2.n,164);assert.equal(r2.combos,27);});
test("three science research workflows in DOM doubles",()=>assert.equal(smoke(out.js),18));
