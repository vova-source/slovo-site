'use strict';
const physSections=["Все разделы","Механика","Колебания и волны","МКТ и термодинамика","Электричество","Магнетизм и индукция","Оптика","Квантовая и ядерная физика","Измерения и эксперимент","Общая физика"];
const physThemes=[
  [1,"Кинематика"],
  [1,"Нахождение величин по графику"],
  [1,"Кинематические связи"],
  [1,"Динамика"],
  [1,"Динамика и законы Ньютона"],
  [1,"Закон всемирного тяготения"],
  [1,"Сила трения"],
  [1,"Равнодействующая сил"],
  [1,"Упругость и закон Гука"],
  [1,"Импульс и закон сохранения импульса"],
  [1,"Закон сохранения импульса, второй закон Ньютона в импульсной форме"],
  [1,"Работа и мощность"],
  [1,"Энергия и закон сохранения энергии"],
  [1,"Законы сохранения"],
  [1,"Статика. Равновесие тел"],
  [1,"Статика"],
  [1,"Гидростатика: закон Паскаля и сила Архимеда"],
  [1,"Гидростатика"],
  [1,"Статика и гидростатика"],
  [2,"Колебания"],
  [2,"Волны"],
  [2,"Колебания и волны"],
  [2,"Электромагнитные колебания"],
  [3,"МКТ"],
  [3,"МКТ и молекулярная физика"],
  [3,"Молекулярная физика"],
  [3,"Уравнение состояния идеального газа"],
  [3,"Газовые законы"],
  [3,"Термодинамика"],
  [3,"Тепловая физика"],
  [3,"Влажность"],
  [4,"Электрическое поле"],
  [4,"Конденсаторы"],
  [4,"Постоянный ток"],
  [4,"Электричество"],
  [5,"Магнитное поле"],
  [5,"Электромагнитная индукция"],
  [5,"Катушки индуктивности"],
  [6,"Оптика"],
  [6,"Геометрическая оптика"],
  [6,"Законы преломления и отражения света"],
  [6,"Тонкие линзы"],
  [7,"Строение атома"],
  [7,"Квантовая физика"],
  [7,"Распады и ядерные реакции"],
  [7,"Ядерная физика"],
  [8,"Погрешность прямых измерений"],
  [8,"Погрешность косвенных измерений"],
  [8,"Экспериментальное исследование"],
  [9,"Теоретические утверждения"]
].map(([section,title],id)=>({id,section,title,rows:typeof taskBank==='undefined'?[]:taskBank.filter(t=>t[2]===title)}));

