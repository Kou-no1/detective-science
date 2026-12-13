// Explicit topic index, not a claim of complete curriculum coverage.
const LearningLinks=(function(){
 const themes=[{"id":"matter","title":"物の量・質量と水溶液","question":"形や状態が変わると、物の量や性質はどうなる？","models":["sim-mass","sim-mass-volume","sim-dissolve","sim-crystal-cooling","sim-crystal-evaporation","sim-indicator"]},{"id":"heat-air","title":"温度・空気・水の変化","question":"温める、冷やす、押すと、何が変わり何が変わらない？","models":["sim-air","sim-compression","sim-water-states","sim-metal-heat","sim-water-convection"]},{"id":"force","title":"力・つり合い・運動","question":"力の大きさや位置、物の条件を変えると、運動やつり合いはどう変わる？","models":["sim-pendulum","sim-lever","sim-buoyancy"]},{"id":"light-sound","title":"光と音の伝わり方","question":"光の道すじや音のふるえを、どんな条件で比べられる？","models":["sim-optics","sim-lens","sim-sound"]},{"id":"electric","title":"電気と磁石","question":"電気や磁石の働きは、つなぎ方や材質などでどう変わる？","models":["sim-circuit","sim-ohm","sim-electromagnet","sim-permanent-magnet"]},{"id":"plants","title":"植物の成長と光","question":"植物の発芽・成長・養分づくりに必要な条件は何だろう？","models":["sim-germination","sim-growth","sim-leaf-starch"]},{"id":"oxygen","title":"空気・燃焼・生命の働き","question":"燃焼と呼吸で気体はどう変わり、体内ではどのように運ばれる？","models":["sim-combustion","sim-breathing","sim-circulation"]},{"id":"earth-space","title":"地球の変化と天体","question":"地表や空の変化を、場所や時刻の違いからどう説明できる？","models":["sim-weather-record","sim-river-process","sim-strata","sim-moon-phase","sim-star-motion"]}];
 const unitModels={
 g3_01:["sim-permanent-magnet"],g3_02:["sim-optics"],g3_03:["sim-sound"],g3_06:["sim-growth"],g3_08:["sim-mass-volume"],g3_09:["sim-circuit"],
 g4_01:["sim-compression","sim-air"],g4_03:["sim-circuit"],g4_04:["sim-water-states"],g4_08:["sim-weather-record"],g4_09:["sim-star-motion","sim-moon-phase"],g4_10:["sim-metal-heat","sim-water-convection"],
 g5_01:["sim-weather-record"],g5_02:["sim-germination","sim-growth"],g5_06:["sim-river-process"],g5_07:["sim-dissolve","sim-crystal-cooling","sim-crystal-evaporation","sim-mass"],g5_09:["sim-electromagnet"],g5_10:["sim-pendulum"],
 g6_01:["sim-combustion"],g6_02:["sim-breathing","sim-circulation"],g6_03:["sim-leaf-starch"],g6_05:["sim-moon-phase"],g6_06:["sim-strata"],g6_08:["sim-lever"],g6_09:["sim-circuit"],g6_10:["sim-indicator"],
 g7_01:["sim-optics","sim-sound"],g7_02:["sim-mass-volume","sim-dissolve","sim-water-states","sim-crystal-cooling","sim-crystal-evaporation"],g7_04:["sim-strata"],g7_05:["sim-lever"],g7_06:["sim-lens"],g7_07:["sim-combustion"],g7_08:["sim-strata","sim-river-process"],
 g8_01:["sim-ohm","sim-circuit"],g8_03:["sim-breathing","sim-circulation"],g8_04:["sim-weather-record"],g8_05:["sim-leaf-starch"],g8_07:["sim-ohm","sim-circuit"],g8_08:["sim-electromagnet"],
 g9_02:["sim-indicator"],g9_04:["sim-moon-phase","sim-star-motion"],g9_05:["sim-buoyancy"]};
 const labModels={"lab-mass":["sim-mass","sim-mass-volume"],"lab-pendulum":["sim-pendulum"],"lab-germination":["sim-germination","sim-growth"],"lab-litmus":["sim-indicator"],"lab-lever":["sim-lever"],"lab-magnet":["sim-permanent-magnet"],"lab-sound":["sim-sound"],"lab-air":["sim-air","sim-compression"]};
 const archiveUnits={"mission-liquid":["g5_07","g6_10","g7_02","g9_02"],"mission-pond":["g3_07","g6_04","g9_08"],"mission-river":["g4_07","g5_01","g5_05","g5_06","g8_04"],"mission-fossil":["g6_06","g6_07","g7_04","g7_08"],"mission-moon":["g4_09","g6_05","g9_04"]};
 const archiveModels={"mission-liquid":["sim-dissolve","sim-crystal-cooling","sim-crystal-evaporation","sim-indicator"],"mission-pond":[],"mission-river":["sim-weather-record","sim-river-process","sim-strata"],"mission-fossil":["sim-strata"],"mission-moon":["sim-moon-phase","sim-star-motion"]};
 const guideUnits={microscope:["g8_03","g9_06"]};
 const uniq=xs=>[...new Set(xs)],get=(o,k)=>Object.hasOwn(o,k)?o[k]:[];
 const labels={card:"科学捜査図鑑",sim:"体験型実験",guide:"器具・観察資料",cross:"総合科学捜査",case:"関連単元の事件"};
 const searchKinds=[["all","すべて"],["sim","実験"],["case","通常事件"],["card","図鑑"],["guide","器具・資料"],["cross","総合捜査"]];
 const pageSize=18;
 function normalizeSearch(v){return String(v??"").normalize("NFKC").toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/振り子|振子/g,"ふりこ").replace(/溶け/g,"とけ").replace(/磁石/g,"じしゃく").replace(/梃子/g,"てこ").replace(/明礬/g,"みょうばん").replace(/豆電球/g,"まめ電球").replace(/小学([3-6])年?|小([3-6])年/g,(_,a,b)=>"小"+(a||b)).replace(/中学([1-3])年?|中([1-3])年/g,(_,a,b)=>"中"+(a||b)).trim();}
 function create(catalog){
  const all=catalog.all().filter(c=>c.access==="free"),units=new Map();
  for(const c of all){if(!units.has(c.unit.id))units.set(c.unit.id,[]);units.get(c.unit.id).push(c);}
  const byUnit=id=>units.get(id)||[],modelsFor=ids=>uniq(ids.flatMap(id=>get(unitModels,id))),unitsFor=models=>[...units.keys()].filter(id=>get(unitModels,id).some(m=>models.includes(m)));
  const crossFor=models=>CrossMissions.definitions.filter(m=>m.stages.some(st=>models.includes(st.model))).map(m=>m.id);
  const cardsFor=(u,m)=>Collection.cards.filter(c=>c.kind==="knowledge"?u.includes(c.ref):c.kind==="instrument"?get(labModels,c.ref).some(id=>m.includes(id)):get(archiveUnits,c.ref).some(id=>u.includes(id))||get(archiveModels,c.ref).some(id=>m.includes(id))).map(c=>c.id);
  const guidesFor=(m,u)=>uniq([...m.flatMap(id=>SimulationViews.guideItems(id).map(g=>g.id)),...Object.keys(guideUnits).filter(id=>guideUnits[id].some(x=>u.includes(x)))]);
  function resolve(kind,id){
   if(typeof id!=="string")return null;
   if(kind==="case"){const c=catalog.get(id);return c?.access==="free"?{kind,id,title:c.unit.unit.replace(/^\d+\.\s*/,"")+" ・ "+c.node.label,sub:Views.gradeLabel(c.grade)+" ・ "+Views.difficulty[c.case.diff]}:null;}
   if(kind==="card"){const c=Collection.get(id);return c?{kind,id,title:c.title,sub:Collection.labels[c.kind]}:null;}
   if(kind==="sim"){const m=Simulations.get(id);return m?{kind,id,title:m.title,sub:m.grade}:null;}
   if(kind==="cross"){const m=CrossMissions.get(id);return m?{kind,id,title:m.title,sub:m.grade+" ・ 3調査"}:null;}
   if(kind==="guide"){const g=SimulationViews.guideGet(id);return g?{kind,id,title:g.title,sub:g.category}:null;}
   return null;
  }
  function related(kind,id,solved=new Set()){
   if(!resolve(kind,id))return [];
   let u=[],models=[];
   if(kind==="case"){u=[catalog.get(id).unit.id];models=modelsFor(u);}
   else if(kind==="card"){const c=Collection.get(id);if(c.kind==="knowledge"){u=[c.ref];models=modelsFor(u);}else if(c.kind==="instrument"){models=get(labModels,c.ref);u=unitsFor(models);}else{u=get(archiveUnits,c.ref);models=get(archiveModels,c.ref);}}
   else if(kind==="sim"){models=[id];u=unitsFor(models);}
   else if(kind==="cross"){models=uniq(CrossMissions.get(id).stages.map(st=>st.model));u=unitsFor(models);}
   else if(kind==="guide"){models=SimulationViews.guideRelated(id).map(m=>m.id);u=uniq([...unitsFor(models),...get(guideUnits,id)]);}
   const candidate={card:cardsFor(u,models),sim:models,guide:guidesFor(models,u),cross:crossFor(models),case:u.map(unit=>{const rows=byUnit(unit).filter(c=>c.id!==id);return (rows.find(c=>!solved.has(c.id))||rows[0])?.id;}).filter(Boolean)};
   if(kind==="case")candidate.case=[];
   if(kind==="sim")candidate.sim=modelsFor(u);
   return Object.entries(candidate).map(([type,ids])=>({kind:type,label:labels[type],items:uniq(ids).filter(x=>!(type===kind&&x===id)).map(x=>resolve(type,x)).filter(Boolean)})).filter(g=>g.items.length);
  }
  function panel(kind,id,solved){
   const groups=related(kind,id,solved);if(!groups.length)return "";
   const esc=Views.esc,total=groups.reduce((n,g)=>n+g.items.length,0);
   const cards=groups.map(g=>'<section class="learning-link-group"><h4>'+esc(g.label)+' <small>'+g.items.length+'件</small></h4><div class="learning-link-grid">'+g.items.map(x=>'<button type="button" class="learning-link-card" data-action="learn-link" data-kind="'+esc(x.kind)+'" data-id="'+esc(x.id)+'"><span class="learning-link-type">'+esc(x.sub)+'</span><strong>'+esc(x.title)+'</strong><span aria-hidden="true">→</span></button>').join("")+'</div></section>').join("");
   return '<details class="learning-links"><summary><span>関連する学びへ広げよう</span><small>'+total+'件</small></summary><p>同じ単元・科学のテーマに関係する教材です。発展学年や内容の一部を含みます。別の教材に移動すると未記録の操作や推理の選択は終了します。保存済みの記録は残ります。</p>'+cards+'</details>';
  }
  // Index only public names, labels, grade hints and keywords. Never index answers or student data.
  const searchIndex=[
   ...Simulations.definitions.map(m=>({kind:"sim",id:m.id,extra:[m.grade,...catalog.grades.filter(g=>SimulationViews.forGrade(String(g)).some(x=>x.id===m.id)).map(Views.gradeLabel),...m.params.map(r=>r[1]),...m.cols.map(r=>r[0]),...unitsFor([m.id]).map(u=>byUnit(u)[0]?.unit.unit||"")]})),
   ...all.map(c=>({kind:"case",id:c.id,extra:[Views.gradeLabel(c.grade),c.unit.unit,c.node.label,...(Collection.get("knowledge-"+c.unit.id)?.keywords||[])]})),
   ...Collection.cards.map(c=>({kind:"card",id:c.id,extra:[...(c.keywords||[]),...(c.kind==="knowledge"?byUnit(c.ref).slice(0,1).map(x=>Views.gradeLabel(x.grade)):[])]})),
   ...SimulationViews.guideItems("all").map(g=>({kind:"guide",id:g.id,extra:[g.category,g.purpose]})),
   ...CrossMissions.definitions.map(m=>({kind:"cross",id:m.id,extra:[m.grade,m.tag,...m.stages.map(st=>st.title)]}))
  ].map(row=>{const x=resolve(row.kind,row.id);return x?{...x,name:normalizeSearch(x.title),hay:normalizeSearch([x.title,x.sub,searchKinds.find(k=>k[0]===x.kind)?.[1],...row.extra].join(" "))}:null;}).filter(Boolean);
  function search(query="",kind="all",page=0){
   const safeKind=searchKinds.some(([id])=>id===kind)?kind:"all",q=normalizeSearch(String(query).slice(0,80)),tokens=q.split(/\s+/).filter(Boolean);
   const match=searchIndex.filter(x=>tokens.every(t=>x.hay.includes(t))),counts=Object.fromEntries(searchKinds.map(([id])=>[id,match.filter(x=>id==="all"||x.kind===id).length]));
   const score=x=>q?(x.name===q?100:x.name.includes(q)?50:tokens.reduce((n,t)=>n+(x.name.includes(t)?5:0),0)):0;
   const found=match.filter(x=>safeKind==="all"||x.kind===safeKind).map((x,i)=>({x,i,score:score(x)})).sort((a,b)=>b.score-a.score||a.i-b.i).map(r=>r.x);
   const pages=Math.max(1,Math.ceil(found.length/pageSize)),at=Number.isInteger(page)?Math.max(0,Math.min(pages-1,page)):0;
   return {kind:safeKind,counts,total:found.length,page:at,pages,items:found.slice(at*pageSize,(at+1)*pageSize).map(({kind,id,title,sub})=>({kind,id,title,sub}))};
  }
  function finderResults(query="",kind="all",page=0){
   const esc=Views.esc,r=search(query,kind,page),controls=searchKinds.map(([id,label])=>'<button type="button" class="home-btn finder-kind" data-action="finder-kind" data-id="'+id+'" aria-pressed="'+(r.kind===id)+'">'+esc(label)+' <span>'+r.counts[id]+'</span></button>').join("");
   const cards=r.items.map(x=>'<button type="button" class="learning-link-card finder-result" data-action="learn-link" data-kind="'+esc(x.kind)+'" data-id="'+esc(x.id)+'"><span class="learning-link-type">'+esc(searchKinds.find(k=>k[0]===x.kind)[1])+' ／ '+esc(x.sub)+'</span><strong>'+esc(x.title)+'</strong><span aria-hidden="true">→</span></button>').join("");
   return '<div class="finder-kinds" role="group" aria-label="教材の種類">'+controls+'</div><p class="finder-count" role="status">'+r.total+'件'+(r.total?'（'+(r.page*pageSize+1)+'〜'+Math.min((r.page+1)*pageSize,r.total)+'件を表示）':'')+'</p><div class="learning-link-grid">'+(cards||'<p class="finder-empty">見つからなかったよ。短い言葉に変えるか、すべての種類から探してみよう。</p>')+'</div>'+(r.pages>1?'<div class="finder-pages"><button type="button" class="home-btn" data-action="finder-page" data-id="prev"'+(r.page===0?" disabled":"")+'>前のページ</button><span>'+ (r.page+1)+' / '+r.pages+'</span><button type="button" class="home-btn" data-action="finder-page" data-id="next"'+(r.page===r.pages-1?" disabled":"")+'>次のページ</button></div>':"");
  }
  function finderEntry(){return '<section class="learning-map-entry finder-entry"><div><span class="eyebrow">FIND YOUR SCIENCE</span><h3>教材を探す</h3><p>'+searchIndex.length+'件の事件・実験・図鑑・器具・総合捜査をキーワードで検索。</p></div><button type="button" class="home-btn" data-action="mode" data-mode="finder">教材検索を開く</button></section>';}
  function finderView(state={}){
   const esc=Views.esc,q=String(state.query??"").slice(0,80);
   return '<section class="academy-page finder-page"><div class="academy-heading"><div><span class="eyebrow">FIND YOUR SCIENCE</span><h2 id="academyTitle" tabindex="-1">教材検索</h2><p>'+searchIndex.length+'件の無料教材・資料を名前やキーワードで探そう。</p></div><button type="button" class="home-btn academy-home" data-action="home">捜査局本部</button></div><div class="academy-file finder-panel"><label for="finderSearch">調べたい言葉を入力</label><div class="finder-input-row"><input type="search" id="finderSearch" maxlength="80" value="'+esc(q)+'" placeholder="例：ふりこ、水溶液、磁石" autocomplete="off"><button type="button" class="home-btn" data-action="finder-reset" data-id="reset">検索をリセット</button></div><p class="finder-help">空白で区切ると両方の言葉を含む教材を探します。検索語は保存・送信しません。</p><div id="finderResults">'+finderResults(q,state.kind,state.page)+'</div></div></section>';
  }
  function themeGroups(id,solved=new Set()){
   const t=themes.find(x=>x.id===id);if(!t)return [];
   const models=t.models,u=unitsFor(models);
   const items={sim:models,card:cardsFor(u,models).filter(id=>Collection.get(id)?.kind==="knowledge"),case:u.map(unit=>{const rows=byUnit(unit);return (rows.find(c=>!solved.has(c.id))||rows[0])?.id;}).filter(Boolean),cross:crossFor(models),guide:guidesFor(models,u)};
   return Object.entries(items).map(([kind,ids])=>({kind,label:labels[kind],items:uniq(ids).map(id=>resolve(kind,id)).filter(Boolean)})).filter(g=>g.items.length);
  }
  function themeEntry(){return '<section class="learning-map-entry"><div><span class="eyebrow">SCIENCE CONNECTIONS</span><h3>横断学習マップ</h3><p>学年をこえて、科学のテーマから学びを広げよう。</p></div><button type="button" class="home-btn" data-action="mode" data-mode="learning-map">学習マップを開く</button></section>';}
  function themeView(id,solved=new Set()){
   const esc=Views.esc,t=themes.find(x=>x.id===id)||themes[0],groups=themeGroups(t.id,solved);
   const choices=themes.map(x=>'<button type="button" class="learning-map-theme" data-action="learning-theme" data-id="'+esc(x.id)+'" aria-pressed="'+(x.id===t.id)+'"><strong>'+esc(x.title)+'</strong><span>'+x.models.length+'実験</span></button>').join("");
   const body=groups.map(g=>'<section class="learning-map-group"><h4>'+esc(g.label)+' <small>'+g.items.length+'件</small></h4><div class="learning-link-grid">'+g.items.map(x=>'<button type="button" class="learning-link-card" data-action="learn-link" data-kind="'+esc(x.kind)+'" data-id="'+esc(x.id)+'"><span class="learning-link-type">'+esc(x.sub)+'</span><strong>'+esc(x.title)+'</strong><span aria-hidden="true">→</span></button>').join("")+'</div></section>').join("");
   return '<section class="academy-page learning-map"><div class="academy-heading"><div><span class="eyebrow">SCIENCE CONNECTIONS</span><h2 id="academyTitle" tabindex="-1">横断学習マップ</h2><p>8つのテーマから、実験・図鑑・事件をつなげよう。</p></div><button type="button" class="home-btn academy-home" data-action="home">捜査局本部</button></div><div class="learning-map-themes" role="group" aria-label="科学のテーマ">'+choices+'</div><div class="academy-file learning-map-content"><h3>'+esc(t.title)+'</h3><p class="learning-map-question">'+esc(t.question)+'</p><p>関連単元の事件は各単元から1件（未解決を優先）。総合捜査はこのテーマの実験を含むものを表示します。発展学年や内容の一部を含み、全単元の網羅を示すものではありません。</p>'+body+'</div></section>';
  }
  function validateThemes(){
   const issues=[],ids=themes.flatMap(t=>t.models);
   if(new Set(themes.map(t=>t.id)).size!==themes.length)issues.push("duplicate theme");
   for(const id of ids)if(!Simulations.get(id))issues.push("unknown theme model "+id);
   for(const m of Simulations.definitions)if(ids.filter(id=>id===m.id).length!==1)issues.push("theme coverage "+m.id);
   for(const t of themes)if(!t.models.length||!themeGroups(t.id).some(g=>g.kind==="card"))issues.push("empty theme "+t.id);
   return issues;
  }
  function validate(){
   const issues=[];
   for(const [id,models] of Object.entries(unitModels)){if(!units.has(id))issues.push("unknown unit "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,models] of Object.entries(labModels)){if(!Collection.cards.some(c=>c.kind==="instrument"&&c.ref===id))issues.push("unknown lab "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,refs] of Object.entries(archiveUnits)){if(!Collection.cards.some(c=>c.kind==="archive"&&c.ref===id))issues.push("unknown archive "+id);for(const u of refs)if(!units.has(u))issues.push("unknown unit "+u);}
   for(const [id,models] of Object.entries(archiveModels)){if(!Object.hasOwn(archiveUnits,id))issues.push("unknown archive "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,refs] of Object.entries(guideUnits)){if(!SimulationViews.guideGet(id))issues.push("unknown guide "+id);for(const u of refs)if(!units.has(u))issues.push("unknown unit "+u);}
   for(const m of Simulations.definitions)if(!unitsFor([m.id]).length)issues.push("unlinked model "+m.id);
   for(const c of all)if(!Collection.get("knowledge-"+c.unit.id))issues.push("missing unit card "+c.unit.id);
   return issues.concat(validateThemes());
  }
  return {related,panel,resolve,validate,themeGroups,themeView,themeEntry,search,finderView,finderEntry,finderResults,themes:()=>themes.map(t=>({...t,models:t.models.slice()})),coverage:()=>({cases:all.length,units:units.size,unitsWithExperiments:[...units.keys()].filter(id=>modelsFor([id]).length).length,simulations:Simulations.definitions.length,cards:Collection.cards.length,guides:SimulationViews.guideItems("all").length,cross:CrossMissions.definitions.length})};
 }
 return {create};
})();
