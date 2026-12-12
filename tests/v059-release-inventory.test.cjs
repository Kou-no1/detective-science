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
