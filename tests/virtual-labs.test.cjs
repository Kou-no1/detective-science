const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"),portal=read("docs/virtual-labs.html"),sheets=read("docs/virtual-lab-worksheets.html");
const ids=["circuit","dissolve","magnet","pendulum","lever","lens"],grades={circuit:"3 4 8",dissolve:"5",magnet:"5",pendulum:"5",lever:"6",lens:"7"};
test("six labs reachable from portal, home, filtered simulation list, sheets and return links; cache includes documents",()=>{
 assert.ok(out.html.includes('id="virtualLabTitle"'));assert.ok(out.html.includes('href="./docs/virtual-labs.html'));
 for(const id of ids){assert.ok(portal.includes('data-id="'+id+'" data-grades="'+grades[id]+'"'));assert.ok(portal.includes('href="'+id+'-lab.html"'));assert.ok(portal.includes('virtual-lab-worksheets.html?lab='+id));
  const page=read("docs/"+id+"-lab.html");assert.ok(page.includes('href="virtual-labs.html"'));assert.ok(page.includes('virtual-lab-worksheets.html?lab='+id));assert.ok(out.sw.includes('"./docs/'+id+'-lab.html"'));
 }
 assert.ok(out.sw.includes('"./docs/virtual-labs.html"'));assert.ok(out.sw.includes('"./docs/virtual-lab-worksheets.html"'));assert.ok(out.sw.includes('new URL(p,scope).pathname===url.pathname'));
 const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {SimulationViews};\n})();");assert.ok(r.SimulationViews.list({getItem:()=>null},5).includes('href="./docs/virtual-labs.html?grade=5"'));
});
test("student sheets contain no teacher answers and each of six guides has procedure, evidence and safety",()=>{
 const articles=[...sheets.matchAll(/<article class="sheet" data-lab="([^"]+)" data-role="([^"]+)"( hidden)?>([\s\S]*?)<\/article>/g)];assert.equal(articles.length,12);
 for(const id of ids){const a=articles.filter(x=>x[1]===id);assert.equal(a.length,2);const st=a.find(x=>x[2]==="student"),te=a.find(x=>x[2]==="teacher");assert.ok(!st[3]&&te[3]);assert.ok(st[4].includes("予想")&&st[4].includes("そろえる条件")&&st[4].includes("結果から考えよう")&&st[4].includes("実物で確かめるなら"));assert.ok(!st[4].includes("考察例（児童用には非表示）"));assert.ok(te[4].includes("45分")&&te[4].includes("考察例")&&te[4].includes("指導上の留意点")&&te[4].includes("実物との接続・安全"));assert.ok(st[4].includes("<svg")&&te[4].includes("<svg"));}
});
function env(initial){const nodes=new Map();const make=(dataset={})=>({dataset,hidden:false,value:"",textContent:"",attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f}});const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)};const document={getElementById:get,querySelectorAll:s=>initial[s]||[]};let prints=0;return {make,get,document,window:{print(){prints++}},prints:()=>prints};}
test("portal grade + search, Japanese kana normalization, empty results and reset",()=>{
 const cards=ids.map(id=>({dataset:{grades:grades[id],search:({circuit:"電気回路 豆電球",dissolve:"物のとけ方 ミョウバン",magnet:"電磁石 コイル",pendulum:"ふりこ",lever:"てこ",lens:"凸レンズ"})[id]},hidden:false}));const e=env({"[data-grades]":cards,"[data-grade]":[]});
 vm.runInNewContext(portal.match(/<script id="portal-controller">([\s\S]*?)<\/script>/)[1],{document:e.document,location:{search:"?grade=5"},URLSearchParams});assert.equal(cards.filter(x=>!x.hidden).length,3);
 e.get("search").value="みょうばん";e.get("search").input();assert.equal(cards.filter(x=>!x.hidden).length,1);assert.equal(cards[1].hidden,false);
 e.get("search").value="てこ";e.get("search").input();assert.equal(e.get("empty").hidden,false);e.get("reset").click();assert.equal(cards.filter(x=>!x.hidden).length,6);
});
test("sheet selection defaults to student and teacher printing selects only the requested sheets",()=>{
 const cards=ids.flatMap(lab=>["student","teacher"].map(role=>({dataset:{lab,role},hidden:false}))),e=env({"[data-lab][data-role]":cards,"[data-select-lab]":[],"[data-select-role]":[]});
 vm.runInNewContext(sheets.match(/<script id="worksheets-controller">([\s\S]*?)<\/script>/)[1],{document:e.document,location:{search:"?lab=pendulum"},URLSearchParams,window:e.window});assert.deepEqual(cards.filter(x=>!x.hidden).map(x=>x.dataset),[{lab:"pendulum",role:"student"}]);
 e.get("roleFilters").click({target:{closest:()=>({dataset:{selectRole:"teacher"}})}});assert.deepEqual(cards.filter(x=>!x.hidden).map(x=>x.dataset),[{lab:"pendulum",role:"teacher"}]);e.get("print").click();assert.equal(e.prints(),1);
 e.get("labFilters").click({target:{closest:()=>({dataset:{selectLab:"all"}})}});assert.equal(cards.filter(x=>!x.hidden).length,6);assert.ok(cards.filter(x=>!x.hidden).every(x=>x.dataset.role==="teacher"));
});
