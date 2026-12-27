'use strict';
((A)=>{
 const {ru,sub,stats,day,date,events,title,nums,handlers:H,doc,put,show,pageFn,wrap,btn,field,input,note,$}=A;
 const points=(s,n)=>s==='ru'?(n===27?22:[8,22].includes(n)?2:1):s==='math'?(n<=12?1:[2,3,2,2,3,4,4][n-13]):(n<=20?[5,6,9,10,14,15,17,18].includes(n)?2:1:[3,2,2,3,3,4][n-21]);
 function score(id,n,raw,ok){
  const max=points(sub,n);if(ok)return max;
  if(!raw||max!==2||sub==='math'||sub==='physics'&&n>20)return 0;
  const v=raw.replace(/[\s,;]+/g,''),key=String(A.item(id)?.key||'').split('|');
  return Math.max(0,...key.map(k=>{
   if(!/^\d+$/.test(v)||!/^\d+$/.test(k))return 0;
   if(sub==='physics'&&[5,9,14,18].includes(n)){
    const bag=[...k];let misses=0;
    for(const c of v){const i=bag.indexOf(c);if(i<0)misses++;else bag.splice(i,1)}
    return +(Math.max(misses,bag.length)===1)
   }
   return +(v.length===k.length&&[...v].filter((x,i)=>x!==k[i]).length<=(ru?2:1))
  }))
 }
 function results(p){
  const rows=ru?p.results.map((x,i)=>({id:examData(p,i+1).id,n:i+1,raw:p.raw[i],ok:x.ok})):p.list.map((id,i)=>({id,n:A.topic(id),raw:p.inputs[i],ok:p.marks[i]})).filter(x=>x.n<=firstPart);
  return rows.map(r=>({...r,earned:score(r.id,r.n,r.raw,r.ok),max:points(sub,r.n)}))
 }
 function mocks(){
  const list=ru?state.mockHistory||[]:state.papers.filter(p=>p.list.length===ns.length&&new Set(p.list.map(A.topic)).size===ns.length);
  const verified=doc('verified.'+sub);
  return list.map(p=>{
   const rows=results(p),score=A.sum(rows,r=>r.earned),max=A.sum(rows,r=>r.max),stamp=ru?p.finished:p.start;
   return {p,score,max,day:day(stamp),result:score+' из '+max+' за краткие ответы',stamp,test:verified[stamp],full:!!p.timed||!ru&&!!p.end,rows}
  }).sort((a,b)=>a.stamp-b.stamp)
 }
 Object.assign(A,{points,mocks,results,earned:score});
 pageFn('forecast',()=>{
  const list=mocks(),last=list.at(-1),goal=doc('prefs')[sub]?.target;
  const scores=list.filter(x=>x.full&&x.test!==undefined).slice(-5).map(x=>x.test);
  const avg=Math.round(A.sum(scores,x=>x)/scores.length);
  const loss=nums().map(n=>{
   const t=stats(n),missing=list.slice(-5).map(m=>m.rows.find(r=>r.n===n)).filter(Boolean);
   const possible=missing.length?A.sum(missing,x=>x.max-x.earned)/missing.length:0;
   return {n,t,possible}
  }).sort((a,b)=>b.possible-a.possible||b.t.priority-a.t.priority);
  show('Пробники и прогноз',note('Цель — '+(goal||'не задана')+' · '+(last?last.result:'Нет полных пробников'))+
   (scores.length>=3?'<h3>'+Math.min(...scores)+'–'+Math.max(...scores)+' тестовых баллов</h3>'+note('Средний результат '+avg+' · Последний '+scores.at(-1)+(goal?' · До цели '+Math.max(0,goal-avg):'')+' · Надёжность '+(scores.length>=5?'средняя':'низкая'))+note('Ориентир по размаху последних '+scores.length+' полных работ. Это не гарантия результата.'):note('Для прогноза нужны три полных пробника с таймером и подтверждёнными итоговыми баллами.'))+
   note('Краткие ответы оценены по спецификациям ФИПИ 2027. Развёрнутые проверяет эксперт. Без проверенной шкалы укажи итог из проверенной работы вручную.')+
   '<a href="https://fipi.ru/ege/demoversii-specifikacii-kodifikatory" target="_blank" rel="noopener">Спецификации ФИПИ</a>'+
   list.slice().reverse().map(m=>'<div class="axItem">'+date(m.day)+' · '+m.result+(m.full?wrap(field('Проверено из 100',input('verified'+m.stamp,m.test,'number','min="0" max="100"'))+btn('verify:'+m.stamp,'Сохранить')):note('Без таймера'))+'</div>').join('')+
   '<h3>Где теряются баллы</h3>'+note('Средняя потеря первичных баллов за номер в последних пяти работах. Это верхняя оценка возможного прироста при исправлении всех ошибок.')+loss.filter(x=>x.possible).map(x=>wrap(btn('course:'+x.n,'№ '+x.n+' · '+title(x.n))+note(x.possible.toFixed(1)+' б. · '+(x.t.accuracy<.4?'Разобрать основы':'Закрепить правило')))).join('')+btn('exams','Новый пробник','solid'))
 });
 H.verify=k=>{
  const v=$('#verified'+k);if(!v.value||!v.checkValidity())return v.reportValidity();
  put('verified.'+sub,{...doc('verified.'+sub),[k]:+v.value});A.rerun()
 }
})(School);
