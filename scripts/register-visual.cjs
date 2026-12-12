// Run from the repo: node scripts/register-visual.cjs --kind guide --target cylinder --file /path/to/approved.webp --gen-id ... --alt ... --note ... --reviewed
// --reviewed must be explicit after human inspection. Never auto-approve generated output.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {validateVisual,webpSize}=require("./build.cjs");
const root=path.resolve(__dirname,".."),args=process.argv.slice(2),opts={};
for(let i=0;i<args.length;i++){if(args[i]==="--reviewed"){opts.reviewed=true;continue;}if(!["--kind","--target","--file","--gen-id","--alt","--note"].includes(args[i])||!args[i+1]||args[i+1].startsWith("--"))throw Error("Unknown or incomplete option: "+args[i]);opts[args[i].slice(2)]=args[++i];}
if(!opts.reviewed||!opts.file||!["guide","sim","cross"].includes(opts.kind)||!/^[a-z0-9-]+$/.test(opts.target||""))throw Error("Required: reviewed WebP, valid kind and target, generation ID, alt and note");
const index=fs.readFileSync(path.join(root,"index.html"),"utf8"),start=index.indexOf('(function(){\n"use strict";'),end=index.indexOf("(function app(UNITS,PACKS){",start);
if(start<0||end<0)throw Error("Build index.html first");
const {S,V,C}=require("node:vm").runInNewContext(index.slice(start,end)+"\nreturn {S:Simulations,V:SimulationViews,C:CrossMissions};\n})();");
if(!(opts.kind==="guide"?V.guideGet(opts.target):opts.kind==="sim"?S.get(opts.target):C.get(opts.target)))throw Error("Unknown target: "+opts.target);
const bytes=fs.readFileSync(opts.file),[width,height]=webpSize(bytes),id="visual-"+opts.kind+"-"+opts.target,entry={kind:opts.kind,target:opts.target,id,reviewed:true,alt:opts.alt,note:opts.note,genId:opts["gen-id"],sha256:crypto.createHash("sha256").update(bytes).digest("hex"),bytes:bytes.length,width,height};
const manifestPath=path.join(root,"data/visual-assets.json"),manifest=JSON.parse(fs.readFileSync(manifestPath,"utf8")),next=validateVisual({...manifest,assets:[...manifest.assets.filter(a=>a.id!==id),entry]});
const dest=path.join(root,"assets/visual",id+".webp");fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);fs.writeFileSync(manifestPath,JSON.stringify(next,null,2)+"\n");console.log("Registered "+id+"; run npm run build && npm run check before committing.");
