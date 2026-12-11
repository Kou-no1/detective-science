const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/circuit-lab.html"),"utf8");
const source=page.match(/<script id="circuit-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="circuit-controller">([\s\S]*?)<\/script>/)[1],L=vm.runInNewContext(source+"\nCircuitLab;");
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+" != "+b);
function setup(k,closed=false,voltage=1.5,resistance=20){const s=L.create();L.preset(s,k);return {...s.params,closed,voltage,resistance};}
test("analytic single, series, parallel, switch, shunt, short and floating cases",()=>{
 for(const v of [1.5,3])for(const R of [10,20,40]){
  let r=L.compute(setup("single",false,v,R));near(r.sourceCurrent,v/10);near(r.branches.A.power,v*v/10);assert.equal(r.answer,"A");
  r=L.compute(setup("series",false,v,R));near(r.sourceCurrent,v/20);near(Math.abs(r.branches.A.voltage),v/2);near(r.branches.B.power,v*v/40);assert.equal(r.answer,"both");
  r=L.compute(setup("parallel",false,v,R));near(r.sourceCurrent,v/5);near(Math.abs(r.branches.B.voltage),v);near(r.totalPower,v*v/5);
  r=L.compute(setup("resistor",false,v,R));near(r.sourceCurrent,v/(10+R));near(Math.abs(r.branches.R.voltage),v*R/(10+R));
  r=L.compute(setup("switch",false,v,R));assert.equal(r.status,"open");near(r.sourceCurrent,0);r=L.compute(setup("switch",true,v,R));near(r.sourceCurrent,v/10);
  const p=setup("series",false,v,R);p.wires.push(["A1","A2"]);r=L.compute(p);assert.equal(r.answer,"B");near(r.sourceCurrent,v/10);near(r.branches.A.power,0);
  const direct={...setup("blank",false,v,R),wires:[["P","S1"],["S2","M"]]};assert.equal(L.compute(direct).status,"open");r=L.compute({...direct,closed:true});assert.equal(r.status,"short");assert.equal(r.sourceCurrent,null);assert.equal(r.branches,null);
  r=L.compute({...setup("blank",false,v,R),wires:[["A1","B2"],["A2","B1"]]});assert.equal(r.potentials.A1,null);near(r.totalPower,0);
 }
});
test("10,280 circuit configurations: Kirchhoff junction law and power conservation",()=>{
 let n=0,shorts=0;
 function verify(p){const r=L.compute(p);assert.ok(r);n++;if(r.status==="short"){shorts++;assert.equal(r.sourceCurrent,null);return;}const sums={};for(const [k,a,b] of [["A","A1","A2"],["B","B1","B2"],["R","R1","R2"]]){const x=r.branches[k],u=r.nodes[a],v=r.nodes[b];sums[u]=(sums[u]||0)+x.current;sums[v]=(sums[v]||0)-x.current;near(x.power,x.current*x.current*x.resistance);near(x.current*x.resistance,x.voltage);}for(const [node,sum] of Object.entries(sums))near(sum,node===r.nodes.P?r.sourceCurrent:node===r.nodes.M?-r.sourceCurrent:0);near(r.totalPower,p.voltage*r.sourceCurrent);assert.ok(r.sourceCurrent>=0);for(const v of Object.values(r.potentials))assert.ok(v===null||v>=-1e-9&&v<=p.voltage+1e-9);}
 const t=L.terminals.slice(0,8),blocks=[];
 function visit(i){if(i===t.length){const wires=blocks.flatMap(b=>b.slice(1).map(x=>[b[0],x]));for(const closed of [false,true])verify({voltage:1.5,resistance:20,closed,wires});return;}for(const group of blocks){group.push(t[i]);visit(i+1);group.pop();}blocks.push([t[i]]);visit(i+1);blocks.pop();}
 visit(0);assert.equal(n,8280);let seed=87231;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<2000;i++){const wires=[];for(let a=0;a<10;a++)for(let b=a+1;b<10;b++)if(random()<.13)wires.push([L.terminals[a],L.terminals[b]]);verify({voltage:i%2?3:1.5,resistance:[10,20,40][i%3],closed:i%3===0,wires});}
 assert.equal(n,10280);assert.ok(shorts>0);
});
test("prediction, canonical wire identity, restore and protected storage",()=>{
 const s=L.create(),rows=[];assert.equal(L.observe(s),false);assert.equal(L.select(s,"P"),"selected");assert.equal(L.select(s,"A1"),"connected");assert.equal(L.select(s,"A2"),"selected");assert.equal(L.select(s,"M"),"connected");assert.equal(L.connect(s,"A1","P"),false);assert.equal(L.connect(s,"P","P"),false);
 assert.ok(L.predict(s,"A"));assert.ok(L.observe(s));assert.ok(L.record(s,rows));assert.equal(L.record(s,rows),false);assert.ok(L.change(s,"voltage",3));assert.equal(s.phase,"ready");assert.equal(L.record(s,rows),false);assert.ok(L.restore(s,rows[0]));assert.equal(s.params.voltage,1.5);
 assert.equal(L.id(rows[0]),L.id({...rows[0],wires:rows[0].wires.map(w=>[...w].reverse()).reverse()}));
 const mem=new Map([["scidet_simulation_v1:sim-ohm",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,rows));assert.ok(L.save(store,rows));assert.equal(L.load(store).rows.length,1);assert.equal(mem.get("scidet_simulation_v1:sim-ohm"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,rows),false);assert.equal(mem.get(L.key),raw);}
 const q=L.create();L.connect(q,"P","M");L.predict(q,"short");L.observe(q);assert.equal(L.record(q,[]),false);
});
test("circuit route, cache and standalone script syntax",()=>{
 assert.ok(out.sw.includes('"./docs/circuit-lab.html"'));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/circuit-lab.html"'),m.id==="sim-ohm");
});
test("DOM double: free wires, prediction, short protection, record, restore and compare",()=>{
 const nodes=new Map(),all=[],mem=new Map();const make=()=>{const o={hidden:false,disabled:false,textContent:"",innerHTML:"",dataset:{},style:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}};all.push(o);return o;};
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};for(const terminal of L.terminals){const b=make();b.dataset={terminal};}for(const predict of Object.keys(L.labels)){const b=make();b.dataset={predict};}for(const preset of Object.keys(L.presets)){const b=make();b.dataset={preset};}
 const doc={getElementById:get,querySelectorAll:s=>all.filter(b=>Object.hasOwn(b.dataset,s.slice(6,-1))),createElement:make},win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),pick=(group,k,v)=>{const b=get(group).children.find(b=>b.dataset[k]===v)||all.find(b=>b.dataset[k]===v);assert.ok(b);get(group).click({target:{closest:()=>b}});};
 for(const t of ["P","A1","A2","M"])pick("terminalControls","terminal",t);assert.equal(get("wireCount").textContent,"2本の導線");assert.equal(get("run").disabled,true);pick("predictions","predict","A");click("run");assert.equal(get("sourceCurrent").textContent,"150 mA");click("record");
 pick("presetChoices","preset","parallel");pick("predictions","predict","both");click("run");assert.equal(get("sourceCurrent").textContent,"300 mA");click("record");
 pick("compareA","compare","0");pick("compareB","compare","1");assert.equal(get("compareResult").hidden,false);assert.ok(get("compareCondition").textContent.includes("導線"));
 pick("terminalControls","terminal","P");pick("terminalControls","terminal","M");pick("predictions","predict","short");click("run");assert.equal(get("shortNotice").hidden,false);assert.equal(get("normalResult").hidden,true);assert.equal(get("record").disabled,true);click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);
 pick("recordBody","restore","0");assert.equal(get("result").hidden,true);assert.equal(get("wireCount").textContent,"2本の導線");click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");
});
