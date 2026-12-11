const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const {build}=require("../scripts/build.cjs"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=vm.runInNewContext(pre+"\nreturn {UNITS,PACKS,Catalog,AcademyViews,CollectionArt,Simulations,SimulationViews};\n})();");
test("all normal case worksheets use only registered unit images, with safe labels and no answer leakage",()=>{
 let illustrated=0;
 for(const item of r.Catalog.create(r.UNITS,r.PACKS).all()){
  const image=r.CollectionArt.get("knowledge-"+item.unit.id),pupil=r.AcademyViews.worksheet(item,false),teacher=r.AcademyViews.worksheet(item,true);
  assert.equal(pupil.includes('class="worksheet-visual"'),!!image,item.id);
  assert.ok(!pupil.includes('class="teacher-answer"'),item.id);
  assert.ok(teacher.includes('class="teacher-answer"'),item.id);
  if(image){illustrated++;assert.ok(pupil.includes(image.path)&&teacher.includes(image.path));assert.ok(pupil.includes("事件の証拠や実測値ではありません"));assert.ok(pupil.includes('data-art-image="true"'));}
 }
 assert.ok(illustrated>0&&illustrated<267);
});
test("all simulation sheets preserve numerical records and use available registered art only",()=>{
 let illustrated=0;
 for(const m of r.Simulations.definitions){
  const ids=[...r.Simulations.unitsFor(m.id).map(id=>"knowledge-"+id),...(m.lab?["tool-"+m.lab]:[])],image=ids.map(id=>r.CollectionArt.get(id)).find(Boolean);
  const s=r.SimulationViews.researchWorksheet(m,false),t=r.SimulationViews.researchWorksheet(m,true);
  assert.equal(s.includes('class="worksheet-visual"'),!!image,m.id);
  assert.ok(!s.includes('class="teacher-answer research-answer"'));
  assert.ok(t.includes('class="teacher-answer research-answer"'));
  assert.ok(s.includes("計算モデル値"));
  if(image){illustrated++;assert.ok(s.includes(image.path));}
 }
 assert.ok(illustrated>0);
});
test("support pages are linked from headquarters, included in offline cache, and do not use network or storage APIs",()=>{
 const read=f=>fs.readFileSync(path.resolve(__dirname,"..",f),"utf8");
 for(const f of ["docs/user-guide.html","docs/research-planner.html"]){
  assert.ok(out.html.includes('href="./'+f+'"'));
  assert.ok(out.sw.includes('"./'+f+'"'));
  const content=read(f);
  assert.ok(content.includes('href="../index.html"'));
  assert.ok(!/(localStorage|sessionStorage|fetch\(|XMLHttpRequest)/.test(content));
 }
});
