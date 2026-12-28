'use strict';
((A)=>{
 const {sub,ru,doc,put,$,safe:e,btn,wrap,note,show,handlers:H,pageFn,title,input,field}=A;
 const units={},key=n=>'units.'+sub+'.'+n;
 let number;
 for(const line of A.unitsText.trim().split(/\r?\n/).filter(Boolean)){
  if(line.startsWith('#')){number=Number(line.slice(1));units[number]=[];continue}
  const [name,rule,example,...parts]=line.split('|');
  const qs=parts.map(x=>{const [prompt,key,wrong,why]=x.split('~');return {prompt,key,wrong,why}});
  units[number].push({name,blocks:[{title:name,rule,example,qs}]})
 }
 if(ru){
  units[9][0].blocks=A.rootLesson;
  A.rootPractice.forEach((b,i)=>units[9][i+1].blocks.push(b))
 }
 for(const list of Object.values(units))for(const unit of list){
  unit.tasks=unit.blocks.flatMap((block,b)=>block.qs.map(q=>({...q,b})));
 }
 const mix=list=>{
  const arr=list.slice();
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr
 };
 const make=(task,k)=>{
  const row=task.rows?mix(task.rows.map((_,i)=>i)):null;
  return {k,row,swap:Math.random()<.5}
 };
 function build(unit,only){
  const order=unit.blocks.flatMap((b,j)=>{
   const range=unit.tasks.map((t,k)=>t.b===j?k:-1).filter(k=>k>=0&&(!only||only.includes(k)));
   return (unit.blocks.length>1&&range.length>2?mix(range):range).map(k=>make(unit.tasks[k],k))
  });
  return {order,pos:0,log:[],retry:!!only}
 }
 function question(unit,r){
  const q=unit.tasks[r.k];if(!q.rows)return q;
  const key=[],rows=[],reasons=[];
  r.row.forEach((j,i)=>{
   const cells=q.rows[j],letters=cells.map(w=>w.match(/\[(.)\]/)[1]);
   if(new Set(letters).size===1)key.push(i+1);
   rows.push((i+1)+') '+cells.map(w=>w.replace(/\[.\]/,'…')).join(', '));
   reasons.push((i+1)+') '+cells.map(w=>w.replace(/\[(.)\]/,(_,x)=>x.toUpperCase())).join(', ')+' — '+letters.join(', ')+'.')
  });
  return {...q,prompt:q.prompt+'\n'+rows.join('\n'),key:key.join(''),why:reasons.join('\n')}
 }
 const normal=s=>s.replace(/−/g,'-').toLowerCase().trim().normalize('NFC').replace(/\u0301/g,'').replace(/\s+/g,' ').replace(/[.!?]$/,'');
 function grade(q,raw,proof=''){
  if(q.wrong)return raw===q.key;
  if(q.rows)return raw.replace(/[ ,;]/g,'').split('').sort().join('')===q.key;
  if(q.proof)return normal(raw)===q.key&&q.proof.includes(normal(proof));
  return q.key.split('/').some(ans=>normal(ans)===normal(raw)||(!ru&&/^-?\d+([.,]\d+)?$/.test(raw)&&Number(raw.replace(',','.'))===Number(ans.replace(',','.'))))
 }
 const solution=q=>q.proof?q.key.toUpperCase()+' · '+q.proof[0]:q.wrong?q.key:q.key.split('/').join(' или ');
 const meter=(pos,total)=>'<progress class="axLearnBar" value="'+pos+'" max="'+total+'" aria-label="Выполнено '+pos+' из '+total+'"></progress>';
 const finalIndex=n=>A.courseSteps(n).length-1;
 const doneCount=(n,data,old)=>units[n].filter((_,i)=>data[i]?.passed).length+Number(!!old[finalIndex(n)]?.ok);
 A.unitProgress=(n,old)=>units[n]&&[doneCount(n,doc(key(n)),old),units[n].length+1];
 A.clearUnits=n=>{
  put(key(n),{});
  if(doc('studyLast.'+sub).n===+n)put('studyLast.'+sub,{});
  A.dashboard()
 };
 A.resumeUnit=()=>{
  const {n,i}=doc('studyLast.'+sub),s=doc(key(n))[i];
  if(!units[n]?.[i]||!s)return;
  if(s.done)return {path:'course:'+n,label:'Курс № '+n+' · '+title(n),done:true};
  return {path:'studyUnit:'+n+':'+i,label:'№ '+n+' · '+units[n][i].name,details:'Урок '+(i+1)+' · Выполнено '+s.log.length+' из '+s.order.length}
 };
 const line=A.lessonLine=(action,num,name,desc,active,skill)=>'<button type="button" class="axBtn axLessonLine'+(active?' current':'')+'" data-ax="'+action+'"><span>'+num+'</span><span>'+e(name)+(skill?'<small class="axSkill">'+e(skill)+'</small>':'')+'<small>'+e(desc)+'</small></span><b aria-hidden="true">›</b></button>';
 A.unitPlan=(n,old,bank,skills=[])=>{
  const list=units[n],data=doc(key(n)),last=finalIndex(n),passed=doneCount(n,data,old);
  const next=list.findIndex((u,i)=>!data[i]?.passed),exam=old[last];
  return '<div>'+wrap(btn('courses','Все курсы','plain')+(!ru||n!==15?btn('lesson:'+n+':0',old[0]?.done?'Диагностика · пройдена':'Входная диагностика'):'')+note('Пройдено '+passed+' из '+(list.length+1)))+meter(passed,list.length+1)+'</div>'+
   '<div class="axLessons">'+list.map((u,i)=>{
    const s=data[i],len=u.tasks.length;
    const desc=s?.done?(s.log.every(a=>a.ok)?'Пройдено ✓':'Разобрать ошибки')+' · '+s.log.filter(a=>a.ok).length+' из '+s.log.length:
     s?'Продолжить · '+s.log.length+' из '+s.order.length:len+' '+(len===2?'упражнения':'упражнений')+(len===32?' · 5 блоков · 15–20 мин':'');
    const skill=skills.find(row=>row.i===i);
    return line('studyUnit:'+n+':'+i,i+1,u.name,desc,i===next,skill?.suggested?'Повторить · '+skill.label:skill?.label)
   }).join('')+line('lesson:'+n+':'+last,list.length+1,'Итоговая контрольная',exam?.ok?'Пройдено ✓':exam?.done?'Открыть разбор':A.item(A.pool(n)[0])?.manual?'Развёрнутый ответ · самопроверка':'Смешанные задания ЕГЭ без подсказок',next<0&&!exam?.ok)+'</div>'+
   '<details class="axStack"><summary>Практика из банка</summary>'+wrap(bank)+'</details>'
 };
 function result(n,i,u,s,save){
  const errors=s.log.map((a,j)=>a.ok?null:s.order[j]).filter(Boolean);
  const list=units[n],next=list[i+1],go=next?'studyUnit:'+n+':'+(i+1):'lesson:'+n+':'+finalIndex(n);
  const restart=only=>{const fresh=build(u,only);if(s.passed)fresh.passed=true;save(fresh);A.rerun()};
  H.unitRepeat=()=>restart();H.unitFix=()=>restart(errors.map(r=>r.k));
  show('№ '+n+' · '+u.name,'<h3>Верно '+(s.log.length-errors.length)+' из '+s.log.length+(s.retry?' за повторение':'')+'</h3>'+meter(s.log.length-errors.length,s.log.length)+
   (errors.length?note('Вернись к разбору, затем реши только те задания, в которых ошибся.')+btn('unitFix','Повторить ошибки · '+errors.length,'solid'):note('Урок пройден. '+(next?'Дальше — '+next.name.toLowerCase()+'.':'Пора проверить себя на заданиях ЕГЭ.')))+
   wrap(btn(go,next?'Следующий урок':'К контрольной',errors.length?'':'solid') +(!next&&(!ru||n!==15)?btn('lesson:'+n+':'+(finalIndex(n)-1),'Практика из банка'):'')+btn('course:'+n,'К урокам')+btn('unitRepeat','Пройти заново','plain'))+
   s.log.map((a,j)=>{const q=question(u,s.order[j]),block=u.blocks[q.b];return '<details class="axItem" '+(a.ok?'':'open')+'><summary>'+e((j+1)+'. '+block.title+(a.ok?' ✓':' · повторить'))+'</summary><p class="axLines">'+e(q.prompt)+'</p>'+note('Твой ответ — '+a.raw)+note('Ответ — '+solution(q))+'<p class="axLines">'+e(q.why)+'</p>'+(!a.ok?note(block.rule):'')+'</details>'}).join(''))
 }
 A.units=units;
 A.unitReview=a=>{
  const u=units[a.n]?.[a.unit],t=u?.tasks[a.exercise];
  if(!t)return;
  const q=question(u,{k:a.exercise,row:t.rows?.map((_,i)=>i)});
  return {prompt:q.prompt,key:solution(q),proof:!!q.proof,choices:q.wrong?[q.key,q.wrong]:null,why:q.why,check:(raw,proof)=>grade(q,raw,proof)}
 };
 pageFn('studyUnit',(v,index,single)=>{
  const n=+v,i=+index,u=units[n]?.[i];if(!u)return;
  const review=single!==undefined;
  if(review&&!u.tasks[+single])return;
  const save=next=>{
   if(review)return;
   next.updated=Date.now();
   put(key(n),{...doc(key(n)),[i]:next});
   const last=doc('studyLast.'+sub);
   if(last.n!==n||last.i!==i||last.done!==!!next.done){
    put('studyLast.'+sub,{n,i,done:!!next.done});A.dashboard()
   }
  };
  const s=review?build(u,[+single]):doc(key(n))[i]||build(u);
  if(s.done)return result(n,i,u,s,save);
  save(s);
  const j=s.pos,r=s.order[j],q=question(u,r),b=u.blocks[q.b],started=A.learningSeconds;
  const step='Урок '+(i+1)+' · '+(s.retry?'Повторение · ':'')+'Задание '+(j+1)+' из '+s.order.length;
  const first=!j||u.tasks[s.order[j-1].k].b!==q.b;
  const rule='<details class="axRule" '+(first&&!s.retry?'open':'')+'><summary>'+(u.blocks.length>1?(q.b+1)+' из '+u.blocks.length+' · ':'')+e(b.title)+'</summary><p>'+e(b.rule)+'</p><p><strong>Пример</strong> · '+e(b.example)+'</p></details>';
  const answer=q.wrong?wrap([q.key,q.wrong].map((_,k,arr)=>btn('unitPick:'+k,arr[r.swap?1-k:k])).join('')):
   '<form id="unitForm" class="axStack">'+wrap(field(q.proof?'Буква':q.rows?'Номера рядов':'Ответ',input('unitRaw',s.draft?.[0]||'','text','required autocomplete="off" maxlength="'+(q.proof?1:140)+'"'+(q.rows?' inputmode="numeric"':'')))+
    (q.proof?field('Проверочное слово',input('unitProof',s.draft?.[1]||'','text','required autocomplete="off" maxlength="45"')):''))+'<button type="submit" class="axBtn solid">Проверить</button></form>';
  show('№ '+n+' · '+u.name,'<div>'+note(step)+meter(j,s.order.length)+'</div>'+rule+'<h3 class="axLines">'+e(q.prompt)+'</h3><div id="unitWork">'+answer+'</div><div aria-live="polite" id="unitFeedback" class="axStack"></div>'+wrap(btn('course:'+n,'К урокам','plain')+btn('go:'+n+':theory','Вся теория','plain')));
  function feedback(a){
   const hasNext=j+1<s.order.length,next=hasNext&&u.tasks[s.order[j+1].k];
   const label=hasNext?(next.b!==q.b?'Следующий блок':'Дальше'):'Результат урока';
   $('#unitWork').innerHTML=note('Твой ответ — '+a.raw);
   $('#unitFeedback').innerHTML='<div class="axCheck'+(a.ok?'':' missed')+'"><strong>'+e(a.ok?'Верно':a.hint||'Проверь ещё раз')+'</strong>'+(!a.ok?note('Ответ — '+solution(q)):'')+'<p class="axLines">'+e(q.why)+'</p>'+(!a.ok?note(b.rule):'')+'</div>'+
    (review?wrap(btn('errors:'+n,'К ошибкам','solid')+btn('studyUnit:'+n+':'+i,'Весь урок')):btn('unitNext',label,'solid'));
   $('#unitFeedback').scrollIntoView({block:'nearest'})
  }
  H.unitNext=()=>{
   if(!s.log[j]||review)return;
   if(j+1===s.order.length){s.done=true;s.passed=s.log.every(a=>a.ok)||!!s.passed}else s.pos++;
   save(s);A.rerun()
  };
  if(s.log[j])return feedback(s.log[j]);
  function submit(raw,proof=''){
   if(!raw||s.log[j]||(q.proof&&!proof))return;
   const ok=grade(q,raw,proof),answer=proof?raw+' · '+proof:raw;
   const hint=q.proof&&!ok?(normal(raw)!==q.key?'Проверь букву в корне':'Буква верна. Такого проверочного слова нет в списке.'):'';
   s.log[j]={raw:answer,ok,hint};delete s.draft;save(s);
   A.record('unit-'+n+'-'+i+'-'+r.k,ok,answer,review?'review':'course',n,{unit:i,exercise:r.k,prompt:q.prompt,key:solution(q),explanation:q.why,hard:false,seconds:A.learningSeconds-started});
   A.refreshSkills=true;A.dashboard();feedback(s.log[j])
  }
  H.unitPick=k=>submit([q.key,q.wrong][r.swap?1-k:+k]);
  if(!q.wrong){
   const values=()=>[$('#unitRaw').value,$('#unitProof')?.value||''];
   $('#unitForm').oninput=()=>{s.draft=values();save(s)};
   $('#unitForm').onsubmit=ev=>{ev.preventDefault();submit(...values().map(x=>x.trim()))}
  }
 });
 const setup=A.setup;
 A.setup=()=>{
  setup?.();
  const n=Number(new URLSearchParams(location.search).get('course'));
  if(units[n]&&!sessionStorage.getItem('ax-route'))A.run('course:'+n)
 };
})(School);
