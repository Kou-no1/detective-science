"use strict";
// 探す → 条件を変える → 証拠を比べる → 再開する、を全実験で通す回帰テスト。
const test=require("node:test"),assert=require("node:assert/strict");
const {build}=require("../scripts/build.cjs"),out=build(true);
const prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,SimulationViews:V}=new Function("return "+prefix+"\nreturn {Simulations,SimulationViews};\n})();")();

const ORIGINAL_16=["pendulum","lever","mass","air","sound","ohm","buoyancy","dissolve","compression","circuit","optics","lens","electromagnet","indicator","germination","growth"].map(x=>"sim-"+x);

// 1回の boot が1回のページ読み込み。mem を引き継ぐと再読み込みになる。
function boot(mem=new Map()){
 const els=new Map(),events={},dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/",hash:"",protocol:"https:"},win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))},history:{replaceState:(a,b,u)=>{loc.href=u;loc.hash=u.includes("#")?"#"+u.split("#")[1]:""}},addEventListener(){},innerWidth:390,scrollTo(){},isSecureContext:true};
 new Function("document","window","navigator","location",out.js)(doc,win,{},loc);
 const click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}});
 return {mem,click,panel:()=>doc.getElementById("academyPanel").innerHTML,compare:()=>doc.getElementById("simCompareContent").innerHTML};
}
const snapshot=mem=>JSON.stringify([...mem].sort());
const stored=(mem,id)=>JSON.parse(mem.get(S.key(id)));
const other=(m,base,index)=>{const [id,,,values]=m.params[index];return {...base,[id]:values.find(v=>v!==base[id])};};
// 画面のボタンと同じ操作だけで、指定の条件を観察して記録する。
function record(app,m,params){
 for(const [id] of m.params)app.click("sim-param",{param:id,value:String(params[id])});
 if(S.isRecovery(m)){for(const step of ["0","1"])app.click("sim-recovery-step",{step});}
 if(S.isPlant(m)){app.click("sim-plant-restart");app.click("sim-plant-next");app.click("sim-plant-next");}
 if(m.id==="sim-dissolve")app.click("sim-dissolve");
 if(m.id==="sim-indicator")app.click("sim-indicator-test");
 app.click("sim-measure");
}
const cards=html=>[...html.matchAll(/class="sim-entry sim-entry-card" data-action="sim-open" data-id="([^"]+)"/g)].map(x=>x[1]);

test("対象: 指示書の16実験を含む全32実験",()=>{
 assert.equal(ORIGINAL_16.length,16);for(const id of ORIGINAL_16)assert.ok(S.get(id),id);
 assert.equal(S.definitions.length,32);assert.equal(new Set(S.definitions.map(m=>m.id)).size,32);
});

