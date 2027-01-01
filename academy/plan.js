'use strict';
((A)=>{
 const {$,all,sub,ru,names,doc,put,day,date,iso,btn,wrap,field,input,select,note,pageFn,handlers:H,stats,nums,title,show,hide,safe:e,events}=A;
 const subjects=Object.entries(names),prefs=()=>doc('prefs'),entries=()=>doc('plan',[]),labels=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
 const num=(k,v,min,max)=>input(k,v,'number','min="'+min+'" max="'+max+'" required');
 const weekdays=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
 const check=(k,v,text,full)=>'<label><input type="checkbox" id="'+k+'" '+(full?'aria-label="'+e(full)+'" ':'')+(v?'checked':'')+'>'+e(text)+'</label>';
 const topicList=s=>A.book[s].map(([t],i)=>[i+1,'№ '+(i+1)+' · '+t]);
 const deadline=s=>Date.parse(prefs()[s]?.exam)/86400000;
 const prefTime=[10,15,30,45,60,90,120];
 pageFn('settings',()=>{
  const p=prefs();
  show('Настройки подготовки','<form class="axStack" id="axSettings">'+subjects.map(([s,name])=>'<div class="axStack" role="group" aria-labelledby="subject-'+s+'"><h3 id="subject-'+s+'">'+e(name)+'</h3>'+wrap(field('Цель из 100',input('goal'+s,p[s]?.target||'','number','min="1" max="100"'))+field('Дата экзамена',input('exam'+s,p[s]?.exam,'date'))+field('Уровень',select('start'+s,['Начальный','Средний','Высокий'],p[s]?.level||'Средний')))+check('prior'+s,p[s]?.priority,'Приоритетный предмет')+'</div>').join('')+
  '<h3>Распорядок</h3><div class="axRow" id="axTimes" role="group" aria-label="Время подготовки в день">'+prefTime.map(k=>btn('minutes:'+k,k+' мин')).join('')+btn('customMinutes','Своё')+'</div>'+
  wrap(field('Минут в день',num('minutes',p.minutes||45,5,720))+field('Одно занятие, мин',num('session',p.session||15,5,240)))+
  '<h3>Цели на неделю</h3>'+wrap(field('Учебных дней',num('week',p.week||5,1,7))+field('Занятий',num('sessions',p.sessions||7,1,150)))+
  '<div class="axStack" role="group" aria-labelledby="restDays"><span id="restDays">Дни отдыха</span>'+wrap(labels.map((l,i)=>check('off'+i,p.off?.includes(i),l,weekdays[i])).join(''))+'</div>'+
  '<p class="axNote" id="axRestStatus" role="status"></p><h3>Главная и мотивация</h3>'+check('metrics',p.metrics!==false,'Сводка')+check('continue',p.continue!==false,'Рекомендуем продолжить')+check('badges',p.badges!==false,'Достижения и серия')+
  '<button type="submit" class="axBtn solid">Сохранить и обновить план</button><div id="axSettingsStatus" role="status" class="axNote" hidden></div></form>');
  const schedule=()=>{
   const available=7-labels.filter((_,i)=>$('#off'+i).checked).length,goal=+$('#week').value;
   const note=$('#axRestStatus');
   note.hidden=available>=goal&&available>0;
   note.textContent=!available?'Все дни отмечены для отдыха. План не добавит новых занятий.':available<goal?'Для учёбы доступно '+available+' дн. из '+goal+'. Измени цель или дни отдыха.':''
  };
  const selectMinute=()=>{
   const value=+$('#minutes').value;
   const action=prefTime.includes(value)?'minutes:'+value:'customMinutes';
   for(const button of all('#axTimes button'))button.setAttribute('aria-pressed',String(button.dataset.ax===action))
  };
  $('#minutes').oninput=selectMinute;
  $('#week').oninput=schedule;
  labels.forEach((_,i)=>$('#off'+i).onchange=schedule);
  selectMinute();schedule();
  $('#axSettings').onsubmit=ev=>{
   ev.preventDefault();const settings={off:labels.map((l,i)=>i).filter(i=>$('#off'+i).checked)};
   for(const s of Object.keys(names))settings[s]={target:+$('#goal'+s).value,exam:$('#exam'+s).value,level:$('#start'+s).value,priority:$('#prior'+s).checked};
   for(const k of ['minutes','session','week','sessions'])settings[k]=+$('#'+k).value;
   for(const k of ['metrics','continue','badges'])settings[k]=$('#'+k).checked;
   const status=$('#axSettingsStatus');
   if(!put('prefs',settings)){
    status.hidden=false;status.textContent='Настройки не сохранились. Освободи место и повтори сохранение.';return
   }
   if(!H.replan()){
    status.hidden=false;status.textContent='Настройки сохранены. Для обновления плана освободи место и повтори сохранение.'
   }
  }
 });
 H.customMinutes=()=>{const input=$('#minutes');input.focus();input.select()};
 H.minutes=v=>{const input=$('#minutes');input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))};
 const daysOff=(d,p)=>p.off?.includes((d+3)%7);
 function recentTests(s){
  const data=A.get(A.keys[s]),count=A.book[s].length,byId=new Map(events.filter(a=>a.s===s).map(a=>[a.id,a.n]));
  const papers=(s==='ru'?data.mockHistory:data.papers)||[];
  return papers.map(p=>{
   const map=new Map();
   if(s==='ru'){
    if(p.results?.length!==count&&p.results?.length!==count-1)return;
    p.results.forEach((r,i)=>{if(typeof r?.ok==='boolean')map.set(i+1,r.ok)})
   }else{
    if(p.list?.length!==count||!p.marks)return;
    const numbers=p.list.map(id=>s===sub?A.topic(id):byId.get(id));
    if(new Set(numbers.filter(Boolean)).size!==numbers.filter(Boolean).length)return;
    numbers.forEach((n,i)=>{if(n&&typeof p.marks[i]==='boolean')map.set(n,p.marks[i])})
   }
   return {stamp:p.finished||p.end||p.start||0,map}
  }).filter(Boolean).sort((a,b)=>b.stamp-a.stamp).slice(0,3)
 }
 function candidates(){
  const p=prefs(),result=[];
  for(const [s] of subjects){
   const cfg=p[s]||{},left=deadline(s)-day();
   if(left<0)continue;
   const tests=recentTests(s);
   topicList(s).forEach(([n,name])=>{
    const t=stats(n,s),recent=tests.filter(x=>x.map.has(n)),loss=recent.filter(x=>!x.map.get(n)).length;
    const higher=s==='ru'?n===27:s==='math'?n>12:n>20;
    const timed=t.log.filter(x=>x.seconds>0&&x.unit==null);
    const cost=timed.length?Math.max(1,Math.ceil(A.sum(timed,x=>x.seconds)/timed.length/60)):higher?15:4;
    const difficulty=higher||cost>8?'Развёрнутая работа':t.count>=3&&t.accuracy<.55?'Нужно разобрать основу':'Практика';
    const value=A.points?.(s,n)||1;
    const risk=recent.length?loss/recent.length:t.count?1-t.accuracy:.5;
    const potential=value*risk;
    const urgency=left<=7?25:left<=30?12:left<=60?5:0;
    const reason=loss?'Ошибки в пробниках · '+loss+' из '+recent.length:t.now?'Пора повторить':t.level===1?'Низкая точность':!t.count?'Проверить начальный уровень':day()-t.last>=7?'Больше недели без практики':'Закрепить изученное';
    const weight=t.priority+25*(recent.length?risk:0)+(cfg.priority?15:0)+urgency+(cfg.target||60)/8+(higher&&cfg.level==='Начальный'?-28:0)+potential*20/cost;
    result.push({s,n,name,weight,reason,cost,difficulty,potential})
   })
  }
  return result.sort((a,b)=>b.weight-a.weight)
 }
 A.planCandidates=candidates;
 function build(force=false){
  const p=prefs(),start=day(),all=entries().filter(x=>!(force&&x.auto&&x.day>=start&&!x.done&&!x.skip));
  const end=Math.max(start+29,...subjects.map(([s])=>deadline(s)||start));
  const deadlines=Object.fromEntries(subjects.map(([s])=>[s,deadline(s)]));
  const options=candidates(),seen=new Map(),loads={};
  for(let d=start;d<=Math.min(end,start+730);d++){
   const existing=all.filter(x=>x.day===d&&!x.skip);
   if(daysOff(d,p))continue;
   const used=new Set(all.filter(x=>x.day===d).map(x=>x.s+x.n));
   let free=(p.minutes||45)-existing.reduce((s,x)=>s+x.min,0);
   while(free>=5){
    let best,score=-Infinity;
    for(const x of options){
     if(used.has(x.s+x.n)||d>(deadlines[x.s]||start+29))continue;
     const value=x.weight-(x.cost>Math.min(free,p.session||15)?12:0)-24*(seen.get(x.s+x.n)||0)-18*(loads[x.s]||0)-30*existing.filter(y=>y.s===x.s).length;
     if(value>score){score=value;best=x}
    }
    if(!best)break;
    const {s,n,reason}=best,min=Math.min(free,p.session||15),k=s+n;
    const slot={id:A.uid(),day:d,s,n,reason,min,auto:true,cost:best.cost,difficulty:best.difficulty,potential:best.potential};
    used.add(k);seen.set(k,(seen.get(k)||0)+1);loads[s]=(loads[s]||0)+1;all.push(slot);existing.push(slot);free-=min
   }
  }
  if(!put('plan',all)||!put('generated',start))return null;
  return all
 }
 function getPlan(){
  return doc('generated',0)!==day()?(build(true)??entries()):entries()
 }
 const today=()=>entries().filter(x=>x.day===day()&&!x.skip);
 A.planToday=today;
 A.scheduleFixes=(stamp,rows)=>{
  const p=prefs(),all=entries(),start=day(),end=Math.min(start+29,deadline(sub)||start+29);
  const scheduled=all.filter(x=>!x.skip&&(!x.auto||x.done));
  let count=0,existing=0,missed=0;
  const seen=new Set();
  for(const r of rows){
   const {n}=r;if(seen.has(n))continue;seen.add(n);
   const tag=sub+'-'+stamp+'-'+n;
   if(all.some(x=>x.fix===tag&&!x.skip)){existing++;continue}
   let added=false;
   for(let d=start;d<=end;d++){
    if(daysOff(d,p))continue;
    const tasks=scheduled.filter(x=>x.day===d);
    const free=(p.minutes||45)-A.sum(tasks,x=>x.min);
    if(free<5||tasks.some(x=>x.s===sub&&x.n===n))continue;
    const min=Math.min(free,p.session||15,Math.max(5,Math.ceil((r.seconds||300)/30)));
    const slot={id:A.uid(),day:d,s:sub,n,reason:r.loss?'Разбор пробника · потеряно '+r.loss+' б.':'Проверить сомнения после пробника',min,auto:false,fix:tag,resource:'course',retry:rows.filter(x=>x.n===n).map(x=>x.id).filter(Boolean)};
    all.push(slot);scheduled.push(slot);count++;added=true;break
   }
   if(!added)missed++
  }
  if(count){
   if(!put('plan',all))return {count:0,existing,missed:missed+count};
   build(true);A.paint()
  }
  return {count,existing,missed}
 };
 const open=x=>!x.done&&!x.skip;
 const kinds=[['','Без привязки'],['course','Мини-курс'],['theory','Теория'],['material','Урок и материалы'],['notes','Мои заметки']];
 const fullDate=d=>new Date(d*86400000).toLocaleDateString('ru',{timeZone:'UTC'});
 function revise(x,patch,reason){
  const updated=Date.now(),record={id:A.uid(),time:updated,reason};
  return {...x,...patch,auto:false,updated,history:[...(x.history||[]),record]}
 }
 const scheduleText=(old,d)=>'Срок изменён с '+fullDate(old)+' на '+fullDate(d);
 const history=x=>x.history?.length?'<details><summary>История · '+x.history.length+'</summary>'+x.history.slice().reverse().map(a=>note(new Date(a.time).toLocaleString('ru')+' · '+a.reason)).join('')+'</details>':x.done?note('Завершено '+new Date(x.done).toLocaleString('ru')):'';
 const attachment=x=>kinds.find(([id])=>id&&id===x.resource)?.[1];
 H.slotOpen=id=>{
  const x=entries().find(a=>a.id===id);
  if(x&&attachment(x))A.jump(x.s,(x.resource==='theory'?'go':x.resource)+':'+Number(x.n)+(x.resource==='theory'?':theory':''))
 };
 let calSubject='',calStatus=0;
 const name=x=>x.label||A.book[x.s]?.[x.n-1]?.[0]||'Занятие';
 const slotTitle=x=>e(names[x.s]+' · № '+x.n+' · '+name(x));
 const line=x=>'<div class="axItem" role="group" data-slot="'+e(x.id)+'" aria-label="'+slotTitle(x)+'"><strong>'+slotTitle(x)+'</strong>'+
  note((x.done?'Выполнено':x.skip?'Пропущено · '+x.skip:x.day<day()?'Просрочено':x.priority||x.reason)+' · '+x.min+' мин')+
  (x.difficulty&&open(x)?note(x.difficulty+' · около '+x.cost+' мин на задание'):'')+
  wrap((open(x)?btn('startSlot:'+x.id,'Начать','solid')+btn('slotDone:'+x.id,'Готово'):'')+
   (attachment(x)?btn('slotOpen:'+x.id,attachment(x)):'')+
   (x.link&&/^https?:\/\//i.test(x.link)?'<a target="_blank" rel="noopener noreferrer" href="'+e(x.link)+'">Ссылка</a>':'')+
   btn('editSlot:'+x.id,'Изменить')+(open(x)?btn('moveSlot:'+x.id,'Перенести')+btn('skipSlot:'+x.id,'Пропустить','plain'):btn('returnSlot:'+x.id,'Вернуть в работу')))+history(x)+'</div>';
 const duration=min=>[min>=60?Math.floor(min/60)+' ч':'',min%60||!min?min%60+' мин':''].filter(Boolean).join(' ');
 const monthTitle=key=>{
  const month=new Date(key+'-01T00:00:00Z').toLocaleDateString('ru',{timeZone:'UTC',month:'long'});
  return month[0].toUpperCase()+month.slice(1)+' '+key.slice(0,4)
 };
 const loadTime=slots=>duration(A.sum(slots,x=>x.min));
 const pluralSlots=new Intl.PluralRules('ru');
 const slotCount=n=>n+' '+({one:'занятие',few:'занятия'}[pluralSlots.select(n)]||'занятий');
 function examPlan(list,today){
  return '<details id="axExamPlan"><summary>Общий план до экзамена</summary>'+subjects.map(([s,label])=>{
   const end=deadline(s),limit=Number.isFinite(end)?end:today+29;
   const slots=list.filter(x=>x.s===s&&x.day>=today&&x.day<=limit&&!x.skip).sort((a,b)=>a.day-b.day);
   const months=[...new Set(slots.map(x=>iso(x.day).slice(0,7)))];
   const period=Number.isFinite(end)?'До '+fullDate(end):'Ближайшие 30 дней';
   return '<section><h3>'+e(label)+'</h3>'+note(period+' · '+slotCount(slots.length)+' · '+loadTime(slots))+
    months.map(key=>{
     const items=slots.filter(x=>iso(x.day).startsWith(key));
     return '<details data-month="'+s+'-'+key+'"><summary>'+monthTitle(key)+' · '+loadTime(items)+'</summary>'+
      items.map(x=>note(date(x.day)+' · '+name(x)+' · '+duration(x.min)+(x.done?' · Выполнено':''))).join('')+'</details>'
    }).join('')+'</section>'
  }).join('')+'</details>'
 }
 function planDays(range,today){
  const days=[...new Set(range.map(x=>x.day))];
  return days.map(k=>{
   const jobs=range.filter(x=>x.day===k),scheduled=jobs.filter(x=>!x.skip);
   const count=scheduled.filter(x=>x.done).length+' из '+scheduled.length;
   const summary=[labels[(k+3)%7],date(k),scheduled.length?count:'Пропущено',loadTime(scheduled)];
   return '<details data-day="'+k+'" '+(k===today?'open':'')+'><summary>'+summary.join(' · ')+'</summary>'+jobs.map(line).join('')+'</details>'
  }).join('')
 }
 function view(span,calendar=false){
  const list=getPlan(),d=day(),periods=[[1,'Сегодня'],[7,'Неделя'],[30,'Месяц']];
  if(calendar)periods.push([0,'Все даты']);
  const key=calendar?'calendar:':'plan:';
  const windows='<div id="axPeriods" role="group" aria-label="Период">'+periods.map(([k,l])=>btn(key+k,l)).join('')+'</div>';
  const actions='<div id="axPlanActions">'+btn('editSlot:new','Добавить домашнее задание')+btn('replan','Пересчитать')+btn('settings','Настройки')+'</div>';
  show(calendar?'Календарь и домашние задания':'План подготовки',windows+actions+
   (calendar?wrap(field('Предмет',select('axCalS',[['','Все'],...subjects],calSubject))+field('Статус',select('axCalF',['Все','Только домашние','Просрочено','Выполнено','Осталось']))):'')+
   '<p class="axNote" role="status" id="axPlanSummary"></p><div class="axStack" id="axCalendar"></div>'+examPlan(list,d));
  function update(){
   const s=calendar?calSubject:'',k=calendar?calStatus:0;
   const days=span??([1,2,3].includes(k)?0:7);
   for(const b of all('#axPeriods button'))b.setAttribute('aria-pressed',String(b.dataset.ax===key+days));
   const matches=x=>(!s||x.s===s)&&[true,x.homework,x.day<d&&open(x),x.done,open(x)][k];
   const range=list.filter(x=>(!days||x.day>=d&&x.day<d+days)&&matches(x))
    .sort((a,b)=>k===3?b.done-a.done:a.day-b.day||Number(!!b.homework)-Number(!!a.homework));
   const left=range.filter(open);
   const period=!days?'Все даты':days===1?'Сегодня':date(d)+' – '+date(d+days-1);
   $('#axPlanSummary').textContent=range.length?period+' · '+slotCount(range.length)+' · '+
    (k===3?loadTime(range):'осталось '+loadTime(left)):period;
   const rows=s||k?range.map(x=>note(fullDate(x.day))+line(x)).join(''):planDays(range,d);
   $('#axCalendar').innerHTML=rows||note('Нет занятий за выбранный период.')
  }
  if(calendar){
   $('#axCalF').selectedIndex=calStatus;
   $('#axCalS').onchange=ev=>{calSubject=ev.target.value;update()};
   $('#axCalF').onchange=ev=>{
    calStatus=ev.target.selectedIndex;
    if(calStatus===2&&span){A.run('calendar:0');$('#axCalF').focus();return}
    update()
   }
  }
  update();
  const grid=$('#axCalendar'),term=$('#axExamPlan');
  const foldKey=el=>el.dataset.day||el.dataset.month||el.closest('[data-slot]')?.dataset.slot;
  const folds=()=>[...grid.querySelectorAll('details'),...term.querySelectorAll('details')];
  grid.selection=()=>({s:calSubject,k:calStatus,term:term.open,folds:folds().filter(el=>el.open).map(foldKey)});
  grid.restoreSelection=state=>{
   if(calendar&&(state.s!==calSubject||state.k!==calStatus)){
    calSubject=$('#axCalS').value=state.s;calStatus=$('#axCalF').selectedIndex=state.k;update()
   }
   term.open=state.term;
   const opened=new Set(state.folds);
   for(const el of folds())el.open=opened.has(foldKey(el))
  }
 }
 pageFn('plan',n=>view(+n||1));
 pageFn('calendar',n=>view(n===undefined?null:+n,true));
 H.replan=()=>{
  document.body.classList.toggle("axNoGames",prefs().badges===false);
  if(!build(true))return false;
  A.paint();if($('#axCalendar'))A.rerun();else A.run('plan');
  return true
 };
 function revealSlot(id){
  const row=all('#axCalendar [data-slot]').find(el=>el.dataset.slot===id);
  if(!row)return false;
  const day=row.closest('details');if(day)day.open=true;
  const target=row.querySelector('[data-ax^="editSlot:"]');
  target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
  return true
 }
 H.findSlot=id=>{calSubject='';calStatus=0;A.run('calendar:0');revealSlot(id)};
 function finishEdit(slot){
  A.dashboard();H.back();
  const grid=$('#axCalendar');
  if(!grid||revealSlot(slot.id))return;
  const message=document.createElement('div');
  message.className='axRow';message.setAttribute('role','status');
  message.innerHTML=note('Сохранено на '+fullDate(slot.day)+'. Занятие вне текущей выборки.')+
   btn('findSlot:'+slot.id,'Показать в календаре');
  grid.before(message);message.querySelector('button').focus()
 }
 function change(id,patch,reason){
  const list=entries(),x=list.find(a=>a.id===id);if(!x)return;
  const updated=revise(x,patch,reason);
  if(!put('plan',list.map(a=>a.id===id?updated:a)))return;
  if(doc('active.'+x.s).id===id)put('active.'+x.s,{});
  return updated
 }
 function toggleSlot(id,patch,reason){
  const rows=()=>all('#axCalendar [data-slot]');
  const index=rows().findIndex(row=>row.dataset.slot===id);
  if(!change(id,patch,reason))return;
  A.dashboard();A.rerun();
  const status=$('#axCalF'),remaining=rows();
  if(status&&index>=0&&!remaining.some(row=>row.dataset.slot===id)){
   const next=remaining[Math.min(index,remaining.length-1)];
   (next?.querySelector('[data-ax^="editSlot:"]')||status).focus()
  }
 }
 H.slotDone=id=>toggleSlot(id,{done:Date.now()},'Выполнено вручную');
 H.returnSlot=id=>toggleSlot(id,{done:0,skip:''},'Возвращено в работу');
 H.slotCancel=()=>H.back();
 pageFn('skipSlot',id=>{
  const x=entries().find(a=>a.id===id);if(!x||!open(x))return H.back();
  show('Пропустить занятие',note(names[x.s]+' · '+name(x)+' · '+fullDate(x.day))+
   '<form class="axStack" id="axSkipForm">'+field('Причина пропуска (необязательно)',input('axSkipReason','','text','maxlength="300"'))+
   wrap('<button type="submit" class="axBtn solid">Пропустить</button>'+btn('slotCancel','Отмена'))+'</form>');
  $('#axSkipForm').onsubmit=ev=>{
   ev.preventDefault();const text=$('#axSkipReason').value.trim();
   const saved=change(id,{skip:text||'Пропуск'},text?'Пропуск · '+text:'Пропуск');
   if(saved)finishEdit(saved)
  }
 });
 pageFn('moveSlot',id=>{
  const x=entries().find(a=>a.id===id);if(!x||!open(x))return H.back();
  const base=Math.max(day(),x.day);
  show('Перенести занятие',note(names[x.s]+' · '+name(x)+' · '+fullDate(x.day))+
   wrap(btn('moveBy:1','На день позже')+btn('moveBy:7','На неделю позже'))+
   '<form id="axMove" class="axStack">'+field('Новая дата',input('slotMove',iso(base+1),'date','required min="'+iso(day())+'"'))+'<button class="axBtn solid">Сохранить срок</button></form>'+btn('moveCancel','Отмена'));
  H.moveBy=k=>$('#slotMove').value=iso(base+Number(k));
  H.moveCancel=H.slotCancel;
  $('#axMove').onsubmit=ev=>{
   ev.preventDefault();
   const d=Date.parse($('#slotMove').value)/86400000;
   if(!Number.isFinite(d)||d<day())return;
   if(d===x.day)return H.back();
   const moved=revise(x,{day:d},scheduleText(x.day,d));
   if(!put('plan',entries().map(a=>a.id===id?moved:a)))return;
   build(true);finishEdit(moved)
  }
 });
 pageFn('editSlot',id=>{
  const x=entries().find(x=>x.id===id)||{s:sub,n:1,day:day(),min:15,homework:true,id:A.uid()};
  show('Параметры занятия','<form id="editSlot" class="axStack">'+field('Название',input('slotTitle',x.label))+field('Предмет',select('slotS',subjects,x.s))+field('Тема',select('slotN',topicList(x.s),x.n))+wrap(field('Дата',input('slotD',iso(x.day),'date','required'))+field('Минуты',num('slotM',x.min,1,720)))+field('Приоритет',select('slotP',['Обычный','Высокий','Низкий'],x.priority))+field('Материал по выбранной теме',select('slotResource',kinds,x.resource||''))+field('Дополнительная ссылка',input('slotLink',x.link,'url','pattern="https?://.+" placeholder="https://…"'))+check('slotCheck',x.done,'Выполнено')+wrap('<button class="axBtn solid" type="submit">Сохранить</button>'+btn('slotCancel','Отмена'))+'</form>');
  $('#slotS').onchange=ev=>$('#slotN').innerHTML=A.opt(topicList(ev.target.value));
  $('#editSlot').onsubmit=ev=>{
   ev.preventDefault();
   const updated={...x,s:$('#slotS').value,n:+$('#slotN').value,label:$('#slotTitle').value,link:$('#slotLink').value.trim(),resource:$('#slotResource').value,day:Date.parse($('#slotD').value)/86400000,min:+$('#slotM').value,priority:$('#slotP').value,auto:false,done:$('#slotCheck').checked?x.done||Date.now():0,skip:$('#slotCheck').checked?'':x.skip||''};
   const actions=[];
   if(id==='new')actions.push('Создано задание');
   else if(x.day!==updated.day)actions.push(scheduleText(x.day,updated.day));
   if(x.s!==updated.s||x.n!==updated.n){
    actions.push('Новая тема · '+names[updated.s]+' № '+updated.n);
   }
   if((x.resource||'')!==updated.resource||(x.link||'')!==updated.link)actions.push('Изменены материалы');
   if(!!updated.done!==!!x.done)actions.push(updated.done?'Выполнено вручную':'Возвращено в работу');
   if(id!=='new'&&x.min!==updated.min)actions.push('Длительность · '+x.min+' → '+updated.min+' мин');
   const slot=revise(x,updated,actions.join(' · ')||'Изменены параметры');
   if(x.s!==updated.s||x.n!==updated.n){delete slot.cost;delete slot.difficulty;delete slot.potential}
   if(!put('plan',[...entries().filter(v=>v.id!==id),slot]))return;
   if((x.s!==slot.s||x.n!==slot.n||slot.done||slot.skip)&&doc('active.'+x.s).id===id)put('active.'+x.s,{});
   build(true);finishEdit(slot)
  }
 });
 H.startSlot=id=>{
  const x=entries().find(x=>x.id===id);if(!x||!open(x))return;
  if(x.s!==sub)return A.jump(x.s,'startSlot:'+id);
  const ongoing=doc('active.'+sub);
  const launch=list=>A.launch(list,'По плану · № '+x.n,x.homework?'homework':'practice');
  if(ongoing.id===id&&ongoing.done?.length<ongoing.list?.length)return launch(ongoing.list.filter(v=>!ongoing.done.includes(v)));
  const s=stats(x.n),cost=x.cost?x.cost*60:s.seconds?Math.max(60,s.seconds/s.count):180;
  const amount=ru&&x.n===27?1:Math.min(25,Math.max(1,Math.floor(x.min*60/cost)));
  const pool=A.pool(x.n),retry=(x.retry||[]).filter(id=>pool.includes(id));
   const list=[...new Set([...retry,...A.due().filter(i=>A.topic(i)===x.n),...shuffle(pool)])].slice(0,amount);
  if(!list.length)return;
  put('plan',entries().map(a=>a.id===id?revise(a,{},'Начато · заданий '+list.length):a));
  put('active.'+sub,{id,list,done:[]});launch(list)
 };
 const prev=A.onRecord;
 A.onRecord=a=>{
  prev?.(a);const p=doc('active.'+sub);
  if(!p.id||!p.list.includes(a.id)||p.done.includes(a.id))return;
  const slot=entries().find(x=>x.id===p.id);
  if(!slot||!open(slot)||slot.s!==sub||slot.n!==a.n)return;
  p.done.push(a.id);
  if(p.done.length===p.list.length){
   put('plan',entries().map(x=>x.id===p.id?revise(x,{done:Date.now()},'Выполнено по плану · заданий '+p.done.length):x));put('active.'+sub,{});A.dashboard()
  }else put('active.'+sub,p)
 };
 A.steps=ru?null:sub==='math'?['','Отметь на чертеже известные углы и стороны. Проверь, есть ли прямоугольные треугольники.','Запиши координаты каждого вектора как разность конца и начала.','Проведи высоту и определи форму основания.','Выпиши все равновозможные исходы, отдельно отметь благоприятные.','Запиши противоположное событие. Проверь, независимы ли испытания.','Выпиши ограничения на переменную до преобразования.','Приведи степени к одному основанию или выдели общий множитель.','Уточни, дан график функции или её производной.','Сначала приведи все величины к единицам из условия формулы.','Составь таблицу величин. Обозначь одно неизвестное и вырази остальные через него.','Сними с графика координаты двух точек.','Отметь границы промежутка и выпиши точки, где производная равна нулю.']:['','Выбери ось и запиши начальные координату и скорость.','Наметь все силы и выбери оси для проекций.','Определи систему тел и действие внешних сил.','Укажи ось вращения и плечи сил.'];
 if(!ru)A.steps.push(...(sub==='math'?[
  'Выпиши ограничения и сведи выражения к одной функции. Сначала найди все корни, затем выполни отбор на указанном промежутке.',
  'Сделай отдельный чертёж нужного сечения. Подпиши, из чего следует каждый прямой угол.',
  'Отметь запрещённые значения. Перенеси всё влево и раздели ось нулями числителя и знаменателя.',
  'Заведи таблицу по периодам. Внеси долг до начисления процентов, сумму после начисления и остаток после платежа.',
  'Перенеси на чертёж только известные равенства углов и отрезков. Найди пары треугольников, у которых уже есть общий угол.',
  'Раздели случаи по значениям параметра, при которых меняется степень уравнения или его область определения.',
  'Проверь несколько допустимых малых значений. Запиши наблюдаемое ограничение через делимость, чётность или оценку.'
 ]:[
  'Перепиши каждое утверждение как проверяемое соотношение и подпиши единицы на осях графика.',
  'Составь две колонки для начального и конечного состояний. Отметь, какие величины сохраняются.',
  'Переведи температуру в кельвины и проверь, меняется ли количество вещества.',
  'Разбей процесс на участки нагревания, охлаждения и фазовых переходов.',
  'Для каждого утверждения отметь постоянные величины и величины, которые нужно сравнить.',
  'Подпиши оси диаграммы. Если изображён график p(V), отметь, где газ расширяется и где сжимается.',
  'Отметь знаки зарядов и направление поля. Если дана цепь, назови узлы и отдели параллельные ветви.',
  'Укажи направление магнитного поля и угол с током или нормалью к контуру. При индукции сравни потоки.',
  'Для луча построй нормаль. Для волны подпиши скорость, частоту и длину волны с единицами.',
  'Запиши закон для каждого утверждения и проверь, что остаётся постоянным в описанном опыте.',
  'Для каждой величины вырази её через изменяемый параметр и неизменные данные.',
  'Запиши зарядовое и массовое числа. Для ядерной реакции отдельно составь баланс каждого числа.',
  'Определи, что сравнивается — частицы, фотоны или состояния атома. Переведи энергии в общие единицы.',
  'Определи раздел физики для каждого утверждения. Проверь ограничения применяемого закона.',
  'Найди цену деления шкалы, затем отдельно выпиши указанную погрешность и единицы.',
  'Подчеркни исследуемый фактор и измеряемую величину. Остальные условия выбранных опытов должны совпадать.',
  'Выпиши исходное изменение и величину, о которой спрашивают. Свяжи их законом, указав его условия.',
  'Выдели тело или систему тел, укажи силы и выбери удобную ось проекций.',
  'Перечисли участвующие тела и отметь, какие из них получают энергию и какие отдают.',
  'Нарисуй состояния газа и подпиши p, V, T. Проверь, неизменна ли масса.',
  'Изобрази схему процесса. Подпиши направления полей или токов и выбери участок, о котором спрашивают.',
  'Раздели движение на этапы. Для каждого укажи систему отсчёта, внешние силы и условие применимости выбранного закона.'
 ]));
 const setup=A.setup;
 A.setup=()=>{setup?.();document.body.classList.toggle('axNoGames',prefs().badges===false)};
})(School);