function physToggle(){
 return `<div class="physToggle" role="group" aria-label="Группировка заданий">
 ${['По номерам','По темам'].map((v,i)=>`<button aria-pressed="${!!state.byTheme===!!i}" data-do="byTheme:${i}">${v}${!!state.byTheme===!!i?'<span id="count" aria-live="polite"></span>':''}</button>`).join('')}</div>`
}
function themeTasks(index){
 const all=physThemes[index].rows;
 return all.filter(t=>group==='one'?t[1]<=firstPart:group==='two'?t[1]>firstPart:true)
}
function physCatalogue(q){
 const done=new Set(state.done),exact=ids.get(+q.replace(/^id\s*/,''));
 const number=q.match(/^(?:задание\s*)?(\d+)$/)?.[1];
 const topicMatches=q&&physThemes.some(g=>normalize(g.title).includes(q));
 let count=0;
 $('#grid').innerHTML=physSections.map((name,s)=>{
  if(!s||filter&&s!==+filter)return '';
  const cards=physThemes.filter(g=>g.section===s).map(g=>{
   const items=themeTasks(g.id),nums=[...new Set(items.map(t=>t[1]))];
   if(!items.length||q&&!(number&&nums.includes(+number))&&!items.includes(exact)&&!normalize(topicMatches?g.title:g.title+' '+name).includes(q))return '';
   const solved=items.filter(t=>done.has(t[0])).length,clips=items.filter(t=>t[8]).length;
   count++;
   return `<article class="physTopic"><div class="row"><span class="num g${(s-1)%5+1}">№ ${nums.join(', ')}</span>
   <small class="${solved===items.length?'ok':''}" ${solved?'style="--solved:'+100*solved/items.length+'%"':''}>${solved} / ${items.length}</small></div>
   <h3>${btn('themeOpen:'+g.id,esc(g.title),'')}</h3>
   <div class="actions">${clips?btn('themeVideos:'+g.id,'Видео · '+clips,'outline','video'):''}${btn('themeOpen:'+g.id,'Решать','soft','pen')}</div></article>`
  }).join('');
  if(!cards)return '';
  if(exact&&(+q>ns.length||/^id/.test(q))&&physThemes.some(g=>g.section===s&&themeTasks(g.id).includes(exact))){
   $('#extra').innerHTML=btn('single:'+exact[0],'Открыть задание · ID '+exact[0],'soft','pen')
  }
  return `<div class="physHeading"><h3>${name}</h3>${btn('formulaMenu:'+(s===9?0:s),s===9?'Все формулы':'Формулы','link','game')}</div>`+cards
 }).join('')||empty();
 $('#count').textContent=count;
}
function themeOpen(index){
 const g=physThemes[index],rows=themeTasks(index),nums=[...new Set(rows.map(t=>t[1]))];
 modal(esc(g.title),`<small>${physSections[g.section]} · ${plural(rows.length,['задание','задания','заданий'])}</small>
 <b>Номер ЕГЭ</b>${sel('themeNum',[['','Все номера · '+nums.join(', ')],...nums.map(n=>[n,'Задание '+n+' · '+rows.filter(t=>t[1]===n).length])],'Номер ЕГЭ')}
 <b>Количество заданий</b><div id="themeAmount"></div>
 ${btn('themeStart:'+index,'Начать тренировку','primary','play')}
 <div class="tags">${btn('formulaMenu:'+(g.section===9?0:g.section),g.section===9?'Все формулы':'Формулы раздела','soft','game')}${rows.some(t=>t[8])?btn('themeVideos:'+index,'Видеоразборы','outline','video'):''}</div>`);
 const change=()=>{
  const n=+$('#themeNum').value,len=rows.filter(t=>!n||t[1]===n).length;
  $('#themeAmount').innerHTML=sel('amount',[...new Set([5,10,15,25,50].map(k=>Math.min(k,len)))].map(k=>[k,k]),'Количество заданий')
 };
 $('#themeNum').onchange=change;change()
}
function themeVideos(index){
 modal(esc(physThemes[index].title),`${btn('themeOpen:'+index,'К тренировке','soft','pen')}<div class="list">${themeTasks(index).filter(t=>t[8]).map(t=>`<div class="lesson"><b>№ ${t[1]} · ID ${t[0]}</b><div class="tags">${link(t[8],'Смотреть разбор','rutube')}${btn('single:'+t[0],'Решить','outline','pen')}</div></div>`).join('')}</div>`)
}

