const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("optics: all 30 conditions, reflection, Snell's law, total internal reflection and ray geometry",()=>{
 const m=S.get("sim-optics"),s=S.create(m),indices=[[1,null],[1,1.33],[1,1.5],[1.33,1],[1.5,1]];
 for(const boundary of [0,1,2,3,4])for(const angle of [0,15,30,45,60,75]){
  const p={boundary,angle},x=S.opticsRaw(p),r=S.compute(m,p),[n1,n2]=indices[boundary];s.params=p;
  assert.equal(x.reflected,angle);assert.equal(x.incident,angle);
  if(n2===null){assert.equal(x.kind,"mirror");assert.equal(x.refracted,null);}
  else if(n1*Math.sin(angle*Math.PI/180)>n2){assert.equal(x.kind,"tir");assert.equal(x.refracted,null);}
  else {assert.equal(x.kind,"refract");assert.ok(Math.abs(n1*Math.sin(angle*Math.PI/180)-n2*Math.sin(x.refracted*Math.PI/180))<1e-10);}
  const i=S.opticsRay(angle,"in"),f=S.opticsRay(angle,"reflect");
  assert.ok(Math.abs(i.x+f.x-360)<1e-9);assert.equal(i.y,f.y);assert.ok(Math.abs(Math.hypot(i.x-180,i.y-135)-99)<1e-8);
  if(x.refracted!==null){const t=S.opticsRay(x.refracted,"through");assert.ok(t.y>=135-1e-8&&t.x>=180);assert.ok(Math.abs(Math.hypot(t.x-180,t.y-135)-99)<1e-8);}
  const html=V.view(s);assert.ok(html.includes("optics-normal"));assert.equal(html.includes('class="optics-ray optics-transmitted"'),x.kind==="refract");assert.equal((html.match(/data-param="angle"/g)||[]).length,6);assert.equal(r.length,3);assert.equal(S.measure(s),true);
 }
 assert.equal(s.records.length,30);assert.ok(S.goals(m,s.records).every(Boolean));
 assert.equal(S.opticsRaw({boundary:3,angle:45}).kind,"refract");assert.equal(S.opticsRaw({boundary:3,angle:60}).kind,"tir");
 assert.equal(S.opticsRaw({boundary:4,angle:45}).kind,"tir");assert.equal(S.opticsRaw({boundary:4,angle:30}).kind,"refract");
 assert.ok(Math.abs(S.opticsRaw({boundary:3,angle:30}).critical-48.75)<.1);
 assert.equal(S.opticsRaw({boundary:9,angle:30}),null);assert.equal(S.opticsRay(91,"in"),null);
 assert.ok(S.goals(m,[{boundary:1,angle:0},{boundary:2,angle:0}]).every(v=>!v));
 assert.ok(S.goals(m,[{boundary:1,angle:30},{boundary:2,angle:45}]).every(v=>!v));
 S.answer(s,m.correct);assert.equal(S.submit(s),true);
});
test("optics: media and angle controls, evidence gate, record labels and persistence",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-optics"))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)}),measure=()=>click("sim-measure");
 click("sim-open",{id:"sim-optics"});assert.ok(html().includes("鏡で反射した！"));measure();set("angle",60);measure();
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,false);
 set("boundary",1);measure();assert.ok(html().includes("法線に近づく"));
 set("boundary",2);measure();set("boundary",3);measure();assert.ok(html().includes("全反射！"));
 set("angle",30);measure();assert.ok(html().includes("法線から遠ざかる"));
 assert.ok(html().includes("<td>水 → 空気</td>"));click("sim-submit");assert.equal(saved().mastered,true);assert.equal(saved().records.length,6);
 click("home");click("sim-open",{id:"sim-optics"});assert.ok(html().includes("6件の記録"));assert.equal(saved().params.boundary,3);assert.equal(saved().params.angle,30);
});
