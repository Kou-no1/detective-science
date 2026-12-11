// Explicit draft download and import. No browser storage, no network, no approval.
function validateDraftRecord(r,manifestSha256,expected){
 const keys=['scientific','annotations','safety','readability'],states=['hold','approved','revise','reject'];
 if(!r||r.version!==1||r.manifestSha256!==manifestSha256||!r.decisions||Array.isArray(r.decisions)||typeof r.decisions!=='object'||Object.keys(r.decisions).length!==Object.keys(expected).length||![undefined,'draft','final'].includes(r.kind))throw Error('同じ素材パックの記録を選んでください。');
 if(typeof r.reviewer!=='string'||r.reviewer.length>100||typeof r.reviewedAt!=='string'||(r.reviewedAt&&!/^\d{4}-\d{2}-\d{2}$/.test(r.reviewedAt)))throw Error('確認者情報の形式が不正です。');
 for(const [id,sha] of Object.entries(expected)){const d=Object.hasOwn(r.decisions,id)?r.decisions[id]:null;
  if(!d||d.sha256!==sha||!states.includes(d.decision)||!d.checks||typeof d.checks!=='object'||Object.keys(d.checks).length!==keys.length||keys.some(k=>!Object.hasOwn(d.checks,k)||typeof d.checks[k]!=='boolean')||typeof d.note!=='string'||d.note.length>2000)throw Error('画像の照合に失敗しました：'+id);
 }
 return r;
}
function resumeReview(manifestSha256,validate){
 const panel=document.getElementById('review-decisions'),msg=document.getElementById('decision-message');
 if(!panel||!msg)return;
 const rows=[...panel.querySelectorAll('.decision-item')],expected=Object.fromEntries(rows.map(row=>[row.dataset.asset,row.dataset.sha]));
 const get=id=>document.getElementById(id),record=kind=>({version:1,kind,manifestSha256,reviewer:get('reviewer').value.trim(),reviewedAt:get('review-date').value,decisions:Object.fromEntries(rows.map(row=>[row.dataset.asset,{sha256:row.dataset.sha,decision:row.querySelector('input[type=radio]:checked').value,checks:Object.fromEntries([...row.querySelectorAll('[data-check]')].map(c=>[c.dataset.check,c.checked])),note:row.querySelector('textarea').value}]))});
 function refresh(){const counts={hold:0,approved:0,revise:0,reject:0};let ready=0;for(const row of rows){const d=row.querySelector('input[type=radio]:checked').value;counts[d]++;if(d==='approved'&&[...row.querySelectorAll('[data-check]')].every(x=>x.checked)&&row.querySelector('textarea').value.trim())ready++;}get('review-progress').textContent='採用候補 '+counts.approved+'（4項目・根拠確認済み '+ready+'）／ 要修正 '+counts.revise+' ／ 不採用 '+counts.reject+' ／ 保留 '+counts.hold+' ／ 全'+rows.length+'画像';}
 function saveDraft(){const blob=new Blob([JSON.stringify(record('draft'),null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='atlas-review-draft.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg.textContent='途中記録を出力しました。登録・公開は行っていません。';}
 async function restore(file){try{if(!file||file.size>1000000)throw Error('1MB以内の審査記録JSONを選んでください。');const r=validate(JSON.parse(await file.text()),manifestSha256,expected);get('reviewer').value=r.reviewer;get('review-date').value=r.reviewedAt;for(const row of rows){const d=r.decisions[row.dataset.asset];for(const x of row.querySelectorAll('input[type=radio]'))x.checked=x.value===d.decision;for(const x of row.querySelectorAll('[data-check]'))x.checked=d.checks[x.dataset.check];row.querySelector('textarea').value=d.note;}refresh();msg.textContent='審査記録を読み込みました。登録・公開は行っていません。';}catch(e){msg.textContent='読み込みできません：'+e.message;}finally{get('import-review').value='';}}
 get('save-review-draft').addEventListener('click',saveDraft);get('import-review').addEventListener('change',e=>restore(e.target.files[0]));panel.addEventListener('change',refresh);panel.addEventListener('input',refresh);refresh();
}
function attachReviewResume(html,manifestSha256){
 if(!/^[a-f0-9]{64}$/.test(manifestSha256)||!html.includes('id="review-decisions"')||!html.includes('<button id="export-decisions"')||html.includes('id="save-review-draft"'))throw Error('Invalid review HTML or fingerprint');
 const panel='<div class="resume-tools"><p id="review-progress" aria-live="polite"></p><button type="button" id="save-review-draft">途中記録を保存</button><label for="import-review">保存した記録を読み込む（同じパックのみ）</label><input type="file" id="import-review" accept="application/json,.json"><p>途中記録は正式な採用記録ではありません。読み込みに失敗しても入力中の記録は変わりません。</p></div>';
 const css='<style>.resume-tools{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;gap:8px;margin:12px 0;padding:12px;border:1px solid #c6d1d8;border-radius:8px}.resume-tools input{width:100%;min-width:0;max-width:100%;font:inherit}.resume-tools p{overflow-wrap:anywhere}.resume-tools button{justify-self:start}</style>';
 const script='<script>('+resumeReview.toString()+')('+JSON.stringify(manifestSha256)+','+validateDraftRecord.toString()+');</script>';
 return html.replace('</head>',css+'</head>').replace('<button id="export-decisions"',panel+'<button id="export-decisions"').replace('</body>',script+'</body>');
}
module.exports={attachReviewResume,validateDraftRecord};
