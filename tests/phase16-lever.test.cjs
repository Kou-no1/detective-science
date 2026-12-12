const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("lever distances, nearest snapping, directions and nine combinations",()=>{
 const m=S.get("sim-lever");
 for(const [d,pos] of [[-40,0],[-20,25],[0,50],[10,62.5],[20,75],[40,100]])assert.equal(S.leverPosition(d),pos);
 for(const [x,d] of [[0,10],[62.5,10],[68.74,10],[68.75,20],[75,20],[87.49,20],[87.5,40],[100,40],[110,40]])assert.equal(S.leverSnap(x,0,100),d);
 assert.equal(S.leverSnap(500,100,0),null);assert.equal(S.leverSnap(NaN,0,100),null);
 assert.equal(S.leverSnap(260,100,200),20);
 const state=S.create(m);
 for(const mass of [50,100,200])for(const distance of [10,20,40]){
  const p={mass,distance};state.params=p;
  assert.equal(S.leverAngle(p),Math.sign(mass*distance-2000)*8);
  assert.equal(S.compute(m,p)[0],mass*distance);
  const html=V.view(state);assert.ok(html.includes('data-lever-drag="true"'));
  assert.ok(html.includes('left:'+S.leverPosition(distance)+'%;transform:rotate('));
  assert.ok(html.includes('left:25%;transform:rotate('));
  assert.equal((html.match(/data-param="distance"/g)||[]).length,3);
  assert.ok(html.includes('data-value="'+distance+'" data-id="distance-'+distance+'"'));
  assert.ok(html.includes('width:'+mass*distance/8000*100+'%'));
 }
 assert.equal(S.leverAngle({mass:0,distance:20}),null);
});
test("lever drag preview, cancel, commit, accessible buttons, record and navigation",()=>{
 const els=new Map(),events={},mem=new Map();
 const dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}},getBoundingClientRect:()=>({left:100,width:200}),querySelectorAll:()=>[]});
 const doc={hidden:false,getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 const pointer=(x,id=1)=>({target:{closest:()=>({setPointerCapture(){}})},button:0,isPrimary:true,clientX:x,pointerId:id,cancelable:true,preventDefault(){}});
 const saved=()=>JSON.parse(mem.get(S.key("sim-lever"))||"null");
 click("sim-open",{id:"sim-lever"});assert.ok(el("academyPanel").innerHTML.includes("右のおもりを動かす"));
 events.pointerdown(pointer(250));events.pointermove(pointer(295));assert.equal(el("leverGhost").hidden,false);assert.equal(el("leverGhost").style.left,"100%");assert.equal(saved(),null);
 events.pointercancel(pointer(295));assert.equal(el("leverGhost").hidden,true);assert.equal(saved(),null);
 events.pointerdown(pointer(250));events.pointermove(pointer(295,2));assert.equal(el("leverGhost").hidden,true);
 events.pointerup(pointer(295));assert.equal(saved().params.distance,40);
 click("sim-param",{param:"mass",value:"50"});assert.equal(saved().params.mass,50);click("sim-measure");assert.equal(saved().records.length,1);
 click("sim-param",{param:"distance",value:"10"});assert.equal(saved().params.distance,10);
 events.pointerdown(pointer(225));events.pointermove(pointer(298));click("home");events.pointerup(pointer(298));assert.equal(saved().params.distance,10);
 click("sim-open",{id:"sim-lever"});assert.ok(el("academyPanel").innerHTML.includes("1件の記録"));
 events.pointerdown(pointer(225));events.pointermove(pointer(295));doc.hidden=true;events.visibilitychange();assert.equal(el("leverGhost").hidden,true);events.pointerup(pointer(295));assert.equal(saved().params.distance,10);doc.hidden=false;
});
