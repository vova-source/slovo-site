'use strict';
((A)=>{
 const {sub,ru,nums,pool,topic,title,item,stats,events,day,doc,put,$,show,hide,btn,handlers:H,pageFn,note,select,field,input,wrap,launch,safe:e}=A;
 const byPriority=()=>nums().map(n=>stats(n)).sort((a,b)=>b.priority-a.priority);
 function selectIds(n,skip,mode){
  const prev=skip?item(skip):null,recent=new Set(events.filter(a=>a.s===sub).slice(-40).map(a=>a.id));
  let list=shuffle(pool(n)).filter(x=>x!==skip);
  if(mode==='rule'&&prev)list=list.filter(id=>item(id).rule===prev.rule);
  if(mode==='bad')list=list.filter(x=>A.cards.has(sub+':'+x));
  if(mode==='new')list=list.filter(x=>!state.done.includes(x)&&!events.some(a=>a.s===sub&&a.id===x));
  if(['easy','hard'].includes(mode)){
   const sorted=list.sort((a,b)=>item(a).size-item(b).size);
   const len=Math.max(1,Math.ceil(sorted.length/3));list=mode==='easy'?sorted.slice(0,len):sorted.slice(-len)
  }
  return list.sort((a,b)=>Number(recent.has(a))-Number(recent.has(b))||Number(state.done.includes(a))-Number(state.done.includes(b)))
 }
 pageFn('similar',(value,skip)=>{
  const n=+value;
  show('Подборка · № '+n,field('Что отработать',select('axMatch',[['like','Та же тема'],['easy','Проще'],['hard','Сложнее'],['rule','То же правило или подтема'],['bad','Задания с ошибками'],['mix','Смешанная тренировка']]))+
   field('Сколько заданий',select('axHowMany',[1,3,5,10]))+note('Сначала показываем задачи, которые давно не встречались. Если банк не указывает уровень, ориентир сложности — длина условия.')+btn('pickSimilar','Начать','solid')+'<p id="axEmpty"></p>')
  H.pickSimilar=()=>{
   const mode=$('#axMatch').value,size=+$('#axHowMany').value;
   const list=mode==='mix'?shuffle(nums().filter(i=>!ru||i!==27)).map(i=>selectIds(i,+skip,'like')[0]).filter(Boolean):selectIds(n,+skip,mode);
   if(!list.length)return $('#axEmpty').textContent='Нет других задач по этому фильтру.';
   launch(list.slice(0,size),'Закрепление № '+n)
  }
 });
 pageFn('exams',()=>{
  const draft=ru?state.mock&&!state.mock.finished:state.draft;
  show('Пробники',wrap((draft?btn('resumeExam','Продолжить пробник','solid'):'')+btn('test:full','Полный пробник','solid')+btn('test:custom','Свой вариант')+btn('test:short','Сокращённый')+btn('test:weak','Слабые темы')+btn('test:bad','Из ошибок')+btn('test:new','Нерешённые')+btn('forecast','Мои результаты'))+note('Подсказки и промежуточная проверка в экзамене отключены.')+'<p id="testWarning"></p>')
 });
 H.resumeExam=()=>{hide();ru?mockTask(state.mock.pos):act('continueExam')};
 H.test=mode=>{
  if(mode==='full'){hide();return ru?mockMenu():examMenu()}
  if(mode==='custom'){hide();return ru?variantBuilder():build('build')}
  let list=mode==='weak'?byPriority().filter(x=>x.count&&x.level<4).map(x=>x.n).slice(0,8):mode==='short'?shuffle(nums()).slice(0,6):nums();
  const picked=list.filter(n=>!ru||n!==27).map(n=>selectIds(n,null,mode)[0]).filter(Boolean).sort((a,b)=>topic(a)-topic(b));
  if(!picked.length)return $('#testWarning').textContent='В этой подборке пока нет заданий. Начни с обычной практики.';
  if((ru?state.customExam&&!state.customExam.finished:state.draft)&&!confirm('Заменить незавершённый вариант?'))return;
  hide();
  if(ru){state.customExam={items:picked.map(id=>({id,raw:''})),pos:0};customTask(0)}
  else begin(picked.map(id=>ids.get(id)),'Подборка · '+picked.length,'exam')
 };
 A.examTools=r=>{
  const custom=ru&&!!$('#customAnswer'),p=ru?(custom?state.customExam:state.mock):quiz,pos=p.pos;
  if(!p)return;
  p.elapsed??={};p.flags??={};
  if(ru&&!p.end){p.timed=!p.raw?.some(x=>x.trim());p.end=Date.now()+210*60000;persist()}
  const mark=p.flags[pos]||p.guesses?.[pos],arr=ru?(custom?p.items.map(x=>x.raw):p.raw):p.list.map((_,i)=>p.inputs[i]);
  const blanks=arr.map((x,i)=>!x?.trim()?i:-1).filter(i=>i>=0);
  const dest=i=>ru?(custom?customTask(i):mockTask(i)):act('jump:'+i);
  r.querySelector(ru?'.content':'.body').insertAdjacentHTML('afterbegin','<div id="axExam">'+wrap((ru?'<strong id="axCountdown"></strong>':'')+btn('flag',mark?'Снять отметку':'Сомневаюсь',mark?'solid':''))+'<details><summary>Без ответа · '+blanks.length+' / Отмечено · '+Object.keys(p.flags).length+'</summary>'+wrap(blanks.map(i=>btn('examGo:'+i,i+1)).join(''))+wrap(Object.keys(p.flags).map(i=>btn('examGo:'+i,'★ '+(+i+1))).join(''))+'</details></div>');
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
 A.paperScore=(bar,p,custom=false)=>{
  const list=custom?p.items.map((x,i)=>({n:topic(x.id),id:x.id,ok:x.ok,raw:x.raw,i})).filter(x=>x.n!==27).map(x=>({...x,earned:A.earned(x.id,x.n,x.raw,x.ok),max:A.points(sub,x.n)})):A.results(p);
  const earned=A.sum(list,x=>x.earned),max=A.sum(list,x=>x.max);
  const previous=A.mocks().at(-2);
  bar.insertAdjacentHTML('beforebegin','<details class="axMark"><summary>Краткие ответы · '+earned+' из '+max+' первичных баллов</summary>'+note('Потеряно '+(max-earned)+'. Развёрнутые ответы требуют экспертной проверки.')+(previous&&!custom?note('Предыдущая полная работа — '+previous.result):'')+
   list.map((x,i)=>note('№ '+x.n+' · '+x.earned+' из '+x.max+' · '+(p.elapsed?.[x.i??i]||0)+' с')).join('')+wrap([...new Set(list.filter(x=>!x.ok).map(x=>x.n))].map(n=>btn('course:'+n,'Разобрать № '+n)).join(''))+'</details>')
 };
})(School);
