const test=require("node:test"),assert=require("node:assert/strict");
const {inventory}=require("../scripts/release-inventory.cjs");
test("release inventory agrees with content, skill and asset registries",()=>{
 const a=inventory();
 assert.equal(a.coverage.cases,267);assert.equal(a.coverage.units,64);assert.equal(a.simulations.length,32);assert.equal(a.inquiries.length,32);assert.equal(a.crossCases.length,9);assert.equal(a.guides.length,30);
 assert.equal(a.skills.reduce((n,x)=>n+x.total,0),31);
 assert.ok(a.images.guideIllustrated>=4);assert.ok(a.images.simulationIllustrated>=14);assert.equal(a.images.crossIllustrated,9);
 assert.equal(new Set(a.assets.map(x=>x.path)).size,a.assets.length);
 assert.ok(a.assets.every(x=>x.path.startsWith("./assets/")&&x.width>0&&x.height>0));
});

test("release inventory covers finder, themes, optional material links and cache version",()=>{
 const a=inventory();assert.equal(a.finder.total,415);assert.equal(a.themes.length,8);assert.equal(a.themes.reduce((n,t)=>n+t.models,0),32);assert.equal(a.materialOffers.total,3);assert.equal(a.materialOffers.published,0);assert.equal(a.release.version,"0.71.0");assert.match(a.release.cache,/^[a-f0-9]{8}$/);
});
