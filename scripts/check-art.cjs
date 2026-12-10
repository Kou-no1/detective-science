// Read-only integrity audit for every registered field and collection WebP.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm"),assert=require("node:assert/strict");
const {dimensions}=require("./install-field-art.cjs");
const digest=(kind,bytes)=>crypto.createHash(kind).update(bytes).digest("hex");
const plain=value=>JSON.parse(JSON.stringify(value));
function verifyAsset(id,a,folder,bytes){
 const file="assets/"+folder+"/"+id+".webp";
 assert.match(id,/^[a-z0-9-]+$/,"invalid asset ID");
 assert.match(a.gitSha,/^[a-f0-9]{40}$/,"invalid Git SHA: "+id);
 assert.equal(a.path,"./"+file+"?v="+a.gitSha.slice(0,12),"invalid URL: "+id);
 assert.ok(typeof a.alt==="string"&&a.alt.trim(),"missing alt: "+id);
 assert.ok(Buffer.isBuffer(bytes),"missing file: "+file);
 assert.equal(digest("sha1",Buffer.concat([Buffer.from("blob "+bytes.length+"\0"),bytes])),a.gitSha,"Git blob mismatch: "+id);
 if(a.bytes!==undefined)assert.equal(bytes.length,a.bytes,"size mismatch: "+id);
 if(a.sha256!==undefined)assert.equal(digest("sha256",bytes),a.sha256,"SHA-256 mismatch: "+id);
 if(folder==="collection"||folder==="atlas"||id.startsWith("field-")){
  assert.match(a.sha256,/^[a-f0-9]{64}$/,"missing SHA-256: "+id);
  assert.ok(Number.isSafeInteger(a.bytes)&&a.bytes>0,"missing size: "+id);
  assert.ok(typeof a.genId==="string"&&a.genId.trim(),"missing generation ID: "+id);
 }
 assert.deepEqual(dimensions(bytes),[a.width,a.height],"dimension mismatch: "+id);
 return {id,file,bytes:bytes.length};
}
function cacheUrls(source){
 const scope="https://example.test/detective-science/";
 const urls=vm.runInNewContext(source+"\n;assets;",{URL,self:{registration:{scope},addEventListener(){}}},{timeout:1000});
 const result=Array.from(urls,url=>url.startsWith(scope)?"./"+url.slice(scope.length):url);
 assert.equal(new Set(result).size,result.length,"duplicate service-worker cache URL");
 return result;
}
function audit(repo=path.resolve(__dirname,"..")){
 const read=p=>fs.readFileSync(path.join(repo,p),"utf8");
 const context=vm.runInNewContext(read("src/field-art.js")+"\n"+read("src/collection-art.js")+"\n;({FieldArt,CollectionArt});",{}, {timeout:1000});
 const f=context.FieldArt,c=context.CollectionArt,manifest=JSON.parse(read("field-art-manifest.json"));
 assert.deepEqual(plain(f.extras),manifest,"field manifest differs from runtime registry");
 const template=cacheUrls(read("src/sw.template.js")),built=cacheUrls(read("sw.js"));
 assert.deepEqual(template,built,"generated service-worker cache differs from template");
 const entries=[];
 for(const [folder,registry] of [["field",{...f.scenes,...f.extras}],["collection",c.assets],["atlas",c.atlasAssets]]){
  for(const [id,a] of Object.entries(registry)){
   const file="assets/"+folder+"/"+id+".webp";
   // Validate the ID before reading a path derived from it.
   assert.match(id,/^[a-z0-9-]+$/,"invalid asset ID");
   const bytes=fs.readFileSync(path.join(repo,file));
   entries.push(verifyAsset(id,a,folder,bytes));
   assert.ok(template.includes(a.path),"asset missing from offline cache: "+id);
  }
 }
 for(const [id,ref] of Object.entries(c.aliases))assert.ok(Object.hasOwn(c.assets,ref),"missing collection reference: "+id);
 const cardData=JSON.parse(read("data/collection.json")).cards;
 assert.deepEqual(plain(c.validateGallery(cardData)),[],"gallery metadata or reference mismatch");
 const artCache=template.filter(url=>/^\.\/assets\/(field|collection|atlas)\/.*\.webp\?/.test(url));
 assert.equal(artCache.length,entries.length,"unregistered or stale image cache entry");
 return {field:Object.keys(f.scenes).length+Object.keys(f.extras).length,collection:Object.keys(c.assets).length,atlas:Object.keys(c.atlasAssets).length,total:entries.length,bytes:entries.reduce((sum,e)=>sum+e.bytes,0)};
}
if(require.main===module){try{console.log(JSON.stringify(audit(),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={audit,verifyAsset,cacheUrls};
