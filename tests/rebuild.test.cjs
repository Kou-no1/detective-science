const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {compile}=require("../scripts/build.cjs"),root=path.join(__dirname,"..");
// Compile current source without writing generated files; check:build covers those separately.
const out=compile(file=>fs.readFileSync(path.join(root,file),"utf8"));
const caseId="g5_01_n1_1",nextCaseId="g6_01_n1_1";
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function seededProgress(){
 const progress=JSON.stringify({version:2,solved:[caseId,"unknown-old-case"],lastCase:caseId});
 const academy=JSON.stringify({version:1,missions:["mission-fossil","unknown-old-mission"],labs:["lab-litmus"],records:{[caseId]:{attempts:3,mistakes:1,hints:2,independent:false,reviewed:true},"unknown-old-case":{attempts:2,mistakes:0,hints:0,independent:true,reviewed:false}},settings:{contrast:true,large:false,motion:false}});
 const favorites=JSON.stringify({version:1,favorites:["tool-lab-litmus","unknown-old-card"]});
 return new Map([
  ["scidet_progress_v2",progress],["scidet_progress_backup_v2",progress],
  ["scidet_progress_v1",JSON.stringify({version:1,solved:[nextCaseId,"unknown-v1-case"]})],
  ["scidet_progress_backup_v1",JSON.stringify({version:1,solved:[caseId]})],
  ["scidet_solved",JSON.stringify([caseId,"unknown-legacy-case"])],["scidet_score","18"],
  ["scidet_academy_v1",academy],["scidet_academy_backup_v1",academy],
  ["scidet_collection_v1",favorites],["scidet_collection_backup_v1",favorites],
  ["scidet_simulation_v1:sim-indicator",JSON.stringify({version:1,params:{sample:5,indicator:2},records:[{sample:5,indicator:2}],choice:null,mastered:false})],
  ["scidet_simulation_v1:sim-growth",'{"version":8,"future":"preserve exactly"}'],
  ["scidet_draft_v1:custom-board","opaque draft: keep"],
  ["unrelated-application-key",'{ "opaque": "existing user data" }']
 ]);
}
function boot({hash="",width=390,memory=seededProgress()}={}){
 const els=new Map(),docEvents=new Map(),winEvents=new Map(),writes=[],sourceAssignments=[];
 let doc;
 const dummy=(dataset={})=>{
  const classes=new Set(),attrs={};return {dataset,attrs,innerHTML:"",textContent:"",hidden:false,disabled:false,inert:false,value:"",offsetHeight:0,
   focus(){doc.activeElement=this},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},select(){},
   setAttribute(k,v){attrs[k]=String(v)},removeAttribute(k){delete attrs[k]},querySelectorAll(){return []},querySelector(){return null},
   classList:{toggle(k,on){if(on===undefined)on=!classes.has(k);if(on)classes.add(k);else classes.delete(k);return on},add(k){classes.add(k)},remove(k){classes.delete(k)},contains:k=>classes.has(k)}};
 };
 const on=(map,name,fn)=>{if(!map.has(name))map.set(name,[]);map.get(name).push(fn)};
 const emit=(map,name,event={})=>{for(const fn of map.get(name)||[])fn(event)};
 const nav=["standard","field-list","simulations","missions","labs","collection","teacher","records","settings"].map(mode=>dummy({mode}));
 const gradeButtons=[3,4,5,6,7,8,9].map(grade=>dummy({action:"grade",grade:String(grade)}));
 const videoEvents=new Map(),video=Object.assign(dummy(),{paused:true,ended:false,readyState:0,currentTime:0,loads:0,plays:0,
  play(){this.plays++;this.paused=false;emit(videoEvents,"playing");return Promise.resolve()},pause(){this.paused=true;emit(videoEvents,"pause")},load(){this.loads++;emit(videoEvents,"emptied")},addEventListener:(name,fn)=>on(videoEvents,name,fn)});
 let videoSource="";Object.defineProperty(video,"src",{get:()=>videoSource,set:value=>{videoSource=value;sourceAssignments.push(value)}});els.set("heroVideo",video);
 doc={hidden:false,visibilityState:"visible",activeElement:null,body:dummy(),documentElement:{style:{setProperty(){}}},
  getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},
  querySelectorAll:selector=>selector===".site-nav [data-mode], .header-utilities [data-mode]"?nav:selector==="[data-action=grade]"?gradeButtons:[],
  addEventListener:(name,fn)=>on(docEvents,name,fn)};
 doc.getElementById("siteHeader").offsetHeight=88;
 const location={href:"https://example.test/academy/"+hash,hash,protocol:"https:"};
 const win={location,localStorage:{getItem:key=>memory.get(key)??null,setItem:(key,value)=>{memory.set(key,value);writes.push(key)}},
  history:{replaceState:(a,b,url)=>{location.href=url;location.hash=url.includes("#")?"#"+url.split("#")[1]:""}},
  addEventListener:(name,fn)=>on(winEvents,name,fn),innerWidth:width,scrollTo(){},isSecureContext:true,
  matchMedia:query=>({matches:query.includes("max-width")&&width<=640,addEventListener(){}})};
 new Function("document","window","navigator","location",out.js)(doc,win,{},location);
 const click=(action,data={})=>{const button=dummy({action,...data});button.closest=()=>null;emit(docEvents,"click",{target:{closest:()=>button}})};
 return {doc,win,els,nav,video,memory,writes,sourceAssignments,click,el:doc.getElementById,key:key=>emit(docEvents,"keydown",{key}),emitWindow:(name,event)=>emit(winEvents,name,event)};
}

