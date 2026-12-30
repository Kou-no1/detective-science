// Deterministic geometry; Three.js r180 (MIT), local and lazy-loaded.
import * as T from "./vendor/three-r180/three.module.min.js";
export function moonPosition(angle){if(!Number.isInteger(angle)||angle<0||angle>315||angle%45)throw Error("Invalid angle");const t=angle*Math.PI/180;return [4*Math.cos(t),0,-4*Math.sin(t)];}
export function mount(host,{angle,onError}){
 let renderer,scene,observer,disposed=false,moon,earth,sun,orbit,markers,orbitCamera,earthCamera;
 const listeners=[],points=new Map();let zoom=1,az=30,el=55,view="orbit",pinch=null;
 const listen=(node,type,fn)=>{node.addEventListener(type,fn);listeners.push(()=>node.removeEventListener(type,fn));};
 function dispose(){
  if(disposed)return;disposed=true;observer?.disconnect();listeners.splice(0).forEach(fn=>fn());points.clear();
  if(scene){const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());}
  if(renderer){renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}
 }
 function fail(){if(disposed)return;dispose();onError?.();}
 function paint(){
  if(disposed)return;
  try{
   const w=Math.max(1,Math.min(960,host.clientWidth||320)),h=Math.max(180,Math.min(480,Math.round(w*.56)));
   renderer.setSize(w,h,false);orbitCamera.aspect=earthCamera.aspect=w/h;orbitCamera.zoom=earthCamera.zoom=zoom;
   const fromEarth=view==="earth",top=view==="top";
   host.classList.toggle("moon-from-earth",fromEarth);
   [earth,sun,orbit,markers].forEach(o=>o.visible=!fromEarth);
   if(top){orbitCamera.position.set(.7,15,0);orbitCamera.up.set(0,0,-1);}
   else{const a=az*Math.PI/180,b=el*Math.PI/180;orbitCamera.position.set(.7+15*Math.cos(b)*Math.sin(a),15*Math.sin(b),15*Math.cos(b)*Math.cos(a));orbitCamera.up.set(0,1,0);}
   orbitCamera.lookAt(.7,0,0);orbitCamera.updateProjectionMatrix();
   earthCamera.position.set(0,0,0);earthCamera.up.set(0,1,0);earthCamera.lookAt(moon.position);earthCamera.updateProjectionMatrix();
   renderer.render(scene,fromEarth?earthCamera:orbitCamera);
  }catch{fail();}
 }
 function setAngle(a){if(!disposed){moon.position.set(...moonPosition(a));paint();}}
 function action(id){
  if(disposed)return;
  if(["orbit","top","earth"].includes(id))view=id;
  else if(id==="reset"){view="orbit";az=30;el=55;zoom=1;}
  else if(id==="in")zoom=Math.min(1.7,zoom+.15);
  else if(id==="out")zoom=Math.max(.7,zoom-.15);
  else if(["left","right","up","down"].includes(id)){view="orbit";if(id==="left")az-=15;if(id==="right")az+=15;if(id==="up")el=Math.min(80,el+10);if(id==="down")el=Math.max(15,el-10);}
  else return;
  paint();
 }
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));renderer.setClearColor(0x071624);
  scene=new T.Scene();scene.add(new T.AmbientLight(0xffffff,.055));const light=new T.DirectionalLight(0xfff4d8,2.1);light.position.set(10,0,0);scene.add(light,light.target);
  const sphere=(radius,color,basic=false)=>{const o=new T.Mesh(new T.SphereGeometry(radius,32,20),basic?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));scene.add(o);return o;};
  earth=sphere(.68,0x4288bc);sun=sphere(.72,0xffc45c,true);sun.position.x=6.8;moon=sphere(.46,0xc1c1b8);
  orbit=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:65},(_,i)=>{const t=2*Math.PI*i/64;return new T.Vector3(4*Math.cos(t),0,-4*Math.sin(t));})),new T.LineBasicMaterial({color:0x54788c}));scene.add(orbit);
  markers=new T.Group();const dotG=new T.SphereGeometry(.075,8,6),dotM=new T.MeshBasicMaterial({color:0x7893a4});
  for(let i=0;i<8;i++){const dot=new T.Mesh(dotG,dotM);dot.position.set(...moonPosition(i*45));markers.add(dot);}
  for(const z of [-2,0,2])markers.add(new T.ArrowHelper(new T.Vector3(-1,0,0),new T.Vector3(6.6,.8,z),2.3,0xffd287,.24,.14));
  scene.add(markers);orbitCamera=new T.PerspectiveCamera(46,1,.1,50);earthCamera=new T.PerspectiveCamera(24,1,.1,50);
  const canvas=renderer.domElement;canvas.setAttribute("aria-hidden","true");canvas.style.touchAction="none";host.appendChild(canvas);
  listen(canvas,"webglcontextlost",e=>{e.preventDefault();fail();});
  listen(canvas,"pointerdown",e=>{points.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture?.(e.pointerId);if(points.size===2){const [a,b]=[...points.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
  listen(canvas,"pointermove",e=>{const prev=points.get(e.pointerId);if(!prev)return;points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size===2){const [a,b]=[...points.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)zoom=Math.max(.7,Math.min(1.7,zoom*d/pinch));pinch=d;}else if(view!=="earth"){view="orbit";az+=(e.clientX-prev[0])*.35;el=Math.max(15,Math.min(80,el+(e.clientY-prev[1])*.3));}paint();});
  const up=e=>{points.delete(e.pointerId);pinch=null;};listen(canvas,"pointerup",up);listen(canvas,"pointercancel",up);listen(canvas,"lostpointercapture",up);
  if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(paint);observer.observe(host);}
  setAngle(angle);if(disposed)throw Error("Rendering failed");return {setAngle,action,dispose};
 }catch(e){dispose();throw e;}
}
