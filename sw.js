'use strict';
const version='slovo-v9d8528a475ba89',base=self.registration.scope;
const url=path=>new URL(path,base).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(['logo.svg','app.webmanifest','academy/icon-192.png','academy/icon-512.png'].map(url))
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 // Preserve downloaded materials across revisions. Code always comes from a fresh response when online.
 for(const key of await caches.keys())if(key.startsWith('slovo-v')&&key!==version){
  const old=await caches.open(key),next=await caches.open(version);
  for(const request of await old.keys())if(!await next.match(request))await next.put(request,await old.match(request));
  await caches.delete(key)
 }
})()));
const clean=request=>{
 const path=new URL(request.url);path.search='';if(path.pathname.endsWith('/'))path.pathname+='index.html';return path.href
};
self.addEventListener('message',e=>{
 if(e.data==='update')self.skipWaiting();
 if(e.data?.save)e.waitUntil((async()=>{
  const cache=await caches.open(version);let missing=0;
  const queue=e.data.save.filter(x=>typeof x==='string'&&x.startsWith(base)&&/\.(?:html|js|css|webmanifest|svg|ttf|webp|jpg|pdf|png)(\?|$)/.test(x)&&!x.includes('/api/'));
  await Promise.all(Array.from({length:4},async()=>{
   while(queue.length){
    const path=queue.shift();try{const r=await fetch(path,{cache:'no-cache'});if(!r.ok||r.redirected)throw Error();await cache.put(clean(r),r)}catch{missing++}
   }
  }));
  e.ports[0].postMessage({missing})
 })())
});
self.addEventListener('fetch',e=>{
 const r=e.request,path=new URL(r.url);
 if(r.method!=='GET'||!r.url.startsWith(base)||path.pathname.includes('/api/')||(!path.pathname.endsWith('/')&&!/\.(html|js|css|webmanifest|svg|ttf|webp|jpg|pdf|png)$/.test(path.pathname)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(version),key=clean(r);
  try{
   const response=await fetch(r,{cache:'no-cache'});
   if(response.status===200&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{});
   return response
  }catch{
   const cached=await cache.match(key);
   if(!cached)return new Response('Нет связи. Открой этот раздел онлайн и сохрани его через «Синхронизация».',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
   const range=r.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
   if(range){
    const data=await cached.arrayBuffer(),start=+range[1],end=Math.min(data.byteLength-1,range[2]?+range[2]:data.byteLength-1);
    if(end<start)return new Response(null,{status:416});
    return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':cached.headers.get('Content-Type'),'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength,'Content-Length':end-start+1}})
   }
   return cached
  }
 })())
});
