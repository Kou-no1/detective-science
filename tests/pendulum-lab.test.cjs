const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),page=fs.readFileSync(path.join(__dirname,"../docs/pendulum-lab.html"),"utf8");
const source=page.match(/<script id="pendulum-model">([\s\S]*?)<\/script>/)[1],controller=page.match(/<script id="pendulum-controller">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(source+"\nPendulumLab;"),plain=v=>JSON.parse(JSON.stringify(v));
function reference(p){const k=Math.sin(p.angle*Math.PI/360),n=2000,h=Math.PI/2/n,f=x=>1/Math.sqrt(1-k*k*Math.sin(x)**2);let sum=f(0)+f(Math.PI/2);for(let i=1;i<n;i++)sum+=(i%2?4:2)*f(i*h);return 4*Math.sqrt(p.length/100/9.8)*sum*h/3;}
test("60 pendulum conditions: independent period integration, angle, mass independence and ten cycles",()=>{
 let n=0;
 for(const length of L.options.length)for(const mass of L.options.mass)for(const angle of L.options.angle){
  const p={length,mass,angle},T=L.period(p);n++;
  assert.ok(Math.abs(T-reference(p))<1e-10);
  assert.equal(T,L.period({...p,mass:25}));
  assert.ok(T>L.smallPeriod(p));
  assert.ok(Math.abs(L.angleAt(p,0)-angle)<1e-9);
  assert.ok(Math.abs(L.angleAt(p,T/4))<1e-5);
  assert.ok(Math.abs(L.angleAt(p,T/2)+angle)<1e-5);
  assert.ok(Math.abs(L.angleAt(p,T)-angle)<1e-9);
  assert.ok(Math.abs(L.angleAt(p,T*9.5)+angle)<1e-5);
  assert.ok(L.period({...p,angle:45})>=T);
  const s=L.create(p),records=[];
  assert.equal(L.record(s,records),false);assert.equal(L.advance(s,T),false);
  assert.ok(L.start(s));assert.equal(L.choose(s,"length",25),false);
  for(let i=0;i<5;i++)L.advance(s,T/5);
  assert.equal(L.cycles(s),1);assert.ok(L.pause(s));assert.equal(L.advance(s,T),false);
  assert.ok(L.start(s));L.advance(s,100*T);assert.equal(s.phase,"complete");assert.equal(L.cycles(s),10);assert.equal(s.elapsed,10*T);
  assert.ok(L.record(s,records));assert.equal(L.record(s,records),false);assert.deepEqual(plain(records),[p]);
  L.reset(s);assert.equal(s.elapsed,0);for(let i=0;i<10;i++){assert.ok(L.step(s));assert.equal(L.cycles(s),i+1);}
  assert.equal(s.phase,"complete");assert.equal(L.step(s),false);
 }
 assert.equal(n,60);assert.equal(L.period({length:0,mass:25,angle:5}),null);
});
test("only one-condition comparisons and independent saved records with future data protection",()=>{
 const a={length:25,mass:25,angle:5},b={...a,length:50},c={...b,mass:50},d={...c,angle:10};
 assert.deepEqual(plain(L.pairs([a,b,c,d])),[{key:"length",a:0,b:1},{key:"mass",a:1,b:2},{key:"angle",a:2,b:3}]);
 assert.ok(L.pairs([a,d]).every(x=>x.a===null));
 const mem=new Map([["scidet_simulation_v1:sim-pendulum",'{"version":1,"records":[]}']]),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 assert.ok(L.save(store,[a,b]));assert.ok(L.save(store,[b,c]));assert.deepEqual(plain(L.read(store).records),[a,b,c]);assert.equal(mem.get("scidet_simulation_v1:sim-pendulum"),'{"version":1,"records":[]}');
 for(const raw of ['{"version":2,"records":[]}',"broken",'{"version":1}']){mem.set(L.key,raw);assert.equal(L.save(store,[d]),false);assert.equal(mem.get(L.key),raw);}
});
test("dedicated page is reachable only from the pendulum model and has cached independent assets",()=>{
 assert.ok(out.html.includes('href="./docs/pendulum-lab.html"'));assert.ok(out.sw.includes('"./docs/pendulum-lab.html"'));
 assert.ok(page.includes('href="../index.html"'));assert.ok(!/(?:src|href)="https?:/.test(page));new vm.Script(source);new vm.Script(controller);
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Simulations,SimulationViews};\n})();");
 for(const m of r.Simulations.definitions)assert.equal(r.SimulationViews.view(r.Simulations.create(m)).includes('href="./docs/pendulum-lab.html"'),m.id==="sim-pendulum");
});
test("DOM double: start, pause, hidden page, step mode, completion and record",()=>{
 const events={},mem=new Map(),nodes=new Map(),buttons=[];
 const make=()=>({hidden:false,disabled:false,textContent:"",value:0,dataset:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 for(const [param,values] of Object.entries(L.options))for(const value of values){const b=make();b.dataset={param,value:String(value)};buttons.push(b);}
 const modes=["live","step"].map(mode=>{const b=make();b.dataset={mode};return b;});
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>s==="[data-param]"?buttons:s==="[data-mode]"?modes:[],createElement:make,addEventListener:(n,f)=>events[n]=f};
 let cb=null,id=0;const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:false}),requestAnimationFrame:f=>{cb=f;return ++id;},cancelAnimationFrame:()=>{cb=null;},addEventListener:(n,f)=>events[n]=f};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),frame=t=>{const f=cb;assert.ok(f);f(t);};
 assert.equal(get("count").textContent,"0 / 10 往復");assert.equal(get("record").disabled,true);
 click("start");assert.ok(buttons.every(b=>b.disabled));frame(0);frame(100);assert.equal(get("elapsed").textContent,"0.10 秒");
 click("pause");assert.equal(cb,null);assert.equal(get("phase").textContent,"一時停止");
 click("start");frame(200);doc.hidden=true;events.visibilitychange();assert.equal(cb,null);doc.hidden=false;
 get("modeChoices").click({target:{closest:()=>modes[1]}});click("reset");assert.equal(get("step").hidden,false);
 for(let i=0;i<10;i++)click("step");assert.equal(get("count").textContent,"10 / 10 往復");assert.equal(get("result").hidden,false);
 assert.equal(mem.has(L.key),false);click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
 click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
 const b=buttons.find(x=>x.dataset.param==="length"&&x.dataset.value==="100");get("choices").click({target:{closest:()=>b}});assert.equal(get("count").textContent,"0 / 10 往復");
 for(let i=0;i<10;i++)click("step");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,2);assert.ok(get("comparisonList").children[0].textContent.includes("比較できた"));
});

