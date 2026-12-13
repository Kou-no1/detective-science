const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {inventory}=require("../scripts/release-inventory.cjs");
const {targets,productionPlan,parseLedger,planBatch,applyBatch}=require("../scripts/visual-production.cjs");
const real=Buffer.from("UklGRkwAAABXRUJQVlA4TEAAAAAvr8THAAdQoY50rP8BAUnS//2BEf3P+M9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf/28D","base64");
const empty={schemaVersion:1,assets:[]},inv=inventory(),valid=targets(inv);
const ledger=fs.readFileSync(path.join(__dirname,"../docs/v058-artwork-production.md"),"utf8");
const item=(target,other={})=>({kind:"guide",target,file:target+".webp",genId:"synthetic-"+target,alt:"器具",note:"参考",reviewed:true,...other});
const batch=(...items)=>({schemaVersion:1,items});
function memoryIO(failAt=0){
 const files=new Map();let manifest=JSON.stringify(empty)+"\n",writes=0;
 return {files,exists:p=>files.has(p),read:p=>p==="bad.webp"?Buffer.alloc(1):real,readExisting:p=>files.get(p),readManifest:()=>manifest,
 writeManifest:s=>{manifest=s;},write:(p,b)=>{if(++writes===failAt)throw Error("synthetic write failure");files.set(p,b);},remove:p=>files.delete(p)};
}
test("production ledger covers 53 real targets with seven priority apparatus prompts",()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/visual-assets.json"),"utf8")),p=productionPlan(inv,manifest,ledger);
 assert.equal(p.totalTargets,71);assert.equal(p.queued,53);assert.equal(p.pending+p.approvedQueued,53);
 assert.deepEqual(p.queue.filter(x=>x.priority===1).map(x=>x.target),["beaker","cylinder","spoon","rod","thermometer","filter","evap-dish"]);
 assert.ok(p.queue.every(x=>valid.has(x.key)&&x.prompt.includes("1536×1024")&&x.note));
 assert.throws(()=>parseLedger(ledger+"\n## broken\n"));
});
test("batch preflight is read-only and rejects invalid input before writes",()=>{
 const io=memoryIO(),good=batch(item("beaker"),item("cylinder"));
 const p=planBatch(good,empty,valid,io);
 assert.equal(p.planned.length,2);assert.equal(io.files.size,0);assert.equal(p.next.assets.length,2);
 for(const bad of [batch(),batch(item("missing")),batch(item("beaker",{reviewed:false})),batch(item("beaker"),item("beaker")),batch(item("beaker"),item("cylinder",{file:"bad.webp"})),batch(item("beaker",{replace:true}))])assert.throws(()=>planBatch(bad,empty,valid,io));
 assert.equal(io.files.size,0);
});
test("batch commit, explicit replacement and rollback on write failure",()=>{
 const io=memoryIO(),before=io.readManifest(),p=planBatch(batch(item("beaker"),item("cylinder")),empty,valid,io);
 applyBatch(p,before,io);
 assert.equal(io.files.size,2);assert.equal(JSON.parse(io.readManifest()).assets.length,2);
 assert.throws(()=>planBatch(batch(item("beaker")),p.next,valid,io));
 const replacement=planBatch(batch(item("beaker",{replace:true})),p.next,valid,io);assert.equal(replacement.planned.length,1);
 const bad=memoryIO(2),original=bad.readManifest(),q=planBatch(batch(item("beaker"),item("cylinder")),empty,valid,bad);
 assert.throws(()=>applyBatch(q,original,bad),/synthetic write failure/);assert.equal(bad.files.size,0);assert.equal(bad.readManifest(),original);
 const changed=memoryIO(),r=planBatch(batch(item("beaker")),empty,valid,changed);changed.writeManifest("{}");assert.throws(()=>applyBatch(r,before,changed),/changed/);assert.equal(changed.files.size,0);
});
