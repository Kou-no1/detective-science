const ResearchArt=(function(){
 const labs={
  "sim-pendulum": [
    "tool-lab-pendulum",
    "器具イメージ",
    "ふりこ実験器の参考。長さや周期は操作画面の値で確認しよう。"
  ],
  "sim-mass": [
    "tool-lab-mass",
    "器具イメージ",
    "電子てんびんの参考。表示値は画像ではなく実験結果を使う。"
  ],
  "sim-germination": [
    "tool-lab-germination",
    "器具イメージ",
    "種子と発芽観察のイメージ。画像にある芽の大きさはモデルの結果ではない。"
  ],
  "sim-indicator": [
    "tool-lab-litmus",
    "器具イメージ",
    "リトマス紙と観察器具の参考。実験結果の色は操作画面で確認する。"
  ],
  "sim-mass-volume": [
    "tool-lab-mass",
    "関連器具の参考",
    "質量を測る電子てんびんの参考。写真内の試料は今回の試料ではない。"
  ],
  "sim-growth": [
    "tool-lab-germination",
    "関連観察の参考",
    "発芽した種子の観察イメージ。今回の苗の成長結果を表すものではない。"
  ],
  "sim-moon-phase": [
    "archive-mission-moon",
    "関連資料室の参考",
    "天体観測資料室の背景。月の位置関係は操作用模式図を参照する。"
  ],
  "sim-star-motion": [
    "archive-mission-moon",
    "関連資料室の参考",
    "望遠鏡などを備えた架空の天体資料室。実際の星の位置を示す画像ではない。"
  ],
  "sim-strata": [
    "archive-mission-fossil",
    "関連資料室の参考",
    "地質・標本の資料室。実際の堆積結果は操作画面を参照する。"
  ],
  "sim-river-process": [
    "archive-mission-river",
    "関連資料室の参考",
    "河川の観測センターの背景。流速や堆積量の実測資料ではない。"
  ],
  "sim-dissolve": ["tool-lab-mass","関連器具の参考","物のとけ方で使う電子てんびんの参考。食塩やミョウバンのとける量は操作画面で確認する。"],
  "sim-crystal-cooling": ["tool-lab-mass","関連器具の参考","質量を量る器具の参考。冷却後の結晶の量・形を示す画像ではない。"],
  "sim-crystal-evaporation": ["tool-lab-mass","関連器具の参考","質量を量る器具の参考。蒸発や結晶化の観察結果を示す画像ではない。"],
  "sim-weather-record": [
    "archive-mission-river",
    "関連資料室の参考",
    "架空の観測センター。画像内のモニターは今回の気象記録ではない。"
  ]
},cases={
  "cross-greenhouse": [
    "tool-lab-germination",
    "関連観察の参考",
    "種子の観察イメージ。今回の研究室そのものの画像ではない。"
  ],
  "cross-river": [
    "archive-mission-river",
    "関連資料室の参考",
    "架空の河川観測センター。今回の事件の観察データとは区別する。"
  ],
  "cross-museum": [
    "archive-mission-fossil",
    "関連資料室の参考",
    "標本資料室の背景。今回の鉄・アルミニウム試料の画像ではない。"
  ],
  "cross-signal": [
    "archive-mission-liquid",
    "関連資料室の参考",
    "科学資料室の背景。今回の回路・電磁石・音の装置そのものではない。"
  ],
  "cross-crystal": ["archive-mission-liquid","関連資料室の参考","水溶液の架空資料室。結晶の量や形は今回の実験結果ではない。"],
  "cross-heat": ["archive-mission-liquid","関連資料室の参考","理科実験の資料室イメージ。熱の伝わり方や水滴は実験モデルで確認する。"],
  "cross-oxygen": ["archive-mission-liquid","関連資料室の参考","架空の科学資料室。人体や燃焼の実測資料ではない。"],
  "cross-light": ["archive-mission-moon","関連資料室の参考","架空の天体観測資料室。光線の経路や月の見え方は実験モデルで確認する。"],
  "cross-water-lab": ["archive-mission-river","関連資料室の参考","架空の河川観測センター。今回の物体・圧力・質量の測定結果ではない。"]
};
 function get(id){const dedicated=VisualAssets.get("sim",id)||VisualAssets.get("cross",id);if(dedicated)return {...dedicated,dedicated:true};const item=labs[id]||cases[id];if(!item||typeof CollectionArt==="undefined")return null;const [sourceId,label,note]=item,asset=CollectionArt.get(sourceId);return asset?{...asset,sourceId,label,note}:null;}
 function imageTag(a,decorative=false){const e=Views.esc;return '<img src="'+e(a.path)+'" width="'+a.width+'" height="'+a.height+'" alt="'+(decorative?"":e(a.alt))+'" loading="lazy" decoding="async" onerror="this.hidden=true">';}
 function card(id){const a=get(id),e=Views.esc;return a?'<span class="research-art-card" data-art-preview="true">'+imageTag(a,true)+'<small>'+e(a.label)+'</small></span>':"";}
 function figure(id){const a=get(id),e=Views.esc;return a?'<figure class="research-art-figure"><div class="research-art-photo">'+imageTag(a)+'</div><figcaption><strong>'+e(a.label)+(a.dedicated?' ・ 専用生成画像':' ・ 既存の生成画像')+'</strong><span>'+e(a.note)+'</span><button type="button" class="home-btn" data-action="art-open" data-id="'+e(a.sourceId)+'">画像を大きく見る</button></figcaption></figure>':"";}
 function disclosure(id,open=false){return get(id)?'<details class="sim-disclosure research-art-disclosure" data-sim-disclosure="referenceArt"'+(open?" open":"")+'><summary>参考画像・器具を見る</summary>'+figure(id)+'</details>':"";}
 function coverage(){return {labs:Simulations.definitions.filter(m=>get(m.id)).length,cases:CrossMissions.definitions.filter(m=>get(m.id)).length};}
 return {get,card,figure,disclosure,imageTag,coverage};
})();
