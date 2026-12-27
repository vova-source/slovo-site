'use strict';
((A)=>{
 const pending=new Map(),loaded=new Set();
 A.hydrate=(n,items)=>{
  for(const [k,body] of Object.entries(items)){
   const t=ids.get(+k);if(t?.[1]===n)t[5]=body
  }
  loaded.add(n)
 };
 A.ensure=n=>{
  if(loaded.has(n)||!byN[n].some(t=>t[5]?.chunk))return Promise.resolve();
  if(!pending.has(n)){
   const request=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='data/solutions/'+n+'.js?v=1';
    script.onload=()=>loaded.has(n)?resolve():reject(Error());
    script.onerror=()=>reject(Error());document.head.append(script);
   });
   pending.set(n,request);request.catch(()=>pending.delete(n))
  }
  return pending.get(n)
 };
 A.lazy=meta=>{
  const id='sol'+A.uid();
  const draw=async()=>{
   try{
    await A.ensure(meta.chunk);
    const el=document.getElementById(id);if(el)el.innerHTML=math(ids.get(meta.id)[5])
   }catch{
    const el=document.getElementById(id);if(!el)return;
    el.innerHTML='<button type="button" class="axBtn">Разбор недоступен. Повторить загрузку</button>';
    el.firstChild.onclick=draw
   }
  };
  queueMicrotask(draw);
  return '<span id="'+id+'" aria-live="polite">Загружаю разбор…</span>'
 };
})(School);
