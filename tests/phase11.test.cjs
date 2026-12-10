const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=vm.runInNewContext(pre+"\nreturn {UNITS,PACKS,ACADEMY,Catalog,Academy,AcademyViews,Views,Collection,CollectionViews,CollectionArt,FieldArt};\n})();");
const verify=function verify(r){const {UNITS,PACKS,Catalog,Academy,AcademyViews,Collection,CollectionViews,CollectionArt,FieldArt}=r,cat=Catalog.create(UNITS,PACKS),stats=Collection.stats({solved:new Set()},Academy.initial(),cat);let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};ck(cat.all().length===267,"case count");ck(Collection.cards.length===77,"card count");ck(CollectionArt.validate(Collection.cards).length===0,"art validation");const coverage=CollectionArt.coverage(Collection.cards),expanded=Object.hasOwn(CollectionArt.assets,"tool-lab-lever");const legacy=CollectionArt.legacyCoverage(Collection.cards);ck(legacy.illustrated===(expanded?29:23)&&legacy.dedicated===(expanded?8:4)&&legacy.references===(expanded?16:14)&&legacy.fieldReferences===9&&legacy.archives===5&&coverage.illustrated===legacy.illustrated+CollectionArt.atlasStats(Collection.cards).newlyIllustrated,"coverage");for(const c of stats.items){const a=CollectionArt.get(c.id);const view=CollectionViews.cards([c],new Set()),detail=CollectionViews.detail(c,new Set());if(a){ck(view.includes(a.path),c.id+" list art");ck(detail.includes(a.path),c.id+" detail art");ck(detail.includes('data-action="art-open"'),c.id+" enlarge");ck(detail.includes(a.caption),"caption");if(a.kind==="instrument")ck(AcademyViews.lab(Academy.startLab(c.ref)).includes(a.path),"lab art");}else{ck(!view.includes('data-art-image="true"'),c.id+" no invented image");ck(!detail.includes('data-action="art-open"'),c.id+" no empty dialog");}}const filter={kind:"all",category:"all",state:"all",grade:"all",query:"",image:"yes"};ck(Collection.filter(stats.items,filter,new Set()).length===coverage.illustrated,"image filter");ck(Collection.filter(stats.items,{...filter,kind:"instrument"},new Set()).length===coverage.dedicated,"instrument filter");ck(Collection.filter(stats.items,{...filter,image:"all"},new Set()).length===77,"reset");ck(CollectionViews.page(stats,filter).includes("画像付き "+coverage.illustrated+" / 77"),"coverage UI");ck(CollectionViews.filters(filter).includes('data-group="image"'),"filter UI");ck(CollectionArt.get("__proto__")===null,"unknown art");ck(FieldArt.validate().length===0,"existing field scenes");return n;};
const smoke=function smoke(js){const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",src:"",alt:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};new Function("document","window","navigator","location",js)(doc,win,{},loc);const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};click("mode",{mode:"collection"});click("collection-filter",{group:"image",id:"yes"});ck(el("collectionResultCount").textContent===r.CollectionArt.coverage(r.Collection.cards).illustrated+"件のカード","image filter");click("collection-open",{id:"tool-lab-mass"});ck(el("academyPanel").innerHTML.includes("tool-lab-mass.webp"),"detail");click("art-open",{id:"tool-lab-mass"});ck(el("artModal").open===true&&el("artModalImage").src.includes("tool-lab-mass.webp"),"open");events.error({target:el("artModalImage"),}); // event target ID must be set on the stub below
el("artModalImage").id="artModalImage";events.error({target:el("artModalImage")});ck(el("artModalImage").hidden===true&&el("artModalStatus").textContent.includes("画像を表示できません"),"failure");click("art-close");ck(el("artModal").open===false,"close");click("art-open",{id:"tool-lab-pendulum"});ck(!el("artModalImage").hidden&&el("artModalImage").src.includes("pendulum"),"restore after error");click("art-close");click("collection-back");click("collection-reset");ck(el("collectionResultCount").textContent==="77件のカード","reset");return n;};
test("collection art coverage, original cases and references",()=>assert.ok(verify(r)>180));
test("illustrated filter, zoom modal and error fallback in DOM doubles",()=>assert.equal(smoke(out.js),7));
const assets=[
  {
    "asset": "assets/collection/tool-lab-mass.webp",
    "id": "tool-lab-mass",
    "width": 768,
    "height": 512,
    "bytes": 56926,
    "sha256": "2387b755006b0865f457394c2412bf3cf2ba8f1c03b375e96745dc64735b7554",
    "gitSha": "59a0fbcfe8c5e44de857014c9d75bdff20dda228",
    "alt": "透明な風防、金属製の計量皿、表示部のある電子てんびん。表示は空欄の器具イメージ。"
  },
  {
    "asset": "assets/collection/tool-lab-pendulum.webp",
    "id": "tool-lab-pendulum",
    "width": 768,
    "height": 512,
    "bytes": 35962,
    "sha256": "52b5f29af75ad880663315d51086eeb28212ddf014a6ca2318b04afe6ed78fd8",
    "gitSha": "1e4502e389e2464c8e64084fa713c4de4d89e5ca",
    "alt": "スタンドの固定具から細い糸で金属球をつるしたふりこ実験器。"
  },
  {
    "asset": "assets/collection/tool-lab-germination.webp",
    "id": "tool-lab-germination",
    "width": 768,
    "height": 512,
    "bytes": 61444,
    "sha256": "0808ec69d85b73600ba4563d62dd8a8cac481e413c4389517e697ffb9614e7d4",
    "gitSha": "59b7a89f45aa53e2e14ba90c6489e4c693450f5a",
    "alt": "湿らせた綿を入れた皿に、豆の種から根や芽が出ていく様子を並べたイメージ。"
  },
  {
    "asset": "assets/collection/tool-lab-litmus.webp",
    "id": "tool-lab-litmus",
    "width": 768,
    "height": 512,
    "bytes": 54300,
    "sha256": "0b3301dcb09f688158b79e348ffcd8e6f8fa50c31610dbca6d7c54beae3334c0",
    "gitSha": "5c99fae652835ebca44cfaa51d53436d02a79574",
    "alt": "赤色と青色のリトマス紙、空のビーカー、白い反応皿を並べた器具のイメージ。"
  }
];
test("four real WebP assets have matching hashes and offline URLs",()=>{for(const a of assets){const b=fs.readFileSync(path.join(__dirname,"..",a.asset));assert.equal(b.length,a.bytes);assert.equal(b.toString("ascii",8,12),"WEBP");assert.equal(crypto.createHash("sha256").update(b).digest("hex"),a.sha256);assert.ok(out.sw.includes("./"+a.asset+"?v="+a.gitSha.slice(0,12)));}});
