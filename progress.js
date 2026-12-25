// Дни нумеруются по локальной календарной дате, независимо от переходов на летнее время.
function dayNumber(timestamp=Date.now()){
 const d=new Date(timestamp);
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
}
function plural(n,forms){
 return forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
}
function dayText(n){return n+' '+plural(n,['день','дня','дней'])}
function initDays(){
 if(!state.studyDays){
  const times=[...(state.history||[]).map(x=>x.time),...(state.gameHistory||[]).map(x=>x[0]),...(state.pairLog||[]).map(x=>x[0]),...(state.mockHistory||[]).filter(m=>m.raw?.some(x=>x.trim())).map(m=>m.finished)];
  state.studyDays=[...new Set(times.filter(Number.isFinite).map(dayNumber))];persist();
 }
 $('streak').onclick=()=>$('stats').click();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)showStreak()});
 setInterval(showStreak,60000);
}
function streakInfo(today=dayNumber()){
 const days=new Set(state.studyDays.filter(n=>n<=today));
 let current=0,best=0;
 for(const n of days){
  if(days.has(n-1))continue;
  let last=n;
  while(days.has(last+1))last++;
  const len=last-n+1;
  best=Math.max(len,best);
  if(last>=today-1)current=len;
 }
 return {today,days,current,best,done:days.has(today)};
}
function showStreak(){
 const {current,done,days}=streakInfo();
 showStudyWeek(d=>days.has(dayNumber(d)));
 $('streak').dataset.streak=current;
 $('streak').setAttribute('aria-label',dayText(current)+' подряд. Открыть прогресс');
 $('streak').querySelector('span').textContent=dayText(current)+' подряд';
 $('streak').classList.toggle('lit',done);
 $('streak').title=done?'Сегодня уже занимались':current?'Ответь сегодня, чтобы продолжить серию':'Ответь на задание, чтобы начать серию';
}
function studyDay(){
 const today=dayNumber();
 if(!state.studyDays.includes(today)){state.studyDays.push(today);showStreak()}
}
function streakPanel(selected=dayNumber()){
 const {today,days,current,best,done}=streakInfo();
 const week=Array.from({length:7},(_,i)=>{
  const n=today-6+i,d=new Date(n*86400000);
  return `<button data-statday="${n}" aria-pressed="${selected===n}" class="${days.has(n)?'attended':''} ${n===today?'today':''}" aria-label="${d.toLocaleDateString('ru-RU',{timeZone:'UTC'})} · ${days.has(n)?'занятие':'нет занятия'}">${['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][d.getUTCDay()]}<b>${d.getUTCDate()}</b></button>`
 }).join('');
 return `<section class="week"><b>${dayText(current)} подряд</b> · Рекорд — ${dayText(best)}<div>${week}</div><small>${done?'Сегодняшнее занятие засчитано.':current?'Ответь сегодня, чтобы сохранить серию.':'Начни серию с одного ответа.'} Засчитываем задания, игры, работу над сочинением и сданные пробники с ответами.</small></section>`;
}
function practiceGroups(n){
 const groups=['Варианты','Банк 100Б','Домашка','Пробники','ФИПИ'].map(name=>({name,ids:[]}));
 for(const j of ids(n)){
  const x=homework[n]?.[versionOf(j)-standardCount];
  groups[!x?0:x.bankId?1:x.fipi?4:x.mock?3:2].ids.push(j);
 }
 groups.push({name:'Основы',ids:allIds(n).filter(id=>foundationIds.has(id))});
 return groups.filter(g=>g.ids.length);
}
function sourceNote(hw){
 if(hw.bankId)return `<a class="link" href="https://100points.ru/bank/ege/russian/task-${hw.bankId}/" ${ext}>100балльный репетитор · ID ${hw.bankId} ↗</a>${hw.own?' · Разбор «Слова»':''}`;
 if(hw.fipi)return originLink(hw);
 const {lesson:l,item:i,mock,dictation}=hw;
 const href=mock?schoolMocks[mock-1].pdf:dictation!=null?schoolFiles[l][dictation][1]:videos[l]?.source;
 const text=mock?'Пробник № '+mock+' · PDF':dictation!=null?'Диктант · урок '+l+' · PDF':'Урок '+l;
 const credit=mock?schoolMocks[mock-1].author:l===23;
 return '100балльный репетитор · '+(href?`<a class="link" href="${esc(href)}" ${ext}>${text}</a>`:text)+(mock||dictation!=null?'':' · ДЗ № '+i)+(hw.intro?' · Основы':'')+(credit?' · Ключ «Слова»':'');
}
function quickChoices(d){
 if(d.hw?.dictation==null||d.n<13)return '';
 const labels=d.n===15?['Н','НН']:d.n===13?['Слитно','Раздельно']:['Слитно','Раздельно','Через дефис'];
 return '<div class="ranges quick">'+labels.map(v=>`<button type="button" class="soft" data-fill="${v.toLowerCase()}">${v}</button>`).join('')+'</div>';
}
function fileLibrary(){
 const groups=Object.entries(schoolFiles).filter(([,a])=>a.length);
 const count=groups.reduce((s,[,a])=>s+a.length,0);
 modal('Практика в PDF',`<p>100балльный репетитор · ${count} файлов</p><input type="search" class="field" placeholder="Номер урока или название файла" id="fileSearch" aria-label="Поиск материалов">
 ${groups.map(([l,a])=>{
 const title=l>=200?'Сочинение · '+(l-200):l>100?'Пробник № '+(l-100):'Урок '+l;
 const nums=Object.keys(topics).filter(n=>topics[n]?.includes(+l));
 return `<details class="schoolGroup"><summary>${title}${nums.length&&nums.length<8?' · № '+nums.join(', '):''} (${a.length})</summary>${a.map(([name,url])=>`<a class="repeatItem link" href="${esc(url)}" ${ext}>${esc(name.normalize())} ↗</a>`).join('')}</details>`
 }).join('')}<p id="fileEmpty" hidden>Материалов по этому запросу нет.</p>`);
 $('fileSearch').oninput=e=>{
  const q=clean(e.target.value);let found=false;
  panel.querySelectorAll('.schoolGroup').forEach(g=>{
   const title=clean(g.querySelector('summary').textContent).split(' (')[0];
   for(const link of g.querySelectorAll('a'))link.hidden=!clean(title+' '+link.textContent).includes(q);
   g.hidden=!g.querySelector('a:not([hidden])');g.open=!!q&&!g.hidden;found||=!g.hidden;
  });$('fileEmpty').hidden=found;
 };
}
// Reserve a separate key range so adding school PDFs cannot shift saved mocks.
const bankMockStart=1000;
function examData(m,n){
 if(m.variant>=bankMockStart)return dataFor(bankExams[m.variant-bankMockStart][n-1]);
 if(m.variant<standardCount)return dataFor(n+27*m.variant);
 const b=schoolMocks[m.variant-standardCount];
 return n===27?{n,b,q:b.questions[26],why:b.why[26]}:dataFor(b.ids[n-1]);
}
function examTitle(m){
 if(m.variant>=bankMockStart)return 'Слово · из банка 100Б · № '+(m.variant-bankMockStart+1);
 const i=m.variant-standardCount;
 return i<0?'Вариант '+(m.variant+1)+' · '+banks[m.variant].year:'100балльный репетитор · № '+(i+1)+(schoolMocks[i].author?' · Ключи «Слова»':'');
}
function chooseExam(v){
 const drafts=state.examDrafts??={};
 const m=state.mock;
 if(m&&!m.finished)drafts[m.variant]=m;
 state.mock=drafts[v]||{variant:v,pos:0,raw:Array(27).fill(''),guesses:Array(27).fill(false)};
 delete drafts[v];mockTask(state.mock.pos);
}
const focusTypes={
 speech:['Речевые ошибки','№ 6 · Лишние слова и сочетаемость',[6]],
 lexical:['Лексические ошибки','№ 5 · Паронимы',[5]],
 grammar:['Грамматические ошибки','№ 7 и 8 · Формы слов и предложения',[7,8]]
};
function drawStudy(){
 showStreak();
 const errors=page==='wrong';
 document.querySelector('.hero').hidden=errors||page==='saved';$('study').hidden=page!=='all';
 const box=$('mistakes');box.hidden=!errors;
 if(!errors){box.innerHTML='';return}
 const tasks=reviewIds(),pair=state.pairErrors?.length||0;
 const games=['stress','words',9,10,11,12].filter(k=>state.games?.[k]?.missed?.length);
 box.innerHTML=`<h1>Ошибки</h1><div class="revision">
 <div><h3>Мои задания</h3>
 ${tasks.length?`<button class="primary" data-focus="personal">Повторить · ${Math.min(tasks.length,10)} из ${tasks.length}</button> <button class="soft" data-queue>По одному</button>`:'<p>Нет отложенных заданий.</p>'}
 ${pair?`<button class="soft" data-pair>Пары Н / НН · ${pair}</button>`:''}</div>
 <div><h3>Ошибки в играх</h3>${games.length?games.map(k=>`<a class="soft" href="#${k}-retry">${gameNames[k]} · ${state.games[k].missed.length}</a>`).join(''):'<p>Здесь появятся слова, в которых ты ошибся.</p>'}</div></div>
 ${journal()}`;
 box.onclick=e=>{const b=e.target.closest('button');if(b)studyAction(b.dataset,b)};
}
let focusRun;
function focusStart(k,again,caption){
 const [title,,nums]=focusTypes[k]||['Мои ошибки'];
 const candidates=nums?shuffle(nums.flatMap(ids).filter(id=>!dataFor(id).hw?.intro)).sort((a,b)=>Number(state.done.includes(a))-Number(state.done.includes(b))):reviewIds();
 focusRun={k,title:caption||title,plan:(again||candidates.slice(0,10)).map(id=>({id})),pos:0};
 focusQuestion();
}
function focusQuestion(){
 const {title,pos,plan,k}=focusRun;
 if(pos>=plan.length){
  const retry=plan.filter(x=>(!x.ok||x.guess)&&reviewIds(k==='dict').includes(x.id));
  modal(title,`<h3>Верно · ${plan.filter(x=>x.ok).length} из ${plan.length}</h3><p>На повторение — ${retry.length}</p><div class="row">${retry.length?'<button class="primary" data-redo>Повторить ошибки</button>':''}${k==='dict'?'<button class="soft" data-dictmenu>К диктантам</button>':k==='rule'?'<button class="soft" data-rule="'+plan[0].id+'">Ещё примеры</button>':k!=='personal'||reviewIds().length?`<button class="soft" data-focus="${k}">Ещё тренировка</button>`:''}<button class="outline" data-close>Закрыть</button></div>`);return;
 }
 const x=plan[pos],d=dataFor(x.id);
 modal(title,`<div class="runLine">${pos+1} из ${plan.length} · Задание № ${d.n}</div>${taskBody(d)}
 ${'ok' in x?`<p>Твой ответ — ${esc(x.raw)}</p>${feedbackFor(d,x)}<button class="primary" data-focusnext>${pos+1===plan.length?'Итоги':'Дальше'}</button>`:`<form id="focusForm">${quickChoices(d)}<div class="row"><input required class="field" id="focusInput" aria-label="Ответ" placeholder="Твой ответ" autocomplete="off"><button class="primary">Проверить</button></div></form>`}`);
 if('ok' in x)panel.querySelector('.feedback').scrollIntoView({block:'nearest'});
}
function focusSubmit(){
 const {plan,pos,k}=focusRun,x=plan[pos],d=dataFor(x.id);
 const raw=$('focusInput').value.trim();if(!raw||'ok' in x)return;
 Object.assign(x,{raw,guess:false,ok:matches(d.n,raw,d.key)});
 logResult(x.id,x.ok,x.guess,k,x.raw);
 if(!x.ok&&k!=='personal'&&k!=='rule')insertLater(focusRun,x.id);
 persist();draw();focusQuestion();
}
function extraAction(d,b){
 if('rule' in d)ruleSession(+d.rule);
 else if('dictmenu' in d)dictationMenu();
 else if('dict' in d)dictationStart(+d.dict);
 else if('dicterr' in d)dictationStart(+d.dicterr,true);
 else if('library' in d)fileLibrary();
 else if('focus' in d)focusStart(d.focus);
 else if('redo' in d)focusStart(focusRun.k,[...new Set(focusRun.plan.filter(x=>!x.ok||x.guess).map(x=>x.id))].filter(id=>reviewIds(focusRun.k==='dict').includes(id)),focusRun.title);
 else if('focusnext' in d){focusRun.pos++;focusQuestion()}
 else if('range' in d){openTask(current,'practice',+d.range);panel.querySelector('.pick').open=true}
 else if('fill' in d){
 const field=b.form.querySelector('.field');field.value=d.fill;field.dispatchEvent(new Event('input',{bubbles:true}));b.form.requestSubmit()
 }
 else return false;
 return true;
}
