// Local-first progress. Preserve legacy and unknown case IDs.
const ProgressStore=(function(){
  const primary="scidet_progress_v2",backup="scidet_progress_backup_v2";
  const previous=["scidet_progress_v1","scidet_progress_backup_v1","scidet_solved"];
  function load(storage,validKeys=null){
    const allSolved=new Set(),issues=[];let lastCase=null,locked=false;
    const read=k=>{try{return storage.getItem(k);}catch{issues.push("記録を読み込めない場合があります。");return null;}};
    for(const k of [primary,backup,...previous]){
      const raw=read(k);if(raw===null)continue;
      try{
        const p=JSON.parse(raw),legacy=k==="scidet_solved",current=k===primary||k===backup,expected=current?2:1;
        if(!legacy&&Number.isInteger(p?.version)&&p.version>expected){locked=true;issues.push("新しいバージョンの記録があるため上書きしません。");continue;}
        const arr=legacy?p:p?.version===expected?p.solved:null;
        if(!Array.isArray(arr)||arr.some(x=>typeof x!=="string"))throw Error();
        for(const id of arr)allSolved.add(id);
        if(current&&lastCase===null&&typeof p.lastCase==="string")lastCase=p.lastCase;
      }catch{issues.push("一部の記録を読み込めませんでした。予備・旧版の記録も確認しました。");}
    }
    const solved=new Set([...allSolved].filter(id=>!validKeys||validKeys.has(id)));
    if(solved.size!==allSolved.size)issues.push("現在の教材にない事件の記録も保存しています。");
    const oldScore=read("scidet_score");
    if(oldScore!==null&&Number.isFinite(Number(oldScore))&&Number(oldScore)>solved.size)issues.push("旧版の得点と事件記録が一致しません。確認できた事件のみ表示します。");
    return {solved,allSolved,lastCase,issues:[...new Set(issues)],locked};
  }
  function save(storage,solved,lastCase){
    const current=load(storage);if(current.locked)return {saved:false,backedUp:false,locked:true};
    const merged=new Set([...current.allSolved,...solved]),value=JSON.stringify({version:2,solved:[...merged].sort(),lastCase:lastCase===undefined?current.lastCase:lastCase});
    let saved=false,backedUp=false;try{storage.setItem(primary,value);saved=true;}catch{}try{storage.setItem(backup,value);backedUp=true;}catch{}
    return {saved:saved||backedUp,backedUp:saved&&backedUp,locked:false};
  }
  // An optional grade preference, independent of all existing progress keys.
  const navKey="scidet_learning_nav_v1";
  function loadNav(storage,grades){try{const raw=storage.getItem(navKey);if(raw===null)return {grade:null,locked:false};const p=JSON.parse(raw);if(p?.version>1)return {grade:null,locked:true};return {grade:p?.version===1&&Number.isInteger(p.grade)&&grades.includes(p.grade)?p.grade:null,locked:false};}catch{return {grade:null,locked:false};}}
  function saveNav(storage,grades,grade){if(!grades.includes(grade)||loadNav(storage,grades).locked)return false;try{storage.setItem(navKey,JSON.stringify({version:1,grade}));return true;}catch{return false;}}
  return {load,save,primary,backup,navKey,loadNav,saveNav};
})();
