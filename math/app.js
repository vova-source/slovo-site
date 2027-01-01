
'use strict';
const physics=document.body.classList.contains('physicsSite'),firstPart=physics?20:12,subject=physics?'physics':'math';
const $=s=>document.querySelector(s),dlg=$('dialog'),storeKey=physics?'physics2027.1':'profil2027.1',examUrl='https://100points.ru/bank/ege/'+subject+'/',courseUrl='https://lk.100points.ru/student/',pdfUrl='https://storage.yandexcloud.net/topschool.backet/public/content_file/';
const icons={
circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',sort:'M5 5h14M5 12h10M5 19h6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
game:'M8 6h8q4 0 5 5l1 6q0 5-5 1l-2-2H9l-2 2q-5 4-5-1l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.3m2-2h.3',
save:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z',again:'M3 10a9 9 0 1 1 2 8M3 4v6h6M12 8v5m0 3h.1',
moon:'M21 14a9.1 9.1 0 1 1-11-11 7.3 7.3 0 0 0 11 11Z',sun:'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
cap:'m2 9 10-5 10 5-10 5ZM6 11v6q6 4 12 0v-6m4-2v7',
play:'M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z',fire:'M12 2q1 4-4 10-1-1-1-4-9 14 5 14 13 0 6-15 0 3-2 4 1-5-4-9Z',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',sliders:'M3 7h4m4 0h10M3 17h11m4 0h3M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
down:'m6 9 6 6 6-6',pen:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5',
file:'M5 3h10l5 5v13H5zM14 3v6h6M9 13h7m-7 4h5',x:'m6 6 12 12M18 6 6 18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l3 2',
video:'M3 5h13v14H3zM16 10l6-4v12l-6-4',check:'m4 12 5 5L20 6'};
const ic=k=>`<svg class="ico" viewBox="0 0 24 24" fill="${['play','fire'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="${icons[k]}"/></svg>`,
esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
btn=(a,t,c='outline',i='',label='',pressed,hint=label)=>`<button class="${c}" data-do="${a}" ${pressed==null?'':'aria-pressed="'+pressed+'" '}${label?'aria-label="'+esc(label)+'" title="'+esc(hint)+'"':''}>${i?ic(i):''}${t}</button>`,
link=(u,t,c='link',context='')=>`<a class="${c}" target="_blank" rel="noopener noreferrer" href="${esc(u)}"${context?' aria-label="'+esc(t+' · '+context)+'"':''}>${esc(t)}</a>`,
sel=(id,values,label)=>`<label class="select">${ic('sliders')}<select id="${id}" aria-label="${label}">${values.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select>${ic('down')}</label>`;
const titles=physics?physicsTopics.titles:['','Планиметрия','Векторы','Стереометрия','Начала теории вероятностей','Вероятности сложных событий','Простейшие уравнения','Вычисления и преобразования','Производная функции и её график','Задачи с прикладным содержанием','Текстовые задачи','Графики функций','Исследование функции с помощью производной','Уравнения','Стереометрическая задача','Неравенства','Финансовая математика','Планиметрическая задача','Задача с параметром','Числа и их свойства'];
const cats=physics?physicsTopics.cats:['Все разделы','Геометрия','Алгебра','Вероятность','Функции','Задачи'],cat=physics?physicsTopics.cat:[0,1,1,1,3,3,2,2,4,5,5,4,4,2,1,2,5,1,2,2],ns=titles.map((_,i)=>i).slice(1),sections=[['all','Задания','grid'],['hw','Домашки','book'],['games','Игры','game'],['saved','Избранное','save'],['wrong','Ошибки','again']];
let db=[],ids=new Map(),byN=[],tab='all',filter='',query='',timer,quiz,topicList=[],sheet=[],toastTimer;
let state={done:[],wrong:[],fav:[],pinned:[],hw:[],attempts:0,correct:0,days:[],papers:[],records:{},dark:false};
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey))||{})}catch{}
function syncSubjectTheme(){
 try{
  const theme=localStorage.getItem('slovo-theme');
  if(theme)state.dark=theme==='dark';
 }catch{}
}
function saveSubjectTheme(){
 try{localStorage.setItem('slovo-theme',state.dark?'dark':'light')}catch{}
}
syncSubjectTheme();
window.addEventListener('pageshow',()=>{syncSubjectTheme();document.documentElement.classList.toggle('dark',state.dark);$('#theme').innerHTML=ic(state.dark?'sun':'moon');$('#theme').title=state.dark?'Светлая тема':'Тёмная тема';$('#theme').setAttribute('aria-label',$('#theme').title)});
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast('Браузер не сохранил прогресс. Скачайте копию данных.')}};
function toggle(arr,v){let j=arr.indexOf(v);if(j<0)arr.push(v);else arr.splice(j,1)}
function toast(t){const el=$('#toast');el.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',2900)}
function date(offset=0){const d=new Date();d.setDate(d.getDate()-offset);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function streak(){let s=0,i=state.days.includes(date())?0:1;while(state.days.includes(date(i++)))s++;return s}
const plural=(n,forms)=>n+' '+forms[n%100>=11&&n%100<=14?2:n%10==1?0:n%10>1&&n%10<5?1:2];
const badge=n=>`<span class="num g${cat[n]}">Задание ${n}</span>`;
const favLabel=(n,item,active)=>(active?'Убрать из избранного':'Добавить в избранное')+(item?' · задача '+n:' · задание '+n);
const favBtn=(n,item=false)=>{
 const active=(item?state.pinned:state.fav).includes(n);
 return btn((item?'pin:':'fav:')+n,'','round star right'+(active?' on':''),'save',favLabel(n,item,active),active)
};
function toggleFavorite(n,item){
 const list=item?state.pinned:state.fav;
 toggle(list,n);save();
 if(!item&&tab==='saved'){results();return}
 const active=list.includes(n),label=favLabel(n,item,active);
 document.querySelectorAll('[data-do="'+(item?'pin:':'fav:')+n+'"]').forEach(el=>{
  el.classList.toggle('on',active);el.setAttribute('aria-pressed',String(active));
  el.setAttribute('aria-label',label);el.title=label
 })
}
const source=t=>(t[8]?link(t[8],'Видеоразбор','rutube')+' ':'')+link(examUrl+'task-'+t[0]+'/','№ '+t[0]+' · 100балльный репетитор');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function showStreak(){
 showStudyWeek(d=>state.days.includes(d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()));
 const series=streak(),label=plural(series,['день','дня','дней'])+' подряд';
 $('#days').dataset.streak=series;
 $('#days').innerHTML=ic('fire')+'<span>'+label+'</span>';
 $('#days').setAttribute('aria-label',label+'. Открыть прогресс');
 $('#days').title='Дни занятий подряд';
}
function update(){
 document.documentElement.classList.toggle('dark',state.dark);
 $('#theme').innerHTML=ic(state.dark?'sun':'moon');$('#theme').title=state.dark?'Светлая тема':'Тёмная тема';$('#theme').setAttribute('aria-label',$('#theme').title);
 let n=state.done.length;
 $('#progress').innerHTML=`<span class="ring" style="--p:${100*n/(db.length||1)}%"></span><span>Прогресс<b>${n.toLocaleString('ru')} / ${db.length.toLocaleString('ru')}</b></span>`;
 showStreak();
 $('#hint-timer').textContent=state.draft?'Продолжить · '+(state.draft.pos+1)+' из '+state.draft.list.length:plural(examSets.length,['вариант','варианта','вариантов']);

 $('#year').innerHTML=ic('cap')+'ЕГЭ 2027';$('#meta').textContent=(physics?physThemes.length:ns.length)+' тем · '+plural(db.length,['задание','задания','заданий']).replace(/^\d+/,db.length.toLocaleString('ru'));
 const next=state.practice&&practiceToResume();
 $('#begin').innerHTML=ic('play')+(next?'Продолжить':state.practice?'К разбору':'Начать тренировку');
 $('#drafts').innerHTML=state.practice?btn('drafts','Мои тренировки · '+drafts().length,'outline'):'';
 if(db.length)studyPlan.updateHome();
 if(next)$('#meta').textContent=next.draft.name+' · '+(next.pos+1)+' из '+next.draft.list.length;
 else if(state.practice)$('#meta').textContent=state.practice.name+' · Всё проверено';
}
const gameIcons={
 cup:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v1a6 6 0 0 0 5 6m11-7h4v1a6 6 0 0 1-5 6M12 14v4m-5 3h10m-9 0 1-3h6l1 3',
 heart:'M12 21 3.8 13C-2 6.5 7-1 12 6.4 17-1 26 6.5 20.2 13Z',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 5-5V4l3-3v3h3l-3 3h-3',
 history:'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2',
 zap:'m13 2-10 12h8l-1 8 11-13h-9z',
 replay:'M4 9a8.5 8.5 0 1 1 .8 8M4 4v5h5',
 grid4:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v5H3zM14 15h7v5h-7z'
};
Object.assign(icons,gameIcons);
const modes={
 ...(physics?{formula:{name:'Формулы',icon:'zap',tag:'10 вопросов',intro:'Выбери тему и найди верную формулу из четырёх. В справочнике — '+formulaCards.length+' вопросов.'}}:{}),
 speed:{name:'Спринт',icon:'clock',tag:'5 минут',intro:'Реши как можно больше задач, пока идёт отсчёт.'},
 survive:{name:'До первой ошибки',icon:'heart',tag:'1 жизнь',intro:'Собери серию верных ответов. Первая ошибка завершит игру.'},
 choice:{name:'Точный ответ',icon:'target',tag:'10 задач',intro:'Выбери один из четырёх ответов. На каждую задачу одна попытка.'}
};
let pictureCounter=0;
function gameArt(key){
 if(key==='formula')return '<img alt="" class="g-art" src="pendulum.svg">';
 const u='gamePic'+(++pictureCounter);
 const grad=(id,a,b,c)=>`<linearGradient id="${u+id}" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${a}"/><stop offset=".57" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
 const ink='#182846',spark=(x,y,k=1,fill='#ffdc48')=>`<path transform="translate(${x} ${y})scale(${k})" d="M0-13Q2-2 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13Z" fill="${fill}" stroke="${ink}" stroke-width="2.5"/>`;
 const rocket=`
 <g stroke="#668dff" stroke-width="3"><path d="m68 132 45-37M86 156l28-24m82 27 23-20M219 171l21-18"/><path d="M263 74q25 1 25 9c0 20-153 79-195 71-12-3-4-13 6-22" stroke-width="2.2" stroke-dasharray="5 7"/></g>
 <g class="lift" transform="rotate(44 180 108)">
 <g stroke="${ink}" stroke-width="3.5">
 <path d="M153 154q-5 12 3 36l8-6q-2 15 15 37 17-20 17-40l9 9q7-20-2-38Z" fill="#ff8832"/>
 <path d="M167 159q-5 12 0 20l4-4 8 28q12-15 12-37Z" fill="#ffea5e" stroke="none"/>
 <path fill="url(#${u}b)" d="M152 99q-35 13-37 62c16-13 25-13 43-12l42-1c22 0 32 2 44 13q-2-47-38-63Z"/>
 <path d="M122 143q3-18 15-27" stroke="#bfe6ff" stroke-width="4"/>
 <path d="M155 141h48v17q0 7-7 7h-34q-7 0-7-7Z" fill="#455886"/>
 <path fill="url(#${u}w)" d="M179 5q-61 52-29 144h58Q239 58 179 5Z"/>
 <path d="M179 5c34 53 31 98 14 144h15Q239 58 179 5Z" stroke="none" fill="#a0baff" opacity=".7"/>
 <path d="M179 5q-18 15-28 39 27 7 56 0-10-24-28-39Z" fill="url(#${u}b)"/>
 <path d="M175 21l-10 14" stroke="#bbdcff" stroke-width="4.5"/>
 <path d="M145 131h68l-5 18h-58Z" fill="#5084fc"/>
 <circle cx="179" cy="85" r="24" fill="#ffcb39"/>
 <circle cx="179" cy="85" r="17" fill="url(#${u}b)"/>
 <path stroke="white" stroke-width="5" d="M169 85q1-8 9-10"/>
 <path d="M175 165q-10-26 4-49 14 21 4 49Z" fill="#316afd"/>
 </g></g>
 <g stroke="${ink}" stroke-width="2.5" transform="translate(70 88) rotate(-20)">
 <circle r="15" fill="#b195ff"/><ellipse rx="26" ry="6" fill="none"/><path d="M-14-3q3-12 14-12T14-3" fill="#c9aeff" stroke="none"/><path d="M-9-6q3-5 8-5" stroke="white" stroke-width="3"/></g>
 ${spark(267,134,1.1)}${spark(134,53,.74,'#fff')}${spark(312,63,.65)}${spark(46,161,.6,'white')}
 `;
 const flame=`
 <ellipse cx="180" cy="182" rx="67" ry="7" fill="#ff984d" opacity=".32"/>
 <g transform="translate(180 106) rotate(-7)">
 <path d="M-24 71C-61 58-80 14-53-24c1 14 6 21 14 25-9-39 35-50 27-91 27 12 52 45 40 79 11-3 19-17 17-34C84-7 78 55 29 70Q1 82-24 71Z" stroke="${ink}" stroke-width="3.8" fill="url(#${u}f)"/>
 <path d="M-30 59C-65 27-36 4-35-10Q-33 3-24 5C-28-13 4-28 0-51Q22-31 14 7q19-3 25-19c27 41-1 78-35 81-13 1-25-3-34-10Z" fill="#ffda3d"/>
 <path d="M-24 57C-33 34-13 22 0 3c0 13 26 27 22 54-10 14-37 14-46 0Z" fill="#fff493"/>
 <path d="M-21-29q12-15 16-28" stroke="#fff7b3" stroke-width="6"/>
 <g stroke="${ink}" stroke-width="3.4" fill="#ff6c38"><path d="M-55 5q-26-23-41-2 24-2 35 14M-54 8q-25-2-37 26 11-6 34-12"/></g>
 <path d="M-63-3Q-10-18 65-8L65 9Q2 0-64 16Z" fill="url(#${u}b)" stroke="${ink}" stroke-width="3.4"/>
 <path d="M-52 3Q-23-5 2-4" stroke="#acd5ff" stroke-width="4"/>
 <path d="M-6 2 4-10h7L6-3h8L1 12l3-10Z" fill="#fff"/>
 <g fill="${ink}"><ellipse cx="-20" cy="28" rx="5.2" ry="9"/><ellipse cx="21" cy="28" rx="5.2" ry="9"/></g>
 <path d="m-28 14 14 5m42-5-14 5M-10 42q8 11 21 0Z" stroke="${ink}" stroke-width="4"/>
 <g fill="#ff8a48"><ellipse cx="-34" cy="41" rx="8" ry="4.5"/><ellipse cx="34" cy="41" rx="8" ry="4.5"/></g>
 </g>
 <path d="M98 151l-15-5m18 16-8 3M260 138l18-8m-14 20h9" stroke="#ef7640" stroke-width="3.2"/>
 <path d="m268 45-21 28 13 1-6 19 27-33h-14Z" fill="#ffcf28" stroke="${ink}" stroke-width="2.8"/>
 ${spark(104,65,1.04)}${spark(306,121,.75,'#fff')}${spark(50,130,.67)}${spark(228,30,.54,'#fff')}
 `;
 const target=`
 <ellipse cx="179" cy="182" rx="86" ry="7" fill="#28aa92" opacity=".22"/>
 <g transform="translate(171 107) rotate(12)" stroke="${ink}" stroke-width="3.5">
 <path d="m-22 46-7 34h-13l6-37m75-5 14 23-12 2-14-20" fill="#475c93"/>
 <ellipse cx="-10" cy="0" rx="65" ry="71" fill="#238991"/>
 <ellipse cx="0" cy="0" rx="65" ry="71" fill="url(#${u}t)"/>
 <ellipse rx="52" ry="57" fill="url(#${u}w)"/>
 <ellipse rx="39" ry="43" fill="#30ceb6"/>
 <ellipse rx="26" ry="29" fill="#fff"/>
 <ellipse rx="13" ry="15" fill="#ffba2d"/>
 <path d="M-54-24q11-32 39-39" stroke="white" stroke-width="4.2" opacity=".87"/>
 </g>
 <g transform="translate(171 107) rotate(-35)" stroke="${ink}" stroke-width="3.3">
 <path d="M0 0 17-5h111q5 0 5 5t-5 5H17Z" fill="#fcce47"/>
 <path d="M80-5 99-27h37L117-5Zm1 10 22 22h33L117 5Z" fill="url(#${u}b)"/>
 <path d="M97-12 105-21h17" stroke="#9edcff" stroke-width="3.5"/>
 <path d="m109 8 10 12" stroke="#bcb6ff"/>
 </g>
 <path d="M83 105 59 98m28-6-12-11m165 53 18 5m-24 6 12 10" stroke="#38b59f" stroke-width="3.5"/>
 ${spark(96,51,1)}${spark(297,107,.84)}${spark(83,157,.8,'white')}${spark(224,25,.6,'white')}
 `;
 return `<svg class="g-art" viewBox="0 0 360 204" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>${grad('b','#79c7ff','#497bff','#3640cc')}${grad('f','#ffcf3c','#ff832c','#ff4926')}${grad('t','#83f7df','#32d3b9','#0eac9b')}${grad('w','#fff','#f3f9ff','#ccdafd')}</defs>${key==='speed'?rocket:key==='survive'?flame:target}</svg>`
}

const isGame=()=>!!quiz&&Object.hasOwn(modes,quiz.mode);
const bestGame=k=>Number.isSafeInteger(state.records[k])?state.records[k]:0;
const pastGames=()=>Array.isArray(state.rounds)?state.rounds.filter(g=>g&&Object.hasOwn(modes,g.key)&&[g.time,g.n,g.score,g.duration].every(Number.isSafeInteger)).slice(0,30):[];
const gameCount=(v,k)=>k==='choice'||k==='formula'?v+' / 10':String(v);
function games(){
 const cards=Object.entries(modes).map(([key,g])=>{
  const best=bestGame(key);
  return `<article class="gameCard g-${key}">
  <div class="g-cover">${gameArt(key)}<span class="g-tag">${ic(g.icon)}${g.tag}</span></div>
  <div class="g-copy"><h3>${g.name}</h3><p>${g.intro}</p>
  <div class="g-base"><div class="g-record">${ic('cup')}<span>Рекорд <strong>${gameCount(best,key)}</strong></span></div>${btn('game:'+key,'Играть','g-play','play','Играть · '+g.name)}</div></div></article>`
 }).join('');
 const history=pastGames();
 $('#area').innerHTML=`<section class="arcade">${btn('home','К заданиям','home','grid')}
 <div class="g-title"><h2>Игры</h2>${btn('rounds','История игр','outline','history')}</div>
 <div class="g-deck">${cards}</div>
 ${history.length?`<div class="g-latest"><span>Последняя игра</span>${roundRow(history[0])}</div>`:''}</section>`
}
function roundRow(r){
 const g=modes[r.key];
 return `<div class="roundRow g-${r.key}"><div class="g-emblem">${ic(g.icon)}</div><div><b>${g.name}${r.key==='formula'?' · '+esc(formulaLabel(r.section,r.topic)):''}</b><small>${new Date(r.time).toLocaleString('ru',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})} · ${clockText(r.duration)}</small></div><div class="g-right"><b>${r.score} из ${r.n}</b><small>верно</small></div>${btn(r.key==='formula'&&Number.isInteger(r.section)&&r.section>=0&&r.section<9?topicAction(r.section,formulaTopics.find(g=>g.key===r.topic)?.key):'game:'+r.key,'','round soft','replay','Сыграть снова · '+g.name)}</div>`
}
function gameHistory(){
 const rows=pastGames();modal('История игр',rows.length?`<div class="rounds">${rows.map(roundRow).join('')}</div><small>Здесь сохраняются последние 30 игр в этом браузере.</small>`:`<div class="g-empty"><div>${ic('cup')}</div><h3>Пока нет завершённых игр</h3><p>Здесь появятся результаты новых раундов. Личные рекорды видны на карточках игр.</p>${btn('close','Выбрать игру','primary')}</div>`)
}
function scoreGame(){
 const marks=Object.values(quiz.marks);
 let streak=0,longest=0;
 for(const good of marks){streak=good?streak+1:0;longest=Math.max(streak,longest)}
 return {score:marks.filter(Boolean).length,n:marks.length,streak,longest}
}
function gameTitle(mode){
 const g=modes[mode];return `<span class="g-title-icon">${ic(g.icon)}</span>${g.name}`
}
function gamePanel(title,content){
 modal(gameTitle(quiz.mode),content);
 dlg.className='gamePanel g-'+quiz.mode;
 dlg.setAttribute('aria-label',title);
}
function gameMeter(mode,pos,marks,count){
 const {score,streak,n}=scoreGame(),speed=mode==='speed',choice=mode==='choice'||mode==='formula';
 const lead=speed?`<b class="gameClock">${ic('clock')}<span id="time">${clockText(quiz.end-Date.now())}</span></b>`
 :choice?`<b>${mode==='formula'?'Вопрос':'Задача'} ${pos+1} из ${count}</b>`:`<b>${ic('heart')}${marks[pos]===false?'Серия завершена':'Серия · '+streak}</b>`;
 const metric=mode==='survive'?`${ic('cup')} Рекорд · ${bestGame(mode)}`:`${ic('check')} Верно · ${score}`;
 let bar=speed?'<div class="g-track"><i id="gameTimeFill"></i></div>':choice?`<div class="g-steps">${Array.from({length:count},(_,i)=>`<i class="${i in marks?(marks[i]?'g-ok':'g-bad'):i===pos?'g-now':''}"></i>`).join('')}</div>`:`<div class="g-track"><i style="width:${100*score/Math.max(bestGame(mode)+1,score,1)}%"></i></div>`;
 return `<div class="g-meter"><div>${lead}<span>${metric}</span></div>${bar}</div>`
}
function choiceButtons(t,answered){
 if(!answered && quiz.choicePos!==quiz.pos){
  const opts=new Set([t[4]]);
  for(const x of shuffle(byN[t[1]])){
   if(!Number.isFinite(checkNumber(x[4])))continue;
   if([...opts].every(y=>checkNumber(y)!==checkNumber(x[4])))opts.add(x[4]);
   if(opts.size===4)break
  }
  quiz.choices=shuffle([...opts]);quiz.choicePos=quiz.pos
 }
 return `<div class="g-choices">${quiz.choices.map((x,i)=>{
 const selected=quiz.inputs[quiz.pos]===x,correct=t[4]===x;
 const kind=answered?(correct?'g-yes':selected?'g-no':'g-muted'):'';
 return `<button class="${kind}" data-do="option:${i}" ${answered?'disabled':''}><span>${i+1}</span><b>${esc(x)}</b>${answered&&(correct||selected)?ic(correct?'check':'x'):''}</button>`
 }).join('')}</div>`
}
function shortEntry(t,value,expressions=false){
 const kind=answerKind(t),number=kind==='number';
 const format=number?(expressions?'Число, дробь или выражение':'Число или дробь'):{
  measure:'Показание и погрешность подряд',word:'Ответ словами',set:'Цифры в любом порядке',sequence:'Цифры по порядку'
 }[kind];
 const mode=expressions||kind==='word'?'text':number||kind==='measure'?'decimal':'numeric';
 const example=kind==='measure'?'<small id="measurementHint">Сохрани значащие нули. Например, 5,2 ± 0,1 запиши как 5,20,1.</small>':'';
 const input='<label class="field"><input id="response" autocomplete="off" enterkeyhint="done" inputmode="'+mode+'" aria-label="Ответ" aria-describedby="responseFormat'+(example?' measurementHint':'')+'" placeholder="Ответ" value="'+esc(value)+'"></label>';
 const row=number?'<div class="numeric">'+input+btn('symbol:minus','−','outline','','Сменить знак')+btn('symbol:frac','/','outline','','Ввести дробь')+'</div>':input;
 return '<div class="shortEntry"><small id="responseFormat">'+format+'</small>'+row+example+'</div>'
}
// The next button is sticky. Its position cannot tell us whether the result itself is visible.
function revealGameResult(target){
 if(!dlg.open||!target?.isConnected||!dlg.contains(target))return;
 const top=dlg.querySelector('.top').getBoundingClientRect().bottom+8;
 const shift=target.getBoundingClientRect().top-top;
 dlg.scrollBy({top:shift,behavior:'instant'})
}
window.addEventListener('resize',()=>{
 if(!dlg.open||!dlg.matches('.gamePanel')||dlg.querySelector('.g-solution[open]'))return;
 if(document.activeElement===dlg.querySelector('.continue button'))revealGameResult(dlg.querySelector('#gameFeedback'))
});
function focusGameResult(){
 const result=dlg.querySelector('#answerZone > [role="status"]'),next=dlg.querySelector('.continue button');
 const solution=dlg.querySelector('.g-solution');
 if(!result||!next)return;
 result.id='gameFeedback';
 next.setAttribute('aria-describedby',result.id);
 next.focus({preventScroll:true});
 revealGameResult(result);
 if(solution)solution.addEventListener('toggle',()=>revealGameResult(solution.open?solution:result));
 if(document.fonts.status==='loading'){
  const top=dlg.scrollTop;
  document.fonts.ready.then(()=>{
   if(!solution?.open&&document.activeElement===next&&dlg.scrollTop===top)revealGameResult(result)
  })
 }
}
function playTask(){
 if(quiz.mode==='formula')return formulaPlay();
 const {pos,mode,marks,inputs,list}=quiz,t=current(),[id,n,title,q,a]=t,answered=pos in marks,choice=mode==='choice',right=marks[pos],stop=pos+1>=list.length||(mode==='survive'&&answered&&!right);
 const explanation=answered?solutionBody(t):'';
 const numeric=shortEntry(t,inputs[pos])+`<small id="warn" role="alert" class="bad" hidden></small>${btn('check','Проверить ответ','g-play g-wide','check')}`;
 const feedback=answered?`<div class="g-feedback ${right?'g-yes':'g-no'}" role="status"><div>${ic(right?'check':'x')}<b>${right?'Верно!':'Ошибка'}</b></div><span>${!right?'Твой ответ — '+esc(inputs[pos])+' · ':''}${right?'Ответ':'Верный ответ'} — ${esc(a)}</span></div>
 ${explanation?`<details class="g-solution"><summary>Решение</summary>${explanation}${source(t)}</details>`:source(t)}
 <div class="continue">${btn(stop?'finish':'next',stop?'Посмотреть итог':'Следующая задача','g-play g-wide',stop?'cup':'play')}</div>`:'';
 gamePanel(modes[mode].name,`${gameMeter(mode,pos,marks,list.length)}
 <div class="g-problem"><div class="row"><span class="g-label">№ ${n}</span><span class="g-subject">${esc(title)}</span>${favBtn(id,true)}</div><div class="math">${math(q)}</div></div>
 <div class="stack" id="answerZone">${choice?choiceButtons(t,answered):answered?'':numeric}${feedback}</div>
 ${!answered?`<div class="g-under"><small class="hotkey">${choice?'Клавиши 1–4 для выбора':'Enter для проверки'}</small>${btn('endGame','Завершить игру','link')}</div>`:''}`);
 const input=$('#response');if(input){
 input.oninput=()=>{quiz.inputs[pos]=input.value;$('#warn').hidden=true};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();act('check')}};
 if(innerWidth>700)input.focus({preventScroll:true})
 }else if(answered)focusGameResult();
 else dlg.querySelector('.g-choices button')?.focus({preventScroll:true});
 runClock()
}
function gameEnd(){
 clearInterval(timer);
 const {mode,marks,list,start,end}=quiz,{score,n,longest}=scoreGame();
 if(!quiz.finished){
  const last=bestGame(mode),time=Math.min(Date.now(),end||Infinity);
  quiz.finished=true;quiz.elapsed=Math.max(0,time-start);quiz.newBest=score>last;
  if(mode==='formula'){
   const section=quiz.section,key=quiz.topic||section,full=n===quiz.list.length;
   quiz.newBest=section>=0&&full&&score>formulaScore(key);
   if(section>=0&&full){
    state.formulaBest={...state.formulaBest,[key]:Math.max(formulaScore(key),score)};
    if(n===10)state.records[mode]=Math.max(last,score)
   }
  }else state.records[mode]=Math.max(last,score);
  if(n)state.rounds=[{key:mode,time,n,score,duration:quiz.elapsed,...(mode==='formula'?{section:quiz.section,topic:quiz.topic}:{})},...pastGames()].slice(0,30);
  save();if(tab==='games')games()
 }
 const missed=list.filter((id,i)=>marks[i]===false);
 const heading=quiz.newBest?'Новый рекорд!':!n?'Раунд завершён':mode==='speed'&&Date.now()>=end?'Время вышло':score===n?'Без ошибок!':'Итоги игры';
 gamePanel(heading,`<div class="g-result"><div class="g-resultpic">${gameArt(mode)}</div><h3 tabindex="-1" aria-describedby="roundScore">${heading}</h3>${mode==='formula'?'<small>'+esc(formulaLabel(quiz.section,quiz.topic))+'</small>':''}
 <p id="roundScore">${n?`Верных ответов — <b>${score} из ${n}</b>`:'В этом раунде нет ответов.'}</p></div>
 <div class="g-metrics">${[['cup',mode==='formula'&&quiz.section>=0?formulaScore(quiz.topic||quiz.section)+' / '+quiz.list.length:gameCount(bestGame(mode),mode),'Рекорд'],['zap',longest,'Лучшая серия'],['clock',clockText(quiz.elapsed),'Время']].map(([icon,value,text])=>`<div>${ic(icon)}<strong>${value}</strong><small>${text}</small></div>`).join('')}</div>
 <div class="g-actions">${btn(mode==='formula'&&quiz.section>=0?topicAction(quiz.section,quiz.topic):'game:'+mode,'Сыграть ещё','g-play','replay')}${missed.length?btn(mode==='formula'?'formulaRetry':'repeat','Повторить ошибки · '+missed.length,'outline','again'):''}</div>${mode==='formula'&&quiz.section>=0?btn(quiz.topic?'formulaBook:'+quiz.section:'formulaMenu:0',quiz.topic?'Сменить тему':'Сменить раздел','soft'):''}${btn('close',tab==='games'?'К выбору игры':'К темам','link g-exit')}`);
 dlg.querySelector('.g-result h3').focus({preventScroll:true})
}
function confirmGameEnd(){
 if(!isGame()||quiz.finished||!completed(quiz))return close();
 gamePanel('Завершить игру?',`<h3>Завершить игру?</h3><p>Учтём все проверенные ответы в этом раунде.</p>${quiz.end?'<b id="time"></b>':''}<div class="g-actions">${btn('resumeGame','Продолжить','g-play','play')}${btn('finish','Завершить','outline')}</div>`);
 runClock()
}
function acceptsDialogKey(e){
 if(!dlg.open||e.defaultPrevented||e.isComposing||e.keyCode===229||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return false;
 if(e.target.closest?.('input,textarea,select,[contenteditable],[role="textbox"]'))return false;
 return !Array.from(document.querySelectorAll('dialog[open]')).some(other=>other!==dlg)
}
document.addEventListener('keydown',e=>{
 if(!isGame()||!['choice','formula'].includes(quiz.mode)||quiz.finished||!acceptsDialogKey(e))return;
 if(/^[1-4]$/.test(e.key)&&dlg.querySelector('.g-choices button:enabled')){e.preventDefault();act((quiz.mode==='formula'?'formulaPick:':'option:')+(+e.key-1))}
});

let group='',block='',view='all',sort='new',sessionViews={},navReady=false;
const sortLabel=()=>sort==='new'?'Сначала новые':'Сначала старые';
const libraryPage=()=>['videos','hw','pdf'].includes(tab);
const defaults=()=>({bookmarks:[],watched:[],recent:null,backlog:[]});
const drafts=()=>[state.practice,...(state.backlog||[])].filter(Boolean);
const completed=q=>Object.keys(q.marks).length;
function setup(){
 for(const [key,v] of Object.entries(defaults()))if(state[key]===undefined)state[key]=v;
 if(!navReady){
   const requested=location.hash.slice(1);
   if(!physics&&requested==='interactive')group='live';
   tab=['all','videos','hw','games','pdf','wrong','saved'].includes(requested)?requested:'all';
   const dialog=history.state?.tab===tab&&!history.state?.overlay&&(history.state?.slovoCourses||history.state?.slovoFind);
   if(!catalogDialog()&&!dialog)history.replaceState({tab},'',location.href);
   history.scrollRestoration='manual';navReady=true;
 }
}
function navigate(dest,opts=null,back=false){
 if(dlg.open)hideModal();
 if(tab!==dest)sessionViews[tab]={filter,query,group,block,view,sort,y:window.scrollY};
 let next=opts??(tab===dest?{}:sessionViews[dest]||{});
 tab=dest;filter=next.filter||'';query=next.query||'';group=next.group||'';block=next.block||'';view=next.view||'all';sort=next.sort||'new';
 if(!back){
  const method=history.state?.overlay||history.state?.tab===tab?'replaceState':'pushState';
  history[method]({tab},'','#'+tab)
 }
 render();window.scrollTo({top:next.y||0,behavior:'instant'});
}
function hideModal(){
 dlg.className='';dlg.removeAttribute('aria-label');
 clearInterval(timer);dlg.close();dlg.replaceChildren();quiz=null
}
function close(){
 if(!dlg.open)return;
 hideModal();redrawStudyCatalog(dlg,render);
 if(history.state?.overlay)history.back()
}
// History may restore a catalog screen. It must never replay a command such as starting a quiz.
function catalogDialog(){
 const state=history.state,view=state?.catalogDialog;
 if(!state?.overlay||state.tab!==tab||!view||!Number.isInteger(view.n)||!byN[view.n]?.length)return;
 if(['theory','choose','sheet'].includes(view.kind)||physics&&view.kind==='clips')return view
}
function rememberDialog(kind,n,options={}){
 const entry=history.state;
 if(entry?.overlay)history.replaceState({...entry,catalogDialog:{kind,n,...options}},'');
 // The previous screen's button may have disappeared when its contents were replaced.
 if(document.activeElement===document.body&&dlg.open){
  const title=dlg.querySelector('#title');
  title.tabIndex=-1;title.focus({preventScroll:true})
 }
}
function restoreCatalogDialog(){
 const view=catalogDialog();
 if(!navReady||dlg.open||!view)return;
 const {kind,n}=view;
 if(document.activeElement===document.body){
  const action=$('#grid .actions [data-do="'+kind+':'+n+'"]')||$('#grid .actions [data-do="theory:'+n+'"]');
  action?.focus({preventScroll:true})
 }
 if(kind==='theory')theory(n);
 if(kind==='sheet')sheetMenu(n);
 if(kind==='clips')physicsVideos(n);
 if(kind==='choose')choose(n,view)
}
window.addEventListener('pageshow',restoreCatalogDialog);
window.addEventListener('popstate',e=>{
 if(!navReady)return;
 const dest=e.state?.tab||'all';
 // Moving between an exercise and its tools keeps the current quiz and timer alive.
 if(dest===tab&&e.state?.overlay&&dlg.open&&dlg.classList.contains('axSolving'))return;
 if(dest!==tab)navigate(dest,null,true);
 else if(dlg.open){hideModal();redrawStudyCatalog(dlg,render)}
 restoreCatalogDialog()
});
function navBar(){
 $('nav').innerHTML=sections.map(([k,l,i])=>btn('tab:'+k,l+(k==='wrong'&&state.wrong.length?'<span class="dotcount">'+state.wrong.length+'</span>':''),k===tab?'active':'',i)).join('');
 $('nav .active')?.setAttribute('aria-current','page');
 document.querySelectorAll('#materials [data-do]').forEach(b=>b.classList.toggle('active',b.dataset.do==='tab:'+tab));
}
const chip=(name,value,text,selected)=>`<button class="chip" data-do="${name}:${value}" aria-pressed="${String(value===selected)}">${text}</button>`;
function render(){
 setup();update();navBar();
 $('.hero').classList.toggle('compact',tab!=='all');
 const all=tab==='all',lib=libraryPage(),area=$('#area');
 $('#study').hidden=!all;
 if($('#axHome'))$('#axHome').hidden=!all;
 $('#area').classList.toggle('inner',!all);
 $('#area').classList.toggle('lib',lib);
 if(tab==='games'){games();return}
 const title=({all:'Все задания',saved:'Избранное',wrong:'Ошибки',hw:'Домашки',videos:'Видеоуроки',pdf:'Материалы PDF'})[tab];
 const themeMode=physics&&all&&state.byTheme;
 const choices=lib?[['','Все задания'],...ns.map(n=>[n,'Задание '+n])]:(themeMode?physSections:cats).map((v,i)=>[i||'',v]);
 const groups=all?[['','Все'],['one','Часть 1'],['two','Часть 2'],...(!physics?[['live','Интерактив']]:[])]:tab==='saved'?[['','Всё'],['topics','Темы'],['items','Задачи'],['lessons','Уроки']]:[];
 area.innerHTML=`${!all?btn('home','К заданиям','home','grid'):''}
 <div class="tools">${physics&&all?physToggle():'<h2>'+title+' <span class="count" id="count" aria-live="polite"></span></h2>'}
 ${lib?(tab==='pdf'?btn('print','Собрать лист','soft','file'):btn('tab:pdf','Материалы PDF','soft','file')):''}
 ${lib?'</div><div class="tools libfilters">':'<div class="layoutChoice"></div>'}
 <label class="field">${ic('search')}<input type="search" id="search" aria-label="Поиск" aria-keyshortcuts="/" autocomplete="off" placeholder="${lib?'Номер урока или тема':tab==='saved'?'Тема, урок или ID':'Номер, тема или ID'}" value="${esc(query)}"></label>
 ${sel('filter',choices,lib?'Номер задания':'Раздел')}
 ${lib?sel('block',[['','Все блоки'],['1','Блок 1'],['2','Блок 2'],['3','Блок 3'],['4','Блок 4'],['5',physics?'Клуб 110':'Планиметрия']],'Блок курса')+btn('sort','<span>'+sortLabel()+'</span>','outline sorter','sort'):''}</div>
 <div class="strips"><div id="chips" class="tags">${groups.map(([v,name])=>chip('group',v,name,group)).join('')}</div>
 <button id="resetSearch" data-do="reset" class="link" hidden>Сбросить</button></div>
 <div id="extra"></div><div id="${lib?'library':'grid'}" class="${lib?'list':''}"></div><div id="tails"></div>`;
 setupLayout();
 const input=$('#search');
 input.onkeydown=studySearchKey;
 input.oninput=()=>{query=input.value;results()};
 $('#filter').value=filter;$('#filter').onchange=e=>{filter=e.target.value;results()};
 if(lib){
  $('#library').dataset.kind=tab;
  input.enterKeyHint='search';
  input.setAttribute('aria-description','Введи тему, «урок 9» или «задание 9». Enter переведёт к первому результату.');
  $('#block').value=block;$('#block').onchange=e=>{block=e.target.value;results()}
 }
 results()
}
const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ').trim();
function displayTitle(l){
 if(physics)return l.name;
 return l.no&&l.topics.length?l.name.replace(/\s*\(?№\s*\d+(?:(?:,|\sи)\s*№?\d+)*\)?\s*$/,''):l.name
}
function lessonMatches(l,q,number){
 if(!q)return true;
 if(number)return number.task?l.topics.includes(number.value):l.no===number.value;
 const hay=normalize(l.name+' '+l.topics.map(n=>titles[n]).join(' '));
 return q.split(' ').every(word=>hay.includes(word))
}
const fileMatches=(k,v)=>v==='all'||k===v||(v==='other'&&!['ДЗ','Класс','Конспект'].includes(k));
// A library belongs to one open section. Keep unchanged links and controls in place.
const libraryRows=new WeakMap();
function showLessons(root,rows,reviews){
 if(!rows.length){
  root.innerHTML=reviews?'<p class="muted">По этому номеру пока доступны только видеоразборы задач.</p>':empty();
  return
 }
 let cache=libraryRows.get(root);
 if(!cache){cache=new Map();libraryRows.set(root,cache)}
 const next=rows.map(lesson=>{
  const html=lessonRow(lesson);
  let entry=cache.get(lesson);
  if(entry?.html!==html){entry={html};cache.set(lesson,entry)}
  return entry
 });
 const changed=next.filter(entry=>!entry.node);
 if(changed.length){
  const fragment=document.createElement('template');
  fragment.innerHTML=changed.map(entry=>entry.html).join('');
  changed.forEach((entry,index)=>{entry.node=fragment.content.children[index]})
 }
 const wanted=new Set(next.map(entry=>entry.node));
 for(const child of [...root.children])if(!wanted.has(child))child.remove();
 let cursor=root.firstElementChild;
 for(const {node} of next){
  if(node===cursor)cursor=node.nextElementSibling;
  else root.insertBefore(node,cursor)
 }
}
function lessonResults(q,number){
 const list=lessons.filter(l=>(!physics||tab!=='videos'||l.clip)&&(tab==='pdf'?l.files.length:tab==='hw'?l.hw||l.files.some(f=>f[0]==='ДЗ'):true)&&(!block||l.block===+block)&&(!filter||l.topics.includes(+filter))&&lessonMatches(l,q,number));
 const watched=state.watched,hw=state.hw;
 let variants=tab==='hw'?[['all','Все'],['todo','Осталось'],['done','Готово']]:tab==='videos'?[['all','Все'],['short','Короткие'],['geo','Планиметрия'],['todo','Не смотрел'],['done','Просмотрено']]:[['all','Все'],['ДЗ','Домашки'],['Класс','Класс'],['Задачи','Задачи']];
 if(physics&&tab==='videos')variants=[['all','Все'],['main','Эбонит'],['club','Клуб 110'],['todo','Не смотрел'],['done','Просмотрено']];
 if(physics&&tab==='pdf')variants=[['all','Все'],['Конспект','Конспекты'],['ДЗ','Домашки'],['Класс','Класс'],['other','Другие']];
 const matches=(l,v)=>v==='all'||(v==='main'&&l.course===3085)||(v==='club'&&l.course===3848)||(v==='short'?l.clip&&!l.geo:v==='geo'?l.geo:['todo','done'].includes(v)?(tab==='hw'||l.clip)&&(tab==='hw'?hw:watched).includes(l.id)===(v==='done'):l.files.some(x=>fileMatches(x[0],v)));
 $('#chips').innerHTML=variants.map(([v,label])=>chip('view',v,label+' <span>'+list.filter(l=>matches(l,v)).length+'</span>',view)).join('');
 const rows=list.filter(l=>matches(l,view));if(sort==='old')rows.reverse();
 $('#count').textContent=tab==='pdf'?rows.reduce((a,l)=>a+l.files.filter(f=>fileMatches(f[0],view)).length,0):rows.length;
 const recent=rows.find(l=>l.clip&&l.id===state.recent);
 if(tab==='videos'&&recent&&!q&&!filter&&!block&&view==='all')$('#extra').innerHTML=`<div class="resumeRow"><div><small>Последнее открытое видео</small><b>${esc(displayTitle(recent))}</b></div>${clipLink(recent,'Открыть снова')}</div>`;
 const reviews=physics&&tab==='videos'&&filter&&!q&&!block&&view==='all'?byN[+filter]?.filter(t=>t[8]).length:0;
 if(reviews)$('#extra').innerHTML=btn('clips:'+filter,'Видеоразборы из банка · '+reviews,'soft','video');
 showLessons($('#library'),rows,reviews);
 if(!q&&!filter&&!block)$('#tails').innerHTML=`<div class="courseLinks">${physics?link(courseUrl+'courses/3085','Физика с Эбонитом')+' '+link(courseUrl+'courses/3848','Клуб 110'):link(courseUrl+'courses/3082','Легион с Ильичом')+' '+link(courseUrl+'courses/2175','Теория планиметрии')}</div>`;
}
function results(){
 const q=studyQuery(normalize(query)),number=studyMaterialNumber(query),extra=$('#extra');extra.innerHTML='';$('#tails').innerHTML='';
 $('#resetSearch').textContent=resetLabel();
 $('#resetSearch').hidden=!(filter||q||view!=='all'||block||group);
 if($('#library'))return lessonResults(q,number);
 if(physics&&tab==='all'&&state.byTheme)return physCatalogue(q);
 const match=n=>(!filter||cat[n]===+filter)&&(group==='one'?n<=firstPart:group==='two'?n>firstPart:true);
 if(!physics&&tab==='all'&&group==='live')return mathLab.cards(q,match);
 let pinned=(tab==='saved'&&(!group||group==='items')?state.pinned:tab==='wrong'?state.wrong:[]).map(id=>ids.get(id)).filter(t=>t&&match(t[1])&&(!q||normalize(t[2]+' '+titles[t[1]]).includes(q)||[t[0],t[1]].includes(+q)));
 const nums=ns.filter(n=>match(n)&&(tab==='all'||(tab==='saved'?(!group||group==='topics')&&state.fav.includes(n):pinned.some(t=>t[1]===n)))&&(!q||String(n)===q.replace(/^задание\s*/,'')||!/^\d+$/.test(q)&&(normalize(titles[n]).includes(q)||byN[n].some(t=>normalize(t[2]).includes(q)))));
 const saved=tab==='saved'&&(!group||group==='lessons')?lessons.filter(l=>state.bookmarks.includes(l.id)&&(!filter||l.topics.some(match))&&lessonMatches(l,q,number)):[];
 const exact=ids.get(+q.replace(/^id\s*/,''));
 if(tab==='all'&&exact&&match(exact[1])&&(+q>ns.length||/^id/.test(q)))pinned=[exact];
 $('#count').textContent=tab==='wrong'?pinned.length:nums.length+pinned.length+saved.length;
 const done=new Set(state.done);
 if(pinned.length){
   topicList=pinned;
   extra.innerHTML=`<div class="taskList">${pinned.length>1?btn('review',tab==='wrong'?'Повторить ошибки':'Решать подборку','primary','play'):''}${pinned.map(t=>btn('single:'+t[0],'<b>№ '+t[1]+'</b> '+esc(t[2])+' <small>ID '+t[0]+'</small>','taskLink')).join('')}</div>`
 }
 const matches=tab==='all'&&q&&!filter&&!group&&!exact&&(!/^\d+$/.test(q)||+q>ns.length)?lessons.filter(l=>l.clip&&lessonMatches(l,q,number)):[];
 if(matches.length)extra.innerHTML+=`<div class="tags matchVideo">${btn('matched',plural(matches.length,['видеоурок','видеоурока','видеоуроков'])+' по запросу «'+esc(query)+'»','soft','video')}</div>`;
 $('#grid').innerHTML=nums.map(n=>{
 const total=byN[n].length,k=byN[n].filter(t=>done.has(t[0])).length,wrong=state.wrong.filter(id=>ids.get(id)?.[1]===n).length;
 const clips=lessons.filter(l=>l.clip&&l.topics.includes(n)).length+(physics?byN[n].filter(t=>t[8]).length:0);
 return `<article data-topic="${n}"><div class="row">${badge(n)}<small ${tab==='wrong'?'':studyProgressAttrs(n,k,total)} class="${wrong?'bad':k===total?'ok':''}" ${k&&tab!=='wrong'?'style="--solved:'+100*k/total+'%"':''}>${tab==='wrong'?plural(wrong,['ошибка','ошибки','ошибок']):k+' / '+total}</small>${favBtn(n)}</div>
 <h3>${btn('theory:'+n,titles[n],'')}</h3>
 <div class="actions">${btn('theory:'+n,'Теория','outline','book')}${btn((tab==='wrong'?'retry:':'choose:')+n,'Решать','soft','pen')}</div>
 <div class="cardlinks">${clips?btn('clips:'+n,'Видео · '+clips,'','video','Видеоуроки к заданию '+n):''}${btn('sheet:'+n,'PDF','','file','PDF к заданию '+n)}${wrong&&tab!=='wrong'?btn('mistakes:'+n,plural(wrong,['ошибка','ошибки','ошибок']),'bad right'):''}</div></article>`
 }).join('')||(!pinned.length&&!saved.length&&!matches.length?empty(tab!=='saved'||!group||group==='topics'):'');
 if($('#grid .empty [data-do="reset"]'))$('#resetSearch').hidden=true;
 if(saved.length)$('#tails').innerHTML='<div class="list">'+saved.map(lessonRow).join('')+'</div>';
 School.paint?.();
}
function resetLabel(){
 if(!filter&&!group&&!block&&view==='all')return 'Очистить поиск';
 return query?'Сбросить поиск и выбор':'Сбросить выбор'
}
function empty(topics=false){
 const constrained=query||filter||block||group||view!=='all';
 return `<div class="empty"${topics&&constrained?' data-topic-empty':''}><h3>${constrained?'Ничего не найдено':tab==='wrong'?state.formulaErrors?.length?'Ошибки по формулам — '+state.formulaErrors.length:'Ошибок пока нет':'Пока здесь пусто'}</h3><p>${constrained?'Попробуй другую тему или убери фильтры.':tab==='wrong'?'После неверного ответа задание появится здесь.':'Нажми на закладку у темы, задачи или урока, чтобы сохранить их здесь.'}</p>${btn(constrained?'reset':'home',constrained?resetLabel():'К заданиям','soft')}</div>`
}
function reviewActions(t){
 const context='задание '+t[1]+' · ID '+t[0];
 return `<div class="tags">${link(t[8],'Смотреть разбор','rutube',context)}${btn('single:'+t[0],'Решить','outline','pen','Решить · '+context)}</div>`
}
function clipLink(l,title){
 const clip=(url,label)=>`<a class="rutube" target="_blank" rel="noopener noreferrer" href="${esc(url)}" data-clip="${l.id}" aria-label="${esc(label+' · '+displayTitle(l))}">${ic('play')}${esc(label)}</a>`;
 if(physics)return l.clips.map((url,i)=>clip(url,title&&l.clips.length===1?title:l.clipNames[i])).join('');
 return clip(l.clip,title||(l.geo?'Rutube':'Rutube · Короткая версия'))
}
function lessonRow(l){
 const hw=tab==='hw',mark=hw?state.hw.includes(l.id):state.watched.includes(l.id),saved=state.bookmarks.includes(l.id),video=l.clip?clipLink(l):physics?'':l.no?'<small>Короткой записи пока нет</small>':'';
 const name=displayTitle(l),label=hw?(mark?'Готово':'Выполнено'):'Просмотрено';
 const check=hw||tab==='videos'&&l.clip?btn('complete:'+l.id,label,'completion '+(mark?'checked':''),mark?'check':'circle',label+' · '+name,mark,mark?'Снять отметку':hw?'Отметить домашку выполненной':'Отметить видео просмотренным'):'';
 const files=l.files.filter(([k])=>tab!=='pdf'||fileMatches(k,view)).sort(([a],[b])=>hw?Number(b==='ДЗ')-Number(a==='ДЗ'):0);
 return `<div class="lesson" id="lesson-${l.id}"><div class="lessonhead"><div><small>${l.course===3848?'Клуб 110':l.geo?'Теория планиметрии':'Блок '+l.block} ${l.topics.length?'· В банке '+l.topics.map(n=>'№ '+n).join(', '):''}</small><h3>${esc(name)}</h3>${l.note?'<small>'+esc(l.note)+'</small>':''}</div><div class="row">${check}${btn('bookmark:'+l.id,'','round star'+(saved?' on':''),'save',(saved?'Убрать урок из избранного':'Сохранить урок')+' · '+name,saved)}</div></div>
 <div class="tags">${video}${files.map(([k,f,label])=>link(pdfUrl+f,(label||k)+' · PDF',hw&&k==='ДЗ'?'soft':'outline',name)).join('')}${link(courseUrl+'lesson/'+l.id,'В школе','schoolLink',name)}</div></div>`
}

function modal(title,html){
 dlg.className='';dlg.removeAttribute('aria-label');
 clearInterval(timer);dlg.innerHTML=`<div class="row top"><h2 id="title">${title}</h2>${btn('close','','round','x','Закрыть')}</div><div class="body stack">${html}</div>`;
 if(!dlg.open){
  if(!history.state?.overlay)history.pushState({tab,overlay:true},'',location.href);
  showStudyDialog(dlg);
 }
 dlg.scrollTop=0;School.mount?.();
}

dlg.oncancel=e=>{e.preventDefault();if(isGame()&&!quiz.finished) {if(dlg.querySelector('#answerZone'))confirmGameEnd();else playTask()}else close()};dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){if(!isGame()||quiz.finished)close()}}};
// A failed diagram should not force a student to reopen a question.
document.addEventListener('error',event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement)||!img.isConnected||!img.hasAttribute('data-task-figure')||img.closest('#paper'))return;
 const retry=document.createElement('button');
 retry.type='button';retry.className='axBtn';retry.textContent='Рисунок не загрузился. Повторить';
 retry.onclick=e=>{
  e.stopPropagation();
  const next=img.cloneNode(false);
  next.loading='eager';
  retry.replaceWith(next)
 };
 img.replaceWith(retry)
},true);
function math(s){
 if(s?.chunk)return School.lazy(s);
 let area=document.createElement('textarea');
 return s.replace(/~([^¤]*?)¤|#([^§]*?)§/g,(_,inline,display)=>{
  area.innerHTML=inline??display;let tex=area.value;
  try{return katex.renderToString(tex,{displayMode:display!==undefined,throwOnError:true,strict:false,trust:false,output:'htmlAndMathml'})}catch{return esc(tex)}
 }).replace(/data-fig="([a-f0-9]+)"/g,(_,k)=>'data-task-figure loading="lazy" decoding="async" src="'+esc(figures[k])+'"')
}


function physicsVideos(n){
 const tasks=byN[n].filter(t=>t[8]),courses=lessons.filter(l=>l.clip&&l.topics.includes(n));
 modal('Видео · № '+n,`<h3>${esc(titles[n])}</h3>
 ${courses.length?btn('videoCourse:'+n,'Уроки курса · '+courses.length,'soft','video'):''}
 <h3>Разборы заданий · ${tasks.length}</h3>
 <div class="list">${tasks.map(t=>`<div class="lesson"><div><small>ID ${t[0]}</small><h3>${esc(t[2])}</h3></div>
 ${reviewActions(t)}</div>`).join('')}</div>`)
 rememberDialog('clips',n)
}
function theory(n){
 const ls=lessons.filter(l=>l.topics.includes(n)),t=byN[n].find(t=>t[5]&&t[5].length>140&&!(t[5].chunk?t[5].short:t[5].startsWith('<p>Ответ')))||byN[n].find(t=>t[5]);
 modal('№ '+n+' · '+titles[n],`<div class="tags">${btn('choose:'+n,'Решать','primary','pen') }${btn('sheet:'+n,'Материалы PDF','outline','file')}</div><div><h3>Главное по теме</h3><div class="math">${math(guides[n])}</div></div><div class="note"><b>Пример с разбором</b><div class="math">${math(t[3])}</div><details><summary>Показать решение</summary><div class="math">${math(t[5])}</div>${source(t)}</details></div><h3>Учебник «100балльного репетитора»</h3><div class="list">${reading[n-1].map(([u,title])=>link('https://100points.ru/wiki/'+subject+'/'+u+'/',title,'resource')).join('')}</div>${ls.length?'<h3>Занятия с '+(physics?'Эбонитом':'Ильичом')+'</h3>'+ls.map(lessonRow).join(''):''}`)
 rememberDialog('theory',n)
}
function choose(n,view){
 const groups=[...new Set(byN[n].map(t=>t[2]))];
 modal('№ '+n+' · '+titles[n],`${drafts().map((p,j)=>p.list.every(id=>ids.get(id)?.[1]===n)?btn('resume:'+j,'Продолжить · '+esc(p.name)+' · '+(p.pos+1)+' из '+p.list.length,'soft','play'):'').join('')}${physics?'':mathLab.menu(n)}<b>Тема тренировки</b>${sel('sub',[['','Все темы'],...groups.map((v,i)=>[i,v+' · '+byN[n].filter(t=>t[2]==v).length])],'Тема')}<b>Количество заданий</b>${sel('amount',[5,10,15,25,50,1].map(i=>[i,i]),'Количество')}<div class="tags">${btn('train:'+n,'Начать тренировку','primary','play') }${btn('theory:'+n,'Теория','soft','book')}</div><small>Сначала появятся нерешённые задачи. Если в теме меньше заданий, тренировка будет короче.</small>`)
 const topic=$('#sub'),amount=$('#amount');
 if(view){
  for(const [select,value] of [[topic,view.topic],[amount,view.amount]]){
   if([...select.options].some(opt=>opt.value===value))select.value=value
  }
 }
 const remember=()=>rememberDialog('choose',n,{topic:topic.value,amount:amount.value});
 topic.onchange=amount.onchange=remember;
 remember()
}
function pick(arr,k){
 const passed=new Set(state.done);const sorted=shuffle(arr).sort((a,b)=>Number(passed.has(a[0]))-Number(passed.has(b[0]))||Number(!a[5])-Number(!b[5]));
 return sorted.slice(0,k)
}
const range=(n,k=1)=>pick(byN[n],k);
function begin(list,name,mode='practice',variant=0,options={}){
 if(!list.length)return;
 quiz={list:list.map(t=>t[0]),pos:0,name,mode,inputs:{},marks:{},start:Date.now(),...options};
 if(mode==='exam'){quiz.variant=variant;quiz.end=Date.now()+235*60000}
 if(mode==='speed')quiz.end=Date.now()+300000;
 persist();showTask()
}
function persist(){if(quiz.mode==='exam')state.draft=quiz;else if(quiz.mode==='practice')remember(quiz);save()}
function current(){return ids.get(quiz.list[quiz.pos])}
function clockText(ms){const t=Math.max(0,Math.ceil(ms/1000));return [Math.floor(t/60),t%60].map(x=>('0'+x).slice(x>99?-3:-2)).join(':')}
function runClock(){
 if(!quiz?.end||!$('#time'))return;
 const tick=()=>{if(!$('#time'))return;$('#time').textContent=clockText(quiz.end-Date.now());if($('#gameTimeFill')){$('#gameTimeFill').style.width=Math.max(0,(quiz.end-Date.now())/3000)+'%';$('.gameClock').classList.toggle('urgent',quiz.end-Date.now()<=30000)}if(Date.now()>=quiz.end){clearInterval(timer);finish()}};
 timer=setInterval(tick,500);tick()
}
function checkNumber(v){
 let s=v.trim().replace(/[−–]/g,'-').replace(',','.').replace(/\s/g,'');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\/[+-]?(?:\d+(?:\.\d*)?|\.\d+))?$/.test(s))return NaN;
 let [a,b='1']=s.split('/');return +a/+b
}
function answerKind(t){
 if(!physics)return 'number';
 if(t[1]===19)return 'measure';
 if(/[а-я]/i.test(t[4]))return 'word';
 return t[7]===2?'set':t[7]===3?'sequence':'number'
}
function answerOK(t,value,expressions=false){
 const kind=answerKind(t);
 if(kind==='number'){
  if(expressions&&!physics&&School.mathValue){
   const expected=School.mathValue(t[4]);
   if(!expected.error)return School.mathValue(value).value===expected.value
  }
  const v=checkNumber(value);
  return Number.isFinite(v)&&v===checkNumber(t[4])
 }
 const clean=s=>s.toLowerCase().replace(/[\s\u00a0]/g,'').replace(/[–−]/g,'-');
 function norm(s){
  s=clean(s);
  if(kind==='measure')return s.replace(/±|\+\/-/g,'').replace(/\./g,',');
  if(kind==='word')return s;
  s=s.replace(/[;,]/g,'');
  return kind==='set'?[...s].sort().join(''):s
 }
 return !!value.trim()&&t[4].split(';').some(s=>norm(s)===norm(value))
}
function record(id,yes,batch=false,meta={}){
 const i=quiz?.list.indexOf(id);
 // An answer from a course or an older report can arrive while another quiz is open.
 const reviewOrigin=meta.source?meta.reviewOrigin:quiz?.reviewOrigin;
 const attempt=School.record(id,yes,meta.raw??quiz?.inputs?.[i],meta.source||quiz?.mode||'practice',ids.get(id)[1],reviewOrigin?{...meta,reviewOrigin}:meta);
 studyPlan.recordResult(id,yes);
 state.attempts++;if(yes){state.correct++;if(!state.done.includes(id))state.done.push(id);state.wrong=state.wrong.filter(x=>x!==id)}
 else if(!state.wrong.includes(id))state.wrong.push(id);
 if(!state.days.includes(date()))state.days.push(date());
 if(!batch){save();update()}
 return attempt
}
function solutionBody(t){
 const extra=!physics&&mathLab.special[t[0]];
 if(extra)return Array.isArray(extra)?'<ol class="axSolutionSteps">'+extra.map(s=>'<li>'+math(s)+'</li>').join('')+'</ol>':'<p>'+extra+'</p>';
 return t[5]?'<div class="math">'+math(t[5])+'</div>':''
}
function solution(t,open=false,includeAnswer=true){
 const body=solutionBody(t);
 if(!physics&&mathLab.special[t[0]])return '<div class="feedback"><b>Решение</b>'+body+source(t)+'</div>';
 const answer=includeAnswer&&t[4]?' <b>Ответ</b><div class="math">'+math(t[4])+'</div>':'';
 return `<div class="feedback">${answer}${body?`<details ${open||!t[4]?'open':''}><summary>Решение</summary>${body}</details>`:'<p class="muted">У школы есть только ответ к этой задаче.</p>'}${source(t)}</div>`
}
function remember(q){
 const old=state.practice;
 if(old&&old.start!==q.start&&!old.finished&&!state.backlog.some(d=>d.start===old.start))state.backlog.unshift(old);
 state.backlog=state.backlog.filter(d=>d.start!==q.start);
 state.practice=q
}
function uncheckedPosition(p,from=0){
 for(let j=0;j<p.list.length;j++){
  const i=(from+j)%p.list.length;
  if(!(i in p.marks))return i
 }
 return -1
}
// Previewing a recommendation must not change the position kept in My workouts.
function practiceToResume(){
 let empty;
 for(const [index,draft] of drafts().entries()){
  const pos=uncheckedPosition(draft,draft.pos);
  if(pos===-1)continue;
  const item={index,draft,pos};
  if(completed(draft)||Object.values(draft.inputs||{}).some(value=>String(value??'').trim()))return item;
  empty??=item
 }
 return empty
}
function resumeAt(i,pos){
 const p=drafts()[i];if(!p)return;
 if(pos!==undefined)p.pos=pos;
 quiz=p;remember(quiz);persist();showTask()
}
function resumePractice(){
 const next=practiceToResume();
 if(next)resumeAt(next.index,next.pos);
 else if(state.practice)resumeAt(0);
 else studyPlan.open()
}
function listDrafts(){
 modal('Мои тренировки',`<div class="list">${drafts().map((p,i)=>`<div class="draft"><div><b>${esc(p.name)}</b><br><small>${new Date(p.start).toLocaleDateString('ru')} · Проверено ${completed(p)} из ${p.list.length}</small></div><div class="row">${btn('resume:'+i,'Продолжить','soft') }${btn('discard:'+i,'','round','x','Убрать черновик')}</div></div>`).join('')||'<p>Нет незаконченных тренировок.</p>'}</div>${btn('fresh','Новая тренировка','primary','play')}<small>Результаты проверенных заданий сохраняются, даже если убрать черновик.</small>`)
}
function removeDraft(i){
 const arr=drafts();arr.splice(i,1);state.practice=arr.shift()||null;state.backlog=arr;save();update();listDrafts()
}
function showTask(){
 if(isGame())return playTask();
 const {list,pos,marks,mode,inputs,name}=quiz,t=current(),[id,n,title,q,a]=t,exam=mode==='exam',practice=mode==='practice',long=n>firstPart,answered=pos in marks,last=pos+1===list.length;
 const left=list.filter((_,j)=>!(j in marks)).length;
 let nav=exam?`<div class="numbers examNav">${list.map((v,j)=>btn('jump:'+j,ids.get(v)[1],(j==pos?'current':inputs[j]?.trim()?'mark':''))).join('')}</div>`:'';
 const entry=long?`<p class="muted">Решай на бумаге или в поле ниже. ${exam?'Проверка после завершения варианта.':'Сравни решение с образцом и оцени себя.'}</p><textarea id="response" aria-label="Решение" placeholder="Решение или ответ">${esc(inputs[pos])}</textarea>`:shortEntry(t,inputs[pos],practice&&!physics&&!!School.mathValue);
 if(practice&&list.length>1){
  nav='<details class="practiceNav"><summary>К заданию · проверено '+completed(quiz)+' из '+list.length+'</summary><div class="numbers">'+list.map((task,j)=>{
   const label=(j+1)+' · № '+ids.get(task)[1]+(j in marks?(marks[j]?' · верно':' · ошибка'):inputs[j]?' · есть ответ':'');
   return btn('jump:'+j,(j+1)+(j in marks?(marks[j]?' ✓':' ×'):inputs[j]?' •':''),j===pos?'current':j in marks?(marks[j]?'doneTask':'wrongTask'):'','',label)
  }).join('')+'</div></details>';
 }
 let controls=exam?`<div class="tags answerBtns">${pos?btn('jump:'+(pos-1),'Назад'):''}${!last?btn('jump:'+(pos+1),'Дальше','primary'):''}${btn('confirm','Завершить вариант',last?'primary':'outline')}</div>`:`<div class="tags answerBtns">${btn(long?'reveal':'check',long?'Сверить решение':'Проверить','primary')}${practice&&left>1?btn('skip','Пропустить','outline'):''}${practice?btn('giveup','Не знаю','ghost'):''}</div>`;
 const final=practice?left===0:last;
 const canAdd=practice&&final&&byN[n].some(u=>u[2]===title&&!list.includes(u[0]));
 const comparison=practice&&answered&&School.answerCard?School.answerCard(School.item(id),{},inputs[pos]||'без ответа'):'';
 let feedback=`<div class="row flex"><b class="${marks[pos]?'ok':'bad'}">${marks[pos]?'Верно!':'Нужно повторить'}</b>${!comparison&&inputs[pos]?'<small class="userAnswer">Твой ответ — '+esc(inputs[pos])+'</small>':''}</div>${comparison}${solution(t,!marks[pos],!comparison)}${practice&&long?School.rubricLink?.(quiz,pos)||'':''}<div class="continue">${btn(final?'finish':'next',final?'Итоги':'Дальше','primary')}${canAdd?btn('another','Похожая задача','soft','again'):''}</div>`;
 const filled=exam?Object.values(inputs).filter(s=>s.trim()).length:completed(quiz);
 const info=`<div class="taskInfo"><div class="row">${badge(n)}<small>${pos+1} из ${list.length}</small><b id="time" class="right"></b>${favBtn(id,true)}</div><div class="barline" role="progressbar" aria-label="${exam?'Заполнено заданий':'Проверено заданий'}" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${filled}" aria-valuetext="${filled} из ${list.length}"><div style="width:${100*filled/list.length}%"></div></div></div>`;
 const live=!physics&&practice?mathLab.entry(id):null;
 const tip=practice&&!answered?`<details class="hint"><summary>${live?'Подсказка к задаче':'Подсказка по теме'}</summary><div class="math">${live?live[8]:math(guides[n])}</div></details>`:'';
 modal(esc(name),`${info}${nav}${practice&&quiz.reasons?.[pos]?'<small class="dayReason">'+esc(quiz.reasons[pos])+'</small>':''}<div class="row flex"><h3>${esc(title)}</h3><small class="right">ID ${id}</small></div><div class="math">${math(q)}</div>${live?mathLab.markup(id):''}${tip}${!physics&&(practice||exam)?scratchpad.markup():''}<div class="stack" id="answerZone">${answered?feedback:entry+'<small class="bad" role="alert" id="warn" hidden></small>'+controls}</div>${exam||practice?'<small class="saveHint">'+ic('check')+'Черновик сохраняется на этом устройстве'+(exam?' · Время идёт после закрытия':'')+'</small>':''}`);
 if(live)mathLab.mount(id);
 if(!physics&&(practice||exam))scratchpad.mount();
 dlg.querySelector('.practiceNav .current,.examNav .current')?.setAttribute('aria-current','step');
 const input=$('#response');if(input){
  input.oninput=()=>{
   quiz.inputs[pos]=input.value;persist();if($('#warn'))$('#warn').hidden=true;
   if(exam){
    const bar=dlg.querySelector('.taskInfo .barline'),count=Object.values(inputs).filter(s=>s.trim()).length;
    bar.setAttribute('aria-valuenow',count);
    bar.setAttribute('aria-valuetext',count+' из '+list.length);
    bar.firstElementChild.style.width=100*count/list.length+'%'
   }
  };
  input.onkeydown=e=>{if(e.key==='Enter'&&!long){e.preventDefault();if(exam)act(last?'confirm':'jump:'+(pos+1));else act('check')}};if(innerWidth>700)input.focus({preventScroll:true})}
 runClock()
}
function advance(){
 const p=quiz;
 if(p.mode!=='practice')p.pos++;
 else{
  const next=uncheckedPosition(p,p.pos+1);
  if(next!==-1)p.pos=next
 }
 persist();showTask()
}
function changeNumber(sign){
 const input=$('#response');if(!input)return;
 const value=input.value;
 if(sign==='minus')input.value=value.startsWith('-')?value.slice(1):'-'+value;
 else if(!value.includes('/'))input.value=value+'/';
 input.focus();input.setSelectionRange(input.value.length,input.value.length);input.dispatchEvent(new Event('input'))
}
function refreshLesson(id){
 const l=lessons.find(x=>x.id===id);
 if(!l)return;
 if(dlg.open){const el=dlg.querySelector('#lesson-'+id);if(el)el.outerHTML=lessonRow(l)}
 else results()
}
document.addEventListener('click',e=>{
 const clip=e.target.closest('a[data-clip]');
 if(clip){state.recent=Number(clip.dataset.clip);save()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&acceptsDialogKey(e)&&!e.target.closest?.('button,a,summary')){
  const b=dlg.querySelector('.continue button');if(b){e.preventDefault();b.click()}
 }
});
window.addEventListener('scroll',()=>{$('#toTop').hidden=scrollY<690},{passive:true});

function mark(yes){
 if(isGame()&&quiz.end&&quiz.end<=Date.now())return gameEnd();
 let {pos,marks}=quiz;if(pos in marks)return;
 marks[pos]=yes;
 const attempt=record(current()[0],yes,false,{raw:quiz.inputs[pos]??''});
 if(quiz.mode==='practice'&&attempt?.uid)(quiz.answerUids??={})[pos]=attempt.uid;
 persist();showTask();if(isGame())return;dlg.querySelector('#answerZone').scrollIntoView({block:'nearest'})
}
function finish(){
 if(isGame())return gameEnd();
 clearInterval(timer);let {list,marks,inputs,mode,name}=quiz;
 if(mode==='exam'){
  list.forEach((id,i)=>{let t=ids.get(id);if(t[1]<=firstPart){marks[i]=answerOK(t,inputs[i]||'');record(id,marks[i],true,{seconds:quiz.elapsed?.[i]||0,guess:!!quiz.flags?.[i]})}});
  state.draft=null;state.papers.unshift(quiz);state.papers=state.papers.slice(0,100);save();update();report(0);return
 }
 if(mode==='practice'){if(quiz.daily&&completed(quiz)===list.length)state.lastDaily={day:studyPlan.today(),total:list.length};quiz.finished=true;state.practice=state.backlog.shift()||null;}
 let score=Object.values(marks).filter(Boolean).length,total=Object.keys(marks).length,miss=list.filter((id,i)=>marks[i]===false);
 
 save();modal('Итоги · '+esc(name),`<div class="note"><h2>${score} из ${total} верно</h2><p>${total<list.length?'Без ответа — '+(list.length-total)+'. ':''}${miss.length?'Задания с ошибками можно решить ещё раз.':total?'Все проверенные задания решены верно.':''}</p></div><div class="tags">${miss.length?btn('repeat','Повторить ошибки','primary','again'):''}${btn('again','Ещё раз','soft') }${btn('close','К каталогу')}</div>`)
}
function report(j){
 const selected=dlg.querySelector('.paperTabs [aria-pressed=true]')?.dataset.view;
 let p=state.papers[j];let valid=Object.values(p.marks).filter(Boolean).length,count=Object.keys(p.marks).length;
 modal('Разбор · '+esc(p.name),`<div class="note"><h2>Верно ${valid} из ${p.list.length}</h2><p>Проверено ${count} из ${p.list.length}. ${count<p.list.length?'Раскрой задания второй части и оцени решение по образцу.':''}</p></div><div class="paperActions"></div>${p.list.map((id,i)=>{
 let t=ids.get(id),done=i in p.marks;return `<details id="item${i}"><summary class="${done?p.marks[i]?'ok':'bad':''}">№ ${t[1]} · ${titles[t[1]]} · ${done?p.marks[i]?'Верно':t[1]<=firstPart&&!p.inputs[i]?.trim()?'Пропуск':'Ошибка':'Самопроверка'}</summary><div class="stack"><div class="math">${math(t[3])}</div><div class="note">Твой ответ — ${esc(p.inputs[i]||'не записан')}</div>${solution(t,true)}${School.rubricLink?.(p,i)||''}${done?'':`<div class="tags">${btn('grade:'+j+':'+i+':1','Решено верно','soft') }${btn('grade:'+j+':'+i+':0','Нужно повторить')}</div>`}</div></details>`
 }).join('')}${btn('close','Готово','primary')}`)
 studyTools.report(dlg,p.list.map((id,i)=>({id,grade:!(i in p.marks),review:p.marks[i]===false,skip:ids.get(id)[1]<=firstPart&&!p.inputs[i]?.trim()})),list=>begin(list.map(id=>ids.get(id)),'Разбор пробника'),selected);
 School.paperScore?.(dlg.querySelector('.paperActions'),p);
}
function examMenu(){
 const draft=state.draft;
 const list=school=>examSets.map((set,j)=>{
  if(!!set.school!==school)return '';
  const previous=state.papers.find(p=>p.variant===j+1),active=draft?.variant===j+1;
  const status=active?'Начат':previous?Object.values(previous.marks).filter(Boolean).length+' из '+ns.length:'';
  return btn('paper:'+(j+1),'<b>№ '+(j+1)+'</b>'+(status?'<small>'+status+'</small>':''),'examTile'+(active?' live':previous?' solved':''))
 }).join('');
 const school=list(true),own=list(false);
 modal('Пробники',`<p>${ns.length} заданий · 3 ч 55 мин. Первые ${firstPart} проверяются автоматически, остальные — по образцу.</p>
 ${draft?btn('continueExam','Продолжить · '+esc(draft.name)+' · '+(draft.pos+1)+' из '+draft.list.length,'primary','play'):''}
 <div class="tags">${btn('paper:0','Случайный вариант','soft','again')}${btn('build','Свой вариант','outline','pen')}</div>
 ${school?'<h3>Варианты «100балльного репетитора»</h3><div class="examTiles">'+school+'</div>':''}
 <h3>Тренировочные варианты</h3><small>Собраны из банка заданий. У каждого номера постоянный состав.</small>
 <div class="examTiles">${own}</div>`)
}
function paperMenu(n){
 const set=examSets[n-1],name=n?'Пробник № '+n:'Случайный вариант';
 const previous=n?state.papers.findIndex(p=>p.variant===n):-1;
 const active=state.draft&&n&&state.draft.variant===n;
 modal(name,`<p>${set?.school?'Вариант школы':n?'Тренировочный вариант':'Новая подборка из банка'} · ${ns.length} заданий · 3 ч 55 мин</p>
 ${previous>=0?btn('report:'+previous,'Последний разбор · верно '+Object.values(state.papers[previous].marks).filter(Boolean).length+' из '+ns.length,'soft','book'):''}
 ${active?btn('continueExam','Продолжить решение','primary','play'):(state.draft?'<div class="note">Если начнёшь, текущий черновик «'+esc(state.draft.name)+'» будет заменён.</div>':'')+btn('startSet:'+n,state.draft?'Заменить черновик и начать':previous>=0?'Решить заново':'Начать пробник','primary','play')}
 <div class="tags">${set?btn('printSet:'+n,'Печать и PDF','outline','file'):''}${btn('exam','К пробникам','soft')}</div>`)
}
function build(type){
 if(type==='exam')return examMenu();
 const print=type==='print';
 modal(print?'Практика PDF':'Свой вариант',`${print?'<p>Выбери номера для печати. В окне печати выбери «Сохранить как PDF».</p>':`
 <div class="builderModes" role="group" aria-label="Режим решения">
  <button id="asExam" aria-pressed="true">Пробник</button>
  <button id="asPractice" aria-pressed="false">Тренировка</button>
 </div>
 <p id="modeHint"></p>`}
 <div class="tags builderTools">${btn('all','Все','soft')}${btn('part1','Часть 1','soft')}${btn('part2','Часть 2','soft')}${btn('none','Сбросить','ghost')}</div>
 <div class="builderLine"><b id="numberCount" aria-live="polite"></b><button id="showTopics" aria-pressed="false">Названия тем</button></div>
 <div class="numbers" id="numbers">${ns.map(i=>btn('num:'+i,i,'mark')).join('')}</div>
 ${print?'':`<div class="builderCount" hidden><b>На каждый номер</b>${sel('perNumber',[1,2,3,5].map(i=>[i,i]),'Задач на каждый номер')}</div>`}
 <small class="bad" id="warn" hidden></small>
 ${!print&&state.draft?'<small id="replaceDraft">Новый пробник заменит текущий черновик.</small>':''}
 ${btn(print?'makePDF':'startExam',print?'Подготовить лист':state.draft?'Заменить черновик и начать':'Начать пробник','primary',print?'file':'play')}`)
 if(!print){
  $('#asExam').onclick=()=>refreshBuilder(false);
  $('#asPractice').onclick=()=>refreshBuilder(true);
  $('#perNumber').onchange=()=>refreshBuilder(true);
 }
 $('#showTopics').onclick=e=>{
  const on=$('#numbers').classList.toggle('withNames');
  e.currentTarget.setAttribute('aria-pressed',String(on));
  e.currentTarget.textContent=on?'Только номера':'Названия тем';
 };
 refreshBuilder(false)
}
function selectedNumbers(){
 return [...document.querySelectorAll('#numbers .mark')].map(el=>+el.textContent)
}
function refreshBuilder(practice=$('#asPractice')?.getAttribute('aria-pressed')==='true'){
 const numbers=selectedNumbers(),count=practice?+$('#perNumber').value:1;
 const total=numbers.reduce((s,i)=>s+Math.min(byN[i].length,count),0);
 $('#numberCount').textContent='Выбрано '+numbers.length+' из '+ns.length;
 for(const button of dlg.querySelectorAll('#numbers button')){
  button.setAttribute('aria-pressed',String(button.classList.contains('mark')));
  button.title=titles[+button.textContent];
  button.setAttribute('aria-label','№ '+button.textContent+' · '+button.title)
 }
 const print=!$('#asExam');
 if(!print){
  $('#asExam').setAttribute('aria-pressed',String(!practice));
  $('#asPractice').setAttribute('aria-pressed',String(practice));
  $('.builderCount').hidden=!practice;
  $('#modeHint').textContent=practice?'Без таймера. Проверяй ответы по ходу решения.':'3 ч 55 мин · по одной задаче на номер. Проверка после сдачи.';
  if($('#replaceDraft'))$('#replaceDraft').hidden=practice;
 }
 const start=dlg.querySelector('[data-do="startExam"],[data-do="customPractice"],[data-do="makePDF"]');
 start.dataset.do=print?'makePDF':practice?'customPractice':'startExam';
 const action=print?'Подготовить лист':practice?'Начать тренировку':state.draft?'Заменить черновик и начать':'Начать пробник';
 start.innerHTML=ic(print?'file':'play')+action+' · '+total;
 start.disabled=!total;
 $('#warn').hidden=!!total;
 if(!total)warn('Выбери хотя бы один номер.')
}
function sheetMenu(n){
 let files=lessons.filter(l=>l.files.length&&l.topics.includes(n));
 modal('PDF · '+titles[n],`<p>Лист из пяти задач с ответами на отдельной странице.</p>${btn('topicPDF:'+n,'Печать или сохранение в PDF','primary','file')}${files.length?'<h3>Материалы курса</h3>'+files.map(lessonRow).join(''):''}`)
 rememberDialog('sheet',n)
}
let printRun=0;
async function printTasks(tasks,name=''){
 const run=++printRun,owner=dlg.open?dlg.querySelector('#title'):null,paper=$('#paper');
 const active=()=>run===printRun&&(!owner||owner.isConnected&&dlg.open);
 document.getElementById('printIssue')?.remove();
 paper.classList.remove('printMeasure');paper.replaceChildren();
 function retry(message){
  if(!active())return;
  paper.replaceChildren();
  const issue=document.createElement('div'),button=document.createElement('button');
  issue.id='printIssue';issue.className='axCheck';issue.setAttribute('role','alert');
  issue.textContent=message+' ';
  button.type='button';button.className='axBtn';button.textContent='Повторить печать';
  button.onclick=()=>printTasks(tasks,name);
  issue.append(button);
  if(owner)dlg.querySelector('.body').prepend(issue);
  else document.body.prepend(issue);
  button.focus();issue.scrollIntoView({block:'nearest'})
 }
 try{await Promise.all([...new Set(tasks.filter(t=>!t[4]&&t[5]?.chunk).map(t=>t[1]))].map(School.ensure))}
 catch{return retry('Не удалось загрузить решения. Проверь соединение.')}
 if(!active())return;
 paper.innerHTML=`<h2>${physics?'Физика':'Профильная математика'} · ЕГЭ 2027${name?' · '+esc(name):''}</h2><p>Банк заданий «100балльного репетитора»</p>${tasks.map((t,i)=>`<section><b>${i+1}. № ${t[1]} · ${esc(t[2])}</b><div class="math">${math(t[3])}</div><small>ID ${t[0]}</small></section>`).join('')}<h2 class="answers">Ответы и решения</h2>${tasks.map((t,i)=>`<section><b>${i+1}. ID ${t[0]}</b><div class="math">${math(t[4]||t[5])}</div></section>`).join('')}`;
 const pictures=[...paper.querySelectorAll('img')];
 // Paper stays hidden until printing. Its diagrams must load even outside the viewport.
 for(const img of pictures)img.loading='eager';
 // A display:none sheet does not request the fonts needed for its equations.
 if(paper.querySelector('.katex')){
  paper.classList.add('printMeasure');
  void paper.offsetHeight
 }
 let timeout;
 try{
  await Promise.race([
   Promise.all([document.fonts.ready,...pictures.map(img=>img.decode())]),
   new Promise((_,fail)=>{timeout=setTimeout(fail,30000)})
  ])
 }catch{return retry('Не удалось загрузить все рисунки и шрифты. Список заданий сохранён.')}
 finally{clearTimeout(timeout);if(run===printRun)paper.classList.remove('printMeasure')}
 if(active())window.print();
 else if(run===printRun)paper.replaceChildren()
}


function stats(){
 modal('Мой прогресс',`<div class="grid">${[[state.done.length,'Решено'],[state.attempts?Math.round(100*state.correct/state.attempts)+'%':'—','Точность'],[streak(),'Дней подряд']].map(([v,k])=>`<div class="tile"><b>${v}</b><small>${k}</small></div>`).join('')}</div><p>Всего попыток — ${state.attempts}. Дней занятий — ${state.days.length}.</p>${studyPlan.stats()}${state.practice?btn('drafts','Мои тренировки · '+drafts().length,'primary'):''}${state.draft?btn('continueExam','Открыть пробник','soft'):''}${state.wrong.length?btn('tab:wrong','Повторить ошибки · '+state.wrong.length,'soft'):''}${state.papers.length?'<h3>Мои варианты</h3>'+state.papers.map((p,j)=>btn('report:'+j,esc(p.name)+' · '+new Date(p.start).toLocaleDateString('ru')+' · верно '+Object.values(p.marks).filter(Boolean).length+' из '+p.list.length,'resource')).join(''):''}<h3>По заданиям</h3>${ns.map(n=>{let k=byN[n].filter(t=>state.done.includes(t[0])).length;return `<div><div class="row"><button data-do="choose:${n}" style="text-align:left">${n}. ${titles[n]}</button><small class="right" style="white-space:nowrap">${k} / ${byN[n].length}</small></div><div class="barline"><div style="width:${100*k/byN[n].length}%"></div></div></div>`}).join('')}${btn('transfer','Перенести данные','soft')}`)
 studyPlan.week();
}
function transfer(){
 modal(physics?'Перенос физики':'Перенос математики',`<p>Прогресс, избранное и черновики сохраняются в этом браузере. Для другого устройства или локальной копии скачай файл и загрузи его там.</p>${btn('download','Скачать прогресс','primary')}<label class="stack">Загрузить копию вместо текущего прогресса<input type="file" id="backup" accept=".json"></label><small id="warn" class="bad" hidden></small>${btn('restore','Восстановить из файла')}`)
}
const warn=s=>{$('#warn').hidden=false;$('#warn').textContent=s};
async function restore(){
 try{
 const f=$('#backup').files[0];if(!f||f.size>5e6)throw Error();
 const {version,data:v,subject:area='math'}=JSON.parse(await f.text());if(area!==subject||version!==1||!v||!['done','wrong','pinned'].every(k=>v[k].every(id=>ids.has(id)))||!v.fav.every(n=>ns.includes(n))||!v.hw.every(i=>lessons.some(l=>l.id===i))||!v.days.every(d=>typeof d==='string')||![v.correct,v.attempts].every(Number.isSafeInteger)||!['speed','survive','choice'].every(k=>Number.isSafeInteger(v.records[k]??0)))throw Error();
 if(!['backlog','watched','bookmarks'].every(k=>v[k]===undefined||Array.isArray(v[k])))throw Error();
 if(![...v.papers,...(v.backlog||[]),v.draft,v.practice].filter(Boolean).every(p=>p.list.length&&p.list.every(i=>ids.has(i))&&Number.isInteger(p.pos)&&p.pos>=0&&p.pos<p.list.length&&p.marks&&p.inputs&&['practice','exam'].includes(p.mode)&&typeof p.name==='string'&&Number.isSafeInteger(p.start)&&(!p.end||Number.isSafeInteger(p.end))&&Object.values(p.inputs).every(x=>typeof x==='string')&&Object.values(p.marks).every(x=>typeof x==='boolean')))throw Error();
 state={...defaults(),...v};saveSubjectTheme();save();close();toast('Прогресс восстановлен')
 }catch{warn('Выбери файл прогресса по '+(physics?'физике.':'математике.'))}
}
function act(action){
 const [k,v,b,c]=action.split(':'),n=+v;
 if(!db.length)return;
 if(physics&&formulaAction(k,n,v))return;
 switch(k){
 case 'tab':if(tab===v&&window.scrollY>300&&!dlg.open)window.scrollTo({top:0,behavior:'instant'});else navigate(v);break;
 case 'home':navigate('all',{});break;
 case 'reset':filter=group=block=query='';view='all';if(location.hash==='#interactive')history.replaceState({tab},'','#all');render();break;
 case 'group':group=v;render();
   if(!physics&&tab==='all'&&(v==='live'||location.hash==='#interactive'))history.replaceState({tab},'',v==='live'?'#interactive':'#all');
   break;
 case 'view':view=v;results();break;
 case 'sort':sort=sort==='new'?'old':'new';$('.sorter span').textContent=sortLabel();results();break;
 case 'clips':if(physics)physicsVideos(n);else navigate('videos',{filter:v});break;
 case 'videoCourse':navigate('videos',{filter:v});break;
 case 'matched':navigate('videos',{query});break;
 case 'mistakes':navigate('wrong',{query:v});break;
 case 'bookmark':toggle(state.bookmarks,n);save();refreshLesson(n);break;
 case 'complete':toggle(tab==='hw'?state.hw:state.watched,n);save();refreshLesson(n);break;
 case 'drafts':listDrafts();break;
 case 'discard':removeDraft(n);break;
 case 'resume':resumeAt(n);break;
 case 'fresh':begin(ns.slice(0,firstPart).flatMap(i=>range(i)),'Тренировка');break;
 case 'another':{
  if(!quiz||quiz.mode!=='practice'||completed(quiz)!==quiz.list.length)return;
  const t=current(),more=pick(byN[t[1]].filter(a=>a[2]===t[2]&&!quiz.list.includes(a[0])),1)[0];
  if(more){quiz.list.push(more[0]);quiz.pos=quiz.list.length-1;if(quiz.list.length===2)quiz.name=t[2];persist();showTask()}
  break;
 }
 case 'skip':advance();break;
 case 'symbol':changeNumber(v);break;
 case 'top':window.scrollTo({top:0,behavior:'instant'});break;
 case 'close':if(isGame()&&!quiz.finished&&completed(quiz)&&dlg.querySelector('#answerZone'))confirmGameEnd();else close();break;
 case 'theme':state.dark=!state.dark;saveSubjectTheme();save();update();break;
 case 'fav':toggleFavorite(n,false);break;
 case 'pin':toggleFavorite(n,true);break;
 case 'hw':toggle(state.hw,n);save();results();break;
 case 'stats':stats();break;
 case 'transfer':transfer();break;
 case 'download':{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,subject,data:state})],{type:'application/json'}));a.download=(physics?'Физика-':'Профиль-')+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}
 case 'restore':restore();break;
 case 'theory':theory(n);break;
 case 'choose':choose(n);break;
 case 'train':{let g=$('#sub').value,key=[...new Set(byN[n].map(t=>t[2]))][g];begin(pick(byN[n].filter(t=>!key||t[2]===key),+$('#amount').value),key||titles[n]);break}
 case 'begin':if(state.practice)resumePractice();else begin(ns.slice(0,firstPart).flatMap(i=>range(i)),'Тренировка');break;
 case 'daily':studyPlan.open();break;
 case 'due':begin(studyPlan.pending().slice(0,10).map(id=>ids.get(id)),'Плановое повторение','practice',0,{reviewOrigin:'review'});break;
 case 'review':begin(topicList,group==='live'?'Интерактивные задачи':'Подборка');break;
 case 'single':begin([ids.get(n)],'Задача № '+n);break;
 case 'retry':begin(topicList.filter(t=>t[1]===n),'Работа над ошибками','practice',0,{reviewOrigin:'review'});break;
 case 'endGame':confirmGameEnd();break;
 case 'resumeGame':playTask();break;
 case 'rounds':gameHistory();break;
 case 'game':{if(physics&&v==='formula')return formulaMenu();const a=pick(db.filter(t=>physics?t[7]===1&&t[1]!==19&&Number.isFinite(checkNumber(t[4]))&&t[3].length<400:[1,2,4,5,6,7,12].includes(t[1])&&t[3].length<260),v==='choice'?10:100);begin(a,{choice:'Точный ответ',survive:'До первой ошибки',speed:'Спринт'}[v],v);break}
 case 'check':{const val=$('#response').value;if(!val.trim())return warn('Введи ответ.');const expressions=!physics&&quiz.mode==='practice'&&!!School.mathValue;
 if(expressions){const result=School.mathValue(val);if(result.error)return warn(result.error)}
 else if(answerKind(current())==='number'&&!Number.isFinite(checkNumber(val)))return warn('Введи число, например 0,5 или 1/2.');
 mark(answerOK(current(),val,expressions));break}
 case 'option':if(quiz.pos in quiz.marks)break;quiz.inputs[quiz.pos]=quiz.choices[n];mark(quiz.choices[n]===current()[4]);break;
 case 'giveup':mark(false);break;
 case 'reveal':$('#answerZone').innerHTML=solution(current(),true)+(School.rubricLink?.(quiz,quiz.pos)||'')+'<div class="tags">'+btn('yes','Решено верно','primary')+btn('giveup','Нужно повторить')+'</div>';break;
 case 'yes':mark(true);break;
 case 'next':advance();break;
 case 'jump':quiz.pos=n;persist();showTask();break;
 case 'finish':finish();break;
 case 'repeat':begin(quiz.list.filter((id,i)=>quiz.marks[i]===false).map(id=>ids.get(id)),'Работа над ошибками','practice',0,{reviewOrigin:'review'});break;
 case 'again':begin(quiz.list.map(id=>ids.get(id)),quiz.name,quiz.mode,0,{reviewOrigin:quiz.reviewOrigin});break;
 case 'sheet':sheetMenu(n);break;
 case 'topicPDF':printTasks(range(n,5));break;
 case 'paper':paperMenu(n);break;
 case 'continueExam':if(state.draft){quiz=state.draft;showTask()}else examMenu();break;
 case 'startSet':begin(n?examSets[n-1].tasks.map(id=>ids.get(id)):ns.flatMap(i=>range(i)),n?'Пробник № '+n:'Случайный вариант','exam',n);break;
 case 'printSet':printTasks(examSets[n-1].tasks.map(id=>ids.get(id)),'Пробник № '+n);break;
 case 'print':case 'exam':case 'build':build(k);break;
 case 'num':$('#numbers [data-do="num:'+n+'"]').classList.toggle('mark');refreshBuilder();break;
 case 'all':case 'part1':case 'part2':case 'none':document.querySelectorAll('#numbers button').forEach((el,i)=>el.classList.toggle('mark',k==='all'||k==='part1'&&i<firstPart||k==='part2'&&i>=firstPart));refreshBuilder();break;
 case 'makePDF':case 'startExam':case 'customPractice':{
 const numbers=$('#numbers')?selectedNumbers():ns;
 if(!numbers.length)return warn('Выбери хотя бы один номер.');
 const list=numbers.flatMap(i=>range(i,k==='customPractice'?+$('#perNumber').value:1));
 if(k==='makePDF')printTasks(list);
 else if(k==='customPractice')begin(list,'Своя тренировка');
 else begin(list,'Свой вариант','exam',0,{reviewOrigin:'custom'});
 break}
 case 'confirm':modal('Завершить пробник?',`<p><b id="time"></b> · Записано ответов — ${Object.values(quiz.inputs).filter(x=>x.trim()).length} из ${quiz.list.length}. После проверки изменить их уже не получится.</p><div class="tags">${btn('finish','Проверить вариант','primary') }${btn('jump:'+quiz.pos,'Продолжить')}</div>`);runClock();break;
 case 'report':report(n);break;
 case 'grade':{let p=state.papers[n];if(b in p.marks)return;p.marks[b]=!!+c;record(p.list[b],!!+c,false,{raw:p.inputs[b],source:'exam',reviewOrigin:p.reviewOrigin});let y=dlg.scrollTop;report(n);dlg.scrollTop=y;break}
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
 const action=el.dataset.do;
 if(/^(?:group|view|byTheme|sort|bookmark|complete|reset)(?::|$)/.test(action)||tab==='saved'&&action.startsWith('fav:')){
  updateStudyList(el,()=>act(action))
 }else act(action)
});
async function boot(){
 if(!School.start.accept(typeof taskBank==='undefined'?0:taskBank.length))return;
 update();
 db=physics?taskBank:mathLab.prepare(taskBank);ids=new Map(db.map(t=>[t[0],t]));byN=titles.map((_,n)=>db.filter(t=>t[1]===n));
 $('#begin').disabled=false;render();
 if(group==='live')requestAnimationFrame(()=>$('#chips')?.scrollIntoView({block:'start'}));
}
boot().catch(()=>School.start.fail());


