const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const {build}=require("../scripts/build.cjs"),out=build(true),read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){")),r=vm.runInNewContext(pre+"\nreturn {Views,Catalog,UNITS,PACKS};\n})();");
const ids=["circuit","dissolve","magnet","pendulum","lever","lens"];
test("six prominent illustrated direct links and portal visual links keep verified destinations",()=>{
 const home=out.html.match(/<section class="hq-support home-lab-hub"[\s\S]*?<\/section>/)[0],portal=read("docs/virtual-labs.html");
 assert.ok(out.html.indexOf('id="virtualLabHub"')<out.html.indexOf('id="academyDashboard"'));assert.equal((home.match(/class="home-lab-tile"/g)||[]).length,6);
 for(const id of ids){assert.ok(home.includes('href="./docs/'+id+'-lab.html"'));assert.ok(portal.includes('class="lab-visual-link" href="'+id+'-lab.html"'));assert.ok(out.sw.includes('"./docs/'+id+'-lab.html"'));}
 assert.ok(out.html.includes('class="hero-lab-primary" href="./docs/virtual-labs.html"'));
});
test("grade and unit links match actual catalog, related units clearly labeled, no unsupported grade",()=>{
 const expected={g3_09:"circuit",g4_03:"circuit",g5_07:"dissolve",g5_09:"magnet",g5_10:"pendulum",g6_08:"lever",g7_06:"lens",g8_01:"circuit",g8_07:"circuit"};
 const units=Object.values(r.UNITS).flat();for(const u of units){const lab=r.Views.virtualLabForUnit(u.id);assert.equal(lab?.id,expected[u.id]);if(lab)assert.equal(lab.related,["g4_03","g8_07"].includes(u.id));}
 for(const grade of [3,4,5,6,7,8,9]){const links=r.Views.virtualLabGradeLinks(grade);const expectedIds=grade===5?["dissolve","magnet","pendulum"]:grade===6?["lever"]:grade===7?["lens"]:[3,4,8].includes(grade)?["circuit"]:[];
  for(const id of ids)assert.equal(links.includes('href="./docs/'+id+'-lab.html"'),expectedIds.includes(id));if(grade===4)assert.ok(links.includes("（関連）"));}
});
