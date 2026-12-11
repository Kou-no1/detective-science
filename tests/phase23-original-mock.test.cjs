const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs"),{renderPack}=require("../scripts/export-mock-pack.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {MockOriginal,MockTest,MockViews,Aptitude,Field,Collection,Catalog,UNITS,PACKS};\n})();")();
function verify(r,renderPack){
 const {MockOriginal:O,MockTest:M,MockViews:V,Aptitude:A,Field,Collection,Catalog,UNITS,PACKS}=r;
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 ck(M.sets.length===6&&O.sets.length===2&&O.lessons.length===6,"counts");
 ck(new Set(M.sets.flatMap(s=>s.ids)).size===18&&A.lessons.length===12,"unique and old");
 const legacy=M.create("mock-g5-a");M.choose(legacy,"read",2);M.save(storage,legacy);const bytes=mem.get(M.key(legacy.set.id));
 const cat=Catalog.create(UNITS,PACKS);ck(cat.all().length===267&&Collection.cards.length===77&&Field.allIds.length===11,"legacy counts");
 for(const set of O.sets){
  const qs=M.questions(set);ck(M.isOriginal(set)&&qs.length===3&&qs.every(q=>q.access==="free"&&q.grade===set.grade),"free set");
  let s=M.create(set.id);
  for(const [i,q] of qs.entries()){
   ck(!A.get(q.id)&&cat.list(q.grade).some(x=>x.unit.id===q.unit),"unique id and curriculum");
   ck(Collection.get("knowledge-"+q.unit),"collection link");
   ck(q.extraMaterials.length===1&&[q,...q.extraMaterials].every(m=>m.rows.every(row=>row.length===m.headers.length)),"materials");
   for(const m of [q,...q.extraMaterials])if(m.graph)ck(m.rows.every(row=>Number.isFinite(row[m.graph.col])&&row[m.graph.col]>=0&&row[m.graph.col]<=m.graph.max),"graph domain");
   ck(M.go(s,i)&&!V.view(s).includes(q.write.sample)&&!V.view(s).includes(q.read.why),"no answers before submission");
   ck(M.choose(s,"read",q.read.answer)&&M.choose(s,"plan",q.plan.answer)&&M.note(s,"自分の考察"),"answer all");
   ck(q.write.rubric.length===4&&q.read.mistake&&q.plan.mistake,"detailed explanation");
  }
  ck(M.progress(s).answered===9&&M.save(storage,s),"draft");
  s=M.load(storage,set.id);ck(!s.submitted&&M.progress(s).answered===9,"resume");
  ck(M.request(s,"submit")&&M.submit(s)&&M.summary(s).correct===6,"correct score");
  for(const [i,q] of qs.entries()){M.go(s,i);const view=V.view(s);ck(view.includes(q.read.mistake)&&view.includes(q.plan.mistake)&&view.includes(q.write.sample),"detailed feedback");ck(view.includes('data-id="knowledge-'+q.unit+'"'),"review route");ck(!M.practice(q)||A.get(M.practice(q).id),"valid practice route");ck(M.toggle(s,0),"rubric");}
  ck(M.save(storage,s)&&M.load(storage,set.id).submitted,"persist");
  const paper=V.worksheet(set,false),key=V.worksheet(set,true),md=renderPack(set,qs,false),ans=renderPack(set,qs,true);
  ck(qs.every(q=>paper.includes(q.title)&&!paper.includes(q.write.sample)&&key.includes(q.write.sample)&&key.includes(q.read.mistake)),"print separation");
  ck(qs.every(q=>md.includes(q.title)&&!md.includes(q.write.sample)&&!md.includes(q.read.why)&&ans.includes(q.write.sample)&&ans.includes(q.read.mistake)),"export separation");
  let blocked=0;for(const bad of [{...set,access:"paid"},{...set,kind:"reuse"}])try{renderPack(bad,qs,false);}catch{blocked++;}try{renderPack(set,[{...qs[0],access:"paid"},...qs.slice(1)],false);}catch{blocked++;}ck(blocked===3,"paid export gate");
 }
 ck(mem.get(M.key(legacy.set.id))===bytes,"prior attempt unchanged");
 ck(O.get("mock-original-medaka").rows.map(x=>x[3]/x[2]).join(",")==="0.4,0.7,0.8","hatching arithmetic");
 ck(O.get("mock-original-flower").rows[2][2]-O.get("mock-original-flower").rows[1][2]===13,"flower comparison");
 const rain=O.get("mock-original-storm");ck(rain.rows[1][1]-rain.rows[3][1]===30&&rain.extraMaterials[0].rows[3][1]-rain.extraMaterials[0].rows[1][1]===50,"rain water levels");
 const pond=O.get("mock-original-ecosystem");ck(pond.rows[0][1]-pond.rows[2][1]===4&&pond.extraMaterials[0].rows[0][1]-pond.extraMaterials[0].rows[2][1]===11,"pond differences");
 ck(O.get("mock-original-moon").rows[0][1]==="18時","moon model");
 return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 click("mode",{mode:"mock-list"});ck(el("academyPanel").innerHTML.includes("小学5年生 新作第1回")&&el("academyPanel").innerHTML.includes("既存教材の復習"),"list");
 const id="mock-g5-original-1";click("mock-open",{id});ck(el("academyPanel").innerHTML.includes("メダカの観察計画")&&!el("academyPanel").innerHTML.includes("間違えやすい点"),"new exam");
 click("mock-choice",{kind:"read",value:"2"});click("mock-choice",{kind:"plan",value:"0"});events.input({target:{id:"mockNote",value:"割合と観察期間を比べる。"}});click("mock-submit-ask");click("mock-submit-confirm");ck(el("academyPanel").innerHTML.includes("選択問題 2 / 6 問正解")&&el("academyPanel").innerHTML.includes("間違えやすい点"),"result");
 ck(!el("academyPanel").innerHTML.includes('data-action="apt-open" data-id="mock-original-medaka"'),"no dead practice route");click("mock-sheet",{id});ck(el("printSheet").innerHTML.includes("新規制作した無料サンプル")&&!el("printSheet").innerHTML.includes("教師用解答"),"free paper");click("worksheet-answers");ck(el("printSheet").innerHTML.includes("間違えやすい点"),"answer sheet");click("worksheet-close");click("home");boot();click("mock-open",{id});ck(el("academyPanel").innerHTML.includes("選択問題 2 / 6 問正解"),"resume");return n;
}
test("original sample sets, materials, calculations, detailed review, free-only exports",()=>assert.equal(verify(r,renderPack),90));
test("original mock routes, explanations, print and resume",()=>assert.equal(smoke(out.js),7));
