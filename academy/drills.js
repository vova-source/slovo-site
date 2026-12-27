'use strict';
((A)=>{
 const {sub,ru,$,all,btn,wrap,field,input,select,handlers:H,pageFn,show,hide,note,safe:e}=A;
 const phys=sub==='physics',int=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
 const drills={
 formula:[['Площадь круга радиуса r','πr²','2πr','πr'],['Производная sin x','cos x','−cos x','−sin x'],['Скалярное произведение (a,b) и (c,d)','ac + bd','ad + bc','ac − bd'],['Объём конуса с площадью основания S и высотой h','Sh / 3','Sh','Sh / 2']],
 dimension:[['Импульс','кг·м/с','кг·м/с²','Дж/с'],['Работа','кг·м²/с²','кг·м/с','кг·м²/с³'],['Мощность','Дж/с','Н·с','кг·м/с²'],['Сопротивление','В/А','В·А','А/В']],
 law:[['Равнодействующая по массе и ускорению в инерциальной системе','Второй закон Ньютона','Закон Гука','Закон Архимеда'],['Ток в металлическом резисторе при постоянной температуре по U и R','Закон Ома','Закон Кулона','Закон Джоуля — Ленца'],['Удлинение идеальной пружины по силе в области упругости','Закон Гука','Закон Паскаля','Закон Ома']]
 };
 const reasons={
  formula:['Площадь пропорциональна квадрату радиуса. Формула 2πr относится к длине окружности.','Производная синуса равна косинусу, если аргумент задан в радианах.','Умножаем координаты на соответствующих осях и складываем произведения.','Конус занимает треть объёма цилиндра с таким же основанием и высотой.'],
  dimension:['В p = mv масса измеряется в кг, скорость в м/с.','Работа измеряется в джоулях. Джоуль равен Н·м, а ньютон равен кг·м/с².','Мощность — работа в единицу времени. Ватт равен джоулю в секунду.','Из R = U / I получаем единицу сопротивления В/А.'],
  law:['Сумма сил равна произведению массы на ускорение.','Для резистора сила тока равна напряжению, делённому на сопротивление.','При упругой деформации сила по модулю пропорциональна удлинению.']
 };
 A.drillWhy=a=>reasons[a.drill]?.[drills[a.drill]?.findIndex(q=>q[0]===a.prompt)];
 A.drillOptions=a=>drills[a.drill]?.find(q=>q[0]===a.prompt)?.slice(1);
 for(const k of ['dimension','law'])H[k]=()=>H.drill(k);
 H.drill=k=>{
  const q=shuffle(drills[k])[0];
  show('Проверка знаний',note(q[0])+wrap(shuffle(q.slice(1)).map(x=>'<button class="axBtn drill">'+x+'</button>').join(''))+'<div id="drillResult"></div>');
  all('.drill').forEach(b=>b.onclick=()=>{
   const ok=b.textContent===q[1];A.record('drill:'+k+':'+q[0],ok,b.textContent,'game',0,{prompt:q[0],key:q[1],drill:k,explanation:A.drillWhy({drill:k,prompt:q[0]})});
   all('.drill').forEach(t=>t.disabled=true);$('#drillResult').innerHTML=note(ok?'Верно':'Правильный ответ — '+q[1])+note(A.drillWhy({drill:k,prompt:q[0]}))+btn('drill:'+k,'Следующий')
  })
 };
 H.unit=()=>H.generate('unit');
 H.generate=(mode='')=>{
  const a=int(2,19),b=int(2,12),c=int(2,15);
  const [question,value,explanation,n]=mode==='unit'?shuffle([
   [a*36+' км/ч в м/с',a*10,'Умножь на 1000 / 3600.',1],[a+' кОм в Ом',a*1000,'Кило означает 10³.',11],[a+' см² в м²',a/10000,'Для площади возведи множитель 0,01 в квадрат.',19]
  ])[0]:phys?shuffle([
   ['Тело массой '+a+' кг движется с ускорением '+b+' м/с². Найди модуль равнодействующей в ньютонах в инерциальной системе.',a*b,'По второму закону Ньютона F = ma.',2],
   ['К резистору сопротивлением '+a+' Ом приложено постоянное напряжение '+a*b+' В. Определи ток в амперах.',b,'Закон Ома для участка цепи I = U / R.',11]
  ])[0]:mode==='calc'?['Вычисли '+a+' × ('+b+' + '+c+')',a*(b+c),'Выполни сложение в скобках, затем умножь.',7]:shuffle([
   ['Найди корень уравнения '+a+'x + '+b+' = '+(a*c+b),c,'Вычти '+b+' и раздели обе части на '+a+'.',6],
   ['Скалярное произведение векторов ('+a+'; '+b+') и ('+c+'; −1)',a*c-b,'Перемножь соответствующие координаты и сложи.',2]
  ])[0];
  show(mode==='unit'?'Перевод в СИ':'Тренировочная задача',note(question)+'<form id="axCalc" class="axStack">'+input('axResult','','text','required placeholder="Число или дробь"')+'<button class="axBtn solid">Проверить</button></form><div id="calcWhy"></div>');
  $('#axCalc').onsubmit=ev=>{
   ev.preventDefault();const raw=$('#axResult').value,ok=Math.abs(checkNumber(raw)-value)<1e-9;
   A.record('gen:'+question,ok,raw,'generator',n,{prompt:question,key:String(value),explanation});
   $('#axCalc').remove();$('#calcWhy').innerHTML=note((ok?'Верно. ':'Ответ — '+value+'. ')+explanation)+btn('generate:'+mode,'Новые числа','solid')
  }
 };
 H.partTwo=()=>A.launch(shuffle(A.nums().filter(n=>n>firstPart)).map(n=>shuffle(A.pool(n))[0]),'Вторая часть');
 H.rubric=()=>show('Оформление решения',note('Проверь решение по образцу. Пункты ниже служат для самопроверки. Итоговый балл выставляет эксперт.')+(phys?['Указаны данные, единицы и обозначения','Обоснована физическая модель и её допущения','Записаны применимые законы','Показаны преобразования','Ответ содержит значение и единицы']:['Указаны ограничения и область определения','Обоснованы переходы и отбор корней','Проверены особые случаи','Доказан вывод и дан полный ответ']).map(t=>'<label><input type="checkbox">'+t+'</label>').join('')+'<a rel="noopener" target="_blank" href="https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/'+(phys?'fi':'ma')+'_11_2027.zip">Критерии к демонстрационному варианту ФИПИ</a>'+btn('partTwo','Тренировать вторую часть'));
 H.given=()=>{
  const key='given.'+(A.task?.id||'free'),old=A.doc(key,[]);
  const names=['Дано · единицы СИ','Найти','Модель и законы','Уравнения и вычисления','Ответ с единицами'];
  show('Решение по физике',names.map((x,i)=>field(x,input('given'+i,old[i]))).join('')+btn('saveGiven','Сохранить в заметки'));
  const values=()=>names.map((x,i)=>$('#given'+i).value);
  all('#academy input').forEach(el=>el.oninput=()=>A.put(key,values()));
  H.saveGiven=()=>{A.file({type:'note',s:sub,name:'Решение · Дано',n:A.task?.n||0,task:A.task?.id,text:values().map((v,i)=>names[i]+' — '+v).join('\n'),tags:'решение',category:'Заметка'});A.run('notes')}
 };
 H.algebra=()=>{
  const a=int(2,9),b=int(1,12),c=int(1,15);
  show('Проверка преобразований',note(a+'(x + '+b+') = '+a*(b+c)+'. Раскрой скобки и приведи к виду Ax + B = 0.')+wrap(field('A',input('alA'))+field('B',input('alB'))+field('Корень x',input('alX')))+btn('alCheck','Проверить')+'<p id="alMsg"></p>'+btn('algebra','Другой пример'));
  H.alCheck=()=>{const m=checkNumber($('#alA').value),n=checkNumber($('#alB').value),x=checkNumber($('#alX').value);$('#alMsg').textContent=!Number.isFinite(m)||!Number.isFinite(n)||m===0||Math.abs(n+c*m)>1e-10?'Проверь распределение множителя и знак при переносе.':x!==c?'Преобразование верно. Раздели −B на A.':'Уравнения равносильны и корень найден верно.'}
 }
})(School);
