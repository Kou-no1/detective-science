const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {UNITS,PACKS,Catalog,Drafts,AcademyViews,Investigation};\n})();")();
function verify(r){
 const {UNITS,PACKS,Catalog,Drafts:D,AcademyViews:V,Investigation:I}=r,items=Catalog.create(UNITS,PACKS).all();
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m);};
 for(const item of items){
  const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
  const map=D.mapLoad(store,item),id=D.mapNodes(item.case)[0].id,to=D.mapNodes(item.case)[1].id;
  ck(D.mapConnect(map,id,to,"compare")&&D.mapSave(store,item,map),"original graph");
  const old=mem.get(D.key("map",item.id)),f=D.freeLoad(store,item,map.slots),p={...f.positions[id]};
  ck(!f.saved&&Object.keys(f.positions).length===D.mapNodes(item.case).length,"initial free map");
  ck(D.freeNudge(f,id,"right")&&f.positions[id].x===p.x+24,"move");
  ck(!D.freeMove(f,id,f.positions[to].x,f.positions[to].y),"prevent overlap");
  ck(!D.freeMove(f,"__proto__",100,100)&&!D.freeMove(f,id,NaN,10),"reject invalid");
  ck(D.freeMove(f,id,-100,-100)&&f.positions[id].x===80&&f.positions[id].y===50,"clamp");
  ck(D.freeSave(store,item,f),"save");
  const after=D.freeLoad(store,item,map.slots);
  ck(after.saved&&JSON.stringify(after.positions)===JSON.stringify(f.positions),"round trip");
  ck(mem.get(D.key("map",item.id))===old&&D.mapLoad(store,item).links.length===1,"grid and graph unchanged");
  const s=I.start(I.create(item.grade),item);s.mapDraft=map;s.freeMap=after;s.mapLayout="free";s.mapMode="move";s.mapFocus=id;s.boardDraft=D.board(store,item);
  const before=JSON.stringify([Array.from(s.clues),s.hypothesis,s.reasoning,I.ready(s)]);
  const h=V.board(s);
  ck(h.includes("mapFreeStage")&&h.includes("map-free-nudge")&&h.includes("map-line"),"free UI");
  ck((h.match(/data-action="map-free-node"/g)||[]).length===Object.keys(f.positions).length,"all nodes");
  ck(!h.includes('data-action="map-slot"'),"only active layout");
  s.mapLayout="grid";const grid=V.board(s);ck((grid.match(/data-action="map-slot"/g)||[]).length===9,"legacy layout");
  ck(before===JSON.stringify([Array.from(s.clues),s.hypothesis,s.reasoning,I.ready(s)]),"scoring independent");
  const corrupt=D.normalizeFree(item.case,{positions:{[id]:{x:0,y:0}}},map.slots);
  ck(!corrupt.saved&&Object.keys(corrupt.positions).length===Object.keys(f.positions).length,"invalid data fallback");
  const future='{"version":9,"value":{}}',key=D.key("map-free",item.id);store.setItem(key,future);
  ck(!D.freeSave(store,item,f)&&store.getItem(key)===future,"future protection");
 }
 ck(items.length===267,"scope");return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 const id="g3_01_n1_1",gridkey="scidet_draft_v1:map:"+id,freekey="scidet_draft_v1:map-free:"+id;
 click("open-case",{id});click("map-slot",{id:"0"});click("map-slot",{id:"1"});
 const initial=mem.get(gridkey);ck(!!initial,"grid saved");click("map-layout",{id:"free"});ck(el("boardSummary").innerHTML.includes("mapFreeStage"),"free layout");
 click("map-mode",{id:"move"});click("map-free-node",{id:"e-c1"});click("map-free-nudge",{id:"right"});ck(!!mem.get(freekey),"saved");
 const before=JSON.parse(mem.get(freekey)).value.positions["e-c1"];ck(before.x===144,"nudge position");
 const node={dataset:{id:"e-c1"},style:{},setPointerCapture(){},releasePointerCapture(){}},target={closest:()=>node};
 events.pointerdown({target,button:0,pointerId:1,clientX:144,clientY:90,isPrimary:true});
 events.pointermove({pointerId:1,clientX:184,clientY:120,preventDefault(){}});ck(node.style.left==="184px","drag preview");
 events.pointerup({pointerId:1,clientX:184,clientY:120,preventDefault(){}});
 ck(JSON.parse(mem.get(freekey)).value.positions["e-c1"].x===184,"drag saved");
 events.click({detail:1,target:{closest:()=>({dataset:{action:"map-free-node",id:"e-c1"},disabled:false})}});
 ck(el("boardSummary").innerHTML.includes("カードを移動したよ"),"suppressed synthetic click");
 ck(mem.get(gridkey)===initial&&el("submitBtn").disabled&&el("selectionStatus").textContent.includes("証拠 0枚"),"original scoring and graph");
 click("map-layout",{id:"grid"});ck(el("boardSummary").innerHTML.includes('data-action="map-slot" data-id="0"'),"grid still available");
 click("home");boot();click("open-case",{id});ck(el("boardSummary").innerHTML.includes("mapFreeStage")&&el("boardSummary").innerHTML.includes("left:184px;top:120px"),"resume");
 click("map-free-node",{id:"e-c1"});click("map-free-node",{id:"reason"});ck(JSON.parse(mem.get(gridkey)).value.links.length===2,"shared graph");
 return n;
}
test("free board across 267 cases, collision, persistence and old layout protection",()=>assert.equal(verify(r),4273));
test("free board UI: switch, nudge, drag, resume and shared graph",()=>assert.equal(smoke(out.js),11));
