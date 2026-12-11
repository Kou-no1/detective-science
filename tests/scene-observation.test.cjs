const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionArt:C,FieldArt:F}=new Function("return "+pre+"\nreturn {Collection,CollectionArt,FieldArt};\n})();")();
test("all eleven scene images expose three hash-bound observed regions",()=>{
 const assets={...F.scenes,...F.extras},seen=new Set();
 for(const [scene,a] of Object.entries(assets)){
  const matches=Collection.cards.flatMap(c=>C.gallery(c.id).filter(x=>x.art.path===a.path).map(x=>[c.id,x.key]));
  assert.ok(matches.length,"no gallery "+scene);
  for(const [id,source] of matches){const points=C.observation(id,source);assert.equal(points.length,3,scene);
   for(const [key,label,rect,why] of points){assert.ok(label&&why&&C.cropStyle(rect));assert.ok(C.observationView(id,key,source)?.text.includes(why));seen.add(scene+"/"+key);}
  }
 }
 assert.equal(seen.size,33);
 const a=F.extras["field-lens"],original=a.gitSha;try{a.gitSha="unreviewed";assert.equal(C.observation("knowledge-g7_06").length,0);}finally{a.gitSha=original;}
});
