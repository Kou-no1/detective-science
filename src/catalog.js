// Stable case catalog, indexed lookup and validation.
const Catalog=(function(){
  const key=(u,n,d)=>`${u}_${n}_${d}`;
  const list=(data,grade)=>Object.entries(data).filter(([g])=>grade==null||String(grade)===g).flatMap(([g,us])=>us.flatMap(u=>u.nodes.flatMap(n=>[1,2,3].flatMap(d=>u.cases.filter(c=>c.nodeId===n.id&&c.diff===d).map(c=>({grade:Number(g),unit:u,node:n,case:c,id:key(u.id,n.id,d)}))))));
  function validate(data){
    const errors=[],seen=new Set();
    for(const [g,us] of Object.entries(data)){
      const unitIds=new Set();
      for(const u of us){
        if(unitIds.has(u.id)||u.grade!==Number(g))errors.push(`unit ${u.id}`);
        unitIds.add(u.id);
        const nodes=new Set(u.nodes.map(n=>n.id));
        if(nodes.size!==u.nodes.length)errors.push(`nodes ${u.id}`);
        for(const n of u.nodes)for(const d of [1,2,3])if(u.cases.filter(c=>c.nodeId===n.id&&c.diff===d).length!==1)errors.push(`coverage ${key(u.id,n.id,d)}`);
        for(const c of u.cases){
          const id=key(u.id,c.nodeId,c.diff);
          if(seen.has(id)||!nodes.has(c.nodeId)||![1,2,3].includes(c.diff))errors.push(`case ${id}`);
          seen.add(id);
          const clues=new Set(c.clues.map(x=>x.id)), hyps=new Set(c.hypotheses.map(x=>x.id));
          if(clues.size!==c.clues.length||hyps.size!==c.hypotheses.length)errors.push(`duplicate choices ${id}`);
          if(!c.correctClues.length||new Set(c.correctClues).size!==c.correctClues.length||c.correctClues.some(cid=>!c.clues.some(x=>x.id===cid&&x.real===true))||c.clues.some(x=>x.real===true&&!c.correctClues.includes(x.id)))errors.push(`evidence ${id}`);
          if(c.hypotheses.filter(x=>x.correct===true).length!==1||c.linkerOptions.filter(x=>x.correct===true).length!==1)errors.push(`answer ${id}`);
          if(c.clues.some(x=>/ニセ|ダミー|偽|無関係/.test(x.label)))errors.push(`label leak ${id}`);
          if([c.story,c.hint,c.explanation,c.logic,c.linkerQuestion,...c.clues.map(x=>x.text),...c.hypotheses.map(x=>x.text),...c.linkerOptions.map(x=>x.text)].some(x=>typeof x!=="string"||!x.trim()))errors.push(`empty content ${id}`);
        }
      }
    }
    return errors;
  }

  function create(data,packs){
    const errors=validate(data),byGrade=new Map(),byId=new Map(),packIds=new Set();
    if(packs.schemaVersion!==1||!Array.isArray(packs.packs))throw Error("pack schema");
    for(const p of packs.packs){
      if(packIds.has(p.id)||byGrade.has(p.grade)||!data[p.grade]||!["free","premium"].includes(p.access)||!Number.isInteger(p.grade))errors.push("pack "+p.id);
      packIds.add(p.id);
      const items=list(data,p.grade).map(item=>({...item,packId:p.id,access:p.access,kind:"standard"}));
      byGrade.set(p.grade,items);
      for(const item of items){if(byId.has(item.id))errors.push("duplicate case "+item.id);byId.set(item.id,item);}
    }
    if(Object.keys(data).length!==byGrade.size)errors.push("unregistered grade");
    if(errors.length)throw Error("Invalid content: "+errors.join("; "));
    return {grades:packs.packs.map(p=>p.grade),all:()=>[...byId.values()],list:grade=>[...(byGrade.get(grade)||[])],get:id=>byId.get(id)||null,pick:(grade,unit,node,diff=1)=>(byGrade.get(grade)||[]).find(x=>x.unit.id===unit&&(!node||x.node.id===node)&&x.case.diff===diff)||null,next:item=>{const arr=byGrade.get(item.grade)||[],i=arr.findIndex(x=>x.id===item.id);return i<0?null:arr[i+1]||null;},pack:id=>packs.packs.find(p=>p.id===id)||null};
  }
  return {key,list,validate,create};
})();
