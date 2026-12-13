// Developer-only production tracker and explicitly reviewed batch import.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {build,validateVisual,webpSize}=require("./build.cjs");
const {inventory}=require("./release-inventory.cjs");
const {registrationMode}=require("./register-visual.cjs");
const root=path.resolve(__dirname,"..");
const first={
 "guide:beaker": "Borosilicate beaker with flat base and single pouring spout, upright and empty. No handle, lid, or flask neck.",
 "guide:cylinder": "Tall transparent graduated cylinder, stable wide foot and pouring lip, upright and empty. Fine evenly spaced ticks, no readable numerals; not a test tube.",
 "guide:spoon": "One stainless laboratory spatula with shallow narrow spoon and flat blade ends, lying on bench. No food spoon or powder.",
 "guide:rod": "One straight solid clear glass stirring rod with rounded ends on a dark matte bench. No hollow tube, pipette tip or pointed end.",
 "guide:thermometer": "Straight non-mercury liquid-in-glass laboratory thermometer with small colored liquid bulb and capillary; fine scale ticks without readable numbers. No digital display.",
 "guide:filter": "Glass conical funnel upright in a support clamp, neatly folded filter paper inside and empty receiving beaker centered below. No chemical handling.",
 "guide:evap-dish": "One shallow white porcelain evaporating dish with a small pouring lip on a heat-resistant mat. No flame, no heated equipment."
};
const common="Create one standalone 1536×1024 (3:2) image for a Japanese school science encyclopedia. Photorealistic educational studio photograph, accurate apparatus geometry, muted blue-gray science lab, clear silhouette and generous margins. No readable text, numbers, logo, people, answers or measurement results. No decorative fantasy machinery or unsafe experimental actions. Static reference image only.";
function parseLedger(md){
 const entries=[],seen=new Set();
 for(const section of md.split(/^## /m).slice(1)){
  const title=section.split("\n")[0].trim(),id=section.match(/^- ID：([a-z0-9-]+)$/m)?.[1],file=section.match(/^- 保存先：\x60(assets\/visual\/visual-(guide|sim|cross)-([a-z0-9-]+)\.webp)\x60$/m),brief=section.match(/^- 指示：(.+)$/m)?.[1],note=section.match(/^- 注意：(.+)$/m)?.[1];
  if(!title||!id||!file||file[3]!==id||!brief||!note)throw Error("Invalid production ledger section: "+title);
  const kind=file[2],key=kind+":"+id;
  if(seen.has(key))throw Error("Duplicate production target: "+key);
  seen.add(key);entries.push({key,kind,target:id,title,file:file[1],brief,note});
 }
 if(!entries.length)throw Error("Empty production ledger");
 return entries;
}
function targets(inv){
 return new Set([["guide",inv.guides],["sim",inv.simulations],["cross",inv.crossCases]].flatMap(([k,rows])=>rows.map(r=>k+":"+r.id)));
}
function productionPlan(inv,manifest,ledger){
 validateVisual(manifest);const valid=targets(inv),approved=new Set(manifest.assets.map(a=>a.kind+":"+a.target)),keys=Object.keys(first);
 const queue=parseLedger(ledger).map((a,i)=>{
  if(!valid.has(a.key))throw Error("Unknown production target: "+a.key);
  const p=keys.indexOf(a.key);
  return {...a,priority:p<0?2:1,order:p<0?keys.length+i:p,status:approved.has(a.key)?"approved":"pending",prompt:[common,"Subject: "+a.title+".",first[a.key]||"Depict the subject described below; show apparatus or context, not the answer.","Educational context: "+a.brief,"Safety and accuracy: "+a.note].join("\n")};
 }).sort((a,b)=>a.order-b.order);
 return {schemaVersion:1,totalTargets:valid.size,queued:queue.length,pending:queue.filter(a=>a.status==="pending").length,approvedQueued:queue.filter(a=>a.status==="approved").length,approvedAll:approved.size,queue};
}
function planBatch(batch,manifest,valid,io){
 validateVisual(manifest);
 if(!batch||batch.schemaVersion!==1||!Array.isArray(batch.items)||!batch.items.length||batch.items.length>80)throw Error("Invalid or empty batch");
 const seen=new Set(),planned=[];
 for(const item of batch.items){
  if(!item||!["guide","sim","cross"].includes(item.kind)||typeof item.target!=="string"||!/^[a-z0-9-]+$/.test(item.target)||!valid.has(item.kind+":"+item.target))throw Error("Unknown target in batch");
  const id="visual-"+item.kind+"-"+item.target;
  if(seen.has(id))throw Error("Duplicate batch target: "+id);
  seen.add(id);
  if(item.reviewed!==true||!["file","genId","alt","note"].every(k=>typeof item[k]==="string"&&item[k].trim())||(item.replace!==undefined&&typeof item.replace!=="boolean"))throw Error("Explicit review and required metadata: "+id);
  const dest="assets/visual/"+id+".webp",exists=io.exists(dest);
  registrationMode(manifest,id,exists,item.replace===true);
  const bytes=io.read(item.file),[width,height]=webpSize(bytes),entry={id,kind:item.kind,target:item.target,reviewed:true,genId:item.genId.trim(),alt:item.alt.trim(),note:item.note.trim(),sha256:crypto.createHash("sha256").update(bytes).digest("hex"),bytes:bytes.length,width,height};
  planned.push({entry,dest,bytes,previous:exists?io.readExisting(dest):null});
 }
 const next=validateVisual({...manifest,assets:[...manifest.assets.filter(a=>!seen.has(a.id)),...planned.map(p=>p.entry)]});
 return {next,planned};
}
function applyBatch(plan,manifestText,io){
 // Verify original state before writing; attempt to roll back completed writes on error.
 if(io.readManifest()!==manifestText)throw Error("Manifest changed since preflight");
 for(const p of plan.planned){
  if(io.exists(p.dest)!==!!p.previous||(p.previous&&!io.readExisting(p.dest).equals(p.previous)))throw Error("Asset changed since preflight: "+p.dest);
 }
 const written=[];let manifestAttempted=false;
 try{
  for(const p of plan.planned){written.push(p);io.write(p.dest,p.bytes);}
  manifestAttempted=true;io.writeManifest(JSON.stringify(plan.next,null,2)+"\n");
 }catch(error){
  const failures=[];
  if(manifestAttempted)try{io.writeManifest(manifestText);}catch(e){failures.push("manifest: "+e.message);}
  for(const p of written.reverse())try{if(p.previous)io.write(p.dest,p.previous);else if(io.exists(p.dest))io.remove(p.dest);}catch(e){failures.push(p.dest+": "+e.message);}
  if(failures.length)throw Error(error.message+"; rollback incomplete: "+failures.join("; "));
  throw error;
 }
}
function main(args){
 if(args.length&&!(args[0]==="--batch"&&(args.length===2||args.length===3&&args[2]==="--apply")))throw Error("Usage: npm run visual:plan OR npm run visual:batch -- batch.json [--apply]");
 const out=build(true),inv=inventory(out),manifestPath=path.join(root,"data/visual-assets.json"),manifestText=fs.readFileSync(manifestPath,"utf8"),manifest=JSON.parse(manifestText);
 if(!args.length){console.log(JSON.stringify(productionPlan(inv,manifest,fs.readFileSync(path.join(root,"docs/v058-artwork-production.md"),"utf8")),null,2));return;}
 const batchFile=path.resolve(args[1]),batch=JSON.parse(fs.readFileSync(batchFile,"utf8")),dest=p=>path.join(root,p),io={
  exists:p=>fs.existsSync(dest(p)),read:f=>fs.readFileSync(path.resolve(path.dirname(batchFile),f)),readExisting:p=>fs.readFileSync(dest(p)),
  readManifest:()=>fs.readFileSync(manifestPath,"utf8"),writeManifest:s=>fs.writeFileSync(manifestPath,s),
  write:(p,b)=>{fs.mkdirSync(path.dirname(dest(p)),{recursive:true});fs.writeFileSync(dest(p),b);},remove:p=>fs.unlinkSync(dest(p))
 };
 const plan=planBatch(batch,manifest,targets(inv),io),summary=plan.planned.map(p=>({id:p.entry.id,bytes:p.entry.bytes,width:p.entry.width,height:p.entry.height,replace:!!p.previous}));
 if(args[2]==="--apply")applyBatch(plan,manifestText,io);
 console.log(JSON.stringify({mode:args[2]==="--apply"?"applied":"dry-run",assets:summary,followup:args[2]==="--apply"?"Run npm run build && npm run check":"No files changed. Review the output; pass --apply to write."},null,2));
}
if(require.main===module){try{main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={parseLedger,targets,productionPlan,planBatch,applyBatch};
