const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,V,C,CV,I,IV,D,L,Cat,UN,PA}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews,C:CrossMissions,CV:CrossViews,I:Inquiry,IV:InquiryViews,D:LearningDesk,L:LearningLinks,Cat:Catalog,UN:UNITS,PA:PACKS};\n})();");
test("unified branch retains desk, assessment, inquiry scaffolds and links",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem(k,v){mem.set(k,v)}};
 assert.deepEqual(Array.from(D.summarize(store).groups,x=>x.total),[32,9,32]);
 assert.ok(D.teacher(5).includes("全9事件"));
 assert.equal(L.create(Cat.create(UN,PA)).validate().length,0);
 assert.ok(CV.view(C.create(C.get("cross-crystal")),store).includes("事件URLを共有"));
 assert.ok(IV.view(I.load(store,"sim-dissolve"),store).includes("教材URLを共有"));
 assert.equal(typeof IV.writingGuide,"function");
 assert.ok(V.assessmentSheet(S.get("sim-dissolve"),"simulation").includes("data-assessment-page"));
 assert.equal(mem.size,0);
});
