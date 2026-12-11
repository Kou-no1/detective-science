const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {build}=require("../scripts/build.cjs"),out=build(true),read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"),page=read("docs/virtual-lab-records.html"),ids=["pendulum","lever","dissolve","magnet","lens","circuit"];
const src=id=>page.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const L=vm.runInNewContext(src("record-models")+"\n"+src("record-summary")+"\nLabRecords;"),plain=x=>JSON.parse(JSON.stringify(x));
function memory(){const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem(){throw Error("dashboard must not write");},removeItem(){throw Error("dashboard must not delete");}};return {mem,store};}
function fixtures(){const {mem,store}=memory(),rows={
 pendulum:[{length:25,mass:50,angle:10},{length:50,mass:50,angle:10}],
 lever:[{leftMass:50,leftDistance:20,rightMass:50,rightDistance:20},{leftMass:50,leftDistance:20,rightMass:50,rightDistance:30}],
 dissolve:[{material:"alum",water:100,temperature:20,solute:60},{material:"alum",water:100,temperature:60,solute:60}],
 magnet:[{turns:50,current:200,direction:"ccw",core:"iron",power:"on"},{turns:100,current:200,direction:"ccw",core:"iron",power:"on"}],
 lens:[{object:0,lens:40,focal:20,screen:80},{object:20,lens:40,focal:20,screen:80}],
 circuit:[{voltage:1.5,resistance:20,closed:false,wires:[["P","A1"],["A2","M"]]},{voltage:3,resistance:20,closed:false,wires:[["P","A1"],["A2","M"]]}]};
 for(const id of ids)mem.set(L.models[id].key,JSON.stringify({version:1,records:rows[id]}));return {mem,store,rows};}
test("read-only summary uses exact six models, counts and controlled comparison criteria",()=>{
 const {mem,store}=fixtures(),before=JSON.stringify([...mem]),r=L.summary(store);
 assert.equal(r.total,12);assert.equal(r.started,6);assert.equal(r.unreadable,0);
 const expected={pendulum:"length",lever:"rightDistance",dissolve:"temperature",magnet:"turns",lens:"object",circuit:"voltage"};
 for(const id of ids){const x=r.items.find(q=>q.id===id);assert.equal(x.count,2);assert.deepEqual(plain(x.comparisons.filter(g=>g.done).map(g=>g.key)),[expected[id]]);}
 assert.ok(r.items.find(x=>x.id==="lever").extra[0].includes("1件"));assert.ok(r.items.find(x=>x.id==="lens").extra[0].includes("実像 1件"));assert.equal(JSON.stringify([...mem]),before);
});
test("missing, corrupt and future data are distinct, with no writes; duplicate and invalid records use lab rules",()=>{
 const {mem,store}=fixtures();
 mem.delete(L.models.pendulum.key);mem.set(L.models.lever.key,'{"version":2,"records":[]}');mem.set(L.models.dissolve.key,"broken");
 const r=L.summary(store);assert.equal(r.total,6);assert.equal(r.started,3);assert.equal(r.unreadable,2);assert.equal(r.items.find(x=>x.id==="pendulum").state,"empty");
 assert.equal(r.items.find(x=>x.id==="lever").count,null);assert.equal(r.items.find(x=>x.id==="dissolve").count,null);
 assert.equal(L.summary({getItem(){throw Error("disabled");}}).unreadable,6);
 const {rows}=fixtures();mem.set(L.models.lens.key,JSON.stringify({version:1,records:[rows.lens[0],rows.lens[0],{...rows.lens[0],screen:95}]}));assert.equal(L.read("lens",store).count,1);
 mem.set(L.models.circuit.key,JSON.stringify({version:1,records:[{...rows.circuit[0],wires:[["P","M"]]}]}));assert.equal(L.read("circuit",store).state,"unreadable");
});
test("record page has exact model blocks, six quickstart guides and offline routes",()=>{
 const models=ids.map(id=>{const lab=read("docs/"+id+"-lab.html");assert.ok(lab.includes('id="quickStart"'));assert.ok(lab.includes('href="virtual-lab-records.html"'));assert.ok(lab.includes("4ステップ"));return lab.match(/<script id="[^"]+-model">([\s\S]*?)<\/script>/)[1].trim();}).join("\n\n");
 assert.equal(src("record-models").trim(),models);assert.ok(out.sw.includes('"./docs/virtual-lab-records.html"'));assert.ok(read("docs/virtual-labs.html").includes('href="virtual-lab-records.html"'));new vm.Script(src("record-controller"));
});
test("DOM double updates visible record counts and warnings without touching storage",()=>{
 const {mem,store}=fixtures(),before=JSON.stringify([...mem]),nodes=new Map(),events={};
 const make=()=>({textContent:"",hidden:false,children:[],addEventListener(k,f){this[k]=f;},replaceChildren(){this.children=[];},appendChild(v){this.children.push(v);}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};let printed=0;
 vm.runInNewContext(src("record-models")+"\n"+src("record-summary")+"\n"+src("record-controller"),{document:{getElementById:get,createElement:make},window:{localStorage:store,addEventListener(k,f){events[k]=f;},print(){printed++;}}});
 assert.equal(get("recordTotal").textContent,"12件");assert.equal(get("recordStarted").textContent,"6 / 6");assert.equal(get("readWarning").hidden,true);assert.equal(get("goals-pendulum").children[0].textContent,"比較記録あり：長さ");get("printRecords").click();assert.equal(printed,1);assert.equal(JSON.stringify([...mem]),before);
 mem.set(L.models.lever.key,"invalid");events.storage();assert.equal(get("readWarning").hidden,false);assert.equal(get("recordTotal").textContent,"10件");assert.equal(get("count-lever").textContent,"確認できません");
});
