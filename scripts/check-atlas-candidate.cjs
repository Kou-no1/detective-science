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
if(require.main===module){try{const args=process.argv.slice(2);if(args.length!==1)throw Error("Usage: node scripts/check-atlas-candidate.cjs <pack-directory>");
 const dir=path.resolve(args[0]),pack=JSON.parse(fs.readFileSync(path.join(dir,"atlas-pack.json"),"utf8")),read=p=>fs.readFileSync(path.join(root,p),"utf8"),readBytes=name=>fs.readFileSync(path.join(dir,name));
 console.log(JSON.stringify(checkCandidate(pack,read,readBytes),null,2));
}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={checkCandidate};
