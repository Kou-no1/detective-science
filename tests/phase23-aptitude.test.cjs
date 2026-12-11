const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {Aptitude,AptitudeViews,Field,Collection,Catalog,UNITS,PACKS,Simulations};\n})();")();
function verify(r){
 const {Aptitude:A,AptitudeViews:V,Field,Collection,Catalog,UNITS,PACKS,Simulations}=r,cat=Catalog.create(UNITS,PACKS);
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const f=Field.create("integrated-g5");Field.find(f,Field.stage(f).records[0].id);Field.save(store,f);const original=mem.get(Field.key(f.mission.id));
 ck(A.lessons.filter(q=>A.level(q)==="basic").length===6&&new Set(A.lessons.filter(q=>A.level(q)==="basic").map(q=>q.id)).size===6,"six");
 ck(cat.all().length===267&&Collection.cards.length===77&&Simulations.definitions.length===13&&Field.integratedIds.length===7,"old counts");
 for(const q of A.lessons.filter(q=>A.level(q)==="basic")){
  ck(cat.list(q.grade).some(x=>x.unit.id===q.unit)&&Collection.get("knowledge-"+q.unit),"unit");
  ck(q.rows.every(row=>row.length===q.headers.length&&Number.isFinite(row[q.graph.col])&&row[q.graph.col]>=0&&row[q.graph.col]<=q.graph.max),"graph values");
  const markup=V.graph(q);ck(q.rows.every(row=>markup.includes("width:"+row[q.graph.col]/q.graph.max*100+"%")),"chart scaled");
  let s=A.create(q.id);ck(!A.canReview(s)&&!A.completed(s)&&!A.reveal(s),"initial gate");
  ck(!A.choose(s,"bad",0)&&!A.choose(s,"read",-1)&&!A.toggle(s,0),"invalid blocked");
  for(const k of ["read","plan"])for(let i=0;i<q[k].options.length;i++){A.choose(s,k,i);A.choose(s,k==="read"?"plan":"read",q[k==="read"?"plan":"read"].answer);ck(A.objectives(s)===(i===q[k].answer),"exact scoring");}
  A.choose(s,"read",q.read.answer);A.choose(s,"plan",q.plan.answer);ck(A.checkObjectives(s)&&!A.canReview(s),"write needed");
  A.note(s,"<script>個人ではなく資料を比較</script>");ck(A.canReview(s)&&!A.completed(s),"ready");
  ck(!V.view(s).includes("<script>")&&!V.view(s).includes(q.write.sample),"escape and hide sample");
  ck(A.reveal(s)&&V.view(s).includes(q.write.sample),"sample revealed");
  for(let i=0;i<q.write.rubric.length;i++)ck(A.toggle(s,i),"self-check");
  ck(A.completed(s)&&A.save(store,s),"self-review complete");
  s=A.load(store,q.id);ck(A.completed(s)&&s.note.includes("<script>"),"safe roundtrip");
  A.note(s,"書き直した文章");ck(!A.completed(s)&&!s.review&&s.checks.length===0,"editing invalidates review");
  A.reveal(s);A.toggle(s,0);A.choose(s,"plan",(q.plan.answer+1)%3);ck(!A.canReview(s)&&!s.review&&s.checks.length===0,"changed choice");
  const student=V.worksheet(q),teacher=V.worksheet(q,true);ck(!student.includes(q.write.sample)&&!student.includes("教師用解答"),"student no answers");
  ck(teacher.includes(q.write.sample)&&teacher.includes("教師用解答"),"teacher answer");
  const future='{"version":9,"data":true}';store.setItem(A.key(q.id),future);const locked=A.load(store,q.id);ck(locked.locked&&!A.save(store,locked)&&store.getItem(A.key(q.id))===future,"future lock");
 }
 ck(mem.get(Field.key(f.mission.id))===original,"old progress isolated");
 ck(A.get("__proto__")===null&&A.load(store,"missing")===null,"unknown");
 return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 ck(el("learningNavigator").innerHTML.includes("資料と記述で理科探究に挑戦する"),"home");
 click("mode",{mode:"aptitude-list"});ck(el("academyPanel").innerHTML.includes("発芽率の違い"),"list");
 const id="apt-seed";click("apt-open",{id});ck(el("academyPanel").innerHTML.includes("学習用の架空資料"),"data");
 click("apt-choice",{kind:"read",value:"2"});click("apt-choice",{kind:"plan",value:"0"});click("apt-check");ck(el("academyPanel").innerHTML.includes("選択問題の両方が正解"),"objective");
 events.input({target:{id:"aptNote",value:"Aは8個、Bは0個。水だけを変えた。"}});
 ck(JSON.parse(mem.get("scidet_aptitude_v1:"+id)).note.includes("8個"),"note saved");
 click("apt-review");ck(el("academyPanel").innerHTML.includes("解答例"),"review");
 for(let i=0;i<3;i++)click("apt-rubric",{id:String(i)});
 ck(el("academyPanel").innerHTML.includes("自己評価を完了"),"complete");
 click("apt-sheet",{id});ck(!el("printSheet").innerHTML.includes("教師用解答"),"student");
 click("worksheet-answers");ck(el("printSheet").innerHTML.includes("教師用解答"),"teacher");
 click("worksheet-close");click("home");boot();click("apt-open",{id});ck(el("academyPanel").innerHTML.includes("自己評価を完了"),"restored");
 click("mode",{mode:"aptitude-list"});ck(el("academyPanel").innerHTML.includes("1 / 12"),"progress");
 return n;
}
test("inquiry: scaled data charts, objective questions, written self-review and safe persistence",()=>assert.equal(verify(r),154));
test("inquiry navigation, note, self-review, worksheet and resume",()=>assert.equal(smoke(out.js),11));
