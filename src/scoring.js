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

// Optional, original micro-practice; no scoring, diagnosis, or storage changes.
const Practice=(function(){
 const labels={missing:"必要な証拠を見つける",extra:"関係する証拠を選ぶ",hypothesis:"結果から結論を考える",reasoning:"条件をそろえて比べる",transfer:"別の場面で考える"};
 // Each topic has a supported task followed by a different context.
 const bank={
 missing:[
 ["同じ量の水を入れた二つのコップ。片方だけ日なたに置いた。水の減り方を比べたい。","もう一方の水の減り方も記録する。","片方のコップの色だけを記録する。",0,"両方の水の減り方が分かると、比べられる。","比べるには、何と何の結果が必要かな？"],
 ["同じ種類の苗を日なたと日かげに置いた。高さの変化を比べたい。","両方の苗の高さの変化を測る。","日なたの苗の高さの変化だけを測る。",0,"二つの変化を記録してから比べよう。"]
 ],
 extra:[
 ["紙の形で落ち方が変わるか、同じ紙を平らな形と丸めた形にして調べた。","実験した机の番号。","それぞれが床に着くまでの時間。",1,"形と落ち方の関係を考えるには、落ちる時間の記録が役立つ。","今回、何を知りたいのかな？"],
 ["同じ長さのゴムを伸ばし方だけ変えて、飛ぶ距離を比べたという資料がある。","記録用紙の色。","それぞれの飛んだ距離。",1,"伸ばし方と飛ぶ距離の記録を比べよう。"]
 ],
 hypothesis:[
 ["学習用記録：同じ量の水で、食塩はかき混ぜると見えなくなった。砂は底に残った。","この条件では食塩と砂で見え方が違った。","どんな物も同じように水にとける。",0,"記録にある違いから結論を出そう。調べていない物まで決められない。","実際に記録した結果だけで言えることは？"],
 ["学習用記録：同じおもりを、支点から異なる距離に置くと、てこの傾き方が変わった。","すべての道具は同じように傾く。","このてこでは、おもりを置く距離によって傾き方が変わった。",1,"この実験の条件と結果の範囲で説明しよう。"]
 ],
 reasoning:[
 ["同じ種類の紙飛行機で、翼の幅が飛んだ距離に関係するか比べたい。","翼の幅と紙の種類を同時に変える。","翼の幅だけを変え、紙の種類や飛ばし方をできるだけそろえる。",1,"変える条件を一つにすると、結果の違いとその条件の関係を考えやすい。","調べたい条件は何かな？"],
 ["同じ種類の植物で、水の量が育ち方に関係するか考える。","水の量だけを変え、日当たりなどをそろえる。","水の量と日当たりを同時に変える。",0,"水以外の条件をそろえれば、水の量と育ち方を比べやすい。"]
 ],
 transfer:[
 ["学習用記録：同じ量の水を同じ容器に入れ、片方だけ風を当てた。風を当てた方の水が多く減った。","この条件では風を当てた方が多く減った。","風があればどんな場所でも必ず同じ量の水が減る。",0,"観察結果は、その実験条件の範囲で説明する。","結論を記録の範囲にとどめよう。"],
 ["植物の育ち方を比べる学習用記録。片方は日なたで水も多く、もう片方は日かげで水も少なかった。","日当たりだけで違いが生じたと断定できる。","日当たりと水の両方が違うので、どちらの影響かはこの記録だけでは分からない。",1,"二つの条件が変わっているので、一方だけの影響とは断定できない。"]
 ]};
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function topic(result){if(!result||result.ok)return "transfer";if(result.missing?.length)return "missing";if(result.extra?.length)return "extra";if(!result.hypothesis)return "hypothesis";if(!result.reasoning)return "reasoning";return null;}
 function question(id,step){return Object.hasOwn(bank,id)&&Number.isInteger(step)&&step>=0&&step<2?bank[id][step]:null;}
 function evaluate(id,step,choice){const q=question(id,step);if(!q||![0,1].includes(choice))return null;return {ok:choice===q[3],message:choice===q[3]?q[4]:"もう一度、記録と問いを見比べよう。",next:choice===q[3]&&step===0};}
 function body(id,step){const q=question(id,step);if(!q)return "";return '<div class="practice-panel" data-topic="'+id+'" data-step="'+step+'"><p class="practice-step">'+(step===0?"1 / 2　手がかり付き":"2 / 2　別の場面で考える")+'</p><p>'+escape(q[0])+'</p>'+(q[5]?'<p class="practice-hint">考え方のヒント：'+escape(q[5])+'</p>':'')+'<div class="practice-options">'+[0,1].map(i=>'<button type="button" class="home-btn" data-action="practice-answer" data-choice="'+i+'" aria-pressed="false">'+escape(q[i+1])+'</button>').join("")+'</div><p class="practice-feedback" role="status" aria-live="polite"></p><button type="button" class="home-btn practice-next" data-action="practice-next" hidden>別の場面でも考える</button></div>';}
 function markup(id){if(!Object.hasOwn(bank,id))return "";return '<details class="practice-card"><summary>ミニ捜査で練習する：'+escape(labels[id])+'</summary><p>別の学習用記録で練習しよう。任意の練習で、事件の採点・記録には影響しないよ。</p>'+body(id,0)+'</details>';}
 return {labels,topic,question,evaluate,body,markup};
})();
