'use strict';
// Common mathematics and physics practice. Use local calendar days, including across DST.
const studyPlan=(()=>{
 const today=(t=Date.now())=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
 const active=()=>drafts().find(p=>!p.finished&&(p.daily||p.name==='Задания дня'));
 const pending=()=>School.loaded&&School.due?School.due().filter(id=>!state.wrong.includes(id)&&ids.get(id)?.[1]<=firstPart):Object.keys(state.recall||{}).map(Number).filter(id=>ids.has(id)&&state.recall[id]?.due<=today()&&!state.wrong.includes(id)).sort((a,b)=>state.recall[a].due-state.recall[b].due);
 function recordResult(id,ok){
  const t=ids.get(id);if(!t)return;
  if(!Array.isArray(state.recentAnswers))state.recentAnswers=[];
  const day=today();
  state.recentAnswers.push([day,id,!!ok]);
  if(state.recentAnswers.length>1500)state.recentAnswers.splice(0,state.recentAnswers.length-1500);
  if(t[1]>firstPart)return;
  const queue=state.recall??={},old=queue[id];
  const card=School.cards.get(School.sub+':'+id);
  if(card){if(card.mastered)delete queue[id];else queue[id]={due:card.due,stage:card.stage};return}
  if(!ok){queue[id]={due:day,stage:0};return}
  if(old?.due>day||!old&&!state.wrong.includes(id))return;
  const stage=old?.stage||0;
  if(stage>=3)delete queue[id];
  else queue[id]={stage:stage+1,due:day+[1,3,7][stage]};
 }
 function dailyTasks(){
  const wrong=state.wrong.map(id=>ids.get(id)).filter(t=>t&&t[1]<=firstPart);
  const due=pending().map(id=>ids.get(id)),taken=new Set(),numbers=new Set(),rows=[],reasons=[];
  function add(t,label){
   if(!t||taken.has(t[0])||rows.length>=5)return;
   taken.add(t[0]);numbers.add(t[1]);rows.push(t);reasons.push(label);
  }
  for(const t of wrong){if(rows.length>=2)break;if(!numbers.has(t[1]))add(t,'Работа над ошибками')}
  for(const t of due){if(rows.length>=3)break;add(t,'Повторение по расписанию')}
  const seen=new Set(state.done),history=state.recentAnswers||[];
  const candidates=shuffle(ns.slice(0,firstPart)).map(n=>{
   const recent=history.filter(a=>ids.get(a[1])?.[1]===n).slice(-10);
   const weight=recent.filter(a=>!a[2]).length/(2+recent.length);
   const coverage=byN[n].filter(t=>seen.has(t[0])).length/byN[n].length;
   return {n,weight,coverage};
  }).sort((a,b)=>b.weight-a.weight||a.coverage-b.coverage);
  for(const {n,weight} of candidates){
   if(rows.length>=5)break;
   if(numbers.has(n))continue;
   const pool=byN[n].filter(t=>!taken.has(t[0])&&!state.wrong.includes(t[0])&&!state.recall?.[t[0]]);
   const t=pick(pool,1)[0];
   add(t,weight?'Закрепление темы':t&&seen.has(t[0])?'Повторение':'Новая задача');
  }
  if(rows.length<5)for(const t of pick(db.filter(t=>t[1]<=firstPart&&!taken.has(t[0])),5-rows.length))add(t,'Повторение');
  return {rows,reasons};
 }
 function open(){
  const p=active();
  if(p){resumeAt(drafts().indexOf(p));return}
  const {rows,reasons}=dailyTasks();
  begin(rows,'Задания дня','practice',0,{daily:true,reasons});
  update();
 }
 function updateHome(){
  const p=active(),last=state.lastDaily;
  const hint=$('#hint-sun');
  const done=last?.day===today();
  const count=p?completed(p):done?last.total:0;
  const total=p?p.list.length:done?last.total:5;
  hint.textContent=p?(count===total?'Открыть итоги':'Продолжить · '+count+' из '+total):done?'Готово · ещё 5 задач':'5 задач';
  studyTools.meter(hint,count,total);
  const toRepeat=pending();
  const errors=state.wrong.filter(id=>ids.has(id));
  studyTools.review(errors,toRepeat,id=>[ids.get(id)[1],titles[ids.get(id)[1]]],list=>begin(list.map(id=>ids.get(id)),'Повторение'));
 }
 function stats(){
  const hist=Array.isArray(state.recentAnswers)?state.recentAnswers:[];
  const jobs=pending().length;
  if(!hist.length&&!jobs)return '';
  const day=today();
  const counts=Array.from({length:7},(_,j)=>{
   const ts=day-6+j,rows=hist.filter(a=>a[0]===ts);
   return {ts,count:rows.length,ok:rows.filter(a=>a[2]).length};
  });
  const max=Math.max(1,...counts.map(d=>d.count));
  const format=d=>new Date(d.ts*86400000).toLocaleDateString('ru',{weekday:'short',timeZone:'UTC'});
  return '<section class="weekActivity"><h3>За последние 7 дней</h3><div class="dayBars">'+counts.map((d,i)=>
   '<button data-day-index="'+i+'" aria-pressed="'+(i===6)+'" aria-label="'+format(d)+', попыток '+d.count+', верно '+d.ok+'"><b>'+d.count+'</b><span><i style="height:'+d.count/max*100+'%"><em style="height:'+(d.count?100*d.ok/d.count:0)+'%"></em></i></span>'+format(d)+'</button>').join('')+
   '</div><div class="dayStats" aria-live="polite"></div></section>'+(jobs?btn('due','Пора повторить · '+jobs,'soft','again'):'');
 }
 function week(){
  const box=$('.weekActivity');if(!box)return;
  function select(i){
   const rows=state.recentAnswers.filter(a=>a[0]===today()-6+i);
   const mistakes=rows.filter(a=>!a[2]).length;
   const title=new Date((today()-6+i)*86400000).toLocaleDateString('ru',{day:'numeric',month:'long',timeZone:'UTC'});
   box.querySelectorAll('[data-day-index]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.dayIndex===i)));
   box.querySelector('.dayStats').textContent=title+(rows.length?' · Задач '+new Set(rows.map(a=>a[1])).size+' · Верно '+(rows.length-mistakes)+' · Ошибок '+mistakes:' · Нет записанных ответов');
  }
  box.onclick=e=>{const b=e.target.closest('[data-day-index]');if(b)select(+b.dataset.dayIndex)};
  select(6);
 }
 return {recordResult,open,updateHome,pending,stats,week,today};
})();
