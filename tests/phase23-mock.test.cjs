const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {MockTest,MockViews,Aptitude,Field,Collection,Catalog,UNITS,PACKS};\n})();")();
function verify(r){
 const {MockTest:M,MockViews:V,Aptitude:A,Field,Collection,Catalog,UNITS,PACKS}=r;let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const legacy=A.create("apt-seed");A.choose(legacy,"read",2);A.note(legacy,"以前の記録");A.save(store,legacy);const original=mem.get(A.key(legacy.lesson.id));
 ck(M.sets.filter(s=>!M.isOriginal(s)).length===4&&new Set(M.sets.filter(s=>!M.isOriginal(s)).flatMap(s=>s.ids)).size===12,"four sets twelve lessons");
 ck(A.lessons.length===12&&Field.integratedIds.length===7&&Collection.cards.length===77&&Catalog.create(UNITS,PACKS).all().length===267,"legacy counts");
 for(const set of M.sets.filter(s=>!M.isOriginal(s))){const qs=M.questions(set);ck(qs.length===3&&qs.every(q=>q.grade===set.grade),"grade match");ck(qs.some(q=>A.level(q)==="advanced")&&qs.some(q=>A.level(q)==="basic"),"balanced");
  let s=M.create(set.id);ck(!M.summary(s)&&M.progress(s).answered===0&&M.progress(s).total===9,"initial");ck(!M.submit(s)&&!M.reset(s)&&!M.toggle(s,0)&&!M.go(s,-1)&&!M.choose(s,"bad",0),"invalid actions");
  for(let i=0;i<3;i++){ck(M.go(s,i),"navigation");const q=qs[i],h=V.view(s);ck(h.includes(q.title)&&!h.includes(q.write.sample)&&!h.includes(q.read.why),"no feedback");ck(M.choose(s,"read",q.read.answer),"correct read");if(i!==1)ck(M.choose(s,"plan",(q.plan.answer+1)%3),"wrong plan");if(i!==2)ck(M.note(s,"<script>根拠の文章</script>"),"note");ck(!V.view(s).includes("<script>"),"escaped");}
  ck(M.progress(s).answered===7,"7 of 9");ck(M.save(store,s),"save draft");s=M.load(store,set.id);ck(!s.submitted&&s.index===2&&M.progress(s).answered===7,"resume draft");
  ck(M.request(s,"submit")&&V.view(s).includes("未回答：2問"),"submission confirmation");ck(M.cancel(s)&&!M.submit(s),"cancel");ck(M.request(s,"submit")&&M.submit(s),"submit");const result=M.summary(s);ck(result.correct===3&&result.total===6&&result.plan.incorrect===2&&result.plan.blank===1&&result.written===2,"score");
  ck(!M.choose(s,"read",0)&&!M.note(s,"変更")&&!M.submit(s),"frozen");ck(V.view(s).includes(qs[0].write.sample)&&V.view(s).includes("このテーマを練習する"),"feedback and practice");ck(M.toggle(s,0)&&M.record(s).checks.length===1,"self review");ck(M.go(s,2)&&!M.toggle(s,0),"blank writing no self credit");
  ck(M.save(store,s),"save submission");s=M.load(store,set.id);ck(s.submitted&&M.summary(s).correct===3&&s.answers[0].checks.length===1,"resume results");
  const student=V.worksheet(set,false),teacher=V.worksheet(set,true);ck(qs.every(q=>student.includes(q.title)&&!student.includes(q.write.sample)&&teacher.includes(q.write.sample)),"print all");ck(!student.includes("教師用解答")&&teacher.includes("教師用解答・解説"),"answer separation");
  ck(M.request(s,"reset")&&M.cancel(s)&&!M.reset(s)&&s.submitted,"reset cancel");ck(M.request(s,"reset")&&M.reset(s)&&!s.submitted&&M.progress(s).answered===0,"reset");
  const future='{"version":9}';store.setItem(M.key(set.id),future);const lock=M.load(store,set.id);ck(lock.locked&&!M.save(store,lock)&&!M.request(lock,"reset")&&store.getItem(M.key(set.id))===future,"future protection");store.setItem(M.key(set.id),'{"version":1,"fingerprint":"changed"}');ck(M.load(store,set.id).locked&&!M.save(store,s),"content changed protected");
 }
 ck(mem.get(A.key(legacy.lesson.id))===original,"legacy unchanged");ck(M.get("__proto__")===null&&M.load(store,"missing")===null,"unknown");return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 click("mode",{mode:"aptitude-list"});ck(el("academyPanel").innerHTML.includes("適性検査型 模擬問題に挑戦する"),"entry");click("mode",{mode:"mock-list"});ck(el("academyPanel").innerHTML.includes("小学6年生 第2回"),"list");
 const id="mock-g5-a";click("mock-open",{id});ck(el("academyPanel").innerHTML.includes("大問1")&&!el("academyPanel").innerHTML.includes("選択問題 0 / 6 問正解"),"no results");
 click("mock-choice",{kind:"read",value:"2"});events.input({target:{id:"mockNote",value:"自分の説明"}});ck(JSON.parse(mem.get("scidet_mock_v1:"+id)).answers[0].note==="自分の説明","saved");
 click("mock-go",{id:"1"});ck(el("academyPanel").innerHTML.includes("電磁石の回収装置"),"next");click("home");boot();click("mock-open",{id});ck(el("academyPanel").innerHTML.includes("大問2"),"resume");
 click("mock-submit-ask");ck(el("academyPanel").innerHTML.includes("未回答：7問"),"confirm blank");click("mock-cancel");ck(!el("academyPanel").innerHTML.includes("結果と解説"),"cancel");
 click("mock-submit-ask");click("mock-submit-confirm");ck(el("academyPanel").innerHTML.includes("選択問題 1 / 6 問正解")&&el("academyPanel").innerHTML.includes("記述の振り返り"),"result");
 click("mock-rubric",{id:"0"});ck(JSON.parse(mem.get("scidet_mock_v1:"+id)).answers[0].checks.length===1,"rubric");
 click("mock-sheet",{id});ck(el("printSheet").innerHTML.includes("大問 3 / 3")&&!el("printSheet").innerHTML.includes("教師用解答・解説"),"paper");click("worksheet-answers");ck(el("printSheet").innerHTML.includes("教師用解答・解説"),"key");click("worksheet-close");
 click("home");boot();click("mock-open",{id});ck(el("academyPanel").innerHTML.includes("選択問題 1 / 6 問正解"),"resume result");click("mock-reset-ask");click("mock-reset-confirm");ck(el("academyPanel").innerHTML.includes("回答済み 0 / 9 問"),"explicit retry");return n;
}
test("mock examinations: scoring, frozen submissions, independent drafts, review and print",()=>assert.equal(verify(r),160));
test("mock navigation, resume, submit confirmation, print and explicit retry",()=>assert.equal(smoke(out.js),14));
