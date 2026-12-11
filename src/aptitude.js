// Original, fictional-data inquiry exercises. Written work is self-reviewed, not automatically graded.
const Aptitude=(function(){
 const lessons=[
  {
    "id": "apt-seed",
    "grade": 5,
    "unit": "g5_02",
    "title": "発芽率の違いを説明せよ",
    "intro": "同じ種類の種を各10個用い、3日後の発芽数を調べた架空の実験記録。空気の条件はすべて同じである。",
    "headers": [
      "実験",
      "水",
      "温度",
      "発芽数（個）"
    ],
    "rows": [
      [
        "A",
        "あり",
        "25℃",
        8
      ],
      [
        "B",
        "なし",
        "25℃",
        0
      ],
      [
        "C",
        "あり",
        "10℃",
        2
      ]
    ],
    "graph": {
      "col": 3,
      "max": 10,
      "unit": "個",
      "title": "3日後に発芽した数"
    },
    "read": {
      "q": "水の有無だけが異なる実験の組み合わせは？",
      "options": [
        "AとC",
        "BとC",
        "AとB"
      ],
      "answer": 2,
      "why": "AとBは温度・種の種類・個数・期間・空気の条件が同じで、水だけが異なる。"
    },
    "plan": {
      "q": "水を与えた場合の温度の影響をさらに調べる計画は？",
      "options": [
        "同じ種類の種・水・空気・期間をそろえ、温度だけを変える。",
        "温度と水の量を同時に変える。",
        "発芽した種だけを選び、温度も期間も変える。"
      ],
      "answer": 0,
      "why": "原因を一つに絞るには調べたい条件だけを変える。"
    },
    "write": {
      "q": "AとBの数値を使って、水と発芽の関係を説明し、Cから考えられることも書こう。",
      "sample": "Aは8個、Bは0個発芽した。温度などをそろえて水だけを変えたので、この記録では水が発芽に必要と考えられる。AとCでは水があり、温度が異なると発芽数が8個と2個だったため、温度も発芽の進み方に関係すると考えられる。",
      "rubric": [
        "AとBの発芽数（8個・0個）を示した。",
        "水以外の条件をそろえた比較だと説明した。",
        "AとCの比較から温度の影響を述べ、記録以上の断定をしなかった。"
      ]
    }
  },
  {
    "id": "apt-solubility",
    "grade": 5,
    "unit": "g5_07",
    "title": "とけ残りの正体を調べろ",
    "intro": "架空の物質Xを十分に時間をかけて水にとかしたモデル。水温と水の量ごとに、とける最大の質量を記録した。物質Xは実在の特定の薬品ではない。",
    "headers": [
      "実験",
      "水の質量（g）",
      "水温（℃）",
      "最大質量（g）"
    ],
    "rows": [
      [
        "A",
        100,
        20,
        20
      ],
      [
        "B",
        200,
        20,
        40
      ],
      [
        "C",
        100,
        40,
        35
      ]
    ],
    "graph": {
      "col": 3,
      "max": 40,
      "unit": "g",
      "title": "物質Xがとける最大質量"
    },
    "read": {
      "q": "20℃の水100gに物質Xを30g加えたとき、最大量までとけると何g残る？",
      "options": [
        "10g",
        "20g",
        "30g"
      ],
      "answer": 0,
      "why": "実験Aから最大20g。30−20＝10gがとけ残る。"
    },
    "plan": {
      "q": "温度だけの影響を確かめる比較と、追加実験の計画は？",
      "options": [
        "AとBを比べ、水の量も温度も変える。",
        "AとCを比べ、水を100gにそろえて別の温度でも最大量を調べる。",
        "BとCを比べ、水の量も温度も異なるままにする。"
      ],
      "answer": 1,
      "why": "AとCは水の質量が同じで温度だけ異なる。"
    },
    "write": {
      "q": "実験Aのとけ残りをなくす方法を、BとCの資料を使って二つ提案しよう。",
      "sample": "Aの最大量は20gなので30g加えると10g残る。水を200gに増やすとBでは最大40gとけ、また水100gのまま40℃にするとCでは最大35gとけるので、このモデルではどちらの方法でも30gが全部とける。",
      "rubric": [
        "Aの20gと加えた30gの差を説明した。",
        "Bの40gを根拠に水を増やす方法を説明した。",
        "Cの35gを根拠に温度を変える方法を説明した。"
      ]
    }
  },
  {
    "id": "apt-river",
    "grade": 5,
    "unit": "g5_06",
    "title": "土の流出を減らす計画を立てろ",
    "intro": "同じ種類・量の土、同じ傾き、同じ水量で作った模型を使い、地表の状態による土の流出を調べた架空の記録。",
    "headers": [
      "模型",
      "地表の状態",
      "流出した土（g）"
    ],
    "rows": [
      [
        "A",
        "裸の土",
        12
      ],
      [
        "B",
        "半分を草で覆う",
        7
      ],
      [
        "C",
        "全部を草で覆う",
        3
      ]
    ],
    "graph": {
      "col": 2,
      "max": 15,
      "unit": "g",
      "title": "流れ出た土の質量"
    },
    "read": {
      "q": "AとCでは流れ出た土の量に何gの差がある？",
      "options": [
        "3g",
        "7g",
        "9g"
      ],
      "answer": 2,
      "why": "12−3＝9g。"
    },
    "plan": {
      "q": "今度は傾きの影響を確かめたい。どの実験計画が適切？",
      "options": [
        "地表の状態と傾きを同時に変える。",
        "地表・水量・土をそろえ、傾きだけを変える。",
        "流れ出た土の質量を量らず見た目だけで決める。"
      ],
      "answer": 1,
      "why": "傾き以外をそろえ、同じ方法で土の質量を測る。"
    },
    "write": {
      "q": "模型の結果から土の流出を減らす工夫を提案し、実際の土地で追加して確かめたい条件を一つ書こう。",
      "sample": "Aでは12g、Cでは3gが流れ出たので、同じ模型条件では草で覆うと流出量が少なかった。地表を草などで覆う工夫を提案する。実際の土地では雨量も影響するため、地表と傾きをそろえて水量を変えた模型で追加確認したい。",
      "rubric": [
        "12gと3gなど具体的な数値を比較した。",
        "模型の結果を根拠に被覆する工夫を提案した。",
        "水量・傾きなど追加で確かめる条件を一つ挙げた。"
      ]
    }
  },
  {
    "id": "apt-lever",
    "grade": 6,
    "unit": "g6_08",
    "title": "展示用てこをつり合わせろ",
    "intro": "左側に100gのおもりを支点から10cmの位置につるす。棒の重さと摩擦を無視した水平な理想てこについて右側の条件を比べるモデル。",
    "headers": [
      "案",
      "右のおもり（g）",
      "支点からの距離（cm）",
      "右の質量×距離（g・cm）"
    ],
    "rows": [
      [
        "A",
        50,
        20,
        1000
      ],
      [
        "B",
        100,
        5,
        500
      ],
      [
        "C",
        200,
        10,
        2000
      ]
    ],
    "graph": {
      "col": 3,
      "max": 2000,
      "unit": "g・cm",
      "title": "右の質量×距離（同じ重力の下で比較）"
    },
    "read": {
      "q": "つり合う案は？",
      "options": [
        "A",
        "B",
        "C"
      ],
      "answer": 0,
      "why": "左は100×10＝1000、右の積が1000のAがつり合う。"
    },
    "plan": {
      "q": "右のおもりの重さだけの影響を確かめるには？",
      "options": [
        "右のおもりと距離を両方変える。",
        "左の条件を変えながら右も変える。",
        "左を固定し、右の距離も同じにして右のおもりだけ変える。"
      ],
      "answer": 2,
      "why": "調べたい右のおもりの重さだけを変える。"
    },
    "write": {
      "q": "右側に25gのおもりを使う場合、支点から何cmの位置でつり合うか。計算と理由を書こう。",
      "sample": "左の質量×距離は100×10＝1000g・cm。右も同じ積にする必要があるので、1000÷25＝40cm。モデルでは右のおもりを支点から40cmにつるすとつり合う。実際にその位置が取れる器具かどうかも確認する。",
      "rubric": [
        "左の積1000g・cmを求めた。",
        "左右の積が等しいという関係を使った。",
        "1000÷25＝40cmと理由を説明した。"
      ]
    }
  },
  {
    "id": "apt-oxygen",
    "grade": 6,
    "unit": "g6_03",
    "title": "水草の酸素記録を読み解け",
    "intro": "同じ種類・量の水草を用い、水温などをそろえた模型実験の架空記録。明るさと、水中の酸素濃度の30分後の値を比較する。",
    "headers": [
      "実験",
      "光の条件",
      "初め（mg/L）",
      "30分後（mg/L）"
    ],
    "rows": [
      [
        "A",
        "明るい",
        6,
        9
      ],
      [
        "B",
        "暗い",
        6,
        5
      ],
      [
        "C",
        "水草なし・明るい",
        6,
        6
      ]
    ],
    "graph": {
      "col": 3,
      "max": 10,
      "unit": "mg/L",
      "title": "30分後の酸素濃度（初めは全て6mg/L）"
    },
    "read": {
      "q": "水草がある条件で、明るさだけが違う実験は？",
      "options": [
        "AとC",
        "BとC",
        "AとB"
      ],
      "answer": 2,
      "why": "AとBでは同じ水草と初めの条件を用い、明るさだけが異なる。"
    },
    "plan": {
      "q": "明るさを変えたときの酸素濃度の変化をより確かめる方法は？",
      "options": [
        "水草・水温・初めの酸素濃度などをそろえ、明るさだけを変えて同じ時間後の値を測る。",
        "明るさと水温を同時に変える。",
        "初めの酸素濃度を量らず、時間も変える。"
      ],
      "answer": 0,
      "why": "比較条件をそろえ、初めと後の差を同じ方法で調べる。"
    },
    "write": {
      "q": "A、B、Cの値を使い、明るいところと暗いところの植物の働きを説明しよう。",
      "sample": "Aは6から9mg/Lに増え、Bは6から5mg/Lに減った。Cでは6mg/Lのままだった。この記録から、明るい場所では水草の光合成で生じる酸素が呼吸で使われる分を上回ったと考えられる。暗い条件でも水草は呼吸をする。",
      "rubric": [
        "A・Bの初めと後の数値の違いを説明した。",
        "水草なしのCも比較した。",
        "光合成と呼吸を区別し、酸素の差し引きの変化を説明した。"
      ]
    }
  },
  {
    "id": "apt-electric",
    "grade": 6,
    "unit": "g6_09",
    "title": "非常用の明かりを選び出せ",
    "intro": "同じ量の電気を蓄えた装置を使い、3種類の明かりの点灯時間と明るさを同じ方法で調べた架空の記録。明るさの数値は比較用の相対値。実際の家庭電源や防災機器の性能を表すものではない。",
    "headers": [
      "明かり",
      "明るさ（相対値）",
      "点灯時間（分）"
    ],
    "rows": [
      [
        "A",
        80,
        20
      ],
      [
        "B",
        55,
        40
      ],
      [
        "C",
        30,
        60
      ]
    ],
    "graph": {
      "col": 2,
      "max": 60,
      "unit": "分",
      "title": "点灯時間"
    },
    "read": {
      "q": "明るさ50以上、点灯時間30分以上の両方を満たす明かりは？",
      "options": [
        "A",
        "B",
        "C"
      ],
      "answer": 1,
      "why": "Aは時間不足、Cは明るさ不足。Bは55・40分で両方を満たす。"
    },
    "plan": {
      "q": "種類の違いと点灯時間の関係を確かめる比較では？",
      "options": [
        "蓄えた電気の量も種類も変える。",
        "明るさを目で見るだけで点灯時間は量らない。",
        "初めに蓄えた電気の量、測り方、周囲の条件をそろえ、明かりの種類を変える。"
      ],
      "answer": 2,
      "why": "比べたい種類以外の条件をそろえて測る。"
    },
    "write": {
      "q": "A・B・Cの数値を使ってBを選ぶ理由を説明し、実際に使う前に確認したいことを書こう。",
      "sample": "Aは明るさ80だが20分で時間の条件を満たさない。Cは60分だが明るさ30で条件を満たさない。Bは明るさ55、点灯時間40分なので両条件を満たす。実物を使うなら、時間がたっても必要な明るさを保てるか確認する。",
      "rubric": [
        "Bの55と40分が両条件を満たすと示した。",
        "AとCがそれぞれ満たさない条件を説明した。",
        "実際に確認したい安全性・明るさの持続などの条件を挙げた。"
      ]
    }
  },
{
  "id": "apt-advanced-pendulum",
  "grade": 5,
  "unit": "g5_10",
  "level": "advanced",
  "title": "時計のふりこを設計せよ",
  "intro": "小さい振れ幅のふりこの架空測定記録。10往復を同じ場所・方法で測った。展示の条件は10往復14.0〜14.5秒、おもり40g以下。",
  "materialTitle": "資料1｜おもり50gで長さを変える",
  "headers": [
    "長さ（cm）",
    "10往復（秒）"
  ],
  "rows": [
    [
      25,
      10
    ],
    [
      50,
      14.2
    ],
    [
      100,
      20.1
    ]
  ],
  "graph": {
    "col": 1,
    "max": 25,
    "unit": "秒",
    "title": "長さ別の時間"
  },
  "extraMaterials": [
    {
      "materialTitle": "資料2｜長さ50cmでおもりを変える",
      "headers": [
        "おもり（g）",
        "10往復（秒）"
      ],
      "rows": [
        [
          20,
          14.1
        ],
        [
          40,
          14.3
        ],
        [
          80,
          14.2
        ]
      ]
    }
  ],
  "read": {
    "q": "二条件を満たすことを資料で確認できる組み合わせは？",
    "options": [
      "25cm・20g",
      "50cm・20g",
      "50cm・80g"
    ],
    "answer": 1,
    "why": "資料1の50cmは14.2秒。資料2の20gは14.1秒で質量条件も満たす。25cm・20gは未測定。"
  },
  "plan": {
    "q": "25cmでもおもりの重さの影響が小さいか調べるには？",
    "options": [
      "長さとおもりを同時に変える。",
      "振れ幅を大きくし時間は測らない。",
      "長さ25cm・振れ幅・測り方をそろえ、おもりだけを変えて複数回測る。"
    ],
    "answer": 2,
    "why": "調べたい条件だけを変え、繰り返して測る。"
  },
  "write": {
    "q": "二資料の数値で選んだ理由を説明し、未確認の条件と追加実験を書こう。",
    "sample": "資料1の50cmでは14.2秒。資料2の50cm・20gは14.1秒で、時間と質量の両条件を満たす。25cmでおもりを変えた記録はないので、同じ傾向かは分からない。25cmでおもりだけを変えて複数回測る。",
    "rubric": [
      "50cm・14.2秒を示した。",
      "20g・14.1秒を使い二条件を確認した。",
      "未測定条件を断定しなかった。",
      "追加比較の条件を説明した。"
    ]
  }
},
{
  "id": "apt-advanced-magnet",
  "grade": 5,
  "unit": "g5_09",
  "level": "advanced",
  "title": "電磁石の回収装置を選べ",
  "intro": "教材用電磁石の架空記録。同じ鉄心・クリップ・測り方を用いる。目標は12個以上、電流0.4A以下。実物は先生の指示で扱い短絡や発熱に注意する。",
  "materialTitle": "資料1｜電流0.3Aで巻き数を変える",
  "headers": [
    "巻き数（回）",
    "クリップ（個）"
  ],
  "rows": [
    [
      50,
      5
    ],
    [
      100,
      9
    ],
    [
      150,
      13
    ]
  ],
  "graph": {
    "col": 1,
    "max": 15,
    "unit": "個",
    "title": "巻き数別のクリップ数"
  },
  "extraMaterials": [
    {
      "materialTitle": "資料2｜巻き数100回で電流を変える",
      "headers": [
        "電流（A）",
        "クリップ（個）"
      ],
      "rows": [
        [
          0.2,
          6
        ],
        [
          0.3,
          9
        ],
        [
          0.5,
          15
        ]
      ]
    }
  ],
  "read": {
    "q": "記録から二条件を満たす設定は？",
    "options": [
      "100回・0.5A",
      "100回・0.3A",
      "150回・0.3A"
    ],
    "answer": 2,
    "why": "150回・0.3Aで13個。0.5Aは電流条件を超え、100回・0.3Aは9個で不足。"
  },
  "plan": {
    "q": "150回でもっと小さい電流で12個以上引きつけるか調べるには？",
    "options": [
      "巻き数150回・鉄心・測り方などを固定し、安全な教材の範囲で電流だけ変える。",
      "巻き数と電流を同時に増やす。",
      "鉄心とクリップを同時に変え、電流は測らない。"
    ],
    "answer": 0,
    "why": "電流以外の条件をそろえて比べる。"
  },
  "write": {
    "q": "二資料の数値から選んだ根拠と、追加実験を説明しよう。",
    "sample": "資料1の150回・0.3Aは13個で、12個以上・0.4A以下を満たす。資料2の100回・0.5Aは15個だが電流条件を超える。150回で鉄心などをそろえ、より小さい電流だけを変えて調べる。",
    "rubric": [
      "13個・0.3Aを示した。",
      "15個・0.5Aと比べた。",
      "二条件を同時に考えた。",
      "電流だけを変える計画を書いた。"
    ]
  }
},
{
  "id": "apt-advanced-weather",
  "grade": 5,
  "unit": "g5_01",
  "level": "advanced",
  "title": "雲の移動と観測計画を推理せよ",
  "intro": "西から東へA・B・Cの順に30kmずつ離れているとする。同じ雨雲のまとまりを追った架空記録。位置はAを0kmとした東向きの距離。実際の天気予報・防災判断には使わない。",
  "materialTitle": "資料1｜雨雲の位置の時系列",
  "headers": [
    "時刻",
    "東向きの位置（km）"
  ],
  "rows": [
    [
      "9時",
      0
    ],
    [
      "10時",
      15
    ],
    [
      "11時",
      30
    ]
  ],
  "graph": {
    "type": "line",
    "col": 1,
    "max": 60,
    "unit": "km",
    "title": "雨雲の位置（等間隔の時刻）"
  },
  "extraMaterials": [
    {
      "materialTitle": "資料2｜10時30分の各地点",
      "headers": [
        "地点",
        "Aからの距離（km）",
        "降水"
      ],
      "rows": [
        [
          "A",
          0,
          "なし"
        ],
        [
          "B",
          30,
          "なし"
        ],
        [
          "C",
          60,
          "なし"
        ]
      ]
    }
  ],
  "read": {
    "q": "同じ速さ・向きで移動すると仮定した場合、雨雲がC付近に達する予測時刻は？",
    "options": [
      "12時",
      "13時",
      "15時"
    ],
    "answer": 1,
    "why": "1時間に15km。11時の30kmからCの60kmまであと30km、2時間なので13時。降水の確約ではない。"
  },
  "plan": {
    "q": "予測を確かめる追加観測は？",
    "options": [
      "Cで13時だけ観測する。",
      "観測地点を動かして同じ名前で記録する。",
      "12時以降も同じ地点・方法で雲の位置と降水を別々に記録する。"
    ],
    "answer": 2,
    "why": "時系列を延長し、雲の位置と降水を区別する。"
  },
  "write": {
    "q": "二資料と計算でC付近に達する時刻を予測し、外れる理由を一つ説明しよう。",
    "sample": "資料1で2時間に30km進むので15km/時。資料2でCは60km、11時の位置30kmからあと30kmだから2時間後の13時と予測する。雲の速さや向きが変わる可能性があり、必ず13時に雨が降るとはいえない。",
    "rubric": [
      "15km/時を求めた。",
      "資料2の60kmを使った。",
      "11時から2時間後の13時を求めた。",
      "予測の仮定や限界を説明した。"
    ]
  }
},
{
  "id": "apt-advanced-solution",
  "grade": 6,
  "unit": "g6_10",
  "level": "advanced",
  "title": "正体不明の水溶液を絞り込め",
  "intro": "専門家が調べたとする架空記録。A・B・Cは名前が不明。各10gの試料から専門家が水などを除いて残留固体を測った。実物を扱わず、未知の水溶液を味見・においで確認しない。",
  "materialTitle": "資料1｜リトマス紙の変化",
  "headers": [
    "試料",
    "青色リトマス紙",
    "赤色リトマス紙"
  ],
  "rows": [
    [
      "A",
      "赤に変化",
      "変化なし"
    ],
    [
      "B",
      "変化なし",
      "変化なし"
    ],
    [
      "C",
      "変化なし",
      "青に変化"
    ]
  ],
  "extraMaterials": [
    {
      "materialTitle": "資料2｜残留固体の質量",
      "headers": [
        "試料",
        "残留固体（g）"
      ],
      "rows": [
        [
          "A",
          0
        ],
        [
          "B",
          0.8
        ],
        [
          "C",
          0.4
        ]
      ],
      "graph": {
        "col": 1,
        "max": 1,
        "unit": "g",
        "title": "試料10gあたりの残留固体"
      }
    }
  ],
  "read": {
    "q": "リトマス紙で中性と判断され、固体が残った試料は？",
    "options": [
      "B",
      "A",
      "C"
    ],
    "answer": 0,
    "why": "Bは両方の紙が変化せず0.8gが残った。Aは酸性、Cはアルカリ性を示した。"
  },
  "plan": {
    "q": "Bが食塩水かをさらに判断するには？",
    "options": [
      "固体が残ったので食塩水と断定する。",
      "専門家が既知の試料と安全な追加分析で比較する。",
      "味見で確認する。"
    ],
    "answer": 1,
    "why": "リトマス紙と残留物だけでは物質を特定できない。"
  },
  "write": {
    "q": "Bを選ぶ根拠と、食塩水と断定できない理由を書こう。",
    "sample": "資料1でBは青色・赤色リトマス紙がともに変化せず中性と判断される。資料2では10gから0.8gの固体が残った。ただし中性で固体が残る水溶液は食塩水だけではない。安全な追加分析が必要である。",
    "rubric": [
      "両方のリトマス紙の結果を示した。",
      "0.8gを根拠にした。",
      "性質の判定と物質の特定を区別した。",
      "安全な追加分析に言及した。"
    ]
  }
},
{
  "id": "apt-advanced-breath",
  "grade": 6,
  "unit": "g6_02",
  "level": "advanced",
  "title": "運動後のからだの変化を読み解け",
  "intro": "同じ人物の安静時と軽い運動後の架空観察記録。1分あたりに換算した値。健康状態や運動の安全性を判定するものではなく、実際に運動する必要はない。",
  "materialTitle": "資料1｜心拍数",
  "headers": [
    "観察時点",
    "心拍数（回/分）"
  ],
  "rows": [
    [
      "安静時",
      70
    ],
    [
      "直後",
      110
    ],
    [
      "2分後",
      85
    ],
    [
      "4分後",
      72
    ]
  ],
  "graph": {
    "col": 1,
    "max": 120,
    "unit": "回/分",
    "title": "心拍数の比較"
  },
  "extraMaterials": [
    {
      "materialTitle": "資料2｜呼吸数",
      "headers": [
        "観察時点",
        "呼吸数（回/分）"
      ],
      "rows": [
        [
          "安静時",
          16
        ],
        [
          "直後",
          28
        ],
        [
          "2分後",
          21
        ],
        [
          "4分後",
          17
        ]
      ],
      "graph": {
        "col": 1,
        "max": 30,
        "unit": "回/分",
        "title": "呼吸数の比較"
      }
    }
  ],
  "read": {
    "q": "運動直後と安静時の差は？",
    "options": [
      "心拍数40回/分、呼吸数12回/分の増加",
      "心拍数12回/分、呼吸数40回/分の増加",
      "両方とも減少"
    ],
    "answer": 0,
    "why": "110−70＝40、28−16＝12。"
  },
  "plan": {
    "q": "運動の時間の影響を比べる架空観察計画は？",
    "options": [
      "種類・強さ・時間をすべて変える。",
      "心拍数だけ測り呼吸数は推測する。",
      "同じ人の運動の種類・強さ・測定方法などをそろえ、時間だけを変えた記録を比較する。"
    ],
    "answer": 2,
    "why": "時間だけを変え、休息などにも注意する。実際に運動を強制しない。"
  },
  "write": {
    "q": "二資料を使い、運動後の変化を酸素の運搬と関係付けて説明しよう。",
    "sample": "運動直後は心拍数70→110回/分、呼吸数16→28回/分に増えた。運動する筋肉では酸素や養分が必要になり、呼吸で取り入れた酸素を血液が運ぶ。4分後は72と17回/分で安静時に近づいた。一人の架空記録なので他の人や健康状態は断定できない。",
    "rubric": [
      "心拍数の変化を数値で示した。",
      "呼吸数の変化を数値で示した。",
      "呼吸と血液による酸素の運搬を説明した。",
      "回復傾向と資料の限界を述べた。"
    ]
  }
},
{
  "id": "apt-advanced-strata",
  "grade": 6,
  "unit": "g6_06",
  "level": "advanced",
  "title": "離れた場所の地層をつなげ",
  "intro": "専門家の架空調査記録。A・Bの地層は上下が逆転していない。同じ時期に降ったと確認された火山灰層Kがある。海の貝の化石はその場で堆積した層から産出したとする。危険な崖には近づかない。",
  "materialTitle": "資料1｜柱状記録（上から順）",
  "headers": [
    "位置",
    "A地点",
    "B地点"
  ],
  "rows": [
    [
      "上",
      "砂の層",
      "れきの層"
    ],
    [
      "中央",
      "火山灰層K",
      "火山灰層K"
    ],
    [
      "下",
      "泥の層",
      "泥の層"
    ]
  ],
  "extraMaterials": [
    {
      "materialTitle": "資料2｜標本の産出記録",
      "headers": [
        "地点と層",
        "化石・標本"
      ],
      "rows": [
        [
          "A・Kより下",
          "海の貝の化石"
        ],
        [
          "B・Kより下",
          "海の貝の化石"
        ],
        [
          "B・Kより上",
          "化石の調査記録なし"
        ]
      ]
    }
  ],
  "read": {
    "q": "二資料から最も根拠のある説明は？",
    "options": [
      "すべての層が完全に同時にできた。",
      "Kより下の泥の層ができたころ、A・Bは海の影響を受ける環境だったと考えられる。",
      "Bの上の層にも海の貝の化石があると断定できる。"
    ],
    "answer": 1,
    "why": "Kより下はKより古く、両地点の下の層に海の貝の化石がある。"
  },
  "plan": {
    "q": "BのKより上のれきの層の環境を調べるには？",
    "options": [
      "現在の標高だけで海だったと決める。",
      "未調査なので生物はいなかったと結論付ける。",
      "専門家の安全な調査でれきの特徴・化石・周辺の地層を追加比較する。"
    ],
    "answer": 2,
    "why": "未調査と不在を区別し、資料を増やす。"
  },
  "write": {
    "q": "Kと化石記録を根拠に過去の環境を説明し、分からないことも書こう。",
    "sample": "資料1でA・Bには同じ時期の火山灰層Kがあり、下の泥の層はKより古い。資料2で両地点の下の泥の層から海の貝の化石が見つかったので、海の影響を受けた環境だったと考えられる。ただし両方の泥の層が厳密に同時にできたかやBの上の層の環境は分からない。",
    "rubric": [
      "火山灰層Kを共通の手がかりにした。",
      "上下の関係からKより古いと説明した。",
      "海の貝の化石を根拠にした。",
      "未調査の層や厳密な年代を断定しなかった。"
    ]
  }
}
];
 const get=id=>lessons.find(x=>x.id===id)||null;
 const level=q=>q.level==="advanced"?"advanced":"basic";
 const levels=["all","basic","advanced"];
 const key=id=>"scidet_aptitude_v1:"+id;
 function create(id){const lesson=get(id);return lesson?{lesson,read:null,plan:null,note:"",review:false,checks:[],locked:false,message:""}:null;}
 const validChoice=(q,n)=>Number.isInteger(n)&&n>=0&&n<q.options.length;
 const objectives=s=>s.read===s.lesson.read.answer&&s.plan===s.lesson.plan.answer;
 const canReview=s=>objectives(s)&&s.note.trim().length>0;
 const completed=s=>s.review&&canReview(s)&&s.lesson.write.rubric.every((_,i)=>s.checks.includes(i));
 const resetReview=s=>{s.review=false;s.checks=[];s.message="";};
 function choose(s,k,n){if(!["read","plan"].includes(k)||!validChoice(s.lesson[k],n))return false;if(s[k]!==n){s[k]=n;resetReview(s);}return true;}
 function note(s,value){if(typeof value!=="string")return false;const text=value.slice(0,800);if(s.note!==text){s.note=text;resetReview(s);}return true;}
 function checkObjectives(s){if(!objectives(s)){s.message="資料と実験条件をもう一度比べよう。";return false;}s.message="資料の読み取りと実験計画は正解。記述で根拠を説明しよう。";return true;}
 function reveal(s){if(!canReview(s)){s.message="読み取り・実験計画の正解と、自分の考察を書いてから見直そう。";return false;}s.review=true;s.message="解答例と自分の文章を比べよう。";return true;}
 function toggle(s,i){if(!s.review||!canReview(s)||!Number.isInteger(i)||i<0||i>=s.lesson.write.rubric.length)return false;s.checks=s.checks.includes(i)?s.checks.filter(x=>x!==i):[...s.checks,i];s.message="";return true;}
 function snapshot(s){return {version:1,read:s.read,plan:s.plan,note:s.note,review:s.review,checks:[...s.checks]};}
 function load(storage,id){const s=create(id);if(!s)return null;try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version>1){s.locked=true;s.message="新しい版の学習記録を保護しています。";return s;}if(d?.version!==1)return s;for(const k of ["read","plan"])if(validChoice(s.lesson[k],d[k]))s[k]=d[k];s.note=typeof d.note==="string"?d.note.slice(0,800):"";s.review=d.review===true&&canReview(s);s.checks=s.review&&Array.isArray(d.checks)?[...new Set(d.checks.filter(i=>Number.isInteger(i)&&i>=0&&i<s.lesson.write.rubric.length))]:[];return s;}catch{s.message="学習記録を読み込めませんでした。";return s;}}
 function save(storage,s){if(s.locked||!get(s.lesson.id))return false;try{const raw=storage.getItem(key(s.lesson.id));if(raw!==null){try{if(JSON.parse(raw)?.version>1)return false;}catch{}}storage.setItem(key(s.lesson.id),JSON.stringify(snapshot(s)));return true;}catch{return false;}}
 const count=storage=>lessons.filter(x=>completed(load(storage,x.id))).length;
 return {lessons,get,level,levels,key,create,objectives,canReview,completed,choose,note,checkObjectives,reveal,toggle,snapshot,load,save,count};
})();
const AptitudeViews=(function(){
 const esc=Views.esc,btn=(action,label,attrs="",cls="home-btn")=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${esc(label)}</button>`;
 const section=(title,sub,body)=>`<section class="academy-page aptitude-page"><div class="academy-heading"><div><span class="eyebrow">SCIENCE INQUIRY / 探究</span><h2 id="academyTitle" tabindex="-1">${esc(title)}</h2><p>${esc(sub)}</p></div>${btn("home","捜査局本部")}</div>${body}</section>`;
 function table(q){return `<div class="apt-table-wrap"><table class="apt-table"><caption>${esc(q.materialTitle||"学習用の架空資料")}</caption><thead><tr>${q.headers.map(t=>`<th scope="col">${esc(t)}</th>`).join("")}</tr></thead><tbody>${q.rows.map(row=>`<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(v=>`<td>${esc(String(v))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;}
 function graph(q){const g=q.graph;if(!g)return "";
 if(g.type==="line"){const x=i=>52+i*264/(q.rows.length-1),y=v=>152-v/g.max*126;const ticks=Array.from({length:5},(_,i)=>g.max*i/4);
 return `<figure class="apt-graph"><figcaption>${esc(g.title)}</figcaption><svg viewBox="0 0 350 198" class="apt-line-chart" role="img" aria-label="${esc(g.title+"。"+q.rows.map(r=>r[0]+":"+r[g.col]+g.unit).join("、"))}"><text x="9" y="15" font-size="10" fill="currentColor">${esc(g.unit)}</text>${ticks.map(v=>`<line x1="52" y1="${y(v)}" x2="316" y2="${y(v)}" stroke="currentColor" opacity=".25"/><text x="45" y="${y(v)+4}" text-anchor="end" font-size="10" fill="currentColor">${v}</text>`).join("")}<path d="M52 26V152H316" stroke="currentColor" fill="none"/><polyline points="${q.rows.map((r,i)=>x(i)+","+y(r[g.col])).join(" ")}" fill="none" stroke="currentColor" stroke-width="2.5"/>${q.rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r[g.col])}" r="4" fill="currentColor"/><text x="${x(i)}" y="${y(r[g.col])-9}" font-size="11" text-anchor="middle" fill="currentColor">${r[g.col]}</text><text x="${x(i)}" y="173" font-size="10" text-anchor="middle" fill="currentColor">${esc(String(r[0]))}</text>`).join("")}</svg><p>等間隔の時刻を結ぶ折れ線。表にない時刻の実測値を示すものではありません。</p></figure>`;}
 return `<figure class="apt-graph"><figcaption>${esc(g.title)}</figcaption><div class="apt-scale"><span>0${esc(g.unit)}</span><span>${g.max}${esc(g.unit)}</span></div>${q.rows.map(row=>`<div class="apt-bar-row"><span>${esc(String(row[0]))}</span><div class="apt-bar-track" aria-hidden="true"><span style="width:${row[g.col]/g.max*100}%"></span></div><strong>${row[g.col]}${esc(g.unit)}</strong></div>`).join("")}<p>同じ目盛で比較。数値は架空の学習用データ。</p></figure>`;}
 function materials(q){return [q,...(q.extraMaterials||[])].map(m=>`<section class="apt-material">${table(m)}${graph(m)}</section>`).join("");}
 function list(storage,filter="all",grade="all"){const selected=Aptitude.levels.includes(filter)?filter:"all",scope=Aptitude.lessons.filter(q=>grade==="all"||String(q.grade)===grade),shown=scope.filter(q=>selected==="all"||Aptitude.level(q)===selected);return section("適性検査を意識した理科探究","小5・小6の資料読み取り、条件整理、実験計画、記述式考察。特定校の過去問・出題形式ではなく独自教材です。",`${Views.scopedHeading(grade,"理科探究")}<div class="academy-file"><h3>自己評価まで取り組んだ教材：${scope.filter(q=>Aptitude.completed(Aptitude.load(storage,q.id))).length} / ${scope.length}</h3><p>選択問題は正誤を判定。記述は解答例と観点を見て、自分で振り返ろう。</p>${btn("mode","適性検査型 模擬問題に挑戦する",'data-mode="mock-list"',"btn-submit")}<div class="apt-levels" role="group" aria-label="難しさ">${[["all","すべて"],["basic","基礎編"],["advanced","発展編"]].map(([id,t])=>btn("apt-level",t,`data-id="${id}" aria-pressed="${selected===id}"`)).join("")}</div></div>${[5,6].filter(g=>grade==="all"||String(g)===grade).map(g=>`<h3 class="home-heading">${Views.gradeLabel(g)}</h3><div class="academy-list">${shown.filter(q=>q.grade===g).map(q=>{const s=Aptitude.load(storage,q.id);return `<article class="academy-file field-file"><span class="eyebrow">${Aptitude.level(q)==="advanced"?"発展編・複数資料":"基礎編"}</span><h3>${esc(q.title)}</h3><p>${esc(Collection.get("knowledge-"+q.unit)?.title||q.unit)}</p><div class="file-footer"><span>${Aptitude.completed(s)?"✓ 自己評価済み":s.note||s.read!==null||s.plan!==null?"途中記録あり":"未着手"}</span>${btn("apt-open",Aptitude.completed(s)?"見直す":"探究する",`data-id="${q.id}"`,"btn-submit")}${btn("apt-sheet","問題を印刷",`data-id="${q.id}"`)}</div></article>`;}).join("")}</div>`).join("")}<p class="choice-help">学習記録は端末内に保存されます。記述の正しさや入試の得点を自動評価しません。</p>`);}
 function options(s,k){return `<div class="academy-choices">${s.lesson[k].options.map((t,i)=>`<button type="button" class="academy-choice ${s[k]===i?"chosen":""}" data-action="apt-choice" data-kind="${k}" data-id="${k}-${i}" data-value="${i}" aria-pressed="${s[k]===i}"><span class="choice-mark" aria-hidden="true">${s[k]===i?"✓":"○"}</span><span>${esc(t)}</span></button>`).join("")}</div>`;}
 function view(s){const q=s.lesson;return section(q.title,Views.gradeLabel(q.grade)+"｜"+(Aptitude.level(q)==="advanced"?"発展編・複数資料":"基礎編")+"｜独自の探究教材",`<div class="academy-file"><h3>1. 資料を読み取ろう</h3><p>${esc(q.intro)}</p>${materials(q)}<h4>${esc(q.read.q)}</h4>${options(s,"read")}</div><div class="academy-file"><h3>2. 実験計画を考えよう</h3><p>${esc(q.plan.q)}</p>${options(s,"plan")}${btn("apt-check","選択問題を確認",s.read===null||s.plan===null?"disabled":"","btn-submit")}${Aptitude.objectives(s)?`<p class="apt-success">✓ 選択問題の両方が正解。</p>`:""}</div><div class="academy-file"><h3>3. 根拠を自分の言葉で書こう</h3><label for="aptNote">${esc(q.write.q)}</label><textarea id="aptNote" rows="6" maxlength="800" placeholder="資料の数値と比べた条件を使って説明しよう。">${esc(s.note)}</textarea><p id="aptNoteStatus" role="status">記述は自動採点しません。個人情報を書かないでね。</p>${btn("apt-review","解答例と見比べる",Aptitude.canReview(s)?"":'disabled',"btn-submit")}<p id="aptFeedback" class="academy-feedback" role="status">${esc(s.message)}</p>${s.review?`<section class="apt-review"><h4>選択問題の根拠</h4><p>${esc(q.read.why)}</p><p>${esc(q.plan.why)}</p><h4>解答例（これ以外にも適切な書き方があります）</h4><p>${esc(q.write.sample)}</p><h4>自分の文章を見直そう</h4>${q.write.rubric.map((t,i)=>btn("apt-rubric",(s.checks.includes(i)?"✓ ":"○ ")+t,`data-id="${i}" aria-pressed="${s.checks.includes(i)}"`,"academy-choice")).join("")}<p>${Aptitude.completed(s)?"✓ 自己評価を完了したよ。正誤を保証するものではないよ。":"文章を読み直し、できた観点だけチェックしよう。"}</p></section>`:""}</div><div class="btn-row">${btn("mode","探究教材一覧へ",'data-mode="aptitude-list"')}${btn("apt-sheet","問題を印刷",`data-id="${q.id}"`)}${btn("collection-open","関連する図鑑へ",`data-id="knowledge-${q.unit}"`)}</div>`);}
 function worksheet(q,answers=false){return `<article class="worksheet apt-sheet"><p class="sheet-label">まなびたね 理科捜査局｜適性検査を意識した独自教材</p><h1>${esc(q.title)}</h1><p>${Views.gradeLabel(q.grade)}　名前：　　　　　　　　日付：　　　　　</p><p>${esc(q.intro)}</p>${materials(q)}${["read","plan"].map((k,i)=>`<section><h2>${i+1}　${esc(q[k].q)}</h2><ol class="apt-print-options">${q[k].options.map(t=>`<li>${esc(t)}</li>`).join("")}</ol></section>`).join("")}<h2>3　記述式考察</h2><p>${esc(q.write.q)}</p><div class="writing-lines apt-writing"></div><p>資料は架空の学習用データです。特定校の過去問ではありません。</p>${answers?`<section class="teacher-answer research-answer"><h2>教師用解答・解説</h2>${["read","plan"].map((k,i)=>`<p><strong>${i+1}：${q[k].answer+1}番</strong>　${esc(q[k].why)}</p>`).join("")}<h2>記述の解答例</h2><p>${esc(q.write.sample)}</p><h2>評価の観点（採点例ではない）</h2><ul>${q.write.rubric.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></section>`:""}</article>`;}
 return {list,view,worksheet,table,graph,materials};
})();
