const LearningDesk=(function(){
 const esc=Views.esc,btn=(action,label,id="",attrs="",cls="home-btn")=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'" '+attrs+'>'+esc(label)+'</button>';
 function summarize(storage){
  const labs=Simulations.definitions.map(m=>{const s=Simulations.load(storage,m.id),count=Simulations.goals(m,s.records).filter(Boolean).length;return {id:m.id,title:m.title,done:s.mastered,started:s.records.length>0,protected:!!s.storageIssue,detail:"調査 "+count+" / "+m.tasks.length+" ・ "+s.records.length+"件の記録"};});
  const cases=CrossMissions.definitions.map(m=>{const s=CrossMissions.load(storage,m.id);return {id:m.id,title:m.title,done:s.done,started:s.collected.size>0||s.solved.size>0,protected:s.locked,detail:"証拠の説明 "+s.solved.size+" / "+m.stages.length};});
  const notes=Simulations.definitions.map(m=>{const s=Inquiry.load(storage,m.id);return {id:m.id,title:m.title,done:s.complete,started:Inquiry.status(s)==="探究中",protected:s.locked,detail:"証拠 "+s.evidence.length+"件 ・ "+(s.question.trim()?"問いあり":"問いは未記入")};});
  const group=(title,rows,mode,action,unit)=>({title,mode,action,unit,total:rows.length,done:rows.filter(r=>r.done).length,active:rows.filter(r=>r.started&&!r.done&&!r.protected).length,protected:rows.filter(r=>r.protected).length,items:rows.filter(r=>r.started&&!r.done&&!r.protected).slice(0,3)});
  return {groups:[group("実験ラボ",labs,"simulations","sim-open","研究完了"),group("総合科学捜査",cases,"cross-list","cross-open","事件解決"),group("自由探究ノート",notes,"inquiry-list","inquiry-open","まとめ完了")],protected:labs.concat(cases,notes).filter(r=>r.protected).length};
 }
 function render(snapshot,compact=false){
  if(!snapshot)return "";
  const cards=snapshot.groups.map(g=>'<article class="learning-desk-card"><h4>'+esc(g.title)+'</h4><div class="learning-desk-meter"><strong>'+g.done+' / '+g.total+'</strong><span>'+esc(g.unit)+'</span><progress max="'+g.total+'" value="'+g.done+'" aria-label="'+esc(g.title+" "+g.unit)+'"></progress></div><p>途中 '+g.active+'件'+(g.protected?' ・ 保護中 '+g.protected+'件':'')+'</p>'+(!compact&&g.items.length?'<div class="learning-desk-resume"><strong>途中の学習</strong>'+g.items.map(r=>'<button type="button" class="learning-resume-button" data-action="'+g.action+'" data-id="'+esc(r.id)+'"><span><b>'+esc(r.title)+'</b><small>'+esc(r.detail)+'</small></span><span aria-hidden="true">→</span></button>').join("")+'</div>':'')+btn("mode",g.title+"一覧へ","",'data-mode="'+g.mode+'"')+'</article>').join("");
  return '<section class="learning-desk" aria-label="学習デスク"><div class="learning-desk-heading"><div><span class="eyebrow">MY LEARNING DESK</span><h3>学習デスク</h3><p>実験・総合捜査・自由探究の進み具合を確認し、つづきへ進もう。</p></div><span class="learning-local">この端末の記録</span></div><div class="learning-desk-grid">'+cards+'</div>'+(snapshot.protected?'<p class="sim-storage-warning" role="status">保護中の記録が '+snapshot.protected+' 件あります。元の記録は上書きせず、各テーマの案内を確認してください。</p>':'')+'<p class="choice-help">途中の項目は教材順に最大3件ずつ表示。各モードの達成は別々に集計し、通常事件のランクとは区別します。</p></section>';
 }
 function teacher(grade){
  const topics=SimulationViews.forGrade(String(grade)),cross=CrossMissions.definitions;
  const list=(rows,action,share)=>'<div class="learning-teacher-links">'+rows.map(r=>'<article><div><strong>'+esc(r.title)+'</strong><small>'+esc(r.grade)+'</small></div>'+btn(action,"開く",r.id)+btn(share,"URL共有",r.id)+'</article>').join("")+'</div>';
  return '<section class="learning-teacher"><div class="learning-desk-heading"><div><span class="eyebrow">LESSON / INQUIRY</span><h3>考察・探究で使う教材</h3><p>実験で集めた記録を、科学的な説明や自由記述へつなげる。</p></div></div><details><summary>総合科学捜査（'+cross.length+'事件・学年横断）</summary><p>表示学年にかかわらず、全'+cross.length+'事件を確認できます。対象学年は目安です。</p>'+list(cross,"cross-open","cross-share")+'</details><details><summary>自由探究ノート（'+esc(Views.gradeLabel(grade))+'・'+topics.length+'テーマ）</summary><p>同じ実験のノートを開くURLを共有できます。児童それぞれの記述・学習記録はURLに含まれません。</p>'+list(topics,"inquiry-open","inquiry-share")+'</details></section>';
 }
 return {summarize,render,teacher};
})();
