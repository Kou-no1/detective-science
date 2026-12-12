// Explicit topic index, not a claim of complete curriculum coverage.
const LearningLinks=(function(){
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
  function validate(){
   const issues=[];
   for(const [id,models] of Object.entries(unitModels)){if(!units.has(id))issues.push("unknown unit "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,models] of Object.entries(labModels)){if(!Collection.cards.some(c=>c.kind==="instrument"&&c.ref===id))issues.push("unknown lab "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,refs] of Object.entries(archiveUnits)){if(!Collection.cards.some(c=>c.kind==="archive"&&c.ref===id))issues.push("unknown archive "+id);for(const u of refs)if(!units.has(u))issues.push("unknown unit "+u);}
   for(const [id,models] of Object.entries(archiveModels)){if(!Object.hasOwn(archiveUnits,id))issues.push("unknown archive "+id);for(const m of models)if(!Simulations.get(m))issues.push("unknown model "+m);}
   for(const [id,refs] of Object.entries(guideUnits)){if(!SimulationViews.guideGet(id))issues.push("unknown guide "+id);for(const u of refs)if(!units.has(u))issues.push("unknown unit "+u);}
   for(const m of Simulations.definitions)if(!unitsFor([m.id]).length)issues.push("unlinked model "+m.id);
   for(const c of all)if(!Collection.get("knowledge-"+c.unit.id))issues.push("missing unit card "+c.unit.id);
   return issues;
  }
  return {related,panel,resolve,validate,coverage:()=>({cases:all.length,units:units.size,unitsWithExperiments:[...units.keys()].filter(id=>modelsFor([id]).length).length,simulations:Simulations.definitions.length,cards:Collection.cards.length,guides:SimulationViews.guideItems("all").length,cross:CrossMissions.definitions.length})};
 }
 return {create};
})();
