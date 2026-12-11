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
  const gradeTopics={3:"じしゃく・光・生き物",4:"空気・水・月と星",5:"天気・発芽・ふりこ",6:"燃焼・人体・てこ",7:"光・音・物質・地層",8:"電流・化学変化・気象",9:"運動・イオン・地球"};
  function gradeNavigator(packs,data,selected){const group=(list,label)=>`<div class="learn-grade-group"><h4>${label}</h4><div class="learn-grade-cards">${list.map(p=>`<button type="button" class="learn-grade" data-action="nav-grade" data-grade="${p.grade}" aria-pressed="${selected===p.grade}"><strong>${esc(gradeLabel(p.grade))}</strong><small>${esc(gradeTopics[p.grade]||"科学事件")}</small><span>${(data[p.grade]||[]).length}単元 →</span></button>`).join("")}</div></div>`;return `<section class="learn-nav" aria-labelledby="learnNavTitle"><h3 id="learnNavTitle">なんねんせい？</h3><p>自分の学年で学ぶ事件を見つけよう。前の学年や発展にも自由に挑戦できるよ。</p>${group(packs.packs.filter(p=>p.grade<=6),"小学校")}${group(packs.packs.filter(p=>p.grade>=7),"中学校") }<button type="button" class="learn-free" data-action="nav-free">学年をえらばず自由に捜査する <span aria-hidden="true">→</span></button>${packs.packs.some(p=>p.grade===selected)?"":`<button type="button" class="learn-free" data-action="mode" data-mode="integrated-list">学年別の総合捜査に挑戦する <span aria-hidden="true">→</span></button><button type="button" class="learn-free" data-action="mode" data-mode="aptitude-list">資料と記述で理科探究に挑戦する（小5・小6） <span aria-hidden="true">→</span></button>`}<p class="learn-scope">収録済み：小3〜中3。単元は本アプリの収録範囲で、教科書の順番や全範囲を保証するものではありません。</p></section>`;}
  function recommendedCase(catalog,grade,progress){const cases=catalog.list(grade).filter(c=>c.access==="free");if(!cases.length)return null;const last=catalog.get(progress.lastCase);if(last?.grade===grade&&!progress.solved.has(last.id))return {item:last,reason:"前回の未解決事件",review:false};const available=cases.filter(c=>!progress.solved.has(c.id));if(available.length){const same=last?.grade===grade?available.find(c=>c.unit.id===last.unit.id):null;const item=same||available.find(c=>c.case.diff===1)||available[0];return {item,reason:same?"前回と同じ単元":item.case.diff===1?"未解決の入門事件":"未解決の事件",review:false};}return {item:cases[0],reason:"全事件解決・復習",review:true};}
  function recommendation(catalog,grade,progress){const r=recommendedCase(catalog,grade,progress);if(!r)return "";const {item,reason,review}=r;return `<div class="learn-recommend"><div><span class="eyebrow">おすすめの捜査</span><h4>${esc(item.unit.unit)}</h4><p>${esc(item.node.label)} ・ ${esc(difficulty[item.case.diff])}</p><small>${esc(reason)}。いつでも別の単元を選べるよ。</small></div><button type="button" class="btn-submit" data-action="open-case" data-id="${esc(item.id)}">${review?"もう一度考える":"この事件を調べる"}</button></div>`;}
  function unitCards(UNITS,state,progress){
    return (UNITS[state.grade]||[]).map(u=>{
      const done=u.cases.filter(c=>progress.solved.has(Catalog.key(u.id,c.nodeId,c.diff))).length,card=typeof Collection!=="undefined"?Collection.get("knowledge-"+u.id):null,art=typeof CollectionArt!=="undefined"?CollectionArt.get("knowledge-"+u.id):null;
      const sorted=u.nodes.flatMap(n=>[1,2,3].map(d=>u.cases.find(c=>c.nodeId===n.id&&c.diff===d)).filter(Boolean)),next=sorted.find(c=>!progress.solved.has(Catalog.key(u.id,c.nodeId,c.diff)))||sorted[0];
      const id=next?Catalog.key(u.id,next.nodeId,next.diff):"",topics=u.nodes.map(n=>n.label.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\s]+/,""));
      return `<button type="button" class="unit-card learn-unit" data-action="unit" data-unit="${esc(u.id)}" data-id="${esc(id)}">${art?`<span class="learn-unit-visual"><img src="${esc(art.path)}" width="${art.width}" height="${art.height}" alt="" loading="lazy" decoding="async"><small>関連する参考イメージ</small></span>`:""}<span class="learn-unit-text"><span class="unit-title">${esc(u.unit)}</span><span class="learn-unit-goal">${esc(card?card.title+"を観察記録から考えよう。":"観察記録をくらべて謎を解こう。")}</span><span class="learn-unit-topics">${esc(topics.join(" ／ "))}</span><span class="unit-detail">${u.nodes.length}小単元・${u.cases.length}事件</span><span class="unit-progress">${done}/${u.cases.length} 解決</span><span class="unit-meter" aria-hidden="true"><span style="width:${done/u.cases.length*100}%"></span></span><span class="learn-unit-cta">${done===u.cases.length?"もう一度考える":done?"つづきの事件を調べる":"この単元の事件を調べる"} →</span></span></button>`;
    }).join("");
  }

  // Only verified catalog associations; related units are explicitly labeled.
  const virtualLabs=Object.freeze({
    circuit:Object.freeze({name:"電気回路実験室",grades:[3,4,8]}),
    dissolve:Object.freeze({name:"物のとけ方実験室",grades:[5]}),
    magnet:Object.freeze({name:"電磁石実験室",grades:[5]}),
    pendulum:Object.freeze({name:"ふりこ実験室",grades:[5]}),
    lever:Object.freeze({name:"てこ実験室",grades:[6]}),
    lens:Object.freeze({name:"凸レンズ実験室",grades:[7]})
  });
  const labUnits=Object.freeze({g3_09:"circuit",g4_03:"circuit",g5_07:"dissolve",g5_09:"magnet",g5_10:"pendulum",g6_08:"lever",g7_06:"lens",g8_01:"circuit",g8_07:"circuit"});
  function virtualLabForUnit(unit){const id=labUnits[unit];if(!Object.hasOwn(virtualLabs,id))return null;return {id,name:virtualLabs[id].name,related:unit==="g4_03"||unit==="g8_07"};}
  function virtualLabGradeLinks(grade){const links=Object.entries(virtualLabs).filter(([,v])=>v.grades.includes(Number(grade)));return links.length?`<div class="grade-lab-links"><h4>この学年のバーチャル理科室</h4><div>${links.map(([id,v])=>`<a href="./docs/${id}-lab.html">${esc(v.name)}${Number(grade)===4?"（関連）":""} <span aria-hidden="true">→</span></a>`).join("")}</div></div>`:"";}
  // Grade-specific routes are derived from catalog associations, not assumed grade labels.
  function gradePathway(catalog,grade,progress,storage){
    if(!catalog.grades.includes(grade))return "";
    const cases=catalog.list(grade).filter(c=>c.access==="free"),done=cases.filter(c=>progress.solved.has(c.id)).length,r=recommendedCase(catalog,grade,progress);
    const fields=Field.listIds(String(grade)),models=Simulations.definitions.filter(m=>Simulations.unitsFor(m.id).some(u=>u.startsWith("g"+grade+"_")));
    const integrated=Field.integratedFor(grade),apt=Aptitude.lessons.filter(q=>q.grade===grade),mocks=MockTest.sets.filter(q=>q.grade===grade);
    const units=new Set(cases.map(c=>c.unit.id));
    const routes=[["units","単元から選ぶ",units.size+"単元・"+cases.length+"事件","授業の内容を順番に学ぶ"],["fields","現場で証拠を探す",fields.length+"現場","観察記録を見つけて推理する"],["integrated","総合捜査",integrated?"1コース":"準備中","複数の単元を組み合わせる"],["simulations","実験の条件を変える",models.length+"モデル","条件を変えて結果を比べる"],["collection","科学図鑑",units.size+"単元","知識と観察のポイントを調べる"]];
    routes.push(["practice","科学の考え方を練習する","学年共通・5テーマ","証拠・比較・根拠のミニ捜査と実物観察"]);
    if(apt.length)routes.push(["aptitude","理科探究",apt.length+"教材","表・グラフを読み、根拠を書く"]);
    if(mocks.length)routes.push(["mock","模擬問題",mocks.length+"回","大問をまとめて解き、振り返る"]);
    const available=routes.filter(([id])=>id==="fields"?fields.length:id==="integrated"?!!integrated:id==="simulations"?models.length:true);
    const f=integrated?Field.load(storage,integrated.id):null;
    return `<section class="grade-pathway" aria-labelledby="gradePathTitle"><div class="grade-path-heading"><div><span class="eyebrow">STEP 2 / 学ぶことを選ぶ</span><h3 id="gradePathTitle" tabindex="-1">${esc(gradeLabel(grade))}の捜査デスク</h3><p>自分の学年の教材から選ぼう。ほかの学年も自由に学べるよ。</p></div><span class="grade-path-count">${done} / ${cases.length} 解決</span></div><progress value="${done}" max="${cases.length}" aria-label="選んだ学年の事件解決数"></progress>${r?`<div class="grade-path-recommended"><div><span class="eyebrow">${r.review?"おすすめの復習":"まずはここから"}</span><h4>${esc(r.item.unit.unit)}</h4><p>${esc(r.item.node.label)} ・ ${esc(r.reason)}</p></div><button type="button" class="btn-submit" data-action="open-case" data-id="${esc(r.item.id)}">${r.review?"復習する":"おすすめの事件へ"} →</button></div>`:""}<div class="grade-path-grid">${available.map(([id,title,count,sub])=>`<button type="button" class="grade-path-card" data-action="grade-path" data-id="${id}" data-grade="${grade}"><strong>${esc(title)}</strong><small>${esc(sub)}</small><span>${esc(count)}${id==="integrated"&&f?.mastered?" ・ 達成済み":""} <b aria-hidden="true">→</b></span></button>`).join("")}</div>${virtualLabGradeLinks(grade)}<p class="choice-help">表示は収録済み教材に基づく。全学年・全機能は自由捜査から選べるよ。</p></section>`;
  }
  function scopedHeading(grade,label){return grade==="all"?"":`<div class="grade-scope"><strong>${esc(gradeLabel(Number(grade)))}の${esc(label)}</strong><button type="button" class="home-btn" data-action="grade-scope-all">全学年を表示</button></div>`;}
  function choiceButton(kind,id,content,selected=false){return `<button type="button" class="hbt ${selected?"sel":""}" data-action="${kind}" data-choice="${esc(id)}" aria-pressed="${selected}"><span class="hradio" aria-hidden="true"></span><span class="htxt">${esc(content)}</span></button>`;}
  function casePage(state,progress){
    const item=state.current,c=item.case,u=item.unit,n=item.node,d=c.diff,lab=virtualLabForUnit(u.id);
    return `<div class="case-hdr"><div class="case-badge">CASE FILE</div><div class="case-meta"><h2 id="caseTitle" tabindex="-1">${esc(u.unit)}</h2><div class="case-sub">${esc(n.label)} ・ ${esc(difficulty[d])}${progress.solved.has(item.id)?" ・ 解決済み":""}</div></div><div class="case-tools"><button type="button" class="home-btn case-share" data-action="share">事件リンク</button><button type="button" class="home-btn" data-action="worksheet">ワークシート</button></div></div>
    ${lab?`<a class="case-lab-link" href="./docs/${lab.id}-lab.html">${esc(lab.name)}で確かめる${lab.related?"（関連）":""} <small>自由実験 →</small></a>`:""}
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
  return {esc,gradeLabel,difficulty,sidebar,gradeNavigator,recommendedCase,recommendation,unitCards,gradePathway,virtualLabForUnit,virtualLabGradeLinks,scopedHeading,casePage,resume,gradeTabs};
})();