test("all fair graphs use completed records only, preserve missing values and fixed conditions",()=>{
 const full=[];
 for(const length of L.options.length)for(const mass of L.options.mass)for(const angle of L.options.angle)full.push({length,mass,angle});
 let checks=0;
 for(const base of full)for(const key of Object.keys(L.options)){
  const expected=L.options[key];
  const all=L.graphRows(full,base,key);assert.deepEqual(plain(all.map(r=>r.value)),plain(expected));assert.ok(all.every(r=>r.seconds!==null&&r.seconds<=25));
  const only=L.graphRows([base],base,key);assert.equal(only.filter(r=>r.seconds!==null).length,1);
  assert.equal(only.find(r=>r.value===base[key]).seconds,L.tenSeconds(base));
  for(const target of full.filter(p=>L.comparable(base,p,key))){
   const out=L.graphRows([base,target],base,key);assert.equal(out.filter(r=>r.seconds!==null).length,2);
   const a=Math.round(reference(base)*1000)/100,b=Math.round(reference(target)*1000)/100,actual=b>a?"longer":b<a?"shorter":"same";
   for(const choice of ["shorter","same","longer"])assert.deepEqual(plain(L.predictionResult(base,target,key,choice)),{a,b,actual,matched:choice===actual});
   checks++;
  }
 }
 assert.equal(checks,540);
 assert.equal(L.predictionResult(full[0],full[1],"length","same"),null);
});
test("quarter-step and nonlinear trajectory checks beyond cycle endpoints",()=>{
 for(const angle of L.options.angle){
  const p={length:100,mass:50,angle},s=L.create(p),T=L.period(p),rad=angle*Math.PI/180;
  for(let i=1;i<=40;i++){
   assert.ok(L.quarterStep(s));assert.equal(L.cycles(s),Math.floor(i/4));
   assert.ok(Math.abs(L.angleAt(p,s.elapsed)-[angle,0,-angle,0][i%4])<1e-5);
  }assert.equal(s.phase,"complete");assert.equal(L.quarterStep(s),false);
  // Numerical energy conservation from finite-difference velocity on the interpolated RK4 orbit.
  for(let i=1;i<40;i++){const time=i*T/40,h=T/720,x=L.angleAt(p,time)*Math.PI/180,v=(L.angleAt(p,time+h)-L.angleAt(p,time-h))*Math.PI/180/(2*h);
   const energy=v*v/2+9.8*(1-Math.cos(x)),expected=9.8*(1-Math.cos(rad));assert.ok(Math.abs(energy-expected)/expected<0.0002);
  }
 }
});
test("DOM double: guided comparison gates measurement and reveals only recorded graph values",()=>{
 const events={},mem=new Map(),nodes=new Map(),groups={};
 const make=()=>({hidden:false,disabled:false,textContent:"",value:0,dataset:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 const setup=(name,entries)=>groups["[data-"+name+"]"]=entries.map(d=>{const b=make();b.dataset=d;return b;});
 setup("param",Object.entries(L.options).flatMap(([param,values])=>values.map(value=>({param,value:String(value)}))));
 setup("mode",["live","step"].map(mode=>({mode})));setup("guide",["free","length","mass","angle"].map(guide=>({guide})));setup("predict",["shorter","same","longer"].map(predict=>({predict})));setup("graph",["length","mass","angle"].map(graph=>({graph})));
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>groups[s]||[],createElement:make,addEventListener:(n,f)=>events[n]=f};
 const win={localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:true}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},addEventListener:(n,f)=>events[n]=f,print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),choose=(group,data,selector)=>{const b=groups["[data-"+data+"]"].find(selector);assert.ok(b);get(group).click({target:{closest:()=>b}});};
 const param=(key,v)=>choose("choices","param",b=>b.dataset.param===key&&b.dataset.value===String(v));
 const graphValues=()=>get("graphRows").children.map(x=>x.children[2].textContent);
 choose("guideChoices","guide",b=>b.dataset.guide==="length");
 assert.ok(groups["[data-param]"].filter(b=>b.dataset.param!=="length").every(b=>b.disabled));assert.ok(graphValues().every(x=>x==="未測定"));
 param("length",100);assert.equal(get("step").disabled,true);click("step");assert.equal(get("count").textContent,"0 / 10 往復");
 click("restoreGuideBase");assert.equal(get("step").disabled,false);for(let i=0;i<10;i++)click("step");click("record");
 assert.equal(graphValues().filter(x=>x!=="未測定").length,1);
 param("length",100);assert.equal(get("step").disabled,true);choose("predictChoices","predict",b=>b.dataset.predict==="longer");assert.equal(get("step").disabled,false);
 click("quarter");assert.equal(get("count").textContent,"0 / 10 往復");assert.notEqual(get("bob").attributes.cx,"0");
 for(let i=0;i<10;i++)click("step");assert.equal(get("result").hidden,false);assert.ok(get("predictionFeedback").textContent.includes("予想と同じ"));
 assert.equal(graphValues().filter(x=>x!=="未測定").length,1);click("record");assert.equal(graphValues().filter(x=>x!=="未測定").length,2);
 choose("guideChoices","guide",b=>b.dataset.guide==="free");assert.ok(groups["[data-param]"].every(b=>!b.disabled));
});

