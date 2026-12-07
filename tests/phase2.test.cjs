const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {build,compile}=require('../scripts/build.cjs'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),out=build(true),data=out.data;
const runtime=vm.runInNewContext(['catalog','scoring','progress','session','routes','views'].map(x=>read('src/'+x+'.js')).join('\n')+'\n;({Catalog,Scoring,ProgressStore,Investigation,Routes,Views})');
const verifyPhase2=function verifyPhase2(runtime,data,packs,originalIds){
  const {Catalog,Scoring,ProgressStore,Investigation,Routes,Views}=runtime,catalog=Catalog.create(data,packs);
  let n=0;const check=(v,m)=>{n++;if(!v)throw Error(m)};
  check(catalog.all().length===135,"case count");
  check(JSON.stringify(catalog.all().map(x=>x.id))===JSON.stringify(originalIds),"stable IDs");
  for(const item of catalog.all()){
    check(catalog.get(item.id)===item,item.id+" index");check(catalog.pick(item.grade,item.unit.id,item.node.id,item.case.diff)===item,item.id+" pick");check(Routes.parse(Routes.hash(item.id))===item.id,item.id+" route");
    const st=Investigation.create(item.grade);Investigation.start(st,item,()=>0.5);
    check(!Investigation.ready(st)&&Investigation.submit(st)===null,item.id+" incomplete");
    check(!Investigation.choose(st,"clue","invalid"),item.id+" invalid");
    for(const id of item.case.correctClues)Investigation.choose(st,"clue",id);
    Investigation.choose(st,"hyp",item.case.hypotheses.find(h=>h.correct).id);Investigation.choose(st,"reason",item.case.linkerOptions.findIndex(o=>o.correct));
    check(Investigation.ready(st)&&Investigation.submit(st).ok,item.id+" success");check(st.locked&&!Investigation.choose(st,"clue",item.case.correctClues[0]),item.id+" locked");Investigation.retry(st);check(Investigation.ready(st),item.id+" retry");check(Views.casePage(st,{solved:new Set()}).includes('data-action="share"'),item.id+" view");
  }
  check(Routes.parse("#case=../../evil")===null,"bad route");check(catalog.get("unknown")===null,"unknown case");
  const ids=catalog.all().map(x=>x.id),valid=new Set(ids),m=new Map([["scidet_progress_v1",JSON.stringify({version:1,solved:[ids[0],"future-case"]})],["scidet_solved",JSON.stringify([ids[1]])]]);
  const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  check(ProgressStore.load(storage,valid).solved.size===2,"migration");check(ProgressStore.save(storage,new Set([ids[2]]),ids[2]).saved,"save");
  check(JSON.parse(m.get(ProgressStore.primary)).solved.includes("future-case"),"unknown retained");check(ProgressStore.load(storage,valid).lastCase===ids[2],"resume");
  check(ProgressStore.save(storage,new Set([ids[3]]),ids[3]).saved,"merge");check(ProgressStore.load(storage,valid).solved.size===4,"monotonic");
  m.set(ProgressStore.primary,JSON.stringify({version:3,solved:[ids[0]]}));check(ProgressStore.save(storage,new Set([ids[4]])).locked,"future guard");check(JSON.parse(m.get(ProgressStore.primary)).version===3,"future intact");
  check(Views.esc('<img onerror="x">')==="&lt;img onerror=&quot;x&quot;&gt;","escape");
  return n;
};
const smoke=function smoke(js){
  const elements=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,value:"",disabled:false,scrollTop:0,focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},select(){},classList:{toggle(){}},setAttribute(){}});
  const doc={getElementById:id=>{if(!elements.has(id))elements.set(id,dummy());return elements.get(id)},querySelectorAll:()=>[],addEventListener:(name,fn)=>events[name]=fn};
  const loc={href:"https://example.test/detective-science/#case=g5_01_n1_1",hash:"#case=g5_01_n1_1",protocol:"https:"};
  const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
  new Function("document","window","navigator","location",js)(doc,win,{},loc);
  let n=0;const check=(v,m)=>{n++;if(!v)throw Error(m)};
  const get=doc.getElementById,click=(action,dataset={})=>events.click({target:{closest:()=>({dataset:{action,...dataset},disabled:false})}});
  check(get("caseScreen").innerHTML.includes("事件リンク"),"deep link");check(JSON.parse(mem.get("scidet_progress_v2")).lastCase==="g5_01_n1_1","last case");
  click("home");check(!get("welcomeScreen").hidden&&get("resumeCard").innerHTML.includes("つづきから"),"resume UI");click("resume");check(!get("caseScreen").hidden,"resume");
  click("share");check(get("shareUrl").value.endsWith("#case=g5_01_n1_1"),"share");click("close-share");check(!get("shareModal").open,"close");
  const first=data["5"][0].cases.find(c=>c.nodeId==="n1"&&c.diff===1);
  for(const id of first.correctClues)click("clue",{choice:id});click("hyp",{choice:first.hypotheses.find(h=>h.correct).id});click("reason",{choice:String(first.linkerOptions.findIndex(o=>o.correct))});
  click("submit");check(get("resultArea").innerHTML.includes("事件解決！"),"submit");check(get("scoreNum").textContent===1,"score");click("next");check(loc.hash==="#case=g5_01_n1_2","next");check(JSON.parse(mem.get("scidet_progress_v2")).solved.includes("g5_01_n1_1"),"save");return n;
};
const stableIds=["g5_01_n1_1","g5_01_n1_2","g5_01_n1_3","g5_01_n2_1","g5_01_n2_2","g5_01_n2_3","g5_02_n1_1","g5_02_n1_2","g5_02_n1_3","g5_02_n2_1","g5_02_n2_2","g5_02_n2_3","g5_02_n3_1","g5_02_n3_2","g5_02_n3_3","g5_03_n1_1","g5_03_n1_2","g5_03_n1_3","g5_04_n1_1","g5_04_n1_2","g5_04_n1_3","g5_04_n2_1","g5_04_n2_2","g5_04_n2_3","g5_05_n1_1","g5_05_n1_2","g5_05_n1_3","g5_05_n2_1","g5_05_n2_2","g5_05_n2_3","g5_06_n1_1","g5_06_n1_2","g5_06_n1_3","g5_06_n2_1","g5_06_n2_2","g5_06_n2_3","g5_06_n3_1","g5_06_n3_2","g5_06_n3_3","g5_06_n4_1","g5_06_n4_2","g5_06_n4_3","g5_07_n1_1","g5_07_n1_2","g5_07_n1_3","g5_07_n2_1","g5_07_n2_2","g5_07_n2_3","g5_07_n3_1","g5_07_n3_2","g5_07_n3_3","g5_08_n1_1","g5_08_n1_2","g5_08_n1_3","g5_09_n1_1","g5_09_n1_2","g5_09_n1_3","g5_09_n2_1","g5_09_n2_2","g5_09_n2_3","g5_10_n1_1","g5_10_n1_2","g5_10_n1_3","g6_01_n1_1","g6_01_n1_2","g6_01_n1_3","g6_01_n2_1","g6_01_n2_2","g6_01_n2_3","g6_02_n1_1","g6_02_n1_2","g6_02_n1_3","g6_02_n2_1","g6_02_n2_2","g6_02_n2_3","g6_02_n3_1","g6_02_n3_2","g6_02_n3_3","g6_02_n4_1","g6_02_n4_2","g6_02_n4_3","g6_03_n1_1","g6_03_n1_2","g6_03_n1_3","g6_03_n2_1","g6_03_n2_2","g6_03_n2_3","g6_04_n1_1","g6_04_n1_2","g6_04_n1_3","g6_04_n2_1","g6_04_n2_2","g6_04_n2_3","g6_04_n3_1","g6_04_n3_2","g6_04_n3_3","g6_05_n1_1","g6_05_n1_2","g6_05_n1_3","g6_06_n1_1","g6_06_n1_2","g6_06_n1_3","g6_06_n2_1","g6_06_n2_2","g6_06_n2_3","g6_07_n1_1","g6_07_n1_2","g6_07_n1_3","g6_07_n2_1","g6_07_n2_2","g6_07_n2_3","g6_08_n1_1","g6_08_n1_2","g6_08_n1_3","g6_08_n2_1","g6_08_n2_2","g6_08_n2_3","g6_08_n3_1","g6_08_n3_2","g6_08_n3_3","g6_09_n1_1","g6_09_n1_2","g6_09_n1_3","g6_09_n2_1","g6_09_n2_2","g6_09_n2_3","g6_09_n3_1","g6_09_n3_2","g6_09_n3_3","g6_10_n1_1","g6_10_n1_2","g6_10_n1_3","g6_10_n2_1","g6_10_n2_2","g6_10_n2_3"];
test('catalog, sessions, routes, legacy v2 and rendered case views',()=>{assert.ok(verifyPhase2(runtime,{5:data[5],6:data[6]},{...out.manifest,packs:out.manifest.packs.filter(p=>p.grade===5||p.grade===6)},stableIds)>1000);});
test('generated app boots and supports deep links, answer, save, resume, share and next in DOM doubles',()=>{assert.equal(smoke(out.js),10);});
test('public build rejects premium packs and scripts parse',()=>{const p=JSON.parse(read('data/packs.json'));p.packs[0].access='premium';assert.throws(()=>compile(f=>f==='data/packs.json'?JSON.stringify(p):read(f)),/Non-free content/);new vm.Script(out.js);new vm.Script(out.sw);assert.ok(!out.html.includes('fonts.googleapis.com'));});
test('PWA icons are PNG and manifest uses relative scope',()=>{const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.scope,'./');for(const i of m.icons){const b=fs.readFileSync(path.join(root,i.src));assert.equal(b.readUInt32BE(16),Number(i.sizes.split('x')[0]));assert.equal(b.readUInt32BE(20),Number(i.sizes.split('x')[1]));}});
