const Simulations=(function makeSim(){
 const definitions=[
 {id:"sim-pendulum",lab:"lab-pendulum",title:"ふりこの周期を測る",grade:"小5",description:"小さい振れ幅の理想的なふりこ。空気抵抗を無視し、重力加速度を9.8m/s²とした計算モデルで、長さとおもりの質量を比べよう。",params:[["length","ふりこの長さ","cm",[25,50,100],50],["mass","おもりの質量","g",[25,50,100],50]],cols:[["1往復","秒"],["10往復","秒"]],tasks:["おもりを同じにし、長さだけ変えた2つの記録を集める。","長さを同じにし、おもりだけ変えた2つの記録を集める。"],question:"小さい振れ幅のモデルでは、周期を変える条件は？",options:["長さ。長いほど周期が長くなり、質量だけ変えても周期は同じ。","おもりの質量だけ。重いほど必ず周期が長い。","どの条件を変えても周期は同じ。"],correct:0,explain:"小さい振れ幅の理想ふりこでは T = 2π√(L/g)。長さを4倍にすると周期は2倍になる。おもりの質量は式に含まれない。実際の実験には測定誤差などがある。",real:"先生とふりこ実験器を使い、振れ幅を小さくそろえて数往復の時間を測ろう。おもりの落下や接触に注意。"},
 {id:"sim-lever",lab:"lab-lever",title:"てこをつり合わせる",grade:"小6",description:"左側は100gのおもりを支点から20cmの位置に固定。棒の重さや摩擦を無視した理想てこで、右側の重さと距離を調べよう。",params:[["mass","右のおもり","g",[50,100,200],100],["distance","右の距離","cm",[10,20,40],20]],cols:[["右の積","g・cm"],["結果",""]],tasks:["つり合う条件を2通り見つける。","つり合う条件と同じ重さで距離だけを変え、つり合わない記録も集める。"],question:"水平なてこがつり合う条件は？",options:["左右の重さだけが同じ。","左右の重さ×支点からの距離の積が等しい。","右側の距離が長いときは必ずつり合う。"],correct:1,explain:"水平な理想てこでは左右の力×支点からの垂直距離が等しいとつり合う。同じ重力のもとでは質量（g）×距離（cm）で比較できる。g・cmはこの比較用の表記で、力のモーメントのSI単位ではない。",real:"先生のもと軽い教材用おもりとてこ実験器で確かめよう。指はさみ・落下に注意。"},
 {id:"sim-mass",lab:"lab-mass",title:"消えた質量を追跡する",grade:"小5",description:"水と食塩の量を選び、水が外へ出なかった場合と水だけが外へ出た場合を比べる仮想計算。室温の食塩水を想定し、実際の加熱や密閉操作は行わない。",params:[["water","初めの水","g",[50,100,150],100],["salt","食塩","g",[5,10],10],["loss","外へ出た水","g",[0,5,10],0]],cols:[["初めの質量","g"],["後の質量","g"],["減った質量","g"]],tasks:["水・食塩の初めの量をそろえ、水が出なかった記録と出た記録を集める。"],question:"このモデルで全体の質量が減った理由は？",options:["食塩が見えなくなったから。","食塩が消滅したから。","水だけが外へ出たから。その分だけ質量が減った。"],correct:2,explain:"水と食塩の合計は、溶かすだけなら変わらない。水が5g外へ出たなら容器内に残った物質の合計は5g減る。容器の質量は含めていない。",real:"学校では先生と水・食塩をこぼさず溶かし、電子てんびんで前後の質量を比べよう。硬い密閉容器を加熱しない。"},
 {id:"sim-air",lab:"lab-air",title:"空気の体積を変える",grade:"小4・発展",description:"一定温度・一定量の理想気体モデル。初めの体積と絶対圧力の倍率を選んで変化を調べる。実際の密閉容器を押したり加熱したりする操作ではない。",params:[["volume","初めの体積","mL",[20,30,40],20],["pressure","絶対圧力","倍",[1,1.5,2],1]],cols:[["圧縮後の体積","mL"],["減った体積","mL"]],tasks:["同じ初めの体積で、圧力1倍と2倍の記録を集める。"],question:"一定温度で同じ量の空気を圧縮すると？",options:["圧力が大きくなると体積が小さくなる。","圧力が大きくなると空気が消滅する。","圧力を変えても体積は必ず同じ。"],correct:0,explain:"一定温度・一定量の理想気体では圧力と体積の積が一定（ボイルの法則）。絶対圧力を2倍にすると体積は半分になる。水は空気より非常に圧縮されにくい。",real:"先生が用意した安全な専用器具の観察記録を比べよう。硬い密閉容器を無理に押したり加熱したりしない。"} ,
 {"id":"sim-sound","lab":"lab-sound","title":"音の波形を読み解く","grade":"小3・中1発展","description":"正弦波のモデルで、1秒間にふるえる回数（周波数）とふれの大きさ（振幅）を別々に調べよう。音は再生しない。","params":[["frequency","周波数","Hz",[100,200,400],200],["amplitude","振幅（相対値）","倍",[1,2,3],1]],"cols":[["1回のふるえ","ms"],["振幅（相対値）","倍"]],"tasks":["振幅を同じにし、周波数だけ変えた2つの記録を集める。","周波数を同じにし、振幅だけ変えた2つの記録を集める。"],"question":"音の高さと振幅を別々に考えると？","options":["振幅だけで音の高さが決まる。","周波数が大きいほど高い音に対応し、振幅だけ変えるとふれの大きさが変わる。","周波数と振幅は必ず同時に変わる。"],"correct":1,"explain":"正弦波の周期は周波数の逆数。周波数は音の高さに関係する。ほかの条件が同じなら振幅が大きい波は一般に強い音に対応するが、感じる音の大きさは周波数などにも依存する。振幅は相対値で、実測した音圧ではない。","real":"学校では先生と小さな楽器の振動を観察する。音を耳に近づけず、大きな音を出さない。"},
 {"id":"sim-ohm","lab":null,"title":"電流と抵抗の謎を解く","grade":"中2","description":"一定温度で抵抗値が一定の理想抵抗器を考える。電圧と抵抗を選び、電流の変化を計算で比較しよう。実際の配線はしない。","params":[["voltage","電圧","V",[1.5,3,6],3],["resistance","抵抗","Ω",[10,20,30],20]],"cols":[["電流","mA"],["電流","A"]],"tasks":["抵抗を同じにし、電圧だけ変えた2つの記録を集める。","電圧を同じにし、抵抗だけ変えた2つの記録を集める。"],"question":"この理想抵抗器を流れる電流について言えることは？","options":["抵抗が同じなら、電圧を2倍にすると電流は2倍。電圧が同じなら、抵抗を2倍にすると電流は半分になる。","抵抗を大きくするほど電流も必ず大きくなる。","電流は電圧や抵抗によらず一定である。"],"correct":0,"explain":"オームの法則 I = V/R。Iは電流（A）、Vは電圧（V）、Rは抵抗（Ω）。1A＝1000mA。抵抗が一定の理想モデルであり、すべての実物がどんな条件でも同様に振る舞うわけではない。","real":"実験は先生が用意する低電圧の教材用電源・抵抗器・測定器で、指示に従って行う。コンセントや電源の短絡を試さない。"},
 {"id":"sim-buoyancy","lab":null,"title":"浮く・沈むの証拠を集める","grade":"中3","description":"密度1.0g/cm³の水の中で、物体が完全に水中にある瞬間を計算する。水の抵抗や物体の変形を無視し、重力と浮力を比べよう。","params":[["volume","物体の体積","cm³",[20,40,60],40],["mass","物体の質量","g",[20,40,80],40]],"cols":[["浮力","N"],["重力","N"],["放した直後の傾向",""]],"tasks":["質量を同じにし、体積だけ変えた2つの記録を集める。","体積を同じにし、質量だけ変えた2つの記録を集める。"],"question":"完全に水中にある物体の浮力と重力について言えることは？","options":["同じ体積でも物体が重いほど浮力が大きくなる。","浮力と重力は必ず同じになる。","同じ水では、浮力は押しのけた水の体積に関係し、物体の質量が増すと重力が大きくなる。"],"correct":2,"explain":"アルキメデスの原理：浮力は押しのけた水に働く重力に等しい。完全に水中にあるなら浮力は水の密度×物体の体積×重力加速度。浮力が重力より大きい物体は上向きに動き始め、小さい物体は下向きに動き始める。水面に達した後のつり合いとは区別する。重力加速度は9.8m/s²とする。","real":"先生と軽い安全な教材、水槽、ばねばかりを用いて、同じ物体が空気中と水中で示す力を比較する。深い水場で試さない。"},
 {"id":"sim-dissolve","lab":null,"title":"物のとけ方を調べる","grade":"小5・中1","description":"食塩とみょうばんを水に入れて混ぜよう。水の量や温度で、とける量はどう変わるかな？","params":[["substance","とかす物","",[0,1],0],["water","水の量","g",[50,100,150],100],["temperature","水の温度","℃",[20,40,60],20],["amount","入れる量","g",[5,15,30,60,90],30]],"cols":[["とけた量","g"],["とけ残り","g"]],"tasks":["同じ物・温度・入れる量で、水の量だけ変え、どちらにもとけ残りがある記録を比べる。","食塩で水の量・入れる量をそろえ、20℃と60℃でどちらにもとけ残りがある記録を集める。","みょうばんでも同じように20℃と60℃を比べる。"],"question":"水の量と温度によって、物がとける限度はどう変わる？","options":["水を増やすと多くとける。温度の影響は物によって異なり、みょうばんは食塩より大きく変化する。","水の量は関係なく、温度だけで決まる。","どの物も温度を上げると必ず同じ割合でたくさんとける。"],"correct":0,"explain":"一定の温度では、同じ物がとける限度は水の量に比例する。食塩は20〜60℃でとける限度が少し増え、カリウムみょうばん（12水和物）は大きく増える。とけた物は消滅しない。かき混ぜる速さと、とける限度は別のもの。","real":"先生の指示で食塩とカリウムみょうばん（12水和物）を使い、同じ量ずつ加えて十分に混ぜる。温かい水の扱い・やけどに注意。焼きみょうばんは別の物質量になる。"},
 {"id":"sim-compression","lab":null,"title":"空気と水を押し縮める","grade":"小4・中学発展","description":"同じ量の空気と水を入れた注射器に、同じ圧力をかけて比べよう。","params":[["volume","初めの体積","mL",[20,30,40],40],["pressure","絶対圧力","倍",[1,1.5,2],1]],"cols":[["空気の体積","mL"],["水の体積（近似）","mL"],["空気の減少量","mL"],["水の減少量（近似）","mL"]],"tasks":["初めの体積をそろえ、押さないとき（1倍）と強く押したとき（2倍）の記録を比べる。","別の初めの体積でも、押さないときと強く押したときを比べる。"],"question":"同じ量の空気と水に同じ圧力をかけると？","options":["空気のほうが大きく縮む。水はほとんど縮まない。","水のほうが大きく縮む。","空気と水は必ず同じ割合で縮む。"],"correct":0,"explain":"空気は圧縮されやすく、水は圧縮されにくい。空気の量と温度を一定にした理想気体では、絶対圧力を2倍にすると体積は半分。水もわずかに縮むが、この条件では目盛りで区別できないほど小さい。","real":"学校では先生が用意した安全な教材用の注射器（針なし）で観察しよう。空気を含まない水で比較し、無理に押したり、先端を人に向けたりしない。"},
 {"id":"sim-circuit","lab":null,"title":"電気の通り道をつくる","grade":"小3・4／中2発展","description":"乾電池と豆電球を選び、導線をつないでスイッチを入れよう。つなぎ方で明るさはどう変わるかな？","params":[["battery","乾電池","",[1,2,3],1],["lamps","豆電球","",[1,2,3],1],["wire","導線","",[0,1],0],["switch","スイッチ","",[0,1],0]],"cols":[["点灯",""],["全体の電流","mA"],["豆電球1個の電流","mA"],["1個の電力（モデル）","W"]],"tasks":["乾電池・豆電球をそろえ、スイッチを入れたまま導線を外した状態とつないだ状態を比べる。","導線をつないだままスイッチの入・切を比べる。","同じ豆電球で、乾電池1個・2個直列・2個並列の点灯を比べる。","同じ乾電池で、豆電球2個を直列・並列につないだ点灯を比べる。"],"question":"電流が流れる条件と、つなぎ方の違いを考えよう。","options":["回路が閉じると電流が流れる。同じ乾電池を直列にすると電圧が加わり、並列では1個と同じ電圧になる。","導線が途中で切れていても、スイッチを入れれば必ず点灯する。","乾電池や豆電球の直列・並列は、いつも同じ結果になる。"],"correct":0,"explain":"回路を一周する導線がつながり、スイッチが閉じると電流が流れる。理想的な同じ乾電池を同じ向きに直列につなぐと電圧が加わり、並列では1個と同じ電圧になる。豆電球の直列では全体の抵抗が増え、並列では各豆電球に電源と同じ電圧がかかる。このモデルでは抵抗一定と仮定し、1個あたりの電力で明るさを比較する。実物の豆電球は温度で抵抗が変わり、乾電池には内部抵抗がある。","real":"実際の実験は先生の指示で、同じ種類の教材用乾電池と定格に合う豆電球を使う。乾電池の両端を導線だけでつながない。違う種類・残量の乾電池を並列につながない。コンセントは使わない。"},
 {"id":"sim-optics","lab":null,"title":"光の進み方を追跡する","grade":"小3・中1","description":"鏡、水、ガラスの境目に光を当てよう。光の進む角度を変えると、どこへ進むかな？","params":[["boundary","光が進む場所","",[0,1,2,3,4],0],["angle","入射角","°",[0,15,30,45,60,75],30]],"cols":[["反射角","°"],["屈折角",""],["光の進み方",""]],"tasks":["鏡で異なる2つの入射角を記録し、反射角と比べる。","同じ0°より大きい入射角で、空気から水・ガラスへ進む光を比べる。","水から空気へ進む光で、屈折する場合と全反射する場合を記録する。"],"question":"光が境目に当たるときの進み方は？","options":["反射角は入射角と等しい。屈折の角度は物質の組み合わせで変わり、全反射が起こる場合もある。","光はどんな境目でも必ず直進する。","入射角は境目の面から測り、反射角は入射角の2倍になる。"],"correct":0,"explain":"入射角・反射角・屈折角は、境目に垂直な法線から測る。反射では入射角と反射角が等しい。屈折はスネルの法則 n₁sinθ₁=n₂sinθ₂ で表せる。光が屈折率の大きい物質から小さい物質へ進むとき、入射角が臨界角を超えると全反射する。空気1.00、水1.33、ガラス1.50の近似値を使う。","real":"学校では先生の指示で光源・鏡・透明な教材を使い、光の道すじを観察しよう。太陽や強い光源、レーザーを直接見たり、人に向けたりしない。"},
 {"id":"sim-lens","lab":null,"title":"凸レンズで像を映す","grade":"中1","description":"焦点距離10cmの凸レンズを使い、物体とスクリーンの位置を変えて像を調べよう。","params":[["objectDistance","物体からレンズまで","cm",[5,10,15,20,30],15],["screenDistance","レンズからスクリーンまで","cm",[10,15,20,30,40],20]],"cols":[["像の種類",""],["像の位置",""],["像の大きさ",""],["スクリーン",""]],"tasks":["物体の位置を同じにし、スクリーンを動かして鮮明に映る場合と映らない場合を比べる。","スクリーンに鮮明な像を映し、拡大・等倍・縮小の3種類の記録を集める。","同じスクリーン位置で、物体を焦点上と焦点の内側に置いた記録を集める。"],"question":"凸レンズでできる像について、正しい説明は？","options":["焦点の外側では倒立した実像ができる。焦点の内側では正立した拡大虚像が見え、スクリーンには鮮明な像を映せない。","物体の位置に関係なく、スクリーンをどこに置いても同じ大きさの像が映る。","焦点上では、必ず焦点距離と同じ位置に実像ができる。"],"correct":0,"explain":"薄い凸レンズの近軸モデルでは 1/f=1/u+1/v。fは焦点距離、uは物体距離、vは像距離。u>fではレンズの反対側に倒立実像ができ、スクリーンをその位置に置くと鮮明に映る。u=2fで等倍、f<u<2fで拡大、u>2fで縮小。u=fでは光が平行に進み、有限距離に像が結ばれない。u<fでは物体側に正立拡大虚像ができる。虚像はレンズ越しに見るものでスクリーンには映せない。","real":"先生が用意した光学台・教材用光源・凸レンズ・スクリーンで実験しよう。凸レンズで太陽を見たり、太陽光を集めたりしない。強い光源を直接見ない。"},
 {"id":"sim-electromagnet","lab":null,"title":"電磁石の強さを調べる","grade":"小5・中2","description":"コイルの巻き数・電流・鉄心・電流の向きを変え、電磁石の働きを比べよう。","params":[["turns","コイルの巻き数","回",[50,100,200],100],["current","通電時の電流","A",[0.1,0.2,0.3],0.2],["core","コイルの中","",[0,1],1],["direction","電流の向き","",[0,1],0],["switch","スイッチ","",[0,1],0]],"cols":[["実際の電流","A"],["巻き数×電流","A・回"],["左端",""],["右端",""],["磁界の状態",""]],"tasks":["鉄心・電流・向きをそろえて通電し、巻き数だけを変えた記録を比べる。","鉄心・巻き数・向きをそろえて通電し、電流だけを変えた記録を比べる。","巻き数・電流・向きをそろえて通電し、鉄心がある場合とない場合を比べる。","同じ条件で、スイッチを入れた場合と切った場合を比べる。","同じ巻き数・電流・鉄心で通電し、電流の向きだけを逆にした記録を比べる。"],"question":"電磁石の働きについて正しい説明は？","options":["同じコイルの形なら巻き数や電流を増やすと磁界が強くなる傾向がある。鉄心で強まりやすく、電流の向きを逆にすると極が逆になる。","巻き数と電流は関係なく、電流の向きを逆にしても極は変わらない。","電流を切ってもコイルが作る磁界の強さは必ず同じである。"],"correct":0,"explain":"一定の形状のコイルでは巻き数Nと電流Iの積（アンペアターン）が励磁の指標になる。鉄心は磁界を強める働きがあるが、実際の磁束密度は材質、形状、空隙、飽和などにも依存する。電流の向きが逆になるとコイルのN極・S極も逆になる。電流を切るとコイルが作る磁界はなくなるが、鉄心には残留磁化が残ることがある。","real":"先生が用意した定格に合う教材用コイルと低電圧電源で実験しよう。長時間の通電や短絡を避け、発熱に注意する。モデルの電流値は実物の安全な設定を示さない。"},
 {"id":"sim-indicator","lab":"lab-litmus","title":"謎の水溶液を鑑定する","grade":"小6・中3","description":"基準試料A・B・Cで指示薬の働きを確かめ、謎の試料D・E・Fの性質を調べよう。すべて無色透明の仮想試料だよ。","params":[["sample","水溶液","",[0,1,2,3,4,5],0],["indicator","指示薬","",[0,1,2],0]],"cols":[["調べた後の色",""],["色の変化",""]],"tasks":["基準試料A・B・Cを青色と赤色のリトマス紙で調べ、6件の記録を集める。","基準試料A・B・CをBTB溶液で調べ、3件の記録を集める。","謎の試料D・E・FをそれぞれBTB溶液と少なくとも1種類のリトマス紙で調べ、2種類以上の証拠を集める。"],"question":"謎の試料D・E・Fはそれぞれ何性かな？ 観察記録を比べて鑑定しよう。","options":["Dはアルカリ性、Eは中性、Fは酸性。","Dは酸性、Eはアルカリ性、Fは中性。","Dは中性、Eは酸性、Fはアルカリ性。"],"correct":0,"explain":"このモデルでは、酸性の試料は青色リトマス紙を赤色にし、アルカリ性の試料は赤色リトマス紙を青色にする。中性の基準試料はどちらも変化しない。BTB溶液は酸性の代表試料で黄色、中性で緑色、アルカリ性の代表試料で青色になる。D・E・Fを複数の指示薬で比べるとDがアルカリ性、Eが中性、Fが酸性と分かる。実際の指示薬には変色域があり、弱い酸性・アルカリ性は判別が難しい場合がある。色だけで正確なpHや物質名は分からない。","real":"学校では先生が用意した試料を、指示と保護具のもとで調べよう。正体の分からない液体や家庭の洗剤を混ぜない。試料をなめたり直接触ったりしない。"}
 ,{
  id:"sim-germination",lab:"lab-germination",title:"種子が発芽する条件を調べる",grade:"小5",
  description:"同じ種類の健康なインゲンマメの種子で、根が出るまでを比べる模式実験。水・空気・温度・光・肥料のうち、1つだけ条件を変えて調べよう。",
  params:[["moisture","水","",[0,1],1],["oxygen","空気","",[0,1],1],["warmth","温度","",[0,1],1],["light","光","",[0,1],1],["fertilizer","肥料","",[0,1],0]],
  cols:[["発芽の観察",""],["種子の様子",""]],
  tasks:["空気と温度を発芽に適した条件にそろえ、水だけを変えた記録を比べる。光と肥料もそろえる。","水と温度を発芽に適した条件にそろえ、空気だけを変えた記録を比べる。光と肥料もそろえる。","水と空気を発芽に適した条件にそろえ、温度だけを変えた記録を比べる。光と肥料もそろえる。","水・空気・温度を発芽に適した条件にそろえ、光だけを変えて比べる。肥料もそろえる。","水・空気・温度を発芽に適した条件にそろえ、肥料だけを変えて比べる。光もそろえる。"],
  question:"このインゲンマメの実験で、発芽に必要だった条件は？",
  options:["水・空気・適した温度。光や肥料がなくても、種子の中の養分を使って発芽できる。","水だけあれば、空気や温度には関係なく発芽する。","光と肥料が両方なければ、インゲンマメは発芽できない。"],correct:0,
  explain:"インゲンマメの発芽には水・空気・適した温度が必要で、種子にたくわえられた養分が使われる。この実験では光や肥料がなくても根が出る。発芽できることと、その後よく育つことは分けて考えよう。光に対する発芽の性質は植物の種類で異なり、すべての種子に同じ結果を当てはめることはできない。",
  real:"先生と同じ種類の種子を複数ずつ用意し、調べる条件だけを変えて比べよう。低温の比較では明るさもそろえる。1粒の結果だけで決めず、観察後は育てられる条件に戻して大切に育てよう。"
 },{
  id:"sim-growth",lab:null,title:"発芽した苗の成長を比べる",grade:"小5",
  description:"同じくらいに育ったインゲンマメの苗から始める模式実験。肥料分を含まない栽培用の砂を使い、水・空気・温度・観察期間をそろえて、光と肥料の働きを比べよう。",
  params:[["light","光","",[0,1],1],["fertilizer","肥料","",[0,1],0]],
  cols:[["葉の様子",""],["育ち方",""]],
  tasks:["適量の肥料を与えて、光だけを変えた苗の記録を比べる。","光に当てて、肥料だけを変えた苗の記録を比べる。"],
  question:"この実験の苗が、その後よく育つために関係する条件は？",
  options:["光だけが関係し、肥料を与えても育ち方は変わらない。","水・空気・温度をそろえると、光や適量の肥料が育ち方に関係する。肥料がなくても、しばらくは成長する。","肥料さえあれば、光がなくても同じように緑色で丈夫に育つ。"],correct:1,
  explain:"同じくらいの苗を同じ期間育てると、光に当てて適量の肥料を与えた苗はよく育つ。肥料分のない砂でも、肥料を与えない苗がすぐに成長を止めるわけではないが、葉の数や色などに違いが見られる。光を遮ると、肥料があっても葉が黄色っぽく、茎が細くなる例がある。茎の長さだけで育ちのよさを決めず、葉の色や広がりも比べよう。",
  real:"先生が用意した同じくらいの苗を使い、水の量・温度・鉢・栽培用の砂・期間をそろえる。肥料は指定された量を守る。光を遮る箱は通気と温度にも配慮し、観察後は苗を育てやすい場所に戻そう。"
 }
 ];
 definitions.push(...[
  {
    "id": "sim-permanent-magnet",
    "lab": null,
    "title": "磁石のひみつを調べる",
    "grade": "小3",
    "description": "棒磁石のN極・S極を、鉄やアルミニウムなどの物、別の磁石の極に近づけて比べる模式実験。",
    "params": [
      [
        "pole",
        "手元の磁石の極",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "testPiece",
        "近づける物・極",
        "",
        [
          0,
          1,
          2,
          3,
          4,
          5,
          6
        ],
        0
      ]
    ],
    "cols": [
      [
        "観察した動き",
        ""
      ]
    ],
    "tasks": [
      "同じ極で鉄とアルミニウムを比べる。",
      "同じ極で鉄と銅・プラスチック・木を比べる。",
      "N極とS極をそれぞれ同じ極・違う極に近づけて比べる。"
    ],
    "question": "この実験から、磁石について言えることは？",
    "options": [
      "鉄はどちらの極にも引き付けられる。磁石同士は同じ極でしりぞけ合い、違う極で引き合う。",
      "金属ならすべて同じように引き付けられる。",
      "N極は何でも引き付け、S極は何でもしりぞける。"
    ],
    "correct": 0,
    "explain": "鉄は磁石のどちらの極にも引き付けられる。アルミニウムや銅は普通の棒磁石を近づける学校の観察では鉄のような強い引力が見られない。磁石同士は同極で反発、異極で引き合う。物の形や距離による力の大きさは扱わない。",
    "real": "学校では先生が用意した教材用磁石と安全な試料を使う。小さな磁石は口に入れない。電子機器や医療機器に近づけない。"
  },
  {
    "id": "sim-combustion",
    "lab": null,
    "title": "ものの燃え方と空気を調べる",
    "grade": "小6",
    "description": "同じろうそくの燃焼を、酸素を含む空気の供給が異なる仮想観察記録で比較する。実際に火は使わない。",
    "params": [
      [
        "gasSupply",
        "空気の条件",
        "",
        [
          0,
          1,
          2
        ],
        0
      ],
      [
        "burnStep",
        "観察の時点",
        "",
        [
          0,
          1,
          2
        ],
        0
      ]
    ],
    "cols": [
      [
        "炎の観察",
        ""
      ],
      [
        "酸素の変化",
        ""
      ],
      [
        "二酸化炭素の変化",
        ""
      ]
    ],
    "tasks": [
      "空気の供給が続く条件と限られる条件の観察後を比較する。",
      "酸素が非常に少ない条件と供給が続く条件を観察後に比較する。",
      "供給が限られる同じ条件で、前・途中・後の記録を集める。"
    ],
    "question": "ろうそくの燃焼と空気について言えることは？",
    "options": [
      "空気中の窒素だけが使われ、酸素は変化しない。",
      "燃焼には酸素が必要で、ろうそくが燃えると酸素が使われ、二酸化炭素などができる。",
      "酸素がなくても、ろうそくは同じように燃え続ける。"
    ],
    "correct": 1,
    "explain": "ろうそくの主成分である炭化水素が燃えると酸素が使われ、十分な酸素がある燃焼では二酸化炭素と水が生じる。酸素の供給が限られると燃焼は続かなくなる。このモデルは定性的な観察例で、燃焼時間、消火に至る酸素濃度、室内の安全性は予測しない。",
    "real": "火を使う実験は先生が安全を管理する学校でのみ行う。家庭で再現する必要はない。"
  },
  {
    "id": "sim-water-convection",
    "lab": null,
    "title": "水の温まり方を追跡する",
    "grade": "小4",
    "description": "はじめは同じ温度の静かな水。片側の下部または上部を温める仮想モデルで、温かい水の移動と温まり方を比べる。",
    "params": [
      [
        "heatLocation",
        "温める位置",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "heatStep",
        "観察の時点",
        "",
        [
          0,
          1,
          2
        ],
        0
      ]
    ],
    "cols": [
      [
        "上部",
        ""
      ],
      [
        "中部",
        ""
      ],
      [
        "下部",
        ""
      ],
      [
        "水の動き",
        ""
      ]
    ],
    "tasks": [
      "下部を温める同じ条件で、はじめ・途中・観察後を比べる。",
      "上部を温める同じ条件で、はじめ・途中・観察後を比べる。",
      "同じ観察後の時点で温める位置だけを変えて比べる。"
    ],
    "question": "普通の室温の水を下から温めると、どのように全体が温まる？",
    "options": [
      "温かい水は必ず下へ沈み続ける。",
      "水は動かず、すべての場所が同時に同じ温度になる。",
      "温められた水が上がり、周りの水も動いて熱が運ばれる。"
    ],
    "correct": 2,
    "explain": "室温付近の水は温まると密度が小さくなるため、周囲より温かい水が上がり、周囲の比較的冷たい水が下がる自然対流が起きる。上から温めると温かい水が上にとどまりやすく、下への熱の移動は比較的ゆっくり。熱伝導も起きる。水の4℃付近の例外、容器・熱源・時間の定量予測は扱わない。",
    "real": "学校では先生が管理する実験器具で観察する。加熱や熱い水を家庭で再現しない。"
  },
  {
    "id": "sim-moon-phase",
    "lab": null,
    "title": "月と太陽の位置関係を調べる",
    "grade": "小6・中3発展",
    "description": "太陽を右に固定した地球中心の模式図で月の位置を変え、地球から見える明るい部分を比べよう。距離や大きさは実寸比ではない。",
    "params": [
      [
        "moonAngle",
        "地球から見た月の位置（太陽の方向が0°）",
        "°",
        [
          0,
          45,
          90,
          135,
          180,
          225,
          270,
          315
        ],
        90
      ]
    ],
    "cols": [
      [
        "月の見え方",
        ""
      ],
      [
        "明るく見える面積（概算）",
        "%"
      ],
      [
        "太陽との離角",
        "°"
      ]
    ],
    "tasks": [
      "0°・90°・180°の3つの位置を記録する。",
      "45°と315°を比べて、光る割合が同じでも見える側が異なることを確認する。",
      "90°と270°を比べる。"
    ],
    "question": "月の形が変わって見える主な理由は？",
    "options": [
      "月は球で、太陽に照らされる半分のうち地球から見える明るい部分が、位置関係で変わるから。",
      "いつも地球の影が月にかかるから。",
      "月が自分で光をつけたり消したりするから。"
    ],
    "correct": 0,
    "explain": "月は太陽の光を反射する。太陽・地球・月の位置関係で、地球から見える明るい面の割合が変わる。通常の満ち欠けは地球の影ではなく、月食とは別。模式図は軌道面の北側から見た配置で、月面の見え方は北を上にした説明用。実際の空での傾きは時刻・場所で変わる。月の軌道の傾きや日食・月食は省略する。",
    "real": "先生と安全な場所で月の形を記録し、観察日や時刻も書こう。太陽を直接見ない。"
  }
]);
 definitions.push(...[
  {
    "id": "sim-water-states",
    "lab": null,
    "title": "水のすがたの変化を追う",
    "grade": "小4",
    "description": "氷・水・水蒸気の間の変化を、5種類の仮想観察場面と3つの時点で追跡する。水蒸気は目に見えない気体で、白い湯気とは区別する。",
    "params": [
      [
        "stateProcess",
        "調べる変化",
        "",
        [
          0,
          1,
          2,
          3,
          4
        ],
        0
      ],
      [
        "stateStep",
        "観察の時点",
        "",
        [
          0,
          1,
          2
        ],
        0
      ]
    ],
    "cols": [
      [
        "観察した水のすがた",
        ""
      ],
      [
        "起こる変化",
        ""
      ]
    ],
    "tasks": [
      "氷がとける場面と水が凍る場面を、それぞれ前・途中・後で記録する。",
      "常温での蒸発と沸騰を、それぞれ前・途中・後で比較する。",
      "水蒸気が冷えて水滴になる場面を前・途中・後で記録する。"
    ],
    "question": "水のすがたの変化について正しい説明は？",
    "options": [
      "水蒸気は白い湯気そのものである。",
      "氷・液体の水・水蒸気は同じ物質の異なる状態であり、蒸発は沸騰していなくても起こる。",
      "氷がとけると水とは別の物質になる。"
    ],
    "correct": 1,
    "explain": "水は固体（氷）、液体（水）、気体（水蒸気）の間で状態を変える。蒸発は液面から起こり、沸騰は液体の内部でも気体の泡が生じる変化。水蒸気が冷えて凝結すると小さな水滴ができ、湯気として見えることがある。常圧の純水の融点は約0℃、沸点は約100℃だが、圧力や溶けている物質によって変わる。時間や実物の温度変化は再現していない。",
    "real": "熱い水・火・加熱器具は先生が管理する学校実験で扱う。家庭で加熱を再現する必要はない。"
  },
  {
    "id": "sim-metal-heat",
    "lab": null,
    "title": "金属の温まり方を調べる",
    "grade": "小4",
    "description": "同じ金属の棒の片側を温めたときの、熱源からの距離と温まり方を比較する定性的なモデル。棒の初めの温度、熱源、周囲の条件は同じ。",
    "params": [
      [
        "metalHeat",
        "温める端",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "metalTime",
        "観察の時点",
        "",
        [
          0,
          1,
          2
        ],
        0
      ]
    ],
    "cols": [
      [
        "左端",
        ""
      ],
      [
        "中央",
        ""
      ],
      [
        "右端",
        ""
      ]
    ],
    "tasks": [
      "左端を温めるときの前・途中・後を記録する。",
      "右端を温めるときの前・途中・後を記録する。",
      "同じ途中時点で温める端だけを変えて比べる。"
    ],
    "question": "金属の棒を片側から温めると、熱はどう伝わる？",
    "options": [
      "温めた側から離れた部分へ順に伝わる。",
      "どの場所も必ず同時に同じ温度になる。",
      "熱は金属を通って伝わらない。"
    ],
    "correct": 0,
    "explain": "金属の中では熱伝導により温かい部分から冷たい部分へエネルギーが伝わる。片側を温めると熱源に近い部分から温度が上がり、離れた部分にも次第に熱が伝わる。この表示は定性的で、温度・時間・材質ごとの熱伝導率は計算しない。",
    "real": "先生が管理する学校の実験で観察し、温めた金属には触れない。家庭で火を使って再現しない。"
  },
  {
    "id": "sim-leaf-starch",
    "lab": null,
    "title": "葉のでんぷんの証拠を集める",
    "grade": "小6・中1発展",
    "description": "でんぷんをあらかじめ減らした同じ種類の植物の葉について、光と緑色部分の違いを比較する仮想のヨウ素液観察。水・二酸化炭素・温度などは適切な条件にそろえる。",
    "params": [
      [
        "leafLight",
        "光の条件",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "leafPart",
        "葉の部分",
        "",
        [
          0,
          1
        ],
        0
      ]
    ],
    "cols": [
      [
        "ヨウ素液の観察例",
        ""
      ],
      [
        "でんぷんの検出",
        ""
      ]
    ],
    "tasks": [
      "緑色の部分で光を当てる場合と当てない場合を比較する。",
      "光を当てた同じ種類の葉で緑色の部分と葉緑素をほとんど含まない白色の部分を比べる。"
    ],
    "question": "この観察例から何がわかる？",
    "options": [
      "光を当てなくても必ずでんぷんが同じように増える。",
      "ヨウ素液が葉を緑色にして光合成を起こす。",
      "光を当てた緑色部分ででんぷんが検出されやすく、光合成によりつくられた養分の一部がでんぷんとしてたくわえられる。"
    ],
    "correct": 2,
    "explain": "光合成では光のエネルギーを使い、水と二酸化炭素から有機物がつくられる。葉で生じた糖の一部はでんぷんとしてたくわえられる。ヨウ素液による青紫色の反応はでんぷんの検出であり、光合成の速さや糖の総量を直接測ったものではない。実際には植物の種類、時間、葉の状態、養分移動などにより結果が異なる。",
    "real": "薬品や加熱を伴う観察は先生が安全に管理する。薬品の使用法を家庭で再現する必要はない。"
  },
  {
    "id": "sim-strata",
    "lab": null,
    "title": "地層のでき方を調べる",
    "grade": "小6・中1",
    "description": "水の流れが弱まり、運ばれてきた砂と泥が堆積する仮想の堆積盆地。変形・侵食のない場所で、砂が多い供給と泥が多い供給を比べ、堆積の繰り返しを観察する。",
    "params": [
      [
        "sedimentMix",
        "運ばれてきた粒",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "depositEvents",
        "堆積の回数（モデル）",
        "回",
        [
          1,
          2,
          3
        ],
        1
      ]
    ],
    "cols": [
      [
        "できた層（モデル）",
        "枚"
      ],
      [
        "1回の層の特徴",
        ""
      ],
      [
        "新しい層の位置",
        ""
      ]
    ],
    "tasks": [
      "同じ粒の供給で1・2・3回の堆積を比較する。",
      "堆積回数をそろえて砂が多い場合と泥が多い場合を比較する。"
    ],
    "question": "変形や侵食がない場所で堆積を繰り返すと、どうなる？",
    "options": [
      "新しい堆積物は必ず古い地層の下へ入る。",
      "新しい堆積物が上に重なり、運ばれてきた粒の違いが層の特徴に表れることがある。",
      "地層はどの場所でも1年に1枚ずつできる。"
    ],
    "correct": 1,
    "explain": "流れが弱まると運ばれていた粒が堆積し、繰り返すと層になることがある。このモデルは各回に砂が下、細かい泥が上にたまる単純化した観察例。実際には粒の大きさだけでなく、密度、流れ、粒の供給、泥の凝集などが影響する。地層が変形・逆転していない場合は一般に上の層が新しい。1回の堆積や1枚の層が決まった年数を表すわけではない。",
    "real": "先生と安全な観察資料や学校の堆積モデルを利用する。崖や河川に近づかない。"
  },
  {
    "id": "sim-river-process",
    "lab": null,
    "title": "流れる水の3つの働きを追う",
    "grade": "小5・中1発展",
    "description": "底の粒が削り取られる場所、運ばれる場所、流れが弱まって堆積する場所を仮想の水路で観察する。同じ密度・形状を想定した砂と小さなれきを、強弱2種類の流れの例で比較する。",
    "params": [
      [
        "riverFlow",
        "流れの条件",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "riverGrain",
        "粒の種類",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "riverSite",
        "観察する場所",
        "",
        [
          0,
          1,
          2
        ],
        0
      ]
    ],
    "cols": [
      [
        "粒の様子（観察例）",
        ""
      ],
      [
        "水の働き",
        ""
      ]
    ],
    "tasks": [
      "小さなれきで場所をそろえ、弱い流れと強い流れの例を比較する。",
      "弱い流れで流れ始めの場所をそろえ、砂と小さなれきの観察例を比較する。",
      "強い流れの同じ粒で3つの場所を観察し、侵食・運搬・堆積のつながりを記録する。"
    ],
    "question": "流れる水の働きについて言えることは？",
    "options": [
      "流れは土地を削り、粒を運び、流れが弱まると堆積することがある。",
      "どんな粒もどんな流れでも同じ距離だけ運ばれる。",
      "流れが弱まると粒が必ずさらに速く運ばれる。"
    ],
    "correct": 0,
    "explain": "水の流れには侵食、運搬、堆積の働きがある。どの粒が動くかは流れの速さや粒の大きさ・密度・底面の状態などに依存し、細かい泥にも凝集や粘着性がある。この例は強い流れで砂と小さなれきが動き、弱い流れでは砂だけが動くという一つの模式条件である。河川の実測値や災害予測ではない。",
    "real": "川の増水時や水際では観察しない。学校では先生の指示に従って安全な模型・映像・資料を利用する。"
  }
]);
 definitions.push(...[
  {
    "id": "sim-breathing",
    "lab": null,
    "title": "呼吸で空気がどう変わるか調べる",
    "grade": "小6・中2発展",
    "description": "安静時の吸う空気と吐く空気の代表的な組成を比べる模式モデル。水蒸気を除いた気体の体積割合の概数を用いる。個人の呼吸測定ではない。",
    "params": [
      [
        "breathSample",
        "調べる空気",
        "",
        [
          0,
          1
        ],
        0
      ]
    ],
    "cols": [
      [
        "酸素（概数）",
        "%"
      ],
      [
        "二酸化炭素（概数）",
        "%"
      ]
    ],
    "tasks": [
      "吸う空気と吐く空気を記録し、酸素と二酸化炭素の割合を比べる。"
    ],
    "question": "呼吸で体に出入りする空気を比較すると？",
    "options": [
      "吐く空気には酸素が全く含まれない。",
      "吐く空気は吸う空気より酸素の割合が小さく、二酸化炭素の割合が大きい。",
      "吐く空気では酸素の割合が増える。"
    ],
    "correct": 1,
    "explain": "肺の肺胞付近で、酸素が血液に取り込まれ、二酸化炭素が血液から空気側に移る。吐く空気にも酸素は含まれる。代表値は吸気の酸素約21%、二酸化炭素約0.04%、呼気の酸素約16%、二酸化炭素約4%とした。呼吸の深さや速さ、測定条件により値は異なり、人体の状態を判定できるモデルではない。",
    "real": "先生が準備した資料や学校の安全な観察方法で比較しよう。息を長く止めたり、袋をかぶったり、呼気を繰り返し吸ったりしない。"
  },
  {
    "id": "sim-circulation",
    "lab": null,
    "title": "血液の通り道を追跡する",
    "grade": "小6・中2",
    "description": "心臓、肺、全身を巡る血液の流れを6つの位置で観察する模式モデル。肺と全身の毛細血管での気体の受け渡しに注目する。",
    "params": [
      [
        "bloodSite",
        "血液を調べる場所",
        "",
        [
          0,
          1,
          2,
          3,
          4,
          5
        ],
        0
      ]
    ],
    "cols": [
      [
        "血液が次に向かう場所",
        ""
      ],
      [
        "酸素の相対的な量",
        ""
      ],
      [
        "二酸化炭素の相対的な量",
        ""
      ]
    ],
    "tasks": [
      "肺動脈と肺静脈を記録して肺の前後を比較する。",
      "全身へ向かう動脈と全身から戻る静脈を比較する。",
      "右側と左側の心臓を記録して血液の巡る向きを確認する。"
    ],
    "question": "血液の巡りと気体の受け渡しについて正しい説明は？",
    "options": [
      "肺では血液から酸素がすべて失われる。",
      "動脈にはどの場所でも必ず酸素の多い血液が流れる。",
      "心臓から肺へ向かった血液は酸素を受け取り、心臓に戻った後、全身に酸素を運ぶ。"
    ],
    "correct": 2,
    "explain": "右心系から肺動脈を通って肺へ行き、肺静脈を通って左心系へ戻る。左心系から全身の動脈を通って全身へ行き、全身の静脈から右心系へ戻る。肺で酸素を受け取り、二酸化炭素を放出し、全身の組織では酸素を渡し二酸化炭素を受け取る。動脈・静脈は心臓から出るか戻るかで区別する。血液は酸素が少ない場合も赤色系で、図の色は分類記号にすぎない。",
    "real": "人体図や安全な教材を用いて先生と学ぼう。採血や体に負担をかける実験は行わない。"
  },
  {
    "id": "sim-mass-volume",
    "lab": null,
    "title": "ものの重さと体積を比べる",
    "grade": "小3・中1発展",
    "description": "均質なアルミニウム、鉄、一定の密度を仮定した樹脂について、同じ体積の試料や形の違う試料を比べる理想モデル。電子てんびんが示す質量を計算する。",
    "params": [
      [
        "massMaterial",
        "試料の材質",
        "",
        [
          0,
          1,
          2
        ],
        0
      ],
      [
        "sampleVolume",
        "試料の体積",
        "cm³",
        [
          5,
          10,
          20
        ],
        10
      ],
      [
        "sampleShape",
        "試料の形",
        "",
        [
          0,
          1
        ],
        0
      ]
    ],
    "cols": [
      [
        "質量（計算値）",
        "g"
      ],
      [
        "体積",
        "cm³"
      ]
    ],
    "tasks": [
      "体積と形をそろえて3種類の材質を比べる。",
      "材質と形をそろえ、体積だけ変えた記録を集める。",
      "材質と体積をそろえ、形だけ異なる試料を比べる。"
    ],
    "question": "このモデルの試料について言えることは？",
    "options": [
      "同じ体積でも材質によって質量は異なる。同じ材質・体積なら形だけが違っても質量は同じ。",
      "同じ体積ならどの材質も必ず同じ質量になる。",
      "材質・体積が同じでも細長い形にすると必ず軽くなる。"
    ],
    "correct": 0,
    "explain": "質量は密度と体積の積。均質な同じ材質・同じ体積なら、形だけで質量は変わらない。このモデルではアルミニウム2.70、鉄7.87、仮想樹脂1.20 g/cm³を使用する。実物の材質や温度、空洞、合金などで密度は変わる。小学校でいう『重さ』を電子てんびんの質量の値（g）として扱う。",
    "real": "先生と安全な固体の試料や粘土を電子てんびんで比較する。金属を切断・加工する必要はない。"
  },
  {
    "id": "sim-star-motion",
    "lab": null,
    "title": "星の1日の動きを追跡する",
    "grade": "小4・中3発展",
    "description": "北緯35°の観測地点で、赤緯0°と北天の極に近い赤緯80°の架空の星を比較する天球モデル。南中または上方通過の時点を0として、地球の自転による見かけの動きを調べる。時刻は恒星時の相対時間。",
    "params": [
      [
        "starType",
        "調べる星",
        "",
        [
          0,
          1
        ],
        0
      ],
      [
        "starHour",
        "上方通過からの時間",
        "恒星時の時間",
        [
          -12,
          -6,
          -3,
          0,
          3,
          6,
          12
        ],
        0
      ]
    ],
    "cols": [
      [
        "地平線からの高度",
        "°"
      ],
      [
        "方位（概略）",
        ""
      ],
      [
        "観察できる位置",
        ""
      ]
    ],
    "tasks": [
      "赤緯0°の星を−6・0・6時間で記録し、東から西への見かけの動きを比べる。",
      "赤緯0°の星を−12時間でも記録し、地平線下になることを確認する。",
      "北天の極に近い星の−12・−6・0・6時間を記録し、地平線上を回る様子を比べる。"
    ],
    "question": "星の1日の見かけの動きについて正しい説明は？",
    "options": [
      "星が動くように見えるのは主に地球の自転のためで、観測地点や星の位置によって見える動きが異なる。",
      "すべての星は必ず真東から昇り、真西に沈む。",
      "北天の極に近い星も必ず毎日地平線の下に沈む。"
    ],
    "correct": 0,
    "explain": "地球は西から東へ自転するため、星は天球上を東から西へ動くように見える。北緯35°で赤緯0°の星は真東の地平線を通り、南の高度55°まで上がり真西へ向かう。赤緯80°の星はこの地点で周極星となり、北天の極の周囲を地平線より上で回る。実際の観察は日時・緯度・天候・地形・大気差などに左右される。モデルは地球自転のみの近似で、月の公転による日々の移動や実際の日付の予報は扱わない。",
    "real": "夜の観察は保護者や先生と安全な場所で行う。太陽を直接見たり、望遠鏡を太陽へ向けたりしない。"
  },
  {
    "id": "sim-weather-record",
    "lab": null,
    "title": "天気の変化と観察記録を調べる",
    "grade": "小5・中2発展",
    "description": "架空の3日分の9時・12時・15時の観察記録を比較する。気温、雲量、降水の有無を、実際の予報ではなく資料として読む。",
    "params": [
      [
        "weatherDay",
        "観察した日（架空）",
        "",
        [
          0,
          1,
          2
        ],
        0
      ],
      [
        "weatherHour",
        "観察時刻",
        "時",
        [
          9,
          12,
          15
        ],
        9
      ]
    ],
    "cols": [
      [
        "気温（架空の記録）",
        "℃"
      ],
      [
        "雲量（10分比）",
        ""
      ],
      [
        "観察時の降水",
        ""
      ]
    ],
    "tasks": [
      "日Aの9時・12時・15時を記録し、気温と雲量の変化を比べる。",
      "同じ12時の日B・日Cを比較し、雲量が同じでも降水の有無が違うことを調べる。",
      "日Bの9時・15時を比較して、同じ日の変化を説明する。"
    ],
    "question": "天気の観察記録を読むとき、どの考え方が適切？",
    "options": [
      "雲量が10なら必ず雨が降っている。",
      "気温、雲量、降水など複数の記録を比べる。雲量だけから雨の有無や今後の天気を決められない。",
      "1回の気温の記録だけで次の日の天気が決まる。"
    ],
    "correct": 1,
    "explain": "雲量は空全体に対する雲の占める割合を表す。雲が空全体を覆っていても降水がないことはある。気温や雲量、降水の記録は時間とともに変わる。実際の予報には広い範囲の観測や気圧、風、気象モデルなどが必要で、この架空の資料は予報や警報を提供しない。",
    "real": "先生と安全な場所で観察し、雨や雷、強風、暑さには注意する。実際の天気や警報は気象庁などの情報を確認する。"
  }
]);
 const get=id=>definitions.find(m=>m.id===id)||null,byLab=id=>typeof id==="string"?definitions.find(m=>m.lab===id)||null:null,round=n=>Number(n.toFixed(2));
 const valid=(m,p)=>!!m&&!!p&&m.params.every(([id,,,values])=>values.includes(p[id]));
 const keyOf=(m,p)=>m.params.map(([id])=>p[id]).join(":");
 const defaults=m=>Object.fromEntries(m.params.map(([id,,,,d])=>[id,d]));
 const pendulumPeriod=length=>2*Math.PI*Math.sqrt(length/100/9.8);
 function pendulumSample(p,elapsed){if(!valid(get("sim-pendulum"),p)||!Number.isFinite(elapsed)||elapsed<0)return null;const period=pendulumPeriod(p.length),duration=period*10,time=Math.min(elapsed,duration),done=elapsed>=duration;return {time,period,count:done?10:Math.min(9,Math.floor(time/period+1e-9)),angle:done?10:10*Math.cos(2*Math.PI*time/period),done};}
 function leverPosition(distance){return (distance+40)/80*100;}
 function leverSnap(clientX,left,width){if(![clientX,left,width].every(Number.isFinite)||width<=0)return null;const d=(clientX-left)/width*80-40;return d<15?10:d<30?20:40;}
 function leverAngle(p){return valid(get("sim-lever"),p)?Math.sign(p.mass*p.distance-2000)*8:null;}
 // Approximate equilibrium capacities, grams of solid per 100 g of initially added water.
 // Salt: https://www.shiotokurashi.com/shionokoto (saturated solution mass % converted to water basis).
 // Potassium alum dodecahydrate: https://r7-kagaku.gakuto-plus.jp/1-2/2-2/
 const dissolutionTable=[{20:35.9,40:36.4,60:37.1},{20:11.4,40:23.8,60:57.4}];
 function dissolveCapacity(p){return valid(get("sim-dissolve"),p)?dissolutionTable[p.substance][p.temperature]*p.water/100:null;}
 function dissolve(p){const cap=dissolveCapacity(p);if(cap===null)return null;const dissolved=round(Math.min(cap,p.amount));return [dissolved,round(p.amount-dissolved)];}
 function paramLabel(id,value){const labels={breathSample:["吸う空気","吐く空気"],bloodSite:["右側の心臓","肺動脈（肺へ）","肺静脈（肺から）","左側の心臓","全身へ向かう動脈","全身から戻る静脈"],massMaterial:["アルミニウム","鉄","仮想樹脂"],sampleShape:["立方体","直方体"],starType:["赤緯0°の星","北天の極に近い星（赤緯80°）"],weatherDay:["日A","日B","日C"],stateProcess:["氷がとける","水が凍る","常温の水が蒸発する","水が沸騰する","水蒸気が冷えて水滴になる"],stateStep:["変化の前","途中","観察後"],metalHeat:["左端","右端"],metalTime:["温める前","温めている途中","その後"],leafLight:["光を当てない","光を当てる"],leafPart:["緑色の部分","白色の部分"],sedimentMix:["砂が多い","泥が多い"],riverFlow:["弱い流れの例","強い流れの例"],riverGrain:["砂","小さなれき"],riverSite:["流れ始め・底の粒","運ばれる区間","流れが弱まる区間"],pole:["N極","S極"],testPiece:["鉄","アルミニウム","銅","プラスチック","木","別の磁石・N極","別の磁石・S極"],gasSupply:["空気の供給が続く","空気の供給が限られる","酸素が非常に少ない"],burnStep:["燃える前","観察の途中","観察後"],heatLocation:["下部","上部"],heatStep:["はじめ","途中","観察後"],moisture:["与えない","適量を与える"],oxygen:["ほとんど触れない","十分に触れる"],warmth:["低い温度","発芽に適した温度"],light:["光を当てない","光に当てる"],fertilizer:["与えない","適量を与える"],substance:["食塩","みょうばん"],battery:[null,"1個","2個・直列","2個・並列"],lamps:[null,"1個","2個・直列","2個・並列"],wire:["はずす","つなぐ"],switch:["切","入"],core:["鉄心なし","鉄心あり"],direction:["向きA","向きB（逆）"],sample:["基準A（酸性）","基準B（アルカリ性）","基準C（中性）","謎の試料D","謎の試料E","謎の試料F"],indicator:["青色リトマス紙","赤色リトマス紙","BTB溶液"],boundary:["鏡","空気 → 水","空気 → ガラス","水 → 空気","ガラス → 空気"]};return labels[id]?.[value]??String(value);}
 // Isothermal ideal gas, and approximate liquid compressibility around atmospheric pressure.
 // Water: OpenStax University Physics 1, §12.3, 4.64e-5 per atm.
 const waterCompressibility=4.64e-5;
 function compressionRaw(p){if(!valid(get("sim-compression"),p))return null;const air=p.volume/p.pressure,waterLoss=p.volume*waterCompressibility*(p.pressure-1);return {air,water:p.volume-waterLoss,airLoss:p.volume-air,waterLoss};}
 function compressionValues(p){const x=compressionRaw(p);return x?[round(x.air),Number(x.water.toFixed(4)),round(x.airLoss),Number(x.waterLoss.toFixed(4))]:null;}
 function compressionSnap(p,deltaY,height){if(!compressionRaw(p)||![deltaY,height].every(Number.isFinite)||height<=0)return null;const target=p.volume/p.pressure-40*deltaY/height;return [1,1.5,2].reduce((best,v)=>Math.abs(p.volume/v-target)<Math.abs(p.volume/best-target)?v:best,1);}
 function pressureLabel(p){return p===1?"押さない":p===1.5?"少し押す":p===2?"強く押す":"";}
 // Ideal identical cells (1.5 V each) and fixed 15-ohm loads; not a real bulb rating.
 function circuitRaw(p){if(!valid(get("sim-circuit"),p))return null;const voltage=p.battery===2?3:1.5,resistance=p.lamps===2?30:p.lamps===3?7.5:15,closed=p.wire===1&&p.switch===1,total=closed?voltage/resistance:0,perLamp=p.lamps===3?total/2:total,power=perLamp*perLamp*15;return {voltage,resistance,closed,total,perLamp,power,brightness:power/.15};}
 function circuitValues(p){const x=circuitRaw(p);return x?[x.closed?"点灯":"消灯",round(x.total*1000),round(x.perLamp*1000),Number(x.power.toFixed(4))]:null;}
 // Geometrical optics: ideal planar mirror and transparent, homogeneous media.
 const opticsMedia=[["空気","鏡",1,null],["空気","水",1,1.33],["空気","ガラス",1,1.5],["水","空気",1.33,1],["ガラス","空気",1.5,1]];
 function opticsRaw(p){if(!valid(get("sim-optics"),p))return null;const [from,to,n1,n2]=opticsMedia[p.boundary],incident=p.angle,reflected=incident;if(n2===null)return {from,to,n1,n2,incident,reflected,refracted:null,critical:null,kind:"mirror"};const q=n1/n2*Math.sin(incident*Math.PI/180),critical=n1>n2?Math.asin(n2/n1)*180/Math.PI:null;if(q>1+1e-12)return {from,to,n1,n2,incident,reflected,refracted:null,critical,kind:"tir"};return {from,to,n1,n2,incident,reflected,refracted:Math.asin(Math.min(1,q))*180/Math.PI,critical,kind:"refract"};}
 function opticsValues(p){const x=opticsRaw(p);return x?[x.reflected,x.refracted===null?"—":round(x.refracted)+"°",x.kind==="mirror"?"反射":x.kind==="tir"?"全反射":"反射・屈折"]:null;}
 // Ray endpoints: angles are measured from the normal; screen y increases downwards.
 function opticsRay(angle,side){if(!Number.isFinite(angle)||angle<0||angle>90||!["in","reflect","through"].includes(side))return null;const r=angle*Math.PI/180,dx=Math.sin(r)*99,dy=Math.cos(r)*99;return {x:180+(side==="in"?-dx:dx),y:135+(side==="through"?dy:-dy)};}
 // Thin convex lens, paraxial approximation. Signed image distance: negative = object side.
 function lensRaw(p){if(!valid(get("sim-lens"),p))return null;const f=10,u=p.objectDistance,screen=p.screenDistance;if(u===f)return {f,u,screen,v:null,magnification:null,kind:"infinity",focused:false};const v=f*u/(u-f),magnification=-v/u;return {f,u,screen,v,magnification,kind:v>0?"real":"virtual",focused:v>0&&Math.abs(v-screen)<1e-9};}
 function lensValues(p){const x=lensRaw(p);if(!x)return null;return [x.kind==="real"?"倒立実像":x.kind==="virtual"?"正立虚像":"有限距離に像なし",x.v===null?"—":round(Math.abs(x.v))+"cm（"+(x.v<0?"物体側":"反対側")+"）",x.magnification===null?"—":round(Math.abs(x.magnification))+"倍",x.focused?"鮮明":x.kind==="real"?"ぼやける":"鮮明な像なし"];}
 // Principal-ray lines in cm, with positive height upwards.
 function lensRays(p){const x=lensRaw(p);if(!x)return null;const h=2;return {object:{x:-x.u,y:h},parallel:{x:0,y:h},center:{x:0,y:0},image:x.v===null?null:{x:x.v,y:h*x.magnification},parallelAt:d=>({x:d,y:h*(1-d/x.f)}),centralAt:d=>({x:d,y:-h*d/x.u})};}
 // Ampere-turns are excitation, not a measured magnetic field or lifting force.
 function magnetRaw(p){if(!valid(get("sim-electromagnet"),p))return null;const current=p.switch===1?p.current:0,on=current>0,excitation=round(p.turns*current),left=on?(p.direction===0?"S":"N"):"—",right=on?(p.direction===0?"N":"S"):"—";return {current,on,excitation,left,right,core:p.core===1,field:!on?"コイルの磁界なし":p.core===1?"鉄心で強まりやすい":"空気中のコイルの磁界"};}
 function magnetValues(p){const x=magnetRaw(p);return x?[x.current,x.excitation,x.left,x.right,x.field]:null;}
 // Representative samples clearly outside indicator transition ranges; not an analytical pH measurement.
 // Reference: MEXT grade 6 science editing material, p.60.
 const indicatorKinds=["acid","alkali","neutral","alkali","neutral","acid"],indicatorColors={blue:"青色",red:"赤色",yellow:"黄色",green:"緑色"};
 function indicatorRaw(p){if(!valid(get("sim-indicator"),p))return null;const kind=indicatorKinds[p.sample],before=["blue","red","green"][p.indicator],after=p.indicator===0?(kind==="acid"?"red":"blue"):p.indicator===1?(kind==="alkali"?"blue":"red"):kind==="acid"?"yellow":kind==="alkali"?"blue":"green";return {before,after,beforeLabel:indicatorColors[before],afterLabel:indicatorColors[after],changed:before!==after};}
 function indicatorValues(p){const x=indicatorRaw(p);return x?[x.afterLabel,x.changed?x.beforeLabel+" → "+x.afterLabel:"変化なし（"+x.afterLabel+"）"]:null;}
 function indicatorEvidence(records){const seen=new Set(records.filter(p=>valid(get("sim-indicator"),p)).map(p=>p.sample+":"+p.indicator));return Array.from({length:6},(_,i)=>[0,1,2].map(j=>seen.has(i+":"+j)));}
 // Qualitative bean observations, not a prediction of days, height or germination rate.
 // MEXT primary science guidance (2017), pp.68–69; observation handbook, pp.121–123.
 const isPlant=m=>m?.id==="sim-germination"||m?.id==="sim-growth";
 function plantObservation(m,p,step=2){
  if(!isPlant(m)||!valid(m,p)||!Number.isInteger(step)||step<0||step>2)return null;
  if(m.id==="sim-germination"){
   if(step===0)return {kind:"seed",title:"種子を置いた",detail:"同じ種類の健康なインゲンマメ。根が出ているか、時間を進めて観察しよう。"};
   if(step===1)return p.moisture===1?{kind:"swollen",title:"水を吸ってふくらんだ",detail:"まだ根は見えない。ふくらむことと、発芽することを分けて見よう。"}:{kind:"seed",title:"乾いた種子のまま",detail:"今の観察では根は見えない。同じ条件で、もう少し時間を進めよう。"};
   if(p.moisture===1&&p.oxygen===1&&p.warmth===1)return {kind:"sprout",title:"発芽した",detail:"種子から根が出た。葉が大きく育つ前の、発芽の観察だよ。"};
   return {kind:p.moisture===1?"swollen":"seed",title:"発芽は確認できない",detail:p.moisture===1?"種子はふくらんでいるが、この観察の終わりまでには根は出ていない。":"乾いた種子のままで、この観察の終わりまでには根は出ていない。"};
  }
  if(step===0)return {kind:"seedling",title:"同じくらいの苗からスタート",detail:"出発するときの大きさと葉の状態をそろえた苗。光と肥料以外の条件も同じにしよう。"};
  if(step===1)return p.light===1?{kind:"growing",title:"葉が育ってきた",detail:"もう少し時間を進めて、葉の色や広がりを観察しよう。"}:{kind:"pale",title:"葉の色がうすくなってきた",detail:"茎は伸びても細い。長さだけでなく、葉の色や広がりも観察しよう。"};
  if(p.light===0)return {kind:"pale",title:"葉が黄色っぽく、茎が細い",detail:"光を遮った苗の観察例。肥料があっても、光に当てた苗と同じ育ち方にはならない。"};
  return p.fertilizer===1?{kind:"robust",title:"緑色の葉がよく育った",detail:"葉が増え、大きく広がった。光に当て、適量の肥料を与えた苗の観察例だよ。"}:{kind:"modest",title:"育ったが、葉は少なめ",detail:"適量の肥料を与えた苗と比べ、葉が少なく緑色がややうすい。肥料なしでも成長は見られるよ。"};
 }
 function plantValues(m,p){const x=plantObservation(m,p);if(!x)return null;return m.id==="sim-germination"?[x.title,x.kind==="sprout"?"根が出た":x.kind==="swollen"?"ふくらんだ種子":"乾いた種子"]:[x.kind==="robust"?"緑色の葉が増えた":x.kind==="modest"?"葉は少なく、緑色はややうすい":"黄色っぽい葉",x.kind==="robust"?"葉が大きく広がった":x.kind==="modest"?"成長は見られる":"茎が細い"];
 }
 function plantEvidence(m,records){
  if(!isPlant(m))return [];
  const rows=records.filter(p=>valid(m,p)),pairs=rows.flatMap((a,i)=>rows.slice(i+1).map(b=>[a,b])),core=["moisture","oxygen","warmth"],keys=m.id==="sim-germination"?[...core,"light","fertilizer"]:["light","fertilizer"];
  return keys.map(k=>pairs.find(([a,b])=>a[k]!==b[k]&&m.params.every(([id])=>id===k||a[id]===b[id])&&(m.id==="sim-germination"?core.every(id=>id===k||a[id]===1&&b[id]===1):k==="light"?a.fertilizer===1&&b.fertilizer===1:a.light===1&&b.light===1))||null);
 }
 function advancePlant(s){if(!isPlant(s?.model)||!valid(s.model,s.params)||!Number.isInteger(s.plantStep)||s.plantStep<0||s.plantStep>=2)return false;s.plantStep++;s.message="";return true;}
 function restartPlant(s){if(!isPlant(s?.model))return false;s.plantStep=0;s.message="";return true;}

 const extensionIds=["sim-permanent-magnet","sim-combustion","sim-water-convection","sim-moon-phase"];
 const moonNames=["新月","細い月（満ちていく）","上弦の月","満月に近づく月","満月","満月を過ぎた月","下弦の月","細い月（欠けていく）"];
 function extensionValues(m,p){
  if(!valid(m,p))return null;
  if(m.id==="sim-permanent-magnet")return [p.testPiece===0?"引き付けられる":p.testPiece<5?"目立った動きなし":p.testPiece-5===p.pole?"しりぞけ合う":"引き合う"];
  if(m.id==="sim-combustion"){
   if(p.burnStep===0)return ["燃焼前","変化なし","変化なし"];
   if(p.gasSupply===2)return ["燃焼が続かない","明確な変化を扱わない","明確な変化を扱わない"];
   if(p.gasSupply===0)return ["燃え続ける","燃焼で使われる","燃焼で生じる"];
   return [p.burnStep===1?"燃えている":"消える","減った","増えた"];
  }
  if(m.id==="sim-water-convection"){
   if(p.heatStep===0)return ["はじめの温度","はじめの温度","はじめの温度","大きな流れなし"];
   if(p.heatLocation===0)return p.heatStep===1?["温まり始める","温まり始める","熱源の近くが温かい","温かい水が上がる"]:["温かい","温まる","温まる","水が循環して熱を運ぶ"];
   return p.heatStep===1?["熱源の近くが温かい","変化が小さい","変化が小さい","温かい水が上にとどまりやすい"]:["温かい","ゆっくり温まる","変化が比較的小さい","大きな上下の対流は起こりにくい"];
  }
  if(m.id==="sim-moon-phase")return [moonNames[p.moonAngle/45],Math.round((1-Math.cos(p.moonAngle*Math.PI/180))*50),Math.min(p.moonAngle,360-p.moonAngle)];
  return null;
 }
 function extensionGoals(m,records){
  const rows=records.filter(p=>valid(m,p)),has=(k,v,extra={})=>rows.some(p=>p[k]===v&&Object.entries(extra).every(([key,value])=>p[key]===value));
  if(m.id==="sim-permanent-magnet")return [
   [0,1].some(pole=>[0,1].every(x=>has("testPiece",x,{pole}))),
   [0,1].some(pole=>[0,2,3,4].every(x=>has("testPiece",x,{pole}))),
   [0,1].every(pole=>[5,6].every(x=>has("testPiece",x,{pole})))];
  if(m.id==="sim-combustion")return [[0,1].every(v=>has("gasSupply",v,{burnStep:2})),[0,2].every(v=>has("gasSupply",v,{burnStep:2})),[0,1,2].every(v=>has("burnStep",v,{gasSupply:1}))];
  if(m.id==="sim-water-convection")return [0,1].map(heatLocation=>[0,1,2].every(v=>has("heatStep",v,{heatLocation}))).concat([ [0,1].every(v=>has("heatLocation",v,{heatStep:2})) ]);
  if(m.id==="sim-moon-phase")return [[0,90,180],[45,315],[90,270]].map(values=>values.every(v=>has("moonAngle",v)));
  return [];
 }

 const scienceIds=["sim-water-states","sim-metal-heat","sim-leaf-starch","sim-strata","sim-river-process"];
 const stateRows=[
  [["固体（氷）","変化前"],["氷と液体の水","融解が進む"],["液体（水）","融解"]],
  [["液体（水）","変化前"],["水と氷","凝固が進む"],["固体（氷）","凝固"]],
  [["液体（水）","観察前"],["水が少しずつ減る","液面から蒸発"],["液体の水が減った","見えない水蒸気が空気中へ"]],
  [["液体（水）","加熱前"],["液体内にも泡が生じる","沸騰"],["液体の水が減った","水蒸気が空気中へ"]],
  [["気体（水蒸気・見えない）","冷却前"],["小さな水滴ができる","凝結"],["液体の水滴が見える","凝結"]]
 ];
 function scienceValues(m,p){
  if(!valid(m,p))return null;
  if(m.id==="sim-water-states")return stateRows[p.stateProcess][p.stateStep].slice();
  if(m.id==="sim-metal-heat"){const base=p.metalTime===0?["はじめの温度","はじめの温度","はじめの温度"]:p.metalTime===1?["温かい","温まり始める","変化が小さい"]:["温かい","温かくなる","温まり始める"];return p.metalHeat===0?base:base.reverse();}
  if(m.id==="sim-leaf-starch"){const found=p.leafLight===1&&p.leafPart===0;return [found?"青紫色になる":"青紫色にならない",found?"でんぷんが検出された":"この観察では検出されない"];}
  if(m.id==="sim-strata")return [p.depositEvents*2,p.sedimentMix===0?"砂の層が厚め・泥の層が薄め":"砂の層が薄め・泥の層が厚め",p.depositEvents===1?"底から堆積":"古い層の上に重なる"];
  if(m.id==="sim-river-process"){const moves=p.riverFlow===1||p.riverGrain===0;if(!moves)return ["この例では底の粒は動かない","目立った移動なし"];return [["底から粒が離れる","侵食"],["粒が水とともに移動する","運搬"],["粒が底にたまる","堆積"]][p.riverSite];}
  return null;
 }
 function scienceGoals(m,records){
  const rows=records.filter(p=>valid(m,p)),has=(k,v,extra={})=>rows.some(p=>p[k]===v&&Object.entries(extra).every(([key,value])=>p[key]===value)),times=(k,value,step)=>[0,1,2].every(v=>has(step,v,{[k]:value}));
  if(m.id==="sim-water-states")return [[0,1],[2,3],[4]].map(group=>group.every(value=>times("stateProcess",value,"stateStep")));
  if(m.id==="sim-metal-heat")return [times("metalHeat",0,"metalTime"),times("metalHeat",1,"metalTime"),[0,1].every(v=>has("metalHeat",v,{metalTime:1}))];
  if(m.id==="sim-leaf-starch")return [[0,1].every(v=>has("leafLight",v,{leafPart:0})),[0,1].every(v=>has("leafPart",v,{leafLight:1}))];
  if(m.id==="sim-strata")return [[0,1].some(sedimentMix=>[1,2,3].every(v=>has("depositEvents",v,{sedimentMix}))),[1,2,3].some(depositEvents=>[0,1].every(v=>has("sedimentMix",v,{depositEvents})))];
  if(m.id==="sim-river-process")return [[0,1].every(v=>has("riverFlow",v,{riverGrain:1,riverSite:0})),[0,1].every(v=>has("riverGrain",v,{riverFlow:0,riverSite:0})),[0,1].some(riverGrain=>[0,1,2].every(v=>has("riverSite",v,{riverFlow:1,riverGrain})))];
  return [];
 }

 const studyIds=["sim-breathing","sim-circulation","sim-mass-volume","sim-star-motion","sim-weather-record"];
 const breathingRows=[[21,0.04],[16,4]];
 const circulationRows=[["肺動脈へ","少ない","多い"],["肺へ","少ない","多い"],["左側の心臓へ","多い","少ない"],["全身の動脈へ","多い","少ない"],["全身の組織へ","多い","少ない"],["右側の心臓へ","少ない","多い"]];
 const sampleDensities=[2.7,7.87,1.2];
 const weatherRows=[[[17,2,"なし"],[22,3,"なし"],[24,5,"なし"]],[[19,7,"なし"],[20,10,"なし"],[18,10,"あり"]],[[16,10,"あり"],[17,10,"あり"],[18,8,"なし"]]];
 function starPosition(p){
  const m=get("sim-star-motion");if(!valid(m,p))return null;
  const rad=Math.PI/180,lat=35*rad,dec=(p.starType===0?0:80)*rad,H=p.starHour*15*rad;
  const altitude=Math.asin(Math.max(-1,Math.min(1,Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H))))/rad;
  const az=(Math.atan2(-Math.sin(H)*Math.cos(dec),Math.sin(dec)*Math.cos(lat)-Math.cos(dec)*Math.sin(lat)*Math.cos(H))/rad+360)%360;
  const visible=altitude>=-1e-8,atHorizon=Math.abs(altitude)<1e-8;
  return {altitude:atHorizon?0:altitude,azimuth:az,visible,atHorizon};
 }
 function studyValues(m,p){
  if(!valid(m,p))return null;
  if(m.id==="sim-breathing")return breathingRows[p.breathSample].slice();
  if(m.id==="sim-circulation")return circulationRows[p.bloodSite].slice();
  if(m.id==="sim-mass-volume")return [round(sampleDensities[p.massMaterial]*p.sampleVolume),p.sampleVolume];
  if(m.id==="sim-star-motion"){const x=starPosition(p),dirs=["北","北東","東","南東","南","南西","西","北西"];return [round(x.altitude),x.visible?dirs[Math.round(x.azimuth/45)%8]:"—",x.atHorizon?"地平線上":x.visible?"地平線より上":"地平線より下"];}
  if(m.id==="sim-weather-record")return weatherRows[p.weatherDay][[9,12,15].indexOf(p.weatherHour)].slice();
  return null;
 }
 function studyGoals(m,records){
  const rows=records.filter(p=>valid(m,p)),has=(k,v,extra={})=>rows.some(p=>p[k]===v&&Object.entries(extra).every(([key,value])=>p[key]===value));
  if(m.id==="sim-breathing")return [[0,1].every(v=>has("breathSample",v))];
  if(m.id==="sim-circulation")return [[1,2],[4,5],[0,3]].map(group=>group.every(v=>has("bloodSite",v)));
  if(m.id==="sim-mass-volume")return [[5,10,20].some(sampleVolume=>[0,1].some(sampleShape=>[0,1,2].every(v=>has("massMaterial",v,{sampleVolume,sampleShape})))),rows.some(a=>rows.some(b=>a.massMaterial===b.massMaterial&&a.sampleShape===b.sampleShape&&a.sampleVolume!==b.sampleVolume)),rows.some(a=>rows.some(b=>a.massMaterial===b.massMaterial&&a.sampleVolume===b.sampleVolume&&a.sampleShape!==b.sampleShape))];
  if(m.id==="sim-star-motion")return [[-6,0,6].every(v=>has("starHour",v,{starType:0})),has("starHour",-12,{starType:0})&&has("starHour",0,{starType:0}),[-12,-6,0,6].every(v=>has("starHour",v,{starType:1}))];
  if(m.id==="sim-weather-record")return [[9,12,15].every(v=>has("weatherHour",v,{weatherDay:0})),[1,2].every(v=>has("weatherDay",v,{weatherHour:12})),[9,15].every(v=>has("weatherHour",v,{weatherDay:1}))];
  return [];
 }
 function compute(m,p){if(!valid(m,p))return null;if(studyIds.includes(m.id))return studyValues(m,p);if(scienceIds.includes(m.id))return scienceValues(m,p);if(extensionIds.includes(m.id))return extensionValues(m,p);switch(m.id){
 case "sim-pendulum":{const t=pendulumPeriod(p.length);return [round(t),round(t*10)];}
 case "sim-lever":{const v=p.mass*p.distance;return [v,v===2000?"つり合う":v<2000?"左へ傾く":"右へ傾く"];}
 case "sim-mass":return [p.water+p.salt,p.water+p.salt-p.loss,p.loss];
 case "sim-dissolve":return dissolve(p);
 case "sim-compression":return compressionValues(p);
 case "sim-circuit":return circuitValues(p);
 case "sim-optics":return opticsValues(p);
 case "sim-lens":return lensValues(p);
 case "sim-electromagnet":return magnetValues(p);
 case "sim-indicator":return indicatorValues(p);
 case "sim-germination":case "sim-growth":return plantValues(m,p);
 case "sim-air":return [round(p.volume/p.pressure),round(p.volume-p.volume/p.pressure)];
 case "sim-sound":return [round(1000/p.frequency),p.amplitude];
 case "sim-ohm":{const current=p.voltage/p.resistance;return [round(current*1000),round(current*1000)/1000];}
 case "sim-buoyancy":return [round(p.volume/1000*9.8),round(p.mass/1000*9.8),p.volume===p.mass?"つり合う":p.volume>p.mass?"上向き":"下向き"];
 default:return null;}}
 function goals(m,records){if(studyIds.includes(m.id))return studyGoals(m,records);if(scienceIds.includes(m.id))return scienceGoals(m,records);if(extensionIds.includes(m.id))return extensionGoals(m,records);const pairs=records.flatMap((a,i)=>records.slice(i+1).map(b=>[a,b]));const sameExcept=(a,b,k)=>m.params.every(([id])=>id===k||a[id]===b[id]);
 switch(m.id){case "sim-pendulum":return ["length","mass"].map(k=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)));
 case "sim-lever":return [records.filter(p=>p.mass*p.distance===2000).length>=2,pairs.some(([a,b])=>a.mass===b.mass&&a.distance!==b.distance&&((a.mass*a.distance===2000)!==(b.mass*b.distance===2000)))];
 case "sim-mass":return [pairs.some(([a,b])=>sameExcept(a,b,"loss")&&((a.loss===0&&b.loss>0)||(b.loss===0&&a.loss>0)))];
 case "sim-dissolve":{const saturated=p=>dissolve(p)?.[1]>0;const usable=pairs.filter(([a,b])=>saturated(a)&&saturated(b));return [usable.some(([a,b])=>a.water!==b.water&&sameExcept(a,b,"water")), ...[0,1].map(solute=>usable.some(([a,b])=>a.substance===solute&&sameExcept(a,b,"temperature")&&Math.min(a.temperature,b.temperature)===20&&Math.max(a.temperature,b.temperature)===60))];}
 case "sim-indicator":{const a=indicatorEvidence(records);return [a.slice(0,3).every(r=>r[0]&&r[1]),a.slice(0,3).every(r=>r[2]),a.slice(3).every(r=>r[2]&&(r[0]||r[1]))];}
 case "sim-germination":case "sim-growth":return plantEvidence(m,records).map(Boolean);
 case "sim-electromagnet":return ["turns","current","core","switch","direction"].map(k=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)&&(k==="switch"||a.switch===1&&b.switch===1)));
 case "sim-lens":{const sharp=records.map(lensRaw).filter(x=>x&&x.focused);return [pairs.some(([a,b])=>a.objectDistance===b.objectDistance&&a.screenDistance!==b.screenDistance&&lensRaw(a).focused!==lensRaw(b).focused),[x=>Math.abs(x.magnification)>1,x=>Math.abs(x.magnification)===1,x=>Math.abs(x.magnification)<1].every(test=>sharp.some(test)),pairs.some(([a,b])=>a.screenDistance===b.screenDistance&&Math.min(a.objectDistance,b.objectDistance)===5&&Math.max(a.objectDistance,b.objectDistance)===10)];}
 case "sim-optics":return [pairs.some(([a,b])=>a.boundary===0&&b.boundary===0&&a.angle!==b.angle),pairs.some(([a,b])=>a.angle===b.angle&&a.angle>0&&Math.min(a.boundary,b.boundary)===1&&Math.max(a.boundary,b.boundary)===2),pairs.some(([a,b])=>a.boundary===3&&b.boundary===3&&opticsRaw(a).kind!==opticsRaw(b).kind)];
 case "sim-circuit":{const closed=records.filter(p=>p.wire===1&&p.switch===1);return [pairs.some(([a,b])=>a.switch===1&&a.wire!==b.wire&&sameExcept(a,b,"wire")),pairs.some(([a,b])=>a.wire===1&&a.switch!==b.switch&&sameExcept(a,b,"switch")),[1,2,3].some(lamps=>[1,2,3].every(battery=>closed.some(p=>p.lamps===lamps&&p.battery===battery))),pairs.some(([a,b])=>a.wire===1&&a.switch===1&&sameExcept(a,b,"lamps")&&Math.min(a.lamps,b.lamps)===2&&Math.max(a.lamps,b.lamps)===3)];}
 case "sim-compression":{const matched=new Set(pairs.filter(([a,b])=>a.volume===b.volume&&Math.min(a.pressure,b.pressure)===1&&Math.max(a.pressure,b.pressure)===2).map(([a])=>a.volume));return [matched.size>=1,matched.size>=2];}
 case "sim-air":return [pairs.some(([a,b])=>a.volume===b.volume&&Math.min(a.pressure,b.pressure)===1&&Math.max(a.pressure,b.pressure)===2)];case "sim-sound":case "sim-ohm":case "sim-buoyancy":return m.params.map(([k])=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)));default:return [];}}
 function create(m){return {model:m,params:defaults(m),records:[],choice:null,mastered:false,message:"",order:Scoring.shuffle(m.options.length),...(isPlant(m)?{plantStep:0}:{})};}
 function choose(s,id,value){const p=s.model.params.find(x=>x[0]===id);if(!p||!p[3].includes(value))return false;if(isPlant(s.model)&&s.params[id]!==value)s.plantStep=0;s.params={...s.params,[id]:value};s.message="";return true;}
 function applyPreset(s,params){
  if(!s||!valid(s.model,params))return false;
  const changed=s.model.params.some(([id])=>s.params[id]!==params[id]);
  for(const [id] of s.model.params)if(s.params[id]!==params[id])choose(s,id,params[id]);
  if(changed){if(s.model.id==="sim-dissolve")s.solutionObserved=false;if(s.model.id==="sim-indicator")s.indicatorObserved=false;}
  s.message="条件を設定したよ。実験台で結果を観察しよう。";return true;
 }
 function measure(s){if(!valid(s.model,s.params))return false;if(isPlant(s.model)&&s.plantStep!==2){s.message="時間を進めて、観察後の様子を確かめよう。";return false;}if(s.records.some(p=>keyOf(s.model,p)===keyOf(s.model,s.params))){s.message="この条件は記録済み。別の条件も調べよう。";return false;}s.records.push({...s.params});s.message="観察記録を追加したよ。";return true;}
 function answer(s,n){if(!Number.isInteger(n)||s.model.options[n]===undefined)return false;s.choice=n;s.message="";return true;}
 function submit(s){if(!goals(s.model,s.records).every(Boolean)){s.message="比較するための観察記録がまだ足りないよ。調査目標を確認しよう。";return false;}if(s.choice!==s.model.correct){s.message="観察記録を比べ、結論をもう一度考えよう。";return false;}s.mastered=true;s.message="研究報告を受理しました！";return true;}
 const key=id=>"scidet_simulation_v1:"+id;
 function storedRecordIssue(m,d){
  if(!d||d.version!==1)return "未対応の形式の研究記録を保護しています。";
  if(!Array.isArray(d.records)||d.records.length>100||d.records.some(p=>!valid(m,p))||!valid(m,d.params))return "研究記録の一部が破損しています。元のデータを上書きせず、保存を停止します。";
  return "";
 }
 function cleanRows(m,rows){const seen=new Set(),out=[];for(const p of rows){if(!valid(m,p))continue;const k=keyOf(m,p);if(seen.has(k))continue;seen.add(k);out.push(Object.fromEntries(m.params.map(([id])=>[id,p[id]])));}return out;}
 function load(storage,id){const m=get(id);if(!m)return null;const s=create(m);try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version!==1){s.storageIssue=storedRecordIssue(m,d);s.message=s.storageIssue;return s;}
  s.storageIssue=storedRecordIssue(m,d);if(s.storageIssue)s.message=s.storageIssue;
  if(valid(m,d.params))s.params=Object.fromEntries(m.params.map(([id])=>[id,d.params[id]]));
  s.records=cleanRows(m,Array.isArray(d.records)?d.records.slice(0,100):[]);
  if(Number.isInteger(d.choice)&&m.options[d.choice]!==undefined)s.choice=d.choice;
  s.mastered=d.mastered===true&&goals(m,s.records).every(Boolean);return s;
 }catch{s.storageIssue="研究記録を読み込めません。元のデータを上書きせず、保存を停止します。";s.message=s.storageIssue;return s;}}
 function save(storage,s){
  const m=s.model,k=key(m.id),fail=msg=>{s.storageIssue=msg;return false;};
  if(!valid(m,s.params)||!Array.isArray(s.records)||s.records.some(p=>!valid(m,p)))return fail("現在の観察条件が不正なため保存できません。");
  try{
   const raw=storage.getItem(k);let previous=null;
   if(raw!==null){try{previous=JSON.parse(raw);}catch{return fail("研究記録を読み込めません。元のデータを上書きせず、保存を停止します。");}const issue=storedRecordIssue(m,previous);if(issue)return fail(issue);}
   const records=cleanRows(m,[...(previous?.records||[]),...s.records]);if(records.length>100)return fail("保存できる観察記録数を超えています。元の記録は変更しません。");
   const mastered=(s.mastered===true||previous?.mastered===true)&&goals(m,records).every(Boolean),choice=Number.isInteger(s.choice)&&m.options[s.choice]!==undefined?s.choice:null;
   const reordered=s.records.some((p,i)=>!records[i]||keyOf(m,p)!==keyOf(m,records[i]));
   const result=JSON.stringify({...previous,version:1,params:s.params,records,choice,mastered});
   storage.setItem(k,result);
   s.records=records;s.mastered=mastered;s.storageIssue="";if(reordered)delete s.uiCompare;return true;
  }catch{return fail("研究記録を保存できませんでした。画面上では学習を続けられます。");}
 }
 return {definitions,get,byLab,valid,keyOf,compute,starPosition,pendulumPeriod,pendulumSample,leverPosition,leverSnap,leverAngle,dissolveCapacity,dissolve,paramLabel,compressionRaw,compressionValues,compressionSnap,pressureLabel,circuitRaw,circuitValues,opticsRaw,opticsValues,opticsRay,lensRaw,lensValues,lensRays,magnetRaw,magnetValues,indicatorRaw,indicatorValues,indicatorEvidence,isPlant,plantObservation,plantValues,plantEvidence,advancePlant,restartPlant,goals,create,choose,applyPreset,measure,answer,submit,key,load,save,completed:storage=>definitions.filter(m=>load(storage,m.id)?.mastered).length};
})();