const formulaIndex=new Map(formulaCards.map(card=>[card.id,card]));
const formulaErrors=()=>Array.isArray(state.formulaErrors)?[...new Set(state.formulaErrors.filter(id=>formulaIndex.has(id)))]:[];
const formulaScore=s=>Number.isSafeInteger(state.formulaBest?.[s])?state.formulaBest[s]:0;
const formulaLabel=(s,topic)=>formulaTopics.find(g=>g.key===topic)?.name||(s===-1?'Повтор ошибок':physSections[s]||physSections[0]);
const formulaSeen=()=>new Set(Array.isArray(state.formulaSeen)?state.formulaSeen.filter(id=>formulaIndex.has(id)):[]);
const topicAction=(s,topic)=>topic?'formulaTopic:'+topic:'formulaStart:'+s;
function formulaMenu(section=0){
 quiz=null;
 const errors=formulaErrors(),seen=formulaSeen();
 const choices=physSections.slice(0,9).map((name,s)=>{
  const total=s?formulaCards.filter(c=>c.section===s).length:formulaCards.length;
  const best=state.formulaBest?.[s];
  return `<button class="formulaSection" data-do="formulaStart:${s}" ${s===section?'aria-pressed="true"':''}><span>${name}</span><small>${Number.isInteger(best)?'Рекорд · '+best+'/10':plural(total,['формула','формулы','формул'])}</small>${ic('play')}</button>`
 });
 modal('Формулы',`<div class="formulaIntro"><b>${formulaCards.length} вопросов · ${plural(formulaTopics.length,['тема','темы','тем'])}</b><small>Пройдено ${seen.size} из ${formulaCards.length}</small><div class="barline"><div style="width:${100*seen.size/formulaCards.length}%"></div></div></div>
 ${btn('formulaBook:'+section,'Справочник и выбор темы','soft','book')}
 <b>Играть по разделам · 10 вопросов</b>
 ${section>0?btn('formulaStart:'+section,'Начать · '+formulaLabel(section),'primary','play'):''}
 ${errors.length?btn('formulaStart:-1','Повторить ошибки · '+errors.length,'soft','again'):''}
 <div class="formulaSections">${choices.join('')}</div>`);
}
function formulaStart(section,missed,topic){
 const errors=formulaErrors(),seen=formulaSeen(),g=formulaTopics.find(t=>t.key===topic);
 if(g)section=g.section;
 const pool=shuffle(g?g.ids:formulaCards.filter(c=>!section||c.section===section).map(c=>c.id));
 const prior=pool.filter(id=>errors.includes(id)),fresh=pool.filter(id=>!seen.has(id)&&!errors.includes(id)),known=pool.filter(id=>seen.has(id)&&!errors.includes(id));
 const list=missed||(section===-1?shuffle(errors).slice(0,10):shuffle([...prior.slice(0,3),...fresh,...prior.slice(3),...known].slice(0,10)));
 if(!list.length)return formulaMenu();
 quiz={mode:'formula',section,topic,marks:{},inputs:{},start:Date.now(),list,pos:0,name:'Формулы'};
 formulaPlay()
}
function formulaPlay(){
 const {pos,marks,list}=quiz,card=formulaIndex.get(list[pos]),answered=pos in marks,last=pos===list.length-1;
 if(quiz.choicePos!==pos){quiz.choices=shuffle(card.options);quiz.choicePos=pos}
 const equation=v=>math('~\\displaystyle '+card.left+'='+v+'¤');
 const controls=quiz.choices.map((v,i)=>{
  const yes=v===card.right,chosen=quiz.inputs[pos]===v;
  const style=answered?(yes?'g-yes':chosen?'g-no':'g-muted'):'';
  return `<button data-do="formulaPick:${i}" class="${style}" ${answered?'disabled':''}><span>${i+1}</span><b>${equation(v)}</b>${answered&&(yes||chosen)?ic(yes?'check':'x'):''}</button>`
 }).join('');
 gamePanel('Формулы',`${gameMeter('formula',pos,marks,list.length)}
 <div class="g-problem"><small>${esc(formulaLabel(card.section,quiz.topic))}</small><h3>${esc(card.prompt)}</h3></div>
 <div class="stack" id="answerZone"><div class="g-choices">${controls}</div>
 ${answered?`<div role="status" class="formulaNote ${marks[pos]?'g-yes':'g-no'}"><b>${marks[pos]?'Верно!':'Ошибка. Верный ответ'}</b> ${equation(card.right)}<p>${esc(card.why)}</p></div>
 <div class="continue">${btn(last?'finish':'next',last?'Итоги':'Дальше','g-play g-wide',last?'cup':'play')}</div>`:`<div class="g-under"><small>Выбери формулу</small>${btn('endGame','Завершить игру','link')}</div>`}</div>`);
 const options=dlg.querySelector('.g-choices');
 const fit=()=>{
  if(!options.isConnected)return;
  options.classList.remove('longFormula');
  if([...options.querySelectorAll('.katex')].some(tex=>tex.getBoundingClientRect().width>tex.closest('button').clientWidth-12))options.classList.add('longFormula')
 };
 fit();
 if(document.fonts?.status==='loading')document.fonts.ready.then(fit);
 if(answered)dlg.querySelector('.continue button').focus({preventScroll:true})
}
function formulaPick(i){
 const {pos,marks,choices,inputs,list}=quiz;
 if(quiz.finished||pos in marks||!choices[i])return;
 const card=formulaIndex.get(list[pos]),errors=new Set(formulaErrors());
 inputs[pos]=choices[i];marks[pos]=choices[i]===card.right;
 School.record('formula:'+card.id,marks[pos],inputs[pos],'game',0,{prompt:card.prompt||card.id,key:card.right,mode:'formula'});
 if(marks[pos])errors.delete(card.id);else errors.add(card.id);
 state.formulaErrors=[...errors];state.formulaSeen=[...formulaSeen().add(card.id)];
 if(!state.days.includes(date()))state.days.push(date());
 save();update();formulaPlay();
 dlg.querySelector('.continue').scrollIntoView({block:'nearest'})
}
function formulaAction(key,n,v){
 switch(key){
 case 'byTheme':state.byTheme=!!n;filter='';save();render();break;
 case 'themeOpen':themeOpen(n);break;
 case 'themeVideos':themeVideos(n);break;
 case 'themeStart':{
  const number=+$('#themeNum').value;
  begin(pick(themeTasks(n).filter(t=>!number||t[1]===number),+$('#amount').value),physThemes[n].title);
  break
 }
 case 'formulaMenu':formulaMenu(n);break;
 case 'formulaStart':formulaStart(n);break;
 case 'formulaBook':formulaBook(n);break;
 case 'formulaTopic':formulaStart(0,null,v);break;
 case 'formulaPick':formulaPick(n);break;
 case 'formulaRetry':formulaStart(-1,quiz.list.filter((id,i)=>quiz.marks[i]===false));break;
 default:return false
 }
 return true
}

