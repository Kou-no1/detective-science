const test=require("node:test"),assert=require("node:assert/strict");
const {build}=require("../scripts/build.cjs"),out=build(true);
function logic(js){
 const pre=js.slice(0,js.indexOf("(function app(UNITS,PACKS){")).trimStart();
 const {Equipment:E,AcademyViews:V,Collection,CollectionArt,UNITS,PACKS,Catalog}=new Function("return "+pre+"\nreturn {Equipment,AcademyViews,Collection,CollectionArt,UNITS,PACKS,Catalog};\n})();")();
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 ck(E.validate().length===0,"data validation");ck(E.items.length===8,"eight");ck(Catalog.create(UNITS,PACKS).all().length===267,"original catalog");ck(Collection.cards.length===77,"original cards");
 const s=E.create();ck(!E.next(s),"no skip");ck(!E.submit(s),"no guess");
 for(const q of E.items){
  ck(E.current(s)===q,"current question");ck(V.equipment(s).includes("鑑定装備トレーニング"),"render");ck(!V.equipment(s).includes(q.why),"no explanation leak");
  ck(!E.choose(s,"tool","__proto__"),"invalid tool");ck(!E.choose(s,"method",-1),"invalid method");ck(!E.choose(s,"method",1.2),"invalid fractional method");
  for(const tool of q.tools)for(let i=0;i<q.methods.length;i++){
   const t=E.create();t.index=s.index;
   ck(E.choose(t,"tool",tool)&&E.choose(t,"method",i),"valid choices");
   const correct=tool===q.lab&&i===q.answer;ck(E.submit(t)===correct,"score");ck(t.completed.size===(correct?1:0),"completion");ck(t.passed===correct,"pass status");ck(!correct||!E.choose(t,"tool",q.lab),"lock after pass");
  }
  E.choose(s,"tool",q.lab);ck(!E.submit(s),"method gate");E.choose(s,"method",q.answer);ck(E.submit(s),"correct");ck(!E.submit(s),"no duplicate");ck(s.completed.size===s.index+1,"one completion");
  const markup=V.equipment(s);ck(markup.includes(q.why),"explanation");ck(markup.includes('data-action="lab-start" data-id="'+q.lab+'"'),"lab link");ck(markup.includes('data-id="tool-'+q.lab+'"'),"archive link");
  const art=CollectionArt.get("tool-"+q.lab);ck(!art||markup.includes(art.path),"registered art");
  ck(E.next(s),"next");
 }
 ck(s.done&&s.completed.size===8,"done");ck(!E.next(s)&&!E.submit(s),"complete lock");ck(V.equipment(s).includes("全8題"),"completion view");return n;
}
function smoke(js){
 const els=new Map(),events={},mem=new Map(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){},close(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()},loc={href:"https://example.test/",hash:"",protocol:"https:"};
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
 const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();
 const el=doc.getElementById,panel=()=>el("academyPanel").innerHTML,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 click("mode",{mode:"labs"});ck(panel().includes("鑑定装備トレーニングへ"),"entry");const initial=JSON.stringify([...mem]);click("equipment-open");ck(panel().includes("落とし物の倉庫"),"first");
 click("equipment-next");ck(panel().includes("落とし物の倉庫"),"no skip");click("equipment-tool",{id:"lab-mass"});click("equipment-method",{id:"0"});click("equipment-submit");ck(panel().includes("選び直そう"),"wrong tool");
 click("equipment-tool",{id:"lab-magnet"});click("equipment-method",{id:"1"});click("equipment-submit");ck(panel().includes("器具は合っているよ"),"wrong method");
 click("equipment-method",{id:"0"});click("equipment-submit");ck(panel().includes("鑑定準備完了"),"pass");
 click("lab-start",{id:"lab-magnet"});ck(panel().includes("じしゃく鑑定"),"direct lab");click("mode",{mode:"labs"});click("equipment-open");ck(panel().includes("鑑定準備完了"),"resume in memory");
 click("equipment-next");ck(panel().includes("音の研究室"),"next");
 const rows=[["lab-sound",2],["lab-air",1],["lab-germination",1],["lab-mass",0],["lab-pendulum",2],["lab-litmus",2],["lab-lever",1]];
 for(const [id,method] of rows){click("equipment-tool",{id});click("equipment-method",{id:String(method)});click("equipment-submit");ck(panel().includes("鑑定準備完了"),"pass "+id);click("equipment-next");}
 ck(panel().includes("全8題"),"done");ck(JSON.stringify([...mem])===initial,"no storage mutation");
 click("equipment-reset");ck(panel().includes("落とし物の倉庫"),"reset");boot();click("mode",{mode:"labs"});click("equipment-open");ck(panel().includes("0題完了"),"reload clean");return n;
}
test("equipment training: every tool-method combination and completion gates",()=>assert.ok(logic(out.js)>400));
test("equipment training DOM workflow and storage isolation",()=>assert.equal(smoke(out.js),20));
