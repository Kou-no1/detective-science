// v0.24 collection art installer. Accepts the generated uncompressed ZIP or an extracted directory.
// Never registers an image until its actual bytes, dimensions and both hashes are verified.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {compile}=require("./build.cjs"),{verifyAsset,cacheUrls}=require("./check-art.cjs");
const root=path.resolve(__dirname,".."),ids=["tool-lab-lever","tool-lab-magnet","tool-lab-sound","tool-lab-air"];
const zipHash="990012171a6deb4260ca3d8bb4c20abff0516497c3cff286c8d6a873853a93a2";
const digest=(kind,b)=>crypto.createHash(kind).update(b).digest("hex");
const names=["collection-art-pack.json",...ids.map(id=>id+".webp")];
const newAliases={"knowledge-g3_03":"tool-lab-sound","knowledge-g6_08":"tool-lab-lever"};
function packFiles(input){
 if(fs.statSync(input).isDirectory())return new Map(names.map(name=>[name,fs.readFileSync(path.join(input,name))]));
 const bytes=fs.readFileSync(input);
 if(digest("sha256",bytes)!==zipHash)throw Error("ZIP hash mismatch: use the original v0.24 pack without repacking");
 const entries=new Map();let p=0;
 while(p+30<=bytes.length&&bytes.readUInt32LE(p)===0x04034b50){
  const flags=bytes.readUInt16LE(p+6),method=bytes.readUInt16LE(p+8),compressed=bytes.readUInt32LE(p+18),size=bytes.readUInt32LE(p+22),n=bytes.readUInt16LE(p+26),extra=bytes.readUInt16LE(p+28),start=p+30+n+extra;
  const name=bytes.toString("utf8",p+30,p+30+n);
  if(flags!==0||method!==0||compressed!==size||start+size>bytes.length||!names.includes(name)||entries.has(name))throw Error("Invalid ZIP entry: "+name);
  entries.set(name,bytes.subarray(start,start+size));p=start+size;
 }
 if(entries.size!==names.length||p+4>bytes.length||bytes.readUInt32LE(p)!==0x02014b50)throw Error("Incomplete pack");
 return entries;
}
function registryPlan(source,cache,previous,expected){
 const at=source.lastIndexOf("})({");
 if(at<0)throw Error("Unsupported collection registry format");
 const assets={...previous.assets},aliases={...previous.aliases};
 for(const id of ids){const a=expected[id];if(assets[id]&&JSON.stringify(assets[id])!==JSON.stringify(a))throw Error("Existing different image: "+id);assets[id]=a;}
 for(const [id,ref] of Object.entries(newAliases)){if(aliases[id]&&aliases[id]!==ref)throw Error("Existing different alias: "+id);aliases[id]=ref;}
 const anchor=",.../* FIELD_EXTRA_CACHE_BEGIN */";
 if(!cache.includes(anchor)||cache.indexOf(anchor)!==cache.lastIndexOf(anchor))throw Error("Unsupported cache template");
 const extra=ids.map(id=>expected[id].path).filter(url=>!cache.includes(JSON.stringify(url)));
 const nextCache=extra.length?cache.replace(anchor,","+extra.map(x=>JSON.stringify(x)).join(",")+anchor):cache;
 return {art:source.slice(0,at)+"})("+JSON.stringify(assets,null,2)+","+JSON.stringify(aliases,null,2)+");\n",cache:nextCache};
}
function install(input,{check=false,repo=root}={}){
 const read=p=>fs.readFileSync(path.join(repo,p),"utf8");
 const expected=JSON.parse(read("collection-art-pack-v024.json")),pack=packFiles(input),supplied=JSON.parse(pack.get("collection-art-pack.json").toString("utf8"));
 if(Object.keys(expected).length!==ids.length||Object.keys(supplied).length!==ids.length||ids.some(id=>JSON.stringify(expected[id])!==JSON.stringify(supplied[id])))throw Error("Pack manifest mismatch");
 const assets=new Map();
 for(const id of ids){const b=pack.get(id+".webp"),a=expected[id];const verified=verifyAsset(id,a,"collection",b),dest=path.join(repo,verified.file);
  if(fs.existsSync(dest)&&!fs.readFileSync(dest).equals(b))throw Error("Refusing to overwrite different existing image: "+id);
  assets.set(verified.file,b);
 }
 const current=read("src/collection-art.js"),previous=new Function(read("src/field-art.js")+"\n"+current+"\nreturn CollectionArt;")();
 const plan=registryPlan(current,read("src/sw.template.js"),previous,expected);
 const pending=new Map([["src/collection-art.js",plan.art],["src/sw.template.js",plan.cache]]);
 const pkg=JSON.parse(read("package.json"));if(!["0.23.1","0.23.2","0.23.3","0.23.4","0.23.5","0.23.6","0.23.7","0.23.8","0.23.9","0.23.10","0.23.11","0.23.12","0.23.13","0.23.14","0.23.15","0.23.16","0.23.17","0.23.18","0.23.19","0.23.20","0.23.21","0.23.22","0.23.23","0.23.24","0.23.25","0.23.26","0.23.27","0.23.28","0.23.29","0.23.30","0.23.31","0.23.32","0.23.33","0.23.34","0.23.35","0.23.36","0.23.37","0.23.38","0.24.0"].includes(pkg.version))throw Error("Installer targets v0.23.1–0.23.38 / v0.24.0 only");
 pkg.version="0.24.0";pending.set("package.json",JSON.stringify(pkg,null,2)+"\n");
 const out=compile(p=>pending.has(p)?pending.get(p):read(p));
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
 const r=new Function("return "+pre+"\nreturn {Collection,CollectionArt,CollectionViews,Field,FieldArt,Academy,AcademyViews,Catalog,UNITS,PACKS};\n})();")();
 if(r.Collection.cards.length!==77||r.Field.allIds.length!==11||r.Catalog.create(r.UNITS,r.PACKS).all().length!==267||r.CollectionArt.validate(r.Collection.cards).length)throw Error("Existing curriculum or art registry mismatch");
 const c=r.CollectionArt.legacyCoverage(r.Collection.cards);
 if(c.illustrated!==29||c.dedicated!==8||c.references!==16||c.fieldReferences!==9||c.archives!==5)throw Error("Unexpected coverage: "+JSON.stringify(c));
 const cached=cacheUrls(out.sw);for(const id of ids){const a=r.CollectionArt.get(id);if(a?.path!==expected[id].path||!cached.includes(a.path))throw Error("Missing installed asset "+id);}
 for(const [id,ref] of Object.entries(newAliases))if(r.CollectionArt.get(id)?.sourceId!==ref)throw Error("Missing reference: "+id);
 new Function(out.js);new Function(out.sw);
 pending.set("index.html",out.html);pending.set("sw.js",out.sw);
 const heading="## v0.24.0 鑑定器具の画像拡充";
 let md=read("README.md");
 if(!md.includes(heading)){if(!md.includes("## 未完了"))throw Error("Missing README anchor");md=md.replace(/^v0\.23\.(?:[1-9]|(?:1[0123456789]|2[0123456789]|3[012345678])) — [^\n]+$/m,"v0.24.0 — 鑑定器具の画像拡充（開発候補）").replace("## 未完了",heading+"\n\n- GPT Images制作の器具参考画像4点を個別WebPで追加。全8鑑定器具を画像化し、音・てこの科学知識カードにも関連画像を追加（29/77カード）。既存11現場とその関連リンクを保持。\n- 実ファイルのSHA-256・Git blob SHA・寸法を検証してから登録し、PWAのキャッシュとHTMLを再生成。保存・事件ID・採点条件・無料機能は変更しない。\n- 画像は測定値や正確な器具構造を示す実物写真ではない。実ブラウザ・実機・全npm check・本番公開は別途確認。\n\n## 未完了");}
 pending.set("README.md",md);
 if(!check){for(const [p,b] of assets){const dest=path.join(repo,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b);}for(const [p,s] of pending)fs.writeFileSync(path.join(repo,p),s);}
 return {check,verified:ids.length,coverage:c,version:out.version,files:[...assets.keys(),...pending.keys()]};
}
if(require.main===module){try{const input=process.argv.slice(2).find(x=>x!=="--check");if(!input)throw Error("Usage: node scripts/install-collection-art.cjs <pack.zip or directory> [--check]");console.log(JSON.stringify(install(path.resolve(input),{check:process.argv.includes("--check")}),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={install,registryPlan,packFiles,ids,newAliases};
