// Read-only original PNG fingerprint and declared crop-boundary verification.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const sig=Buffer.from([137,80,78,71,13,10,26,10]);
function pngDimensions(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<33||!bytes.subarray(0,8).equals(sig)||bytes.readUInt32BE(8)!==13||bytes.toString("ascii",12,16)!=="IHDR")throw Error("Invalid PNG header");
 const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);if(!w||!h)throw Error("Invalid PNG dimensions");
 return [w,h];
}
function verifyOriginals(records,files){
 if(!Array.isArray(records)||!records.length)throw Error("No production records");
 const required=new Map(),assetIds=new Set();
 for(const r of records){
  if(!r||r.version!==1||!Array.isArray(r.assets)||!r.assets.length)throw Error("Invalid record");
  for(const a of r.assets){
   if(!a||typeof a.id!=="string"||assetIds.has(a.id)||!/^[a-f0-9]{64}$/.test(a.sourceSha256||"")||typeof a.genId!=="string"||!a.genId.trim())throw Error("Invalid asset original provenance");
   assetIds.add(a.id);
   const w=a.sourceWidth,h=a.sourceHeight,b=a.cropPixels;
   if(!Number.isSafeInteger(w)||w<=0||!Number.isSafeInteger(h)||h<=0||!Array.isArray(b)||b.length!==4||!b.every(Number.isSafeInteger)||b[0]<0||b[1]<0||b[2]>w||b[3]>h||b[2]<=b[0]||b[3]<=b[1]||b[2]-b[0]!==a.width||b[3]-b[1]!==a.height)throw Error("Invalid crop: "+a.id);
   const known=required.get(a.sourceSha256);
   if(known&&(known.width!==w||known.height!==h||known.genId!==a.genId))throw Error("Inconsistent source metadata: "+a.id);
   if(r.source&&(r.source.sha256!==a.sourceSha256||r.source.genId!==a.genId||r.source.width!==w||r.source.height!==h))throw Error("Source metadata mismatch: "+a.id);
   required.set(a.sourceSha256,{width:w,height:h,genId:a.genId});
  }
 }
 const matched=new Set();
 for(const [name,bytes] of files){
  if(!Buffer.isBuffer(bytes))throw Error("Expected original bytes");
  const sha=crypto.createHash("sha256").update(bytes).digest("hex"),want=required.get(sha);
  if(!want)continue;
  const [w,h]=pngDimensions(bytes);
  if(w!==want.width||h!==want.height)throw Error("Original dimensions differ: "+name);
  matched.add(sha);
 }
 const missing=[...required.keys()].filter(x=>!matched.has(x));
 if(missing.length)throw Error("Missing matching original SHA-256: "+missing.join(", "));
 return {verifiedOriginals:matched.size,linkedCandidateImages:assetIds.size,recordCount:records.length,notice:"Original byte hashes and PNG headers match; crop boundaries are valid. This does not prove crop pixel identity, scientific review, or registration."};
}
if(require.main===module){try{
 const args=process.argv.slice(2);if(args.length<2)throw Error("Usage: node scripts/verify-atlas-originals.cjs <originals-directory> <record.json>...");
 const dir=path.resolve(args[0]),records=args.slice(1).map(p=>JSON.parse(fs.readFileSync(path.resolve(p),"utf8")));
 const files=(function*(){for(const e of fs.readdirSync(dir,{withFileTypes:true}))if(e.isFile()&&/\.png$/i.test(e.name))yield [e.name,fs.readFileSync(path.join(dir,e.name))];})();
 console.log(JSON.stringify(verifyOriginals(records,files),null,2));
}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={pngDimensions,verifyOriginals};
