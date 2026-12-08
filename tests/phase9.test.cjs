const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=vm.runInNewContext(pre+"\nreturn {Field,FieldArt,FieldViews,Collection,CollectionViews,Catalog,Academy,UNITS,PACKS};\n})();");
const verifyArt=function verifyArt(r){const {Field,FieldArt,FieldViews,Collection,CollectionViews,Catalog,Academy,UNITS,PACKS}=r;let n=0,points=0;const ck=(x,m)=>{n++;if(!x)throw Error(m);};ck(FieldArt.validate().length===0,"art mapping "+FieldArt.validate().join(","));ck(Object.keys(FieldArt.scenes).length===5,"all five scenes");const storage={getItem:()=>null,setItem:()=>{}};const list=FieldViews.list(storage);for(const id of Field.ids){const a=FieldArt.scenes[id];ck(list.includes(a.path),id+" list art");let s=Field.create(id);for(let i=0;i<s.steps.length;i++){const stage=Field.stage(s);const view=FieldArt.render(s);ck(view.includes(a.path),id+" stage art");ck(view.includes('data-action="field-zoom"'),id+" zoom");s.artZoom=true;ck(FieldArt.render(s).includes("field-photo zoomed"),id+" expanded");s.artZoom=false;points+=stage.records.length;for(const rec of stage.records){ck(view.includes('data-id="'+rec.id+'"'),id+" point");ck(Field.find(s,rec.id),"find");}ck(FieldArt.render(s).includes("field-hotspot found"),"found");for(const rec of stage.required)Field.choose(s,rec);Field.answer(s,stage.answer);if(Field.checkpointNeeded(s)){Field.measure(s);Field.selectLoss(s,5);Field.measure(s);}ck(Field.submit(s),"solve");Field.advance(s);}ck(s.done,"mission done");}ck(points===52,"52 hotspots");const cards=Collection.stats({solved:new Set()},Academy.initial(),Catalog.create(UNITS,PACKS)).items.filter(x=>x.kind==="archive");ck(cards.length===5,"five archives");for(const c of cards){ck(CollectionViews.cards([c],new Set()).includes(FieldArt.scenes[c.ref].path),"archive card art");const detail=CollectionViews.detail(c,new Set());ck(detail.includes("art-preview-detail"),"archive detail");ck(detail.includes('data-action="field-open"'),"archive exploration link");}return n;};
test("all five scenes, 52 hotspots, zoom and archive navigation",()=>assert.ok(verifyArt(r)>180));
const assets=[
  {
    "path": "assets/field/mission-pond.webp",
    "bytes": 155156,
    "hash": "cff3ec3d7117c85e555d4b78604d9b539131241b8f14fe2df195e4ba3d4c3775",
    "sha": "62de68126c6b2ee41b0e74a8429f77c80443de0b"
  },
  {
    "path": "assets/field/mission-river.webp",
    "bytes": 139064,
    "hash": "d274b230e85cdc5fb9bcaf142e9e8f2f126251cd3edcd1d699d6c416d4c5a834",
    "sha": "9ac4165e407c3a31dbf7aeef088e028908fbdf42"
  },
  {
    "path": "assets/field/mission-fossil.webp",
    "bytes": 159526,
    "hash": "b6de6603d9a4e02175c2c1cf22effc663926c6486ca819753206da32e12731d3",
    "sha": "17798707ec9dfdf275978e60aab9562db5cea4ba"
  },
  {
    "path": "assets/field/mission-moon.webp",
    "bytes": 136438,
    "hash": "387b37009fed42b4d83f6a709b36c7c29829e78fb807308bd7b6fe0a434b490a",
    "sha": "c9a0bc144062b82b246f700690cc7c71cab376fe"
  }
];
test("four generated WebP images match source hashes and are cached",()=>{for(const a of assets){const b=fs.readFileSync(path.join(__dirname,"..",a.path));assert.equal(b.length,a.bytes);assert.equal(b.toString("ascii",8,12),"WEBP");assert.equal(crypto.createHash("sha256").update(b).digest("hex"),a.hash);assert.ok(out.sw.includes("./"+a.path+"?v="+a.sha.slice(0,12)));}});
