(function app(UNITS,PACKS){
  const el=id=>document.getElementById(id),esc=Views.esc;
  const catalog=Catalog.create(UNITS,PACKS),keys=new Set(catalog.all().map(x=>x.id)),learningLinks=LearningLinks.create(catalog);
  let learningTheme="matter",finderState={query:"",kind:"all",page:0};
  const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)};
  const progress=ProgressStore.load(storage,keys),state=Investigation.create(catalog.grades.includes(5)?5:catalog.grades[0]);
  const loaded=Academy.load(storage);let academy=loaded.data,mode="home",missionState=null,labState=null,simulationState=null,fieldState=null,runHints=0,runAttempts=0,runReviewed=false,answers=false,worksheetModel=null,crossState=null,crossContext=null,inquiryState=null,inquiryContext=false,guideScope="all",guideFilter={},guideId=null,guideAnswer=null,skillState=null,projecting=false,projectTab="experiment",projectReveal=false;
  const saveAcademy=()=>{const result=Academy.save(storage,academy);academy=result.data;if(!result.ok)notice("捜査記録を保存できませんでした。この画面では学習できます。");return result.ok;};
  const stats=()=>Academy.stats(progress,academy,catalog);
  const collectionStatus=()=>Collection.stats(progress,academy,catalog);
  const collectionLoaded=Collection.load(storage);let favorites=collectionLoaded.favorites,collectionId=null;
  const defaultFilter=()=>({kind:"all",state:"all",category:"all",grade:"all",image:"all",query:""});let collectionFilter=defaultFilter(),simulationFilter={};
  function collectionResults(){const items=Collection.filter(collectionStatus().items,collectionFilter,favorites);el("collectionResultCount").textContent=items.length+"件のカード";el("collectionResults").innerHTML=CollectionViews.cards(items,favorites);}
  function collectionPage(){el("academyPanel").innerHTML=CollectionViews.page(collectionStatus(),collectionFilter);collectionResults();}
  const dashboardMarkup=()=>{const desk=LearningDesk.summarize(storage);return AcademyViews.dashboard(stats(),collectionStatus(),desk.groups[0].done,Field.completed(storage),desk)+learningLinks.finderEntry()+learningLinks.themeEntry();};
  function relatedPanel(kind,id){return learningLinks.panel(kind,id,progress.solved);}
  function guideDetailHTML(g){return SimulationViews.guideDetail(g,guideAnswer,storage)+(g?relatedPanel("guide",g.id):"");}
  function collectionDetail(){const card=collectionStatus().items.find(x=>x.id===collectionId);if(!card){mode="collection";collectionPage();return;}el("academyPanel").innerHTML=CollectionViews.detail(card,favorites)+relatedPanel("card",card.id);}
  function refreshCollection(){if(mode==="collection"){collectionResults();}else if(mode==="collection-detail")collectionDetail();}
  function updateFavorite(id){if(!Collection.get(id))return;if(favorites.has(id))favorites.delete(id);else favorites.add(id);if(!Collection.save(storage,favorites))notice("お気に入りを保存できませんでした。");refreshCollection();const focus=[...document.querySelectorAll('[data-action="collection-favorite"]')].find(b=>b.dataset.id===id);focus?.focus({preventScroll:true});}
  let shellReady=false;
  const applySettings=()=>{for(const [k,cls] of [["contrast","high-contrast"],["large","large-text"],["motion","reduce-motion"]])document.body?.classList.toggle(cls,academy.settings[k]);if(shellReady)HeroMedia.update({home:mode==="home",reducedMotion:academy.settings.motion});};
  function measureHeader(){const height=el("siteHeader")?.offsetHeight;if(height)document.documentElement?.style?.setProperty("--site-header-height",height+"px");}
  function sidebarState(open){state.sidebar=Boolean(open);const sidebar=el("sidebar"),button=el("sidebarToggle");sidebar.classList.toggle("collapsed",!state.sidebar);sidebar.inert=!state.sidebar;button.setAttribute("aria-expanded",String(state.sidebar));button.textContent=state.sidebar?"単元を閉じる":"単元を選ぶ";}
  function syncShell(){
    shellReady=true;
    document.body?.setAttribute?.("data-mode",mode);
    const current=mode==="case"||mode==="home"?"standard":({simulation:"simulations",cross:"missions","cross-list":"missions",inquiry:"simulations","inquiry-list":"simulations",field:"field-list",mission:"missions",lab:"labs","collection-detail":"collection"}[mode]||mode);
    document.querySelectorAll(".site-nav [data-mode], .header-utilities [data-mode]").forEach(button=>{const active=button.dataset.mode===current;button.classList.toggle("active",active);if(active)button.setAttribute("aria-current","page");else button.removeAttribute?.("aria-current");});
    HeroMedia.update({home:mode==="home",reducedMotion:academy.settings.motion});measureHeader();
  }
  let moonViewer=null,moonToken=0,moonState=null;
  function updateMoon3d(){
    const s=moonState;if(!s)return;const angle=s.params.moonAngle,values=Simulations.compute(s.model,s.params);
    const direction=SimulationViews.moonSunDirection(angle);
    el("moon3dDirection").innerHTML=direction;
    el("moon3dFallback").innerHTML='<div><h4>地球から見える月（2D）</h4><div class="moon-earth-view"><svg viewBox="0 0 100 100" aria-hidden="true">'+SimulationViews.moonPhaseDisc(angle)+'</svg>'+direction+'</div></div><div><p>月の位置：'+angle+'°</p><p>見え方：'+esc(values[0])+'</p><p>明るく見える面積：約 '+esc(values[1])+'%</p><p>太陽との離角：'+esc(values[2])+'°</p></div>';
    for(const b of el("moon3dAngles").querySelectorAll?.("button")||[])b.setAttribute("aria-pressed",String(Number(b.dataset.id)===angle));
    moonViewer?.setAngle(angle);
  }
  function finishMoon3d(){
    if(!moonState)return;moonToken++;moonViewer?.dispose();moonViewer=null;const s=moonState;moonState=null;
    if(mode==="simulation"&&simulationState===s)renderMode();
  }
  async function openMoon3d(){
    const modal=el("moon3dModal"),s=simulationState;
    if(mode!=="simulation"||s?.model.id!=="sim-moon-phase"||modal.open)return;
    moonState=s;const token=++moonToken,host=el("moon3dViewport"),controls=el("moon3dCamera"),status=el("moon3dStatus");
    host.hidden=true;controls.hidden=true;status.textContent="3Dを準備中。下の2D図と数値でも学べます。";
    el("moon3dAngles").innerHTML=s.model.params[0][3].map(x=>'<button type="button" class="home-btn" data-action="moon3d-angle" data-id="'+x+'" aria-pressed="'+(x===s.params.moonAngle)+'">'+x+'°</button>').join("");
    updateMoon3d();modal.showModal();el("moon3dTitle")?.focus();
    const fallback=()=>{if(token!==moonToken)return;moonViewer?.dispose();moonViewer=null;host.hidden=true;controls.hidden=true;status.textContent="3D表示が利用できません。2D図と数値で同じ観察を続けよう。";};
    try{const mod=await import("./assets/3d/moon-view-v1.mjs");if(token!==moonToken||!modal.open)return;host.hidden=false;moonViewer=mod.mount(host,{angle:s.params.moonAngle,onError:fallback});controls.hidden=false;status.textContent="3D表示中。太陽は黄色、地球は青、月は灰色。宇宙から見た矢印は光が進む向き、地球から見た矢印は太陽のある方向です。";}catch{fallback();}
  }
  el("moon3dModal")?.addEventListener?.("close",finishMoon3d);
  let pendulumRun=null;
  function clearPendulum(){if(!pendulumRun)return;const run=pendulumRun;pendulumRun=null;if(run.frame!==null)window.cancelAnimationFrame?.(run.frame);if(run.nodes.measure)run.nodes.measure.disabled=false;}
  function pendulumNodes(){return {rod:el("pendulumRod"),count:el("pendulumCount"),time:el("pendulumTime"),progress:el("pendulumProgress"),status:el("pendulumStatus"),measure:el("simMeasure")};}
  function paintPendulum(nodes,sample){const quiet=academy.settings.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;nodes.rod.style.transform="rotate("+(quiet?0:sample.angle)+"deg)";nodes.count.textContent=String(sample.count);nodes.time.textContent=sample.time.toFixed(2);nodes.progress.value=sample.count;}
  function stopPendulum(message="実験を中止しました。もう一度スタートできるよ。"){clearPendulum();if(mode!=="simulation"||simulationState?.model.id!=="sim-pendulum")return;const nodes=pendulumNodes();if(!Object.values(nodes).every(Boolean))return;paintPendulum(nodes,Simulations.pendulumSample(simulationState.params,0));nodes.status.textContent=message;}
  function startPendulum(){if(mode!=="simulation"||simulationState?.model.id!=="sim-pendulum")return;clearPendulum();const nodes=pendulumNodes();if(!Object.values(nodes).every(Boolean))return;if(typeof window.requestAnimationFrame!=="function"){nodes.status.textContent="このブラウザでは動きを再生できません。計算値を使って調べよう。";return;}if(document.hidden){nodes.status.textContent="画面を表示してからスタートしよう。";return;}const run={nodes,state:simulationState,params:{...simulationState.params},start:null,frame:null};pendulumRun=run;paintPendulum(nodes,Simulations.pendulumSample(run.params,0));nodes.status.textContent="実験中：10往復するまで観察しよう。";nodes.measure.disabled=true;
    function tick(now){if(pendulumRun!==run)return;if(mode!=="simulation"||simulationState!==run.state||el("pendulumRod")!==nodes.rod){clearPendulum();return;}if(document.hidden){stopPendulum("画面が非表示になったため実験を中止しました。");return;}if(run.start===null)run.start=now;const sample=Simulations.pendulumSample(run.params,Math.max(0,(now-run.start)/1000));paintPendulum(nodes,sample);if(sample.done){run.frame=null;clearPendulum();nodes.status.textContent="10往復完了！ この条件を記録して比べよう。";}else run.frame=window.requestAnimationFrame(tick);}
    run.frame=window.requestAnimationFrame(tick);
  }
  let leverDrag=null;
  function clearLeverDrag(){if(!leverDrag)return;const run=leverDrag;leverDrag=null;run.ghost.hidden=true;run.preview.textContent="おもりを横にドラッグするか、距離を押そう。";}
  function leverPointerDown(e){if(mode!=="simulation"||simulationState?.model.id!=="sim-lever"||e.button!==0||e.isPrimary===false||leverDrag)return;const weight=e.target?.closest?.('[data-lever-drag="true"]'),axis=el("leverAxis"),ghost=el("leverGhost"),preview=el("leverPreview");if(!weight||!axis||!ghost||!preview)return;const rect=axis.getBoundingClientRect();if(rect.width<=0)return;const offset=e.clientX-(rect.left+rect.width*Simulations.leverPosition(simulationState.params.distance)/100);leverDrag={id:e.pointerId,state:simulationState,axis,ghost,preview,offset,startX:e.clientX,distance:simulationState.params.distance};e.preventDefault();try{weight.setPointerCapture?.(e.pointerId);}catch{}}
  function leverPointerMove(e){const run=leverDrag;if(!run||e.pointerId!==run.id)return;if(mode!=="simulation"||simulationState!==run.state||el("leverAxis")!==run.axis){clearLeverDrag();return;}const rect=run.axis.getBoundingClientRect(),distance=Simulations.leverSnap(e.clientX-run.offset,rect.left,rect.width);if(distance===null)return;run.distance=distance;run.ghost.hidden=false;run.ghost.style.left=Simulations.leverPosition(distance)+"%";run.preview.textContent="ここに移動： "+distance+"cm";if(e.cancelable)e.preventDefault();}
  function leverPointerEnd(e,commit){const run=leverDrag;if(!run||e.pointerId!==run.id)return;if(commit&&Math.abs(e.clientX-run.startX)>=4)leverPointerMove(e);const distance=run.distance,valid=mode==="simulation"&&simulationState===run.state&&el("leverAxis")===run.axis;clearLeverDrag();if(!commit||!valid||distance===simulationState.params.distance)return;if(Simulations.choose(simulationState,"distance",distance)){if(!Simulations.save(storage,simulationState))notice("研究記録を保存できませんでした。");renderMode();const button=[...el("academyPanel").querySelectorAll?.('[data-action="sim-param"]')||[]].find(x=>x.dataset.id==="distance-"+distance);button?.focus({preventScroll:true});}}
  let compressionDrag=null;
  function paintCompression(p){const x=Simulations.compressionRaw(p);if(!x)return;const fmt=n=>String(Number(n.toFixed(2)));
    for(const [id,vol] of [["air",x.air],["water",x.water]]){const fill=el(id+"Fill"),piston=el(id+"Piston"),reading=el(id+"Volume"),loss=el(id+"Loss");if(!fill||!piston||!reading||!loss)return;fill.style.height=vol/40*100+"%";piston.style.bottom=vol/40*100+"%";reading.textContent=(id==="water"?"約"+p.volume:fmt(vol))+" mL";loss.textContent=p.pressure===1?"変化なし":id==="water"?"ほぼ変わらない":fmt(x.airLoss)+" mL 減った";}
    const label=el("compressionPressure"),detail=el("compressionDetail"),result=el("compressionResult");if(label)label.textContent="同じ力で比較："+Simulations.pressureLabel(p.pressure);if(detail)detail.textContent="空気："+fmt(x.air)+" mL ／ 水："+x.water.toFixed(4)+" mL（水の減少量："+x.waterLoss.toFixed(4)+" mL）";if(result)result.textContent=p.pressure===1?"押していない状態を記録しよう。":"空気は縮んだ。水はほとんど縮まない。";
  }
  function clearCompressionDrag(){if(!compressionDrag)return;const run=compressionDrag;compressionDrag=null;run.measure.disabled=false;if(mode==="simulation"&&simulationState===run.state&&el("airBarrel")===run.barrel){paintCompression(run.params);run.hint.textContent="空気側の押し棒を上下にドラッグするか、下のボタンを押そう。";}}
  function compressionPointerDown(e){if(mode!=="simulation"||simulationState?.model.id!=="sim-compression"||e.button!==0||e.isPrimary===false||compressionDrag)return;const handle=e.target?.closest?.('[data-compression-drag="true"]'),barrel=el("airBarrel"),hint=el("compressionHint"),measure=el("simMeasure");if(!handle||!barrel||!hint||!measure)return;const height=barrel.getBoundingClientRect().height;if(!(height>0)||!Number.isFinite(e.clientY))return;compressionDrag={id:e.pointerId,state:simulationState,params:{...simulationState.params},pressure:simulationState.params.pressure,startY:e.clientY,height,barrel,hint,measure};measure.disabled=true;hint.textContent="上下に動かして、両方の体積を比べよう。";e.preventDefault();try{handle.setPointerCapture?.(e.pointerId);}catch{}}
  function compressionPointerMove(e){const run=compressionDrag;if(!run||e.pointerId!==run.id)return;if(mode!=="simulation"||simulationState!==run.state||el("airBarrel")!==run.barrel){clearCompressionDrag();return;}const pressure=Simulations.compressionSnap(run.params,e.clientY-run.startY,run.height);if(pressure===null||pressure===run.pressure)return;run.pressure=pressure;paintCompression({...run.params,pressure});run.hint.textContent="移動先："+Simulations.pressureLabel(pressure)+"。指を離すと確定。";if(e.cancelable)e.preventDefault();}
  function compressionPointerEnd(e,commit){const run=compressionDrag;if(!run||e.pointerId!==run.id)return;if(commit&&Math.abs(e.clientY-run.startY)>=4)compressionPointerMove(e);const pressure=run.pressure,valid=mode==="simulation"&&simulationState===run.state&&el("airBarrel")===run.barrel;clearCompressionDrag();if(!commit||!valid||pressure===simulationState.params.pressure)return;if(Simulations.choose(simulationState,"pressure",pressure)){if(!Simulations.save(storage,simulationState))notice("研究記録を保存できませんでした。");renderMode();const button=[...el("academyPanel").querySelectorAll?.('[data-action="sim-param"]')||[]].find(x=>x.dataset.id==="pressure-"+pressure);button?.focus({preventScroll:true});}}
  function clearProjection(){projecting=false;projectTab="experiment";projectReveal=false;document.body?.classList.toggle("lab-projection",false);}
  // Presentation only: explicit action, no timer or persisted state. A render removes the class.
  function playSolutionMotion(){
    if(academy.settings.motion||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const node=el("academyPanel").querySelector?.(".solution-model, .recovery-experiment");
    if(!node)return;node.classList.remove("solution-motion-active");void node.offsetWidth;node.classList.add("solution-motion-active");
  }
  function renderMode(focus=false){document.body?.classList.toggle("lab-projection",mode==="simulation"&&projecting);clearCompressionDrag();clearLeverDrag();clearPendulum();const panel=el("academyPanel"),active=document.activeElement,previous=active?.dataset?{action:active.dataset.action,id:active.dataset.id}:null;
    if(mode==="missions"||mode==="labs")panel.innerHTML=AcademyViews.list(mode,academy,Drafts.labels(storage,mode));
    else if(mode==="mission")panel.innerHTML=AcademyViews.mission(missionState);
    else if(mode==="cross-list")panel.innerHTML=CrossViews.list(storage);
    else if(mode==="cross"&&crossState)panel.innerHTML=CrossViews.view(crossState,storage)+relatedPanel("cross",crossState.mission.id);
    else if(mode==="inquiry-list")panel.innerHTML=InquiryViews.list(storage);
    else if(mode==="inquiry"&&inquiryState)panel.innerHTML=InquiryViews.view(inquiryState,storage);
    else if(mode==="lab")panel.innerHTML=AcademyViews.lab(labState);
    else if(mode==="records")panel.innerHTML=AcademyViews.records(stats(),academy,catalog,progress,LearningDesk.summarize(storage));
    else if(mode==="teacher")panel.innerHTML=AcademyViews.teacher(catalog,state.grade);
    else if(mode==="materials")panel.innerHTML=MaterialOffers.view();
    else if(mode==="learning-map")panel.innerHTML=learningLinks.themeView(learningTheme,progress.solved);
    else if(mode==="finder")panel.innerHTML=learningLinks.finderView(finderState);
    else if(mode==="settings")panel.innerHTML=AcademyViews.settings(academy);
    else if(mode==="collection")collectionPage();
    else if(mode==="collection-detail")collectionDetail();
    else if(mode==="simulations")panel.innerHTML=SimulationViews.list(storage,simulationFilter);
    else if(mode==="simulation"&&simulationState){const current=panel.querySelector?.(".sim-workbench");if(!focus&&!projecting&&current?.dataset.simModel===simulationState.model.id&&!current.classList?.contains?.("projected-workbench")){simulationState.uiOpen=Object.fromEntries([...current.querySelectorAll("details[data-sim-disclosure]")].map(d=>[d.dataset.simDisclosure,d.open]));}panel.innerHTML=SimulationViews.view(simulationState,crossContext,inquiryContext,projecting?{tab:projectTab,reveal:projectReveal}:null)+(!projecting&&!crossContext&&!inquiryContext?relatedPanel("sim",simulationState.model.id):"");}
    else if(mode==="field-list")panel.innerHTML=FieldViews.list(storage);
    else if(mode==="field"&&fieldState)panel.innerHTML=FieldViews.view(fieldState);
    if(focus){el("academyTitle")?.focus({preventScroll:true});el("mainContent").scrollTop=0;window.scrollTo?.(0,0);}else if(previous?.action&&panel.querySelectorAll){const next=[...panel.querySelectorAll("button[data-action]")].find(b=>b.dataset.action===previous.action&&b.dataset.id===previous.id&&!b.disabled);if(next)next.focus({preventScroll:true});else el("academyTitle")?.focus({preventScroll:true});}
  }
  function openMode(next){
    if(next==="standard"){home();el("standardTitle").focus({preventScroll:true});el("standardTitle").scrollIntoView({block:"start"});return;}
    if(!["missions","labs","mission","lab","records","teacher","materials","learning-map","finder","settings","collection","collection-detail","simulations","simulation","field-list","field","cross-list","cross","inquiry-list","inquiry"].includes(next))return;
    Investigation.clear(state);if(next!=="simulation"){clearProjection();crossContext=null;inquiryContext=false;}if(next==="simulation"&&simulationState)routeSimulation(simulationState.model.id);else if(next==="cross"&&crossState)routeCross(crossState.mission.id);else if(next==="inquiry"&&inquiryState)routeInquiry(inquiryState.model.id);else route(null);mode=next;el("welcomeScreen").hidden=true;el("caseScreen").hidden=true;el("academyPanel").hidden=false;syncShell();renderGrade();renderSidebar();renderMode(true);
  }
  const notice=msg=>{el("storageNotice").textContent=msg;el("storageNotice").hidden=!msg;};
  const score=()=>{el("scoreNum").textContent=progress.solved.size;};

  function renderSidebar(){el("sidebar").innerHTML=`<div class="sidebar-grade-picker"><h2>学年を選び直す</h2><p>学年を変えると、その学年の事件一覧へ移動します。</p><div class="grade-tabs" id="sidebarGradeTabs" aria-label="単元メニューの学年">${Views.gradeTabs(PACKS,state.grade)}</div></div>`+Views.sidebar(UNITS,state,progress);}
  function renderGrade(){const markup=Views.gradeTabs(PACKS,state.grade);el("gradeTabs").innerHTML=markup;const local=el("standardGradeTabs");if(local)local.innerHTML=markup;}
  function persist(lastCase){const result=ProgressStore.save(storage,progress.solved,lastCase);if(!result.saved)notice(result.locked?"新しい版の記録を保護するため保存しません。":"記録を保存できませんでした。この画面では学習できます。");else if(!result.backedUp)notice("記録は保存しましたが、予備の保存に失敗しました。");}
  function route(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+(id?Routes.hash(id):""));}catch{}}
  function routeSimulation(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+Routes.simulationHash(id));}catch{}}
  function routeCross(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+Routes.crossHash(id));}catch{}}
  function routeInquiry(id){try{window.history.replaceState(null,"",window.location.href.split("#")[0]+Routes.inquiryHash(id));}catch{}}
  function home(focus=false,writeRoute=true){clearProjection();crossContext=null;inquiryContext=false;clearCompressionDrag();clearLeverDrag();clearPendulum();
    Investigation.clear(state);mode="home";if(writeRoute)route(null);el("academyPanel").hidden=true;el("academyPanel").innerHTML="";el("academyDashboard").innerHTML=dashboardMarkup();
    el("welcomeScreen").hidden=false;el("caseScreen").hidden=true;el("caseScreen").innerHTML="";
    el("unitCards").innerHTML=Views.unitCards(UNITS,state,progress);
    const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;
    renderGrade();renderSidebar();syncShell();if(focus){el("homeTitle").focus({preventScroll:true});window.scrollTo?.(0,0);}
  }
  function openCase(item,writeRoute=true){crossContext=null;inquiryContext=false;clearCompressionDrag();clearLeverDrag();clearPendulum();
    if(!item||item.access!=="free")return;
    clearProjection();Investigation.start(state,item);state.boardDraft=Drafts.board(storage,item);state.mapDraft=Drafts.mapLoad(storage,item);state.mapMode="connect";state.mapRelation="compare";state.mapFocus=null;state.mapMessage="";mode="case";el("academyPanel").hidden=true;runHints=0;runAttempts=0;runReviewed=false;progress.lastCase=item.id;persist(item.id);if(writeRoute)route(item.id);
    el("welcomeScreen").hidden=true;el("caseScreen").hidden=false;renderGrade();renderCase();renderSidebar();sidebarState(window.innerWidth>768);syncShell();
    el("caseTitle").focus({preventScroll:true});el("mainContent").scrollTop=0;window.scrollTo?.(0,0);
  }
  function pick(unit,node,diff=1){openCase(catalog.pick(state.grade,unit,node,diff));}
  function renderCase(){el("caseScreen").innerHTML=Views.casePage(state,progress)+relatedPanel("case",state.current.id);sync();}
  function sync(){
    if(!state.current)return;
    document.querySelectorAll("#caseScreen [data-choice]").forEach(btn=>{
      const a=btn.dataset.action,v=btn.dataset.choice;
      const selected=a==="clue"?state.clues.has(v):a==="hyp"?state.hypothesis===v:state.reasoning===Number(v);
      btn.classList.toggle("sel",selected);btn.setAttribute("aria-pressed",String(selected));btn.disabled=state.locked;
    });
    const ready=Investigation.ready(state);
    el("selectionStatus").textContent=`証拠 ${state.clues.size}枚・結論 ${state.hypothesis!==null?"選択済み":"未選択"}・根拠 ${state.reasoning!==null?"選択済み":"未選択"}`;
    el("submitBtn").disabled=state.locked||!ready;el("boardSummary").innerHTML=AcademyViews.board(state);
  }
  function showResult(html){el("resultArea").innerHTML=html;el("resultTitle").focus({preventScroll:true});el("resultArea").scrollIntoView({block:"nearest"});}
  function reviewHTML(c){return `<div class="res-exp">${esc(c.explanation)}</div><div class="res-logic"><strong>正しい推理の流れ</strong><p>${esc(c.logic).replace(/\n/g,"<br>")}</p></div>`;}
  function submit(){
    if(state.locked||el("submitBtn").disabled)return;
    const item=state.current,c=item.case,r=Investigation.submit(state);if(!r)return;runAttempts++;const prior=academy.records[item.id];const independent=r.ok&&!progress.solved.has(item.id)&&runAttempts===1&&runHints===0&&!runReviewed&&!prior?.attempts&&!prior?.hints&&!prior?.reviewed;Academy.record(academy,item.id,r.ok?"attempt":"wrong",independent);saveAcademy();sync();
    if(r.ok){
      const newlyCollected=!catalog.all().some(x=>x.unit.id===item.unit.id&&progress.solved.has(x.id));
      if(!progress.solved.has(item.id)){progress.solved.add(item.id);persist(item.id);score();renderSidebar();}
      showResult(`<section class="result ok"><h3 id="resultTitle" tabindex="-1" class="res-ttl">事件解決！</h3>${reviewHTML(c)}<div class="report-callout"><div><strong>科学捜査報告書ができたよ！</strong><p>選んだ証拠・根拠・結論・考察を1枚の報告書にまとめよう。</p></div><button type="button" class="home-btn" data-action="report">報告書をひらく</button></div><div class="collection-unlock"><strong>${newlyCollected?"科学知識カードを収集したよ！":"関連する図鑑カード"}</strong><button type="button" class="home-btn" data-action="collection-open" data-id="knowledge-${esc(item.unit.id)}">図鑑で見る</button></div><div class="btn-row"><button type="button" class="btn-next" data-action="next">${catalog.next(item)?"次の事件へ":"事件一覧へ"}</button><button type="button" class="btn-hint" data-action="home">事件一覧</button></div></section>`);
    }else{
      const messages=[r.missing.length?"結論を支えるために、まだ必要な証拠があるよ。":"",r.extra.length?"今回の結論には必要ない証拠が含まれているよ。":"",!r.hypothesis?"選んだ結論と証拠の関係を見直そう。":"",!r.reasoning?"証拠から結論へ、理由のつなぎ方を見直そう。":""].filter(Boolean);
      showResult(`<section class="result ng"><h3 id="resultTitle" tabindex="-1" class="res-ttl">推理をもう一度見直そう</h3><div class="res-exp">${messages.map(m=>`<p>${esc(m)}</p>`).join("")}</div><div class="btn-row"><button type="button" class="btn-next" data-action="retry">選び直す</button><button type="button" class="btn-hint" data-action="hint">ヒント</button><button type="button" class="btn-hint" data-action="review">解説を見る</button></div></section>`);
    }
  }
  function selectGrade(g,fromStandard=false){if(!UNITS[g])return;state.grade=g;document.querySelectorAll("[data-action=grade]").forEach(b=>{const active=Number(b.dataset.grade)===g;b.classList.toggle("on",active);b.setAttribute("aria-pressed",String(active));});if(mode==="teacher"){renderGrade();renderMode();measureHeader();return;}home(false);if(fromStandard)el("standardGradeTabs")?.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true});else{el("standardTitle").focus({preventScroll:true});el("standardTitle").scrollIntoView({block:"start"});}}
  function setArtZoom(mode){const img=el("artModalImage"),viewport=el("artViewport");if(!["fit","100","150","200"].includes(mode))return;img.style?.setProperty("--art-width",mode==="fit"?"100%":Math.round(img.width*Number(mode)/100)+"px");img.dataset&&(img.dataset.zoom=mode);if(viewport){viewport.scrollTop=0;viewport.scrollLeft=0;}for(const b of document.querySelectorAll('[data-action="art-zoom"]'))b.setAttribute("aria-pressed",String(b.dataset.id===mode));}
  function handle(e){
    const skip=e.target.closest?.("a.skip-link");if(skip?.getAttribute?.("href")==="#mainContent"){e.preventDefault?.();el("mainContent").focus({preventScroll:true});el("mainContent").scrollIntoView({block:"start"});return;}
    const btn=e.target.closest("button[data-action]");if(!btn||btn.disabled)return;
    const d=btn.dataset,a=d.action,item=state.current;
    if(a==="moon-guide"){if(mode!=="simulation"||simulationState?.model.id!=="sim-moon-phase"||!/^(90|180|270)$/.test(d.id))return;const s=simulationState;Simulations.choose(s,"moonAngle",Number(d.id));if(!Simulations.save(storage,s))notice(s.storageIssue||"研究記録を保存できませんでした。この画面では学習を続けられます。");renderMode();el("academyPanel").querySelector?.('button[data-action="moon-guide"][data-id="'+d.id+'"]')?.focus({preventScroll:true});return;}
    if(a==="moon3d-open"){openMoon3d();return;}
    if(a==="moon3d-close"){const m=el("moon3dModal");if(m.open){m.close();finishMoon3d();}return;}
    if(a==="moon3d-angle"){if(el("moon3dModal").open&&moonState===simulationState&&/^(0|45|90|135|180|225|270|315)$/.test(d.id)){Simulations.choose(moonState,"moonAngle",Number(d.id));updateMoon3d();}return;}
    if(a==="moon3d-camera"){if(el("moon3dModal").open&&moonViewer)moonViewer.action(d.id);return;}
    if(a==="finder-kind"||a==="finder-page"||a==="finder-reset"){
      if(mode!=="finder")return;
      if(a==="finder-kind"){const r=learningLinks.search(finderState.query,d.id,0);if(r.kind!==d.id)return;finderState={...finderState,kind:d.id,page:0};}
      else if(a==="finder-page"){if(!["prev","next"].includes(d.id))return;const r=learningLinks.search(finderState.query,finderState.kind,finderState.page+(d.id==="next"?1:-1));finderState.page=r.page;}
      else{finderState={query:"",kind:"all",page:0};renderMode();el("finderSearch")?.focus();return;}
      renderMode();return;
    }
    if(a==="learning-theme"){if(mode==="learning-map"&&learningLinks.themes().some(t=>t.id===d.id)){learningTheme=d.id;renderMode();}return;}
    if(a==="learn-link"){
      const modal=el("instrumentGuideModal");
      if(projecting||(modal.open&&skillState)||el("worksheetModal").open||el("shareModal").open)return;
      const target=learningLinks.resolve(d.kind,d.id);if(!target)return;
      if(target.kind==="guide"){guideScope="all";guideFilter={};guideId=target.id;guideAnswer=null;skillState=null;el("instrumentGuideBody").innerHTML=guideDetailHTML(SimulationViews.guideGet(guideId));if(!modal.open)modal.showModal();el("guideDetailTitle")?.focus();return;}
      if(modal.open){modal.close();guideId=null;guideAnswer=null;skillState=null;}
      if(target.kind==="case"){if(mode!=="case"||state.current?.id!==target.id)openCase(catalog.get(target.id));return;}
      if(target.kind==="card"){if(mode!=="collection-detail"||collectionId!==target.id){collectionId=target.id;openMode("collection-detail");}return;}
      if(target.kind==="sim"){if(mode==="simulation"&&simulationState?.model.id===target.id)return;const next=Simulations.load(storage,target.id);if(!next)return;clearProjection();crossContext=null;inquiryContext=false;simulationState=next;openMode("simulation");return;}
      if(target.kind==="cross"){if(mode==="cross"&&crossState?.mission.id===target.id)return;const next=CrossMissions.load(storage,target.id);if(next){crossState=next;openMode("cross");}return;}
      return;
    }
    if(a==="tool-guide-open"){if(el("instrumentGuideModal").open)return;const scope=SimulationViews.guideScope(d.id),requested=d.guide;if(requested&&(scope!==d.id||scope==="all"||!SimulationViews.guideItems(scope).some(g=>g.id===requested)))return;guideScope=scope;guideFilter={};guideId=requested||null;guideAnswer=null;skillState=null;const g=SimulationViews.guideGet(guideId);el("instrumentGuideBody").innerHTML=g?guideDetailHTML(g):SimulationViews.guideList(guideScope,storage,guideFilter);el("instrumentGuideModal").showModal();if(g)el("guideDetailTitle")?.focus();return;}
    if(["tool-skill-start","tool-skill-action","tool-skill-back","tool-skill-level"].includes(a)){if(!el("instrumentGuideModal").open)return;if(a==="tool-skill-start"){if(d.id!==guideId)return;skillState=SimulationViews.skillResume(storage,d.id);if(!skillState)return;}else if(a==="tool-skill-back"){if(!skillState)return;skillState=null;el("instrumentGuideBody").innerHTML=guideDetailHTML(SimulationViews.guideGet(guideId));el("guideDetailTitle")?.focus();return;}else if(a==="tool-skill-level"){if(!skillState||!/^\d+$/.test(String(d.id)))return;const level=Number(d.id),p=SimulationViews.skillProgress(storage,skillState.id);if(level>=p.total)return;skillState=SimulationViews.skillCreate(skillState.id,level);}else{if(!skillState)return;const wasDone=skillState.done;if(!SimulationViews.skillAction(skillState,d.id,String(d.value??"")))return;skillState.saveMessage="";if(!wasDone&&skillState.done){const result=SimulationViews.skillRecord(storage,skillState);skillState.saveMessage=result.message;}}el("instrumentGuideBody").innerHTML=SimulationViews.skillView(skillState,storage);if(a==="tool-skill-action"){const controls=el("instrumentGuideBody").querySelectorAll?.('button[data-action="tool-skill-action"]');const next=controls&&[...controls].find(b=>b.dataset.id===d.id&&b.dataset.value===String(d.value??"")&&!b.disabled);if(next)next.focus();else el("guideDetailTitle")?.focus();}else el("guideDetailTitle")?.focus();return;}
    if(["tool-guide-filter","tool-guide-filter-reset"].includes(a)){if(!el("instrumentGuideModal").open||guideId||skillState)return;if(a==="tool-guide-filter-reset")guideFilter={};else if(d.filter==="category"&&["all",...SimulationViews.guideCategories(guideScope)].includes(d.id))guideFilter={...guideFilter,category:d.id};else if(d.filter==="state"&&["all","practice","unfinished","complete","image"].includes(d.id))guideFilter={...guideFilter,state:d.id};else return;el("instrumentGuideBody").innerHTML=SimulationViews.guideList(guideScope,storage,guideFilter);const buttons=el("instrumentGuideBody").querySelectorAll?.('button[data-action="tool-guide-filter"]');const focus=buttons&&[...buttons].find(b=>b.dataset.filter===d.filter&&b.dataset.id===d.id);if(focus)focus.focus();else el("instrumentGuideSearch")?.focus();return;}
    if(a==="tool-guide-experiment"){if(!el("instrumentGuideModal").open||skillState||!guideId||!SimulationViews.guideRelated(guideId).some(m=>m.id===d.id))return;const same=mode==="simulation"&&simulationState?.model.id===d.id,loaded=same?simulationState:Simulations.load(storage,d.id);if(!loaded)return;el("instrumentGuideModal").close();guideId=null;guideAnswer=null;skillState=null;if(same)return;clearProjection();crossContext=null;inquiryContext=false;simulationState=loaded;openMode("simulation");return;}
    if(["tool-guide-all","tool-guide-list","tool-guide-detail","tool-guide-answer","tool-guide-close"].includes(a)){if(!el("instrumentGuideModal").open)return;if(a==="tool-guide-close"){el("instrumentGuideModal").close();guideId=null;guideAnswer=null;skillState=null;return;}if(skillState)return;if(a==="tool-guide-all"){guideScope="all";guideFilter={};guideId=null;guideAnswer=null;}else if(a==="tool-guide-list"){guideId=null;guideAnswer=null;}else if(a==="tool-guide-detail"){if(!SimulationViews.guideFilter(guideScope,guideFilter,storage).some(g=>g.id===d.id))return;guideId=d.id;guideAnswer=null;}else if(a==="tool-guide-answer"){const g=SimulationViews.guideGet(guideId),i=Number(d.id);if(!g||!["0","1","2"].includes(String(d.id))||i>=g.options.length)return;guideAnswer=i;}const g=SimulationViews.guideGet(guideId);el("instrumentGuideBody").innerHTML=g?guideDetailHTML(g):SimulationViews.guideList(guideScope,storage,guideFilter);if(a==="tool-guide-answer"){el("instrumentGuideBody").querySelector?.('button[data-action="tool-guide-answer"][aria-pressed="true"]')?.focus();}else if(g)el("guideDetailTitle")?.focus();else el("instrumentGuideTitle")?.focus();return;}
    if(a==="hero-toggle"){HeroMedia.toggle();return;}
    if(a==="grade"){selectGrade(Number(d.grade),Boolean(btn.closest?.("#standardGradeTabs")));return;}
    if(a==="home"){home(true);return;}
    if(a==="mode"){openMode(d.mode);return;}
    if(a==="inquiry-hub"){openMode("inquiry-list");return;}
    if(a==="inquiry-open"){const s=Inquiry.load(storage,d.id);if(s){inquiryState=s;openMode("inquiry");}return;}
    if(a==="inquiry-plan-action"){if(mode==="inquiry"&&inquiryState&&Inquiry.planAction(inquiryState,d.slot,d.id,d.slot==="axis"?null:Number(d.value))){Inquiry.savePlan(storage,inquiryState);renderMode();}return;}
    if(a==="inquiry-plan-launch"){if(mode==="inquiry"&&inquiryState&&!inquiryState.locked&&!inquiryState.planLocked&&d.id===inquiryState.model.id){const params=Inquiry.planConditions(inquiryState,d.slot),s=params&&Simulations.load(storage,d.id);if(s&&Simulations.applyPreset(s,params)){simulationState=s;crossContext=null;inquiryContext=true;openMode("simulation");}}return;}
    if(a==="inquiry-experiment"){if(mode==="inquiry"&&inquiryState&&d.id===inquiryState.model.id){const s=Simulations.load(storage,d.id);if(s){simulationState=s;crossContext=null;inquiryContext=true;openMode("simulation");}}return;}
    if(a==="inquiry-return"){if(mode==="simulation"&&inquiryContext&&inquiryState&&d.id===inquiryState.model.id)openMode("inquiry");return;}
    if(a==="inquiry-print"){if(mode==="inquiry"&&inquiryState){answers=false;worksheetModel=null;el("worksheetTitle").textContent="自由探究報告書";el("answerToggle").hidden=true;el("printSheet").innerHTML=InquiryViews.report(inquiryState);el("worksheetModal").showModal();}return;}
    if(["inquiry-add","inquiry-remove","inquiry-select-a","inquiry-select-b","inquiry-finish","inquiry-page"].includes(a)){if(mode==="inquiry"&&inquiryState){const s=inquiryState;if(a==="inquiry-page"){if(["prev","next"].includes(d.id)){const max=Math.max(0,Math.ceil(Inquiry.source(storage,s).length/6)-1);s.page=Math.max(0,Math.min(max,s.page+(d.id==="next"?1:-1)));renderMode();}return;}const changed=a==="inquiry-add"?Inquiry.add(s,storage,d.id):a==="inquiry-remove"?Inquiry.remove(s,d.id):a==="inquiry-select-a"?Inquiry.select(s,"a",d.id):a==="inquiry-select-b"?Inquiry.select(s,"b",d.id):Inquiry.finish(s);if(changed&&!Inquiry.save(storage,s))notice(s.message);renderMode();}return;}
    if(a==="sim-hint"){if(mode==="simulation"&&simulationState&&!projecting&&SimulationViews.hintAction(simulationState,d.id)){const panel=el("simHintPanel");if(panel){panel.innerHTML=SimulationViews.hintContent(simulationState);const controls=[...panel.querySelectorAll?.('button[data-action="sim-hint"]')||[]];(controls.find(b=>b.dataset.id===d.id&&!b.disabled)||controls.find(b=>!b.disabled))?.focus({preventScroll:true});}}return;}
    if(a==="cross-hint"){if(mode==="cross"&&crossState&&CrossViews.hintAction(crossState,d.id,d.hint)){const panel=el("crossHint-"+d.id);if(panel){panel.innerHTML=CrossViews.hintContent(crossState,storage,d.id);const controls=[...panel.querySelectorAll?.('button[data-action="cross-hint"]')||[]];(controls.find(b=>b.dataset.hint===d.hint&&!b.disabled)||controls.find(b=>!b.disabled))?.focus({preventScroll:true});}}return;}
    if(a==="cross-hub"){openMode("cross-list");return;}
    if(a==="cross-open"){const s=CrossMissions.load(storage,d.id);if(s){crossState=s;openMode("cross");}return;}
    if(a==="cross-preset"){if(mode==="simulation"&&simulationState&&crossContext&&crossContext.stage.model===simulationState.model.id&&["0","1"].includes(d.id)){const p=crossContext.stage.rows[Number(d.id)];if(Simulations.valid(simulationState.model,p)){clearCompressionDrag();clearLeverDrag();clearPendulum();Simulations.applyPreset(simulationState,p);renderMode();}}return;}
    if(a==="sim-replay-record"){if(mode==="simulation"&&simulationState&&/^(0|[1-9][0-9]*)$/.test(d.id||"")){const index=Number(d.id),p=Number.isSafeInteger(index)?simulationState.records[index]:null;if(p&&Simulations.valid(simulationState.model,p)){clearCompressionDrag();clearLeverDrag();clearPendulum();Simulations.applyPreset(simulationState,p);if(projecting){projectTab="experiment";projectReveal=false;}renderMode();el("simMeasure")?.focus({preventScroll:true});}}return;}
    if(a==="cross-return"){if(mode==="simulation"&&crossState&&crossContext&&d.id===crossState.mission.id)openMode("cross");return;}
    if(a==="cross-experiment"){if(mode==="cross"&&crossState){const st=CrossMissions.stage(crossState.mission,d.id),s=st&&Simulations.load(storage,st.model);if(s){simulationState=s;inquiryContext=false;crossContext={mission:crossState.mission,stage:st};openMode("simulation");}}return;}
    if(["cross-collect","cross-infer","cross-finish"].includes(a)){if(mode==="cross"&&crossState){const s=crossState,index=/^(0|[1-9][0-9]*)$/.test(d.index||"")?Number(d.index):-1;const changed=a==="cross-collect"?CrossMissions.collect(s,storage,d.id):a==="cross-infer"?CrossMissions.infer(s,d.id,index):d.id===s.mission.id&&CrossMissions.finish(s,index);if(changed&&!CrossMissions.save(storage,s))notice("総合捜査の記録を保存できませんでした。");renderMode();}return;}
    if(a==="field-open"||a==="field-replay"){fieldState=a==="field-replay"?Field.replay(storage,d.id):Field.load(storage,d.id);if(fieldState){if(a==="field-replay"&&!Field.save(storage,fieldState))notice("途中記録を保存できませんでした。");if(fieldState.mastered&&!academy.missions.includes(d.id)){academy.missions.push(d.id);saveAcademy();}openMode("field");}return;}
    if(mode==="field"&&fieldState&&a==="field-zoom"){fieldState.artZoom=!fieldState.artZoom;renderMode();return;}
    if(mode==="field"&&fieldState&&["field-find","field-select","field-answer","field-loss","field-measure","field-submit","field-next"].includes(a)){
      const s=fieldState,viewport=a==="field-find"?document.querySelector?.(".field-photo-viewport"):null,pos=viewport?{left:viewport.scrollLeft,top:viewport.scrollTop}:null;if(a==="field-find")Field.find(s,d.id);else if(a==="field-select")Field.choose(s,d.id);else if(a==="field-answer")Field.answer(s,d.id);else if(a==="field-loss")Field.selectLoss(s,Number(d.id));else if(a==="field-measure")Field.measure(s);else if(a==="field-submit")Field.submit(s);else if(a==="field-next"){if(Field.advance(s)&&s.done&&!academy.missions.includes(s.mission.id)){academy.missions.push(s.mission.id);saveAcademy();}}
      if(!Field.save(storage,s))notice("現場捜査の記録を保存できませんでした。この画面では学習を続けられます。");renderMode();if(pos){const next=document.querySelector?.(".field-photo-viewport");if(next){next.scrollLeft=pos.left;next.scrollTop=pos.top;}}return;
    }
    if(a==="sim-filter"||a==="sim-filter-reset"){if(mode==="simulations"){simulationFilter=a==="sim-filter-reset"?{}:SimulationViews.filterCatalog(simulationFilter,d.kind,d.value);renderMode();}return;}
    if(["sim-compare-slot","sim-compare-page","sim-compare-pick","sim-compare-reset"].includes(a)){if(mode==="simulation"&&simulationState&&SimulationViews.compareAction(simulationState,a,d.id)){const panel=el("simCompareContent");if(panel){const picker=panel.querySelector?.(".sim-compare-picker");simulationState.uiOpen={...simulationState.uiOpen,comparePicker:picker?.open??false};panel.innerHTML=SimulationViews.comparison(simulationState);const buttons=[...panel.querySelectorAll?.("button[data-action]")||[]],target=buttons.find(x=>x.dataset.action===a&&x.dataset.id===d.id&&!x.disabled)||buttons.find(x=>!x.disabled&&x.dataset.action==="sim-compare-pick")||buttons.find(x=>!x.disabled);target?.focus({preventScroll:true});}}return;}
    if(a==="sim-open"||a==="sim-project-open"){const same=mode==="simulation"&&simulationState?.model.id===d.id,loaded=same?simulationState:Simulations.load(storage,d.id);if(!loaded)return;if(!same){crossContext=null;inquiryContext=false;}simulationState=loaded;if(a==="sim-project-open")projecting=true;projectTab="experiment";projectReveal=false;openMode("simulation");return;}
    if(a==="sim-project-exit"&&mode==="simulation"&&projecting){clearProjection();renderMode(true);measureHeader();return;}
    if(a==="sim-project-tab"&&mode==="simulation"&&projecting){projectTab=SimulationViews.projectionTab(d.id);projectReveal=false;renderMode(true);return;}
    if(a==="sim-project-reveal"&&mode==="simulation"&&projecting&&projectTab==="discuss"){projectReveal=!projectReveal;renderMode();return;}
    if(a==="sim-evidence-report"||a==="sim-series-report"){const report=SimulationViews.evidenceReport(storage,a==="sim-series-report"?"solution-series":d.id,mode==="simulation"?simulationState:null);if(!report)return;worksheetModel=null;answers=false;el("worksheetTitle").textContent=a==="sim-series-report"?"物のとけ方・3実験まとめ報告書":"観察記録・研究報告書";el("answerToggle").hidden=true;el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=report;el("worksheetModal").showModal();return;}
    if(a==="sim-share"){const model=Simulations.get(d.id);if(!model)return;el("shareTitle").textContent="実験へのリンク";el("shareDescription").textContent="このURLを共有すると同じ実験を開けます。個人の学習記録や解答は含まれません。";el("shareUrl").setAttribute("aria-label","実験URL");el("copyStatus").textContent="";el("shareUrl").value=window.location.href.split("#")[0]+Routes.simulationHash(model.id);el("shareModal").showModal();return;}
    if(a==="sim-assessment-sheet"||a==="cross-assessment-sheet"){if(mode!=="teacher"||el("worksheetModal").open)return;const cross=a==="cross-assessment-sheet",model=cross?CrossMissions.get(d.id):Simulations.get(d.id),sheet=SimulationViews.assessmentSheet(model,cross?"cross":"simulation");if(!sheet)return;worksheetModel=null;answers=false;el("worksheetTitle").textContent="教師用・学習の見取りシート";el("answerToggle").hidden=true;el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=sheet;el("worksheetModal").showModal();return;}
    if(["sim-lesson-plan","cross-worksheet","cross-lesson-plan"].includes(a)){if(mode!=="teacher"||el("worksheetModal").open)return;const model=a==="sim-lesson-plan"?Simulations.get(d.id):CrossMissions.get(d.id),sheet=a==="sim-lesson-plan"?SimulationViews.lessonPlan(model):a==="cross-worksheet"?CrossViews.worksheet(model):CrossViews.lessonPlan(model);if(!sheet)return;worksheetModel=null;answers=false;el("worksheetTitle").textContent=a==="sim-lesson-plan"?"教師用・45分の授業案":a==="cross-worksheet"?"総合捜査・児童用ワークシート":"総合捜査・教師用指導資料";el("answerToggle").hidden=true;el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=sheet;el("worksheetModal").showModal();return;}
    if(a==="cross-share"||a==="inquiry-share"){
      const cross=a==="cross-share",valid=cross?CrossMissions.get(d.id):Simulations.get(d.id);if(!valid)return;
      const label=cross?"総合科学捜査":"自由探究ノート";
      el("shareTitle").textContent=label+"へのリンク";el("shareDescription").textContent="同じ教材を開くためのURLです。個人の学習記録・記述・解答は含まれません。";el("shareUrl").setAttribute("aria-label",label+"URL");el("copyStatus").textContent="";
      el("shareUrl").value=window.location.href.split("#")[0]+(cross?Routes.crossHash(d.id):Routes.inquiryHash(d.id));el("shareModal").showModal();return;
    }
    if(a==="sim-worksheet"){const model=Simulations.get(d.id);if(!model)return;worksheetModel=model;answers=false;el("worksheetTitle").textContent="実験ワークシート";el("answerToggle").hidden=false;el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("printSheet").innerHTML=SimulationViews.worksheet(model,false);el("worksheetModal").showModal();return;}
    if(a==="sim-plant-next"||a==="sim-plant-restart"){if(mode==="simulation"&&Simulations.isPlant(simulationState?.model)){if(a==="sim-plant-next")Simulations.advancePlant(simulationState);else Simulations.restartPlant(simulationState);renderMode();if(simulationState.plantStep===2)el("simMeasure")?.focus({preventScroll:true});else if(a==="sim-plant-restart")el("academyPanel").querySelector?.('[data-action="sim-plant-next"]')?.focus({preventScroll:true});}return;}
    if(a==="sim-indicator-test"){if(mode==="simulation"&&simulationState?.model.id==="sim-indicator"){simulationState.indicatorObserved=true;renderMode();}return;}
    if(a==="sim-solution-replay"){const s=simulationState;if(mode==="simulation"&&s&&Simulations.isRecovery(s.model)&&Simulations.recoveryStage(s)>=2){playSolutionMotion();}return;}
    if(["sim-recovery-step","sim-recovery-reset","sim-recovery-filter"].includes(a)){const s=simulationState;if(mode!=="simulation"||!s||!Simulations.isRecovery(s.model))return;const ok=a==="sim-recovery-step"?Simulations.recoveryAdvance(s,Number(d.step)):a==="sim-recovery-reset"?Simulations.recoveryReset(s):Simulations.recoveryFilter(s);if(ok){renderMode();if(a==="sim-recovery-step"&&Simulations.recoveryStage(s)===2)playSolutionMotion();el("academyPanel").querySelector?.('.recovery-experiment button:not([disabled])')?.focus();}return;}
    if(a==="sim-dissolve"){if(mode==="simulation"&&simulationState?.model.id==="sim-dissolve"){simulationState.solutionObserved=true;renderMode();playSolutionMotion();}return;}
    if(a==="sim-pendulum-start"){startPendulum();return;}
    if(a==="sim-pendulum-stop"){stopPendulum();return;}
    if(mode==="simulation"&&simulationState&&["sim-param","sim-measure","sim-answer","sim-submit"].includes(a)){if(a==="sim-measure"&&((Simulations.isRecovery(simulationState.model)&&Simulations.recoveryStage(simulationState)!==2)||(Simulations.isPlant(simulationState.model)&&simulationState.plantStep!==2)||compressionDrag||pendulumRun||(simulationState.model.id==="sim-dissolve"&&!simulationState.solutionObserved)||(simulationState.model.id==="sim-indicator"&&!simulationState.indicatorObserved)))return;const s=simulationState;if(a==="sim-param"){if(Simulations.choose(s,d.param,Number(d.value))){if(s.model.id==="sim-dissolve")s.solutionObserved=false;if(s.model.id==="sim-indicator")s.indicatorObserved=false;}}else if(a==="sim-measure"){if(Simulations.isRecovery(s.model)){if(!Simulations.recoveryRecord(s))return;}else Simulations.measure(s);}else if(a==="sim-answer")Simulations.answer(s,Number(d.id));else if(a==="sim-submit"&&s.choice!==null)Simulations.submit(s);if(!Simulations.save(storage,s))notice(s.storageIssue||"研究記録を保存できませんでした。この画面では学習を続けられます。");renderMode();return;}
    if(a==="art-zoom"){if(!el("artModal").open||!["fit","100","150","200"].includes(d.id))return;setArtZoom(d.id);return;}
    if(a==="art-open"){const art=VisualAssets.byId(d.id)||CollectionArt.get(d.id);if(!art||el("artModal").open)return;const card=Collection.get(d.id),target=art.kind==="guide"?SimulationViews.guideGet(art.target):art.kind==="sim"?Simulations.get(art.target):art.kind==="cross"?CrossMissions.get(art.target):null,img=el("artModalImage");el("artModalTitle").textContent=card?.title||target?.title||"画像資料";el("artModalCaption").textContent=art.caption+"。拡大表示は元画像の拡大です。";el("artModalStatus").textContent="";el("artDimensions").textContent=art.width+" × "+art.height+" px";img.hidden=false;img.alt=art.alt;img.width=art.width;img.height=art.height;img.src=art.path;setArtZoom("fit");el("artModal").showModal();return;}
    if(a==="art-close"){el("artModal").close();return;}
    if(a==="collection-open"){if(Collection.get(d.id)){collectionId=d.id;openMode("collection-detail");}return;}
    if(a==="collection-back"){openMode("collection");return;}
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
    if(a==="sidebar"){sidebarState(!state.sidebar);return;}
    if(a==="expand"){state.expanded=state.expanded===d.unit?null:d.unit;renderSidebar();const replacement=[...el("sidebar").querySelectorAll("[data-action=expand]")].find(x=>x.dataset.unit===d.unit);replacement?.focus();return;}
    if(a==="unit"||a==="node"){pick(d.unit,d.node);return;}
    if(a==="resume"){openCase(catalog.get(progress.lastCase));return;}
    if(a==="close-share"){el("shareModal").close();return;}
    if(a==="copy-link"){const input=el("shareUrl");input.focus();input.select();const status=el("copyStatus");if(navigator.clipboard?.writeText){navigator.clipboard.writeText(input.value).then(()=>{status.textContent="コピーしました。";}).catch(()=>{status.textContent="選択されたURLをコピーしてください。";});}else{status.textContent="選択されたURLをコピーしてください。";}return;}
    if(a==="worksheet-answers"){if(el("answerToggle").hidden||(!worksheetModel&&!item))return;answers=!answers;el("printSheet").innerHTML=worksheetModel?SimulationViews.worksheet(worksheetModel,answers):AcademyViews.worksheet(item,answers);el("answerToggle").textContent=answers?"教師用解答：表示":"教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed",String(answers));return;}
    if(a==="worksheet-close"){el("worksheetModal").close();return;}
    if(a==="worksheet-print"){document.body?.classList.add("printing");try{window.print();}finally{document.body?.classList.remove("printing");}return;}
    if(!item)return;
    if(mode==="case"&&["map-mode","map-relation","map-slot","map-remove"].includes(a)){
      const map=state.mapDraft;if(!map)return;let changed=false;
      if(a==="map-mode"){if(!["connect","move"].includes(d.id))return;state.mapMode=d.id;state.mapFocus=null;state.mapMessage="";}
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
    if(a==="report"){const report=AcademyViews.report(state);if(!report)return;worksheetModel=null;answers=false;el("worksheetTitle").textContent="科学捜査報告書";el("answerToggle").hidden=true;el("printSheet").innerHTML=report;el("worksheetModal").showModal();return;}
    if(a==="worksheet"){if(!item)return;worksheetModel=null;answers=false;el("worksheetTitle").textContent="ワークシート";el("answerToggle").hidden=false;el("printSheet").innerHTML=AcademyViews.worksheet(item,false);el("answerToggle").textContent="教師用解答：非表示";el("answerToggle").setAttribute("aria-pressed","false");el("worksheetModal").showModal();return;}
    if(a==="share"){if(!item)return;el("shareTitle").textContent="事件へのリンク";el("shareDescription").textContent="このURLを共有すると同じ事件を開けます。個人の学習記録は含まれません。";el("shareUrl").setAttribute("aria-label","事件URL");el("copyStatus").textContent="";el("shareUrl").value=window.location.href.split("#")[0]+Routes.hash(item.id);el("shareModal").showModal();return;}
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
  document.addEventListener("click",handle);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&mode==="simulation"&&projecting&&!document.querySelector?.("dialog[open]")){e.preventDefault?.();clearProjection();renderMode(true);measureHeader();return;}if(e.key==="Escape"&&mode==="case"&&state.sidebar&&window.innerWidth<=768){sidebarState(false);el("sidebarToggle").focus({preventScroll:true});}});
  document.addEventListener("pointerdown",e=>{leverPointerDown(e);compressionPointerDown(e);});
  document.addEventListener("pointermove",e=>{leverPointerMove(e);compressionPointerMove(e);},{passive:false});
  document.addEventListener("pointerup",e=>{leverPointerEnd(e,true);compressionPointerEnd(e,true);});
  document.addEventListener("pointercancel",e=>{leverPointerEnd(e,false);compressionPointerEnd(e,false);});
  document.addEventListener("lostpointercapture",e=>{leverPointerEnd(e,false);compressionPointerEnd(e,false);});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){clearCompressionDrag();clearLeverDrag();}if(document.hidden&&pendulumRun)stopPendulum("画面が非表示になったため実験を中止しました。");});
  document.addEventListener("error",e=>{const t=e.target;if(t?.dataset?.fieldImage==="true"){const section=t.closest(".field-art");if(section){section.hidden=true;notice("現場画像を表示できません。下の調査カードから捜査できます。");}}else if(t?.dataset?.artImage==="true"){const figure=t.closest("[data-art-preview]");if(figure)figure.hidden=true;}else if(t?.id==="artModalImage"){t.hidden=true;el("artModalStatus").textContent="画像を表示できませんでした。図鑑の本文は引き続き利用できます。";}},true);
  document.addEventListener("input",e=>{const target=e.target;if(mode==="finder"&&target?.id==="finderSearch"){finderState={...finderState,query:String(target.value).slice(0,80),page:0};el("finderResults").innerHTML=learningLinks.finderResults(finderState.query,finderState.kind,0);return;}if(target?.id==="instrumentGuideSearch"&&el("instrumentGuideModal").open&&!guideId&&!skillState){guideFilter={...guideFilter,query:String(target.value).slice(0,80)};el("instrumentGuideResults").innerHTML=SimulationViews.guideResults(guideScope,storage,guideFilter);return;}if(mode==="inquiry"&&inquiryState&&target?.dataset?.inquiryField){const s=inquiryState;if(Inquiry.edit(s,target.dataset.inquiryField,String(target.value))){const saved=Inquiry.save(storage,s);el("inquiryState").textContent=Inquiry.status(s);el("inquirySaveStatus").textContent=saved?"この端末に保存しました。":s.message;el("inquiryFinishStatus").textContent="内容を更新しました。まとめるボタンで確認してください。";if(s.locked){renderMode();el("inquiryPrintFocus")?.focus?.({preventScroll:true});}}return;}if(target?.id==="collectionSearch"&&mode==="collection"){collectionFilter.query=String(target.value).slice(0,80);collectionResults();return;}if(target?.id!=="boardNote"||!state.current||mode!=="case")return;state.boardDraft.note=String(target.value).slice(0,800);el("boardNoteStatus").textContent=Drafts.boardSave(storage,state.current,state.boardDraft)?"メモをこの端末に保存しました。":"メモを保存できませんでした。";});
  HeroMedia.init();applySettings();if(loaded.warning||collectionLoaded.warning)notice([loaded.warning,collectionLoaded.warning].filter(Boolean).join(" "));score();
  window.addEventListener("resize",measureHeader);
  if(typeof window.ResizeObserver==="function"&&el("siteHeader"))new window.ResizeObserver(measureHeader).observe(el("siteHeader"));
  function restoreRoute(){clearProjection();crossContext=null;inquiryContext=false;const hash=window.location.hash,id=Routes.parse(hash),item=id&&catalog.get(id),simId=Routes.parseSimulation(hash),sim=simId&&Simulations.load(storage,simId),crossId=Routes.parseCross(hash),cross=crossId&&CrossMissions.load(storage,crossId),inquiryId=Routes.parseInquiry(hash),inquiry=inquiryId&&Inquiry.load(storage,inquiryId);if(item){openCase(item,false);}else if(sim){simulationState=sim;openMode("simulation");}else if(cross){crossState=cross;openMode("cross");}else if(inquiry){inquiryState=inquiry;openMode("inquiry");}else{home(false,false);if(hash)notice(inquiryId?"指定された探究ノートが見つかりません。ノート一覧から選んでください。":simId?"指定された実験が見つかりません。実験一覧から選んでください。":crossId?"指定された総合捜査が見つかりません。総合捜査一覧から選んでください。":"指定された事件が見つかりません。事件一覧から選んでください。");}}
  window.addEventListener("hashchange",restoreRoute);
  window.addEventListener("storage",e=>{if(e.key===null||[ProgressStore.primary,ProgressStore.backup,"scidet_progress_v1","scidet_solved"].includes(e.key)){const latest=ProgressStore.load(storage,keys);for(const id of latest.solved)progress.solved.add(id);score();renderSidebar();if(mode==="home"){progress.lastCase=latest.lastCase||progress.lastCase;el("academyDashboard").innerHTML=dashboardMarkup();el("unitCards").innerHTML=Views.unitCards(UNITS,state,progress);const resume=catalog.get(progress.lastCase);el("resumeCard").innerHTML=Views.resume(resume);el("resumeCard").hidden=!resume;}if(latest.issues.length)notice(latest.issues.join(" "));refreshCollection();}});
  window.addEventListener("storage",e=>{if(e.key===Academy.key||e.key===Academy.backup){const latest=Academy.load(storage);academy=Academy.merge(academy,latest.data,latest.data.settings);applySettings();if(mode==="home")el("academyDashboard").innerHTML=dashboardMarkup();else if(mode==="records"||mode==="settings")renderMode();else refreshCollection();}});
  window.addEventListener("storage",e=>{if(typeof e.key!=="string"||!["scidet_simulation_v1:","scidet_cross_v1:","scidet_inquiry_v1:","scidet_inquiry_plan_v1:"].some(prefix=>e.key.startsWith(prefix)))return;if(mode==="home")el("academyDashboard").innerHTML=dashboardMarkup();else if(["records","simulations","cross-list","inquiry-list","learning-map"].includes(mode))renderMode();});
  window.addEventListener("storage",e=>{if(e.key===Collection.key||e.key===Collection.backup){favorites=Collection.load(storage).favorites;refreshCollection();}});
  if(progress.issues.length)notice(progress.issues.join(" "));restoreRoute();
})(UNITS,PACKS);