test("manual stopwatch uses actual elapsed time, independent of the physics period",()=>{
 for(const length of L.options.length)for(const mass of L.options.mass)for(const angle of L.options.angle){
  const p={length,mass,angle},s=L.manualCreate(),expected=L.period(p)*10;
  assert.ok(L.manualStart(s,p,1000));assert.equal(L.manualStart(s,p,1200),false);assert.ok(L.manualTally(s));
  for(let t=.25;t<expected+.13;t+=.25)assert.ok(L.manualTick(s,1000+t*1000));
  const end=1000+(expected+.13)*1000,r=L.manualStop(s,end);
  assert.equal(r.seconds,Math.round((expected+.13)*100)/100);assert.equal(r.tally,1);assert.equal(s.phase,"complete");
  assert.equal(L.manualStop(s,end),null);assert.deepEqual(plain(r.params),p);
  const result=L.manualStats([r],p);assert.equal(result.count,1);assert.equal(result.mean,r.seconds);assert.ok(Math.abs(result.difference-.13)<.006);
 }
 const p={length:50,mass:50,angle:10},s=L.manualCreate();
 assert.ok(L.manualStart(s,p,0));assert.equal(L.manualStop(s,50),null);assert.equal(s.phase,"aborted");
 assert.ok(L.manualStart(s,p,1000));assert.equal(L.manualTick(s,1501),false);assert.equal(s.phase,"aborted");
 assert.ok(L.manualStart(s,p,0));for(let t=250;t<60000;t+=250)assert.ok(L.manualTick(s,t));assert.equal(L.manualStop(s,60000),null);
 assert.ok(L.manualStart(s,p,0));for(let t=250;t<60000;t+=250)assert.ok(L.manualTick(s,t));assert.equal(L.manualStop(s,59999),null);
 assert.ok(L.manualStart(s,p,1000));assert.ok(L.manualAbort(s));assert.equal(L.manualStop(s,1100),null);
 const trials=[10,11,12,13].map(seconds=>({params:p,seconds,tally:10}));trials.push({params:{...p,mass:100},seconds:50,tally:10});
 const stats=L.manualStats(trials,p);assert.equal(stats.count,4);assert.equal(stats.mean,12);assert.deepEqual(plain(stats.last.map(x=>x.seconds)),[11,12,13]);
 assert.equal(L.manualStats([],p).mean,null);
});
test("manual mode DOM double: counts are voluntary, no auto-stop, repeat averages, no writes",()=>{
 const events={},mem=new Map(),nodes=new Map(),groups={};
 const make=()=>({hidden:false,disabled:false,textContent:"",value:0,dataset:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 const setup=(name,entries)=>groups["[data-"+name+"]"]=entries.map(d=>{const b=make();b.dataset=d;return b;});
 setup("param",Object.entries(L.options).flatMap(([param,values])=>values.map(value=>({param,value:String(value)}))));
 setup("mode",["live","manual","step"].map(mode=>({mode})));setup("guide",["free","length","mass","angle"].map(guide=>({guide})));setup("predict",["shorter","same","longer"].map(predict=>({predict})));setup("graph",["length","mass","angle"].map(graph=>({graph})));
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>groups[s]||[],createElement:make,addEventListener:(n,f)=>events[n]=f};
 let now=0,cb=null,seq=0;
 const win={performance:{now:()=>now},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:false}),requestAnimationFrame:f=>{cb=f;return ++seq;},cancelAnimationFrame:()=>{cb=null;},addEventListener:(n,f)=>events[n]=f,print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),mode=m=>get("modeChoices").click({target:{closest:()=>groups["[data-mode]"].find(b=>b.dataset.mode===m)}}),tick=dt=>{now+=dt;const f=cb;assert.ok(f);cb=null;f(now);};
 mode("manual");assert.equal(get("autoMeasurement").hidden,true);assert.equal(get("manualMeasurement").hidden,false);
 for(let i=0;i<3;i++){
  click("manualStart");assert.ok(groups["[data-param]"].every(b=>b.disabled));assert.ok(groups["[data-mode]"].every(b=>b.disabled));
  for(let j=0;j<10;j++)click("manualCount");
  for(let t=0;t<60+i;t++)tick(250);
  assert.equal(get("manualStop").disabled,false);assert.equal(get("manualResult").hidden,true);
  now+=100;click("manualStop");assert.equal(get("manualResult").hidden,false);assert.equal(cb,null);
  assert.equal(get("trialBody").children.length,i+1);assert.equal(mem.size,0);
 }
 assert.ok(get("trialMean").textContent.includes("3回の平均：15.35秒"));
 click("manualStart");tick(250);doc.hidden=true;events.visibilitychange();doc.hidden=false;assert.equal(cb,null);assert.equal(get("trialBody").children.length,3);assert.equal(get("manualResult").hidden,true);
 click("manualStart");tick(600);assert.equal(get("trialBody").children.length,3);assert.equal(cb,null);
 mode("step");assert.equal(get("manualMeasurement").hidden,true);assert.equal(get("autoMeasurement").hidden,false);assert.equal(mem.size,0);
 for(let i=0;i<10;i++)click("step");click("record");assert.equal(JSON.parse(mem.get(L.key)).records.length,1);
});

