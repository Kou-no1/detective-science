const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionArt}=new Function("return "+pre+"\nreturn {Collection,CollectionArt};\n})();")();
test("registered images support full and enlarged observation; source hashes gate the twelve reviewed regions",()=>{
 const illustrated=Collection.cards.filter(c=>CollectionArt.get(c.id));
 assert.ok([23,29].includes(CollectionArt.legacyCoverage(Collection.cards).illustrated));
 let reviewed=0,primary=0,aliases=0,fieldCards=0;
 for(const c of illustrated){
  for(const [choice,scale] of [["all",1],["zoom150",1.5],["zoom200",2]]){
   const v=CollectionArt.observationView(c.id,choice);assert.equal(v.mode,"full");assert.equal(v.scale,scale);
  }
  const points=CollectionArt.observation(c.id);
  if(points.length&&!CollectionArt.get(c.id).sourceId.startsWith("atlas-")){assert.equal(points.length,3);if(c.kind==="instrument")primary++;else if(["archive","field-reference"].includes(CollectionArt.get(c.id).kind))fieldCards++;else aliases++;
   for(const [key,label,rect,explain] of points){
    assert.ok(label&&explain);assert.ok(CollectionArt.cropStyle(rect));
    const v=CollectionArt.observationView(c.id,key);assert.equal(v.mode,"crop");assert.ok(v.crop.ratio>0);assert.ok(v.text.includes(label));assert.ok(v.text.includes(explain));
    assert.ok(CollectionArt.observationControls(c.id,key).includes('data-id="'+key+'" aria-pressed="true"'));
    if(c.kind==="instrument")reviewed++;
   }
  }
  assert.equal(CollectionArt.observationView(c.id,"constructor"),null);
 }
 assert.equal(primary,4);assert.equal(reviewed,12);assert.equal(aliases,5);assert.equal(fieldCards,14);
 for(const c of Collection.cards.filter(c=>!CollectionArt.get(c.id))){assert.equal(CollectionArt.observationView(c.id,"all"),null);assert.equal(CollectionArt.observation(c.id).length,0);}
 for(const rect of [[0,0,0,.2],[-1,0,.2,.2],[.9,.9,.2,.2],[0,0,NaN,.2],[0,0,1]])assert.equal(CollectionArt.cropStyle(rect),null);
 const crop=CollectionArt.cropStyle([.25,.25,.5,.5]);assert.equal(crop.width,"200%");assert.equal(crop.left,"-50%");assert.equal(crop.top,"-50%");assert.equal(crop.ratio,1);
 const asset=CollectionArt.assets["tool-lab-mass"],sha=asset.gitSha;
 try{asset.gitSha="unreviewed";assert.equal(CollectionArt.observation("tool-lab-mass").length,0);}finally{asset.gitSha=sha;}
});
test("image dialog actions: select a region, return to full, reopen, invalid action, no storage mutation",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),snap=()=>JSON.stringify([...mem.entries()]);
 const before=snap();click("art-open",{id:"tool-lab-mass"});assert.ok(el("artModal").open);assert.ok(el("artModalControls").innerHTML.includes("計量皿"));
 click("art-view",{id:"pan"});assert.ok(el("artModalObservation").textContent.includes("計量皿"));assert.notEqual(el("artModalImage").style.left,"");
 click("art-view",{id:"zoom200"});assert.equal(el("artModalStage").style.width,"200%");assert.equal(el("artModalImage").style.left,"");
 click("art-view",{id:"all"});assert.equal(el("artModalStage").style.width,"100%");
 const text=el("artModalObservation").textContent;click("art-view",{id:"unknown"});assert.equal(el("artModalObservation").textContent,text);
 click("art-close");assert.ok(!el("artModal").open);click("art-view",{id:"pan"});assert.equal(el("artModalObservation").textContent,text);
 click("art-open",{id:"archive-mission-liquid"});assert.ok(el("artModalControls").innerHTML.includes("2倍"));assert.ok(!el("artModalControls").innerHTML.includes("計量皿"));assert.equal(el("artModalStage").style.width,"100%");
 assert.equal(snap(),before);
});
