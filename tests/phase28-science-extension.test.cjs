const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
const ids=["sim-water-states","sim-metal-heat","sim-leaf-starch","sim-strata","sim-river-process"];
const all=m=>m.params.reduce((xs,[k,,,vs])=>xs.flatMap(p=>vs.map(v=>({...p,[k]:v}))),[{}]);
test("five new labs: every condition, evidence gate, comparison, isolation and restore",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 for(const id of ["sim-pendulum","sim-permanent-magnet","sim-moon-phase"]){const m=S.get(id),s=S.create(m);S.measure(s);S.save(store,s);}
 const old=[...mem];let count=0,goals=0;
 assert.equal(S.definitions.length,25);
 for(const id of ids){const m=S.get(id),s=S.create(m),rows=all(m);count+=rows.length;goals+=m.tasks.length;
  S.answer(s,m.correct);assert.equal(S.submit(s),false);
  for(const p of rows){for(const [k,v] of Object.entries(p))assert.ok(S.choose(s,k,v));const r=S.compute(m,p);assert.equal(r.length,m.cols.length);assert.ok(r.every(v=>typeof v==="string"||Number.isFinite(v)));assert.ok(S.measure(s));assert.equal(S.measure(s),false);const html=V.view(s);assert.ok(html.includes("science-extension-model"));assert.ok(html.includes("この条件を記録する"));}
  assert.ok(S.goals(m,s.records).every(Boolean));S.answer(s,(m.correct+1)%m.options.length);assert.equal(S.submit(s),false);S.answer(s,m.correct);assert.ok(S.submit(s));assert.ok(V.comparison(s).includes("2つの記録をくらべる"));assert.ok(S.save(store,s));assert.equal(S.load(store,id).records.length,rows.length);assert.equal(S.load(store,id).mastered,true);
  mem.set(S.key(id),'{"version":2}');assert.equal(S.save(store,s),false);assert.equal(mem.get(S.key(id)),'{"version":2}');
 }
 assert.equal(count,43);assert.equal(goals,13);for(const [key,val] of old)assert.equal(mem.get(key),val);
 assert.ok(V.list(store,{group:"earth"}).includes("3 / 25 実験を表示"));assert.ok(V.list(store,{group:"living"}).includes("3 / 25 実験を表示"));
});
test("scientific examples and controlled comparisons",()=>{
 const c=(id,p)=>S.compute(S.get(id),p),g=(id,rows)=>S.goals(S.get(id),rows);
 assert.equal(c(ids[0],{stateProcess:0,stateStep:2})[0],"液体（水）");assert.equal(c(ids[0],{stateProcess:1,stateStep:2})[0],"固体（氷）");assert.equal(c(ids[0],{stateProcess:4,stateStep:0})[0],"気体（水蒸気・見えない）");assert.equal(c(ids[0],{stateProcess:2,stateStep:1})[1],"液面から蒸発");assert.ok(g(ids[0],[{stateProcess:0,stateStep:0},{stateProcess:1,stateStep:1},{stateProcess:1,stateStep:2}]).every(x=>!x));
 assert.equal(c(ids[1],{metalHeat:0,metalTime:1})[0],"温かい");assert.equal(c(ids[1],{metalHeat:1,metalTime:1})[2],"温かい");assert.ok(g(ids[1],[{metalHeat:0,metalTime:0},{metalHeat:1,metalTime:1}]).every(x=>!x));
 assert.equal(c(ids[2],{leafLight:1,leafPart:0})[0],"青紫色になる");assert.equal(c(ids[2],{leafLight:0,leafPart:0})[0],"青紫色にならない");assert.equal(c(ids[2],{leafLight:1,leafPart:1})[0],"青紫色にならない");assert.ok(g(ids[2],[{leafLight:0,leafPart:0},{leafLight:1,leafPart:1}]).every(x=>!x));
 assert.equal(c(ids[3],{sedimentMix:0,depositEvents:3})[0],6);assert.equal(c(ids[3],{sedimentMix:1,depositEvents:2})[2],"古い層の上に重なる");assert.ok(g(ids[3],[{sedimentMix:0,depositEvents:1},{sedimentMix:1,depositEvents:2}]).every(x=>!x));
 assert.equal(c(ids[4],{riverFlow:0,riverGrain:1,riverSite:0})[1],"目立った移動なし");for(const [riverSite,name] of ["侵食","運搬","堆積"].entries())assert.equal(c(ids[4],{riverFlow:1,riverGrain:1,riverSite})[1],name);assert.ok(g(ids[4],[{riverFlow:0,riverGrain:0,riverSite:1},{riverFlow:1,riverGrain:1,riverSite:2}]).every(x=>!x));
});
