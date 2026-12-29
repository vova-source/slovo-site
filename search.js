'use strict';
// Lightweight index of the three subjects. Never load another subject’s task bank to search.
(()=>{
const book={"ru":[["Средства связи предложений","Анализ текста"],["Лексическое значение слова","Лексика"],["Стилистический анализ текста","Анализ текста"],["Орфоэпические нормы","Орфоэпия"],["Паронимы","Лексика"],["Лексические нормы","Лексика"],["Образование форм слов","Грамматика"],["Грамматические ошибки","Грамматика"],["Гласные в корне","Орфография"],["Правописание приставок","Орфография"],["Суффиксы разных частей речи","Орфография"],["Глаголы и причастия","Орфография"],["Правописание НЕ и НИ","Орфография"],["Слитно, раздельно, через дефис","Орфография"],["Н и НН в разных частях речи","Орфография"],["Однородные члены и сложные предложения","Пунктуация"],["Обособленные члены предложения","Пунктуация"],["Вводные слова и обращения","Пунктуация"],["Запятые в сложноподчинённом предложении","Пунктуация"],["Предложения с разными видами связи","Пунктуация"],["Пунктуационный анализ","Пунктуация"],["Средства выразительности","Выразительность"],["Содержание текста","Анализ текста"],["Типы речи и логика текста","Анализ текста"],["Лексика и фразеология","Лексика"],["Связь предложений в тексте","Анализ текста"],["Сочинение-рассуждение","Сочинение"]],"math":[["Планиметрия","Геометрия"],["Векторы","Геометрия"],["Стереометрия","Геометрия"],["Начала теории вероятностей","Вероятность"],["Вероятности сложных событий","Вероятность"],["Простейшие уравнения","Алгебра"],["Вычисления и преобразования","Алгебра"],["Производная функции и её график","Функции"],["Задачи с прикладным содержанием","Задачи"],["Текстовые задачи","Задачи"],["Графики функций","Функции"],["Исследование функции с помощью производной","Функции"],["Уравнения","Алгебра"],["Стереометрическая задача","Геометрия"],["Неравенства","Алгебра"],["Финансовая математика","Задачи"],["Планиметрическая задача","Геометрия"],["Задача с параметром","Алгебра"],["Числа и их свойства","Алгебра"]],"physics":[["Кинематика","Механика"],["Динамика и силы","Механика"],["Импульс, работа и энергия","Механика"],["Статика, жидкости и колебания","Механика"],["Механика. Выбор утверждений","Механика"],["Механика. Соответствия","Механика"],["МКТ и газовые законы","Молекулярная физика"],["Тепловые явления","Молекулярная физика"],["Молекулярная физика. Утверждения","Молекулярная физика"],["Термодинамика. Соответствия","Молекулярная физика"],["Электрическое поле и ток","Электродинамика"],["Магнитное поле и индукция","Электродинамика"],["Оптика и электромагнитные волны","Электродинамика"],["Электродинамика. Утверждения","Электродинамика"],["Электродинамика. Соответствия","Электродинамика"],["Атом и атомное ядро","Квантовая физика"],["Квантовая физика","Квантовая физика"],["Законы и явления","Общая физика"],["Погрешности измерений","Эксперимент"],["Планирование эксперимента","Эксперимент"],["Качественная задача","Общая физика"],["Расчётная задача по механике","Механика"],["Тепловые процессы","Молекулярная физика"],["МКТ и термодинамика","Молекулярная физика"],["Задача по электродинамике","Электродинамика"],["Механика с обоснованием","Механика"]]};
const names={ru:'Русский',math:'Математика',physics:'Физика'};
const here=document.body.classList.contains('physicsSite')?'physics':document.body.classList.contains('mathSite')?'math':'ru';
School.book=book;
const more={
 ru:{4:'ударения',8:'согласование деепричастный оборот',9:'словарные слова чередование',10:'приставки ъ ы',12:'причастия глаголы окончания',15:'двойная н',17:'обособленные определения причастный оборот',27:'эссе текст аргументы'},
 math:{1:'треугольник окружность ромб',2:'координаты длина скалярное произведение',3:'объем призма конус шар пирамида куб 3d',8:'касательная парабола',10:'проценты смеси сплавы',11:'графики прямая парабола гипербола',12:'экстремум минимум максимум',13:'тригонометрия',16:'кредит вклад экономическая задача',18:'параметр'},
 physics:{1:'путь скорость ускорение',2:'силы ньютона',3:'энергия работа мощность',4:'качели маятник статика',7:'идеальный газ',11:'ток напряжение сопротивление ом',13:'линзы свет оптика'}
};
const norm=s=>s.toLowerCase().replaceAll('ё','е').trim().replace(/\s+/g,' ');
const collection=Object.keys(names).sort((a,b)=>Number(b===here)-Number(a===here)).flatMap(subject=>
 book[subject].map(([title,section],index)=>({subject,n:index+1,title,section,words:norm([title,section,names[subject],more[subject]?.[index+1]||''].join(' '))})));
function openHit(hit,read){
 if(hit.path)return School.jump(hit.subject,hit.path);
 const {subject,n}=hit;
 if(subject!==here){
  const path=(here==='ru'?'':'../')+(subject==='ru'?'':subject+'/')+'index.html';
  location.assign(path+'?open='+n+(read?'&mode=theory':''));
  return;
 }
 if(here==='ru'){
  if(document.getElementById('catalog').hidden||page!=='all'&&!history.state?.slovoFind)switchPage('all');
  openTask(n,read?'theory':'practice');
 }else if(read)theory(n);
 else choose(n);
}
function setup(){
 const trigger=document.getElementById('findOnPage');
 const finder=document.createElement('dialog');
 finder.id='finder';finder.setAttribute('aria-label','Поиск по всем предметам');
 finder.innerHTML='<div class="finderHead">'+trigger.innerHTML+'<input id="findText" type="search" aria-describedby="findKeys" aria-label="Номер, тема или раздел сайта" placeholder="Номер, тема, раздел" autocomplete="off" enterkeyhint="search"><button class="findClose" aria-label="Закрыть поиск">Закрыть</button></div>'+
  '<div class="findScope">'+Object.entries({any:'Все',...names}).map(([key,label])=>'<button data-subject="'+key+'">'+label+'</button>').join('')+'</div>'+
  '<div class="findStatus" role="status" aria-live="polite" aria-atomic="true"><span class="findCount"></span><span class="findPosition"></span></div><div class="findList"></div><div class="findHint" id="findKeys"><span>↑ ↓ &nbsp;Выбрать</span><span>Enter &nbsp;Открыть</span><span>Esc &nbsp;Закрыть</span></div>';
 document.body.append(finder);
 const input=finder.querySelector('input'),list=finder.querySelector('.findList');
 let scope='any',active=0,hits=[];
 // Use the live menu so titles, icons and routes stay in sync with navigation.
 const shortcuts={
  home:'начало главная',all:'каталог',plan:'расписание сегодня',courses:'курс уроки',
  hw:'домашка домашки дз',exams:'пробник экзамены варианты',games:'игра',
  analysis:'статистика результаты прогресс',errors:'ошибки неверные',repeat:'повторить',
  saved:'закладки сохраненные',notes:'заметки записи',calendar:'расписание даты',
  badges:'награды',videos:'видео записи уроков',files:'материалы теория pdf',
  settings:'цель цели дата экзамена параметры',sync:'синхронизация',transfer:'экспорт импорт резервная копия'
 };
 function sections(parts){
  if(!parts.length||parts.some(t=>/\d/.test(t)))return [];
  const subject=scope==='any'?here:scope,links=[];
  for(const item of document.querySelectorAll('#axNav [data-ax^="nav:"]')){
   const path=item.dataset.ax,key=path.slice(4),title=item.getAttribute('aria-label');
   if(key==='essay'&&subject!=='ru')continue;
   const words=norm(title+' '+(shortcuts[key]||''));
   if(parts.every(t=>words.includes(t)))links.push({title,path,subject,icon:item.querySelector('svg')})
  }
  return links
 }
 function highlight(i){
  active=Math.max(0,Math.min(hits.length-1,i));
  [...list.children].forEach((el,k)=>el.classList.toggle('picked',k===active));
  const hit=hits[active];
  const detail=hit?(hit.path?'Раздел':'№ '+hit.n)+' · '+hit.title+' · '+names[hit.subject]:'';
  finder.querySelector('.findPosition').textContent=hit?' — '+(active+1)+' из '+hits.length+'. '+detail:'';
  list.children[active]?.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 function draw(){
  const val=norm(input.value);
  const parts=val.split(' ').map(t=>studyQuery(t)).filter(t=>!['егэ','№','номер','задание','задача','по',''].includes(t));
  const digits=parts.filter(t=>/^\d+$/.test(t));
  hits=collection.filter(o=>(scope==='any'||scope===o.subject)&&parts.every(t=>/^\d+$/.test(t)?o.n===+t:o.words.includes(t)));
  if(val&&!digits.length)hits.sort((a,b)=>Number(norm(b.title).includes(val))-Number(norm(a.title).includes(val)));
  const links=sections(parts);
  const preferred=h=>norm(h.title)===val||norm(h.title).startsWith(val);
  hits=[...links.filter(preferred),...hits,...links.filter(h=>!preferred(h))];
  finder.querySelectorAll('[data-subject]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.subject===scope)));
  finder.querySelector('.findCount').textContent=hits.length?(val?'Найдено · '+hits.length:scope==='any'?'Ищи тему или раздел сайта, например «Прогресс»':'Темы и разделы · '+names[scope]):'Ничего не найдено. Попробуй номер или часть слова.';
  list.replaceChildren();
  for(const [i,h] of hits.entries()){
   const row=document.createElement('div');row.className='findRow';
   const title=document.createElement('button');title.className='findMain';
   title.innerHTML='<span class="findNum"></span><span><strong></strong><small></small></span>';
   title.querySelector('strong').textContent=h.title;
   title.onclick=()=>select(i,false);row.append(title);
   const badge=title.querySelector('.findNum'),detail=title.querySelector('small');
   if(h.path){
    if(h.icon)badge.append(h.icon.cloneNode(true));
    detail.textContent='Раздел сайта · '+names[h.subject];
    row.classList.add('findSection')
   }else{
    badge.textContent='№ '+h.n;
    detail.textContent=names[h.subject]+' · '+h.section;
    const read=document.createElement('button');read.className='findRead';read.textContent='Теория';
    read.setAttribute('aria-label','Теория · '+names[h.subject]+' · '+h.title);
    read.onclick=()=>select(i,true);row.append(read)
   }
   list.append(row)
  }
  list.scrollTop=0;highlight(0);
 }
 // A single entry per search. Only the current dialog keeps its query, scope and rows.
 let session=0;
 function inSearch(){
  const state=history.state;
  return Number.isSafeInteger(state?.slovoFind)&&state.slovoFind>0&&!state.overlay&&!state.slovoTask&&!state.slovoCourses
 }
 function dismiss(after){
  finder.close();
  if(!inSearch()){after?.();return}
  // Let the browser finish restoring the prior scroll position before jumping.
  if(after)window.addEventListener('popstate',()=>setTimeout(after,0),{once:true});
  history.back()
 }
 function select(i,read){
  const hit=hits[i];if(!hit)return;
  // Sections have different routing (including dialogs with no history of their own).
  // Consume the search entry before navigating so Back will never re-run a command.
  if(hit.path&&hit.subject===here)return dismiss(()=>openHit(hit,read));
  if(i!==active)highlight(i);
  finder.close();openHit(hit,read)
 }
 finder.querySelector('.findClose').onclick=()=>dismiss();
 finder.oncancel=e=>{e.preventDefault();dismiss()};
 finder.querySelector('.findScope').onclick=e=>{
  if(!e.target.dataset.subject)return;scope=e.target.dataset.subject;draw();input.focus({preventScroll:true});
 };
 input.oninput=draw;
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();return}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();highlight(active+(e.key==='ArrowUp'?-1:1))}
  if(e.key==='Enter'){e.preventDefault();select(active,false)}
 };
 finder.onclick=e=>{
  if(e.target!==finder)return;
  const r=finder.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
 };
 function show(){
  if(document.querySelector('dialog[open]'))return;
  session=Date.now();
  history.pushState({...history.state,slovoFind:session},'');
  scope='any';input.value='';finder.showModal();draw();input.focus()
 }
 function restoreSearch(){
  if(!inSearch()){if(finder.open)finder.close();return}
  if(document.querySelector('dialog[open]'))return;
  const fresh=session!==history.state.slovoFind;
  session=history.state.slovoFind;
  finder.showModal();
  if(fresh){scope='any';input.value='';draw()}
  else highlight(active);
  input.focus({preventScroll:true})
 }
 window.addEventListener('popstate',restoreSearch);
 window.addEventListener('pageshow',restoreSearch);
 trigger.onclick=show;
 trigger.setAttribute('aria-label','Поиск тем и разделов сайта по всем трём предметам');trigger.title='Поиск по всем предметам · Ctrl+K';
 trigger.setAttribute('aria-keyshortcuts','Control+k Meta+k');
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&!e.altKey&&!document.querySelector('dialog[open]')){
   e.preventDefault();show();
  }
 });
 const url=new URL(location.href),n=Number(url.searchParams.get('open'));
 if(Number.isInteger(n)&&n>0&&n<=book[here].length){
  const read=url.searchParams.get('mode')==='theory';
  url.searchParams.delete('open');url.searchParams.delete('mode');
  history.replaceState(history.state,'',url);
  openHit({n,subject:here},read);
 }
}
document.addEventListener('DOMContentLoaded',setup,{once:true});
})();
