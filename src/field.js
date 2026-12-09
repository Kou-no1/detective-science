const Field=(function makeField(){
 const scenes={
 "mission-liquid":{place:"科学資料室",intro:"実物の薬品は扱わず、保管された観察記録を調べる。",zones:[["青いリトマス紙の記録","赤いリトマス紙の記録","容器の写真"],["試料Bの観察票","試料Cの観察票","容器の形状記録"],["調合記録","質量測定票","専門家の回収記録","容器の写真"]],checkpoint:"sim-mass"},
 "mission-pond":{place:"学校の観察池・資料室",intro:"池に入らず、観察班が持ち帰った記録を安全な場所で調べる。",zones:[["平常時の観察票","異変時の観察票","観察係の装備記録"],["試料Aの条件票","試料Bの条件票","試料Cの条件票"],["酸素濃度の記録","水質の参考資料","未調査項目の一覧","池の案内板"]]},
 "mission-river":{place:"河川観測センター",intro:"実際の増水した川には近づかない。遠隔の観測記録と自治体の情報から考える。",zones:[["上流の雨量記録","下流の雨量記録","流域の参考資料","観測所の外観記録"],["上流水位の時系列","下流水位の時系列","翌朝の写真記録"],["水位の最新記録","自治体からの情報","夜間の状況記録","周辺の様子の記録"]]},
 "mission-fossil":{place:"地質調査資料室",intro:"危険な崖に近づかず、専門家の調査記録と標本を調べる。",zones:[["貝の化石の同定票","地層からの産出記録","現在の山道の写真"],["地層の重なりの記録","地層の向きの調査票","地層Aの色の記録"],["化石の記録","現在の標高記録","地層の傾きの記録","山頂の写真"]]},
 "mission-moon":{place:"天体観測資料室",intro:"観測班の記録から考える。太陽を直接見ず、夜の実際の観察は大人と行う。",zones:[["月の光の資料","太陽光が当たる側の資料","観測用紙の記録"],["月の公転の資料","見える角度の記録","月の形の資料","望遠鏡の箱の記録"],["満ち欠けの資料","月食の資料","三日月の日の記録","観察者の装備記録"]]}
 };
 // Independent new field investigations: legacy scenes and mission fingerprints remain byte-for-byte unchanged.
 const ids=Object.keys(scenes);
 const extraMissions=[{"id":"field-magnet","title":"落とし物倉庫のじしゃく事件","tag":"物理・じしゃく","grade":"小3","brief":"架空の観察記録を調べ、材質と磁石の反応を比べよう。","stages":[{"title":"材質の比較","question":"鉄とアルミニウムの反応が違うことを示す2枚の記録は？","records":[{"id":"e2","text":"アルミニウム板は、その磁石に目に見えて引きつけられなかった。"},{"id":"e3","text":"観察した箱は青色だった。"},{"id":"e1","text":"鉄のクリップは、同じ磁石に引きつけられた。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"すべての金属は磁石に引きつけられる。"},{"id":"a2","text":"鉄とアルミニウムでは結果が異なった。"},{"id":"a3","text":"箱の色が反応を決めた。"}],"answer":"a2","explanation":"同じ磁石で材質が異なる物を比較した。すべての金属が強く引きつけられるわけではない。"},{"title":"磁石の極","question":"同じ極と異なる極の動きの違いを示す2枚の記録は？","records":[{"id":"e3","text":"磁石をしまった箱の大きさは20cmだった。"},{"id":"e1","text":"N極とN極を近づけると、互いにしりぞけ合った。"},{"id":"e2","text":"N極とS極を近づけると、互いに引き合った。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"同じ極はしりぞけ合い、異なる極は引き合う。"},{"id":"a2","text":"どの極も必ず引き合う。"},{"id":"a3","text":"箱の大きさが極を変える。"}],"answer":"a1","explanation":"同じ極と異なる極で動きが違う。磁石どうしの関係は極の組み合わせに関わる。"},{"title":"距離の謎","question":"距離を変えると反応が違うことを示す2枚の記録は？","records":[{"id":"e2","text":"同じ磁石を10cm離すと、同じクリップは動かなかった。"},{"id":"e1","text":"同じクリップに磁石を1cmまで近づけると動いた。"},{"id":"e3","text":"クリップを置いた机の色は白だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"遠いほど必ず強く引きつける。"},{"id":"a2","text":"机の色が磁力を決める。"},{"id":"a3","text":"この観察では、近づけた場合にクリップが動いた。"}],"answer":"a3","explanation":"磁石とクリップの距離以外をそろえた比較。磁力は触れなくても働くが、距離とともに弱くなる。"}]},{"id":"field-seed","title":"芽が出ない観察室の謎","tag":"生命・発芽","grade":"小5","brief":"同じ種類の種子を用いた架空の発芽記録を比較し、条件を一つずつ調べよう。","stages":[{"title":"水の有無","question":"水の有無だけを変えた記録を選び、結論を出そう。","records":[{"id":"e3","text":"別の観察箱のふたは緑色だった。"},{"id":"e1","text":"同じ種類の種子10個。適温・空気あり・水ありで、8個発芽した。"},{"id":"e2","text":"同じ種類の種子10個。適温・空気あり・水なしで、0個発芽した。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"この比較では、水がある条件で発芽が見られた。"},{"id":"a2","text":"ふたの色が発芽に必要だ。"},{"id":"a3","text":"水は発芽に関係しない。"}],"answer":"a1","explanation":"水の有無だけを変えた対照比較。この記録は、水が発芽に必要な条件であることを支持する。"},{"title":"温度の条件","question":"温度だけの違いを調べられる記録は？","records":[{"id":"e2","text":"同じ種類の種子10個。水・空気あり、低温で1個発芽した。"},{"id":"e3","text":"別の観察では種子の種類と温度を同時に変えた。"},{"id":"e1","text":"同じ種類の種子10個。水・空気あり、適温で8個発芽した。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"種子の種類だけが原因だ。"},{"id":"a2","text":"この比較では、温度が異なると発芽数も異なった。"},{"id":"a3","text":"低温ならすべての種子が必ず発芽する。"}],"answer":"a2","explanation":"同じ種子、水、空気の条件で温度だけを変える。発芽しやすい温度は植物の種類によって異なる。"},{"title":"空気の記録","question":"空気の条件を調べるために、必要な2枚の記録は？","records":[{"id":"e1","text":"同じ種類の種子10個。水あり・適温・酸素を含む空気ありで8個発芽した。"},{"id":"e2","text":"同じ種類の種子10個。水あり・適温・酸素が極めて少ない仮想条件では0個発芽した。"},{"id":"e3","text":"観察票の紙の色は白だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"発芽には紙の色が必要だ。"},{"id":"a2","text":"すべての種子が全条件で同じ数だけ発芽する。"},{"id":"a3","text":"この比較は、酸素が発芽に必要なことを支持する。"}],"answer":"a3","explanation":"一般に種子の発芽には水、適した温度、酸素が必要。これは架空の観察結果で、実際の発芽率を保証しない。"}]},{"id":"field-air-water","title":"押し返す容器のなぞ","tag":"物質・空気と水","grade":"小4","brief":"先生が用意した実験の架空記録を読む。硬い密閉容器を押したり加熱したりしない。","stages":[{"title":"体積を比べる","question":"同じ程度の力を加えたときの空気と水の違いを示す記録は？","records":[{"id":"e2","text":"水20mLに同程度の力を加えても体積はほとんど変わらなかった。"},{"id":"e3","text":"机は茶色だった。"},{"id":"e1","text":"空気20mLに力を加えると体積が小さくなった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"空気は水より圧縮されやすい。"},{"id":"a2","text":"水は空気より圧縮されやすい。"},{"id":"a3","text":"机の色が体積を決める。"}],"answer":"a1","explanation":"空気は水より圧縮されやすい。水も厳密には圧縮されるが、変化は非常に小さい。"},{"title":"力を変える","question":"同じ量の閉じ込めた空気に加える力を変えた記録は？","records":[{"id":"e3","text":"ラベルは青色だった。"},{"id":"e1","text":"弱い力で押すと空気の体積が少し小さくなった。"},{"id":"e2","text":"同じ器具・同じ量の空気をより強く押すと体積がさらに小さくなった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"空気は押すと消える。"},{"id":"a2","text":"この観察では、力を強くすると体積がさらに小さくなった。"},{"id":"a3","text":"ラベルの色が体積を決める。"}],"answer":"a2","explanation":"同じ量の閉じ込めた空気を比較した。体積が小さくなっても空気がなくなったわけではない。"},{"title":"押すのをやめる","question":"押す力を取り除いたときの変化を説明する記録は？","records":[{"id":"e1","text":"閉じ込めた空気を押し縮めると押し返す力を感じた。"},{"id":"e2","text":"押す力を取り除くと動く仕切りが戻り、空気の体積が大きくなった。"},{"id":"e3","text":"用紙の番号は3だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"空気は押し返さない。"},{"id":"a2","text":"用紙が仕切りを戻す。"},{"id":"a3","text":"押し縮めた空気には押し返す働きがある。"}],"answer":"a3","explanation":"圧縮された空気は仕切りを押し返す。先生の用意した安全な専用器具で観察する。"}]},{"id":"field-lens","title":"逆さまの映像が届いた事件","tag":"物理・光と凸レンズ","grade":"中1","brief":"薄い凸レンズの計算モデルと架空の観察票を比較する。太陽や強い光をレンズで集めない。","stages":[{"title":"実像の位置","question":"焦点距離10cmのレンズで、焦点の外側の物体からできる実像を示す記録は？","records":[{"id":"e3","text":"台は黒かった。"},{"id":"e1","text":"物体をレンズの30cm前に置くと反対側15cmのスクリーンに像ができた。"},{"id":"e2","text":"スクリーンの像は物体に対して上下が逆だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"スクリーンに倒立した実像ができた。"},{"id":"a2","text":"台の色が像の向きを決めた。"},{"id":"a3","text":"凸レンズは必ず正立の実像を作る。"}],"answer":"a1","explanation":"焦点距離10cm、物体距離30cmの理想薄レンズでは像距離15cm。スクリーンに映る倒立実像を調べている。"},{"title":"物体を近づける","question":"焦点距離10cmを一定にして、物体を焦点に近づけたときの変化を比較できる記録は？","records":[{"id":"e1","text":"物体距離30cmでは像距離15cm、倍率0.5倍だった。"},{"id":"e2","text":"物体距離20cmでは像距離20cm、倍率1倍だった。"},{"id":"e3","text":"別の実験では焦点距離と物体距離を同時に変えた。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"像の位置・大きさは変わらない。"},{"id":"a2","text":"実像は遠ざかり、大きくなった。"},{"id":"a3","text":"二つの条件を同時に変えると原因を一つに特定できる。"}],"answer":"a2","explanation":"焦点の外側から物体を近づけると実像は遠ざかり、大きくなる。この比較では焦点距離をそろえている。"},{"title":"大きさを推理する","question":"物体距離20cmで、焦点距離を変えた倍率を比較する記録は？","records":[{"id":"e2","text":"焦点距離10cmでは像距離20cm、倍率1倍だった。"},{"id":"e3","text":"観察者は同じ時刻にノートを開いた。"},{"id":"e1","text":"焦点距離5cmでは像距離約6.67cm、倍率約0.33倍だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"倍率は常に同じ。"},{"id":"a2","text":"時刻だけで像の大きさが決まる。"},{"id":"a3","text":"このモデルでは焦点距離が違うと倍率も違う。"}],"answer":"a3","explanation":"物体距離を一定にして焦点距離を比較した。物体が焦点より外側にある場合の理想薄レンズの計算例。"}]},{"id":"field-current","title":"実験室の電流記録を追え","tag":"物理・電流と抵抗","grade":"中2","brief":"一定温度の理想抵抗器の計算記録を調べる。家庭のコンセントや電池の短絡は試さない。","stages":[{"title":"電圧を比較","question":"抵抗20Ωを一定にして電圧と電流の関係を調べる記録は？","records":[{"id":"e1","text":"20Ωの抵抗器に1.5Vを加えたモデルでは75mA。"},{"id":"e2","text":"同じ20Ωに3Vを加えたモデルでは150mA。"},{"id":"e3","text":"器具のケースは灰色だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"電圧が2倍になると電流も2倍になった。"},{"id":"a2","text":"電流は電圧によらず一定。"},{"id":"a3","text":"ケースの色で電流が変わる。"}],"answer":"a1","explanation":"I=V/R。抵抗一定なら電流は電圧に比例する。1.5/20=0.075A、3/20=0.15A。"},{"title":"抵抗を比較","question":"電圧3Vを一定にしたときの抵抗の影響を示す記録は？","records":[{"id":"e2","text":"20Ωでは150mA流れる計算結果だった。"},{"id":"e3","text":"別のモデルでは電圧も抵抗も変えた。"},{"id":"e1","text":"10Ωでは300mA流れる計算結果だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"抵抗が大きいほど必ず電流も大きい。"},{"id":"a2","text":"抵抗が2倍になると電流は半分になった。"},{"id":"a3","text":"電流はいつも一定。"}],"answer":"a2","explanation":"電圧をそろえて抵抗だけを変えた比較。理想抵抗器では電流は抵抗に反比例する。"},{"title":"記録の検算","question":"電圧6Vについて抵抗と電流の積を確認できる記録は？","records":[{"id":"e3","text":"記録用紙はA4サイズだった。"},{"id":"e1","text":"10Ω、0.6Aという計算記録。10×0.6=6。"},{"id":"e2","text":"20Ω、0.3Aという計算記録。20×0.3=6。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"電圧は抵抗と電流の和。"},{"id":"a2","text":"電流の単位はΩ。"},{"id":"a3","text":"両方の記録で電圧=抵抗×電流が成り立つ。"}],"answer":"a3","explanation":"V=RI。抵抗はΩ、電流はA、電圧はVでそろえる。実際の抵抗は温度などで変わる場合がある。"}]},{"id":"field-buoyancy","title":"水槽の浮力を解明せよ","tag":"物理・水中の力","grade":"中3","brief":"水の密度1.0g/cm³、重力加速度9.8m/s²とした架空の計算記録。深い水場や危険な実験は行わない。","stages":[{"title":"体積と浮力","question":"同じ水に完全に沈めた物体の体積だけを変えた比較は？","records":[{"id":"e2","text":"質量40g・体積40cm³の物体の浮力は0.392N。"},{"id":"e3","text":"水槽の外側に番号シールが貼ってある。"},{"id":"e1","text":"質量40g・体積20cm³の物体の浮力は0.196N。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"押しのけた水の体積が2倍になると浮力も2倍になった。"},{"id":"a2","text":"浮力は体積によらない。"},{"id":"a3","text":"シールの番号が浮力を決める。"}],"answer":"a1","explanation":"完全に水中にある物体の浮力は押しのけた水の重力に等しい。同じ水なら体積に比例する。"},{"title":"質量と重力","question":"体積40cm³の完全に水中にある物体について、質量を変えた記録は？","records":[{"id":"e3","text":"机の高さは70cmだった。"},{"id":"e1","text":"質量20gの重力は0.196N、浮力は0.392N。"},{"id":"e2","text":"質量80gの重力は0.784N、浮力は0.392N。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"質量が増すと浮力も必ず増える。"},{"id":"a2","text":"浮力は同じで、質量が大きい物体の重力が大きい。"},{"id":"a3","text":"机の高さで重力が決まる。"}],"answer":"a2","explanation":"同じ水で完全に沈んだ物体の体積が同じなら浮力は同じ。重力は質量×重力加速度。"},{"title":"動く向き","question":"完全に水中で静止した物体を放した直後の動く向きを比較する記録は？","records":[{"id":"e1","text":"物体A：浮力0.392N、重力0.196N。"},{"id":"e2","text":"物体B：浮力0.392N、重力0.784N。"},{"id":"e3","text":"水槽の背景は白だった。"}],"required":["e1","e2"],"options":[{"id":"a1","text":"AもBも必ず上に動き始める。"},{"id":"a2","text":"背景色によって向きが決まる。"},{"id":"a3","text":"Aは上向き、Bは下向きに動き始める。"}],"answer":"a3","explanation":"放した直後は上向きの浮力と下向きの重力を比較する。水面や底に達した後とは区別する。"}]}];
 const extraScenes={"field-magnet":{"place":"落とし物観察資料室","intro":"学習用の観察記録を調べる。小さな磁石を口に入れたり、電子機器に近づけたりしない。","zones":[["アルミニウム板観察票","箱の写真記録","鉄のクリップ観察票"],["保管箱の寸法票","N極とN極の記録","N極とS極の記録"],["遠い位置の観察票","近い位置の観察票","実験机の記録"]],"relatedUnit":"g3_01"},"field-seed":{"place":"植物観察資料室","intro":"実験班の架空の記録を調べる。種を口に入れず、酸素を減らす操作や密閉容器の実験は自分で行わない。","zones":[["ふたの写真","水ありの観察記録","水なしの観察記録"],["低温の観察記録","異なる種子の参考記録","適温の観察記録"],["酸素ありのモデル記録","酸素が少ないモデル記録","観察票の紙の記録"]],"relatedUnit":"g5_02"},"field-air-water":{"place":"空気と水の観察資料室","intro":"先生が用意した実験の架空記録を読む。硬い密閉容器を押したり加熱したりしない。","zones":[["水の体積票","実験机の写真","空気の体積票"],["器具のラベル","弱い力の記録","強い力の記録"],["押したときの記録","力を取り除いた記録","観察用紙"]],"relatedUnit":"g4_01"},"field-lens":{"place":"光学観察資料室","intro":"薄い凸レンズの計算モデルと架空の観察票を比較する。太陽や強い光をレンズで集めない。","zones":[["台の写真","スクリーン位置票","像の向きの記録"],["30cmのモデル票","20cmのモデル票","別条件の参考票"],["焦点距離10cmの記録","観察時刻票","焦点距離5cmの記録"]],"relatedUnit":"g7_06"},"field-current":{"place":"電気実験資料室","intro":"一定温度の理想抵抗器の計算記録を調べる。家庭のコンセントや電池の短絡は試さない。","zones":[["1.5Vの計算票","3Vの計算票","ケースの写真"],["20Ωの計算票","別条件の記録","10Ωの計算票"],["用紙の寸法票","10Ωと0.6Aの記録","20Ωと0.3Aの記録"]],"relatedUnit":"g8_01"},"field-buoyancy":{"place":"水中観察資料室","intro":"水の密度1.0g/cm³、重力加速度9.8m/s²とした架空の計算記録。深い水場や危険な実験は行わない。","zones":[["体積40cm³の記録","水槽の番号票","体積20cm³の記録"],["机の高さの記録","質量20gの計算票","質量80gの計算票"],["物体Aの力の記録","物体Bの力の記録","背景の写真"]],"relatedUnit":"g9_05"}};
 // Grade-integrated missions are independent of the 11 existing fields.
 const integrated=[
  {
    "mission": {
      "id": "integrated-g3",
      "title": "科学展の部品を選び出せ",
      "tag": "学年別総合捜査",
      "grade": "小3",
      "brief": "科学展でじしゃくに引きつけられ、電気も通す部品を探す。",
      "stages": [
        {
          "title": "じしゃくの調査",
          "question": "同じじしゃくで、鉄とアルミニウムの反応がちがうことが分かる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "鉄のクリップはじしゃくに引きつけられた。"
            },
            {
              "id": "e2",
              "text": "箱の大きさは10cmだった。"
            },
            {
              "id": "e3",
              "text": "同じじしゃくではアルミニウム板が目に見えて引きつけられなかった。"
            }
          ],
          "required": [
            "e1",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "すべての金属はじしゃくにつく。"
            },
            {
              "id": "a2",
              "text": "鉄とアルミニウムではじしゃくへの反応がちがう。"
            },
            {
              "id": "a3",
              "text": "箱の大きさだけで反応が決まる。"
            }
          ],
          "answer": "a2",
          "explanation": "じしゃくをそろえて材質を変えた比較。すべての金属が強く引きつけられるわけではない。"
        },
        {
          "title": "電気の通り道",
          "question": "同じ低電圧の教材用回路で、アルミニウムとプラスチックの電気の通り方を比べる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "プラスチック片を入れると豆電球はつかなかった。"
            },
            {
              "id": "e2",
              "text": "同じ回路でアルミニウム片を入れると豆電球がついた。"
            },
            {
              "id": "e3",
              "text": "電池を外した回路では豆電球はつかなかった。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "じしゃくにつかない物は電気も通さない。"
            },
            {
              "id": "a2",
              "text": "電池なしの記録だけで材質を判定できる。"
            },
            {
              "id": "a3",
              "text": "この記録ではアルミニウムは電気を通し、プラスチックは通さない。"
            }
          ],
          "answer": "a3",
          "explanation": "同じ回路で試料だけを変えた。じしゃくへの反応と電気を通す性質は別の性質だよ。"
        },
        {
          "title": "二つの条件を満たす部品",
          "question": "じしゃくにつき、電気も通す部品を1つにしぼるため、A・B・Cの記録をすべて比べよう。",
          "records": [
            {
              "id": "e1",
              "text": "B（アルミニウム）：じしゃくにつかない・電気を通す。"
            },
            {
              "id": "e2",
              "text": "C（プラスチック）：じしゃくにつかない・電気を通さない。"
            },
            {
              "id": "e3",
              "text": "箱は3つとも同じ色。"
            },
            {
              "id": "e4",
              "text": "A（鉄）：じしゃくにつく・電気を通す。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e4"
          ],
          "options": [
            {
              "id": "a1",
              "text": "Aを選ぶ。二つの条件を両方満たすのはAだけ。"
            },
            {
              "id": "a2",
              "text": "Bを選ぶ。電気を通すだけで十分。"
            },
            {
              "id": "a3",
              "text": "Cを選ぶ。箱の色で決められる。"
            }
          ],
          "answer": "a1",
          "explanation": "二つの性質を別々に確かめて、両方を満たす物を選んだ。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "科学展でじしゃくに引きつけられ、電気も通す部品を探す。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "鉄のクリップ",
          "別の箱",
          "アルミニウム板"
        ],
        [
          "プラスチック",
          "アルミニウム",
          "電池なしの記録"
        ],
        [
          "部品Bの検査票",
          "部品Cの検査票",
          "部品の箱",
          "部品Aの検査票"
        ]
      ],
      "relatedUnits": [
        "g3_01",
        "g3_09"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g4",
      "title": "校庭の水たまりの謎",
      "tag": "学年別総合捜査",
      "grade": "小4",
      "brief": "雨の後の水の流れ方と、水たまりが小さくなる理由を調べる。",
      "stages": [
        {
          "title": "水の流れる向き",
          "question": "地面の高さと水が流れる向きの関係を比べる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "風の強い日に紙が飛んだ。"
            },
            {
              "id": "e2",
              "text": "平らな板では水が広がり、低い向きは決まらなかった。"
            },
            {
              "id": "e3",
              "text": "同じ板を傾けると水は高い方から低い方へ流れた。"
            }
          ],
          "required": [
            "e2",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "水は傾いた地面では高い方から低い方へ流れる。"
            },
            {
              "id": "a2",
              "text": "水はいつも高い方へ流れる。"
            },
            {
              "id": "a3",
              "text": "風の記録だけで地面の高さが分かる。"
            }
          ],
          "answer": "a1",
          "explanation": "同じ水・板を用い、傾きだけを変えた模型の観察記録。"
        },
        {
          "title": "水はどこへ行った？",
          "question": "水の蒸発を調べるため、室温・水の量・容器が同じでふたの有無だけが違う記録は？",
          "records": [
            {
              "id": "e1",
              "text": "水50gを入れた容器Aは2時間後に46gになった。"
            },
            {
              "id": "e2",
              "text": "水50gを入れた容器Bは同じ場所で2時間後もほぼ50gだった。"
            },
            {
              "id": "e3",
              "text": "水100gを入れた別の容器を屋外に置いた。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "水は消滅した。"
            },
            {
              "id": "a2",
              "text": "ふたのない容器で水がより減った。水が水蒸気になって外へ出たと考えられる。"
            },
            {
              "id": "a3",
              "text": "別の容器との比較だけでふたの影響が分かる。"
            }
          ],
          "answer": "a2",
          "explanation": "蒸発では液体の水が気体の水蒸気になる。ふたありでも容器内の蒸発は起こり得る。"
        },
        {
          "title": "校庭の改善案",
          "question": "水がたまりにくい場所と水たまりの減り方を説明するには？ 場所A・Bと天候の資料を比べよう。",
          "records": [
            {
              "id": "e1",
              "text": "低くくぼんだ場所Aには雨の後に水が集まった。"
            },
            {
              "id": "e2",
              "text": "雨が止んだ後、風通しのよい場所で水たまりが小さくなった。"
            },
            {
              "id": "e3",
              "text": "掃除用具の箱は赤色。"
            },
            {
              "id": "e4",
              "text": "同じ雨の後、排水先へ緩く傾く場所Bでは水が流れた。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e4"
          ],
          "options": [
            {
              "id": "a1",
              "text": "水たまりは蒸発だけでできる。"
            },
            {
              "id": "a2",
              "text": "水は必ず一つの理由だけで減る。"
            },
            {
              "id": "a3",
              "text": "水は低い場所に集まり、傾きや排水で流れ、雨が止んだ後は蒸発でも減り得る。"
            }
          ],
          "answer": "a3",
          "explanation": "流れ方と蒸発の両方を使って説明できる。実際には地面へのしみこみもあり、各原因の割合はこの記録だけでは決められない。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "雨の後の水の流れ方と、水たまりが小さくなる理由を調べる。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "別の日の記録",
          "模型A",
          "模型B"
        ],
        [
          "ふたなし",
          "ふたあり",
          "別の容器"
        ],
        [
          "場所A",
          "天候記録",
          "用具記録",
          "場所B"
        ]
      ],
      "relatedUnits": [
        "g4_07",
        "g4_04"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g5",
      "title": "観察園の種と土を守れ",
      "tag": "学年別総合捜査",
      "grade": "小5",
      "brief": "発芽に必要な水と、土が流れる条件を観察記録から考える。",
      "stages": [
        {
          "title": "発芽に必要な水",
          "question": "同じ種類・温度・空気の条件で、水だけを変えた記録は？",
          "records": [
            {
              "id": "e1",
              "text": "水を与えた同じ種類の種10個のうち8個が発芽した。"
            },
            {
              "id": "e2",
              "text": "別の班は温度と水の量を同時に変えた。"
            },
            {
              "id": "e3",
              "text": "同じ条件で水を与えなかった種10個は発芽しなかった。"
            }
          ],
          "required": [
            "e1",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "どんな種も水だけで必ず発芽する。"
            },
            {
              "id": "a2",
              "text": "この比較から、発芽には水が必要と考えられる。"
            },
            {
              "id": "a3",
              "text": "温度と水を同時に変えれば水だけの影響が分かる。"
            }
          ],
          "answer": "a2",
          "explanation": "水だけを変えた比較。発芽には適した温度や空気中の酸素も必要だよ。"
        },
        {
          "title": "土が流れる条件",
          "question": "同じ種類・傾きの土と同じ水量で、地表の被覆だけを比べる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "裸の土を使った模型では流れ出た土が12gだった。"
            },
            {
              "id": "e2",
              "text": "同じ条件で地表を草で覆った模型では流れ出た土が3gだった。"
            },
            {
              "id": "e3",
              "text": "別模型は土の種類も傾きも変えた。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "この模型では地表を覆うと流れ出た土が少なかった。"
            },
            {
              "id": "a2",
              "text": "草があると土は絶対に流れない。"
            },
            {
              "id": "a3",
              "text": "土の種類も傾きも変えた記録で被覆だけの影響を判定できる。"
            }
          ],
          "answer": "a1",
          "explanation": "条件をそろえた模型で侵食を比較した結果。実際の土地では雨量、地形なども影響する。"
        },
        {
          "title": "発芽と土の両方を守る",
          "question": "水の確保と土の流出を両方考えるため、3つの記録を確認しよう。",
          "records": [
            {
              "id": "e1",
              "text": "適温・空気のある条件では水を与えた種が発芽した。"
            },
            {
              "id": "e2",
              "text": "水を与えない模型では発芽しなかった。"
            },
            {
              "id": "e3",
              "text": "観察箱に番号が付いていた。"
            },
            {
              "id": "e4",
              "text": "同じ水量・傾きでは地表被覆ありの模型の土の流出が少なかった。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e4"
          ],
          "options": [
            {
              "id": "a1",
              "text": "水を一切与えない。"
            },
            {
              "id": "a2",
              "text": "水を多くするほど必ず発芽も土の保護もうまくいく。"
            },
            {
              "id": "a3",
              "text": "発芽に必要な水を確保し、土が流れにくい工夫も考える。水の量は別に調べる。"
            }
          ],
          "answer": "a3",
          "explanation": "発芽条件と侵食条件を組み合わせた仮の計画。最適な水量は追加の比較が必要。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "発芽に必要な水と、土が流れる条件を観察記録から考える。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "水あり",
          "低温の別実験",
          "水なし"
        ],
        [
          "裸の土",
          "被覆した土",
          "別条件"
        ],
        [
          "発芽記録",
          "乾燥記録",
          "ラベル",
          "侵食記録"
        ]
      ],
      "relatedUnits": [
        "g5_02",
        "g5_06"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g6",
      "title": "科学展の酸素記録を解明せよ",
      "tag": "学年別総合捜査",
      "grade": "小6",
      "brief": "植物と燃焼の記録を比較し、酸素が増減する理由を考える。",
      "stages": [
        {
          "title": "光と植物",
          "question": "同じ水草・時間・初めの条件で、光の有無だけを変えた観察票は？",
          "records": [
            {
              "id": "e1",
              "text": "明るい条件で水中の酸素量が増えた。"
            },
            {
              "id": "e2",
              "text": "同じ条件で暗くすると酸素量が少し減った。"
            },
            {
              "id": "e3",
              "text": "別の種類の水草を別の温度で観察した。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "暗いときも必ず酸素が増える。"
            },
            {
              "id": "a2",
              "text": "別の植物の記録だけで光の効果が分かる。"
            },
            {
              "id": "a3",
              "text": "この記録では光がある条件で酸素量が増えた。"
            }
          ],
          "answer": "a3",
          "explanation": "光合成で酸素が生じ、植物の呼吸では酸素が使われる。記録は差し引きの変化である。"
        },
        {
          "title": "燃焼後の空気",
          "question": "ろうそくが燃える前後の酸素と二酸化炭素の記録を比べよう。",
          "records": [
            {
              "id": "e1",
              "text": "同じ透明な容器だった。"
            },
            {
              "id": "e2",
              "text": "燃焼前の気体は酸素約21%、二酸化炭素約0.04%。"
            },
            {
              "id": "e3",
              "text": "学習用記録では燃焼後に酸素の割合が低下し、二酸化炭素の割合が上昇した。"
            }
          ],
          "required": [
            "e2",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "ろうそくの燃焼では酸素が使われ、二酸化炭素が生じる。"
            },
            {
              "id": "a2",
              "text": "燃焼すると酸素だけが増える。"
            },
            {
              "id": "a3",
              "text": "容器の色で気体の割合が決まる。"
            }
          ],
          "answer": "a1",
          "explanation": "ろうそくの主成分の燃焼では酸素が使われ、二酸化炭素や水が生じる。ここでは火を扱わない。"
        },
        {
          "title": "展示の説明を完成",
          "question": "展示に書ける説明を選ぶため、光あり・暗所・燃焼の三つの記録を確認しよう。",
          "records": [
            {
              "id": "e1",
              "text": "明るい条件で水中の酸素量が増えた。"
            },
            {
              "id": "e2",
              "text": "暗い条件では水中の酸素量が少し減った。"
            },
            {
              "id": "e3",
              "text": "燃焼後に酸素の割合が減った。"
            },
            {
              "id": "e4",
              "text": "展示台の高さは80cm。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "植物はどんな条件でも酸素を増やす。"
            },
            {
              "id": "a2",
              "text": "植物の光合成は酸素を生じるが、呼吸や燃焼は酸素を使う。全体の酸素量は条件による。"
            },
            {
              "id": "a3",
              "text": "植物があれば燃焼の影響は必ず打ち消される。"
            }
          ],
          "answer": "a2",
          "explanation": "酸素の出入りの仕組みは比較できるが、別々の記録から一つの場所の全体量を計算することはできない。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "植物と燃焼の記録を比較し、酸素が増減する理由を考える。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "光あり",
          "光なし",
          "別の植物"
        ],
        [
          "容器の色",
          "燃焼前",
          "燃焼後"
        ],
        [
          "明るい水草",
          "暗い水草",
          "ろうそく",
          "展示台"
        ]
      ],
      "relatedUnits": [
        "g6_03",
        "g6_01"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g7",
      "title": "科学博物館の標本展示を復元せよ",
      "tag": "学年別総合捜査",
      "grade": "中1",
      "brief": "標本の密度と凸レンズの実像の記録を読んで展示条件を選ぶ。",
      "stages": [
        {
          "title": "標本の密度",
          "question": "質量と体積の両方を用いてAとBの密度を比較する記録は？",
          "records": [
            {
              "id": "e1",
              "text": "質量40g、体積10cm³。"
            },
            {
              "id": "e2",
              "text": "質量60g、体積30cm³。"
            },
            {
              "id": "e3",
              "text": "標本箱の幅は20cm。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "Aは4g/cm³、Bは2g/cm³で、Aの方が密度が大きい。"
            },
            {
              "id": "a2",
              "text": "質量が大きいBが必ず高密度。"
            },
            {
              "id": "a3",
              "text": "AとBは密度が同じ。"
            }
          ],
          "answer": "a1",
          "explanation": "密度＝質量÷体積。密度だけで物質名を必ず特定できるわけではない。"
        },
        {
          "title": "像を映す位置",
          "question": "焦点距離10cmの理想凸レンズで、物体距離を変えた比較は？",
          "records": [
            {
              "id": "e1",
              "text": "物体距離30cmのとき像距離15cm。"
            },
            {
              "id": "e2",
              "text": "焦点距離5cm、物体距離20cm。"
            },
            {
              "id": "e3",
              "text": "物体距離20cmのとき像距離20cm。"
            }
          ],
          "required": [
            "e1",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "焦点距離を変えた記録だけで物体距離の影響が分かる。"
            },
            {
              "id": "a2",
              "text": "焦点外のどこでも像の位置は同じ。"
            },
            {
              "id": "a3",
              "text": "同じレンズで物体を焦点に近づけると、実像は遠ざかった。"
            }
          ],
          "answer": "a3",
          "explanation": "物体距離が焦点距離より大きい理想薄レンズの計算例。像は倒立する。"
        },
        {
          "title": "展示の二つの条件",
          "question": "密度3g/cm³以上の標本を選び、焦点距離10cm・物体距離20cmでスクリーンを置く位置を決める。必要な三資料は？",
          "records": [
            {
              "id": "e1",
              "text": "A：40g、10cm³。"
            },
            {
              "id": "e2",
              "text": "B：60g、30cm³。"
            },
            {
              "id": "e3",
              "text": "台は青色。"
            },
            {
              "id": "e4",
              "text": "焦点距離10cm、物体距離20cmのとき実像距離20cm。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e4"
          ],
          "options": [
            {
              "id": "a1",
              "text": "Bを選び、スクリーンを10cmに置く。"
            },
            {
              "id": "a2",
              "text": "標本Aを選び、スクリーンをレンズの反対側20cmに置く。"
            },
            {
              "id": "a3",
              "text": "Aを選べばレンズの位置は無関係。"
            }
          ],
          "answer": "a2",
          "explanation": "Aは4g/cm³で条件を満たす。レンズの記録から実像位置を決定。モデルの値を実物で保証するものではない。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "標本の密度と凸レンズの実像の記録を読んで展示条件を選ぶ。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "標本A",
          "標本B",
          "箱の寸法"
        ],
        [
          "焦点外の記録",
          "別のレンズ",
          "同じレンズ"
        ],
        [
          "標本A",
          "標本B",
          "台の色",
          "光学記録"
        ]
      ],
      "relatedUnits": [
        "g7_02",
        "g7_06"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g8",
      "title": "観測機器の電力計画を立てろ",
      "tag": "学年別総合捜査",
      "grade": "中2",
      "brief": "理想抵抗器の電流と電力量を求め、二つの制約を満たす設定を選ぶ。",
      "stages": [
        {
          "title": "電流の比較",
          "question": "同じ20Ωの理想抵抗器で電圧だけを変えた記録は？",
          "records": [
            {
              "id": "e1",
              "text": "20Ωに1.5Vを加えると0.075A。"
            },
            {
              "id": "e2",
              "text": "10Ωに3Vを加えた記録。"
            },
            {
              "id": "e3",
              "text": "同じ20Ωに3Vを加えると0.15A。"
            }
          ],
          "required": [
            "e1",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "抵抗一定でも電流は常に同じ。"
            },
            {
              "id": "a2",
              "text": "抵抗も電圧も変えると電圧だけの影響が分かる。"
            },
            {
              "id": "a3",
              "text": "このモデルでは抵抗一定で電圧2倍なら電流も2倍。"
            }
          ],
          "answer": "a3",
          "explanation": "I＝V/R。一定温度の理想抵抗器で考えている。実際の家庭電源は扱わない。"
        },
        {
          "title": "使用した電力量",
          "question": "2Wの一定電力で使用時間だけを変えた記録は？",
          "records": [
            {
              "id": "e1",
              "text": "2Wの機器を60秒使った。"
            },
            {
              "id": "e2",
              "text": "同じ機器を120秒使った。"
            },
            {
              "id": "e3",
              "text": "4Wの機器を30秒使った。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "どちらも2J。"
            },
            {
              "id": "a2",
              "text": "60秒は120J、120秒は240J。時間2倍なら電力量も2倍。"
            },
            {
              "id": "a3",
              "text": "時間が2倍になると電力量は半分になる。"
            }
          ],
          "answer": "a2",
          "explanation": "電力量＝電力×時間。Wと秒を用いるとJ。"
        },
        {
          "title": "制約を満たす観測設定",
          "question": "100mA以上で観測し、60秒の電力量は30J以下にしたい。A・B・Cの理想抵抗器の設定をすべて比べよう。",
          "records": [
            {
              "id": "e1",
              "text": "電圧3V・抵抗20Ω・60秒。"
            },
            {
              "id": "e2",
              "text": "電圧3V・抵抗10Ω・60秒。"
            },
            {
              "id": "e3",
              "text": "電圧1.5V・抵抗20Ω・60秒。"
            },
            {
              "id": "e4",
              "text": "箱の色は灰色。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "Aのみ。150mA、0.45W、27Jで両方の条件を満たす。"
            },
            {
              "id": "a2",
              "text": "Bのみ。電力量が小さければ電流は不問。"
            },
            {
              "id": "a3",
              "text": "Cのみ。電流が大きければ電力量は不問。"
            }
          ],
          "answer": "a1",
          "explanation": "Aは0.15A・27J、Bは0.075A・6.75J、Cは0.3A・54J。I＝V/R、P＝VI、E＝Ptで計算する仮想モデル。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "理想抵抗器の電流と電力量を求め、二つの制約を満たす設定を選ぶ。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "1.5Vの記録",
          "別の回路",
          "3Vの記録"
        ],
        [
          "60秒",
          "120秒",
          "別の機器"
        ],
        [
          "設定A",
          "設定C",
          "設定B",
          "観測箱"
        ]
      ],
      "relatedUnits": [
        "g8_01",
        "g8_07"
      ]
    }
  },
  {
    "mission": {
      "id": "integrated-g9",
      "title": "水上観測ロボットの試験計画を解け",
      "tag": "学年別総合捜査",
      "grade": "中3",
      "brief": "台車の平均の速さと水中の浮力の計算記録から、二つの試験条件を満たす案を選ぶ。",
      "stages": [
        {
          "title": "走行記録",
          "question": "距離と時間を用いて台車A・Bの平均の速さを比べる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "8m進むのに4秒かかった。"
            },
            {
              "id": "e2",
              "text": "6m進むのに6秒かかった。"
            },
            {
              "id": "e3",
              "text": "Aは白、Bは青。"
            }
          ],
          "required": [
            "e1",
            "e2"
          ],
          "options": [
            {
              "id": "a1",
              "text": "AとBの平均の速さは同じ。"
            },
            {
              "id": "a2",
              "text": "Aは2m/s、Bは1m/sで、Aの平均の速さが大きい。"
            },
            {
              "id": "a3",
              "text": "台車の色で速さを判定できる。"
            }
          ],
          "answer": "a2",
          "explanation": "平均の速さ＝道のり÷時間。途中の速さや加速度はこの記録だけでは分からない。"
        },
        {
          "title": "浮力と重力",
          "question": "同じ水の中で完全に沈めた体積40cm³の試料の、浮力と重力を比べる記録は？",
          "records": [
            {
              "id": "e1",
              "text": "質量20g、浮力0.392N、重力0.196N。"
            },
            {
              "id": "e2",
              "text": "体積も質量も異なる試料の記録。"
            },
            {
              "id": "e3",
              "text": "質量80g、浮力0.392N、重力0.784N。"
            }
          ],
          "required": [
            "e1",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "静止して完全に沈めた状態から放す直後、Xは上向き、Yは下向きに動き始める。"
            },
            {
              "id": "a2",
              "text": "両方必ず浮き上がる。"
            },
            {
              "id": "a3",
              "text": "重いYの浮力がXより必ず大きい。"
            }
          ],
          "answer": "a1",
          "explanation": "同じ水で体積が同じなら完全に水中にあるときの浮力は同じ。放す直後の力の向きを比較した。"
        },
        {
          "title": "試験計画を決める",
          "question": "平均1.5m/s以上の台車と、完全に水中で静止した状態から放すと上向きに動き始める試料を組み合わせる。3案を比較しよう。",
          "records": [
            {
              "id": "e1",
              "text": "台車8m/4秒、試料は浮力0.392N・重力0.196N。"
            },
            {
              "id": "e2",
              "text": "台車6m/6秒、試料は浮力0.392N・重力0.196N。"
            },
            {
              "id": "e3",
              "text": "台車8m/4秒、試料は浮力0.392N・重力0.784N。"
            },
            {
              "id": "e4",
              "text": "ケースは同じ色。"
            }
          ],
          "required": [
            "e1",
            "e2",
            "e3"
          ],
          "options": [
            {
              "id": "a1",
              "text": "B。試料が上向きなら速さは不問。"
            },
            {
              "id": "a2",
              "text": "C。速さが十分なら浮力と重力は不問。"
            },
            {
              "id": "a3",
              "text": "Aだけが両方の試験条件を満たす。"
            }
          ],
          "answer": "a3",
          "explanation": "Aは平均2m/sで浮力が重力より大きい。Bは1m/s、Cは重力が浮力より大きい。これは別々の試験条件の仮想判定で、実際のロボットの性能・安全を保証しない。"
        }
      ]
    },
    "scene": {
      "place": "総合捜査資料室",
      "intro": "台車の平均の速さと水中の浮力の計算記録から、二つの試験条件を満たす案を選ぶ。 記録は学習用の架空データ。実物実験は先生の指示に従い、安全な方法で行う。",
      "zones": [
        [
          "台車A",
          "台車B",
          "台車の色"
        ],
        [
          "試料X",
          "別の試料",
          "試料Y"
        ],
        [
          "計画A",
          "計画B",
          "計画C",
          "外装"
        ]
      ],
      "relatedUnits": [
        "g9_01",
        "g9_05"
      ]
    }
  }
];
 const integratedIds=integrated.map(c=>c.mission.id),isIntegrated=id=>integratedIds.includes(id),integratedFor=grade=>integrated.find(c=>c.mission.id==="integrated-g"+grade)?.mission||null;
 const extraIds=Object.keys(extraScenes),allIds=[...ids,...extraIds],key=id=>"scidet_field_v1:"+id;
 const sceneFor=id=>Object.hasOwn(scenes,id)?scenes[id]:Object.hasOwn(extraScenes,id)?extraScenes[id]:integrated.find(c=>c.mission.id===id)?.scene||null;
 const get=id=>sceneFor(id)?Academy.data.missions.find(x=>x.id===id)||extraMissions.find(x=>x.id===id)||integrated.find(c=>c.mission.id===id)?.mission||null:null;
 const gradeChoices=["all","3","4","5","6","7","8","9"];
 const gradesFor=id=>{const grade=get(id)?.grade||"";const elementary=grade.match(/^小([3-6])(?:・([3-6]))?$/),middle=grade.match(/^中([1-3])$/);return elementary?[Number(elementary[1]),...(elementary[2]?[Number(elementary[2])]:[])]:middle?[Number(middle[1])+6]:[];};
 const listIds=grade=>grade==="all"?[...allIds]:gradeChoices.includes(String(grade))?allIds.filter(id=>gradesFor(id).includes(Number(grade))):[];
 function validate(){const errors=[];for(const id of [...allIds,...integratedIds]){const m=get(id),s=sceneFor(id);if(!m||s.zones.length!==m.stages.length){errors.push(id);continue;}for(let i=0;i<m.stages.length;i++)if(s.zones[i].length!==m.stages[i].records.length||new Set(s.zones[i]).size!==s.zones[i].length)errors.push(id+":"+i);if(s.checkpoint&&!Simulations.get(s.checkpoint))errors.push(id+":checkpoint");}return errors;}
 function fingerprint(m){let h=2166136261;for(const c of JSON.stringify({mission:m,scene:sceneFor(m.id)})){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
 const freshStage=stage=>({visited:new Set(),selected:new Set(),answer:null,passed:false,order:Scoring.shuffle(stage.options.length)});
 const stage=s=>s.mission.stages[s.index],work=s=>s.steps[s.index],allFound=s=>work(s).visited.size===stage(s).records.length;
 function create(id){const mission=get(id);if(!mission)return null;return {mission,scene:sceneFor(id),index:0,steps:mission.stages.map(freshStage),done:false,mastered:false,checkpointRecords:[],checkpointLoss:0,message:"",discovery:null,locked:false};}
 function find(s,id){if(s.done||work(s).passed||!stage(s).records.some(x=>x.id===id))return false;const fresh=!work(s).visited.has(id);work(s).visited.add(id);s.discovery={index:s.index,id,fresh};s.message=fresh?"観察記録を発見したよ。":"発見済みの観察記録を確認したよ。";return true;}
 function choose(s,id){if(s.done||work(s).passed||!work(s).visited.has(id))return false;s.discovery=null;const q=work(s).selected;if(q.has(id))q.delete(id);else q.add(id);s.message="";return true;}
 function answer(s,id){if(s.done||work(s).passed||!stage(s).options.some(x=>x.id===id))return false;s.discovery=null;work(s).answer=id;s.message="";return true;}
 function checkpointNeeded(s){return s.scene.checkpoint==="sim-mass"&&s.index===s.steps.length-1;}
 function checkpointReady(s){return !checkpointNeeded(s)||Simulations.goals(Simulations.get("sim-mass"),s.checkpointRecords).every(Boolean);}
 function selectLoss(s,n){if(!checkpointNeeded(s)||work(s).passed||![0,5,10].includes(n))return false;s.discovery=null;s.checkpointLoss=n;s.message="";return true;}
 function measure(s){if(!checkpointNeeded(s)||work(s).passed)return false;s.discovery=null;const p={water:100,salt:10,loss:s.checkpointLoss};if(s.checkpointRecords.some(r=>r.loss===p.loss)){s.message="その条件は記録済み。別の条件を調べよう。";return false;}s.checkpointRecords.push(p);s.message="質量モデルの観察記録を追加したよ。";return true;}
 function submit(s){if(s.done||work(s).passed)return false;s.discovery=null;if(!allFound(s)){s.message="まだ調べていない場所があるよ。すべての記録を確認しよう。";return false;}if(!checkpointReady(s)){s.message="鑑定台で、水が出ない場合と出る場合を比較しよう。";return false;}const r=Academy.evaluate(stage(s),work(s).selected,work(s).answer);if(!r.ok){s.message=[r.missing?"必要な証拠がまだあるよ。":"",r.extra?"今回の結論には不要な証拠があるよ。":"",!r.answerOk?"結論をもう一度考えよう。":""].filter(Boolean).join(" ");return false;}work(s).passed=true;s.message="推理に成功！ 次の捜査へ進もう。";return true;}
 function advance(s){if(s.done||!work(s).passed)return false;if(s.index===s.steps.length-1){s.done=true;s.mastered=true;}else s.index++;s.discovery=null;s.message="";return true;}
 function snapshot(s){return {version:1,fingerprint:fingerprint(s.mission),index:s.index,steps:s.steps.map(x=>({visited:[...x.visited],selected:[...x.selected],answer:x.answer,passed:x.passed})),done:s.done,mastered:s.mastered,checkpointRecords:s.checkpointRecords,checkpointLoss:s.checkpointLoss};}
 function load(storage,id){const s=create(id);if(!s)return null;try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version>1){s.locked=true;s.message="新しい版の捜査記録を保護しています。";return s;}if(d?.version!==1||d.fingerprint!==fingerprint(s.mission))return s;
   const m=Simulations.get("sim-mass");if(s.scene.checkpoint)for(const p of Array.isArray(d.checkpointRecords)?d.checkpointRecords.slice(0,3):[])if(Simulations.valid(m,p)&&p.water===100&&p.salt===10&&!s.checkpointRecords.some(x=>x.loss===p.loss))s.checkpointRecords.push({water:100,salt:10,loss:p.loss});if([0,5,10].includes(d.checkpointLoss))s.checkpointLoss=d.checkpointLoss;
   for(let i=0;i<s.steps.length;i++){const a=s.steps[i],st=s.mission.stages[i],b=d.steps?.[i];if(!b||typeof b!=="object")break;const valid=new Set(st.records.map(r=>r.id));a.visited=new Set(Array.isArray(b.visited)?b.visited.filter(x=>valid.has(x)):[]);a.selected=new Set(Array.isArray(b.selected)?b.selected.filter(x=>a.visited.has(x)):[]);a.answer=st.options.some(x=>x.id===b.answer)?b.answer:null;a.passed=b.passed===true&&a.visited.size===st.records.length&&Academy.evaluate(st,a.selected,a.answer).ok&&(i!==s.steps.length-1||!s.scene.checkpoint||Simulations.goals(m,s.checkpointRecords).every(Boolean));s.index=i;if(!a.passed)break;if(i===s.steps.length-1){s.done=d.done===true;break;}if(Number.isInteger(d.index)&&d.index<=i)break;}
   s.mastered=s.done||d.mastered===true;
   return s;
 }catch{s.message="途中記録を読み込めませんでした。";return s;}}
 function save(storage,s){if(s.locked)return false;try{const raw=storage.getItem(key(s.mission.id));if(raw!==null)try{if(JSON.parse(raw)?.version>1)return false;}catch{}s.mastered=s.mastered||load(storage,s.mission.id).mastered;storage.setItem(key(s.mission.id),JSON.stringify(snapshot(s)));return true;}catch{return false;}}
 function replay(storage,id){const previous=load(storage,id);if(!previous)return null;const s=create(id);s.mastered=previous.mastered;s.locked=previous.locked;return s;}
 const completed=storage=>ids.filter(id=>load(storage,id)?.mastered).length;
 const totalCompleted=storage=>allIds.filter(id=>load(storage,id)?.mastered).length;
 const integratedCompleted=storage=>integratedIds.filter(id=>load(storage,id)?.mastered).length;
 return {ids,allIds,extraIds,integratedIds,isIntegrated,integratedFor,integratedCompleted,extraScenes,sceneFor,scenes,get,key,gradeChoices,gradesFor,listIds,validate,create,stage,work,allFound,find,choose,answer,checkpointNeeded,checkpointReady,selectLoss,measure,submit,advance,snapshot,load,save,replay,completed,totalCompleted};
})();
