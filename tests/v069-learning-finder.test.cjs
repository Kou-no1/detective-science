const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {L,Cat,U,P}=vm.runInNewContext(prefix+"\nreturn {L:LearningLinks,Cat:Catalog,U:UNITS,P:PACKS};\n})();");
function verify(L,Cat,U,P,ck){
 const graph=L.create(Cat.create(U,P)),r=graph.search();
 ck(r.total===415,"complete public index");ck(r.counts.case===267&&r.counts.sim===32&&r.counts.card===77&&r.counts.guide===30&&r.counts.cross===9,"type totals");
 const rows=[];for(let i=0;i<r.pages;i++){const part=graph.search("","all",i);ck(part.items.length<=18,"page limit");rows.push(...part.items);}
 ck(rows.length===415&&new Set(rows.map(x=>x.kind+":"+x.id)).size===415,"no duplicate or missing results");
 for(const row of rows)ck(!!graph.resolve(row.kind,row.id),"valid destination");
 const same=(a,b)=>JSON.stringify(graph.search(a).items)===JSON.stringify(graph.search(b).items);
 ck(same("振り子","ふりこ"),"pendulum alias");ck(same("溶け方","とけ方"),"dissolution alias");ck(same("磁石","ジシャク"),"kana alias");
 ck(graph.search("ふりこ","sim").items.some(x=>x.id==="sim-pendulum"),"pendulum result");
 ck(graph.search("小５ ふりこ","sim").items.some(x=>x.id==="sim-pendulum"),"multi-term width");
 ck(graph.search("メスシリンダー","guide").items.some(x=>x.id==="cylinder"),"guide result");
 ck(graph.search("","guide",999).page===1,"page bounded");ck(graph.search("","invalid",-2).kind==="all","invalid filter fallback");
 ck(graph.search("不存在xyz000").total===0,"empty");
 ck(graph.finderView({query:'"><script>alert(1)</script>'}).includes("&lt;script&gt;")&&!graph.finderView({query:'"><script>alert(1)</script>'}).includes("<script>alert"),"escape input");
 ck(graph.finderEntry().includes('data-mode="finder"'),"entry");
 ck(graph.finderResults("","case",0).includes('data-id="case" aria-pressed="true"'),"filter active");
}
function smoke(js,ck){
 const els=new Map(),events={},writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:()=>null,setItem(k,v){writes.push(k)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",js)(doc,win,{},loc);
 const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),panel=el("academyPanel");
 ck(el("academyDashboard").innerHTML.includes('data-mode="finder"'),"home entry");click("mode",{mode:"finder"});ck(panel.innerHTML.includes("教材検索"),"open");
 const before=panel.innerHTML;events.input({target:{id:"finderSearch",value:"振り子"}});ck(panel.innerHTML===before&&el("finderResults").innerHTML.includes('data-id="sim-pendulum"'),"input stable");
 click("finder-kind",{id:"sim"});ck(panel.innerHTML.includes('data-id="sim" aria-pressed="true"')&&panel.innerHTML.includes('value="振り子"'),"filter keeps query");
 click("learn-link",{kind:"sim",id:"sim-pendulum"});ck(loc.hash==="#sim=sim-pendulum","real route");
 click("mode",{mode:"finder"});ck(panel.innerHTML.includes('value="振り子"'),"session state");click("finder-reset");ck(panel.innerHTML.includes("415件")&&panel.innerHTML.includes('value=""'),"reset");
 click("finder-page",{id:"next"});ck(panel.innerHTML.includes("19〜36件を表示"),"next page");ck(writes.length===0,"no storage");
 ck(!loc.href.includes("振り子"),"no query in URL");
}
test("finder indexes all public destinations, aliases, filters and pagination",()=>verify(L,Cat,U,P,(ok,msg)=>assert.ok(ok,msg)));
test("finder input, navigation and reset are session-only",()=>smoke(out.js,(ok,msg)=>assert.ok(ok,msg)));
