const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("pendulum samples: real-time period, same-phase cycle, mass independence, clamped end",()=>{
 const model=S.get("sim-pendulum");for(const length of [25,50,100])for(const mass of [25,50,100]){
  const p={length,mass},T=2*Math.PI*Math.sqrt(length/100/9.8);
  assert.equal(S.pendulumSample(p,0).angle,10);assert.equal(S.pendulumSample(p,0).count,0);
  assert.ok(Math.abs(S.pendulumSample(p,T/4).angle)<1e-9);
  assert.ok(Math.abs(S.pendulumSample(p,T/2).angle+10)<1e-9);
  assert.equal(S.pendulumSample(p,T).count,1);assert.equal(S.pendulumSample(p,T*9.5).count,9);
  const end=S.pendulumSample(p,T*11);assert.equal(end.count,10);assert.equal(end.done,true);assert.equal(end.time,T*10);assert.equal(end.angle,10);
  assert.equal(S.pendulumSample(p,T*9.99).done,false);
  assert.equal(Number(end.time.toFixed(2)),S.compute(model,p)[1]);
  assert.equal(S.pendulumSample(p,-1),null);
 }
 assert.equal(S.pendulumSample({length:50,mass:50},NaN),null);
 assert.equal(S.pendulumSample({length:0,mass:50},0),null);
 assert.equal(S.pendulumPeriod(100)/S.pendulumPeriod(25),2);
 assert.ok(V.view(S.create(model)).includes('data-action="sim-pendulum-start"'));
 assert.ok(!V.view(S.create(S.get("sim-lever"))).includes("pendulumRod"));
});
test("pendulum controls: DOM doubles, frame timing, cancellation, visibility and reduced motion",()=>{
 const els=new Map(),events={},mem=new Map(),frames=new Map();let seq=0,quiet=false;
 const dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={hidden:false,getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"};
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,matchMedia:()=>({matches:quiet}),requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:i=>frames.delete(i)};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),frame=t=>{const batch=[...frames.values()];frames.clear();for(const f of batch)f(t)};
 click("sim-open",{id:"sim-pendulum"});click("sim-pendulum-start");assert.equal(el("simMeasure").disabled,true);
 frame(1000);frame(1000+S.pendulumPeriod(50)*1000*2.5);assert.equal(el("pendulumCount").textContent,"2");
 assert.match(el("pendulumRod").style.transform,/rotate\(-/);
 frame(1000+S.pendulumPeriod(50)*1000*11);assert.equal(el("pendulumCount").textContent,"10");assert.equal(el("simMeasure").disabled,false);assert.equal(frames.size,0);
 click("sim-measure");assert.equal(JSON.parse(mem.get(S.key("sim-pendulum"))).records.length,1);
 click("sim-pendulum-start");click("sim-pendulum-stop");assert.equal(frames.size,0);assert.equal(el("pendulumCount").textContent,"0");
 click("sim-pendulum-start");click("sim-param",{param:"length",value:"100"});assert.equal(frames.size,0);
 click("sim-pendulum-start");doc.hidden=true;events.visibilitychange();assert.equal(frames.size,0);assert.match(el("pendulumStatus").textContent,/非表示/);doc.hidden=false;
 quiet=true;click("sim-pendulum-start");frame(3000);assert.equal(el("pendulumRod").style.transform,"rotate(0deg)");
 click("home");assert.equal(frames.size,0);assert.equal(el("simMeasure").disabled,false);
});
