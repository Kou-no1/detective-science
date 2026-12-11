const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("electromagnet: 72 conditions, excitation, polarity, switch and controlled comparisons",()=>{
 const m=S.get("sim-electromagnet"),s=S.create(m);
 for(const turns of [50,100,200])for(const current of [.1,.2,.3])for(const core of [0,1])for(const direction of [0,1])for(const sw of [0,1]){
  const p={turns,current,core,direction,switch:sw},x=S.magnetRaw(p),r=S.compute(m,p);s.params=p;
  assert.equal(x.current,sw?current:0);assert.equal(x.excitation,sw?turns*current:0);assert.equal(x.on,Boolean(sw));assert.equal(x.core,Boolean(core));
  assert.equal(x.left,sw?(direction?"N":"S"):"—");assert.equal(x.right,sw?(direction?"S":"N"):"—");
  assert.equal(x.field,sw?(core?"鉄心で強まりやすい":"空気中のコイルの磁界"):"コイルの磁界なし");
  const html=V.view(s);assert.ok(html.includes("magnet-diagram"));assert.equal(html.includes('class="magnet-field"'),Boolean(sw));assert.equal(html.includes('class="magnet-core iron"'),Boolean(core));assert.ok(html.includes('data-id="switch-toggle"'));
  assert.equal(r.length,5);assert.equal(S.measure(s),true);
 }
 assert.equal(s.records.length,72);assert.ok(S.goals(m,s.records).every(Boolean));
 const a={turns:100,current:.2,core:1,direction:0,switch:1};
 for(const [i,k,value] of [[0,"turns",200],[1,"current",.3],[2,"core",0],[3,"switch",0],[4,"direction",1]]){
  const goals=S.goals(m,[a,{...a,[k]:value}]);assert.equal(goals.filter(Boolean).length,1);assert.equal(goals[i],true);
  if(k!=="switch")assert.ok(S.goals(m,[{...a,switch:0},{...a,switch:0,[k]:value}]).every(v=>!v));
 }
 assert.ok(S.goals(m,[a,{...a,turns:200,current:.3}]).every(v=>!v));
 assert.equal(S.magnetRaw({...a,turns:1}),null);assert.equal(S.paramLabel("direction",1),"向きB（逆）");
 S.answer(s,m.correct);assert.equal(S.submit(s),true);
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};assert.equal(S.save(storage,s),true);assert.equal(S.load(storage,m.id).records.length,72);assert.equal(S.load(storage,m.id).mastered,true);
});
test("electromagnet: switch, controlled observations, polarity reversal, evidence gate and resume",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-electromagnet"))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)}),measure=()=>click("sim-measure");
 click("mode",{mode:"simulations"});assert.ok(html().includes("電磁石の強さを調べる"));click("sim-open",{id:"sim-electromagnet"});assert.ok(html().includes("通電していない"));measure();
 set("switch",1);assert.ok(html().includes("電磁石が働いている！"));measure();
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,false);
 set("turns",200);measure();set("current",.3);measure();set("core",0);measure();assert.ok(html().includes("鉄心なし"));
 set("direction",1);measure();assert.ok(html().includes("向きB（逆）"));assert.equal(S.magnetRaw(saved().params).left,"N");
 click("sim-submit");assert.equal(saved().mastered,true);assert.equal(saved().records.length,6);
 click("home");click("sim-open",{id:"sim-electromagnet"});assert.ok(html().includes("6件の記録"));assert.equal(saved().params.direction,1);
});
