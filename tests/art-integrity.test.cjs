const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {audit,verifyAsset,cacheUrls}=require("../scripts/check-art.cjs");
const root=path.resolve(__dirname,"..");
test("every registered image exists, has correct hashes and dimensions, and is cached",()=>{
 const result=audit(root);
 assert.ok(result.field>=11);
 assert.ok(result.collection>=4);
 assert.equal(result.total,result.field+result.collection+result.atlas);
});
test("reject altered bytes, mismatched dimensions, and unversioned paths",()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(root,"field-art-manifest.json"),"utf8")),id="field-magnet",a=manifest[id];
 const b=fs.readFileSync(path.join(root,"assets","field",id+".webp"));
 assert.equal(verifyAsset(id,a,"field",b).bytes,a.bytes);
 const altered=Buffer.from(b);altered[altered.length-1]^=1;
 assert.throws(()=>verifyAsset(id,a,"field",altered),/Git blob mismatch/);
 assert.throws(()=>verifyAsset(id,{...a,width:a.width+1},"field",b),/dimension mismatch/);
 assert.throws(()=>verifyAsset(id,{...a,path:a.path.split("?")[0]},"field",b),/invalid URL/);
 assert.throws(()=>verifyAsset(id,{...a,sha256:crypto.createHash("sha256").update("bad").digest("hex")},"field",b),/SHA-256 mismatch/);
});
test("reject duplicate cache URLs",()=>{
 assert.throws(()=>cacheUrls('const assets=["./x","./x"];'),/duplicate/);
});
