const pairs15=[
 ['краше_ый забор','краше_ый рабочими забор','Крашеный образовано от глагола несовершенного вида «красить». «Рабочими» указывает на исполнителя действия, поэтому в причастии пишем нн.'],
 ['жаре_ая на масле картошка','жаре_ая картошка','«На масле» уточняет способ приготовления. С зависимыми словами в причастии две н, у прилагательного «жареная» одна.'],
 ['глаже_ая рубашка','выглаже_ая рубашка','«Гладить» — несовершенный вид. Приставка вы- образует глагол совершенного вида «выгладить», от него образовано причастие с нн.'],
 ['прочита_ая книга','книга прочита_а','В полном причастии от «прочитать» пишем две н, а в кратком страдательном причастии всегда одну.'],
 ['вяза_ый шарф','вяза_ый бабушкой шарф','В первом случае назван вид изделия. Во втором у причастия есть зависимое слово «бабушкой», обозначающее исполнителя.']
];
const pairKeys=['н','нн','н','нн','н'];
function pairItem(k){
 const j=k%5,side=Math.floor(k/5),key=side?pairKeys[j]==='н'?'нн':'н':pairKeys[j];
 const q=pairs15[j][side];return {q,key,full:q.replace('_',key),explain:pairs15[j][2]};
}
function pairTest(reset=false){
 if(state.pairRun?.answers.length===10)return pairNext();
 if(reset||!state.pairRun){
 const order=shuffle([0,1,2,3,4]).map(i=>i+(Math.random()<.5?5:0));
 state.pairRun={deck:order.concat(order.map(i=>(i+5)%10)),answers:[]};persist()
 }
 const {deck,answers}=state.pairRun;
 const pos=answers.length,item=pairItem(deck[pos]);
 modal('№ 15 · Н или НН',`<div class="muted">Вопрос ${pos+1} из 10 · Разбор пар в конце</div>
 <div class="pairPrompt">${item.q.replace('_','…')}</div>
 <div class="pairBtns"><button data-nn="н">Н</button><button data-nn="нн">НН</button></div><div id="pairResult" aria-live="polite"></div>`);
}
function pairAnswer(answer){
 const run=state.pairRun;if(!run||$('pairResult').innerHTML)return;
 const {deck,answers}=run,k=deck[answers.length],item=pairItem(k),ok=answer===item.key,guess=false;
 studyDay();answers.push({answer,ok,guess});
 state.pairErrors=toggle(state.pairErrors||[],k,!ok||guess);
 if(!ok||guess)(state.pairLog??=[]).push([Date.now(),k,answer,guess]);
 persist();draw();
 panel.querySelectorAll('[data-nn]').forEach(b=>b.disabled=true);
 const reason=item.key==='н'?k===8?'Краткое страдательное причастие.':'Отглагольное прилагательное без приставки и зависимых слов.':k===7||k===3?'Полное причастие от глагола совершенного вида.':'У причастия есть зависимые слова.';
 $('pairResult').innerHTML=`<div class="feedback ${ok?'ok':'bad'}"><b>${ok?'Верно':'Правильно'} · ${item.full}</b><p>${reason}</p></div><button class="primary" data-pairnext>${answers.length===deck.length?'Разобрать пары':'Дальше'}</button>`;
}
function pairSummary(run){
 const {deck,answers}=run;
 const card=k=>{
 const a=answers[deck.indexOf(k)],x=pairItem(k);
 return `<div class="${a.ok?'rightText':'redText'}">${x.q.replace('_','<b>'+x.key.toUpperCase()+'</b>')} <small>${a.ok?'✓':'(твой ответ — '+a.answer+')'}${a.guess?' · наугад':''}</small></div>`};
 modal('№ 15 · '+answers.filter(a=>a.ok).length+' из 10',pairs15.map((p,j)=>`<div class="pairReview"><div>${card(j)}${card(j+5)}</div><p>${p[2]}</p></div>`).join('')+'<div class="row"><button class="primary" data-pair>Ещё раз</button><button class="outline" data-close>Закрыть</button></div>');
}
function pairNext(){
 const r=state.pairRun;if(!r)return;
 if(r.answers.length===10){state.lastPair=r;delete state.pairRun;persist();pairSummary(r)}else pairTest()
}

