(function app(UNITS,PACKS){
  const el=id=>document.getElementById(id),esc=Views.esc;
  const catalog=Catalog.create(UNITS,PACKS),keys=new Set(catalog.all().map(x=>x.id));
  const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
  const progress=ProgressStore.load(storage,keys),navPref=ProgressStore.loadNav(storage,catalog.grades);let navGrade=navPref.grade||catalog.get(progress.lastCase)?.grade||null;const state=Investigation.create(navGrade||(catalog.grades.includes(5)?5:catalog.grades[0]));
  const loaded=Academy.load(storage);let academy=loaded.data,mode="home",missionState=null,labState=null,simulationState=null,fieldState=null,runHints=0,runAttempts=0,runReviewed=false,answers=false,printKind="",printModel=null,activeLessonPack=null,fieldGrade="all",equipmentState=null,aptitudeState=null,aptitudeLevel="all",mockState=null,simulationGrade="all",aptitudeGrade="all",mockGrade="all",gradeCollection=false,gradeField=false;
  const saveAcademy=()=>{const result=Academy.save(storage,academy);academy=result.data;if(!result.ok)notice("捜査記録を保存できませんでした。この画面では学習できます。");return result.ok;};
  const stats=()=>Academy.stats(progress,academy,catalog);
  const collectionStatus=()=>Collection.stats(progress,academy,catalog);
  const collectionLoaded=Collection.load(storage);let favorites=collectionLoaded.favorites,collectionId=null;
  const defaultFilter=()=>({kind:"all",state:"all",category:"all",grade:"all",image:"all",query:""});let collectionFilter=defaultFilter(),comparisonIds=[];
  function collectionResults(){const items=Collection.filter(collectionStatus().items,collectionFilter,favorites);el("collectionResultCount").textContent=items.length+"件のカード";el("collectionResults").innerHTML=CollectionViews.cards(items,favorites,comparisonIds);el("collectionCompareTray").innerHTML=CollectionViews.compareTray(comparisonIds);}
  function collectionPage(){el("academyPanel").innerHTML=CollectionViews.page(collectionStatus(),collectionFilter);collectionResults();}
  function collectionDetail(){const card=collectionStatus().items.find(x=>x.id===collectionId);if(!card){mode="collection";collectionPage();return;}el("academyPanel").innerHTML=CollectionViews.detail(card,favorites,comparisonIds);}
  function collectionCompare(){const cards=Collection.compareSelection(comparisonIds).map(id=>collectionStatus().items.find(x=>x.id===id)).filter(Boolean);if(cards.length!==2){mode="collection";collectionPage();return;}el("academyPanel").innerHTML=CollectionViews.compare(cards);}
  function refreshCollection(){if(mode==="collection"){collectionResults();}else if(mode==="collection-detail")collectionDetail();}
  function updateFavorite(id){if(!Collection.get(id))return;if(favorites.has(id))favorites.delete(id);else favorites.add(id);if(!Collection.save(storage,favorites))notice("お気に入りを保存できませんでした。");refreshCollection();const focus=[...document.querySelectorAll('[data-action="collection-favorite"]')].find(b=>b.dataset.id===id);focus?.focus({preventScroll:true});}
  const applySettings=()=>{for(const [k,cls] of [["contrast","high-contrast"],["large","large-text"],["motion","reduce-motion"]])document.body?.classList.toggle(cls,academy.settings[k]);};
  let practiceTopic=null;
  let activeArtId=null,activeArtSource="primary";
  function setArtView(choice){
    if(!activeArtId)return false;
    const view=CollectionArt.observationView(activeArtId,choice,activeArtSource);if(!view)return false;
    const img=el("artModalImage"),stage=el("artModalStage"),viewport=el("artModalViewport"),controls=el("artModalControls");
    if(stage.style&&img.style){
      stage.classList.toggle("is-crop",view.mode==="crop");
      stage.style.width=view.mode==="crop"?"100%":(100*view.scale)+"%";
      stage.style.aspectRatio=view.mode==="crop"?String(view.crop.ratio):"";
      img.style.width=view.mode==="crop"?view.crop.width:"100%";
      img.style.left=view.mode==="crop"?view.crop.left:"";
      img.style.top=view.mode==="crop"?view.crop.top:"";
      viewport.scrollLeft=0;viewport.scrollTop=0;
    }
    controls.innerHTML=CollectionArt.galleryControls(activeArtId,activeArtSource)+CollectionArt.observationControls(activeArtId,choice,activeArtSource);
    el("artModalObservation").textContent=view.text;
    return true;
  }
  function loadArtSource(source){
    if(!activeArtId)return false;
    const entry=CollectionArt.galleryItem(activeArtId,source);if(!entry)return false;
    activeArtSource=source;
    const art=entry.art,img=el("artModalImage");
    el("artModalCaption").textContent=art.caption+"（"+art.width+" × "+art.height+" px）。拡大は元画像の切り出し・拡大です。測定資料ではありません。";
    el("artModalStatus").textContent="";img.hidden=false;img.alt=art.alt;img.width=art.width;img.height=art.height;setArtView("all");img.src=art.path;return true;
  }
  function renderMode(focus=false){const panel=el("academyPanel"),active=document.activeElement,previous=active?.dataset?{action:active.dataset.action,id:active.dataset.id}:null;
    if(mode==="missions"||mode==="labs")panel.innerHTML=AcademyViews.list(mode,academy,Drafts.labels(storage,mode));
    else if(mode==="mission")panel.innerHTML=AcademyViews.mission(missionState);
    else if(mode==="lab")panel.innerHTML=AcademyViews.lab(labState);
    else if(mode==="equipment"){if(!equipmentState)equipmentState=Equipment.create();panel.innerHTML=AcademyViews.equipment(equipmentState);}
    else if(mode==="records")panel.innerHTML=AcademyViews.records(stats(),academy,catalog,progress);
    else if(mode==="teacher")panel.innerHTML=AcademyViews.teacher(catalog,state.grade);
    else if(mode==="lesson-pack"&&activeLessonPack)panel.innerHTML=AcademyViews.lessonPackPage(activeLessonPack);
    else if(mode==="settings")panel.innerHTML=AcademyViews.settings(academy);
    else if(mode==="practice")panel.innerHTML=Practice.page(practiceTopic);
    else if(mode==="collection")collectionPage();
    else if(mode==="collection-detail")collectionDetail();
    else if(mode==="collection-compare")collectionCompare();
    else if(mode==="simulations")panel.innerHTML=SimulationViews.list(storage,simulationGrade);
    else if(mode==="simulation"&&simulationState)panel.innerHTML=SimulationViews.view(simulationState);
    else if(mode==="field-list")panel.innerHTML=FieldViews.list(storage,fieldGrade);
    else if(mode==="integrated-list")panel.innerHTML=FieldViews.integratedList(storage,state.grade);
    else if(mode==="aptitude-list")panel.innerHTML=AptitudeViews.list(storage,aptitudeLevel,aptitudeGrade);
    else if(mode==="aptitude"&&aptitudeState)panel.innerHTML=AptitudeViews.view(aptitudeState);
    else if(mode==="mock-list")panel.innerHTML=MockViews.list(storage,mockGrade);
    else if(mode==="mock"&&mockState)panel.innerHTML=MockViews.view(mockState);
    else if(mode==="field"&&fieldState)panel.innerHTML=FieldViews.view(fieldState);
    if(focus){el("academyTitle")?.focus({preventScroll:true});el("mainContent").scrollTop=0;if(window.innerWidth<=768)window.scrollTo(0,0);}else if(previous?.action&&panel.querySelectorAll){const next=[...panel.querySelectorAll("button[data-action]")].find(b=>b.dataset.action===previous.action&&b.dataset.id===previous.id&&!b.disabled);if(next)next.focus({preventScroll:true});else el("academyTitle")?.focus({preventScroll:true});}
  }
  function openMode(next){
    if(next==="standard"){home();el("standardTitle").focus({preventScroll:true});el("standardTitle").scrollIntoView({block:"start"});return;}
    if(!["missions","labs","mission","lab","equipment","records","teacher","settings","collection","collection-detail","collection-compare","simulations","simulation","field-list","integrated-list","aptitude-list","aptitude","mock-list","mock","field","lesson-pack","practice"].includes(next))return;
    Investigation.clear(state);route(null);mode=next;if(next==="practice")practiceTopic=null;el("welcomeScreen").hidden=true;el("caseScreen").hidden=true;el("academyPanel").hidden=false;renderGrade();renderSidebar();renderMode(true);
  }
  const notice=msg=>{el("storageNotice").textContent=msg;el("storageNotice").hidden=!msg;};
  const score=()=>{el("scoreNum").textContent=progress.solved.size;};

  function renderSidebar(){el("sidebar").innerHTML=Views.sidebar(UNITS,state,progress);}
  function renderLearning(){el("learningNavigator").innerHTML=Views.gradeNavigator(PACKS,UNITS,navGrade);el("gradePathway").innerHTML=Views.gradePathway(catalog,navGrade,progress,storage);el("gradePathway").hidden=!catalog.grades.includes(navGrade);el("gradeRecommendation").innerHTML=Views.recommendation(catalog,state.grade,progress);el("unitCards").innerHTML=Views.unitCards(UNITS,state,progress);el("standardTitle").textContent=Views.gradeLabel(state.grade)+"｜学ぶ単元を選ぼう";}
  function renderGrade(){const markup=Views.gradeTabs(PACKS,state.grade);el("gradeTabs").innerHTML=markup;const local=el("standardGradeTabs");if(local)local.innerHTML=markup;}
  function persist(lastCase){const result=ProgressStore.save(storage,progress.solved,lastCase);if(!result.saved)notice(result.locked?"新しい版の記録を保護するため保存しません。":"記録を保存できませんでした。この画面では学習できます。");else if(!result.backedUp)notice("記録は保存しましたが、予備の保存に失敗しました。");}
  function route(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+(id?Routes.hash(id):""));}catch{}}
  function home(focus=false,writeRoute=true){
    Investigation.clear(state);mode="home";if(writeRoute)route(null);el("academyPanel").hidden=true;el("academyPanel").innerHTML="";el("academyDashboard").innerHTML=AcademyViews.dashboard(stats(),collectionStatus(),Simulations.completed(storage),Field.totalCompleted(storage));
    el("welcomeScreen").hidden=false;el("caseScreen").hidden=true;el("caseScreen").innerHTML="";
    renderLearning();
    const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;
    renderGrade();renderSidebar();if(focus)el("homeTitle").focus();
  }
  function openCase(item,writeRoute=true){
    if(!item||item.access!=="free")return;
    Investigation.start(state,item);navGrade=item.grade;state.boardDraft=Drafts.board(storage,item);state.mapDraft=Drafts.mapLoad(storage,item);state.freeMap=Drafts.freeLoad(storage,item,state.mapDraft.slots);state.mapLayout=state.freeMap.saved?"free":"grid";state.mapMode="connect";state.mapRelation="compare";state.mapFocus=null;state.mapMessage="";mode="case";el("academyPanel").hidden=true;runHints=0;runAttempts=0;runReviewed=false;progress.lastCase=item.id;persist(item.id);if(writeRoute)route(item.id);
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
    el("submitBtn").disabled=state.locked||!ready;const viewport=document.querySelector?.("#mapFreeViewport"),pos=viewport?{left:viewport.scrollLeft,top:viewport.scrollTop}:null;el("boardSummary").innerHTML=AcademyViews.board(state);if(pos){const next=document.querySelector?.("#mapFreeViewport");if(next){next.scrollLeft=pos.left;next.scrollTop=pos.top;}}
  }
  function showResult(html){el("resultArea").innerHTML=html;el("resultTitle").focus({preventScroll:true});el("resultArea").scrollIntoView({block:"nearest"});}
  function reviewHTML(c){return `<div class="res-exp">${esc(c.explanation)}</div><div class="res-logic"><strong>正しい推理の流れ</strong><p>${esc(c.logic).replace(/\n/g,"<br>")}</p></div>`;}
  function submit(){
    if(state.locked||el("submitBtn").disabled)return;
    const before=stats(),item=state.current,c=item.case,r=Investigation.submit(state);if(!r)return;runAttempts++;const prior=academy.records[item.id];const independent=r.ok&&!progress.solved.has(item.id)&&runAttempts===1&&runHints===0&&!runReviewed&&!prior?.attempts&&!prior?.hints&&!prior?.reviewed;Academy.record(academy,item.id,r.ok?"attempt":"wrong",independent);saveAcademy();sync();
    if(r.ok){
      const newlyCollected=!catalog.all().some(x=>x.unit.id===item.unit.id&&progress.solved.has(x.id));
      if(!progress.solved.has(item.id)){progress.solved.add(item.id);persist(item.id);score();renderSidebar();}
      showResult(`<section class="result ok"><h3 id="resultTitle" tabindex="-1" class="res-ttl">事件解決！</h3>${AcademyViews.achievementBanner(before,stats())}${reviewHTML(c)}${Practice.markup("transfer")}<div class="report-callout"><div><strong>科学捜査報告書ができたよ！</strong><p>選んだ証拠・根拠・結論・考察を1枚の報告書にまとめよう。</p></div><button type="button" class="home-btn" data-action="report">報告書をひらく</button></div><div class="collection-unlock"><strong>${newlyCollected?"科学知識カードを収集したよ！":"関連する図鑑カード"}</strong><button type="button" class="home-btn" data-action="collection-open" data-id="knowledge-${esc(item.unit.id)}">図鑑で見る</button></div><div class="btn-row"><button type="button" class="btn-next" data-action="next">${catalog.next(item)?"次の事件へ":"事件一覧へ"}</button><button type="button" class="btn-hint" data-action="home">事件一覧</button></div></section>`);
    }else{
      const messages=[r.missing.length?"結論を支えるために、まだ必要な証拠があるよ。":"",r.extra.length?"今回の結論には必要ない証拠が含まれているよ。":"",!r.hypothesis?"選んだ結論と証拠の関係を見直そう。":"",!r.reasoning?"証拠から結論へ、理由のつなぎ方を見直そう。":""].filter(Boolean);
      showResult(`<section class="result ng"><h3 id="resultTitle" tabindex="-1" class="res-ttl">推理をもう一度見直そう</h3><div class="res-exp">${messages.map(m=>`<p>${esc(m)}</p>`).join("")}</div>${Practice.markup(Practice.topic(r))}<div class="btn-row"><button type="button" class="btn-next" data-action="retry">選び直す</button><button type="button" class="btn-hint" data-action="hint">ヒント</button><button type="button" class="btn-hint" data-action="review">解説を見る</button></div></section>`);
    }
  }
  function selectGrade(g,fromStandard=false){if(!UNITS[g])return;state.grade=g;navGrade=g;if(!ProgressStore.saveNav(storage,catalog.grades,g))notice("学年の設定を保存できませんでした。この画面では選択できます。");document.querySelectorAll("[data-action=grade]").forEach(b=>{const active=Number(b.dataset.grade)===g;b.classList.toggle("on",active);b.setAttribute("aria-pressed",String(active));});home(!fromStandard);if(fromStandard)el("standardGradeTabs")?.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true});}
 
  // Move on release only; drag state is transient and never changes submitted answers.
  let mapDrag=null,skipMapClick=false;
  function freeActive(){return mode==="case"&&state.current&&state.mapLayout==="free"&&state.freeMap;}
  function freeMoveTo(id,x,y){if(!freeActive()||state.mapMode!=="move")return false;
    const changed=Drafts.freeMove(state.freeMap,id,x,y);
    state.mapFocus=id;state.mapMessage=changed?"カードを移動したよ。":"カードが重なるか、移動できない場所だよ。";
    if(changed){if(Drafts.freeSave(storage,state.current,state.freeMap)){state.freeMap.saved=true;state.mapMessage+=" 保存済み。";}else state.mapMessage+=" この端末に保存できませんでした。";}
    sync();return changed;}
  function startMapDrag(e){skipMapClick=false;if(!freeActive()||state.mapMode!=="move"||e.button!==0||e.isPrimary===false)return;const node=e.target.closest?.('button[data-action="map-free-node"]');const p=node&&state.freeMap.positions[node.dataset.id];if(!p)return;
    mapDrag={pointer:e.pointerId,caseId:state.current.id,id:node.dataset.id,node,startX:e.clientX,startY:e.clientY,x:p.x,y:p.y,moved:false};
    try{node.setPointerCapture?.(e.pointerId);}catch{}}
  function moveMapDrag(e){const d=mapDrag;if(!d||e.pointerId!==d.pointer||!freeActive()||state.current.id!==d.caseId)return;
    const dx=e.clientX-d.startX,dy=e.clientY-d.startY;if(!d.moved&&Math.hypot(dx,dy)<8)return;d.moved=true;e.preventDefault?.();const p=Drafts.freeClamp(d.x+dx,d.y+dy);d.node.style.left=p.x+"px";d.node.style.top=p.y+"px";}
  function finishMapDrag(e,cancel=false){const d=mapDrag;if(!d||e.pointerId!==d.pointer)return;mapDrag=null;try{d.node.releasePointerCapture?.(e.pointerId);}catch{}
    if(!d.moved)return;if(cancel||!freeActive()||state.current.id!==d.caseId){d.node.style.left=d.x+"px";d.node.style.top=d.y+"px";return;}
    skipMapClick=true;e.preventDefault?.();freeMoveTo(d.id,d.x+e.clientX-d.startX,d.y+e.clientY-d.startY);
    const node=[...document.querySelectorAll('#mapFreeStage button[data-action="map-free-node"]')].find(b=>b.dataset.id===d.id);node?.focus({preventScroll:true});}
 function handle(e){
    if(skipMapClick&&e.detail!==0){skipMapClick=false;return;}skipMapClick=false;
    const btn=e.target.closest("button[data-action]");
    if(!btn){if(freeActive()&&state.mapMode==="move"&&state.mapFocus){const board=e.target.closest?.("#mapFreeStage");if(board&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){const rect=board.getBoundingClientRect();freeMoveTo(state.mapFocus,e.clientX-rect.left,e.clientY-rect.top);}}return;}if(btn.disabled)return;
    const d=btn.dataset,a=d.action,item=state.current;
    if(a==="atlas-study-answer"){
      if(mode!=="collection-detail"||!["knowledge-g9_06","knowledge-g8_03","knowledge-g6_02","knowledge-g5_09"].includes(collectionId)||!/^[012]$/.test(d.choice))return;
      const panel=btn.closest?.(".atlas-study-question");
      if(!panel||!el("academyPanel")?.contains(panel)||panel.dataset.studyId!==d.id)return;
      const result=CollectionViews.studyCheck(collectionId,d.id,Number(d.choice));if(!result)return;
      panel.querySelectorAll('button[data-action="atlas-study-answer"]').forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
      panel.querySelector(".atlas-study-feedback").textContent=result.text;
      return;
    }
    if(a==="practice-answer"||a==="practice-next"){
      if(mode!=="practice"&&(mode!=="case"||!item))return;
      const panel=btn.closest?.(".practice-panel");
      const host=el(mode==="practice"?"academyPanel":"resultArea");
      if(!panel||!host?.contains(panel))return;
      const topic=panel.dataset.topic,step=Number(panel.dataset.step),q=Practice.question(topic,step);
      if(!q)return;
      const next=panel.querySelector(".practice-next");
      if(a==="practice-next"){
        if(step!==0||!next||next.hidden)return;
        const holder=panel.parentElement;
        panel.outerHTML=Practice.body(topic,1);
        holder.querySelector(".practice-options button")?.focus({preventScroll:true});
        return;
      }
      if(!/^[01]$/.test(d.practiceChoice))return;
      const result=Practice.evaluate(topic,step,Number(d.practiceChoice));
      if(!result)return;
      panel.querySelectorAll("button[data-action=practice-answer]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));
      const feedback=panel.querySelector(".practice-feedback");
      feedback.textContent=(result.ok?"確認できたね。 ":"")+result.message+(result.ok&&step===1?(mode==="practice"?" ミニ捜査終了。下の実物観察にも挑戦できるよ。":" ミニ捜査終了。元の事件に戻れるよ。"):"");
      next.hidden=!result.next;
      return;
    }
    if(a==="practice-open"){
      if(mode!=="practice"||!Practice.activity(d.id))return;
      practiceTopic=d.id;renderMode();el("practiceDeskTitle")?.focus({preventScroll:true});el("practiceDeskTitle")?.scrollIntoView({block:"start"});return;
    }
    if(a==="practice-sheet"){
      if(mode!=="practice"||d.id!==practiceTopic||!Practice.activity(d.id))return;
      printKind="practice-sheet";printModel=d.id;answers=false;el("worksheetTitle").textContent="実物観察カード";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=Practice.sheet(printModel,false);el("worksheetModal").showModal();return;
    }
    if(a==="nav-grade"){const g=Number(d.grade);if(!catalog.grades.includes(g))return;selectGrade(g,true);el("gradePathTitle").focus({preventScroll:true});el("gradePathTitle").scrollIntoView({block:"start"});return;}
    if(a==="nav-free"){el("hqEntryTitle")?.scrollIntoView?.({block:"start"});el("hqEntryTitle")?.focus?.({preventScroll:true});return;}
    if(a==="grade"){selectGrade(Number(d.grade),Boolean(btn.closest?.("#standardGradeTabs")));return;}
    if(a==="home"){home(true);return;}
    if(a==="grade-path"){
      const g=Number(d.grade);if(mode!=="home"||g!==navGrade||!catalog.grades.includes(g))return;
      if(d.id==="units"){openMode("standard");return;}
      if(d.id==="practice"){openMode("practice");return;}
      if(d.id==="fields"&&Field.listIds(String(g)).length){fieldGrade=String(g);gradeField=true;openMode("field-list");return;}
      if(d.id==="integrated"&&Field.integratedFor(g)){openMode("integrated-list");return;}
      if(d.id==="simulations"&&Simulations.definitions.some(m=>Simulations.unitsFor(m.id).some(u=>u.startsWith("g"+g+"_")))){simulationGrade=String(g);openMode("simulations");return;}
      if(d.id==="collection"){collectionFilter={...defaultFilter(),grade:String(g)};gradeCollection=true;openMode("collection");return;}
      if(d.id==="aptitude"&&Aptitude.lessons.some(q=>q.grade===g)){aptitudeGrade=String(g);aptitudeLevel="all";openMode("aptitude-list");return;}
      if(d.id==="mock"&&MockTest.sets.some(q=>q.grade===g)){mockGrade=String(g);openMode("mock-list");return;}
      return;
    }
    if(a==="grade-scope-all"){
      if(mode==="simulations")simulationGrade="all";else if(mode==="aptitude-list")aptitudeGrade="all";else if(mode==="mock-list")mockGrade="all";else return;
      renderMode(true);return;
    }
    if(a==="mode"){
      if(mode==="home"){
        if(d.mode==="simulations")simulationGrade="all";
        if(d.mode==="aptitude-list")aptitudeGrade="all";
        if(d.mode==="mock-list")mockGrade="all";
        if(d.mode==="collection"&&gradeCollection){collectionFilter={...collectionFilter,grade:"all"};gradeCollection=false;}
        if(d.mode==="field-list"&&gradeField){fieldGrade="all";gradeField=false;}
      }
      if(mode==="aptitude-list"&&d.mode==="mock-list")mockGrade=aptitudeGrade;
      if(mode==="mock-list"&&d.mode==="aptitude-list")aptitudeGrade=mockGrade;
      openMode(d.mode);return;
    }
    if(a==="mock-open"){const next=MockTest.load(storage,d.id);if(next){mockState=next;openMode("mock");}return;}
    if(mode==="mock"&&mockState&&["mock-go","mock-choice","mock-submit-ask","mock-submit-confirm","mock-reset-ask","mock-reset-confirm","mock-cancel","mock-rubric"].includes(a)){
      const s=mockState;let ok=false,write=false,focus=false;
      if(a==="mock-go"&&/^\d+$/.test(d.id)){ok=MockTest.go(s,Number(d.id));write=ok;focus=ok;}
      else if(a==="mock-choice"&&/^\d+$/.test(d.value)){ok=MockTest.choose(s,d.kind,Number(d.value));write=ok;}
      else if(a==="mock-submit-ask")ok=MockTest.request(s,"submit");
      else if(a==="mock-submit-confirm"){ok=MockTest.submit(s);write=ok;focus=ok;}
      else if(a==="mock-reset-ask")ok=MockTest.request(s,"reset");
      else if(a==="mock-reset-confirm"){ok=MockTest.reset(s);write=ok;focus=ok;}
      else if(a==="mock-cancel")ok=MockTest.cancel(s);
      else if(a==="mock-rubric"&&/^\d+$/.test(d.id)){ok=MockTest.toggle(s,Number(d.id));write=ok;}
      if(write&&!MockTest.save(storage,s))notice("模擬問題の記録を保存できませんでした。");if(ok)renderMode(focus);return;
    }
    if(a==="mock-sheet"){const set=MockTest.get(d.id);if(!set)return;printKind="mock-sheet";printModel=set;answers=false;el("worksheetTitle").textContent="理科探究 模擬問題";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=MockViews.worksheet(set,false);el("worksheetModal").showModal();return;}
    if(a==="apt-level"&&mode==="aptitude-list"){if(Aptitude.levels.includes(d.id)){aptitudeLevel=d.id;renderMode();}return;}
    if(a==="apt-open"){const next=Aptitude.load(storage,d.id);if(next){aptitudeState=next;openMode("aptitude");}return;}
    if(mode==="aptitude"&&aptitudeState&&["apt-choice","apt-check","apt-review","apt-rubric"].includes(a)){
      const s=aptitudeState;let ok=false;
      if(a==="apt-choice"&&/^\d+$/.test(d.value))ok=Aptitude.choose(s,d.kind,Number(d.value));
      else if(a==="apt-check")ok=Aptitude.checkObjectives(s);
      else if(a==="apt-review")ok=Aptitude.reveal(s);
      else if(a==="apt-rubric"&&/^\d+$/.test(d.id))ok=Aptitude.toggle(s,Number(d.id));
      if(ok&&!Aptitude.save(storage,s))notice("探究記録を保存できませんでした。この画面では学習できます。");renderMode();return;
    }
    if(a==="apt-sheet"){const q=Aptitude.get(d.id);if(!q)return;printKind="aptitude-sheet";printModel=q;answers=false;el("worksheetTitle").textContent="理科探究ワークシート";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=AptitudeViews.worksheet(q,false);el("worksheetModal").showModal();return;}
    if(a==="equipment-open"){if(!equipmentState)equipmentState=Equipment.create();openMode("equipment");return;}
    if(a==="equipment-reset"&&mode==="equipment"){equipmentState=Equipment.create();renderMode(true);return;}
    if(mode==="equipment"&&equipmentState&&["equipment-tool","equipment-method","equipment-submit","equipment-next"].includes(a)){
      const s=equipmentState;
      if(a==="equipment-tool")Equipment.choose(s,"tool",d.id);
      else if(a==="equipment-method"&&/^\d+$/.test(d.id))Equipment.choose(s,"method",Number(d.id));
      else if(a==="equipment-submit")Equipment.submit(s);
      else if(a==="equipment-next"){if(Equipment.next(s)){renderMode(true);if(!s.done)el("gearQuestion")?.focus?.({preventScroll:true});}return;}
      renderMode();return;
    }
    if(a==="field-grade"){if(mode!=="field-list"||!Field.gradeChoices.includes(d.id))return;fieldGrade=d.id;renderMode();const b=[...document.querySelectorAll('[data-action="field-grade"]')].find(b=>b.dataset.id===d.id);b?.focus({preventScroll:true});return;}
    if(a==="field-open"||a==="field-replay"){fieldState=a==="field-replay"?Field.replay(storage,d.id):Field.load(storage,d.id);if(fieldState){if(a==="field-replay"&&!Field.save(storage,fieldState))notice("途中記録を保存できませんでした。");if(Field.ids.includes(d.id)&&fieldState.mastered&&!academy.missions.includes(d.id)){academy.missions.push(d.id);saveAcademy();}openMode("field");}return;}
    if(mode==="field"&&fieldState&&a==="field-zoom"){fieldState.artZoom=!fieldState.artZoom;fieldState.discovery=null;renderMode();return;}
    if(mode==="field"&&fieldState&&["field-find","field-select","field-answer","field-loss","field-measure","field-submit","field-next"].includes(a)){
      const s=fieldState,viewport=a!=="field-next"?document.querySelector?.(".field-photo-viewport"):null,pos=viewport?{left:viewport.scrollLeft,top:viewport.scrollTop}:null;if(a==="field-find")Field.find(s,d.id);else if(a==="field-select")Field.choose(s,d.id);else if(a==="field-answer")Field.answer(s,d.id);else if(a==="field-loss")Field.selectLoss(s,Number(d.id));else if(a==="field-measure")Field.measure(s);else if(a==="field-submit")Field.submit(s);else if(a==="field-next"){if(Field.advance(s)&&s.done&&Field.ids.includes(s.mission.id)&&!academy.missions.includes(s.mission.id)){academy.missions.push(s.mission.id);saveAcademy();}}
      if(!Field.save(storage,s))notice("現場捜査の記録を保存できませんでした。この画面では学習を続けられます。");renderMode();if(pos){const next=document.querySelector?.(".field-photo-viewport");if(next){next.scrollLeft=pos.left;next.scrollTop=pos.top;}}return;
    }
    if(a==="sim-open"){simulationState=Simulations.load(storage,d.id);if(simulationState)openMode("simulation");return;}
    if(mode==="simulation"&&simulationState&&a.startsWith("sim-predict-")){
      const s=simulationState;let ok=false;
      if(a==="sim-predict-reset")ok=Simulations.predictionReset(s);
      else if(a==="sim-predict-param")ok=Simulations.predictionChange(s,"param",d.id);
      else if(a==="sim-predict-target")ok=Simulations.predictionChange(s,"target",Number(d.id));
      else if(a==="sim-predict-metric")ok=Simulations.predictionChange(s,"metric",Number(d.id));
      else if(a==="sim-predict-choice")ok=Simulations.predictionChoose(s,d.id);
      else if(a==="sim-predict-reveal")ok=Simulations.predictionReveal(s);
      else if(a==="sim-predict-record"&&Simulations.predictionResult(s)){const count=Simulations.predictionRecord(s);ok=true;if(count&&!Simulations.save(storage,s)){s.prediction.notice="観察記録を保存できませんでした。この画面での記録は続けて使えます。";notice(s.prediction.notice);}}
      if(ok)renderMode();return;
    }
    if(mode==="simulation"&&simulationState&&["sim-param","sim-measure","sim-answer","sim-submit"].includes(a)){const s=simulationState;if(a==="sim-param")Simulations.choose(s,d.param,Number(d.value));else if(a==="sim-measure")Simulations.measure(s);else if(a==="sim-answer")Simulations.answer(s,Number(d.id));else if(a==="sim-submit"&&s.choice!==null)Simulations.submit(s);if(!Simulations.save(storage,s))notice("研究記録を保存できませんでした。この画面では学習を続けられます。");renderMode();return;}
    if(a==="art-open"){if(!CollectionArt.get(d.id))return;activeArtId=d.id;el("artModalTitle").textContent=Collection.get(d.id)?.title||"画像資料";if(loadArtSource("primary"))el("artModal").showModal();return;}
    if(a==="art-source"){if(!el("artModal").open||!activeArtId||!loadArtSource(d.id))return;const buttons=el("artModalControls").querySelectorAll?.("button[data-action=art-source]")||[];[...buttons].find(b=>b.dataset.id===d.id)?.focus({preventScroll:true});return;}
    if(a==="art-view"){if(!el("artModal").open||!activeArtId||!setArtView(d.id))return;const buttons=el("artModalControls").querySelectorAll?.("button[data-action=art-view]")||[];[...buttons].find(b=>b.dataset.id===d.id)?.focus({preventScroll:true});return;}
    if(a==="art-close"){activeArtId=null;activeArtSource="primary";el("artModal").close();return;}
    if(a==="collection-open"){if(Collection.get(d.id)){collectionId=d.id;openMode("collection-detail");}return;}
    if(a==="collection-back"){openMode("collection");return;}
    if(a==="collection-compare-toggle"||a==="collection-compare-remove"||a==="collection-compare-clear"){
      if(!["collection","collection-detail","collection-compare"].includes(mode))return;
      if(a==="collection-compare-clear")comparisonIds=[];else if(a==="collection-compare-toggle")comparisonIds=Collection.toggleCompare(comparisonIds,d.id);else comparisonIds=comparisonIds.filter(id=>id!==d.id);
      if(mode==="collection-compare"){openMode("collection");return;}
      refreshCollection();const target=[...document.querySelectorAll('[data-action="collection-compare-toggle"]')].find(b=>b.dataset.id===d.id&&!b.disabled);
      if(target)target.focus({preventScroll:true});else el("academyTitle")?.focus({preventScroll:true});return;
    }
    if(a==="collection-compare-open"){if(["collection","collection-detail"].includes(mode)&&Collection.compareSelection(comparisonIds).length===2)openMode("collection-compare");return;}
    if(a==="collection-favorite"){updateFavorite(d.id);return;}
    if(a==="collection-keyword"){collectionFilter={...defaultFilter(),query:d.id};openMode("collection");return;}
    if(a==="collection-filter"&&mode==="collection"){const g=d.group,allowed={kind:["all",...Object.keys(Collection.labels)],state:["all","collected","new","favorite"],category:["all",...Object.keys(Collection.categories)],grade:["all","3","4","5","6","7","8","9"],image:["all","yes"]};if(!Object.hasOwn(allowed,g)||!allowed[g].includes(d.id))return;collectionFilter[g]=d.id;if(g==="grade"&&d.id!=="all"&&["instrument","archive"].includes(collectionFilter.kind))collectionFilter.kind="all";if(g==="kind"&&["instrument","archive"].includes(d.id))collectionFilter.grade="all";el("collectionFilters").innerHTML=CollectionViews.filters(collectionFilter);collectionResults();const button=[...document.querySelectorAll('[data-action="collection-filter"]')].find(b=>b.dataset.group===g&&b.dataset.id===d.id);button?.focus({preventScroll:true});return;}
    if(a==="collection-clear"&&mode==="collection"){collectionFilter.query="";el("collectionSearch").value="";collectionResults();el("collectionSearch").focus();return;}
    if(a==="collection-reset"&&mode==="collection"){collectionFilter=defaultFilter();collectionPage();el("collectionSearch").focus();return;}
    if(a==="open-case"){openCase(catalog.get(d.id));return;}
    if(a==="setting"){if(!Object.hasOwn(academy.settings,d.id))return;academy.settings[d.id]=!academy.settings[d.id];saveAcademy();applySettings();renderMode();return;}
    if(a==="mission-start"||a==="mission-reset"){missionState=a==="mission-reset"?Academy.startMission(d.id):Drafts.mission(storage,d.id);if(missionState){if(a==="mission-reset"&&!Drafts.missionClear(storage,missionState))notice("途中記録を更新できませんでした。");openMode("mission");}return;}
    if(a==="lab-start"||a==="lab-reset"){labState=a==="lab-reset"?Academy.startLab(d.id):Drafts.lab(storage,d.id);if(labState){if(a==="lab-reset"&&!Drafts.labClear(storage,labState))notice("途中記録を更新できませんでした。");openMode("lab");}return;}
    if(mode==="mission"&&missionState&&a.startsWith("mission-")){
      const m=missionState,stage=m.mission.stages[m.index];if(m.done)return;
      if(a==="mission-evidence"&&!m.passed&&stage.records.some(x=>x.id===d.id)){if(m.selected.has(d.id))m.selected.delete(d.id);else m.selected.add(d.id);m.message="";}
      else if(a==="mission-answer"&&!m.passed&&stage.options.some(x=>x.id===d.id)){m.answer=d.id;m.message="";}
      else if(a==="mission-submit"&&!m.passed&&m.selected.size&&m.answer){const r=Academy.evaluate(stage,m.selected,m.answer);m.passed=r.ok;m.message=r.ok?"この段階の推理に成功！":[r.missing?"必要な証拠がまだあるよ。":"",r.extra?"今回の問いに関係しない証拠を見直そう。":"",!r.answerOk?"結論をもう一度考えよう。":""].filter(Boolean).join(" ");}
      else if(a==="mission-next"&&Academy.nextStage(m)&&m.done){if(!academy.missions.includes(m.mission.id))academy.missions.push(m.mission.id);if(saveAcademy()){if(!Drafts.missionClear(storage,m))notice("完了しましたが、途中記録を整理できませんでした。");}else Drafts.missionSave(storage,m);}
      if(!m.done&&!Drafts.missionSave(storage,m))notice("途中の捜査を保存できませんでした。");
      renderMode();return;
    }
    if(mode==="lab"&&labState&&a.startsWith("lab-")){
      const l=labState;if(l.passed)return;
      if(a==="lab-observe"&&l.lab.runs.some(x=>x.id===d.id)){l.observed.add(d.id);l.message="";}
      else if(a==="lab-answer"&&/^\d+$/.test(d.id)&&l.lab.options[Number(d.id)]){l.choice=Number(d.id);l.message="";}
      else if(a==="lab-submit"&&l.choice!==null){l.passed=Academy.evaluateLab(l);l.message=l.passed?"鑑定完了！":!l.lab.required.every(x=>l.observed.has(x))?"比較するための観察記録が足りないよ。":"観察した条件と結果をもう一度比べよう。";if(l.passed){if(!academy.labs.includes(l.lab.id))academy.labs.push(l.lab.id);if(saveAcademy()){if(!Drafts.labClear(storage,l))notice("完了しましたが、途中記録を整理できませんでした。");}else Drafts.labSave(storage,l);}}
      if(!l.passed&&!Drafts.labSave(storage,l))notice("途中の鑑定を保存できませんでした。");
      renderMode();return;
    }
    if(a==="sidebar"){state.sidebar=!state.sidebar;el("sidebar").classList.toggle("collapsed",!state.sidebar);el("sidebar").inert=!state.sidebar;btn.setAttribute("aria-expanded",String(state.sidebar));btn.textContent=state.sidebar?"◀":"▶";return;}
    if(a==="expand"){state.expanded=state.expanded===d.unit?null:d.unit;renderSidebar();const replacement=[...el("sidebar").querySelectorAll("[data-action=expand]")].find(x=>x.dataset.unit===d.unit);replacement?.focus();return;}
    if(a==="unit"||a==="node"){const recommended=a==="unit"&&d.id?catalog.get(d.id):null;if(recommended&&recommended.grade===state.grade&&recommended.unit.id===d.unit)openCase(recommended);else pick(d.unit,d.node);return;}
    if(a==="resume"){openCase(catalog.get(progress.lastCase));return;}
    if(a==="close-share"){el("shareModal").close();return;}
    if(a==="copy-link"){const input=el("shareUrl");input.focus();input.select();const status=el("copyStatus");if(navigator.clipboard?.writeText){navigator.clipboard.writeText(input.value).then(()=>{status.textContent="コピーしました。";}).catch(()=>{status.textContent="選択されたURLをコピーしてください。";});}else{status.textContent="選択されたURLをコピーしてください。";}return;}
    if(a==="lesson-pack-open"){const pack=AcademyViews.lessonPack(catalog,d.id);if(!pack)return;activeLessonPack=pack;openMode("lesson-pack");return;}
    if(a==="lesson-pack-print"){const pack=AcademyViews.lessonPack(catalog,d.id);if(!pack)return;printKind="lesson-pack";printModel=pack;answers=false;el("worksheetTitle").textContent="科学捜査学習パック";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=AcademyViews.lessonPackSheet(pack,false);el("worksheetModal").showModal();return;}
    if(a==="sim-sheet"){const model=Simulations.get(d.id);if(!model)return;printKind="simulation-sheet";printModel=model;answers=false;el("worksheetTitle").textContent="科学鑑定ワークシート";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=SimulationViews.researchWorksheet(model,false);el("worksheetModal").showModal();return;}
    if(a==="sim-report"){if(mode!=="simulation"||!simulationState)return;const report=SimulationViews.researchReport(simulationState);if(!report)return;printKind="simulation-report";printModel=null;answers=false;el("worksheetTitle").textContent="科学鑑定研究報告書";el("answerToggle").hidden=true;el("printSheet").innerHTML=report;el("worksheetModal").showModal();return;}
    if(a==="worksheet-answers"){if(el("answerToggle").hidden)return;if(printKind==="practice-sheet"&&printModel){answers=!answers;el("printSheet").innerHTML=Practice.sheet(printModel,answers);}else if(printKind==="lesson-pack"&&printModel){answers=!answers;el("printSheet").innerHTML=AcademyViews.lessonPackSheet(printModel,answers);}else if(printKind==="mock-sheet"&&printModel){answers=!answers;el("printSheet").innerHTML=MockViews.worksheet(printModel,answers);}else if(printKind==="aptitude-sheet"&&printModel){answers=!answers;el("printSheet").innerHTML=AptitudeViews.worksheet(printModel,answers);}else if(printKind==="simulation-sheet"&&printModel){answers=!answers;el("printSheet").innerHTML=SimulationViews.researchWorksheet(printModel,answers);}else if(printKind==="case-sheet"&&item){answers=!answers;el("printSheet").innerHTML=AcademyViews.worksheet(item,answers);}else return;el("answerToggle").textContent=answers?"教師用解答：表示":"教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed",String(answers));return;}
    if(a==="worksheet-close"){el("worksheetModal").close();return;}
    if(a==="worksheet-print"){if(!printKind)return;document.body?.classList.add("printing");try{window.print();}finally{document.body?.classList.remove("printing");}return;}
    if(!item)return;
    if(mode==="case"&&["map-mode","map-relation","map-slot","map-remove","map-layout","map-free-node","map-free-nudge"].includes(a)){
      const map=state.mapDraft;if(!map)return;let changed=false;
      if(a==="map-layout"){if(!["grid","free"].includes(d.id))return;state.mapLayout=d.id;if(d.id==="free"&&!state.freeMap.saved)state.freeMap=Drafts.normalizeFree(item.case,null,map.slots);state.mapFocus=null;state.mapMessage="";}
      else if(a==="map-free-nudge"){if(!freeActive()||state.mapMode!=="move"||!state.mapFocus)return;const delta={up:[0,-24],down:[0,24],left:[-24,0],right:[24,0]};if(!Object.hasOwn(delta,d.id))return;const p=state.freeMap.positions[state.mapFocus];if(!p)return;freeMoveTo(state.mapFocus,p.x+delta[d.id][0],p.y+delta[d.id][1]);const b=[...document.querySelectorAll('[data-action="map-free-nudge"]')].find(b=>b.dataset.id===d.id);b?.focus({preventScroll:true});return;}
      else if(a==="map-free-node"){if(!freeActive()||!map.slots.includes(d.id))return;const from=state.mapFocus;
        if(state.mapMode==="move"||!from||from===d.id){state.mapFocus=from===d.id?null:d.id;state.mapMessage="";}
        else{changed=Drafts.mapConnect(map,from,d.id,state.mapRelation);state.mapFocus=null;state.mapMessage=changed?"つながりを登録したよ。":"同じつながりがすでにあるよ。";}}
      else if(a==="map-mode"){if(!["connect","move"].includes(d.id))return;state.mapMode=d.id;state.mapFocus=null;state.mapMessage="";}
      else if(a==="map-relation"){if(!Object.hasOwn(Drafts.mapRelations,d.id))return;state.mapRelation=d.id;state.mapMessage="";}
      else if(a==="map-remove"){changed=Drafts.mapRemove(map,d.id,d.to);if(!changed)return;state.mapMessage="つながりを外したよ。";}
      else{const i=Number(d.id);if(!Number.isInteger(i)||i<0||i>=map.slots.length)return;const target=map.slots[i],from=state.mapFocus;
       if(!from){if(!target)return;state.mapFocus=target;state.mapMessage="";}
       else if(from===target){state.mapFocus=null;state.mapMessage="選択を解除したよ。";}
       else if(state.mapMode==="move"){changed=Drafts.mapMove(map,from,i);state.mapFocus=null;state.mapMessage=changed?"カードを移動したよ。":"";}
       else if(target){changed=Drafts.mapConnect(map,from,target,state.mapRelation);state.mapFocus=null;state.mapMessage=changed?"つながりを登録したよ。":"同じつながりがすでにあるよ。";}
       else return;
      }
      if(changed){if(!Drafts.mapSave(storage,item,map))state.mapMessage+=" この端末に保存できませんでした。";else state.mapMessage+=" 保存済み。";}
      sync();const buttons=[...document.querySelectorAll("#boardSummary .evidence-map button[data-action]")];const replacement=buttons.find(b=>b.dataset.action===a&&b.dataset.id===d.id&&b.dataset.to===d.to&&!b.disabled);if(replacement)replacement.focus({preventScroll:true});else el("mapTitle")?.focus?.({preventScroll:true});return;
    }
    if(a==="board-up"||a==="board-down"||a==="board-remove"){const draft=state.boardDraft;const changed=a==="board-remove"?(!state.locked&&state.clues.has(d.id)&&Investigation.choose(state,"clue",d.id)):Drafts.move(draft,state.clues,d.id,a==="board-up"?-1:1);if(changed){if(!Drafts.boardSave(storage,item,draft))notice("推理ボードを保存できませんでした。");sync();const replacement=[...document.querySelectorAll("#boardSummary button[data-action]")].find(b=>b.dataset.action===a&&b.dataset.id===d.id&&!b.disabled);replacement?.focus({preventScroll:true});}return;}
    if(a==="report"){const report=AcademyViews.report(state);if(!report)return;printKind="case-report";printModel=null;answers=false;el("worksheetTitle").textContent="科学捜査報告書";el("answerToggle").hidden=true;el("printSheet").innerHTML=report;el("worksheetModal").showModal();return;}
    if(a==="worksheet"){printKind="case-sheet";printModel=null;answers=false;el("worksheetTitle").textContent="ワークシート";el("answerToggle").hidden=false;el("printSheet").innerHTML=AcademyViews.worksheet(item,false);el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("worksheetModal").showModal();return;}

    if(a==="share"){el("copyStatus").textContent="";el("shareUrl").value=window.location.href.split("#")[0]+Routes.hash(item.id);el("shareModal").showModal();return;}
    if(a==="difficulty"){pick(item.unit.id,item.node.id,Number(d.diff));return;}
    if(a==="hint"){runHints++;Academy.record(academy,item.id,"hint");saveAcademy();el("hintText").textContent=item.case.hint;el("hintModal").showModal();return;}
    if(a==="close-hint"){el("hintModal").close();return;}
    if(a==="next"){const n=catalog.next(item);if(n)openCase(n);else home(true);return;}
    if(a==="retry"){Investigation.retry(state);el("resultArea").innerHTML="";sync();el("submitBtn").focus();return;}
    if(a==="review"){state.revealed=true;runReviewed=true;Academy.record(academy,item.id,"review");saveAcademy();showResult(`<section class="result"><h3 id="resultTitle" tabindex="-1" class="res-ttl">事件の解説</h3>${reviewHTML(item.case)}<button type="button" class="btn-next" data-action="restart">最初から挑戦</button></section>`);return;}
    if(a==="restart"){pick(item.unit.id,item.node.id,item.case.diff);return;}
    if(state.locked)return;
    if(a==="submit")submit();else if(Investigation.choose(state,a,a==="reason"?Number(d.choice):d.choice))sync();
  }
  document.addEventListener("pointerdown",startMapDrag);document.addEventListener("pointermove",moveMapDrag);document.addEventListener("pointerup",e=>finishMapDrag(e));document.addEventListener("pointercancel",e=>finishMapDrag(e,true));
  document.addEventListener("click",handle);
  document.addEventListener("error",e=>{const t=e.target;if(t?.dataset?.fieldImage==="true"){const section=t.closest(".field-art");if(section){section.hidden=true;notice("現場画像を表示できません。下の調査カードから捜査できます。");}}else if(t?.dataset?.artImage==="true"){const figure=t.closest("[data-art-preview]");if(figure)figure.hidden=true;}else if(t?.id==="artModalImage"){t.hidden=true;el("artModalStatus").textContent="画像を表示できませんでした。図鑑の本文は引き続き利用できます。";}},true);
  document.addEventListener("input",e=>{const target=e.target;if(target?.id==="mockNote"&&mode==="mock"&&mockState&&!mockState.submitted){
      if(MockTest.note(mockState,String(target.value))){const saved=MockTest.save(storage,mockState);el("mockNoteStatus").textContent=saved?"記述をこの端末に保存しました。":"記述を保存できませんでした。";const p=MockTest.progress(mockState);el("mockProgress").textContent="回答済み "+p.answered+" / "+p.total+" 問";const panel=el("academyPanel"),confirm=panel.querySelector?.(".mock-confirm");if(confirm)confirm.hidden=true;}return;
    }if(target?.id==="aptNote"&&mode==="aptitude"&&aptitudeState){
      Aptitude.note(aptitudeState,String(target.value));const saved=Aptitude.save(storage,aptitudeState);el("aptNoteStatus").textContent=saved?"記述をこの端末に保存しました。":"記述を保存できませんでした。";
      const panel=el("academyPanel"),button=panel.querySelector?.('[data-action="apt-review"]');if(button)button.disabled=!Aptitude.canReview(aptitudeState);
      const review=panel.querySelector?.(".apt-review");if(review)review.hidden=!aptitudeState.review;el("aptFeedback").textContent="";return;
    }if(target?.id==="collectionSearch"&&mode==="collection"){collectionFilter.query=String(target.value).slice(0,80);collectionResults();return;}if(target?.id!=="boardNote"||!state.current||mode!=="case")return;state.boardDraft.note=String(target.value).slice(0,800);el("boardNoteStatus").textContent=Drafts.boardSave(storage,state.current,state.boardDraft)?"メモをこの端末に保存しました。":"メモを保存できませんでした。";});
  applySettings();if(loaded.warning||collectionLoaded.warning)notice([loaded.warning,collectionLoaded.warning].filter(Boolean).join(" "));score();
  function restoreRoute(){const id=Routes.parse(window.location.hash),item=id&&catalog.get(id);if(item){openCase(item,false);}else{home(false,false);if(window.location.hash)notice("指定された事件が見つかりません。事件一覧から選んでください。");}}
  window.addEventListener("hashchange",restoreRoute);
  window.addEventListener("storage",e=>{if(e.key===null||[ProgressStore.primary,ProgressStore.backup,"scidet_progress_v1","scidet_solved"].includes(e.key)){const latest=ProgressStore.load(storage,keys);for(const id of latest.solved)progress.solved.add(id);score();renderSidebar();if(mode==="home"){progress.lastCase=latest.lastCase||progress.lastCase;el("academyDashboard").innerHTML=AcademyViews.dashboard(stats(),collectionStatus(),Simulations.completed(storage),Field.totalCompleted(storage));renderLearning();const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;}if(latest.issues.length)notice(latest.issues.join(" "));refreshCollection();}});
  window.addEventListener("storage",e=>{if(e.key===Academy.key||e.key===Academy.backup){const latest=Academy.load(storage);academy=Academy.merge(academy,latest.data,latest.data.settings);applySettings();if(mode==="home")el("academyDashboard").innerHTML=AcademyViews.dashboard(stats(),collectionStatus(),Simulations.completed(storage),Field.totalCompleted(storage));else if(mode==="records"||mode==="settings")renderMode();else refreshCollection();}});
  window.addEventListener("storage",e=>{if(e.key===Collection.key||e.key===Collection.backup){favorites=Collection.load(storage).favorites;refreshCollection();}});
  if(progress.issues.length)notice(progress.issues.join(" "));restoreRoute();
})(UNITS,PACKS);
