const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
test("lens: 25 conditions, signed image distance, magnification, ray intersections and focus",()=>{
 const m=S.get("sim-lens"),s=S.create(m);
 const expected={5:[-10,2,"virtual"],10:[null,null,"infinity"],15:[30,-2,"real"],20:[20,-1,"real"],30:[15,-.5,"real"]};
 for(const objectDistance of [5,10,15,20,30])for(const screenDistance of [10,15,20,30,40]){
  const p={objectDistance,screenDistance},x=S.lensRaw(p),r=S.lensRays(p),[v,mag,kind]=expected[objectDistance];s.params=p;
  assert.equal(x.v,v);assert.equal(x.magnification,mag);assert.equal(x.kind,kind);
  assert.equal(x.focused,kind==="real"&&v===screenDistance);
  if(v===null){assert.equal(r.image,null);assert.ok(Math.abs(r.parallelAt(30).y-r.centralAt(30).y-2)<1e-9);}
  else{assert.ok(Math.abs(1/x.f-1/x.u-1/x.v)<1e-9);assert.ok(Math.abs(r.parallelAt(v).y-r.image.y)<1e-9);assert.ok(Math.abs(r.centralAt(v).y-r.image.y)<1e-9);}
  const html=V.view(s);assert.ok(html.includes("lens-diagram"));assert.equal(html.includes("lens-screen-preview sharp"),x.focused);
  assert.equal(html.includes('class="lens-ray ray-virtual"'),kind==="virtual");
  assert.equal((html.match(/data-param="screenDistance"/g)||[]).length,5);
  assert.equal(S.compute(m,p).length,4);assert.equal(S.measure(s),true);
 }
 assert.ok(S.goals(m,s.records).every(Boolean));assert.equal(s.records.length,25);
 const a={objectDistance:15,screenDistance:30},b={objectDistance:15,screenDistance:20};
 assert.ok(S.goals(m,[a,b])[0]);assert.equal(S.goals(m,[a,b])[1],false);
 assert.ok(S.goals(m,[a,{objectDistance:20,screenDistance:20},{objectDistance:30,screenDistance:15}])[1]);
 assert.ok(S.goals(m,[{objectDistance:5,screenDistance:20},{objectDistance:10,screenDistance:20}])[2]);
 assert.ok(!S.goals(m,[{objectDistance:5,screenDistance:10},{objectDistance:10,screenDistance:20}])[2]);
 assert.equal(S.lensRaw({objectDistance:0,screenDistance:20}),null);
 S.answer(s,m.correct);assert.equal(S.submit(s),true);
});
test("lens: position buttons, focus gate, comparison records and resume",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>el("academyPanel").innerHTML,saved=()=>JSON.parse(mem.get(S.key("sim-lens"))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)}),measure=()=>click("sim-measure");
 click("mode",{mode:"simulations"});assert.ok(html().includes("凸レンズで像を映す"));click("sim-open",{id:"sim-lens"});assert.ok(html().includes("ぼやけている"));measure();
 set("screenDistance",30);assert.ok(html().includes("鮮明に映った！"));measure();
 click("sim-answer",{id:"0"});click("sim-submit");assert.equal(saved().mastered,false);
 set("objectDistance",20);set("screenDistance",20);measure();set("objectDistance",30);set("screenDistance",15);measure();
 set("objectDistance",10);assert.ok(html().includes("有限の距離に像が結ばれない"));measure();
 set("objectDistance",5);assert.ok(html().includes("正立した虚像"));measure();
 click("sim-submit");assert.equal(saved().mastered,true);assert.equal(saved().records.length,6);
 click("home");click("sim-open",{id:"sim-lens"});assert.ok(html().includes("6件の記録"));assert.equal(saved().params.objectDistance,5);
});
