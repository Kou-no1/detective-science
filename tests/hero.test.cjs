const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const hero=fs.readFileSync(path.join(__dirname,"../src/hero.js"),"utf8");
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function events(extra={}){
 const handlers=new Map();return Object.assign({addEventListener(name,fn){if(!handlers.has(name))handlers.set(name,[]);handlers.get(name).push(fn)},emit(name,event={}){for(const fn of handlers.get(name)||[])fn(event)},listenerCount(name){return (handlers.get(name)||[]).length}},extra);
}
function setup(options={}){
 const video=events({dataset:{},src:"",paused:true,ended:false,readyState:0,currentTime:0,error:null,plays:0,loads:0,pauses:0,
  play(){this.plays++;if(this.playHandler)return this.playHandler();this.paused=false;this.emit("playing");return Promise.resolve()},
  pause(){this.pauses++;this.paused=true;this.emit("pause")},
  load(){this.loads++;this.currentTime=0;this.readyState=0;this.error=null;this.emit("emptied")}});
 const button={textContent:"",hidden:false,attrs:{},setAttribute(k,v){this.attrs[k]=v}},status={textContent:"",hidden:true};
 const motion=events({matches:!!options.motion}),mobile=events({matches:!!options.mobile}),connection=events({saveData:!!options.saveData});
 if(options.legacyQueries)for(const q of [motion,mobile]){q.addListener=fn=>{q.legacyListener=fn};q.addEventListener=undefined;}
 const doc=events({hidden:false,visibilityState:"visible",getElementById:id=>({heroVideo:options.missingMedia?null:video,heroPlayback:button,heroStatus:status})[id]||null});
 const win=events({innerWidth:options.mobile?390:1280,matchMedia:q=>q.includes("prefers-reduced-motion")?motion:mobile});
 if(options.noQueries)win.matchMedia=undefined;
 if(options.noListeners){win.addEventListener=undefined;doc.addEventListener=undefined;video.addEventListener=undefined;}
 const media=vm.runInNewContext(hero+"\nHeroMedia",{window:win,document:doc,navigator:{connection},Promise});
 const change=(query,value)=>{query.matches=value;if(query.legacyListener)query.legacyListener({matches:value});else query.emit("change",{matches:value})};
 const frame=(time=.2,ready=2)=>{video.currentTime=time;video.readyState=ready;video.emit("timeupdate")};
 return {media,video,button,status,motion,mobile,connection,doc,win,change,frame};
}

test("hero: initialization is lazy and the poster covers the black opening frames",async()=>{
 const h=setup();assert.equal(h.media.init(),true);assert.equal(h.media.init(),true);
 assert.equal(h.video.src,"");assert.equal(h.video.loads,0);assert.equal(h.video.plays,0);assert.equal(h.video.listenerCount("playing"),1);
 h.media.update({home:false,reducedMotion:false});assert.equal(h.video.src,"");
 h.media.update({home:true});await flush();
 assert.equal(h.video.src,"./assets/hero/scidet-desktop.mp4");assert.equal(h.video.loads,1);assert.equal(h.video.plays,1);
 assert.equal(h.video.muted,true);assert.equal(h.video.defaultMuted,true);assert.equal(h.video.loop,true);assert.equal(h.video.playsInline,true);assert.equal(h.video.preload,"none");
 assert.equal(h.video.dataset.playing,"false");assert.equal(h.button.attrs["aria-pressed"],"true");
 h.frame(.15);assert.equal(h.video.dataset.playing,"false");h.frame(.16,1);assert.equal(h.video.dataset.playing,"false");
 h.frame(.16,2);assert.equal(h.video.dataset.playing,"true");
 h.media.update({home:true});assert.equal(h.video.plays,1);assert.equal(h.video.loads,1);
 h.media.toggle();assert.equal(h.video.paused,true);assert.equal(h.button.attrs["aria-pressed"],"false");assert.equal(h.video.dataset.playing,"true","a manual pause keeps the ready frame");
});

