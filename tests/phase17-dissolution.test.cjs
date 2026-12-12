const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("dissolution: all 90 conditions, conservation and controlled saturated comparisons",()=>{
 const m=S.get("sim-dissolve"),table=[[35.9,36.4,37.1],[11.4,23.8,57.4]],state=S.create(m);
 for(const substance of [0,1])for(const water of [50,100,150])for(const temperature of [20,40,60])for(const amount of [5,15,30,60,90]){
  const p={substance,water,temperature,amount},[d,r]=S.compute(m,p);
  assert.ok(Math.abs(d-Math.min(amount,table[substance][temperature/20-1]*water/100))<=.0051);
  assert.ok(Math.abs(d+r-amount)<1e-8);assert.ok(r>=0&&d>=0&&d<=amount);
  state.params=p;assert.equal(S.measure(state),true);
 }
 assert.equal(state.records.length,90);assert.ok(S.goals(m,state.records).every(Boolean));
 const p={substance:0,water:100,temperature:20,amount:90};
 assert.ok(S.goals(m,[p,{...p,water:150}])[0]);
 assert.ok(S.goals(m,[p,{...p,temperature:60}])[1]);
 assert.ok(S.goals(m,[{...p,substance:1},{...p,substance:1,temperature:60}])[2]);
 assert.ok(S.goals(m,[{...p,amount:5},{...p,amount:5,temperature:60}]).every(x=>!x));
 assert.ok(S.goals(m,[p,{...p,water:150,temperature:60}]).every(x=>!x));
 assert.equal(S.dissolve({...p,substance:9}),null);assert.equal(S.paramLabel("substance",1),"みょうばん");
 assert.equal(S.compute(m,{...p,substance:1,temperature:60})[0],57.4);
 S.answer(state,m.correct);assert.equal(S.submit(state),true);
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 assert.equal(S.save(storage,state),true);assert.equal(S.load(storage,m.id).records.length,90);
 assert.equal(S.load(storage,m.id).mastered,true);
});
test("dissolution: observation required, condition reset, labels, recording and conclusion",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-dissolve"))||"null");
 click("sim-open",{id:"sim-dissolve"});assert.ok(html().includes("入れて、混ぜる"));assert.ok(!html().includes("とけ残りがある！"));assert.ok(html().includes('data-id="measure" disabled'));
 click("sim-measure");assert.equal(saved(),null);
 click("sim-param",{param:"amount",value:"90"});click("sim-dissolve");assert.ok(html().includes("とけ残りがある！"));click("sim-measure");
 assert.equal(saved().records.length,1);
 click("sim-param",{param:"water",value:"150"});click("sim-measure");assert.equal(saved().records.length,1);click("sim-dissolve");click("sim-measure");
 click("sim-param",{param:"water",value:"100"});click("sim-param",{param:"temperature",value:"60"});click("sim-dissolve");click("sim-measure");
 click("sim-param",{param:"substance",value:"1"});click("sim-dissolve");click("sim-measure");
 click("sim-param",{param:"temperature",value:"20"});click("sim-dissolve");click("sim-measure");
 assert.equal(saved().records.length,5);assert.ok(html().includes("<td>みょうばん</td>"));
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,true);assert.ok(html().includes("研究達成"));
 click("home");click("sim-open",{id:"sim-dissolve"});assert.ok(html().includes("5件の記録"));assert.ok(html().includes('data-id="measure" disabled'));
});
