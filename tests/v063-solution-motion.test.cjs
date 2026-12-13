const test=require("node:test"),assert=require("node:assert/strict");
const {build}=require("../scripts/build.cjs");
function smoke(js,ck){
 const els=new Map(),events={},writes=[],classes=new Set(),dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",dataset:{},focus(){},select(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const motion={offsetWidth:1,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}};
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#sim=sim-dissolve",hash:"#sim=sim-dissolve",protocol:"https:"},win={location:loc,localStorage:{getItem:()=>null,setItem(k,v){writes.push(k)}},history:{replaceState(a,b,url){loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true,matchMedia:()=>({matches:false})};
 const panel=doc.getElementById("academyPanel");panel.querySelector=q=>q===".solution-model, .recovery-experiment"?motion:null;
 new Function("document","window","navigator","location",js)(doc,win,{},loc);const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 ck(!panel.innerHTML.includes('class="solution-motion-grains"'),"no unrevealed grains");
 click("sim-dissolve",{id:"mix"});ck(classes.has("solution-motion-active"),"explicit action animates");ck(panel.innerHTML.includes("実際にとける速さ"),"honest note");ck(panel.innerHTML.includes("とけた量"),"result remains visible");
 classes.clear();win.matchMedia=()=>({matches:true});click("sim-dissolve",{id:"mix"});ck(!classes.has("solution-motion-active"),"reduced motion");
 ck(writes.length===0,"mix/replay visual action no writes");
 click("sim-open",{id:"sim-crystal-cooling"});ck(!panel.innerHTML.includes('data-action="sim-solution-replay"'),"no replay before observation");
 win.matchMedia=()=>({matches:false});click("sim-recovery-step",{step:"0"});ck(!classes.has("solution-motion-active"),"preparation not animated");
 click("sim-recovery-step",{step:"1"});ck(classes.has("solution-motion-active"),"observation animates");
 ck(panel.innerHTML.includes('data-action="sim-solution-replay"'),"replay visible");
 const previous=writes.length;classes.clear();click("sim-solution-replay",{id:"solution-replay"});ck(classes.has("solution-motion-active"),"replay");
 ck(writes.length===previous,"replay no writes");
}
test("explicit solution and crystal motion respects reduced motion and does not save",()=>smoke(build(true).js,(ok,msg)=>assert.ok(ok,msg)));
