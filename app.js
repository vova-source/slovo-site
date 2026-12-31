const $=id=>document.getElementById(id);
const marks={
pad:'<path d="M7 5h10c3 0 4 4 5 11 .5 4-2 5-5 2l-2-2H9l-2 2c-3 3-5.5 2-5-2C3 9 4 5 7 5Z"/><path d="M6 10.5h5M8.5 8v5M15 11h.1m2.5-2h.1"/>',
file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4"/>',

grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
save:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z"/>',
again:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/><path d="M12 8v5l3 2"/>',
cap:'<path d="m2 9 10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7"/>',
play:'<path fill="currentColor" d="M5 4q0-2 2-1l13 8q1.5 1 0 2L7 21q-2 1-2-1Z"/>',
search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
down:'<path d="m6 9 6 6 6-6"/>',
sliders:'<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
pen:'<path d="m16 4 4 4M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1Z"/>',
close:'<path d="M6 6l12 12M6 18 18 6"/>',
check:'<path d="m4 13 5 5L20 6"/>',
video:'<rect x="2" y="5" width="20" height="14" rx="4"/><path fill="currentColor" stroke="none" d="M10 8v8l6-4Z"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+marks[name]+'</svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const ranges=['13–19','20–21','22–35','37–46','','47–49','51–63','64–77','78–88','89–99','100–109','110–120','121–131','132–142','143–159','160–168','169–175','176–183','184–188','189–192','193–209','210–216','','217–221','222–228','230–231',''];
const labels=['Анализ текста','Орфоэпия','Лексика','Грамматика','Орфография','Пунктуация','Выразительность','Сочинение'];
const categories=[0,2,0,1,2,2,3,3,4,4,4,4,4,4,4,5,5,5,5,5,5,6,0,0,2,0,7];
const colors=[0,1,2,3,0,1,4,5];
const storageKey='slovo-ru-2027-v1';
let state={saved:[],done:[],wrong:[],clips:{},attempts:0,answers:{}};
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey))||{})}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{$('stats').title='Сохранение в браузере недоступно'}}
const toggle=(arr,n,on)=>on?[...new Set([...arr,n])]:arr.filter(x=>x!==n);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const panel=$('panel');
const numbers=lessons.map((_,i)=>i+1);
let page='all',current=1;
// IDs 1–27 retain all previously saved results. Each extra set adds 27 IDs.
const banks=[{year:2027,names:['К. Г. Паустовский','В. М. Шукшин'],passages:texts,questions,answers:keys,custom:[],why:lessons.map(l=>l[4])},...sets];
// Preserve the original exercise IDs. Each additional row in a topic uses the next block of 27.
const standardCount=banks.length;
const allIds=n=>Array.from({length:standardCount+(homework[n]?.length||0)},(_,i)=>n+i*27);
const isDictation=id=>homework[(id-1)%27+1]?.[Math.floor((id-1)/27)-standardCount]?.dictation!=null;
// Preserve the original IDs so saved answers still point to the same exercises.
const foundationIds=new Set(numbers.flatMap(allIds).filter(id=>{
 const n=(id-1)%27+1,hw=homework[n]?.[Math.floor((id-1)/27)-standardCount];
 if(!hw||hw.bankId||hw.mock||hw.fipi||isDictation(id))return false;
 return hw.intro||(n===5&&/^Выберите верный пароним/i.test(hw.q))||
  (n===8&&/^(Укажите грамматически|В каком предложении|Под какой цифрой)/i.test(hw.q));
}));
const isExamExercise=id=>!foundationIds.has(id)&&!isDictation(id);
const ids=n=>allIds(n).filter(isExamExercise);
const exerciseIds=numbers.flatMap(ids);
const total=exerciseIds.length;
const topicOf=id=>(id-1)%27+1;
const versionOf=id=>Math.floor((id-1)/27);
const isHW=id=>versionOf(id)>=standardCount;
const isSchoolPractice=id=>{if(!isHW(id))return false;const {hw}=dataFor(id);return !hw.bankId&&!hw.mock&&!hw.fipi};
const hwIds=exerciseIds.filter(isSchoolPractice);
const poolFor=n=>page==='hw'?ids(n).filter(isSchoolPractice):page==='wrong'?reviewIds().filter(j=>topicOf(j)===n):ids(n);
let variant=0;
const activeId=()=>current+27*variant;
const activeBank=()=>banks[variant];
const homeworkTask=n=>homework[n]?.[variant-standardCount];
const keyFor=n=>homeworkTask(n)?.key??activeBank().answers[n-1];
const paper=()=>state.papers[variant];
if(!state.papers){
 state.papers=banks.map((_,i)=>({draft:i?'':(state.draft??''),checks:i?[]:(state.checks??[])}));
 delete state.draft;delete state.checks;
}
// A separate draft and checklist for each essay, including imports made before the bank was added.
while(state.papers.length<allIds(27).length)state.papers.push({draft:'',checks:[]});
function firstVariant(n,options=poolFor(n)){
 const id=options.find(j=>state.wrong.includes(j))??options.find(j=>!state.done.includes(j))??options[0]??n;
 return versionOf(id);
}
function cardProgress(n,seen){
 const options=poolFor(n),count=options.filter(j=>seen.has(j)).length;
 const bad=options.some(j=>state.wrong.includes(j)),completed=count===options.length;
 return '<small '+(count?'style="--solved:'+100*count/options.length+'%" ':'')+'class="'+(bad?'red':completed?'':'partial')+'" '+studyProgressAttrs(n,count,options.length)+'>'+(bad?icon('again'):completed?icon('check'):'')+count+' / '+options.length+'</small>';
}
function hasPracticeVariant(n,index){
 return allIds(n).includes(n+27*index)&&!isDictation(n+27*index);
}
function chooser(n,browse=activeId()){
 const hw=homeworkTask(n),home=!!hw;
 const groups=practiceGroups(n),group=groups.find(g=>g.ids.includes(activeId())),list=group.ids;
 const tabs=groups.length>1?'<div class="sources">'+groups.map(g=>`<button aria-pressed="${g===group}" data-variant="${g===group?variant:firstVariant(n,g.ids)}">${g.name} · ${g.ids.length}</button>`).join('')+'</div>':'';
 const pos=list.indexOf(activeId()),offset=50*Math.floor(Math.max(0,list.indexOf(browse))/50);
 const seen=covered(),checked=list.filter(id=>seen.has(id)).length;
 const choices=list.slice(offset,offset+50).map((j,i)=>{
 i+=offset;const ok=state.done.includes(j),bad=state.wrong.includes(j);
 return '<button class="'+(ok?'solved':bad?'missed':'')+'" aria-pressed="'+(j===activeId())+'" aria-label="'+(home?'Упражнение ':'Вариант ')+(i+1)+(bad?', повторить':ok?', выполнено':'')+'" data-variant="'+versionOf(j)+'">'+(i+1)+(home?'':ok?icon('check'):bad?icon('again'):'')+'</button>';
 }).join('');

 const heading=home?`<div class="hwbar"><button data-variant="${pos?versionOf(list[pos-1]):variant}" ${pos===0?'disabled':''}>Назад</button><b>Упражнение ${pos+1} из ${list.length}</b><button data-variant="${pos<list.length-1?versionOf(list[pos+1]):variant}" ${pos===list.length-1?'disabled':''}>Далее</button></div>
 <details class="pick"><summary>Выбрать упражнение</summary>${list.length>50?'<div class="ranges">'+list.filter((_,i)=>i%50===0).map((j,k)=>`<button data-range="${versionOf(j)}" aria-pressed="${offset===k*50}">${k*50+1}–${Math.min(list.length,k*50+50)}</button>`).join('')+'</div>':''}<div class="numbergrid">${choices}</div></details>`:'<div class="standard"><b>Вариант</b>'+choices+'</div>';
 const label=group.name+' · '+(pos+1)+' из '+list.length;
 return `<details class="axSource" data-size="${list.length}">
 <summary aria-label="${label}. Источник и выбор упражнения" style="--checked:${100*checked/list.length}%">${label}</summary>
 <div class="variants" role="group" aria-label="Практика по теме">
 <small ${studyProgressAttrs(n,checked,list.length)}>Выполнено в разделе · ${checked} из ${list.length}</small>
 ${tabs}${heading}</div></details>`;
}
function refreshChooser(range){
 const old=panel.querySelector('.axSource');if(!old)return;
 const expand=range!=null,open=expand||old.open,pick=expand||old.querySelector('.pick')?.open;
 const start=range??old.querySelector('[data-range][aria-pressed=true]')?.dataset.range;
 old.outerHTML=chooser(current,start==null?activeId():current+27*Number(start));
 const source=panel.querySelector('.axSource'),grid=source.querySelector('.pick');
 source.open=open;if(grid)grid.open=!!pick;
 if(expand)source.querySelector('[data-range][aria-pressed=true]')?.focus({preventScroll:true})
}
function start(id){
 openTask(topicOf(id),'practice',versionOf(id));
}
const clean=s=>s.trim().toLowerCase().replaceAll('ё','е');
const clip=n=>state.clips[n]||'';
const videoURL=s=>{try{const u=new URL(s);return u.protocol==='https:'&&['rutube.ru','www.rutube.ru'].includes(u.hostname)&&!u.port&&!u.username&&!u.password&&/^\/(?:video\/(?:private\/)?|shorts\/|play\/embed\/)[\da-z_-]+\/?$/i.test(u.pathname)}catch{return false}};
const numberBadge=n=>'<span class="number g'+colors[categories[n-1]]+'">Задание '+n+'</span>';
labels.forEach((s,i)=>$('section').add(new Option(s,i)));
function filterNumbers(){
 const q=studyQuery($('query').value);
 return numbers.filter(n=>(page==='all'||(page==='hw'?!!poolFor(n).length:page==='wrong'?poolFor(n).length>0:state.saved.includes(n)))&&(!$('section').value||categories[n-1]===+$('section').value)&&(!q||(/^\d+$/.test(q)?n===+q:clean(lessons[n-1][0]+' '+labels[categories[n-1]]+' '+lessons[n-1][1]).includes(q))));
}
function unfinishedTask(list){
 const id=state.lastEdited;
 if(!id||!list.includes(id))return;
 const paperTask=topicOf(id)===27;
 if(paperTask?(!state.done.includes(id)&&state.papers[versionOf(id)]?.draft?.trim()):(typeof state.answers[id]==='string'&&state.answers[id].trim()))return id;
}
function refreshShortcuts(){
 const last=unfinishedTask(page==='hw'?hwIds:exerciseIds);
 if(last)$('begin').querySelector('span').textContent='Продолжить № '+topicOf(last);
 const run=state.daily;
 $('hint-sun').textContent=run&&run.pos<run.plan.length?'Задание '+(run.pos+1)+' из '+run.plan.length:'4 задания · 10 мин';
 const count=run?.plan.filter(x=>'ok'in x).length||0;
 const show=run&&(run.pos<run.plan.length||dayNumber(run.started)===dayNumber());
 studyTools.meter($('hint-sun'),show?count:0,run?.plan.length||4);
 if(show&&count===run.plan.length)$('hint-sun').textContent='Открыть итоги';
 const ready=scheduled(),errors=reviewIds();
 studyTools.review(errors,ready&&!errors.includes(ready)?[ready]:[],id=>[topicOf(id),lessons[topicOf(id)-1][0]],list=>focusStart('personal',list,'Повторение'));
 $('hint-timer').textContent=state.mock&&!state.mock.finished?'Продолжить № '+(state.mock.pos+1):'27 заданий';
 $('hint-mix').textContent=state.customExam&&!state.customExam.finished?'Есть черновик':'Выбрать задания';
}
function draw(){
 const shown=filterNumbers();
 const resetLabel=$('section').value?($('query').value?'Сбросить поиск и раздел':'Сбросить раздел'):'Очистить поиск';
 $('clearSearch').textContent=resetLabel;
 $('clearSearch').hidden=!shown.length||(!$('query').value&&!$('section').value);
 $('reviewCount').textContent='Повторить · '+reviewIds().length;
 $('reviewCount').hidden=page==='all'||page==='wrong'||!reviewIds().length;
 drawStudy();
 $('heading').textContent={all:'Все задания',hw:'Темы домашних работ',saved:'Избранное',wrong:'Мои задания на повторение'}[page];
 $('count').textContent=shown.length;
 const seenTasks=covered(),completedCount=exerciseIds.filter(id=>seenTasks.has(id)).length;
 $('progress').textContent=completedCount.toLocaleString('ru')+' / '+total.toLocaleString('ru');
 $('ring').style.setProperty('--p',(100*completedCount/total)+'%');
 const studying=page==='hw';
 $('introTitle').textContent=studying?'Домашки':'Русский язык';
 const hwDone=hwIds.filter(id=>state.done.includes(id)).length;
 $('subtitle').textContent=studying?'100балльный репетитор · Решено '+hwDone+' из '+hwIds.length:'27 тем · '+total+' '+plural(total,['упражнение','упражнения','упражнений']);
 $('begin').querySelector('span').textContent=studying?(hwDone===hwIds.length?'Повторить домашки':hwDone?'Продолжить домашку':'Начать домашку'):state.done.filter(isExamExercise).length===total?'Повторить задания':state.attempts||state.papers.some(p=>p.draft)?'Продолжить тренировку':'Начать тренировку';
 refreshShortcuts();
 document.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);b.setAttribute('aria-pressed',b.dataset.page===page)});
 $('grid').innerHTML=shown.map(n=>{
 const saved=state.saved.includes(n);
 return `<article data-topic="${n}"><div class="cardtop">${numberBadge(n)}${cardProgress(n,seenTasks)}
 ${hasClip(n)?'<button class="clip" data-watch="'+n+'" title="Открыть видео" aria-label="Видео к заданию '+n+'">'+icon('video')+'</button>':''}<button class="bookmark ${saved?'on':''}" data-save="${n}" aria-label="${saved?'Убрать из избранного':'В избранное'} · задание ${n}" aria-pressed="${saved}">${icon('save')}</button></div>
 <h3><button data-theory="${n}">${lessons[n-1][0]}</button></h3>
 <div class="actions"><a class="pdfQuick" href="theory/task-${n}.pdf?v=5" target="_blank" rel="noopener" title="Конспект к заданию ${n}" aria-label="Открыть PDF к заданию ${n}">PDF</a><button class="outline" data-theory="${n}">${icon('book')}Теория</button><button class="soft" data-solve="${n}">${icon('pen')}${n===27?'Писать':'Решать'}</button></div></article>`
 }).join('');
 if(!shown.length){
 const filter=$('query').value||$('section').value;
 $('grid').innerHTML='<div class="empty"'+(filter?' data-topic-empty':'')+'><h3>'+(filter?'Ничего не найдено':page==='saved'?'Здесь будут избранные задания':Object.values(state.games||{}).some(g=>g.missed?.length)?'В заданиях ошибок нет. Есть слова для повторения.':'Пока нет ошибок')+'</h3>'+(filter?'Попробуй изменить номер или тему.':page==='saved'?'Нажми на закладку в карточке задания.':'Задания с неверным ответом попадут сюда для повторения.')+'<br><button class="soft" data-reset>'+(filter?resetLabel:'Все задания')+'</button></div>';
 }
 School.paint?.();
}
// Preserve a separate search and scroll position for each catalog tab.
const catalogViews=new Map();
function rememberCatalog(){
 if(!$('catalog').hidden)catalogViews.set(page,{query:$('query').value,section:$('section').value,y:scrollY});
}
function showCatalog(next){
 const view=catalogViews.get(next);
 page=next;
 $('query').value=view?.query||'';
 $('section').value=view?.section||'';
 draw();
 window.scrollTo({top:view?.y||0,behavior:'instant'});
}
function switchPage(next){
 if(next===page&&!$('catalog').hidden){
   catalogViews.delete(next);
   showCatalog(next);
   return;
 }
 rememberCatalog();
 if(next==='games'){
   if(location.hash==='#games')window.scrollTo(0,0);
   else location.hash='games';
   return;
 }
 $('games').hidden=true;$('catalog').hidden=false;round=null;
 history.pushState(null,'','#'+next);
 showCatalog(next);
}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)switchPage(b.dataset.page)};
$('clearSearch').onclick=()=>{$('query').value='';$('section').value='';draw();$('query').focus()};
$('query').onkeydown=studySearchKey;
$('query').oninput=draw;$('section').onchange=draw;
$('grid').onclick=e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if(d.save){
  const n=+d.save,active=!state.saved.includes(n);
  state.saved=toggle(state.saved,n,active);persist();
  if(page==='saved')updateStudyList(button,draw);
  else{
   button.classList.toggle('on',active);
   button.setAttribute('aria-pressed',String(active));
   button.setAttribute('aria-label',(active?'Убрать из избранного':'В избранное')+' · задание '+n)
  }
 }
 if(d.watch)openTask(+d.watch,'video');
 if(d.theory)openTask(+d.theory,'theory');
 if(d.solve)openTask(+d.solve,'practice');
 if('reset'in d){
  if($('query').value||$('section').value)updateStudyList(button,()=>switchPage(page));
  else switchPage('all')
 }
};
function taskTabs(tab){
 const items=[['theory','book','Теория'],['video','video','Видео'],['practice','pen','Практика']];
 return '<div class="tabs" role="tablist" aria-label="Раздел задания">'+items.map(([key,image,label])=>{
  const active=key===tab;
  return `<button role="tab" id="taskTab-${key}" aria-selected="${active}" tabindex="${active?0:-1}" aria-controls="taskContent" class="${active?'active':''}" data-tab="${key}">${icon(image)}${label}</button>`
 }).join('')+'</div>'
}
function modal(title,content,task=false,tab=''){
 const heading='<h2 id="modalTitle">'+title+'</h2>';
 const attributes=task?` id="taskContent" role="tabpanel" tabindex="0" aria-labelledby="taskTab-${tab}"`:'';
 panel.innerHTML=`<div class="top"><div class="row">${task?numberBadge(current):heading}<button class="close" data-close aria-label="Закрыть">${icon('close')}</button></div>
 ${task?heading+taskTabs(tab):''}</div><div class="content"${attributes}>${content}</div>`;
 if(!panel.open)showStudyDialog(panel);panel.scrollTop=0;School.mount?.();
}
const ext=' target="_blank" rel="noopener noreferrer"';
const hasClip=n=>videoURL(clip(n))||(topics[n]||[]).some(i=>videoURL(videos[i].url));
const videoLink=n=>{
 const first=state.clips[n]||videos[topics[n]?.[0]]?.url;
 if(!videoURL(first))return n===22?'<button data-tab="video">'+icon('video')+'Уроки в 100points</button>':'';
 const more=topics[n]?.length>1?'<button data-tab="video">'+icon('grid')+'Все занятия по теме</button>':'';
 return '<a href="'+esc(first)+'"'+ext+'>'+icon('video')+'Смотреть на RuTube</a>'+more;
};
function library(n){
 const ids=n?topics[n]||[]:Object.keys(videos);
 return ids.map(i=>{
 const {url,source,title}=videos[i],context=esc('урок '+i+' · '+title);
 return `<div class="record" data-number="${i}"><small>Урок ${i}</small><h3>${esc(title)}</h3><div class="row">${videoURL(url)?'<a class="soft" href="'+esc(url)+'"'+ext+' aria-label="RuTube · '+context+'">'+icon('video')+'RuTube</a>':''}<a class="outline" href="${esc(source)}"${ext} aria-label="Урок в 100points · ${context}">Урок в 100points</a></div>${lessonFile(i)}${moreFiles(i)}</div>`;
 }).join('');
}
function taskShortcuts(n){
 const link=n===4?'<a href="#stress">Игра · Ударения</a>':n>=9&&n<=12?'<a href="#'+n+'">Пропущенная буква · № '+n+'</a><a href="#letters">Все режимы</a>':n===15?'<button data-pair>Тест по парам · Н или НН</button>'+(state.lastPair?'<button data-pairreview>Разбор пар</button>':''):n===27?'<button data-piece="0">Сочинение по частям</button>':'';
 return link?'<div class="studyTools">'+link+'</div>':'';
}
function theory(n){
 const [name,rule,how,example]=lessons[n-1],p=ranges[n-1];
 return `${handouts(n)}${taskShortcuts(n)}
 <h3>Что нужно знать</h3><p>${rule}</p><h3>Как решать</h3><p>${how}</p>
 <div class="note"><b>Пример</b><p>${example}</p></div>
 <div class="resources">${p?'<a href="sotochka.pdf#page='+parseInt(p)+'"'+ext+'>'+icon('book')+'Соточка 2026 · стр. '+p+'</a>':''}${videoLink(n)}</div>
 <button class="primary" data-tab="practice">${icon('pen')}Перейти к практике</button>`;
}
function video(n){
 return `<h3>Новый русский с Машей Птипцей</h3>
 ${!topics[n]?'<div class="resources"><a href="theory/task-'+n+'.pdf"'+ext+'>'+icon('file')+'Конспект к заданию · PDF</a></div>':''}
 <p class="muted">${n===22?'Коротких роликов в этих уроках пока нет.':hasClip(n)?'Если плеер RuTube не откроется, перейди в кабинет школы.':'В первых четырёх блоках курса нет отдельной короткой записи для этого номера.'}</p>
 ${state.clips[n]?'<div class="resources"><a href="'+esc(clip(n))+'"'+ext+'>'+icon('video')+'Моя ссылка на RuTube</a></div>':''}
 ${library(n)}
 ${!topics[n]?'<div class="resources"><a href="https://lk.100points.ru/student/courses/3093"'+ext+'>'+icon('cap')+'Открыть курс 100points</a></div>':''}
 <details><summary>${state.clips[n]?'Изменить ссылку':'Добавить свою ссылку'}</summary>
 <form id="videoForm"><label for="url">Ссылка на RuTube для задания ${n}</label><div class="row"><input id="url" class="field" type="url" required placeholder="https://rutube.ru/video/…" value="${esc(clip(n))}"><button class="primary">Сохранить</button></div><p role="alert" class="error"></p></form>
 <p class="muted">Добавленные ссылки хранятся в этом браузере.</p>${state.clips[n]?'<button class="ghost" data-remove>Убрать мою ссылку</button>':''}</details>`;
}
// Approximate volume for task 27. The text stored in the draft is never normalized.
function wordCount(s){
 const text=String(s??'').normalize('NFC')
  .replace(/^[ \t]*(?:сочинение|смотрите на обороте)[.!]?[ \t]*$/gimu,' ')
  .replace(/(?<!\p{L})(?:[А-ЯЁ]\.[ \t\u00a0\u202f]*){1,3}(?=[А-ЯЁ][а-яё])/gu,'')
  .replace(/([А-ЯЁ][а-яё]+(?:[-‑][А-ЯЁ][а-яё]+)*)[ \t\u00a0\u202f]+(?:[А-ЯЁ]\.[ \t\u00a0\u202f]*){1,3}/gu,'$1 ')
  .replace(/(?<!\p{L})(?:т\.\s*(?:д|п|е|к)\.|др\.|напр\.|стр\.|рис\.|см\.)/giu,' ')
  .replace(/([0-9])\s*(?:гг?|вв?)\.(?!\p{L})/giu,'$1 ');
 return (text.match(/\p{L}+(?:[-‑]\p{L}+)*/gu)||[]).length
}
function essayWords(n){
 const last=n%10;
 return n+' '+(n%100>=11&&n%100<=14?'слов':last===1?'слово':last>=2&&last<=4?'слова':'слов')
}
const essayGoal=n=>n<150?'До минимума ещё '+essayWords(150-n):'Минимум в 150 слов набран';
const checkList=['Сформулирована позиция автора','Есть два примера из текста и пояснение к каждому','Указана и объяснена связь между примерами','Собственное мнение подкреплено примером','Проверены логика, орфография и пунктуация'];
function essay(){
 const total=wordCount(paper().draft);
 return `<form id="essay"><label for="draft"><b>Черновик</b></label><textarea id="draft" placeholder="Начни писать здесь…">${esc(paper().draft)}</textarea>
 <div class="muted">Слов примерно <b id="words">${total}</b> · <span id="essayGoal">${essayGoal(total)}</span></div>
 <details class="muted"><summary>Как считаются слова</summary>Инициалы вместе с фамилией и слова через дефис считаются за одно слово. Предлоги и союзы учитываются, цифры и знаки препинания пропускаются. Проверь сокращения и дословно переписанные фрагменты вручную. Черновик хранится в браузере.</details>
 <div class="checks note"><h3>Самопроверка</h3>${checkList.map((s,i)=>'<label><input type="checkbox" data-idx="'+i+'" '+(paper().checks.includes(i)?'checked':'')+'>'+s+'</label>').join('')}</div>
 <details><summary>Подсказка к тексту</summary>${rich(dataFor(activeId()).why)}</details><p class="muted">Итоговый балл за сочинение определяет эксперт.</p>
 <div class="row"><button class="primary">Отметить выполненным</button><button type="button" class="outline" data-download>Скачать текст</button></div><p class="error" role="alert"></p></form>`;
}
function practice(n){
 const hw=homeworkTask(n),bank=hw?.mock?schoolMocks[hw.mock-1]:activeBank(),source=(hw?.fipi||hw?.bankId)?-1:n<4?0:n>=23?1:-1;
 const note=hw?sourceNote(hw):bank.custom.includes(n)?'Авторское упражнение · Слово':'ФИПИ · Демоверсия ЕГЭ '+bank.year;
 const prompt=hw?.q??bank.questions[n-1];
 const placeholder=[8,22].includes(n)&&!foundationIds.has(activeId())?'Цифры в порядке А–Д':/^\d/.test(keyFor(n))?(keyFor(n).length===1?'Введи цифру':'Цифры без пробелов'):n===25||n===6||n===7?'Слово или сочетание':'Введи слово';
 return `${taskShortcuts(n)}${chooser(n)}<div class="muted">${note}</div>
 ${source<0?'':'<details '+(n===1?'open':'')+'><summary>Исходный текст · '+bank.names[source]+'</summary><div tabindex="0" class="passage">'+rich(bank.passages[source])+'</div></details>'}
 ${hw?.bankId?bankQuestion(hw,n===1||n===27):'<div class="question">'+rich(prompt)+'</div>'}
 ${n===27?essay():`<form id="practice">${quickChoices(dataFor(activeId()))}<div class="row"><input id="answer" class="field" required autocomplete="off" aria-label="Ответ" placeholder="${placeholder}" ${/^\d/.test(keyFor(n))?'inputmode="numeric"':''} value="${esc(state.answers[activeId()]||'')}"><button class="primary">Проверить</button></div><p role="alert" class="error"></p></form>`}
 <div id="result" aria-live="polite"></div>`;
}
// One history entry per task dialog. Switching tabs and variants changes that entry in place.
let taskInHistory=false;
function restoreTaskDialog(){
 const task=history.state?.slovoTask;
 if(!task||panel.open||$('catalog').hidden||School.start.failed)return;
 const {n,tab,index}=task;
 if(!Number.isInteger(n)||n<1||n>lessons.length||!['theory','video','practice'].includes(tab))return;
 if(document.activeElement===document.body){
  const key={theory:'theory',video:'watch',practice:'solve'}[tab];
  $('grid').querySelector('.actions [data-'+key+'="'+n+'"]')?.focus({preventScroll:true})
 }
 openTask(n,tab,index)
}
window.addEventListener('pageshow',restoreTaskDialog);
window.addEventListener('popstate',e=>{
 if(e.state?.slovoTask){
  // A game link also changes the hash. Let the route restore the underlying catalog first.
  requestAnimationFrame(restoreTaskDialog)
 }else if(taskInHistory){
  taskInHistory=false;
  if(panel.open)panel.close()
 }
});
function openTask(n,tab,index=firstVariant(n)){
 variant=hasPracticeVariant(n,index)?index:firstVariant(n);
 current=n;modal(lessons[n-1][0],{practice,theory,video}[tab](n),true,tab);
 const previous=history.state?.slovoTask;
 if(previous?.n!==n||previous.tab!==tab||previous.index!==variant){
  const method=previous?'replaceState':'pushState';
  history[method]({...history.state,slovoTask:{n,tab,index:variant}},'',location.href)
 }
 taskInHistory=true
}
function matches(n,raw,key=keyFor(n)){
 const normalize=value=>clean(value).replace(/[\s,.;‑–—-]+/g,'');
 const s=normalize(raw);
 const order=v=>[8,22].includes(n)?v:[...v].sort().join('');
 return key.split('|').some(k=>/^\d+$/.test(k)?order(s)===order(k):s===normalize(k));
}
function score(ok){
 const n=current,id=activeId();
 if(foundationIds.has(id)){
  studyDay();
  state.done=toggle(state.done,id,ok);
  state.wrong=toggle(state.wrong,id,!ok);
  delete state.answers[id];persist();draw();
  refreshChooser();
  const list=allIds(n).filter(j=>foundationIds.has(j)),next=list[list.indexOf(id)+1];
  $('result').innerHTML=feedbackFor(dataFor(id),{ok},true)+(next?
   '<button class="primary" data-variant="'+versionOf(next)+'">Следующее упражнение</button>':
   '<button class="primary" data-variant="'+firstVariant(n)+'">К заданиям ЕГЭ</button>');
  $('result').scrollIntoView({block:'nearest'});
  return;
 }
 logResult(id,ok,false,"practice",n===27?"":$("answer").value.trim());delete state.answers[id];persist();draw();
 refreshChooser();
 const todo=j=>j!==id&&(!state.done.includes(j)||state.guesses?.includes(j));
 const home=isHW(id);
 const local=practiceGroups(n).find(g=>g.ids.includes(id)).ids;
 const after=local.filter(j=>j>id).concat(local.filter(j=>j<id));
 const spaced=scheduled([id]),due=spaced||dueReview(id);
 const other=(due&&topicOf(due)===n&&local.includes(due)?due:null)??after.find(j=>todo(j)&&(page!=='wrong'||reviewIds().includes(j)));
 const otherLabel=other?(home?'Упражнение '+(local.indexOf(other)+1):'Решить вариант '+(versionOf(other)+1)):'';
 const more=(!home&&!other&&homework[n]&&page!=='wrong')?ids(n).find(j=>isHW(j)&&todo(j)):null;
 const order=exerciseIds.slice(exerciseIds.indexOf(id)+1).concat(exerciseIds.slice(0,exerciseIds.indexOf(id)));
 const next=(due&&(topicOf(due)!==n||!local.includes(due))?due:null)??order.find(j=>todo(j)&&topicOf(j)!==n&&isHW(j)===home&&(page!=='wrong'||reviewIds().includes(j)));
 const answer=keyFor(n).split('|').map(k=>({'вконцеконцов':'в конце концов','можетбыть':'может быть','оставиливпокое':'оставили в покое','насвоёмместе':'на своём месте','всвоюочередь':'в свою очередь'}[k]||k)).join(' / ');
 $('result').innerHTML=`<div class="feedback ${ok?'ok':'bad'}"><h3>${ok?(n===27?'Сочинение отмечено':'Верно!'):'Есть ошибка'}</h3>${n<27?'<b>Ответ — '+esc(answer)+'</b>':''}${solutionText(dataFor(id),n===27)}</div>${punctuation(dataFor(id))}
 <div class="row">${ok?'':'<button class="outline" data-tab="theory">Повторить теорию</button>'}
 ${other?'<button class="primary" data-next="'+other+'">'+otherLabel+'</button>':more?'<button class="primary" data-next="'+more+'">Ещё по теме</button>':''}
 ${next?'<button class="'+(other||more?'outline':'primary')+'" data-next="'+next+'">К заданию '+topicOf(next)+'</button>':'<button class="outline" data-close>К заданиям</button>'}</div>`;
 $('result').scrollIntoView({block:'nearest'});
}
panel.oninput=e=>{
 if(e.target.id==='materialQuery'||studyInput(e.target))return;
 if(['answer','draft'].includes(e.target.id))state.lastEdited=activeId();
 if(e.target.id==='answer'){delete e.target.form.dataset.checked;state.answers[activeId()]=e.target.value;$('result').innerHTML=''}
 if(e.target.id==='draft'){paper().draft=e.target.value;const total=wordCount(paper().draft);$('words').textContent=total;$('essayGoal').textContent=essayGoal(total)}
 if(e.target.hasAttribute('data-idx'))paper().checks=toggle(paper().checks,+e.target.dataset.idx,e.target.checked);
 if(e.target.id==='draft'||e.target.hasAttribute('data-idx')){
 if(wordCount(paper().draft)<150||paper().checks.length<5){state.done=toggle(state.done,activeId(),false);$('result').innerHTML='';draw();
 refreshChooser()}}
 persist()
};
panel.onsubmit=e=>{
 e.preventDefault();
 if(e.target.id==='focusForm'){focusSubmit();return}
 if(e.target.id==='dailyForm'){dailySubmit();return}
 if(e.target.id==='pieceForm'){if($('pieceText').value.trim()){studyDay();persist();essayPart(+e.target.dataset.k,true)};return}
 const error=s=>e.target.querySelector('.error').textContent=s;
 error('');
 if(e.target.id==='videoForm'){
 const s=$('url').value.trim();if(!videoURL(s))return error('Нужна прямая ссылка на видео с сайта rutube.ru.');
 state.clips[current]=s;persist();openTask(current,'video',variant)
 }else if(e.target.id==='practice'){
 const raw=$('answer').value.trim();
 if(!raw||(/^\d/.test(keyFor(current))?!/^[\d ,.;]+$/.test(raw)||!/[1-9]/.test(raw):!/^[а-яё]+(?:[ ‑–—-]+[а-яё]+)*$/i.test(raw)))return error('Проверь формат ответа в подсказке к полю.');
 if(e.target.dataset.checked===raw)return;
 e.target.dataset.checked=raw;score(matches(current,raw));
 }else if(e.target.id==='essay'){
 if(wordCount(paper().draft)<150||paper().checks.length!==5)return error('Напиши не менее 150 слов и проверь все пункты.');
 score(true)
 }else if(e.target.id==='batch'){
 const lines=$('bulk').value.split('\n').filter(l=>l.trim());const updates={};
 for(const line of lines){const m=line.trim().match(/^№?(\d+)\s+(.+)$/);if(!m||!numbers.includes(+m[1])||!videoURL(m[2]))return error('Проверь номер и адрес в строке '+(lines.indexOf(line)+1));updates[+m[1]]=m[2]}
 Object.assign(state.clips,updates);persist();panel.close()
 }
};
// Keep the beginning of a long tab panel below the sticky title when tabbing into it.
panel.addEventListener('focusin',e=>{if(e.target.id==='taskContent')panel.scrollTop=0});
panel.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!e.target.matches('.tabs [role="tab"]'))return;
 const tabs=[...e.target.parentElement.children],index=tabs.indexOf(e.target),count=tabs.length;
 const next={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[e.key];
 if(!Number.isInteger(next))return;
 e.preventDefault();
 tabs[next].focus({preventScroll:true})
});
panel.onclick=e=>{
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();return}
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if(studyAction(d,e.target.closest('button')))return;
 if('close'in d)panel.close();
 if(d.tab){
  if(!e.target.closest('.tabs [aria-selected="true"]'))openTask(current,d.tab,variant);
  const tab=panel.querySelector('.tabs [aria-selected="true"]');
  (tab?.getClientRects().length?tab:$('taskContent'))?.focus({preventScroll:true})
 }
 if('variant'in d&&+d.variant!==variant&&hasPracticeVariant(current,+d.variant))openTask(current,'practice',+d.variant);
 if(d.next)start(+d.next);
 if('remove'in d){delete state.clips[current];persist();openTask(current,'video',variant)}
 if('export'in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('bulk').value],{type:'text/plain;charset=utf-8'}));a.download='Видеоуроки.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 if('download'in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([paper().draft],{type:'text/plain;charset=utf-8'}));a.download='Сочинение '+(variant+1)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 if(d.to){panel.close();switchPage(d.to)}
};
$('begin').onclick=()=>{
 const list=page==='hw'?hwIds:exerciseIds;
 start(unfinishedTask(list)||list.find(id=>!state.done.includes(id))||list[0]);
};
$('stats').onclick=()=>showStats();
$('links').onclick=()=>{
 modal('Видеоуроки',`<p class="muted">Новый русский с Машей Птипцей · 28 видео и 30 PDF школы</p><details><summary>Добавить свои ссылки списком</summary><p>Добавь ссылки на краткие версии с RuTube. В каждой строке укажи номер задания и через пробел ссылку на видео.</p><form id="batch"><textarea aria-label="Список видео" id="bulk" placeholder="1 https://rutube.ru/video/…">${numbers.filter(n=>clip(n)).map(n=>n+' '+esc(clip(n))).join('\n')}</textarea><p class="muted">Сохранятся только указанные изменения в этом браузере. Убрать ссылку можно во вкладке «Видео» конкретного задания.</p><div class="row"><button class="primary">Сохранить</button><button type="button" class="outline" data-export>Скачать список</button></div><p class="error" role="alert"></p></form></details>${library(0)}`);
 filterMaterials('videos')
};
if(School.start.accept(total)){initDays();setupReviews();draw()}

panel.addEventListener('close',()=>{
 if(panel.open)return;
 const back=taskInHistory&&history.state?.slovoTask;
 taskInHistory=false;
 if(!$('catalog').hidden)redrawStudyCatalog(panel,draw);
 if(back)history.back()
});
for(const box of [$('study'),$('materials')]){
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.id&&!b.classList.contains('dismiss'))studyAction(b.dataset,b)});
}
$('reviewCount').onclick=reviewQueue;

enableSectionSwipe(()=>!$('games').hidden&&round);
