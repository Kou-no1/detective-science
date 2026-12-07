(function app(UNITS,PACKS){
  const el=id=>document.getElementById(id),esc=Views.esc;
  const catalog=Catalog.create(UNITS,PACKS),keys=new Set(catalog.all().map(x=>x.id));
  const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
  const progress=ProgressStore.load(storage,keys),state=Investigation.create(catalog.grades[0]);
  const notice=msg=>{el("storageNotice").textContent=msg;el("storageNotice").hidden=!msg;};
  const score=()=>{el("scoreNum").textContent=progress.solved.size;};

  function renderSidebar(){el("sidebar").innerHTML=Views.sidebar(UNITS,state,progress);}
  function renderGrade(){el("gradeTabs").innerHTML=Views.gradeTabs(PACKS,state.grade);}
  function persist(lastCase){const result=ProgressStore.save(storage,progress.solved,lastCase);if(!result.saved)notice(result.locked?"新しい版の記録を保護するため保存しません。":"記録を保存できませんでした。この画面では学習できます。");else if(!result.backedUp)notice("記録は保存しましたが、予備の保存に失敗しました。");}
  function route(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+(id?Routes.hash(id):""));}catch{}}
  function home(focus=false,writeRoute=true){
    Investigation.clear(state);if(writeRoute)route(null);
    el("welcomeScreen").hidden=false;el("caseScreen").hidden=true;el("caseScreen").innerHTML="";
    el("unitCards").innerHTML=Views.unitCards(UNITS,state,progress);
    const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;
    renderGrade();renderSidebar();if(focus)el("homeTitle").focus();
  }
  function openCase(item,writeRoute=true){
    if(!item||item.access!=="free")return;
    Investigation.start(state,item);progress.lastCase=item.id;persist(item.id);if(writeRoute)route(item.id);
    el("welcomeScreen").hidden=true;el("caseScreen").hidden=false;renderGrade();renderCase();renderSidebar();
    el("caseTitle").focus({preventScroll:true});el("mainContent").scrollTop=0;if(window.innerWidth<=768)window.scrollTo(0,0);
  }
  function pick(unit,node,diff=1){openCase(catalog.pick(state.grade,unit,node,diff));}
  function renderCase(){el("caseScreen").innerHTML=Views.casePage(state,progress);sync();}
  function sync(){
    if(!state.current)return;
    document.querySelectorAll("#caseScreen [data-choice]").forEach(btn=>{
      const a=btn.dataset.action,v=btn.dataset.choice;
      const selected=a==="clue"?state.clues.has(v):a==="hyp"?state.hypothesis===v:state.reasoning===Number(v);
      btn.classList.toggle("sel",selected);btn.setAttribute("aria-pressed",String(selected));btn.disabled=state.locked;
    });
    const ready=Investigation.ready(state);
    el("selectionStatus").textContent=`証拠 ${state.clues.size}枚・結論 ${state.hypothesis!==null?"選択済み":"未選択"}・根拠 ${state.reasoning!==null?"選択済み":"未選択"}`;
    el("submitBtn").disabled=state.locked||!ready;
  }
  function showResult(html){el("resultArea").innerHTML=html;el("resultTitle").focus({preventScroll:true});el("resultArea").scrollIntoView({block:"nearest"});}
  function reviewHTML(c){return `<div class="res-exp">${esc(c.explanation)}</div><div class="res-logic"><strong>正しい推理の流れ</strong><p>${esc(c.logic).replace(/\n/g,"<br>")}</p></div>`;}
  function submit(){
    if(state.locked||el("submitBtn").disabled)return;
    const item=state.current,c=item.case,r=Investigation.submit(state);if(!r)return;sync();
    if(r.ok){
      if(!progress.solved.has(item.id)){progress.solved.add(item.id);persist(item.id);score();renderSidebar();}
      showResult(`<section class="result ok"><h3 id="resultTitle" tabindex="-1" class="res-ttl">事件解決！</h3>${reviewHTML(c)}<div class="btn-row"><button type="button" class="btn-next" data-action="next">${catalog.next(item)?"次の事件へ":"事件一覧へ"}</button><button type="button" class="btn-hint" data-action="home">事件一覧</button></div></section>`);
    }else{
      const messages=[r.missing.length?"結論を支えるために、まだ必要な証拠があるよ。":"",r.extra.length?"今回の結論には必要ない証拠が含まれているよ。":"",!r.hypothesis?"選んだ結論と証拠の関係を見直そう。":"",!r.reasoning?"証拠から結論へ、理由のつなぎ方を見直そう。":""].filter(Boolean);
      showResult(`<section class="result ng"><h3 id="resultTitle" tabindex="-1" class="res-ttl">推理をもう一度見直そう</h3><div class="res-exp">${messages.map(m=>`<p>${esc(m)}</p>`).join("")}</div><div class="btn-row"><button type="button" class="btn-next" data-action="retry">選び直す</button><button type="button" class="btn-hint" data-action="hint">ヒント</button><button type="button" class="btn-hint" data-action="review">解説を見る</button></div></section>`);
    }
  }
  function selectGrade(g){if(!UNITS[g])return;state.grade=g;document.querySelectorAll("[data-action=grade]").forEach(b=>{const active=Number(b.dataset.grade)===g;b.classList.toggle("on",active);b.setAttribute("aria-pressed",String(active));});home(true);}
  function handle(e){
    const btn=e.target.closest("button[data-action]");if(!btn||btn.disabled)return;
    const d=btn.dataset,a=d.action,item=state.current;
    if(a==="grade"){selectGrade(Number(d.grade));return;}
    if(a==="home"){home(true);return;}
    if(a==="sidebar"){state.sidebar=!state.sidebar;el("sidebar").classList.toggle("collapsed",!state.sidebar);el("sidebar").inert=!state.sidebar;btn.setAttribute("aria-expanded",String(state.sidebar));btn.textContent=state.sidebar?"◀":"▶";return;}
    if(a==="expand"){state.expanded=state.expanded===d.unit?null:d.unit;renderSidebar();const replacement=[...el("sidebar").querySelectorAll("[data-action=expand]")].find(x=>x.dataset.unit===d.unit);replacement?.focus();return;}
    if(a==="unit"||a==="node"){pick(d.unit,d.node);return;}
    if(a==="resume"){openCase(catalog.get(progress.lastCase));return;}
    if(a==="close-share"){el("shareModal").close();return;}
    if(a==="copy-link"){const input=el("shareUrl");input.focus();input.select();const status=el("copyStatus");if(navigator.clipboard?.writeText){navigator.clipboard.writeText(input.value).then(()=>{status.textContent="コピーしました。";}).catch(()=>{status.textContent="選択されたURLをコピーしてください。";});}else{status.textContent="選択されたURLをコピーしてください。";}return;}
    if(!item)return;
    if(a==="share"){el("copyStatus").textContent="";el("shareUrl").value=window.location.href.split("#")[0]+Routes.hash(item.id);el("shareModal").showModal();return;}
    if(a==="difficulty"){pick(item.unit.id,item.node.id,Number(d.diff));return;}
    if(a==="hint"){el("hintText").textContent=item.case.hint;el("hintModal").showModal();return;}
    if(a==="close-hint"){el("hintModal").close();return;}
    if(a==="next"){const n=catalog.next(item);if(n)openCase(n);else home(true);return;}
    if(a==="retry"){Investigation.retry(state);el("resultArea").innerHTML="";sync();el("submitBtn").focus();return;}
    if(a==="review"){state.revealed=true;showResult(`<section class="result"><h3 id="resultTitle" tabindex="-1" class="res-ttl">事件の解説</h3>${reviewHTML(item.case)}<button type="button" class="btn-next" data-action="restart">最初から挑戦</button></section>`);return;}
    if(a==="restart"){pick(item.unit.id,item.node.id,item.case.diff);return;}
    if(state.locked)return;
    if(a==="submit")submit();else if(Investigation.choose(state,a,a==="reason"?Number(d.choice):d.choice))sync();
  }
  document.addEventListener("click",handle);score();
  function restoreRoute(){const id=Routes.parse(window.location.hash),item=id&&catalog.get(id);if(item){openCase(item,false);}else{home(false,false);if(window.location.hash)notice("指定された事件が見つかりません。事件一覧から選んでください。");}}
  window.addEventListener("hashchange",restoreRoute);
  window.addEventListener("storage",e=>{if(e.key===null||[ProgressStore.primary,ProgressStore.backup,"scidet_progress_v1","scidet_solved"].includes(e.key)){const latest=ProgressStore.load(storage,keys);for(const id of latest.solved)progress.solved.add(id);score();renderSidebar();if(!state.current){progress.lastCase=latest.lastCase||progress.lastCase;el("unitCards").innerHTML=Views.unitCards(UNITS,state,progress);const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;}if(latest.issues.length)notice(latest.issues.join(" "));}});
  if(progress.issues.length)notice(progress.issues.join(" "));restoreRoute();
})(UNITS,PACKS);
