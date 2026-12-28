'use strict';
const version='slovo-vd3e7f9b9577a1d',base=self.registration.scope;
const url=path=>new URL(path,base).href;
// The release build fills in hashes for static application files. A source checkout has no manifest.
const resources={"academy/algebra.js":"158beeba3572866fbfafdab46bb2586141e0adb60d8c1a77b205100eee3b78fa","academy/analysis.js":"a53d86cee6a4b72be5920fb000a705149f62702dc6cca06d9ec0b12701da30a5","academy/bridge.js":"0c2ecd8c69dabd8949750c62276adeeb2d8c2a3f0fce7b715d36ddf791d3ae09","academy/core.js":"8ee46bf3eb5ff0b83e5d0bffc5ef5679b503a11a736770496c2a150288a3d6dd","academy/courses.js":"5be5b767a74e6c6b6b84dc692636576bd142c9bf80af1f1e0a8113ab0e01e187","academy/dimensions.js":"d5da91de0b52274fcbfbf495344e08b80817bdc30368301f991289cc86f926d6","academy/drills.js":"2d42d2517b1a013cf8e7149fc9452285d31535fa578a4c2e7d2c3d575db95c38","academy/essay.js":"d6b5bfb1cba1c905d3039b0fb4e041b4b04b6facb1fcf12b3335164db5c911c4","academy/exams.js":"63c6948e7fc2dbf06ff7072a33179a3aab55c585ccf12ce5abe13fdf25ea50a4","academy/experiments.js":"3b6fec65c0328dedb1534c0503ee4b3e00eaec4bf442516f6f9eaca66c8dc5bf","academy/export.js":"fea29a3815d95dce157c0cc022e0be553092467b8e98de1a8eb3d5c7e727f664","academy/forecast.js":"57f068d1b34f7ad61ebcc539123301dc6b7ed639063fe5ec0b7d25862870f522","academy/lab-guide.js":"bd50bbc7f80c18728cad33afe46cb1e7efbdbf9a4f7ca18427e0ca59963123e8","academy/labs.js":"fb971b6db78383c297be9e2e6b3172c7bc669de81369c21b54dfe9a59dbbdfe2","academy/library.js":"3490807fca1d1b33e8059834675d68421ad3cef80cfdba224704d83b74efdebe","academy/load.js":"b9499b1afcecbdb3be784d658196aab9e2b883822c6ae1ea78706f1fced70eb2","academy/math-course.js":"47a143e566b6ad21e2cd9d055b1c3bf776e14691ced954cc039328c8edde1d39","academy/math-tools.js":"b85a60a5ae93e7a26306b7fa3cc3e893e3d3363795537ebe7a01bdf3f2e45c17","academy/offline.js":"112f08dc3b5510610b524d0888549508a3787100fe2add8323c2fb376f637273","academy/physics-course.js":"9b996c72eb0165755091c6278c1e4cd2ffde25f2fb3b108afb480b93b17b3ffd","academy/plan.js":"b02098187507b523bc9823398a7e9009245b850257e1313e6754982a5a3c9ee5","academy/review.js":"8a9f4d2a94ea0682e675bbefd0b2c18b9dacc4d928bf2dab9bb5dc79502416f5","academy/roots.js":"b68c5a6ff803ab91ba816ca94382733056df5a04e5e32372ffa79520f7450969","academy/ru-course.js":"8b0dcd61c5ae9b9107193ec9103c6b846fee3020ff4d311111cbf33b525d5d3d","academy/rubric.js":"77e50810e1db9f54520bdb74236fff3e8578943485a288ccb67679313f075d45","academy/russian.js":"3518979f60490052849a759cb84112c91acfd3e210b8a11eedca86a605a4f624","academy/solver.js":"76ed862dab4b55cad8d56673b8bd931b1df2ae37836d00e2506fd46215212eea","academy/style.css":"89a2d56b1610ac13e6b0719a5f66b5e0755d8ed0fa03a39fa9bf9a03ced076ad","academy/sync.js":"94ae179e86261caa3eadc8a1cffb3d41a19fbaf0ab987568d857e9abc68eb146","academy/tutor.js":"28216237a7a41640ed4274dce0ccc50f4d7d406dc8cc86b0397de9401736b8db","academy/ui.js":"6648fc1241d8a72385e90d4ae5deb4526017962b97dcfe828c6e657b651cdeb2","academy/units.js":"283810e73e3d08f7fed1f34709f2a807d82b5ac137028a0dee261a608bc49ce8","app.js":"bd58baefaf33e9a3a893c04bcdde461121aba1fc65b555eb98d61f6ac04527f2","bank100-reading.js":"48be711812a79c07b717dcf558d5c1bff0b0a0942276eb6874ce73857a98ca2a","bank100.css":"dd1e3b4fd72f46a1274e65664f0e6099ac342d485ca84031d499ecb06172e1e7","bank100.js":"8c92c167a7611a2e07bf8456f530135d57a2cc169fe7ec3b65007b0cea38a1c8","course.js":"48168c490880d05080d3a795b870270936e0c2780b4f1a42e80a07da406f4b59","dictation10.js":"23e8aa0f8e0c4fe382da31a33cd1c7a22a70ffedf44db3b9de6e7bca5afea13a","extra-fipi.js":"8b98cbb60b8ced34724953273faa2955482ffb96e370da339c605fdffd7cf177","fipi.js":"157bd75aea59d4e7599eff45ecd5235ff9ecab4890ce79d47f863ea144c8073c","games.css":"9b2aaa815bba840aeff78ba0664f9010e1b2c504ca4d32913060681fda1671a7","games.js":"7c4caca914364455f5fc7e2bd73c3e0e0184ee1978e8f6e8559d9f7ab6f8923c","homework.js":"d55a4565b5422ece144046a017d2526342673a40263f3471cb59dd5ed6fbb6f1","index.html":"37b3f4bd55a9201118b2523d4c77d320c7402a9205e7603ec5105ea336dbde7f","learning.js":"8b28f94410926fa06043bfbe89322fa7a8f9d5d56dc4a5efa470fca7f65bf6d9","lessons.js":"c6e46b62445e0918d58953f8bd901a177d3004f9255a4385a39afca9231d28ba","letters.js":"e0248aee6b306455451c866c43235ca86f005c6d36442efd6b4505135273d018","math/app.js":"09b3304d80fa633c33561aa9f4b627b3fdf5515ee0c2f1b90aee16ce542311e6","math/data/catalog.js":"cb4c1a60aa5480d5c7edaf1109b19126451038342c71477864460adf4ad448aa","math/data/figures.js":"ff410f096e51449b489968cc9ab98f919ca7888e74c638596ce4ecc70c5c295f","math/data/lessons.js":"1a6f11a3ce70817db1d179a235872c0adc6c722cacdbc2c447cad47583329a1b","math/data/solutions/1.js":"74e1a2f0f7280d3d093fd839a1c2a29606768ba6320947d4851d1085062b8bac","math/data/solutions/10.js":"ff123fc09aac6e3362eba30bee2484e3322b14205e5e0f593251b30f0f134636","math/data/solutions/11.js":"61c39ae7394e77b7bb66be7f462a23060cc5fbaea434a64e6e0d5e782bb1b3aa","math/data/solutions/12.js":"140bb843f7e312c7cfa308e69a40a7cd2318cfa54e5769bc49a1d9e551c3a70a","math/data/solutions/13.js":"fffb8a819c0f4a6f11dc50ca88739657c481ae293fdf88ccbc31e8ee48429850","math/data/solutions/14.js":"81fe138ed64cd55cda7060f5dc6fbd531b11adb1293964bb63c23ed527835b68","math/data/solutions/15.js":"82c7fe921c6a387b251453515208b52df5987f7edf4873d6f32bda164459c84a","math/data/solutions/16.js":"eb7f2b9fbca902e4933e2578f6b4fd0013946e61829f59ba5288220227dbe72b","math/data/solutions/17.js":"af7d1b73659c8ac2ccd68750df496683b9c4e8b12ba897e1ff672b74028f69ad","math/data/solutions/18.js":"b783b511e6d92e2b5f0eb148a3dd6203696825a33de728c34a39c489e004ee08","math/data/solutions/19.js":"9496f7b9a8f659a538916d5cfda57838ca170edb53a2f214c366faae77aa206c","math/data/solutions/2.js":"20182e76a86fff060155417a1a7c48e88b6c61e03b60e43f4e3255c6bccc9c39","math/data/solutions/3.js":"61c071116c8770867140998eb06a1558b2cdcae1f415e6b3095865c06f79122b","math/data/solutions/4.js":"7d20142ed26dc90132c5f262c372351df28d22b31acb434530bc9bf9bbb7088f","math/data/solutions/5.js":"d8ea8a9013b4386f0d0a927ade2ea6b21287728a1db267aa48a6faae648a79af","math/data/solutions/6.js":"077d14ab1b9980f329e47ad8aae2bdc80eafe1d295b5da296ce07058a191a324","math/data/solutions/7.js":"b0df6b5f9a263bf84aa6e43abe97784c5f3a0979a41f72778d0c850868b5005b","math/data/solutions/8.js":"9628ffa991cd6d9133f049e5eb7ec1f5178968819700a2a75c096fd74bfff60b","math/data/solutions/9.js":"ea847ea3484faf44e81555bd5c1936b06225424e66072f1fbcc18a24440a78e0","math/data/variants.js":"4b63672dc9e0d939db90e49ed40db85b78764a425ecba4866b3d29d5ae821bb7","math/index.html":"f5ba1667a26aebc67d9fa1e8acdcc0c6f283a339b195d5a474738dfe17319979","math/interactive.css":"702725a77a9aa4f6b27be6a82dab8332b5f65d2ecd2b3a4179694848779bc5fd","math/interactive.js":"1fbfff388c943aaf06b2f7d4d23c3db48c08eba085f21675b8e3ff2028e6eb08","math/plan.js":"911cc5a9e37062e33ffc6f4c08fb2e1342260c645dea8185689c0f82bb29e7ce","math/style.css":"c80208fc3b1ebcbb2b2afa7e0568e3840517d3075362d90e88fa20e686dbea83","math/vendor/katex.min.js":"e8d885505949f3a5f4abdd5dd0d53696bd1371ad26ffbf4f310dcd77c8cdae89","math/vendor/math-fonts.css":"6f0619d2f21f853e2bd5f6b2bd5400ea030cd2a4e25a2f6499833f3822af4712","physics/data/catalog.js":"4339ee3ef477db4137a40ba2f3a3ed365bd099cf943aca6eaa0b8bba28773225","physics/data/figures.js":"f6e899052d34c8be98cfa28acd459fdc5569c2b66da12b78d7f1b74b0657ee22","physics/data/lessons.js":"fcd97fa1e5e6b0d3268d69a8926b8afa5986d975a820df0019e083ad77058a8f","physics/data/solutions/1.js":"745bc57fe7ee21118fcfdaff59e1d980033a0a6eb1cc948de75902ad541e23d3","physics/data/solutions/10.js":"30c7bc882dfc7351869dd1d01fb61dd4657bf4da550f798b180ee49f8320cc1c","physics/data/solutions/11.js":"15d6964dc6e5ad5674d2a5463f7330c08c8f8c0eb7a719bad956e61d33962d98","physics/data/solutions/12.js":"0e09273f3699baa396e0d004f8d9b7fdb1e335576833d0142f66dddbac865d32","physics/data/solutions/13.js":"dc12b8d889055d4ce2890a18eec5d730fa41ac29e6b6ff792143c48b78f08426","physics/data/solutions/14.js":"c784c26719d6692453b03249b9024f0de5f97e8091df0612ae7bd8da8fda19c1","physics/data/solutions/15.js":"0ba7458b9709f020cf1d48b619b26fabf06ffb0bbd85b0303b5dd2c6837dac50","physics/data/solutions/16.js":"d4ce128cdbb4a50dcb1601af2a0d37edc42c05b3b803966e0cb7fe39091e0747","physics/data/solutions/17.js":"fbe3336e07d7b94c7929a2d607db8b930791bb363142fac8f181b01337feaaad","physics/data/solutions/18.js":"721d40e23bd999526cd37120ff276356e939ada432fb522e58d4c3b9e09aa9af","physics/data/solutions/19.js":"2929421188860138a1d4b42d889e92b08800ef631596b8f897dca1c1282c1f9b","physics/data/solutions/2.js":"159cc602ffdd0009b90a9c139bb27c65acbe013ceb683cd25ea9316c1cdc7d80","physics/data/solutions/20.js":"6b06874267dc6f9c5a78228db1332e893f4651c4f8201683a438c231b2cb1fd9","physics/data/solutions/21.js":"cc242fb4391608202ea01026b13960def954252fe703f9f8c1286129689942a7","physics/data/solutions/22.js":"bcb58052695db8e1fedfd71246eaaed403b0b961c6efe9a99476d40f464c4871","physics/data/solutions/23.js":"521ef4c10a434bbd1e61da886f4235dba4e9a400a9511cf6c6ffeaad4165ab1b","physics/data/solutions/24.js":"13496410fad8956b71ed2368b59f1b4f18fd97f629aa5dc805cc621ae95ec613","physics/data/solutions/25.js":"ecb080885e54c326ba8e6d63e9a45ce5e9e4d028296d8a726c19ac271fa13337","physics/data/solutions/26.js":"8287247f7c786251eaa6df7d38c615db52a59ca2e4feef49dd9baa17f0d03ed4","physics/data/solutions/3.js":"544d9a562a65cd6961206ac9a459a76648e8cd82f554bbf9d8efc7013babdb5f","physics/data/solutions/4.js":"50aa80526022ea9a24a8c61a86e7cc11160fdbf1a745562ac1b29579f7b262d4","physics/data/solutions/5.js":"3db05b58bddefd073a2682f45cd395202ee54284acc23a6e62042e1f797eaf27","physics/data/solutions/6.js":"0affc73cdbae2f515b1668732fe75a14e9972149cd1b69e3a5703e41dcbe8cff","physics/data/solutions/7.js":"dd7d8362ea6ced2a1cfbaf5176fd0a4011dfb5b92769c2212fd29de9d8796732","physics/data/solutions/8.js":"f490ca2478940da6e9040233aef88aef2c74e5d09ed1aa0570e7491364784e9c","physics/data/solutions/9.js":"e2cf2529c3910a6f019816cb6e7016732a1ba2f8c9a35b26930fd58b77989cf5","physics/data/variants.js":"ff32e135fe432afb2b747a61223812c64a01b42cf48621b963372b130d722ce0","physics/formulas.js":"18cf09d9ada41786487f9254ffb16540f5a2a04e4f756c5de05951ba7ef944ef","physics/index.html":"094fb2b858f4002768862e44d2cd49329f198f3d5b3525661705b14a70117111","physics/lab.css":"a39845bda72cb2d221b318c6037d39f86d068742edb7c75ed4ba59a9126129cd","physics/lab.js":"bd902267c8e019bef70573234b5281ce0f91d59c061a5a264c6fc251b6e32e5d","physics/subject.js":"288e194946a829a1555ed540fddd9016d1b0f4714ace8cae19d6c8e00501ef1f","physics/topics.js":"aa99441756dc706ad6c3fc1ee17b3075785558a44475ee70482f3063a8a74bf3","practice.js":"2e2f5c14b5e5044924ae5350fcecd4f05384024ee3b09dc49688440a870d6137","progress.js":"dbd27cca4dd4417e3c70036961841ba5850765ec2b90bcd20f602bcb71bb1594","punctuation.js":"d6708f2366da9e5ca44ca239f557538bf07b40fd5a0d0dbcf376f6473c1a63b8","school.js":"e62526c2e4e9b39fc624860d88fb69d5a4506df378eff1d2d90a2a3f4a0de39a","search.js":"b6f3dbf8039f0c14cc0da92c08989b6cced28d362bb94a3ab005398cae68419d","study-tools.css":"97e13c7a6f236c0a9cf7592405372637d7d840cb11087d617a3668b5c2e990ee","study-tools.js":"e0ae002bbeb523eb66e6ac25e721dab4d0d06828a19fa168f4f40e4a14b0f32b","study-ui.js":"a8f3d371ad8e3534cd42bc6be749808c44779262913a5b0830d029c99db453fa","style.css":"0fabfc666fefa448bb02b27509a71c96ef4b317d3fa23f625afbdf5851030ebc","subjects.css":"ae9e4df02d944a1ac34ee1d4fe0f390fe1882cdd814c75ccd6798d3396db89d8","theme.css":"671bcccbba15cd1700d8eada70c42f0a9354e7883ee29b53496bba4dd90bda1b","training.js":"b59d1b136fec10119eeeb946bf8889010413349ea9c6bc1043609af9f8d9a9cd","transfer.js":"8a1aed25ec79c53ac6127a90d070cac1785cdc333c00bafa6099be4bc0010f3d"};
const code=/\.(?:html|js|css)$/;
const checksum=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
async function refreshSaved(cache){
 const saved=new Map(),pages=new Set();
 for(const key of await caches.keys())if(key.startsWith('slovo-v')&&key!==version){
  const old=await caches.open(key);
  for(const r of await old.keys()){
   if(!r.url.startsWith(base))continue;
   const name=r.url.slice(base.length);
   if(!code.test(name)||resources&&!Object.hasOwn(resources,name))continue;
   saved.set(name,old);
   if(name.endsWith('index.html'))pages.add(name)
  }
 }
 async function fresh(name){
  const href=url(name),expected=resources?.[name],old=await saved.get(name)?.match(href);
  if(old&&expected&&await checksum(old.clone())===expected)return old;
  const response=await fetch(href,{cache:'no-store',redirect:'error'});
  if(response.status!==200||expected&&await checksum(response.clone())!==expected)throw Error('Incomplete update');
  await cache.put(href,response.clone());
  return response
 }
 // Include newly added dependencies, but only for subjects already available on this device.
 for(const name of pages){
  const html=await (await fresh(name)).text();
  for(const match of html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))(?:\?[^"']*)?["']/g)){
   const href=new URL(match[1],url(name)).href;
   if(!href.startsWith(base))continue;
   const file=href.slice(base.length);
   if(resources&&Object.hasOwn(resources,file)&&!saved.has(file))saved.set(file,null)
  }
 }
 const queue=[...saved.keys()].filter(k=>!pages.has(k));
 const tasks=Array.from({length:4},async()=>{while(queue.length)await fresh(queue.shift())});
 if((await Promise.allSettled(tasks)).some(t=>t.status==='rejected'))throw Error('Incomplete update')
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{
  await cache.addAll(['logo.svg','app.webmanifest','academy/icon-192.png','academy/icon-512.png'].map(url));
  await refreshSaved(cache)
 }catch(err){await caches.delete(version);throw err}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Copy unchanged files and materials before handing control to open tabs.
 for(const key of await caches.keys())if(key.startsWith('slovo-v')&&key!==version){
  const old=await caches.open(key),next=await caches.open(version);
  for(const request of await old.keys()){
   const name=request.url.slice(base.length);
   if(resources&&code.test(name)&&!Object.hasOwn(resources,name))continue;
   if(!await next.match(request)){
    const value=await old.match(request);if(value)await next.put(request,value)
   }
  }
  await caches.delete(key)
 }
 await self.clients.claim()
})()));
const clean=request=>{
 const path=new URL(request.url);path.search='';if(path.pathname.endsWith('/'))path.pathname+='index.html';return path.href
};
self.addEventListener('message',e=>{
 if(e.data==='update')e.waitUntil(self.skipWaiting());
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
