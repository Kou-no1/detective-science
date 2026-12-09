const Drafts=(function createDraftStore(){
 const prefix="scidet_draft_v1:",key=(kind,id)=>prefix+kind+":"+id;
 const valid=(kind,id)=>["board","mission","lab","map","map-free"].includes(kind)&&typeof id==="string"&&/^[a-z0-9_-]{1,100}$/.test(id);
 function fingerprint(value){let hash=2166136261;for(const ch of JSON.stringify(value)){hash^=ch.codePointAt(0);hash=Math.imul(hash,16777619);}return (hash>>>0).toString(16);}
 function read(storage,kind,id,source){if(!valid(kind,id))return {value:null,locked:true};try{const raw=storage.getItem(key(kind,id));if(raw===null)return {value:null,locked:false};const p=JSON.parse(raw);if(p?.version>1)return {value:null,locked:true};if(p?.version!==1||p.id!==id||p.kind!==kind||p.fingerprint!==fingerprint(source)||p.empty)return {value:null,locked:false};return {value:p.value,locked:false};}catch{return {value:null,locked:false};}}
 function write(storage,kind,id,source,value){if(!valid(kind,id)||read(storage,kind,id,source).locked)return false;try{storage.setItem(key(kind,id),JSON.stringify({version:1,kind,id,fingerprint:fingerprint(source),empty:value===null,value}));return true;}catch{return false;}}
 function board(storage,item){const c=item.case,raw=read(storage,"board",item.id,c).value,ids=c.clues.map(x=>x.id),saved=Array.isArray(raw?.order)?raw.order.filter(x=>ids.includes(x)):[];return {order:[...new Set([...saved,...ids])],note:typeof raw?.note==="string"?raw.note.slice(0,800):""};}
 function boardSave(storage,item,draft){return write(storage,"board",item.id,item.case,{order:draft.order,note:String(draft.note||"").slice(0,800)});}
 function move(draft,selected,id,delta){if(![-1,1].includes(delta)||!selected.has(id))return false;const order=draft.order.filter(x=>selected.has(x)),i=order.indexOf(id),j=i+delta;if(i<0||j<0||j>=order.length)return false;const a=draft.order.indexOf(order[i]),b=draft.order.indexOf(order[j]);[draft.order[a],draft.order[b]]=[draft.order[b],draft.order[a]];return true;}
 // Independent evidence map: never changes submitted evidence, answer or scoring.
 const mapRelations=Object.freeze({compare:"くらべる",support:"根拠になる",question:"見直す・疑問"});
 function mapNodes(c){return [...c.clues.map(x=>({id:"e-"+x.id,label:x.label,text:x.text,kind:"evidence"})),{id:"reason",label:"根拠",text:"どんな事実からそう考えた？",kind:"reason"},{id:"conclusion",label:"結論",text:"どんな答えを導ける？",kind:"conclusion"}];}
 function normalizeMap(c,raw){const ids=mapNodes(c).map(n=>n.id),seen=new Set(),slots=Array(9).fill(null);
  if(Array.isArray(raw?.slots)){for(let i=0;i<9;i++){const id=raw.slots[i];if(ids.includes(id)&&!seen.has(id)){slots[i]=id;seen.add(id);}}}
  else {c.clues.forEach((x,i)=>{if(i<7){slots[i]="e-"+x.id;seen.add(slots[i]);}});slots[7]="reason";slots[8]="conclusion";seen.add("reason");seen.add("conclusion");}
  for(const id of ids){if(!seen.has(id)){const i=slots.indexOf(null);if(i>=0){slots[i]=id;seen.add(id);}}}
  const links=[],pairs=new Set();if(Array.isArray(raw?.links)){for(const l of raw.links.slice(0,100)){if(!l||!seen.has(l.from)||!seen.has(l.to)||l.from===l.to||!Object.hasOwn(mapRelations,l.relation))continue;const k=[l.from,l.to].sort().join("|");if(pairs.has(k))continue;pairs.add(k);links.push({from:l.from,to:l.to,relation:l.relation});}}
  return {slots,links};}
 function mapLoad(storage,item){const r=read(storage,"map",item.id,item.case);return normalizeMap(item.case,r.value);}
 function mapSave(storage,item,draft){return write(storage,"map",item.id,item.case,normalizeMap(item.case,draft));}
 function mapMove(draft,from,to){const i=draft.slots.indexOf(from);if(i<0||from===null||!Number.isInteger(to)||to<0||to>=draft.slots.length||i===to)return false;[draft.slots[i],draft.slots[to]]=[draft.slots[to],draft.slots[i]];return true;}
 function mapConnect(draft,from,to,relation){if(!from||!to||from===to||!draft.slots.includes(from)||!draft.slots.includes(to)||!Object.hasOwn(mapRelations,relation))return false;const i=draft.links.findIndex(l=>(l.from===from&&l.to===to)||(l.from===to&&l.to===from));if(i>=0){const old=draft.links[i];if(old.from===from&&old.to===to&&old.relation===relation)return false;draft.links[i]={from,to,relation};}else draft.links.push({from,to,relation});return true;}
 function mapRemove(draft,from,to){const i=draft.links.findIndex(l=>l.from===from&&l.to===to);if(i<0)return false;draft.links.splice(i,1);return true;}

 // Independent free layout. Existing 9-slot positions and relation graph remain untouched.
 const freeSize=Object.freeze({width:720,height:540,minX:80,maxX:640,minY:50,maxY:490,sepX:152,sepY:92});
 const freeClamp=(x,y)=>({x:Math.max(freeSize.minX,Math.min(freeSize.maxX,Math.round(x))),y:Math.max(freeSize.minY,Math.min(freeSize.maxY,Math.round(y)))});
 const freeValid=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=freeSize.minX&&p.x<=freeSize.maxX&&p.y>=freeSize.minY&&p.y<=freeSize.maxY;
 const overlaps=(a,b)=>Math.abs(a.x-b.x)<freeSize.sepX&&Math.abs(a.y-b.y)<freeSize.sepY;
 function freeDefault(c,slots){return Object.fromEntries(normalizeMap(c,{slots}).slots.flatMap((id,i)=>id?[[id,{x:120+(i%3)*240,y:90+Math.floor(i/3)*180}]]:[]));}
 function normalizeFree(c,raw,slots){const ids=mapNodes(c).map(n=>n.id),positions=raw?.positions;
  if(positions&&typeof positions==="object"&&!Array.isArray(positions)&&ids.every(id=>Object.hasOwn(positions,id)&&freeValid(positions[id]))){
   const list=ids.map(id=>positions[id]);
   if(list.every((p,i)=>list.slice(i+1).every(q=>!overlaps(p,q))))return {positions:Object.fromEntries(ids.map(id=>[id,{x:positions[id].x,y:positions[id].y}])),saved:true};
  }
  return {positions:freeDefault(c,slots),saved:false};}
 function freeLoad(storage,item,slots){return normalizeFree(item.case,read(storage,"map-free",item.id,item.case).value,slots);}
 function freeSave(storage,item,draft){const clean=normalizeFree(item.case,draft);if(!clean.saved)return false;return write(storage,"map-free",item.id,item.case,{positions:clean.positions});}
 function freeMove(draft,id,x,y){if(!draft?.positions||!Object.hasOwn(draft.positions,id)||!Number.isFinite(x)||!Number.isFinite(y))return false;const p=freeClamp(x,y),old=draft.positions[id];if(p.x===old.x&&p.y===old.y||Object.entries(draft.positions).some(([k,q])=>k!==id&&overlaps(p,q)))return false;draft.positions[id]=p;return true;}
 function freeNudge(draft,id,direction){const dirs={left:[-24,0],right:[24,0],up:[0,-24],down:[0,24]},p=draft?.positions&&Object.hasOwn(draft.positions,id)?draft.positions[id]:null;if(!p||!Object.hasOwn(dirs,direction))return false;const [x,y]=dirs[direction];return freeMove(draft,id,p.x+x,p.y+y);}
 function mission(storage,id){const s=Academy.startMission(id);if(!s)return null;const raw=read(storage,"mission",id,s.mission).value;if(!raw||!Number.isInteger(raw.index)||raw.index<0||raw.index>=s.mission.stages.length)return s;const stage=s.mission.stages[raw.index];s.index=raw.index;s.selected=new Set(Array.isArray(raw.selected)?raw.selected.filter(id=>stage.records.some(x=>x.id===id)):[]);s.answer=stage.options.some(x=>x.id===raw.answer)?raw.answer:null;s.passed=raw.passed===true&&Academy.evaluate(stage,s.selected,s.answer).ok;s.optionOrder=Scoring.shuffle(stage.options.length);s.message=s.passed?"この段階の推理に成功！":"";return s;}
 function missionSave(storage,s){return write(storage,"mission",s.mission.id,s.mission,{index:s.index,selected:[...s.selected],answer:s.answer,passed:s.passed});}
 function missionClear(storage,s){return write(storage,"mission",s.mission.id,s.mission,null);}
 function lab(storage,id){const s=Academy.startLab(id);if(!s)return null;const raw=read(storage,"lab",id,s.lab).value;if(!raw)return s;s.observed=new Set(Array.isArray(raw.observed)?raw.observed.filter(id=>s.lab.runs.some(x=>x.id===id)):[]);s.choice=Number.isInteger(raw.choice)&&s.lab.options[raw.choice]!==undefined?raw.choice:null;return s;}
 function labSave(storage,s){return write(storage,"lab",s.lab.id,s.lab,{observed:[...s.observed],choice:s.choice});}
 function labClear(storage,s){return write(storage,"lab",s.lab.id,s.lab,null);}
 function labels(storage,kind){const list=kind==="missions"?Academy.data.missions:Academy.data.labs,result={};for(const item of list){const type=kind==="missions"?"mission":"lab";const raw=read(storage,type,item.id,item).value;if(!raw)continue;if(type==="mission"){const s=mission(storage,item.id);if(s.index>0||s.selected.size||s.answer!==null||s.passed)result[item.id]=`第${s.index+1}/${item.stages.length}段階${s.passed?"（解決済み）":""}`;}else{const s=lab(storage,item.id);if(s.observed.size||s.choice!==null)result[item.id]=`観察 ${s.observed.size}/${item.runs.length}`;}}return result;}
 return {key,read,write,board,boardSave,move,mapRelations,mapNodes,normalizeMap,mapLoad,mapSave,mapMove,mapConnect,mapRemove,freeSize,freeClamp,normalizeFree,freeLoad,freeSave,freeMove,freeNudge,mission,missionSave,missionClear,lab,labSave,labClear,labels};
})();
