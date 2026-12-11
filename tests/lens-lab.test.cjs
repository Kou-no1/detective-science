const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/lens-lab.html"),"utf8");
const source=page.match(/<script id="lens-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="lens-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nLensLab;"),plain=x=>JSON.parse(JSON.stringify(x)),all=L.keys.reduce((a,k)=>a.flatMap(p=>L.options[k].map(v=>({...p,[k]:v}))),[{}]).map(p=>({...p,screen:95}));
function atFocus(p){const r=L.compute(p);return r.kind==="real"?{...p,screen:Math.round((p.lens+r.v)*2)/2}:p;}
test("all 27 optical setups and screen positions: independent thin-lens equation, principal rays, image sign and reachable focus",()=>{
 let n=0;const kinds={real:0,virtual:0,parallel:0};
 for(const p of all){const r=L.compute(p);kinds[r.kind]++;if(r.kind!=="parallel"){assert.ok(Math.abs(1/r.u+1/r.v-1/r.f)<1e-12);assert.equal(Math.sign(r.v),r.kind==="real"?1:-1);assert.equal(Math.sign(r.m),r.kind==="real"?-1:1);
  const y1=L.height-L.height*r.v/r.f,y2=-L.height*r.v/r.u;assert.ok(Math.abs(y1-y2)<1e-12&&Math.abs(y2-r.imageHeight)<1e-12);
  if(r.kind==="real")assert.ok(L.compute(atFocus(p)).focused);else assert.ok(r.m>1);
 }else assert.equal(r.v,null);
 for(let screen=35;screen<=120;screen+=.5){const q={...p,screen},z=L.compute(q);if(screen<=p.lens){assert.equal(z,null);continue;}n++;const rays=L.rays(q);assert.equal(rays.parallel[2][0],screen);assert.equal(rays.central[2][0],screen);assert.ok(Number.isFinite(z.blur)&&z.blur>=0);
  if(z.kind==="real")assert.equal(z.focused,Math.abs(z.s-z.v)<=.5+1e-9);else assert.equal(z.focused,false);
  if(z.kind==="parallel")assert.ok(Math.abs(rays.parallel[2][1]-L.height-rays.central[2][1])<1e-12);
  if(z.kind==="virtual")assert.deepEqual(plain(rays.extension.central[0]),[z.imageX,z.imageHeight]);
 }}
 assert.equal(all.length,27);assert.ok(n>4000);assert.ok(Object.values(kinds).every(x=>x>0));
});
test("all fair comparisons require observed base, preserve screen search and record only focused real images",()=>{
 let n=0;for(const p of all)for(const k of L.keys)for(const v of L.options[k].filter(v=>v!==p[k])){
  const s=L.create(),records=[];s.params=atFocus(p);assert.ok(L.setGuide(s,k));assert.equal(L.observe(s,records),false);
  assert.ok(L.predict(s,L.compute(s.params).kind));assert.ok(L.observe(s,records));assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);
  // Move the screen away before moving a lens that could overlap its previous screen.
  if(s.params.screen<=50)assert.ok(L.choose(s,"screen",95));
  assert.ok(L.choose(s,k,v));assert.ok(L.predict(s,L.compute(s.params).kind));assert.equal(L.observe(s,[]),false);assert.ok(L.observe(s,records));
  const target=atFocus(s.params);if(target.screen!==s.params.screen)assert.ok(L.choose(s,"screen",target.screen));assert.equal(s.phase,"observed");assert.ok(L.record(s,records));
  assert.equal(L.graphRows(records,p,k).filter(x=>x.result!==null).length,2);n++;
 }assert.equal(n,162);
 const s=L.create();L.predict(s,"real");L.observe(s,[]);assert.equal(L.record(s,[]),false);assert.equal(L.choose(s,"screen",s.params.lens),false);assert.equal(L.snap("screen",0,s.params),40.5);
});
test("independent saved conditions, duplicate merge and malformed/future protection",()=>{
 const rows=all.map(atFocus),mem=new Map([["scidet_simulation_v1:sim-lens",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,rows.slice(0,2)));assert.ok(L.save(store,rows.slice(1)));assert.equal(L.load(store).records.length,27);assert.equal(mem.get("scidet_simulation_v1:sim-lens"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,rows),false);assert.equal(mem.get(L.key),raw);}
});
test("lens route, cache and standalone scripts",()=>{
 assert.ok(out.sw.includes('"./docs/lens-lab.html"'));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/lens-lab.html"'),m.id==="sim-lens");
});
test("DOM double: focus search, ray toggle, virtual image, drag cancel, projection",()=>{
 const nodes=new Map(),allNodes=[],mem=new Map();
 const make=()=>{const o={hidden:false,disabled:false,textContent:"",value:"",dataset:{},style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}};allNodes.push(o);return o;};
 const get=id=>{if(!nodes.has(id)){const n=make();n.id=id;nodes.set(id,n);}return nodes.get(id);};
 for(const predict of ["real","virtual","parallel"]){const b=make();b.dataset={predict};}
 const svg=get("bench");let capture=null;svg.setPointerCapture=id=>capture=id;svg.hasPointerCapture=id=>capture===id;svg.releasePointerCapture=id=>{if(capture===id)capture=null;};svg.getScreenCTM=()=>({inverse:()=>({})});svg.createSVGPoint=()=>({x:0,y:0,matrixTransform(){return {x:this.x,y:this.y};}});
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>allNodes.filter(b=>Object.hasOwn(b.dataset,s.slice(6,-1))),createElement:make,addEventListener(){}};
 const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},print(){},addEventListener(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),pick=(group,key,value,extra={})=>{const b=allNodes.find(b=>b.dataset[key]===value&&Object.entries(extra).every(([k,v])=>b.dataset[k]===v));assert.ok(b);get(group).click({target:{closest:()=>b}});};
 const param=(k,v)=>pick("conditions","param",k,{value:String(v)}),screen=v=>get("screenRange").input({target:{value:String(v)}});
 assert.equal(get("result").hidden,true);assert.equal(get("observe").disabled,true);pick("predictions","predict","real");click("observe");assert.equal(get("record").disabled,true);assert.equal(get("imageInfo").hidden,true);screen(80);assert.equal(get("record").disabled,false);assert.equal(get("imageInfo").hidden,false);assert.ok(get("previewStatus").textContent.includes("はっきり"));click("record");
 click("toggleRays");assert.equal(get("rayGroup").attributes.visibility,"visible");param("lens",30);param("object",20);pick("predictions","predict","virtual");click("observe");assert.equal(get("previewArrow").attributes.visibility,"hidden");assert.equal(get("resultKind").textContent,"虚像（正立・拡大）");click("toggleRays");assert.equal(get("virtualGroup").attributes.visibility,"visible");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);
 const ev=(k,x,y=150)=>({target:{id:k+"Handle"},clientX:x,clientY:y,pointerId:1,button:0,isPrimary:true,preventDefault(){}});
 svg.pointerdown(ev("screen",350));svg.pointermove(ev("screen",430));svg.pointercancel(ev("screen",430));assert.equal(capture,null);assert.ok(get("conditionLabel").textContent.includes("スクリーン 80cm"));
 svg.pointerdown(ev("screen",350));svg.pointermove(ev("screen",430));svg.pointerup(ev("screen",430));assert.ok(get("conditionLabel").textContent.includes("スクリーン 100cm"));assert.equal(capture,null);
 click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");click("projection");assert.equal(get("labMain").attributes["data-projection"],"false");
});