for(const m of S.definitions){
 test(`${m.id}: 1条件違いを記録して比べ、手動で入れ替え、再読み込み後も残る`,()=>{
  const app=boot();app.click("sim-open",{id:m.id});
  const base={...S.create(m).params};
  record(app,m,base);
  // すべての条件について「その条件だけが違う」組を照合する。
  const rows=[base,...m.params.map((_,i)=>other(m,base,i))];
  for(const p of rows.slice(1))record(app,m,p);
  assert.deepEqual(stored(app.mem,m.id).records,rows);
  m.params.forEach(([key,name,unit],i)=>{
   const pair=V.comparePair(m,base,rows[i+1]);
   assert.equal(pair.changed,1,key);
   assert.deepEqual(pair.params.filter(x=>x.changed).map(x=>x.name),[name]);
   assert.deepEqual(pair.params.filter(x=>!x.changed).map(x=>x.name),m.params.filter(([id])=>id!==key).map(x=>x[1]));
   pair.params.forEach((row,j)=>{const id=m.params[j][0];assert.equal(row.a,S.paramLabel(id,base[id]));assert.equal(row.b,S.paramLabel(id,rows[i+1][id]));});
   const left=S.compute(m,base),right=S.compute(m,rows[i+1]);
   assert.deepEqual(pair.results.map(x=>[x.a,x.b,x.changed]),left.map((v,j)=>[v,right[j],v!==right[j]]));
  });
  const saved=snapshot(app.mem);
  assert.ok(app.panel().includes("変えた条件は1つ！"));
  // 手動で A/B を選ぶ → 入れ替わる。保存内容は1バイトも変わらない。
  app.click("sim-compare-slot",{id:"a"});app.click("sim-compare-pick",{id:"1"});
  app.click("sim-compare-slot",{id:"b"});app.click("sim-compare-pick",{id:"0"});
  assert.ok(app.compare().includes("A：記録 2"));assert.ok(app.compare().includes("B：記録 1"));
  app.click("sim-compare-reset",{id:"reset"});
  assert.equal(snapshot(app.mem),saved);

  // 再読み込み: 記録と進捗は残り、比較の選択は持ち越さない。
  const again=boot(app.mem);again.click("sim-open",{id:m.id});
  assert.equal(snapshot(again.mem),saved);
  assert.ok(again.panel().includes(`${rows.length}件の記録`));
  assert.ok(again.panel().includes("変えた条件は1つ！"));
  again.click("mode",{mode:"simulations"});again.click("sim-filter",{kind:"state",value:"progress"});
  assert.deepEqual(cards(again.panel()),[m.id]);
  // 記録の条件を実験台に戻しても、記録は増えも変わりもしない。
  again.click("sim-open",{id:m.id});again.click("sim-replay-record",{id:"1"});
  assert.equal(snapshot(again.mem),saved);
  record(again,m,rows[1]);assert.deepEqual(stored(again.mem,m.id).records,rows);
 });

 test(`${m.id}: 研究完了は再読み込み後も残る`,()=>{
  const app=boot();app.click("sim-open",{id:m.id});
  for(const p of V.exampleEvidence(m))record(app,m,p);
  app.click("sim-answer",{value:String(m.correct),id:String(m.correct)});
  app.click("sim-submit");
  assert.equal(stored(app.mem,m.id).mastered,true);
  const again=boot(app.mem);again.click("mode",{mode:"simulations"});again.click("sim-filter",{kind:"state",value:"done"});
  assert.deepEqual(cards(again.panel()),[m.id]);
 });

 test(`${m.id}: 1条件違いの組が、新しい2条件違いより優先される`,t=>{
  if(m.params.length<2)return t.skip("条件が1種類だけなので2条件違いを作れない");
  const base={...S.create(m).params},one=other(m,base,0),far=other(m,other(m,base,0),1);
  // 末尾の2件 (base, far) は2条件違い。1条件違いの組は、それより古い記録にある。
  const s=S.create(m);s.records=[one,base,far];
  assert.equal(V.comparePair(m,base,far).changed,2);
  const c=V.compareState(s);
  assert.equal(V.comparePair(m,s.records[c.a],s.records[c.b]).changed,1);
  assert.notDeepEqual([c.a,c.b],[1,2]);
  // 1条件違いが1組も無いときは、新しい2件を選ぶ。
  s.records=[base,far];delete s.uiCompare;const d=V.compareState(s);assert.deepEqual([d.a,d.b],[0,1]);
 });
}

