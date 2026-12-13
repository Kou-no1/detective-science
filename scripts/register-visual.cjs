// Register only reviewed local static WebP images; never silently replace approved art.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const {build,validateVisual,webpSize}=require("./build.cjs");
function parseOptions(args){
 const opts={};
 for(let i=0;i<args.length;i++){
  const key=args[i].slice(2);
  if(Object.hasOwn(opts,key))throw Error("Duplicate option: "+args[i]);
  if(args[i]==="--reviewed"||args[i]==="--replace"){opts[key]=true;continue;}
  if(!["--kind","--target","--file","--gen-id","--alt","--note"].includes(args[i])||!args[i+1]||args[i+1].startsWith("--"))throw Error("Unknown or incomplete option: "+args[i]);
  opts[key]=args[++i];
 }
 if(!opts.reviewed||!opts.file||!["guide","sim","cross"].includes(opts.kind)||!/^[a-z0-9-]+$/.test(opts.target||"")||!["gen-id","alt","note"].every(k=>typeof opts[k]==="string"&&opts[k].trim()))throw Error("Required: reviewed WebP, valid kind and target, generation ID, alt and note");
 return opts;
}
function registrationMode(manifest,id,exists,replace){
 const registered=manifest.assets.some(a=>a.id===id);
 if(registered!==exists)throw Error("Manifest/file mismatch: "+id);
 if(registered&&!replace)throw Error("Asset already registered; use --replace after review: "+id);
 if(!registered&&replace)throw Error("--replace requires an existing registered asset: "+id);
}
function main(args){
 const root=path.resolve(__dirname,".."),opts=parseOptions(args),out=build(true),end=out.js.indexOf("(function app(UNITS,PACKS){");
 if(end<0)throw Error("Application boundary missing");
 const {S,V,C}=vm.runInNewContext(out.js.slice(0,end)+"\nreturn {S:Simulations,V:SimulationViews,C:CrossMissions};\n})();");
 if(!(opts.kind==="guide"?V.guideGet(opts.target):opts.kind==="sim"?S.get(opts.target):C.get(opts.target)))throw Error("Unknown target: "+opts.target);
 const bytes=fs.readFileSync(opts.file),[width,height]=webpSize(bytes),id="visual-"+opts.kind+"-"+opts.target,entry={kind:opts.kind,target:opts.target,id,reviewed:true,alt:opts.alt,note:opts.note,genId:opts["gen-id"],sha256:crypto.createHash("sha256").update(bytes).digest("hex"),bytes:bytes.length,width,height};
 const manifestPath=path.join(root,"data/visual-assets.json"),manifest=JSON.parse(fs.readFileSync(manifestPath,"utf8")),dest=path.join(root,"assets/visual",id+".webp");
 registrationMode(manifest,id,fs.existsSync(dest),!!opts.replace);
 const next=validateVisual({...manifest,assets:[...manifest.assets.filter(a=>a.id!==id),entry]});
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,bytes);fs.writeFileSync(manifestPath,JSON.stringify(next,null,2)+"\n");
 console.log("Registered "+id+"; run npm run build && npm run check before committing.");
}
if(require.main===module){try{main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={parseOptions,registrationMode};
