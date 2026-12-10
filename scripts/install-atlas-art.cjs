// Install reviewed, original atlas cover and supplementary images from an extracted directory.
// --check is read-only. All new assets and proposed generated files are validated before writes.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {compile}=require("./build.cjs"),{verifyAsset,cacheUrls}=require("./check-art.cjs");
const root=path.resolve(__dirname,".."),isRecord=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const json=x=>JSON.stringify(x,null,2);
const stable=x=>JSON.stringify(x,(_k,v)=>isRecord(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
function replaceBlock(source,name,value){
 const start="/* "+name+"_BEGIN */",end="/* "+name+"_END */";
 if(source.split(start).length!==2||source.split(end).length!==2)throw Error("Registry markers: "+name);
 const a=source.indexOf(start)+start.length,b=source.indexOf(end);
 if(b<a)throw Error("Registry marker order");
 return source.slice(0,a)+json(value)+source.slice(b);
}
function plan(pack,read,readBytes){
 if(!isRecord(pack)||pack.version!==1||!isRecord(pack.assets)||!isRecord(pack.links)||!Object.keys(pack.assets).length)throw Error("Invalid atlas pack");
 const source=read("src/collection-art.js"),field=read("src/field-art.js");
 const current=new Function(field+"\n"+source+"\nreturn CollectionArt;")();
 const assets=Object.assign(Object.create(null),current.atlasAssets),links=Object.assign(Object.create(null),current.atlasLinks),pending=new Map(),images=new Map(),supplied=new Set(Object.keys(pack.assets)),linked=new Set();
 const cards=JSON.parse(read("data/collection.json")).cards,cardIds=new Set(cards.map(c=>c.id));
 for(const [id,a] of Object.entries(pack.assets)){
  if(!current.atlasMetadataOK(id,a))throw Error("Invalid reviewed asset metadata: "+id);
  if(assets[id]&&stable(assets[id])!==stable(a))throw Error("Refusing to overwrite different atlas asset: "+id);
  const bytes=readBytes(id+".webp");
  const v=verifyAsset(id,a,"atlas",bytes);
  images.set(v.file,bytes);assets[id]=a;
 }
 for(const [id,refs] of Object.entries(pack.links)){
  if(!cardIds.has(id)||!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length||refs.some(ref=>typeof ref!=="string"||!supplied.has(ref)))throw Error("Invalid pack links: "+id);
  for(const ref of refs)linked.add(ref);
  links[id]=[...new Set([...(Object.hasOwn(links,id)?links[id]:[]),...refs])];
 }
 if([...supplied].some(id=>!linked.has(id)))throw Error("Unlinked supplied asset");
 const errs=current.validateGallery(cards,assets,links);if(errs.length)throw Error(errs.join("; "));
 const art=replaceBlock(replaceBlock(source,"ATLAS_ASSETS",assets),"ATLAS_LINKS",links);
 const cache=read("src/sw.template.js"),anchor=",.../* FIELD_EXTRA_CACHE_BEGIN */";
 if(cache.split(anchor).length!==2)throw Error("Cache marker");
 const existing=cacheUrls(cache),extra=Object.values(pack.assets).map(a=>a.path).filter(p=>!existing.includes(p));
 const nextCache=extra.length?cache.replace(anchor,","+extra.map(p=>JSON.stringify(p)).join(",")+anchor):cache;
 pending.set("src/collection-art.js",art);pending.set("src/sw.template.js",nextCache);
 const out=compile(p=>pending.has(p)?pending.get(p):read(p));new Function(out.js);new Function(out.sw);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
 const r=new Function("return "+pre+"\nreturn {Collection,CollectionArt,Catalog,UNITS,PACKS};\n})();")();
 assert.equal(r.Collection.cards.length,77);assert.equal(r.Catalog.create(r.UNITS,r.PACKS).all().length,267);
 assert.deepEqual(r.CollectionArt.validateGallery(r.Collection.cards),[]);
 const urls=cacheUrls(out.sw);for(const [id,refs] of Object.entries(pack.links))for(const ref of refs){
  const g=r.CollectionArt.galleryItem(id,"atlas-"+ref);
  if(!g||g.art.path!==assets[ref].path||!urls.includes(g.art.path))throw Error("Missing runtime gallery link: "+id+"/"+ref);
 }
 pending.set("index.html",out.html);pending.set("sw.js",out.sw);
 return {images,pending,version:out.version,registered:supplied.size,cards:Object.keys(pack.links).length};
}
function install(dir,{check=false,repo=root}={}){
 const read=p=>fs.readFileSync(path.join(repo,p),"utf8");
 const pack=JSON.parse(fs.readFileSync(path.join(dir,"atlas-pack.json"),"utf8"));
 const result=plan(pack,read,name=>fs.readFileSync(path.join(dir,name)));
 // Reject differing destination bytes even if the metadata is otherwise valid.
 for(const [file,bytes] of result.images){const dest=path.join(repo,file);if(fs.existsSync(dest)&&!fs.readFileSync(dest).equals(bytes))throw Error("Refusing to overwrite different file: "+file);}
 if(!check){for(const [file,bytes] of result.images){const dest=path.join(repo,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);}for(const [file,s] of result.pending)fs.writeFileSync(path.join(repo,file),s);}
 return {check,registered:result.registered,cards:result.cards,cacheVersion:result.version,files:[...result.images.keys(),...result.pending.keys()]};
}
if(require.main===module){try{const args=process.argv.slice(2),dirs=args.filter(x=>x!=="--check");if(dirs.length!==1)throw Error("Usage: node scripts/install-atlas-art.cjs <pack-directory> [--check]");console.log(JSON.stringify(install(path.resolve(dirs[0]),{check:args.includes("--check")}),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={plan,install};
