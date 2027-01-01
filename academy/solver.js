'use strict';
((A)=>{
 const {$,all,ru,sub,doc,put,events,safe:e,btn,wrap,note,handlers:H,pageFn,show,hide,topic,item,day}=A;
 const pref=()=>doc('solver'),root=()=>ru?panel:dlg;
 const tools=()=>$('#axWork');
 let touched=Date.now(),markListeners;
 A.learningSeconds=0;
 for(const type of ['input','pointerdown','keydown','scroll'])window.addEventListener(type,()=>touched=Date.now(),{capture:true,passive:true});
 function showTime(ctx){
  const timer=tools()?.querySelector('#axTime');
  if(!timer||!ctx||ctx!==A.task)return;
  const s=ctx.answered?ctx.resultSeconds:ctx.seconds;
  timer.textContent=pref().timer&&Number.isFinite(s)?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):''
 }
 function mode(){
  const p=pref(),r=root();
  r.classList.toggle('axWide',p.mode==='wide');r.classList.toggle('axFocus',p.mode==='focus');
  r.style.setProperty('--read',(p.font||17)+'px')
 }
 function confidence(){
  return '<div class="axConfidence" role="group" aria-label="Уверенность перед ответом">'+
   Object.entries({sure:'Уверен',doubt:'Сомневаюсь',guess:'Угадал'}).map(([k,label])=>
    '<button type="button" class="axBtn plain" data-ax="conf:'+k+'" aria-pressed="false">'+label+'</button>').join('')+'</div>'
 }
 H.conf=key=>{
  const ctx=A.task;if(!ctx)return;
  ctx.conf=key===ctx.conf?'':key;
  all('.axConfidence button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ax==='conf:'+ctx.conf)))
 };
 A.confidence=confidence;
 A.mount=()=>{
  markListeners?.abort();markListeners=new AbortController();
  const r=root();r.classList.remove('axWide','axFocus','axSolving');A.task=null;
  const area=r.querySelector(ru?'.content':'.body');if(!area)return;
  const exam=ru?!!r.querySelector('#mockInput,#customAnswer'):!!r.querySelector('.examNav');
  if(exam){A.examTools?.(r);return}
  const zone=r.querySelector(ru?'#practice,#essay,#dailyForm,#focusForm':'#answerZone');
  if(!zone||!ru&&(!quiz||quiz.mode!=='practice'))return;
  const id=ru?zone.id==='dailyForm'?state.daily.plan[state.daily.pos].id:zone.id==='focusForm'?focusRun.plan[focusRun.pos].id:activeId():quiz.list[quiz.pos];
  const t=item(id);if(!t)return;
  const answered=!ru&&quiz.pos in quiz.marks;
  const ctx=A.task={id,n:t.n,seconds:0,answered,help:false,conf:''};
  const primary=ru?zone.id==='practice':true;
  r.classList.add('axSolving');mode();touched=Date.now();
  const bar=document.createElement('div');bar.id='axWork';
  bar.innerHTML='<div class="axRow">'+btn('mode','Вид','plain')+btn('scratch','Черновик','plain')+btn('notes:'+t.n+':'+id,'Заметка','plain')+btn('tutor:'+id,'Репетитор','plain')+'<small id="axTime" role="timer" aria-label="Время решения" title="Время работы над заданием"></small></div>'+
   '<details id="axExtras"><summary>Инструменты</summary>'+wrap(btn('mark','Выделить текст')+btn('clearMarker','Снять выделения')+(sub==='math'?btn('algebra','Проверить преобразование'):'')+btn('reportIssue','Сообщить об ошибке')+btn('similar:'+t.n+':'+id,'Решить похожее')+btn('go:'+t.n+':theory','Теория'))+'</details>';
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Инструменты задания');bar.setAttribute('aria-keyshortcuts','Alt+F');
  bar.querySelector('[data-ax^="notes:"]').setAttribute('aria-keyshortcuts','Alt+N');
  bar.querySelector('[data-ax="mark"]').setAttribute('aria-keyshortcuts','Alt+M');
  area.prepend(bar);marker(area,id);showTime(ctx);draftFlag();
  // Math and physics already supply a skip control for unfinished practice sets.
  const canSkip=ru&&primary&&Number(area.querySelector('.axSource')?.dataset.size)>1;
  if(!answered&&!t.manual){
   const acts=document.createElement('div');acts.className='axAssist';
   acts.innerHTML=wrap(btn('hint:1','Подсказка')+(canSkip?btn('skip','Пропустить','plain'):'')+(primary&&ru?btn('unknown','Не знаю','plain'):''))+confidence();
   acts.querySelector('[data-ax="hint:1"]').setAttribute('aria-keyshortcuts','Alt+H');
   zone.before(acts);
   zone.classList.add('axDock')
  }
  if(answered){
   const pos=quiz.pos,uid=quiz.answerUids?.[pos],raw=String(quiz.inputs[pos]??'').slice(0,2048),ok=quiz.marks[pos];
   // Older drafts have no event ID. Never attach another session's different answer.
   const event=events.find(a=>a.s===sub&&a.id===id&&a.ok===ok&&
    (uid?a.uid===uid:a.source==='practice'&&a.t>=quiz.start&&a.raw===raw));
   after(ctx,event||{ok,raw})
  }
  if(ru&&t.n===27)A.essay?.();
  if(!ru&&r.querySelector('.hint')&&!answered){
   const step=r.querySelector('.axAssist [data-ax="hint:1"]');
   if(step)step.textContent='С чего начать';
  }
  const detail=r.querySelector('.hint');if(detail)detail.addEventListener('toggle',()=>{if(detail.open)ctx.help=true});
 };
 function after(ctx,a){
  if(!a||!tools()||ctx!==A.task)return;
  ctx.attempt=a;
  ctx.resultSeconds=a.seconds;showTime(ctx);
  root().querySelector('.axAssist')?.remove();
  root().querySelector('.axDock')?.classList.remove('axDock');
  const target=root().querySelector(ru?'#result':'#answerZone');if(!target)return;
  target.querySelector('.axAfter')?.remove();
  const mistake=!a.ok&&!!a.uid;
  const msg=a.ok?(a.guess?'Ответ угадан. Проверь себя на похожем задании.':a.conf==='doubt'||a.help?'Закрепи правило самостоятельно.':''):(a.conf==='sure'?'Возможное заблуждение. Сравни свой ход с разбором.':a.conf==='doubt'?'Начни с повторения правила.':'');
  const explanation=btn('hint:4','Объяснить решение'),rule=btn('hint:2',(ru?'Правило':'Формулы')+' · № '+ctx.n);
  const similar=btn('similar:'+ctx.n+':'+ctx.id,'Похожее');
  const recommended=a.ok&&(a.guess||a.conf==='doubt'||a.help)?similar+explanation+rule:
   !a.ok&&a.conf==='doubt'?rule+explanation+similar:explanation+rule+similar;
  const links=recommended+(mistake?btn('detail:'+a.uid,'Причина ошибки'):'');
  target.insertAdjacentHTML('beforeend','<div class="axAfter">'+(msg?note(msg):'')+
   (mistake?'<p class="axNote axReason" hidden></p>':'')+(ru?note('Твой ответ — '+(a.raw||'без ответа')):'')+wrap(links)+'</div>');
  A.refreshReason()
 }
 A.refreshReason=()=>{
  const line=root().querySelector('.axAfter .axReason'),ctx=A.task;
  if(!line||!ctx?.attempt||ctx.attempt.ok)return;
  const reason=doc('reasons')[sub+':'+ctx.id]||(ctx.attempt.guess?'Угадал':'');
  line.hidden=!reason||reason==='Не указана';
  line.textContent=line.hidden?'':'Причина ошибки · '+reason
 };
 A.onRecord=a=>{const ctx=A.task;if(ctx?.id===a.id&&ru)queueMicrotask(()=>after(ctx,a))};
 pageFn('mode',()=>{
  const p=pref();
  show('Вид задания',wrap(btn('view:normal','Обычный')+btn('view:wide','На весь экран')+btn('view:focus','Концентрация'))+wrap(btn('font:-1','А−')+e((p.font||17)+' пт')+btn('font:1','А+'))+btn('toggleTime',p.timer?'Скрыть таймер':'Показать таймер')+note('Alt + H — подсказка, Alt + N — заметка, Alt + M — выделить текст, Alt + F — переключить полный экран.')+note('Таймер считает время работы над заданием. Скрыть его можно без потери статистики. Экзамен доступен через «Пробники».'));
  const box=A.box();
  for(const b of box.querySelectorAll('[data-ax^="view:"]'))b.setAttribute('aria-pressed',String(b.dataset.ax==='view:'+(p.mode||'normal')))
 });
 H.view=modeName=>{put('solver',{...pref(),mode:modeName});mode();hide()};
 H.font=k=>{put('solver',{...pref(),font:Math.min(26,Math.max(14,(pref().font||17)+Number(k)))});mode();H.mode()};
 H.toggleTime=()=>{put('solver',{...pref(),timer:!pref().timer});showTime(A.task);hide()};
 H.skip=()=>{
  if(!ru||!A.task||A.task.answered)return;
  const {n,id}=A.task,list=practiceGroups(n).find(g=>g.ids.includes(id))?.ids;
  if(!list||list.length<2)return;
  const index=list.indexOf(id),others=list.slice(index+1).concat(list.slice(0,index));
  const seen=covered(),next=others.find(j=>!seen.has(j))??others[0];
  openTask(n,'practice',versionOf(next))
 };
 H.unknown=()=>{if(!ru)return act('giveup');$('#answer').value='';score(false)};
 const hintText=(t,level)=>{
  if(level===1)return note('Определи, что требуется найти. Тема — '+t.rule+'. Выдели в условии данные, которые относятся к ней.');
  if(level===2)return ru?note(lessons[t.n-1][1]):A.theoryOf(t.n);
  if(level===3)return ru?note(lessons[t.n-1][2]):note(A.steps?.[t.n]||'Составь выражение по формуле из подсказки. До подстановки чисел вырази искомую величину.')+A.theoryOf(t.n);
  const a=A.task.attempt;
  const theory=ru?lessons[t.n-1].slice(1,4).filter(Boolean).map(x=>'<p>'+e(x)+'</p>').join(''):A.theoryOf(t.n);
  return A.answerCard(t,a,String(a.raw??'').trim()||'без ответа')+t.why(false)+
   '<details class="axTopicReference"><summary>Теория · № '+t.n+' · '+e(A.title(t.n))+'</summary>'+theory+'</details>'
 };
 H.hint=level=>{
  const ctx=A.task;if(!ctx)return;
  const k=+level;
  if(![1,2,3,4].includes(k)||k===4&&(!ctx.answered||!ctx.attempt)||!item(ctx.id))return;
  if(!ctx.answered)ctx.help=true;
  ctx.hintLevel=k;
  A.run('taskHint')
 };
 // Returning to a previously viewed hint does not request help again.
 pageFn('taskHint',()=>{
  const ctx=A.task,k=ctx?.hintLevel;if(!k||k===4&&(!ctx.answered||!ctx.attempt))return;
  const t=item(ctx.id);if(!t)return;
  const titles=['','Направление',ru?'Правило':'Формулы по теме','Первый шаг','Разбор'];
  const previous=k>1&&k<4?btn('hint:'+(k-1),titles[k-1]):'';
  const next=k<3||k===3&&ctx.answered?btn('hint:'+(k+1),titles[k+1]):'';
  show(titles[k],note('№ '+t.n+' · '+A.title(t.n))+hintText(t,k)+
   (k===3&&!ctx.answered?note('Полный разбор откроется после попытки.'):'')+
   wrap(previous+next+btn('exit','Вернуться к задаче','solid')+(k===4?btn('saveWhy:'+t.id,'В конспект'):'')))
 });
 // Keep ranges in the source text, never in the rendered formula or answer controls.
 function marker(area,id){
  const key='marker.'+sub+'.'+id;
  const zones=[...area.querySelectorAll(ru?'.passage,.question':':scope > .math')].filter(el=>!el.parentElement.closest('.question,.passage'));
  const nodes=()=>{
   const result=[];let offset=0;
   for(const zone of zones){
    const walker=document.createTreeWalker(zone,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
     const node=walker.currentNode;
     if(!node.length||node.parentElement.closest('button,input,select,textarea,script,style,.katex,svg,math'))continue;
     result.push({node,start:offset,end:offset+node.length});offset+=node.length
    }
   }
   return result
  };
  const source=nodes().map(x=>x.node.data).join('');
  let marks=doc(key,[]).filter(m=>m&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&m.start>=0&&m.end>m.start&&source.slice(m.start,m.end)===m.quote).sort((a,b)=>a.start-b.start);
  const repaint=()=>{
   for(const zone of zones){
    for(const mark of zone.querySelectorAll('mark[data-saved-mark]'))mark.replaceWith(mark.textContent);
    zone.normalize()
   }
   for(const {node,start,end} of nodes()){
    const relevant=marks.filter(m=>m.start<end&&m.end>start);if(!relevant.length)continue;
    const group=document.createDocumentFragment();let at=start;
    for(const m of relevant){
     const left=Math.max(at,m.start),right=Math.min(end,m.end);if(left>=right)continue;
     group.append(node.data.slice(at-start,left-start));
     const flag=document.createElement('mark');flag.dataset.savedMark='1';flag.textContent=node.data.slice(left-start,right-start);
     flag.title='Снять выделение';flag.tabIndex=0;flag.setAttribute('role','button');
     flag.onclick=()=>{marks=marks.filter(x=>x!==m);put(key,marks);repaint()};
     flag.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();flag.click()}};
     group.append(flag);at=right
    }
    group.append(node.data.slice(at-start));node.replaceWith(group)
   }
  };
  repaint();
  let saved;
  function capture(){
   const s=getSelection();if(!s?.rangeCount||s.isCollapsed)return;
   const r=s.getRangeAt(0);if(!area.contains(r.startContainer)||!area.contains(r.endContainer))return;
   const parts=nodes().filter(x=>r.intersectsNode(x.node));
   if(!parts.length)return;
   const first=parts[0],last=parts.at(-1);
   const left=first.start+(r.startContainer===first.node?r.startOffset:0);
   const right=last.start+(r.endContainer===last.node?r.endOffset:last.node.length);
   if(right>left&&source.slice(left,right).trim())saved=[left,right]
  }
  area.addEventListener('pointerup',capture,{signal:markListeners.signal});
  area.addEventListener('keyup',capture,{signal:markListeners.signal});
  document.addEventListener('selectionchange',capture,{signal:markListeners.signal});
  H.mark=()=>{
   capture();
   if(!saved)return show('Маркер',note('Выдели текст условия и нажми Alt + M или выбери «Выделить текст» в инструментах. Формулы и изображения пропускаются. Нажми на подсветку, чтобы убрать её.')+btn('exit','К заданию','solid'));
   let [start,end]=saved;
   marks=marks.filter(m=>{
    if(m.end<start||m.start>end)return true;
    start=Math.min(start,m.start);end=Math.max(end,m.end);return false
   });
   marks.push({start,end,quote:source.slice(start,end)});marks.sort((a,b)=>a.start-b.start);
   getSelection().removeAllRanges();saved=null;put(key,marks);repaint()
  };
  H.clearMarker=()=>{marks=[];saved=null;put(key,[]);repaint()}
 }
 // Scratch work and issue reports share storage but remain separate for every task.
 const pendingDrafts=new Map();
 function warnDrafts(ev){ev.preventDefault();ev.returnValue=true}
 function draftFlag(){
  const bar=tools(),task=A.task;
  if(!bar||!task)return;
  const key='draft:'+sub+':'+task.id,report='report:'+sub+':'+task.id;
  const scratch=bar.querySelector('[data-ax="scratch"]');
  const written=!!String(A.docs.get(key)?.text??'').trim();
  scratch.toggleAttribute('data-written',written);
  scratch.title=written?'Открыть записи к заданию':'Открыть черновик';
  const failed=pendingDrafts.get(key)?.failed?'Черновик':pendingDrafts.get(report)?.failed?'Сообщение об ошибке':'';
  let warning=bar.querySelector('.axUnsavedDraft');
  if(!failed){warning?.remove();return}
  if(!warning){
   warning=document.createElement('div');warning.className='axUnsavedDraft';warning.setAttribute('role','alert');bar.append(warning)
  }
  const path=pendingDrafts.get(key)?.failed?'scratch':'reportIssue';
  warning.innerHTML=failed+' пока только в этой вкладке. '+btn(path,'Открыть и сохранить')
 }
 const draftStatus=()=>'<div class="axRow"><span class="axNote" role="status" id="axDraftStatus"></span><button type="button" class="axBtn" id="axDraftRetry" hidden>Сохранить ещё раз</button></div>';
 function bindDraft(area,record){
  const {id}=record,task=A.task;
  const status=$('#axDraftStatus'),retry=$('#axDraftRetry');
  const positions=task.draftPositions??={};
  const savePosition=()=>{
   if(!area.isConnected)return;
   positions[id]={start:area.selectionStart,end:area.selectionEnd,top:area.scrollTop}
  };
  const previous=positions[id];
  if(previous){
   area.setSelectionRange(previous.start,previous.end);
   area.scrollTop=previous.top
  }
  for(const key of ['select','blur','scroll','keyup','pointerup'])area.addEventListener(key,savePosition);
  function refresh(){
   const pending=pendingDrafts.get(id);
   const text=pending?.failed?'Черновик пока только в этой вкладке. Проверь свободное место.':
    pending?'Сохраняем…':A.docs.has(id)?'Черновик сохранён на устройстве':'Черновик сохранится на этом устройстве';
   if(status.textContent!==text)status.textContent=text;
   retry.hidden=!pending?.failed
  }
  async function save(){
   const row={...record,text:area.value};
   const job={refresh};
   pendingDrafts.set(id,job);
   window.addEventListener('beforeunload',warnDrafts);
   if(!retry.hidden)refresh();
   const timer=setTimeout(()=>{if(pendingDrafts.get(id)===job)job.refresh()},500);
   const saved=await A.file(row,{silent:true});
   clearTimeout(timer);
   if(pendingDrafts.get(id)!==job)return;
   if(saved)pendingDrafts.delete(id);else pendingDrafts.set(id,{failed:true});
   if(!pendingDrafts.size)window.removeEventListener('beforeunload',warnDrafts);
   job.refresh();draftFlag()
  }
  const pending=pendingDrafts.get(id);
  if(pending&&!pending.failed)pending.refresh=refresh;
  refresh();
  area.oninput=()=>{savePosition();save();draftFlag()};
  retry.onclick=()=>{area.focus({preventScroll:true});save()}
 }
 pageFn('scratch',()=>{
  const id='draft:'+sub+':'+A.task.id;
  show('Черновик',note(A.names[sub]+' · № '+A.task.n+' · '+A.title(A.task.n))+
   '<textarea id="axPaper" aria-label="Промежуточные вычисления" rows="10" placeholder="Промежуточные вычисления…">'+e(A.docs.get(id)?.text)+'</textarea>'+draftStatus()+
   wrap(btn('exit','К задаче','solid')+btn('tools','Справочник')+btn('savePaper','Скачать TXT')));
  const area=$('#axPaper');
  bindDraft(area,{id,type:'scratch',s:sub});
  H.savePaper=()=>A.download('slovo-draft-'+sub+'-'+A.task.id+'.txt',area.value,'text/plain')
 });
 pageFn('reportIssue',()=>{
  const {id,n}=A.task,key='report:'+sub+':'+id;
  const heading=A.names[sub]+' · № '+n+' · ID '+id+'\n'+item(id).rule+'\n';
  show('Сообщить об ошибке',note('Опиши проблему. Скопируй текст или скачай его для отправки автору сайта.')+
   '<textarea id="axReport" aria-label="Описание ошибки">'+e(A.docs.get(key)?.text??heading)+'</textarea>'+draftStatus()+
   wrap(btn('copyIssue','Скопировать','solid')+btn('downloadIssue','Скачать TXT')+btn('exit','К заданию','plain'))+'<div id="axIssueStatus" role="status"></div>');
  const report=$('#axReport'),msg=$('#axIssueStatus');
  bindDraft(report,{id:key,type:'issue',s:sub,n,task:id});
  H.copyIssue=async()=>{
   try{await navigator.clipboard.writeText(report.value);msg.textContent='Скопировано'}
   catch{report.focus();report.select();msg.textContent='Текст выделен. Нажми «Копировать» или Ctrl + C.'}
  };
  H.downloadIssue=()=>A.download('slovo-report-'+sub+'-'+id+'.txt',report.value,'text/plain')
 });
 document.addEventListener('keydown',ev=>{
  if(!ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.getModifierState('AltGraph')||
    ev.defaultPrevented||ev.repeat||ev.isComposing||ev.keyCode===229)return;
  if(!A.task||!tools()||!root().open||A.box()?.open)return;
  const dialog=ev.target.closest?.('dialog');if(dialog&&dialog!==root())return;
  const k=({KeyH:'hint:1',KeyN:'notes:'+A.task.n+':'+A.task.id,KeyF:'view:'+(pref().mode==='wide'?'normal':'wide'),KeyM:'mark'})[ev.code];
  if(k){ev.preventDefault();A.run(k)}
 });
 setInterval(()=>{
  const active=!document.hidden&&Date.now()-touched<120000;
  if(A.box?.()?.open){
   if(active&&($('#unitWork')||$('#lessonAnswer')||$('#batchWork')||$('[data-drill-work]')))A.learningSeconds++;
   return
  }
  if(!root().open)return;
  A.examTick?.(active);if(!active)return;
  if(A.task&&tools()&&!A.task.answered){
   A.task.seconds++;showTime(A.task)
  }
 },1000);
})(School);
