'use strict';
((A)=>{
 const {ru,sub,$,all,doc,put,day,date,events,cards,item,topic,title,nums,btn,wrap,select,field,show,hide,handlers:H,pageFn,note,safe:e}=A;
 const reasons=['Не указана','Не знаю правило','Не понимаю тему','Невнимательность','Вычисление','Неверно прочитал условие','Забыл правило','Оформление','Угадал','Не хватило времени','Другая причина'];
 let rows=[];
 const forMe=()=>[...cards.values()].filter(c=>c.s===sub);
 const when=d=>{
  if(!Number.isFinite(d))return 'Дата не указана';
  return A.iso(d).slice(0,4)===A.iso(day()).slice(0,4)?date(d):date(d)+' '+A.iso(d).slice(0,4)
 };
 const label=c=>c.mastered?'Освоено':c.due<day()?'Просрочено с '+when(c.due):c.due===day()?'Сегодня':'Повторить '+when(c.due);
 const dueLabel=(d,today)=>d===today?'Сегодня':d===today+1?'Завтра, '+when(d):when(d);
 function preview(el){
  if(el.childElementCount>1)return;
  const t=item(+el.dataset.question);
  if(t)el.insertAdjacentHTML('beforeend','<div class="axPrompt">'+t.q()+'</div>')
 }
 const batchKey='reviewBatch.'+sub;
 const origins=[['practice','Практика'],['homework','Домашняя работа'],['game','Игры'],['mock','Пробники'],['course','Мини-курсы'],['custom','Свои варианты'],['review','Повторение'],['history','Старая история']];
 const originNames=new Map(origins);
 function origin(a){
  if(originNames.has(a.reviewOrigin))return a.reviewOrigin;
  if(a.source==='review')return 'review';
  if(a.source==='exam')return 'mock';
  if(['letters','choice','survive','speed','dict'].includes(a.source))return 'game';
  if(originNames.has(a.source))return a.source;
  if(a.mode||a.drill)return 'game';
  return !a.source&&a.legacy?'history':'practice'
 }
 const cause=(record,saved)=>saved[sub+':'+record.id]||(record.guess?'Угадал':reasons[0]);
 const risk=c=>!c.mastered&&c.due<=day()+(c.last.hard||c.bad>=3||c.last.conf==='doubt'?3:1);
 const name=c=>c.last.mode&&ru?c.last.prompt.toLowerCase():c.last.prompt||('№ '+c.n+' · '+title(c.n)+' · ID '+c.id);
 const row=(c,i)=>{
  const info=c.mistake?[originNames.get(origin(c.mistake)),c.cause===reasons[0]?'':c.cause].filter(Boolean):[];
  return '<div class="axItem"><strong>'+e(name(c))+'</strong>'+
   '<div class="axNote">'+(info.length?e(info.join(' · '))+'<br>':'')+
   e('Ошибок '+c.bad+' · '+label(c))+'</div>'+
   (typeof c.id==='number'&&topic(c.id)?'<details class="axPreview" data-question="'+c.id+'"><summary aria-label="Условие задания № '+e(c.n)+'">Условие</summary></details>':'')+
   wrap(btn('detail:'+(c.mistake||c.last).uid,'Разбор')+btn('one:'+i,'Повторить','solid')+(typeof c.id==='number'?btn('similar:'+c.n+':'+c.id,'Похожее'):''))+'</div>'
 };
 function paint(kind,n){
  const errors=kind==='errors';
  const me=forMe(),pending=doc(batchKey),mistakes=[],saved=doc('reasons');
  if(errors)for(const a of events)if(a.s===sub&&!a.ok)mistakes.push(a);
  const opts=errors?[['any','Все ошибки'],['0','Сегодня'],['6','7 дней'],['29','30 дней'],['again','Повторяющиеся'],['critical','Критические'],['random','Случайные 10']]:[['now','Сегодня и просроченные'],['today','Только сегодня'],['late','Просрочено'],['soon','Ближайшие'],['risk','Риск забывания'],['done','Освоено'],['any','Все карточки']];
  const scheduled=n&&!errors?me.filter(c=>c.n===+n&&!c.mastered):[];
  const initial=scheduled.length&&scheduled.every(c=>c.due>day())?'soon':opts[0][0];
  const sourceOptions=origins.filter(([k])=>mistakes.some(a=>origin(a)===k));
  const filters=field('Период и тип',select('axScope',opts,initial))+field('Тема',select('axNumber',[['','Все номера'],...nums().map(i=>[i,'№ '+i+' · '+title(i)])],n))+
   (errors?field('Раздел',select('axOrigin',[['','Все'],...sourceOptions]))+field('Причина',select('axCause',[['','Все'],...reasons])):field('Дата повторения',select('axReviewDay',[])));
  show(errors?'Ошибки':'Повторение','<div id="axReviewFilters">'+filters+'</div>'+
   '<p id="axReviewCount" class="axNote" role="status"></p>'+
   (pending.queue?.length?btn('reviewBatch',startLabel(pending),'solid'):'')+
   (!errors?'<p class="axNote" id="axReviewHint"></p>':'')+
   wrap('<button type="button" id="axReviewSwitch" class="axBtn">'+(errors?'Расписание':'История ошибок')+'</button>'+
    '<button type="button" id="axResetReview" class="axBtn plain" hidden>Сбросить фильтры</button>')+
   '<div id="axReview"></div>'+btn('nativeErrors','Ошибки в исходном разделе','plain'));
  const list=$('#axReview'),scope=$('#axScope'),number=$('#axNumber'),section=$('#axOrigin'),why=$('#axCause'),reset=$('#axResetReview');
  const dates=$('#axReviewDay');
  list.addEventListener('toggle',ev=>{
   if(ev.target.open&&ev.target.matches('details.axPreview'))preview(ev.target)
  },true);
  // Only keep filter settings while navigating within the dialog.
  list.selection=()=>({scope:scope.value,number:number.value,origin:section?.value,cause:why?.value,shown:list.querySelectorAll('.axItem').length,
   day:dates?.value,expanded:Array.from(list.querySelectorAll('.axPreview[open]'),el=>el.dataset.question),
   random:scope.value==='random'?rows.map(c=>c.id):null});
  list.restoreSelection=state=>{
   scope.value=state.scope;number.value=state.number;
   if(errors){section.value=state.origin||'';if(section.selectedIndex<0)section.selectedIndex=0;why.value=state.cause||''}
   render(state)
  };
  const render=(state,selectedDay=state?.day)=>{
   $('#axBatchConflict')?.remove();
   const code=scope.value,num=+number.value,today=day();
   const topicCards=me.filter(c=>(!errors||c.bad)&&(!num||c.n===num));
   const active=topicCards.filter(c=>!c.mastered);
   $('#axReviewSwitch').dataset.ax=(errors?'repeat':'errors')+(num?':'+num:'');
   reset.hidden=!(num||code!==opts[0][0]||section?.value||why?.value);
   if(errors){
    // Select the last wrong attempt in this section and period, even after a successful retry.
    const matches=new Map(),days=Number(code);
    for(const a of mistakes){
     if(section.value&&origin(a)!==section.value)continue;
     if(Number.isFinite(days)&&(a.day<today-days||a.day>today))continue;
     if(code==='critical'&&a.conf!=='sure'&&cards.get(sub+':'+a.id)?.bad<3)continue;
     matches.set(a.id,a)
    }
    rows=[];
    for(const c of topicCards){
     const mistake=matches.get(c.id);
     if(!mistake||code==='again'&&c.bad<2)continue;
     const reason=cause(mistake,saved);
     if(!why.value||why.value===reason)rows.push({...c,mistake,cause:reason})
    }
   }else{
    rows=topicCards.filter(c=>({
     any:true,now:!c.mastered&&c.due<=today,today:!c.mastered&&c.due===today,late:!c.mastered&&c.due<today,soon:!c.mastered&&c.due>today,risk:risk(c),done:c.mastered
    })[code])
   }
   rows.sort((a,b)=>(a.due??Infinity)-(b.due??Infinity));
   if(dates){
    const counts=new Map();
    for(const c of rows)if(!c.mastered&&Number.isFinite(c.due))counts.set(c.due,(counts.get(c.due)||0)+1);
    const options=Array.from(counts,([d,count])=>[d,dueLabel(d,today)+' · '+count]);
    const hasChoice=options.length>1||options.length===1&&rows.some(c=>c.mastered);
    dates.closest('label').hidden=!hasChoice;
    dates.innerHTML=A.opt([['','Все даты'],...options],hasChoice?selectedDay:'');
    if(dates.value){
     rows=rows.filter(c=>!c.mastered&&c.due===+dates.value);
     reset.hidden=false
    }
    const hint=$('#axReviewHint');
    hint.textContent=code==='risk'?'Здесь карточки со сроком до завтра. Для сложных тем и частых ошибок учитываем ближайшие три дня.':''
   }
   if(code==='random')rows=state?.random?state.random.map(id=>rows.find(c=>c.id===id)).filter(Boolean):shuffle(rows).slice(0,10);
   $('#axReviewCount').textContent=errors?'Выбрано '+rows.length+' из '+me.filter(c=>c.bad).length:
    'Сегодня '+active.filter(c=>c.due===today).length+' · Просрочено '+active.filter(c=>c.due<today).length+
    ' · Позже '+active.filter(c=>c.due>today).length+' · Освоено '+(topicCards.length-active.length)+' · Выбрано '+rows.length;
   if(rows.length)list.innerHTML=wrap(btn('reviewNow','Повторить выборку · '+rows.length,'solid'));
   else{
    const future=active.filter(c=>c.due>today).sort((a,b)=>a.due-b.due);
    const upcoming=!errors&&['now','today','late'].includes(code)&&future.length;
    const empty=errors&&!mistakes.length?'Ошибок пока нет.':
     !errors&&!me.length?'Карточек пока нет. Они появятся после практики.':
     !errors&&!active.length&&topicCards.length?'Все карточки освоены.':
     upcoming?'Следующее повторение — '+when(future[0].due)+'.':'По этим фильтрам заданий нет. Попробуй изменить выбор.';
    list.innerHTML=note(empty);
    if(!errors&&topicCards.length){
     const dest=active.some(c=>c.due<=today)?'now':upcoming?'soon':active.length?'any':'done';
     const action=document.createElement('button');
     action.type='button';action.className='axBtn';action.id='axShowReview';
     action.textContent=dest==='now'?'К повторению':dest==='soon'?'Показать ближайшие':dest==='done'?'Показать освоенные':'Все карточки';
     action.onclick=()=>{scope.value=dest;render();scope.focus()};
     list.append(action)
    }
   }
   let offset=0;
   function more(count,moveFocus=false){
    $('#axMore')?.remove();
    const start=offset;
    list.insertAdjacentHTML('beforeend',rows.slice(start,start+count).map((x,i)=>row(x,start+i)).join(''));
    offset+=count;
    if(rows.length>offset){
     list.insertAdjacentHTML('beforeend','<button id="axMore" class="axBtn">Ещё '+Math.min(30,rows.length-offset)+'</button>');
     $('#axMore').onclick=()=>more(30,true)
    }
    if(moveFocus)list.querySelectorAll('.axItem')[start]?.querySelector('button')?.focus()
   }
   more(Math.max(30,state?.shown||0));
   if(state?.expanded?.length)for(const el of list.querySelectorAll('.axPreview')){
    if(state.expanded.includes(el.dataset.question)){preview(el);el.open=true}
   }
  };
  $('#axReviewFilters').onchange=ev=>render(null,ev.target===dates?dates.value:'');
  reset.onclick=()=>{
   for(const control of all('#axReviewFilters select'))control.selectedIndex=0;
   render();scope.focus()
  };
  render()
 }
 pageFn('errors',n=>paint('errors',n));pageFn('repeat',n=>paint('repeat',n));
 H.nativeErrors=()=>{hide();ru?switchPage('wrong'):navigate('wrong')};
 H.one=i=>retry([rows[i]]);
 H.reviewNow=()=>retry(rows);
 const leftInBatch=b=>b.queue.length-Number(!!b.result);
 function startLabel(b){
  if(b.result&&!leftInBatch(b))return 'К последнему ответу';
  return 'Продолжить повторение · осталось '+leftInBatch(b)
 }
 function retry(selected){
  if(!selected.length)return;
  const queue=selected.map(c=>c.id),prior=doc(batchKey);
  const start=()=>({queue,count:queue.length,answered:0,missed:[],correct:0});
  const open=next=>{
   if(JSON.stringify(prior)!==JSON.stringify(doc(batchKey)))return A.rerun();
   if(put(batchKey,next))A.run('reviewBatch')
  };
  if(!prior.queue?.length)return open(start());
  const extra=queue.filter(id=>!prior.queue.includes(id));
  const trigger=document.activeElement;
  $('#axBatchConflict')?.remove();
  const panel=document.createElement('section');
  panel.className='axStack';panel.id='axBatchConflict';
  panel.setAttribute('aria-labelledby','axPendingTitle');
  panel.innerHTML='<h3 id="axPendingTitle" tabindex="-1">Есть незавершённое повторение</h3>'+
   note('Проверено '+prior.answered+' · Осталось '+leftInBatch(prior)+(prior.draft?.some(Boolean)?' · Есть черновик':''))+
   btn('reviewBatch',startLabel(prior),'solid')+
   (extra.length?'<button type="button" class="axBtn" id="axBatchAppend">Добавить к текущей подборке · '+extra.length+'</button>':'')+
   note('Если начать заново, текущая очередь и черновик будут заменены. Проверенные ответы останутся в истории.')+
   wrap('<button type="button" class="axBtn" id="axBatchReplace">Начать заново</button><button type="button" class="axBtn plain" id="axBatchCancel">Отмена</button>');
  const list=$('#axReview');
  if(list)list.before(panel);else $('#academy .axBody').prepend(panel);
  $('#axBatchCancel').onclick=()=>{panel.remove();trigger?.focus()};
  $('#axBatchReplace').onclick=()=>open(start());
  if(extra.length)$('#axBatchAppend').onclick=()=>open({...prior,queue:[...prior.queue,...extra],count:prior.count+extra.length});
  $('#axPendingTitle').focus({preventScroll:true});panel.scrollIntoView({block:'center'})
 }
 function exercise(a){
  const t=item(a.id);
  if(t)return {body:t.q(),solution:t.why(),key:t.key||'По образцу',manual:t.manual,check:raw=>A.check(a.id,raw)};
  if(a.unit!=null)return A.unitReview(a);
  if(sub==='math'&&a.drill==='algebra')return {prompt:a.prompt,key:a.key,why:a.explanation,check:raw=>A.mathStep(a.exercise,raw,a.key)};
  if(sub==='math'&&a.drill==='math-formula'){
   const q=A.mathReview?.(a.id);if(q)return q
  }
  if(ru&&a.drill==='language'){
   const q=A.languageQuestion?.(a.id);
   if(q)return {...q,check:raw=>raw===q.key}
  }
  if(sub==='physics'&&['lab-value','lab-conclusion'].includes(a.drill)){const q=A.labReview?.(a);if(q)return q}
  if(sub==='physics'&&a.drill==='si'){const q=A.siQuestion?.(a.id);if(q)return q}
  if(sub==='physics'&&a.mode==='formula'){
   const c=formulaIndex.get(a.id.slice(8));if(!c)return;
   const equation=v=>math('~\\displaystyle '+c.left+'='+v+'¤');
   return {prompt:c.prompt,key:c.right,choices:c.options,draw:equation,why:c.why,check:raw=>raw===c.right}
  }
  if(ru&&a.mode&&a.prompt){
   const word=a.prompt,stress=a.mode==='stress',q=questionFor(a.mode,word),w=word.toLowerCase();
   if(q.correct<0)return;
   const key=stress?String(q.correct):w[q.correct];
   const showWord=k=>w.slice(0,k)+w[k].toUpperCase()+w.slice(k+1);
   const part=stress?'Выбери ударение в слове «'+w+'».':'Вставь букву · '+w.slice(0,q.correct)+'…'+w.slice(q.correct+1);
   const why=stress?'Ударение на слоге '+(q.choices.indexOf(q.correct)+1)+' · '+showWord(q.correct):'Правильное написание — '+w.replace('∅','')+(key==='∅'?'. На месте пропуска буквы нет.':'');
   return {prompt:part,key,rawWord:word,choices:q.choices.map(String),draw:stress?v=>e(showWord(Number(v))):v=>e(v==='∅'?'Без буквы':v),why,extra:memoryNote(a.mode,word),check:raw=>raw===key}
  }
  if(a.key==null)return;
  const check=raw=>typeof a.id==='string'&&a.id.startsWith('gen:')&&typeof checkNumber==='function'?Math.abs(checkNumber(raw)-Number(a.key))<1e-9:raw.trim().toLowerCase()===String(a.key).trim().toLowerCase();
  return {prompt:a.prompt,key:a.key,choices:a.drill?A.drillOptions(a):null,why:a.explanation||A.drillWhy(a),check}
 }
 const draw=(q,v)=>q.draw&&q.choices?.includes(v)?q.draw(v):e(v);
 const explanation=q=>q.solution||((q.why?'<p class="axLines">'+e(q.why)+'</p>':'')+(q.extra||''));
 pageFn('reviewBatch',()=>{
  let b=doc(batchKey);
  if(!b.queue?.length)return show('Повторение',note('Подборка завершена.')+btn('repeat','К расписанию'));
  const id=b.queue[0],a=cards.get(sub+':'+id)?.last;
  const q=a&&exercise(a);
  const status='<p id="axBatchStatus" class="axNote" role="status"></p>';
  const progress=()=> (a?.n?'№ '+a.n+' · ':'')+'Проверено '+b.answered+' · В очереди '+leftInBatch(b);
  const toolbar=btn('saveBatch','Сохранить и выйти','plain');
  let paused=false;
  function persistBatch(next){
   const msg=$('#axBatchStatus');
   if(JSON.stringify(doc(batchKey))!==JSON.stringify(b)){
    paused=true;
    msg.innerHTML='Подборка изменилась в другой вкладке. Скопируй свой ответ перед обновлением. '+btn('reloadBatch','Открыть последнюю версию');
    return false
   }
   if(!put(batchKey,next)){
    paused=true;
    msg.textContent='Изменения не сохранились. Освободи место и повтори действие.';
    return false
   }
   paused=false;msg.textContent='';b=next;return true
  }
  H.reloadBatch=()=>A.rerun();
  const values=()=>[$('#batchRaw').value,$('#batchProof')?.value||''];
  H.saveBatch=()=>{
   if($('#batchForm')&&!persistBatch({...b,draft:values()}))return;
   if($('#academy [data-ax="back"]'))H.back();else A.run('repeat')
  };
  function advance(){
   const next={...b,queue:b.queue.slice(1)};
   delete next.result;delete next.draft;delete next.comparing;
   if(!q)next.skipped=(b.skipped||0)+1;
   if(!persistBatch(next.queue.length?next:{}))return;
   if(next.queue.length){A.rerun();return}
   show('Повторение завершено',note('Карточек в подборке · '+next.count)+note('Правильных ответов · '+next.correct+' из '+next.answered)+note('Ошибок с повтором в этой тренировке · '+next.missed.length)+(next.skipped?note('Недостаточно данных · '+next.skipped):'')+wrap(btn('repeat','Расписание','solid')+btn('errors','Ошибки')))
  }
  H.batchNext=advance;
  if(!q){
   show('Повторение',note('Для этой старой записи недостаточно данных.')+btn('batchNext','Продолжить')+status+toolbar);return
  }
  const choices=q.choices&&shuffle(q.choices),start=A.learningSeconds;
  const work=choices?wrap(choices.map((x,i)=>'<button type="button" class="axBtn" data-ax="batchChoice:'+i+'">'+draw(q,x)+'</button>').join('')):
   '<form id="batchForm" class="axStack">'+(q.manual?'<textarea id="batchRaw" required aria-label="Решение">'+e(b.draft?.[0]||'')+'</textarea>':
    field(q.proof?'Буква':'Ответ',A.input('batchRaw',b.draft?.[0]||'','text','required autocomplete="off"')))+
    (q.proof?field('Проверочное слово',A.input('batchProof',b.draft?.[1]||'','text','required')):'')+
    '<button class="axBtn solid">'+(q.manual?'Сравнить с образцом':'Проверить')+'</button></form>';
  show('Повторение','<p id="axBatchProgress" class="axNote">'+e(progress())+'</p>'+
   (q.body||'<h3 class="axLines">'+e(q.prompt)+'</h3>')+
   '<div id="batchWork" class="axStack">'+work+'</div>'+status+'<div id="batchFeedback" class="axStack" tabindex="-1" aria-live="polite"></div>'+toolbar);
  function feedback(){
   const data=b.result;
   $('#axBatchProgress').textContent=progress();
   $('#batchWork').innerHTML='<div>Твой ответ · '+draw(q,data.raw)+'</div>';
   $('#batchFeedback').innerHTML='<strong>'+(data.ok?'Верно':'Ответ · '+draw(q,q.key))+'</strong>'+explanation(q)+
    (data.retry?note('Эта карточка встретится ещё раз в текущем занятии.'):'')+
    btn('batchNext',b.queue.length>1?'Дальше':'К итогу','solid');
   $('#batchFeedback').focus({preventScroll:true});
   $('#batchFeedback').scrollIntoView({block:'nearest'})
  }
  if(b.result)return feedback();
  function finish(ok,raw){
   if(b.result)return;
   const retry=!ok&&!b.missed.includes(id);
   const next={...b,answered:b.answered+1,correct:b.correct+Number(ok),result:{raw,ok,retry}};
   if(retry){
    next.queue=b.queue.slice();next.queue.splice(Math.min(4,next.queue.length),0,id);
    next.missed=[...b.missed,id]
   }
   delete next.draft;delete next.comparing;
   if(!persistBatch(next))return;
   if(typeof id==='number'){
    const previous=A.task;A.task={id,n:a.n,seconds:A.learningSeconds-start};
    try{A.mark(id,ok,raw,'review')}finally{A.task=previous}
   }
   else A.record(id,ok,raw,'review',a.n,{prompt:q.rawWord||q.prompt,key:q.key,mode:a.mode,exercise:a.exercise,unit:a.unit,explanation:q.why,drill:a.drill,seconds:A.learningSeconds-start});
   if(ru&&a.mode&&q.rawWord&&wordLists[a.mode]?.includes(q.rawWord)){
    const owner=gameStats(a.mode==='words'?'words':rulesByWord[q.rawWord]?.topic||a.mode);
    recordFollowup(a.mode,q.rawWord,ok,owner.missed.includes(q.rawWord),true);
    owner.missed=toggle(owner.missed,q.rawWord,!ok);persist()
   }else if(sub==='physics'&&a.mode==='formula'){
    const bad=new Set(formulaErrors()),fid=id.slice(8);
    if(ok)bad.delete(fid);else bad.add(fid);
    state.formulaErrors=[...bad];save()
   }
   A.refreshSkills=true;feedback()
  }
  if(choices)H.batchChoice=k=>{
   const raw=choices[k];finish(q.check(raw),raw)
  };
  else{
   const form=$('#batchForm');
   function compare(raw){
    $('#batchFeedback').innerHTML=explanation(q)+wrap(btn('batchGrade:1','Решено верно')+btn('batchGrade:0','Есть ошибка'));
    H.batchGrade=value=>finish(value==='1',raw);
    $('#batchRaw').readOnly=true;form.querySelector('button').hidden=true;
    $('#batchFeedback').focus({preventScroll:true});$('#batchFeedback').scrollIntoView({block:'nearest'})
   }
   if(q.manual&&b.comparing)compare(values()[0].trim());
   form.oninput=()=>{if(!paused)persistBatch({...b,draft:values()})};
   form.onsubmit=ev=>{
    ev.preventDefault();const [raw,proof]=values().map(x=>x.trim());if(!raw||q.proof&&!proof)return;
    if(!q.manual)return finish(q.check(raw,proof),proof?raw+' · '+proof:raw);
    if(persistBatch({...b,draft:values(),comparing:true}))compare(raw)
   }
  }
 });
 function answerCard(t,a,raw){
  const mine='<div class="axAnswer"><strong>Твой ответ</strong><div class="axNoteLine">'+e(raw)+'</div></div>';
  if(ru&&t?.n===27)return mine+note('Сочинение оценивается по критериям. Открой «План и проверка» в редакторе.');
  // Only bundled solutions may contain trusted maths markup. Imported history stays plain text.
  const correct=t?.key?ru?e(String(t.key).split('|').join(' / ')):'<div class="math">'+math(t.key)+'</div>':a.key?e(a.key):t?'Сверь решение с образцом ниже.':'В сохранённой попытке нет ключа.';
  return '<div class="axCompare">'+mine+'<div class="axAnswer"><strong>Верный ответ</strong><div>'+correct+'</div></div></div>'
 }
 A.answerCard=answerCard;
 pageFn('detail',uid=>{
  const a=events.find(x=>x.uid===uid&&x.s===sub);if(!a)return;
  const t=item(a.id),q=!t&&(a.unit!=null?{prompt:a.prompt,key:a.key,why:a.explanation}:exercise(a)),h=events.filter(x=>x.s===sub&&x.id===a.id),c=cards.get(sub+':'+a.id),r=doc('reasons'),key=sub+':'+a.id;
  const raw=String(a.raw??'').trim()?String(a.raw):'не записан';
  const firstError=h.findIndex(x=>!x.ok);
  const attempts=firstError<0?0:h.length-firstError-1;
  const next=c?(c.mastered?'Освоено':c.due<day()?'Повторение просрочено с '+when(c.due):'Повторить '+(c.due===day()?'сегодня':when(c.due))):'';
  const context=[originNames.get(origin(a)),a.day?date(a.day):'Ранее',firstError>=0?'Повторений после ошибки · '+attempts:'',next];
  show('История решения',note(t?'№ '+a.n+' · '+title(a.n):q?.prompt||a.prompt)+note(context.filter(Boolean).join(' · '))+(t?t.q():'')+
    (q?'<div>Твой ответ · '+draw(q,raw)+'</div><div>Верный ответ · '+draw(q,q.key)+'</div>'+explanation(q)+(c?btn('reviewSingle:'+a.uid,'Повторить упражнение','solid'):''):answerCard(t,a,raw))+field('Причина ошибки',select('axReason',reasons,cause(a,r)))+
    '<p id="axReasonStatus" class="axNote" role="status"></p>'+
    (t?'<details open><summary>Разбор</summary>'+t.why(false)+'</details>'+wrap(btn('redo:'+a.id,'Решить снова','solid')+btn('go:'+a.n+':theory','Теория')+btn('similar:'+a.n+':'+a.id,'Аналог')+btn('saveWhy:'+a.id,'В конспект')):'')+
    '<h3>Попытки</h3>'+h.slice().reverse().map(x=>note((x.day?date(x.day):'Ранее')+' · '+originNames.get(origin(x))+' · '+(x.ok?'Верно':'Ошибка')+' · '+(x.raw||'—')+(x.help?' · с подсказкой':''))).join(''));
  const reason=$('#axReason');
  reason.onchange=()=>{
   const status=$('#axReasonStatus');
   if(!put('reasons',{...doc('reasons'),[key]:reason.value})){
    reason.value=cause(a,doc('reasons'));
    status.textContent='Причина не сохранилась. Освободи место и выбери её снова.';return
   }
   status.textContent=reason.value===reasons[0]?'Причина убрана.':'Причина сохранена.';
   A.refreshReason?.()
  };
  if(A.task?.attempt?.uid===a.uid&&document.querySelector('dialog.axSolving[open]')){
   reason.focus({preventScroll:true});reason.scrollIntoView({block:'center'})
  }
 });
 H.reviewSingle=uid=>{const a=events.find(v=>v.s===sub&&v.uid===uid),c=a&&cards.get(sub+':'+a.id);if(c)retry([c])};
 H.redo=id=>A.launch([+id]);
 A.due=()=>forMe().filter(c=>!c.mastered&&c.due<=day()&&typeof c.id==='number').map(c=>c.id);
})(School);
