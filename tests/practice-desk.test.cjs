const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Practice,Views,Catalog,UNITS,PACKS}=new Function("return "+pre+"\nreturn {Practice,Views,Catalog,UNITS,PACKS};\n})();")();
test("five skills: safe real-world activity and student/teacher paper outputs",()=>{
 const ids=Object.keys(Practice.labels);
 assert.equal(ids.length,5);
 assert.equal((Practice.page().match(/data-action="practice-open"/g)||[]).length,5);
 assert.ok(!Practice.page().includes('data-action="practice-answer"'));
 for(const id of ids){
  const a=Practice.activity(id),p=Practice.page(id),student=Practice.sheet(id),teacher=Practice.sheet(id,true);
  assert.ok(a.materials&&a.steps.length===3&&a.rows.length>=2&&a.reflect&&a.coach);
  assert.ok(p.includes(a.title)&&p.includes('data-topic="'+id+'"')&&p.includes('data-action="practice-sheet" data-id="'+id+'"'));
  assert.equal((p.match(/data-action="practice-answer"/g)||[]).length,2);
  assert.ok(!p.includes('data-action="practice-answer" data-choice='));
  assert.ok(student.includes("予想と理由")&&student.includes("次に確かめたいこと")&&student.includes(a.reflect));
  assert.equal((student.match(/<th scope="row">/g)||[]).length,a.rows.length);
  assert.ok(!student.includes(a.coach)&&!student.includes('class="teacher-answer"'));
  assert.ok(teacher.includes(a.coach)&&teacher.includes('class="teacher-answer"'));
 }
 for(const invalid of ["__proto__","constructor","<script>","unknown"]){assert.equal(Practice.activity(invalid),null);assert.equal(Practice.sheet(invalid),"");assert.ok(!Practice.page(invalid).includes('data-action="practice-answer"'));}
});
test("grade desk entry on all seven grades; no storage writes or change to the case bank",()=>{
 const cat=Catalog.create(UNITS,PACKS),storage={getItem:()=>null,setItem:()=>{throw Error("write")}},progress={solved:new Set(),lastCase:null};
 assert.equal(cat.all().length,267);
 for(const g of cat.grades)assert.ok(Views.gradePathway(cat,g,progress,storage).includes('data-id="practice" data-grade="'+g+'"'));
});
test("practice desk: free/grade navigation, selection, print toggle and isolation",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),snapshot=()=>JSON.stringify([...mem.entries()]);
 assert.ok(el("academyDashboard").innerHTML.includes('data-mode="practice"'));
 click("mode",{mode:"practice"});assert.ok(el("academyPanel").innerHTML.includes("科学捜査トレーニング"));
 const saved=snapshot();click("practice-open",{id:"missing"});assert.ok(el("academyPanel").innerHTML.includes("どちらが長い？"));
 click("practice-sheet",{id:"extra"});assert.ok(!el("worksheetModal").open);
 click("practice-sheet",{id:"missing"});assert.ok(el("worksheetModal").open);assert.ok(!el("printSheet").innerHTML.includes('class="teacher-answer"'));
 click("worksheet-answers");assert.ok(el("printSheet").innerHTML.includes('class="teacher-answer"'));
 click("worksheet-answers");assert.ok(!el("printSheet").innerHTML.includes('class="teacher-answer"'));
 click("worksheet-close");assert.ok(!el("worksheetModal").open);
 click("practice-open",{id:"transfer"});assert.ok(el("academyPanel").innerHTML.includes("公平な比べ方"));
 click("practice-open",{id:"constructor"});assert.ok(el("academyPanel").innerHTML.includes("公平な比べ方"));
 assert.equal(snapshot(),saved);
 click("home");click("nav-grade",{grade:"3"});const selected=snapshot();
 click("grade-path",{id:"practice",grade:"3"});assert.ok(el("academyPanel").innerHTML.includes("学年共通"));
 assert.ok(!el("academyPanel").innerHTML.includes('data-action="practice-answer"'));
 assert.equal(snapshot(),selected);
});
