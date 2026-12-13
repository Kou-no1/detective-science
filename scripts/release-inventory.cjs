// Read-only inventory for release QA. Never publishes content or accesses user data.
const {build}=require("./build.cjs"),vm=require("node:vm");
function inventory(out=build(true)){
 const end=out.js.indexOf("(function app(UNITS,PACKS){");
 if(end<0)throw Error("Application boundary missing");
 const data=vm.runInNewContext(out.js.slice(0,end)+"\nreturn {S:Simulations,V:SimulationViews,C:CrossMissions,I:Inquiry,Cat:Catalog,Co:Collection,A:CollectionArt,F:FieldArt,R:ResearchArt,VA:VisualAssets,P:PACKS,U:UNITS,L:LearningLinks,MO:MATERIAL_OFFERS};\n})();");
 const {S,V,C,Cat,Co,A,F,R,VA,P,U,L,MO}=data,catalog=Cat.create(U,P),guides=V.guideItems("all"),assets=Object.values(A.assets).concat(Object.values(F.scenes),VA.all).map(a=>({path:a.path,width:a.width,height:a.height})),rows=xs=>Array.from(xs,x=>({id:x.id,title:x.title,grade:x.grade||null}));
 const assetPaths=new Set(assets.map(a=>a.path));if(assetPaths.size!==assets.length)throw Error("Duplicate image path");
 if(VA.validate().length||C.validate().length||L.create(catalog).validate().length)throw Error("Invalid content links");
 for(const a of assets)if(!out.sw.includes(a.path))throw Error("Missing image in precache: "+a.path);
 const graph=L.create(catalog),coverage=graph.coverage(),p=V.skillPassport(null),refs=R.coverage(),finder=graph.search(),themes=graph.themes();
 if(finder.total!==coverage.cases+coverage.simulations+coverage.cards+coverage.guides+coverage.cross)throw Error("Finder coverage mismatch");
 return {release:{version:require("../package.json").version,cache:out.version},coverage,finder:{total:finder.total,counts:finder.counts},themes:themes.map(t=>({id:t.id,title:t.title,models:t.models.length})),materialOffers:{total:MO.products.length,published:MO.products.filter(p=>p.status==="published").length},simulations:rows(S.definitions),crossCases:rows(C.definitions),inquiries:rows(S.definitions),guides:rows(guides),skills:Array.from(p.items,x=>({id:x.id,total:x.total})),assets,images:{approvedNew:VA.all.length,guideIllustrated:guides.filter(g=>V.guideArtwork(g)).length,simulationIllustrated:refs.labs,crossIllustrated:refs.cases,approvedBytes:VA.all.reduce((n,a)=>n+a.bytes,0)},examples:catalog.grades.map(g=>({grade:g,id:catalog.list(g)[0].id}))};
}
if(require.main===module)console.log(JSON.stringify(inventory(),null,2));
module.exports={inventory};
