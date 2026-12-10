// Transfer only unchanged image metadata and card links into a NEW draft.
// Requires both exact manifest files. Never selects, approves or installs an asset.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {validateDraftRecord}=require("./atlas-review-resume.cjs");
const isRecord=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const canonical=x=>JSON.stringify(x,(_k,v)=>isRecord(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function inspect(raw){
 if(!Buffer.isBuffer(raw))throw Error("Manifest must be exact file bytes");
 const p=JSON.parse(raw.toString("utf8"));
 if(p.version!==1||!isRecord(p.assets)||!isRecord(p.links)||!Object.keys(p.assets).length)throw Error("Invalid manifest");
 const ids=Object.keys(p.assets),cardsByAsset=new Map(ids.map(id=>[id,[]]));
 for(const [id,a] of Object.entries(p.assets))if(!/^[a-z0-9-]+$/.test(id)||!isRecord(a)||!/^[a-f0-9]{64}$/.test(a.sha256)||!["pending","reviewed"].includes(a.review))throw Error("Invalid asset metadata: "+id);
 for(const [card,refs] of Object.entries(p.links)){
  if(!/^[a-z0-9_-]+$/.test(card)||!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length||refs.some(id=>!cardsByAsset.has(id)))throw Error("Invalid card links: "+card);
  for(const id of refs)cardsByAsset.get(id).push(card);
 }
 for(const [id,cards] of cardsByAsset){if(!cards.length)throw Error("Unlinked asset: "+id);cards.sort();}
 return {p,ids,cardsByAsset,sha:hash(raw)};
}
function migrate(oldRaw,newRaw,review){
 const old=inspect(oldRaw),next=inspect(newRaw);
 const expected=Object.fromEntries(old.ids.map(id=>[id,old.p.assets[id].sha256]));
 validateDraftRecord(review,old.sha,expected);
 const carried=[],added=[],changed=[],removed=old.ids.filter(id=>!Object.hasOwn(next.p.assets,id)),decisions=Object.create(null);
 const blank=a=>({sha256:a.sha256,decision:"hold",checks:{scientific:false,annotations:false,safety:false,readability:false},note:""});
 for(const id of next.ids){
  const a=next.p.assets[id];
  if(!Object.hasOwn(old.p.assets,id)){added.push(id);decisions[id]=blank(a);continue;}
  if(canonical(a)!==canonical(old.p.assets[id])||canonical(next.cardsByAsset.get(id))!==canonical(old.cardsByAsset.get(id))){
   changed.push(id);decisions[id]=blank(a);continue;
  }
  carried.push(id);const d=review.decisions[id];decisions[id]={sha256:d.sha256,decision:d.decision,checks:{...d.checks},note:d.note};
 }
 const draft={version:1,kind:"draft",manifestSha256:next.sha,reviewer:review.reviewer,reviewedAt:review.reviewedAt,decisions};
 validateDraftRecord(draft,next.sha,Object.fromEntries(next.ids.map(id=>[id,next.p.assets[id].sha256])));
 return {draft,report:{from:old.sha,to:next.sha,carried,added,changed,removed,notice:"New draft only. Changed or added materials are reset to hold. Reconfirm and explicitly export a final review before selection. No asset or registry was changed."}};
}
if(require.main===module){try{
 const args=process.argv.slice(2);if(args.length!==4)throw Error("Usage: node scripts/migrate-atlas-review.cjs <old-atlas-pack.json> <new-atlas-pack.json> <old-review.json> <new-external-draft.json>");
 const root=fs.realpathSync(path.resolve(__dirname,"..")),dest=path.resolve(args[3]),parent=fs.realpathSync(path.dirname(dest));
 if(path.extname(dest).toLowerCase()!==".json"||parent===root||parent.startsWith(root+path.sep))throw Error("Output must be a new JSON outside repository");
 const result=migrate(fs.readFileSync(path.resolve(args[0])),fs.readFileSync(path.resolve(args[1])),JSON.parse(fs.readFileSync(path.resolve(args[2]),"utf8")));
 fs.writeFileSync(dest,JSON.stringify(result.draft,null,2)+"\n",{flag:"wx"});console.log(JSON.stringify({...result.report,output:dest},null,2));
}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={migrate,inspect};
