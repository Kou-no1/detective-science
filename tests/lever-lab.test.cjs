const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/lever-lab.html"),"utf8");
const source=page.match(/<script id="lever-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="lever-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nLeverLab;"),plain=x=>JSON.parse(JSON.stringify(x)),all=L.keys.reduce((a,k)=>a.flatMap(p=>L.options[k].map(v=>({...p,[k]:v}))),[{}]);
test("all 324 lever conditions: independent SI moments, symmetry, result, geometry and snapping",()=>{
 assert.equal(all.length,324);let balanced=0;
 for(const p of all){const r=L.compute(p),a=(p.leftMass/1000)*9.8*(p.leftDistance/100),b=(p.rightMass/1000)*9.8*(p.rightDistance/100);
  assert.ok(Math.abs(r.leftNm-a)<1e-12&&Math.abs(r.rightNm-b)<1e-12);
  assert.equal(r.result,Math.abs(a-b)<1e-12?"balance":a>b?"left":"right");assert.equal(r.tilt,r.result==="balance"?0:r.result==="left"?-15:15);if(r.result==="balance")balanced++;
  const reversed=L.compute({leftMass:p.rightMass,leftDistance:p.rightDistance,rightMass:p.leftMass,rightDistance:p.leftDistance});assert.equal(reversed.left,r.right);assert.equal(reversed.right,r.left);assert.equal(reversed.tilt,r.tilt===0?0:-r.tilt);
  for(const side of ["left","right"]){const d=p[side+"Distance"],point=L.point(side,d,r.tilt),rest=L.point(side,d,0);assert.ok(Math.abs(Math.hypot(point.x-240,point.y-95)-d*5.5)<1e-10);assert.equal(L.snapDistance(side,rest.x),d);assert.equal(point.y>95,r.tilt!==0&&(side==="left"?r.tilt<0:r.tilt>0));}
 }
 assert.ok(balanced>18);assert.equal(L.compute({...all[0],leftMass:0}),null);assert.equal(L.snapDistance("right",240),5);assert.equal(L.snapDistance("left",-100),30);
});
test("all fair comparisons, recorded-only graph and result gating",()=>{
 let n=0;for(const p of all)for(const key of L.keys){
  const rows=L.graphRows([p],p,key);assert.equal(rows.filter(r=>r.result!==null).length,1);
  for(const q of all.filter(x=>L.comparable(p,x,key))){
   n++;const s=L.create();s.params=p;assert.ok(L.setGuide(s,key));assert.equal(L.release(s,[]),false);
   assert.ok(L.predict(s,"balance"));assert.ok(L.release(s,[]));const records=[];assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);
   assert.ok(L.choose(s,key,q[key]));assert.equal(L.release(s,records),false);assert.ok(L.predict(s,"left"));assert.equal(L.release(s,[]),false);assert.ok(L.release(s,records));assert.ok(L.record(s,records));
   assert.equal(L.graphRows(records,p,key).filter(x=>x.result!==null).length,2);assert.ok(L.goals(records).comparisons.find(x=>x.key===key).done);
  }
 }assert.equal(n,4536);
});
test("independent versioned storage preserves old keys and refuses damaged or future data",()=>{
 const mem=new Map([["scidet_pendulum_lab_v1",'{"version":1,"records":[]}'],["scidet_simulation_v1:sim-lever",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,[all[0],all[1]]));assert.ok(L.save(store,[all[1],all[2]]));assert.deepEqual(plain(L.load(store).records),plain(all.slice(0,3)));
 assert.equal(mem.get("scidet_pendulum_lab_v1"),'{"version":1,"records":[]}');assert.equal(mem.get("scidet_simulation_v1:sim-lever"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,[all[3]]),false);assert.equal(mem.get(L.key),raw);}
});
test("dedicated page is reachable only from the lever model and cached",()=>{
 assert.ok(out.html.includes('href="./docs/lever-lab.html"'));assert.ok(out.sw.includes('"./docs/lever-lab.html"'));assert.ok(page.includes('href="../index.html"'));assert.ok(!/(?:src|href)="https?:/.test(page));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/lever-lab.html"'),m.id==="sim-lever");
});
test("DOM double: release, record, drag, fixed conditions, prediction gate, projection",()=>{
 const nodes=new Map(),events={},mem=new Map(),allNodes=[];
 const make=()=>{const o={hidden:false,disabled:false,textContent:"",dataset:{},style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}};allNodes.push(o);return o;};
 const get=id=>{if(!nodes.has(id)){const n=make();n.id=id;nodes.set(id,n);}return nodes.get(id);};
 const svg=get("apparatus");let captured=null;svg.setPointerCapture=id=>captured=id;svg.hasPointerCapture=id=>captured===id;svg.releasePointerCapture=id=>{if(captured===id)captured=null;};svg.getScreenCTM=()=>({inverse:()=>({})});svg.createSVGPoint=()=>({x:0,y:0,matrixTransform(){return {x:this.x,y:this.y};}});
 for(const predict of ["left","balance","right"]){const b=make();b.dataset={predict};}
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>allNodes.filter(b=>Object.hasOwn(b.dataset,s.slice(6,-1))),createElement:make,addEventListener:(n,f)=>events[n]=f};
 const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},addEventListener:(n,f)=>events[n]=f,print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),pick=(group,key,value,extra={})=>{const b=allNodes.find(b=>b.dataset[key]===value&&Object.entries(extra).every(([k,v])=>b.dataset[k]===v));assert.ok(b);get(group).click({target:{closest:()=>b}});};
 const event=(side,x,y=140)=>({target:{id:side+"Handle"},clientX:x,clientY:y,pointerId:1,button:0,isPrimary:true,preventDefault(){}});
 assert.equal(get("result").hidden,true);assert.equal(get("release").disabled,true);click("release");assert.equal(get("result").hidden,true);
 pick("predictions","predict","balance");click("release");assert.equal(get("resultTitle").textContent,"つり合う");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
 click("prepare");svg.pointerdown(event("right",350));svg.pointermove(event("right",405));svg.pointercancel(event("right",405));assert.ok(get("conditionLabel").textContent.includes("右 50g・20cm"));assert.equal(captured,null);
 pick("guideChoices","guide","rightDistance");svg.pointerdown(event("left",130));assert.equal(captured,null);
 svg.pointerdown(event("right",350));svg.pointermove(event("right",405));svg.pointerup(event("right",405));assert.equal(captured,null);assert.ok(get("conditionLabel").textContent.includes("右 50g・30cm"));assert.equal(get("release").disabled,true);
 pick("predictions","predict","right");click("release");assert.equal(get("resultTitle").textContent,"右が下がる");assert.equal(get("beam").attributes.transform,"rotate(15 240 95)");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);
 assert.equal(get("graphRows").children.filter(x=>x.children.length===3).length,2);
 click("restoreBase");assert.ok(get("conditionLabel").textContent.includes("右 50g・20cm"));assert.equal(get("result").hidden,true);
 click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");click("projection");assert.equal(get("labMain").attributes["data-projection"],"false");assert.equal(mem.size,1);
});
