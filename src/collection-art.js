const CollectionArt=(function createCollectionArt(assets,aliases){
 const fieldRefs=Object.freeze({
  "knowledge-g3_01": "field-magnet",
  "knowledge-g5_02": "field-seed",
  "knowledge-g4_01": "field-air-water",
  "knowledge-g7_06": "field-lens",
  "knowledge-g8_01": "field-current",
  "knowledge-g9_05": "field-buoyancy",
  "knowledge-g6_10": "mission-liquid",
  "knowledge-g6_04": "mission-pond",
  "knowledge-g5_06": "mission-river",
  "knowledge-g6_06": "mission-fossil",
  "knowledge-g6_05": "mission-moon"
});
 function relatedField(id){return typeof id==="string"&&Object.hasOwn(fieldRefs,id)&&typeof FieldArt!=="undefined"&&FieldArt.get(fieldRefs[id])?fieldRefs[id]:null;}
 const caption={instrument:"GPT Images制作・器具イメージ",reference:"GPT Images制作・関連する実験器具の参考画像",archive:"GPT Images制作・架空の現場イメージ",fieldReference:"GPT Images制作・関連する架空の現場参考イメージ"};
 function get(id){if(typeof id!=="string")return null;if(Object.hasOwn(assets,id))return {...assets[id],kind:"instrument",sourceId:id,caption:caption.instrument};if(Object.hasOwn(aliases,id)){const ref=aliases[id];return {...assets[ref],kind:"reference",sourceId:ref,caption:caption.reference};}const field=relatedField(id);if(field){const a=FieldArt.get(field);return {...a,kind:"field-reference",sourceId:field,caption:caption.fieldReference};}if(id.startsWith("archive-")&&typeof FieldArt!=="undefined"){const ref=id.slice(8),a=FieldArt.scenes[ref];if(a)return {...a,kind:"archive",sourceId:id,caption:caption.archive};}return null;}
 function validate(cards){const errors=[],map=new Map(cards.map(x=>[x.id,x]));for(const [id,a] of Object.entries(assets)){if(map.get(id)?.kind!=="instrument"||!/^\.\/assets\/collection\/tool-[a-z0-9-]+\.webp\?v=[a-f0-9]{12}$/.test(a.path)||!a.path.endsWith(a.gitSha.slice(0,12))||a.width!==768||a.height!==512||!a.alt||!a.genId)errors.push(id);}for(const [id,ref] of Object.entries(aliases))if(map.get(id)?.kind!=="knowledge"||!Object.hasOwn(assets,ref))errors.push(id);for(const [id,ref] of Object.entries(fieldRefs))if(map.get(id)?.kind!=="knowledge"||typeof FieldArt==="undefined"||!FieldArt.get(ref))errors.push(id);return errors;}
 function preview(id,variant="card"){const a=get(id);if(!a)return "";const e=Views.esc;const pic=`<img src="${e(a.path)}" width="${a.width}" height="${a.height}" alt="${e(a.alt)}" loading="lazy" decoding="async" data-art-image="true">`;if(variant==="card")return `<span class="art-preview collection-image" data-art-preview="true">${pic}<span class="art-caption">${e(a.caption)}</span></span>`;return `<figure class="art-preview art-preview-detail" data-art-preview="true">${pic}<figcaption>${e(a.caption)}。測定値・実際の操作は本文の記録で確認する。</figcaption><button type="button" class="home-btn art-enlarge" data-action="art-open" data-id="${e(id)}">${gallery(id).length>1?"画像資料を切り替えて観察する":observation(id).length?"画像・部位を観察する":"画像を大きく見る"}</button></figure>`;}
 function coverage(cards){const illustrated=cards.filter(c=>get(c.id));return {total:cards.length,illustrated:illustrated.length,dedicated:cards.filter(c=>Object.hasOwn(assets,c.id)).length,references:illustrated.filter(c=>["reference","field-reference"].includes(get(c.id).kind)).length,fieldReferences:illustrated.filter(c=>get(c.id).kind==="field-reference").length,archives:illustrated.filter(c=>get(c.id).kind==="archive").length};}


 // Related scenes/instruments are distinct registered files, not alternate camera angles.
 const galleryRelations=Object.freeze({
  "knowledge-g5_02":[["field","field-seed"]],
  "knowledge-g6_10":[["field","mission-liquid"]],
  "tool-lab-germination":[["field","field-seed"]],
  "tool-lab-litmus":[["field","mission-liquid"]],
  "archive-mission-liquid":[["instrument","tool-lab-litmus"]],
  "knowledge-g3_01":[["instrument","tool-lab-magnet"]],
  "knowledge-g4_01":[["instrument","tool-lab-air"]],
  "tool-lab-magnet":[["field","field-magnet"]],
  "tool-lab-air":[["field","field-air-water"]]
 });
 // Only real, reviewed, registered WebP assets go here. Empty until new bytes are available.
 const atlasAssets=/* ATLAS_ASSETS_BEGIN */{}/* ATLAS_ASSETS_END */;
 const atlasLinks=/* ATLAS_LINKS_BEGIN */{}/* ATLAS_LINKS_END */;
 const atlasKinds=Object.freeze({overview:"全体図",detail:"細部図",cutaway:"内部構造図",alternate:"別視点"});
 function atlasMetadataOK(id,a){
  return /^[a-z0-9-]+$/.test(id)&&!!a&&Object.hasOwn(atlasKinds,a.kind)&&typeof a.label==="string"&&!!a.label.trim()&&typeof a.alt==="string"&&!!a.alt.trim()&&typeof a.caption==="string"&&!!a.caption.trim()&&typeof a.gitSha==="string"&&/^[a-f0-9]{40}$/.test(a.gitSha)&&a.path==="./assets/atlas/"+id+".webp?v="+a.gitSha.slice(0,12)&&typeof a.sha256==="string"&&/^[a-f0-9]{64}$/.test(a.sha256)&&Number.isSafeInteger(a.bytes)&&a.bytes>0&&Number.isSafeInteger(a.width)&&Number.isSafeInteger(a.height)&&a.width>0&&a.height>0&&typeof a.genId==="string"&&!!a.genId.trim()&&a.review==="reviewed"&&a.origin==="gpt-images";
 }
 function validateGallery(cards,extra=atlasAssets,links=atlasLinks){
  const errors=[],cardIds=new Set(cards.map(x=>x.id)),used=new Set();
  for(const [id,refs] of Object.entries(galleryRelations)){
   if(!cardIds.has(id))errors.push("gallery card "+id);
   for(const [kind,ref] of refs)if(kind==="field"?!FieldArt.get(ref):!cardIds.has(ref))errors.push("gallery relation "+id+":"+ref);
  }
  for(const [id,a] of Object.entries(extra))if(!atlasMetadataOK(id,a))errors.push("atlas asset "+id);
  for(const [id,refs] of Object.entries(links)){
   if(!cardIds.has(id)||!get(id)||!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length){errors.push("atlas link "+id);continue;}
   for(const ref of refs){if(!Object.hasOwn(extra,ref))errors.push("atlas missing "+ref);else used.add(ref);}
  }
  for(const id of Object.keys(extra))if(!used.has(id))errors.push("unlinked atlas asset "+id);
  return errors;
 }
 function gallery(id){
  const primary=get(id);if(!primary)return [];
  const entries=[{key:"primary",label:primary.kind==="archive"||primary.kind==="field-reference"?"現場イメージ":"器具イメージ",art:primary}],paths=new Set([primary.path]);
  function append(key,label,art){if(art&&!paths.has(art.path)){entries.push({key,label,art});paths.add(art.path);}}
  for(const [kind,ref] of (Object.hasOwn(galleryRelations,id)?galleryRelations[id]:[])){
   if(kind==="field"){
    const a=FieldArt.get(ref);if(a)append("field-"+ref,"関連する現場イメージ",{...a,kind:"field-reference",sourceId:ref,caption:caption.fieldReference});
   }else if(Object.hasOwn(assets,ref)){
    append("instrument-"+ref,"関連する器具イメージ",{...assets[ref],kind:"reference",sourceId:ref,caption:caption.reference});
   }
  }
  for(const ref of (Object.hasOwn(atlasLinks,id)&&Array.isArray(atlasLinks[id])?atlasLinks[id]:[])){
   const a=Object.hasOwn(atlasAssets,ref)?atlasAssets[ref]:null;
   if(atlasMetadataOK(ref,a))append("atlas-"+ref,atlasKinds[a.kind]+"： "+a.label,{...a,sourceId:"atlas-"+ref,caption:"GPT Images制作・"+a.caption});
  }
  return entries;
 }
 function galleryItem(id,source="primary"){return gallery(id).find(x=>x.key===source)||null;}
 function galleryControls(id,source="primary"){
  const e=Views.esc,items=gallery(id);if(items.length<2)return "";
  return '<div class="art-view-controls art-source-controls"><span>画像資料を切り替える（'+items.length+'点）</span><div class="art-view-buttons" role="group" aria-label="画像資料">'+items.map(x=>'<button type="button" class="home-btn art-source-btn" data-action="art-source" data-id="'+e(x.key)+'" aria-pressed="'+(source===x.key)+'"><span>'+e(x.label)+'</span><small>'+x.art.width+' × '+x.art.height+' px</small></button>').join("")+'</div><p>器具や現場は関連する別資料。同じ物を別方向から撮った写真ではないよ。</p></div>';
 }

 // Coordinates are normalized crop rectangles on the inspected 768 x 512 image.
 // A source hash prevents a different image from inheriting obsolete coordinates.
 const observationSets={
  "tool-lab-mass":{sha:"59a0fbcfe8c5e44de857014c9d75bdff20dda228",points:[
   ["shield","風防",[.22,.035,.45,.55],"空気の流れなどによる測定への影響を小さくするための覆い。風防がある器種では、測定中は扉を閉める。"],
   ["pan","計量皿",[.285,.34,.33,.235],"測る物を置く部分。容器を使うときは容器の質量を差し引く操作を行う。使う器具の説明に従おう。"],
   ["display","表示部",[.25,.56,.46,.31],"測った値を数字と単位で確認するところ。このイラストの表示は空欄で、測定値や精度は読み取れない。"]
  ]},
  "tool-lab-pendulum":{sha:"1e4502e389e2464c8e64084fa713c4de4d89e5ca",points:[
   ["pivot","固定点",[.46,.015,.24,.22],"糸をつるす固定点。ふりこの長さは、固定点からおもりの中心までを測る。"],
   ["thread","糸",[.475,.115,.245,.48],"糸でおもりをつるす。長さの影響を調べるときは、おもりや振れ幅などをそろえて比べよう。"],
   ["bob","おもり",[.49,.50,.23,.25],"糸の先で往復するおもり。小さな振れ幅の理想モデルでは、周期は主にふりこの長さで変わる。"]
  ]},
  "tool-lab-germination":{sha:"59b7a89f45aa53e2e14ba90c6489e4c693450f5a",points:[
   ["seed","種子",[.012,.55,.25,.29],"発芽前の種子。発芽に必要な条件を調べるときは、同じ種類の種子を用い、水・空気・適当な温度を考える。"],
   ["root","出始めた根",[.265,.55,.24,.28],"根が出始める様子のイメージ。実際の観察では、発芽した日時や根の長さを記録できる。"],
   ["shoot","芽と葉",[.735,.42,.25,.40],"芽や葉が見えてくる様子。発芽後の成長と、発芽そのものに必要な条件は分けて考えよう。"]
  ]},
  "tool-lab-litmus":{sha:"5c99fae652835ebca44cfaa51d53436d02a79574",points:[
   ["paper","赤・青のリトマス紙",[.06,.55,.38,.38],"青色リトマス紙は酸性で赤色に、赤色リトマス紙はアルカリ性で青色に変わる。画像は使用前の参考イメージ。色だけで酸性の強さは測れない。"],
   ["beaker","ビーカー",[.10,.005,.53,.53],"液体を入れる器具。中身や液量は写真のような見た目だけで判断できない。正体不明の液体を触らない。"],
   ["tray","反応皿",[.48,.48,.46,.39],"少量の試料を分けて観察する器具のイメージ。別の試料を混ぜないよう、先生の指示に従って扱う。"]
  ]}
 };
 function observation(id,source="primary"){
  const a=galleryItem(id,source)?.art;if(!a||!Object.hasOwn(observationSets,a.sourceId))return [];
  const set=observationSets[a.sourceId];return a.gitSha===set.sha?set.points:[];
 }
 function cropStyle(rect){
  if(!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))return null;
  const [x,y,w,h]=rect;if(x<0||y<0||w<=0||h<=0||x+w>1||y+h>1)return null;
  return {width:100/w+"%",left:-100*x/w+"%",top:-100*y/h+"%",ratio:w/h};
 }
 function observationControls(id,active="all",source="primary"){
  const e=Views.esc,points=observation(id,source);
  return '<div class="art-view-controls"><span>全体・拡大</span><div class="art-view-buttons" role="group" aria-label="画像の表示倍率">'+[["all","全体"],["zoom150","1.5倍"],["zoom200","2倍"]].map(([key,label])=>'<button type="button" class="home-btn" data-action="art-view" data-id="'+key+'" aria-pressed="'+(key===active)+'">'+label+'</button>').join("")+'</div>'+(points.length?'<span>観察ポイント</span><div class="art-view-buttons" role="group" aria-label="観察する部分">'+points.map(([key,label])=>'<button type="button" class="home-btn" data-action="art-view" data-id="'+e(key)+'" aria-pressed="'+(key===active)+'">'+e(label)+'</button>').join("")+'</div>':'')+'</div>';
 }
 function observationView(id,choice,source="primary"){
  const art=galleryItem(id,source)?.art;if(!art)return null;
  if(["all","zoom150","zoom200"].includes(choice))return {mode:"full",scale:choice==="zoom150"?1.5:choice==="zoom200"?2:1,text:choice==="all"?"全体の形や配置を観察しよう。": "元の画像を拡大して観察しよう。新しい細部を生成した画像ではないよ。"};
  const point=observation(id,source).find(p=>p[0]===choice);
  if(!point)return null;
  const crop=cropStyle(point[2]);if(!crop)return null;
  return {mode:"crop",scale:1,crop:{...crop,ratio:art.width/art.height*crop.ratio},text:point[1]+"： "+point[3]};
 }
 return {assets,aliases,fieldRefs,relatedField,get,validate,preview,coverage,observation,observationControls,observationView,cropStyle,gallery,galleryItem,galleryControls,atlasAssets,atlasLinks,atlasMetadataOK,validateGallery};
})({
  "tool-lab-mass": {
    "path": "./assets/collection/tool-lab-mass.webp?v=59a0fbcfe8c5",
    "width": 768,
    "height": 512,
    "alt": "透明な風防、金属製の計量皿、表示部のある電子てんびん。表示は空欄の器具イメージ。",
    "gitSha": "59a0fbcfe8c5e44de857014c9d75bdff20dda228",
    "genId": "5779f675-e290-48df-bdae-09aaf6dc2e81",
    "sha256": "2387b755006b0865f457394c2412bf3cf2ba8f1c03b375e96745dc64735b7554",
    "bytes": 56926
  },
  "tool-lab-pendulum": {
    "path": "./assets/collection/tool-lab-pendulum.webp?v=1e4502e389e2",
    "width": 768,
    "height": 512,
    "alt": "スタンドの固定具から細い糸で金属球をつるしたふりこ実験器。",
    "gitSha": "1e4502e389e2464c8e64084fa713c4de4d89e5ca",
    "genId": "5779f675-e290-48df-bdae-09aaf6dc2e81",
    "sha256": "52b5f29af75ad880663315d51086eeb28212ddf014a6ca2318b04afe6ed78fd8",
    "bytes": 35962
  },
  "tool-lab-germination": {
    "path": "./assets/collection/tool-lab-germination.webp?v=59b7a89f45aa",
    "width": 768,
    "height": 512,
    "alt": "湿らせた綿を入れた皿に、豆の種から根や芽が出ていく様子を並べたイメージ。",
    "gitSha": "59b7a89f45aa53e2e14ba90c6489e4c693450f5a",
    "genId": "5779f675-e290-48df-bdae-09aaf6dc2e81",
    "sha256": "0808ec69d85b73600ba4563d62dd8a8cac481e413c4389517e697ffb9614e7d4",
    "bytes": 61444
  },
  "tool-lab-litmus": {
    "path": "./assets/collection/tool-lab-litmus.webp?v=5c99fae65283",
    "width": 768,
    "height": 512,
    "alt": "赤色と青色のリトマス紙、空のビーカー、白い反応皿を並べた器具のイメージ。",
    "gitSha": "5c99fae652835ebca44cfaa51d53436d02a79574",
    "genId": "5779f675-e290-48df-bdae-09aaf6dc2e81",
    "sha256": "0b3301dcb09f688158b79e348ffcd8e6f8fa50c31610dbca6d7c54beae3334c0",
    "bytes": 54300
  }
},{
  "knowledge-g3_08": "tool-lab-mass",
  "knowledge-g5_02": "tool-lab-germination",
  "knowledge-g5_07": "tool-lab-mass",
  "knowledge-g5_10": "tool-lab-pendulum",
  "knowledge-g6_10": "tool-lab-litmus"
});
