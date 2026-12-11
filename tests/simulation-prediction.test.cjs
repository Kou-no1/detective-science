const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
const plain=v=>JSON.parse(JSON.stringify(v));
test("all thirteen models: exhaustive one-variable comparisons and numerical prediction gate",()=>{
 let checks=0;
 for(const m of S.definitions){
  const combos=m.params.reduce((rows,[id,,,values])=>rows.flatMap(row=>values.map(v=>({...row,[id]:v}))),[{}]);
  for(const base of combos){
   for(const [param,,,values] of m.params)for(const value of values.filter(v=>v!==base[param]))for(const metric of S.numericMetrics(m,base)){
    const s=S.create(m);s.params={...base};assert.ok(S.predictionReset(s));
    if(s.prediction.param!==param)assert.ok(S.predictionChange(s,"param",param));
    if(s.prediction.target!==value)assert.ok(S.predictionChange(s,"target",value));
    if(s.prediction.metric!==metric)assert.ok(S.predictionChange(s,"metric",metric));
    const pair=S.predictionPair(s),a=S.compute(m,base)[metric],b=S.compute(m,{...base,[param]:value})[metric],dir=b>a?"more":b<a?"less":"same";
    assert.deepEqual(plain(pair[0]),base);assert.deepEqual(plain(pair[1]),{...base,[param]:value});
    assert.equal(S.predictionResult(s),null);assert.equal(S.predictionReveal(s),false);assert.equal(S.predictionRecord(s),0);
    assert.ok(!V.predictionPanel(s).includes('class="prediction-result"'));
    assert.ok(S.predictionChoose(s,dir));assert.ok(S.predictionReveal(s));assert.deepEqual(plain(S.predictionResult(s)),{a,b,direction:dir,matched:true});
    assert.ok(V.predictionPanel(s).includes('class="prediction-result"'));
    assert.equal(S.predictionChoose(s,"same"),false);assert.equal(S.predictionRecord(s),2);assert.equal(S.predictionRecord(s),0);
    assert.deepEqual(plain(s.params),base);assert.deepEqual(plain(s.records),[base,{...base,[param]:value}]);assert.equal(s.mastered,false);assert.equal(s.choice,null);
    assert.equal(S.predictionChange(s,"target",base[param]),false);assert.equal(S.predictionChange(s,"metric",999),false);
    assert.ok(S.predictionReset(s));assert.equal(S.predictionResult(s),null);assert.equal(s.records.length,2);
    checks++;
   }
  }
 }
 assert.ok(checks>1000);
});
test("prediction alone never changes stored data, paired records use old format and future data stays protected",()=>{
 const m=S.get("sim-pendulum"),s=S.create(m),mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 S.measure(s);S.save(store,s);const before=store.getItem(S.key(m.id));
 assert.ok(S.predictionChoose(s,"more"));assert.ok(S.predictionReveal(s));assert.equal(S.predictionResult(s).matched,false);assert.equal(store.getItem(S.key(m.id)),before);
 assert.equal(S.predictionRecord(s),1);assert.ok(S.save(store,s));
 const saved=JSON.parse(store.getItem(S.key(m.id)));assert.deepEqual(Object.keys(saved),["version","params","records","choice","mastered"]);assert.equal(saved.records.length,2);
 const restored=S.load(store,m.id);assert.equal(restored.records.length,2);assert.equal(restored.prediction.choice,null);assert.equal(restored.prediction.revealed,false);
 assert.ok(S.predictionChoose(restored,"same"));assert.ok(S.predictionChange(restored,"param","mass"));assert.equal(restored.prediction.choice,null);
 store.setItem(S.key(m.id),'{"version":2,"unknown":true}');assert.equal(S.save(store,restored),false);assert.equal(store.getItem(S.key(m.id)),'{"version":2,"unknown":true}');
});
test("prediction action handlers integrate with existing simulation without saving before explicit record",()=>{
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),panel=()=>doc.getElementById("academyPanel").innerHTML,key=S.key("sim-pendulum");
 click("sim-open",{id:"sim-pendulum"});assert.ok(panel().includes("予想してから比べる"));assert.ok(!panel().includes('class="prediction-result"'));
 click("sim-predict-reveal",{id:"reveal"});assert.ok(!panel().includes('class="prediction-result"'));
 click("sim-predict-param",{id:"mass"});click("sim-predict-target",{id:"100"});click("sim-predict-choice",{id:"same"});assert.equal(mem.has(key),false);
 click("sim-predict-reveal",{id:"reveal"});assert.ok(panel().includes('class="prediction-result"'));assert.ok(panel().includes("予想と同じ結果だったね"));assert.equal(mem.has(key),false);
 click("sim-predict-record",{id:"record"});assert.equal(JSON.parse(mem.get(key)).records.length,2);
 click("sim-predict-record",{id:"record"});assert.equal(JSON.parse(mem.get(key)).records.length,2);
 click("sim-param",{param:"length",value:"100"});click("sim-predict-reset",{id:"reset"});assert.ok(!panel().includes('class="prediction-result"'));
 click("sim-measure",{id:"measure"});assert.equal(JSON.parse(mem.get(key)).records.length,3);
});
