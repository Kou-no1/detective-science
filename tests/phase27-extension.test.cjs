const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
const ids=["sim-permanent-magnet","sim-combustion","sim-water-convection","sim-moon-phase"];
const all=m=>m.params.reduce((xs,[k,,,vs])=>xs.flatMap(p=>vs.map(v=>({...p,[k]:v}))),[{}]);
test("new models: all 37 conditions, 12 evidence goals, independent saves and comparisons",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 mem.set(S.key("sim-pendulum"),'{"version":1,"params":{"length":50,"mass":50},"records":[{"length":50,"mass":50}],"choice":null,"mastered":false}');const old=mem.get(S.key("sim-pendulum"));
 assert.equal(S.definitions.length,20);let total=0,goals=0;
 for(const id of ids){const m=S.get(id),s=S.create(m),rows=all(m);total+=rows.length;goals+=m.tasks.length;assert.equal(S.answer(s,m.correct),true);assert.equal(S.submit(s),false);
 for(const p of rows){for(const [k,v] of Object.entries(p))assert.equal(S.choose(s,k,v),true);assert.ok(S.compute(m,p).every(v=>typeof v==="string"||Number.isFinite(v)));assert.equal(S.measure(s),true);assert.equal(S.measure(s),false);assert.ok(V.view(s).includes("extension-model"));}
 assert.ok(S.goals(m,s.records).every(Boolean));assert.equal(S.submit(s),true);assert.equal(S.save(store,s),true);assert.equal(S.load(store,id).mastered,true);assert.equal(S.load(store,id).records.length,rows.length);assert.ok(V.comparison(s).includes("2つの記録をくらべる"));mem.set(S.key(id),'{"version":2}');assert.equal(S.save(store,s),false);assert.equal(mem.get(S.key(id)),'{"version":2}');}
 assert.equal(total,37);assert.equal(goals,12);assert.equal(mem.get(S.key("sim-pendulum")),old);assert.ok(V.list(store,{group:"earth"}).includes("1 / 20 実験を表示"));
});
test("science checks and confounded observations",()=>{
 const calc=(id,p)=>S.compute(S.get(id),p),goals=(id,rows)=>S.goals(S.get(id),rows);
 assert.equal(calc(ids[0],{pole:0,testPiece:5})[0],"しりぞけ合う");assert.equal(calc(ids[0],{pole:1,testPiece:5})[0],"引き合う");assert.equal(calc(ids[0],{pole:1,testPiece:0})[0],"引き付けられる");assert.equal(calc(ids[0],{pole:1,testPiece:1})[0],"目立った動きなし");
 assert.ok(goals(ids[0],[{pole:0,testPiece:0},{pole:1,testPiece:1}]).every(x=>!x));
 assert.equal(calc(ids[1],{gasSupply:1,burnStep:2})[0],"消える");assert.equal(calc(ids[1],{gasSupply:0,burnStep:2})[0],"燃え続ける");assert.ok(goals(ids[1],[{gasSupply:0,burnStep:1},{gasSupply:1,burnStep:2}]).every(x=>!x));
 assert.equal(calc(ids[2],{heatLocation:0,heatStep:1})[3],"温かい水が上がる");assert.ok(goals(ids[2],[{heatLocation:0,heatStep:0},{heatLocation:1,heatStep:2}]).every(x=>!x));
 assert.equal(calc(ids[3],{moonAngle:0})[1],0);assert.equal(calc(ids[3],{moonAngle:90})[1],50);assert.equal(calc(ids[3],{moonAngle:180})[1],100);assert.equal(calc(ids[3],{moonAngle:270})[1],50);assert.equal(calc(ids[3],{moonAngle:45})[1],calc(ids[3],{moonAngle:315})[1]);assert.notEqual(calc(ids[3],{moonAngle:45})[0],calc(ids[3],{moonAngle:315})[0]);assert.equal(calc(ids[3],{moonAngle:315})[2],45);assert.ok(goals(ids[3],[{moonAngle:0},{moonAngle:180}]).every(x=>!x));
});
