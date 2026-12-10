// Read-only candidate inspection. A pending review is never written or promoted.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{plan}=require("./install-atlas-art.cjs");
const root=path.resolve(__dirname,"..");
function checkCandidate(pack,read,readBytes){
 if(!pack||pack.version!==1||!pack.assets||typeof pack.assets!=="object"||Array.isArray(pack.assets)||!Object.keys(pack.assets).length)throw Error("Invalid candidate pack");
 const pending=[],assets=Object.create(null);
 for(const [id,a] of Object.entries(pack.assets)){
  if(!a||!["pending","reviewed"].includes(a.review))throw Error("Invalid review status: "+id);
  if(a.review==="pending")pending.push(id);
  // Only the in-memory validation copy is marked reviewed, never the original pack.
  assets[id]={...a,review:"reviewed"};
 }
 const r=plan({...pack,assets},read,readBytes);
 return {candidateCheck:true,reviewPending:pending,approvedForRegistration:pending.length===0,verifiedFiles:r.registered,linkedCards:r.cards,proposedCacheVersion:r.version,notice:"Hash, dimensions, and proposed registry checked. This is not a scientific review. No file was written."};
}
// Compare the actual pack manifest against its committed production records.
// This gate is separate from the visual/scientific review.
function compareRecords(pack,records){
 if(!pack||!pack.assets||!pack.links||!Array.isArray(records)||!records.length)throw Error("Missing production records");
 const seen=new Set(),cards=new Set();
 for(const r of records){
  if(!r||r.version!==1||typeof r.cardId!=="string"||cards.has(r.cardId)||!Array.isArray(r.assets)||!r.assets.length)throw Error("Invalid production record");
  cards.add(r.cardId);
  const ids=r.assets.map(a=>a.id);
  if(JSON.stringify(pack.links[r.cardId])!==JSON.stringify(ids))throw Error("Card links differ from record: "+r.cardId);
  for(const item of r.assets){
   if(!item||typeof item.id!=="string"||seen.has(item.id)||!Object.hasOwn(pack.assets,item.id))throw Error("Missing or duplicate recorded asset");
   seen.add(item.id);
   const a=pack.assets[item.id];
   for(const key of ["genId","width","height","bytes","gitSha","sha256","review"]){
    if(a[key]!==item[key])throw Error("Record mismatch: "+item.id+"/"+key);
   }
   if((a.points?.length||0)!==item.observationPoints)throw Error("Record point count mismatch: "+item.id);
   const box=item.cropPixels;
   if(!Number.isSafeInteger(item.sourceWidth)||item.sourceWidth<=0||!Number.isSafeInteger(item.sourceHeight)||item.sourceHeight<=0||!Array.isArray(box)||box.length!==4||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>item.sourceWidth||box[3]>item.sourceHeight||box[2]-box[0]!==a.width||box[3]-box[1]!==a.height)throw Error("Record crop mismatch: "+item.id);
   if(!/^[a-f0-9]{64}$/.test(item.sourceSha256||""))throw Error("Record source hash: "+item.id);
  }
 }
 if(seen.size!==Object.keys(pack.assets).length||cards.size!==Object.keys(pack.links).length)throw Error("Unrecorded asset or card");
 return {matchedRecords:records.length,matchedAssets:seen.size};
}
// Compare the exact manifest bytes, including all captions and crop coordinates.
function verifyBatchManifest(raw,batch){
 if(!Buffer.isBuffer(raw)||!batch||batch.version!==2||!/^[a-f0-9]{64}$/.test(batch.manifestSha256||""))throw Error("Invalid batch fingerprint");
 if(crypto.createHash("sha256").update(raw).digest("hex")!==batch.manifestSha256)throw Error("Batch manifest SHA-256 mismatch");
 const p=JSON.parse(raw.toString("utf8"));
 if(p.version!==1||!p.assets||!p.links||Object.keys(p.assets).length!==batch.assets||Object.keys(p.links).length!==batch.cards||Object.values(p.assets).reduce((n,a)=>n+(a.points?.length||0),0)!==batch.observationPoints)throw Error("Batch manifest count mismatch");
 if(batch.review==="pending"&&Object.values(p.assets).some(a=>a.review!=="pending"))throw Error("Batch review state mismatch");
 return {batchManifestVerified:true,assets:batch.assets,cards:batch.cards};
}
function parseRecordArgs(args){
 const files=[],i=args.indexOf("--batch");let batchFile=null;
 if(i!==-1){if(!args[i+1]||args[i+1].startsWith("--")||args.lastIndexOf("--batch")!==i)throw Error("Invalid --batch argument");batchFile=args[i+1];}
 for(let j=0;j<args.length;j++){if(j===i){j++;continue;}if(args[j].startsWith("--"))throw Error("Unknown argument: "+args[j]);files.push(args[j]);}
 return {files,batchFile};
}
if(require.main===module){try{const args=process.argv.slice(2);if(args.length<1)throw Error("Usage: node scripts/check-atlas-candidate.cjs <pack-directory> [production-record.json ...] [--batch batch-record.json]");
 const dir=path.resolve(args[0]),raw=fs.readFileSync(path.join(dir,"atlas-pack.json")),pack=JSON.parse(raw.toString("utf8")),read=p=>fs.readFileSync(path.join(root,p),"utf8"),readBytes=name=>fs.readFileSync(path.join(dir,name));
 const opts=parseRecordArgs(args.slice(1)),records=opts.files.map(p=>JSON.parse(fs.readFileSync(path.resolve(p),"utf8")));
 const fingerprint=opts.batchFile?verifyBatchManifest(raw,JSON.parse(fs.readFileSync(path.resolve(opts.batchFile),"utf8"))):{};
 const matched=records.length?compareRecords(pack,records):{};
 console.log(JSON.stringify({...checkCandidate(pack,read,readBytes),...matched,...fingerprint},null,2));
}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={checkCandidate,compareRecords,verifyBatchManifest,parseRecordArgs};
