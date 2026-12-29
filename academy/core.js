'use strict';
window.School=(()=>{
 const keys={ru:'slovo-ru-2027-v1',math:'profil2027.1',physics:'physics2027.1'},names={ru:'Русский язык',math:'Математика',physics:'Физика'};
 const sub=/\/physics\//.test(location.pathname)?'physics':/\/math\//.test(location.pathname)?'math':'ru';
 const ru=sub==='ru',prefix='slovo.academy.1.',safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 // Never initialise a course or import history from an incomplete catalog.
 const start=(()=>{
  let failed=false,complete=false,accepted=false,notice;
  const slow=setTimeout(()=>display(true),12000);
  function display(waiting){
   if(!document.body||complete)return;
   if(!notice){
    notice=document.createElement('section');
    notice.id='startNotice';notice.setAttribute('aria-labelledby','startHeading');
    const links=Object.entries(names).filter(([key])=>key!==sub).map(([key,label])=>{
     const href=(ru?'':'../')+(key==='ru'?'':key+'/')+'index.html';
     return '<a href="'+href+'">'+safe(label)+'</a>'
    }).join('');
    notice.innerHTML='<div><img alt="" width="42" height="42" src="'+(ru?'':'../')+'logo.svg"><strong>'+safe(names[sub])+'</strong>'+
     '<h1 id="startHeading" role="alert"></h1><p></p><button type="button">Повторить загрузку</button>'+
     '<h2>Другие предметы</h2><div>'+links+'</div></div>';
    document.body.append(notice);
    notice.querySelector('button').onclick=()=>location.reload()
   }
   notice.querySelector('h1').textContent=waiting?'Загрузка занимает больше времени':'Не удалось загрузить предмет';
   notice.querySelector('p').textContent=waiting?'Можно подождать или повторить загрузку.':'Проверь подключение к интернету и попробуй ещё раз. Сохранённый прогресс останется на устройстве.';
   document.documentElement.classList.add('startPaused');
   if(!notice.contains(document.activeElement))notice.querySelector('button').focus({preventScroll:true})
  }
  function fail(){
   if(complete)return;
   failed=true;clearTimeout(slow);
   if(document.body)display(false)
  }
  const resourceError=ev=>{
   const tag=ev.target;
   if(tag instanceof HTMLScriptElement&&tag.src&&!tag.async)fail();
   else if(ev instanceof ErrorEvent&&ev.filename&&ev.filename.startsWith(new URL(ru?'./':'../',location.href).href))fail()
  };
  window.addEventListener('error',resourceError,true);
  window.addEventListener('DOMContentLoaded',ev=>{
   clearTimeout(slow);window.removeEventListener('error',resourceError,true);
   if(failed||!accepted||typeof S.init!=='function'){
    ev.stopImmediatePropagation();fail();return
   }
   complete=true;notice?.remove();document.documentElement.classList.remove('startPaused')
  },{capture:true,once:true});
  function accept(count){
   const minimum=Number(document.body.dataset.catalogSize);
   if(!Number.isInteger(count)||count<1||count<minimum)fail();
   return accepted=!failed
  }
  return {accept,fail,get failed(){return failed}}
 })();
 const get=(k,d={})=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const doc=(k,d)=>get(prefix+k,d),uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const day=t=>{const d=new Date(t??Date.now());return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
 const iso=n=>new Date(n*86400000).toISOString().slice(0,10),date=n=>Number.isFinite(n)?new Date(n*86400000).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'}):'—';
 const put=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{alert('Не хватает места для сохранения. Скачай резервную копию.');return false}};
 const storageKeys=()=>[...Object.values(keys),'slovo-theme',...Object.keys(localStorage).filter(k=>k.startsWith(prefix)||/^slovo-(?:view|layout|practice|sidebar)/.test(k))];
 const snapshot=()=>Object.fromEntries(storageKeys().filter(k=>localStorage.getItem(k)!==null).map(k=>[k,get(k,localStorage.getItem(k))]));
 const before=snapshot(),events=[],cards=new Map(),docs=new Map();
 const dbReady=new Promise((ok,fail)=>{
  const req=indexedDB.open('slovo-academy',1);
  req.onupgradeneeded=()=>{for(const k of ['snapshots','answers','files'])req.result.createObjectStore(k)};
  req.onerror=()=>fail(req.error);req.onsuccess=()=>ok(req.result);
 });
 async function access(table,op,key,value){
  const db=await dbReady;
  return new Promise((ok,fail)=>{
   const tx=db.transaction(table,op.startsWith('get')?'readonly':'readwrite'),s=tx.objectStore(table);
   const r=op==='put'?s.put(value,key):key===undefined?s[op]():s[op](key);
   tx.oncomplete=()=>ok(r.result);tx.onabort=()=>fail(tx.error);
  })
 }
 // Rotate the three manual snapshots in a single transaction. Imports use their own slot.
 async function saveSnapshot(x){
  const db=await dbReady;
  return new Promise((ok,fail)=>{
   const tx=db.transaction('snapshots','readwrite'),s=tx.objectStore('snapshots');
   tx.oncomplete=()=>ok();tx.onabort=()=>fail(tx.error);
   for(const [from,to] of [['previous','older'],['last','previous']]){
    const req=s.get(from);
    req.onsuccess=()=>{if(req.result)s.put(req.result,to)}
   }
   s.put(x,'last')
  })
 }
 // A failed import must not leave a partial journal or half of a notebook.
 async function importRows(answers,files){
  const db=await dbReady;
  return new Promise((ok,fail)=>{
   const tx=db.transaction(['answers','files'],'readwrite');
   tx.oncomplete=()=>ok();tx.onabort=()=>fail(tx.error);
   try{
    const a=tx.objectStore('answers'),f=tx.objectStore('files');
    for(const row of answers)a.put(row,row.uid);
    for(const row of files)f.put(row,row.id)
   }catch(err){tx.abort();fail(err)}
  })
 }
 const ready=(async()=>{
  if(!await access('snapshots','get','initial'))await access('snapshots','put','initial',{stamp:Date.now(),values:before});
  const [log,files]=await Promise.all(['answers','files'].map(k=>access(k,'getAll')));
  events.push(...log);
  for(const a of Object.values(doc('pending'))){
   if(!log.some(e=>e.uid===a.uid))events.push(a);
   await commit(a)
  }
  files.forEach(x=>docs.set(x.id,x));
  return true
 })().catch(()=>false);
 function file(data){
  data.id=data.id||uid();data.updated=Date.now();docs.set(data.id,data);
  return access('files','put',data.id,data).catch(()=>alert('Запись не сохранена. Проверь доступное место.'))
 }
 const saveError=()=>{if(!$('#saveWarning'))document.body.insertAdjacentHTML('beforeend','<div id="saveWarning" role="alert">Браузер не сохранил историю. Скачай копию данных.</div>')};
 const S={keys,names,sub,ru,start,prefix,safe,$,all,get,doc,put,uid,day,iso,date,snapshot,access,saveSnapshot,importRows,events,docs,cards,file,ready,handlers:{},pending:{},saveError};
 const steps=[1,3,7,14,30,60];
 function apply(a){applyTo(a,cards)}
 function applyTo(a,queue){
  const k=a.s+':'+a.id,old=queue.get(k);
  if(a.ok&&!a.guess&&!a.help&&a.conf!=='doubt'&&!old)return;
  const c=old||{id:a.id,s:a.s,n:a.n,bad:0,stage:0};
  if(!a.ok){c.bad++;c.lastBad=a.t}
  const weak=!a.ok||a.guess||a.help||a.conf==='doubt';
  const slow=a.seconds>(a.hard?540:240);
  if(weak){c.stage=0;c.due=a.day;c.mastered=false}
  else if(c.due<=a.day&&!c.mastered){
   if(c.stage===steps.length){c.mastered=true;c.due=null}
   else{
    const factor=(slow?.72:1)*(c.bad>=3?.8:1)*((a.hard||a.n===27&&a.s==='ru')?.8:1)*(a.conf==='sure'&&c.stage>1?1.15:1);
    c.due=a.day+Math.max(1,Math.round(steps[c.stage++]*factor))
   }
  }
  c.last=a;queue.set(k,c)
 }
 async function commit(a){
  await access('answers','put',a.uid,a);
  const queue=doc('pending');delete queue[a.uid];put('pending',queue);
 }
 function add(data){
  const a={uid:uid(),s:sub,t:Date.now(),...data};a.day=a.day??day(a.t);
  events.push(a);apply(a);
  put('pending',{...doc('pending'),[a.uid]:a});commit(a).catch(saveError);
  return a
 }
 function record(id,ok,raw,source,n,info={}){
  const ctx=S.task?.id===id?S.task:{};
  const a=add({id,n,ok:!!ok,source,raw:String(raw??'').slice(0,2048),seconds:ctx.seconds||0,conf:ctx.conf||'',guess:ctx.conf==='guess'||!!info.guess,help:!!ctx.help,hard:!ru&&n>firstPart,...info});
  if(ctx.id){ctx.seconds=0;ctx.answered=true;ctx.conf='';ctx.help=false}
  if(S.onRecord)S.onRecord(a);
  return a
 }
 function saveRound(k,s){
  s.roundId??=uid();
  s.changed=Date.now();
  s.revision=(s.revision||0)+1;
  return put(k,s)
 }
 Object.assign(S,{apply,applyTo,add,record,saveRound});
 return S
})();
