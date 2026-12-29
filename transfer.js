'use strict';
const progressBackupKey=storageKey+'-before-import';
const progressFileLimit=20*1024*1024;
function currentView(){
 return {theme:document.documentElement.classList.contains('dark')?'dark':'light',
  page,query:$('query').value,section:$('section').value,
  route:$('games').hidden?'':location.hash.slice(1),round};
}
function progressEnvelope(value,view){
 if(view)return {format:'slovo-progress',version:2,storageKey,exportedAt:new Date().toISOString(),state:value,view};
 return {format:'slovo-progress',version:1,storageKey,exportedAt:new Date().toISOString(),state:value};
}
function parseProgress(text,full=false){
 if(text.length>progressFileLimit)throw Error('Файл слишком большой (максимум 20 МБ).');
 let file;try{file=JSON.parse(text)}catch{throw Error('Не удалось прочитать JSON-файл.')}
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const fail=()=>{throw Error('Файл прогресса повреждён или имеет неподдерживаемый формат.')};
 if(!obj(file)||file.format!=='slovo-progress'||![1,2].includes(file.version)||file.storageKey!==storageKey||!obj(file.state))fail();
 const s=file.state,id=x=>Number.isSafeInteger(x)&&x>0,num=x=>Number.isFinite(x)&&x>=0;
 function checkTree(x,depth=0){
  if(depth>40)fail();
  if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
   if(['__proto__','prototype','constructor'].includes(k))fail();checkTree(v,depth+1);
  }
 }
 checkTree(file);
 if('_restoreView' in s)fail();
 if(file.version===2){
  const v=file.view;
  if(!obj(v)||!['light','dark'].includes(v.theme)||!['all','saved','hw','wrong'].includes(v.page)||
   !['query','section','route'].every(k=>typeof v[k]==='string'))fail();
  const r=v.round;
  if(r!==null){
   if(!obj(r)||typeof r.id!=='string'||!Object.hasOwn(wordLists,r.id)||!Array.isArray(r.deck)||
    !r.deck.length||r.deck.length>10||!r.deck.every(w=>wordLists[r.id].includes(w))||
    !Number.isInteger(r.index)||r.index<0||r.index>=r.deck.length||
    !Array.isArray(r.answers)||![r.index,r.index+1].includes(r.answers.length)||
    !r.answers.every(a=>typeof a==='boolean')||!num(r.streak)||!num(r.longest)||typeof r.review!=='boolean')fail();
  }
 }
 for(const k of ['saved','done','wrong'])if(!Array.isArray(s[k])||!s[k].every(id))fail();
 if(!num(s.attempts)||!obj(s.clips)||!obj(s.answers))fail();
 for(const k of ['clips','answers'])if(!Object.values(s[k]).every(x=>typeof x==='string'))fail();
 const arrays={gameFollowups:x=>obj(x)&&typeof x.group==='string'&&typeof x.word==='string'&&Number.isInteger(x.remaining)&&x.remaining>0&&x.remaining<=3&&(x.skip===undefined||Number.isInteger(x.skip)&&x.skip>=0&&x.skip<=2),guesses:id,essaySeen:id,studyDays:Number.isInteger,checks:Number.isInteger,
  history:x=>obj(x)&&id(x.id)&&typeof x.ok==='boolean'&&num(x.time)&&(x.raw===undefined||typeof x.raw==='string'),
  papers:x=>obj(x)&&typeof x.draft==='string'&&Array.isArray(x.checks),
  mockHistory:obj,gameHistory:Array.isArray,pairLog:Array.isArray,pairErrors:Number.isInteger};
 for(const [k,test] of Object.entries(arrays))if(k in s&&(!Array.isArray(s[k])||!s[k].every(test)))fail();
 for(const k of ['games','revisions','due','examDrafts','parts'])if(k in s&&!obj(s[k]))fail();
 for(const g of Object.values(s.games||{}))if(!obj(g)||!num(g.best)||!num(g.played)||!Array.isArray(g.missed)||!Array.isArray(g.seen))fail();
 for(const r of Object.values(s.revisions||{}))if(!obj(r)||!Array.isArray(r.seen)||!Array.isArray(r.jobs))fail();
 if('draft'in s&&typeof s.draft!=='string')fail();
 return full?file:s;
}
function downloadProgress(value,suffix='',view=currentView()){
 const url=URL.createObjectURL(new Blob([JSON.stringify(progressEnvelope(value,view))],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='slovo-progress'+suffix+'-'+new Date().toISOString().slice(0,10)+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function commitProgress(next,view,previousView){
 // A failed write must leave the current progress intact. Keep the backup first.
 const previous=JSON.stringify(previousView?progressEnvelope(state,previousView):state);
 const serialized=JSON.stringify(view?{...next,_restoreView:view}:next);
 localStorage.setItem(progressBackupKey,previous);
 localStorage.setItem(storageKey,serialized);
}
function transferPanel(){
 modal('Перенос русского языка',`<p>Скачай файл на этом устройстве. На другом открой «Перенести русский язык» и выбери этот файл. Переносятся ответы, статистика, ошибки, избранное, тренировки, варианты, игры, черновики, ссылки, фильтры и тема.</p>
 <p><button class="primary" id="progressExport">Скачать данные по русскому</button></p>
 <p><label for="progressImport">Загрузить данные из файла</label></p>
 <input id="progressImport" type="file" accept=".json,application/json">
 <p class="muted">После подтверждения данные в этом браузере будут заменены. Перед заменой будет сохранена резервная копия. Файл содержит твои черновики — храни его у себя.</p>
 <div id="progressPreview"></div><p id="progressMessage" role="status" aria-live="polite"></p>
 <button class="outline" id="progressBackup">Скачать копию перед последним импортом</button>`);
 $('progressExport').onclick=()=>downloadProgress(state);
 $('progressBackup').onclick=()=>{
  try{const raw=localStorage.getItem(progressBackupKey);if(!raw)throw Error('Резервной копии пока нет.');const back=JSON.parse(raw);if(back.format==='slovo-progress')downloadProgress(back.state,'-backup',back.view);else downloadProgress(back,'-backup',null)}
  catch(e){$('progressMessage').textContent=e.message}
 };
 $('progressImport').onchange=async e=>{
  const input=e.target,file=input.files[0];$('progressPreview').replaceChildren();$('progressMessage').textContent='';
  if(!file)return;
  try{
   if(file.size>progressFileLimit)throw Error('Файл слишком большой (максимум 20 МБ).');
   const imported=parseProgress(await file.text(),true),next=imported.state;
   if(!input.isConnected||input.files[0]!==file)return;
   $('progressPreview').innerHTML=`<p>В файле: ${next.attempts} попыток, ${next.saved.length} тем в избранном. ${imported.version===2?(imported.view.theme==='dark'?'Тёмная':'Светлая')+' тема.':'Старый файл. Тема не изменится.'} Данные будут заменены.</p><button class="primary" id="progressConfirm">Восстановить данные</button>`;
   $('progressConfirm').onclick=()=>{
    try{commitProgress(next,imported.view,currentView())}catch{ $('progressMessage').textContent='Не удалось сохранить файл. Текущий прогресс не изменён. Скачай его и освободи место в браузере.';return }
    history.replaceState(null,'',location.pathname+location.search);location.reload();
   };
  }catch(e){if(input.isConnected)$('progressMessage').textContent=e.message}
 };
}
$('transfer').onclick=transferPanel;
function restoreView(v){
 if(!v)return;
 if(document.documentElement.classList.contains('dark')!==(v.theme==='dark'))$('themeToggle').click();
 switchPage(v.page);
 $('query').value=v.query;$('section').value=v.section;draw();
 if(!v.route)return;
 const r=v.round;
 const route=r?r.id+(r.review?'-retry':''):['letters','spelling-modes'].includes(v.route)?v.route:'games';
 history.replaceState(null,'','#'+(r?'games':route));gameRoute();
 if(!r)return;
 history.replaceState(null,'','#'+route);
 round=r;
 if(!spellingModes[r.id])r.savedChoices=Array.isArray(r.q?.choices)?r.q.choices:null;
 showQuestion();
 if(r.answers.length>r.index){
  const key=spellingModes[r.id]?r.q.correct:r.id==='stress'?String(r.q.correct):r.deck[r.index].toLowerCase()[r.q.correct];
  showGameFeedback(r,r.choice,key,r.answers[r.index],r.index===r.deck.length-1);
 }
}
if(state._restoreView&&!School.start.failed){
 const view=state._restoreView;
 delete state._restoreView;
 restoreView(view);persist();
}
