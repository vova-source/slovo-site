'use strict';
((A)=>{
 const {keys,sub,doc,get,put,prefix,$,all,safe:e,day,date,btn,wrap,field,input,show,hide,pageFn,handlers:H,note,access,events,docs}=A;
 const deviceOnly=new Set(['model','remote','pending','migrated','queued'].map(k=>prefix+k));
 const values=()=>Object.fromEntries(Object.entries(A.snapshot()).filter(([k])=>!deviceOnly.has(k)));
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
 async function backup(manual=false){
  const x=JSON.parse(JSON.stringify(await currentBundle()));
  if(manual)await A.saveSnapshot(x);
  else await access('snapshots','put','premerge',x);
  return x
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
   if(deviceOnly.has(k))continue;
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
  const marked=doc('migrated');
  for(const [s,k] of Object.entries(keys))if(combined[k]&&x.events.some(a=>a.s===s))marked[s]=1;
  combined[prefix+'migrated']=marked;
  const old=Object.fromEntries(Object.keys(combined).map(k=>[k,localStorage.getItem(k)]));
  try{
   for(const [k,v] of Object.entries(combined))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
   const seen=new Set(events.map(a=>a.uid));
   const updates=[...files.values()].filter(f=>!docs.has(f.id)||docs.get(f.id).updated<f.updated);
   await A.importRows([...incoming.values()].filter(a=>!seen.has(a.uid)),updates)
  }catch(err){
   for(const k of Object.keys(old))if(localStorage.getItem(k)!==old[k])localStorage.removeItem(k);
   for(const [k,v] of Object.entries(old))if(v!==null&&localStorage.getItem(k)!==v)localStorage.setItem(k,v);
   throw Error('Не удалось сохранить. Проверь свободное место. Резервная копия доступна.')
  }
 }
 const result=t=>{const area=$('#syncInfo');if(area)area.textContent=t};
 const slots=[['last','Последний снимок'],['previous','Предыдущий снимок'],['older','Третий по давности'],['premerge','Перед объединением'],['initial','До обновления']];
 const timestamp=x=>new Date(x.stamp).toLocaleString('ru',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const full=x=>({format:'slovo-academy',version:1,files:[],events:[],...x});
 const nonempty=x=>x.events?.length||x.files?.length||Object.keys(x.values||{}).length;
 const readCopy=async key=>{
  if(!slots.some(([k])=>key===k))throw Error('Снимок не найден.');
  const x=await access('snapshots','get',key);
  if(!x)throw Error('Снимок недоступен. Открой раздел заново.');
  for(const k of deviceOnly)delete x.values[k];
  return full(x)
 };
 async function listCopies(){
  const target=$('#versions');
  if(!target)return;
  let html='';
  for(const [key,name] of slots){
   const x=await access('snapshots','get',key);
   if(!target.isConnected)return;
   if(!x||!nonempty(x))continue;
   html+='<div class="axItem"><strong>'+name+'</strong>'+note(timestamp(x)+' · Записей в журнале '+(x.events?.length||0))+
    wrap(btn('loadCopy:'+key,'Посмотреть')+btn('downloadCopy:'+key,'Скачать JSON','plain'))+'</div>'
  }
  target.innerHTML=html||note('Снимков ещё нет. Нажми «Снимок», чтобы сохранить текущее состояние.')
 }
 function recoverable(x){
  const notes=new Map();
  for(const d of docs.values())if(d.type==='note'&&!d.deleted){
   for(const id of new Set([d.id,d.restoreId].filter(Boolean))){
    if(!notes.has(id))notes.set(id,[]);
    notes.get(id).push(d)
   }
  }
  const same=(a,b)=>['name','text','image','tags','category','color','n','task','highlights'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));
  return x.files.filter(f=>f.type==='note'&&!f.deleted&&typeof f.text==='string'&&Object.hasOwn(keys,f.s)&&
   !notes.get(f.id)?.some(d=>same(f,d)))
 }
 function notePicker(list){
  if(!list.length)return '';
  return '<details id="recoverNotes"><summary>Вернуть отдельную заметку · '+list.length+'</summary><div class="axStack">'+
   note('Старая версия появится отдельной записью в «Моих заметках». Текущие записи и результаты не изменятся.')+
   '<label class="axField">Заметка<select id="copyNote">'+A.opt(list.map((f,i)=>[i,A.names[f.s]+' · '+(f.name||'Без названия')]),0)+'</select></label>'+
   '<div id="copyPreview" class="axNoteLine"></div>'+btn('recoverNote','Вернуть копию в заметки')+'</div></details>'
 }
 function connectPicker(list){
  const pick=$('#copyNote');if(!pick)return;
  const update=()=>{
   const f=list[+pick.value];
   $('#copyPreview').textContent=f.text.slice(0,500)+(f.text.length>500?'…':'')+(f.image?'\nЕсть изображение':'');
   $('[data-ax="recoverNote"]').disabled=false
  };
  pick.onchange=update;update();
  H.recoverNote=async()=>{
   const f=list[+pick.value],button=$('[data-ax="recoverNote"]');
   if(button.disabled)return;
   button.disabled=true;pick.disabled=true;
   const copy={...f,restoreId:f.id,id:A.uid(),updated:Date.now()};
   try{
    await access('files','put',copy.id,copy);
    docs.set(copy.id,copy);
    if(button.isConnected){
     pick.selectedOptions[0].disabled=true;pick.disabled=false;
     $('#restoredLink').hidden=false;result('Копия сохранена в «Моих заметках».')
    }
   }catch{
    pick.disabled=false;button.disabled=false;result('Не удалось сохранить копию. Проверь свободное место.')
   }
  }
 }
 async function preview(x,rev){
  inspect(x);if(!counts(x)&&!x.events.length&&!x.files.length&&!x.values[prefix+'plan']?.length&&!Object.keys(x.values).length)throw Error('Файл пуст.');
  const list=recoverable(x),known=new Set(events.map(a=>a.uid));
  const fresh=new Set(x.events.filter(a=>!known.has(a.uid)).map(a=>a.uid)).size;
  show('Восстановление данных',note('Копия от '+timestamp(x)+' · Записей '+x.events.length+' · Файлов '+x.files.length)+
   note('Сейчас в журнале '+events.length+'. Добавится записей при объединении · '+fresh+'.')+
   note('Сохранятся текущие настройки и активные черновики. Для заметок выбирается последняя версия. Перед объединением на этом устройстве останется отдельный снимок.')+
   notePicker(list)+'<div id="syncInfo" role="status"></div>'+'<div id="restoredLink" hidden>'+btn('notes','Мои заметки','plain')+'</div>'+
   wrap(btn('mergeData','Объединить и перезагрузить','solid')+btn('sync','Отмена')));
  connectPicker(list);
  H.mergeData=async()=>{
   const button=$('[data-ax="mergeData"]');if(button.disabled)return;
   try{
    button.disabled=true;result('Сохраняю снимок и объединяю записи…');
    await merge(x);if(rev!==undefined){put('remote',{rev});setQueue(false)}location.reload()
   }catch(err){button.disabled=false;result(err.message)}
  }
 }
 pageFn('sync',()=>{
  show('Данные и синхронизация',note('Прогресс хранится в этом браузере. В общий файл входят три предмета, личные заметки, изображения и диалоги. Храни его приватно.')+
   wrap(btn('exportFull','Скачать JSON','solid')+btn('chooseFile','Импорт JSON')+btn('makeCopy','Снимок')+btn('nav:transfer','Старый формат предмета'))+
   '<input type="file" hidden accept=".json" id="dataImport"><details id="snapshotHistory"><summary>Снимки и восстановление</summary>'+note('Здесь хранятся три последних ручных снимка и копия перед последним объединением. При очистке браузера эти копии исчезнут. Для переноса скачай JSON.')+'<div id="versions"></div></details>'+
   '<h3>Приложение и офлайн</h3><div id="installArea"></div>'+
   wrap(btn('model','Настроить репетитора'))+
   '<div id="axQueue" role="status"></div>'+(remoteEnabled?'<details id="axPersonal"><summary>Личный сервер · добровольно</summary>'+note('Сначала войди и сравни версии. «Отправить копию» передаёт все предметы и диалоги на твой сервер. Без сети отправка последней версии отложится до подключения. Её можно отменить.')+
   field('Пароль сервера',input('syncPassword','','password','autocomplete="current-password"'))+
   wrap(btn('login','Войти')+btn('pull','Сравнить и загрузить')+btn('push','Отправить копию')+btn('logout','Выйти'))+'</details>':note('На этом адресе доступен перенос через файл. Скачай JSON и открой его через «Импорт JSON» на другом устройстве.'))+
   '<div id="syncInfo" role="status"></div>');
  queuedStatus();
  $('#dataImport').onchange=async ev=>{try{const f=ev.target.files[0];if(!f)return;ev.target.value='';if(f.size>50000000)throw Error('Файл больше 50 МБ.');await preview(parse(await f.text()))}catch(err){result(err.message)}};
  const history=$('#snapshotHistory');
  history.ontoggle=()=>{if(history.open)listCopies().catch(A.saveError)};
  A.install?.()
 });
 H.exportFull=async()=>{
  let x;
  try{x=await currentBundle()}catch{result('Полный журнал недоступен. Скачиваются записи из открытой вкладки.');x=bundle()}
  A.download('Слово-'+A.iso(day())+'.json',JSON.stringify(x),'application/json')
 };
 H.chooseFile=()=>$('#dataImport').click();
 H.makeCopy=async()=>{
  const b=$('[data-ax="makeCopy"]');if(b.disabled)return;
  try{
   b.disabled=true;await backup(true);
   if(!b.isConnected)return;
   const history=$('#snapshotHistory');
   if(history.open)await listCopies();else history.open=true;
   result('Снимок сохранён')
  }catch{result('Снимок не создан. Проверь свободное место или скачай JSON.')}
  finally{b.disabled=false}
 };
 H.loadCopy=async key=>{try{await preview(await readCopy(key))}catch(err){result(err.message)}};
 H.downloadCopy=async key=>{
  try{
   const x=await readCopy(key);
   A.download('Слово-снимок-'+new Date(x.stamp).toISOString().slice(0,19).replaceAll(':','-')+'.json',JSON.stringify(x),'application/json')
  }catch(err){result(err.message)}
 };
 async function currentBundle(){
  // Other open subjects can have written results since this tab loaded.
  if(!await A.ready)throw Error('Полный журнал недоступен. Проверь доступ к данным браузера.');
  const [answers,files]=await Promise.all(['answers','files'].map(t=>access(t,'getAll')));
  const x=bundle(),byId=new Map(answers.map(a=>[a.uid,a])),byFile=new Map(files.map(f=>[f.id,f]));
  for(const a of x.events)byId.set(a.uid,a);
  for(const f of x.files)if(!byFile.has(f.id)||byFile.get(f.id).updated<f.updated)byFile.set(f.id,f);
  return {...x,events:[...byId.values()].sort((a,b)=>a.t-b.t),files:[...byFile.values()]}
 }
 const remoteEnabled=window.isSecureContext&&/^https?:$/.test(location.protocol)&&!['xn--b1arjbl.online','www.xn--b1arjbl.online'].includes(location.hostname)&&!location.hostname.endsWith('.github.io');
 const queue=()=>doc('queued',false);
 const revision=()=>doc('remote').rev||0;
 const queueCopy={
  pending:'После подключения отправится последняя копия с этого устройства.',
  conflict:'На сервере другая версия. Сравни и объедини её с текущей, затем отправь копию заново.',
  login:'Войди на личный сервер и повтори отправку.',
  paused:'Отправка приостановлена. Проверь соединение и повтори отправку.'
 };
 function queuedStatus(){
  const box=$('#axQueue');if(!box)return;
  const q=queue();
  box.innerHTML=q?note(queueCopy[q.state]||queueCopy.paused)+wrap(btn('cancelQueue','Отменить отправку')):''
 }
 const setQueue=v=>{const ok=put('queued',v);queuedStatus();return ok};
 H.cancelQueue=()=>{if(setQueue(false))result('Отложенная отправка отменена.')};
 async function request(path,body,method){
  if(!remoteEnabled)throw Error('Личный сервер на этом адресе недоступен.');
  const r=await fetch('/api/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error'});
  if(!r.ok)throw Object.assign(Error(({409:queueCopy.conflict,401:'Требуется вход.',503:'Модуль сервера выключен.'})[r.status]||'Личный сервер недоступен.'),{status:r.status});
  return r.json()
 }
 let sending=false;
 async function sendCopy(automatic){
  if(sending||!remoteEnabled||!A.loaded)return;
  const q=queue(),rev=automatic?q.rev:revision();
  if(automatic&&(q.state!=='pending'||!navigator.onLine))return;
  if(!navigator.onLine){
   if(setQueue({id:A.uid(),state:'pending',rev}))result(queueCopy.pending);
   return
  }
  sending=true;
  const current=()=>!q||queue()?.id===q.id;
  const push=$('[data-ax="push"]');
  if(push)push.disabled=true;
  try{
   // Verify the session and revision first, before sending any local work.
   const server=await request('progress'),data=await currentBundle();
   if(!current())return;
   if(server.rev!==rev||revision()!==rev||server.data&&server.data.format!=='slovo-academy')throw Object.assign(Error(queueCopy.conflict),{status:409});
   const button=$('[data-ax="cancelQueue"]');if(button)button.disabled=true;
   const r=await request('progress',{rev,data},'PUT');
   if(r.rev!==rev+1)throw Error('Сервер не подтвердил запись.');
   put('remote',{rev:r.rev});if(current())setQueue(false);result('Сохранена версия '+r.rev)
  }catch(err){
   if(!current())return;
   const state=err.status===409?'conflict':err.status===401?'login':err instanceof TypeError?'pending':'paused';
   if(automatic||q||state==='pending'||state==='conflict')setQueue({id:A.uid(),state,rev});
   result(state==='pending'?queueCopy.pending:err.message)
  }finally{sending=false;if(push)push.disabled=false}
 }
 const send=automatic=>{
  const run=()=>sendCopy(automatic);
  return navigator.locks?navigator.locks.request('slovo-academy-upload',run):run()
 };
 A.resumeSync=()=>{
  if(remoteEnabled&&A.loaded&&navigator.onLine&&queue()?.state==='pending')return send(true)
 };
 for(const k of ['login','logout','pull','push'])H[k]=async()=>{
  try{
   if(k==='login'){const password=$('#syncPassword').value;$('#syncPassword').value='';await request('login',{password});return result('Вход выполнен.')}
   if(k==='logout'){setQueue(false);await request('logout',{});put('remote',{});return result('Сеанс завершён.')}
   if(k==='pull'){const r=await request('progress');if(!r.data){put('remote',{rev:0});return result('На сервере пока нет данных.')}return await preview(parse(JSON.stringify(r.data)),r.rev)}
   return await send(false)
  }catch(err){result(err.message)}
 };
 window.addEventListener('online',A.resumeSync);
 window.addEventListener('storage',ev=>{if(ev.key===prefix+'queued')queuedStatus()});
 Object.assign(A,{bundle,merge,inspect})
})(School);
