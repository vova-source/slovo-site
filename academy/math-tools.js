'use strict';
((A)=>{
 const {pageFn,handlers:H,show,$,all,btn,wrap,note,field,select,doc,put,safe:e}=A;
 const formulaGroups=['Планиметрия','Векторы и координаты','Стереометрия','Вероятность','Алгебра и функции','Степени и логарифмы','Тригонометрия','Производные'];
 const cards=[];
 // group, exam number, question, expression, two distractors, explanation
 const source=String.raw`
0|1|Площадь круга радиуса r|\pi r^2|2\pi r|\pi r|Радиус входит в квадрате. Удвоение радиуса увеличит площадь в четыре раза.
0|1|Длина окружности радиуса r|2\pi r|\pi r^2|2\pi r^2|Диаметр равен 2r. Длина окружности равна произведению диаметра на π.
0|1|Площадь треугольника по сторонам a, b и углу γ между ними|\frac{ab\sin\gamma}{2}|ab\sin\gamma|\frac{ab\cos\gamma}{2}|Высота к стороне a равна b sin γ. Умножь её на половину основания.
0|1|Квадрат стороны c напротив угла γ между сторонами a и b|a^2+b^2-2ab\cos\gamma|a^2+b^2+2ab\cos\gamma|a^2+b^2-2ab\sin\gamma|В теореме косинусов для внутреннего угла перед двойным произведением ставим минус.
0|1|Площадь трапеции с основаниями a, b и высотой h|\frac{a+b}{2}h|(a+b)h|\frac{ab}{2}h|Средняя линия равна полусумме оснований. Умножь её на высоту.
0|1|Площадь ромба по диагоналям d₁ и d₂|\frac{d_1d_2}{2}|d_1d_2|\frac{d_1+d_2}{2}|Диагонали перпендикулярны. Сложи площади четырёх прямоугольных треугольников.
0|1|Площадь треугольника по полупериметру p и радиусу вписанной окружности r|pr|2pr|\frac{pr}{2}|Соедини центр с вершинами. Получатся три треугольника высоты r.
0|1|Площадь треугольника по сторонам a, b, c и радиусу описанной окружности R|\frac{abc}{4R}|\frac{abc}{2R}|\frac{abc}{R}|По теореме синусов sin γ равен c/(2R). Подставь в формулу площади через две стороны.
1|2|Длина вектора с координатами (x, y)|\sqrt{x^2+y^2}|x^2+y^2|\sqrt{x^2-y^2}|Примени теорему Пифагора к проекциям на оси.
1|2|Скалярное произведение векторов (a, b) и (c, d)|ac+bd|ad+bc|ac-bd|Перемножь соответствующие координаты, затем сложи результаты.
1|2|Косинус угла между ненулевыми векторами u и v|\frac{\vec u\cdot\vec v}{\lVert u\rVert\lVert v\rVert}|\frac{\vec u\cdot\vec v}{\lVert u\rVert+\lVert v\rVert}|\lVert u\rVert\lVert v\rVert|Раздели скалярное произведение на произведение длин.
1|2|Координаты вектора AB по точкам A(a, b) и B(c, d)|(c-a,d-b)|(a-c,b-d)|(a+c,b+d)|Из координат конца вычти координаты начала.
1|2|Абсцисса середины отрезка с концами (a, b) и (c, d)|\frac{a+c}{2}|\frac{a+b}{2}|\frac{c-a}{2}|Найди среднее арифметическое первых координат.
1|2|Условие перпендикулярности ненулевых векторов (a, b) и (c, d)|ac+bd=0|ad-bc=0|ac-bd=0|Скалярное произведение равно нулю, когда косинус угла равен нулю.
2|3|Объём конуса с площадью основания S и высотой h|\frac{Sh}{3}|Sh|\frac{Sh}{2}|Конус занимает треть объёма цилиндра с той же высотой и основанием.
2|3|Объём шара радиуса R|\frac43\pi R^3|4\pi R^2|\frac13\pi R^3|Объём пропорционален кубу радиуса. Коэффициент равен 4π/3.
2|3|Площадь сферы радиуса R|4\pi R^2|\pi R^2|2\pi R^2|Площадь сферы в четыре раза больше площади большого круга.
2|3|Объём цилиндра с радиусом основания r и высотой h|\pi r^2h|\frac{\pi r^2h}{3}|2\pi rh|Площадь круглого основания умножается на высоту.
2|3|Площадь боковой поверхности прямого кругового конуса радиуса r с образующей l|\pi rl|2\pi rl|\pi r^2|Развёртка — сектор с дугой 2πr и радиусом l. Площадь сектора равна половине их произведения.
2|3|Диагональ куба с ребром a|a\sqrt3|a\sqrt2|3a|Квадрат пространственной диагонали равен сумме квадратов трёх рёбер.
2|3|Объём пирамиды с площадью основания S и высотой h|\frac13 Sh|Sh|\frac12 Sh|У пирамиды при тех же основании и высоте объём втрое меньше, чем у призмы.
3|4|Вероятность события при m благоприятных исходах из n равновозможных|\frac mn|\frac nm|1-\frac mn|Раздели число подходящих исходов на общее число исходов.
3|4|Вероятность противоположного события при P(A) = p|1-p|p^2|1+p|Событие и его отрицание вместе исчерпывают все исходы и несовместны.
3|5|Вероятность одновременного наступления независимых событий с вероятностями p и q|pq|p+q|1-pq|Для независимых событий вероятность пересечения равна произведению вероятностей.
3|5|Вероятность хотя бы одного успеха в n независимых испытаниях с вероятностью успеха p|1-(1-p)^n|(1-p)^n|1-p^n|Вычти из единицы вероятность n неудач подряд.
3|5|Вероятность объединения событий с P(A) = p, P(B) = q и P(A ∩ B) = r|p+q-r|p+q+r|pq-r|При сложении пересечение учтено дважды, поэтому его вычитают один раз.
3|5|Условная вероятность A при условии B, если P(B) больше нуля|\frac{P(A\cap B)}{P(B)}|\frac{P(A\cap B)}{P(A)}|P(A)P(B)|В знаменателе стоит вероятность уже наступившего события B.
4|7|Квадрат разности a и b|a^2-2ab+b^2|a^2-b^2|a^2+2ab+b^2|При умножении двух одинаковых скобок получаются два слагаемых −ab.
4|7|Разность квадратов a² − b²|(a-b)(a+b)|(a-b)^2|(a+b)^2|Средние члены при раскрытии скобок сокращаются.
4|6|Дискриминант уравнения ax² + bx + c = 0, a ≠ 0|b^2-4ac|b^2+4ac|4ac-b^2|Знак дискриминанта определяет число действительных корней.
4|6|Сумма двух корней ax² + bx + c = 0, a ≠ 0|-\frac ba|\frac ba|\frac ca|Раздели уравнение на a и возьми коэффициент при x с обратным знаком.
4|6|Произведение корней ax² + bx + c = 0, a ≠ 0|\frac ca|-\frac ba|-\frac ca|По теореме Виета произведение равно свободному члену приведённого уравнения.
4|11|Абсцисса вершины параболы y = ax² + bx + c, a ≠ 0|-\frac{b}{2a}|\frac{b}{2a}|-\frac ba|Координату можно получить, приравняв производную 2ax + b к нулю.
4|11|Угловой коэффициент прямой через точки (a, b) и (c, d), a ≠ c|\frac{d-b}{c-a}|\frac{c-a}{d-b}|\frac{b-d}{c-a}|Раздели изменение ординаты на изменение абсциссы и соблюдай один порядок точек.
5|7|Произведение степеней aᵐ и aⁿ при a > 0|a^{m+n}|a^{mn}|a^{m-n}|Если основания одинаковые, при умножении показатели складывают.
5|7|Степень (aᵐ)ⁿ при a > 0|a^{mn}|a^{m+n}|a^{m-n}|При возведении степени в степень показатели перемножаются.
5|7|Квадратный корень из x² для любого действительного x|\lvert x\rvert|x|-x|Арифметический квадратный корень всегда неотрицателен.
5|7|Выражение a в степени −n при a > 0|\frac{1}{a^n}|-a^n|\frac{-1}{a^n}|Отрицательный показатель означает переход к обратному числу.
5|7|Логарифм произведения xy по основанию a|\log_a x+\log_a y|\log_a x\cdot\log_a y|\log_a x-\log_a y|Для x и y больше нуля произведение даёт сумму логарифмов. Основание положительно и отлично от единицы.
5|7|Логарифм частного x/y по основанию a|\log_a x-\log_a y|\log_a x+\log_a y|\frac{\log_a x}{\log_a y}|При x, y > 0 вычти логарифм знаменателя из логарифма числителя. Основание положительно и отлично от единицы.
5|7|Логарифм x по основанию a через натуральные логарифмы|\frac{\ln x}{\ln a}|\frac{\ln a}{\ln x}|\ln x-\ln a|В знаменателе стоит логарифм старого основания. Здесь x и a положительны, a ≠ 1.
6|7|Синус двойного угла 2x|2\sin x\cos x|\sin^2 x-\cos^2 x|2\sin x|Подставь два одинаковых угла в формулу синуса суммы.
6|7|Косинус двойного угла 2x|\cos^2 x-\sin^2 x|\sin^2 x-\cos^2 x|2\sin x\cos x|В формуле косинуса суммы возьми одинаковые углы. Сначала идёт квадрат косинуса.
6|7|Синус суммы x и y|\sin x\cos y+\cos x\sin y|\sin x\cos y-\cos x\sin y|\sin x+\sin y|У синуса суммы складываются два перекрёстных произведения.
6|7|Косинус разности x и y|\cos x\cos y+\sin x\sin y|\cos x\cos y-\sin x\sin y|\cos x-\cos y|У косинуса разности между произведениями стоит плюс.
6|7|Тангенс x при cos x ≠ 0|\frac{\sin x}{\cos x}|\frac{\cos x}{\sin x}|\sin x\cos x|Тангенс равен отношению синуса к косинусу.
6|7|Квадрат синуса x через косинус двойного угла|\frac{1-\cos 2x}{2}|\frac{1+\cos 2x}{2}|1-\cos 2x|Вырази квадрат синуса из равенства cos 2x = 1 − 2sin²x.
6|7|Сумма квадратов синуса и косинуса одного угла|1|0|\cos 2x|Это уравнение единичной окружности для точки с координатами cos x и sin x.
7|8|Производная sin x|\cos x|-\cos x|-\sin x|При измерении угла в радианах производная синуса равна косинусу.
7|8|Производная cos x|-\sin x|\sin x|\cos x|При дифференцировании косинуса появляется знак минус.
7|8|Производная xⁿ для целого n ≥ 2|nx^{n-1}|nx^n|x^{n-1}|Вынеси показатель как множитель и уменьши степень на единицу.
7|8|Производная натурального логарифма x для x > 0|\frac1x|\ln x|-\frac1x|У натурального логарифма производная равна обратной величине аргумента.
7|8|Производная квадратного корня из x, x > 0|\frac1{2\sqrt{x}}|\frac2{\sqrt{x}}|\frac1{\sqrt{x}}|Запиши корень как степень с показателем 1/2 и примени правило степени.
7|8|Производная произведения u(x)v(x)|u'v+uv'|u'v'|u'v-uv'|Продифференцируй по очереди каждый множитель и сложи результаты.
7|8|Производная частного u(x)/v(x), v(x) ≠ 0|\frac{u'v-uv'}{v^2}|\frac{u'v+uv'}{v^2}|\frac{u'}{v'}|В числителе — разность произведений. Знаменатель возводится в квадрат.
7|12|Производная функции sin(3x)|3\cos(3x)|\cos(3x)|-3\cos(3x)|После внешней функции учти производную внутреннего аргумента 3x.
7|12|Производная функции e в степени kx при постоянном k|ke^{kx}|e^{kx}|kx e^{kx}|Производная экспоненты повторяет саму экспоненту и умножается на производную показателя.
`;
 const key='formula.math',byId=new Map();
 for(const line of source.trim().split('\n')){
  const [g,n,prompt,correct,b,c,why]=line.split('|');
  const q={id:'math-formula:'+prompt,group:+g,n:+n,prompt,key:correct,choices:[correct,b,c],why};
  cards.push(q);byId.set(q.id,q)
 }
 const formula=x=>'<span class="axEq">'+A.tex(x)+'</span>';
 A.mathCards=cards;
 A.mathReview=id=>{
  const q=byId.get(id);if(q)return {...q,check:x=>x===q.key,draw:formula}
 };
 const isWrong=q=>A.cards.get('math:'+q.id)?.last.ok===false;
 const selected=k=>cards.filter(q=>k==='all'||q.group===+k);
 const topics=[['all','Все разделы'],...formulaGroups.map((t,i)=>[i,t])];
 function start(list,group){
  const ids=list.map(q=>q.id);
  if(ids.length&&A.saveRound(key,{group,ids,log:[]}))A.run('formulaRound')
 }
 pageFn('formulaTrain',()=>{
  const s=doc(key);
  const group=s.group??'all';
  show('Тренажёр формул',(s.ids?.length?wrap(btn('formulaRound',s.done?'Посмотреть итог':'Продолжить · '+s.log.length+' из '+s.ids.length,'solid')):'')+
   wrap(field('Раздел',select('axFGroup',topics,group))+field('Формул в раунде',select('axFTotal',[5,10,15],5)))+
   '<div id="axFCount" role="status" class="axNote"></div>'+wrap(btn('formulaStart','Начать','solid')+btn('formulaStart:missed','Только ошибки'))+
   '<details><summary>Повторить формулы раздела</summary><div id="axFList" class="axStack"></div></details>');
  const current=()=>selected($('#axFGroup').value);
  const render=()=>{
   const list=current(),missed=list.filter(isWrong);
   const attempted=new Set(A.events.filter(a=>a.s==='math').map(a=>a.id));
   $('#axFCount').textContent='Всего '+list.length+' · Отработано '+list.filter(q=>attempted.has(q.id)).length+' · С ошибками '+missed.length;
   $('[data-ax="formulaStart:missed"]').disabled=!missed.length;
   const listEl=$('#axFList'),details=listEl.parentElement;
   const fill=()=>{if(details.open)listEl.innerHTML=list.map(q=>'<div class="axItem"><strong>'+e(q.prompt)+'</strong>'+formula(q.key)+note(q.why)+'</div>').join('')};
   details.ontoggle=fill;fill()
  };
  $('#axFGroup').onchange=render;render();
  H.formulaStart=mode=>{
   if(s.ids?.length&&!s.done&&!confirm('Заменить текущий раунд? Проверенные ответы сохранятся.'))return;
   const list=shuffle(current()),attempted=new Set(A.events.filter(a=>a.s==='math').map(a=>a.id));
   const rank=q=>isWrong(q)?0:attempted.has(q.id)?2:1;
   const pool=mode?list.filter(isWrong):list.sort((a,b)=>rank(a)-rank(b));
   start(pool.slice(0,+$('#axFTotal').value),$('#axFGroup').value)
  }
 });
 pageFn('formulaRound',()=>{
  const s=doc(key);if(!s.ids?.length||!s.ids.every(id=>byId.has(id)))return A.run('formulaTrain');
  const at=s.log.length,total=s.ids.length,missed=s.log.filter(x=>!x.ok);
  if(at===total&&!s.checked){
   show('Итоги · '+(formulaGroups[s.group]||'Все разделы'),'<h3>Верно '+(total-missed.length)+' из '+total+'</h3>'+
    wrap((missed.length?btn('formulaAgain','Повторить ошибки','solid'):'')+btn('formulaTrain','Выбрать раздел'))+
    s.log.map(x=>{
     const q=byId.get(x.id);
     return '<details><summary>'+(x.ok?'Верно':'Ошибка')+' · '+e(q.prompt)+'</summary>'+formula(q.key)+note(q.why)+btn('course:'+q.n,'Мини-курс № '+q.n)+'</details>'
    }).join(''));
   H.formulaAgain=()=>start(shuffle(missed).map(x=>byId.get(x.id)),s.group);
   return
  }
  const q=byId.get(s.ids[at-Number(!!s.checked)]),last=s.log.at(-1),startTime=A.learningSeconds;
  const choices=s.checked?last.choices:shuffle(q.choices);
  show(formulaGroups[q.group],note('Формула '+(s.checked?at:at+1)+' из '+total+' · Верно '+(at-missed.length))+
   '<progress class="axLearnBar" aria-label="Отвечено" value="'+at+'" max="'+total+'"></progress><h3>'+e(q.prompt)+'</h3>'+
   '<div class="axStack" '+(s.checked?'':'data-drill-work')+'>'+choices.map((choice,i)=>{
    const tag=!s.checked?'':choice===q.key?'Верно':last.value===choice?'Твой ответ':'';
    return '<button type="button" class="axBtn axMathPick '+(tag?(choice===q.key?'correct':'incorrect'):'')+'" data-ax="chooseFormula:'+i+'" '+(s.checked?'disabled':'')+'>'+formula(choice)+(tag?'<small>'+tag+'</small>':'')+'</button>'
   }).join('')+'</div>'+
   (s.checked?'<div role="status">'+note(q.why)+'</div>'+wrap(btn('nextFormula',at===total?'Подвести итоги':'Дальше','solid')+btn('course:'+q.n,'К урокам')):'')+
   btn('formulaTrain','Выбор раздела','plain'));
  H.chooseFormula=k=>{
   if(s.checked||!choices[k])return;
   const value=choices[k],ok=value===q.key;
   s.log.push({id:q.id,value,choices,ok});s.checked=true;
   if(!A.saveRound(key,s))return;
   A.record(q.id,ok,value,'game',q.n,{drill:'math-formula',key:q.key,explanation:q.why,prompt:q.prompt,seconds:A.learningSeconds-startTime});
   A.refreshSkills=true;A.rerun()
  };
  H.nextFormula=()=>{if(!s.checked)return;s.checked=false;s.done=at===total;A.saveRound(key,s);A.rerun()}
 });
})(School);
