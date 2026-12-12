const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V,ResearchArt:A}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews,ResearchArt};\n})();");
test("catalog: every model appears, grade groups and progress filters intersect without writes",()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},m=S.get("sim-pendulum"),s=S.create(m);
 S.measure(s);S.save(storage,s);const before=JSON.stringify([...mem]),count=h=>(h.match(/class="sim-entry sim-entry-card"/g)||[]).length;
 assert.equal(count(V.list(storage)),32);assert.equal(count(V.list(storage,{state:"progress"})),1);assert.equal(count(V.list(storage,{state:"new"})),31);assert.equal(count(V.list(storage,{state:"done"})),0);
 assert.equal(count(V.list(storage,{group:"living"})),5);assert.equal(count(V.list(storage,{group:"living",state:"progress"})),0);assert.ok(V.list(storage,{group:"living",state:"progress"}).includes("すべての実験を表示"));
 assert.equal(V.filterCatalog({},"group","living").group,"living");assert.equal(V.filterCatalog({},"unknown","living").group,undefined);
 assert.equal((V.list(storage).match(/<img src="[^"]*tool-lab-/g)||[]).length,S.definitions.filter(m=>A.get(m.id)?.sourceId.startsWith("tool-lab-")).length);assert.equal(JSON.stringify([...mem]),before);
});
test("comparison: all 32 models use recorded data, correct units and differences, and do not affect saved state",()=>{
 for(const m of S.definitions){const s=S.create(m),base={...s.params},id=m.params[0][0],value=m.params[0][3].find(x=>x!==base[id]),other={...base,[id]:value};s.records=[base,other];
  const before=JSON.stringify({params:s.params,records:s.records,choice:s.choice,mastered:s.mastered}),pair=V.comparePair(m,base,other);
  assert.equal(pair.changed,1);assert.equal(pair.params.length,m.params.length);assert.equal(pair.results.length,m.cols.length);assert.equal(V.comparePair(m,base,base),null);
  assert.ok(V.comparison(s).includes("変えた条件は1つ！"));assert.ok(V.comparison(s).includes("A：記録 1"));assert.ok(V.comparison(s).includes("B：記録 2"));
  assert.equal(V.compareAction(s,"sim-compare-slot","b"),true);assert.equal(V.compareAction(s,"sim-compare-pick","0"),true);assert.equal(V.compareState(s).a,1);assert.equal(V.compareState(s).b,0);
  assert.equal(V.compareAction(s,"sim-compare-pick","-1"),false);assert.equal(V.compareAction(s,"sim-compare-pick","99"),false);assert.equal(JSON.stringify({params:s.params,records:s.records,choice:s.choice,mastered:s.mastered}),before);
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};S.save(storage,s);assert.equal(S.load(storage,m.id).uiCompare,undefined);
 }
 const s=S.create(S.get("sim-dissolve"));assert.ok(V.comparison(s).includes("まず実験をして"));
 const all=s.model.params.reduce((xs,[id,,,values])=>xs.flatMap(x=>values.map(v=>({...x,[id]:v}))),[{}]);s.records=all;assert.equal(all.length,90);
 assert.equal(V.compareAction(s,"sim-compare-slot","b"),true);for(let j=0;j<20;j++)V.compareAction(s,"sim-compare-page","next");assert.equal(V.compareState(s).page,14);
 assert.ok(V.comparison(s).includes("15 / 15"));assert.equal(V.compareAction(s,"sim-compare-pick","89"),true);assert.equal(V.compareState(s).b,89);
 const p=S.create(S.get("sim-pendulum"));p.records=[{length:25,mass:25},{length:50,mass:50}];assert.equal(V.comparePair(p.model,p.records[0],p.records[1]).changed,2);assert.ok(V.comparison(p).includes("2つの条件が変わっている"));
});
test("comparison and filters are non-writing app actions and comparison does not redraw the experimental workbench",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML;
 const old=JSON.stringify([...mem]);click("mode",{mode:"simulations"});click("sim-filter",{kind:"group",value:"living",id:"group-living"});assert.ok(html().includes("5 / 32 実験を表示"));assert.equal(JSON.stringify([...mem]),old);click("sim-filter-reset");assert.ok(html().includes("32 / 32 実験を表示"));
 click("sim-open",{id:"sim-optics"});click("sim-measure");click("sim-param",{param:"angle",value:"45"});click("sim-measure");assert.ok(html().includes("変えた条件は1つ！"));
 const before=JSON.stringify([...mem]),beforeHtml=html();click("sim-compare-slot",{id:"b"});click("sim-compare-pick",{id:"0"});assert.ok(el("simCompareContent").innerHTML.includes("B：記録 1"));assert.equal(html(),beforeHtml);assert.equal(JSON.stringify([...mem]),before);
 click("home");click("sim-open",{id:"sim-optics"});assert.ok(html().includes("B：記録 2"));
});
