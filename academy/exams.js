'use strict';
((A)=>{
 const {sub,ru,nums,pool,topic,title,item,stats,events,day,doc,put,$,show,hide,btn,handlers:H,pageFn,note,select,field,input,wrap,launch,safe:e}=A;
 const byPriority=()=>nums().map(n=>stats(n)).sort((a,b)=>b.priority-a.priority);
 const ruleLabels={
  6:[['Плеоназм',/плеоназм|смыслов[а-я]* избыточн/iu],['Тавтология',/тавтолог/iu],['Сочетаемость',/сочетаемост/iu]],
  8:[['Согласование',/связи между подлежащим|согласовани/iu],['Управление',/падежной формы|управлени/iu],['Деепричастный оборот',/деепричастн/iu],['Причастный оборот',/(?:^|[^а-я])причастн/iu],['Косвенная речь',/косвенной реч/iu],['Приложение',/несогласованным приложением/iu],['Однородные члены',/однородн/iu]],
  9:[['Проверяемые гласные',/проверочное слово|(?:^|[^а-я])проверяем/iu],['Словарные слова',/словарн|непроверяем/iu],['Чередование',/чередован|чередующ/iu]],
  10:[['Неизменяемые приставки',/неизменяем/iu],['ПРЕ и ПРИ',/приставк[а-я]* [«„"]?пр[ие]-/iu],['Разделительные знаки',/разделительн/iu],['И и Ы после приставок',/после (?:русск[а-я]* )?пристав/iu]],
  12:[['Спряжение',/спряжен/iu],['Исключения',/исключени/iu],['Причастия',/причаст/iu]],
  13:[['Противопоставление',/противопоставл/iu],['Отрицание',/отрицани/iu],['Зависимые слова',/зависим[а-я]* слов/iu]],
  14:[['Наречия',/наречи/iu],['Союзы',/союз/iu],['Предлоги',/предлог/iu],['Частицы',/частиц/iu]],
  15:[['Краткие формы',/кратк[а-я]* (?:форм|причаст|прилаг)/iu],['Исключения',/исключени/iu],['Отглагольные прилагательные',/отглагольн/iu],['Отымённые прилагательные',/отым[её]нн/iu]],
  17:[['Деепричастия',/дееприч/iu],['Причастные обороты',/(?:^|[^а-я])причастн/iu],['Обособленные определения',/обособленн[а-я]* определен/iu]],
  18:[['Обращения',/обращени/iu],['Вводные конструкции',/вводн/iu]],
  21:[['Тире',/тире/iu],['Двоеточие',/двоеточи/iu],['Запятая',/запят/iu]]
 };
 const meta=new Map();
 function describe(id){
  if(meta.has(id))return meta.get(id);
  const t=item(id),d=ru?dataFor(id):null,body=ru?d.q:ids.get(id)[3];
  const tags=(ruleLabels[ru?t.n:0]||[]).filter(([,pattern])=>pattern.test(d.why||'')).map(([label])=>label);
  const pieces=(body.match(/\d+[).]|[;?!]|\n\s*\n|[=≤≥√]|\\(?:frac|sqrt|sin|cos|log)|<img/gu)||[]).length;
  const info={tags:tags.length?tags:[t.rule],signature:body.replace(/<[^>]+>|\s+/g,' ').trim(),effort:Math.log2(2+pieces)+Math.log2(1+t.size/180)};
  meta.set(id,info);return info
 }
 function selectIds(n,skip,mode,rule,src){
  const history=events.filter(a=>a.s===sub),recent=new Set(history.slice(-40).map(a=>a.id)),latest=new Map(history.map(a=>[a.id,a]));
  const done=new Set(state.done),seen=new Set(skip?[describe(skip).signature]:[]);
  let list=shuffle(A.sourcePool(n,src)).filter(id=>{
   if(id===skip)return false;
   const m=describe(id);
   if(mode==='rule'&&rule&&!m.tags.includes(rule))return false;
   if(mode==='bad'&&!A.cards.get(sub+':'+id)?.bad)return false;
   if(mode==='new'&&(done.has(id)||latest.has(id)))return false;
   if(seen.has(m.signature))return false;
   seen.add(m.signature);return true
  });
  if(mode==='easy'||mode==='hard'){
   const score=id=>{
    const a=latest.get(id),m=describe(id);
    return m.effort+(a?(!a.ok?3:a.help||a.guess?1.5:-1)+Math.min(2,(a.seconds||0)/180):0)
   };
   const dir=mode==='easy'?-1:1;
   if(skip)list=list.filter(id=>(score(id)-score(skip))*dir>0);
   list.sort((a,b)=>dir*(score(b)-score(a)));
   if(!skip)list=list.slice(0,Math.ceil(list.length/3))
  }
  list.sort((a,b)=>Number(recent.has(a))-Number(recent.has(b))||Number(done.has(a))-Number(done.has(b)));
  return ru&&[13,14,15].includes(n)?A.distinctForms(list):list
 }
 A.pickPractice=selectIds;
 pageFn('similar',(value,skip)=>{
  const n=+value,prev=+skip||null,available=pool(n);
  const tags=[...new Set(available.flatMap(id=>describe(id).tags))].sort((a,b)=>a.localeCompare(b,'ru'));
  const modes=[['like','Та же тема'],['easy','Проще'],['hard','Сложнее'],['rule','Конкретное правило или подтема'],['bad','Задания с ошибками'],['mix','Смешанная тренировка']];
  const options=A.sources.filter(k=>A.sourcePool(n,k).length);
  show('Подборка · № '+n,field('Что отработать',select('axMatch',modes))+
   '<div id="axRuleWrap" hidden>'+field('Правило или подтема',select('axRule',tags,prev?describe(prev).tags[0]:tags[0]))+note(ru?'В одном задании может встретиться несколько правил. Темы определены по формулировке и разбору.':'Использованы подтемы банка.')+'</div>'+
   wrap(field('Источник',select('matchSource',options))+field('Количество',select('axHowMany',[1,3,5,10])))+
   '<div id="axEmpty" role="status"></div>'+btn('pickSimilar','Начать','solid'));
  let picked=[];
  function update(){
   const mode=$('#axMatch').value,size=+$('#axHowMany').value,rule=$('#axRule').value,src=$('#matchSource').value;
   $('#axRuleWrap').hidden=mode!=='rule';
   picked=mode==='mix'?shuffle(nums().filter(i=>!ru||i!==27)).map(i=>selectIds(i,i===n?prev:null,'like',null,src)[0]).filter(Boolean):selectIds(n,prev,mode,rule,src);
   const hint=mode==='easy'||mode==='hard'?note('Сложность внутри номера приблизительная. Учитываем прежние ответы, время, количество частей и объём условия.'):'';
   $('#axEmpty').innerHTML=hint+note(!picked.length?'Подходящих заданий нет. Измени источник или режим.':'Доступно '+picked.length+' · В тренировке '+Math.min(size,picked.length));
   $('[data-ax="pickSimilar"]').disabled=!picked.length
  }
  for(const k of ['axMatch','axRule','axHowMany','matchSource'])$('#'+k).onchange=update;
  update();
  H.pickSimilar=()=>{if(picked.length)launch(picked.slice(0,+$('#axHowMany').value),'Закрепление № '+n)}
 });
 pageFn('exams',()=>{
  const draft=ru?state.mock&&!state.mock.finished:state.draft;
  show('Пробники',wrap((draft?btn('resumeExam','Продолжить пробник','solid'):'')+btn('test:full','Полный пробник','solid')+btn('test:custom','Свой вариант')+btn('test:short','Сокращённый')+btn('test:weak','Слабые темы')+btn('test:bad','Из ошибок')+btn('test:new','Нерешённые')+btn('forecast','Мои результаты'))+note('Подсказки и промежуточная проверка в экзамене отключены.')+'<p id="testWarning"></p>')
 });
 H.resumeExam=()=>{hide();ru?mockTask(state.mock.pos):act('continueExam')};
 H.test=mode=>{
  if(mode==='full'){hide();return ru?mockMenu():examMenu()}
  if(mode==='custom'){hide();return ru?variantBuilder():build('build')}
  const eligible=nums().filter(n=>!ru||n!==27);
  const list=mode==='weak'?byPriority().filter(x=>eligible.includes(x.n)&&x.count&&x.level<4).map(x=>x.n).slice(0,8):mode==='short'?shuffle(eligible).slice(0,6):eligible;
  const picked=list.map(n=>selectIds(n,null,mode)[0]).filter(Boolean).sort((a,b)=>topic(a)-topic(b));
  if(!picked.length)return $('#testWarning').textContent='В этой подборке пока нет заданий. Начни с обычной практики.';
  if((ru?state.customExam&&!state.customExam.finished:state.draft)&&!confirm('Заменить незавершённый вариант?'))return;
  hide();
  if(ru){state.customExam={items:picked.map(id=>({id,raw:''})),pos:0};customTask(0)}
  else begin(picked.map(id=>ids.get(id)),'Подборка · '+picked.length,'exam')
 };
 A.examTools=r=>{
  const custom=ru&&!!$('#customAnswer'),p=ru?(custom?state.customExam:state.mock):quiz;
  if(!p)return;
  const pos=p.pos;
  p.elapsed??={};p.flags??={};
  if(ru&&!p.end){p.timed=!p.raw?.some(x=>x.trim());p.end=Date.now()+210*60000;persist()}
  const mark=p.flags[pos]||p.guesses?.[pos],arr=ru?(custom?p.items.map(x=>x.raw):p.raw):p.list.map((_,i)=>p.inputs[i]);
  const dest=i=>ru?(custom?customTask(i):mockTask(i)):act('jump:'+i);
  r.querySelector(ru?'.content':'.body').insertAdjacentHTML('afterbegin','<div id="axExam">'+wrap((ru?'<strong id="axCountdown"></strong>':'')+btn('flag',mark?'Снять отметку':'Сомневаюсь',mark?'solid':''))+'<details></details></div>');
  const nav=r.querySelector('#axExam details');
  const refresh=()=>{
   const blanks=arr.map((x,i)=>!x?.trim()?i:-1).filter(i=>i>=0);
   const flagged=arr.map((_,i)=>p.flags[i]||p.guesses?.[i]?i:-1).filter(i=>i>=0);
   nav.innerHTML='<summary>Без ответа · '+blanks.length+' / Отмечено · '+flagged.length+'</summary>'+wrap(blanks.map(i=>btn('examGo:'+i,i+1)).join(''))+wrap(flagged.map(i=>btn('examGo:'+i,'★ '+(i+1))).join(''))
  };
  refresh();
  let blank=!arr[pos]?.trim();
  r.querySelector('#customAnswer,#mockInput,#response')?.addEventListener('input',ev=>{
   const now=!ev.target.value.trim();
   if(now!==blank){blank=now;arr[pos]=ev.target.value;refresh()}
  });
  H.examGo=i=>dest(+i);H.flag=()=>{if(mark)delete p.flags[pos];else p.flags[pos]=true;if(p.guesses)p.guesses[pos]=!mark;dest(pos)};
  const tick=(active=true)=>{
   if(!$('#axExam')||!r.open)return;
   if(active)p.elapsed[pos]=(p.elapsed[pos]||0)+1;
   if(ru){
    const remain=Math.max(0,Math.ceil((p.end-Date.now())/1000));
    $('#axCountdown').textContent=Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0');
    if(!remain&&!p.finished){if(custom)customEnd(true);else submitExam();return}
   }
   if(active&&p.elapsed[pos]%5===0)ru?persist():save()
  };
  A.examTick=tick;
  if(ru)$('#axCountdown').textContent=Math.max(0,Math.ceil((p.end-Date.now())/60000))+' мин'
 };
 const clockText=s=>s===null?'—':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const fixes=m=>m.all.filter(x=>x.loss>0||x.flag&&x.earned!==null).sort((a,b)=>b.loss-a.loss||a.n-b.n);
 function scorecard(m,history){
  const {all,written,total,outOf,pending,stamp,score,max,full,complete}=m;
  const previous=complete&&A.mocks().filter(x=>x.stamp<stamp&&x.full===full).at(-1);
  const diff=previous?score-previous.score:0;
  const errors=fixes(m),topics=[...new Set(errors.map(x=>x.n))];
  const lines=all.map(x=>{
   const state=x.manual?(x.earned===null?'Ждёт проверки':'Проверено'):x.blank?'Пропуск':x.loss===0?'Верно':x.earned?'Частично':'Ошибка';
   return '<tr><th scope="row">'+x.n+'</th><td>'+state+(x.flag?' ★':'')+'</td><td>'+(x.earned??'—')+' / '+x.max+'</td><td>'+(x.loss??'—')+'</td><td>'+clockText(x.seconds)+'</td></tr>'
  }).join('');
  return '<div class="axStack">'+
   note((pending?'За проверенные задания':'Итого')+' · '+total+' из '+outOf+' первичных баллов · Потеряно '+(outOf-total)+(pending?' · Ждут проверки '+pending:''))+
   (previous?note('Краткие ответы · '+score+' из '+max+' · Изменение '+(diff>0?'+':'')+diff+' б. к работе за '+A.date(previous.day)+' ('+previous.score+' из '+previous.max+')'):'')+
   (topics.length?'<div class="axItem"><strong>Повторить в первую очередь</strong>'+note('Сначала номера с наибольшей потерей баллов, затем отмеченные сомнения. Нажми на номер, чтобы открыть мини-курс.')+
   wrap(topics.map(n=>btn('course:'+n,'№ '+n)).join(''))+wrap(btn('fixPaper:'+stamp,'Добавить в план','solid')+btn('plan:7','Открыть план'))+
   '<div role="status" class="axFixStatus"></div></div>':'')+
   (history&&written.length&&A.rubricLink?wrap('<strong>Самопроверка</strong>'+written.map(x=>A.rubricLink(history,x.i,true)).join('')):'')+
   (written.length?'<details><summary>Баллы от преподавателя · '+(written.length-pending)+' из '+written.length+'</summary>'+note('Внеси первичные баллы за развёрнутые ответы после проверки. Оставь пустым, если оценки пока нет.')+
   wrap(written.map(x=>field('№ '+x.n+' из '+x.max,input('axGrade'+stamp+'x'+x.i,x.earned??'','number','min="0" max="'+x.max+'" step="1" inputmode="numeric" data-written="'+x.i+'"'))).join(''))+
   btn('saveWritten:'+stamp,'Сохранить баллы')+'</details>':'')+
   '<div class="axScroll"><table class="axScores"><thead><tr><th>№</th><th>Ответ</th><th>Баллы</th><th>Потери</th><th>Мин:с</th></tr></thead><tbody>'+lines+'</tbody></table></div>'+
   note('★ — были сомнения. Прочерк означает, что данных нет.')+'</div>'
 }
 const reports=new WeakMap();
 function drawReport(root,p,custom){
  const m=A.paperData(p,custom);
  reports.set(root,{p,custom});
  root.innerHTML='<summary>'+(m.rows.length?'Краткие ответы · '+m.score+' из '+m.max+' первичных баллов':'Развёрнутые ответы')+' · Разбор</summary>'+scorecard(m,root.closest('#academy')&&p)
 }
 A.paperScore=(bar,p,custom=false)=>{
  if(!bar)return;
  const root=document.createElement('details');root.className='axMark';
  bar.before(root);drawReport(root,p,custom)
 };
 pageFn('examReview',k=>{
  const m=A.mocks().find(x=>x.stamp===+k);if(!m)return;
  show('Разбор за '+A.date(m.day),'<details class="axMark" open></details>');
  drawReport($('#academy .axMark'),m.p,false)
 });
 const onPaper=fn=>k=>{
  const root=($('#academy[open]')||document).querySelector('.axMark [data-ax$=":'+Number(k)+'"]')?.closest('.axMark');
  const current=reports.get(root);if(current)fn(root,A.paperData(current.p,current.custom),current)
 };
 H.saveWritten=onPaper((root,m,current)=>{
  const grades={};
  for(const f of root.querySelectorAll('[data-written]')){
   if(!f.reportValidity())return;
   if(f.value!=='')grades[f.dataset.written]=+f.value
  }
  const key='written.'+sub;
  if(put(key,{...doc(key),[m.stamp]:grades})){
   drawReport(root,current.p,current.custom);
   root.querySelector('summary').focus()
  }
 });
 H.fixPaper=onPaper((root,m)=>{
  const {count,existing,missed}=A.scheduleFixes(m.stamp,fixes(m));
  root.querySelector('.axFixStatus').textContent='Добавлено занятий — '+count+(existing?' · Уже в плане — '+existing:'')+(missed?' · Не хватило времени для '+missed+'. Проверь настройки плана.':'')
 });
})(School);
