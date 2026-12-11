const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("circuit: all 36 conditions, series/parallel, open circuit and controlled comparisons",()=>{
 const m=S.get("sim-circuit"),state=S.create(m);
 for(const battery of [1,2,3])for(const lamps of [1,2,3])for(const wire of [0,1])for(const sw of [0,1]){
  const p={battery,lamps,wire,switch:sw},x=S.circuitRaw(p),r=S.compute(m,p),voltage=battery===2?3:1.5,closed=wire===1&&sw===1;
  const total=closed?voltage/[15,30,7.5][lamps-1]:0,per=lamps===3?total/2:total;
  assert.equal(x.closed,closed);assert.equal(x.voltage,voltage);assert.ok(Math.abs(x.total-total)<1e-10);assert.ok(Math.abs(x.perLamp-per)<1e-10);assert.ok(Math.abs(x.power-per*per*15)<1e-10);
  assert.equal(r[0],closed?"点灯":"消灯");
  state.params=p;const html=V.view(state);assert.equal((html.match(/class="circuit-lamp /g)||[]).length,lamps===1?1:2);
  assert.equal(html.includes('class="circuit-lamp lit"'),closed);assert.equal((html.match(/class="circuit-cell-positive"/g)||[]).length,battery===1?1:2);
  assert.ok(html.includes('data-id="wire-toggle"'));assert.ok(html.includes('data-id="switch-toggle"'));
  assert.equal(S.measure(state),true);
 }
 assert.equal(state.records.length,36);assert.ok(S.goals(m,state.records).every(Boolean));
 const a={battery:1,lamps:1,wire:1,switch:1};
 assert.equal(S.goals(m,[a,{...a,wire:0}])[0],true);assert.equal(S.goals(m,[a,{...a,switch:0}])[1],true);
 assert.equal(S.goals(m,[a,{...a,battery:2}])[2],false);assert.equal(S.goals(m,[a,{...a,battery:2},{...a,battery:3}])[2],true);
 assert.equal(S.goals(m,[{...a,lamps:2},{...a,lamps:3}])[3],true);
 assert.ok(S.goals(m,[a,{...a,battery:2,wire:0,switch:0}]).every(x=>!x));
 assert.equal(S.circuitRaw({...a,battery:4}),null);assert.equal(S.paramLabel("battery",3),"2個・並列");
 assert.ok(Math.abs(S.circuitRaw({...a,battery:2}).brightness-4)<1e-10);
 S.answer(state,m.correct);assert.equal(S.submit(state),true);
});
test("circuit: switches and wire toggle, evidence gate, all configurations and persistence",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-circuit"))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)}),measure=()=>click("sim-measure");
 click("sim-open",{id:"sim-circuit"});assert.ok(html().includes("導線をつないで、スイッチを入れよう。"));
 set("switch",1);measure();assert.ok(html().includes("導線がはずれているよ。"));
 set("wire",1);measure();assert.ok(html().includes("点灯！"));
 set("switch",0);measure();assert.ok(html().includes("スイッチを入れよう。"));
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,false);
 set("switch",1);set("battery",2);measure();set("battery",3);measure();
 set("lamps",2);measure();set("lamps",3);measure();click("sim-submit");assert.equal(saved().mastered,true);
 assert.equal(saved().records.length,7);assert.ok(html().includes("研究達成"));
 click("home");click("sim-open",{id:"sim-circuit"});assert.ok(html().includes("7件の記録"));
 assert.equal(saved().params.battery,3);assert.equal(saved().params.lamps,3);
 click("sim-open",{id:"sim-ohm"});assert.ok(html().includes("回路をつないで調べる"));
});
