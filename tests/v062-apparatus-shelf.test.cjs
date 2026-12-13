const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews};\n})();");
function verify(S,V,ck){
 for(const m of S.definitions){
  const items=V.guideItems(m.id),render=V.guideShelf(m),expanded=V.guideShelf(m," open");
  ck(render.includes('data-sim-disclosure="apparatusShelf"'),"disclosure "+m.id);
  ck(expanded.includes('data-sim-disclosure="apparatusShelf" open'),"open state");
  ck((render.match(/data-guide="/g)||[]).length===items.length,"all scoped cards");
  ck((render.match(/<img\b/g)||[]).length===items.filter(g=>V.guideArtwork(g)).length,"only actual images");
  for(const g of items)ck(render.includes('data-id="'+m.id+'" data-guide="'+g.id+'"'),"correct scoped ID");
 }
}
function smoke(js,ck){
 const els=new Map(),events={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#sim=sim-dissolve",hash:"#sim=sim-dissolve",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{writes.push(k);mem.set(k,v)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const el=doc.getElementById,body=()=>el("instrumentGuideBody").innerHTML,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 ck(el("academyPanel").innerHTML.includes("apparatus-shelf"),"render shelf");
 click("tool-guide-open",{id:"sim-dissolve",guide:"mirror"});ck(!el("instrumentGuideModal").open,"unrelated rejected");
 click("tool-guide-open",{id:"bogus",guide:"beaker"});ck(!el("instrumentGuideModal").open,"unknown scope rejected");
 click("tool-guide-open",{id:"sim-dissolve",guide:"cylinder"});ck(el("instrumentGuideModal").open&&body().includes('id="guideDetailTitle"')&&body().includes("メスシリンダー"),"direct detail");
 click("tool-guide-list");ck(body().includes("8 / 8 種類"),"return scoped list");
 click("tool-guide-close");ck(!el("instrumentGuideModal").open&&loc.hash==="#sim=sim-dissolve","return experiment");
 click("tool-guide-open",{id:"sim-dissolve"});ck(body().includes("8 / 8 種類"),"old entry");
 ck(writes.length===0,"no storage writes");
}
test("apparatus shelf maps all experiments and real artwork",()=>verify(S,V,(ok,msg)=>assert.ok(ok,msg)));
test("apparatus shelf direct navigation preserves scope and writes no storage",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
