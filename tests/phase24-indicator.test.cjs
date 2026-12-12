const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("indicator: all 18 conditions, representative colors, evidence gates and save",()=>{
 const m=S.get("sim-indicator"),state=S.create(m),expected=[["赤色","赤色","黄色"],["青色","青色","青色"],["青色","赤色","緑色"],["青色","青色","青色"],["青色","赤色","緑色"],["赤色","赤色","黄色"]];
 assert.equal(S.byLab("lab-litmus"),m);
 for(let sample=0;sample<6;sample++)for(let indicator=0;indicator<3;indicator++){
  const p={sample,indicator},x=S.indicatorRaw(p),r=S.compute(m,p);state.params=p;state.indicatorObserved=false;
  assert.equal(x.afterLabel,expected[sample][indicator]);assert.equal(r[0],expected[sample][indicator]);
  assert.equal(x.changed,x.beforeLabel!==x.afterLabel);
  const hidden=V.view(state);assert.ok(hidden.includes("まだ調べていないよ"));assert.ok(hidden.includes('data-id="measure" disabled'));
  state.indicatorObserved=true;const visible=V.view(state);assert.ok(visible.includes("indicator-result-colors"));assert.ok(!visible.includes('data-id="measure" disabled'));
  assert.ok(visible.includes(x.afterLabel));assert.equal(S.measure(state),true);
 }
 assert.equal(state.records.length,18);assert.ok(S.goals(m,state.records).every(Boolean));
 const base=state.records.filter(p=>p.sample<3);assert.equal(S.goals(m,base)[0],true);assert.equal(S.goals(m,base)[1],true);assert.equal(S.goals(m,base)[2],false);
 const btbOnly=state.records.filter(p=>p.indicator===2);assert.equal(S.goals(m,btbOnly)[0],false);assert.equal(S.goals(m,btbOnly)[1],true);assert.equal(S.goals(m,btbOnly)[2],false);
 const enough=state.records.filter(p=>p.sample<3||p.indicator!==1);assert.equal(enough.length,15);assert.ok(S.goals(m,enough).every(Boolean));
 assert.ok(!S.goals(m,enough.filter(p=>p.sample!==4||p.indicator!==2))[2]);
 assert.equal(S.indicatorRaw({sample:9,indicator:0}),null);
 S.answer(state,m.correct);assert.equal(S.submit(state),true);
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};assert.equal(S.save(storage,state),true);const loaded=S.load(storage,m.id);assert.equal(loaded.records.length,18);assert.equal(loaded.mastered,true);assert.equal(loaded.indicatorObserved,undefined);
});
test("indicator: explicit test action, unobserved record block, evidence board, unknown classification and resume",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-indicator"))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)}),measure=()=>click("sim-measure"),observe=()=>click("sim-indicator-test");
 click("sim-open",{id:"sim-indicator"});assert.ok(html().includes("試料を1滴つける"));assert.equal((html().match(/class="indicator-unseen"/g)||[]).length,18);
 measure();assert.equal(saved(),null);observe();assert.ok(html().includes("青色から赤色に変わった！"));assert.equal(saved(),null);measure();
 assert.equal(saved().records.length,1);assert.equal((html().match(/class="indicator-unseen"/g)||[]).length,17);
 set("indicator",2);measure();assert.equal(saved().records.length,1);observe();assert.ok(html().includes("緑色から黄色に変わった！"));measure();
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,false);
 for(let sample=0;sample<6;sample++){set("sample",sample);for(const indicator of sample<3?[0,1,2]:[0,2]){set("indicator",indicator);observe();measure();}}
 assert.equal(saved().records.length,15);click("sim-submit");assert.equal(saved().mastered,true);
 click("home");click("sim-open",{id:"sim-indicator"});assert.ok(html().includes("15件の記録"));assert.ok(html().includes('data-id="measure" disabled'));assert.equal(saved().params.sample,5);
 click("lab-start",{id:"lab-litmus"});assert.ok(html().includes("体験型モデルへ"));
});
