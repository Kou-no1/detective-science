const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/dissolve-lab.html"),"utf8");
const source=page.match(/<script id="dissolve-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="dissolve-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nDissolveLab;"),plain=x=>JSON.parse(JSON.stringify(x)),all=L.keys.reduce((a,k)=>a.flatMap(p=>L.options[k].map(v=>({...p,[k]:v}))),[{}]);
test("504 conditions: independent solubility conversion, mass conservation, saturation and boundary values",()=>{
 assert.equal(all.length,504);
 const salt={20:26.39,40:26.68,60:27.07},alum={20:11.4,40:23.8,60:57.4};
 for(const p of all){const r=L.compute(p),s=p.material==="salt"?Math.round(salt[p.temperature]/(100-salt[p.temperature])*1000)/10:alum[p.temperature],cap=Math.round(s*p.water);
  assert.equal(r.limit,cap);assert.equal(r.dissolved,Math.min(p.solute*100,cap));assert.equal(r.remaining+r.dissolved,p.solute*100);assert.equal(r.solution+r.remaining,r.total);assert.equal(r.total,(p.water+p.solute)*100);assert.equal(r.saturated,p.solute*100>=cap);assert.ok(Number.isInteger(r.remaining)&&r.remaining>=0);
 }
 assert.equal(L.compute({material:"alum",water:100,temperature:60,solute:60}).remaining,260);
 assert.equal(L.compute({material:"salt",water:50,temperature:20,solute:20}).dissolved,1795);
 assert.equal(L.compute({...all[0],water:0}),null);
});
test("fair comparison, prediction gate, no duplicate records, all cooling pairs preserve mass",()=>{
 let compared=0,cooling=0;
 for(const p of all){
  for(const k of L.keys){const rows=L.graphRows([p],p,k);assert.equal(rows.filter(r=>r.result!==null).length,1);
   for(const v of L.options[k].filter(v=>v!==p[k])){
    const s=L.create();s.params=p;assert.ok(L.setGuide(s,k));assert.equal(L.mix(s,[]),false);assert.ok(L.predict(s,"all"));assert.ok(L.mix(s,[]));const records=[];assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);
    assert.ok(L.choose(s,k,v));assert.ok(L.predict(s,"remaining"));assert.equal(L.mix(s,[]),false);assert.ok(L.mix(s,records));assert.ok(L.record(s,records));assert.equal(L.graphRows(records,p,k).filter(r=>r.result!==null).length,2);compared++;
   }
  }
  for(const to of L.options.temperature.filter(t=>t<p.temperature)){
   const s=L.create();s.params=p;assert.equal(L.cool(s,to),false);L.predict(s,"all");assert.ok(L.mix(s,[]));assert.ok(L.cool(s,to));assert.equal(L.coolingResult(s),null);L.predict(s,"remaining");assert.ok(L.mix(s,[]));const c=L.coolingResult(s),r=L.compute(p),q=L.compute(s.params);assert.equal(c.crystals,r.dissolved-q.dissolved);assert.equal(c.crystals,q.remaining-r.remaining);assert.equal(r.total,q.total);assert.ok(c.crystals>=0);cooling++;
  }
 }
 assert.equal(compared,13104);assert.equal(cooling,504);
});
test("storage isolates records and protects future or corrupt formats",()=>{
 const mem=new Map([["scidet_simulation_v1:sim-mass",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,[all[0],all[1]]));assert.ok(L.save(store,[all[1],all[2]]));assert.deepEqual(plain(L.load(store).records),plain(all.slice(0,3)));assert.equal(mem.get("scidet_simulation_v1:sim-mass"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,[all[3]]),false);assert.equal(mem.get(L.key),raw);}
});
test("linked from mass simulation, cached and standalone script syntax",()=>{
 assert.ok(out.html.includes('href="./docs/dissolve-lab.html"'));assert.ok(out.sw.includes('"./docs/dissolve-lab.html"'));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/dissolve-lab.html"'),m.id==="sim-mass");
});
test("DOM double: add, predict, dissolve, record, cool, fixed conditions and projection",()=>{
 const nodes=new Map(),allNodes=[],mem=new Map();
 const make=()=>{const o={hidden:false,disabled:false,textContent:"",dataset:{},style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}};allNodes.push(o);return o;};
 const get=id=>{if(!nodes.has(id)){const n=make();n.id=id;nodes.set(id,n);}return nodes.get(id);};
 for(const predict of ["all","remaining"]){const b=make();b.dataset={predict};}
 for(const cool of ["40","20"]){const b=make();b.dataset={cool};}
 const doc={getElementById:get,querySelectorAll:s=>allNodes.filter(b=>Object.hasOwn(b.dataset,s.slice(6,-1))),createElement:make};
 const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),pick=(group,key,value,extra={})=>{const b=allNodes.find(b=>b.dataset[key]===value&&Object.entries(extra).every(([k,v])=>b.dataset[k]===v));assert.ok(b);get(group).click({target:{closest:()=>b}});};
 const param=(k,v)=>pick("conditions","param",k,{value:String(v)});
 assert.equal(get("result").hidden,true);assert.equal(get("mix").disabled,true);click("addFive");assert.ok(get("conditionLabel").textContent.includes("5g"));
 param("material","alum");param("temperature",60);param("solute",40);pick("predictions","predict","all");click("mix");assert.equal(get("result").hidden,true);assert.equal(get("reveal").hidden,false);assert.equal(get("record").disabled,true);assert.equal(get("stirRod").attributes.visibility,"visible");click("record");assert.equal(mem.size,0);click("reveal");assert.equal(get("stirRod").attributes.visibility,"hidden");assert.equal(get("dissolved").textContent,"40g");assert.equal(get("remaining").textContent,"0g");click("record");
 pick("coolControls","cool","20");assert.equal(get("result").hidden,true);assert.equal(get("grain0").attributes.visibility,"hidden");pick("predictions","predict","remaining");click("mix");assert.equal(get("result").hidden,true);assert.equal(get("stirRod").attributes.visibility,"hidden");click("reveal");assert.equal(get("dissolved").textContent,"11.4g");assert.equal(get("remaining").textContent,"28.6g");assert.ok(get("coolingNew").textContent.includes("28.6g")&&get("coolingOld").textContent.includes("0g")&&get("crystalLegend").hidden===false);click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);
 pick("guideChoices","guide","temperature");param("water",200);assert.ok(get("conditionLabel").textContent.includes("100g"));param("temperature",40);pick("predictions","predict","remaining");click("mix");click("reveal");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,3);
 click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");click("projection");assert.equal(get("labMain").attributes["data-projection"],"false");
});

