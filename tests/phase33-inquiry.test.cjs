const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Simulations:S,Inquiry:I,InquiryViews:V,Routes:R}=vm.runInNewContext(prefix+"\nreturn {Simulations,Inquiry,InquiryViews,Routes};\n})();");
test("all thirty notebooks require explicit stored evidence, protect source records and save drafts",()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 for(const m of S.definitions){const s=I.load(store,m.id),lab=S.create(m),base={...lab.params},k=m.params[0][0],other={...base,[k]:m.params[0][3].find(x=>x!==base[k])};
  assert.equal(I.finish(s),false);assert.equal(I.add(s,store,S.keyOf(m,base)),false);assert.equal(mem.has(I.key(m.id)),false);assert.equal(R.parseInquiry(R.inquiryHash(m.id)),m.id);
  for(const p of [base,other]){S.applyPreset(lab,p);if(S.isPlant(m)){S.restartPlant(lab);S.advancePlant(lab);S.advancePlant(lab);}assert.ok(S.measure(lab));}assert.ok(S.save(store,lab));const source=mem.get(S.key(m.id));
  assert.ok(I.edit(s,"question","何が変わる？"));assert.ok(I.edit(s,"prediction","変わると予想"));assert.ok(I.edit(s,"conclusion","結果を比べた"));assert.ok(!I.edit(s,"invalid","x"));
  assert.ok(I.add(s,store,S.keyOf(m,base)));assert.equal(I.finish(s),false);assert.ok(I.add(s,store,S.keyOf(m,other)));assert.equal(I.add(s,store,S.keyOf(m,base)),false);assert.equal(I.pair(s).changed,1);
  assert.ok(I.select(s,"a",S.keyOf(m,other)));assert.equal(s.b,S.keyOf(m,base));assert.ok(I.finish(s));assert.ok(I.save(store,s));assert.equal(mem.get(S.key(m.id)),source);
  const restored=I.load(store,m.id);assert.ok(restored.complete);assert.equal(restored.evidence.length,2);assert.ok(V.report(restored).includes("自由探究報告書"));assert.ok(I.edit(restored,"conclusion","追加した"));assert.equal(restored.complete,false);assert.ok(I.remove(restored,S.keyOf(m,base)));assert.ok(I.save(store,restored));assert.equal(mem.get(S.key(m.id)),source);assert.equal(I.finish(restored),false);
 }
 assert.equal(R.parseInquiry("#inquiry=sim-pendulum&x=1"),null);assert.equal(R.parseSimulation("#inquiry=sim-pendulum"),null);
});
test("length limits, HTML escaping, conflict, corrupt and future version protection",()=>{
 const m=S.get("sim-dissolve"),mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},s=I.load(store,m.id),other=I.load(store,m.id);
 I.edit(s,"question","<script>alert(1)</script>".repeat(30));assert.equal(s.question.length,160);assert.ok(!V.view(s,store).includes("<script>alert(1)</script>"));assert.ok(!V.report(s).includes("<script>alert(1)</script>"));assert.ok(I.save(store,s));
 const raw=mem.get(I.key(m.id));I.edit(other,"question","別の記録");assert.equal(I.save(store,other),false);assert.ok(other.locked);assert.equal(mem.get(I.key(m.id)),raw);
 for(const bad of ["broken",'{"version":2}','{"version":1,"signature":"old"}']){mem.set(I.key(m.id),bad);const locked=I.load(store,m.id);assert.ok(locked.locked);assert.equal(I.edit(locked,"question","新しい"),false);assert.equal(I.save(store,locked),false);assert.equal(mem.get(I.key(m.id)),bad);}
 const lab=S.create(m);for(const p of [{...lab.params,water:50},{...lab.params,water:100,temperature:40}]){S.applyPreset(lab,p);S.measure(lab);}S.save(store,lab);mem.delete(I.key(m.id));const note=I.load(store,m.id);for(const p of lab.records)I.add(note,store,S.keyOf(m,p));assert.equal(I.pair(note).changed,2);assert.ok(V.comparison(note).includes("単一")||V.comparison(note).includes("1つの条件だけが原因"));
});
test("app routes, auto-save, explicit record import, printing and return from lab",()=>{
 const els=new Map(),events={},winEvents={},mem=new Map(),writes=[],dummy=()=>({innerHTML:"",textContent:"",hidden:false,disabled:false,value:"",focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},setAttribute(){},classList:{toggle(){},add(){},remove(){}}});
 const doc={getElementById:id=>{if(!els.has(id))els.set(id,dummy());return els.get(id)},querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,body:dummy()};
 const loc={href:"https://example.test/#inquiry=sim-permanent-magnet",hash:"#inquiry=sim-permanent-magnet",protocol:"https:"};let printed=0;
 const win={location:loc,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{writes.push(k);mem.set(k,v)}},history:{replaceState:(a,b,url)=>{loc.href=url;loc.hash=url.includes("#")?"#"+url.split("#")[1]:""}},addEventListener:(n,f)=>winEvents[n]=f,innerWidth:390,scrollTo(){},isSecureContext:true,print(){printed++}};
 const boot=()=>new Function("document","window","navigator","location",out.js)(doc,win,{},loc);boot();const html=()=>doc.getElementById("academyPanel").innerHTML,click=(action,d={})=>events.click({target:{closest:()=>({dataset:{action,...d},disabled:false})}}),input=(field,value)=>events.input({target:{dataset:{inquiryField:field},value}});
 const id="sim-permanent-magnet";assert.ok(html().includes("自由探究ノート"));assert.equal(writes.length,0);input("question","磁石の反応");input("prediction","鉄と銅は違う");assert.equal(writes.length,2);
 click("inquiry-experiment",{id});assert.ok(html().includes("自由探究ノートへ戻る"));assert.equal(loc.hash,R.simulationHash(id));click("sim-param",{param:"testPiece",value:"0"});click("sim-measure");click("sim-param",{param:"testPiece",value:"1"});click("sim-measure");click("inquiry-return",{id});assert.equal(loc.hash,R.inquiryHash(id));
 const model=S.get(id),records=S.load(win.localStorage,id).records,source=mem.get(S.key(id));for(const p of records)click("inquiry-add",{id:S.keyOf(model,p)});input("conclusion","鉄だけ引き付けられた");click("inquiry-finish");assert.ok(I.load(win.localStorage,id).complete);assert.equal(mem.get(S.key(id)),source);click("inquiry-print");assert.ok(doc.getElementById("printSheet").innerHTML.includes("自由探究報告書"));click("worksheet-print");assert.equal(printed,1);click("worksheet-close");
 const n=writes.length;boot();assert.ok(html().includes("まとめ完了"));assert.equal(writes.length,n);click("inquiry-hub");assert.ok(html().includes("1 / 32 テーマ"));loc.hash="#inquiry=sim-unknown";winEvents.hashchange();assert.ok(doc.getElementById("storageNotice").textContent.includes("指定された探究ノート"));
});
