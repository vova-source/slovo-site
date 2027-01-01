'use strict';
((A)=>{
 const {$,all,ru,sub,names,doc,put,day,date,events,cards,title,nums,pool,safe:e,handlers:H}=A;
 const paths={
  target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l6-6m-1 1V4l3-2v2h2l-2 3z',
  plan:'M3 6l1.5 1.5L8 4m-5 9 1.5 1.5L8 11m-5 9 1.5 1.5L8 18M12 6h9m-9 7h9m-9 7h9',
  filter:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu:'M3 5h18M3 12h18M3 19h18',
  home:'M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1z',
  exams:'M12 22a9 9 0 1 0 0-18 9 9 0 1 0 0 18ZM12 9v4l3 2M9 2h6m4 4 2-2',
  analysis:'M3 3v17q0 1 1 1h17M8 16v-5m6 5V5m6 11V8',
  errors:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v6m0 3.5v.1',
  repeat:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
  notes:'M6 3h13q1 0 1 1v16q0 1-1 1H6q-1 0-1-1V4q0-1 1-1ZM3 8h4m-4 8h4m3-8h6m-6 4h5',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1',
  badges:'M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0ZM8 15l-2 7 6-3 6 3-2-7M9 9l2 2 4-4',
  bank:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  pdf:'M6 8V3h12v5M6 17H4q-2 0-2-2v-5q0-2 2-2h16q2 0 2 2v5q0 2-2 2h-2M6 14h12v7H6zM18 11h.1',
  sync:'M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6M21 13a9 9 0 0 1-16 5l-2-3m0 6v-6h6',
  transfer:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
  down:'m6 9 6 6 6-6'
 };
 const symbol=key=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
 const btn=(action,label,c='')=>'<button type="button" class="axBtn '+c+'" data-ax="'+e(action)+'">'+e(label)+'</button>';
 const opt=(list,v)=>list.map(it=>{const [id,name]=Array.isArray(it)?it:[it,it];return '<option '+(String(id)===String(v)?'selected ':'')+'value="'+e(id)+'">'+e(name)+'</option>'}).join('');
 const select=(id,list,v)=>'<select id="'+e(id)+'">'+opt(list,v)+'</select>';
 const field=(label,input)=>'<label class="axField">'+e(label)+input+'</label>';
 const input=(id,v='',type='text',extra='')=>'<input type="'+type+'" id="'+id+'" value="'+e(v)+'" '+extra+'>';
 const wrap=s=>'<div class="axRow">'+s+'</div>',note=s=>'<p class="axNote">'+e(s)+'</p>';
 const perc=(x,n)=>n?Math.round(100*x/n)+'%':'—';
 const sum=(a,fn)=>a.reduce((s,x)=>s+(fn(x)||0),0);
 const statuses=['Не изучено','Слабая тема','Изучается','Требует повторения','Освоено','Уверенное владение'];
 const mastery=({count,solid,now,independent,first,unique})=>!count?0:solid/count<.55?1:now?3:independent>=10&&solid/count>=.9&&first/unique>=.8?5:independent>=5&&solid/count>=.8?4:2;
 A.mastery=mastery;
 function summarize(n,log,due,today){
  const seen=new Set();
  let ok=0,solid=0,first=0,independent=0,seconds=0;
  for(const a of log){
   const unassisted=a.ok&&!a.help&&!a.guess;
   if(a.ok)ok++;
   if(unassisted&&a.conf!=='doubt')solid++;
   seconds+=a.seconds||0;
   if(seen.has(a.id))continue;
   seen.add(a.id);
   if(unassisted)first++;
   if(a.unit==null)independent++
  }
  const count=log.length,unique=seen.size,now=due.filter(c=>c.due<=today).length;
  const last=log.at(-1)?.day||0,accuracy=count?ok/count:0;
  const level=mastery({count,solid,now,independent,first,unique});
  const priority=Math.round(40*(1-(count?solid/count:.5))+Math.min(30,now*10)+Math.min(20,(today-last)*2)+Math.min(10,(count-ok)*2));
  return {n,count,ok,errors:count-ok,unique,first,solid,due,now,last,seconds,accuracy,level,priority,log}
 }
 const stats=(n,s=sub,from=0,to=Infinity)=>summarize(n,
  events.filter(a=>a.s===s&&(!n||a.n===n)&&a.day>=from&&a.day<=to),
  [...cards.values()].filter(c=>c.s===s&&(!n||c.n===n)&&!c.mastered),day());
 // Share one pass between the header and all visible topics, only for this render.
 function catalogStats(){
  const today=day(),groups=new Map(),recent={seconds:0,ok:0,errors:0,count:0};
  function group(n){
   let bucket=groups.get(n);
   if(!bucket){bucket={log:[],due:[]};groups.set(n,bucket)}
   return bucket
  }
  for(const a of events){
   if(a.s!==sub||!(a.day>=0))continue;
   group(a.n).log.push(a);
   if(a.day>=today-6){
    recent.seconds+=a.seconds||0;
    recent.count++;
    if(a.ok)recent.ok++;else recent.errors++
   }
  }
  for(const c of cards.values())if(c.s===sub&&!c.mastered)group(c.n).due.push(c);
  function topic(n){
   const bucket=group(n);
   return bucket.summary??=summarize(n,bucket.log,bucket.due,today)
  }
  return {topic,recent}
 }
 let box,back=[],current='',returning=false,trigger;
 // Store only the position and destination, never form contents or student answers.
 function position(){
  const frame={path:current,top:box.scrollTop};
  const review=box.querySelector('#axReview');
  if(review)frame.review=review.selection();
  const schedule=box.querySelector('#axCalendar');
  if(schedule)frame.schedule=schedule.selection();
  const el=trigger||document.activeElement;
  if(current==='analysis'){
   frame.folds=Array.from(box.querySelectorAll('details'),d=>d.open);
   frame.concern=box.querySelector('#axConfidenceFilter')?.value;
   frame.point=Array.from(box.querySelectorAll('.axChart button')).findIndex(b=>b.getAttribute('aria-pressed')==='true');
   frame.left=box.querySelector('#axByTopic')?.parentElement.scrollLeft||0
  }
  if(!box.querySelector('.axBody')?.contains(el)||!el.getClientRects().length)return frame;
  const rect=el.getBoundingClientRect();
  if(!trigger&&(rect.bottom<=box.querySelector('.axTop').getBoundingClientRect().bottom||rect.top>=box.getBoundingClientRect().bottom))return frame;
  if(el.dataset.ax){
   frame.action=el.dataset.ax;
   if(schedule)frame.slot=el.closest('[data-slot]')?.dataset.slot;
   if(review&&el.dataset.ax.startsWith('detail:'))frame.reviewIndex=Array.from(review.querySelectorAll('[data-ax^="detail:"]')).indexOf(el);
   frame.index=sameAction(frame.action).indexOf(el)
  }else if((current==='analysis'||review||schedule||isNotesView(current))&&el.matches('summary,select,input')){
   frame.control=Array.from(box.querySelectorAll('summary,select,input')).indexOf(el)
  }else return frame;
  frame.offset=el.getBoundingClientRect().top-box.getBoundingClientRect().top;
  return frame
 }
 const sameAction=action=>Array.from(box.querySelectorAll('.axBody [data-ax]')).filter(el=>el.dataset.ax===action);
 function uncover(el){
  const top=box.querySelector('.axTop').getBoundingClientRect().bottom+6;
  const bottom=box.getBoundingClientRect().bottom-6,rect=el.getBoundingClientRect();
  if(rect.top<top)box.scrollTop+=rect.top-top;
  else if(rect.bottom>bottom&&rect.height<=bottom-top)box.scrollTop+=rect.bottom-bottom
 }
 function restore(frame){
  if(!box.open||current!==frame.path)return;
  if(frame.review)box.querySelector('#axReview')?.restoreSelection(frame.review);
  if(frame.schedule)box.querySelector('#axCalendar')?.restoreSelection(frame.schedule);
  if(current==='analysis'&&frame.folds){
   box.querySelectorAll('details').forEach((d,i)=>{if(i<frame.folds.length)d.open=frame.folds[i]});
   const concern=box.querySelector('#axConfidenceFilter');
   if(concern&&frame.concern){concern.value=frame.concern;concern.onchange()}
   if(frame.point>=0)H.point(frame.point);
   const table=box.querySelector('#axByTopic');
   if(table)table.parentElement.scrollLeft=frame.left
  }
  let el=frame.action?sameAction(frame.action)[frame.index]||(frame.slot&&sameAction('editSlot:'+frame.slot)[0]):
   frame.control>=0&&box.querySelectorAll('summary,select,input')[frame.control];
  if(!el&&frame.reviewIndex>=0){
   const next=box.querySelectorAll('#axReview [data-ax^="detail:"]');
   el=next[Math.min(frame.reviewIndex,next.length-1)]||box.querySelector('#axCause')||box.querySelector('#axScope')
  }
  if(el)for(let parent=el.closest('details');parent;parent=parent.parentElement.closest('details'))parent.open=true;
  box.scrollTop=frame.top;
  if(!el||el.disabled||!el.getClientRects().length)return;
  box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-frame.offset;
  el.focus({preventScroll:true});uncover(el)
 }
 function show(name,content,wide=false){
  box.className='ax'+(wide?' wide':'');
  box.innerHTML='<header class="axTop">'+(back.length?btn('back','Назад'):'')+'<h2 id="axDialogTitle" tabindex="-1">'+e(name)+'</h2><button type="button" class="axExit" aria-label="Закрыть" data-ax="exit">×</button></header><section class="axBody">'+content+'</section>';
  if(!box.open)showStudyDialog(box,trigger||document.activeElement);
  box.scrollTop=0;box.querySelector('#axDialogTitle').focus({preventScroll:true});
 }
 function leaveLesson(){if(A.task?.course)A.task=A.task.previousTask}
 // Keep the original slovoCourses history key for existing tabs. Only passive
 // views can be restored. Positions stay in memory, bounded by the current path.
 const viewFrames=[];
 let viewDepth=0;
 function saveView(){
  if(viewDepth===back.length+1&&box.open)viewFrames[viewDepth-1]=position()
 }
 function isNotesView(path){
  if(path==='notes')return true;
  const match=typeof path==='string'&&/^notes:([1-9]\d*)(?::(\d+))?$/.exec(path);
  return !!match&&nums().includes(+match[1])&&(!match[2]||Number.isSafeInteger(+match[2]))
 }
 const isPlanView=path=>/^(?:plan(?::(?:1|7|30))?|calendar(?::(?:0|1|7|30))?)$/.test(path);
 const isHistoryView=path=>{
  if(isPlanView(path))return true;
  if(['courses','map','analysis','badges','repeat','errors'].includes(path)||isNotesView(path)||taskTool(path))return true;
  const match=typeof path==='string'&&/^(?:course|map|topic|repeat|errors):([1-9]\d*)$/.exec(path);
  return !!match&&nums().includes(Number(match[1]))
 };
 // Task tools can be reopened only over the same live exercise.
 // Never reconstruct an attempt or its input from browser history.
 function taskTool(path){
  return A.task&&(history.state?.overlay||history.state?.slovoTask)&&
   (path==='notes:'+A.task.n+':'+A.task.id||path==='scratch'||path==='reportIssue'||path==='mode'||
    path==='similar:'+A.task.n+':'+A.task.id||
    (A.task.attempt?.uid&&path==='detail:'+A.task.attempt.uid&&/^[a-z0-9]+-[a-z0-9]+$/.test(A.task.attempt.uid))||
    (path==='taskHint'&&A.task.hintLevel))&&
   !!document.querySelector('dialog.axSolving[open]:not(#academy)')
 }
 function pushView(paths){
  if(!paths.every(isHistoryView))return;
  const entry={...history.state,slovoCourses:paths};
  if(paths.length===1&&taskTool(paths[0]))entry.slovoTaskTool=A.task.id;
  history.pushState(entry,'');
  viewDepth=paths.length;
  viewFrames.length=viewDepth-1;
  for(let i=0;i<viewFrames.length;i++)viewFrames[i]=back[i]
 }
 function dismiss(){
  saveView();
  leaveLesson();if(box.open)box.close();current='';back=[];viewDepth=0
 }
 function hide(){
  const depth=viewDepth,entry=history.state;
  dismiss();
  // Opening theory or practice pushes its own entry in the same handler.
  if(depth)queueMicrotask(()=>{
   if(!box.open&&history.state===entry)history.go(-depth)
  })
 }
 function restoreView(event){
  if(!A.loaded)return;
  const entry=history.state,paths=entry?.slovoCourses;
  const base=!entry?.overlay&&!entry?.slovoTask;
  const attached=!base&&paths?.length===1&&taskTool(paths[0])&&entry.slovoTaskTool===A.task.id;
  const valid=(base||attached)&&Array.isArray(paths)&&paths.length&&
   paths.length<=24&&paths.length<history.length&&paths.every(isHistoryView);
  if(event?.type==='popstate'&&viewDepth&&back.length>=viewDepth&&(base||taskTool(back[0]?.path))){
   const parent=back.slice(0,viewDepth).map(frame=>frame.path);
   stepBack();
   pushView(parent);
   return
  }
  if(!valid){if(viewDepth)dismiss();return}
  const path=paths.at(-1);
  if(viewDepth===paths.length&&current===path)return;
  saveView();
  const frames=paths.map((path,i)=>viewFrames[i]?.path===path?viewFrames[i]:{path,top:0});
  const frame=frames.pop();
  back=frames;
  viewDepth=paths.length;
  returnTo(frame)
 }
 window.addEventListener('popstate',restoreView);
 window.addEventListener('pageshow',restoreView);
 function run(path){
  const [key,...args]=path.split(':');
  if(!H[key])return;
  // Switching a date range changes the open calendar, not the stack of dialogs.
  if(!returning&&box.open&&isPlanView(current)&&isPlanView(path)&&current.split(':')[0]===key){
   current=path;H[key](...args);
   if(viewDepth===back.length+1){
    history.replaceState({...history.state,slovoCourses:[...back.map(frame=>frame.path),path]},'')
   }
   box.querySelector('#axPeriods [aria-pressed=true]')?.focus({preventScroll:true});
   return
  }
  const remember=!returning&&A.pages.has(key)&&isHistoryView(path)&&(
   box.open?viewDepth>0&&viewDepth<24&&current!==path&&back.length+1===viewDepth:
   (history.state?.overlay||history.state?.slovoTask)?taskTool(path):!document.querySelector('dialog[open]')
  );
  if(A.pages.has(key)){
   leaveLesson();
   if(!returning&&current&&current!==path&&box.open)back.push(position());
   current=path;
  }
  H[key](...args);
  if(remember&&box.open&&current===path)pushView([...back.map(frame=>frame.path),path])
 }
 A.pages=new Set();
 function pageFn(key,fn){A.pages.add(key);H[key]=fn}
 function rerun(){
  if(!current)return;
  if((isNotesView(current)||isPlanView(current))&&box.open)return returnTo(position());
  run(current)
 }
 function returnTo(frame){
  returning=true;
  try{run(frame.path);restore(frame)}finally{returning=false}
 }
 function stepBack(){
  const frame=back.pop();if(frame)returnTo(frame)
 }
 H.exit=hide;H.back=()=>{
  if(!back.length)return;
  const tracked=viewDepth===back.length+1;
  saveView();
  stepBack();
  if(tracked){viewDepth--;history.back()}
 };
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-ax]');if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  trigger=b;
  try{run(b.dataset.ax)}finally{trigger=null}
 },true);
 const groups=[
  ['Обучение',['home','Главная'],['plan','План на сегодня'],['all','Задания'],['courses','Мини-курсы'],['hw','Домашние задания'],['exams','Пробники'],['games','Игры']],
  ['Моя подготовка',['analysis','Аналитика'],['errors','Ошибки'],['repeat','Повторение'],['saved','Избранное'],['notes','Мои заметки'],['calendar','Календарь'],['badges','Достижения']],
  ['Материалы',['bank','Банк заданий'],['videos','Видеоуроки'],['files','Конспекты'],['pdf','Практика PDF'],['tools','Справочник'],['essay','Сочинение']],
  ['Система',['settings','Настройки'],['sync','Синхронизация'],['transfer','Перенос данных']]
 ];
 const navIcons={all:'grid',courses:'cap',hw:'book',games:ru?'pad':'game',saved:'save',videos:'video',files:'file',tools:'book',essay:'pen',settings:'sliders'};
 const currentSection=()=>ru?($('#catalog').hidden?'games':page):tab;
 const topInset=()=>$('header .bar').parentElement.offsetHeight+12;
 function markSection(){
  const nav=$('#axNav');if(!nav)return;
  let key=currentSection();
  if(key==='all'){
   // Short filtered lists may reach the footer before the heading can align under the header.
   const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-32;
   if(scrollY<1||(!bottom&&$('main .tools')?.getBoundingClientRect().top>topInset()+45))key='home'
  }
  if(key==='wrong')key='errors';
  if(nav.dataset.section===key)return;
  nav.dataset.section=key;
  nav.querySelectorAll('[data-ax^="nav:"]').forEach(el=>{
   const active=el.dataset.ax==='nav:'+key;
   el.classList.toggle('here',active);
   if(active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')
  })
 }
 function reachCatalog(home=false,keyboard=false){
  const tools=$('main .tools');if(!tools)return;
  const top=home?0:scrollY+tools.getBoundingClientRect().top-topInset();
  window.scrollTo({top:Math.max(0,top),behavior:'instant'});
  if(keyboard){
   const dest=home?$('main h1'):tools.querySelector('h2,.physToggle [aria-pressed="true"]');
   if(dest?.offsetWidth){
    if(dest.matches('h1,h2'))dest.tabIndex=-1;
    dest.focus({preventScroll:true})
   }
  }
  markSection()
 }
 function menu(){
  const nav=$('#axNav'),prefs=doc('menu');
  nav.innerHTML=groups.map(([g,...links],j)=>'<details '+(prefs[j]??j<2?'open':'')+'><summary>'+e(g)+symbol('down')+'</summary><div class="axLinks">'+links.map(([key,label])=>{
   const svg=paths[key]?symbol(key):ru?icon(navIcons[key]):ic(navIcons[key]);
   return '<button type="button" title="'+label+'" aria-label="'+label+'" data-ax="nav:'+key+'">'+svg+'<span>'+label+'</span></button>'
  }).join('')+'</div></details>').join('')+btn('compact',prefs.compact?'Развернуть':'Свернуть меню');
  all('#axNav details').forEach((el,j)=>el.ontoggle=()=>put('menu',{...doc('menu'),[j]:el.open}));
  document.documentElement.classList.toggle('axCompact',!!prefs.compact);
  delete nav.dataset.section;markSection()
 }
 H.compact=()=>{
  put('menu',{...doc('menu'),compact:!doc('menu').compact});menu();
  $('#axNav>.axBtn').focus({preventScroll:true})
 };
 H.nav=(key,keyboard=trigger?.matches(':focus-visible')&&trigger.dataset.ax==='nav:'+key)=>{
  const panel=$('#materials');
  if(panel.hidePopover&&panel.matches(':popover-open'))panel.hidePopover();
  if(panel.classList.contains('expanded'))$('.materialToggle').click();
  hide();
  if(H[key])return run(key);
  if(key==='essay'&&!ru)return A.jump('ru','essay');
  const id={videos:'#links',bank:'[data-bankmenu]',files:'[data-pdfs]',pdf:'[data-library]',essay:'[data-piece]',transfer:'#transfer'}[key];
  if(key==='transfer'&&!ru)return act('transfer');
  if(ru&&id)return $(id).click();
  const dest=({home:'all',bank:'all',files:'pdf'})[key]||key;
  if(dest!=='all'||currentSection()!==dest){if(ru)$('[data-page="'+dest+'"]').click();else navigate(dest)}
  if(dest==='all')reachCatalog(key==='home',keyboard);
  else window.scrollTo(0,0)
 };
 H.go=(n,mode)=>A.go(+n,mode);
 H.daily=()=>{hide();ru?daily():studyPlan.open()};
 H.resume=()=>{hide();if(ru){const id=unfinishedTask(exerciseIds);if(id)return openTask(topicOf(id),'practice',versionOf(id));daily()}else resumePractice()};
 A.jump=(s,path)=>{
  if(s===sub)return run(path);
  const url=(ru?'':'../')+(s==='ru'?'':s+'/')+'index.html';
  sessionStorage.setItem('ax-route',JSON.stringify({s,path}));location.href=url
 };
 H.material=(n)=>{hide();if(ru)openTask(+n,'video');else act('sheet:'+n)};
 function examCountdown(days){
  if(!Number.isInteger(days))return '';
  if(days<0)return 'Экзамен прошёл';
  if(days===0)return 'ЕГЭ сегодня';
  if(days===1)return 'ЕГЭ завтра';
  const forms={one:'день',few:'дня',many:'дней'};
  return days+' '+forms[new Intl.PluralRules('ru').select(days)]+' до ЕГЭ'
 }
 function mockSummary(last,prev){
  if(!last)return note('Завершённых пробников пока нет');
  const verified=m=>m?.full&&Number.isInteger(m.test);
  const change=(a,b)=>a===b?'без изменений':(a>b?'+':'−')+Math.abs(a-b)+' к прошлому результату';
  let title='Последний пробник · '+A.date(last.day);
  if(verified(last))title+=' · '+last.test+' из 100';
  if(verified(last)&&verified(prev))title+=' · '+change(last.test,prev.test);
  let short=last.result;
  if(prev&&last.max===prev.max)short+=' · раньше '+prev.score+' из '+prev.max;
  return '<div class="axLatest"><strong>'+e(title)+'</strong>'+note(short)+'</div>'
 }
 // Local midnight can be less or more than 24 hours away. Refresh only date-dependent UI.
 function watchStudyDay(){
  let shown=day(),timer;
  function sync(){
   clearTimeout(timer);
   if(document.hidden)return;
   const now=new Date(),next=new Date(now);
   next.setHours(24,0,0,50);
   timer=setTimeout(sync,next-now);
   const today=day(now);
   if(today===shown)return;
   shown=today;
   showStreak();
   if(ru)refreshShortcuts();else studyPlan.updateHome();
   paint()
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('focus',sync);
  sync()
 }
 function dashboard(snapshot){
  const home=$('#axHome');if(!home)return;
  home.hidden=(ru?page:tab)!=='all'||$('#study').hidden;
  if(home.hidden)return;
  const p=doc('prefs'),target=p[sub]?.target,exam=p[sub]?.exam;
  const {topic,recent}=snapshot||catalogStats();
  const rows=nums().map(topic),weak=rows.filter(x=>x.count&&x.level<4).sort((a,b)=>b.priority-a.priority)[0];
  const due=rows.filter(x=>x.now),past=A.mocks?.()||[];
  const days=exam?Date.parse(exam)/86400000-day():null;
  const made=rows.filter(x=>x.level>=4).length,plan=A.planToday?.()||[];
  const last=past.at(-1),prev=past.at(-2);
  const txt=[target?'Цель '+target:'Сводка',examCountdown(days),plan.length?'План '+plan.filter(x=>x.done).length+' из '+plan.length:''].filter(Boolean);
  const next=plan.find(x=>!x.done&&x.s===sub)||plan.find(x=>!x.done);
  const resume=ru?unfinishedTask(exerciseIds):practiceToResume();
  const course=A.resumeUnit?.(),actions=[];
  if(course&&!course.done)actions.push(course);
  if(resume){
   const n=ru?topicOf(resume):A.topic(resume.draft.list[resume.pos]);
   const saved=ru||String(resume.draft.inputs?.[resume.pos]??'').trim();
   const details=saved?'Сохранённый ответ':'Тренировка · '+(resume.pos+1)+' из '+resume.draft.list.length;
   actions.push({path:'resume',label:'Задание № '+n,details})
  }
  if(next)actions.push({path:'startSlot:'+next.id,label:names[next.s]+' № '+next.n,details:'По плану на сегодня · '+next.min+' мин'});
  const waiting=sum(due,r=>r.now);
  const review='Тем для повторения — '+due.length+' · Заданий — '+waiting;
  if(waiting)actions.push({path:'repeat',label:'Повторить сегодня',details:review});
  if(weak)actions.push({path:'go:'+weak.n,label:'Закрепить № '+weak.n,details:title(weak.n)+' · Точность '+perc(weak.ok,weak.count)});
  if(course?.done)actions.push(course);
  if(!actions.length)actions.push({path:'courses',label:'Выбрать мини-курс',details:'Объяснение, практика и контрольная'});
  const [main,...other]=actions;
  const weekly=recent.seconds<60?Math.round(recent.seconds)+' с':Math.round(recent.seconds/60)+' мин';
  const keep=home.querySelector('.axMore')?.open,visible=home.querySelector('.axSummary')?.open;
  const action=main.path==='courses'?'Открыть':main.path==='resume'||main.path.startsWith('studyUnit:')?'Продолжить':'Начать';
  const panel=(cls,open,kind,label,body)=>'<details class="'+cls+'" '+(open?'open':'')+'><summary>'+symbol(kind)+'<span>'+label+'</span>'+symbol('down')+'</summary><div class="axPane">'+body+'</div></details>';
  const remaining=plan.filter(x=>!x.done).length;
  const html=(p.continue===false?'':'<button type="button" class="axPrimary" data-ax="'+e(main.path)+'"><span>'+e(main.label)+'<small>'+e(main.details||'Перейти к урокам')+'</small></span><b>'+action+'</b></button>')+
   (p.metrics===false?'':panel('axSummary',visible,'target',e(txt[0]),
    (txt.length>1?note(txt.slice(1).join(' · ')):'')+
    note('За 7 дней · '+weekly+' активной работы · Верно '+recent.ok+' из '+recent.count+' · Ошибок '+recent.errors)+
    note('Освоено тем — '+made+' из '+rows.length)+
    (main.path==='repeat'&&p.continue!==false?'':note(waiting?review:'На сегодня повторений нет'))+
    mockSummary(last,prev)+
    wrap((last?btn('examReview:'+last.stamp,'Разобрать пробник'):'')+btn('settings',target?'Цели и даты':'Указать цель')+btn('analysis','Аналитика'))))+
   (p.continue===false?'':panel('axMore',keep,'plan','План<span class="axWideLabel"> и рекомендации</span>'+(remaining?' · '+remaining:''),
    other.map(x=>'<button type="button" data-ax="'+e(x.path)+'"><strong>'+e(x.label)+'</strong> '+e(x.details||'')+'</button>').join('')+
    wrap(btn('plan','План на сегодня')+btn('settings','Настроить','plain'))));
  updateStudyHome(home,html);
 }
 let f=doc('filters.'+sub);
 if(!A.sources.includes(f.source))f.source='Все';
 const activeFilter=()=>f.source&&f.source!=='Все'||f.difficulty&&f.difficulty!=='Любой';
 const matchesLevel=n=>!f.difficulty||f.difficulty==='Любой'||A.difficulty(n)===f.difficulty;
 const matching=n=>matchesLevel(n)?A.sourcePool(n,f.source):[];
 A.filteredIds=matching;
 H.filteredPractice=v=>{
  const n=+v,ids=shuffle(matching(n));
  if(!ids.length)return;
  const seen=new Set(events.filter(a=>a.s===sub).map(a=>a.id));
  ids.sort((a,b)=>Number(seen.has(a))-Number(seen.has(b)));
  const manual=A.item(ids[0]).manual;
  const sizes=[1,3,5,10,20].filter(k=>k<=ids.length&&(!ru||!manual||k===1));
  show('Практика · № '+n,note(title(n))+
   note(A.difficulty(n)+' уровень · '+(f.source==='Все'?'Все источники':f.source)+' · Доступно '+ids.length)+field('Количество заданий',select('filterAmount',sizes,sizes.includes(5)?5:1))+
   note('Сначала идут задания, которые ты ещё не решал.')+wrap(btn('startFiltered','Начать','solid')+btn('filters','Изменить фильтры')));
  H.startFiltered=()=>A.launch(ids.slice(0,+$('#filterAmount').value),'Практика · № '+n)
 };
  const focusLabels={due:'Пора повторить',bad:'С ошибками',fresh:'Без попыток',weak:'Точность ниже 70%',old:'Не занимался неделю'};
  const sortLabels={priority:'По приоритету',accuracy:'Слабые темы',errors:'Больше ошибок',last:'Недавние занятия'};
 pageFn('filters',()=>{
  show('Отбор заданий',field('Статус',select('axLevel',[['','Любой'],...statuses.map((s,i)=>[i,s])],f.level))+field('Показать',select('axFocus',[['','Все'],...Object.entries(focusLabels)],f.focus))+field('Источник',select('axSource',A.sources,f.source))+field('Уровень ЕГЭ по ФИПИ',select('axDifficulty',['Любой',...new Set(nums().map(n=>A.difficulty(n)))],f.difficulty))+field('Сложность по моим ответам',select('axHard',['Любая','Высокая','Средняя','Низкая'],f.hard))+field('Сначала',select('axSort',[['','По номеру'],...Object.entries(sortLabels)],f.sort))+wrap(btn('applyFilters','Применить','solid')+btn('applyFilters:reset','Сбросить')))
 });
 const filterDefaults={level:'',focus:'',source:'Все',difficulty:'Любой',hard:'Любая',sort:''};
 function refreshFilters(next=-1){
  put('filters.'+sub,f);hide();A.refresh();
  const chips=all('#axFilter .axCriterion');
  const target=chips[Math.min(next,chips.length-1)]||$('#axFilterToggle');
  if(target&&!target.hidden)target.focus({preventScroll:true})
 }
 H.applyFilters=reset=>{
  f=reset?{}:Object.fromEntries(Object.keys(filterDefaults).map(k=>[k,$('#ax'+k[0].toUpperCase()+k.slice(1)).value]));
  refreshFilters()
 };
 H.dropFilter=key=>{
  if(!Object.hasOwn(filterDefaults,key))return;
  const next=all('#axFilter .axCriterion').findIndex(el=>el.dataset.criterion===key);
  f={...f,[key]:filterDefaults[key]};
  refreshFilters(next)
 };
 function paint(){
  if(!A.loaded)return;
  const articles=all('#grid>article[data-topic]'),grid=$('#grid');
  const snapshot=articles.length?catalogStats():null;
  dashboard(snapshot);
  markSection();
  if(!grid)return;
  if(!$('#axFilter'))grid.before(Object.assign(document.createElement('div'),{id:'axFilter',className:'ax'}));
  const focused=document.activeElement;
  const focusCard=focused?.closest('#grid>article[data-topic]');
  const sorted=articles.map(el=>{
   const n=+el.dataset.topic,r=snapshot.topic(n),l=r.level,acc=perc(r.ok,r.count);
   const matches=activeFilter()?matching(n):null;
   const valid=(!f.level||l===+f.level)&&(!f.focus||({due:r.now,bad:r.errors,fresh:!r.count,weak:r.count&&r.accuracy<.7,old:r.last&&day()-r.last>=7})[f.focus])&&(!f.hard||f.hard==='Любая'||r.count&&f.hard===(r.accuracy<.55?'Высокая':r.accuracy<.8?'Средняя':'Низкая'))&&(!matches||matches.length>0);
   el.hidden=!valid;
   const details=document.createElement('div');details.className='axSkill';
   details.innerHTML='<button type="button" data-ax="topic:'+n+'" class="lv'+l+'">'+statuses[l]+(r.count?' · '+acc:'')+(r.now?' · ↻ '+r.now:'')+'</button>'+btn('course:'+n,'Мини-курс','plain')+
    (matches?.length?btn('filteredPractice:'+n,'Решать по фильтру · '+matches.length,'axFiltered'):'')+
    (r.count?'<small>С первой попытки '+perc(r.first,r.unique)+' · '+(r.last===day()?'Сегодня':date(r.last))+'</small>':'');
   el.querySelector('.axSkill')?.remove();el.querySelector('h3').after(details);
   for(const button of el.querySelectorAll('h3 button,.actions button,.axSkill button')){
    const label=button.textContent.trim().replace('↻ ','к повторению ');
    button.setAttribute('aria-label',label+' · задание '+n)
   }
   return {el,...r}
  });
  // Keep the reading and Tab order in sync with the displayed sort.
  if(f.sort){
   const compare=(a,b)=>f.sort==='accuracy'?(a.count?a.accuracy:2)-(b.count?b.accuracy:2):b[f.sort]-a[f.sort];
   sorted.sort((a,b)=>compare(a,b)||a.n-b.n);
   let next=grid.firstElementChild;
   for(const {el} of sorted){
    if(el!==next)grid.insertBefore(el,next);
    next=el.nextElementSibling
   }
  }
  if(focusCard&&!focusCard.hidden&&document.activeElement!==focused){
   const target=focused.isConnected?focused:Array.from(focusCard.querySelectorAll('.axSkill button')).find(b=>b.dataset.ax===focused.dataset.ax);
   target?.focus({preventScroll:true})
  }
  const length=articles.filter(el=>!el.hidden).length;
  const criteria=Object.entries({
   level:f.level&&statuses[f.level],focus:focusLabels[f.focus],source:f.source!=='Все'&&f.source,
   difficulty:f.difficulty&&f.difficulty!=='Любой'&&f.difficulty+' уровень',
   hard:f.hard&&f.hard!=='Любая'&&'Сложность — '+f.hard.toLowerCase(),sort:sortLabels[f.sort]
  }).filter(([,label])=>label);
  const labels=criteria.map(([,label])=>label);
  const canFilter=!!articles.length||!!grid.querySelector('[data-topic-empty]');
  const anchor=$('main .tools .filter,main .tools .select');
  let control=$('#axFilterToggle');
  if(!control&&anchor){
   control=document.createElement('button');control.type='button';control.id='axFilterToggle';control.dataset.ax='filters';
   control.innerHTML=symbol('filter')+'<span>Фильтры</span>';control.setAttribute('aria-haspopup','dialog');
   anchor.after(control)
  }
  if(control){
   control.hidden=!canFilter;
   control.classList.toggle('active',!!labels.length);
   control.title='Фильтры'+(labels.length?' · '+labels.join(' · '):'');
   control.setAttribute('aria-label',control.title)
  }
  const summary=$('#axFilter');
  summary.hidden=!canFilter||(!labels.length&&!!control);
  summary.innerHTML=(control?'':btn('filters','Фильтры'))+
   criteria.map(([key,label])=>{
    const action=criteria.length===1?'applyFilters:reset':'dropFilter:'+key;
    const hint=key==='sort'?'Убрать сортировку':'Снять фильтр';
    return '<button type="button" class="axBtn axCriterion" data-ax="'+action+'" data-criterion="'+key+'" aria-label="'+e(label)+' · '+hint+'" title="'+hint+'">'+e(label)+'<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8m0-8-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
   }).join('')+
   (criteria.length>1?btn('applyFilters:reset','Сбросить отбор','plain'):'')+
   (articles.length&&!length?note('Нет подходящих заданий. Сними фильтр или измени условия отбора.'):'');
  if(articles.length&&$('#count'))$('#count').textContent=length
 }
 pageFn('topic',value=>{
  const n=+value,r=stats(n);
  show('№ '+n+' · '+title(n),note(statuses[r.level]+' · Всего задач '+pool(n).length)+note('Попыток '+r.count+' · Верно '+r.ok+' · Точность '+perc(r.ok,r.count))+note('С первой попытки без подсказки '+perc(r.first,r.unique)+' · Занятие '+(r.last?date(r.last):'—')+' · На повторении '+r.due.length)+wrap(btn('go:'+n,'Решать','solid')+btn('course:'+n,'Мини-курс')+btn('go:'+n+':theory','Теория')+btn('material:'+n,'Материалы')+btn('similar:'+n,'Подобрать задачи')+btn('notes:'+n,'Заметки')+(r.due.length?btn('repeat:'+n,'Повторить'):'')))
 });
 A.init=()=>{
  box=document.createElement('dialog');box.id='academy';box.setAttribute('aria-labelledby','axDialogTitle');document.body.append(box);
  box.addEventListener('focusin',ev=>{
   const el=ev.target;
   if(el.closest('.axBody')&&el.matches(':focus-visible'))uncover(el)
  });
  box.onclose=()=>redrawStudyCatalog(box,()=>{if(A.refreshSkills){A.refreshSkills=false;paint()}});
  box.oncancel=ev=>{
   ev.preventDefault();
   const cancelBatch=box.querySelector('#axBatchCancel');
   if(cancelBatch)return cancelBatch.click();
   if(back.length&&box.querySelector('#editSlot,#axMove,#axSkipForm'))H.back();else hide()
  };
  $('#study').insertAdjacentHTML('afterend','<div id="axHome" class="ax"></div>');

  $('.rail nav').insertAdjacentHTML('beforebegin','<div id="axNav" role="navigation" aria-label="Меню разделов"></div>');
  const mobile=matchMedia('(max-width:959px)'),panel=$('#materials'),toggle=$('.materialToggle'),rail=$('.rail nav');
  toggle.setAttribute('aria-label','Меню разделов');toggle.setAttribute('aria-controls','materials');
  toggle.title='Меню разделов';toggle.innerHTML=symbol('menu')+'Меню';
  panel.querySelector('.railCaption').firstChild.nodeValue='Меню';
  panel.querySelector('.dismiss').setAttribute('aria-label','Закрыть меню');
  panel.addEventListener('toggle',ev=>{
   if(ev.newState==='open'){panel.scrollTop=0;markSection()}
  });
  function place(){if(mobile.matches)panel.append($('#axNav'));else rail.before($('#axNav'))}
  place();mobile.addEventListener('change',place);
  // All subjects share the landing page and catalog. Jump within it without resetting the search.
  rail.addEventListener('click',ev=>{
   if(!ev.target.closest('[data-page="all"],[data-do="tab:all"]'))return;
   const keyboard=ev.isTrusted&&ev.detail===0;
   if(currentSection()==='all'){
    ev.preventDefault();ev.stopPropagation();reachCatalog(false,keyboard)
   }else if(ev.isTrusted)requestAnimationFrame(()=>{
    if(currentSection()==='all'&&(keyboard||scrollY===0))reachCatalog(false,keyboard)
   })
  },true);
  $('.brand').addEventListener('click',ev=>{
   if(ev.button||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey)return;
   ev.preventDefault();H.nav('home',ev.isTrusted&&ev.detail===0)
  });
  let scheduled=false;
  function scheduleMark(){
   if(scheduled)return;
   scheduled=true;requestAnimationFrame(()=>{scheduled=false;markSection()})
  }
  new MutationObserver(scheduleMark).observe(rail,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('scroll',scheduleMark,{passive:true});
  window.addEventListener('resize',scheduleMark);
  menu();A.loaded=true;paint();A.setup?.();watchStudyDay();
  const route=JSON.parse(sessionStorage.getItem('ax-route')||'null');
  if(route?.s===sub){sessionStorage.removeItem('ax-route');run(route.path)}
  else if(!box.open&&history.state?.slovoCourses)restoreView()
 };
 Object.assign(A,{btn,opt,select,field,input,wrap,note,perc,sum,stats,statuses,show,hide,run,pageFn,rerun,paint,dashboard,box:()=>box});
})(School);
