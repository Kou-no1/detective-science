const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs"),{plan}=require("../scripts/install-atlas-art.cjs"),{checkCandidate}=require("../scripts/check-atlas-candidate.cjs");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const A=new Function("return "+pre+"\nreturn CollectionArt;\n})();")(),id="candidate-fixture",source=A.assets["tool-lab-mass"],bytes=fs.readFileSync(path.join(root,"assets/collection/tool-lab-mass.webp"));
const a={...source,kind:"overview",label:"TEST ONLY",caption:"test",origin:"gpt-images",review:"pending",path:"./assets/atlas/"+id+".webp?v="+source.gitSha.slice(0,12)};
const pack={version:1,assets:{[id]:a},links:{"knowledge-g3_05":[id]}};
test("pending candidate checks bytes without registering or granting approval",()=>{
 const before=JSON.stringify(pack),r=checkCandidate(pack,read,()=>bytes);
 assert.equal(r.verifiedFiles,1);assert.equal(r.linkedCards,1);assert.equal(r.approvedForRegistration,false);assert.deepEqual(r.reviewPending,[id]);assert.equal(JSON.stringify(pack),before);
 assert.throws(()=>plan(pack,read,()=>bytes),/Invalid reviewed asset metadata/);
 assert.throws(()=>checkCandidate(pack,read,()=>Buffer.from("invalid")));
 assert.throws(()=>checkCandidate({...pack,assets:{[id]:{...a,review:"unknown"}}},read,()=>bytes),/Invalid review status/);
 assert.equal(checkCandidate({...pack,assets:{[id]:{...a,review:"reviewed"}}},read,()=>bytes).approvedForRegistration,true);
});
test("real production record is tracked as pending, not as registered images",()=>{
 const record=JSON.parse(read("docs/atlas-candidate-g3-05.json")),queue=JSON.parse(read("docs/atlas-production-queue.json"));
 assert.equal(record.assets.length,3);assert.equal(record.registered,false);assert.equal(record.assets.reduce((n,a)=>n+a.observationPoints,0),8);
 assert.equal(queue.cards.find(c=>c.cardId===record.cardId).status,"generated_candidate");
 for(const a of record.assets){assert.equal(a.review,"pending");assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.match(a.gitSha,/^[a-f0-9]{40}$/);}
});
