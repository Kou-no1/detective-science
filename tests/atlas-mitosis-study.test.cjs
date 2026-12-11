const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionArt,CollectionViews:V,Catalog,UNITS,PACKS,Academy}=new Function("return "+pre+"\nreturn {Collection,CollectionArt,CollectionViews,Catalog,UNITS,PACKS,Academy};\n})();")();
test("mitosis study is optional, three independent questions and original source links",()=>{
 const stats=Collection.stats({solved:new Set()},Academy.initial(),Catalog.create(UNITS,PACKS)),card=stats.items.find(c=>c.id==="knowledge-g9_06"),markup=V.detail(card,new Set());
 assert.equal((markup.match(/data-action="atlas-study-answer"/g)||[]).length,9);
 assert.ok(markup.includes("https://www.cellimagelibrary.org/images/43552")&&markup.includes("外部サイト")&&markup.includes("学習記録には影響しない"));
 for(const [id,right] of [["order",1],["count",2],["evidence",0]])for(let i=0;i<3;i++){const a=V.mitosisCheck(id,i);assert.equal(a.ok,i===right);assert.ok(a.text);}
 assert.match(V.mitosisCheck("count",2).text,/16本ずつ/);
 assert.equal(V.mitosisCheck("unknown",0),null);assert.equal(V.mitosisCheck("order","1"),null);assert.equal(V.mitosisCheck("order",-1),null);
 assert.ok(!V.detail(stats.items.find(c=>c.id==="knowledge-g8_05"),new Set()).includes("atlas-study-answer"));
 assert.equal(Collection.cards.length,77);assert.equal(Catalog.create(UNITS,PACKS).all().length,267);
});
test("mitosis study answer changes only its own DOM feedback, without storage writes",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 click("collection-open",{id:"knowledge-g9_06"});assert.ok(el("academyPanel").innerHTML.includes("細胞分裂のミニ捜査"));
 const snap=JSON.stringify([...mem.entries()]),feedback={textContent:""},buttons=[0,1,2].map(choice=>({dataset:{action:"atlas-study-answer",id:"order",choice:String(choice)},disabled:false,setAttribute(k,v){this[k]=v;}}));
 const panel={dataset:{studyId:"order"},querySelectorAll:()=>buttons,querySelector:()=>feedback};el("academyPanel").contains=p=>p===panel;for(const btn of buttons)btn.closest=()=>panel;
 const answer=btn=>events.click({target:{closest:()=>btn}});
 answer(buttons[0]);assert.match(feedback.textContent,/もう一度/);answer(buttons[1]);assert.match(feedback.textContent,/正解/);assert.equal(buttons[1]["aria-pressed"],"true");assert.equal(buttons[0]["aria-pressed"],"false");assert.equal(JSON.stringify([...mem.entries()]),snap);
 click("home");const last=feedback.textContent;answer(buttons[2]);assert.equal(feedback.textContent,last);
});
test("v7 candidate ledger includes eight themes, 24 images and 77 proposed points; generated mitosis art stays unregistered",()=>{
 const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),batch=read("docs/atlas-candidate-batch-20261210-v7.json"),records=batch.records.map(read),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,8);assert.equal(all.length,24);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),77);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,10);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>!r.registered));assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
 const r=records.find(x=>x.cardId==="knowledge-g9_06");assert.ok(r.reviewNotes.some(n=>n.includes("2n=16")&&n.includes("修正優先")));assert.ok(r.assets.every(a=>!Object.hasOwn(CollectionArt.atlasAssets,a.id)));
});