test("hero: source selection follows viewport but does not replace a playing resource",async()=>{
 const h=setup({mobile:true});h.media.update({home:true});await flush();assert.equal(h.video.src,"./assets/hero/scidet-mobile.mp4");
 h.frame();h.change(h.mobile,false);assert.equal(h.video.src,"./assets/hero/scidet-mobile.mp4");assert.equal(h.video.loads,1);
 h.media.update({home:false});assert.equal(h.video.paused,true);h.media.update({home:true});await flush();
 assert.equal(h.video.src,"./assets/hero/scidet-desktop.mp4");assert.equal(h.video.loads,2);assert.equal(h.video.dataset.playing,"false");
 h.media.update({home:false});h.media.update({home:true});await flush();assert.equal(h.video.loads,2,"returning to the same source does not reload it");
});

test("hero: reduced motion and data saver default to a static poster, with explicit play and dynamic preference changes",async()=>{
 for(const policy of ["motion","app","saveData"]){
  const h=setup({motion:policy==="motion",saveData:policy==="saveData"});h.media.update({home:true,reducedMotion:policy==="app"});await flush();
  assert.equal(h.video.src,"");assert.equal(h.video.plays,0);assert.equal(h.status.hidden,true);
  assert.equal(h.media.toggle(),true);await flush();assert.equal(h.video.paused,false);assert.equal(h.video.plays,1);
  h.media.update({home:false});h.media.update({home:true});await flush();assert.equal(h.video.paused,false,"explicit playback can resume after navigation");
  if(policy==="motion"){h.change(h.motion,false);h.change(h.motion,true);}
  else if(policy==="saveData"){h.connection.saveData=false;h.connection.emit("change");h.connection.saveData=true;h.connection.emit("change");}
  else{h.media.update({reducedMotion:false});h.media.update({reducedMotion:true});}
  await flush();assert.equal(h.video.paused,true,"a newly changed motion/data policy stops playback");
  assert.equal(h.button.attrs["aria-pressed"],"false");
 }
});

test("hero: manual pause survives navigation and visibility changes without any saved-progress access",async()=>{
 const h=setup();Object.defineProperty(h.win,"localStorage",{get(){throw Error("hero must not access saved progress")}});
 h.media.update({home:true});await flush();h.frame();h.media.toggle();const count=h.video.plays;
 h.media.update({home:false});h.media.update({home:true});h.doc.hidden=true;h.doc.emit("visibilitychange");h.doc.hidden=false;h.doc.emit("visibilitychange");await flush();
 assert.equal(h.video.plays,count);assert.equal(h.video.paused,true);
 h.media.toggle();await flush();assert.equal(h.video.paused,false);
 h.doc.hidden=true;h.doc.emit("visibilitychange");assert.equal(h.video.paused,true);
 h.doc.hidden=false;h.doc.emit("visibilitychange");await flush();assert.equal(h.video.paused,false);
 h.win.emit("pagehide");assert.equal(h.video.paused,true);h.win.emit("pageshow");await flush();assert.equal(h.video.paused,false);
 h.media.update({home:false});assert.equal(h.media.toggle(),false);assert.equal(h.video.paused,true);
});