const guides=physics?physicsTopics.guides:['',
'Площадь треугольника по двум сторонам и углу между ними равна ~S=\\frac12 ab\\sin \\gamma¤. В прямоугольном треугольнике синус острого угла равен отношению противолежащего катета к гипотенузе.',
'Вычти координаты начала из координат конца. Для вектора ~(x;y)¤ длина равна ~\\sqrt{x^2+y^2}¤. Скалярное произведение двух векторов равно ~x_1x_2+y_1y_2¤.',
'Для призмы и цилиндра ~V=S_{осн}h¤. Для пирамиды и конуса ~V=\\frac13 S_{осн}h¤. Высоту измеряй перпендикулярно основанию.',
'Для равновозможных исходов ~P(A)=m/n¤, где ~m¤ — число благоприятных исходов, ~n¤ — число всех исходов. Вероятность противоположного события равна ~1-P(A)¤.',
'Для независимых событий ~P(A\\cap B)=P(A)P(B)¤. Для события «хотя бы одно» удобно вычесть из единицы вероятность того, что не произошло ни одного.',
'Проверь допустимые значения переменной. В уравнении ~\\log_a f(x)=b¤ при ~a>0¤ и ~a\\ne1¤ получаем ~f(x)=a^b¤. Подставь найденное значение в исходное уравнение.',
'При одинаковых положительных основаниях ~a^m\\cdot a^n=a^{m+n}¤. Для тригонометрических выражений полезно тождество ~\\sin^2 x+\\cos^2 x=1¤.',
'Значение производной в точке равно угловому коэффициенту касательной. Если касательная горизонтальна, ~f^{\\prime}(x)=0¤. На графике производной определяй знак по положению относительно оси абсцисс.',
'Выпиши искомую величину, приведи данные к единицам из условия и подставь их в формулу. Если получаются два корня, проверь каждый по смыслу задачи.',
'Для движения с постоянной скоростью ~t=S/v¤. Скорость по течению равна ~v+u¤, против течения — ~v-u¤. Средняя скорость равна отношению всего пути ко всему времени.',
'Выбери точку с точными координатами. Для гиперболы ~y=k/x¤ найди ~k=xy¤. Для прямой ~y=kx+b¤ используй две точки с разными абсциссами.',
'Сначала найди область определения. Для непрерывной функции на отрезке сравни значения на концах и во внутренних точках, где производная равна нулю или не существует.',
'Попробуй сгруппировать слагаемые и разложить выражение на множители. Запиши все серии корней. Для каждой серии отдельно отбери значения на заданном промежутке и проверь его границы.',
'Чтобы найти угол между скрещивающимися прямыми, проведи через точку одной из них прямую, параллельную другой. Найди угол в полученном треугольнике и выбери меньший из смежных углов.',
'При замене ~t=a^x¤ учитывай ~t>0¤. Для логарифмов проверь положительность аргументов. При основании между нулём и единицей знак неравенства при переходе к аргументам меняется.',
'Составь таблицу остатков долга. Если проценты начисляют до платежа, новый долг равен ~D_{k+1}=D_k(1+r/100)-P_k¤, где ~r¤ — ставка за период, ~P_k¤ — платёж.',
'Отметь равные углы и проверь подобие треугольников. У подобных треугольников отношение площадей равно квадрату отношения соответствующих сторон.',
'Зафиксируй параметр. При графическом решении системы число общих точек определяет число решений. Отдельно проверь значения параметра, при которых графики касаются или пересекают границу области определения.',
'В задаче на максимум сначала докажи верхнюю границу. Затем приведи пример, который её достигает. Для задач о цифрах полезна запись двузначного числа в виде ~10a+b¤.'
];

enableSectionSwipe();
