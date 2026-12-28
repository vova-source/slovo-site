'use strict';
((A)=>{
 const pending=new Map();
 // Only the script for this request may supply its data, including after a timeout.
 A.hydrate=(n,items)=>{
  const job=pending.get(n);
  if(job&&job.script===document.currentScript)job.items=items
 };
 A.ensure=n=>{
  if(!Number.isInteger(n)||!byN[n])return Promise.reject(Error('Unknown lesson'));
  const current=pending.get(n);
  if(current)return current.promise;
  const rows=byN[n].filter(t=>t[5]?.chunk);
  if(!rows.length)return Promise.resolve();
  const script=document.createElement('script'),job={script};
  pending.set(n,job);
  job.promise=new Promise((resolve,reject)=>{
   const finish=ok=>{
    if(pending.get(n)!==job)return;
    clearTimeout(timer);
    script.onload=script.onerror=null;
    pending.delete(n);script.remove();
    if(ok)resolve();else reject(Error('Lesson unavailable'))
   };
   const timer=setTimeout(()=>finish(false),30000);
   script.src='data/solutions/'+n+'.js?v=1';
   script.onload=()=>{
    // Never publish a partial lesson or pass metadata back into the formula renderer.
    const complete=rows.every(t=>{
     const body=job.items?.[t[0]];
     return typeof body==='string'&&body.length===t[5].length
    });
    if(!complete)return finish(false);
    for(const row of rows)row[5]=job.items[row[0]];
    finish(true)
   };
   script.onerror=()=>finish(false);
   try{document.head.append(script)}catch{finish(false)}
  });
  return job.promise
 };
 A.lazy=meta=>{
  const id='sol'+A.uid();
  const draw=async()=>{
   const el=document.getElementById(id);
   if(!el)return;
   el.setAttribute('aria-busy','true');
   el.textContent='Загружаю разбор…';
   const slow=setTimeout(()=>{if(el.isConnected)el.textContent='Разбор загружается дольше обычного…'},5000);
   try{
    await A.ensure(meta.chunk);
    if(!el.isConnected)return;
    const body=ids.get(meta.id)?.[5];
    if(typeof body!=='string')throw Error('Missing solution');
    el.innerHTML=math(body)
   }catch{
    if(!el.isConnected)return;
    el.textContent=navigator.onLine?'Не удалось загрузить разбор. ':'Нет связи. Проверь подключение. ';
    const retry=document.createElement('button');
    retry.type='button';retry.className='axBtn';retry.textContent='Повторить загрузку';
    retry.onclick=draw;el.append(retry)
   }finally{clearTimeout(slow);el.removeAttribute('aria-busy')}
  };
  queueMicrotask(draw);
  return '<span id="'+id+'" aria-live="polite">Загружаю разбор…</span>'
 };
})(School);