test("絞り込み: 分野×進み具合の件数と一覧が一致し、該当なしから解除できる。保存は書き換えない",()=>{
 const seed=boot();
 seed.click("sim-open",{id:"sim-pendulum"});record(seed,S.get("sim-pendulum"),S.create(S.get("sim-pendulum")).params);
 seed.click("sim-open",{id:"sim-germination"});for(const p of V.exampleEvidence(S.get("sim-germination")))record(seed,S.get("sim-germination"),p);
 const done=S.get("sim-germination").correct;seed.click("sim-answer",{value:String(done),id:String(done)});seed.click("sim-submit");
 const saved=snapshot(seed.mem),app=boot(seed.mem);app.click("mode",{mode:"simulations"});
 const all=cards(app.panel());assert.equal(all.length,32);
 const byGroup={};
 for(const group of ["matter","force","electric","light","living","earth"]){
  app.click("sim-filter",{kind:"group",value:group});byGroup[group]=cards(app.panel());
  assert.ok(app.panel().includes(`${byGroup[group].length} / 32 実験を表示`),group);assert.ok(byGroup[group].length>0,group);
  const seen=[];
  for(const state of ["new","progress","done"]){
   app.click("sim-filter",{kind:"state",value:state});const list=cards(app.panel());seen.push(...list);
   assert.ok(app.panel().includes(`${list.length} / 32 実験を表示`),group+"/"+state);
   if(!list.length)assert.ok(app.panel().includes("すべての実験を表示"),group+"/"+state);
  }
  assert.deepEqual(seen.sort(),[...byGroup[group]].sort(),group);
  app.click("sim-filter",{kind:"state",value:"all"});
 }
 assert.deepEqual(Object.values(byGroup).flat().sort(),[...all].sort());
 app.click("sim-filter",{kind:"group",value:"electric"});app.click("sim-filter",{kind:"state",value:"done"});
 assert.deepEqual(cards(app.panel()),[]);app.click("sim-filter-reset");assert.equal(cards(app.panel()).length,32);
 assert.equal(snapshot(app.mem),saved);
});

test("記録0件と1件: 比較表を出さず、次にすることを示す",()=>{
 const m=S.get("sim-lens"),app=boot();app.click("sim-open",{id:m.id});
 assert.ok(app.panel().includes("まず実験をして"));assert.ok(!app.panel().includes("sim-compare-table"));
 record(app,m,S.create(m).params);
 assert.ok(app.panel().includes("もう1つ、条件を変えて記録すると比較できる"));assert.ok(!app.panel().includes("sim-compare-table"));
 const saved=snapshot(app.mem);for(const a of ["sim-compare-slot","sim-compare-pick","sim-compare-page","sim-compare-reset"])app.click(a,{id:"a"});
 assert.equal(snapshot(app.mem),saved);
});

test("ページ移動: 6・7・12・13件の境目で全記録を選べて、保存は変わらない",()=>{
 const m=S.get("sim-dissolve"),all=m.params.reduce((xs,[id,,,values])=>xs.flatMap(x=>values.map(v=>({...x,[id]:v}))),[{}]);
 for(const n of [6,7,12,13]){
  const seed=new Map(),s=S.create(m);s.records=all.slice(0,n);assert.ok(S.save({getItem:k=>seed.get(k)??null,setItem:(k,v)=>seed.set(k,v)},s));
  const app=boot(seed),saved=snapshot(seed),pages=Math.ceil(n/6);app.click("sim-open",{id:m.id});
  app.click("sim-compare-slot",{id:"a"});for(let i=0;i<pages+1;i++)app.click("sim-compare-page",{id:"prev"});
  const picks=[];
  for(let page=0;page<pages;page++){
   picks.push(...[...app.compare().matchAll(/data-action="sim-compare-pick" data-id="(\d+)"/g)].map(x=>Number(x[1])));
   app.click("sim-compare-page",{id:"next"});
  }
  assert.deepEqual(picks,[...Array(n).keys()],"n="+n);
  app.click("sim-compare-pick",{id:String(n-1)});assert.ok(app.compare().includes("A：記録 "+n));
  assert.equal(snapshot(app.mem),saved);
 }
});

test("保存上限: どの実験も、全条件の組み合わせが100件以内で保存できる",()=>{
 for(const m of S.definitions){
  const n=m.params.reduce((x,[,,,values])=>x*values.length,1);
  assert.ok(n<=100,`${m.id}: ${n}通り`);
 }
});
