'use strict';
((A)=>{
 const {$,all,sub,btn,wrap,note,handlers:H}=A;
 let installer,worker;
 const base=new URL(A.ru?'./':'../',location.href);
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if($('#installArea'))A.install()});
 const status=t=>{const el=$('#syncInfo');if(el)el.textContent=t};
 // All three subject pages carry the same stylesheet revision for each release.
 const release=(document.querySelector('link[href*="academy/style.css?v="]')?.href||'').split('?v=')[1];
 const http=/^https?:$/.test(location.protocol);
 let available=false,checking,checked=Date.now(),deferred=false,nextVersion='';
 function update(force=false){
  available=true;
  if(force)deferred=false;
  if(!deferred&&!$('#versionReady'))document.body.insertAdjacentHTML('beforeend','<div id="versionReady" role="status"><strong>Доступно обновление</strong>'+wrap(btn('update','Обновить','solid')+btn('later','Позже','plain'))+'</div>');
  if($('#installArea')){A.install();status('Новая версия готова.')}
 }
 H.later=()=>{deferred=true;$('#versionReady')?.remove()};
 function watch(next){
  if(!next)return;
  const notify=()=>{
   if(next.state==='installed'&&navigator.serviceWorker.controller)update();
   if(next.state==='redundant'&&worker?.installing!==next&&!worker?.waiting&&!available)
    status('Обновление не загрузилось полностью. Сохранённые материалы доступны. Повтори проверку позже.')
  };
  next.addEventListener('statechange',notify);notify()
 }
 if('serviceWorker' in navigator&&isSecureContext&&http){
  navigator.serviceWorker.register(new URL('sw.js',base),{updateViaCache:'none'}).then(reg=>{
   worker=reg;
   if(reg.waiting)update();
   watch(reg.installing);
   reg.addEventListener('updatefound',()=>watch(reg.installing));
   if($('#installArea'))A.install()
  }).catch(()=>{})
 }
 async function check(manual=false){
  if(!http)return;
  if(checking)return checking;
  if(!manual&&(deferred||document.hidden||Date.now()-checked<300000))return;
  if(!navigator.onLine){if(manual)status('Нет связи с сервером.');return}
  checked=Date.now();
  checking=(async()=>{
   try{
    if(manual)status('Проверяю обновления…');
    if(worker){
     await worker.update();
     if(worker.waiting)update(manual);
     else if(worker.installing){
      if(manual)status('Загружаю обновление…');
      return
     }
    }else{
     // The public HTTP site cannot register a service worker. Check the current subject directly.
     const path=new URL('index.html',location.href);
     path.searchParams.set('check',Date.now());
     const response=await fetch(path,{cache:'no-store',redirect:'error'});
     if(!response.ok)throw Error();
     const latest=(await response.text()).match(/academy\/style\.css\?v=([\w-]+)["']/)?.[1];
     if(!latest||!release)throw Error();
     if(latest!==release){nextVersion=latest;update(manual)}
    }
    if(manual)status(available?'Новая версия готова.':'Уже установлена последняя версия.')
   }catch{if(manual)status('Не удалось проверить обновления. Попробуй позже.')}
  })();
  try{await checking}finally{checking=null}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('online',()=>{
  const label=$('#versionReady strong');if(label)label.textContent='Доступно обновление';
  check()
 });
 window.addEventListener('pageshow',ev=>{if(ev.persisted)check()});
 setInterval(()=>check(),15*60*1000);
 H.update=()=>{
  if(!navigator.onLine){
   const msg='Для обновления подключись к интернету.';status(msg);
   const label=$('#versionReady strong');if(label)label.textContent=msg;
   return
  }
  if(!worker?.waiting){
   if(!nextVersion)return location.reload();
   const path=new URL(location.href);path.searchParams.set('slovoVersion',nextVersion);
   return location.replace(path)
  }
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});worker.waiting.postMessage('update')
 };
 const here=new URL(location.href);
 if(here.searchParams.has('slovoVersion')){
  here.searchParams.delete('slovoVersion');window.history.replaceState(window.history.state,'',here)
 }
 A.install=()=>{
  const actions=(worker?btn('cache','Сохранить этот предмет'):'')+(installer?btn('install','Установить'):'')+
   (available?btn('update','Обновить сейчас','solid'):http?btn('checkUpdate','Проверить обновление'):'');
  $('#installArea').innerHTML=wrap(actions)+note(worker?'Сохранятся задания, теория и загруженные иллюстрации. Открой нужные PDF онлайн перед поездкой. Внешние видео требуют сети. На iPhone используй «Поделиться» → «На экран Домой».':'Для установки и офлайн-режима открой сайт по HTTPS или на локальном сервере.')
 };
 H.install=async()=>{if(installer){await installer.prompt();installer=null;if($('#installArea'))A.install()}};
 H.checkUpdate=()=>check(true);
 H.cache=async()=>{
  const el=$('#syncInfo');el.textContent='Сохраняю материалы…';
  const reg=await navigator.serviceWorker.ready;
  const port=new MessageChannel();
  const paths=[location.href,...all('script[src],link[rel=stylesheet],img[src]').map(x=>x.href||x.src),...performance.getEntriesByType('resource').map(r=>r.name)];
  for(const n of A.nums()){
   const path=A.solutionPath(n);
   if(path)paths.push(new URL(path,location.href).href)
  }
  port.port1.onmessage=({data})=>{el.textContent=data.missing?'Не удалось сохранить файлов — '+data.missing+'. Повтори при стабильном соединении.':'Предмет сохранён на этом устройстве.'};
  reg.active.postMessage({save:[...new Set(paths)]},[port.port2])
 };
})(School);
