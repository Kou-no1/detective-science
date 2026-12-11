const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=vm.runInNewContext(pre+"\nreturn {Collection,CollectionArt,CollectionViews,Field,FieldArt,Catalog,Academy,UNITS,PACKS};\n})();");
test("related field references preserve the 77-card archive and existing artwork",()=>{
 const {Collection:C,CollectionArt:A,CollectionViews:V,Field:F,FieldArt:FA,Catalog,Academy,UNITS,PACKS}=r;
 const stats=C.stats({solved:new Set()},Academy.initial(),Catalog.create(UNITS,PACKS));
 const refs={"knowledge-g3_01":"field-magnet","knowledge-g5_02":"field-seed","knowledge-g4_01":"field-air-water","knowledge-g7_06":"field-lens","knowledge-g8_01":"field-current","knowledge-g9_05":"field-buoyancy","knowledge-g6_10":"mission-liquid","knowledge-g6_04":"mission-pond","knowledge-g5_06":"mission-river","knowledge-g6_06":"mission-fossil","knowledge-g6_05":"mission-moon"};
 assert.equal(stats.total,77);assert.equal(F.allIds.length,11);
 assert.equal(A.validate(C.cards).length,0);
 const coverage=A.legacyCoverage(C.cards);
 const expanded=Object.hasOwn(A.assets,"tool-lab-lever");assert.equal(coverage.illustrated,expanded?29:23);assert.equal(coverage.fieldReferences,9);assert.equal(coverage.references,expanded?16:14);
 for(const [id,ref] of Object.entries(refs)){
  const card=stats.items.find(x=>x.id===id),a=A.get(id);
  assert.equal(A.relatedField(id),ref);assert.ok(F.get(ref));assert.ok(card);
  assert.ok(V.detail(card,new Set()).includes('data-action="field-open" data-id="'+ref+'"'));
  assert.ok(V.cards([card],new Set()).includes(a.path));assert.ok(out.sw.includes(a.path));
  if(!Object.hasOwn(A.aliases,id)){
   assert.equal(a.kind,"field-reference");assert.equal(a.path,FA.get(ref).path);
   assert.ok(V.compare([card,stats.items.find(x=>x.id!==id)]).includes(a.path));
  }
 }
 assert.equal(A.get("knowledge-g5_02").kind,"reference");assert.equal(A.get("knowledge-g6_10").kind,"reference");
 for(const c of C.cards)if(!Object.hasOwn(refs,c.id))assert.equal(A.relatedField(c.id),null);
 assert.equal(A.get("__proto__"),null);assert.equal(A.relatedField("__proto__"),null);
});