test("rounded primary-source hydrate values match all existing conditions and selected temperature indicator",()=>{
 assert.deepEqual(plain(L.solubility.alum),Object.fromEntries([[20,11.4],[40,23.82],[60,57.36]].map(([t,n])=>[t,Math.round(n*10)])));
 assert.deepEqual([20,40,60].map(t=>L.thermometerTop(t)),[86,56,26]);assert.equal(L.thermometerTop(25),null);
});
test("staged mixing and cooling preserve pre-observation mass, lock conditions and reveal only at equilibrium",()=>{
 let n=0,cooling=0;
 for(const p of all){
  const s=L.create(),records=[];s.params=p;
  assert.equal(L.finishMix(s,records),false);assert.equal(L.beginMix(s,records),false);
  L.predict(s,"all");assert.ok(L.beginMix(s,records));assert.equal(s.phase,"mixing");assert.equal(L.record(s,records),false);
  assert.equal(L.choose(s,"water",p.water===50?100:50),false);assert.equal(L.setGuide(s,"water"),false);assert.equal(L.predict(s,"remaining"),false);
  assert.deepEqual(plain(L.visualMass(s)),{oldSolid:p.solute*100,newSolid:0});
  assert.ok(L.finishMix(s,records));const before=L.compute(p);assert.deepEqual(plain(L.visualMass(s)),{oldSolid:before.remaining,newSolid:0});
  const counts=L.grainCounts(L.visualMass(s));assert.equal(counts.oldCount===0,before.remaining===0);assert.equal(counts.newCount,0);assert.ok(counts.oldCount<=25);
  for(const to of L.options.temperature.filter(t=>t<p.temperature)){
   const q=L.create();q.params=p;L.predict(q,"all");L.mix(q,[]);assert.ok(L.cool(q,to));assert.deepEqual(plain(L.visualMass(q)),{oldSolid:before.remaining,newSolid:0});
   L.predict(q,"remaining");assert.ok(L.beginMix(q,[]));assert.equal(L.coolingResult(q),null);assert.deepEqual(plain(L.visualMass(q)),{oldSolid:before.remaining,newSolid:0});
   assert.ok(L.finishMix(q,[]));const v=L.visualMass(q),c=L.coolingResult(q);assert.equal(v.oldSolid,before.remaining);assert.equal(v.newSolid,c.crystals);assert.equal(v.oldSolid+v.newSolid,L.compute(q.params).remaining);
   const counts=L.grainCounts(v);assert.equal(counts.oldCount===0,v.oldSolid===0);assert.equal(counts.newCount===0,v.newSolid===0);assert.ok(counts.oldCount+counts.newCount<=25);cooling++;
  }
  n++;
 }
 assert.equal(n,504);assert.equal(cooling,504);assert.deepEqual(plain(L.grainCounts({oldSolid:1,newSolid:1})),{oldCount:1,newCount:1});
 const s=L.create();L.predict(s,"all");L.beginMix(s,[]);L.prepare(s);assert.equal(L.finishMix(s,[]),false);
});