test("hero: autoplay rejection stays on the poster and a user gesture can retry without an error notice",async()=>{
 const h=setup();h.video.playHandler=()=>Promise.reject(Object.assign(new Error("gesture needed"),{name:"NotAllowedError"}));
 h.media.update({home:true});await flush();assert.equal(h.video.paused,true);assert.equal(h.video.dataset.playing,"false");assert.equal(h.button.attrs["aria-pressed"],"false");assert.equal(h.status.hidden,true);
 h.frame();assert.equal(h.video.dataset.playing,"false","late media events must not reveal a blocked attempt");
 h.media.update({home:true});await flush();assert.equal(h.video.plays,1,"do not repeatedly retry rejected autoplay");
 h.video.playHandler=null;h.media.toggle();await flush();h.frame();assert.equal(h.video.paused,false);assert.equal(h.video.dataset.playing,"true");assert.equal(h.status.hidden,true);
 h.video.error={code:2};h.video.emit("error");assert.equal(h.video.paused,true);assert.equal(h.video.dataset.playing,"false");assert.equal(h.status.hidden,false);assert.match(h.status.textContent,/静止画/);assert.match(h.button.textContent,/再試行/);
 const loads=h.video.loads;h.media.toggle();await flush();assert.equal(h.video.loads,loads+1);assert.equal(h.video.paused,false);assert.equal(h.status.hidden,true);
});

test("hero: a pending play cannot revive media after leaving home or after cancelling the load",async()=>{
 const h=setup();let resolve;h.video.playHandler=()=>new Promise(done=>{resolve=done});h.media.update({home:true});
 assert.equal(h.button.attrs["aria-pressed"],"false");assert.match(h.button.textContent,/中止/);
 h.media.update({home:false});h.video.paused=false;h.video.emit("playing");assert.equal(h.video.paused,true);
 resolve();await flush();assert.equal(h.video.paused,true);assert.equal(h.video.dataset.playing,"false");
 h.media.update({home:true});h.media.toggle();resolve();await flush();const attempts=h.video.plays;
 h.media.update({home:false});h.media.update({home:true});await flush();assert.equal(h.video.plays,attempts);assert.equal(h.video.paused,true);
});

test("hero: absent media, older matchMedia listeners and minimal DOM APIs do not block the app",async()=>{
 const absent=setup({missingMedia:true});assert.equal(absent.media.init(),false);assert.doesNotThrow(()=>absent.media.update({home:true}));assert.equal(absent.media.toggle(),false);assert.equal(absent.button.hidden,true);
 const minimal=setup({mobile:true,noQueries:true,noListeners:true});minimal.video.playHandler=()=>{minimal.video.paused=false;return undefined};
 assert.doesNotThrow(()=>minimal.media.update({home:true}));await flush();assert.equal(minimal.video.src,"./assets/hero/scidet-mobile.mp4");minimal.media.update({home:false});assert.equal(minimal.video.paused,true);
 const old=setup({legacyQueries:true});old.media.update({home:true});await flush();old.change(old.motion,true);assert.equal(old.video.paused,true);
 old.change(old.motion,false);await flush();assert.equal(old.video.paused,false);
});

test("hero: the service worker precaches the poster and leaves optional videos and Range requests to the browser",async()=>{
 const listeners={},cached=[],scope="https://example.test/academy/";
 const cache={addAll:async requests=>cached.push(...requests.map(r=>r.url))};
 const caches={open:async()=>cache,match:async()=>new Response("poster"),keys:async()=>[]};
 const self={registration:{scope},clients:{claim:async()=>{}},addEventListener:(name,fn)=>listeners[name]=fn};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../src/sw.template.js"),"utf8"),{self,caches,URL,Request,Response,fetch:async()=>new Response("network")});
 let installing;listeners.install({waitUntil:p=>{installing=p}});await installing;
 assert.ok(cached.includes(scope+"assets/hero/scidet-poster.webp"));assert.equal(cached.some(url=>/\.mp4(?:\?|$)/.test(url)),false);
 for(const filename of ["scidet-desktop.mp4","scidet-mobile.mp4"])for(const range of [false,true]){
  let intercepted=false;listeners.fetch({request:new Request(scope+"assets/hero/"+filename,{headers:range?{Range:"bytes=0-4095"}:{}}),respondWith(){intercepted=true}});assert.equal(intercepted,false);
 }
 let response;listeners.fetch({request:new Request(scope+"assets/hero/scidet-poster.webp"),respondWith:p=>{response=p}});assert.equal(await (await response).text(),"poster");
});
