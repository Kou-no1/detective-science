const FieldArt=(function makeFieldArt(scenes){
 // Installed only after real image bytes have been checked by scripts/install-field-art.cjs.
 const extras=/* FIELD_EXTRA_ART_BEGIN */{
  "field-magnet": {
    "path": "./assets/field/field-magnet.webp?v=6fa9632e295f",
    "gitSha": "6fa9632e295ff466186d9708727f161515ae031d",
    "sha256": "cd9a22ae2210b8e3bebefee49468aad47d9850929fcbe23e8483b6817f82c4f9",
    "bytes": 70622,
    "width": 730,
    "height": 292,
    "alt": "磁石、クリップ、金属板、観察ノートが並ぶ架空の磁石観察資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  },
  "field-seed": {
    "path": "./assets/field/field-seed.webp?v=7e8316ca32bd",
    "gitSha": "7e8316ca32bd560fb9a251acf74aabffcbe96934",
    "sha256": "81133843e88b27eb084f5c1228b5f01f607bc718f8150cc9a39197715b32c2ca",
    "bytes": 74042,
    "width": 730,
    "height": 292,
    "alt": "種子、発芽途中の植物、観察皿、ノートが並ぶ架空の植物観察資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  },
  "field-air-water": {
    "path": "./assets/field/field-air-water.webp?v=d557434e1756",
    "gitSha": "d557434e1756cbedf0d2361d0fa5aaaabb3e086f",
    "sha256": "71b4d1132b32d8fe4db91e27e5788acdd9c01d0a5b1cff53878370c12dd2e5ef",
    "bytes": 63292,
    "width": 727,
    "height": 291,
    "alt": "注射器型の教材器具、水槽、ビーカー、観察ノートが並ぶ架空の空気と水の資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  },
  "field-lens": {
    "path": "./assets/field/field-lens.webp?v=e4278e8e58f6",
    "gitSha": "e4278e8e58f6626f606d470c19ff34e3453ef362",
    "sha256": "e6d78bd58e188beb113fd25ee3672570d7e0ae812923d74240569326432bc3a1",
    "bytes": 52914,
    "width": 727,
    "height": 291,
    "alt": "光源、凸レンズ、スクリーン、光学台、ノートが並ぶ架空の光学資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  },
  "field-current": {
    "path": "./assets/field/field-current.webp?v=48b245fc4e3a",
    "gitSha": "48b245fc4e3a27bbc5a22e3486d64abb73f9ca45",
    "sha256": "f89b0590fdd50ea09f4b9feecd078db47f71bedc43c41c6a67c9a42c27b93681",
    "bytes": 56734,
    "width": 730,
    "height": 292,
    "alt": "電源装置、電流計、抵抗器などの部品、観察ノートが並ぶ架空の電気資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  },
  "field-buoyancy": {
    "path": "./assets/field/field-buoyancy.webp?v=c069a8abba19",
    "gitSha": "c069a8abba19a18eb31189a1e04994df58538f26",
    "sha256": "d49789fd4b13f106946781a13f773d280f2bf6cfd7e2c10de9f3884a23a265e8",
    "bytes": 67318,
    "width": 730,
    "height": 292,
    "alt": "水槽、ばねばかり、木や金属などの試料、観察ノートが並ぶ架空の水中観察資料室。",
    "genId": "6faacc02-7233-4e86-bd8e-545022dc3932",
    "hotspots": [
      [
        [
          23,
          60
        ],
        [
          50,
          60
        ],
        [
          77,
          60
        ]
      ],
      [
        [
          50,
          60
        ],
        [
          77,
          60
        ],
        [
          23,
          60
        ]
      ],
      [
        [
          77,
          60
        ],
        [
          23,
          60
        ],
        [
          50,
          60
        ]
      ]
    ]
  }
}/* FIELD_EXTRA_ART_END */;
 const all={...scenes,...extras};
 const get=id=>typeof id==="string"&&Object.hasOwn(all,id)?all[id]:null;
 const esc=()=>Views.esc;
 function validate(){const errors=[];for(const id of Field.ids)if(!Object.hasOwn(scenes,id))errors.push("missing scene "+id);for(const [id,a] of Object.entries(all)){const m=Field.get(id);if(!m||a.hotspots.length!==m.stages.length||!/^\.\/assets\/field\/[a-z0-9-]+\.webp\?v=[a-f0-9]{12}$/.test(a.path)||!a.path.endsWith(a.gitSha.slice(0,12))||!(Number.isInteger(a.width)&&Number.isInteger(a.height)&&a.width>0&&a.height>0&&(Field.ids.includes(id)?a.width/a.height===1.5:a.width/a.height>=1.5&&a.width/a.height<=2.5))||!a.alt)errors.push(id);else for(let i=0;i<m.stages.length;i++){const hs=a.hotspots[i];if(hs.length!==m.stages[i].records.length||hs.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<9||v>91)))errors.push(id+":"+i);for(let j=0;j<hs.length;j++)for(let k=j+1;k<hs.length;k++)if(Math.hypot(hs[j][0]-hs[k][0],(hs[j][1]-hs[k][1])*a.height/a.width)<12)errors.push(id+":"+i+": close hotspots");}}return errors;}
 function preview(id,variant=""){const a=get(id);if(!a)return "";const e=esc(),mode=variant==="detail"?" art-preview-detail":"";return `<figure class="art-preview${mode}" data-art-preview="true"><img src="${e(a.path)}" width="${a.width}" height="${a.height}" alt="${e(a.alt)}" loading="lazy" decoding="async" data-art-image="true"><figcaption>GPT Images制作・架空の現場イメージ</figcaption></figure>`;}
 function render(s){const a=get(s.mission.id);if(!a)return "";const st=Field.stage(s),w=Field.work(s),e=esc(),panorama=a.width/a.height>1.6;return `<section class="field-art" aria-label="画像で資料を調べる"><div class="field-art-header"><div><strong>現場イメージ</strong><span>GPT Images制作・架空の資料室</span></div><button type="button" class="home-btn field-zoom" data-action="field-zoom" data-id="zoom" aria-pressed="${s.artZoom===true}">${s.artZoom?"全体を表示":"拡大して調べる"}</button></div><div class="field-photo-viewport" tabindex="${s.artZoom||panorama?0:-1}" aria-label="現場画像。横にスクロールして資料を調べられます。"><div class="field-photo ${s.artZoom?"zoomed":""}${panorama?" panorama":""}" style="aspect-ratio:${a.width}/${a.height}"><img src="${e(a.path)}" width="${a.width}" height="${a.height}" alt="${e(a.alt)}" data-field-image="true" decoding="async">${st.records.map((r,i)=>{const [x,y]=a.hotspots[s.index][i];return `<button type="button" class="field-hotspot ${w.visited.has(r.id)?"found":""}" style="left:${x}%;top:${y}%" data-action="field-find" data-id="${e(r.id)}" aria-label="${e(s.scene.zones[s.index][i])}${w.visited.has(r.id)?" 発見済み":""}" ${w.passed?"disabled":""}>${w.visited.has(r.id)?"✓":i+1}</button>`;}).join("")}</div></div><p class="choice-help">番号を押して資料を調べよう。${panorama?"横にスクロールして全体を見られるよ。":""}画像は架空の背景で、証拠の測定値は発見後の観察記録に表示されるよ。下の調査カードでも操作できる。</p></section>`;}
 return {scenes,extras,get,validate,render,preview,illustrated:()=>Object.keys(all).length};
})({
  "mission-liquid": {
    "path": "./assets/field/mission-liquid.webp?v=910c61fbee34",
    "gitSha": "910c61fbee3433784570fbb4d1a33ba697d5ce4f",
    "width": 1536,
    "height": 1024,
    "alt": "科学資料室のイメージ。標本棚、試験管、観察票、電子てんびんが並ぶ。数値は画像ではなく観察記録に表示する。",
    "hotspots": [
      [
        [
          34,
          76
        ],
        [
          54,
          77
        ],
        [
          14,
          40
        ]
      ],
      [
        [
          34,
          76
        ],
        [
          54,
          77
        ],
        [
          17,
          65
        ]
      ],
      [
        [
          34,
          76
        ],
        [
          87,
          67
        ],
        [
          70,
          78
        ],
        [
          16,
          64
        ]
      ]
    ]
  },
  "mission-pond": {
    "path": "./assets/field/mission-pond.webp?v=62de68126c6b",
    "gitSha": "62de68126c6b2ee41b0e74a8429f77c80443de0b",
    "width": 768,
    "height": 512,
    "alt": "池を見渡せる観察資料室。水槽、顕微鏡、採水容器、観察ノートがある架空の施設。",
    "hotspots": [
      [
        [
          17,
          86
        ],
        [
          76,
          88
        ],
        [
          12,
          24
        ]
      ],
      [
        [
          48,
          72
        ],
        [
          65,
          71
        ],
        [
          24,
          55
        ]
      ],
      [
        [
          84,
          62
        ],
        [
          48,
          72
        ],
        [
          73,
          88
        ],
        [
          35,
          29
        ]
      ]
    ]
  },
  "mission-river": {
    "path": "./assets/field/mission-river.webp?v=9ac4165e407c",
    "gitSha": "9ac4165e407c3a31dbf7aeef088e028908fbdf42",
    "width": 768,
    "height": 512,
    "alt": "河川観測センターの架空のイメージ。地図やグラフのモニター、観測機器が並ぶ。画面のデータは実測値ではない。",
    "hotspots": [
      [
        [
          62,
          55
        ],
        [
          88,
          60
        ],
        [
          32,
          59
        ],
        [
          18,
          78
        ]
      ],
      [
        [
          62,
          55
        ],
        [
          87,
          60
        ],
        [
          37,
          61
        ]
      ],
      [
        [
          86,
          60
        ],
        [
          63,
          55
        ],
        [
          34,
          60
        ],
        [
          17,
          78
        ]
      ]
    ]
  },
  "mission-fossil": {
    "path": "./assets/field/mission-fossil.webp?v=17798707ec9d",
    "gitSha": "17798707ec9dfdf275978e60aab9562db5cea4ba",
    "width": 768,
    "height": 512,
    "alt": "地質調査資料室のイメージ。アンモナイトや貝殻、岩石標本、地層の写真、観察ノートが並ぶ。標本は事件の実物ではない。",
    "hotspots": [
      [
        [
          43,
          70
        ],
        [
          80,
          61
        ],
        [
          83,
          22
        ]
      ],
      [
        [
          82,
          58
        ],
        [
          84,
          32
        ],
        [
          56,
          42
        ]
      ],
      [
        [
          18,
          52
        ],
        [
          83,
          20
        ],
        [
          79,
          60
        ],
        [
          43,
          87
        ]
      ]
    ]
  },
  "mission-moon": {
    "path": "./assets/field/mission-moon.webp?v=c9a0bc144062",
    "gitSha": "c9a0bc144062b82b246f700690cc7c71cab376fe",
    "width": 768,
    "height": 512,
    "alt": "月明かりの天体観測資料室。望遠鏡、地球儀、天体模型、観察ノートが並ぶ架空の施設。模型の配置は科学的な測定値を表さない。",
    "hotspots": [
      [
        [
          71,
          14
        ],
        [
          35,
          36
        ],
        [
          47,
          87
        ]
      ],
      [
        [
          13,
          70
        ],
        [
          71,
          65
        ],
        [
          71,
          14
        ],
        [
          89,
          82
        ]
      ],
      [
        [
          47,
          87
        ],
        [
          70,
          65
        ],
        [
          35,
          36
        ],
        [
          89,
          82
        ]
      ]
    ]
  }
});
