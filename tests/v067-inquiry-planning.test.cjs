const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,I,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,I:Inquiry,V:InquiryViews};\n})();");
function verify(S,I,V,ck){
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 for(const m of S.definitions){
  const s=I.load(store,m.id),prior=JSON.stringify(s);
  ck(V.planning(s).includes("実験計画を立てる"),"planner "+m.id);ck(JSON.stringify(s)===prior,"render read only");
  for(const [axis,,,values] of I.axes(m)){
   if(s.plan?.axis!==axis)ck(I.planAction(s,"axis",axis,null),"axis");
   let a=I.planConditions(s,"a"),b=I.planConditions(s,"b");
   ck(S.valid(m,a)&&S.valid(m,b),"valid plan");ck(m.params.filter(([id])=>a[id]!==b[id]).length===1&&a[axis]!==b[axis],"single difference");
   ck(I.planAction(s,"a",axis,b[axis]),"swap A/B");
   a=I.planConditions(s,"a");b=I.planConditions(s,"b");
   ck(a[axis]!==b[axis],"still distinct");
   const other=m.params.find(([id,,,vs])=>id!==axis&&vs.length>1);
   if(other){ck(I.planAction(s,"fixed",other[0],other[3].find(x=>x!==a[other[0]])),"fixed change");ck(I.planConditions(s,"a")[other[0]]===I.planConditions(s,"b")[other[0]],"common conditions");}
   ck(!I.planAction(s,"b",axis,999999),"invalid choice");
   ck(s.evidence.length===0&&!s.complete,"no observation or mastery");
  }
  const oldNote=mem.get(I.key(m.id));ck(I.savePlan(store,s),"save");const r=I.load(store,m.id);
  ck(JSON.stringify(r.plan)===JSON.stringify(s.plan),"restore");
  ck(mem.get(I.key(m.id))===oldNote&&!mem.has(S.key(m.id)),"separate storage");
  ck(V.report(r).includes("実験計画（観察前の条件）")&&V.report(r).includes("観察結果ではありません"),"print plan");
 }
 const m=S.get("sim-dissolve"),s=I.load(store,m.id),other=I.load(store,m.id);
 ck(I.planAction(s,"a",s.plan.axis,s.plan.other)&&I.savePlan(store,s),"update");
 const raw=mem.get(I.planKey(m.id));ck(I.planAction(other,"a",other.plan.axis,other.plan.other)&&!I.savePlan(store,other)&&other.planLocked,"conflict");
 ck(mem.get(I.planKey(m.id))===raw,"protected");
 for(const bad of ["bad",'{"version":2}']){mem.set(I.planKey(m.id),bad);const r=I.load(store,m.id);ck(r.planLocked&&!I.planAction(r,"axis","water")&&!I.savePlan(store,r)&&mem.get(I.planKey(m.id))===bad,"future/corrupt");}
}
function smoke(js,ck){
 const els=new Map(),events={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#inquiry=sim-dissolve",hash:"#inquiry=sim-dissolve",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem(k,v){writes.push(k);mem.set(k,v)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const panel=doc.getElementById("academyPanel"),click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 ck(panel.innerHTML.includes("実験計画を立てる")&&writes.length===0,"initial");
 click("inquiry-plan-action",{slot:"axis",id:"water"});
 ck(writes.length===1&&writes[0]==="scidet_inquiry_plan_v1:sim-dissolve","only plan saved");
 const plan=JSON.parse(mem.get(writes[0])).plan;
 click("inquiry-plan-launch",{slot:"b",id:"sim-dissolve"});
 ck(loc.hash==="#sim=sim-dissolve","lab route");
 ck(panel.innerHTML.includes('aria-pressed="true" data-action="sim-param" data-param="water" data-value="'+plan.other+'"'),"B preset");
 ck(writes.length===1,"launch does not save");
 click("inquiry-return",{id:"sim-dissolve"});ck(panel.innerHTML.includes("計画Aで実験する"),"return");
 click("inquiry-print");ck(doc.getElementById("printSheet").innerHTML.includes("実験計画（観察前の条件）"),"report");
 ck(writes.length===1,"print no writes");
}
test("all inquiry models: single-variable plans, independent storage and conflict protection",()=>verify(S,I,V,(ok,msg)=>assert.ok(ok,msg)));
test("plan launches B without creating evidence and prints the plan",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
