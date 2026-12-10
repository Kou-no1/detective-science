const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path"),{migrate,inspect}=require("../scripts/migrate-atlas-review.cjs");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex"),raw=p=>Buffer.from(JSON.stringify(p));
const a={sha256:"a".repeat(64),review:"pending",label:"葉",points:[["part","部位",[.1,.1,.5,.5],"説明"]]},b={...a,sha256:"b".repeat(64),label:"根"},old={version:1,assets:{first:a,second:b},links:{card_one:["first"],card_two:["second"]}},oldRaw=raw(old);
const d=x=>({sha256:x.sha256,decision:"approved",checks:{scientific:true,annotations:true,safety:true,readability:true},note:"TEST evidence"});
const review={version:1,manifestSha256:sha(oldRaw),reviewer:"TEST",reviewedAt:"2026-12-10",decisions:{first:d(a),second:d(b)}};
test("unchanged metadata and links carry to a new draft, additions start on hold",()=>{
 const next={...old,assets:{...old.assets,third:{...a,sha256:"c".repeat(64)}},links:{...old.links,card_three:["third"]}},nextRaw=raw(next),before=JSON.stringify(review),r=migrate(oldRaw,nextRaw,review);
 assert.equal(r.draft.kind,"draft");assert.equal(r.draft.manifestSha256,sha(nextRaw));assert.deepEqual(r.report.carried,["first","second"]);assert.deepEqual(r.report.added,["third"]);assert.equal(r.draft.decisions.third.decision,"hold");assert.equal(r.draft.decisions.first.note,"TEST evidence");assert.equal(JSON.stringify(review),before);
});
test("changed caption, points, image hash or card relation resets decision even when pixels unchanged",()=>{
 for(const change of [{...a,label:"変更"},{...a,points:[["part","部位",[.1,.1,.5,.5],"異なる説明"]]},{...a,sha256:"d".repeat(64)}]){
  const r=migrate(oldRaw,raw({...old,assets:{first:change,second:b}}),review);assert.deepEqual(r.report.changed,["first"]);assert.equal(r.draft.decisions.first.decision,"hold");assert.equal(r.draft.decisions.first.note,"");assert.equal(r.draft.decisions.first.checks.scientific,false);
 }
 const moved=migrate(oldRaw,raw({...old,links:{card_one:["second"],card_two:["first"]}}),review);assert.deepEqual(moved.report.changed,["first","second"]);
 const dropped=migrate(oldRaw,raw({version:1,assets:{first:a},links:{card_one:["first"]}}),review);assert.deepEqual(dropped.report.removed,["second"]);assert.equal(Object.hasOwn(dropped.draft.decisions,"second"),false);
});
test("exact old manifest, complete valid decisions and linked assets required",()=>{
 assert.throws(()=>migrate(Buffer.concat([oldRaw,Buffer.from(" ")]),oldRaw,review),/同じ素材/);
 assert.throws(()=>migrate(oldRaw,oldRaw,{...review,decisions:{first:d(a)}}),/同じ素材/);
 assert.throws(()=>migrate(oldRaw,oldRaw,{...review,decisions:{...review.decisions,first:{...d(a),sha256:"wrong"}}}),/画像の照合/);
 assert.throws(()=>inspect(raw({...old,links:{card_one:["first"]}})),/Unlinked asset/);
 assert.throws(()=>inspect(raw({...old,links:{card_one:["first","missing"]}})),/Invalid card links/);
});
test("v6 production ledger adds three leaf candidates, eleven points, no formal registration",()=>{
 const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),batch=read("docs/atlas-candidate-batch-20261210-v6.json"),records=batch.records.map(read),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,7);assert.equal(all.length,21);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),67);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,9);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>!r.registered));assert.equal(batch.assets,21);assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
});
