const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionArt,FieldArt}=new Function("return "+pre+"\nreturn {Collection,CollectionArt,FieldArt};\n})();")();
const C=CollectionArt;
test("all registered gallery sources are distinct real registry assets; pending assets never show",()=>{
 const covered=Collection.cards.filter(c=>C.getLegacy(c.id)&&C.gallery(c.id).filter(x=>!x.key.startsWith("atlas-")).length>1);
 assert.equal(covered.length,C.assets["tool-lab-air"]?9:5);
 for(const id of ["knowledge-g5_02","knowledge-g6_10","tool-lab-germination","tool-lab-litmus","archive-mission-liquid"]){
  const items=C.gallery(id).filter(x=>!x.key.startsWith("atlas-"));assert.equal(items.length,2);assert.equal(items[0].key,"primary");assert.notEqual(items[0].art.path,items[1].art.path);
  const alt=items[1];assert.ok(C.galleryControls(id,alt.key).includes('data-id="'+alt.key+'" aria-pressed="true"'));assert.ok(C.galleryControls(id).includes(alt.art.width+" × "+alt.art.height));
  for(const item of items){assert.ok(C.observationView(id,"all",item.key));assert.ok(C.observationView(id,"zoom200",item.key));}
 }
 assert.equal(C.galleryItem("knowledge-g5_02","constructor"),null);
 assert.deepEqual(C.gallery("__proto__"),[]);
 assert.equal(C.gallery("knowledge-g3_01").filter(x=>!x.key.startsWith("atlas-")).length,C.assets["tool-lab-magnet"]?2:1);
 assert.equal(C.observation("knowledge-g5_02").length,3);
 assert.equal(C.observation("knowledge-g5_02","field-field-seed").length,3);
 assert.equal(C.observationView("knowledge-g5_02","root","field-field-seed"),null);
 assert.equal(C.observation("archive-mission-liquid","instrument-tool-lab-litmus").length,3);
 assert.deepEqual(C.validateGallery(Collection.cards),[]);
});
test("future art metadata refuses unknown/unreviewed/missing links and supports typed high-resolution entries",()=>{
 // Test fixture only. No file is registered and no fake image appears in the app.
 const id="sample-cutaway",sha="a".repeat(40),fixture={kind:"cutaway",label:"内部",alt:"test",caption:"test",gitSha:sha,path:"./assets/atlas/"+id+".webp?v="+sha.slice(0,12),sha256:"b".repeat(64),bytes:123,width:2048,height:1536,genId:"test",origin:"gpt-images",review:"reviewed"};
 assert.ok(C.atlasMetadataOK(id,fixture));
 for(const a of [{...fixture,kind:"unknown"},{...fixture,review:"pending"},{...fixture,path:"https://example.test/a.webp"},{...fixture,width:0},{...fixture,genId:""}])assert.equal(C.atlasMetadataOK(id,a),false);
 assert.deepEqual(C.validateGallery(Collection.cards,{[id]:fixture},{"tool-lab-mass":[id]}),[]);
 assert.ok(C.validateGallery(Collection.cards,{[id]:fixture},{}).length);
 assert.ok(C.validateGallery(Collection.cards,{[id]:fixture},{"unknown":[id]}).length);
 assert.ok(C.validateGallery(Collection.cards,{[id]:fixture},{"tool-lab-mass":["missing"]}).length);
 assert.ok(C.validateGallery(Collection.cards,{[id]:fixture},{"tool-lab-mass":[id,id]}).length);
 assert.deepEqual(C.validateGallery(Collection.cards),[]);
});
test("dialog source switch resets crop and zoom, retains related notes and does not mutate storage",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",style:{},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),before=JSON.stringify([...mem.entries()]);
 click("art-open",{id:"knowledge-g5_02"});assert.ok(el("artModal").open);assert.ok(el("artModalControls").innerHTML.includes("出始めた根"));
 click("art-view",{id:"root"});assert.notEqual(el("artModalImage").style.left,"");
 click("art-source",{id:"field-field-seed"});assert.equal(el("artModalImage").src,FieldArt.get("field-seed").path);assert.equal(el("artModalImage").style.left,"");assert.equal(el("artModalStage").style.width,"100%");assert.ok(!el("artModalControls").innerHTML.includes("出始めた根"));
 click("art-view",{id:"zoom200"});assert.equal(el("artModalStage").style.width,"200%");
 click("art-source",{id:"unknown"});assert.equal(el("artModalStage").style.width,"200%");
 events.error({target:{id:"artModalImage"}}); // failure leaves the source switch available
 assert.ok(el("artModalStatus").textContent.includes("表示できません"));
 click("art-source",{id:"primary"});assert.equal(el("artModalImage").src,C.get("knowledge-g5_02").path);assert.equal(el("artModalImage").hidden,false);assert.equal(el("artModalStatus").textContent,"");assert.ok(el("artModalControls").innerHTML.includes("出始めた根"));
 click("art-close");click("art-open",{id:"tool-lab-mass"});assert.equal(el("artModalControls").innerHTML.includes("data-action=\"art-source\""),C.gallery("tool-lab-mass").length>1);
 assert.equal(JSON.stringify([...mem.entries()]),before);
});
