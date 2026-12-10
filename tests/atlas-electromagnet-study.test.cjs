const test=require("node:test"),assert=require("node:assert/strict"),{build}=require("../scripts/build.cjs");
const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
const {Collection,CollectionViews:V,Catalog,UNITS,PACKS,Academy,Scoring}=new Function("return "+pre+"\nreturn {Collection,CollectionViews,Catalog,UNITS,PACKS,Academy,Scoring};\n})();")();
test("electromagnet evidence practice distinguishes current, turns and core",()=>{
 const cat=Catalog.create(UNITS,PACKS),card=Collection.stats({solved:new Set()},Academy.initial(),cat).items.find(c=>c.id==="knowledge-g5_09"),markup=V.detail(card,new Set());
 assert.equal((markup.match(/data-action="atlas-study-answer"/g)||[]).length,9);
 assert.match(markup,/学習用モデル/);assert.match(markup,/使用推奨値/);
 for(const [id,right] of [["em-turns",1],["em-confound",2],["em-core",0]])for(let i=0;i<3;i++)assert.equal(V.studyCheck(card.id,id,i).ok,i===right);
 assert.equal(V.studyCheck(card.id,"order",1),null);assert.equal(V.studyCheck("knowledge-g9_06","em-turns",1),null);
 assert.match(V.studyCheck(card.id,"em-core",0).text,/鉄心なしでも磁界/);
 assert.equal(cat.all().length,267);assert.equal(Collection.cards.length,77);
});
test("saliva correction retains original case keys and grading contract",()=>{
 const cat=Catalog.create(UNITS,PACKS),c=cat.get("g6_02_n1_1").case;
 assert.deepEqual(c.correctClues,["c1","c2","c3"]);assert.deepEqual(c.hypotheses.map(x=>[x.id,x.correct]),[["h1",true],["h2",false],["h3",false]]);assert.deepEqual(c.linkerOptions.map(x=>x.correct),[true,false,false]);
 assert.equal(Scoring.assess(c,{clues:["c1","c2","c3"],hypothesis:"h1",reasoning:0}).ok,true);
 assert.equal(Scoring.assess(c,{clues:["c1","c2","c3"],hypothesis:"h3",reasoning:0}).ok,false);
 assert.match(c.story,/同じ時間/);assert.match(c.hypotheses[0].text,/この実験/);
 assert.match(c.explanation,/37℃のときだけはたらくわけではない/);
 assert.match(c.logic,/断定できない/);assert.doesNotMatch(c.logic,/37℃.*必要だ/);
});