function formulaBook(s){
 const pickSection=physSections.slice(0,9).map((name,i)=>[i,name]);
 modal('Справочник формул',`<div class="bookSearch"><label class="field">${ic('search')}<input id="seekFormula" type="search" placeholder="Тема или формула" aria-label="Поиск по формулам"></label>${sel('bookSection',pickSection,'Раздел физики')}</div>
 <div class="bookHead"><small id="bookTotal" aria-live="polite"></small>${btn('formulaMenu:0','К разделам','link')}</div><div id="formulaList" class="stack"></div>`);
 $('#bookSection').value=String(s||0);
 const lookup=()=>{
  const q=normalize($('#seekFormula').value),section=+$('#bookSection').value;
  const done=formulaSeen(),errors=formulaErrors();
  let count=0;
  const out=formulaTopics.map(g=>{
   if(section&&g.section!==section)return '';
   const cards=g.ids.map(id=>formulaIndex.get(id)).filter(card=>!q||q.split(' ').every(part=>normalize([g.name,physSections[g.section],card.prompt,card.left+'='+card.right,card.why].join(' ')).includes(part)));
   if(!cards.length)return '';
   count+=cards.length;
   const questions=Math.min(g.ids.length,10);
   const row=document.createElement('div');row.className='formulaGroup';
   row.innerHTML=`<div class="bookTitle"><small>${physSections[g.section]}</small><b>${esc(g.name)}</b>
    <small>Пройдено ${g.ids.filter(id=>done.has(id)).length} из ${g.ids.length}${formulaScore(g.key)?' · Рекорд '+formulaScore(g.key)+'/'+questions:''}</small>
    ${btn('formulaTopic:'+g.key,'Играть · '+questions,'soft','play','Играть · '+g.name)}</div><details><summary>${q?'Найдено':'Посмотреть формулы'} · ${cards.length}</summary><div class="equations"></div></details>`;
   const details=row.querySelector('details');
   function fill(){
    const el=details.querySelector('.equations');
    if(el.childElementCount)return;
    el.innerHTML=cards.map(card=>`<div><b>${esc(card.prompt)}</b>${errors.includes(card.id)?'<small class="bad">Повторить</small>':''}<div class="math">${math('~\\displaystyle '+card.left+'='+card.right+'¤')}</div><p>${esc(card.why)}</p></div>`).join('')
   }
   details.ontoggle=()=>{if(details.open)fill()};
   if(q&&cards.length<12){fill();details.open=true}
   return row
  }).filter(Boolean);
  $('#bookTotal').textContent=plural(count,['вопрос','вопроса','вопросов']);
  $('#formulaList').replaceChildren(...(count?out:['Ничего не найдено. Попробуй другую тему.']))
 };
 $('#bookSection').onchange=lookup;$('#seekFormula').oninput=lookup;lookup()
}
