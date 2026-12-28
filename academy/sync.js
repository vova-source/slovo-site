'use strict';
((A)=>{
 const {keys,sub,doc,get,put,prefix,$,all,safe:e,day,date,btn,wrap,field,input,show,hide,pageFn,handlers:H,note,access,events,docs}=A;
 const values=()=>Object.fromEntries(Object.entries(A.snapshot()).filter(([k])=>![prefix+'model',prefix+'remote',prefix+'pending',prefix+'migrated'].includes(k)));
 const bundle=()=>({format:'slovo-academy',version:1,stamp:Date.now(),values:values(),files:[...docs.values()],events});
 const counts=x=>Object.values(keys).reduce((n,k)=>n+(x.values[k]?.attempts||0),0);
 function inspect(x){
  if(!x||x.format!=='slovo-academy'||x.version!==1||!x.values||!Number.isFinite(x.stamp)||!Array.isArray(x.files)||!Array.isArray(x.events))throw Error('Используй полный экспорт «Слова». Старый файл открывается через перенос по предмету.');
  for(const k of Object.keys(x.values)){
   if(![...Object.values(keys),'slovo-theme'].includes(k)&&!/^slovo-(?:view|layout|practice|sidebar)/.test(k)&&!k.startsWith(prefix))throw Error('Неизвестный раздел данных.');
   if(Object.values(keys).includes(k)){
    const s=x.values[k];if(!Array.isArray(s.done)||!Array.isArray(s.wrong)||!Number.isInteger(s.attempts)||s.attempts<0||![...s.done,...s.wrong].every(Number.isSafeInteger))throw Error('Повреждён прогресс.');
   }
  }
  for(const a of x.events)if(!Object.hasOwn(keys,a.s)||typeof a.uid!=='string'||!Number.isInteger(a.n)||!Number.isFinite(a.t)||typeof a.ok!=='boolean'||typeof a.id!=='number'&&typeof a.id!=='string')throw Error('Неверная история.');
  for(const f of x.files)if(!f.id||typeof f.id!=='string'||!Number.isFinite(f.updated))throw Error('Неверное вложение.');
  return x
 }
 function parse(s){return inspect(JSON.parse(s,(key,value)=>{
  if(['__proto__','constructor','prototype'].includes(key))throw Error('Недопустимый файл.');
  return value
 }))}
 async function backup(){
  const x=JSON.parse(JSON.stringify(bundle()));
  await access('snapshots','put','last',x);return x
 }
 // Keep a lesson's shuffled order and its answers together.
 function combineLessons(local,remote){
  const out={...local};
  const size=x=>x.log?.length??x.results?.length??0;
  const draft=x=>x.draft?.some?.(Boolean)||Object.values(x.answers||{}).some(Boolean);
  for(const [i,b] of Object.entries(remote)){
   if(!/^\d+$/.test(i)||!b||typeof b!=='object')continue;
   const a=out[i];
   if(!a){out[i]=b;continue}
   const newer=(b.updated||0)>(a.updated||0);
   const take=!!b.done!==!!a.done?b.done:
    size(a)!==size(b)?size(b)>size(a):!!draft(b)!==!!draft(a)?draft(b):newer;
   const best={...(take?b:a)};
   if(a.passed||b.passed)best.passed=true;
   if(best.done&&(a.ok||b.ok)&&a.ok!==b.ok)out[i]=a.ok?a:b;
   else out[i]=best
  }
  return out
 }
 // A question order and its answers travel as one unit. A stale copy must
 // never rewind a session that has already been continued on this device.
 function mergeRound(local,remote){
  if(!Array.isArray(remote?.log))return local;
  if(!Array.isArray(local?.log))return remote;
  if(local.roundId&&local.roundId===remote.roundId){
   const step=s=>2*s.log.length+Number(!s.checked);
   if(step(local)!==step(remote))return step(local)>step(remote)?local:remote;
   if(local.revision!==remote.revision)return (local.revision||0)>(remote.revision||0)?local:remote
  }else if(!local.done)return local;
  return (remote.changed||0)>(local.changed||0)?remote:local
 }
 // Measurements are independent. A removed measurement stays removed when
 // an older journal is imported, even if it contains other useful rows.
 function mergeLab(left={},right={}){
  const removed=new Set([left,right].flatMap(s=>Array.isArray(s?.removed)?s.removed:[]).filter(id=>typeof id==='string'));
  const byId=new Map();
  for(const s of [left,right])for(const r of Array.isArray(s?.rows)?s.rows:[]){
   if(typeof r?.id==='string'&&Number.isFinite(r.at)&&Array.isArray(r.params)&&!removed.has(r.id)&&!byId.has(r.id))byId.set(r.id,r)
  }
  const rows=[...byId.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
  const next=(left?.changed||0)>(right?.changed||0)?left:right;
  return {...next,rows,removed:[...removed]}
 }
 async function merge(x){
  inspect(x);
  const local=await backup(),incoming=new Map(x.events.map(a=>[a.uid,a])),files=new Map(x.files.map(f=>[f.id,f]));
  local.events.forEach(a=>incoming.set(a.uid,a));
  local.files.forEach(f=>{if(!files.has(f.id)||files.get(f.id).updated<=f.updated)files.set(f.id,f)});
  const combined={...local.values};
  for(const [k,v] of Object.entries(x.values)){
   if(k===prefix+'model'||k===prefix+'remote'||k===prefix+'pending'||k===prefix+'migrated')continue;
   if(Object.values(keys).includes(k)&&combined[k]){
    const old=combined[k],recent=v.attempts>old.attempts;
    const base=recent?{...v}:{...old};
    for(const prop of ['saved','fav','pinned','bookmarks','days','hw'])if(Array.isArray(old[prop])&&Array.isArray(v[prop]))base[prop]=[...new Set([...old[prop],...v[prop]])];
    if(old.answers||v.answers)base.answers={...v.answers,...old.answers};
    for(const prop of ['practice','draft','daily','customExam','mock'])if(old[prop]&&!old[prop].finished)base[prop]=old[prop];
    if(k===keys.ru&&old.papers?.length)base.papers=old.papers.map((p,i)=>p.draft?p:v.papers?.[i]||p);
    combined[k]=base
   }else if(k.startsWith(prefix)&&/^(units|course)\.(ru|math|physics)\.\d+$/.test(k.slice(prefix.length))&&v&&typeof v==='object'){
    combined[k]=combineLessons(combined[k],v)
   }else if(['punctuation.ru','lexicon.ru','morph.ru','formula.math','algebra.math','si.physics'].some(name=>k===prefix+name)){
    combined[k]=mergeRound(combined[k],v)
   }else if(k.startsWith(prefix+'criteria.')){
    const fields={...combined[k]};
    for(const [field,entry] of Object.entries(v||{})){
     if(!/^(?:memo|\d+)$/.test(field)||!Number.isFinite(entry?.t)||typeof entry.v!=='string')continue;
     if(!fields[field]||entry.t>fields[field].t)fields[field]=entry
    }
    combined[k]=fields
   }else if(k.startsWith(prefix+'experiment.physics.')){
    combined[k]=mergeLab(combined[k],v)
   }else if(k.startsWith(prefix+'report.physics.')){
    const old=combined[k];
    if(!old||(!old.done&&v?.done)||(Boolean(old.done)===Boolean(v?.done)&&(old.changed||0)<(v?.changed||0)))combined[k]=v
   }else if(k===prefix+'plan'&&Array.isArray(v)){
    const slots=new Map(v.map(a=>[a.id,a]));
    for(const a of combined[k]||[]){
     const b=slots.get(a.id);
     if(!b){slots.set(a.id,a);continue}
     const best=(b.updated||b.done||0)>(a.updated||a.done||0)?b:a;
     const changes=new Map([...(b.history||[]),...(a.history||[])].map(c=>[c.id,c]));
     slots.set(a.id,{...best,history:[...changes.values()].sort((a,b)=>a.time-b.time)})
    }
    combined[k]=[...slots.values()]
   }else if(combined[k]===undefined||!Object.keys(combined[k]||{}).length)combined[k]=v
  }
  for(const [s,key] of Object.entries(keys)){
   const data=combined[key];if(!data)continue;
   const log=[...incoming.values()].filter(a=>a.s===s).sort((a,b)=>a.t-b.t);
   if(!log.length)continue;
   const done=new Set(data.done),wrong=new Set(data.wrong);
   for(const a of log)if(typeof a.id==='number'&&!a.legacy){
    if(a.ok){done.add(a.id);wrong.delete(a.id)}else wrong.add(a.id)
   }
   data.done=[...done];data.wrong=[...wrong];
   if(s==='ru'&&data.history){const prior=new Set(data.history.map(a=>a.time+':'+a.id));for(const a of log)if(!a.legacy&&typeof a.id==='number'&&!prior.has(a.t+':'+a.id))data.history.push({id:a.id,time:a.t,ok:a.ok,raw:a.raw,source:a.source,guess:a.guess});data.history.sort((a,b)=>a.time-b.time);data.attempts=Math.max(data.attempts,data.history.length)}
  }
  const old=Object.fromEntries(Object.keys(combined).map(k=>[k,localStorage.getItem(k)]));
  try{
   for(const [k,v] of Object.entries(combined))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
   await Promise.all([...incoming.values()].filter(a=>!events.some(l=>a.uid===l.uid)).map(a=>access('answers','put',a.uid,a)));
   await Promise.all([...files.values()].map(f=>access('files','put',f.id,f)));
   const marked=doc('migrated');for(const [s,k] of Object.entries(keys))if(combined[k]&&x.events.some(a=>a.s===s))marked[s]=1;put('migrated',marked)
  }catch(err){
   for(const [k,v] of Object.entries(old))if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
   throw Error('Не удалось сохранить. Проверь свободное место. Резервная копия доступна.')
  }
 }
 const result=t=>{const area=$('#syncInfo');if(area)area.textContent=t};
 async function preview(x,rev){
  inspect(x);if(!counts(x)&&!x.events.length&&!x.files.length&&!x.values[prefix+'plan']?.length&&!Object.keys(x.values).length)throw Error('Файл пуст.');
  show('Объединение данных',note('Входящая копия от '+new Date(x.stamp).toLocaleString('ru')+' · Записей '+x.events.length+' · Файлов '+x.files.length)+note('Сейчас в журнале '+events.length+'. Повторяющиеся записи сохранятся один раз. Останутся текущие настройки и активные черновики. Для заметок выбирается последняя версия. Снимок до слияния сохранится на устройстве.')+
   wrap(btn('mergeData','Объединить и перезагрузить','solid')+btn('exit','Отмена'))+'<p id="syncInfo" role="status"></p>');
  H.mergeData=async()=>{try{$('[data-ax="mergeData"]').disabled=true;await merge(x);if(rev!==undefined)put('remote',{rev});location.reload()}catch(err){result(err.message)}}
 }
 pageFn('sync',()=>{
  show('Данные и синхронизация',note('Прогресс хранится в этом браузере. В общий файл входят три предмета, личные заметки, изображения и диалоги. Храни его приватно.')+
   wrap(btn('exportFull','Скачать JSON','solid')+btn('chooseFile','Импорт JSON')+btn('makeCopy','Снимок')+btn('nav:transfer','Старый формат предмета'))+
   '<input type="file" hidden accept=".json" id="dataImport"><div class="axRow" id="versions"></div>'+
   '<h3>Приложение и офлайн</h3><div id="installArea"></div>'+
   wrap(btn('model','Настроить репетитора'))+
   '<details><summary>Личный сервер · добровольно</summary>'+note('Синхронизация передаёт на твой сервер полную копию, включая диалоги. Сначала войди и проверь версию на сервере.')+
   field('Пароль сервера',input('syncPassword','','password','autocomplete="current-password"'))+
   wrap(btn('login','Войти')+btn('pull','Сравнить и загрузить')+btn('push','Отправить копию')+btn('logout','Выйти'))+'</details><div id="syncInfo" role="status"></div>');
  $('#dataImport').onchange=async ev=>{try{const f=ev.target.files[0];if(!f)return;if(f.size>50000000)throw Error('Файл больше 50 МБ.');await preview(parse(await f.text()))}catch(err){result(err.message)}};
  for(const [key,name] of [['initial','До обновления'],['last','Последний снимок']])access('snapshots','get',key).then(x=>{if(x&&$('#versions'))$('#versions').insertAdjacentHTML('beforeend',btn('loadCopy:'+key,name))}).catch(A.saveError);
  A.install?.()
 });
 H.exportFull=()=>A.download('Слово-'+A.iso(day())+'.json',JSON.stringify(bundle()),'application/json');
 H.chooseFile=()=>$('#dataImport').click();
 H.makeCopy=async()=>{await backup();A.rerun();result('Снимок сохранён')};
 H.loadCopy=async key=>{const x=await access('snapshots','get',key);if(x)await preview({format:'slovo-academy',version:1,files:[],events:[],...x})};
 async function request(path,body,method){
  const r=await fetch('/api/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
  if(!r.ok)throw Error(({409:'На сервере другая версия. Сначала сравни и объедини данные.',401:'Требуется вход.',503:'Модуль сервера выключен.'})[r.status]||'Личный сервер недоступен.');
  return r.json()
 }
 for(const k of ['login','logout','pull','push'])H[k]=async()=>{
  try{
   if(k==='login'){const password=$('#syncPassword').value;$('#syncPassword').value='';await request('login',{password});return result('Вход выполнен.')}
   if(k==='logout'){await request('logout',{});put('remote',{});return result('Сеанс завершён.')}
   if(k==='pull'){const r=await request('progress');if(!r.data){put('remote',{rev:0});return result('На сервере пока нет данных.')}return await preview(parse(JSON.stringify(r.data)),r.rev)}
   if(!navigator.onLine){put('queued',true);return result('Отправка запланирована после восстановления связи.')}
   const r=await request('progress',{rev:doc('remote').rev||0,data:bundle()},'PUT');put('remote',{rev:r.rev});put('queued',false);result('Сохранена версия '+r.rev)
  }catch(err){result(err.message)}
 };
 window.addEventListener('online',()=>{if(doc('queued',false))H.push()});
 Object.assign(A,{bundle,merge,inspect})
})(School);
