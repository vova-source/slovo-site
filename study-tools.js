'use strict';
const studyTools=(()=>{
 function meter(hint,count,total){
  let m=hint.nextElementSibling;
  if(!m?.classList.contains('lessonMeter')){
   m=document.createElement('span');m.className='lessonMeter';m.setAttribute('aria-hidden','true');hint.after(m);
  }
  m.hidden=!count;
  if(count)m.innerHTML=Array.from({length:total},(_,i)=>'<i'+(i<count?' class="finished"':'')+'></i>').join('');
 }
 function review(errors,due,topic,start){
  const study=document.getElementById('study');
  let area=document.getElementById('upNext');
  if(!area){
   area=document.createElement('section');area.id='upNext';area.setAttribute('aria-label','На повторение');study.after(area);
  }
  const ids=[...new Set([...errors,...due])];
  area.hidden=!ids.length;
  area.replaceChildren();
  if(!ids.length)return;
  const grouped=new Map();
  for(const id of ids){
   const [n,title]=topic(id);
   if(!grouped.has(n))grouped.set(n,{n,title,items:[]});
   grouped.get(n).items.push(id);
  }
  const list=[...grouped.values()].sort((a,b)=>b.items.length-a.items.length);
  const label=document.createElement('b');label.textContent='На повторение · '+ids.length;
  area.append(label);
  const topics=document.createElement('div');topics.className='repairTopics';
  for(const g of list.slice(0,2)){
   const b=document.createElement('button');
   b.textContent='№ '+g.n+' · '+g.title;b.title=b.textContent;
   b.onclick=()=>start(g.items.slice(0,10));topics.append(b);
  }
  area.append(topics);
  const run=document.createElement('button');run.className='soft';
  run.textContent=ids.length>10?'Начать с 10':'Повторить';
  run.onclick=()=>start(ids.slice(0,10));area.append(run);
 }
 // Each result is linked to its original exam item. Retrying never mutates the paper.
 function report(dialog,rows,retry,previous=''){
  const bar=dialog.querySelector('.paperActions');if(!bar)return;
  const details=[...bar.parentElement.children].filter(e=>e.matches('details'));
  if(rows.length!==details.length)return;
  const candidates=rows.filter(r=>r.review);
  for(const r of rows)r.error=r.review&&!r.skip&&!r.guess;
  const tabs=document.createElement('div');tabs.className='paperTabs';
  const repeat=document.createElement('button');repeat.className='primary';
  const filters=[['','Все'],['error','Ошибки'],['skip','Пропуски'],['guess','Наугад'],['grade','Самопроверка']];
  function select(key){
   const active=key?candidates.filter(r=>r[key]):candidates;
   repeat.hidden=!active.length;
   repeat.textContent=(key?'Решить выбранные':'Повторить задания')+' · '+active.length;
   repeat.onclick=()=>retry(active.map(r=>r.id));
   details.forEach((d,i)=>d.hidden=!!key&&!rows[i][key]);
   tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===key)));
  }
  for(const [key,label] of filters){
   const count=key?rows.filter(r=>r[key]).length:rows.length;
   if(!count||key&&count===rows.length)continue;
   const b=document.createElement('button');b.dataset.view=key;b.textContent=label+' · '+count;
   b.onclick=()=>select(key);tabs.append(b);
  }
  if(tabs.childElementCount>1)bar.append(tabs);
  if(candidates.length)bar.append(repeat);
  select([...tabs.children].some(b=>b.dataset.view===previous)?previous:'');
 }
 return {meter,review,report};
})();
