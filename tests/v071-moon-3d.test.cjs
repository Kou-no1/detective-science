const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),root=path.resolve(__dirname,"..");
const {S,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,V:SimulationViews};\n})();");
test("vendored Three r180 integrity and local offline files",()=>{
 const lock=JSON.parse(fs.readFileSync(path.join(root,"assets/3d/vendor-lock.json"),"utf8"));
 assert.equal(lock.version,"0.180.0");assert.equal(lock.license,"MIT");
 for(const f of lock.files){const b=fs.readFileSync(path.join(root,f.path)),h=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");assert.equal(h,f.gitBlob);assert.ok(out.sw.includes("./"+f.path));}
 assert.ok(out.sw.includes("./assets/3d/moon-view-v1.mjs"));assert.ok(out.js.includes('import("./assets/3d/moon-view-v1.mjs")'));
});
test("moon geometry agrees with canonical eight phase values",async()=>{
 const {moonPosition}=await import("../assets/3d/moon-view-v1.mjs");
 for(const m of S.definitions)assert.equal(V.view(S.create(m)).includes('data-action="moon3d-open"'),m.id==="sim-moon-phase");
 for(let a=0;a<360;a+=45){const [x,y,z]=moonPosition(a);assert.ok(Math.abs(Math.hypot(x,z)-4)<1e-9);assert.equal(y,0);assert.equal(Math.round((1-x/4)*50),S.compute(S.get("sim-moon-phase"),{moonAngle:a})[1]);}
 assert.throws(()=>moonPosition(1));assert.throws(()=>moonPosition(360));
});
test("地球から見た太陽の方向は月の明るい側。新月・満月は左右を示さない",()=>{
 const state=S.create(S.get("sim-moon-phase"));
 for(const [i,side] of ["same","right","right","right","opposite","left","left","left"].entries()){
  state.params.moonAngle=i*45;
  const hint=V.moonSunDirection(i*45);
  assert.ok(V.view(state).includes(hint));
  assert.ok(hint.includes('data-side="'+side+'"'));
  assert.equal(hint.includes("→"),side==="right");
  assert.equal(hint.includes("←"),side==="left");
  if(i===0||i===4)assert.ok(hint.includes(i===0?"月と同じ方向":"月と反対の方向"));
 }
});
test("3段階ガイドは90・180・270°の順で、記録を増やさず今の角度を示す",()=>{
 const state=S.create(S.get("sim-moon-phase"));
 for(const angle of [0,45,90,135,180,225,270,315]){
  state.params.moonAngle=angle;
  const html=V.view(state);
  assert.deepEqual([...html.matchAll(/data-action="moon-guide" data-id="(\d+)" aria-pressed="(true|false)"/g)].map(m=>[Number(m[1]),m[2]==="true"]),[90,180,270].map(a=>[a,a===angle]));
 }
 assert.equal(state.records.length,0);
 for(const m of S.definitions)assert.equal(V.view(S.create(m)).includes('class="moon-guide"'),m.id==="sim-moon-phase");
});
