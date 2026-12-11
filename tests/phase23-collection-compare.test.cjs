const test=require("node:test"),assert=require("node:assert/strict");
const {build}=require("../scripts/build.cjs");const out=build(true);
function verify(js){
  const prefix=js.slice(0,js.indexOf("(function app(UNITS,PACKS){")).trimStart();
  const {Collection:C,CollectionViews:V}=new Function("return "+prefix+"\nreturn {Collection,CollectionViews};\n})();")();
  let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
  const cards=C.cards;
  ck(cards.length===77,"all original cards");
  ck(C.compareSelection(null).length===0,"invalid selection");
  ck(C.compareSelection([null,"not-an-id",cards[0].id,cards[0].id]).join()===cards[0].id,"dedupe invalid ids");
  ck(C.toggleCompare([],"not-an-id").length===0,"invalid toggle");
  for(const a of cards)for(const b of cards){
    const one=C.toggleCompare([],a.id);
    ck(one.length===1&&one[0]===a.id,"first card");
    const two=C.toggleCompare(one,b.id);
    if(a.id===b.id){ck(two.length===0,"remove first");continue;}
    ck(two.length===2&&two[0]===a.id&&two[1]===b.id,"pair order");
    const third=cards.find(c=>!two.includes(c.id)).id;
    ck(C.compareSelection([...two,third]).join()===two.join(),"max two");
    ck(C.toggleCompare(two,third).join()===two.join(),"third blocked");
    ck(C.toggleCompare(two,a.id).join()===b.id,"remove one");
    const markup=V.compare([a,b]);
    ck(markup.includes("科学のポイント")&&markup.includes("観察・比較のヒント")&&markup.includes("捜査官の考察"),"compare content");
  }
  ck(V.compare([cards[0],cards[0]])==="","duplicate blocked");
  ck(V.compareTray([]).includes("disabled"),"empty disabled");
  ck(V.compareTray([cards[0].id,cards[1].id]).includes('data-action="collection-compare-open">'),"two enabled");
  ck(V.compareToggle(cards[2].id,[cards[0].id,cards[1].id]).includes("disabled"),"third disabled");
  ck(V.compareToggle(cards[0].id,[cards[0].id]).includes('aria-pressed="true"'),"selected state");
  const evil={...cards[0],id:"unknown",title:"<img onerror=bad>",summary:"<script>bad",observe:"<b>bad",keywords:["<x>"]};
  const markup=V.compare([evil,cards[1]]);
  ck(!markup.includes("<img onerror=bad>")&&!markup.includes("<script>bad")&&!markup.includes("<b>bad"),"escape text");
  return n;
}
function smoke(js){
  const els=new Map(),events={},mem=new Map();
  const dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){},close(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
  const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
  const loc={href:"https://example.test/",hash:"",protocol:"https:"};
  const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,print(){}};
  const boot=()=>new Function("document","window","navigator","location",js)(doc,win,{},loc);boot();
  const el=doc.getElementById,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
  const panel=()=>el("academyPanel").innerHTML, tray=()=>el("collectionCompareTray").innerHTML;
  const snapshot=()=>JSON.stringify([...mem.entries()]);let n=0;const ck=(v,m)=>{n++;if(!v)throw Error(m)};
  click("mode",{mode:"collection"});const original=snapshot();
  const ids=[...el("collectionResults").innerHTML.matchAll(/data-action="collection-compare-toggle" data-id="([^"]+)"/g)].map(m=>m[1]);ck(ids.length===77,"77 choices");
  click("collection-compare-open");ck(panel().includes("科学捜査図鑑"),"cannot open empty");
  click("collection-compare-toggle",{id:ids[0]});ck(tray().includes("1 / 2"),"first");
  click("collection-filter",{group:"grade",id:"9"});ck(tray().includes("1 / 2"),"retain after filter");
  click("collection-reset");ck(tray().includes("1 / 2"),"retain after reset");
  click("collection-compare-toggle",{id:ids[1]});ck(tray().includes("2 / 2"),"second");
  click("collection-compare-toggle",{id:ids[2]});ck(tray().includes("2 / 2"),"third blocked");
  click("collection-compare-open");ck(panel().includes("2枚のカードをくらべよう"),"comparison opens");ck(panel().includes("捜査官の考察"),"reflection");
  click("collection-open",{id:ids[0]});ck(panel().includes("2 / 2"),"detail retains pair");
  click("collection-compare-open");ck(panel().includes("2枚のカードをくらべよう"),"detail to compare");
  click("collection-back");ck(tray().includes("2 / 2"),"back retains pair");
  click("collection-compare-remove",{id:ids[0]});ck(tray().includes("1 / 2"),"remove");
  click("collection-compare-clear");ck(tray().includes("0 / 2"),"clear");
  ck(snapshot()===original,"no storage change");
  click("collection-compare-toggle",{id:ids[0]});boot();click("mode",{mode:"collection"});ck(tray().includes("0 / 2"),"new session resets");
  return n;
}
test("collection pair selection and comparison views",()=>assert.ok(verify(out.js)>30000));
test("collection comparison DOM workflow",()=>assert.equal(smoke(out.js),16));
