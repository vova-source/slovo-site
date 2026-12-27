'use strict';
((A)=>{
 const {ru,sub,stats,day,date,events,title,nums,handlers:H,doc,put,show,pageFn,wrap,btn,field,input,note,$}=A;
 const points=(s,n)=>s==='ru'?(n===27?22:[8,22].includes(n)?2:1):s==='math'?(n<=12?1:[2,3,2,2,3,4,4][n-13]):(n<=20?[5,6,9,10,14,15,17,18].includes(n)?2:1:[3,2,2,3,3,4][n-21]);
 function score(id,n,raw,ok){
  const max=points(sub,n);if(ok)return max;
  if(!raw||max!==2||sub==='math'||sub==='physics'&&n>20)return 0;
  const v=raw.replace(/[\s,;]+/g,''),key=String(A.item(id)?.key||'').split(/[|;]/);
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
 const writtenKey='written.'+sub;
 function paperData(p,custom=ru&&!!p.items,grades=doc(writtenKey),verified=doc('verified.'+sub)){
  const stamp=ru?(custom?p.end||Number(p.finished):p.finished):p.start;
  const ids=custom?p.items.map(x=>x.id):ru?Array.from({length:p.results.length+1},(_,i)=>examData(p,i+1)?.id):p.list;
  const limit=ru?26:firstPart;
  const all=ids.map((id,i)=>{
   const n=ru&&!custom?i+1:A.topic(id),manual=n>limit,max=points(sub,n);
   const raw=(custom?p.items[i].raw:ru?p.raw?.[i]:p.inputs[i])||'';
   const ok=custom?p.items[i].ok:ru?p.results[i]?.ok:p.marks[i];
   const given=grades[stamp]?.[i],checked=Number.isInteger(given)&&given>=0&&given<=max;
   const earned=manual?(checked?given:null):score(id,n,raw,ok);
   const seconds=p.elapsed?.[i];
   return {id,i,n,max,raw,ok,manual,earned,loss:earned===null?null:max-earned,blank:!raw.trim(),flag:!!(p.flags?.[i]||p.guesses?.[i]||p.results?.[i]?.guess),seconds:Number.isFinite(seconds)&&seconds>=0?seconds:null}
  });
  const rows=all.filter(x=>!x.manual),written=all.filter(x=>x.manual),graded=all.filter(x=>x.earned!==null);
  const complete=!custom&&all.length===nums().length&&new Set(all.map(x=>x.n)).size===all.length&&all.every(x=>nums().includes(x.n));
  const total=A.sum(graded,x=>x.earned),outOf=A.sum(graded,x=>x.max),pending=all.length-graded.length;
  const earned=A.sum(rows,x=>x.earned),max=A.sum(rows,x=>x.max),test=verified[stamp];
  return {p,score:earned,max,stamp,day:day(stamp),result:earned+' из '+max+' за краткие ответы',complete,full:complete&&(ru?!!p.timed:!!p.end),test:Number.isInteger(test)&&test>=0&&test<=100?test:undefined,all,rows,written,total,outOf,pending}
 }
 function mocks(){
  const list=ru?state.mockHistory||[]:state.papers||[],grades=doc(writtenKey),verified=doc('verified.'+sub);
  return list.filter(p=>ru?p.results?.length===26:p.list?.length===nums().length)
   .map(p=>paperData(p,false,grades,verified)).filter(m=>m.complete&&Number.isFinite(m.stamp)).sort((a,b)=>a.stamp-b.stamp)
 }
 const results=p=>paperData(p).rows;
 Object.assign(A,{points,mocks,results,earned:score,paperData});
 function forecastInfo(list){
  const recent=list.filter(m=>m.full&&m.test!==undefined&&m.day<=day()&&day()-m.day<=90).slice(-5);
  if(recent.length<3)return {recent};
  const values=recent.map(x=>x.test),low=Math.min(...values),high=Math.max(...values);
  const avg=Math.round(A.sum(values,v=>v)/values.length),last=values.at(-1),change=last-values.at(-2);
  const reasons=[];
  if(values.length<5)reasons.push('меньше пяти работ');
  if(high-low>10)reasons.push('разброс больше 10 баллов');
  if(day()-recent.at(-1).day>30)reasons.push('последней работе больше месяца');
  if(new Set(recent.map(m=>m.day)).size<3)reasons.push('работы выполнены менее чем за три разных дня');
  return {recent,low,high,avg,last,change,reasons}
 }
 function priorities(list){
  const recent=list.slice(-5),metrics=new Map(nums().map(n=>[n,stats(n)]));
  const weak=s=>s?.count>=3&&s.accuracy<.55;
  const rows=[];
  for(const [n,t] of metrics){
   const attempts=recent.map(m=>m.all.find(x=>x.n===n)).filter(r=>r&&r.loss!==null);
   if(!attempts.length)continue;
   const possible=A.sum(attempts,x=>x.loss)/attempts.length;
   if(!possible)continue;
   const times=attempts.filter(r=>r.seconds>0&&!r.blank).map(r=>r.seconds).sort((a,b)=>a-b);
   const mid=Math.floor(times.length/2);
   const minutes=times.length?Math.max(1,Math.ceil((times[mid]+times[(times.length-1)-mid])/120)):null;
   const gaps=(A.prerequisites?.(n)||[]).filter(k=>weak(metrics.get(k)));
   const manual=attempts[0].manual;
   const base=weak(t)||gaps.length||attempts.length>=3&&possible>attempts[0].max/2;
   const group=base?'base':!manual&&times.length>=2&&minutes<=5?'quick':'repeat';
   const rank=possible/(minutes||(manual?15:5));
   rows.push({n,possible,rank,group,gaps,minutes,count:attempts.length})
  }
  return rows.sort((a,b)=>b.rank-a.rank||b.possible-a.possible||a.n-b.n)
 }
 Object.assign(A,{forecastInfo,priorities});
 function summary(list,goal){
  const {recent,low,high,avg,last,change,reasons}=forecastInfo(list);
  if(recent.length<3)return note('Для прогноза нужны три полных пробника с таймером и подтверждёнными баллами за последние 90 дней. Сейчас '+recent.length+' из 3.');
  return '<div class="axItem"><strong>Ориентир · '+(low===high?low:low+'–'+high)+' из 100</strong>'+
   note('Средний балл '+avg+' · Последний '+last+' ('+(change>0?'+':'')+change+' к предыдущему)'+(goal?' · До цели по среднему '+Math.max(0,goal-avg):''))+
   note('Надёжность · '+(reasons.length?'низкая — '+reasons.join(', '):'средняя — пять недавних работ с разбросом до 10 баллов'))+
   note('Показаны минимум и максимум на последних полных работах с таймером за 90 дней. В выборке '+recent.length+'. Результат на экзамене может выйти за эти границы.')+'</div>'
 }
 function advice(list){
  const rows=priorities(list);
  if(!rows.length)return list.length?note('У проверенных заданий последних работ нет потерь.'):'';
  const top=rows.slice(0,3);
  const group=(id,heading)=>{
   const matches=rows.filter(x=>x.group===id);
   if(!matches.length)return '';
   return '<details class="axPriorities" open><summary>'+heading+' · '+matches.length+'</summary>'+matches.map(x=>
    '<div class="axItem">'+wrap(btn('course:'+x.n,'№ '+x.n+' · '+title(x.n))+btn('similar:'+x.n,'Тренировка'))+
    note('В среднем потеряно '+x.possible.toFixed(1).replace('.',',')+' перв. б. · Проверено работ '+x.count+' · '+(x.minutes?'Обычно '+x.minutes+' мин':'Время неизвестно'))+
    (x.gaps.length?wrap('Сначала повтори '+x.gaps.map(n=>btn('course:'+n,'№ '+n)).join('')):'')+'</div>'
   ).join('')+'</details>'
  };
  return '<h3>С чего начать</h3>'+wrap(top.map(x=>btn('course:'+x.n,'№ '+x.n)).join(''))+
   note('Если устранить все ошибки в этих номерах, можно вернуть в среднем до '+A.sum(top,x=>x.possible).toFixed(1).replace('.',',')+' перв. б. за работу.')+
   '<details><summary>Как выбраны темы</summary>'+note('Берём до пяти последних полных вариантов, только проверенные ответы. Сортируем по средней потере первичных баллов за минуту решения. Время — медиана попыток без пропусков. Если замеров нет, для сортировки отводим 5 минут на краткий ответ и 15 на развёрнутый.')+
   note('Короткая практика — два замера или больше и медиана до 5 минут. К основам возвращаемся, если точность по теме или её предпосылкам ниже 55% за 3 и более попытки либо в среднем потеряно больше половины баллов за 3 и более работы.')+'</details>'+
   group('quick','Короткая практика')+group('base','Разобрать основы')+group('repeat','Закрепить на заданиях')
 }
 pageFn('forecast',()=>{
  const list=mocks(),last=list.at(-1),goal=doc('prefs')[sub]?.target;
  const history=list.slice().reverse().map(m=>'<div class="axItem">'+date(m.day)+' · '+m.result+
   wrap(btn('examReview:'+m.stamp,'Разбор по номерам')+(m.full?field('Проверено из 100',input('verified'+m.stamp,m.test,'number','min="0" max="100" step="1"'))+btn('verify:'+m.stamp,'Сохранить'):note('Без таймера')))+'</div>');
  show('Пробники и прогноз',note('Цель — '+(goal||'не задана')+' · '+(last?last.result:'Нет полных пробников'))+
   summary(list,goal)+wrap(btn('exams','Новый пробник','solid')+btn('settings','Цель и сроки'))+
   (history.length?'<h3>История работ</h3>'+history.slice(0,3).join('')+(history.length>3?'<details><summary>Более ранние работы · '+(history.length-3)+'</summary>'+history.slice(3).join('')+'</details>':''):'')+
   advice(list)+
   note('Краткие ответы оценены по спецификациям ФИПИ 2027. За развёрнутые ответы внеси оценку преподавателя. Итог из 100 укажи по проверенной работе. Чтобы убрать балл, очисти поле и сохрани.')+
   '<a href="https://fipi.ru/ege/demoversii-specifikacii-kodifikatory" target="_blank" rel="noopener">Спецификации ФИПИ</a>')
 });
 H.verify=k=>{
  const v=$('#verified'+k);if(!v.reportValidity())return;
  const values=doc('verified.'+sub);
  if(v.value==='')delete values[k];else values[k]=+v.value;
  if(put('verified.'+sub,values))A.rerun()
 }
})(School);
