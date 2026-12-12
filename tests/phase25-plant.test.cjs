const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(prefix+"\nreturn {Simulations,SimulationViews};\n})();");
const plain=value=>JSON.parse(JSON.stringify(value));
const germBase={moisture:1,oxygen:1,warmth:1,light:1,fertilizer:0};
const germFactors=["moisture","oxygen","warmth","light","fertilizer"];
const germEvidence=[germBase,...germFactors.map(k=>({...germBase,[k]:1-germBase[k]}))];
const growthEvidence=[{light:1,fertilizer:1},{light:0,fertilizer:1},{light:1,fertilizer:0}];
const storageFor=mem=>({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)});
const recordFinal=(state,params)=>{for(const [key,value] of Object.entries(params))S.choose(state,key,value);S.advancePlant(state);S.advancePlant(state);return S.measure(state);};
const measureDisabled=html=>/<button\b[^>]*data-action="sim-measure"[^>]*\bdisabled\b/.test(html);

test("plants: all 32 bean germination conditions and four growth conditions keep the two investigations distinct",()=>{
 const germ=S.get("sim-germination"),growth=S.get("sim-growth");
 assert.ok(germ);assert.ok(growth);assert.equal(S.byLab("lab-germination"),germ);
 assert.equal(S.isPlant(germ),true);assert.equal(S.isPlant(growth),true);assert.equal(S.isPlant(S.get("sim-pendulum")),false);
 assert.deepEqual(plain(S.create(germ).params),germBase);
 assert.deepEqual(plain(S.create(growth).params),{light:1,fertilizer:0});
 const state=S.create(germ);
 for(let bits=0;bits<32;bits++){
  const p=Object.fromEntries(germFactors.map((k,i)=>[k,(bits>>i)&1]));
  const sprouted=p.moisture===1&&p.oxygen===1&&p.warmth===1;
  assert.equal(S.plantObservation(germ,p,0).kind,"seed");
  assert.equal(S.plantObservation(germ,p,1).kind,p.moisture?"swollen":"seed");
  const final=S.plantObservation(germ,p,2);
  assert.equal(final.kind,sprouted?"sprout":p.moisture?"swollen":"seed");
  assert.equal(final.title,sprouted?"発芽した":"発芽は確認できない");
  assert.ok(final.detail.length>0);assert.equal(S.compute(germ,p).length,germ.cols.length);
  assert.equal(recordFinal(state,p),true);
 }
 assert.equal(state.records.length,32);assert.ok(S.goals(germ,state.records).every(Boolean));
 for(const light of [0,1])for(const fertilizer of [0,1]){
  const p={light,fertilizer};
  assert.equal(S.plantObservation(growth,p,0).kind,"seedling");
  assert.equal(S.plantObservation(growth,p,1).kind,light?"growing":"pale");
  assert.equal(S.plantObservation(growth,p,2).kind,light?(fertilizer?"robust":"modest"):"pale");
  assert.equal(S.compute(growth,p).length,growth.cols.length);
 }
 assert.equal(S.plantObservation(germ,{...germBase,moisture:2}),null);
 assert.equal(S.plantObservation(growth,{light:1}),null);
 for(const step of [-1,3,.5,NaN])assert.equal(S.plantObservation(germ,germBase,step),null);
 assert.equal(S.plantObservation(S.get("sim-pendulum"),{length:50,mass:50},2),null);
});

test("plants: recording needs the final observation, and a changed condition restarts observation without deleting evidence",()=>{
 for(const id of ["sim-germination","sim-growth"]){
  const s=S.create(S.get(id));assert.equal(s.plantStep,0);
  assert.equal(S.measure(s),false);assert.equal(s.records.length,0);assert.equal(measureDisabled(V.view(s)),true);
  S.advancePlant(s);assert.equal(s.plantStep,1);assert.equal(S.measure(s),false);assert.equal(measureDisabled(V.view(s)),true);
  S.advancePlant(s);assert.equal(s.plantStep,2);assert.equal(measureDisabled(V.view(s)),false);
  S.advancePlant(s);assert.equal(s.plantStep,2);
  assert.equal(S.choose(s,"light",s.params.light),true);assert.equal(s.plantStep,2);
  assert.equal(S.choose(s,"light",7),false);assert.equal(s.plantStep,2);
  assert.equal(S.choose(s,"unknown-condition",1),false);assert.equal(s.plantStep,2);
  assert.equal(S.measure(s),true);assert.equal(S.measure(s),false);assert.equal(s.records.length,1);
  assert.equal(S.choose(s,"light",1-s.params.light),true);assert.equal(s.plantStep,0);
  assert.equal(S.measure(s),false);assert.equal(s.records.length,1);
  S.advancePlant(s);S.advancePlant(s);assert.equal(S.measure(s),true);assert.equal(s.records.length,2);
  S.restartPlant(s);assert.equal(s.plantStep,0);assert.equal(S.measure(s),false);assert.equal(s.records.length,2);
 }
});

