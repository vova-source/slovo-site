'use strict';
((A)=>{
 const {safe:e,doc,put,btn,note,wrap,all,$}=A;
 // Distilled self-review questions for the 2027 Russian demo. No teacher marks are written here.
 const literacy=['Ошибок нет','1–2 ошибки','3–4 ошибки','5 ошибок или больше'];
 const issues=['Ошибок нет','Есть ошибка'];
 const rows=[
  ['Позиция автора',['Сформулирована верно','Нет или искажена'],'Запиши в одном предложении, как автор отвечает на вопрос из задания. Проверь, что это его мысль, а не реплика героя.'],
  ['Комментарий',['Два пояснённых примера и объяснённая связь','Два пояснённых примера без разбора связи','Один пояснённый пример','Нет пояснённых примеров'],'Подбери два эпизода из текста. Объясни, что показывает каждый и как вместе они раскрывают мысль автора.'],
  ['Своё отношение',['Сформулировано, обосновано и есть аргумент','Есть обоснование без примера или только аргумент','Только согласие, нет позиции и доводов или уход от темы'],'Объясни свою позицию. Приведи самостоятельный пример из жизни, литературы или истории и покажи, что он доказывает.'],
  ['Фактическая точность',issues,'Сверь имена, события, цитаты и детали с текстом. Проверь факты в собственном аргументе.'],
  ['Логика',['Ошибок нет','1–2 ошибки','3 ошибки или больше'],'После каждого примера задай вопрос «Что это доказывает?». Проверь, нет ли противоречия между тезисом и выводом.'],
  ['Этика',issues,'Замени оскорбления и резкие обобщения точным описанием поступка и его последствий.'],
  ['Орфография',literacy,'Выпиши слова, в написании которых сомневаешься. Сверь их с орфографическим словарём.'],
  ['Пунктуация',literacy,'Отметь грамматические основы и границы частей сложного предложения. Проверь вводные слова и цитаты.'],
  ['Грамматика',literacy,'Проверь связь подлежащего со сказуемым, падежи зависимых слов и построение предложений с оборотами.'],
  ['Речевые нормы',literacy,'Прочитай абзац вслух. Удали лишние повторы и уточни, к кому относится каждое местоимение.']
 ];
 function hints(text,area){
  const findings=[],seen=new Set();
  function mark(index,span,code,advice){
   if(seen.has(index)||findings.length>=16)return;
   seen.add(index);findings.push({index,span,code,advice})
  }
  // Keep UTF-16 offsets aligned with the textarea. Quoted passages are not the student's wording.
  const clean=text.replace(/«[^»]*»|“[^”]*”|„[^“]*“|"[^"\n]*"/g,s=>'#'.repeat(s.length));
  const checks=[
   [/(?<!\p{L})([\p{L}]{3,})(?:[ \t\u00a0]+\1)+(?!\p{L})/giu,'К10 · Повтор','Если повтор не нужен для усиления мысли, оставь одно слово.'],
   [/(?<!\p{L})главн(?:ая|ую|ой)\s+сут(?:ь|и|ью)(?!\p{L})/giu,'К10 · Лишнее слово','Проверь, можно ли убрать определение. Слово «суть» уже передаёт основной смысл.'],
   [/(?<!\p{L})согласно\s+(?:приказа|закона|указа|плана|договора|решения|распоряжения|правил|условий)(?!\p{L})/giu,'К9 · Падеж','После «согласно» нужно задать вопрос «чему?». Например, «согласно плану» или «согласно условиям».'],
   [/(?<!\p{L})оплат(?:ить|ил[аио]?|ят|ит|им|ите)\s+за\s+(?:проезд|обучение|покупку|билет|услуги)(?!\p{L})/giu,'К9 · Управление','Проверь связь глагола с дополнением. Можно оплатить проезд или заплатить за проезд.'],
   [/(?<!\p{L})более\s+(?:лучше|хуже|интереснее|важнее|сильнее|сложнее|красивее)(?!\p{L})/giu,'К9 · Степень сравнения','Выбери одну форму сравнения. Например, «интереснее» или «более интересный».']
  ];
  for(const [pattern,code,advice] of checks){
   let count=0;
   for(const match of clean.matchAll(pattern)){
    mark(match.index,match[0],code,advice);
    if(++count===3)break
   }
  }
  const first=/(?<!\p{L})во[-‑]первых(?!\p{L})/iu.exec(clean);
  const second=/(?<!\p{L})во[-‑]вторых(?!\p{L})/iu.exec(clean);
  if(second&&(!first||first.index>second.index))
   mark(second.index,second[0],'К5 · Порядок доводов','Ранее нет «во-первых». Проверь, ясно ли читателю, где начинается первый довод.');
  const side=/(?<!\p{L})с одной стороны(?!\p{L})/iu.exec(clean);
  if(side&&!/(?<!\p{L})с другой(?!\p{L})/iu.test(clean.slice(side.index)))
   mark(side.index,side[0],'К5 · Сопоставление','Проверь, показал ли ты вторую сторону вопроса. Если сопоставления нет, начни сразу с тезиса.');
  const quotes=[];
  for(const m of text.matchAll(/[«»]/g)){
   if(m[0]==='«')quotes.push(m.index);
   else if(quotes.length)quotes.pop();
   else mark(m.index,'»','К8 · Кавычки','Проверь, где начинается цитата. Не нашлась открывающая кавычка.')
  }
  for(const i of quotes)mark(i,'«','К8 · Кавычки','Проверь конец цитаты. Не нашлась закрывающая кавычка.');
  if(!findings.length)return '';
  findings.sort((a,b)=>a.index-b.index);
  A.handlers.essayJump=k=>{
   const found=findings[+k];if(!found||text!==area.value)return;
   A.hide();area.focus();area.setSelectionRange(found.index,found.index+found.span.length);
   area.scrollIntoView({block:'center',behavior:'instant'})
  };
  return '<details id="essayHints"><summary>Проверить в тексте · '+findings.length+'</summary>'+
   note('Это возможные недочёты. Проверь их в контексте. Подсказки не уменьшают оценку.')+
   findings.map(({index,span,code,advice},i)=>{
    const left=Math.max(0,index-32),right=index+span.length;
    return '<article class="axItem"><strong>'+e(code)+'</strong><div>'+(left?'…':'')+e(text.slice(left,index))+
     '<mark>'+e(span.length>72?span.slice(0,72)+'…':span)+'</mark>'+e(text.slice(right,right+32))+(text.length>right+32?'…':'')+'</div>'+
     note(advice)+wrap(btn('essayJump:'+i,'Выделить в черновике'))+'</article>'
   }).join('')+'</details>'
 }
 const options=['Есть опора на исходный текст','Только пересказ или переписанный текст','Работа не по данному тексту'];
 const choices=(labels,v)=>A.opt([['','Выбери ответ'],...labels.map((s,i)=>[String(labels.length-i-1),s])],v??'');
 A.reviewEssay=(id,area)=>{
  const text=area.value,count=wordCount(text),key='criteria.ru.27.'+id,checks='rubric.'+id;
  const saved=doc(key),legacy=doc(checks);
  let edited=saved[12]?.v==='edited';
  const save=(i,v)=>put(key,{...doc(key),[i]:{v,t:Date.now()}});
  const stage=rows.map(([title,labels],i)=>{
   const k=i+1;
   const name='К'+k+' · '+title;
   return '<section class="axEssayLine"><div class="axRow"><label><input type="checkbox" class="axCriterion" '+(legacy[i]?'checked':'')+'>'+e(name)+'</label><span id="essayScore'+k+'"></span></div>'+
    '<select aria-label="'+e(name)+'" data-essay-grade="'+k+'">'+choices(labels,saved[k]?.v)+'</select><div class="axNote" hidden></div></section>'
  }).join('');
  A.show('Самопроверка № 27',
   '<div id="essayOutcome" role="status"></div>'+
   note('Предварительная оценка по твоим ответам. Галочки помогают отмечать проверенные пункты. Итоговый балл выставляет эксперт.')+
   '<div id="essayChanged" hidden>'+note('Текст изменился с последней проверки. Сверь прежние отметки с новой версией.')+btn('confirmEssayCriteria','Проверил отметки')+'</div>'+
   '<details><summary>План и твой текст</summary>'+note('Позиция автора, два примера с пояснениями и их связь, своё мнение с аргументом, вывод.')+
   '<p class="axNoteLine">'+e(text||'Черновик пуст.')+'</p></details>'+hints(text,area)+
   '<label class="axField">Основа сочинения<select id="essayBasis" data-essay-grade="0">'+choices(options,saved[0]?.v)+'</select></label>'+
   '<label class="axField">Сколько слов исключить из подсчёта'+A.input('essayExcluded',saved[11]?.v||'','number','inputmode="numeric" min="0" step="1" max="'+count+'" placeholder="0"')+'</label>'+
   note('Если дословно перенёс формулировку проблемы или сведения об авторе, укажи их объём. При частичном пересказе учитывай только собственный текст.')+
   '<div id="essayCriteria">'+stage+'</div><div id="essayNext"></div>'+
   wrap(btn('exit','Вернуться к тексту','solid')+btn('resetEssayScore','Сбросить оценку','plain'))+
   '<a target="_blank" rel="noopener" href="https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/ru_11_2027.zip">Демоверсия и критерии ФИПИ 2027 · ZIP</a>');
  const [basis,...fields]=all('#academy [data-essay-grade]'),excluded=$('#essayExcluded');
  $('#essayOutcome').style.top=$('#academy .axTop').offsetHeight+'px';
  const refresh=()=>{
   const volume=count-Number(excluded.value);
   const blocked=fields[0].value==='0';
   const tips=[];
   let sum=0,filled=0;
   fields.forEach((el,i)=>{
    const [title,labels,advice]=rows[i],max=labels.length-1;
    el.disabled=blocked&&(i===1||i===2);
    const help=el.nextElementSibling;
    help.textContent=el.selectedOptions[0].text;
    help.hidden=el.disabled||help.textContent.length<Math.max(22,(el.clientWidth-50)/9);
    const grade=el.disabled?0:el.value===''?null:Number(el.value);
    if(grade!==null){
     filled++;sum+=grade;
     if(!el.disabled&&grade<max)tips.push('<strong>К'+(i+1)+' · '+e(title)+'</strong>'+note(advice))
    }
    $('#essayScore'+(i+1)).textContent=(grade??'—')+' / '+max
   });
   if(blocked)tips.unshift(note('При нуле за К1 баллы за К2 и К3 тоже обнуляются. Сначала уточни позицию автора.'));
   const invalid=!excluded.validity.valid;
   let outcome='Проверено '+filled+' из 10';
   $('#essayChanged').hidden=!edited;
   if(invalid)outcome='Укажи целое число от 0 до '+count;
   else if(edited)outcome='Перепроверь изменённый текст';
   else if(basis.value==='0')outcome='Работа не по исходному тексту не оценивается';
   else if(volume<150)outcome='0 из 22 · '+essayGoal(volume);
   else if(basis.value==='1')outcome='0 из 22 · нужен собственный комментарий';
   else if(!basis.value)outcome='Укажи, как использован исходный текст';
   else if(filled===10)outcome=sum+' из 22 баллов';
   $('#essayOutcome').innerHTML=note('Предварительно · '+essayWords(invalid?count:volume))+'<strong>'+e(outcome)+'</strong>';
   $('#essayNext').innerHTML=tips.length?'<h3>Что улучшить</h3>'+tips.map(t=>'<div class="axItem">'+t+'</div>').join(''):''
  };
  [basis,...fields].forEach((el,i)=>el.onchange=()=>{save(i,el.value);refresh()});
  excluded.oninput=()=>{if(excluded.validity.valid)save(11,excluded.value);refresh()};
  all('#essayCriteria .axCriterion').forEach((el,i)=>el.onchange=()=>put(checks,{...doc(checks),[i]:el.checked}));
  A.handlers.confirmEssayCriteria=()=>{edited=false;save(12,'');refresh()};
  A.handlers.resetEssayScore=()=>{
   if(!confirm('Сбросить предварительную оценку? Текст, версии и галочки сохранятся.'))return;
   edited=false;
   const cleared={12:{v:'',t:Date.now()}};
   [basis,...fields,excluded].forEach((el,i)=>{el.value='';cleared[i]={v:'',t:Date.now()}});
   put(key,cleared);refresh()
  };
  refresh()
 }
})(School);
