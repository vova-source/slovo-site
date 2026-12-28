'use strict';
((A)=>{
 const {sub,btn,show,note,wrap,safe:e,$}=A;
 const phys=sub==='physics';
 // Teaching prompts based on the 2027 demo. The scoring rules in a particular paper can differ.
 const proof=['Пункт а. Обоснуй каждый переход. Если ссылаешься на теорему, проверь её условия.',
  'Пункт б. Свяжи искомую величину с известными. Укажи, где использован результат пункта а.',
  'Проверь вычисления и запиши точный ответ на вопрос задачи.'];
 const calculation=['Обозначь новые величины и запиши законы, из которых следуют исходные уравнения.',
  'Покажи преобразования до искомой величины или реши систему с подстановкой чисел.',
  'Проверь единицы, вычисления и округление. Укажи размерность ответа, если она есть.'];
 const prompts=phys?{
  21:['Назови наблюдаемое явление и законы, которые его объясняют.',
   'Свяжи условия задачи с изменением физических величин. Покажи каждое звено этой связи.',
   'Дай прямой ответ на каждый вопрос и сверь его со своим объяснением.'],
  22:['Уточни, для какого тела или системы записано каждое уравнение. Если нужен рисунок, проверь направления сил и осей.',...calculation],
  23:['Сопоставь обозначения с условиями задачи. Различай начальные и конечные значения величин.',...calculation],
  24:['Опиши состояния системы и процессы между ними. Укажи, что сохраняется или остаётся постоянным и почему.',...calculation],
  25:['Для каждого участка схемы, траектории или этапа процесса укажи свои величины. Проверь направления и знаки.',...calculation],
  26:['Критерий 1 · 1 балл. Выбери систему отсчёта и обоснуй модель тел. Объясни, чем можно пренебречь.',
   'Укажи условия применимости законов для каждого этапа. Например, почему суммарный внешний импульс равен нулю или пренебрежимо мал.',
   'Критерий 2 · до 3 баллов. Запиши уравнения для выбранной системы. Покажи оси, векторы и проекции, если они нужны.',...calculation]
 }:{
  13:['Пункт а. Укажи ограничения и обоснуй преобразования. При делении проверь случай нулевого делителя.',
   'Найди все серии корней. Проверь, что нет посторонних корней.',
   'Пункт б. Покажи отбор корней на заданном промежутке. Отдельно проверь его концы.',
   'Запиши ответы на оба пункта, не потеряв периодичность в первом.'],
  14:['Обоснуй взаимное расположение прямых и плоскостей. Если переходишь к сечению, объясни его построение.',...proof],
  15:['Запиши область допустимых значений. Исключи нули знаменателей.',
   'Обоснуй переходы и перемену знака неравенства. При умножении на выражение учти его знак.',
   'Проверь граничные точки и знаки на промежутках.',
   'Пересеки результат с областью допустимых значений. Проверь скобки в ответе.'],
  16:['Определи неизвестные, единицы измерения и периоды расчёта.',
   'Составь модель по условию. Например, при кредите проверь, на какой остаток начисляешь проценты и когда вносишь платёж.',
   'Реши уравнение или систему и исключи значения, которые не подходят по смыслу.',
   'Проверь результат по условию и укажи ответ в требуемых единицах.'],
  17:['Отметь на чертеже данные и обоснуй дополнительные построения. Не принимай видимое равенство отрезков или углов за доказательство.',...proof],
  18:['Укажи ограничения на переменную и параметр. Проверь вырожденные случаи.',
   'Обоснуй, где меняется число решений. Учти точки касания, пересечения и границы области определения, если они есть.',
   'Рассмотри каждый полученный промежуток и отдельно граничные значения параметра.',
   'Сверь число различных решений с условием и объедини подходящие значения параметра.'],
  19:['Пункт а. Обоснуй ответ. Если достаточно примера, проверь в нём все ограничения.',
   'Пункт б. Для доказательства невозможности охвати все случаи, а не только отдельные примеры.',
   'Пункт в. Если ищешь наибольшее или наименьшее значение, докажи границу и покажи, как её достичь.',
   'Проверь, что вывод каждого пункта следует из решения и отвечает на свой вопрос.']
 };
 const numbers=Object.keys(prompts).map(Number);
 const states=[['','Не проверено'],['yes','Выполнено'],['fix','Исправить'],['skip','Не требуется']];
 A.rubricLink=(p,i,short=false)=>{
  const id=p.list[i],n=A.topic(id);
  if(!prompts[n])return '';
  return btn('rubric:'+n+':'+id+':'+p.start+':'+i,short?'№ '+n:'Проверить по критериям')
 };
 A.pageFn('rubric',(num,id,stamp,index)=>{
  let n=prompts[+num]?+num:numbers[0];
  const p=id&&[quiz,...state.papers].find(x=>x&&x.start===+stamp&&x.list[+index]===+id&&A.topic(+id)===n&&(x.mode==='practice'||state.papers.includes(x)));
  if(id&&!p)return;
  function render(){
   const key='criteria.'+sub+'.'+n+(p?'.'+id+'.'+stamp+'.'+index:'');
   const rows=prompts[n],saved=A.doc(key),max=A.points(sub,n);
   const selector=p?'<strong>№ '+n+' · '+e(A.title(n))+'</strong>':
    '<label class="axField">Задание<select id="axRubricNumber">'+A.opt(numbers.map(j=>[j,'№ '+j+' · '+A.title(j)]),n)+'</select></label>';
   const sample=p?'<details class="axExample"><summary>Условие, твой ответ и образец</summary>'+A.item(+id).q()+
    '<h3>Твой ответ</h3><div class="axNoteLine">'+e(p.inputs[+index]||'Ответ не записан. Сверь решение на бумаге.')+'</div>'+A.item(+id).why()+'</details>':'';
   const checklist=rows.map((s,i)=>'<label class="axCriterionRow"><span>'+e(s)+'</span><select data-criterion="'+i+'">'+A.opt(states,saved[i]?.v)+'</select></label>').join('');
   show('Самопроверка решения',selector+
    note('Максимум за № '+n+' — '+max+' б. Отметки сохраняются отдельно от баллов преподавателя. Учитывай условия своей задачи.')+sample+
    '<div id="axCriteria">'+checklist+'</div><div id="axCriterionResult" role="status"></div>'+
    '<label class="axField">Что исправить в решении<textarea id="axCriterionMemo" maxlength="1200" rows="3" placeholder="Запиши свой следующий шаг">'+e(saved.memo?.v)+'</textarea></label>'+
    wrap(btn('criterionNote','В заметки')+(p?btn('exit','К решению','solid'):btn('partTwo','Тренировать вторую часть','solid')))+
    '<a rel="noopener" target="_blank" href="https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/'+(phys?'fi':'ma')+'_11_2027.zip">Демоверсия и критерии ФИПИ · 2027, ZIP</a>');
   const selects=A.all('#axCriteria select'),memo=$('#axCriterionMemo');
   const pending=v=>rows.filter((_,i)=>selects[i].value===v);
   const status=()=>{
    const todo=pending('fix'),left=pending(''),ok=pending('yes');
    const feedback=todo.length?'<strong>Исправить · '+todo.length+'</strong><ul>'+todo.map(s=>'<li>'+e(s)+'</li>').join('')+'</ul>':
     left.length?note('Осталось проверить '+left.length+' из '+rows.length):ok.length?note('Все выбранные пункты выполнены по твоей оценке. Сверь результат с образцом.'):note('Все пункты пропущены. Проверь, что они действительно не нужны.');
    $('#axCriterionResult').innerHTML=feedback
   };
   const save=(k,v)=>{
    const prev=A.doc(key);
    A.put(key,{...prev,[k]:{v,t:Date.now()}});status()
   };
   selects.forEach((el,i)=>el.onchange=()=>save(i,el.value));
   memo.oninput=()=>save('memo',memo.value);
   if(!p)$('#axRubricNumber').onchange=ev=>{n=+ev.target.value;render();$('#axRubricNumber').focus()};
   status();
   A.handlers.criterionNote=async()=>{
    const text=rows.map((r,i)=>selects[i].selectedOptions[0].text+' — '+r).join('\n')+(memo.value.trim()?'\n\n'+memo.value.trim():'');
    const name='Самопроверка № '+n+' · '+A.title(n);
    const same=[...A.docs.values()].some(d=>d.criteria===key&&d.text===text&&!d.deleted);
    if(!same)await A.file({type:'note',s:sub,n,task:p?+id:undefined,name,text,category:'Заметка',tags:'самопроверка',criteria:key});
    A.run('notes:'+n)
   }
  }
  render()
 })
})(School);
