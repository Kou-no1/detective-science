const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const Practice=vm.runInNewContext(read("src/scoring.js")+"\n;Practice;");
test("micro-practice chooses one target without inferring a diagnosis",()=>{
 const base={ok:false,missing:[],extra:[],hypothesis:true,reasoning:true};
 assert.equal(Practice.topic({...base,missing:["a"],extra:["b"]}),"missing");
 assert.equal(Practice.topic({...base,extra:["b"]}),"extra");
 assert.equal(Practice.topic({...base,hypothesis:false}),"hypothesis");
 assert.equal(Practice.topic({...base,reasoning:false}),"reasoning");
 assert.equal(Practice.topic({...base,ok:true}),"transfer");
 assert.equal(Practice.topic(base),null);
});
test("all ten practice items have two options, one valid choice, and distinct second context",()=>{
 for(const id of Object.keys(Practice.labels)){
  assert.notEqual(Practice.question(id,0)[0],Practice.question(id,1)[0]);
  for(const step of [0,1]){
   const q=Practice.question(id,step);
   assert.ok(q[0]&&q[1]&&q[2]&&q[1]!==q[2]&&q[4]);
   assert.equal(Boolean(q[5]),step===0);
   const correct=Practice.evaluate(id,step,q[3]),wrong=Practice.evaluate(id,step,1-q[3]);
   assert.equal(correct.ok,true);assert.equal(wrong.ok,false);assert.equal(correct.next,step===0);assert.equal(wrong.next,false);
   const markup=Practice.body(id,step);
   assert.equal((markup.match(/data-action="practice-answer"/g)||[]).length,2);
   assert.ok(markup.includes('role="status"'));assert.ok(!markup.includes(q[4]));
  }
 }
 for(const id of ["constructor","__proto__","unknown"])assert.equal(Practice.question(id,0),null);
 for(const s of [-1,2,"0",null])assert.equal(Practice.question("missing",s),null);
 assert.equal(Practice.evaluate("missing",0,2),null);
});
test("practice hooks remain optional and independent of legacy storage",()=>{
 const app=read("src/app.js");
 assert.ok(app.includes('Practice.markup("transfer")'));assert.ok(app.includes("Practice.markup(Practice.topic(r))"));
 const handler=app.slice(app.indexOf('if(a==="practice-answer"'),app.indexOf('if(a==="nav-grade"'));
 assert.ok(handler.includes('contains(panel)'));assert.ok(handler.includes("Practice.evaluate"));
 assert.doesNotMatch(handler,/localStorage|saveAcademy|persist\(|Academy\.record|ProgressStore/);
 assert.match(read("src/styles.css"),/\.practice-next\[hidden\]\{display:none\}/);
});

test("answer positions are balanced and do not follow a first/second rule",()=>{
 const pairs=Object.keys(Practice.labels).map(id=>[Practice.question(id,0)[3],Practice.question(id,1)[3]]);
 const positions=pairs.flat();
 assert.equal(positions.filter(x=>x===0).length,5);
 assert.equal(positions.filter(x=>x===1).length,5);
 assert.ok(pairs.some(p=>p[0]===p[1]));
 assert.ok(pairs.some(p=>p[0]!==p[1]));
});
