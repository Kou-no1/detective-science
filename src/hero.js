// Optional decorative media. Learning and saved progress do not depend on it.
const HeroMedia=(function makeHeroMedia(){
 const sources={desktop:"./assets/hero/scidet-desktop.mp4",mobile:"./assets/hero/scidet-mobile.mp4"};
 let video=null,button=null,status=null,initialized=false,motionQuery=null,mobileQuery=null,connection=null;
 let home=false,reducedMotion=false,userPaused=false,manualPlay=false,blocked=false,failed=false,suspended=false;
 let source="",pending=false,request=0;
 const get=id=>typeof document!=="undefined"?document.getElementById?.(id):null;
 const listen=(target,event,fn)=>{if(typeof target?.addEventListener==="function")target.addEventListener(event,fn);};
 function query(text){try{return typeof window!=="undefined"&&typeof window.matchMedia==="function"?window.matchMedia(text):null;}catch{return null;}}
 function watch(media,fn){if(typeof media?.addEventListener==="function")media.addEventListener("change",fn);else if(typeof media?.addListener==="function")media.addListener(fn);}
 const visible=()=>typeof document!=="undefined"&&!document.hidden&&document.visibilityState!=="hidden"&&!suspended;
 const playing=()=>!!video&&video.paused===false&&!video.ended;
 const permitted=()=>home&&visible()&&!userPaused&&!failed&&(manualPlay||!blocked&&!reducedMotion&&!motionQuery?.matches&&!connection?.saveData);
 function frameReady(value){if(!video)return;if(video.dataset)video.dataset.playing=String(value);else video.setAttribute?.("data-playing",String(value));}
 function controls(){
  if(!button)return;const active=playing(),label=active?"映像を停止":pending?"読み込みを中止":failed?"映像を再試行":"映像を再生";
  button.hidden=false;button.textContent=label;button.setAttribute?.("aria-pressed",String(active));button.setAttribute?.("aria-label",label);
 }
 function clearStatus(){if(status){status.textContent="";status.hidden=true;}}
 function halt(){request++;pending=false;if(video&&video.paused!==true)try{video.pause();}catch{}controls();}
 function unavailable(){
  failed=true;manualPlay=false;halt();frameReady(false);
  if(status){status.textContent="映像を再生できませんでした。静止画で表示しています。";status.hidden=false;}
  controls();
 }
 function reveal(){
  if(video&&!failed&&!blocked&&video.readyState>=2&&video.currentTime>0.15)frameReady(true);
  controls();
 }
 function chooseSource(){
  const mobile=mobileQuery?mobileQuery.matches:typeof window!=="undefined"&&Number.isFinite(window.innerWidth)&&window.innerWidth<=640;
  const next=mobile?sources.mobile:sources.desktop;
  if(source===next)return;
  frameReady(false);source=next;video.src=next;video.load?.();
 }
 function sync(){
  if(!video)return;
  if(!permitted()){halt();return;}
  // Preserve the current resource while it is playing or already being loaded.
  if(playing()||pending){controls();return;}
  try{chooseSource();}catch{unavailable();return;}
  if(!permitted())return;
  const token=++request;pending=true;controls();
  try{
   const result=video.play();
   Promise.resolve(result).then(()=>{
    if(token!==request)return;pending=false;
    if(!permitted()){halt();return;}
    reveal();
   },()=>{
    if(token!==request)return;pending=false;
    if(video.error){unavailable();return;}
    // Autoplay rejection is recoverable with an explicit user gesture.
    blocked=true;manualPlay=false;halt();frameReady(false);
   });
  }catch{
   pending=false;if(video.error)unavailable();else{blocked=true;manualPlay=false;halt();frameReady(false);}
  }
 }
 function preferenceChanged(){manualPlay=false;sync();}
 function init(){
  if(initialized)return !!video;
  button=get("heroPlayback");status=get("heroStatus");const candidate=get("heroVideo");
  if(!candidate||typeof candidate.play!=="function"||typeof candidate.pause!=="function"){if(button)button.hidden=true;return false;}
  initialized=true;video=candidate;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload="none";
  frameReady(false);clearStatus();
  motionQuery=query("(prefers-reduced-motion: reduce)");mobileQuery=query("(max-width: 640px)");
  try{connection=typeof navigator!=="undefined"?(navigator.connection||navigator.mozConnection||navigator.webkitConnection||null):null;}catch{}
  watch(motionQuery,preferenceChanged);watch(mobileQuery,sync);listen(connection,"change",preferenceChanged);
  listen(video,"playing",()=>{if(!permitted()){halt();return;}reveal();});
  listen(video,"timeupdate",reveal);listen(video,"loadeddata",reveal);listen(video,"pause",controls);
  listen(video,"emptied",()=>{frameReady(false);controls();});listen(video,"error",unavailable);
  listen(typeof document!=="undefined"?document:null,"visibilitychange",sync);
  listen(typeof window!=="undefined"?window:null,"pagehide",()=>{suspended=true;halt();});
  listen(typeof window!=="undefined"?window:null,"pageshow",()=>{suspended=false;sync();});
  if(!mobileQuery)listen(typeof window!=="undefined"?window:null,"resize",sync);
  controls();return true;
 }
 function update(options={}){
  if(typeof options.home==="boolean")home=options.home;
  if(typeof options.reducedMotion==="boolean"&&options.reducedMotion!==reducedMotion){reducedMotion=options.reducedMotion;manualPlay=false;}
  if(init())sync();
 }
 function toggle(){
  if(!init()||!home||!visible())return false;
  if(playing()||pending){userPaused=true;manualPlay=false;halt();return true;}
  userPaused=false;manualPlay=true;blocked=false;
  if(failed){failed=false;source="";clearStatus();}
  sync();return true;
 }
 return {init,update,toggle};
})();