test("plants: a controlled comparison must isolate one condition and cannot succeed when another required condition masks it",()=>{
 const germ=S.get("sim-germination"),growth=S.get("sim-growth");
 assert.equal(germ.tasks.length,5);assert.equal(growth.tasks.length,2);
 assert.deepEqual(plain(S.goals(germ,germEvidence)),[true,true,true,true,true]);
 assert.deepEqual(plain(S.goals(germ,germEvidence.slice(1))),[false,false,false,false,false]);
 assert.ok(S.plantEvidence(germ,[germBase]).every(pair=>pair===null));
 assert.ok(S.plantEvidence(germ,[germBase,null,{...germBase,moisture:7}]).every(pair=>pair===null));
 for(const [index,pair] of S.plantEvidence(germ,germEvidence).entries()){
  assert.equal(pair.length,2);
  for(const p of pair)assert.ok(germEvidence.some(record=>JSON.stringify(record)===JSON.stringify(p)),"comparison must show a recorded observation");
  assert.deepEqual(germFactors.filter(k=>pair[0][k]!==pair[1][k]),[germFactors[index]]);
 }
 for(const [i,factor] of germFactors.entries()){
  const pair=[germBase,{...germBase,[factor]:1-germBase[factor]}];
  assert.deepEqual(plain(S.goals(germ,pair)),germFactors.map((_,n)=>n===i));
  const missingCore=["moisture","oxygen","warmth"].find(k=>k!==factor);
  const masked=pair.map(p=>({...p,[missingCore]:0}));
  assert.deepEqual(plain(S.goals(germ,masked)),[false,false,false,false,false]);
 }
 assert.deepEqual(plain(S.goals(germ,[germBase,{...germBase,moisture:0,oxygen:0}])),[false,false,false,false,false]);
 assert.deepEqual(plain(S.goals(growth,growthEvidence)),[true,true]);
 assert.deepEqual(plain(S.goals(growth,growthEvidence.slice(0,2))),[true,false]);
 assert.deepEqual(plain(S.goals(growth,[growthEvidence[0],growthEvidence[2]])),[false,true]);
 assert.deepEqual(plain(S.goals(growth,[{light:0,fertilizer:0},{light:0,fertilizer:1}])),[false,false]);
 assert.deepEqual(plain(S.goals(growth,[{light:0,fertilizer:0},{light:1,fertilizer:0}])),[false,false]);
 assert.deepEqual(plain(S.goals(growth,[{light:0,fertilizer:0},{light:1,fertilizer:1}])),[false,false]);
 for(const [model,evidence] of [[germ,germEvidence],[growth,growthEvidence]]){
  const s=S.create(model);S.answer(s,model.correct);assert.equal(S.submit(s),false);
  for(const p of evidence)assert.equal(recordFinal(s,p),true);
  assert.equal(s.records.length,evidence.length);
  S.answer(s,(model.correct+1)%model.options.length);assert.equal(S.submit(s),false);
  S.answer(s,model.correct);assert.equal(S.submit(s),true);
 }
});

test("plants: new progress resumes independently, preserves all existing keys, and protects a future format",()=>{
 const oldPendulum=JSON.stringify({version:1,params:{length:100,mass:25},records:[{length:100,mass:25},{length:50,mass:25}],choice:0,mastered:false});
 const original=new Map([
  ["scidet_progress_v2",'{"version":2,"unknown-case":{"mastered":true},"keep":"既存の記録"}'],
  ["scidet_progress_backup_v2","backup:keep"],
  ["scidet_academy_v1",'{"version":1,"labs":["lab-litmus"],"missions":[],"keep":"そのまま"}'],
  ["scidet_collection_v1",'{"version":1,"favorites":["tool-lab-litmus"]}'],
  ["scidet_draft_v1:custom","draft:keep"],
  [S.key("sim-pendulum"),oldPendulum],
  [S.key("sim-indicator"),'{"version":9,"future":{"doNotChange":true}}'],
  ["unrelated-user-key","unchanged"]
 ]),mem=new Map(original),storage=storageFor(mem);
 for(const [id,evidence] of [["sim-germination",germEvidence],["sim-growth",growthEvidence]]){
  const state=S.load(storage,id);
  for(const p of evidence)recordFinal(state,p);
  S.answer(state,state.model.correct);assert.equal(S.submit(state),true);
  state.uiOpen={records:true};assert.equal(S.save(storage,state),true);
  const stored=JSON.parse(mem.get(S.key(id)));
  assert.deepEqual(Object.keys(stored).sort(),["choice","mastered","params","records","version"]);
  assert.equal(stored.version,1);assert.equal(stored.records.length,evidence.length);
  const resumed=S.load(storage,id);assert.equal(resumed.mastered,true);assert.equal(resumed.records.length,evidence.length);
  assert.equal(resumed.plantStep,0);assert.equal(S.measure(resumed),false);assert.equal(measureDisabled(V.view(resumed)),true);
  assert.deepEqual(plain(resumed.params),stored.params);
 }
 assert.equal(S.load(storage,"sim-pendulum").records.length,2);
 S.completed(storage);
 for(const [key,value] of original)assert.equal(mem.get(key),value,"existing key changed: "+key);
 assert.deepEqual([...mem.keys()].filter(k=>!original.has(k)).sort(),[S.key("sim-germination"),S.key("sim-growth")].sort());
 for(const id of ["sim-germination","sim-growth"]){
  const future='{"version":8,"opaque":{"keep":"将来の保存データ"}}';mem.set(S.key(id),future);
  const protectedState=S.load(storage,id);assert.equal(protectedState.plantStep,0);assert.equal(protectedState.records.length,0);
  assert.equal(S.save(storage,protectedState),false);assert.equal(mem.get(S.key(id)),future);
 }
});

