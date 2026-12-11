// Install verified WebP assets from a local field-art pack. No network or storage migration.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {compile}=require("./build.cjs");
const root=path.resolve(__dirname,"..");
const ids=["field-magnet","field-seed","field-air-water","field-lens","field-current","field-buoyancy"];
const digest=(kind,b)=>crypto.createHash(kind).update(b).digest("hex");
function dimensions(b){
 if(b.length<30||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP"||b.readUInt32LE(4)+8!==b.length)throw Error("Invalid WebP");
 let p=12;while(p+8<=b.length){const type=b.toString("ascii",p,p+4),n=b.readUInt32LE(p+4),o=p+8;if(o+n>b.length)throw Error("Invalid WebP chunk");if(type==="VP8X"&&n>=10)return [1+b.readUIntLE(o+4,3),1+b.readUIntLE(o+7,3)];if(type==="VP8 "&&n>=10&&b[o+3]===0x9d&&b[o+4]===1&&b[o+5]===0x2a)return [b.readUInt16LE(o+6)&16383,b.readUInt16LE(o+8)&16383];if(type==="VP8L"&&n>=5&&b[o]===0x2f){const v=b.readUInt32LE(o+1);return [1+(v&16383),1+((v>>>14)&16383)];}p=o+n+(n%2);}
 throw Error("Unsupported WebP dimensions");
}
function install(packDir,{check=false,repo=root}={}){
 const manifest=JSON.parse(fs.readFileSync(path.join(packDir,"field-art-manifest.json"),"utf8"));
 if(Object.keys(manifest).length!==ids.length||ids.some(id=>!Object.hasOwn(manifest,id)))throw Error("Expected six scene IDs");
 const pending=new Map(),assets=new Map(),paths=[];
 for(const id of ids){
  const m=manifest[id],rel="assets/field/"+id+".webp",b=fs.readFileSync(path.join(packDir,rel)),sha=digest("sha1",Buffer.concat([Buffer.from("blob "+b.length+"\0"),b])),[w,h]=dimensions(b);
  if(m.path!=="./"+rel+"?v="+sha.slice(0,12)||m.gitSha!==sha||m.sha256!==digest("sha256",b)||m.bytes!==b.length||m.width!==w||m.height!==h||w/h<1.5||w/h>2.5||typeof m.alt!=="string"||!m.alt.trim()||typeof m.genId!=="string"||!m.genId.trim())throw Error("Asset verification failed: "+id);
  if(!Array.isArray(m.hotspots)||m.hotspots.length!==3||m.hotspots.some(row=>!Array.isArray(row)||row.length!==3||row.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<9||v>91))))throw Error("Invalid hotspots: "+id);
  assets.set(rel,b);paths.push(m.path);
 }
 const read=p=>pending.has(p)?pending.get(p):fs.readFileSync(path.join(repo,p),"utf8");
 function mark(p,start,end,value){const source=read(p),i=source.indexOf(start),j=source.indexOf(end);if(i<0||j<i||source.indexOf(start,i+start.length)>=0||source.indexOf(end,j+end.length)>=0)throw Error("Missing/duplicate markers: "+p);pending.set(p,source.slice(0,i+start.length)+JSON.stringify(value,null,2)+source.slice(j));}
 mark("src/field-art.js","/* FIELD_EXTRA_ART_BEGIN */","/* FIELD_EXTRA_ART_END */",manifest);
 mark("src/sw.template.js","/* FIELD_EXTRA_CACHE_BEGIN */","/* FIELD_EXTRA_CACHE_END */",paths);
 const out=compile(read),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
 const runtime=new Function("return "+pre+"\nreturn {Field,FieldArt};\n})();")();
 const errors=runtime.FieldArt.validate();if(errors.length||runtime.FieldArt.illustrated()!==11)throw Error("Invalid generated field art: "+errors.join(", "));
 for(const id of ids)if(!runtime.FieldArt.get(id)||!out.sw.includes(manifest[id].path))throw Error("Missing generated asset: "+id);
 // The installed registry and its authoritative manifest must advance together.
 pending.set("field-art-manifest.json",JSON.stringify(manifest,null,2)+"\n");
 pending.set("index.html",out.html);pending.set("sw.js",out.sw);
 if(!check){for(const [p,b] of assets){const dest=path.join(repo,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b);}for(const [p,s] of pending)fs.writeFileSync(path.join(repo,p),s);}
 return {checked:ids.length,cacheVersion:out.version,files:[...assets.keys(),...pending.keys()],check};
}
if(require.main===module){try{const dir=process.argv.slice(2).find(x=>x!=="--check");if(!dir)throw Error("Usage: node scripts/install-field-art.cjs <pack-directory> [--check]");console.log(JSON.stringify(install(path.resolve(dir),{check:process.argv.includes("--check")}),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={install,dimensions};