function dataFor(id){
 const n=topicOf(id),v=versionOf(id),hw=homework[n]?.[v-standardCount],b=hw?.mock?schoolMocks[hw.mock-1]:banks[v];
 return {id,n,v,b,hw,q:hw?.q??b.questions[n-1],key:hw?.key??b.answers[n-1],why:hw?.why??b.why[n-1]}
}
function logResult(id,ok,guess=false,source='practice',raw=''){
 processReview(id,ok);
 studyDay();state.done=toggle(state.done,id,ok);state.wrong=toggle(state.wrong,id,!ok);
 state.attempts++;
 state.guesses=toggle(state.guesses||[],id,guess);
 (state.history??=[]).push({id,ok,guess,source,raw:raw.slice(0,100),time:Date.now()});
 const due=state.due??={};
 if(!ok||guess)due[id]=state.attempts+2;else delete due[id];
}
function reviewIds(dict=false){return [...new Set([...state.wrong,...(state.guesses||[])])].filter(id=>topicOf(id)!==27&&(dict?isDictation(id):isExamExercise(id)))}
function dueReview(skip){return reviewIds().find(id=>id!==skip&&(state.due?.[id]??0)<=state.attempts)}
function dailyPlan(){
 const pool=exerciseIds.filter(j=>topicOf(j)<27);
 const pending=reviewIds().sort((a,b)=>(state.due?.[a]||0)-(state.due?.[b]||0)),hist=(state.history||[]).filter(a=>isExamExercise(a.id));
 const weights=n=>{
 const recent=hist.filter(a=>topicOf(a.id)===n).slice(-10);
 const prior=recent.filter(a=>!a.ok||a.guess).length;
 return pending.filter(x=>topicOf(x)===n).length*4+(prior+1)/(recent.length+2)
 };
 const weak=shuffle(numbers.slice(0,-1)).sort((a,b)=>weights(b)-weights(a))[0];
 const used=[],item=(label,options)=>{
 const id=options.find(j=>!used.includes(j))??pool.find(j=>!used.includes(j));used.push(id);return {id,label}
 };
 const fresh=shuffle(pool.filter(j=>!state.done.includes(j)&&!pending.includes(j)));
 const lastRun=state.daily?.plan?.filter(x=>x.guess||x.ok===false).map(x=>x.id)??[];
 const previous=lastRun.filter(id=>pending.includes(id));
 const due=scheduled();
 const review=item(due?'По правилу':pending.length?'На повторение':state.done.length?'Повторение':'Разминка',[...(due?[due]:[]),...previous,...pending,...shuffle(state.done.filter(j=>isExamExercise(j)&&topicOf(j)<27)),...fresh.filter(j=>topicOf(j)!==weak)]);
 const weakPool=shuffle(ids(weak)).sort((a,b)=>Number(state.done.includes(a))-Number(state.done.includes(b)));
 const name=pending.length||hist.some(x=>!x.ok||x.guess)?'Слабая тема':'Тема дня';
 const a=item(name,weakPool),b=item(name,weakPool);
 const last=item(fresh.some(j=>!used.includes(j))?'Новое':'Закрепление',[...fresh.filter(j=>topicOf(j)!==weak),...fresh,...shuffle(pool)]);
 return [a,b,last,review];
}
function taskBody(d,passageOpen=false){
 const ix=d.hw?.fipi?-1:d.n<4?0:d.n>=23?1:-1;
 return (d.hw?.fipi?'<div class="muted">'+originLink(d.hw)+'</div>':'')+(ix<0?'':`<details ${passageOpen?'open':''}><summary>Исходный текст · ${esc(d.b.names[ix])}</summary><div tabindex="0" class="passage">${rich(d.b.passages[ix])}</div></details>`)+`<div class="question">${rich(d.q)}</div>`;
}
function shortWhy(s){
 const one=s.replace(/\s+/g,' ').trim();
 if(one.length<280)return one;
 const stop=one.slice(0,270).lastIndexOf('. ');
 return stop>70?one.slice(0,stop+1):one.slice(0,260).replace(/\s\S*$/,'')+'…'
}
function feedbackFor(d,a,full=false){
 return `<div class="feedback ${a.ok?'ok':'bad'}"><b>${a.ok?'Верно!':'Ответ — '+esc(d.key.split('|').join(' / '))}</b><p>${esc(full?d.why:shortWhy(d.why))}</p>${a.guess?'<small>Отмечено для повторения</small>':''}</div>${punctuation(d)}`;
}
function daily(reset=false){
 if(state.daily?.plan.some(x=>!isExamExercise(x.id)))reset=true;
 if(!state.daily||reset||(state.daily.pos===state.daily.plan.length&&new Date(state.daily.started).toDateString()!==new Date().toDateString()))state.daily={plan:dailyPlan(),pos:0,started:Date.now()};
 const {plan,pos}=state.daily;
 if(pos<plan.length&&!plan[pos].raw&&!('ok' in plan[pos])){
 const due=scheduled(plan.map(x=>x.id));
 if(due&&(!plan.slice(pos).some(x=>x.label==='По правилу')||pos===plan.length-1)&&plan[pos].label!=='По правилу'&&!reviewIds().includes(plan[pos].id))plan[pos]={id:due,label:'По правилу'};
 }
 persist();
 if(pos===plan.length){
 const score=plan.filter(x=>x.ok).length;
 modal('Сегодня · '+score+' из '+plan.length,plan.map(x=>`<div class="reviewLine"><span>№ ${topicOf(x.id)} · ${lessons[topicOf(x.id)-1][0]}</span><b>${x.guess?'Наугад':x.ok?'Верно':'Ошибка'}</b></div>`).join('')+'<p class="muted">Задания с ошибками попадут в повторение.</p><div class="row"><button class="primary" data-newday>Ещё 10 минут</button><button class="outline" data-close>Готово</button></div>');return
 }
 const x=plan[pos],d=dataFor(x.id),done='ok'in x;
 modal('Что решать сегодня?',`<div class="runLine">${pos+1} из ${plan.length} · ${x.label} · № ${d.n}</div>
 <p class="muted">${lessons[d.n-1][0]} · около 10 минут на тренировку</p>${taskBody(d)}
 ${done?`<p>Твой ответ — ${esc(x.raw)}</p>${feedbackFor(d,x)}<button class="primary" data-daynext>${pos===plan.length-1?'Итоги':'Дальше'}</button>`:`<form id="dailyForm">${quickChoices(d)}<div class="row"><input class="field" id="dayAnswer" placeholder="Твой ответ" required autocomplete="off" value="${esc(x.raw||'')}"><button class="primary">Проверить</button></div></form>`}`);
}
function dailySubmit(){
 const run=state.daily,x=run.plan[run.pos];
 if('ok'in x||!$('dayAnswer').value.trim())return;
 x.raw=$('dayAnswer').value.trim();x.guess=false;
 const d=dataFor(x.id);
 x.ok=matches(d.n,x.raw,d.key);
 logResult(x.id,x.ok,x.guess,'daily',x.raw);
 if(!x.ok)insertLater(run,x.id);
 draw();daily();$('panel').querySelector('.feedback').scrollIntoView({block:'nearest'});
}
function reviewQueue(){
 const list=reviewIds();
 modal('На повторение',list.map(j=>`<button class="repeatItem" data-next="${j}">№ ${topicOf(j)} · ${lessons[topicOf(j)-1][0]}<small>${state.guesses?.includes(j)?'Наугад':'Ошибка'}</small></button>`).join('')+
 ((state.pairErrors||[]).length?'<button class="repeatItem" data-pair>№ 15 · Повторить Н и НН</button>':'')+
 (list.length?'':'<p>Нет отложенных вопросов из заданий 1–26.</p>')+
 '<p class="muted">Слова из игр можно повторить в своём режиме.</p>')
}
function mockMenu(){
 const m=state.mock;

 modal('Пробник',`<p>27 заданий. Вернуться и изменить ответы можно до завершения. Разбор откроется после сдачи.</p>
 ${m&&!m.finished?`<button class="repeatItem" data-jump="${m.pos}">Продолжить · ${examTitle(m)} →</button>`:m?`<button class="repeatItem" data-summary>Последний результат · ${m.score} из 26 →</button>`:''}
 ${Object.values(state.examDrafts||{}).map(d=>`<button class="repeatItem" data-mock="${d.variant}">Продолжить · ${examTitle(d)} →</button>`).join('')}
 <h3>100балльный репетитор</h3>
 ${schoolMocks.map((b,i)=>`<div class="examChoice"><button class="repeatItem" data-mock="${i+3}">Пробник № ${i+1}<small>${b.author?'Ключи «Слова»':'Ключи школы'}</small></button><a href="${esc(b.pdf)}" ${ext} aria-label="PDF пробника № ${i+1}">PDF</a></div>`).join('')}
 <h3>Варианты ФИПИ и «Слова»</h3>${banks.map((b,i)=>`<button class="repeatItem" data-mock="${i}">Вариант ${i+1} · ${b.year}${b.custom.length?' с авторскими заданиями':''}</button>`).join('')}
 <p class="muted">Считаем верные ответы в № 1–26. Сочинение проверяется отдельно.</p><h3>Дополнительно · урок 32</h3>${schoolFiles[32].map((f,i)=>`<a class="repeatItem link" href="${esc(f[1])}" ${ext}>${i?'Полный вариант':'Домашний вариант'} · PDF</a>`).join('')}`);
}
function mockTask(pos){
 const m=state.mock;if(!m||m.finished)return;
 m.pos=pos;persist();
 const n=pos+1,d=examData(m,n),val=esc(m.raw[pos]||'');
 modal('Пробник · '+n+' из 27',`<p class="muted">${examTitle(m)}</p><details class="mockNav"><summary>Перейти к заданию · заполнено ${m.raw.filter(x=>x.trim()).length} из 27</summary><div class="numbergrid">${numbers.map(j=>`<button class="${m.raw[j-1].trim()?'entered':''}" aria-pressed="${j===n}" data-jump="${j-1}">${j}</button>`).join('')}</div></details>
 ${taskBody(d,n===1||n===23||n===27)}
 ${n===27?`<textarea id="mockInput" aria-label="Сочинение" placeholder="Текст сочинения">${val}</textarea><div class="muted" id="mockWords">Слов · ${wordCount(m.raw[pos])}</div>`:`<input class="field" id="mockInput" aria-label="Ответ" placeholder="Твой ответ" autocomplete="off" value="${val}">`}
 <div class="row mockButtons">${pos?`<button class="outline" data-jump="${pos-1}">Назад</button>`:''}${n<27?`<button class="primary" data-jump="${pos+1}">Дальше</button>`:''}<button class="${n===27?'primary':'ghost'}" data-finish>Завершить</button></div>`);
}
function confirmExam(){
 const m=state.mock,empty=m.raw.filter(x=>!x.trim()).length;
 modal('Завершить пробник?',`<p>${empty?'Без ответа — '+empty+' из 27.':'Все ответы заполнены.'} После сдачи изменить их уже не получится.</p>
 <div class="row mockButtons"><button class="outline" data-jump="${m.pos}">Вернуться</button><button class="primary" data-submitexam>Сдать работу</button></div>`)
}
function submitExam(){
 const m=state.mock;if(!m||m.finished)return;
 m.finished=Date.now();m.score=0;m.results=[];
 for(let pos=0;pos<26;pos++){
 const d=examData(m,pos+1),raw=m.raw[pos].trim(),guess=m.guesses[pos];
 const ok=!!raw&&matches(d.n,raw,d.key);
 m.results.push({ok,guess});if(ok)m.score++;
 if(raw)logResult(d.id,ok,guess,'mock',raw)
 }
 if(m.raw[26].trim()){studyDay();if(m.variant<standardCount)state.essaySeen=toggle(state.essaySeen||[],27*(m.variant+1),true)}
 (state.mockHistory??=[]).push(m);persist();draw();examReport()
}
function examReport(){
 const m=state.mock;if(!m?.finished)return;
 const skipped=m.raw.slice(0,26).filter(x=>!x.trim()).length;
 modal('Пробник · '+m.score+' из 26',`<div class="muted">${examTitle(m)}</div><p>Верных ответов — ${m.score}. Пропущено — ${skipped}. Сочинение в счёт не входит.</p>
 ${m.results.map((a,pos)=>{
 const d=examData(m,pos+1);
 return `<details><summary class="${a.ok?'rightText':'redText'}">№ ${pos+1} · ${a.ok?'Верно':m.raw[pos].trim()?'Ошибка':'Пропуск'}${a.guess?' · наугад':''}</summary>
 ${taskBody(d)}<p>Твой ответ — ${esc(m.raw[pos]||'—')}</p>${feedbackFor(d,a,true)}
 ${!a.ok||a.guess?`<button class="outline" data-next="${d.id}">Решить ещё раз</button>`:''}</details>`
 }).join('')}
 <details><summary>№ 27 · Самопроверка</summary><p class="question">${esc(m.raw[26]||'Нет текста')}</p><p>${esc(examData(m,27).why)}</p>${checkList.map(c=>'<p>• '+c+'</p>').join('')}</details>
 <button class="primary" data-exammenu>К вариантам</button>`)
}
const essayPieces=[
 ['Позиция автора','Ответь на вопрос «В чём заключается животворная сила Родины?» от лица автора текста.','В. М. Шукшин убеждён, что связь с родным краем помогает человеку в трудные минуты восстановить душевные силы и вновь обрести уверенность.',['Я дал прямой ответ на вопрос.','Я передал взгляд автора.','Мой вывод подтверждается текстом.']],
 ['Пример и пояснение','Выбери эпизод или деталь и поясни, какую мысль автора они раскрывают.','Рассказчик вспоминает родную речь, знакомую с детства песню и ласковое слово матери. Эти обыденные детали дороги ему, потому что возвращают ощущение домашнего тепла. Именно в таких воспоминаниях он находит душевную опору.',['Есть конкретная деталь из текста.','Я объяснил её смысл своими словами.','Пример связан с позицией автора.']],
 ['Связь между примерами','Свяжи начало текста, где говорится о поддержке в трудные дни, и финал с перечислением дорогих рассказчику деталей.','В начале рассказчик говорит о силе, которую даёт ему Родина. В финале он вспоминает знакомую песню, родную речь и голос матери. Второй пример конкретизирует первый и помогает понять, как память о близких людях и родных местах возвращает человеку стойкость.',['Упомянуты оба примера.','Я назвал смысловую связь.','Я объяснил, что она помогает понять.']],
 ['Своё отношение','Сформулируй своё отношение к позиции автора и обоснуй его примером.','Я согласен с Шукшиным. В стихотворении С. А. Есенина «Письмо матери» лирический герой мечтает вернуться в родной дом. Над избушкой ему представляется тихий свет. Так память о доме даёт герою надежду на покой даже вдали от близких.',['Понятно, с какой мыслью я согласен или спорю.','Есть пример из жизни, чтения или истории.','Я объяснил, как он обосновывает мою мысль.']]
];
function essayPart(k=0,show=false){
 const [title,task,sample,checks]=essayPieces[k];
 const part=(state.parts??={})[k]??={text:'',checks:[]};
 modal('Сочинение по частям',`<div class="pieceTabs">${essayPieces.map(([t],i)=>`<button data-piece="${i}" aria-pressed="${i===k}">${t}</button>`).join('')}</div>
 <details><summary>Исходный текст · В. М. Шукшин</summary><div class="passage" tabindex="0">${rich(texts[1])}</div></details>
 <h3>${title}</h3><p>${task}</p><form id="pieceForm" data-k="${k}"><textarea required id="pieceText" data-k="${k}" aria-label="${title}" placeholder="Напиши свой фрагмент…">${esc(part.text)}</textarea>
 <button class="primary">Сравнить с образцом</button></form>
 ${show?`<div class="note" id="model"><b>Один из возможных ответов</b><p>${sample}</p></div>
 <div class="checks"><h3>Самопроверка</h3>${checks.map((text,j)=>`<label><input type="checkbox" data-check="${j}" data-k="${k}" ${part.checks.includes(j)?'checked':''}>${text}</label>`).join('')}</div>`:''}`);
 if(show)$('model').scrollIntoView({block:'nearest'})
}
function studyAction(d,b){
 if(extraAction(d,b))return true;
 if('basics'in d)foundationMenu();
 else if('basicid'in d)foundationTask(+d.basicid);
 else if('buildexam'in d)variantBuilder(); else if('position'in d)customTask(+d.position); else if('endcustom'in d)customEnd(); else if('resultcustom'in d)customReport(); else if('pair'in d)pairTest();
 else if('nn'in d)pairAnswer(d.nn);
 else if('pairnext'in d)pairNext();
 else if('pairreview'in d)pairSummary(state.lastPair);
 else if('daily'in d)daily();
 else if('newday'in d)daily(true);
 else if('daynext'in d){state.daily.pos++;daily()}
 else if('queue'in d)reviewQueue();
 else if('exammenu'in d)mockMenu();
 else if('mock'in d)chooseExam(+d.mock);
 else if('jump'in d)mockTask(+d.jump);
 else if('finish'in d)confirmExam();
 else if('submitexam'in d)submitExam();
 else if('summary'in d)examReport();
 else if('point'in d)showPoint(b);
 else if('piece'in d)essayPart(+d.piece);
 else if('pdfs'in d)pdfLibrary();
 else return false;
 return true;
}
function studyInput(el){
 if(el.id==='customAnswer')state.customExam.items[state.customExam.pos].raw=el.value; else if(el.id==='mockInput'){
 const m=state.mock;m.raw[m.pos]=el.value;
 if(m.pos===26)$('mockWords').textContent='Слов · '+wordCount(el.value);
 }
 else if(el.id==='dayAnswer')state.daily.plan[state.daily.pos].raw=el.value;
 else if(el.id==='pieceText')state.parts[el.dataset.k].text=el.value;
 else if(el.dataset&&'check'in el.dataset){
 const part=state.parts[el.dataset.k];part.checks=toggle(part.checks,+el.dataset.check,el.checked)
 }else return false;
 persist();return true
}

