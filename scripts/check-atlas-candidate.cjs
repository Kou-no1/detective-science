// Read-only candidate inspection. A pending review is never written or promoted.
const fs=require("node:fs"),path=require("node:path"),{plan}=require("./install-atlas-art.cjs");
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
   if(!Array.isArray(box)||box.length!==4||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>item.sourceWidth||box[3]>item.sourceHeight||box[2]-box[0]!==a.width||box[3]-box[1]!==a.height)throw Error("Record crop mismatch: "+item.id);
   if(!/^[a-f0-9]{64}$/.test(item.sourceSha256||""))throw Error("Record source hash: "+item.id);
  }
 }
 if(seen.size!==Object.keys(pack.assets).length||cards.size!==Object.keys(pack.links).length)throw Error("Unrecorded asset or card");
 return {matchedRecords:records.length,matchedAssets:seen.size};
}
if(require.main===module){try{const args=process.argv.slice(2);if(args.length<1)throw Error("Usage: node scripts/check-atlas-candidate.cjs <pack-directory> [production-record.json ...]");
 const dir=path.resolve(args[0]),pack=JSON.parse(fs.readFileSync(path.join(dir,"atlas-pack.json"),"utf8")),read=p=>fs.readFileSync(path.join(root,p),"utf8"),readBytes=name=>fs.readFileSync(path.join(dir,name));
 const records=args.slice(1).map(p=>JSON.parse(fs.readFileSync(path.resolve(p),"utf8")));
 const matched=records.length?compareRecords(pack,records):{};
 console.log(JSON.stringify({...checkCandidate(pack,read,readBytes),...matched},null,2));
}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={checkCandidate,compareRecords};
