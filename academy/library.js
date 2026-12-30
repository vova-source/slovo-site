'use strict';
((A)=>{
 const {ru,sub,docs,file,btn,wrap,show,hide,field,input,select,pageFn,handlers:H,item,note,$,all,safe:e}=A;
 const text=html=>{const div=document.createElement('div');div.innerHTML=html;return div.textContent.trim()};
 const tex=s=>window.katex?katex.renderToString(s,{throwOnError:false,trust:false,maxSize:20,maxExpand:250}):e(s);
 const colors=['Снять выделение','Синий','Жёлтый','Зелёный'];
 function sortedMarks(marks,length){
  return (Array.isArray(marks)?marks:[]).filter(m=>m&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&m.start>=0&&m.end<=length&&m.start<m.end&&[1,2,3].includes(m.color)).sort((a,b)=>a.start-b.start)
 }
 // Paired formula delimiters protect absolute values and other TeX containing a vertical bar.
 const tokens=s=>s.split(/(\$[^$\n]+\$)/g);
 function cells(line){
  const list=[''];
  for(const [i,part] of tokens(line).entries()){
   if(i%2){list[list.length-1]+=part;continue}
   const bits=part.split(/(?<!\\)\|/);
   list[list.length-1]+=bits.shift();list.push(...bits)
  }
  return list
 }
 function format(s,marks){
  const selection=sortedMarks(marks,s.length);
  let offset=0,table=false,html='';
  function inline(value){
   let result='';
   for(const [i,t] of tokens(value).entries()){
    const last=offset+t.length;
    if(i%2)result+=tex(t.slice(1,-1));
    else{
     let cursor=offset;
     const escape=(a,b)=>e(s.slice(a,b).replaceAll('\\|','|'));
     for(const m of selection){
      if(m.end<=cursor)continue;
      if(m.start>=last)break;
      const left=Math.max(cursor,m.start),right=Math.min(last,m.end);
      result+=escape(cursor,left)+'<mark class="axMark'+m.color+'">'+escape(left,right)+'</mark>';cursor=right
     }
     result+=escape(cursor,last)
    }
    offset=last
   }
   return result
  }
  const close=()=>{if(table){html+='</tbody></table></div>';table=false}};
  for(const line of s.split('\n')){
   const parts=cells(line);
   if(parts.length>1){
    if(!table){html+='<div tabindex="0" class="axScroll axNoteTable"><table><tbody>';table=true}
    html+='<tr>'+parts.map((cell,j)=>{if(j)offset++;return '<td>'+inline(cell)+'</td>'}).join('')+'</tr>'
   }else{close();html+='<div class="axNoteLine">'+(inline(line)||'<br>')+'</div>'}
   offset++
  }
  close();return html
 }
 function editor(x,changed){
  const area=$('#noteBody'),grid=$('#noteGrid'),preview=$('#notePreview'),status=$('#noteStatus');
  let old=area.value,marks=sortedMarks(x.highlights,old.length),data=[],bounds;
  const paint=()=>{preview.innerHTML=format(area.value,marks);preview.className='paperNote c'+Number($('#noteColor').value)};
  const split=(start,end,delta)=>marks.flatMap(m=>{
   if(m.end<=start)return [m];
   if(m.start>=end)return [{...m,start:m.start+delta,end:m.end+delta}];
   return [...(m.start<start?[{...m,end:start}]:[]),...(m.end>end?[{...m,start:end+delta,end:m.end+delta}]:[])]
  });
  area.oninput=()=>{
   const next=area.value;
   let left=0,right=0;
   while(left<old.length&&old[left]===next[left])left++;
   while(right<Math.min(old.length,next.length)-left&&old[old.length-1-right]===next[next.length-1-right])right++;
   marks=split(left,old.length-right,next.length-old.length);old=next;paint()
  };
  $('#noteColor').onchange=paint;
  H.noteMark=value=>{
   const a=area.selectionStart,b=area.selectionEnd;
   if(a===b){status.textContent='Сначала выдели фрагмент в тексте.';area.focus();return}
   marks=split(a,b,0);
   if(+value)marks.push({start:a,end:b,color:+value});
   status.textContent=+value?'Выделение видно в предпросмотре.':'Выделение снято.';
   paint();area.focus();area.setSelectionRange(a,b);changed()
  };
  function draw(){
   const rowCount=data.length,colCount=data[0].length;
   grid.innerHTML='<div class="axScroll"><table><tbody>'+data.map((row,i)=>'<tr>'+row.map((v,j)=>'<td>'+input('cell-'+i+'-'+j,v,'text','aria-label="Строка '+(i+1)+', столбец '+(j+1)+'"')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
    wrap(btn('noteSize:row','+ Строка')+btn('noteSize:col','+ Столбец')+(rowCount>1?btn('noteSize:lessRow','− Строка'):'')+(colCount>2?btn('noteSize:lessCol','− Столбец'):''))+
    wrap(btn('insertGrid','Вставить в текст','solid')+btn('closeGrid','Отмена'));
   grid.oninput=ev=>{const [,i,j]=ev.target.id.split('-');data[i][j]=ev.target.value};
   grid.onkeydown=ev=>{if(ev.key==='Enter'&&ev.target.tagName==='INPUT')ev.preventDefault()}
  }
  H.noteGrid=()=>{
   if(!grid.hidden)return;
   const value=area.value,pos=area.selectionStart,lines=value.split('\n'),index=value.slice(0,pos).split('\n').length-1;
   let first=index,last=index;
   if(cells(lines[index]).length>1){
    while(first>0&&cells(lines[first-1]).length>1)first--;
    while(last<lines.length-1&&cells(lines[last+1]).length>1)last++;
    data=lines.slice(first,last+1).map(line=>cells(line).map(s=>s.replaceAll('\\|','|')));
    const width=data.reduce((n,r)=>Math.max(n,r.length),2);
    data.forEach(r=>{while(r.length<width)r.push('')});
    const left=lines.slice(0,first).reduce((n,l)=>n+l.length+1,0);
    bounds=[left,left+lines.slice(first,last+1).join('\n').length]
   }else{data=[['',''],['','']];bounds=[pos,pos]}
   grid.hidden=false;area.readOnly=true;draw();$('#cell-0-0').focus()
  };
  H.noteSize=mode=>{
   if(mode==='row')data.push(Array(data[0].length).fill(''));
   if(mode==='col')data.forEach(row=>row.push(''));
   if(mode==='lessRow'&&data.length>1&&(!data.at(-1).some(Boolean)||confirm('Убрать последнюю строку с данными?')))data.pop();
   if(mode==='lessCol'&&data[0].length>2&&(!data.some(r=>r.at(-1))||confirm('Убрать последний столбец с данными?')))data.forEach(row=>row.pop());
   draw();changed()
  };
  function closeGrid(){grid.hidden=true;grid.innerHTML='';area.readOnly=false;area.focus()}
  H.closeGrid=()=>{closeGrid();changed()};
  H.insertGrid=()=>{
   let [a,b]=bounds;
   const pipe=v=>tokens(v).map((t,i)=>i%2?t:t.replaceAll('|','\\|')).join('');
   const s=(a&&area.value[a-1]!=='\n'?'\n':'')+data.map(r=>r.map(pipe).join('|')).join('\n')+(area.value[b]&&area.value[b]!=='\n'?'\n':'');
   closeGrid();area.setRangeText(s,a,b,'end');area.oninput();changed()
  };
  const saved=x.grid;
  if(saved&&Array.isArray(saved.rows)&&saved.rows.length&&saved.rows.every(row=>Array.isArray(row)&&
   row.length>=2&&row.length===saved.rows[0].length&&row.every(v=>typeof v==='string'))&&
   Array.isArray(saved.bounds)&&saved.bounds.length===2&&saved.bounds.every(Number.isInteger)&&
   saved.bounds[0]>=0&&saved.bounds[0]<=saved.bounds[1]&&saved.bounds[1]<=area.value.length){
   data=saved.rows.map(row=>row.slice());bounds=saved.bounds.slice();
   grid.hidden=false;area.readOnly=true;draw()
  }
  paint();
  return ()=>({highlights:sortedMarks(marks,area.value.length),
   grid:grid.hidden?undefined:{bounds,rows:data.map(row=>row.slice())}})
 }
 A.tex=tex;A.text=text;
 // Keep drafts separate from saved notes. A newer deletion record prevents
 // restoring an older draft when two full progress backups are merged.
 const pending=new Map(),failed=new Set();
 function warnIfLost(ev){ev.preventDefault();ev.returnValue=true}
 function forgetFailure(id){
  failed.delete(id);
  if(!failed.size)window.removeEventListener('beforeunload',warnIfLost)
 }
 const stamp=x=>Math.max(Date.now(),(x?.updated||0)+1);
 const drafts=()=>[...new Map([...docs,...pending]).values()].filter(x=>x.type==='noteDraft'&&!x.deleted&&
  Object.hasOwn(A.names,x.s)&&typeof x.text==='string'&&typeof x.name==='string').sort((a,b)=>b.updated-a.updated);
 const removed=x=>({id:x.id,type:'noteDraft',deleted:true,updated:stamp(x)});
 async function writeFiles(rows){
  await A.importRows([],rows);
  for(const row of rows)docs.set(row.id,row)
 }
 H.discardNote=async id=>{
  const draft=drafts().find(d=>d.id===id);
  if(!draft||!confirm('Удалить черновик? Сохранённая заметка останется без изменений.'))return;
  try{
   await writeFiles([removed(draft)]);pending.delete(id);forgetFailure(id);
   if($('#myNotes'))A.rerun()
  }catch{alert('Не удалось удалить черновик. Попробуй ещё раз.')}
 };
 function draftList(list){
  if(!list.length)return '';
  return '<h3>Черновики</h3>'+list.map(x=>'<article class="axItem"><b>'+e(x.name.trim()||'Без названия')+'</b>'+
   note(A.names[x.s]+(x.n?' · № '+x.n:'')+' · '+(pending.has(x.id)?'В этой вкладке':new Date(x.updated).toLocaleString('ru',{dateStyle:'short',timeStyle:'short'})))+
   wrap(btn('editNote:'+x.id,'Продолжить','solid')+btn('discardNote:'+x.id,'Удалить черновик','plain'))+'</article>').join('')
 }
 const entries=()=>[...docs.values()].filter(x=>x.type==='note'&&!x.deleted).sort((a,b)=>Number(b.fav)-Number(a.fav)||b.updated-a.updated);
 // Keep filters in the tab for this list only. Search text never enters history.
 const categories=['Заметка','Формула','Правило','Исключение'];
 let listView;
 pageFn('notes',(n,id)=>{
  const context=(n||0)+'/'+(id||0);
  if(listView?.context!==context)listView={context,query:'',filter:'all'};
  const view=listView;
  show('Мои заметки',wrap(btn('editNote:new:'+(n||0)+':'+(id||0),'Создать','solid')+btn('exportNotes','Экспорт'))+
   input('noteQuery',view.query,'search','aria-label="Поиск по заметкам" placeholder="Текст, тег или категория" autocomplete="off"')+
   '<div class="axRow" id="noteFilters" role="group" aria-label="Фильтр заметок">'+btn('noteFilter:all','Все')+btn('noteFilter:fav','Избранное')+btn('noteFilter:Формула','Формулы')+btn('noteFilter:Правило','Правила')+btn('noteFilter:Исключение','Исключения')+'</div>'+
   '<div id="noteMatches" hidden><span role="status"></span>'+btn('resetNotes','Сбросить','plain')+'</div><section id="axNoteDrafts"></section><div id="myNotes"></div>');
  const paint=()=>{
   const filter=view.filter,q=view.query.trim().toLowerCase();
   for(const b of all('#noteFilters button'))b.setAttribute('aria-pressed',String(b.dataset.ax==='noteFilter:'+filter));
   const matches=x=>(!n||(+n===x.n||+n===x.origin)&&x.s===sub)&&(!id||+id===x.task)&&(!filter||filter==='all'||(filter==='fav'?x.fav||docs.get(x.target)?.fav:x.category===filter))&&[x.name,x.text,x.tags,x.category].join(' ').toLowerCase().includes(q);
   const results=entries().filter(matches),waiting=drafts().filter(matches);
   $('#noteMatches').hidden=!q&&filter==='all';
   $('#noteMatches span').textContent='Найдено · '+(results.length+waiting.length);
   $('#axNoteDrafts').innerHTML=draftList(waiting);
   $('#myNotes').innerHTML=results.map(x=>'<article class="axItem"><b>'+e(x.name)+'</b>'+note(A.names[x.s]+(x.n?' · № '+x.n:'')+' · '+x.category+(x.tags?' · '+x.tags:''))+'<div class="paperNote c'+Number(x.color)+'">'+format(x.text,x.highlights)+'</div>'+(x.image&&/^data:image\/(png|jpeg|webp);base64,/.test(x.image)?'<img alt="Изображение заметки" src="'+e(x.image)+'">':'')+wrap(btn('editNote:'+x.id,'Изменить')+btn('starNote:'+x.id,x.fav?'★ В избранном':'☆ В избранное')+(x.s===sub&&x.task?btn('redo:'+x.task,'Задача'):'')+btn('removeNote:'+x.id,'Удалить','plain'))+'</article>').join('')||(waiting.length?'':note('Подходящих заметок пока нет.'))
  };
  H.noteFilter=v=>{view.filter=v;paint()};
  H.resetNotes=()=>{view.filter='all';view.query=$('#noteQuery').value='';paint();$('#noteQuery').focus()};
  $('#noteQuery').oninput=ev=>{view.query=ev.target.value;paint()};paint()
 });
 H.starNote=id=>{const x=docs.get(id);file({...x,fav:!x.fav});A.rerun()};
 H.removeNote=id=>{if(confirm('Удалить заметку?')){file({...docs.get(id),deleted:true});A.rerun()}};
 H.exportNotes=()=>A.download('Слово-заметки.json',JSON.stringify(entries()),'application/json');
 H.saveWhy=async id=>{
  if(!ru||dataFor(+id).hw?.why?.chunk)try{await A.ensure(A.topic(+id))}catch{return alert('Разбор не загрузился. Повтори при подключении к сети.')}
  const t=item(+id);file({type:'note',s:sub,n:t.n,task:+id,name:A.title(t.n),category:'Правило',text:text(t.why()),tags:'разбор',color:0});A.run('notes:'+t.n)
 };
 pageFn('editNote',(key,n,id)=>{
  let draft=key==='new'?null:drafts().find(d=>d.id===key||d.target===key);
  const x=draft||(key!=='new'&&docs.get(key))||{s:sub,n:+n||0,task:+id||0,type:'note',
   category:categories.includes(listView?.filter)?listView.filter:categories[0]};
  const draftId=draft?.id||'draft-'+A.uid(),origin=draft?.origin??x.n;
  const original=draft?draft.target:x.id,baseUpdated=draft?draft.baseUpdated:x.updated;
  show('Конспект','<form class="axStack" id="noteForm">'+
   field('Заголовок',input('noteName',x.name,'text','required maxlength="160" placeholder="Название заметки"'))+
   '<textarea id="noteBody" required aria-label="Текст конспекта" placeholder="Текст конспекта">'+e(x.text)+'</textarea>'+
   '<div id="noteTools" class="axRow" role="group" aria-label="Оформление текста">'+btn('noteGrid','Таблица')+
   [1,2,3,0].map(c=>btn('noteMark:'+c,colors[c],c?'axMark'+c:'plain')).join('')+'</div>'+
   '<div class="axStack" id="noteGrid" hidden></div><span id="noteStatus" aria-live="polite"></span>'+
   '<span class="axNote" id="noteSaveState" role="status">'+(draft?'Черновик открыт':'')+'</span>'+
   '<button type="submit" class="axBtn solid">Сохранить</button>'+
   wrap(field('Категория',select('noteType',categories,x.category))+
   field('Фон заметки',select('noteColor',[[0,'Без цвета'],[1,'Синий'],[2,'Жёлтый'],[3,'Зелёный']],x.color)))+
   field('Тема',select('noteTopic',[[0,'Без темы'],...A.book[x.s].map((t,i)=>[i+1,t[0]])],x.n))+
   field('Метки',input('noteTags',x.tags))+
   field('Изображение','<input type="file" id="noteImage" aria-label="Изображение для заметки" accept="image/png,image/jpeg,image/webp">')+
   '<div id="notePicture" hidden><img alt="Изображение заметки"><button type="button" class="axBtn plain">Убрать изображение</button></div>'+
   note('Выдели текст и нажми на цвет. Для формулы используй $…$. Чтобы изменить таблицу, поставь в неё курсор и нажми «Таблица».')+
   '<div id="notePreview"></div></form>');
  const form=$('#noteForm'),status=$('#noteSaveState'),pic=$('#noteImage'),photo=$('#notePicture');
  const submit=form.querySelector('button.solid[type="submit"]');
  const state=editor(x,changed);
  let image=/^data:image\/(png|jpeg|webp);base64,/.test(x.image)?x.image:'',saving=false,loading=false;
  const message=s=>{if(status.textContent!==s)status.textContent=s};
  const fields=()=>{
   const val=id=>form.querySelector('#'+id).value;
   return {s:x.s,task:+x.task||0,n:+val('noteTopic'),name:val('noteName'),text:val('noteBody'),
    category:val('noteType'),tags:val('noteTags'),color:val('noteColor'),image,...state()}
  };
  async function changed(){
   if(saving)return;
   const data=fields();
   if(!draft&&!data.name&&!data.text&&!data.image&&!data.tags&&!data.grid)return;
   const row=draft={...data,id:draftId,type:'noteDraft',target:original,baseUpdated,origin,updated:stamp(draft)};
   pending.set(draftId,row);
   try{
    await writeFiles([row]);
    if(pending.get(draftId)!==row)return;
    pending.delete(draftId);forgetFailure(draftId);
    message('Черновик сохранён на устройстве')
   }catch{
    if(pending.get(draftId)!==row)return;
    failed.add(draftId);window.addEventListener('beforeunload',warnIfLost);
    message('Черновик пока только в этой вкладке. Проверь свободное место и попробуй сохранить ещё раз.')
   }
  }
  form.oninput=ev=>{if(ev.target!==pic)changed()};
  function previewImage(){
   photo.hidden=!image;
   if(image)photo.querySelector('img').src=image;
   else photo.querySelector('img').removeAttribute('src')
  }
  previewImage();
  photo.querySelector('button').onclick=()=>{image='';pic.value='';previewImage();changed()};
  pic.onchange=()=>{
   const file=pic.files[0];if(!file)return;
   if(file.size>2000000||!/^image\/(png|jpeg|webp)$/.test(file.type)){
    pic.value='';message('Выбери PNG, JPEG или WebP до 2 МБ.');return
   }
   const reader=new FileReader();
   loading=submit.disabled=pic.disabled=photo.querySelector('button').disabled=true;
   reader.onloadend=()=>{
    loading=submit.disabled=pic.disabled=photo.querySelector('button').disabled=false;
    if(!reader.result){message('Не удалось прочитать изображение. Выбери файл ещё раз.');return}
    image=reader.result;previewImage();changed()
   };
   reader.readAsDataURL(file)
  };
  form.onsubmit=async ev=>{
   ev.preventDefault();
   if(loading||saving)return;
   const data=fields();
   if(data.grid){$('#noteStatus').textContent='Сначала вставь таблицу в текст или отмени её редактирование.';return}
   if(!data.name.trim()||!data.text.trim()){
    message('Нужны заголовок и текст заметки.');form.querySelector(!data.name.trim()?'#noteName':'#noteBody').focus();return
   }
   saving=submit.disabled=true;form.inert=true;
   try{
    let saved=original?await A.access('files','get',original):null;
    if(original&&(saved?.type!=='note'||saved.deleted||saved.updated!==baseUpdated)){
     if(!confirm('Исходная заметка изменилась или была удалена. Сохранить эту версию отдельно?'))return;
     saved=null
    }
    const record={...saved,...data,id:saved?.id||A.uid(),type:'note',updated:stamp(saved)};
    const rows=[record];if(draft)rows.push(removed(draft));
    await writeFiles(rows);pending.delete(draftId);forgetFailure(draftId);
    if(!form.closest('dialog[open]'))return;
    if($('#academy .axTop [data-ax="back"]'))H.back();
    else{hide();A.run('notes')}
   }catch{
    message('Не удалось сохранить заметку. Проверь доступное место и повтори попытку.');
    status.scrollIntoView({block:'nearest'})
   }finally{saving=submit.disabled=false;form.inert=false}
  }
 });
 A.essay=()=>{
  const id=activeId(),area=$('#draft'),passage=$('#panel .passage');
  if(!area)return;
  if(passage){passage.closest('details').open=true;const pair=document.createElement('div');pair.className='essayPair';$('#essay').before(pair);pair.append(passage.closest('details'),$('#essay'))}
  area.before(Object.assign(document.createElement('div'),{innerHTML:wrap(btn('essayTools','План и проверка')+btn('version','Сохранить версию')+btn('versions','История')+btn('docx','DOCX')+btn('printEssay','PDF')+(passage?btn('quote','Цитировать'):''))}));
  const versions=()=>[...docs.values()].filter(x=>x.type==='essay'&&x.task===id).sort((a,b)=>b.updated-a.updated);
  const capture=()=>{if(area.value.trim()&&area.value!==versions()[0]?.text)file({type:'essay',task:id,s:sub,text:area.value})};
  area.addEventListener('change',capture);
  H.version=()=>{capture();H.versions()};
  H.versions=()=>show('Версии сочинения',versions().map(x=>'<details><summary>'+new Date(x.updated).toLocaleString('ru')+' · '+essayWords(wordCount(x.text))+'</summary><p>'+e(x.text)+'</p>'+btn('restoreEssay:'+x.id,'Восстановить')+'</details>').join('')||note('Нет сохранённых версий.'));
  H.restoreEssay=k=>{capture();area.value=docs.get(k).text;area.dispatchEvent(new Event('input',{bubbles:true}));hide()};
  H.quote=()=>{
   const s=getSelection();if(!s.toString()||!passage.contains(s.anchorNode)||!passage.contains(s.focusNode))return alert('Выдели цитату в исходном тексте.');
   const quote=s.toString();H.mark();area.setRangeText('«'+quote+'»',area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input',{bubbles:true}))
  };
  H.docx=()=>A.word(area.value);
  H.printEssay=()=>{const w=window.open('','_blank');if(w){w.document.title='Сочинение';w.document.body.style.whiteSpace='pre-wrap';w.document.body.textContent=area.value;w.print()}};
  H.essayTools=()=>A.reviewEssay(id,area);
  const review='criteria.ru.27.'+id;
  area.addEventListener('input',()=>{
   const prev=A.doc(review);
   if(prev[12]?.v!=='edited'&&Object.values(prev).some(entry=>entry?.v))
    A.put(review,{...prev,12:{v:'edited',t:Date.now()}})
  })
 }
})(School);
