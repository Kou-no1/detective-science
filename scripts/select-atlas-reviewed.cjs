// Select only explicitly reviewed assets into a new external staging directory.
// A review record is a self-attestation by a reviewer, not independent verification by this script.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {checks}=require("./atlas-review-decisions.cjs"),{checkCandidate}=require("./check-atlas-candidate.cjs"),{plan}=require("./install-atlas-art.cjs");
const isRecord=x=>!!x&&typeof x==="object"&&!Array.isArray(x),digest=b=>crypto.createHash("sha256").update(b).digest("hex");
function validDate(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s;}
function selectReviewed(raw,review,read,readBytes){
 if(!Buffer.isBuffer(raw)||!isRecord(review)||review.version!==1||review.manifestSha256!==digest(raw)||!isRecord(review.decisions))throw Error("Review fingerprint or format mismatch");
 if(review.kind!==undefined&&review.kind!=="final")throw Error("Draft or unsupported record cannot select reviewed assets");
 if(typeof review.reviewer!=="string"||!review.reviewer.trim()||review.reviewer.length>100||!validDate(review.reviewedAt))throw Error("Reviewer identifier and valid date required");
 const pack=JSON.parse(raw.toString("utf8"));
 if(pack.version!==1||!isRecord(pack.assets)||!isRecord(pack.links)||!Object.keys(pack.assets).length)throw Error("Invalid candidate pack");
 const ids=Object.keys(pack.assets);if(Object.keys(review.decisions).length!==ids.length||ids.some(id=>!Object.hasOwn(review.decisions,id)))throw Error("Review must cover the exact manifest asset IDs");
 // Validate all source images, even if not selected. Read once to avoid time-of-check differences.
 const allBytes=new Map();
 for(const id of ids){if(!/^[a-z0-9-]+$/.test(id))throw Error("Invalid asset ID");const bytes=readBytes(id+".webp");if(!Buffer.isBuffer(bytes))throw Error("Missing image bytes: "+id);allBytes.set(id+".webp",Buffer.from(bytes));}
 const get=name=>{if(!allBytes.has(name))throw Error("Unknown image "+name);return allBytes.get(name);};
 checkCandidate(pack,read,get);
 const assets=Object.create(null),links=Object.create(null),selected=[],withheld=[];
 for(const id of ids){
  const a=pack.assets[id],d=review.decisions[id];
  if(!isRecord(d)||d.sha256!==a.sha256||!["hold","approved","revise","reject"].includes(d.decision)||!isRecord(d.checks)||Object.keys(d.checks).length!==Object.keys(checks).length||Object.keys(checks).some(k=>!Object.hasOwn(d.checks,k)||typeof d.checks[k]!=="boolean")||typeof d.note!=="string"||d.note.length>2000)throw Error("Invalid review decision: "+id);
  if(d.decision==="approved"){
   if(!Object.values(d.checks).every(Boolean)||!d.note.trim())throw Error("Incomplete review approval: "+id);
   assets[id]={...a,review:"reviewed"};selected.push(id);
  }else withheld.push({id,decision:d.decision});
 }
 if(!selected.length)throw Error("No reviewed assets selected");
 for(const [id,refs] of Object.entries(pack.links)){const filtered=refs.filter(ref=>Object.hasOwn(assets,ref));if(filtered.length)links[id]=filtered;}
 const result={version:1,assets,links};
 // The existing plan validates links and requires a cover where a card has no registered image.
 // It does not write any files.
 const proposed=plan(result,read,get);
 return {pack:result,images:new Map(selected.map(id=>[id+".webp",get(id+".webp")])),report:{version:1,sourceManifestSha256:digest(raw),reviewer:review.reviewer,reviewedAt:review.reviewedAt,selected,withheld,cards:Object.keys(links),proposedCacheVersion:proposed.version,notice:"Reviewer self-attestation only; no registration or publication was performed."}};
}
function main(args){
 if(args.length!==3)throw Error("Usage: node scripts/select-atlas-reviewed.cjs <candidate-directory> <review.json> <new-staging-directory>");
 const root=path.resolve(__dirname,".."),dir=path.resolve(args[0]),dest=path.resolve(args[2]),parent=fs.realpathSync(path.dirname(dest)),repo=fs.realpathSync(root);
 if(parent===repo||parent.startsWith(repo+path.sep))throw Error("Staging must be outside repository");
 if(fs.existsSync(dest))throw Error("Staging directory already exists");
 const raw=fs.readFileSync(path.join(dir,"atlas-pack.json")),review=JSON.parse(fs.readFileSync(path.resolve(args[1]),"utf8"));
 const result=selectReviewed(raw,review,p=>fs.readFileSync(path.join(root,p),"utf8"),p=>fs.readFileSync(path.join(dir,p)));
 fs.mkdirSync(dest);try{for(const [name,bytes] of result.images)fs.writeFileSync(path.join(dest,name),bytes,{flag:"wx"});fs.writeFileSync(path.join(dest,"atlas-pack.json"),JSON.stringify(result.pack,null,2)+"\n",{flag:"wx"});fs.writeFileSync(path.join(dest,"selection-report.json"),JSON.stringify(result.report,null,2)+"\n",{flag:"wx"});}catch(e){fs.rmSync(dest,{recursive:true,force:true});throw e;}
 return {...result.report,output:dest};
}
if(require.main===module){try{console.log(JSON.stringify(main(process.argv.slice(2)),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={selectReviewed,validDate};
