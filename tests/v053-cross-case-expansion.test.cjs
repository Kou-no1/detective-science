const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,C,CV,A,R}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,C:CrossMissions,CV:CrossViews,A:ResearchArt,R:Routes};\n})();");
function verifyNewCases(S,C,CV,A,R,sw,ck){
 ck(C.definitions.length===9,"nine cases");ck(C.validate().length===0,"valid definitions");
 const mem=new Map(),writes=[],store={getItem:k=>mem.get(k)??null,setItem(k,v){writes.push(k);mem.set(k,v);}};
 const keys=C.definitions.slice(4).map(m=>m.id);ck(new Set(keys).size===5,"new IDs");
 for(const m of C.definitions.slice(4)){const s=C.create(m);ck(!C.finish(s,m.correct),"must collect before final");ck(CV.view(s,store).includes("未収集"),"starts empty");ck(R.parseCross(R.crossHash(m.id))===m.id,"route");ck(sw.includes(A.get(m.id).path),"precached reference art");
  for(const stage of m.stages){const model=S.get(stage.model),record=S.create(model);
   ck(!C.ready(store,stage),"not ready");ck(!C.collect(s,store,stage.id),"reject missing evidence");ck(!C.infer(s,stage.id,stage.correct),"reject premature explanation");ck(model.params.filter(([k])=>stage.rows[0][k]!==stage.rows[1][k]).length===1,"controlled comparison");ck(JSON.stringify(S.compute(model,stage.rows[0]))!==JSON.stringify(S.compute(model,stage.rows[1])),"different outputs");
   for(const [i,p] of stage.rows.entries()){ck(S.applyPreset(record,p),"valid preset");if(S.isRecovery(model)){ck(S.recoveryAdvance(record,0),"prepare");ck(S.recoveryAdvance(record,1),"observe");ck(S.recoveryRecord(record),"record recovery");}else ck(S.measure(record),"record observation");ck(S.save(store,record),"save simulation");if(i===0)ck(!C.ready(store,stage),"one record insufficient");}
   const before=mem.get(S.key(model.id));ck(C.ready(store,stage),"ready");ck(C.collect(s,store,stage.id),"collect");ck(C.save(store,s),"save case");ck(C.load(store,m.id).collected.has(stage.id),"restore collection");ck(!C.infer(s,stage.id,(stage.correct+1)%3),"wrong explanation");ck(C.infer(s,stage.id,stage.correct),"right explanation");ck(C.save(store,s),"save explanation");ck(mem.get(S.key(model.id))===before,"simulation unchanged by case");ck(CV.view(s,store).includes("説明成功"),"view");
  }ck(!C.finish(s,(m.correct+1)%3),"wrong final");ck(C.finish(s,m.correct),"final");ck(C.save(store,s),"save final");ck(C.load(store,m.id).done,"restore final");ck(CV.view(s,store).includes("総合捜査 解決！"),"finished view");
 }ck(CV.list(store).includes("解決 5 / 9 件"),"dashboard");
 for(const id of keys){const k=C.key(id),s=C.load(store,id),raw='{"version":2}';mem.set(k,raw);ck(C.load(store,id).locked,"future lock");ck(!C.save(store,s)&&mem.get(k)===raw,"future preserved");}
 ck(writes.every(k=>k.startsWith("scidet_cross_v1:")||k.startsWith("scidet_simulation_v1:")),"isolated writes");
}
function smokeCrystal(js,C,S,ck){
 const els=new Map(),events={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){},close(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#cross=cross-crystal",hash:"#cross=cross-crystal",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem(k,v){writes.push(k);mem.set(k,v)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),html=()=>doc.getElementById("academyPanel").innerHTML,m=C.get("cross-crystal");
 ck(html().includes(m.title),"direct route");
 for(const stage of m.stages){click("cross-experiment",{id:stage.id});ck(html().includes("証拠ファイルに戻る"),"return path");for(const [i,p] of stage.rows.entries()){const n=writes.length;click("cross-preset",{id:String(i)});ck(writes.length===n,"preset nonwriting");click("sim-measure");ck(writes.length===n,"observation required");if(S.isRecovery(S.get(stage.model))){click("sim-recovery-step",{step:"0"});click("sim-recovery-step",{step:"1"});}else click("sim-dissolve",{id:"mix"});click("sim-measure");ck(JSON.parse(mem.get(S.key(stage.model))).records.some(row=>JSON.stringify(row)===JSON.stringify(p)),"recorded selected condition");}click("cross-return",{id:m.id});ck(html().includes("取込可能"),"ready");click("cross-collect",{id:stage.id});click("cross-infer",{id:stage.id,index:String(stage.correct)});ck(C.load(win.localStorage,m.id).solved.has(stage.id),"explanation saved");}
 click("cross-finish",{id:m.id,index:String(m.correct)});ck(C.load(win.localStorage,m.id).done,"done");const n=writes.length;boot();ck(html().includes("総合捜査 解決！")&&writes.length===n,"restored without writes");
}
test("five new cross cases require recorded evidence and protect progress",()=>verifyNewCases(S,C,CV,A,R,out.sw,(ok,msg)=>assert.ok(ok,msg)));
test("crystal investigation uses actual experiment operations in DOM doubles",()=>smokeCrystal(out.js,C,S,(ok,msg)=>assert.ok(ok,msg)));
