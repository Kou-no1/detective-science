const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs");
const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),out=build(true);
const u=read("data/grade5.json").find(u=>u.id==="g5_09");
const signature=c=>({nodeId:c.nodeId,diff:c.diff,clues:c.clues.map(q=>[q.id,q.real]),hypotheses:c.hypotheses.map(q=>[q.id,q.correct]),correctClues:c.correctClues,linkerOptions:c.linkerOptions.map(q=>q.correct)});
test("all six electromagnet case identities and scoring flags are preserved",()=>{
 assert.deepEqual(u.cases.map(signature),[{"nodeId":"n1","diff":1,"clues":[["c1",true],["c2",true],["c3",true],["c4",false]],"hypotheses":[["h1",false],["h2",true],["h3",false]],"correctClues":["c1","c2","c3"],"linkerOptions":[true,false,false]},{"nodeId":"n2","diff":2,"clues":[["c1",true],["c2",true],["c4",true],["c3",true],["c5",false]],"hypotheses":[["h1",false],["h2",true],["h3",false]],"correctClues":["c1","c2","c3","c4"],"linkerOptions":[true,false,false]},{"nodeId":"n1","diff":2,"clues":[["c3",true],["c4",false],["c2",true],["c1",true]],"hypotheses":[["h1",true],["h2",false],["h3",false]],"correctClues":["c1","c2","c3"],"linkerOptions":[true,false,false]},{"nodeId":"n1","diff":3,"clues":[["c2",true],["c4",true],["c1",true],["c5",false],["c3",true]],"hypotheses":[["h1",false],["h2",true],["h3",false]],"correctClues":["c1","c2","c3","c4"],"linkerOptions":[true,false,false]},{"nodeId":"n2","diff":1,"clues":[["c1",true],["c2",true],["c3",true],["c4",false]],"hypotheses":[["h1",true],["h2",false],["h3",false]],"correctClues":["c1","c2","c3"],"linkerOptions":[true,false,false]},{"nodeId":"n2","diff":3,"clues":[["c3",true],["c1",true],["c5",false],["c4",true],["c2",true]],"hypotheses":[["h1",false],["h2",true],["h3",false]],"correctClues":["c1","c2","c3","c4"],"linkerOptions":[true,false,false]}]);
 assert.equal(u.cases.length,6);
 for(const c of u.cases)assert.match(c.story,/学習用の架空データ/);
 const by=(node,diff)=>u.cases.find(c=>c.nodeId===node&&c.diff===diff);
 assert.match(by("n1",1).explanation,/磁化が少し残る/);
 assert.match(by("n2",1).explanation,/電流を測ってそろえる/);
 assert.match(by("n2",2).explanation,/磁界や力の大きさそのものではない/);
 assert.match(by("n2",3).explanation,/最も効率的な設計とは断定できない/);
 assert.ok(by("n1",3).story.includes("同じ極が向かい合う"));
});
test("v10 candidate ledger includes eleven themes, 33 pending assets and 110 observation proposals",()=>{
 const batch=read("docs/atlas-candidate-batch-20261210-v10.json"),records=batch.records.map(read),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,11);assert.equal(all.length,33);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),110);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,13);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>!r.registered));assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
 const record=records.find(r=>r.cardId==="knowledge-g5_09");assert.equal(record.assets.length,3);assert.ok(record.reviewNotes.some(n=>n.includes("配線図には使わない")));
});
