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
 function body(id,step){const q=question(id,step);if(!q)return "";return '<div class="practice-panel" data-topic="'+id+'" data-step="'+step+'"><p class="practice-step">'+(step===0?"1 / 2　手がかり付き":"2 / 2　別の場面で考える")+'</p><p>'+escape(q[0])+'</p>'+(q[5]?'<p class="practice-hint">考え方のヒント：'+escape(q[5])+'</p>':'')+'<div class="practice-options">'+[0,1].map(i=>'<button type="button" class="home-btn" data-action="practice-answer" data-practice-choice="'+i+'" aria-pressed="false">'+escape(q[i+1])+'</button>').join("")+'</div><p class="practice-feedback" role="status" aria-live="polite"></p><button type="button" class="home-btn practice-next" data-action="practice-next" hidden>別の場面でも考える</button></div>';}
 function markup(id){if(!Object.hasOwn(bank,id))return "";return '<details class="practice-card"><summary>ミニ捜査で練習する：'+escape(labels[id])+'</summary><p>別の学習用記録で練習しよう。任意の練習で、事件の採点・記録には影響しないよ。</p>'+body(id,0)+'</details>';}

 // Independent, low-risk activities; actual observations are not predetermined.
 const activities={
 missing:{title:"どちらが長い？ ふたつの記録",materials:"長さの違う鉛筆2本、定規、紙",steps:["鉛筆AとBを選ぶ。先端でけがをしないよう机に置く。","定規の0に端を合わせ、それぞれの長さを同じ単位で測る。","AとBの長さを記録して比べる。"],rows:["鉛筆Aの長さ（cm）","鉛筆Bの長さ（cm）"],reflect:"片方の長さだけを記録したら、何が分からなくなる？",coach:"両方の長さを測って初めて、長さを数値で比べられる。"},
 extra:{title:"どの記録が役立つ？ 紙の長さ",materials:"色や長さの異なる紙2枚、定規、紙",steps:["紙AとBの長い辺を比べることにする。","それぞれの長い辺の長さ、色を記録する。","長さを比べるために使う記録を選ぶ。"],rows:["紙A：長い辺の長さ（cm）・色","紙B：長い辺の長さ（cm）・色"],reflect:"長い方を決めるとき、色の記録は必要かな？ 理由も説明しよう。",coach:"今回の問いは長さ。色も事実だが、長さの比較には不要。問いが変われば必要な証拠も変わる。"},
 hypothesis:{title:"見え方を調べる",materials:"透明なプラスチックの下敷き、紙、文字を書いたカード",steps:["同じ文字カードを机に置く。","下敷きを重ね、文字が読めるか観察する。紙でも同じように観察する。","結果を記録して、この2つの材料について言えることを書く。"],rows:["下敷きを重ねたとき","紙を重ねたとき"],reflect:"この2つの結果から、すべての材料について言い切れるかな？",coach:"選んだ材料・厚さ・照明など、今回の条件で観察した結果に結論を限定する。材料によって見え方は変わる。"},
 reasoning:{title:"紙の形と落ち方",materials:"同じ大きさ・種類の紙2枚",steps:["片方の紙を丸め、もう片方は平らなままにする。","床に物がない場所で、机の高さ程度から両方を同じ高さで同時に離す。台に乗らない。","どちらが先に着いたか、同じ条件で3回記録する。"],rows:["1回目","2回目","3回目"],reflect:"形の影響を比べるために、どんな条件をそろえた？ 結果が違う回はどう考える？",coach:"紙の種類・大きさ、離す高さや方法をできるだけそろえる。結果は実際の観察を尊重し、必要なら再試行する。"},
 transfer:{title:"公平な比べ方を考えよう",materials:"大きさの異なる2種類の紙（キッチンペーパーなど）、水、トレー、スポイトまたは小さじ",steps:["大人と一緒に、水を少量ずつ使う。電気製品から離れた場所でトレーを用意する。","種類も大きさも異なる紙に同じ量の水を落とし、ぬれ方を観察する。","紙の種類だけの影響を比べるには、次は何をそろえるか考える。後片付けをする。"],rows:["紙A：種類・大きさ・ぬれ方","紙B：種類・大きさ・ぬれ方"],reflect:"今回の記録だけで、紙の種類が違いの原因だと言えるかな？ 次の実験を考えよう。",coach:"種類と大きさが同時に違う。種類を比べるなら紙の大きさ、水の量、観察時間などをそろえる。観察した結果に応じて説明する。"}
 };
 function activity(id){return Object.hasOwn(activities,id)?activities[id]:null;}
 function activityMarkup(id){
  const a=activity(id);if(!a)return "";
  return '<section class="academy-file practice-activity"><span class="eyebrow">REAL WORLD / 実物観察</span><h3>'+escape(a.title)+'</h3><p>時間の目安：5〜10分。家の人や先生と、無理なくできるときに試そう。</p><h4>用意するもの</h4><p>'+escape(a.materials)+'</p><h4>調べ方</h4><ol>'+a.steps.map(s=>'<li>'+escape(s)+'</li>').join("")+'</ol><h4>観察の記録</h4><ul>'+a.rows.map(s=>'<li>'+escape(s)+'</li>').join("")+'</ul><p><strong>考えてみよう：</strong>'+escape(a.reflect)+'</p><p>答えは実際の観察記録から考えよう。思った通りにならなくても大丈夫。</p><button type="button" class="home-btn" data-action="practice-sheet" data-id="'+id+'">観察カードを印刷する / PDF保存</button><details class="practice-coach"><summary>先生・家の人へ：声かけの例</summary><p>'+escape(a.coach)+'</p></details></section>';
 }
 function page(id=null){
  const chosen=activity(id)?id:null;
  const subtitles={missing:"必要な情報を集める",extra:"問いに合う情報を見分ける",hypothesis:"観察した結果の範囲で説明する",reasoning:"調べる条件を一つにする",transfer:"別の場面でも考え方を使う"};
  return '<section class="academy-page practice-desk"><div class="academy-heading"><div><span class="eyebrow">SCIENCE SKILLS / TRAINING</span><h2 id="academyTitle" tabindex="-1">科学捜査トレーニング</h2><p>学年共通。観察・比較・根拠のつなぎ方を選んで練習しよう。</p></div><button type="button" class="home-btn" data-action="home">捜査局本部</button></div><p class="choice-help">各テーマ2問。手がかり付きから別場面へ。練習は自由に選べ、記録・勲章に影響しないよ。テーマを選び直すとその練習は最初からになるよ。</p><div class="grade-path-grid" aria-label="練習テーマ">'+Object.keys(labels).map(k=>'<button type="button" class="grade-path-card" data-action="practice-open" data-id="'+k+'" aria-pressed="'+(chosen===k)+'"><strong>'+escape(labels[k])+'</strong><small>'+escape(subtitles[k])+'</small><span>2問・実物観察 <b aria-hidden="true">→</b></span></button>').join("")+'</div>'+(chosen?'<section class="academy-file practice-desk-work"><h3 id="practiceDeskTitle" tabindex="-1">'+escape(labels[chosen])+'</h3>'+body(chosen,0)+'</section>'+activityMarkup(chosen):'<div class="academy-file"><h3>練習するテーマを選ぼう</h3><p>画面のミニ捜査と、実物を使う観察をつなげられるよ。</p></div>')+'</section>';
 }
 function sheet(id,answers=false){
  const a=activity(id);if(!a)return "";
  return '<article class="worksheet practice-sheet"><p class="eyebrow">理科捜査局 / 実物観察カード</p><h1>'+escape(a.title)+'</h1><p>日付：　　　　　名前（任意）：　　　　　　　　　</p><h2>用意するもの</h2><p>'+escape(a.materials)+'</p><h2>調べ方</h2><ol>'+a.steps.map(s=>'<li>'+escape(s)+'</li>').join("")+'</ol><h2>予想と理由</h2><div class="writing-lines"></div><h2>観察の記録</h2><table class="practice-record-table"><thead><tr><th scope="col">記録すること</th><th scope="col">実際に観察したこと</th></tr></thead><tbody>'+a.rows.map(s=>'<tr><th scope="row">'+escape(s)+'</th><td></td></tr>').join("")+'</tbody></table><h2>考察</h2><p>'+escape(a.reflect)+'</p><div class="writing-lines"></div><h2>次に確かめたいこと</h2><div class="writing-lines"></div><p>実物の結果を記録しよう。無理なく、安全に取り組もう。</p>'+(answers?'<section class="teacher-answer"><h2>先生・家の人へ（声かけの例）</h2><p>'+escape(a.coach)+'</p><p>結果を決めつけず、観察した内容と理由を確認しましょう。</p></section>':'')+'</article>';
 }
 return {labels,topic,question,evaluate,body,markup,activity,activityMarkup,page,sheet};
})();
