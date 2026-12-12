const CrossMissions=(function(){
 const definitions=[
  {
    "id": "cross-greenhouse",
    "title": "植物研究室の発芽・成長の謎",
    "grade": "小5・6",
    "tag": "生き物",
    "icon": "🌱",
    "brief": "架空の植物研究室で、水を与えなかった種子は根が出ず、光を遮った苗は葉が黄色っぽかった。発芽と成長を区別し、光の働きも調べよう。",
    "stages": [
      {
        "id": "seed",
        "title": "種子の発芽",
        "model": "sim-germination",
        "rows": [
          {
            "moisture": 0,
            "oxygen": 1,
            "warmth": 1,
            "light": 1,
            "fertilizer": 0
          },
          {
            "moisture": 1,
            "oxygen": 1,
            "warmth": 1,
            "light": 1,
            "fertilizer": 0
          }
        ],
        "prompt": "水以外をそろえ、観察後の種子を記録する。",
        "question": "この比較から何が言える？",
        "options": [
          "水以外の必要条件もすべて証明できる。",
          "空気・温度などをそろえたこの条件では、水を与えた種子に根が出た。",
          "光だけが発芽を決めた。"
        ],
        "correct": 1,
        "explain": "水だけを変えた比較。発芽には適した温度と空気も必要だが、この2件は水の影響を調べたもの。"
      },
      {
        "id": "seedling",
        "title": "苗の成長",
        "model": "sim-growth",
        "rows": [
          {
            "light": 0,
            "fertilizer": 1
          },
          {
            "light": 1,
            "fertilizer": 1
          }
        ],
        "prompt": "肥料を与える条件をそろえ、光の有無を比べる。",
        "question": "苗の違いを説明するには？",
        "options": [
          "この例では光の有無が成長の様子に関係する。",
          "光を遮っても葉は必ず同じ色になる。",
          "肥料の量を変えた実験である。"
        ],
        "correct": 0,
        "explain": "肥料をそろえた対照比較なので、光の有無による違いを調べている。"
      },
      {
        "id": "starch",
        "title": "葉の養分",
        "model": "sim-leaf-starch",
        "rows": [
          {
            "leafLight": 0,
            "leafPart": 0
          },
          {
            "leafLight": 1,
            "leafPart": 0
          }
        ],
        "prompt": "緑色の部分をそろえ、光の有無を比べる。",
        "question": "証拠に合う説明は？",
        "options": [
          "ヨウ素液が光合成を起こした。",
          "でんぷんの検出は光合成速度を直接測った結果だ。",
          "光を当てた緑色部分からでんぷんが検出された。"
        ],
        "correct": 2,
        "explain": "でんぷんの検出は光合成を考える証拠の一つ。速度そのものではない。"
      }
    ],
    "finalQuestion": "研究室への報告として適切なのは？",
    "options": [
      "発芽と成長を分けず、肥料だけを増やす。",
      "発芽には水などの必要条件をそろえ、成長には光などの条件を考える。葉の反応は光合成を考える証拠になる。",
      "すべての植物は光がないと発芽しない。"
    ],
    "correct": 1,
    "explain": "発芽・成長・葉のでんぷんという3つの証拠を関連付けた。実際の植物には他の条件も関係する。"
  },
  {
    "id": "cross-river",
    "title": "川の砂とれきはどこへ行った？",
    "grade": "小5・6",
    "tag": "地球と宇宙",
    "icon": "🌊",
    "brief": "架空の河川調査で、流れが強くなった区間のれきが移動し、下流には砂と泥の層が見つかった。天気・粒の移動・堆積を調べよう。",
    "stages": [
      {
        "id": "sky",
        "title": "気象資料",
        "model": "sim-weather-record",
        "rows": [
          {
            "weatherDay": 1,
            "weatherHour": 12
          },
          {
            "weatherDay": 2,
            "weatherHour": 12
          }
        ],
        "prompt": "日Bと日Cの12時を比較する。",
        "question": "同じ雲量10の記録から何が分かる？",
        "options": [
          "雲量だけから降水の有無は決められない。",
          "雲量10なら必ず降水がある。",
          "同じ日の朝と夜だ。"
        ],
        "correct": 0,
        "explain": "観察時刻と雲量が同じでも降水の有無は異なる。架空の資料であり、本当の川の増水の原因を証明するものではない。"
      },
      {
        "id": "gravel",
        "title": "粒の移動",
        "model": "sim-river-process",
        "rows": [
          {
            "riverFlow": 0,
            "riverGrain": 1,
            "riverSite": 0
          },
          {
            "riverFlow": 1,
            "riverGrain": 1,
            "riverSite": 0
          }
        ],
        "prompt": "小さなれきと流れ始めの場所をそろえ、流れの強さを変える。",
        "question": "この模式例では？",
        "options": [
          "どんな流れでもれきは同じように動く。",
          "弱い流れで必ずれきが浮かぶ。",
          "強い流れではれきが底から離れる。"
        ],
        "correct": 2,
        "explain": "流れの強さが粒の動きに関係する例。粒の形・密度・底面なども関係する。"
      },
      {
        "id": "layers",
        "title": "堆積の繰り返し",
        "model": "sim-strata",
        "rows": [
          {
            "sedimentMix": 0,
            "depositEvents": 1
          },
          {
            "sedimentMix": 0,
            "depositEvents": 3
          }
        ],
        "prompt": "砂が多い条件で1回と3回の堆積を比べる。",
        "question": "層が増えた理由は？",
        "options": [
          "地層はどこでも1年で1枚できる。",
          "堆積を繰り返すと新しい堆積物が上に重なる例だから。",
          "新しい層は必ず下にできる。"
        ],
        "correct": 1,
        "explain": "変形や侵食のない単純な堆積モデル。現地の地層の年代はこれだけでは特定できない。"
      }
    ],
    "finalQuestion": "報告書ではどのように説明する？",
    "options": [
      "流れが強くなると粒が動く場合があり、弱まると堆積し得る。層は堆積の繰り返しの手掛かりになる。天気だけで現地の川の状態は断定できない。",
      "雲量が同じなら水量も堆積も必ず同じ。",
      "層の枚数から雨の日数が正確に分かる。"
    ],
    "correct": 0,
    "explain": "侵食・運搬・堆積と気象資料を関連付けた。現地の原因・量・年代には追加資料が必要。"
  },
  {
    "id": "cross-museum",
    "title": "科学博物館の正体不明の試料",
    "grade": "小3〜6",
    "tag": "物質と力",
    "icon": "⚖️",
    "brief": "架空の展示で同じ体積の鉄とアルミニウムの見本が取り違えられた。磁石と質量で区別し、てこの展示にも記録を追加しよう。",
    "stages": [
      {
        "id": "magnet",
        "title": "磁石への反応",
        "model": "sim-permanent-magnet",
        "rows": [
          {
            "pole": 0,
            "testPiece": 0
          },
          {
            "pole": 0,
            "testPiece": 1
          }
        ],
        "prompt": "N極をそろえ、鉄とアルミニウムを比較する。",
        "question": "この比較から何が言える？",
        "options": [
          "どちらも同じように強く引き付けられる。",
          "鉄は引き付けられ、アルミニウムには目立った動きがない。",
          "金属はすべて同じ反応をする。"
        ],
        "correct": 1,
        "explain": "普通の棒磁石での模式観察では2試料を区別できる。"
      },
      {
        "id": "mass",
        "title": "同じ体積の質量",
        "model": "sim-mass-volume",
        "rows": [
          {
            "massMaterial": 0,
            "sampleVolume": 10,
            "sampleShape": 0
          },
          {
            "massMaterial": 1,
            "sampleVolume": 10,
            "sampleShape": 0
          }
        ],
        "prompt": "10cm³・立方体をそろえて材質を比べる。",
        "question": "鉄の質量が大きい理由は？",
        "options": [
          "鉄の体積が大きいから。",
          "形だけが違うから。",
          "同じ体積で鉄の密度が大きいから。"
        ],
        "correct": 2,
        "explain": "モデルではアルミニウム27g、鉄78.7g。"
      },
      {
        "id": "lever",
        "title": "てこのつり合い",
        "model": "sim-lever",
        "rows": [
          {
            "mass": 100,
            "distance": 10
          },
          {
            "mass": 100,
            "distance": 20
          }
        ],
        "prompt": "右のおもり100gで距離10cmと20cmを比較する。",
        "question": "つり合いが変わった原因は？",
        "options": [
          "おもりの位置が変わり、重さと距離の積が変わった。",
          "おもりの質量を変えた。",
          "距離は関係ない。"
        ],
        "correct": 0,
        "explain": "左100g×20cmに対して右100g×20cmはつり合う。10cmでは積が小さい。"
      }
    ],
    "finalQuestion": "展示の説明をどう直す？",
    "options": [
      "磁石だけで未知の物質をすべて特定できる。",
      "同じ体積なら質量は同じ、てこは重さだけで決まる。",
      "指定された2試料は磁石への反応と質量で区別できる。てこのつり合いは重さと距離で考える。"
    ],
    "correct": 2,
    "explain": "材質の違いとてこの条件を別々の証拠で説明できた。未知の試料を一般に同定できるという意味ではない。"
  },
  {
    "id": "cross-signal",
    "title": "消えた光と音の展示装置",
    "grade": "小3〜6・中学発展",
    "tag": "電気と音",
    "icon": "💡",
    "brief": "架空の科学展示には豆電球、電磁石、音の3つの別々の学習装置がある。それぞれの観察結果を説明しよう。",
    "stages": [
      {
        "id": "light",
        "title": "豆電球の回路",
        "model": "sim-circuit",
        "rows": [
          {
            "battery": 1,
            "lamps": 1,
            "wire": 0,
            "switch": 1
          },
          {
            "battery": 1,
            "lamps": 1,
            "wire": 1,
            "switch": 1
          }
        ],
        "prompt": "電池1個・豆電球1個・スイッチ入で導線の接続を比較する。",
        "question": "点灯する条件は？",
        "options": [
          "スイッチを入れれば導線が外れていても点灯する。",
          "導線がつながり回路が閉じると点灯する。",
          "豆電球の個数を変えたため点灯する。"
        ],
        "correct": 1,
        "explain": "このモデルでは導線をつなぐことが条件の違い。回路が閉じて電流が流れる。"
      },
      {
        "id": "coil",
        "title": "電磁石の通電",
        "model": "sim-electromagnet",
        "rows": [
          {
            "turns": 100,
            "current": 0.2,
            "core": 1,
            "direction": 0,
            "switch": 0
          },
          {
            "turns": 100,
            "current": 0.2,
            "core": 1,
            "direction": 0,
            "switch": 1
          }
        ],
        "prompt": "100回・0.2A・鉄心あり・向きAで入切を比較する。",
        "question": "コイルがつくる磁界は？",
        "options": [
          "通電すると生じ、切るとコイルがつくる磁界はなくなる。",
          "通電に関係なく必ず同じ。",
          "巻き数が変わった実験である。"
        ],
        "correct": 0,
        "explain": "同じコイルで通電の有無を比較。鉄心に残留磁化が残ることはある。"
      },
      {
        "id": "tone",
        "title": "音の高さ",
        "model": "sim-sound",
        "rows": [
          {
            "frequency": 100,
            "amplitude": 1
          },
          {
            "frequency": 400,
            "amplitude": 1
          }
        ],
        "prompt": "振幅1倍をそろえ100Hzと400Hzを比べる。",
        "question": "音の高さに関係するのは？",
        "options": [
          "変えたのは振幅だけ。",
          "周波数が大きいほど周期が長くなる。",
          "周波数が大きい波は周期が短く、高い音に対応する。"
        ],
        "correct": 2,
        "explain": "周期は周波数の逆数。振幅はそろえてある。"
      }
    ],
    "finalQuestion": "3つの装置の記録をまとめると？",
    "options": [
      "音の高さが変わると別の回路も必ず点灯する。",
      "点灯は回路の接続、電磁石の磁界は通電、音の高さは周波数という別々の条件で説明できる。",
      "全装置の変化は振幅だけで決まる。"
    ],
    "correct": 1,
    "explain": "現象ごとに条件を区別した。実物の電源や装置の修理方法ではない。"
  }
];
 const get=id=>definitions.find(m=>m.id===id)||null,key=id=>"scidet_cross_v1:"+id,signature=m=>JSON.stringify(m),stage=(m,id)=>m.stages.find(x=>x.id===id)||null;
 const create=m=>({mission:m,collected:new Set(),solved:new Set(),choice:null,finalChoice:null,done:false,locked:false,message:""});
 function ready(storage,st){const model=Simulations.get(st.model);if(!model||!st.rows.every(p=>Simulations.valid(model,p)))return false;const data=Simulations.load(storage,model.id),seen=new Set(data.records.map(p=>Simulations.keyOf(model,p)));return st.rows.every(p=>seen.has(Simulations.keyOf(model,p)));}
 function load(storage,id){const m=get(id);if(!m)return null;const s=create(m);try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version!==1||d.signature!==signature(m)){s.locked=true;s.message="別の版の捜査記録を保護しています。";return s;}const ids=new Set(m.stages.map(st=>st.id));s.collected=new Set(Array.isArray(d.collected)?d.collected.filter(id=>ids.has(id)):[]);s.solved=new Set(Array.isArray(d.solved)?d.solved.filter(id=>s.collected.has(id)):[]);s.done=d.done===true&&s.solved.size===ids.size;return s;}catch{s.locked=true;s.message="捜査記録を読み込めないため元の記録を保護します。";return s;}}
 function save(storage,s){if(s.locked)return false;try{const previous=load(storage,s.mission.id);if(!previous||previous.locked){s.locked=true;return false;}for(const id of previous.collected)s.collected.add(id);for(const id of previous.solved)s.solved.add(id);s.done=s.done||previous.done;storage.setItem(key(s.mission.id),JSON.stringify({version:1,signature:signature(s.mission),collected:[...s.collected],solved:[...s.solved],done:s.done}));return true;}catch{return false;}}
 function collect(s,storage,id){const st=stage(s.mission,id);if(s.locked||s.done||!st||s.collected.has(id))return false;if(!ready(storage,st)){s.message="指定された2つの観察記録を実験ラボで集めよう。";return false;}s.collected.add(id);s.message="証拠を登録したよ。次は証拠の意味を考えよう。";return true;}
 function infer(s,id,index){const st=stage(s.mission,id);if(s.locked||s.done||!st||!s.collected.has(id)||s.solved.has(id)||!Number.isInteger(index)||!st.options[index])return false;s.choice={id,index};if(index!==st.correct){s.message="条件と結果をもう一度比べてみよう。";return false;}s.solved.add(id);s.choice=null;s.message="証拠の意味を説明できた！";return true;}
 function finish(s,index){if(s.locked||s.done||!Number.isInteger(index)||!s.mission.options[index])return false;if(s.solved.size!==s.mission.stages.length){s.message="3つの証拠を集め、意味を説明してから報告しよう。";return false;}s.finalChoice=index;if(index!==s.mission.correct){s.message="3つの調査結果に合う報告を考え直そう。";return false;}s.done=true;s.message="総合捜査報告を受理しました！";return true;}
 function validate(){const issues=[],ids=new Set();for(const m of definitions){if(ids.has(m.id))issues.push(m.id+" duplicate");ids.add(m.id);if(!m.options[m.correct]||m.stages.length!==3)issues.push(m.id+" schema");const stages=new Set();for(const st of m.stages){const model=Simulations.get(st.model);if(stages.has(st.id)||!model||!st.options[st.correct]||st.rows.length!==2||!st.rows.every(p=>Simulations.valid(model,p))||model.params.filter(([k])=>st.rows[0][k]!==st.rows[1][k]).length!==1)issues.push(m.id+"/"+st.id+" invalid");stages.add(st.id);}}return issues;}
 return {definitions,get,key,stage,create,ready,load,save,collect,infer,finish,validate};
})();
