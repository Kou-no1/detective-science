const Simulations=(function makeSim(){
 const definitions=[
 {id:"sim-pendulum",lab:"lab-pendulum",title:"ふりこの周期を測る",grade:"小5",description:"小さい振れ幅の理想的なふりこ。空気抵抗を無視し、重力加速度を9.8m/s²とした計算モデルで、長さとおもりの質量を比べよう。",params:[["length","ふりこの長さ","cm",[25,50,100],50],["mass","おもりの質量","g",[25,50,100],50]],cols:[["1往復","秒"],["10往復","秒"]],tasks:["おもりを同じにし、長さだけ変えた2つの記録を集める。","長さを同じにし、おもりだけ変えた2つの記録を集める。"],question:"小さい振れ幅のモデルでは、周期を変える条件は？",options:["長さ。長いほど周期が長くなり、質量だけ変えても周期は同じ。","おもりの質量だけ。重いほど必ず周期が長い。","どの条件を変えても周期は同じ。"],correct:0,explain:"小さい振れ幅の理想ふりこでは T = 2π√(L/g)。長さを4倍にすると周期は2倍になる。おもりの質量は式に含まれない。実際の実験には測定誤差などがある。",real:"先生とふりこ実験器を使い、振れ幅を小さくそろえて数往復の時間を測ろう。おもりの落下や接触に注意。"},
 {id:"sim-lever",lab:"lab-lever",title:"てこをつり合わせる",grade:"小6",description:"左側は100gのおもりを支点から20cmの位置に固定。棒の重さや摩擦を無視した理想てこで、右側の重さと距離を調べよう。",params:[["mass","右のおもり","g",[50,100,200],100],["distance","右の距離","cm",[10,20,40],20]],cols:[["右の積","g・cm"],["結果",""]],tasks:["つり合う条件を2通り見つける。","つり合う条件と同じ重さで距離だけを変え、つり合わない記録も集める。"],question:"水平なてこがつり合う条件は？",options:["左右の重さだけが同じ。","左右の重さ×支点からの距離の積が等しい。","右側の距離が長いときは必ずつり合う。"],correct:1,explain:"水平な理想てこでは左右の力×支点からの垂直距離が等しいとつり合う。同じ重力のもとでは質量（g）×距離（cm）で比較できる。g・cmはこの比較用の表記で、力のモーメントのSI単位ではない。",real:"先生のもと軽い教材用おもりとてこ実験器で確かめよう。指はさみ・落下に注意。"},
 {id:"sim-mass",lab:"lab-mass",title:"消えた質量を追跡する",grade:"小5",description:"水と食塩の量を選び、水が外へ出なかった場合と水だけが外へ出た場合を比べる仮想計算。室温の食塩水を想定し、実際の加熱や密閉操作は行わない。",params:[["water","初めの水","g",[50,100,150],100],["salt","食塩","g",[5,10],10],["loss","外へ出た水","g",[0,5,10],0]],cols:[["初めの質量","g"],["後の質量","g"],["減った質量","g"]],tasks:["水・食塩の初めの量をそろえ、水が出なかった記録と出た記録を集める。"],question:"このモデルで全体の質量が減った理由は？",options:["食塩が見えなくなったから。","食塩が消滅したから。","水だけが外へ出たから。その分だけ質量が減った。"],correct:2,explain:"水と食塩の合計は、溶かすだけなら変わらない。水が5g外へ出たなら容器内に残った物質の合計は5g減る。容器の質量は含めていない。",real:"学校では先生と水・食塩をこぼさず溶かし、電子てんびんで前後の質量を比べよう。硬い密閉容器を加熱しない。"},
 {id:"sim-air",lab:"lab-air",title:"空気の体積を変える",grade:"小4・発展",description:"一定温度・一定量の理想気体モデル。初めの体積と絶対圧力の倍率を選んで変化を調べる。実際の密閉容器を押したり加熱したりする操作ではない。",params:[["volume","初めの体積","mL",[20,30,40],20],["pressure","絶対圧力","倍",[1,1.5,2],1]],cols:[["圧縮後の体積","mL"],["減った体積","mL"]],tasks:["同じ初めの体積で、圧力1倍と2倍の記録を集める。"],question:"一定温度で同じ量の空気を圧縮すると？",options:["圧力が大きくなると体積が小さくなる。","圧力が大きくなると空気が消滅する。","圧力を変えても体積は必ず同じ。"],correct:0,explain:"一定温度・一定量の理想気体では圧力と体積の積が一定（ボイルの法則）。絶対圧力を2倍にすると体積は半分になる。水は空気より非常に圧縮されにくい。",real:"先生が用意した安全な専用器具の観察記録を比べよう。硬い密閉容器を無理に押したり加熱したりしない。"} ,
 {"id":"sim-sound","lab":"lab-sound","title":"音の波形を読み解く","grade":"小3・中1発展","description":"正弦波のモデルで、1秒間にふるえる回数（周波数）とふれの大きさ（振幅）を別々に調べよう。音は再生しない。","params":[["frequency","周波数","Hz",[100,200,400],200],["amplitude","振幅（相対値）","倍",[1,2,3],1]],"cols":[["1回のふるえ","ms"],["振幅（相対値）","倍"]],"tasks":["振幅を同じにし、周波数だけ変えた2つの記録を集める。","周波数を同じにし、振幅だけ変えた2つの記録を集める。"],"question":"音の高さと振幅を別々に考えると？","options":["振幅だけで音の高さが決まる。","周波数が大きいほど高い音に対応し、振幅だけ変えるとふれの大きさが変わる。","周波数と振幅は必ず同時に変わる。"],"correct":1,"explain":"正弦波の周期は周波数の逆数。周波数は音の高さに関係する。ほかの条件が同じなら振幅が大きい波は一般に強い音に対応するが、感じる音の大きさは周波数などにも依存する。振幅は相対値で、実測した音圧ではない。","real":"学校では先生と小さな楽器の振動を観察する。音を耳に近づけず、大きな音を出さない。"},
 {"id":"sim-ohm","lab":null,"title":"電流と抵抗の謎を解く","grade":"中2","description":"一定温度で抵抗値が一定の理想抵抗器を考える。電圧と抵抗を選び、電流の変化を計算で比較しよう。実際の配線はしない。","params":[["voltage","電圧","V",[1.5,3,6],3],["resistance","抵抗","Ω",[10,20,30],20]],"cols":[["電流","mA"],["電流","A"]],"tasks":["抵抗を同じにし、電圧だけ変えた2つの記録を集める。","電圧を同じにし、抵抗だけ変えた2つの記録を集める。"],"question":"この理想抵抗器を流れる電流について言えることは？","options":["抵抗が同じなら、電圧を2倍にすると電流は2倍。電圧が同じなら、抵抗を2倍にすると電流は半分になる。","抵抗を大きくするほど電流も必ず大きくなる。","電流は電圧や抵抗によらず一定である。"],"correct":0,"explain":"オームの法則 I = V/R。Iは電流（A）、Vは電圧（V）、Rは抵抗（Ω）。1A＝1000mA。抵抗が一定の理想モデルであり、すべての実物がどんな条件でも同様に振る舞うわけではない。","real":"実験は先生が用意する低電圧の教材用電源・抵抗器・測定器で、指示に従って行う。コンセントや電源の短絡を試さない。"},
 {"id":"sim-buoyancy","lab":null,"title":"浮く・沈むの証拠を集める","grade":"中3","description":"密度1.0g/cm³の水の中で、物体が完全に水中にある瞬間を計算する。水の抵抗や物体の変形を無視し、重力と浮力を比べよう。","params":[["volume","物体の体積","cm³",[20,40,60],40],["mass","物体の質量","g",[20,40,80],40]],"cols":[["浮力","N"],["重力","N"],["放した直後の傾向",""]],"tasks":["質量を同じにし、体積だけ変えた2つの記録を集める。","体積を同じにし、質量だけ変えた2つの記録を集める。"],"question":"完全に水中にある物体の浮力と重力について言えることは？","options":["同じ体積でも物体が重いほど浮力が大きくなる。","浮力と重力は必ず同じになる。","同じ水では、浮力は押しのけた水の体積に関係し、物体の質量が増すと重力が大きくなる。"],"correct":2,"explain":"アルキメデスの原理：浮力は押しのけた水に働く重力に等しい。完全に水中にあるなら浮力は水の密度×物体の体積×重力加速度。浮力が重力より大きい物体は上向きに動き始め、小さい物体は下向きに動き始める。水面に達した後のつり合いとは区別する。重力加速度は9.8m/s²とする。","real":"先生と軽い安全な教材、水槽、ばねばかりを用いて、同じ物体が空気中と水中で示す力を比較する。深い水場で試さない。"} ,
 {"id":"sim-lens","lab":null,"title":"凸レンズの像の位置を突き止める","grade":"中1・発展","description":"薄い凸レンズの理想モデル。物体を焦点より外側に置き、物体とレンズの距離・焦点距離を変えて、反対側にできる実像を調べる。物体の高さは3cm。","params":[["distance","物体までの距離","cm",[20,40,60],40],["focal","焦点距離","cm",[5,10,15],10]],"cols":[["像までの距離","cm"],["像の高さ","cm"],["像の倍率","倍"]],"tasks":["焦点距離を同じにして物体までの距離だけを変えた記録を集める。","物体までの距離を同じにして焦点距離だけを変えた記録を集める。"],"question":"このモデルで物体を焦点の外側から焦点に近づけると、実像はどう変わる？（焦点距離は一定）","options":["実像はレンズに近づき、小さくなる。","実像はレンズから遠ざかり、大きくなる。","実像は必ず同じ位置・大きさになる。"],"correct":1,"explain":"薄いレンズの式 1/f = 1/u + 1/v より、v = fu/(u−f)。物体距離uが焦点距離fより大きいとき、反対側に倒立した実像ができる。像の高さの絶対値は物体の高さ×v/u。焦点内側の虚像はこのモデルの範囲外。実際のレンズの厚みや収差は無視している。","real":"先生が用意した安全な光源、凸レンズ、スクリーンで像を観察する。太陽や強い光をレンズで集めない。"},
 {"id":"sim-energy","lab":null,"title":"電気が使われた量を追跡する","grade":"中2","description":"消費電力が一定の理想的な機器について、電力と使用時間を変えて電力量を比較する計算モデル。家庭の電源を操作する実験ではない。","params":[["power","電力","W",[1,2,4],2],["duration","使用時間","秒",[30,60,120],60]],"cols":[["電力量","J"],["電力量","Wh"]],"tasks":["電力を同じにして時間だけを変えた記録を集める。","時間を同じにして電力だけを変えた記録を集める。"],"question":"消費電力が一定の機器の電力量について正しいものは？","options":["同じ電力なら使用時間を2倍にすると電力量は2倍になる。同じ時間なら電力を2倍にしても2倍になる。","使用時間が長くなっても電力量は変わらない。","電力の大小にかかわらず電力量はいつも同じになる。"],"correct":0,"explain":"電力量E = Pt。電力PをW、時間tを秒で表せば電力量はJ。時間を時間（h）で表せばWhになり、1Wh = 3600J。表示したWhは小数第3位までの丸め値。消費電力が途中で変化する機器は別の計算が必要。","real":"学校では先生が準備した低電圧の教材用回路の測定記録を比較する。家庭用コンセントや電源の短絡は試さない。"},
 {"id":"sim-water-pressure","lab":null,"title":"水の深さと圧力の謎を調べる","grade":"中3・発展","description":"静止した液体の深さと密度から、液面を基準とした圧力（ゲージ圧）を計算する。密度1000kg/m³を水の近似値とし、それ以外は比較用の仮想液体とする。","params":[["depth","液面からの深さ","cm",[10,30,50],30],["density","液体の密度","kg/m³",[800,1000,1200],1000]],"cols":[["液体による圧力","Pa"],["液体による圧力","kPa"]],"tasks":["密度を同じにして深さだけを変えた記録を集める。","深さを同じにして密度だけを変えた記録を集める。"],"question":"静止した液体の同じ深さで、密度が異なるとどうなる？","options":["密度が大きいほど圧力は小さくなる。","深さだけで圧力が決まり、密度は関係しない。","同じ深さなら密度が大きいほど圧力は大きい。同じ液体なら深いほど圧力は大きい。"],"correct":2,"explain":"液面を基準とした静水圧p = ρgh。ρは液体の密度、gは重力加速度（9.8m/s²）、hは深さ（m）。1kPa = 1000Pa。大気圧を含めた絶対圧ではない。水の密度は温度などで変化する。","real":"先生と安全な教材用容器の観察記録を比較する。深い水場に入る、密閉容器に無理な圧力を加えるなどの操作はしない。"},
 {"id":"sim-density","lab":null,"title":"金属片の密度を鑑定する","grade":"中1","description":"架空の試料について、質量と体積から密度を計算する。数値は実測値ではなく、特定の金属を示すものでもない。","params":[["mass","質量","g",[20,40,60],40],["volume","体積","cm³",[5,10,20],10]],"cols":[["密度","g/cm³"],["密度","kg/m³"]],"tasks":["体積をそろえ、質量だけを変えた2つの記録を集める。","質量をそろえ、体積だけを変えた2つの記録を集める。"],"question":"密度を比較するとき、質量と体積の関係は？","options":["同じ体積なら質量が大きいほど密度が大きく、同じ質量なら体積が大きいほど密度が小さい。","質量の大きい試料は、体積にかかわらず必ず密度が大きい。","密度は体積だけで決まる。"],"correct":0,"explain":"密度＝質量÷体積。1g/cm³＝1000kg/m³。均質な同じ物質で条件が同じなら、試料の大きさが変わっても密度はほぼ一定。ここでは別々の架空試料を比較している。密度だけで物質を必ず特定できるわけではない。","real":"先生と安全な固体試料の質量・体積を測り、単位をそろえて密度を求めよう。"},
 {"id":"sim-average-speed","lab":null,"title":"台車の平均の速さを推理する","grade":"中3","description":"台車が進んだ距離と所要時間の架空記録から、平均の速さを計算する。途中の速度や加速度までは分からない。","params":[["distance","進んだ距離","m",[2,4,8],4],["duration","所要時間","秒",[2,4,8],4]],"cols":[["平均の速さ","m/s"],["平均の速さ","cm/s"]],"tasks":["所要時間をそろえ、距離だけを変えた2つの記録を集める。","距離をそろえ、所要時間だけを変えた2つの記録を集める。"],"question":"平均の速さについて正しい説明は？","options":["距離が同じなら、時間が長いほど速い。","同じ時間なら距離が長いほど速く、同じ距離なら時間が長いほど平均の速さは小さい。","平均の速さが分かれば途中の速さも必ず分かる。"],"correct":1,"explain":"平均の速さ＝移動した道のり÷経過時間。1m/s＝100cm/s。移動の途中に速さが変化していても平均値だけではその変化を特定できない。","real":"先生と安全な走行場所で台車の距離と時間を測り、測定誤差も考えよう。"},
 {"id":"sim-work","lab":null,"caseDiff":2,"title":"力と移動距離から仕事を調べる","grade":"中3","description":"一定の力を移動方向と平行に加えた場合の、その力がした仕事を計算するモデル。摩擦など他の力による仕事は計算に含めない。","params":[["force","加えた力","N",[1,2,4],2],["distance","力の向きへの移動距離","m",[1,2,4],2]],"cols":[["加えた力がした仕事","J"]],"tasks":["移動距離をそろえ、力だけを変えた2つの記録を集める。","力をそろえ、移動距離だけを変えた2つの記録を集める。"],"question":"力と移動の向きが同じで一定の力がした仕事は？","options":["力が2倍になっても仕事は変わらない。","移動距離だけで仕事が決まる。","仕事は力×移動距離で求められ、片方が2倍で他方が同じなら仕事も2倍になる。"],"correct":2,"explain":"力と移動の向きが同じなら、その力がした仕事W＝F×d。1Nの力で力の向きに1m動かすと1J。合力による仕事や消費エネルギーと同じとは限らない。","real":"先生とばねばかり・軽い教材を使い、安全な条件で力と移動距離を測定する。重い物を無理に動かさない。"}
 ];
 const get=id=>definitions.find(m=>m.id===id)||null,byLab=id=>typeof id==="string"?definitions.find(m=>m.lab===id)||null:null,round=n=>Number(n.toFixed(2));
 const unitModels=Object.freeze({"g5_10":["sim-pendulum"],"g6_08":["sim-lever"],"g5_07":["sim-mass"],"g4_01":["sim-air"],"g3_03":["sim-sound"],"g7_01":["sim-sound"],"g8_01":["sim-ohm"],"g9_05":["sim-buoyancy","sim-water-pressure"],"g7_06":["sim-lens"],"g8_07":["sim-energy"],"g7_02":["sim-density"],"g9_01":["sim-average-speed","sim-work"]});
 const byUnit=unit=>typeof unit==="string"&&Object.hasOwn(unitModels,unit)?unitModels[unit].map(get).filter(Boolean):[];
 const unitsFor=id=>Object.keys(unitModels).filter(unit=>unitModels[unit].includes(id));
 const valid=(m,p)=>!!m&&!!p&&m.params.every(([id,,,values])=>values.includes(p[id]));
 const keyOf=(m,p)=>m.params.map(([id])=>p[id]).join(":");
 const defaults=m=>Object.fromEntries(m.params.map(([id,,,,d])=>[id,d]));
 function compute(m,p){if(!valid(m,p))return null;switch(m.id){
 case "sim-pendulum":{const t=2*Math.PI*Math.sqrt(p.length/100/9.8);return [round(t),round(t*10)];}
 case "sim-lever":{const v=p.mass*p.distance;return [v,v===2000?"つり合う":v<2000?"左へ傾く":"右へ傾く"];}
 case "sim-mass":return [p.water+p.salt,p.water+p.salt-p.loss,p.loss];
 case "sim-air":return [round(p.volume/p.pressure),round(p.volume-p.volume/p.pressure)];
 case "sim-sound":return [round(1000/p.frequency),p.amplitude];
 case "sim-ohm":{const current=p.voltage/p.resistance;return [round(current*1000),round(current*1000)/1000];}
 case "sim-buoyancy":return [round(p.volume/1000*9.8),round(p.mass/1000*9.8),p.volume===p.mass?"つり合う":p.volume>p.mass?"上向き":"下向き"];
 case "sim-lens":{const v=p.focal*p.distance/(p.distance-p.focal),magnitude=v/p.distance;return [round(v),round(3*magnitude),round(magnitude)];}
 case "sim-energy":{const e=p.power*p.duration;return [e,Number((e/3600).toFixed(3))];}
 case "sim-water-pressure":{const pa=p.density*9.8*p.depth/100;return [round(pa),Number((pa/1000).toFixed(3))];}
 case "sim-density":return [round(p.mass/p.volume),round(p.mass/p.volume*1000)];
 case "sim-average-speed":return [round(p.distance/p.duration),round(p.distance/p.duration*100)];
 case "sim-work":return [p.force*p.distance];
 default:return null;}}
 function goals(m,records){const pairs=records.flatMap((a,i)=>records.slice(i+1).map(b=>[a,b]));const sameExcept=(a,b,k)=>m.params.every(([id])=>id===k||a[id]===b[id]);
 switch(m.id){case "sim-pendulum":return ["length","mass"].map(k=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)));
 case "sim-lever":return [records.filter(p=>p.mass*p.distance===2000).length>=2,pairs.some(([a,b])=>a.mass===b.mass&&a.distance!==b.distance&&((a.mass*a.distance===2000)!==(b.mass*b.distance===2000)))];
 case "sim-mass":return [pairs.some(([a,b])=>sameExcept(a,b,"loss")&&((a.loss===0&&b.loss>0)||(b.loss===0&&a.loss>0)))];
 case "sim-air":return [pairs.some(([a,b])=>a.volume===b.volume&&Math.min(a.pressure,b.pressure)===1&&Math.max(a.pressure,b.pressure)===2)];case "sim-sound":case "sim-ohm":case "sim-buoyancy":case "sim-lens":case "sim-energy":case "sim-water-pressure":case "sim-density":case "sim-average-speed":case "sim-work":return m.params.map(([k])=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)));default:return [];}}
 // Optional controlled comparison. Predictions are intentionally session-only.
 const predictionChoices=Object.freeze([["less","小さくなる"],["same","同じになる"],["more","大きくなる"]]);
 function numericMetrics(m,base){const values=compute(m,base);return m.cols.map((_,i)=>i).filter(i=>Number.isFinite(values?.[i]));}
 function predictionCreate(m,base){
  if(!valid(m,base))return null;
  const clean=Object.fromEntries(m.params.map(([id])=>[id,base[id]])),param=m.params.find(([id,,,values])=>values.some(v=>v!==clean[id])),metrics=numericMetrics(m,clean);
  if(!param||!metrics.length)return null;
  return {base:clean,param:param[0],target:param[3].find(v=>v!==clean[param[0]]),metric:metrics[0],choice:null,revealed:false,notice:""};
 }
 function predictionReset(s){s.prediction=predictionCreate(s.model,s.params);return !!s.prediction;}
 function predictionPair(s){
  const m=s.model,p=s.prediction;
  if(!p||!valid(m,p.base)||!numericMetrics(m,p.base).includes(p.metric))return null;
  const param=m.params.find(([id])=>id===p.param);
  if(!param||!param[3].includes(p.target)||p.base[p.param]===p.target)return null;
  return [Object.fromEntries(m.params.map(([id])=>[id,p.base[id]])),{...Object.fromEntries(m.params.map(([id])=>[id,p.base[id]])),[p.param]:p.target}];
 }
 function predictionChange(s,kind,value){
  const m=s.model,p=s.prediction;if(!p||!predictionPair(s))return false;
  if(kind==="param"){const param=m.params.find(([id])=>id===value);if(!param||p.param===value)return false;const target=param[3].find(v=>v!==p.base[value]);if(target===undefined)return false;p.param=value;p.target=target;}
  else if(kind==="target"){const param=m.params.find(([id])=>id===p.param);if(!param[3].includes(value)||value===p.base[p.param]||value===p.target)return false;p.target=value;}
  else if(kind==="metric"){if(!numericMetrics(m,p.base).includes(value)||p.metric===value)return false;p.metric=value;}
  else return false;
  p.choice=null;p.revealed=false;p.notice="";return true;
 }
 function predictionChoose(s,choice){const p=s.prediction;if(!p||p.revealed||!predictionPair(s)||!predictionChoices.some(([id])=>id===choice))return false;p.choice=choice;p.notice="";return true;}
 function predictionReveal(s){const p=s.prediction;if(!p||p.revealed||!predictionPair(s)||!predictionChoices.some(([id])=>id===p.choice))return false;p.revealed=true;p.notice="";return true;}
 function predictionResult(s){
  const p=s.prediction,pair=predictionPair(s);
  if(!pair||!p.revealed||!predictionChoices.some(([id])=>id===p.choice))return null;
  const a=compute(s.model,pair[0])[p.metric],b=compute(s.model,pair[1])[p.metric];
  if(!Number.isFinite(a)||!Number.isFinite(b))return null;
  const direction=b>a?"more":b<a?"less":"same";
  return {a,b,direction,matched:p.choice===direction};
 }
 function predictionRecord(s){
  const result=predictionResult(s);if(!result)return 0;
  const pair=predictionPair(s);let added=0;
  for(const params of pair){if(!s.records.some(r=>keyOf(s.model,r)===keyOf(s.model,params))){s.records.push({...params});added++;}}
  s.prediction.notice=added?added+"件の観察記録を追加したよ。":"この2条件は記録済みだよ。";
  return added;
 }
 function create(m){return {model:m,params:defaults(m),records:[],choice:null,mastered:false,message:"",order:Scoring.shuffle(m.options.length),prediction:predictionCreate(m,defaults(m))};}
 function choose(s,id,value){const p=s.model.params.find(x=>x[0]===id);if(!p||!p[3].includes(value))return false;s.params={...s.params,[id]:value};s.message="";return true;}
 function measure(s){if(!valid(s.model,s.params))return false;if(s.records.some(p=>keyOf(s.model,p)===keyOf(s.model,s.params))){s.message="この条件は記録済み。別の条件も調べよう。";return false;}s.records.push({...s.params});s.message="観察記録を追加したよ。";return true;}
 function answer(s,n){if(!Number.isInteger(n)||s.model.options[n]===undefined)return false;s.choice=n;s.message="";return true;}
 function submit(s){if(!goals(s.model,s.records).every(Boolean)){s.message="比較するための観察記録がまだ足りないよ。調査目標を確認しよう。";return false;}if(s.choice!==s.model.correct){s.message="観察記録を比べ、結論をもう一度考えよう。";return false;}s.mastered=true;s.message="研究報告を受理しました！";return true;}
 const key=id=>"scidet_simulation_v1:"+id;
 function load(storage,id){const m=get(id);if(!m)return null;const s=create(m);try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version>1){s.message="新しい版の研究記録を保護しています。";return s;}if(d?.version!==1)return s;if(valid(m,d.params)){s.params=Object.fromEntries(m.params.map(([id])=>[id,d.params[id]]));predictionReset(s);}const seen=new Set();for(const p of Array.isArray(d.records)?d.records.slice(0,100):[]){if(!valid(m,p)||seen.has(keyOf(m,p)))continue;seen.add(keyOf(m,p));s.records.push(Object.fromEntries(m.params.map(([id])=>[id,p[id]])));}if(Number.isInteger(d.choice)&&m.options[d.choice]!==undefined)s.choice=d.choice;s.mastered=d.mastered===true&&goals(m,s.records).every(Boolean);return s;}catch{s.message="研究記録を読み込めませんでした。";return s;}}
 function save(storage,s){try{const raw=storage.getItem(key(s.model.id));if(raw!==null)try{if(JSON.parse(raw)?.version>1)return false;}catch{}storage.setItem(key(s.model.id),JSON.stringify({version:1,params:s.params,records:s.records,choice:s.choice,mastered:s.mastered}));return true;}catch{return false;}}
 return {definitions,get,byLab,byUnit,unitsFor,valid,keyOf,compute,goals,create,choose,measure,answer,submit,key,load,save,predictionChoices,numericMetrics,predictionCreate,predictionReset,predictionPair,predictionChange,predictionChoose,predictionReveal,predictionResult,predictionRecord,completed:storage=>definitions.filter(m=>load(storage,m.id)?.mastered).length};
})();
