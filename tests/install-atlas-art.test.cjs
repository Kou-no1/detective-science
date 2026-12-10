const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{plan,install}=require("../scripts/install-atlas-art.cjs"),{build}=require("../scripts/build.cjs");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const C=new Function("return "+pre+"\nreturn CollectionArt;\n})();")();
const id="test-fixture-detail",a=C.assets["tool-lab-mass"],bytes=fs.readFileSync(path.join(root,"assets/collection/tool-lab-mass.webp"));
const fixture={...a,kind:"detail",label:"TEST ONLY",caption:"test fixture",origin:"gpt-images",review:"reviewed",path:"./assets/atlas/"+id+".webp?v="+a.gitSha.slice(0,12)};
const pack={version:1,assets:{[id]:fixture},links:{"tool-lab-mass":[id]}};
test("installer plans actual bytes, generated HTML and offline URL without changing repo",()=>{
 const result=plan(pack,read,name=>{assert.equal(name,id+".webp");return bytes;});
 assert.equal(result.registered,1);assert.equal(result.cards,1);
 assert.ok(result.pending.get("index.html").includes(fixture.path));assert.ok(result.pending.get("sw.js").includes(fixture.path));
 assert.ok(!read("src/collection-art.js").includes(fixture.path));assert.deepEqual(result.images.get("assets/atlas/"+id+".webp"),bytes);
});
test("installer rejects invalid metadata, bytes, missing link and unknown card",()=>{
 assert.throws(()=>plan({...pack,assets:{[id]:{...fixture,review:"pending"}}},read,()=>bytes));
 assert.throws(()=>plan(pack,read,()=>Buffer.from("invalid")));
 assert.throws(()=>plan({...pack,links:{}},read,()=>bytes));
 assert.throws(()=>plan({...pack,links:{"unknown":[id]}},read,()=>bytes));
 assert.throws(()=>plan({...pack,links:{"tool-lab-mass":[id,id]}},read,()=>bytes));
});
