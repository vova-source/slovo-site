'use strict';
const progressBackupKey=storageKey+'-before-import';
const progressFileLimit=20*1024*1024;
function progressEnvelope(value){
 return {format:'slovo-progress',version:1,storageKey,exportedAt:new Date().toISOString(),state:value};
}
function parseProgress(text){
 if(text.length>progressFileLimit)throw Error('Файл слишком большой (максимум 20 МБ).');
 let file;try{file=JSON.parse(text)}catch{throw Error('Не удалось прочитать JSON-файл.')}
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const fail=()=>{throw Error('Файл прогресса повреждён или имеет неподдерживаемый формат.')};
 if(!obj(file)||file.format!=='slovo-progress'||file.version!==1||file.storageKey!==storageKey||!obj(file.state))fail();
 const s=file.state,id=x=>Number.isSafeInteger(x)&&x>0,num=x=>Number.isFinite(x)&&x>=0;
 function checkTree(x,depth=0){
  if(depth>40)fail();
  if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
   if(['__proto__','prototype','constructor'].includes(k))fail();checkTree(v,depth+1);
  }
 }
 checkTree(s);
 for(const k of ['saved','done','wrong'])if(!Array.isArray(s[k])||!s[k].every(id))fail();
 if(!num(s.attempts)||!obj(s.clips)||!obj(s.answers))fail();
 for(const k of ['clips','answers'])if(!Object.values(s[k]).every(x=>typeof x==='string'))fail();
 const arrays={guesses:id,essaySeen:id,studyDays:Number.isInteger,checks:Number.isInteger,
  history:x=>obj(x)&&id(x.id)&&typeof x.ok==='boolean'&&num(x.time)&&(x.raw===undefined||typeof x.raw==='string'),
  papers:x=>obj(x)&&typeof x.draft==='string'&&Array.isArray(x.checks),
  mockHistory:obj,gameHistory:Array.isArray,pairLog:Array.isArray,pairErrors:Number.isInteger};
 for(const [k,test] of Object.entries(arrays))if(k in s&&(!Array.isArray(s[k])||!s[k].every(test)))fail();
 for(const k of ['games','revisions','due','examDrafts','parts'])if(k in s&&!obj(s[k]))fail();
 for(const g of Object.values(s.games||{}))if(!obj(g)||!num(g.best)||!num(g.played)||!Array.isArray(g.missed)||!Array.isArray(g.seen))fail();
 for(const r of Object.values(s.revisions||{}))if(!obj(r)||!Array.isArray(r.seen)||!Array.isArray(r.jobs))fail();
 if('draft'in s&&typeof s.draft!=='string')fail();
 return s;
}
function downloadProgress(value,suffix=''){
 const url=URL.createObjectURL(new Blob([JSON.stringify(progressEnvelope(value),null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='slovo-progress'+suffix+'-'+new Date().toISOString().slice(0,10)+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function commitProgress(next){
 // A failed write must leave the current progress intact. Keep the backup first.
 const previous=JSON.stringify(state),serialized=JSON.stringify(next);
 localStorage.setItem(progressBackupKey,previous);
 localStorage.setItem(storageKey,serialized);
}
function transferPanel(){
 modal('Перенос прогресса',`<p>Скачай прогресс на старом адресе и загрузи этот файл на новом сайте. В файл войдут результаты, ошибки, избранное, игры и черновики сочинений.</p>
 <p><button class="primary" id="progressExport">Скачать прогресс</button></p>
 <p><label for="progressImport">Загрузить прогресс из файла</label></p>
 <input id="progressImport" type="file" accept=".json,application/json">
 <p class="muted">Загрузка заменит прогресс в этом браузере. Перед заменой будет сохранена резервная копия. Файл содержит твои черновики — храни его у себя.</p>
 <div id="progressPreview"></div><p id="progressMessage" role="status" aria-live="polite"></p>
 <button class="outline" id="progressBackup">Скачать копию перед последним импортом</button>`);
 $('progressExport').onclick=()=>downloadProgress(state);
 $('progressBackup').onclick=()=>{
  try{const raw=localStorage.getItem(progressBackupKey);if(!raw)throw Error('Резервной копии пока нет.');downloadProgress(JSON.parse(raw),'-backup')}
  catch(e){$('progressMessage').textContent=e.message}
 };
 $('progressImport').onchange=async e=>{
  const input=e.target,file=input.files[0];$('progressPreview').replaceChildren();$('progressMessage').textContent='';
  if(!file)return;
  try{
   if(file.size>progressFileLimit)throw Error('Файл слишком большой (максимум 20 МБ).');
   const next=parseProgress(await file.text());
   if(!input.isConnected||input.files[0]!==file)return;
   $('progressPreview').innerHTML=`<p>В файле: ${next.attempts} попыток, ${next.saved.length} тем в избранном. Текущий прогресс будет заменён.</p><button class="primary" id="progressConfirm">Заменить прогресс</button>`;
   $('progressConfirm').onclick=()=>{
    try{commitProgress(next)}catch{ $('progressMessage').textContent='Не удалось сохранить файл. Текущий прогресс не изменён. Скачай его и освободи место в браузере.';return }
    location.reload();
   };
  }catch(e){if(input.isConnected)$('progressMessage').textContent=e.message}
 };
}
$('transfer').onclick=transferPanel;
