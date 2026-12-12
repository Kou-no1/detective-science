const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V,Inquiry:I,InquiryViews:IV}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews,Inquiry,InquiryViews};\n})();");
test("all 30 models merge sequential stale-tab observations without losing prior rows",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 for(const m of S.definitions){const one=S.load(store,m.id),two=S.load(store,m.id),base={...one.params},k=m.params[0][0],other={...base,[k]:m.params[0][3].find(x=>x!==base[k])};
  for(const [st,p] of [[one,base],[two,other]]){S.applyPreset(st,p);if(S.isPlant(m)){S.restartPlant(st);S.advancePlant(st);S.advancePlant(st);}assert.ok(S.measure(st));assert.ok(S.save(store,st));}
  assert.equal(S.load(store,m.id).records.length,2);assert.equal(two.records.length,2);assert.equal(S.keyOf(m,two.records[0]),S.keyOf(m,base));assert.equal(S.keyOf(m,two.records[1]),S.keyOf(m,other));assert.ok(S.save(store,one));assert.equal(S.load(store,m.id).records.length,2);
 }
});
test("valid mastery and extra v1 fields survive stale save; corrupt or unknown records are protected",()=>{
 const m=S.get("sim-pendulum"),mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},old=S.load(store,m.id),newer=S.load(store,m.id),key=S.key(m.id);
 for(const p of V.exampleEvidence(m)){S.applyPreset(newer,p);S.measure(newer);}S.answer(newer,m.correct);assert.ok(S.submit(newer));assert.ok(S.save(store,newer));
 const rich=JSON.parse(mem.get(key));rich.metadata={keep:"original"};mem.set(key,JSON.stringify(rich));assert.ok(S.save(store,old));assert.ok(S.load(store,m.id).mastered);assert.equal(JSON.parse(mem.get(key)).metadata.keep,"original");
 for(const raw of ["broken",'null','{"version":2}','{"version":0}',JSON.stringify({version:1,params:old.params,records:[{length:999,mass:25}]}),JSON.stringify({version:1,params:old.params,records:"not rows"})]){mem.set(key,raw);const st=S.load(store,m.id);assert.ok(st.storageIssue);assert.ok(V.view(st).includes("sim-storage-warning"));assert.ok(!S.save(store,st));assert.equal(mem.get(key),raw);const note=I.load(store,m.id);assert.ok(IV.view(note,store).includes("sim-storage-warning"));}
 const bad={getItem(){throw Error("offline")},setItem(){throw Error("no")}},st=S.load(bad,m.id);assert.ok(st.storageIssue);assert.equal(S.save(bad,st),false);
});
