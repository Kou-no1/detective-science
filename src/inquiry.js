const Inquiry=(function(){
 const LIMIT=12,fields={question:160,prediction:240,conclusion:600,next:240},key=id=>"scidet_inquiry_v1:"+id,signature=m=>JSON.stringify(m);
 const clean=(m,p)=>Simulations.valid(m,p)?Object.fromEntries(m.params.map(([id])=>[id,p[id]])):null;
 const evidenceKey=(m,p)=>Simulations.keyOf(m,p);
 // A separate optional record protects older notebooks and does not count as an observation.
 const planKey=id=>"scidet_inquiry_plan_v1:"+id;
 function axes(m){return m.params.filter(row=>row[3].length>1);}
 function validPlan(m,p){return !!p&&typeof p==="object"&&axes(m).some(([id,,,values])=>id===p.axis&&values.includes(p.other)&&p.base?.[id]!==p.other)&&Simulations.valid(m,p.base);}
 function cleanPlan(m,p){return validPlan(m,p)?{axis:p.axis,base:clean(m,p.base),other:p.other}:null;}
 function loadPlan(storage,s){
  try{const raw=storage.getItem(planKey(s.model.id));s.planRaw=raw;if(raw===null)return;
   const d=JSON.parse(raw),p=d?.version===1&&d.signature===signature(s.model)?cleanPlan(s.model,d.plan):null;
   if(!p){s.planLocked=true;s.planMessage="以前の計画を保護しています。上書きはしません。";return;}s.plan=p;
  }catch{s.planLocked=true;s.planMessage="計画を読み込めないため元の記録を保護しています。";}
 }
 function planConditions(s,slot){const p=cleanPlan(s.model,s.plan);return p&&["a","b"].includes(slot)?{...p.base,...(slot==="b"?{[p.axis]:p.other}:{})}:null;}
 function planAction(s,action,id,value){
  if(s.locked||s.planLocked)return false;
  const m=s.model,axis=axes(m).find(row=>row[0]===id),param=m.params.find(row=>row[0]===id),prior=cleanPlan(m,s.plan);
  let p=prior;
  if(action==="axis"){
   if(!axis||prior?.axis===id)return false;
   const base=prior?.base||{...Simulations.create(m).params};
   p={axis:id,base,other:axis[3].find(v=>v!==base[id])};
  }else{
   if(!prior||!param||!["a","b","fixed"].includes(action)||typeof value!=="number"||!param[3].includes(value))return false;
   if(action==="fixed"){if(id===prior.axis||prior.base[id]===value)return false;p={...prior,base:{...prior.base,[id]:value}};}
   else{
    if(id!==prior.axis)return false;
    if(action==="a"){if(prior.base[id]===value)return false;p={...prior,base:{...prior.base,[id]:value},other:prior.other===value?prior.base[id]:prior.other};}
    else{if(prior.other===value)return false;p={...prior,base:{...prior.base,[id]:prior.base[id]===value?prior.other:prior.base[id]},other:value};}
   }
  }
  if(!validPlan(m,p))return false;s.plan=p;s.planMessage="計画を更新したよ。まだ観察結果ではありません。";return true;
 }
 function savePlan(storage,s){
  if(s.locked||s.planLocked||!validPlan(s.model,s.plan))return false;
  try{if(storage.getItem(planKey(s.model.id))!==s.planRaw){s.planLocked=true;s.planMessage="別の画面で計画が更新されたため上書きしません。";return false;}
   const raw=JSON.stringify({version:1,signature:signature(s.model),plan:cleanPlan(s.model,s.plan)});
   storage.setItem(planKey(s.model.id),raw);s.planRaw=raw;s.planMessage="実験計画をこの端末に保存しました。";return true;
  }catch{s.planMessage="計画を保存できませんでした。印刷して控えることができます。";return false;}
 }
 function create(m){return {model:m,question:"",prediction:"",conclusion:"",next:"",evidence:[],a:null,b:null,complete:false,locked:false,raw:null,page:0,message:"",plan:null,planRaw:null,planLocked:false,planMessage:""};}
 function normalizePair(s){const ids=s.evidence.map(p=>evidenceKey(s.model,p));if(!ids.includes(s.a))s.a=ids[0]||null;if(!ids.includes(s.b)||s.b===s.a)s.b=ids.find(x=>x!==s.a)||null;}
 function ready(s){return !!s.question.trim()&&!!s.prediction.trim()&&!!s.conclusion.trim()&&s.evidence.length>=2&&!!s.a&&!!s.b&&s.a!==s.b;}
 function load(storage,id){const m=Simulations.get(id);if(!m)return null;const s=create(m);loadPlan(storage,s);
  try{const raw=storage.getItem(key(id));s.raw=raw;if(raw===null)return s;const d=JSON.parse(raw);
   if(d?.version!==1||d.signature!==signature(m)){s.locked=true;s.message="別の版の探究ノートを保護しています。";return s;}
   for(const [k,limit] of Object.entries(fields))s[k]=typeof d[k]==="string"?d[k].slice(0,limit):"";
   const seen=new Set();for(const row of Array.isArray(d.evidence)?d.evidence.slice(0,LIMIT):[]){const p=clean(m,row);if(!p)continue;const k=evidenceKey(m,p);if(!seen.has(k)){seen.add(k);s.evidence.push(p);}}
   s.a=typeof d.a==="string"?d.a:null;s.b=typeof d.b==="string"?d.b:null;normalizePair(s);s.complete=d.complete===true&&ready(s);return s;
  }catch{s.locked=true;s.message="探究ノートを読み込めないため元の記録を保護しています。";return s;}
 }
 function save(storage,s){if(s.locked)return false;
  try{if(storage.getItem(key(s.model.id))!==s.raw){s.locked=true;s.message="別の画面で記録が更新されたため上書きしません。必要ならこの画面を印刷してから、ノート一覧から開き直してください。";return false;}
   const raw=JSON.stringify({version:1,signature:signature(s.model),...Object.fromEntries(Object.keys(fields).map(k=>[k,s[k]])),evidence:s.evidence,a:s.a,b:s.b,complete:s.complete});
   storage.setItem(key(s.model.id),raw);s.raw=raw;return true;
  }catch{s.message="この端末に保存できませんでした。画面を閉じる前に印刷などで控えてください。";return false;}
 }
 function edit(s,field,value){if(s.locked||!Object.hasOwn(fields,field)||typeof value!=="string")return false;const v=value.slice(0,fields[field]);if(s[field]===v)return false;s[field]=v;s.complete=false;s.message="";return true;}
 function source(storage,s){return Simulations.load(storage,s.model.id)?.records||[];}
 function add(s,storage,id){if(s.locked||s.evidence.length>=LIMIT)return false;const p=source(storage,s).find(row=>evidenceKey(s.model,row)===id);if(!p||s.evidence.some(row=>evidenceKey(s.model,row)===id))return false;
  s.evidence.push(clean(s.model,p));normalizePair(s);s.complete=false;s.message="観察記録を証拠として追加したよ。";return true;
 }
 function remove(s,id){if(s.locked||!s.evidence.some(p=>evidenceKey(s.model,p)===id))return false;s.evidence=s.evidence.filter(p=>evidenceKey(s.model,p)!==id);normalizePair(s);s.complete=false;s.message="ノートから証拠を外したよ。実験の元の記録は残っているよ。";return true;}
 function select(s,slot,id){if(s.locked||!["a","b"].includes(slot)||!s.evidence.some(p=>evidenceKey(s.model,p)===id)||s[slot]===id)return false;const other=slot==="a"?"b":"a",previous=s[slot];if(s[other]===id)s[other]=previous;s[slot]=id;normalizePair(s);s.complete=false;s.message="比較する証拠を選んだよ。";return true;}
 function pair(s){const a=s.evidence.find(p=>evidenceKey(s.model,p)===s.a),b=s.evidence.find(p=>evidenceKey(s.model,p)===s.b);return a&&b?SimulationViews.comparePair(s.model,a,b):null;}
 function finish(s){if(s.locked)return false;if(!ready(s)){s.message="問い・予想・考察を書き、異なる2つの証拠を集めて比較しよう。";return false;}s.complete=true;s.message="探究ノートをまとめたよ！ 自分の説明を先生や友達と振り返ろう。";return true;}
 function status(s){return s.locked?"保護中":s.complete?"まとめ完了":s.raw!==null||s.plan||s.evidence.length||s.question||s.prediction||s.conclusion?"探究中":"これから";}
 return {LIMIT,fields,key,create,load,save,edit,source,add,remove,select,pair,finish,ready,status,evidenceKey,planKey,axes,validPlan,planConditions,planAction,savePlan};
})();
