const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionArt,CollectionViews:V,Catalog,UNITS,PACKS,Academy}=new Function("return "+pre+"\nreturn {Collection,CollectionArt,CollectionViews,Catalog,UNITS,PACKS,Academy};\n})();")();
test("four grade-six questions are isolated and link to grade-eight transport",()=>{
 const cat=Catalog.create(UNITS,PACKS),stats=Collection.stats({solved:new Set()},Academy.initial(),cat),card=stats.items.find(c=>c.id==="knowledge-g6_02"),markup=V.detail(card,new Set());
 assert.equal((markup.match(/data-action="atlas-study-answer"/g)||[]).length,12);
 assert.ok(markup.includes('data-action="collection-open" data-id="knowledge-g8_03"')&&markup.includes("学習記録には影響しない")&&markup.includes("23-5-the-small-and-large-intestines"));
 for(const [id,right] of [["food-route",1],["villi-area",0],["lung-circuit",2],["digestion-absorption",1]])for(let i=0;i<3;i++)assert.equal(V.studyCheck(card.id,id,i).ok,i===right);
 assert.equal(V.studyCheck(card.id,"tissues",0),null);assert.equal(V.studyCheck("knowledge-g8_03","food-route",1),null);assert.equal(V.studyCheck(card.id,"food-route","1"),null);assert.equal(V.studyCheck(card.id,"food-route",3),null);
 assert.equal(V.studyCheck("knowledge-g9_06","count",2).ok,true);assert.equal(V.studyCheck("knowledge-g8_03","capillary-exchange",1).ok,true);
 assert.equal(Collection.cards.length,77);assert.equal(cat.all().length,267);
});
test("grade-six study answers and navigation preserve records",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 click("collection-open",{id:"knowledge-g6_02"});assert.ok(el("academyPanel").innerHTML.includes("消化・呼吸・血液のミニ捜査"));
 const before=JSON.stringify([...mem.entries()]),feedback={textContent:""},buttons=[0,1,2].map(choice=>({dataset:{action:"atlas-study-answer",id:"lung-circuit",choice:String(choice)},disabled:false,setAttribute(k,v){this[k]=v;}}));
 const panel={dataset:{studyId:"lung-circuit"},querySelectorAll:()=>buttons,querySelector:()=>feedback};el("academyPanel").contains=p=>p===panel;for(const b of buttons)b.closest=()=>panel;
 const answer=b=>events.click({target:{closest:()=>b}});
 answer(buttons[0]);assert.match(feedback.textContent,/もう一度/);answer(buttons[2]);assert.match(feedback.textContent,/正解/);assert.equal(buttons[2]["aria-pressed"],"true");assert.equal(JSON.stringify([...mem.entries()]),before);
 click("collection-open",{id:"knowledge-g8_03"});assert.ok(el("academyPanel").innerHTML.includes("細胞と体内の運搬のミニ捜査"));const last=feedback.textContent;answer(buttons[1]);assert.equal(feedback.textContent,last);
});
test("v9 candidate ledger includes 10 themes, 30 pending images and 101 observation proposals",()=>{
 const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),batch=read("docs/atlas-candidate-batch-20261210-v9.json"),records=batch.records.map(read),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,10);assert.equal(all.length,30);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),101);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,12);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>!r.registered));assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
 const r=records.find(x=>x.cardId==="knowledge-g6_02");assert.equal(r.assets.length,3);assert.ok(r.assets.every(a=>!Object.hasOwn(CollectionArt.atlasAssets,a.id)));
});
