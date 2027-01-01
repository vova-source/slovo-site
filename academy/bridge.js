'use strict';
((A)=>{
 const {ru,sub,keys,get,doc,put,day,events,cards,safe,$,all}=A;
 const topic=id=>ru?topicOf(id):ids.get(id)?.[1];
 const pool=n=>ru?ids(n).filter(isExamExercise):byN[n].map(t=>t[0]);
 const title=n=>ru?lessons[n-1]?.[0]:titles[n],nums=()=>ru?numbers:ns;
 // Levels are assigned to exam numbers by the 2027 specification.
 const levels={ru:[[],[3,21,22],[]],math:[[],[5,9,10,11,12,13,14,15,16,17],[18,19]],physics:[[],[5,9,14,21,22,23],[24,25,26]]};
 const difficulty=(n,s=sub)=>levels[s][2].includes(n)?'Высокий':levels[s][1].includes(n)?'Повышенный':'Базовый';
 const sources=ru?['Все','Банк','ФИПИ','Домашняя работа','Варианты','Пробники']:['Все','Банк','Пробники',...(sub==='physics'?['С видеоразбором']:[])];
 let examIds;
 const sourceOf=id=>{
  if(!ru)return 'Банк';
  const h=dataFor(id).hw;
  return h?.fipi?'ФИПИ':h?.mock?'Пробники':h?.bankId?'Банк':h?'Домашняя работа':'Варианты'
 };
 const fromSource=(id,source)=>{
  if(!source||source==='Все')return true;
  if(ru)return sourceOf(id)===source;
  if(source==='С видеоразбором')return !!ids.get(id)?.[8];
  if(source==='Пробники'){
   examIds??=new Set(examSets.flatMap(x=>x.tasks));
   return examIds.has(id)
  }
  return source==='Банк'
 };
 const sourcePool=(n,source)=>pool(n).filter(id=>fromSource(id,source));
 Object.assign(A,{difficulty,sources,sourceOf,sourcePool});
 function item(id){
  if(typeof id!=='number'||!topic(id))return;
  if(ru){
   const d=dataFor(id);
   return {id,n:d.n,q:()=>taskBody(d,true),key:d.key,why:()=>solutionText(d,true),rule:ruleOf(id).replace(/^\d+ · /,''),manual:d.n===27,source:sourceOf(id),size:d.q.length}
  }
  const t=ids.get(id);
  return {id,n:t[1],q:()=>'<div class="math">'+math(t[3])+'</div>',key:t[4],why:(includeAnswer=true)=>solution(t,true,includeAnswer),rule:t[2],manual:t[1]>firstPart,source:'Банк',size:t[3].length}
 }
 const theoryOf=n=>ru?theory(n):'<div class="math">'+math(guides[n])+'</div>';
 const check=(id,raw)=>ru?matches(topic(id),raw,dataFor(id).key):answerOK(ids.get(id),raw,true);
 function launch(list,label='Повторение',reviewOrigin){
  if(!list.length)return;
  A.hide();if(ru){if(topic(list[0])===27)openTask(27,'practice',versionOf(list[0]));else focusStart('personal',list,label,reviewOrigin)}
  else begin(list.map(id=>ids.get(id)),label,'practice',0,{reviewOrigin})
 }
 function go(n,mode='practice'){
  A.hide();if(ru)openTask(n,mode);else if(mode==='theory')theory(n);else choose(n)
 }
 function initHistory(){
  const seen=new Set(events.map(a=>a.uid));
  const legacy=(a,i)=>{
   const uid=sub+'-old-'+i+'-'+encodeURIComponent(a.id)+'-'+a.t;
   if(a.n==null||seen.has(uid))return;
   events.push({...a,uid,s:sub,day:a.day??day(a.t),legacy:true});
  };
  const indexed=new Set(events.filter(x=>x.s===sub).map(a=>a.t+':'+a.id));
  {
   if(ru){
    for(const a of state.history||[])if(!indexed.has(a.time+':'+a.id))legacy({...a,t:a.time,n:topic(a.id)},'ru');
    for(const [mode,g] of Object.entries(state.games||{})){
     for(const word of g.missed||[]){
      const id='game:'+mode+':'+word;
      if(events.some(a=>a.s===sub&&a.id===id)||!wordLists[mode]?.includes(word))continue;
      const last=state.gameHistory?.findLast(x=>x[1]===mode&&x[2]===word);
      legacy({id,t:last?.[0]||0,source:'game',mode,prompt:word,raw:last?.[3],ok:false,n:mode==='stress'?4:9},'game')
     }
    }
   }
   else {
    const counters=new Map();
    for(const a of events.filter(x=>x.s===sub)){const k=[a.day,a.id,a.ok].join();counters.set(k,(counters.get(k)||0)+1)}
    (state.recentAnswers||[]).forEach(([d,id,ok],i)=>{
     const k=[d,id,ok].join();if(counters.get(k)){counters.set(k,counters.get(k)-1);return}
     legacy({day:d,t:d*86400000,ok,n:topic(id),id,source:'history'},i)
    });
    if(sub==='physics')for(const fid of state.formulaErrors||[]){
     const f=formulaIndex.get(fid),id='formula:'+fid;
     if(f&&!events.some(a=>a.s===sub&&a.id===id))legacy({id,t:0,source:'game',mode:'formula',n:0,prompt:f.prompt,key:f.right,ok:false},'formula')
    }
   }
   const seenIds=new Set(events.filter(a=>a.s===sub).map(a=>a.id));
   state.wrong.forEach(id=>{if(!seenIds.has(id))legacy({n:topic(id),id,t:0,day:0,source:'history',ok:false},'miss'+id)});
   const old=events.filter(a=>a.legacy&&a.s===sub&&!seen.has(a.uid));
   if(old.length)Promise.all(old.map(a=>A.access('answers','put',a.uid,a))).catch(A.saveError);
  }
  events.sort((a,b)=>a.t-b.t);cards.clear();events.forEach(A.apply);
  if(!ru)for(const [id,job] of Object.entries(state.recall||{})){
   const c=cards.get(sub+':'+id);
   if(c?.last.legacy){c.stage=job.stage;c.due=job.due}
  }
 }
 function refresh(){ru?draw():render()}
 function mark(id,ok,raw,source){
  if(ru){logResult(id,ok,false,source,raw);persist()}
  else record(id,ok,false,{raw,source});
  refresh()
 }
 async function init(){
  const live=await A.ready;
  if(!live)A.saveError();
  else for(const s in keys)events.push(...await A.access('snapshots','get','history:'+s)||[]);
  initHistory();
  A.init?.();A.loaded=true;if(live)A.resumeSync?.();
 }
 Object.assign(A,{topic,pool,title,nums,item,theoryOf,check,launch,go,refresh,mark});
 document.addEventListener('DOMContentLoaded',init,{once:true})
})(School);
