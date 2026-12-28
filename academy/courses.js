'use strict';
((A)=>{
 const {sub,ru,day,nums,topic,title,item,doc,put,safe:e,$,all,btn,wrap,field,input,select,handlers:H,show,hide,note,pageFn,stats,pool}=A;
 const links={
 ru:[[],[1],[1,2],[],[2],[5],[7],[7,17],[7],[9],[9,10],[11],[7],[13],[7,11,12],[8],[8],[8],[8,16],[19],[16,17,18,19,20],[3],[1,2],[23],[1,23],[2,5],[3,6,8,23]],
 math:[[],[1],[1,2],[],[4],[7],[],[6,11],[6],[6,9],[7],[8,11],[6,7],[1,3],[6,7],[6,10],[1,2],[6,11,12,15],[7,10]],
 physics:[[],[1],[1,2],[2,3],[1,2,3],[1,2,3],[],[7],[7,8],[7,8],[2],[11],[11,12],[11,12,13],[11,12,13],[],[16],[16,17],[],[19],[5,9,14],[1,2],[11,12],[1,2,3],[7,8,11],[1,2,3,19]]
 }[sub];
 const before=n=>(links[n-1]||[]).filter(k=>k!==n),after=n=>nums().filter(x=>before(x).includes(n));
 const shortRule=n=>ru?'<p>'+e(lessons[n-1][1])+'</p><p>'+e(lessons[n-1][2])+'</p>':A.theoryOf(n);
 const topics=list=>wrap(list.map(i=>btn('map:'+i,'№ '+i+' · '+title(i))).join(''));
 const nn=[
 ['Часть речи','В словосочетании «прочитанная вчера книга» найди причастие.','прочитанная','книга','Причастие обозначает признак по действию и согласуется со словом «книга».'],
 ['От существительного','Сколько Н в слове «туман..ый»?','2','1','Основа туман- оканчивается на Н. К ней добавляется суффикс -н-.'],
 ['Вид глагола','У какого глагола совершенный вид?','решить','решать','Совершенный вид отвечает на вопрос «что сделать?».'],
 ['Отглагольные формы','Сколько Н в сочетании «жаре..ая на масле рыба»?','2','1','У полного причастия есть зависимые слова «на масле».'],
 ['Краткие формы','Сколько Н в предложении «Задача реше..а»?','1','2','В кратком страдательном причастии пишется одна Н.'],
 ['Исключения','В каком слове пишется НН?','стеклянный','серебряный','Стеклянный, оловянный, деревянный — исключения для суффикса -ян-.']
 ];
 const key=n=>'course.'+sub+'.'+n;
 const steps=n=>ru&&n===15?[...nn.map(x=>x[0]),'Итоговый контроль']:['Диагностика','Основы','Отработка правила','Практика'+(ru?' по теме':' с разбором'),...(pool(n).length>10?['Усложнённая практика','Смешанное повторение']:[]),'Итоговый контроль'];
 pageFn('map',(v='1')=>{
  const n=+v,b=before(n),a=after(n),peers=nums().filter(i=>i!==n&&!b.includes(i)&&!a.includes(i)&&A.book[sub][n-1][1]===A.book[sub][i-1][1]);
  show('Карта знаний',wrap(nums().map(i=>btn('map:'+i,i,i===n?'solid':'')).join(''))+
   (b.length?'<h3>Сначала полезно знать</h3>'+topics(b):'')+'<h3>№ '+n+' · '+title(n)+'</h3>'+shortRule(n)+
   wrap(btn('course:'+n,'Мини-курс','solid')+btn('go:'+n+':theory','Теория')+btn('go:'+n,'Решать'))+(peers.length?'<h3>Связанные темы</h3>'+topics(peers):'')+(a.length?'<h3>Пригодится дальше</h3>'+topics(a):''))
 });
 pageFn('courses',()=>{
  show('Мини-курсы','<div class="axCols">'+nums().map(n=>{
   const r=doc(key(n)),[passed,count]=A.unitProgress?.(n,r)||[Object.values(r).filter(x=>x.ok).length,steps(n).length];
   return '<div class="axItem">'+btn('course:'+n,'№ '+n+' · '+title(n))+note('Пройдено '+passed+' из '+count)+'</div>'
  }).join('')+'</div>'+btn('map','Карта знаний'),true)
 });
 pageFn('course',v=>{
  const n=+v,p=doc(key(n)),weak=before(n).filter(x=>stats(x).level<2),list=steps(n);
  show('№ '+n+' · '+title(n),wrap(btn('map:'+n,'Связи тем')+btn('go:'+n+':theory','Теория')+btn('material:'+n,'Материалы'))+
   (stats(n).errors>=2&&weak.length?note('Проверь базовые темы')+topics(weak):'')+
   (A.units?.[n]?A.unitPlan(n,p,list.slice(0,-1).map((l,i)=>btn('lesson:'+n+':'+i,l+(p[i]?.ok?' ✓':''))).join('')):list.map((l,i)=>btn('lesson:'+n+':'+i,(i+1)+'. '+l+(p[i]?.ok?' ✓':p[i]?.done?' · вернуться к правилу':''),i===list.findIndex((x,k)=>!p[k]?.ok)?'solid':'')).join(''))+
   wrap((A.russianTools?.(n)||'')+btn('errors:'+n,'Разбор ошибок')+btn('resetCourse:'+n,'Начать заново')+(ru&&[13,14,15].includes(n)?btn('contrast:'+n,'Сравнить написания'):'')))
 });
 H.resetCourse=n=>{if(confirm('Сбросить прохождение этого курса? История ответов сохранится.')){put(key(n),{});A.clearUnits?.(n);A.rerun()}};
 pageFn('contrast',(v='15')=>{
  if(!ru)return;
  const n=[13,14,15].includes(+v)?+v:15,mode=n===15?'doubleN':String(n);
  const pairs=A.spellingPairs(n),key='contrast.ru.'+n,s=doc(key);
  const options=n===15?['Н','НН']:n===14?['Слитно','Раздельно','Через дефис']:['Слитно','Раздельно'];
  if(!pairs.length)return show('Сравнить написания',note('Пока нет пар для сравнения.'));
  if(!pairs[s.pos]||s.ids?.length!==2||!s.ids.every(id=>pairs[s.pos].flat().includes(id))){
   const mastered=new Set(s.mastered||[]);
   const indexes=shuffle(pairs.map((_,i)=>i)).filter(i=>pairs.length===1||i!==s.last);
   s.pos=indexes.find(i=>!mastered.has(i))??indexes[0];
   s.ids=shuffle(pairs[s.pos]).slice(0,2).map(group=>shuffle(group)[0]);
   s.order=s.ids.map(()=>shuffle(options));s.answers=[];s.checked=false;put(key,s)
  }
  const caption=wrap([13,14,15].map(i=>btn('contrast:'+i,'№ '+i,i===n?'solid':'')).join(''))+
   note('Освоено пар · '+(s.mastered||[]).length+' из '+pairs.length+' · Выбери написание для каждого примера.');
  const tasks=s.ids.map((id,i)=>{
   const d=dataFor(id);
   const question=d.q.split('\n').at(-1);
   const choices=s.order[i].map((answer,j)=>'<label class="axPairChoice"><input type="radio" name="case'+i+'" value="'+j+'" required '+(s.answers[i]===answer?'checked ':'')+(s.checked?'disabled':'')+'>'+e(answer)+'</label>').join('');
   return '<fieldset class="axPair"><legend>'+e(question)+'</legend>'+wrap(choices)+
    (s.checked?'<strong>'+(matches(n,s.answers[i],d.key)?'Верно':'Ошибка · '+e(d.key))+'</strong>'+note(d.why):'')+'</fieldset>'
  }).join('');
  show('Сравнить написания',caption+'<form class="axStack" id="axPair">'+tasks+
   (s.checked?wrap(btn('nextPair','Следующая пара','solid')+btn('course:'+n,'Повторить правило')):'<button class="axBtn solid" type="submit">Проверить оба ответа</button>')+'</form>');
  const form=$('#axPair');
  form.onchange=()=>{s.answers=s.order.map((list,i)=>list[form.elements['case'+i].value]);put(key,s)};
  form.onsubmit=ev=>{
   ev.preventDefault();if(s.checked||!form.reportValidity())return;
   form.onchange();
   let correct=true;
   s.ids.forEach((id,i)=>{
    const ok=matches(n,s.answers[i],dataFor(id).key);
    if(!ok)correct=false;
    recordFollowup(mode,String(id),ok,missedFor(mode).includes(String(id)),false);
    logResult(id,ok,false,'letters',s.answers[i])
   });
   s.mastered=toggle(s.mastered||[],s.pos,correct);
   s.checked=true;put(key,s);persist();A.rerun()
  };
  H.nextPair=()=>{put(key,{last:s.pos,mastered:s.mastered});A.rerun()}
 });
 function pickId(n,i){
  const recent=new Set(A.events.filter(x=>x.s===sub).slice(-25).map(x=>x.id));
  const data=shuffle(pool(n)).sort((a,b)=>item(a).size-item(b).size);
  const free=data.filter(id=>!recent.has(id)),ids=free.length?free:data;
  const third=Math.ceil(ids.length/3);
  if(i===1&&ru){const basis=allIds(n).filter(id=>foundationIds.has(id));if(basis.length)return shuffle(basis)[0]}
  return i===1?ids[0]:i===4?ids[Math.max(0,ids.length-third)]:shuffle(ids)[0]
 }
 pageFn('lesson',(v,index)=>{
  const n=+v,i=+index,list=steps(n),p=doc(key(n)),special=ru&&n===15&&nn[i];
  const last=i===list.length-1,prior=p[i]||{};
  if(!prior.set){
   const start=prior.id||(special?'nn-'+i:pickId(n,i));
   const base=!special&&item(start);
   const amount=special||base.manual?1:last?4:i===0?2:3;
   const others=amount===1?[]:shuffle(pool(n).filter(x=>x!==start));
   const used=new Set(A.events.filter(x=>x.s===sub).slice(-30).map(a=>a.id));
   const related=x=>item(x).rule===base.rule;
   const ordered=[start,...others.sort((a,b)=>Number(used.has(a))-Number(used.has(b))||(i===2?Number(related(b))-Number(related(a)):i===5?Number(related(a))-Number(related(b)):0))];
   const set=(ru&&[13,14,15].includes(n)&&!special?A.distinctForms(ordered):ordered).slice(0,amount);
   p[i]={set,pos:0,results:[],...prior};put(key(n),p)
  }
  const lesson=p[i],id=lesson.set[lesson.pos],t=!special&&item(id);
  if(last)return control(n,i,lesson);
  const model=i!==0&&!special&&pool(n).find(x=>!lesson.set.includes(x)&&(ru?dataFor(x).why:ids.get(x)[5]));
  const explain=shortRule(n),manual=t?.manual;
  const example=model?'<details><summary>Разобранный пример</summary>'+item(model).q()+item(model).why()+'</details>':'';
  const task=special?'<p>'+e(special[1])+'</p>'+wrap(shuffle(special.slice(2,4)).map((v,j)=>btn('chooseNN:'+j,v)).join('')):t.q();
  const objective=['Проверь, что уже умеешь без подсказок.','Воспроизведи ход решения из примера.','Найди признак правила и примени его в каждом случае.','Сверь решение с объяснением.','Реши более объёмные условия и проверь ограничения.','Выбери способ решения самостоятельно.'];
  show('№ '+n+' · '+list[i],note('Шаг '+(lesson.pos+1)+' из '+lesson.set.length+' · '+(special?special[0]:t.rule))+(special?'':note(objective[i]))+note('Цель — '+(special?special[0].toLowerCase():'научиться применять правило по теме «'+title(n)+'»'))+
   (i===0?'':explain+example)+task+(!special?'<form id="lessonAnswer" class="axStack">'+(manual?'<textarea id="lessonRaw" required></textarea>':input('lessonRaw','','text','required placeholder="Ответ"'))+A.confidence()+'<button class="axBtn solid">'+(manual?'Сравнить с образцом':'Проверить')+'</button></form>':'')+'<div id="axLessonResult" aria-live="polite"></div>');
  const previousTask=A.task?.course?A.task.previousTask:A.task;A.task={id,n,seconds:0,course:true,previousTask};const start=A.learningSeconds;
  let done=false;
  function complete(ok,raw){
   if(done)return;done=true;
   if(A.task?.id===id)A.task.seconds=A.learningSeconds-start;
   if(special)A.record(id,ok,raw,'course',n,{prompt:special[1],key:special[2]});else A.mark(id,ok,raw,'course');
   A.task=previousTask;
   lesson.results[lesson.pos]=ok;
   const end=lesson.pos+1===lesson.set.length;
   const solved=lesson.results.filter(Boolean).length;
   lesson.done=end;lesson.ok=end&&solved===lesson.set.length;put(key(n),p);
   H.continueLesson=()=>{lesson.pos++;put(key(n),p);A.rerun()};
   $('#axLessonResult').innerHTML='<h3>'+(ok?'Верно':'Вернись к правилу')+'</h3>'+(special?note(special[4]):note('Ответ — '+(t.key||'по образцу'))+t.why())+(!ok?explain:'')+note('Верно '+solved+' из '+lesson.results.length+(end&&!lesson.ok?' · Повтори правило и реши ошибки.':''))+wrap((!end?btn('continueLesson','Следующее задание','solid'):!i&&!special?btn('studyUnit:'+n+':0','К первому уроку','solid'):lesson.ok?btn('lesson:'+n+':'+(i+1),'Дальше','solid'):'')+btn('retryLesson','Заново')+(!ok&&!special?btn('retryPart','Повторить этот шаг'):'')+btn('course:'+n,'К урокам'));$('#axLessonResult').scrollIntoView({block:'nearest'})
  }
  H.retryPart=()=>{lesson.results.length=lesson.pos;lesson.done=false;lesson.ok=false;put(key(n),p);A.rerun()};
  H.retryLesson=()=>{delete p[i];put(key(n),p);A.rerun()};
  if(special)H.chooseNN=j=>{const raw=$('[data-ax="chooseNN:'+j+'"]').textContent;complete(raw===special[2],raw)};
  else $('#lessonAnswer').onsubmit=ev=>{
   ev.preventDefault();const raw=$('#lessonRaw').value.trim();if(!raw||done)return;
   if(!manual)return complete(A.check(id,raw),raw);
   $('#axLessonResult').innerHTML=t.why()+wrap(btn('gradeLesson:1','Решено верно')+btn('gradeLesson:0','Есть ошибка'));H.gradeLesson=k=>complete(+k===1,raw)
  }
 });
 function control(n,i,s){
  const save=()=>{s.updated=Date.now();put(key(n),{...doc(key(n)),[i]:s})};
  const caption='№ '+n+' · Итоговая контрольная',manual=item(s.set[0]).manual;
  const home=btn('course:'+n,'К урокам');
  s.answers??={};s.results??=[];s.seconds??={};
  if(s.done){
   const solved=s.results.filter(Boolean).length;
   show(caption,'<h3>Верно '+solved+' из '+s.set.length+(manual?' · самооценка':'')+'</h3>'+
    note(s.ok?'Контрольная пройдена.':'Разбери ошибки перед новой попыткой.')+
    wrap(home+btn('freshControl','Новая попытка')+btn('errors:'+n,'К ошибкам'))+
    s.set.map((id,j)=>{
     const t=item(id);
     return '<details class="axItem" '+(s.results[j]?'':'open')+'><summary>'+(j+1)+'. '+e(t.rule)+(s.results[j]?' ✓':' · повторить')+'</summary>'+t.q()+
      note('Твой ответ — '+(s.answers[j]||'нет записи'))+note('Ответ — '+(t.key||'смотри разбор'))+t.why()+'</details>'
    }).join(''),true);
   H.freshControl=()=>{const p=doc(key(n));delete p[i];put(key(n),p);A.rerun()};
   return
  }
  const j=s.pos,t=item(s.set[j]),current=s.answers[j]||'';
  let tick=A.learningSeconds;
  const time=()=>{s.seconds[j]=(s.seconds[j]||0)+A.learningSeconds-tick;tick=A.learningSeconds};
  // Earlier versions graded one question at a time. Keep those results.
  const locked=j=>typeof s.results[j]==='boolean';
  const blank=()=>s.set.findIndex((_,k)=>!locked(k)&&!s.answers[k]?.trim());
  const form=manual?'<textarea id="lessonRaw" aria-label="Твоё решение" required>'+e(current)+'</textarea>':input('lessonRaw',current,'text','aria-label="Ответ" placeholder="Ответ" required');
  show(caption,note(manual?'Запиши полное решение. Затем сравни с образцом и оцени ответ.':'Задание '+(j+1)+' из '+s.set.length+' · Разбор после сдачи всей работы.')+
   (manual?'':wrap(s.set.map((id,k)=>locked(k)?note((k+1)+' ✓'):btn('controlJump:'+k,(k+1)+(s.answers[k]?.trim()?' •':''),k===j?'solid':'')).join('')))+
   t.q()+'<form id="lessonAnswer" class="axStack">'+form+'<button type="submit" class="axBtn solid" id="controlSubmit"></button></form><div id="axLessonResult" aria-live="polite"></div>'+wrap(home),true);
  const raw=$('#lessonRaw'),button=$('#controlSubmit');
  const update=()=>{button.textContent=manual?'Сверить с образцом':blank()<0?'Сдать работу':'К следующему заданию'};
  raw.oninput=()=>{time();s.answers[j]=raw.value;save();update()};update();
  H.controlJump=k=>{if(s.set[+k]!=null&&!locked(+k)){time();s.pos=+k;save();A.rerun()}};
  function submit(self){
   if(s.done)return;
   for(const [k,id] of s.set.entries()){
    if(locked(k))continue;
    const value=s.answers[k].trim(),ok=manual?self:A.check(id,value);
    const previous=A.task;
    A.task={id,n,course:true,seconds:s.seconds[k]||0};
    try{A.mark(id,ok,value,'course');s.results[k]=ok}finally{A.task=previous}
   }
   s.done=true;s.ok=s.results.every(Boolean);save();A.rerun()
  }
  $('#lessonAnswer').onsubmit=ev=>{
   ev.preventDefault();raw.oninput();
   if(!raw.value.trim()){raw.focus();return}
   if(blank()>=0)return H.controlJump(blank());
   if(!manual)return submit();
   button.disabled=true;raw.readOnly=true;
   $('#axLessonResult').innerHTML=t.why()+note('Сверь обоснование, вычисления и ответ с образцом. Самооценка не равна экспертной проверке.')+
    wrap(btn('controlRate:1','Решено верно','solid')+btn('controlRate:0','Есть ошибки'));
   H.controlRate=x=>submit(x==='1');$('#axLessonResult').scrollIntoView({block:'start'})
  }
 }
 A.prerequisites=before;A.courseSteps=steps;
})(School);
