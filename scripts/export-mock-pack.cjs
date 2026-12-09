// Generate two separate Markdown files outside the public repository.
const fs=require("node:fs"),path=require("node:path"),{build}=require("./build.cjs");
function renderPack(set,questions,answers=false){
 if(!set||set.kind!=="original"||set.access!=="free"||!Array.isArray(questions)||questions.length!==set.ids.length||questions.some((q,i)=>q.id!==set.ids[i]||q.access!=="free"))throw Error("Only approved free original samples can be exported");
 const esc=s=>String(s).replace(/\|/g,"\\|").replace(/\r?\n/g," ");
 const table=m=>["### "+m.materialTitle,"","| "+m.headers.map(esc).join(" | ")+" |","| "+m.headers.map(()=> "---").join(" | ")+" |",...m.rows.map(row=>"| "+row.map(esc).join(" | ")+" |"),""].join("\n");
 const lines=["# まなびたね 理科捜査局｜"+set.title+(answers?" 解答・解説":" 問題冊子"),"","無料公開サンプル／独自制作の架空資料／特定校の過去問ではありません。","目安30分・3大問・選択6問・記述3問。",""];
 for(const [i,q] of questions.entries()){
  lines.push("## 大問"+(i+1)+" "+q.title,"");
  if(answers){
   for(const k of ["read","plan"]){lines.push("**"+(k==="read"?"問1":"問2")+"："+(q[k].answer+1)+"番 "+q[k].options[q[k].answer]+"**",q[k].why,"間違えやすい点："+q[k].mistake,"");}
   lines.push("### 問3 記述例",q.write.sample,"","### 確認する観点（自動採点・入試配点ではない）",...q.write.rubric.map(t=>"- "+t),"");
  }else{
   lines.push(q.intro,"",...([q,...q.extraMaterials].map(table)),"### 問1 "+q.read.q,...q.read.options.map((t,j)=>(j+1)+". "+t),"","### 問2 "+q.plan.q,...q.plan.options.map((t,j)=>(j+1)+". "+t),"","### 問3 "+q.write.q,"","（記述欄）","","________________________________________","","________________________________________","","________________________________________","","");
  }
 }
 return lines.join("\n")+"\n";
}
function main(id,destination){
 if(!id||!destination)throw Error("Usage: node scripts/export-mock-pack.cjs <mock-g5-original-1|mock-g6-original-1> <external-directory>");
 const root=fs.realpathSync(path.resolve(__dirname,"..")),target=path.resolve(destination);
 // Require an existing destination; resolve symlinks before any write.
 const dest=fs.realpathSync(target),relative=path.relative(root,dest);
 if(relative===""||!relative.startsWith(".."+path.sep)&&relative!==".."&&!path.isAbsolute(relative))throw Error("Destination must be outside the public repository");
 if(!fs.statSync(dest).isDirectory())throw Error("Destination must be a directory");
 const out=build(true),pre=out.js.slice(0,out.js.indexOf("(function app(UNITS,PACKS){"));
 const {MockTest}=new Function("return "+pre+"\nreturn {MockTest};\n})();")();
 const set=MockTest.get(id),qs=set?MockTest.questions(set):[];
 const files=[["questions",renderPack(set,qs,false)],["answers",renderPack(set,qs,true)]];
 for(const [suffix] of files)if(fs.existsSync(path.join(dest,id+"-"+suffix+".md")))throw Error("Refusing to overwrite existing export");
 for(const [suffix,content] of files)fs.writeFileSync(path.join(dest,id+"-"+suffix+".md"),content,{flag:"wx"});
 return files.map(([suffix])=>path.join(dest,id+"-"+suffix+".md"));
}
if(require.main===module){try{console.log(main(process.argv[2],process.argv[3]).join("\n"));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={renderPack,main};
