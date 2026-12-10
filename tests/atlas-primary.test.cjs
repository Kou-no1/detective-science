const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs"),{plan}=require("../scripts/install-atlas-art.cjs");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const runtime=code=>new Function("return "+code+"\nreturn {Collection,CollectionArt,CollectionViews,Academy,Catalog,UNITS,PACKS};\n})();")(),r=runtime(pre),C=r.CollectionArt;
const a=C.assets["tool-lab-mass"],bytes=fs.readFileSync(path.join(root,"assets/collection/tool-lab-mass.webp"));
function fixture(id,kind,points){return {...a,kind,label:"TEST ONLY "+id,caption:"test fixture only",origin:"gpt-images",review:"reviewed",path:"./assets/atlas/"+id+".webp?v="+a.gitSha.slice(0,12),...(points?{points}:{})};}
function proposed(p,reader=read){return plan(p,reader,()=>bytes);}
function rebuilt(p){return runtime(pre.replace(read("src/collection-art.js").trim(),()=>p.pending.get("src/collection-art.js").trim()));}
test("formerly text-only cards get a stable first overview and independent detail views",()=>{
 const target=r.Collection.cards.find(c=>!C.get(c.id))?.id||"knowledge-g3_02",overview="fixture-cover",detail="fixture-macro",points=[["part","TEST PART",[.1,.2,.3,.4],"TEST explanation"]];
 const pack={version:1,assets:{[overview]:fixture(overview,"overview"),[detail]:fixture(detail,"detail",points)},links:{[target]:[detail,overview]}};
 if(!C.get(target))assert.throws(()=>proposed({version:1,assets:{[detail]:pack.assets[detail]},links:{[target]:[detail]}}),/atlas link/);
 const result=proposed(pack),q=rebuilt(result),n=q.CollectionArt;
 if(!C.get(target)){assert.equal(n.get(target).path,pack.assets[overview].path);assert.equal(n.galleryItem(target,"atlas-"+overview).key,"primary");assert.equal(n.coverage(q.Collection.cards).illustrated,C.coverage(r.Collection.cards).illustrated+1);}
 else assert.equal(n.get(target).path,C.get(target).path);
 assert.equal(n.gallery(target).filter(x=>x.art.path===pack.assets[overview].path).length,1);
 assert.ok(n.gallery(target).some(x=>x.art.path===pack.assets[detail].path));
 assert.ok(n.observationView(target,"part","atlas-"+detail).text.includes("TEST explanation"));
 assert.ok(n.preview(target,"detail").includes(n.get(target).path));assert.ok(result.pending.get("sw.js").includes(pack.assets[detail].path));
 assert.equal(n.get("tool-lab-mass").path,C.get("tool-lab-mass").path);
 const stats=q.Collection.stats({solved:new Set()},q.Academy.initial(),q.Catalog.create(q.UNITS,q.PACKS)),card=stats.items.find(c=>c.id===target);
 assert.ok(q.CollectionViews.cards([card],new Set()).includes(n.get(target).path));
 assert.equal(q.Collection.filter([card],{kind:"all",state:"all",category:"all",grade:"all",image:"yes"},new Set()).length,1);
 assert.ok(q.CollectionViews.detail(card,new Set()).includes(n.get(target).path));
 assert.ok(q.CollectionViews.compare([card,stats.items.find(c=>c.id==="tool-lab-mass")]).includes(n.get(target).path));
 const later="fixture-later-cover",again=proposed({version:1,assets:{[later]:fixture(later,"overview")},links:{[target]:[later]}},p=>result.pending.get(p)??read(p));
 const n2=rebuilt(again).CollectionArt;assert.equal(n2.get(target).path,n.get(target).path);
 assert.ok(n2.gallery(target).some(x=>x.art.path===fixture(later,"overview").path));
 assert.deepEqual(n2.validateGallery(q.Collection.cards),[]);
 const changed={...pack.assets[detail],points:[["part","TEST PART",[.1,.2,.3,.4],"changed explanation"]]};
 assert.throws(()=>proposed({version:1,assets:{[detail]:changed},links:{[target]:[detail]}},p=>result.pending.get(p)??read(p)),/overwrite different atlas asset/);
});
test("invalid points and unknown primary links are rejected",()=>{
 for(const points of [[],[["all","part",[0,0,.5,.5],"why"]],[["p","part",[.9,.9,.3,.3],"why"]],[["p","part",[0,0,.5,.5],""]],[["p","part",[0,0,.5,.5],"why"],["p","other",[0,0,.5,.5],"why"]]])assert.equal(C.atlasMetadataOK("fixture",fixture("fixture","overview",points)),false);
 assert.equal(C.atlasMetadataOK("fixture",fixture("fixture","overview",[["part","part",[0,0,.5,.5],"why"]])),true);
 assert.throws(()=>proposed({version:1,assets:{fixture:fixture("fixture","overview")},links:JSON.parse('{"__proto__":["fixture"]}')}),/Invalid pack links/);
});
test("production queue covers all initially missing cards and all 77 can gain covers in one test-only plan",()=>{
 const queue=JSON.parse(read("docs/atlas-production-queue.json")),ids=new Set(),assetIds=new Set();
 assert.equal(queue.cards.length,54);
 for(const c of queue.cards){assert.ok(r.Collection.get(c.cardId));assert.ok(!ids.has(c.cardId));ids.add(c.cardId);assert.equal(c.assets.length,3);assert.equal(c.assets[0].kind,"overview");for(const a of c.assets){assert.ok(a.brief&&!assetIds.has(a.id));assetIds.add(a.id);}}
 assert.equal(assetIds.size,162);
 const missing=r.Collection.cards.filter(c=>!C.get(c.id));for(const card of missing)assert.ok(ids.has(card.id));
 if(missing.length){const assets={},links={};for(const c of missing){const key="fixture-"+c.id.replaceAll("_","-");assets[key]=fixture(key,"overview");links[c.id]=[key];}
 const p=proposed({version:1,assets,links}),next=rebuilt(p);
 assert.equal(next.CollectionArt.coverage(next.Collection.cards).illustrated,77);
 assert.equal(next.CollectionArt.atlasStats(next.Collection.cards).missing,0);
 assert.equal(next.CollectionArt.legacyCoverage(next.Collection.cards).illustrated,C.legacyCoverage(r.Collection.cards).illustrated);
 for(const c of missing){assert.ok(next.CollectionArt.preview(c.id));assert.ok(p.pending.get("sw.js").includes(assets[links[c.id][0]].path));}
 }
});
