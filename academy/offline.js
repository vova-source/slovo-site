'use strict';
((A)=>{
 const {$,all,sub,btn,wrap,note,handlers:H}=A;
 let installer,worker;
 const base=new URL(A.ru?'./':'../',location.href);
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if($('#installArea'))A.install()});
 function update(){
  if(!$('#versionReady'))document.body.insertAdjacentHTML('beforeend','<div id="versionReady">Готова новая версия. '+btn('update','Обновить')+'</div>')
 }
 if('serviceWorker' in navigator&&isSecureContext&&location.protocol!=='file:'){
  navigator.serviceWorker.register(new URL('sw.js',base),{updateViaCache:'none'}).then(reg=>{
   worker=reg;
   if(reg.waiting)update();
   reg.addEventListener('updatefound',()=>{
    const next=reg.installing;next.addEventListener('statechange',()=>{if(next.state==='installed'&&navigator.serviceWorker.controller)update()})
   });
   document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)reg.update().catch(()=>{})});
   if($('#installArea'))A.install()
  }).catch(()=>{})
 }
 H.update=()=>{
  if(!worker?.waiting)return location.reload();
  navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});worker.waiting.postMessage('update')
 };
 A.install=()=>{
  $('#installArea').innerHTML=worker?wrap(btn('cache','Сохранить этот предмет')+(installer?btn('install','Установить'):'')+btn('checkUpdate','Проверить обновление'))+note('Сохранятся задания, теория и загруженные иллюстрации. Открой нужные PDF онлайн перед поездкой. Внешние видео требуют сети. На iPhone используй «Поделиться» → «На экран Домой».'):note('Для установки и офлайн-режима открой сайт по HTTPS или на локальном сервере.')
 };
 H.install=async()=>{if(installer){await installer.prompt();installer=null;A.install()}};
 H.checkUpdate=async()=>{try{await worker.update();$('#syncInfo').textContent=worker.waiting?'Обновление готово.':'Проверка выполнена.'}catch{$('#syncInfo').textContent='Нет связи с сервером.'}};
 H.cache=async()=>{
  const el=$('#syncInfo');el.textContent='Сохраняю материалы…';
  const reg=await navigator.serviceWorker.ready;
  const port=new MessageChannel();
  const paths=[location.href,...all('script[src],link[rel=stylesheet],img[src]').map(x=>x.href||x.src),...performance.getEntriesByType('resource').map(r=>r.name)];
  if(!A.ru)for(const n of A.nums())paths.push(new URL('data/solutions/'+n+'.js?v=1',location.href).href);
  port.port1.onmessage=({data})=>{el.textContent=data.missing?'Не удалось сохранить файлов — '+data.missing+'. Повтори при стабильном соединении.':'Предмет сохранён на этом устройстве.'};
  reg.active.postMessage({save:[...new Set(paths)]},[port.port2])
 };
})(School);
