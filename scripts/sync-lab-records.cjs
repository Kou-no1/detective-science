const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const target="docs/virtual-lab-records.html",page=read(target),ids=["pendulum","lever","dissolve","magnet","lens","circuit"],re=/<script id="record-models">[\s\S]*?<\/script>/;
const blocks=ids.map(id=>{const m=read("docs/"+id+"-lab.html").match(/<script id="[^"]+-model">([\s\S]*?)<\/script>/);if(!m)throw Error("Missing lab model "+id);return m[1].trim();}).join("\n\n");
if(!re.test(page))throw Error("Missing record model anchor");
fs.writeFileSync(path.join(root,target),page.replace(re,()=>'<script id="record-models">\n'+blocks+'\n</script>'));console.log("Six model blocks synchronized; run npm run build.");
