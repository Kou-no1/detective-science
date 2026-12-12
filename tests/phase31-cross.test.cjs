const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,CrossMissions:C,CrossViews:V,Routes:R}=vm.runInNewContext(prefix+"\nreturn {Simulations,CrossMissions,CrossViews,Routes};\n})();");
test("all cross cases require exact experimental evidence, explanations and final report",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.equal(C.validate().length,0);assert.equal(C.definitions.length,4);assert.equal(C.definitions.reduce((n,m)=>n+m.stages.length,0),12);
 for(const m of C.definitions){const s=C.create(m);assert.equal(C.finish(s,m.correct),false);assert.equal(R.parseCross(R.crossHash(m.id)),m.id);assert.equal(R.parse(R.crossHash(m.id)),null);
  for(const st of m.stages){const model=S.get(st.model),state=S.create(model);assert.equal(C.collect(s,store,st.id),false);assert.equal(C.infer(s,st.id,st.correct),false);
   for(const [i,p] of st.rows.entries()){for(const [k,v] of Object.entries(p))S.choose(state,k,v);if(S.isPlant(model)){S.restartPlant(state);S.advancePlant(state);S.advancePlant(state);}assert.ok(S.measure(state));assert.ok(S.save(store,state));if(i===0)assert.equal(C.ready(store,st),false);}
   assert.equal(C.ready(store,st),true);const before=mem.get(S.key(st.model));assert.ok(C.collect(s,store,st.id));assert.equal(C.collect(s,store,st.id),false);assert.ok(C.save(store,s));assert.equal(mem.get(S.key(st.model)),before);
   const reloaded=C.load(store,m.id);assert.ok(reloaded.collected.has(st.id));assert.ok(!reloaded.solved.has(st.id));assert.equal(C.infer(s,st.id,(st.correct+1)%st.options.length),false);assert.ok(C.infer(s,st.id,st.correct));assert.equal(C.infer(s,st.id,st.correct),false);assert.ok(C.save(store,s));assert.equal(mem.get(S.key(st.model)),before);assert.ok(V.view(s,store).includes("説明成功"));}
  assert.equal(C.finish(s,(m.correct+1)%m.options.length),false);assert.ok(C.finish(s,m.correct));assert.ok(C.save(store,s));assert.ok(C.load(store,m.id).done);assert.ok(V.view(s,store).includes("総合捜査 解決！"));mem.set(C.key(m.id),'{"version":2}');assert.ok(C.load(store,m.id).locked);assert.equal(C.save(store,s),false);assert.equal(mem.get(C.key(m.id)),'{"version":2}');}
 assert.equal(R.parseCross("#cross=cross-greenhouse&x=1"),null);assert.equal(R.parseCross("#sim=sim-pendulum"),null);
});
test("malformed and mismatched records are protected",()=>{
 const m=C.definitions[0],mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},k=C.key(m.id);
 mem.set(k,"broken");assert.ok(C.load(store,m.id).locked);assert.equal(C.save(store,C.create(m)),false);assert.equal(mem.get(k),"broken");
 mem.set(k,JSON.stringify({version:1,signature:"old",collected:[],solved:[],done:true}));assert.ok(C.load(store,m.id).locked);assert.equal(C.save(store,C.create(m)),false);
 mem.set(k,JSON.stringify({version:1,signature:JSON.stringify(m),collected:["unknown"],solved:["seed"],done:true}));const s=C.load(store,m.id);assert.equal(s.collected.size,0);assert.equal(s.solved.size,0);assert.equal(s.done,false);
});
test("app opens case, returns from experiment, imports, submits and restores",()=>{
 const els=new Map(),events={},winEvents={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){},close(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{writes.push(k);mem.set(k,v)}},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener:(n,f)=>winEvents[n]=f,innerWidth:390,scrollTo(){},isSecureContext:true};
 const boot=()=>new Function("document","window","navigator","location",out.js)(doc,win,{},loc);boot();const html=()=>doc.getElementById("academyPanel").innerHTML,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 assert.ok(doc.getElementById("academyDashboard").innerHTML.includes("総合科学捜査ミッション"));click("cross-hub");assert.ok(html().includes("解決 0 / 4 件"));const m=C.get("cross-museum");click("cross-open",{id:m.id});assert.equal(loc.hash,R.crossHash(m.id));assert.equal(writes.length,0);click("cross-collect",{id:"magnet"});assert.equal(writes.length,0);
 for(const st of m.stages){click("cross-experiment",{id:st.id});assert.ok(html().includes("証拠ファイルに戻る"));assert.equal(loc.hash,R.simulationHash(st.model));for(const p of st.rows){for(const [k,v] of Object.entries(p))click("sim-param",{param:k,value:String(v)});click("sim-measure");}click("cross-return",{id:m.id});assert.equal(loc.hash,R.crossHash(m.id));assert.ok(html().includes("取込可能"));const before=mem.get(S.key(st.model));click("cross-collect",{id:st.id});click("cross-infer",{id:st.id,index:String(st.correct)});assert.equal(mem.get(S.key(st.model)),before);}
 click("cross-finish",{id:m.id,index:String(m.correct)});assert.ok(html().includes("総合捜査 解決！"));assert.ok(C.load(win.localStorage,m.id).done);const before=writes.length;boot();assert.ok(html().includes("総合捜査 解決！"));assert.equal(writes.length,before);click("cross-hub");assert.ok(html().includes("解決 1 / 4 件"));
});
