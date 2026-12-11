// Pure presentation; escape all content.
const Views=(function(){
  const esc=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);
  const gradeLabel=g=>Number(g)>=7?`中学${Number(g)-6}年`:`小学${g}年`;
  const difficulty=["","★ 見習い探偵","★★ 一人前探偵","★★★ 名探偵"];
  function sidebar(UNITS,state,progress){
    const us=UNITS[state.grade]||[];
    return `<div class="sb-label">事件ファイル — ${gradeLabel(state.grade)}</div>`+us.map(u=>{
      const expanded=state.expanded===u.id,active=state.current?.unit.id===u.id,done=u.cases.filter(c=>progress.solved.has(Catalog.key(u.id,c.nodeId,c.diff))).length;
      return `<div class="sb-divider"></div><button type="button" class="ubt ${active?"on":""}" data-action="expand" data-unit="${esc(u.id)}" aria-expanded="${expanded}"><span class="ubt-chevron ${expanded?"open":""}">▸</span><span class="unit-name">${esc(u.unit)}</span><span class="ubt-done">${done}/${u.cases.length}</span></button><div ${expanded?"":"hidden"} class="node-list">${u.nodes.map(n=>`<button type="button" class="ubt-node ${active&&state.current.node.id===n.id?"on":""}" data-action="node" data-unit="${esc(u.id)}" data-node="${esc(n.id)}"><span>${esc(n.label)}</span><span class="ubt-node-done">${u.cases.filter(c=>c.nodeId===n.id&&progress.solved.has(Catalog.key(u.id,c.nodeId,c.diff))).length}/3</span></button>`).join("")}</div>`;
    }).join("");
  }
  function unitCards(UNITS,state,progress){
    return (UNITS[state.grade]||[]).map(u=>{
      const done=u.cases.filter(c=>progress.solved.has(Catalog.key(u.id,c.nodeId,c.diff))).length;
      return `<button type="button" class="unit-card" data-action="unit" data-unit="${esc(u.id)}"><span class="unit-title">${esc(u.unit)}</span><span class="unit-detail">${u.nodes.length}小単元・${u.cases.length}事件</span><span class="unit-progress">${done}/${u.cases.length} 解決</span><span class="unit-meter" aria-hidden="true"><span style="width:${done/u.cases.length*100}%"></span></span></button>`;
    }).join("");
  }
  function choiceButton(kind,id,content,selected=false){return `<button type="button" class="hbt ${selected?"sel":""}" data-action="${kind}" data-choice="${esc(id)}" aria-pressed="${selected}"><span class="hradio" aria-hidden="true"></span><span class="htxt">${esc(content)}</span></button>`;}
  function casePage(state,progress){
    const item=state.current,c=item.case,u=item.unit,n=item.node,d=c.diff;
    return `<div class="case-hdr"><div class="case-badge">CASE FILE</div><div class="case-meta"><h2 id="caseTitle" tabindex="-1">${esc(u.unit)}</h2><div class="case-sub">${esc(n.label)} ・ ${esc(difficulty[d])}${progress.solved.has(item.id)?" ・ 解決済み":""}</div></div><div class="case-tools"><button type="button" class="home-btn case-share" data-action="share">事件リンク</button><button type="button" class="home-btn" data-action="worksheet">ワークシート</button></div></div>
    ${u.id==="g5_07"?`<div class="collection-unlock"><strong>自分で実験して確かめよう</strong><div class="case-solution-links"><button type="button" class="home-btn" data-action="sim-open" data-id="sim-solubility">物のとけ方を実験する</button><button type="button" class="home-btn" data-action="sim-open" data-id="sim-crystal-cooling">冷やして取り出す</button><button type="button" class="home-btn" data-action="sim-open" data-id="sim-crystal-evaporation">蒸発させて取り出す</button></div></div>`:""}
    <div class="diff-bar" aria-label="難易度">${[1,2,3].map(i=>`<button type="button" class="dbt lv${i} ${i===d?"on":""}" data-action="difficulty" data-diff="${i}" aria-pressed="${i===d}">${esc(difficulty[i])}</button>`).join("")}</div>
    <div class="node-tabs" aria-label="小単元">${u.nodes.map(x=>`<button type="button" class="ntab ${x.id===n.id?"on":""}" data-action="node" data-unit="${esc(u.id)}" data-node="${esc(x.id)}" aria-pressed="${x.id===n.id}">${esc(x.label)}</button>`).join("")}</div>
    <section class="inc-file"><div class="file-tab"><span class="ftdot"></span><h3 class="ftxt">事件の概要</h3></div><div class="file-body"><div class="story">${esc(c.story)}</div></div></section>
    ${item.grade===6&&u.id==="g6_10"?'<p class="safety-note">この事件は観察・実験の記録を読む学習です。薬品や正体の分からない液体を自分で触ったり、混ぜたり、加熱したりしないでください。学校での実験は先生の指示に従おう。</p>':""}
    <h3 class="sec-title">1. 手がかりを選ぼう（複数選択）</h3><p class="choice-help">結論を説明するために必要な証拠をすべて選ぼう。事実でも、今回の結論に関係しないことがあるよ。</p><div class="clue-grid">${c.clues.map(cl=>`<button type="button" class="ccard" data-action="clue" data-choice="${esc(cl.id)}" aria-pressed="false"><span class="cicon" aria-hidden="true">${esc(cl.icon)}</span><span class="clbl">${esc(cl.label)}</span><span class="ctxt">${esc(cl.text)}</span></button>`).join("")}</div>
    <h3 class="sec-title">2. 結論を選ぼう</h3><div class="hyp-list">${state.ho.map(i=>choiceButton("hyp",c.hypotheses[i].id,c.hypotheses[i].text)).join("")}</div>
    <section class="linker"><h3 class="lnk-title">3. 根拠をつなごう</h3><p class="lnk-q">${esc(c.linkerQuestion)}</p><div class="reason-list">${state.ro.map(i=>choiceButton("reason",i,c.linkerOptions[i].text)).join("")}</div></section>
    <div id="boardSummary"></div><p class="choice-help" id="selectionStatus" aria-live="polite"></p><div class="btn-row"><button type="button" class="btn-submit" id="submitBtn" data-action="submit" disabled>推理を提出する</button><button type="button" class="btn-hint" data-action="hint">ヒント</button></div><div id="resultArea"></div>`;
  }

  function resume(item){return item?`<div><strong>前回の事件から再開</strong><p>${esc(item.unit.unit)} ・ ${esc(item.node.label)} ・ ${esc(difficulty[item.case.diff])}</p></div><button type="button" class="home-btn" data-action="resume">つづきから</button>`:"";}
  function gradeTabs(packs,grade){const group=(list,label)=>list.length?`<div class="grade-group" role="group" aria-label="${label}"><span class="grade-group-label">${label}</span><div class="grade-group-buttons">${list.map(p=>`<button type="button" class="gtab ${p.grade===grade?"on":""}" data-action="grade" data-grade="${p.grade}" aria-pressed="${p.grade===grade}">${esc(p.grade<=6?"小"+p.grade:"中"+(p.grade-6))}</button>`).join("")}</div></div>`:"";return group(packs.packs.filter(p=>p.grade<=6),"小学校")+group(packs.packs.filter(p=>p.grade>=7),"中学校・探究");}
  return {esc,gradeLabel,difficulty,sidebar,unitCards,casePage,resume,gradeTabs};
})();