test("drag snaps to existing conditions and exact pendulum geometry preserves length and symmetry",()=>{
 for(const length of L.options.length)for(const mass of L.options.mass)for(const angle of L.options.angle){
  const p={length,mass,angle},len=length*L.geometry.scale;
  for(const side of [-1,1]){
   const pos=L.apparatusPoint(p,side*angle);
   assert.ok(Math.abs(Math.hypot(pos.x-L.geometry.x,pos.y-L.geometry.y)-len)<1e-10);
   assert.deepEqual(plain(L.dragTarget(pos.x,pos.y,p)),{angle,side});
   for(const raw of [-80,-45,-24,-12,-6,0,7,20,40,80]){
    const x=L.geometry.x+len*Math.sin(raw*Math.PI/180),y=L.geometry.y+len*Math.cos(raw*Math.PI/180);
    const r=L.dragTarget(x,y,p,true,side);assert.equal(r.angle,angle);assert.equal(r.side,raw===0?side:Math.sign(raw));
    const q=L.dragTarget(x,y,p,false,side);assert.ok(L.options.angle.includes(q.angle));
   }
  }
  assert.equal(L.dragTarget(L.geometry.x,L.geometry.y,p),null);
  assert.equal(L.apparatusPoint(p,angle+1),null);
 }
});
test("DOM double: drag, condition control, cancel, manual start and projection",()=>{
 const events={},mem=new Map(),nodes=new Map(),groups={};
 const make=()=>({hidden:false,disabled:false,textContent:"",value:0,dataset:{},children:[],attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 const setup=(name,entries)=>groups["[data-"+name+"]"]=entries.map(d=>{const b=make();b.dataset=d;return b;});
 setup("param",Object.entries(L.options).flatMap(([param,values])=>values.map(value=>({param,value:String(value)}))));
 setup("mode",["live","manual","step"].map(mode=>({mode})));setup("guide",["free","length","mass","angle"].map(guide=>({guide})));setup("predict",["shorter","same","longer"].map(predict=>({predict})));setup("graph",["length","mass","angle"].map(graph=>({graph})));setup("side",["-1","1"].map(side=>({side})));
 const svg=get("apparatus");let captured=null;svg.setPointerCapture=id=>captured=id;svg.hasPointerCapture=id=>captured===id;svg.releasePointerCapture=id=>{if(captured===id)captured=null;};svg.getScreenCTM=()=>({inverse:()=>({})});svg.createSVGPoint=()=>({x:0,y:0,matrixTransform(){return {x:this.x,y:this.y};}});
 const doc={getElementById:get,hidden:false,querySelectorAll:s=>groups[s]||[],createElement:make,addEventListener:(n,f)=>events[n]=f};
 let now=0,cb=null,seq=0;const win={performance:{now:()=>now},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},matchMedia:()=>({matches:false}),requestAnimationFrame:f=>{cb=f;return ++seq;},cancelAnimationFrame:()=>{cb=null;},addEventListener:(n,f)=>events[n]=f,print(){}};
 vm.runInNewContext(source+"\n"+controller,{document:doc,window:win});
 const click=id=>get(id).click(),select=(group,k,v)=>get(group).click({target:{closest:()=>groups["[data-"+k+"]"].find(b=>b.dataset[k]===v)}});
 const event=(x,y,pointerId=1)=>({clientX:x,clientY:y,pointerId,button:0,isPrimary:true,target:{id:"bobHandle"},preventDefault(){}});
 const down=()=>svg.pointerdown(event(Number(get("bob").attributes.cx),Number(get("bob").attributes.cy)));
 const at=(degrees,length=50)=>event(210+length*2.15*Math.sin(degrees*Math.PI/180),30+length*2.15*Math.cos(degrees*Math.PI/180));
 down();svg.pointermove(at(-43));assert.ok(get("lengthLabel").textContent.includes("45°"));svg.pointercancel(at(-43));assert.equal(captured,null);assert.ok(get("lengthLabel").textContent.includes("10°"));assert.equal(cb,null);
 down();svg.pointermove(at(-30));svg.pointerup(at(-30));assert.equal(captured,null);assert.ok(get("lengthLabel").textContent.includes("30°"));assert.ok(Number(get("bob").attributes.cx)<210);assert.ok(cb);
 click("reset");assert.equal(cb,null);
 select("guideChoices","guide","length");down();svg.pointermove(at(45));svg.pointerup(at(45));assert.ok(get("lengthLabel").textContent.includes("30°"));assert.ok(cb);click("reset");
 select("guideChoices","guide","angle");down();svg.pointermove(at(45));svg.pointerup(at(45));assert.ok(get("lengthLabel").textContent.includes("45°"));assert.equal(cb,null);assert.equal(get("start").disabled,true);
 click("restoreGuideBase");assert.equal(get("start").disabled,false);
 select("modeChoices","mode","manual");down();svg.pointermove(at(-15));svg.pointerup(at(-15));assert.ok(get("lengthLabel").textContent.includes("15°"));assert.ok(cb);assert.equal(get("manualStop").disabled,false);
 click("manualCancel");assert.equal(cb,null);
 select("modeChoices","mode","step");assert.equal(get("bobHandle").attributes["data-draggable"],"false");down();assert.equal(captured,null);
 click("projection");assert.equal(get("labMain").attributes["data-projection"],"true");click("projection");assert.equal(get("labMain").attributes["data-projection"],"false");
 assert.equal(mem.size,0);
});
