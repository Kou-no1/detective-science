const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path"),{build}=require("../scripts/build.cjs"),{attachReviewControls,checks}=require("../scripts/atlas-review-decisions.cjs"),{selectReviewed,validDate}=require("../scripts/select-atlas-reviewed.cjs");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),A=new Function("return "+pre+"\nreturn CollectionArt;\n})();")();
const bytes=fs.readFileSync(path.join(root,"assets/collection/tool-lab-mass.webp")),source=A.assets["tool-lab-mass"];
function asset(id,kind){return {...source,kind,label:"TEST "+id,caption:"TEST ONLY",origin:"gpt-images",review:"pending",path:"./assets/atlas/"+id+".webp?v="+source.gitSha.slice(0,12)}}
const first="fixture-review-cover",second="fixture-review-detail",pack={version:1,assets:{[first]:asset(first,"overview"),[second]:asset(second,"detail")},links:{"knowledge-g4_05":[first,second]}},raw=Buffer.from(JSON.stringify(pack)),sha=crypto.createHash("sha256").update(raw).digest("hex");
const flags=Object.fromEntries(Object.keys(checks).map(k=>[k,true])),decision=(id,status)=>({sha256:pack.assets[id].sha256,decision:status,checks:{...flags},note:"TEST ONLY"});
const review={version:1,manifestSha256:sha,reviewer:"TEST ONLY",reviewedAt:"2026-12-10",decisions:{[first]:decision(first,"approved"),[second]:decision(second,"hold")}};
const run=(r=review,b=raw)=>selectReviewed(b,r,read,()=>bytes);
test("selects only an explicitly reviewed cover, preserves unselected bytes and original pack",()=>{
 const before=JSON.stringify(pack),r=run();assert.deepEqual(r.report.selected,[first]);assert.deepEqual(r.report.withheld,[{id:second,decision:"hold"}]);assert.deepEqual(Object.keys(r.pack.assets),[first]);assert.equal(r.pack.assets[first].review,"reviewed");assert.deepEqual(r.pack.links["knowledge-g4_05"],[first]);assert.equal(r.images.size,1);assert.equal(JSON.stringify(pack),before);assert.equal(pack.assets[first].review,"pending");
});
test("rejects mismatched manifests, missing decisions, unverified approvals and detail without a cover",()=>{
 assert.throws(()=>run({...review,manifestSha256:"0".repeat(64)}),/fingerprint/);
 assert.throws(()=>run({...review,decisions:{[first]:review.decisions[first]}}),/exact manifest/);
 assert.throws(()=>run({...review,reviewedAt:"2026-02-30"}),/valid date/);
 for(const bad of [{...review.decisions[first],sha256:"wrong"},{...review.decisions[first],checks:{...flags,scientific:false}},{...review.decisions[first],note:""}])assert.throws(()=>run({...review,decisions:{...review.decisions,[first]:bad}}),/review decision|review approval/);
 assert.throws(()=>run({...review,decisions:{[first]:decision(first,"hold"),[second]:decision(second,"reject")}}),/No reviewed/);
 if(!A.get("knowledge-g4_05"))assert.throws(()=>run({...review,decisions:{[first]:decision(first,"hold"),[second]:decision(second,"approved")}}),/atlas link/);
 assert.throws(()=>selectReviewed(raw,review,read,()=>Buffer.from("bad")));
 assert.equal(validDate("2024-02-29"),true);assert.equal(validDate("2026-02-29"),false);
});
test("offline review UI defaults to hold, binds exact manifest SHA and escapes labels",()=>{
 const html=attachReviewControls("<html><head></head><body><main><nav></nav></main></body></html>",{...pack,assets:{...pack.assets,[first]:{...pack.assets[first],label:"<script>bad</script>"}}},sha);
 assert.ok(html.includes("審査記録JSONを書き出す")&&html.includes(sha)&&html.includes("&lt;script&gt;bad&lt;/script&gt;"));assert.equal((html.match(/value="hold" checked/g)||[]).length,2);assert.equal((html.match(/data-check=/g)||[]).length,8);assert.ok(!html.includes("localStorage")&&!html.includes("fetch("));assert.throws(()=>attachReviewControls(html,pack,"bad"),/fingerprint/);
});
test("v4 production record preserves all historical themes and adds 3 pending arm assets",()=>{
 const readJson=p=>JSON.parse(read(p)),batch=readJson("docs/atlas-candidate-batch-20261210-v4.json"),records=batch.records.map(readJson),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,5);assert.equal(all.length,15);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),46);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,7);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>r.registered===false));assert.equal(batch.assets,15);assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
});

test("draft records can be restored but never used to select reviewed assets",()=>{
 const {validateDraftRecord,attachReviewResume}=require("../scripts/atlas-review-resume.cjs"),expected=Object.fromEntries(Object.entries(pack.assets).map(([id,a])=>[id,a.sha256]));
 const draft={...review,kind:"draft",reviewer:"",reviewedAt:"",decisions:{...review.decisions,[first]:{...review.decisions[first],checks:{...flags,scientific:false},note:"途中"}}};
 assert.equal(validateDraftRecord(draft,sha,expected),draft);
 assert.throws(()=>run({...review,kind:"draft"}),/Draft or unsupported/);
 assert.throws(()=>validateDraftRecord({...draft,manifestSha256:"0".repeat(64)},sha,expected),/同じ素材/);
 assert.throws(()=>validateDraftRecord({...draft,decisions:{...draft.decisions,[first]:{...draft.decisions[first],sha256:"wrong"}}},sha,expected),/画像の照合/);
 assert.throws(()=>validateDraftRecord({...draft,decisions:{[first]:draft.decisions[first]}},sha,expected),/同じ素材/);
 const html=attachReviewResume(attachReviewControls("<html><head></head><body><main><nav></nav></main></body></html>",pack,sha),sha);
 assert.ok(html.includes("id=\"save-review-draft\"")&&html.includes("id=\"import-review\"")&&html.includes("id=\"review-progress\"")&&html.includes("grid-template-columns:minmax(0,1fr)"));
 assert.ok(!html.includes("localStorage")&&!html.includes("fetch("));assert.throws(()=>attachReviewResume(html,sha),/Invalid review HTML/);
 // Parse emitted JS without running browser APIs.
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
});
test("v5 record tracks 6 themes, 18 pending images and 56 observations",()=>{
 const readJson=p=>JSON.parse(read(p)),batch=readJson("docs/atlas-candidate-batch-20261210-v5.json"),records=batch.records.map(readJson),all=records.flatMap(r=>r.assets);
 assert.equal(records.length,6);assert.equal(all.length,18);assert.equal(all.reduce((n,a)=>n+a.observationPoints,0),56);assert.equal(new Set(all.map(a=>a.sourceSha256)).size,8);assert.ok(all.every(a=>a.review==="pending"));assert.ok(records.every(r=>!r.registered));assert.match(batch.manifestSha256,/^[a-f0-9]{64}$/);
});