test("rebuild: home and major catalog navigation preserve legacy, current, future and unrelated stored data byte for byte",async()=>{
 const original=seededProgress(),h=boot({memory:new Map(original)});await flush();
 assert.equal(h.doc.body.attrs["data-mode"],"home");assert.ok(h.video.plays>0);
 for(const mode of ["field-list","simulations","missions","labs","collection","records","teacher","settings","standard"]){
  h.click("mode",{mode});await flush();
  assert.equal(h.doc.body.attrs["data-mode"],mode==="standard"?"home":mode);
  assert.equal(h.nav.find(b=>b.dataset.mode===mode).attrs["aria-current"],"page");
  if(mode!=="standard")assert.equal(h.video.paused,true);
 }
 h.click("collection-open",{id:"tool-lab-litmus"});assert.equal(h.doc.body.attrs["data-mode"],"collection-detail");
 h.click("sim-open",{id:"sim-germination"});assert.equal(h.doc.body.attrs["data-mode"],"simulation");
 h.click("home");await flush();
 assert.equal(h.writes.length,0);assert.deepEqual([...h.memory.entries()],[...original.entries()]);
 assert.equal(String(h.el("scoreNum").textContent),"2");
});

test("rebuild: opening a case deep link never starts or selects hero media before the route is restored",async()=>{
 const original=seededProgress(),h=boot({hash:"#case="+caseId,memory:new Map(original)});await flush();
 assert.equal(h.doc.body.attrs["data-mode"],"case");assert.equal(h.el("caseScreen").hidden,false);assert.equal(h.el("welcomeScreen").hidden,true);
 assert.equal(h.video.plays,0);assert.equal(h.video.loads,0);assert.equal(h.video.src,"");assert.deepEqual(h.sourceAssignments,[]);
 assert.equal(h.nav.find(b=>b.dataset.mode==="standard").attrs["aria-current"],"page");
 // Opening a case already persists its lastCase; preserve that established behavior and all historical IDs.
 assert.ok(h.writes.every(key=>["scidet_progress_v2","scidet_progress_backup_v2"].includes(key)));
 const saved=JSON.parse(h.memory.get("scidet_progress_v2"));assert.equal(saved.lastCase,caseId);
 for(const id of [caseId,nextCaseId,"unknown-old-case","unknown-v1-case","unknown-legacy-case"])assert.ok(saved.solved.includes(id));
 for(const [key,value] of original)if(!["scidet_progress_v2","scidet_progress_backup_v2"].includes(key))assert.equal(h.memory.get(key),value,key);
 h.click("home");await flush();assert.equal(h.video.plays,1);assert.equal(h.video.loads,1);
 h.click("open-case",{id:caseId});assert.equal(h.video.paused,true);assert.equal(h.video.loads,1);
});

test("rebuild: teacher grade changes keep the teaching page and current navigation without touching stored progress",async()=>{
 const h=boot();h.click("mode",{mode:"teacher"});await flush();const before=[...h.memory.entries()],writes=h.writes.length,plays=h.video.plays;
 for(const grade of [6,3,9,5]){
  h.click("grade",{grade:String(grade)});
  assert.equal(h.doc.body.attrs["data-mode"],"teacher");assert.equal(h.el("academyPanel").hidden,false);assert.equal(h.el("welcomeScreen").hidden,true);assert.equal(h.el("caseScreen").hidden,true);
  const label=grade>=7?"中学"+(grade-6)+"年":"小学"+grade+"年";
  assert.ok(h.el("academyPanel").innerHTML.includes("学年の事件（"+label+"）"));
  assert.equal(h.nav.find(b=>b.dataset.mode==="teacher").attrs["aria-current"],"page");assert.equal(h.video.paused,true);
 }
 await flush();assert.equal(h.video.plays,plays);assert.equal(h.writes.length,writes);assert.deepEqual([...h.memory.entries()],before);
});

test("rebuild: sidebar toggle, Escape and a new case keep mobile visibility and accessibility state together",()=>{
 const h=boot({hash:"#case="+caseId,width:390}),sidebar=h.el("sidebar"),toggle=h.el("sidebarToggle");
 assert.equal(sidebar.inert,true);assert.equal(sidebar.classList.contains("collapsed"),true);assert.equal(toggle.attrs["aria-expanded"],"false");
 h.click("sidebar");assert.equal(sidebar.inert,false);assert.equal(sidebar.classList.contains("collapsed"),false);assert.equal(toggle.attrs["aria-expanded"],"true");
 h.key("Escape");assert.equal(sidebar.inert,true);assert.equal(toggle.attrs["aria-expanded"],"false");assert.equal(h.doc.activeElement,toggle);
 h.click("sidebar");h.click("open-case",{id:nextCaseId});assert.equal(sidebar.inert,true);assert.equal(toggle.attrs["aria-expanded"],"false");
 const desktop=boot({hash:"#case="+caseId,width:1280});assert.equal(desktop.el("sidebar").inert,false);assert.equal(desktop.el("sidebarToggle").attrs["aria-expanded"],"true");
});
