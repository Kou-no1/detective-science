const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),prefix=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {S,I,V}=vm.runInNewContext(prefix+"\nreturn {S:Simulations,I:Inquiry,V:InquiryViews};\n})();");
function verify(S,I,V,ck){
 const store={getItem:()=>null,setItem:()=>{throw Error("unexpected storage write")}};
 let multi=0,unchanged=0;
 for(const model of S.definitions){
  const s=I.create(model),before=JSON.stringify(s),empty=V.writingGuide(s);
  ck(empty.includes("異なる2つの記録"),"empty guidance");ck(JSON.stringify(s)===before,"no mutation");
  const base={...S.create(model).params},axes=model.params.filter(x=>x[3].length>1),other={...base,[axes[0][0]]:axes[0][3].find(v=>v!==base[axes[0][0]])};
  s.evidence=[base,other];s.a=I.evidenceKey(model,base);s.b=I.evidenceKey(model,other);s.conclusion="自分の考察";
  const prior=JSON.stringify(s),pair=I.pair(s),guide=V.writingGuide(s);
  ck(pair?.changed===1,"single variable");
  ck(guide.includes("この比較で変えた条件は1つ")&&guide.includes("観察結果（モデル）")&&guide.includes("予想と比べる"),"conditional hint");
  ck((guide.match(/<details class="inquiry-writing-step">/g)||[]).length===3,"three optional steps");
  ck(JSON.stringify(s)===prior,"render no mutation");
  ck(!guide.includes("自分の考察"),"does not expose conclusion");
  ck(V.view(s,store).includes('aria-label="考察を書くためのヒント"'),"notebook includes guide");
  ck(!V.report(s).includes("inquiry-writing-guide"),"report remains student work only");
  if(pair.results.some(r=>!r.changed)){unchanged++;ck(guide.includes("変わらなかったことも"),"no change acknowledged");}
  if(axes.length>1){const axis=axes[1],b={...other,[axis[0]]:axis[3].find(v=>v!==base[axis[0]])};s.evidence=[base,b];s.b=I.evidenceKey(model,b);ck(I.pair(s)?.changed===2,"two changed");ck(V.writingGuide(s).includes("どれか1つだけが結果の原因とは言い切れません"),"confound caution");multi++;}
  s.locked=true;const locked=JSON.stringify(s);V.writingGuide(s);ck(JSON.stringify(s)===locked,"protected state not altered");
 }
 ck(multi>0&&unchanged>0,"coverage of mixed conditions and unchanged results");
}
test("all 32 notebooks: optional evidence-based writing guide, no state changes, no auto-filled answers",()=>{assert.equal(S.definitions.length,32);verify(S,I,V,(ok,msg)=>assert.ok(ok,msg));});
