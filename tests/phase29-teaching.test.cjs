const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V,Routes:R}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews,Routes};\n})();");
test("32 lesson sheets and valid evidence examples, grade filters and routes",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},seen=new Set();
 for(let grade=3;grade<=9;grade++){const models=V.forGrade(String(grade)),list=V.list(store,{grade:String(grade)}),cards=V.lessonCards(grade);assert.ok(models.length>0);assert.ok(list.includes(models.length+" / 32 実験を表示"));for(const m of models){seen.add(m.id);assert.ok(cards.includes('data-id="'+m.id+'"'));assert.ok(list.includes('data-id="'+m.id+'"'));}}
 assert.equal(seen.size,32);assert.equal(V.forGrade("all").length,32);assert.equal(V.forGrade("invalid").length,0);assert.equal(V.filterCatalog({},"grade","5").grade,"5");assert.equal(V.filterCatalog({},"grade","bad").grade,undefined);
 for(const m of S.definitions){const student=V.worksheet(m,false),teacher=V.worksheet(m,true),rows=V.exampleEvidence(m);assert.ok(student.includes("条件A"));assert.ok(student.includes("考察・振り返り"));assert.ok(!student.includes("教師用：授業の進め方"));assert.ok(!student.includes("研究報告の正答・解説"));assert.ok(teacher.includes("研究報告の正答・解説"));assert.ok(teacher.includes("調査目標を満たす記録例"));assert.ok(rows.length>0);assert.ok(rows.every(p=>S.valid(m,p)));assert.ok(S.goals(m,rows).every(Boolean));assert.equal(new Set(rows.map(p=>S.keyOf(m,p))).size,rows.length);assert.equal(R.parseSimulation(R.simulationHash(m.id)),m.id);assert.equal(R.parse(R.simulationHash(m.id)),null);assert.ok(V.view(S.create(m)).includes("sim-research-steps"));}
 assert.equal(R.parse("#case=g5_01_n1_1"),"g5_01_n1_1");assert.equal(R.parseSimulation("#case=g5_01_n1_1"),null);assert.equal(R.parseSimulation("#sim=sim-pendulum&foo=x"),null);assert.equal(mem.size,0);
 assert.ok(!V.moonPhaseDisc(0).includes("moon-lit-phase"));assert.ok(!V.moonPhaseDisc(180).includes("moon-lit-phase"));assert.ok(V.moonPhaseDisc(45).includes("A42 42 0 0 1 50 92 A29.698 42 0 0 0 50 8"));assert.ok(V.moonPhaseDisc(135).includes("A42 42 0 0 1 50 92 A29.698 42 0 0 1 50 8"));assert.ok(V.moonPhaseDisc(315).includes("A42 42 0 0 0 50 92 A29.698 42 0 0 1 50 8"));
});
test("direct links, modal and print are non-writing app actions",()=>{
 const els=new Map(),events={},winEvents={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#sim=sim-leaf-starch",hash:"#sim=sim-leaf-starch",protocol:"https:"};let printed=0;
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{writes.push(k);mem.set(k,v)}},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener:(n,f)=>winEvents[n]=f,innerWidth:390,scrollTo(){},isSecureContext:true,print(){printed++}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 assert.ok(el("academyPanel").innerHTML.includes('data-sim-model="sim-leaf-starch"'),"direct route");assert.equal(writes.length,0);
 click("sim-share",{id:"sim-leaf-starch"});assert.equal(el("shareUrl").value,"https://example.test/#sim=sim-leaf-starch");assert.ok(el("shareModal").open,"share open");
 click("close-share");click("sim-worksheet",{id:"sim-leaf-starch"});assert.ok(el("worksheetModal").open,"worksheet open");assert.ok(!el("printSheet").innerHTML.includes("教師用：授業の進め方"),"initial blank");
 click("worksheet-answers");assert.ok(el("printSheet").innerHTML.includes("教師用：授業の進め方"),"show teacher");click("worksheet-answers");assert.ok(!el("printSheet").innerHTML.includes("教師用：授業の進め方"),"hide teacher");click("worksheet-print");assert.equal(printed,1);click("worksheet-close");assert.equal(el("worksheetModal").open,false);
 click("mode",{mode:"teacher"});assert.ok(el("academyPanel").innerHTML.includes("体験型実験・授業教材"),"teacher");click("grade",{grade:"6"});assert.ok(el("academyPanel").innerHTML.includes('data-id="sim-leaf-starch"'),"grade 6");click("sim-open",{id:"sim-moon-phase"});assert.equal(loc.hash,"#sim=sim-moon-phase");assert.equal(writes.length,0);
 loc.hash="#sim=sim-not-found";loc.href="https://example.test/"+loc.hash;winEvents.hashchange();assert.ok(el("storageNotice").textContent.includes("指定された実験が見つかりません"),"unknown route");assert.equal(writes.length,0);
});
