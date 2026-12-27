function originLink(x){
 const y=x.year,open=y===2026;
 const path=open?'otkrytyy-bank-zadaniy-ege/otkrytyye-varianty-kim-ege/2026/Rus_1_ege2026':'demoversii-specifikacii-kodifikatory/'+y+'/'+(y<=2020?'ru_ege_'+y:y===2021?'ru-ege-2021':'ru_11_'+y);
 return `<a class="link" href="https://doc.fipi.ru/ege/${path}.zip" ${ext}>ФИПИ · ${open?'открытый вариант':'демоверсия'} ${y} · № ${x.original|| (x.n===26?25:x.n)} ↗</a>${open?' · Разбор и ключ «Слова»':''}`;
}
const ruleCache=new Map(),examples=new Map();
function ruleOf(id){
 if(ruleCache.has(id))return ruleCache.get(id);
 const d=dataFor(id),{n,q,hw,why}=d;
 let name=lessons[n-1][0];
 if(n===6)name=/исключи|лишнее/i.test(q)?'Речевая избыточность':'Лексическая сочетаемость';
 if(n===7&&!hw?.intro)name='Образование форм слов';
 if(hw?.intro)name=n===11?'Суффиксы прилагательных':n===9?'Корень и морфемы':'Части речи';
 if(hw?.dictation!=null){
 const s=why.toLowerCase(),gap=q.split('\n').pop().match(/([а-яё]*)\.{2,}([а-яё]*)/i);
 const letter=gap?hw.key.slice(gap[1].length,hw.key.length-gap[2].length):'';
 if(n===9)name='Непроверяемые гласные';
 if(n===10)name=hw.item<=181?'ПРЕ- и ПРИ-':/^[ъь]$/.test(letter)||/разделительн|пишется ъ|пишется ь/.test(s)?'Разделительные знаки':/^[иы]$/.test(letter)?'И и Ы после приставок':/^[зс]$/.test(letter)?'З и С в приставках':'Правописание приставок';
 if(n===11)name=/шипящ/.test(s)?'После шипящих':/гл\.|глагол/.test(s)?'Суффиксы глаголов':/прил\.|прилагательн/.test(s)?'Суффиксы прилагательных':'Суффиксы существительных';
 if(n===12)name=/перед .?нн|перед .?вш|прошедш/.test(s)?'Гласные перед НН и ВШ':/(щ|ем|им)[а-яё]{2,4}$/.test(hw.key)?'Причастия настоящего времени':'Личные окончания глаголов';
 if(n===13)name=/причаст/.test(s)?'НЕ с причастиями':/местоимен|отрицательн.*нареч/.test(s)?'Отрицательные местоимения и наречия':/глагол/.test(s)?'НЕ с глаголами и деепричастиями':'Слитное и раздельное написание НЕ';
 if(n===14)name=/пол-/i.test(s)||/\(ПОЛ\)/.test(q)?'ПОЛ- и ПОЛУ-':/частиц/.test(s)?'Написание частиц':/нареч/.test(s)?'Написание наречий':/союз/.test(s)?'Союзы и сочетания слов':'Предлоги и сочетания слов';
 if(n===15)name=/кратк/.test(s)?'Н и НН в кратких формах':/исключени/.test(s)?'Н и НН в исключениях':/причаст|отглагол|глагола/.test(s)?'Причастия и отглагольные прилагательные':'Н и НН в именных формах';
 }
 const key=n+' · '+name;ruleCache.set(id,key);
 return key;
}
function covered(){
 return new Set([...state.done,...state.wrong,...(state.guesses||[]),...(state.history||[]).map(a=>a.id),...(state.essaySeen||[])]);
}
function showStats(mode='day',day=dayNumber()){
 const today=dayNumber();
 const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
 if(!Number.isInteger(day)||day>today||day<0)return;
 const tabs=[['day','День'],['week','7 дней'],['month','30 дней'],['all','Всё время']];
 const start=mode==='week'?day-6:mode==='month'?day-29:day;
 const date=n=>new Date(n*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
 const caption=mode==='all'?'За всё время':mode==='day'?(day===today?'Сегодня · ':day===today-1?'Вчера · ':'')+date(day):date(start)+' — '+date(day);
 const hist=(state.history||[]).filter(a=>{
  if(a.source==='letters'||!isExamExercise(a.id)||topicOf(a.id)===27||typeof a.ok!=='boolean')return false;
  if(mode==='all')return true;
  const d=dayNumber(a.time);
  return d>=start&&d<=day;
 });
 const percent=(a,b)=>b?Math.round(100*a/b)+'%':'—';
 const unique=new Set(hist.map(a=>a.id)).size,correct=hist.filter(a=>a.ok).length;
 const cards=[['Заданий',unique],['Попыток',hist.length],['Верно',correct],['Ошибок',hist.length-correct],['Точность',percent(correct,hist.length)]];
 const rows=numbers.slice(0,26).map(n=>{
  const attempts=hist.filter(a=>topicOf(a.id)===n);
  if(!attempts.length)return '';
  const ok=attempts.filter(a=>a.ok).length;
  return `<tr><th scope="row" title="${esc(lessons[n-1][0])}">${n}</th><td>${new Set(attempts.map(a=>a.id)).size}</td><td>${percent(ok,attempts.length)}</td><td>${ok}</td><td>${attempts.length-ok}</td></tr>`;
 }).join('');
 const done=covered();
 modal('Мой прогресс',streakPanel(mode==='day'?day:null)+`
 <div class="periodTabs">${tabs.map(([k,label])=>`<button data-period="${k}" aria-pressed="${mode===k}">${label}</button>`).join('')}</div>
 ${mode==='all'?'':`<div class="dateNav"><button class="soft" id="prevStat" aria-label="Предыдущий день">←</button><input type="date" aria-label="Последний день периода" id="statDate" min="1970-01-01" max="${iso(today)}" value="${iso(day)}"><button class="soft" id="nextStat" aria-label="Следующий день" ${day===today?'disabled':''}>→</button><button class="ghost" id="statToday">Сегодня</button></div>`}
 <h3>${caption}</h3>
 <div class="statCards">${cards.map(([label,value])=>`<div><small>${label}</small><b>${value}</b></div>`).join('')}</div>
 ${rows?`<table class="metrics statTable"><thead><tr><th>№</th><th>Заданий</th><th>Точность</th><th>Верно</th><th>Ошибок</th></tr></thead><tbody>${rows}</tbody></table>`:'<p>За этот период нет проверенных ответов.</p>'}
 <p class="muted">Каждое задание считаем один раз. Точность и ошибки учитывают все попытки. Игры, диктанты, сочинения и пропуски в расчёт не входят.</p>
 <button class="soft" data-to="wrong">Журнал ошибок</button>
 <details><summary>Пройдено за всё время · ${exerciseIds.filter(id=>done.has(id)).length} из ${total}</summary>
 <p>Включая сочинения и задания без даты ответа.</p>
 ${numbers.map(n=>{const pool=ids(n);return `<div class="coveredRow"><span>№ ${n} · ${esc(lessons[n-1][0])}</span><b>${pool.filter(id=>done.has(id)).length} / ${pool.length}</b></div>`}).join('')}</details>`);
 panel.querySelectorAll('[data-statday]').forEach(b=>b.onclick=()=>showStats('day',+b.dataset.statday));
 panel.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>showStats(b.dataset.period,day));
 if(mode!=='all'){
  $('prevStat').onclick=()=>showStats(mode,day-1);
  $('nextStat').onclick=()=>showStats(mode,day+1);
  $('statToday').onclick=()=>showStats('day',today);
  $('statDate').onchange=e=>showStats(mode,e.target.valueAsNumber/86400000);
 }
}
function setupReviews(){
 for(const id of exerciseIds){
 if(topicOf(id)===27)continue;
 const rule=ruleOf(id);
 if(!examples.has(rule))examples.set(rule,[]);
 examples.get(rule).push(id);
 }
 if(!state.essaySeen)state.essaySeen=[...new Set((state.mockHistory||[]).filter(m=>m.variant<standardCount&&m.raw?.[26]?.trim()).map(m=>27*(m.variant+1)))];
 if(!state.revisions){
 state.revisions={};
 const history=state.history||[];
 history.forEach((x,i)=>{if(isExamExercise(x.id)&&!x.ok&&state.wrong.includes(x.id))planRule(x.id,dayNumber(x.time),state.attempts-history.length+i+1)});
 for(const id of state.wrong)if(isExamExercise(id)&&!state.revisions[ruleOf(id)])planRule(id,dayNumber(),state.attempts);
 persist();
 }
}
function planRule(id,day=dayNumber(),at=state.attempts){
 if(topicOf(id)===27)return;
 const rule=ruleOf(id),r=state.revisions[rule]??={seen:[],jobs:[]};
 if(!r.seen.includes(id))r.seen.push(id);
 for(const gap of [0,1,7]){
 const date=day+gap;
 if(!r.jobs.some(j=>j.date===date&&j.gap===gap))r.jobs.push({date,gap,at:gap?0:at+2});
 }
}
function ready(rule){
 const r=state.revisions[rule];
 return r?.jobs.filter(j=>j.date<=dayNumber()&&state.attempts>=j.at).sort((a,b)=>a.date-b.date)[0];
}
function processReview(id,ok){
 if(!isExamExercise(id))return;
 if(topicOf(id)===27)return;
 const key=ruleOf(id),r=state.revisions[key],job=ready(key);
 if(job&&!r.seen.includes(id)){
 r.seen.push(id);
 if(ok)r.jobs.splice(r.jobs.indexOf(job),1);
 }
 if(!ok)planRule(id,dayNumber(),state.attempts+1);
}
function nextExample(rule,exclude=[]){
 const r=state.revisions[rule],seen=covered();
 const list=(examples.get(rule)||[]).filter(j=>!exclude.includes(j)&&!r?.seen.includes(j)&&!state.wrong.includes(j));
 return list.find(j=>!seen.has(j))||list[0];
}
function scheduled(exclude=[]){
 for(const key of Object.keys(state.revisions).filter(k=>ready(k)).sort((a,b)=>ready(a).date-ready(b).date)){
 const id=nextExample(key,exclude);
 if(id)return id;
 }
}
function insertLater(run,id){
 const i=run.pos+3;
 if(i>=run.plan.length)return;
 const old=run.plan[i];
 if(old.raw||old.label==='По правилу'||reviewIds().includes(old.id))return;
 const key=ruleOf(id);
 const existing=run.plan.findIndex((x,k)=>k>=i&&ruleOf(x.id)===key&&x.id!==id);
 const other=existing<0?nextExample(key,run.plan.map(x=>x.id)):run.plan[existing].id;
 if(other&&(!run.k||run.k!=='dict'||dataFor(other).hw?.dictation!=null))run.plan[existing<0?i:existing]={id:other,label:'По правилу'};
}
function journal(){
 const map=new Map();
 function group(id){
 const k=ruleOf(id);
 if(!map.has(k))map.set(k,{k,id,times:0,pending:[],dates:[]});
 return map.get(k);
 }
 for(const x of state.history||[])if(!x.ok&&isExamExercise(x.id)&&topicOf(x.id)!==27){const g=group(x.id);g.times++;g.dates.push(x)}
 for(const id of state.wrong)if(isExamExercise(id)&&topicOf(id)!==27){const g=group(id);g.pending.push(id);if(!g.times)g.times=1}
 if(!map.size)return '';
 return '<section class="journal"><h2>Журнал ошибок</h2>'+[...map.values()].sort((a,b)=>b.times-a.times).map(({k,id,times,pending,dates})=>{
 const jobs=state.revisions[k]?.jobs||[],due=ready(k),date=Math.min(...jobs.filter(j=>j.gap).map(j=>j.date));
 const when=due?(due.date<dayNumber()?'Пора повторить':'На сегодня'):Number.isFinite(date)?'Повторение '+new Date(date*86400000).toLocaleDateString('ru-RU',{timeZone:'UTC',month:'short',day:'numeric'}):'';
 return `<div class="ruleRow"><div><b>№ ${esc(k)}</b><small>${times} ${plural(times,['ошибка','ошибки','ошибок'])} · ${pending.length?'в очереди '+pending.length:'исправлено'}${when?' · '+when:''}</small>${dates.length?`<details><summary>История</summary>${dates.slice().reverse().map(x=>`<small>${new Date(x.time).toLocaleString('ru-RU')}${x.raw?' · Ответ «'+esc(x.raw)+'»':''}</small>`).join('')}</details>`:''}</div><button class="soft" data-rule="${id}">Повторить</button></div>`;
 }).join('')+'</section>';
}
function ruleSession(id){
 const key=ruleOf(id),pool=examples.get(key),pending=pool.filter(j=>state.wrong.includes(j)),due=ready(key)&&nextExample(key);
 const seen=covered();
 const plan=[...new Set([...(due?[due]:[]),...pending,...shuffle(pool.filter(j=>!seen.has(j))),...shuffle(pool)])].slice(0,5);
 focusStart('rule',plan,'№ '+key);
}
function dictationMenu(){
 const seen=covered(),items=[9,10,11,12,13,14,15].map(n=>{
 const list=dictations(n),left=list.filter(j=>state.wrong.includes(j)).length;
 return `<div class="examChoice"><button class="repeatItem" data-dict="${n}">№ ${n} · ${lessons[n-1][0]}<small>${list.filter(j=>seen.has(j)).length} / ${list.length}</small></button>${left?`<button class="soft" data-dicterr="${n}">Ошибки · ${left}</button>`:''}</div>`
 }).join('');
 modal('Диктанты',`<p>До 10 примеров. Ошибки можно повторить здесь же.</p>${items}`);
}
function dictations(n){return allIds(n).filter(isDictation)}
function dictationStart(n,retry=false){
 const list=dictations(n),seen=covered();
 const tasks=retry?list.filter(id=>state.wrong.includes(id)):shuffle(list).sort((a,b)=>Number(seen.has(a))-Number(seen.has(b)));
 if(tasks.length)focusStart('dict',tasks.slice(0,10),'Диктант · № '+n);
 else dictationMenu();
}
