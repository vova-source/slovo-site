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
 function editor(x){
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
   paint();area.focus();area.setSelectionRange(a,b)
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
   draw()
  };
  H.closeGrid=()=>{grid.hidden=true;grid.innerHTML='';area.readOnly=false;area.focus()};
  H.insertGrid=()=>{
   let [a,b]=bounds;
   const pipe=v=>tokens(v).map((t,i)=>i%2?t:t.replaceAll('|','\\|')).join('');
   const s=(a&&area.value[a-1]!=='\n'?'\n':'')+data.map(r=>r.map(pipe).join('|')).join('\n')+(area.value[b]&&area.value[b]!=='\n'?'\n':'');
   H.closeGrid();area.setRangeText(s,a,b,'end');area.oninput()
  };
  paint();return ()=>sortedMarks(marks,area.value.length)
 }
 A.tex=tex;A.text=text;
 const entries=()=>[...docs.values()].filter(x=>x.type==='note'&&!x.deleted).sort((a,b)=>Number(b.fav)-Number(a.fav)||b.updated-a.updated);
 pageFn('notes',(n,id)=>{
  show('Мои заметки',wrap(btn('editNote:new:'+(n||0)+':'+(id||0),'Создать','solid')+btn('exportNotes','Экспорт'))+
   input('noteQuery','','search','placeholder="Текст, тег или категория"')+wrap(btn('noteFilter:all','Все')+btn('noteFilter:fav','Избранное')+btn('noteFilter:Формула','Формулы')+btn('noteFilter:Правило','Правила')+btn('noteFilter:Исключение','Исключения'))+'<div id="myNotes"></div>');
  let filter='';
  const paint=()=>{
   const q=$('#noteQuery').value.toLowerCase();
   const results=entries().filter(x=>(!n||+n===x.n&&x.s===sub)&&(!id||+id===x.task)&&(!filter||filter==='all'||(filter==='fav'?x.fav:x.category===filter))&&[x.name,x.text,x.tags,x.category].join(' ').toLowerCase().includes(q));
   $('#myNotes').innerHTML=results.map(x=>'<article class="axItem"><b>'+e(x.name)+'</b>'+note(A.names[x.s]+(x.n?' · № '+x.n:'')+' · '+x.category+' · '+x.tags)+'<div class="paperNote c'+Number(x.color)+'">'+format(x.text,x.highlights)+'</div>'+(x.image&&/^data:image\/(png|jpeg|webp);base64,/.test(x.image)?'<img alt="Изображение заметки" src="'+e(x.image)+'">':'')+wrap(btn('editNote:'+x.id,'Изменить')+btn('starNote:'+x.id,x.fav?'★ В избранном':'☆ В избранное')+(x.s===sub&&x.task?btn('redo:'+x.task,'Задача'):'')+btn('removeNote:'+x.id,'Удалить','plain'))+'</article>').join('')||note('Подходящих заметок пока нет.')
  };
  H.noteFilter=v=>{filter=v;paint()};$('#noteQuery').oninput=paint;paint()
 });
 H.starNote=id=>{const x=docs.get(id);file({...x,fav:!x.fav});A.rerun()};
 H.removeNote=id=>{if(confirm('Удалить заметку?')){file({...docs.get(id),deleted:true});A.rerun()}};
 H.exportNotes=()=>A.download('Слово-заметки.json',JSON.stringify(entries()),'application/json');
 H.saveWhy=async id=>{
  if(!ru)try{await A.ensure(A.topic(+id))}catch{return alert('Разбор не загрузился. Повтори при подключении к сети.')}
  const t=item(+id);file({type:'note',s:sub,n:t.n,task:+id,name:A.title(t.n),category:'Правило',text:text(t.why()),tags:'разбор',color:0});A.run('notes:'+t.n)
 };
 H.editNote=(key,n,id)=>{
  const x=docs.get(key)||{s:sub,n:+n,task:+id,type:'note'};
  show('Конспект','<form class="axStack" id="noteForm">'+field('Заголовок',input('noteName',x.name,'text','required maxlength="160"'))+wrap(field('Категория',select('noteType',['Заметка','Формула','Правило','Исключение'],x.category))+field('Фон заметки',select('noteColor',[[0,'Без цвета'],[1,'Синий'],[2,'Жёлтый'],[3,'Зелёный']],x.color)))+field('Тема',select('noteTopic',[[0,'Без темы'],...A.book[x.s].map((t,i)=>[i+1,t[0]])],x.n))+
   field('Метки',input('noteTags',x.tags))+
   wrap(btn('noteGrid','Таблица')+[1,2,3,0].map(c=>btn('noteMark:'+c,colors[c],c?'axMark'+c:'plain')).join(''))+
   '<textarea id="noteBody" required aria-label="Текст конспекта">'+e(x.text)+'</textarea><div class="axStack" id="noteGrid" hidden></div><span id="noteStatus" aria-live="polite"></span>'+
   note('Выдели текст и нажми на цвет. Для формулы используй $…$. Чтобы изменить таблицу, поставь в неё курсор и нажми «Таблица».')+
   '<input type="file" id="noteImage" accept="image/png,image/jpeg,image/webp"><div id="notePreview"></div><button class="axBtn solid">Сохранить</button></form>');
  const getMarks=editor(x);
  $('#noteForm').onsubmit=async ev=>{
   ev.preventDefault();if(!$('#noteGrid').hidden){$('#noteStatus').textContent='Сначала вставь таблицу в текст или отмени её редактирование.';return}const pic=$('#noteImage').files[0];
   if(pic&&(pic.size>2000000||!/^image\/(png|jpeg|webp)$/.test(pic.type)))return alert('Выбери PNG, JPEG или WebP до 2 МБ.');
   const updated={...x,n:+$('#noteTopic').value,name:$('#noteName').value,text:$('#noteBody').value,highlights:getMarks(),category:$('#noteType').value,tags:$('#noteTags').value,color:$('#noteColor').value};
   if(pic)updated.image=await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.readAsDataURL(pic)});
   await file(updated);A.run('notes')
  }
 };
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
  H.essayTools=()=>{
   const t=area.value,advice=[];
   if(wordCount(t)<150)advice.push(essayGoal(wordCount(t))+'. Добавь пояснения к примерам.');
   if(/([а-яё]{3,})\s+\1(?=[,\s.!])/iu.test(t))advice.push('Возможен повтор слова. Перечитай соседние фразы.');
   if(!/поэтому|таким образом|оба примера|противопостав|дополня|сопостав/i.test(t))advice.push('Проверь, объяснена ли смысловая связь между примерами.');
   if((t.match(/«/g)||[]).length!==(t.match(/»/g)||[]).length)advice.push('Проверь парность кавычек.');
   const criteria=['Позиция автора','Комментарий с двумя примерами, пояснениями и связью','Своё отношение и обоснование','Фактическая точность','Логика','Этика','Орфография','Пунктуация','Грамматика','Речевые нормы'];
   const key='rubric.'+id;
   show('Самопроверка № 27',note('План — позиция автора, два примера и их связь, своё мнение с обоснованием, вывод.')+note('Предварительно · '+essayWords(wordCount(t))+'. Автоматические подсказки не заменяют эксперта.')+advice.map(note).join('')+criteria.map((v,i)=>'<label><input class="axCriterion" type="checkbox" '+(A.doc(key)[i]?'checked':'')+'>К'+(i+1)+' · '+v+'</label>').join('')+'<a target="_blank" rel="noopener" href="https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/ru_11_2027.zip">Критерии ФИПИ 2027</a>');
   all('.axCriterion').forEach((b,i)=>b.onchange=()=>A.put(key,{...A.doc(key),[i]:b.checked}))
  }
 }
})(School);
