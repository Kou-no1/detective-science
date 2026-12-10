const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),{registryPlan,ids,newAliases}=require("../scripts/install-collection-art.cjs");
const repo=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(repo,p),"utf8"),expected=JSON.parse(read("collection-art-pack-v024.json"));
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const runtime=code=>vm.runInNewContext(code+"\nreturn {Collection,CollectionArt,CollectionViews,Field,Academy,AcademyViews,Catalog,UNITS,PACKS};\n})();");
test("pending image pack plan registers exactly four verified assets and two related cards",()=>{
 const old=runtime(pre),source=read("src/collection-art.js"),sw=read("src/sw.template.js");
 const plan=registryPlan(source,sw,old.CollectionArt,expected),next=runtime(pre.replace(source.trim(),plan.art.trim()));
 assert.equal(next.CollectionArt.validate(next.Collection.cards).length,0);
 assert.equal(next.CollectionArt.legacyCoverage(next.Collection.cards).illustrated,29);
 assert.equal(next.CollectionArt.legacyCoverage(next.Collection.cards).dedicated,8);
 assert.equal(next.CollectionArt.legacyCoverage(next.Collection.cards).fieldReferences,9);
 assert.equal(next.Collection.cards.length,77);assert.equal(next.Field.allIds.length,11);
 assert.equal(next.Catalog.create(next.UNITS,next.PACKS).all().length,267);
 const cat=next.Catalog.create(next.UNITS,next.PACKS),stats=next.Collection.stats({solved:new Set()},next.Academy.initial(),cat);
 for(const id of ids){const a=next.CollectionArt.get(id);assert.equal(a.path,expected[id].path);assert.ok(plan.cache.includes(a.path));const card=stats.items.find(c=>c.id===id);assert.ok(next.CollectionViews.detail(card,new Set()).includes(a.path));assert.ok(next.CollectionViews.cards([card],new Set()).includes(a.path));assert.ok(next.AcademyViews.lab(next.Academy.startLab(card.ref)).includes(a.path));}
 for(const [id,ref] of Object.entries(newAliases))assert.equal(next.CollectionArt.get(id).sourceId,ref);
 const again=registryPlan(plan.art,plan.cache,next.CollectionArt,expected);assert.equal(again.art,plan.art);assert.equal(again.cache,plan.cache);
 for(const id of Object.keys(old.CollectionArt.fieldRefs))assert.equal(next.CollectionArt.relatedField(id),old.CollectionArt.relatedField(id));
 assert.throws(()=>registryPlan(source,sw,{assets:{...old.CollectionArt.assets,[ids[0]]:{path:"wrong"}},aliases:old.CollectionArt.aliases},expected),/different image/);
});
