const Academy=(function makeAcademy(data){
 const ranks=[{at:0,name:"見習い捜査官"},{at:5,name:"科学捜査員"},{at:15,name:"科学捜査官"},{at:30,name:"主任捜査官"},{at:60,name:"特別捜査官"},{at:100,name:"科学捜査局長"},{at:135,name:"伝説の科学探偵"}];
 const initial=()=>({version:1,missions:[],labs:[],records:{},settings:{contrast:false,large:false,motion:false}});
 const validId=id=>typeof id==="string"&&/^[a-z0-9_-]{1,100}$/.test(id);
 const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,100000):0;
 function clean(raw){
   const x=initial();if(!raw||raw.version!==1)return x;
   x.missions=[...new Set(Array.isArray(raw.missions)?raw.missions.filter(validId):[])];
   x.labs=[...new Set(Array.isArray(raw.labs)?raw.labs.filter(validId):[])];
   for(const [id,v] of Object.entries(raw.records||{})){if(!validId(id)||!v||typeof v!=="object"||["__proto__","constructor","prototype"].includes(id))continue;x.records[id]={attempts:count(v.attempts),mistakes:count(v.mistakes),hints:count(v.hints),independent:v.independent===true,reviewed:v.reviewed===true};}
   for(const k of Object.keys(x.settings))x.settings[k]=raw.settings?.[k]===true;
   return x;
 }
 const key="scidet_academy_v1",backup="scidet_academy_backup_v1";
 function merge(a,b,settings=b.settings){
   a=clean(a);b=clean(b);const x=initial();x.missions=[...new Set([...a.missions,...b.missions])];x.labs=[...new Set([...a.labs,...b.labs])];
   for(const id of new Set([...Object.keys(a.records),...Object.keys(b.records)])){const q=a.records[id]||{},r=b.records[id]||{};x.records[id]={attempts:Math.max(count(q.attempts),count(r.attempts)),mistakes:Math.max(count(q.mistakes),count(r.mistakes)),hints:Math.max(count(q.hints),count(r.hints)),independent:!!(q.independent||r.independent),reviewed:!!(q.reviewed||r.reviewed)};}
   x.settings={contrast:settings.contrast===true,large:settings.large===true,motion:settings.motion===true};return x;
 }
 function load(storage){let x=initial(),warning="",locked=false,main=null;for(const k of [key,backup]){try{const raw=storage.getItem(k);if(!raw)continue;const v=JSON.parse(raw);if(v?.version>1){locked=true;warning="新しい捜査記録を保護しています。";continue;}if(v?.version!==1)throw Error();if(k===key)main=clean(v);x=merge(x,clean(v));}catch{warning="捜査記録の一部を読み込めませんでした。";}}if(main)x.settings=main.settings;return {data:x,warning,locked};}
 function save(storage,data){const current=load(storage);if(current.locked)return {ok:false,data};const x=merge(current.data,data,data.settings),raw=JSON.stringify(x);let a=false,b=false;try{storage.setItem(key,raw);a=true;}catch{}try{storage.setItem(backup,raw);b=true;}catch{}return {ok:a||b,backup:a&&b,data:x};}
 function record(x,id,event,independent=false){if(!validId(id))return;const r=x.records[id]||(x.records[id]={attempts:0,mistakes:0,hints:0,independent:false,reviewed:false});if(event==="attempt")r.attempts=count(r.attempts+1);if(event==="wrong"){r.attempts=count(r.attempts+1);r.mistakes=count(r.mistakes+1);}if(event==="hint")r.hints=count(r.hints+1);if(event==="review")r.reviewed=true;if(event==="attempt"&&independent)r.independent=true;}
 function rank(total){let i=0;for(let j=0;j<ranks.length;j++)if(total>=ranks[j].at)i=j;const current=ranks[i],next=ranks[i+1]||null;return {current,next,percent:next?Math.min(100,Math.floor((total-current.at)/(next.at-current.at)*100)):100};}
 function stats(progress,x,catalog){
   const cases=catalog.all(),solved=cases.filter(c=>progress.solved.has(c.id)).length,mission=data.missions.filter(m=>x.missions.includes(m.id)).length,lab=data.labs.filter(m=>x.labs.includes(m.id)).length;
   const independent=cases.filter(c=>progress.solved.has(c.id)&&x.records[c.id]?.independent).length,review=cases.filter(c=>x.records[c.id]?.mistakes>0&&!progress.solved.has(c.id));
   const upper=cases.filter(c=>c.grade===5||c.grade===6),upperSolved=upper.filter(c=>progress.solved.has(c.id)).length;
   const badges=[{name:"はじめの一歩",desc:"通常事件を1件解決",earned:solved>=1},{name:"根拠の名人",desc:"ヒント・解説なしで初回正解5件",earned:independent>=5},{name:"科学鑑定士",desc:"すべての鑑定を完了",earned:lab===data.labs.length},{name:"特別捜査官の証",desc:"特別事件を1件解決",earned:mission>=1},{name:"小5・6理科マスター",desc:"小5・6の通常事件135件を解決",earned:upper.length===135&&upperSolved===upper.length},{name:"小学校編制覇",desc:"小学校編195事件を解決",earned:cases.filter(c=>c.grade<=6).length===195&&cases.filter(c=>c.grade<=6).every(c=>progress.solved.has(c.id))},{name:"中学校入門編制覇",desc:"中学入門36事件を解決",earned:cases.filter(c=>c.grade>=7&&/^g[789]_0[1-4]$/.test(c.unit.id)).length===36&&cases.filter(c=>c.grade>=7&&/^g[789]_0[1-4]$/.test(c.unit.id)).every(c=>progress.solved.has(c.id))},{name:"中学校探究編制覇",desc:"中学探究編72事件を解決",earned:cases.filter(c=>c.grade>=7).length===72&&cases.filter(c=>c.grade>=7).every(c=>progress.solved.has(c.id))},{name:"全事件制覇",desc:"現在収録の通常事件をすべて解決",earned:solved===cases.length}];
   return {solved,total:cases.length,mission,lab,independent,review,badges,rank:rank(solved)};
 }
 function evaluate(stage,chosen,answer){const required=new Set(stage.required),actual=new Set(chosen);return {ok:answer===stage.answer&&actual.size===required.size&&[...required].every(x=>actual.has(x)),missing:[...required].filter(x=>!actual.has(x)).length,extra:[...actual].filter(x=>!required.has(x)).length,answerOk:answer===stage.answer};}
 function startMission(id){const mission=data.missions.find(x=>x.id===id);return mission?{mission,index:0,selected:new Set(),answer:null,passed:false,done:false,message:"",optionOrder:Scoring.shuffle(mission.stages[0].options.length)}:null;}
 function nextStage(s){if(!s.passed||s.done)return false;if(s.index===s.mission.stages.length-1){s.done=true;return true;}s.index++;s.selected=new Set();s.answer=null;s.passed=false;s.message="";s.optionOrder=Scoring.shuffle(s.mission.stages[s.index].options.length);return true;}
 function startLab(id){const lab=data.labs.find(x=>x.id===id);return lab?{lab,observed:new Set(),choice:null,passed:false,message:"",order:Scoring.shuffle(lab.options.length)}:null;}
 function evaluateLab(s){return s.lab.required.every(x=>s.observed.has(x))&&s.choice===s.lab.correct;}
 function validate(){const errors=[],ids=new Set();for(const item of [...data.missions,...data.labs]){if(!validId(item.id)||ids.has(item.id)||!item.title)errors.push("id "+item.id);ids.add(item.id);}for(const m of data.missions){if(!Array.isArray(m.stages)||m.stages.length<2)errors.push(m.id);for(const s of m.stages){const rs=new Set(s.records.map(x=>x.id)),os=new Set(s.options.map(x=>x.id));if(rs.size!==s.records.length||os.size!==s.options.length||!s.required.length||new Set(s.required).size!==s.required.length||s.required.some(x=>!rs.has(x))||!os.has(s.answer)||!s.explanation)errors.push(m.id+" "+s.title);}}for(const l of data.labs){const ids=new Set(l.runs.map(x=>x.id));if(ids.size!==l.runs.length||l.required.some(x=>!ids.has(x))||!l.required.length||!Number.isInteger(l.correct)||!l.options[l.correct])errors.push(l.id);}return errors;}
 return {data,initial,clean,merge,load,save,key,backup,record,rank,stats,evaluate,startMission,nextStage,startLab,evaluateLab,validate};
})(ACADEMY);
const Equipment=(function createEquipment(items){
 const getLab=id=>Academy.data.labs.find(l=>l.id===id)||null;
 const create=()=>({index:0,tool:null,method:null,passed:false,done:false,message:"",completed:new Set()});
 const current=s=>!s.done?items[s.index]||null:null;
 function choose(s,kind,value){const q=current(s);if(!q||s.passed)return false;if(kind==="tool"&&q.tools.includes(value))s.tool=value;else if(kind==="method"&&Number.isInteger(value)&&q.methods[value])s.method=value;else return false;s.message="";return true;}
 function submit(s){const q=current(s);if(!q||s.passed||s.tool===null||s.method===null)return false;const t=s.tool===q.lab,m=s.method===q.answer;
  if(!t||!m){s.message=!t&&!m?"器具と測り方の両方を見直そう。何を調べたい事件かな？":!t?"調べたいものを直接観察・測定できる器具を選び直そう。":"器具は合っているよ。調べたい条件だけを変えるにはどうする？";return false;}
  s.passed=true;s.completed.add(q.lab);s.message="鑑定準備完了！";return true;}
 function next(s){if(!current(s)||!s.passed)return false;if(s.index===items.length-1){s.done=true;return true;}s.index++;s.tool=null;s.method=null;s.passed=false;s.message="";return true;}
 function validate(){const ids=new Set(),errors=[];for(const q of items){if(ids.has(q.lab)||!getLab(q.lab)||q.tools.length!==3||new Set(q.tools).size!==3||!q.tools.includes(q.lab)||q.tools.some(x=>!getLab(x))||q.methods.length!==3||new Set(q.methods).size!==3||!Number.isInteger(q.answer)||!q.methods[q.answer]||![q.question,q.why,q.grade,q.scene].every(v=>typeof v==="string"&&v.trim()))errors.push(q.lab);ids.add(q.lab);}if(ids.size!==Academy.data.labs.length)errors.push("missing labs");return errors;}
 return {items,create,current,choose,submit,next,validate};
})([
  {
    "lab": "lab-magnet",
    "grade": "小3",
    "scene": "落とし物の倉庫",
    "question": "鉄・アルミニウム・プラスチックの小片。どれが磁石に引きつけられるか調べたい。",
    "tools": [
      "lab-mass",
      "lab-magnet",
      "lab-air"
    ],
    "methods": [
      "同じ磁石をそれぞれに近づけ、引きつけられるか比べる。",
      "片の色だけで決める。",
      "片の質量だけを量って判断する。"
    ],
    "answer": 0,
    "why": "材質ごとに同じ磁石を使い、引きつけられるかを直接観察する。金属がすべて磁石に引きつけられるわけではない。"
  },
  {
    "lab": "lab-sound",
    "grade": "小3",
    "scene": "音の研究室",
    "question": "同じ太鼓で音の大きさが違うとき、膜のふるえ方に違いがあるか調べたい。",
    "tools": [
      "lab-sound",
      "lab-pendulum",
      "lab-litmus"
    ],
    "methods": [
      "太鼓の色の違いだけを比べる。",
      "別々の太鼓を使い、たたく力や場所も変える。",
      "同じ太鼓でたたく強さを変え、膜のふるえと音を観察する。"
    ],
    "answer": 2,
    "why": "太鼓などの条件をそろえ、ふるえと音の大きさの関係を調べる。画面上の記録で比較し、大きな音を出す必要はない。"
  },
  {
    "lab": "lab-air",
    "grade": "小4",
    "scene": "空気と水の資料室",
    "question": "閉じ込めた空気と水は、同じ程度の力を加えると体積の変化に違いがあるか知りたい。",
    "tools": [
      "lab-lever",
      "lab-litmus",
      "lab-air"
    ],
    "methods": [
      "液体の色を比べる。",
      "専用器具の安全な仮想記録で、同じ程度の力を加えたときの体積変化を比べる。",
      "異なる容器や異なる力で押した結果をそのまま比べる。"
    ],
    "answer": 1,
    "why": "加える力などの条件をそろえて比べる。実際の活動は先生の指示のもとで行い、無理に圧力を加えない。"
  },
  {
    "lab": "lab-germination",
    "grade": "小5",
    "scene": "植物観察室",
    "question": "同じ種類の種子で、水が発芽に関係するか確かめたい。",
    "tools": [
      "lab-germination",
      "lab-magnet",
      "lab-lever"
    ],
    "methods": [
      "水の有無も温度も種子の種類も変える。",
      "同じ種類・数の種子を用い、温度や空気などをそろえて水の有無で発芽を比べる。",
      "発芽後の葉の色だけで判断する。"
    ],
    "answer": 1,
    "why": "調べたい条件は水の有無。ほかの条件をそろえて比較することで、水が発芽に関係するかを考えられる。"
  },
  {
    "lab": "lab-mass",
    "grade": "小5",
    "scene": "水溶液の調査室",
    "question": "食塩が水に溶けて見えなくなったとき、容器を含む全体の質量が変わるか調べたい。",
    "tools": [
      "lab-pendulum",
      "lab-mass",
      "lab-magnet"
    ],
    "methods": [
      "物質の出入りがないようにし、同じ容器ごと溶かす前後の質量を比べる。",
      "溶けた食塩が見えるかだけを調べる。",
      "前後で容器を変え、容器込みの質量をそのまま比べる。"
    ],
    "answer": 0,
    "why": "見え方では質量の変化は判断できない。物質の出入りがない条件で前後の全体の質量を量る。"
  },
  {
    "lab": "lab-pendulum",
    "grade": "小5",
    "scene": "周期の研究室",
    "question": "ふりこの糸を長くすると、1往復にかかる時間はどう変わるか知りたい。",
    "tools": [
      "lab-germination",
      "lab-sound",
      "lab-pendulum"
    ],
    "methods": [
      "長さとおもりの質量、振れ幅を全部変える。",
      "おもりの色で周期を決める。",
      "同じおもり・小さな振れ幅で糸の長さだけを変え、往復の時間を測る。"
    ],
    "answer": 2,
    "why": "糸の長さだけを変えて比較する。複数往復の時間を測って1往復の平均を求めると、測定のばらつきを小さくできる。"
  },
  {
    "lab": "lab-litmus",
    "grade": "小6",
    "scene": "液体資料の鑑定室",
    "question": "架空の水溶液A・B・Cが酸性・中性・アルカリ性のどの反応を示すか調べたい。",
    "tools": [
      "lab-litmus",
      "lab-air",
      "lab-mass"
    ],
    "methods": [
      "透明ならすべて中性と判断する。",
      "すべての試料を混ぜ、その色を見る。",
      "画面の各試料について、赤・青両方のリトマス紙の色の変化を比較する。"
    ],
    "answer": 2,
    "why": "リトマス紙の反応は水溶液の性質を調べる手がかり。透明かどうかだけでは判断できない。未知の液体を実際に混ぜたり触れたりしない。"
  },
  {
    "lab": "lab-lever",
    "grade": "小6",
    "scene": "つり合いの研究室",
    "question": "左側のおもりを固定したてこで、右側のおもりをどこに置くと水平につり合うか調べたい。",
    "tools": [
      "lab-magnet",
      "lab-lever",
      "lab-germination"
    ],
    "methods": [
      "おもりの色だけを変える。",
      "右側のおもりの重さを固定し、支点からの距離を変えてつり合いを観察する。",
      "左右の重さが同じなら置く場所に関係なくつり合うと決める。"
    ],
    "answer": 1,
    "why": "重さと支点からの距離の両方がつり合いに関係する。理想的な水平てこでは左右の力と距離の積が等しい。"
  }
]);
