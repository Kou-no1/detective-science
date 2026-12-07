const Simulations=(function makeSim(){
 const definitions=[
 {id:"sim-pendulum",lab:"lab-pendulum",title:"ふりこの周期を測る",grade:"小5",description:"小さい振れ幅の理想的なふりこ。空気抵抗を無視し、重力加速度を9.8m/s²とした計算モデルで、長さとおもりの質量を比べよう。",params:[["length","ふりこの長さ","cm",[25,50,100],50],["mass","おもりの質量","g",[25,50,100],50]],cols:[["1往復","秒"],["10往復","秒"]],tasks:["おもりを同じにし、長さだけ変えた2つの記録を集める。","長さを同じにし、おもりだけ変えた2つの記録を集める。"],question:"小さい振れ幅のモデルでは、周期を変える条件は？",options:["長さ。長いほど周期が長くなり、質量だけ変えても周期は同じ。","おもりの質量だけ。重いほど必ず周期が長い。","どの条件を変えても周期は同じ。"],correct:0,explain:"小さい振れ幅の理想ふりこでは T = 2π√(L/g)。長さを4倍にすると周期は2倍になる。おもりの質量は式に含まれない。実際の実験には測定誤差などがある。",real:"先生とふりこ実験器を使い、振れ幅を小さくそろえて数往復の時間を測ろう。おもりの落下や接触に注意。"},
 {id:"sim-lever",lab:"lab-lever",title:"てこをつり合わせる",grade:"小6",description:"左側は100gのおもりを支点から20cmの位置に固定。棒の重さや摩擦を無視した理想てこで、右側の重さと距離を調べよう。",params:[["mass","右のおもり","g",[50,100,200],100],["distance","右の距離","cm",[10,20,40],20]],cols:[["右の積","g・cm"],["結果",""]],tasks:["つり合う条件を2通り見つける。","つり合う条件と同じ重さで距離だけを変え、つり合わない記録も集める。"],question:"水平なてこがつり合う条件は？",options:["左右の重さだけが同じ。","左右の重さ×支点からの距離の積が等しい。","右側の距離が長いときは必ずつり合う。"],correct:1,explain:"水平な理想てこでは左右の力×支点からの垂直距離が等しいとつり合う。同じ重力のもとでは質量（g）×距離（cm）で比較できる。g・cmはこの比較用の表記で、力のモーメントのSI単位ではない。",real:"先生のもと軽い教材用おもりとてこ実験器で確かめよう。指はさみ・落下に注意。"},
 {id:"sim-mass",lab:"lab-mass",title:"消えた質量を追跡する",grade:"小5",description:"水と食塩の量を選び、水が外へ出なかった場合と水だけが外へ出た場合を比べる仮想計算。室温の食塩水を想定し、実際の加熱や密閉操作は行わない。",params:[["water","初めの水","g",[50,100,150],100],["salt","食塩","g",[5,10],10],["loss","外へ出た水","g",[0,5,10],0]],cols:[["初めの質量","g"],["後の質量","g"],["減った質量","g"]],tasks:["水・食塩の初めの量をそろえ、水が出なかった記録と出た記録を集める。"],question:"このモデルで全体の質量が減った理由は？",options:["食塩が見えなくなったから。","食塩が消滅したから。","水だけが外へ出たから。その分だけ質量が減った。"],correct:2,explain:"水と食塩の合計は、溶かすだけなら変わらない。水が5g外へ出たなら容器内に残った物質の合計は5g減る。容器の質量は含めていない。",real:"学校では先生と水・食塩をこぼさず溶かし、電子てんびんで前後の質量を比べよう。硬い密閉容器を加熱しない。"},
 {id:"sim-air",lab:"lab-air",title:"空気の体積を変える",grade:"小4・発展",description:"一定温度・一定量の理想気体モデル。初めの体積と絶対圧力の倍率を選んで変化を調べる。実際の密閉容器を押したり加熱したりする操作ではない。",params:[["volume","初めの体積","mL",[20,30,40],20],["pressure","絶対圧力","倍",[1,1.5,2],1]],cols:[["圧縮後の体積","mL"],["減った体積","mL"]],tasks:["同じ初めの体積で、圧力1倍と2倍の記録を集める。"],question:"一定温度で同じ量の空気を圧縮すると？",options:["圧力が大きくなると体積が小さくなる。","圧力が大きくなると空気が消滅する。","圧力を変えても体積は必ず同じ。"],correct:0,explain:"一定温度・一定量の理想気体では圧力と体積の積が一定（ボイルの法則）。絶対圧力を2倍にすると体積は半分になる。水は空気より非常に圧縮されにくい。",real:"先生が用意した安全な専用器具の観察記録を比べよう。硬い密閉容器を無理に押したり加熱したりしない。"}
 ];
 const get=id=>definitions.find(m=>m.id===id)||null,byLab=id=>definitions.find(m=>m.lab===id)||null,round=n=>Number(n.toFixed(2));
 const valid=(m,p)=>!!m&&!!p&&m.params.every(([id,,,values])=>values.includes(p[id]));
 const keyOf=(m,p)=>m.params.map(([id])=>p[id]).join(":");
 const defaults=m=>Object.fromEntries(m.params.map(([id,,,,d])=>[id,d]));
 function compute(m,p){if(!valid(m,p))return null;switch(m.id){
 case "sim-pendulum":{const t=2*Math.PI*Math.sqrt(p.length/100/9.8);return [round(t),round(t*10)];}
 case "sim-lever":{const v=p.mass*p.distance;return [v,v===2000?"つり合う":v<2000?"左へ傾く":"右へ傾く"];}
 case "sim-mass":return [p.water+p.salt,p.water+p.salt-p.loss,p.loss];
 case "sim-air":return [round(p.volume/p.pressure),round(p.volume-p.volume/p.pressure)];
 default:return null;}}
 function goals(m,records){const pairs=records.flatMap((a,i)=>records.slice(i+1).map(b=>[a,b]));const sameExcept=(a,b,k)=>m.params.every(([id])=>id===k||a[id]===b[id]);
 switch(m.id){case "sim-pendulum":return ["length","mass"].map(k=>pairs.some(([a,b])=>a[k]!==b[k]&&sameExcept(a,b,k)));
 case "sim-lever":return [records.filter(p=>p.mass*p.distance===2000).length>=2,pairs.some(([a,b])=>a.mass===b.mass&&a.distance!==b.distance&&((a.mass*a.distance===2000)!==(b.mass*b.distance===2000)))];
 case "sim-mass":return [pairs.some(([a,b])=>sameExcept(a,b,"loss")&&((a.loss===0&&b.loss>0)||(b.loss===0&&a.loss>0)))];
 case "sim-air":return [pairs.some(([a,b])=>a.volume===b.volume&&Math.min(a.pressure,b.pressure)===1&&Math.max(a.pressure,b.pressure)===2)];default:return [];}}
 function create(m){return {model:m,params:defaults(m),records:[],choice:null,mastered:false,message:"",order:Scoring.shuffle(m.options.length)};}
 function choose(s,id,value){const p=s.model.params.find(x=>x[0]===id);if(!p||!p[3].includes(value))return false;s.params={...s.params,[id]:value};s.message="";return true;}
 function measure(s){if(!valid(s.model,s.params))return false;if(s.records.some(p=>keyOf(s.model,p)===keyOf(s.model,s.params))){s.message="この条件は記録済み。別の条件も調べよう。";return false;}s.records.push({...s.params});s.message="観察記録を追加したよ。";return true;}
 function answer(s,n){if(!Number.isInteger(n)||s.model.options[n]===undefined)return false;s.choice=n;s.message="";return true;}
 function submit(s){if(!goals(s.model,s.records).every(Boolean)){s.message="比較するための観察記録がまだ足りないよ。調査目標を確認しよう。";return false;}if(s.choice!==s.model.correct){s.message="観察記録を比べ、結論をもう一度考えよう。";return false;}s.mastered=true;s.message="研究報告を受理しました！";return true;}
 const key=id=>"scidet_simulation_v1:"+id;
 function load(storage,id){const m=get(id);if(!m)return null;const s=create(m);try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version>1){s.message="新しい版の研究記録を保護しています。";return s;}if(d?.version!==1)return s;if(valid(m,d.params))s.params=Object.fromEntries(m.params.map(([id])=>[id,d.params[id]]));const seen=new Set();for(const p of Array.isArray(d.records)?d.records.slice(0,100):[]){if(!valid(m,p)||seen.has(keyOf(m,p)))continue;seen.add(keyOf(m,p));s.records.push(Object.fromEntries(m.params.map(([id])=>[id,p[id]])));}if(Number.isInteger(d.choice)&&m.options[d.choice]!==undefined)s.choice=d.choice;s.mastered=d.mastered===true&&goals(m,s.records).every(Boolean);return s;}catch{s.message="研究記録を読み込めませんでした。";return s;}}
 function save(storage,s){try{const raw=storage.getItem(key(s.model.id));if(raw!==null)try{if(JSON.parse(raw)?.version>1)return false;}catch{}storage.setItem(key(s.model.id),JSON.stringify({version:1,params:s.params,records:s.records,choice:s.choice,mastered:s.mastered}));return true;}catch{return false;}}
 return {definitions,get,byLab,valid,keyOf,compute,goals,create,choose,measure,answer,submit,key,load,save,completed:storage=>definitions.filter(m=>load(storage,m.id)?.mastered).length};
})();
