const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/magnet-lab.html"),"utf8");
const source=page.match(/<script id="magnet-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="magnet-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nMagnetLab;"),plain=x=>JSON.parse(JSON.stringify(x)),all=L.keys.reduce((a,k)=>a.flatMap(p=>L.options[k].map(v=>({...p,[k]:v}))),[{}]);
test("128 conditions: right-hand rule, actual current, excitation, finite air-core field and nonnumeric iron core",()=>{
 assert.equal(all.length,128);
 for(const p of all){
  const r=L.compute(p),i=p.power==="on"?p.current/1000:0,ni=i*p.turns;
  assert.equal(r.currentMA,i*1000);assert.ok(Math.abs(r.ampereTurns-ni)<1e-12);
  assert.equal(r.left,i===0?null:p.direction==="ccw"?"N":"S");
  assert.equal(r.right,i===0?null:p.direction==="ccw"?"S":"N");
  if(p.core==="iron")assert.equal(r.airMilliTesla,null);
  else{
   // independent numerical integration of thin circular turns along the fixed length
   let sum=0;const steps=1000,Lm=.06,R=.012,mu=4*Math.PI*1e-7;
   for(let j=0;j<steps;j++){const x=(j+.5)*Lm/steps-Lm/2;sum+=mu*i*(p.turns/steps)*R*R/(2*(x*x+R*R)**1.5);}
   assert.ok(Math.abs(r.airMilliTesla-sum*1000)<1e-6);
  }
  const rev=L.compute({...p,direction:p.direction==="ccw"?"cw":"ccw"});
  assert.equal(rev.left,r.right);assert.equal(rev.right,r.left);assert.equal(rev.ampereTurns,r.ampereTurns);
 }
 assert.equal(L.compute({...all[0],turns:0}),null);
});
test("fair comparisons and appropriate predictions; no unobserved graph or duplicate records",()=>{
 let n=0;
 for(const p of all)for(const k of L.keys)for(const v of L.options[k].filter(v=>v!==p[k])){
  const s=L.create(),records=[];s.params=p;assert.ok(L.setGuide(s,k));assert.equal(L.observe(s,records),false);
  assert.ok(L.predict(s,L.question(s,records).correct,records));assert.ok(L.observe(s,records));assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);
  assert.ok(L.choose(s,k,v));assert.ok(L.predict(s,L.question(s,records).correct,records));assert.equal(L.observe(s,[]),false);
  const q=L.question(s,records);assert.equal(q.type,k==="core"&&p.power==="on"?"core":["turns","current","power"].includes(k)?"excitation":"pole");
  assert.equal(L.graphRows(records,p,k).filter(x=>x.result!==null).length,1);assert.ok(L.observe(s,records));assert.ok(L.record(s,records));
  assert.equal(L.graphRows(records,p,k).filter(x=>x.result!==null).length,2);n++;
 }
 assert.equal(n,1152);
});
test("independent storage, protection of unsupported or damaged records",()=>{
 const mem=new Map([["scidet_simulation_v1:sim-ohm",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,[all[0],all[1]]));assert.ok(L.save(store,[all[1],all[2]]));assert.deepEqual(plain(L.load(store).records),plain(all.slice(0,3)));assert.equal(mem.get("scidet_simulation_v1:sim-ohm"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,[all[3]]),false);assert.equal(mem.get(L.key),raw);}
});
test("small-school list and atlas routes, generated cache and script syntax",()=>{
 assert.ok(out.html.includes('href="./docs/magnet-lab.html"'));assert.ok(out.sw.includes('"./docs/magnet-lab.html"'));new vm.Script(source);new vm.Script(controller);
 const view=fs.readFileSync(path.join(__dirname,"../src/collection-views.js"),"utf8");assert.ok(view.includes('x.id==="knowledge-g5_09"'));
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {SimulationViews};\n})();");
 const store={getItem:()=>null};for(const g of ["all",3,4,5,6,7,8,9])assert.equal(r.SimulationViews.list(store,g).includes('href="./docs/magnet-lab.html"'),g==="all"||g===5);
});
test("DOM double: prediction, current reversal, switch, core and recorded-only graph",()=>{
 const nodes=new Map(),allNodes=[],mem=new Map();
 const make=()=>{const o={hidden:false,disabled:false,textContent:"",dataset:{},style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}};allNodes.push(o);return o;};
 const get=id=>{if(!nodes.has(id)){const n=make();n.id=id;nodes.set(id,n);}return nodes.get(id);};
 const doc={getElementById:get,querySelectorAll:s=>allNodes.filter(b=>Object.hasOwn(b.dataset,s.slice(6,-1))),createElement:make};
 const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),pick=(group,key,value,extra={})=>{const b=get(group).children.find(b=>b.dataset[key]===value&&Object.entries(extra).every(([k,v])=>b.dataset[k]===v))||allNodes.find(b=>b.dataset[key]===value&&Object.entries(extra).every(([k,v])=>b.dataset[k]===v));assert.ok(b);get(group).click({target:{closest:()=>b}});};
 const param=(k,v)=>pick("conditions","param",k,{value:String(v)});
 assert.equal(get("result").hidden,true);assert.equal(get("observe").disabled,true);click("observe");assert.equal(get("result").hidden,true);
 pick("predictions","predict","N");click("observe");assert.equal(get("leftPole").textContent,"N");assert.equal(get("axisArrow").attributes.d,"M285 130H175");assert.equal(get("currentArrow").attributes.d,"M345 118A20 20 0 1 0 365 138");assert.equal(Number(get("coil0").attributes.cx),166);assert.ok(Math.abs(Number(get("coil11").attributes.cx)-290.2)<1e-9);assert.equal(get("excitation").textContent,"20 A・回");assert.equal(get("airValue").hidden,true);click("record");
 pick("guideChoices","guide","direction");param("turns",200);assert.ok(get("conditionLabel").textContent.includes("100回"));param("direction","cw");pick("predictions","predict","S");click("observe");assert.equal(get("leftPole").textContent,"S");assert.equal(get("rightPole").textContent,"N");assert.equal(get("axisArrow").attributes.d,"M175 130H285");assert.equal(get("currentArrow").attributes.d,"M345 118A20 20 0 1 1 325 138");click("record");
 pick("guideChoices","guide","free");param("core","air");param("power","off");pick("predictions","predict","off");click("observe");assert.equal(get("leftPole").textContent,"—");assert.equal(get("excitation").textContent,"0 A・回");assert.equal(get("fieldLines").attributes.visibility,"hidden");assert.equal(get("airValue").hidden,false);click("record");
 assert.equal(JSON.parse(mem.get(L.key)).records.length,3);
 click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");click("projection");assert.equal(get("labMain").attributes["data-projection"],"false");
});
