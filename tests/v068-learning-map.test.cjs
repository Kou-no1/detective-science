const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,L,Cat,U,P}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,L:LearningLinks,Cat:Catalog,U:UNITS,P:PACKS};\n})();");
function verify(S,L,Cat,U,P,ck){
 const cat=Cat.create(U,P),graph=L.create(cat),themes=graph.themes(),cross=new Set();
 ck(graph.validate().length===0,JSON.stringify(graph.validate()));ck(themes.length===8,"eight themes");
 const modelIds=themes.flatMap(t=>t.models);
 ck(modelIds.length===S.definitions.length&&new Set(modelIds).size===S.definitions.length,"all 32 models once");
 for(const t of themes){
  const groups=graph.themeGroups(t.id),flat=groups.flatMap(g=>g.items),view=graph.themeView(t.id);
  ck(groups.find(g=>g.kind==="sim")?.items.length===t.models.length,"model count");
  ck(flat.some(x=>x.kind==="card")&&flat.some(x=>x.kind==="case"),"topic includes cards and cases");
  ck(new Set(flat.map(x=>x.kind+":"+x.id)).size===flat.length,"unique links");
  ck(view.includes('data-id="'+t.id+'" aria-pressed="true"')&&view.includes(t.question),"selected topic");
  for(const x of flat){ck(!!graph.resolve(x.kind,x.id),"real destination");if(x.kind==="cross")cross.add(x.id);}
 }
 ck(cross.size===9,"all nine integrated cases accessible");
 ck(graph.themeGroups("bad").length===0,"invalid theme");
 ck(graph.themeEntry().includes('data-mode="learning-map"'),"entry");
}
function smoke(js,ck){
 const els=new Map(),events={},writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:()=>null,setItem(k,v){writes.push(k)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),panel=el("academyPanel");
 ck(el("academyDashboard").innerHTML.includes('data-mode="learning-map"'),"home entry");
 click("mode",{mode:"learning-map"});ck(panel.innerHTML.includes("横断学習マップ"),"map opens");
 click("learning-theme",{id:"electric"});ck(panel.innerHTML.includes('data-id="electric" aria-pressed="true"'),"theme selected");
 click("learning-theme",{id:"bad"});ck(panel.innerHTML.includes('data-id="electric" aria-pressed="true"'),"invalid rejected");
 click("learn-link",{kind:"sim",id:"sim-circuit"});ck(loc.hash==="#sim=sim-circuit","direct lab");
 click("mode",{mode:"learning-map"});ck(panel.innerHTML.includes('data-id="electric" aria-pressed="true"'),"session selection retained");
 ck(writes.length===0,"read-only navigation");
}
test("eight cross-grade themes resolve every simulation and integrated case",()=>verify(S,L,Cat,U,P,(ok,msg)=>assert.ok(ok,msg)));
test("learning map theme navigation preserves saved learning",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
