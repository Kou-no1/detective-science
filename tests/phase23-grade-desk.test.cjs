const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {Views,UNITS,PACKS,Catalog,Field,Simulations,SimulationViews,Aptitude,AptitudeViews,MockTest,MockViews,Collection};\n})();")();
function verify(r){
 const {Views:V,UNITS,PACKS,Catalog,Field:F,Simulations:S,SimulationViews:SV,Aptitude:A,AptitudeViews:AV,MockTest:M,MockViews:MV}=r,cat=Catalog.create(UNITS,PACKS);
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},progress={solved:new Set(),lastCase:null};
 ck(!V.gradePathway(cat,null,progress,storage),"no default grade");
 for(const g of cat.grades){
  const cases=cat.list(g),markup=V.gradePathway(cat,g,progress,storage),models=S.definitions.filter(m=>S.unitsFor(m.id).some(u=>u.startsWith("g"+g+"_"))),fields=F.listIds(String(g));
  ck(markup.includes(V.gradeLabel(g)+"の捜査デスク")&&markup.includes("0 / "+cases.length+" 解決"),"grade count");
  ck(markup.includes('data-action="open-case" data-id="'+cases[0].id+'"'),"recommended");
  ck(markup.includes('data-id="units"')&&markup.includes('data-id="collection"')&&markup.includes('data-id="integrated"'),"core routes");
  ck(markup.includes(fields.length+"現場")&&markup.includes(models.length+"モデル"),"scoped count");
  ck(markup.includes('data-id="aptitude"')===(g===5||g===6)&&markup.includes('data-id="mock"')===(g===5||g===6),"age-appropriate route");
  const sv=SV.list(storage,String(g));ck((sv.match(/data-action="sim-open"/g)||[]).length===models.length,"model count");ck(models.every(m=>sv.includes('data-id="'+m.id+'"')),"models");ck(sv.includes("全学年を表示"),"escape");
  progress.solved.add(cases[0].id);ck(V.gradePathway(cat,g,progress,storage).includes("1 / "+cases.length+" 解決"),"progress update");progress.solved.clear();
  if(g===5||g===6){
   const a=AV.list(storage,"all",String(g)),m=MV.list(storage,String(g));
   ck(a.includes("0 / 6")&&(a.match(/data-action="apt-open"/g)||[]).length===6,"grade inquiry");
   ck((m.match(/data-action="mock-open"/g)||[]).length===3,"grade mock");
   ck(A.lessons.filter(q=>q.grade!==g).every(q=>!a.includes('data-id="'+q.id+'"')),"other grade hidden");
   ck(M.sets.filter(q=>q.grade!==g).every(q=>!m.includes('data-id="'+q.id+'"')),"other mocks hidden");
  }
 }
 ck(mem.size===0,"read-only route display");
 ck(cat.all().length===267&&F.allIds.length===11&&S.definitions.length===13&&A.lessons.length===12&&M.sets.length===6,"existing content");
 return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 ck(el("gradePathway").hidden,"initial no grade");click("nav-grade",{grade:"5"});ck(!el("gradePathway").hidden&&el("gradePathway").innerHTML.includes("小学5年の捜査デスク"),"selected");const saved=JSON.stringify([...mem.entries()]);
 click("grade-path",{id:"fields",grade:"5"});ck(el("academyPanel").innerHTML.includes('data-action="field-grade" data-id="5" aria-pressed="true"'),"scoped field");
 click("home");click("mode",{mode:"field-list"});ck(el("academyPanel").innerHTML.includes("11現場"),"free field all");
 click("home");click("grade-path",{id:"simulations",grade:"5"});ck(el("academyPanel").innerHTML.includes("小学5年の体験型科学鑑定")&&!el("academyPanel").innerHTML.includes('data-id="sim-lens"'),"scoped sim");click("grade-scope-all");ck(el("academyPanel").innerHTML.includes('data-id="sim-lens"'),"all sim");
 click("home");click("grade-path",{id:"collection",grade:"5"});ck(el("collectionResults").innerHTML.includes("knowledge-g5_")&&!el("collectionResults").innerHTML.includes("knowledge-g6_"),"scoped atlas");click("home");click("mode",{mode:"collection"});ck(el("collectionResultCount").textContent==="77件のカード","free atlas all");
 click("home");click("grade-path",{id:"aptitude",grade:"5"});ck(el("academyPanel").innerHTML.includes("0 / 6")&&!el("academyPanel").innerHTML.includes("展示用てこを"),"scoped inquiry");click("mode",{mode:"mock-list"});ck(el("academyPanel").innerHTML.includes("小学5年生 新作第1回")&&!el("academyPanel").innerHTML.includes("小学6年生 新作第1回"),"scope carries to mock");click("grade-scope-all");ck(el("academyPanel").innerHTML.includes("小学6年生 新作第1回"),"all mock");
 click("home");click("grade-path",{id:"integrated",grade:"5"});ck(el("academyPanel").innerHTML.indexOf("観察園の種と土")<el("academyPanel").innerHTML.indexOf("科学展の部品"),"grade first integrated");click("home");ck(JSON.stringify([...mem.entries()])===saved,"routes no storage writes");
 boot();ck(el("gradePathway").innerHTML.includes("小学5年の捜査デスク"),"pref restored");click("nav-grade",{grade:"7"});ck(!el("gradePathway").innerHTML.includes('data-id="aptitude"'),"middle grade appropriate");click("grade-path",{id:"mock",grade:"7"});ck(!el("welcomeScreen").hidden,"invalid route rejected");
 return n;
}
test("grade desk: all seven grades, actual curriculum scope and read-only progress",()=>assert.equal(verify(r),74));
test("grade desk UI: grade scoped routes, all-grade escape, restoration and storage isolation",()=>assert.equal(smoke(out.js),16));
