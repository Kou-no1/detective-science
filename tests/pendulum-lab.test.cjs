const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/pendulum-lab.html"),"utf8");
const source=page.match(/<script id="pendulum-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="pendulum-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nPendulumLab;"),plain=v=>JSON.parse(JSON.stringify(v));
function reference(p){const k=Math.sin(p.angle*Math.PI/360),n=2000,h=Math.PI/2/n,f=x=>1/Math.sqrt(1-k*k*Math.sin(x)**2);let sum=f(0)+f(Math.PI/2);for(let i=1;i<n;i++)sum+=(i%2?4:2)*f(i*h);return 4*Math.sqrt(p.length/100/9.8)*sum*h/3;}
test("60 pendulum conditions: independent period integration, angle, mass independence and ten cycles",()=>{
 let n=0;
 for(const length of L.options.length)for(const mass of L.options.mass)for(const angle of L.options.angle){
  const p={length,mass,angle},T=L.period(p);n++;
  assert.ok(Math.abs(T-reference(p))<1e-10);
  assert.equal(T,L.period({...p,mass:25}));
  assert.ok(T>L.smallPeriod(p));
  assert.ok(Math.abs(L.angleAt(p,0)-angle)<1e-9);
  assert.ok(Math.abs(L.angleAt(p,T/4))<1e-5);
  assert.ok(Math.abs(L.angleAt(p,T/2)+angle)<1e-5);
  assert.ok(Math.abs(L.angleAt(p,T)-angle)<1e-9);
  assert.ok(Math.abs(L.angleAt(p,T*9.5)+angle)<1e-5);
  assert.ok(L.period({...p,angle:45})>=T);
  const s=L.create(p),records=[];
  assert.equal(L.record(s,records),false);assert.equal(L.advance(s,T),false);
  assert.ok(L.start(s));assert.equal(L.choose(s,"length",25),false);
  for(let i=0;i<5;i++)L.advance(s,T/5);
  assert.equal(L.cycles(s),1);assert.ok(L.pause(s));assert.equal(L.advance(s,T),false);
  assert.ok(L.start(s));L.advance(s,100*T);assert.equal(s.phase,"complete");assert.equal(L.cycles(s),10);assert.equal(s.elapsed,10*T);
  assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);assert.deepEqual(plain(records),[p]);
  L.reset(s);assert.equal(s.elapsed,0);for(let i=0;i<10;i++){assert.ok(L.step(s));assert.equal(L.cycles(s),i+1);}
  assert.equal(s.phase,"complete");assert.equal(L.step(s),false);
 }
 assert.equal(n,60);assert.equal(L.period({length:0,mass:25,angle:5}),null);
});
test("only one-condition comparisons and independent saved records with future data protection",()=>{
 const a={length:25,mass:25,angle:5},b={...a,length:50},c={...b,mass:50},d={...c,angle:10};
 assert.deepEqual(plain(L.pairs([a,b,c,d])),[{key:"length",a:0,b:1},{key:"mass",a:1,b:2},{key:"angle",a:2,b:3}]);
 assert.ok(L.pairs([a,d]).every(x=>x.a===null));
 const mem=new Map([["scidet_simulation_v1:sim-pendulum",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,[a,b]));assert.ok(L.save(store,[b,c]));assert.deepEqual(plain(L.read(store).records),[a,b,c]);assert.equal(mem.get("scidet_simulation_v1:sim-pendulum"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,[d]),false);assert.equal(mem.get(L.key),raw);}
});
test("dedicated page is reachable only from the pendulum model and has cached independent assets",()=>{
 assert.ok(out.html.includes('href="./docs/pendulum-lab.html"'));assert.ok(out.sw.includes('"./docs/pendulum-lab.html"'));
 assert.ok(page.includes('href="../index.html"'));assert.ok(!/(?:src|href)="https?:/.test(page));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/pendulum-lab.html"'),m.id==="sim-pendulum");
});
test("DOM double: start, pause, hidden page, step mode, completion and record",()=>{
 const events={},mem=new Map(),nodes=new Map(),buttons=[];
 const make=()=>({hidden:false,disabled:false,textContent:"",value:0,dataset:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 for(const [param,values] of Object.entries(L.options))for(const value of values){const b=make();b.dataset={param,value:String(value)};buttons.push(b);}
 const modes=["live","step"].map(mode=>{const b=make();b.dataset={mode};return b;});
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>s==="[data-param]"?buttons:modes,createElement:make,addEventListener:(n,f)=>events[n]=f};
 let cb=null,id=0;const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:false}),requestAnimationFrame:f=>{cb=f;return ++id;},cancelAnimationFrame:()=>{cb=null;},addEventListener:(n,f)=>events[n]=f};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),frame=t=>{const f=cb;assert.ok(f);f(t);};
 assert.equal(get("count").textContent,"0 / 10 往復");assert.equal(get("record").disabled,true);
 click("start");assert.ok(buttons.every(b=>b.disabled));frame(0);frame(100);assert.equal(get("elapsed").textContent,"0.10 秒");
 click("pause");assert.equal(cb,null);assert.equal(get("phase").textContent,"一時停止");
 click("start");frame(200);doc.hidden=true;events.visibilitychange();assert.equal(cb,null);doc.hidden=false;
 get("modeChoices").click({target:{closest:()=>modes[1]}});click("reset");assert.equal(get("step").hidden,false);
 for(let i=0;i<10;i++)click("step");assert.equal(get("count").textContent,"10 / 10 往復");assert.equal(get("result").hidden,false);
 assert.equal(mem.has(L.key),false);click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
 click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
 const b=buttons.find(x=>x.dataset.param==="length"&&x.dataset.value==="100");get("choices").click({target:{closest:()=>b}});assert.equal(get("count").textContent,"0 / 10 往復");
 for(let i=0;i<10;i++)click("step");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);assert.ok(get("comparisonList").children[0].textContent.includes("比較できた"));
});