function variantBuilder(){
 const old=state.customExam;
 if(old&&!old.finished&&old.items.some(x=>!isExamExercise(x.id))){
  const current=old.items[old.pos];
  old.items=old.items.filter(x=>isExamExercise(x.id));
  old.pos=Math.max(0,old.items.indexOf(current));
  if(!old.items.length)delete state.customExam;
  persist();
  return variantBuilder();
 }
 modal('Конструктор вариантов',`
 ${old?`<button class="repeatItem" ${old.finished?'data-resultcustom':'data-position="'+old.pos+'"'}>${old.finished?'Последний результат':'Продолжить вариант'} · ${old.items.length} зад.</button>`:''}
 <p>Выбери количество для каждого номера. Ноль — пропустить. Задания выбираются случайно без повторов. № 27 — самопроверка.</p>
 <form id="builder">
 <div class="buildBar"><strong id="sumTasks" aria-live="polite"></strong><button type="submit" class="primary">Начать</button></div>
 <button type="button" class="outline" id="oneEach">По одному</button><button type="reset" class="ghost">Сбросить</button>
 ${numbers.map(n=>`<div class="qty"><label for="qty${n}">№ ${n} · ${esc(lessons[n-1][0])}<small>Доступно ${ids(n).length}</small></label><button type="button" aria-label="Убавить № ${n}">−</button><input type="number" id="qty${n}" inputmode="numeric" min="0" max="${ids(n).length}" value="0"><button type="button" aria-label="Добавить № ${n}">+</button></div>`).join('')}</form>`);
 const form=$('builder'),fields=[...form.querySelectorAll('input')];
 function update(){
  const total=fields.reduce((s,f)=>s+Number(f.value),0);
  $('sumTasks').textContent=form.matches(':invalid')?'Проверь количество':'Всего заданий — '+total;
  form.querySelector('[type=submit]').disabled=!total;
  for(const f of fields){
   f.previousElementSibling.disabled=+f.value<=0;
   f.nextElementSibling.disabled=+f.value>=+f.max;
   f.parentElement.classList.toggle('picked',+f.value>0);
  }
 }
 for(const f of fields){
  f.previousElementSibling.onclick=()=>{f.stepDown();update()};
  f.nextElementSibling.onclick=()=>{f.stepUp();update()};
  f.onfocus=()=>f.select();
 }
 $('oneEach').onclick=()=>{fields.forEach(f=>f.value=1);update()};
 form.style.setProperty('--builder-top',panel.querySelector('.top').offsetHeight+'px');
 form.onreset=()=>queueMicrotask(update);
 form.oninput=update;
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const items=[];
  fields.forEach((f,i)=>{
   const pool=ids(i+1);
   for(let j=0;j<+f.value;j++){
    const id=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    items.push({id,raw:''});
   }
  });
  if(!items.length||old&&!old.finished&&!confirm('Заменить незавершённый вариант? Его ответы будут потеряны.'))return;
  state.customExam={items,pos:0};
  customTask(0);
 };
 update();
}
function customTask(pos){
 const m=state.customExam;
 if(m.finished||!m.items[pos])return;
 m.pos=pos;persist();
 const item=m.items[pos],d=dataFor(item.id),size=m.items.length;
 modal('Свой вариант · '+(pos+1)+' из '+size,`
 <details class="mockNav"><summary>Перейти к заданию · заполнено ${m.items.filter(x=>x.raw.trim()).length} из ${size}</summary><div class="numbergrid">${m.items.map((x,i)=>`<button data-position="${i}" class="${x.raw.trim()?'entered':''}" aria-pressed="${pos===i}">${i+1}</button>`).join('')}</div></details>
 <h3>№ ${d.n} · ${esc(lessons[d.n-1][0])}</h3>${taskBody(d,true)}
 ${d.n===27?`<textarea id="customAnswer" aria-label="Сочинение">${esc(item.raw)}</textarea>`:`<input class="field" id="customAnswer" placeholder="Твой ответ" autocomplete="off" value="${esc(item.raw)}">`}
 <div class="row mockButtons">${pos?`<button class="outline" data-position="${pos-1}">Назад</button>`:''}${pos+1<size?`<button class="primary" data-position="${pos+1}">Дальше</button>`:''}<button class="outline" data-endcustom>Завершить</button></div>`);
}
function customEnd(){
 const m=state.customExam;
 if(m.finished||!confirm('Без ответа — '+m.items.filter(x=>!x.raw.trim()).length+'. Сдать работу?'))return;
 for(const x of m.items){
  const d=dataFor(x.id),raw=x.raw.trim();
  if(d.n===27){if(raw)studyDay();continue}
  x.ok=!!raw&&matches(d.n,raw,d.key);
  if(raw)logResult(x.id,x.ok,false,'custom',raw);
 }
 m.finished=true;persist();draw();customReport();
}
function customReport(){
 const items=state.customExam.items,graded=items.filter(x=>topicOf(x.id)!==27);
 modal('Свой вариант · итоги',`<p>${graded.length?'Верно — '+graded.filter(x=>x.ok).length+' из '+graded.length+'. ':''}Без ответа — ${items.filter(x=>!x.raw.trim()).length}.</p>
 ${items.map((x,i)=>{
  const d=dataFor(x.id);
  return `<details><summary>${i+1}. № ${d.n} · ${!x.raw.trim()?'Пропуск':d.n===27?'Самопроверка':x.ok?'Верно':'Ошибка'}</summary>${taskBody(d)}<p class="question">Твой ответ — ${esc(x.raw||'—')}</p>${d.n===27?checkList.map(c=>'<p>• '+esc(c)+'</p>').join(''):feedbackFor(d,x,true)}</details>`;
 }).join('')}<button class="primary" data-buildexam>Составить ещё</button>`);
}

