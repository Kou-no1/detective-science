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
 function getLegacy(id){if(typeof id!=="string")return null;if(Object.hasOwn(assets,id))return {...assets[id],kind:"instrument",sourceId:id,caption:caption.instrument};if(Object.hasOwn(aliases,id)){const ref=aliases[id];return {...assets[ref],kind:"reference",sourceId:ref,caption:caption.reference};}const field=relatedField(id);if(field){const a=FieldArt.get(field);return {...a,kind:"field-reference",sourceId:field,caption:caption.fieldReference};}if(id.startsWith("archive-")&&typeof FieldArt!=="undefined"){const ref=id.slice(8),a=FieldArt.scenes[ref];if(a)return {...a,kind:"archive",sourceId:id,caption:caption.archive};}return null;}

 function atlasRefs(id,links=atlasLinks){return typeof id==="string"&&Object.hasOwn(links,id)&&Array.isArray(links[id])?links[id]:[];}
 function atlasEntry(ref,extra=atlasAssets){
  const a=typeof ref==="string"&&Object.hasOwn(extra,ref)?extra[ref]:null;
  return atlasMetadataOK(ref,a)?{...a,sourceId:"atlas-"+ref,caption:"GPT Images制作・"+a.caption}:null;
 }
 function atlasOverview(id,extra=atlasAssets,links=atlasLinks){
  for(const ref of atlasRefs(id,links)){const a=atlasEntry(ref,extra);if(a?.kind==="overview")return a;}
  return null;
 }
 // Preserve existing primary images. The first overview is a new card's cover.
 function get(id){return getLegacy(id)||atlasOverview(id);}
 function atlasStats(cards){
  return {assets:Object.keys(atlasAssets).length,cards:cards.filter(c=>atlasRefs(c.id).some(ref=>atlasEntry(ref))).length,newlyIllustrated:cards.filter(c=>!getLegacy(c.id)&&!!get(c.id)).length,multiSource:cards.filter(c=>gallery(c.id).length>1).length,missing:cards.filter(c=>!get(c.id)).length};
 }

 function validate(cards){const errors=[],map=new Map(cards.map(x=>[x.id,x]));for(const [id,a] of Object.entries(assets)){if(map.get(id)?.kind!=="instrument"||!/^\.\/assets\/collection\/tool-[a-z0-9-]+\.webp\?v=[a-f0-9]{12}$/.test(a.path)||!a.path.endsWith(a.gitSha.slice(0,12))||a.width!==768||a.height!==512||!a.alt||!a.genId)errors.push(id);}for(const [id,ref] of Object.entries(aliases))if(map.get(id)?.kind!=="knowledge"||!Object.hasOwn(assets,ref))errors.push(id);for(const [id,ref] of Object.entries(fieldRefs))if(map.get(id)?.kind!=="knowledge"||typeof FieldArt==="undefined"||!FieldArt.get(ref))errors.push(id);return errors;}
 function preview(id,variant="card"){const a=get(id);if(!a)return "";const e=Views.esc;const pic=`<img src="${e(a.path)}" width="${a.width}" height="${a.height}" alt="${e(a.alt)}" loading="lazy" decoding="async" data-art-image="true">`;if(variant==="card")return `<span class="art-preview collection-image" data-art-preview="true">${pic}<span class="art-caption">${e(a.caption)}</span></span>`;return `<figure class="art-preview art-preview-detail" data-art-preview="true">${pic}<figcaption>${e(a.caption)}。測定値・実際の操作は本文の記録で確認する。</figcaption><button type="button" class="home-btn art-enlarge" data-action="art-open" data-id="${e(id)}">${gallery(id).length>1?"画像資料を切り替えて観察する":observation(id).length?"画像・部位を観察する":"画像を大きく見る"}</button></figure>`;}
 function coverageFor(cards,resolve){const illustrated=cards.filter(c=>resolve(c.id));return {total:cards.length,illustrated:illustrated.length,dedicated:illustrated.filter(c=>c.kind==="instrument").length,references:illustrated.filter(c=>["reference","field-reference"].includes(resolve(c.id).kind)).length,fieldReferences:illustrated.filter(c=>resolve(c.id).kind==="field-reference").length,archives:illustrated.filter(c=>resolve(c.id).kind==="archive").length};}
 function coverage(cards){return coverageFor(cards,get);}
 function legacyCoverage(cards){return coverageFor(cards,getLegacy);}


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
  return /^[a-z0-9-]+$/.test(id)&&!!a&&Object.hasOwn(atlasKinds,a.kind)&&typeof a.label==="string"&&!!a.label.trim()&&typeof a.alt==="string"&&!!a.alt.trim()&&typeof a.caption==="string"&&!!a.caption.trim()&&typeof a.gitSha==="string"&&/^[a-f0-9]{40}$/.test(a.gitSha)&&a.path==="./assets/atlas/"+id+".webp?v="+a.gitSha.slice(0,12)&&typeof a.sha256==="string"&&/^[a-f0-9]{64}$/.test(a.sha256)&&Number.isSafeInteger(a.bytes)&&a.bytes>0&&Number.isSafeInteger(a.width)&&Number.isSafeInteger(a.height)&&a.width>0&&a.height>0&&typeof a.genId==="string"&&!!a.genId.trim()&&a.review==="reviewed"&&a.origin==="gpt-images"&&validAtlasPoints(a.points);
 }

 function validAtlasPoints(points){
  if(points===undefined)return true;
  if(!Array.isArray(points)||!points.length||points.length>12)return false;
  const used=new Set();
  for(const p of points){
   if(!Array.isArray(p)||p.length!==4)return false;
   const [key,label,rect,explain]=p;
   if(typeof key!=="string"||!/^[a-z][a-z0-9-]{0,31}$/.test(key)||["all","zoom150","zoom200"].includes(key)||used.has(key)||typeof label!=="string"||!label.trim()||typeof explain!=="string"||!explain.trim()||!cropStyle(rect))return false;
   used.add(key);
  }
  return true;
 }

 function validateGallery(cards,extra=atlasAssets,links=atlasLinks){
  const errors=[],cardIds=new Set(cards.map(x=>x.id)),used=new Set();
  for(const [id,refs] of Object.entries(galleryRelations)){
   if(!cardIds.has(id))errors.push("gallery card "+id);
   for(const [kind,ref] of refs)if(kind==="field"?!FieldArt.get(ref):!cardIds.has(ref))errors.push("gallery relation "+id+":"+ref);
  }
  for(const [id,a] of Object.entries(extra))if(!atlasMetadataOK(id,a))errors.push("atlas asset "+id);
  for(const [id,refs] of Object.entries(links)){
   if(!cardIds.has(id)||!Array.isArray(refs)||!refs.length||new Set(refs).size!==refs.length||(!getLegacy(id)&&!atlasOverview(id,extra,links))){errors.push("atlas link "+id);continue;}
   for(const ref of refs){if(!Object.hasOwn(extra,ref))errors.push("atlas missing "+ref);else used.add(ref);}
  }
  for(const id of Object.keys(extra))if(!used.has(id))errors.push("unlinked atlas asset "+id);
  return errors;
 }
 function gallery(id){
  const primary=get(id);if(!primary)return [];
  const entries=[{key:"primary",label:primary.sourceId.startsWith("atlas-")?atlasKinds[primary.kind]+"： "+primary.label:primary.kind==="archive"||primary.kind==="field-reference"?"現場イメージ":"器具イメージ",art:primary}],paths=new Set([primary.path]);
  function append(key,label,art){if(art&&!paths.has(art.path)){entries.push({key,label,art});paths.add(art.path);}}
  for(const [kind,ref] of (Object.hasOwn(galleryRelations,id)?galleryRelations[id]:[])){
   if(kind==="field"){
    const a=FieldArt.get(ref);if(a)append("field-"+ref,"関連する現場イメージ",{...a,kind:"field-reference",sourceId:ref,caption:caption.fieldReference});
   }else if(Object.hasOwn(assets,ref)){
    append("instrument-"+ref,"関連する器具イメージ",{...assets[ref],kind:"reference",sourceId:ref,caption:caption.reference});
   }
  }
  for(const ref of atlasRefs(id)){
   const a=atlasEntry(ref);
   if(a)append(a.sourceId,atlasKinds[a.kind]+"： "+a.label,a);
  }
  return entries;
 }
 function galleryItem(id,source="primary"){const items=gallery(id);return items.find(x=>x.key===source)||items.find(x=>x.key==="primary"&&x.art.sourceId.startsWith("atlas-")&&x.art.sourceId===source)||null;}
 function galleryControls(id,source="primary"){
  const e=Views.esc,items=gallery(id);if(items.length<2)return "";
  return '<div class="art-view-controls art-source-controls"><span>画像資料を切り替える（'+items.length+'点）</span><div class="art-view-buttons" role="group" aria-label="画像資料">'+items.map(x=>'<button type="button" class="home-btn art-source-btn" data-action="art-source" data-id="'+e(x.key)+'" aria-pressed="'+(source===x.key)+'"><span>'+e(x.label)+'</span><small>'+x.art.width+' × '+x.art.height+' px</small></button>').join("")+'</div><p>全体図・細部図・内部構造図や関連現場は、学習用に制作した別資料。実測写真ではないよ。</p></div>';
 }

 // Coordinates are normalized crop rectangles on the inspected 768 x 512 image.
 // A source hash prevents a different image from inheriting obsolete coordinates.
 const sceneObservationSets={
  "field-magnet": {
    "sha": "6fa9632e295ff466186d9708727f161515ae031d",
    "points": [
      [
        "bar-magnet",
        "棒磁石",
        [
          0.012,
          0.48,
          0.23,
          0.24
        ],
        "磁石の両端付近には磁極がある。色の塗り分けは製品によって異なるので、極は表示や実験で確かめる。"
      ],
      [
        "horseshoe",
        "U字形磁石",
        [
          0.245,
          0.38,
          0.22,
          0.3
        ],
        "形が異なる磁石でも磁極がある。鉄などが引きつけられる様子を比べよう。磁石を口に入れない。"
      ],
      [
        "material-samples",
        "金属板の試料",
        [
          0.28,
          0.65,
          0.45,
          0.31
        ],
        "金属でも材質によって磁石への反応は異なる。色や光沢だけで材質を決めず、観察結果で比べる。"
      ]
    ]
  },
  "field-seed": {
    "sha": "7e8316ca32bd560fb9a251acf74aabffcbe96934",
    "points": [
      [
        "seed-tray",
        "種子の観察皿",
        [
          0.16,
          0.55,
          0.21,
          0.32
        ],
        "種子を観察する皿。発芽したかどうかを、実際に根が出た記録などで確かめよう。"
      ],
      [
        "sprout-tray",
        "芽が出た観察皿",
        [
          0.36,
          0.51,
          0.34,
          0.31
        ],
        "発芽の様子の参考イメージ。種子ごとに発芽する時期が異なることがあるので、同じ条件で複数の種子を観察する。"
      ],
      [
        "seedling-pots",
        "育った植物",
        [
          0.55,
          0.15,
          0.35,
          0.45
        ],
        "根や葉が育つ段階。発芽に必要な条件と、その後の植物の成長に関わる条件は区別しよう。"
      ]
    ]
  },
  "field-air-water": {
    "sha": "d557434e1756cbedf0d2361d0fa5aaaabb3e086f",
    "points": [
      [
        "syringe",
        "針のない注射器型器具",
        [
          0.052,
          0.46,
          0.39,
          0.4
        ],
        "閉じ込めた空気や水の体積の変化を比べる教材器具。押した力と体積を記録する。無理に力を加えない。"
      ],
      [
        "water-cup",
        "ビーカー",
        [
          0.44,
          0.28,
          0.16,
          0.42
        ],
        "液体を入れる容器。見た目だけでは正確な体積は分からない。実際の測定には適切な器具を使う。"
      ],
      [
        "water-tank",
        "水槽",
        [
          0.59,
          0.21,
          0.3,
          0.48
        ],
        "水の様子を観察する容器。画像の泡や水面は演出であり、圧力や測定結果を示していない。"
      ]
    ]
  },
  "field-lens": {
    "sha": "e4278e8e58f6626f606d470c19ff34e3453ef362",
    "points": [
      [
        "light-source",
        "光源",
        [
          0.09,
          0.17,
          0.19,
          0.46
        ],
        "光を出す部分。レンズの実験では光源、レンズ、スクリーンの位置を比べる。太陽を直接見たり、レンズで太陽光を集めたりしない。"
      ],
      [
        "convex-lens",
        "凸レンズ",
        [
          0.43,
          0.12,
          0.15,
          0.48
        ],
        "凸レンズは平行に入る光を集める働きがある。光源との距離によって実像のでき方が変わる。"
      ],
      [
        "screen",
        "スクリーン",
        [
          0.76,
          0.025,
          0.21,
          0.53
        ],
        "光を受ける面。光源が焦点距離より遠いとき、適切な位置で倒立した実像を映すことができる。画像の光点はモデルの測定結果ではない。"
      ]
    ]
  },
  "field-current": {
    "sha": "48b245fc4e3a27bbc5a22e3486d64abb73f9ca45",
    "points": [
      [
        "power-source",
        "電源装置",
        [
          0.018,
          0.28,
          0.29,
          0.42
        ],
        "実験回路に電圧を加える器具。先生の指示で教材用の電源を使い、端子同士を直接つながない。"
      ],
      [
        "meter",
        "針で示す計器",
        [
          0.35,
          0.3,
          0.19,
          0.4
        ],
        "電流計などには針で値を示すものがある。種類と単位を確認して読む。画像の目盛りや針は実測データではない。"
      ],
      [
        "coil",
        "コイル",
        [
          0.19,
          0.61,
          0.27,
          0.27
        ],
        "導線を巻いた部品。電流が流れると周囲に磁界ができる。電流の大きさや巻き数などによる違いを条件をそろえて調べる。"
      ]
    ]
  },
  "field-buoyancy": {
    "sha": "c069a8abba19a18eb31189a1e04994df58538f26",
    "points": [
      [
        "tank",
        "水槽",
        [
          0.275,
          0.05,
          0.5,
          0.62
        ],
        "水中で物体に働く浮力を調べる場面。浮力は押しのけた水の重さに等しい。画像だけでは体積や浮力を測れない。"
      ],
      [
        "spring-scale",
        "ばねばかり",
        [
          0.795,
          0,
          0.1,
          0.58
        ],
        "力を測る器具のイメージ。空気中と水中で同じ物体をつるしたときの値を比べる。単位と実際の目盛りを確認する。"
      ],
      [
        "samples",
        "材質や形の異なる試料",
        [
          0.12,
          0.59,
          0.51,
          0.34
        ],
        "物体の質量と体積、水に沈んだ部分などを区別して考える。形や材質の見た目だけでは浮くか沈むか断定できない。"
      ]
    ]
  },
  "mission-liquid": {
    "sha": "910c61fbee3433784570fbb4d1a33ba697d5ce4f",
    "points": [
      [
        "test-tubes",
        "試験管と器具",
        [
          0.08,
          0.53,
          0.24,
          0.27
        ],
        "少量の試料の観察に用いる器具。正体の分からない液体は触らず、薬品は先生の指示で扱う。"
      ],
      [
        "observation-record",
        "観察記録用紙",
        [
          0.44,
          0.68,
          0.19,
          0.18
        ],
        "実験の条件と結果を記録する資料。空欄のイメージなので、画像の紙から実測値は読めない。"
      ],
      [
        "scale",
        "電子てんびん",
        [
          0.77,
          0.49,
          0.22,
          0.35
        ],
        "質量を測る器具。測定前後の条件と単位をそろえて比べる。表示部は空欄の参考画像。"
      ]
    ]
  },
  "mission-pond": {
    "sha": "62de68126c6b2ee41b0e74a8429f77c80443de0b",
    "points": [
      [
        "microscope",
        "観察用顕微鏡",
        [
          0.16,
          0.41,
          0.2,
          0.37
        ],
        "肉眼では見えにくいものを拡大して観察する器具。器種によって観察できる対象や倍率が違う。"
      ],
      [
        "water-samples",
        "採水容器",
        [
          0.45,
          0.63,
          0.25,
          0.2
        ],
        "水を採取したときは、場所や時刻などの条件を記録する。水辺の観察は安全な場所で大人と行う。"
      ],
      [
        "aquarium",
        "水槽の生き物の環境",
        [
          0.69,
          0.49,
          0.3,
          0.34
        ],
        "水草などが見える環境の参考イメージ。生き物と周囲の環境との関係を、実際の観察記録から考えよう。"
      ]
    ]
  },
  "mission-river": {
    "sha": "9ac4165e407c3a31dbf7aeef088e028908fbdf42",
    "points": [
      [
        "river",
        "川の流れ",
        [
          0.055,
          0.27,
          0.39,
          0.34
        ],
        "川の場所によって流れ方や地形が異なる。増水時は川に近づかず、写真や公的な観測記録から調べる。"
      ],
      [
        "map",
        "地図の画面",
        [
          0.45,
          0.39,
          0.33,
          0.33
        ],
        "川の曲がり方や地形を考えるための地図イメージ。実際の位置や縮尺は信頼できる地図で確かめる。"
      ],
      [
        "graph",
        "観測グラフの画面",
        [
          0.76,
          0.47,
          0.23,
          0.29
        ],
        "時刻と水位などの変化をグラフで比べる。画像の波形や数値は演出で、実際の観測値ではない。"
      ]
    ]
  },
  "mission-fossil": {
    "sha": "17798707ec9dfdf275978e60aab9562db5cea4ba",
    "points": [
      [
        "ammonite",
        "アンモナイトの模型・標本イメージ",
        [
          0.028,
          0.37,
          0.25,
          0.31
        ],
        "化石は過去の生物や環境を知る手がかりになる。種類や地層の年代は、形だけでなく産出記録などと合わせて調べる。"
      ],
      [
        "rock",
        "岩石の試料",
        [
          0.28,
          0.48,
          0.3,
          0.21
        ],
        "岩石の粒や色、構成する鉱物などを観察する。見た目だけで種類や成因を断定しない。"
      ],
      [
        "layers",
        "地層の試料イメージ",
        [
          0.66,
          0.43,
          0.33,
          0.27
        ],
        "地層の重なり方を観察する参考イメージ。実際の地層の上下や年代は、現地の情報や化石などと合わせて考える。"
      ]
    ]
  },
  "mission-moon": {
    "sha": "c9a0bc144062b82b246f700690cc7c71cab376fe",
    "points": [
      [
        "telescope",
        "望遠鏡",
        [
          0.14,
          0.19,
          0.33,
          0.37
        ],
        "遠くの天体を観察する器具。月などの形や見え方を観察する。太陽を望遠鏡で見てはいけない。"
      ],
      [
        "moon",
        "月のイメージ",
        [
          0.65,
          0.065,
          0.14,
          0.17
        ],
        "月の明るく見える部分は太陽の光を受けた部分。実際の観察では日付、時刻、方位、見え方を記録する。"
      ],
      [
        "globe",
        "地球儀",
        [
          0.625,
          0.48,
          0.2,
          0.36
        ],
        "地球の形を表した模型。天体の位置関係を考える手がかりになるが、この室内画像の模型配置は正確な縮尺や位置を示さない。"
      ]
    ]
  }
};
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
  const a=galleryItem(id,source)?.art;if(!a)return [];
  if(a.sourceId.startsWith("atlas-"))return validAtlasPoints(a.points)?(a.points||[]):[];
  const key=a.kind==="archive"?a.sourceId.slice(8):a.sourceId;
  const set=Object.hasOwn(observationSets,key)?observationSets[key]:Object.hasOwn(sceneObservationSets,key)?sceneObservationSets[key]:null;
  return set&&a.gitSha===set.sha?set.points:[];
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
 return {assets,aliases,fieldRefs,relatedField,get,getLegacy,validate,preview,coverage,legacyCoverage,atlasStats,validAtlasPoints,observation,observationControls,observationView,cropStyle,gallery,galleryItem,galleryControls,atlasAssets,atlasLinks,atlasMetadataOK,validateGallery};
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
