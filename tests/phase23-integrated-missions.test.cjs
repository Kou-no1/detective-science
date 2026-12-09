const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {Field,FieldViews,Academy,Collection,Catalog,UNITS,PACKS};\n})();")();
function verify(r){
 const {Field:F,FieldViews:V,Academy:A,Collection:C,Catalog,UNITS,PACKS}=r,cat=Catalog.create(UNITS,PACKS);
 let n=0,stages=0,points=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const old=F.create("mission-liquid");F.find(old,F.stage(old).records[0].id);F.save(store,old);const bytes=mem.get(F.key(old.mission.id));
 ck(F.validate().length===0,"field validation");ck(F.allIds.length===11&&F.integratedIds.length===7&&F.ids.length===5,"counts");ck(cat.all().length===267&&C.cards.length===77,"existing content");
 for(let g=3;g<=9;g++){
  const m=F.integratedFor(g),id=m.id;let s=F.create(id);
  ck(F.isIntegrated(id)&&F.gradesFor(id).includes(g),"grade");
  ck(s.scene.relatedUnits.length>=2&&s.scene.relatedUnits.every(u=>C.get("knowledge-"+u)&&cat.list(g).some(x=>x.unit.id===u)),"mapped units");
  ck(!F.allIds.includes(id)&&!F.listIds(String(g)).includes(id),"independence");
  const list=V.integratedList(store,g);ck(list.indexOf(m.title)<list.indexOf(F.integratedIds.filter(x=>x!==id).map(x=>F.get(x).title)[0]),"recommended first");
  for(let i=0;i<3;i++){
   stages++;const st=F.stage(s);points+=st.records.length;
   ck(st.records.length===(i===2?4:3)&&st.required.length===(i===2?3:2),"stage complexity");
   ck(A.evaluate(st,new Set(st.required),st.answer).ok,"correct");
   ck(!F.submit(s)&&!F.advance(s),"gate");
   ck(!F.choose(s,st.required[0]),"undiscovered");
   for(const rec of st.records)ck(F.find(s,rec.id),"find");
   ck(F.allFound(s),"all found");
   for(const rid of st.required)ck(F.choose(s,rid),"select");
   const extra=st.records.find(x=>!st.required.includes(x.id)).id;
   ck(F.choose(s,extra)&&F.answer(s,st.answer)&&!F.submit(s),"extra evidence blocked");
   ck(F.choose(s,extra)&&F.answer(s,st.options.find(o=>o.id!==st.answer).id)&&!F.submit(s),"wrong conclusion blocked");
   ck(F.answer(s,st.answer)&&F.submit(s),"pass");
   ck(F.save(store,s),"save");s=F.load(store,id);ck(F.work(s).passed,"restore");
   ck(F.advance(s)&&F.save(store,s),"advance");s=F.load(store,id);
  }
  ck(s.done&&s.mastered&&V.view(s).includes("総合捜査を完了"),"report");
  ck((V.view(s).match(/class="field-review-records"/g)||[]).length===3,"complete evidence");
  for(const unit of s.scene.relatedUnits)ck(V.view(s).includes('data-id="knowledge-'+unit+'"'),"related card");
  ck(F.replay(store,id).mastered,"replay mastery");
 }
 ck(F.integratedCompleted(store)===7&&F.totalCompleted(store)===0&&F.completed(store)===0,"separate achievements");
 ck(mem.get(F.key(old.mission.id))===bytes,"old field save untouched");ck(stages===21&&points===70,"scope");
 const id=F.integratedIds[0],key=F.key(id),future='{"version":3,"custom":true}';store.setItem(key,future);const locked=F.load(store,id);ck(locked.locked&&!F.save(store,locked)&&store.getItem(key)===future,"future protection");
 return {n,stages,points};
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 ck(el("learningNavigator").innerHTML.includes("学年別の総合捜査に挑戦する"),"top");
 click("mode",{mode:"missions"});ck(el("academyPanel").innerHTML.includes("総合捜査コースを選ぶ"),"mission entry");
 click("mode",{mode:"integrated-list"});ck(el("academyPanel").innerHTML.includes("学年別総合捜査ミッション"),"list");
 const id="integrated-g3";click("field-open",{id});ck(el("academyPanel").innerHTML.includes("科学展の部品"),"open");
 for(let i=0;i<3;i++){for(let j=1;j<=(i===2?4:3);j++)click("field-find",{id:"e"+j});const required=[["e1","e3"],["e1","e2"],["e1","e2","e4"]][i];for(const rid of required)click("field-select",{id:rid});click("field-answer",{id:["a2","a3","a1"][i]});click("field-submit");ck(el("academyPanel").innerHTML.includes("推理に成功"),"passed");click("field-next");if(i===0){click("home");boot();click("mode",{mode:"integrated-list"});click("field-open",{id});ck(el("academyPanel").innerHTML.includes("第2/3段階"),"resume");}}
 ck(el("academyPanel").innerHTML.includes("総合捜査を完了"),"complete");ck(JSON.parse(mem.get("scidet_field_v1:"+id)).mastered,"saved");click("mode",{mode:"integrated-list"});ck(el("academyPanel").innerHTML.includes("総合捜査の達成 1 / 7"),"progress");click("mode",{mode:"field-list"});ck(el("academyPanel").innerHTML.includes("11現場")&&!el("academyPanel").innerHTML.includes("科学展の部品"),"old list unchanged");
 return n;
}
test("all seven integrated courses: compare, synthesize, progress isolation and reports",()=>{const r2=verify(r);assert.equal(r2.n,420);assert.equal(r2.stages,21);assert.equal(r2.points,70);});
test("integrated mission entry, resume, report and independent progress",()=>assert.equal(smoke(out.js),12));
