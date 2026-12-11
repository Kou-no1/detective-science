const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const r=new Function("return "+pre+"\nreturn {Academy,Field,FieldViews};\n})();")();
function verify(r){
 const {Field:F,FieldViews:V,Academy:A}=r;let n=0,points=0,stages=0;
 const ck=(v,m)=>{n++;if(!v)throw Error(m)};
 const memory=new Map(),store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 for(const id of F.allIds){
  let s=F.create(id);
  ck(s.discovery===null&&!V.previous(s),"fresh");
  for(let i=0;i<s.steps.length;i++){
   const st=F.stage(s);stages++;
   ck(!V.discovery(s).includes("field-discovery-new"),"no false animation");
   ck(!F.find(s,"invalid"),"invalid discovery");
   ck(!V.discovery(s).includes(st.records[0].text),"no unvisited text");
   ck((V.previous(s).match(/<details>/g)||[]).length===i,"past stages only");
   for(const rec of st.records){
    points++;
    const count=F.work(s).visited.size;
    ck(F.find(s,rec.id)&&F.work(s).visited.size===count+1,"discover once");
    const fresh=V.discovery(s);ck(fresh.includes("新しい資料を発見")&&fresh.includes("field-discovery-new"),"new status");
    ck(fresh.includes(r.FieldViews.discovery(s).match(/<strong>(.*?)<\/strong>/)?.[1]||"invalid"),"record heading");
    ck(!JSON.stringify(F.snapshot(s)).includes('"discovery"'),"not persisted");
    ck(F.find(s,rec.id)&&F.work(s).visited.size===count+1,"repeat count");
    ck(V.discovery(s).includes("発見済みの資料")&&!V.discovery(s).includes("field-discovery-new"),"repeat status");
    ck(F.save(store,s),"save");
    const before=JSON.stringify(F.snapshot(s));s=F.load(store,id);
    ck(JSON.stringify(F.snapshot(s))===before&&s.discovery===null,"resume preserves data but not animation");
   }
   ck(F.allFound(s)&&V.discovery(s).includes("資料がすべてそろった"),"all found");
   ck(V.view(s).includes('value="'+st.records.length+'" max="'+st.records.length+'"'),"progress");
   for(const x of st.required)ck(F.choose(s,x),"choose");
   ck(F.answer(s,st.answer),"answer");
   if(F.checkpointNeeded(s)){ck(!F.submit(s),"checkpoint");ck(F.measure(s),"zero");ck(F.selectLoss(s,5)&&F.measure(s),"loss");}
   ck(F.submit(s),"submit");
   ck(!F.find(s,st.records[0].id),"passed locked");
   ck(V.evidence(s,i).includes("選んだ証拠"),"selected evidence");
   ck((V.evidence(s,i).match(/<li>/g)||[]).length===st.records.length,"all prior records");
   ck(F.advance(s)&&s.discovery===null,"advance clears");
   ck(F.save(store,s),"save stage");
   s=F.load(store,id);
  }
  ck(s.done&&s.mastered,"completed");
  ck((V.view(s).match(/class="field-review-records"/g)||[]).length===3,"report includes all stages");
  ck(F.replay(store,id).discovery===null,"replay no discovery");
 }
 ck(stages===33&&points===106,"preserved curriculum");
 ck(F.totalCompleted(store)===11,"all complete");
 return {n,stages,points};
}
test("all illustrated investigations: new discovery, repeat, safe resume, notebook and report",()=>{const result=verify(r);assert.equal(result.stages,33);assert.equal(result.points,106);assert.ok(result.n>=1300);});
