const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V,Routes:R}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews,Routes};\n})();");
const ids=["sim-breathing","sim-circulation","sim-mass-volume","sim-star-motion","sim-weather-record"];
const all=m=>m.params.reduce((xs,[k,,,vs])=>xs.flatMap(p=>vs.map(v=>({...p,[k]:v}))),[{}]);
test("all 49 conditions and 13 goals, worksheets and storage isolation",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 for(const id of ["sim-pendulum","sim-leaf-starch","sim-moon-phase"]){const s=S.create(S.get(id));S.measure(s);S.save(store,s);}
 const before=[...mem];let conditions=0,targets=0;assert.equal(S.definitions.length,32);
 for(const id of ids){const m=S.get(id),s=S.create(m),rows=all(m);conditions+=rows.length;targets+=m.tasks.length;S.answer(s,m.correct);assert.equal(S.submit(s),false);
  for(const p of rows){for(const [k,val] of Object.entries(p))assert.ok(S.choose(s,k,val));const r=S.compute(m,p);assert.equal(r.length,m.cols.length);assert.ok(r.every(x=>typeof x==="string"||Number.isFinite(x)));assert.ok(S.measure(s));assert.equal(S.measure(s),false);const html=V.view(s);assert.ok(html.includes("study-extension-model"));assert.ok(html.includes("実験ワークシート"));}
  assert.ok(S.goals(m,s.records).every(Boolean));S.answer(s,(m.correct+1)%m.options.length);assert.equal(S.submit(s),false);S.answer(s,m.correct);assert.ok(S.submit(s));assert.ok(V.comparison(s).includes("2つの記録をくらべる"));assert.ok(S.save(store,s));assert.equal(S.load(store,id).records.length,rows.length);assert.equal(S.load(store,id).mastered,true);
  assert.ok(S.goals(m,V.exampleEvidence(m)).every(Boolean));assert.ok(V.worksheet(m,true).includes("調査目標を満たす記録例"));assert.equal(R.parseSimulation(R.simulationHash(id)),id);mem.set(S.key(id),'{"version":2}');assert.equal(S.save(store,s),false);assert.equal(mem.get(S.key(id)),'{"version":2}');
 }
 assert.equal(conditions,49);assert.equal(targets,13);for(const [k,value] of before)assert.equal(mem.get(k),value);
});
test("scientific comparisons and geometry",()=>{
 const c=(id,p)=>S.compute(S.get(id),p),g=(id,rows)=>S.goals(S.get(id),rows);
 const inhale=c(ids[0],{breathSample:0}),exhale=c(ids[0],{breathSample:1});assert.ok(inhale[0]>exhale[0]&&exhale[0]>0);assert.ok(inhale[1]<exhale[1]);assert.equal(g(ids[0],[{breathSample:0}])[0],false);
 assert.equal(c(ids[1],{bloodSite:1})[1],"少ない");assert.equal(c(ids[1],{bloodSite:2})[1],"多い");assert.equal(c(ids[1],{bloodSite:4})[2],"少ない");assert.equal(c(ids[1],{bloodSite:5})[2],"多い");assert.ok(g(ids[1],[{bloodSite:1},{bloodSite:2}])[0]);assert.ok(g(ids[1],[{bloodSite:0},{bloodSite:1}]).every(x=>!x));
 const p={massMaterial:0,sampleVolume:10,sampleShape:0};assert.equal(c(ids[2],p)[0],27);assert.equal(c(ids[2],{...p,sampleShape:1})[0],27);assert.equal(c(ids[2],{...p,sampleVolume:20})[0],54);assert.equal(c(ids[2],{...p,massMaterial:1})[0],78.7);assert.ok(g(ids[2],[p,{massMaterial:1,sampleVolume:20,sampleShape:1}]).every(x=>!x));
 for(const [starHour,dir,alt] of [[-6,"東",0],[0,"南",55],[6,"西",0]]){const r=c(ids[3],{starType:0,starHour});assert.equal(r[0],alt);assert.equal(r[1],dir);}
 assert.equal(c(ids[3],{starType:0,starHour:-12})[2],"地平線より下");assert.equal(c(ids[3],{starType:1,starHour:-12})[0],25);assert.equal(c(ids[3],{starType:1,starHour:0})[0],45);
 for(const p of all(S.get(ids[3])).filter(x=>x.starType===1))assert.ok(S.starPosition(p).visible);
 assert.equal(g(ids[3],[{starType:0,starHour:0}]).some(Boolean),false);
 const a=c(ids[4],{weatherDay:1,weatherHour:12}),b=c(ids[4],{weatherDay:2,weatherHour:12});assert.equal(a[1],b[1]);assert.notEqual(a[2],b[2]);assert.ok(g(ids[4],[{weatherDay:1,weatherHour:9},{weatherDay:2,weatherHour:12}]).every(x=>!x));
});
