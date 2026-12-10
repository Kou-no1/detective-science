const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path"),{verifyOriginals,pngDimensions}=require("../scripts/verify-atlas-originals.cjs");
const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const digest=b=>crypto.createHash("sha256").update(b).digest("hex");
// Synthetic PNG header fixture for header-only checks, not a real production image.
function header(w,h){const b=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.writeUInt32BE(13,8);b.write("IHDR",12);b.writeUInt32BE(w,16);b.writeUInt32BE(h,20);return b;}
const bytes=header(1536,1024),sha=digest(bytes),a={id:"fixture",genId:"test",sourceSha256:sha,sourceWidth:1536,sourceHeight:1024,cropPixels:[1,1,101,201],width:100,height:200},r={version:1,assets:[a]};
test("original verification checks fingerprints, dimensions, crop bounds and deduplicates originals",()=>{
 assert.deepEqual(pngDimensions(bytes),[1536,1024]);
 assert.equal(verifyOriginals([r],[["a.png",bytes],["copy.png",bytes]]).verifiedOriginals,1);
 assert.equal(verifyOriginals([{...r,assets:[a,{...a,id:"other"}]}],[["a.png",bytes]]).linkedCandidateImages,2);
 assert.throws(()=>verifyOriginals([r],[["a.png",header(100,200)]]),/Missing matching original/);
 assert.throws(()=>verifyOriginals([{...r,assets:[{...a,sourceWidth:1500}]}],[["a.png",bytes]]),/dimensions differ/);
 assert.throws(()=>verifyOriginals([{...r,assets:[{...a,cropPixels:[0,0,1600,1024]}]}],[["a.png",bytes]]),/Invalid crop/);
 assert.throws(()=>verifyOriginals([{...r,assets:[a,{...a,id:"other",genId:"different"}]}],[["a.png",bytes]]),/Inconsistent source/);
 assert.throws(()=>verifyOriginals([{...r,source:{sha256:"wrong"},assets:[a]}],[["a.png",bytes]]),/Source metadata mismatch/);
 assert.throws(()=>pngDimensions(Buffer.alloc(33)),/Invalid PNG header/);
});
test("v3 production ledger covers four themes, twelve candidates, thirty-six points, six originals",()=>{
 const batch=read("docs/atlas-candidate-batch-20261210-v3.json"),records=batch.records.map(read),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,4);assert.equal(all.length,12);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),36);
 assert.equal(new Set(all.map(a=>a.sourceSha256)).size,6);assert.ok(records.every(r=>r.review==="pending"&&!r.registered));assert.ok(all.every(a=>a.review==="pending"));
 assert.equal(batch.assets,all.length);assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
 const q=read("docs/atlas-production-queue.json");for(const r of records)assert.equal(q.cards.find(c=>c.cardId===r.cardId)?.status,"generated_candidate");
});
