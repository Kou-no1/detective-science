const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build,validateMaterialOffers}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {O,D,S}=vm.runInNewContext(prefix+"\nreturn {O:MaterialOffers,D:MATERIAL_OFFERS,S:Simulations};\n})();");
function verify(O,D,S,validate,ck){
 const copy=()=>JSON.parse(JSON.stringify(D)),invalid=fn=>{const d=copy();fn(d);try{validate(d);return false}catch{return true}};
 ck(O.validate().length===0,"all related targets");
 ck(D.products.length===3,"three offers");
 ck(D.products.every(p=>p.status==="preparing"&&p.noteUrl===null),"current status");
 ck(!O.view().includes('data-note-purchase="true"'),"no false purchase link");
 ck(O.view().includes("購入は任意です")&&O.view().includes("無料の事件"),"optional");
 for(const p of D.products){ck(O.view().includes(p.title),"title "+p.id);for(const id of p.related)ck(S.get(id)&&O.view().includes('data-id="'+id+'"'),"free route "+id);}
 ck(O.teacherEntry().includes('data-mode="materials"'),"teacher entry");
 ck(invalid(d=>d.products[0].answerKey="forbidden"),"no answer field");
 ck(invalid(d=>d.products[0].archive="private.zip"),"no archive field");
 ck(invalid(d=>d.extra="forbidden"),"strict top level");
 ck(invalid(d=>d.products[0].noteUrl="https://note.com/manabitane_jp/n/n0123456789ab"),"draft link blocked");
 ck(invalid(d=>d.products[0].status="published"),"missing article URL blocked");
 ck(invalid(d=>{d.products[0].status="published";d.products[0].noteUrl="https://note.com.evil.invalid/manabitane_jp/n/n0123456789ab"}),"lookalike domain");
 ck(invalid(d=>{d.products[0].status="published";d.products[0].noteUrl="https://note.com/another_author/n/n0123456789ab"}),"wrong account");
 ck(invalid(d=>{d.products[0].status="published";d.products[0].noteUrl="https://note.com/manabitane_jp/n/n0123456789ab?record=123"}),"no tracking query");
 ck(invalid(d=>d.products[0].related=["../private"]),"invalid related");
 ck(invalid(d=>d.products[0].related.push(d.products[0].related[0])),"duplicate related");
 ck(invalid(d=>d.products.push(d.products[0])),"duplicate offer");
 const sample=copy();sample.products[0].status="published";sample.products[0].noteUrl="https://note.com/manabitane_jp/n/n0123456789ab";validate(sample);
 const markup=O.cards(sample);ck((markup.match(/data-note-purchase="true"/g)||[]).length===1,"one explicit published link");
 ck(markup.includes('rel="noopener noreferrer"')&&markup.includes('target="_blank"'),"external isolation");
 sample.products[0].noteUrl="javascript:alert(1)";ck(!O.cards(sample).includes('data-note-purchase="true"'),"runtime link guard");
}
function smoke(js,ck){
 const els=new Map(),events={},writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:()=>null,setItem(k,v){writes.push(k)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const panel=doc.getElementById("academyPanel"),click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 click("mode",{mode:"teacher"});ck(panel.innerHTML.includes('data-mode="materials"'),"teacher entry");
 click("mode",{mode:"materials"});ck(panel.innerHTML.includes("家庭・授業の補助教材"),"open material page");ck(!panel.innerHTML.includes('data-note-purchase="true"'),"not selling drafts");
 ck(writes.length===0,"no storage writes");
 click("sim-open",{id:"sim-mass"});ck(panel.innerHTML.includes('data-sim-model="sim-mass"'),"free experiment");
}
test("optional public material catalog and safe note link validation",()=>verify(O,D,S,validateMaterialOffers,(ok,msg)=>assert.ok(ok,msg)));
test("teacher material introduction and free experiment navigation",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
