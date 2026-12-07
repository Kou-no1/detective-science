// Independent investigation state; no DOM/storage dependency.
const Investigation=(function(){
  function create(grade){return {grade,current:null,expanded:null,clues:new Set(),hypothesis:null,reasoning:null,ho:[],ro:[],locked:false,revealed:false,sidebar:true};}
  function start(state,item,rng=Math.random){Object.assign(state,{grade:item.grade,current:item,expanded:item.unit.id,clues:new Set(),hypothesis:null,reasoning:null,ho:Scoring.shuffle(item.case.hypotheses.length,rng),ro:Scoring.shuffle(item.case.linkerOptions.length,rng),locked:false,revealed:false});return state;}
  function choose(state,kind,value){
    if(state.locked||!state.current)return false;const c=state.current.case;
    if(kind==="clue"&&c.clues.some(x=>x.id===value)){if(state.clues.has(value))state.clues.delete(value);else state.clues.add(value);return true;}
    if(kind==="hyp"&&c.hypotheses.some(x=>x.id===value)){state.hypothesis=value;return true;}
    if(kind==="reason"&&Number.isInteger(value)&&c.linkerOptions[value]){state.reasoning=value;return true;}return false;
  }
  const ready=s=>!!s.current&&!s.locked&&s.clues.size>0&&s.hypothesis!==null&&s.reasoning!==null;
  const submit=s=>{if(!ready(s))return null;const result=Scoring.assess(s.current.case,s);s.locked=true;return result;};
  function retry(s){s.locked=false;s.revealed=false;}
  function clear(s){s.current=null;s.expanded=null;s.clues=new Set();s.hypothesis=null;s.reasoning=null;s.locked=false;s.revealed=false;}
  return {create,start,choose,ready,submit,retry,clear};
})();
