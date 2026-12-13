const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
// An approved image must be a local WebP with measured dimensions and a matching SHA-256.
function validateVisual(data){
 if(!data||data.schemaVersion!==1||!Array.isArray(data.assets)||data.assets.length>80)throw Error("Invalid visual asset manifest");
 const ids=new Set(),targets=new Set();
 for(const a of data.assets){
  if(!a||!["guide","sim","cross"].includes(a.kind)||typeof a.target!=="string"||!/^[a-z0-9-]+$/.test(a.target)||a.id!=="visual-"+a.kind+"-"+a.target||ids.has(a.id)||targets.has(a.kind+":"+a.target)||a.reviewed!==true||typeof a.alt!=="string"||!a.alt.trim()||typeof a.note!=="string"||!a.note.trim()||typeof a.genId!=="string"||!a.genId.trim()||!/^[a-f0-9]{64}$/.test(a.sha256||"")||!Number.isInteger(a.bytes)||a.bytes<=0||a.bytes>1500000||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1200||a.height<800||a.width/a.height!==1.5)throw Error("Invalid or unapproved visual asset: "+(a?.id||"?"));
  ids.add(a.id);targets.add(a.kind+":"+a.target);
 }
 return data;
}
// Structural validation of static WebP containers. Actual image decoding is also required by browser QA.
function webpSize(b){
 if(b.length<20||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP"||b.readUInt32LE(4)!==b.length-8)throw Error("Invalid WebP container");
 let p=12,canvas=null,frame=null;
 while(p<b.length){
  if(p+8>b.length)throw Error("Truncated WebP chunk header");
  const tag=b.toString("ascii",p,p+4),n=b.readUInt32LE(p+4),q=p+8,end=q+n,next=end+(n%2);
  if(next>b.length||(n%2&&b[end]!==0))throw Error("Truncated or invalid WebP chunk");
  if(tag==="ANIM"||tag==="ANMF")throw Error("Animated WebP is not a static reference image");
  if(tag==="VP8X"){
   if(p!==12||canvas||n!==10||(b[q]&0xc3)!==0||b[q+1]||b[q+2]||b[q+3])throw Error("Invalid or animated WebP extended header");
   canvas=[1+b.readUIntLE(q+4,3),1+b.readUIntLE(q+7,3)];
  }else if(tag==="VP8L"||tag==="VP8 "){
   if(frame)throw Error("Multiple WebP image payloads");
   if(tag==="VP8L"){
    if(n<6||b[q]!==47)throw Error("Invalid WebP lossless frame");
    const bits=b.readUInt32LE(q+1);if(bits>>>29)throw Error("Unsupported WebP lossless version");
    frame=[1+(bits&16383),1+((bits>>>14)&16383)];
   }else{
    if(n<11||(b[q]&1)!==0||b[q+3]!==157||b[q+4]!==1||b[q+5]!==42)throw Error("Invalid WebP lossy frame");
    frame=[b.readUInt16LE(q+6)&16383,b.readUInt16LE(q+8)&16383];
   }
   if(!frame[0]||!frame[1])throw Error("Invalid WebP frame dimensions");
  }
  p=next;
 }
 if(!frame)throw Error("Missing WebP image payload");
 if(canvas&&(canvas[0]!==frame[0]||canvas[1]!==frame[1]))throw Error("WebP canvas and frame dimensions differ");
 return frame;
}
function checkVisualFiles(data,readBytes){
 for(const a of validateVisual(data).assets){const bytes=readBytes("assets/visual/"+a.id+".webp"),dims=webpSize(bytes),digest=require("node:crypto").createHash("sha256").update(bytes).digest("hex");if(bytes.length!==a.bytes||dims[0]!==a.width||dims[1]!==a.height||digest!==a.sha256)throw Error("Visual asset mismatch: "+a.id);}
}

// Only deliberately public promotional metadata is bundled. No paid files, answer keys or prices.
function validateMaterialOffers(doc){
 const exact=(x,keys)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const plain=(x,max)=>typeof x==="string"&&x.trim()===x&&x.length>0&&x.length<=max&&!/[\u0000-\u001f<>]/.test(x);
 if(!exact(doc,["schemaVersion","products"])||doc.schemaVersion!==1||!Array.isArray(doc.products)||doc.products.length>20)throw Error("Invalid public material catalog");
 const seen=new Set();
 for(const p of doc.products){
  if(!exact(p,["id","title","summary","related","status","noteUrl"])||typeof p.id!=="string"||!/^[a-z0-9-]{1,40}$/.test(p.id)||seen.has(p.id)||!plain(p.title,80)||!plain(p.summary,160)||!Array.isArray(p.related)||p.related.length<1||p.related.length>4||new Set(p.related).size!==p.related.length||p.related.some(id=>typeof id!=="string"||!/^sim-[a-z0-9-]+$/.test(id)))throw Error("Invalid public material metadata: "+(p?.id||"?"));
  if(p.status==="preparing"){if(p.noteUrl!==null)throw Error("Unpublished material must not have a sales link: "+p.id);}
  else if(p.status==="published"){if(typeof p.noteUrl!=="string"||!/^https:\/\/note\.com\/manabitane_jp\/n\/n[a-f0-9]{12}$/.test(p.noteUrl))throw Error("Invalid official note article URL: "+p.id);}
  else throw Error("Unknown material status: "+p.id);
  seen.add(p.id);
 }
 return doc;
}

const compile=function compile(read){
  const manifest=JSON.parse(read("data/packs.json")),data={};
  if(manifest.schemaVersion!==1||!Array.isArray(manifest.packs)||!manifest.packs.length)throw Error("Unsupported pack schema");
  for(const pack of manifest.packs){if(pack.access!=="free")throw Error("Non-free content cannot be included in a public bundle: "+pack.id);if(!/^data\/[a-z0-9_-]+\.json$/.test(pack.path))throw Error("Invalid pack path");if(Object.hasOwn(data,pack.grade))throw Error("Duplicate grade: "+pack.grade);data[pack.grade]=JSON.parse(read(pack.path));}
  const academy=JSON.parse(read("data/academy.json"));
  const collection=JSON.parse(read("data/collection.json"));
  const visual=validateVisual(JSON.parse(read("data/visual-assets.json")));
  const materialOffers=validateMaterialOffers(JSON.parse(read("data/material-offers.json")));
  const modules=["catalog","scoring","progress","session","routes","views","academy","drafts","academy-views","collection","collection-views","simulations","simulation-views","field","field-art","collection-art","visual-assets","field-views","hero","cross-missions","research-art","cross-views","inquiry","inquiry-views","learning-desk","learning-links","material-offers","app","pwa"].map(x=>read("src/"+x+".js").trim());
  const safe=value=>JSON.stringify(value).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
  const js="(function(){\n\"use strict\";\nconst PACKS = "+safe(manifest)+";\nconst UNITS = "+safe(data)+";\nconst ACADEMY = "+safe(academy)+";\nconst COLLECTION_DATA = "+safe(collection)+";\nconst VISUAL_DATA = "+safe(visual)+";\nconst MATERIAL_OFFERS = "+safe(materialOffers)+";\n"+modules.join("\n\n")+"\n})();";
  if(/<\/script/i.test(js))throw Error("Unsafe closing script tag");
  const shell=read("src/shell.html");if(shell.split("<!-- STYLES -->").length!==2||shell.split("<!-- SCRIPTS -->").length!==2)throw Error("Invalid template");
  const html="<!-- Generated by node scripts/build.cjs; edit src/ and data/ instead. -->\n"+shell.replace("<!-- STYLES -->",()=>[read("src/styles.css").trim(),read("src/rebuild.css").trim()].join("\n\n")).replace("<!-- SCRIPTS -->",()=>js);
  const template=read("src/sw.template.js").replace("/*__VISUAL_ASSETS__*/",()=>visual.assets.map(a=>","+JSON.stringify("./assets/visual/"+a.id+".webp?v="+a.sha256.slice(0,12))).join(""));
  let hash=2166136261;for(const c of html+read("manifest.webmanifest")+template){hash^=c.codePointAt(0);hash=Math.imul(hash,16777619);}
  const version=(hash>>>0).toString(16).padStart(8,"0");
  return {html,sw:template.replaceAll("__CACHE_VERSION__",version),version,data,manifest,academy,collection,visual,materialOffers,js};
};
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
function build(check=false){const out=compile(read);checkVisualFiles(out.visual,file=>fs.readFileSync(path.join(root,file)));const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));const unknown=require("node:vm").runInNewContext(prefix+"\nreturn VisualAssets.validate().concat(MaterialOffers.validate());\n})();");if(unknown.length)throw Error("Unknown visual or material targets: "+unknown.join(", "));for(const [file,content] of Object.entries({"index.html":out.html,"sw.js":out.sw})){const dest=path.join(root,file);if(check){if(!fs.existsSync(dest)||fs.readFileSync(dest,"utf8")!==content)throw Error(file+" is stale; run npm run build");}else fs.writeFileSync(dest,content);}return out;}
if(require.main===module){try{console.log("Release:",build(process.argv.includes("--check")).version);}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={compile,build,validateVisual,webpSize,checkVisualFiles,validateMaterialOffers};
