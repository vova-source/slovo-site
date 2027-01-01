'use strict';
((A)=>{
 const {sub,$,names,safe:e,stats,sum,perc,day,iso,date,events,nums,title,statuses,handlers:H,pageFn,show,btn,wrap,field,input,select,note}=A;
 const concernTypes=[['sure','Ошибки при уверенном ответе'],['doubt','Сомнения'],['guess','Угадывания'],['help','С подсказкой']];
 function concerns(list){
  const items=[];
  for(const a of list){
   const flags=[];
   if(!a.ok&&a.conf==='sure')flags.push('sure');
   if(a.conf==='doubt')flags.push('doubt');
   if(a.guess||a.conf==='guess')flags.push('guess');
   if(a.help)flags.push('help');
   if(!flags.length)continue;
   const tags=flags.map(k=>({sure:'Уверен',doubt:'Сомневаюсь',guess:'Угадал',help:'С подсказкой'})[k]);
   items.push('<div class="axItem" data-issues="'+flags.join(' ')+'">'+
    '<strong>'+e((a.n?'№ '+a.n:'Игра')+' · '+(a.ok?'Верно':'Ошибка')+' · '+tags.join(' · '))+'</strong>'+
    note(stamp(a.day)+(a.n&&title(a.n)?' · '+title(a.n):''))+btn('detail:'+a.uid,'Разбор')+'</div>')
  }
  return '<details id="axUncertain"><summary>Ложные знания и неуверенные ответы · '+items.length+'</summary>'+
   (items.length?field('Что разобрать',select('axConfidenceFilter',[['all','Все случаи'],...concernTypes]))+
    '<p id="axConfidenceCount" class="axNote" role="status"></p>'+items.reverse().join(''):
    note('За этот период нет ответов с сомнениями, подсказками, угадыванием или ошибками при уверенном ответе.'))+'</details>'
 }
 function enableConcerns(){
  const filter=$('#axConfidenceFilter');if(!filter)return;
  const rows=Array.from($('#axUncertain').querySelectorAll('[data-issues]'));
  filter.onchange=()=>{
   let count=0;
   for(const el of rows){
    el.hidden=filter.value!=='all'&&!el.dataset.issues.split(' ').includes(filter.value);
    if(!el.hidden)count++
   }
   $('#axConfidenceCount').textContent='Показано '+count+' из '+rows.length
  };
  filter.onchange()
 }
 const daily=(rows,d)=>rows.filter(a=>a.day===d);
 const format=s=>!s?'—':s<60?s+' с':(s>=3600?Math.floor(s/3600)+' ч ':'')+Math.floor(s%3600/60)+' мин'+(s%60?' '+s%60+' с':'');
 const stamp=d=>Number.isFinite(d)?new Date(d*86400000).toLocaleDateString('ru',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—';
 const label=(a,b)=>a===b?stamp(a):stamp(a)+' — '+stamp(b);
 const percent=(num,total)=>total?Math.round(num*100/total):null;
 const metrics={total:'Попытки',unique:'Разные задания',correct:'Верные ответы',errors:'Ошибки',first:'С первой попытки, %',average:'Среднее время, с',seconds:'Время работы, с',again:'Повторные ошибки',hints:'С подсказкой',mastery:'Освоено тем',mocks:'Пробники, первичные баллы'};
 const periods=[[1,'Сегодня'],[-1,'Вчера'],[7,'7 дней'],[30,'30 дней'],[90,'90 дней'],[-7,'Неделя'],[-30,'Месяц'],[0,'Всё время'],[-2,'Указать даты']];
 let span=7,end=day(),from=end-6,metric='total',table=[],heatEnd=end;
 const month=(d,offset=0)=>{const v=new Date(d*86400000);return Date.UTC(v.getUTCFullYear(),v.getUTCMonth()+offset,1)/86400000};
 function range(d){
  if(span===-30){from=month(d);end=Math.min(day(),month(d,1)-1)}
  else if(span===-7){from=d-(d+3)%7;end=Math.min(day(),from+6)}
  else{
   end=d;
   from=span===0?events.reduce((a,x)=>x.day>0?Math.min(a,x.day):a,(A.mocks?.()||[]).reduce((a,x)=>x.day>0?Math.min(a,x.day):a,d)):end-(span===-2?30:Math.max(1,span))+1
  }
  heatEnd=end
 }
 // Identify first attempts once, before slicing the timeline into chart intervals.
 function history(log){
  const first=new Set(),again=new Set(),seen=new Set(),missed=new Set();
  for(const a of log){
   if(!seen.has(a.id))first.add(a);
   if(!a.ok){if(missed.has(a.id))again.add(a);missed.add(a.id)}
   seen.add(a.id)
  }
  return rows=>{
   const r={total:rows.length,correct:0,errors:0,hints:0,again:0,newIds:0,firstOk:0,alone:0,seconds:0,count:0,unique:new Set(rows.map(a=>a.id)).size};
   for(const a of rows){
    if(a.ok)r.correct++;else r.errors++;
    if(again.has(a))r.again++;
    if(a.help)r.hints++;else if(!a.guess&&!a.legacy)r.alone++;
    if(first.has(a)){r.newIds++;if(a.ok&&!a.help&&!a.guess)r.firstOk++}
    if(Number.isFinite(a.seconds)&&a.seconds>0){r.seconds+=a.seconds;r.count++}
   }
   r.average=r.count?Math.round(r.seconds/r.count):null;r.first=percent(r.firstOk,r.newIds);
   if(!r.count)r.seconds=null;
   return r
  }
 }
 // Replay into a private queue. A later mistake must not lower a past week's level.
 function timeline(log){
  let cursor=0;
  const queue=new Map(),topics=new Map(nums().map(n=>[n,{n,ids:new Set(),first:0,independent:0,solid:0,count:0}]));
  return dayEnd=>{
   while(cursor<log.length&&log[cursor].day<=dayEnd){
    const a=log[cursor++],t=topics.get(a.n);if(!t)continue;
    A.applyTo(a,queue);
    const good=a.ok&&!a.guess&&!a.help;
    t.count++;t.last=a.day;
    if(good&&a.conf!=='doubt')t.solid++;
    if(!t.ids.has(a.id)){
     t.ids.add(a.id);if(good)t.first++;if(a.unit==null)t.independent++
    }
   }
   for(const t of topics.values()){t.now=0;t.due=Infinity}
   for(const c of queue.values()){
    if(c.mastered)continue;
    const t=topics.get(c.n);if(!t)continue;
    t.due=Math.min(t.due,c.due);if(c.due<=dayEnd)t.now++
   }
   for(const t of topics.values()){
    t.unique=t.ids.size;t.level=A.mastery(t)
   }
   return topics
  }
 }
 // Both layouts use the export rows. The full table stays available for comparing columns.
 const orders=[['attempts','Больше попыток'],['errors','Больше ошибок'],['number','По номеру'],['priority','По приоритету']];
 let allColumns=false,order='attempts';
 function sortTopics(){
  const [header,...topics]=table;
  const column={attempts:2,errors:5,priority:12}[order];
  topics.sort((a,b)=>(column?b[column]-a[column]:0)||a[0]-b[0]);
  table=[header,...topics]
 }
 function topicReport(){
  sortTopics();
  const headers=table[0];
  function body(line){
   const [n,name,total,,,errors,accuracy]=line;
   const summary=total?'<span>Попытки <b>'+total+'</b></span><span>Ошибки <b>'+errors+'</b></span><span>Точность <b>'+e(accuracy)+'</b></span>':'Нет попыток';
   return '<tr data-number="'+n+'"><td><button type="button" class="axBtn" data-ax="topic:'+n+'" aria-label="№ '+n+' · '+e(name)+'">№ '+n+'</button></td>'+
    '<th scope="row">'+e(name)+'<span class="axQuickStats">'+summary+'</span></th>'+
    line.slice(2).map(v=>'<td>'+e(v)+'</td>').join('')+'</tr>'
  }
  return '<section class="axTopicReport"><div class="axTopicHead"><h3 id="axTopicTitle">По заданиям</h3>'+
   '<label><input id="axAllColumns" type="checkbox" aria-controls="axByTopic"'+(allColumns?' checked':'')+'>Все столбцы</label>'+
   '<select id="axTopicOrder" aria-label="Сортировка заданий">'+A.opt(orders,order)+'</select></div>'+
   '<div id="axColumnNav" hidden><button class="axBtn" type="button" aria-label="Предыдущие столбцы" aria-controls="axByTopic">←</button>'+
   '<span>Листать столбцы</span><button class="axBtn" type="button" aria-label="Следующие столбцы" aria-controls="axByTopic">→</button></div>'+
   '<div class="axScroll" role="region" aria-labelledby="axTopicTitle"'+(allColumns?' tabindex="0"':'')+'>'+
   '<table id="axByTopic" aria-labelledby="axTopicTitle" class="'+(allColumns?'':'axBrief')+'"><thead><tr>'+
   headers.map(v=>'<th scope="col">'+e(v)+'</th>').join('')+'</tr></thead><tbody>'+
   table.slice(1).map(body).join('')+'</tbody></table></div></section>'
 }
 function syncColumns(){
  const nav=$('#axColumnNav');
  if(!nav)return;
  const region=nav.nextElementSibling,max=region.scrollWidth-region.clientWidth;
  nav.hidden=!allColumns||max<2;
  nav.firstElementChild.setAttribute('aria-disabled',String(region.scrollLeft<=1));
  nav.lastElementChild.setAttribute('aria-disabled',String(region.scrollLeft>=max-1))
 }
 window.addEventListener('resize',syncColumns);
 function render(){
  const log=events.filter(x=>x.s===sub&&x.day<=end).sort((a,b)=>a.day-b.day||a.t-b.t);
  const series=history(log),snapshot=timeline(log),current=log.filter(x=>x.day>=from),r=series(current);
  const cal=span===-7||span===-30;
  const prevFrom=span===-30?month(from,-1):span===-7?from-7:from-(end-from+1);
  const prevEnd=cal&&end===day()&&end+1<(span===-7?from+7:month(from,1))?Math.min(from-1,prevFrom+end-from):from-1;
  const previous=log.filter(x=>x.day>=prevFrom&&x.day<=prevEnd),prior=series(previous);
  const dots=[],delta=Math.max(1,Math.ceil((end-from+1)/45));
  if(metric==='mocks'){
   for(const m of A.mocks?.()||[])if(m.day>=from&&m.day<=end)dots.push({a:m.day,b:m.day,v:m.score,info:m.result})
  }else for(let a=from;a<=end;a+=delta){
   const b=Math.min(end,a+delta-1),v=series(current.filter(x=>x.day>=a&&x.day<=b));
   if(metric==='mastery')v.mastery=[...snapshot(b).values()].filter(t=>t.level>=4).length;
   const info=metric==='total'?'Верно '+v.correct+' · Ошибок '+v.errors:metric==='first'?v.firstOk+' из '+v.newIds+' новых':metric==='average'||metric==='seconds'?'С замером времени · '+v.count:'Попыток · '+v.total;
   dots.push({a,b,v:v[metric],info})
  }
  const topics=snapshot(end);
  const rows=nums().map(n=>{
   const t=topics.get(n),stats=series(current.filter(a=>a.n===n)),old=series(previous.filter(a=>a.n===n));
   const change=old.total>=3&&stats.total>=3?percent(stats.correct,stats.total)-percent(old.correct,old.total):null;
   const accuracy=stats.total?stats.correct/stats.total:.5;
   const priority=Math.round(40*(1-accuracy)+Math.min(30,t.now*10)+Math.min(20,(end-(t.last||0))*2)+Math.min(10,stats.errors*2));
   return {...t,...stats,priority,change}
  }).sort((a,b)=>b.priority-a.priority);
  const row=x=>[x.n,title(x.n),x.total,x.unique,x.correct,x.errors,perc(x.correct,x.total),perc(x.firstOk,x.newIds),format(x.average),statuses[x.level],stamp(x.last),stamp(x.due),x.priority];
  table=[['№','Тема','Попытки','Разные','Верно','Ошибок','Точность','С первой попытки','Среднее время','Уровень','Последний раз','Повтор','Приоритет'],...rows.map(row)];
  const changes=(t,items,showDelta=false)=>'<h3>'+t+'</h3>'+wrap(items.map(x=>btn('topic:'+x.n,'№ '+x.n+(showDelta?' · '+(x.change>0?'+':'')+x.change+' п. п.':''))).join('')||note('Пока нет подходящих тем'));
  const times=Object.entries(names).map(([k,v])=>[v,stats(0,k,from,end).seconds]);
  const seconds=sum(times,x=>x[1]);
  const breakdown=times.map(([name,time])=>'<div class="axShare"><strong>'+e(name)+'</strong><span>'+format(time)+(time?' · '+perc(time,seconds):'')+'</span><progress aria-label="'+e(name)+'" class="axLearnBar" value="'+time+'" max="'+(seconds||1)+'"></progress></div>').join('');
  const cols=(line,heading=false)=>'<tr>'+line.map(v=>heading?'<th>'+e(v)+'</th>':'<td>'+e(v)+'</td>').join('')+'</tr>';
  const summary=x=>[x.total,perc(x.correct,x.total),x.errors,perc(x.firstOk,x.newIds),format(x.average),format(x.seconds)];
  const now=summary(r),prev=summary(prior);
  const comparison=span===0?'':'<details id="axComparison" '+(cal?'open':'')+'><summary>Сравнить с '+(span===-7?'прошлой неделей':span===-30?'прошлым месяцем':'предыдущим периодом')+'</summary><div class="axScroll"><table>'+
   cols(['Показатель','Сейчас','Ранее'],true)+['Попытки','Точность','Ошибки','С первой попытки','В среднем','Всего времени'].map((name,i)=>cols([name,now[i],prev[i]])).join('')+'</table></div>'+note('Ранее · '+label(prevFrom,prevEnd))+'</details>';
  show('Аналитика · '+names[sub],wrap(field('Период',select('axPeriod',periods,span))+field('График',select('axMetric',Object.entries(metrics),metric)))+
   (span===-2?wrap(field('С',input('axFrom',iso(from),'date'))+field('По',input('axTo',iso(end),'date'))+btn('period','Применить')):'')+
   (cal?wrap(btn('axShift:-1',span===-7?'← Неделя':'← Месяц')+(end<day()?btn('axShift:1',span===-7?'Неделя →':'Месяц →')+btn('axShift:0','Сегодня','plain'):'')):'')+
   '<strong>'+label(from,end)+' · попыток '+r.total+' · заданий '+r.unique+' · верно '+r.correct+' · ошибок '+r.errors+'</strong>'+
   note('С первой попытки '+perc(r.firstOk,r.newIds)+' · В среднем '+format(r.average)+' · Всего '+format(r.seconds)+' · Самостоятельно '+r.alone+' · С подсказкой '+r.hints)+
   (r.total?'':note('Нет записей за этот период. История до подключения общего журнала может быть неполной.'))+
   '<div class="axChart" role="group" aria-label="'+e(metrics[metric])+'"></div><div id="axDay" aria-live="polite"></div>'+comparison+
   '<details id="axActivity"><summary>Активность по дням и время по предметам</summary><div id="axHeatRange"></div><div class="axHeat"></div>'+breakdown+note('Время указано для ответов с активным таймером. Прочерк означает, что замеров нет.')+'</details>'+
   concerns(current)+
   '<details id="axTrends"><summary>Карта тем</summary>'+changes('Слабые',rows.filter(x=>x.total>=3&&x.level===1))+changes('Освоены',rows.filter(x=>x.level>=4))+
   (span===0?note('Выбери неделю, месяц или даты для сравнения динамики тем.'):note('Изменение точности относительно прошлого периода в процентных пунктах. В каждом периоде нужно хотя бы три попытки.')+
    changes('Растут быстрее всего',rows.filter(x=>x.change>0).sort((a,b)=>b.change-a.change),true)+changes('Есть спад',rows.filter(x=>x.change<0).sort((a,b)=>a.change-b.change),true))+
   changes('Пора повторить',rows.filter(x=>x.now))+changes('Меньше трёх попыток',rows.filter(x=>x.total<3))+'</details>'+
   wrap(btn('forecast','Пробники и прогноз','solid')+btn('map','Связи тем')+btn('xlsx','В Excel'))+
   topicReport()+
   note('Первая попытка учитывается в день первого записанного ответа на задание. Подсказка или угадывание исключают успех с первой попытки. Уровень, последнее занятие и повтор показаны на конец выбранного периода.'),true);
  enableConcerns();
  const grid=$('#axByTopic'),region=grid.parentElement,nav=$('#axColumnNav');
  const moveColumns=direction=>{
   const pinned=grid.rows[0].cells[0].offsetWidth;
   region.scrollLeft+=direction*Math.max(1,region.clientWidth-pinned-12);
   syncColumns()
  };
  nav.firstElementChild.onclick=()=>moveColumns(-1);
  nav.lastElementChild.onclick=()=>moveColumns(1);
  region.onscroll=syncColumns;
  syncColumns();
  $('#axTopicOrder').onchange=ev=>{
   order=ev.target.value;
   sortTopics();
   const body=$('#axByTopic tbody');
   const rows=new Map(Array.from(body.rows,tr=>[+tr.dataset.number,tr]));
   body.append(...table.slice(1).map(([n])=>rows.get(n)));
   region.scrollLeft=0
  };
  $('#axAllColumns').onchange=ev=>{
   allColumns=ev.target.checked;
   grid.classList.toggle('axBrief',!allColumns);
   region.scrollLeft=0;
   if(allColumns)region.tabIndex=0;else region.removeAttribute('tabindex');
   syncColumns()
  };
  const refreshFilter=el=>{
   const focused=document.activeElement===el;
   render();
   if(focused)$('#'+el.id).focus({preventScroll:true})
  };
  $('#axPeriod').onchange=ev=>{span=+ev.target.value;range(day()-(span===-1?1:0));refreshFilter(ev.target)};
  $('#axMetric').onchange=ev=>{metric=ev.target.value;refreshFilter(ev.target)};
  const max=metric==='first'?100:dots.reduce((v,x)=>Math.max(v,x.v||0),1);
  const detail=x=>label(x.a,x.b)+' · '+metrics[metric]+' — '+(x.v??'нет данных')+' · '+x.info;
  $('.axChart').innerHTML=dots.map((x,j)=>'<button data-ax="point:'+j+'" aria-label="'+e(detail(x))+'" title="'+e(detail(x))+'"><i style="height:'+Math.max(2,x.v/max*85)+'%;opacity:'+(x.v==null?.2:1)+'"></i><small>'+(dots.length<10?e(date(x.a)):'')+'</small></button>').join('')||note('Нет завершённых пробников');
  $('.axChart').classList.toggle('axEmptyPlot',!dots.some(x=>x.v>0));
  H.point=j=>{
   const x=dots[j];if(!x)return;
   $('#axDay').textContent=detail(x);
   const chart=$('.axChart'),active=chart.children[j];
   for(const b of chart.children)b.setAttribute('aria-pressed',String(b===active));
   chart.scrollLeft+=active.getBoundingClientRect().left-chart.getBoundingClientRect().left-chart.clientWidth/2+active.clientWidth/2
  };
  if(dots.length)H.point(dots.length-1);
  const byDay=new Map();
  for(const a of current)byDay.set(a.day,(byDay.get(a.day)||0)+1);
  const heat=()=>{
   const left=Math.max(from,heatEnd-365);
   $('#axHeatRange').innerHTML=wrap((left>from?btn('heatMove:-1','← Раньше'):'')+note(label(left,heatEnd))+(heatEnd<end?btn('heatMove:1','Позже →'):''));
   $('.axHeat').innerHTML=Array.from({length:heatEnd-left+1},(_,j)=>{
    const d=left+j,k=byDay.get(d)||0;
    return '<button style="opacity:'+Math.min(1,.18+k/8)+'" data-ax="heat:'+d+'" aria-label="'+iso(d)+' · '+k+'" title="'+iso(d)+' · '+k+'"></button>'
   }).join('')
  };
  H.heatMove=k=>{heatEnd=Math.min(end,heatEnd+Number(k)*366);heat()};heat()
 }
 H.axShift=k=>{range(+k===0?day():+k<0?from-1:end+1);render()};
 H.period=()=>{const a=Date.parse($('#axFrom').value)/86400000,b=Date.parse($('#axTo').value)/86400000;if(!(a<=b&&a>0&&b<=day()))return alert('Проверь даты начала и конца периода.');from=a;end=heatEnd=b;render()};
 H.heat=d=>{span=-2;from=end=heatEnd=+d;render()};
 H.xlsx=()=>A.exportSheet(table);
 pageFn('analysis',render);
 pageFn('badges',()=>{
  const p=A.doc('prefs'),log=stats().log,week=stats(0,sub,day()-6).log;
  const sessions=week.filter((a,i)=>!i||a.day!==week[i-1].day||a.t-week[i-1].t>30*60000).length;
  const days=new Set(week.map(a=>a.day)),done=nums().filter(n=>stats(n).level>=4);
  const fixed=[...A.cards.values()].filter(c=>c.s===sub&&c.bad&&c.last.ok&&!c.last.guess&&!c.last.help);
  const best=Math.max(0,...[...new Set(log.map(a=>a.day))].map(d=>daily(log,d).filter(a=>a.ok).length));
  show('Достижения',p.badges===false?note('Игровые отметки отключены.')+btn('settings','Настройки'):note('За 7 дней — '+days.size+' учебных дней из '+(p.week||5))+note('Занятий '+sessions+' из '+(p.sessions||7)+'. После перерыва в 30 минут начинается новое занятие.')+note('Самостоятельно исправлено '+fixed.length+' · Рекорд за день '+best+' верных ответов')+tagsFor(done)+btn('analysis','Сравнить результаты'))
 });
 const tagsFor=ns=>wrap(ns.map(n=>btn('topic:'+n,'Освоено № '+n)).join('')||note('После пяти разных задач с точностью от 80% здесь появятся освоенные темы.'));
})(School);
