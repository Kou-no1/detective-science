const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,V,C,CV}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews,C:CrossMissions,CV:CrossViews};\n})();");
const count=(s,re)=>(s.match(re)||[]).length;
test("all 41 assessment sheets are blank, correctly paginated, and teacher linked",()=>{
 assert.equal(S.definitions.length,32);assert.equal(C.definitions.length,9);
 for(const [models,kind] of [[S.definitions,"simulation"],[C.definitions,"cross"]])for(const m of models){
  const sheet=V.assessmentSheet(m,kind);
  assert.equal(count(sheet,/data-assessment-page="/g),2);assert.equal(count(sheet,/class="assessment-blank"/g),160);assert.equal(count(sheet,/<th scope="row">/g),40);
  assert.ok(sheet.includes("評定ではありません")&&sheet.includes("未観察")&&sheet.includes("速さ・発言回数"));
  assert.ok(sheet.includes(kind==="cross"?"複数の証拠":"予想・観察結果"));
  assert.ok(!(kind==="cross"?CV.worksheet(m):V.worksheet(m,false)).includes("assessment-sheet"));
 }
 for(let g=3;g<=9;g++){for(const m of V.forGrade(String(g)))assert.ok(V.lessonCards(g).includes('data-action="sim-assessment-sheet" data-id="'+m.id+'"'));for(const m of CV.forGrade(String(g)))assert.ok(CV.lessonCards(g).includes('data-action="cross-assessment-sheet" data-id="'+m.id+'"'));}
 assert.equal(V.assessmentSheet(null,"simulation"),"");assert.equal(V.assessmentSheet({...S.definitions[0]},"simulation"),"");assert.equal(V.assessmentSheet(C.definitions[0],"simulation"),"");assert.equal(V.assessmentSheet(S.definitions[0],"unknown"),"");
});
test("teacher assessment modal is print-only and never saves data",()=>{
 const els=new Map(),events={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"};let printed=0;
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem(k,v){writes.push(k);mem.set(k,v)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){printed++}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),el=doc.getElementById;
 click("sim-assessment-sheet",{id:"sim-dissolve"});assert.ok(!el("worksheetModal").open);
 click("mode",{mode:"teacher"});click("grade",{grade:"5"});
 for(const [action,id,kind] of [["sim-assessment-sheet","sim-dissolve","simulation"],["cross-assessment-sheet","cross-crystal","cross"]]){
  click(action,{id});assert.ok(el("worksheetModal").open&&el("answerToggle").hidden);const sheet=el("printSheet").innerHTML;assert.ok(sheet.includes('data-assessment-kind="'+kind+'"'));click("worksheet-answers");assert.equal(el("printSheet").innerHTML,sheet);click("worksheet-print");click("worksheet-close");
 }
 click("cross-assessment-sheet",{id:"invalid"});assert.ok(!el("worksheetModal").open);assert.equal(printed,2);assert.equal(writes.length,0);
});