test("plants: malformed saved evidence is filtered before it can unlock a report",()=>{
 for(const [id,p,invalid] of [["sim-germination",germBase,{...germBase,warmth:12}],["sim-growth",{light:1,fertilizer:1},{light:0}]]){
  const mem=new Map([[S.key(id),JSON.stringify({version:1,params:invalid,records:[p,p,invalid,null,{}],choice:0,mastered:true,plantStep:2})]]);
  const state=S.load(storageFor(mem),id);assert.equal(state.records.length,1);assert.equal(state.mastered,false);assert.equal(state.plantStep,0);
  assert.equal(S.valid(state.model,state.params),true);assert.equal(S.measure(state),false);
 }
});

test("plants: app actions observe without writing, block early records, preserve evidence on resume, and expose related labs",()=>{
 const els=new Map(),events={},mem=new Map(),writes=[];
 const dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"};
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{mem.set(k,v);writes.push(k)}},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 const html=()=>doc.getElementById("academyPanel").innerHTML;
 const saved=id=>JSON.parse(mem.get(S.key(id))||"null");
 const set=(param,value)=>click("sim-param",{param,value:String(value)});
 const observe=()=>{click("sim-plant-next");click("sim-plant-next")};
 click("mode",{mode:"simulations"});assert.ok(html().includes("生き物"));
 writes.length=0;click("sim-open",{id:"sim-germination"});
 assert.ok(html().includes('data-action="sim-plant-next"'));assert.equal(measureDisabled(html()),true);
 assert.ok(html().includes('data-id="sim-growth"'));
 click("sim-measure");assert.equal(saved("sim-germination"),null);assert.equal(writes.length,0);
 click("sim-plant-next");click("sim-measure");assert.equal(saved("sim-germination"),null);assert.equal(writes.length,0);
 click("sim-plant-next");assert.equal(measureDisabled(html()),false);assert.equal(writes.length,0);
 click("sim-measure");assert.equal(saved("sim-germination").records.length,1);
 const firstPayload=mem.get(S.key("sim-germination"));writes.length=0;
 click("sim-plant-restart");assert.equal(measureDisabled(html()),true);assert.equal(mem.get(S.key("sim-germination")),firstPayload);assert.equal(writes.length,0);
 observe();assert.equal(writes.length,0);
 set("fertilizer",1);assert.equal(measureDisabled(html()),true);
 const afterCondition=mem.get(S.key("sim-germination"));writes.length=0;
 click("sim-measure");assert.equal(mem.get(S.key("sim-germination")),afterCondition);assert.equal(writes.length,0);
 for(const p of germEvidence){for(const [key,value] of Object.entries(p))set(key,value);observe();click("sim-measure");}
 assert.equal(saved("sim-germination").records.length,6);
 click("sim-answer",{id:String(S.get("sim-germination").correct)});click("sim-submit");assert.equal(saved("sim-germination").mastered,true);
 assert.equal(Object.hasOwn(saved("sim-germination"),"plantStep"),false);
 const finalGerm=mem.get(S.key("sim-germination"));
 click("home");click("sim-open",{id:"sim-germination"});assert.ok(html().includes("6件の記録"));assert.equal(measureDisabled(html()),true);
 click("lab-start",{id:"lab-germination"});assert.ok(html().includes("体験型モデルへ"));
 click("sim-open",{id:"sim-growth"});assert.ok(html().includes('data-id="sim-germination"'));assert.equal(measureDisabled(html()),true);
 click("sim-answer",{id:String(S.get("sim-growth").correct)});click("sim-submit");assert.equal(saved("sim-growth").mastered,false);
 for(const p of growthEvidence){for(const [key,value] of Object.entries(p))set(key,value);observe();click("sim-measure");}
 click("sim-submit");assert.equal(saved("sim-growth").records.length,3);assert.equal(saved("sim-growth").mastered,true);
 assert.equal(mem.get(S.key("sim-germination")),finalGerm);
 click("home");click("sim-open",{id:"sim-growth"});assert.equal(measureDisabled(html()),true);assert.ok(html().includes("3件の記録"));
 click("sim-open",{id:"sim-pendulum"});const nonPlantBefore=html();writes.length=0;
 click("sim-plant-next");click("sim-plant-restart");assert.equal(html(),nonPlantBefore);assert.equal(writes.length,0);
});