function foundationMenu(){
 const names={5:'Выбор паронима',7:'Части речи',8:'Поиск грамматической ошибки',9:'Корень и морфемы',11:'Суффиксы'};
 modal('Основы',`<p>Разбери отдельные навыки перед заданиями ЕГЭ. Эти упражнения не входят в варианты, тренировки и статистику ЕГЭ.</p>
 ${numbers.map(n=>{
  const list=allIds(n).filter(id=>foundationIds.has(id));
  if(!list.length)return '';
  const next=list.find(id=>!state.done.includes(id))||list[0];
  return `<button class="repeatItem" data-basicid="${next}"><span>№ ${n} · ${names[n]}</span><small>${list.filter(id=>state.done.includes(id)).length} / ${list.length}</small></button>`;
 }).join('')}`);
}
function foundationTask(id){
 if(!foundationIds.has(id))return;
 const d=dataFor(id),list=allIds(d.n).filter(j=>foundationIds.has(j)),pos=list.indexOf(id);
 modal('Основы · № '+d.n,`<button class="soft" data-basics>← Все темы</button>
 <details class="mockNav"><summary>Упражнение ${pos+1} из ${list.length}</summary><div class="numbergrid">${list.map((j,i)=>`<button data-basicid="${j}" class="${state.done.includes(j)?'entered':''}" aria-pressed="${j===id}">${i+1}</button>`).join('')}</div></details>
 ${taskBody(d)}
 <form id="basicForm"><div class="row"><input class="field" id="basicAnswer" aria-label="Ответ" required placeholder="Твой ответ" autocomplete="off" value="${esc(state.answers[id]||'')}"><button class="primary">Проверить</button></div></form>
 <div id="basicResult" aria-live="polite"></div>
 <div class="row mockButtons">${pos?`<button class="outline" data-basicid="${list[pos-1]}">Назад</button>`:''}${pos+1<list.length?`<button class="soft" data-basicid="${list[pos+1]}">Дальше</button>`:'<button class="soft" data-basics>К темам</button>'}</div>`);
 const input=$('basicAnswer');
 input.oninput=()=>{state.answers[id]=input.value;$('basicResult').replaceChildren()};
 $('basicForm').onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const raw=input.value.trim();
  if(!raw||$('basicResult').childElementCount)return;
  const ok=matches(d.n,raw,d.key);
  studyDay();state.done=toggle(state.done,id,ok);state.wrong=toggle(state.wrong,id,!ok);
  delete state.answers[id];persist();draw();
  panel.querySelector('[data-basicid="'+id+'"]').classList.toggle('entered',ok);
  $('basicResult').innerHTML=feedbackFor(d,{ok},true);
 };
}
