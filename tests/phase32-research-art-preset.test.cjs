const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V,CrossMissions:C,CrossViews:CV,ResearchArt:A}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews,CrossMissions,CrossViews,ResearchArt};\n})();");
test("reference artwork uses only existing precached assets and clear captions",()=>{
 const storage={getItem:()=>null,setItem:()=>{throw Error("unexpected write");}};
 assert.ok(A.coverage().labs>=14);assert.equal(A.coverage().cases,9);
 let count=0;
 for(const m of S.definitions){const a=A.get(m.id);if(a){count++;assert.ok(out.sw.includes(a.path));assert.ok(A.figure(m.id).includes(a.dedicated?"専用生成画像":"既存の生成画像"));assert.ok(A.figure(m.id).includes('data-action="art-open"'));assert.ok(V.view(S.create(m)).includes("参考画像・器具を見る"));}else assert.equal(A.figure(m.id),"");}
 assert.equal(count,A.coverage().labs);for(const m of C.definitions){const a=A.get(m.id);assert.ok(a);assert.ok(out.sw.includes(a.path));assert.ok(CV.view(C.create(m),storage).includes(a.dedicated?"専用生成画像":"既存の生成画像"));}
 assert.equal((CV.list(storage).match(/research-art-card/g)||[]).length,9);assert.equal(A.get("unknown"),null);
});
test("preset is validated, preserves observations and resets transient observation only if changed",()=>{
 for(const m of S.definitions){const s=S.create(m),base={...s.params},id=m.params[0][0],other=m.params[0][3].find(v=>v!==base[id]);
  if(S.isPlant(m)){S.advancePlant(s);S.advancePlant(s);}S.measure(s);s.mastered=true;s.choice=m.correct;const before=JSON.stringify(s.records);
  assert.equal(S.applyPreset(s,{...base,[id]:-999}),false);assert.equal(S.applyPreset(s,{...base,[id]:other}),true);assert.equal(s.params[id],other);assert.equal(JSON.stringify(s.records),before);assert.equal(s.mastered,true);assert.equal(s.choice,m.correct);if(S.isPlant(m)){assert.equal(s.plantStep,0);assert.equal(S.measure(s),false);}
 }
 for(const [id,flag] of [["sim-dissolve","solutionObserved"],["sim-indicator","indicatorObserved"]]){const s=S.create(S.get(id)),p={...s.params},k=s.model.params[0][0],other=s.model.params[0][3].find(v=>v!==p[k]);s[flag]=true;assert.ok(S.applyPreset(s,p));assert.equal(s[flag],true);assert.ok(S.applyPreset(s,{...p,[k]:other}));assert.equal(s[flag],false);}
});
test("cross A/B and replay are non-writing controls until explicit measurement",()=>{
 const els=new Map(),events={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){},close(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"};
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{writes.push(k);mem.set(k,v)}},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);const html=()=>doc.getElementById("academyPanel").innerHTML,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 click("cross-open",{id:"cross-greenhouse"});click("cross-experiment",{id:"seed"});assert.ok(html().includes("条件Aに合わせる"));assert.ok(html().includes("条件Bに合わせる"));click("cross-preset",{id:"0"});assert.equal(writes.length,0);click("sim-measure");assert.equal(writes.length,0);click("sim-plant-next");click("sim-plant-next");click("sim-measure");assert.equal(JSON.parse(mem.get(S.key("sim-germination"))).records[0].moisture,0);
 const before=writes.length;click("cross-preset",{id:"1"});assert.equal(writes.length,before);click("sim-measure");assert.equal(writes.length,before);click("sim-plant-next");click("sim-plant-next");click("sim-measure");assert.equal(JSON.parse(mem.get(S.key("sim-germination"))).records.length,2);assert.ok(html().includes("条件Aを再設定"));
 const saved=mem.get(S.key("sim-germination")),n=writes.length;click("sim-replay-record",{id:"0"});assert.equal(writes.length,n);assert.equal(mem.get(S.key("sim-germination")),saved);click("sim-measure");assert.equal(writes.length,n);click("cross-return",{id:"cross-greenhouse"});assert.ok(html().includes("取込可能"));click("cross-collect",{id:"seed"});assert.equal(mem.get(S.key("sim-germination")),saved);
});
