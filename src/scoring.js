// Pure scoring and option ordering.
const Scoring=(function(){
  function shuffle(length,rng=Math.random){const result=Array.from({length},(_,i)=>i);for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;}
  function assess(c,selection){
    const selected=new Set(selection.clues),required=new Set(c.correctClues),missing=[...required].filter(id=>!selected.has(id)),extra=[...selected].filter(id=>!required.has(id));
    const hypothesis=c.hypotheses.some(h=>h.id===selection.hypothesis&&h.correct===true);
    const reasoning=Number.isInteger(selection.reasoning)&&c.linkerOptions[selection.reasoning]?.correct===true;
    return {missing,extra,hypothesis,reasoning,ok:missing.length===0&&extra.length===0&&hypothesis&&reasoning};
  }

  return {shuffle,assess};
})();
