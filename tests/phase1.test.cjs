// Node.js 18+; no dependencies. Run: node --test tests/phase1.test.cjs
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const {build}=require('../scripts/build.cjs');
const out=build(true);
const UNITS={5:out.data[5],6:out.data[6]};
const manifest={...out.manifest,packs:out.manifest.packs.filter(p=>p.grade===5||p.grade===6)};
const context=vm.createContext({});
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {Catalog,Scoring,ProgressStore}=vm.runInContext(['catalog','scoring','progress'].map(read).join('\n')+'\n;({Catalog,Scoring,ProgressStore})',context);
const Engine={...Catalog,...Scoring,...ProgressStore,next:(data,current)=>Catalog.create(data,manifest).next(current)};
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const runTests=function runTests(E,data){
  let checks=0;function check(value,msg){checks++;if(!value)throw Error(msg);}
  const all=E.list(data),valid=new Set(all.map(x=>x.id));
  check(E.validate(data).length===0,"schema");check(all.length===135&&valid.size===135,"135 stable cases");check(E.list(data,5).length===63&&E.list(data,6).length===72,"grade counts");
  for(const item of all){
    const c=item.case,h=c.hypotheses.find(x=>x.correct).id,r=c.linkerOptions.findIndex(x=>x.correct),selection={clues:c.correctClues,hypothesis:h,reasoning:r};
    check(E.assess(c,selection).ok,item.id+" complete");
    check(!E.assess(c,{...selection,clues:c.correctClues.slice(1)}).ok,item.id+" missing");
    check(!E.assess(c,{...selection,clues:[...c.correctClues,"invalid"]}).ok,item.id+" extra");
    check(!E.assess(c,{...selection,hypothesis:"invalid"}).ok,item.id+" wrong hypothesis");
    check(!E.assess(c,{...selection,reasoning:-1}).ok,item.id+" wrong reasoning");
    check(!E.assess(c,{...selection,reasoning:String(r)}).ok,item.id+" invalid index");
    for(const x of c.clues.filter(x=>!x.real))check(!E.assess(c,{...selection,clues:[...c.correctClues,x.id]}).ok,item.id+" irrelevant");
    for(const rng of [()=>0,()=>0.4,()=>0.999]){const shuffled=E.shuffle(c.linkerOptions.length,rng);check(new Set(shuffled).size===c.linkerOptions.length&&shuffled.every(i=>i>=0&&i<c.linkerOptions.length),item.id+" shuffle");}
  }
  for(const g of [5,6]){const arr=E.list(data,g);for(let i=0;i<arr.length;i++)check(E.next(data,arr[i])?.id===arr[i+1]?.id,arr[i].id+" next");}
  const first=all[0].id,second=all[1].id,map=new Map([["scidet_solved",JSON.stringify([first])],["scidet_score","1"]]),store={getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,v)};
  check(E.load(store,valid).solved.has(first),"legacy migration");
  check(E.save(store,new Set([first,second])).backedUp,"save + backup");
  check(E.load(store,valid).solved.size===2,"reload");
  map.set(E.primary,"broken");check(E.load(store,valid).solved.size===2,"backup recovery");check(E.load(store,valid).issues.length>0,"corruption reported");check(map.get("scidet_solved")===JSON.stringify([first]),"legacy untouched");
  const denied={getItem:()=>{throw Error();},setItem:()=>{throw Error();}};
  check(E.load(denied,valid).issues.length>0,"storage denial");check(!E.save(denied,new Set()).saved,"save denial");
  check(E.shuffle(3,()=>0)[0]!==0&&E.shuffle(3,()=>0.999)[0]===0,"answer position changes");
  return checks;
};
test('135 cases: schema, scoring, shuffle, navigation, legacy and backup',()=>{const count=runTests(Engine,UNITS);assert.ok(count>1000);console.log('Assertions:',count);});
test('complete browser script parses',()=>{const match=source.match(/<script>\s*([\s\S]*?)<\/script>/);assert.ok(match);new vm.Script(match[1]);});
