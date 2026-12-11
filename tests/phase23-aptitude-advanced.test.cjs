const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {Aptitude,AptitudeViews,Field,Collection,Catalog,UNITS,PACKS,Simulations};\n})();")();
function verify(r){
 const {Aptitude:A,AptitudeViews:V,Field,Collection,Catalog,UNITS,PACKS,Simulations}=r,cat=Catalog.create(UNITS,PACKS);let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 const basic=A.lessons.filter(x=>A.level(x)==="basic"),adv=A.lessons.filter(x=>A.level(x)==="advanced");ck(basic.length===6&&adv.length===6&&new Set(A.lessons.map(q=>q.id)).size===12,"12 unique");
 const legacy=A.create("apt-seed");A.choose(legacy,"read",2);A.note(legacy,"以前の記録");A.save(store,legacy);const before=mem.get(A.key(legacy.lesson.id));
 for(const q of adv){
  ck(cat.list(q.grade).some(x=>x.unit.id===q.unit)&&Collection.get("knowledge-"+q.unit),"unit "+q.id);
  const all=[q,...q.extraMaterials];ck(all.length===2,"two sources");
  for(const m of all){ck(m.rows.every(row=>row.length===m.headers.length),"columns");ck(V.materials(q).includes(m.materialTitle),"material title");if(m.graph){ck(m.rows.every(row=>Number.isFinite(row[m.graph.col])&&row[m.graph.col]>=0&&row[m.graph.col]<=m.graph.max),"data domain");const chart=V.graph(m);ck(m.graph.type==="line"?chart.includes('points="52,152 184,120.5 316,89"'):m.rows.every(row=>chart.includes("width:"+row[m.graph.col]/m.graph.max*100+"%")),"scaled chart");}else ck(V.graph(m)==="","no invented chart");}
  let s=A.create(q.id);ck(!A.reveal(s)&&!A.completed(s),"initial");
  for(const k of ["read","plan"])for(let i=0;i<3;i++){A.choose(s,k,i);A.choose(s,k==="read"?"plan":"read",q[k==="read"?"plan":"read"].answer);ck(A.objectives(s)===(i===q[k].answer),"scoring");}
  A.choose(s,"read",q.read.answer);A.choose(s,"plan",q.plan.answer);ck(A.checkObjectives(s)&&!A.canReview(s),"write required");
  A.note(s,"両方の資料を比較した。");ck(A.reveal(s),"review");ck(V.view(s).includes(q.read.why)&&V.view(s).includes(q.plan.why),"reason feedback");ck(q.write.rubric.length===4,"4 criteria");for(let i=0;i<4;i++)ck(A.toggle(s,i),"check");
  ck(A.completed(s)&&A.save(store,s),"complete");s=A.load(store,q.id);ck(A.completed(s),"restore");A.note(s,"改訂した文章");ck(!A.completed(s),"revision clears");
  ck(!V.worksheet(q,false).includes(q.write.sample)&&V.worksheet(q,true).includes(q.write.sample),"print answers");ck(V.worksheet(q,true).includes(q.extraMaterials[0].materialTitle),"print sources");
  ck(V.list(store,"advanced").includes(q.title)&&!V.list(store,"basic").includes(q.title),"filter advanced");
  const future='{"version":9}';store.setItem(A.key(q.id),future);ck(!A.save(store,A.load(store,q.id))&&store.getItem(A.key(q.id))===future,"future lock");
 }
 ck(mem.get(A.key(legacy.lesson.id))===before,"legacy untouched");ck(cat.all().length===267&&Field.integratedIds.length===7&&Simulations.definitions.length===13&&Collection.cards.length===77,"old counts");
 const p=A.get("apt-advanced-pendulum"),m=A.get("apt-advanced-magnet"),weather=A.get("apt-advanced-weather"),body=A.get("apt-advanced-breath"),sol=A.get("apt-advanced-solution");
 ck(p.extraMaterials[0].rows[0][0]<=40&&p.extraMaterials[0].rows[0][1]>=14&&p.extraMaterials[0].rows[0][1]<=14.5,"pendulum calculation");
 ck(m.rows[2][1]>=12&&m.extraMaterials[0].rows[2][0]>.4,"magnet constraints");
 ck((weather.extraMaterials[0].rows[2][1]-weather.rows[2][1])/(weather.rows[1][1]-weather.rows[0][1])+11===13,"weather arithmetic");
 ck(body.rows[1][1]-body.rows[0][1]===40&&body.extraMaterials[0].rows[1][1]-body.extraMaterials[0].rows[0][1]===12,"body arithmetic");
 ck(sol.rows[1][1]==="変化なし"&&sol.rows[1][2]==="変化なし"&&sol.extraMaterials[0].rows[1][1]===.8,"solution data");return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 click("mode",{mode:"aptitude-list"});ck(el("academyPanel").innerHTML.includes("0 / 12"),"total");click("apt-level",{id:"advanced"});ck(el("academyPanel").innerHTML.includes("雲の移動と観測計画")&&!el("academyPanel").innerHTML.includes("発芽率の違い"),"filter");
 const id="apt-advanced-weather";click("apt-open",{id});ck(el("academyPanel").innerHTML.includes("資料2｜")&&el("academyPanel").innerHTML.includes("polyline"),"two sources and line");click("apt-choice",{kind:"read",value:"1"});click("apt-choice",{kind:"plan",value:"2"});click("apt-check");ck(el("academyPanel").innerHTML.includes("選択問題の両方が正解"),"choice");
 events.input({target:{id:"aptNote",value:"15km/時で2時間後の13時。雲の動きは変わることがある。"}});click("apt-review");ck(el("academyPanel").innerHTML.includes("選択問題の根拠"),"feedback");for(let i=0;i<4;i++)click("apt-rubric",{id:String(i)});ck(el("academyPanel").innerHTML.includes("自己評価を完了"),"review");click("apt-sheet",{id});ck(el("printSheet").innerHTML.includes("資料2｜")&&!el("printSheet").innerHTML.includes("教師用解答"),"student print");click("worksheet-answers");ck(el("printSheet").innerHTML.includes("教師用解答"),"teacher print");click("worksheet-close");click("home");boot();click("apt-open",{id});ck(el("academyPanel").innerHTML.includes("自己評価を完了"),"resume");click("mode",{mode:"aptitude-list"});ck(el("academyPanel").innerHTML.includes("1 / 12"),"progress");click("apt-level",{id:"basic"});ck(el("academyPanel").innerHTML.includes("発芽率の違い")&&!el("academyPanel").innerHTML.includes("雲の移動と観測計画"),"basic filter");return n;
}
test("advanced inquiry: two sources, scaled charts, calculations, self-review and old records",()=>assert.equal(verify(r),194));
test("advanced inquiry level filter, review, print and resume",()=>assert.equal(smoke(out.js),11));
