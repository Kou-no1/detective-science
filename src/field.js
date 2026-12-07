const Field=(function makeField(){
 const scenes={
 "mission-liquid":{place:"科学資料室",intro:"実物の薬品は扱わず、保管された観察記録を調べる。",zones:[["青いリトマス紙の記録","赤いリトマス紙の記録","容器の写真"],["試料Bの観察票","試料Cの観察票","容器の形状記録"],["調合記録","質量測定票","専門家の回収記録","容器の写真"]],checkpoint:"sim-mass"},
 "mission-pond":{place:"学校の観察池・資料室",intro:"池に入らず、観察班が持ち帰った記録を安全な場所で調べる。",zones:[["平常時の観察票","異変時の観察票","観察係の装備記録"],["試料Aの条件票","試料Bの条件票","試料Cの条件票"],["酸素濃度の記録","水質の参考資料","未調査項目の一覧","池の案内板"]]},
 "mission-river":{place:"河川観測センター",intro:"実際の増水した川には近づかない。遠隔の観測記録と自治体の情報から考える。",zones:[["上流の雨量記録","下流の雨量記録","流域の参考資料","観測所の外観記録"],["上流水位の時系列","下流水位の時系列","翌朝の写真記録"],["水位の最新記録","自治体からの情報","夜間の状況記録","周辺の様子の記録"]]},
 "mission-fossil":{place:"地質調査資料室",intro:"危険な崖に近づかず、専門家の調査記録と標本を調べる。",zones:[["貝の化石の同定票","地層からの産出記録","現在の山道の写真"],["地層の重なりの記録","地層の向きの調査票","地層Aの色の記録"],["化石の記録","現在の標高記録","地層の傾きの記録","山頂の写真"]]},
 "mission-moon":{place:"天体観測資料室",intro:"観測班の記録から考える。太陽を直接見ず、夜の実際の観察は大人と行う。",zones:[["月の光の資料","太陽光が当たる側の資料","観測用紙の記録"],["月の公転の資料","見える角度の記録","月の形の資料","望遠鏡の箱の記録"],["満ち欠けの資料","月食の資料","三日月の日の記録","観察者の装備記録"]]}
 };
 const ids=Object.keys(scenes),key=id=>"scidet_field_v1:"+id;
 const get=id=>Academy.data.missions.find(x=>x.id===id&&Object.hasOwn(scenes,id))||null;
 function validate(){const errors=[];for(const id of ids){const m=get(id),s=scenes[id];if(!m||s.zones.length!==m.stages.length){errors.push(id);continue;}for(let i=0;i<m.stages.length;i++)if(s.zones[i].length!==m.stages[i].records.length||new Set(s.zones[i]).size!==s.zones[i].length)errors.push(id+":"+i);if(s.checkpoint&&!Simulations.get(s.checkpoint))errors.push(id+":checkpoint");}return errors;}
 function fingerprint(m){let h=2166136261;for(const c of JSON.stringify({mission:m,scene:scenes[m.id]})){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
 const freshStage=stage=>({visited:new Set(),selected:new Set(),answer:null,passed:false,order:Scoring.shuffle(stage.options.length)});
 const stage=s=>s.mission.stages[s.index],work=s=>s.steps[s.index],allFound=s=>work(s).visited.size===stage(s).records.length;
 function create(id){const mission=get(id);if(!mission)return null;return {mission,scene:scenes[id],index:0,steps:mission.stages.map(freshStage),done:false,mastered:false,checkpointRecords:[],checkpointLoss:0,message:"",locked:false};}
 function find(s,id){if(s.done||work(s).passed||!stage(s).records.some(x=>x.id===id))return false;work(s).visited.add(id);s.message="観察記録を発見したよ。";return true;}
 function choose(s,id){if(s.done||work(s).passed||!work(s).visited.has(id))return false;const q=work(s).selected;if(q.has(id))q.delete(id);else q.add(id);s.message="";return true;}
 function answer(s,id){if(s.done||work(s).passed||!stage(s).options.some(x=>x.id===id))return false;work(s).answer=id;s.message="";return true;}
 function checkpointNeeded(s){return s.scene.checkpoint==="sim-mass"&&s.index===s.steps.length-1;}
 function checkpointReady(s){return !checkpointNeeded(s)||Simulations.goals(Simulations.get("sim-mass"),s.checkpointRecords).every(Boolean);}
 function selectLoss(s,n){if(!checkpointNeeded(s)||work(s).passed||![0,5,10].includes(n))return false;s.checkpointLoss=n;s.message="";return true;}
 function measure(s){if(!checkpointNeeded(s)||work(s).passed)return false;const p={water:100,salt:10,loss:s.checkpointLoss};if(s.checkpointRecords.some(r=>r.loss===p.loss)){s.message="その条件は記録済み。別の条件を調べよう。";return false;}s.checkpointRecords.push(p);s.message="質量モデルの観察記録を追加したよ。";return true;}
 function submit(s){if(s.done||work(s).passed)return false;if(!allFound(s)){s.message="まだ調べていない場所があるよ。すべての記録を確認しよう。";return false;}if(!checkpointReady(s)){s.message="鑑定台で、水が出ない場合と出る場合を比較しよう。";return false;}const r=Academy.evaluate(stage(s),work(s).selected,work(s).answer);if(!r.ok){s.message=[r.missing?"必要な証拠がまだあるよ。":"",r.extra?"今回の結論には不要な証拠があるよ。":"",!r.answerOk?"結論をもう一度考えよう。":""].filter(Boolean).join(" ");return false;}work(s).passed=true;s.message="推理に成功！ 次の捜査へ進もう。";return true;}
 function advance(s){if(s.done||!work(s).passed)return false;if(s.index===s.steps.length-1){s.done=true;s.mastered=true;}else s.index++;s.message="";return true;}
 function snapshot(s){return {version:1,fingerprint:fingerprint(s.mission),index:s.index,steps:s.steps.map(x=>({visited:[...x.visited],selected:[...x.selected],answer:x.answer,passed:x.passed})),done:s.done,mastered:s.mastered,checkpointRecords:s.checkpointRecords,checkpointLoss:s.checkpointLoss};}
 function load(storage,id){const s=create(id);if(!s)return null;try{const raw=storage.getItem(key(id));if(raw===null)return s;const d=JSON.parse(raw);if(d?.version>1){s.locked=true;s.message="新しい版の捜査記録を保護しています。";return s;}if(d?.version!==1||d.fingerprint!==fingerprint(s.mission))return s;
   const m=Simulations.get("sim-mass");if(s.scene.checkpoint)for(const p of Array.isArray(d.checkpointRecords)?d.checkpointRecords.slice(0,3):[])if(Simulations.valid(m,p)&&p.water===100&&p.salt===10&&!s.checkpointRecords.some(x=>x.loss===p.loss))s.checkpointRecords.push({water:100,salt:10,loss:p.loss});if([0,5,10].includes(d.checkpointLoss))s.checkpointLoss=d.checkpointLoss;
   for(let i=0;i<s.steps.length;i++){const a=s.steps[i],st=s.mission.stages[i],b=d.steps?.[i];if(!b||typeof b!=="object")break;const valid=new Set(st.records.map(r=>r.id));a.visited=new Set(Array.isArray(b.visited)?b.visited.filter(x=>valid.has(x)):[]);a.selected=new Set(Array.isArray(b.selected)?b.selected.filter(x=>a.visited.has(x)):[]);a.answer=st.options.some(x=>x.id===b.answer)?b.answer:null;a.passed=b.passed===true&&a.visited.size===st.records.length&&Academy.evaluate(st,a.selected,a.answer).ok&&(i!==s.steps.length-1||!s.scene.checkpoint||Simulations.goals(m,s.checkpointRecords).every(Boolean));s.index=i;if(!a.passed)break;if(i===s.steps.length-1){s.done=d.done===true;break;}if(Number.isInteger(d.index)&&d.index<=i)break;}
   s.mastered=s.done||d.mastered===true;
   return s;
 }catch{s.message="途中記録を読み込めませんでした。";return s;}}
 function save(storage,s){if(s.locked)return false;try{const raw=storage.getItem(key(s.mission.id));if(raw!==null)try{if(JSON.parse(raw)?.version>1)return false;}catch{}s.mastered=s.mastered||load(storage,s.mission.id).mastered;storage.setItem(key(s.mission.id),JSON.stringify(snapshot(s)));return true;}catch{return false;}}
 function replay(storage,id){const previous=load(storage,id);if(!previous)return null;const s=create(id);s.mastered=previous.mastered;s.locked=previous.locked;return s;}
 const completed=storage=>ids.filter(id=>load(storage,id)?.mastered).length;
 return {ids,scenes,get,key,validate,create,stage,work,allFound,find,choose,answer,checkpointNeeded,checkpointReady,selectLoss,measure,submit,advance,snapshot,load,save,replay,completed};
})();
