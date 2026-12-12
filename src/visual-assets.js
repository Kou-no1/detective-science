// Only approved, locally bundled images enter this registry. No remote URLs or placeholders.
const VisualAssets=(function(data){
 const all=data.assets.map(a=>({...a,path:"./assets/visual/"+a.id+".webp?v="+a.sha256.slice(0,12),caption:"GPT Images制作・専用参考画像",label:"専用参考画像",sourceId:a.id}));
 const get=(kind,target)=>all.find(a=>a.kind===kind&&a.target===target)||null,byId=id=>all.find(a=>a.id===id)||null;
 function validate(){return all.filter(a=>!(a.kind==="guide"?SimulationViews.guideGet(a.target):a.kind==="sim"?Simulations.get(a.target):a.kind==="cross"?CrossMissions.get(a.target):null)).map(a=>a.id);}
 function preview(a,detail=false){if(!a)return "";const e=Views.esc,pic='<img src="'+e(a.path)+'" width="'+a.width+'" height="'+a.height+'" alt="'+e(a.alt)+'" loading="lazy" decoding="async" data-art-image="true">';
  return detail?'<figure class="art-preview art-preview-detail" data-art-preview="true">'+pic+'<figcaption>'+e(a.caption)+'。実際の観察値・操作手順は本文を確認する。</figcaption><button type="button" class="home-btn art-enlarge" data-action="art-open" data-id="'+e(a.id)+'">画像を大きく見る</button></figure>':'<span class="art-preview collection-image" data-art-preview="true">'+pic+'<span class="art-caption">'+e(a.caption)+'</span></span>';
 }
 return {all,get,byId,validate,preview};
})(VISUAL_DATA);
