'use strict';
// Tasks keep their original bank IDs so practice, review and backups share the same progress.
const mathLab=(()=>{
 const catalog=[
  [2002,'Касание параболы','Меняй параметр a',8,44,1,18,'a','Уравняй функции. В точке касания у квадратного уравнения один корень.'],
  [16273,'Диагональ в пространстве','Вращай параллелепипед',-180,180,1,-29,'Поворот','Сначала найди квадрат диагонали основания. Затем учти высоту.'],
  [1958,'Вектор по двум точкам','Собери вектор из проекций',0,2,1,0,'Шаг','Вычти из координат конца координаты начала. Теперь используй теорему Пифагора.'],
  [15951,'Диагонали ромба','Построй биссектрису',0,2,1,0,'Шаг','Сумма соседних углов ромба равна 180°. Как диагональ делит угол при C?'],
  [62616,'Две окружности','Исследуй число решений',-11,11,0.25,6,'a','Выдели полные квадраты в первом уравнении. Радиус второй окружности равен |a|.'],
  [16077,'Высота треугольника','Раздели фигуру на две части',0,2,1,0,'Шаг','Высота равностороннего треугольника делит основание пополам.'],
  [1694,'Разность векторов','Построй 2a − b по шагам',0,3,1,0,'Шаг','Умножь обе координаты a на два. Для вычитания прибавь противоположный вектор.'],
  [1965,'Сумма трёх векторов','Построй a − b − c',0,4,1,0,'Шаг','Отложи −b от конца a, а −c от конца полученного вектора.'],
  [16310,'Пирамида внутри коробки','Вращай модель и выдели пирамиду',-180,180,1,-33,'Поворот','Основание пирамиды — половина прямоугольника ABCD. Высота равна BB₁.'],
  [11640,'Часть призмы','Найди отсечённую пирамиду',-180,180,1,31,'Поворот','Вычти из объёма призмы объём пирамиды с основанием ABC и вершиной B₁.'],
  [132762,'Наклон касательной','Перемещай точку вдоль кривой',-1.4,2,.05,.5,'x₀','У параллельных прямых одинаковые угловые коэффициенты. Приравняй производную к 2.']
 ];
 const entry=id=>catalog.find(r=>r[0]===id);
 const solid=id=>[16273,16310,11640].includes(id);
 const tag=id=>solid(id)?'3D':entry(id)?.[7]==='Шаг'?'Построение':'График';
 const fmt=x=>String(Math.round(x*1000)/1000).replace('.',',').replace('-','−');
 function cards(query,match){
  const list=catalog.filter(([id,title,sub])=>{
   const t=ids.get(id);
   return t&&match(t[1])&&(!query||[String(id),'id '+id,String(t[1])].includes(query)||normalize([title,sub,t[2],titles[t[1]],tag(id)].join(' ')).includes(query));
  });
  topicList=list.map(([id])=>ids.get(id));
  $('#count').textContent=list.length;
  $('#extra').innerHTML=list.length?'<div class="liveIntro"><b>Интерактивные задачи</b>'+btn('review','Решать подборку','primary','play')+'</div>':'';
  $('#grid').innerHTML=list.map(([id,title,sub])=>{
   const n=ids.get(id)[1];
   return '<article class="liveCard"><div class="row">'+badge(n)+'<small>'+tag(id)+'</small>'+favBtn(id,true)+'</div><h3>'+btn('single:'+id,title,'')+'</h3><small class="liveSub">'+sub+'</small><div class="actions">'+btn('single:'+id,state.done.includes(id)?'Решено · ещё раз':state.wrong.includes(id)?'Повторить':'Решать','soft',state.done.includes(id)?'check':'play')+'</div></article>';
  }).join('')||empty();
 }
 function menu(n){
  const list=catalog.filter(([id])=>ids.get(id)?.[1]===n);
  return list.length?'<details class="liveMenu"><summary>Интерактивные задачи · '+list.length+'</summary>'+list.map(([id,title])=>btn('single:'+id,title,'soft','play')).join('')+'</details>':'';
 }
 const path=(d,c='ink',w=2,more='')=>'<path d="'+d+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+more+'/>';
 const line=(a,b,c,w,dash=false)=>path('M'+a+' L'+b,c,w,dash?'stroke-dasharray="5 4"':'');
 const dot=(p,c='liveA',r=4)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="var(--'+c+')"/>';
 const text=(x,y,t,c='ink',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="var(--'+c+')" font-weight="600" font-size="14">'+t+'</text>';
 const polygon=(ps,c,alpha=.14)=>'<polygon points="'+ps.join(' ')+'" fill="var(--'+c+')" fill-opacity="'+alpha+'"/>';
 const arrow=(p,q,c)=>{
  const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
  const tip=d=>[q[0]-10*Math.cos(angle+d),q[1]-10*Math.sin(angle+d)];
  return line(p,q,c,3)+path('M'+tip(.47)+' L'+q+' L'+tip(-.47),c,3);
 };
 function plane(x0,y0,sx,sy,stepX,stepY){
  const p=(x,y)=>[x0+x*sx,y0-y*sy];
  let out='';
  for(let i=Math.ceil((8-x0)/(sx*stepX));i*stepX*sx+x0<=416;i++){
   const x=p(i*stepX,0)[0];out+=line([x,9],[x,215],i?'line':'muted',1);
   if(i&&x<403&&x>14)out+=text(x,y0+17,fmt(i*stepX),'muted');
  }
  for(let i=Math.ceil((y0-210)/(sy*stepY));y0-i*sy*stepY>=10;i++){
   const y=p(0,i*stepY)[1];out+=line([9,y],[411,y],i?'line':'muted',1);
   if(i&&y>23)out+=text(x0-6,y+5,fmt(i*stepY),'muted','end');
  }
  out+=text(410,y0-7,'x','muted')+text(x0+10,17,'y','muted');
  return {p,out};
 }
 function graph(id,k){
  const {p,out}=id===2002?plane(110,196,213,9,.2,4):id===132762?plane(174,87,96,24,1,2):plane(210,112,9.4,9.4,4,4);
  const curve=(fn,from,to,color)=>path(Array.from({length:201},(_,i)=>{const x=from+(to-from)*i/200;return (i?'L':'M')+p(x,fn(x))}).join(' '),color,2.6);
  const marks=points=>points.map(([x,y])=>dot(p(x,y),'liveC',5)).join('');
  let shapes='',caption='';
  if(id===2002){
   const f=x=>k*x*x-19*x+13,g=x=>9*x+6,D=784-28*k;
   const roots=D<0?[]:D===0?[14/k]:[(28-Math.sqrt(D))/(2*k),(28+Math.sqrt(D))/(2*k)];
   shapes=curve(g,-.55,1.5,'liveB')+curve(f,-.55,1.5,'liveA')+marks(roots.map(x=>[x,g(x)]));
   caption=['Нет общих точек','Касание · одна общая точка','Две общие точки'][roots.length];
   if(roots.some(x=>x>1.4))caption+=' · одна за краем графика';
  }else if(id===132762){
   const f=x=>Math.log(2*x+3)-3,m=2/(2*k+3);
   shapes=curve(f,-1.496,2.6,'liveA')+curve(x=>m*(x-k)+f(k),-2,3,'liveB')+path('M'+p(-2,-5)+' L'+p(3,5),'muted',1.6,'stroke-dasharray="6 4"')+marks([[k,f(k)]]);
   caption='Наклон касательной ≈ '+fmt(m)+(Math.abs(m-2)<1e-7?' · прямые параллельны':' · наклон прямой равен 2');
  }else{
   const circle=(x,y,r,c)=>'<circle cx="'+p(x,y)[0]+'" cy="'+p(x,y)[1]+'" r="'+r*9.4+'" fill="none" stroke="var(--'+c+')" stroke-width="2.6"/>';
   const r=Math.abs(k),u=(r*r+9)/10,h=Math.sqrt(Math.max(0,r*r-u*u));
   const roots=r<1||r>9?[]:(h?[1,-1]:[1]).map(s=>[(3*u-4*s*h)/5,(4*u+3*s*h)/5]);
   shapes=line(p(0,0),p(3,4),'muted',1.2,true)+circle(3,4,4,'liveA')+circle(0,0,r,'liveB')+dot(p(3,4))+dot(p(0,0),'liveB')+marks(roots);
   caption='Радиус |a| = '+fmt(r)+' · '+['нет общих точек','касание','две общие точки'][roots.length];
  }
  return [out+shapes,caption];
 }
 function vectors(id,k){
  const [pts,labels,x0,y0,s]=id===1958?[[[-2,3],[-5,-1]],['A','B'],275,139,25]:
   id===1694?[[[0,0],[6,-6],[12,-5]],['O','2a','2a − b'],68,60,23]:
   [[[0,0],[2,-5],[-4,-8],[-8,-15]],['O','a','a − b','a − b − c'],250,34,11];
  const {p,out}=plane(x0,y0,s,s,s<15?5:2,s<15?5:2);
  const start=p(...pts[0]),end=p(...pts.at(-1)),proj=[end[0],start[1]];
  let d=out,caption='';
  if(id===1958){
    d+=dot(start)+dot(end)+text(start[0]+16,start[1]-8,'A')+text(end[0]-14,end[1]+8,'B');
    if(k>=1)d+=arrow(start,proj,'liveB')+arrow(proj,end,'liveB');
    if(k===2)d+=arrow(start,end,'liveA');
    caption=['Отметь, где начало и конец вектора.','Смещение по x равно −3, по y равно −4.','AB — гипотенуза. Найди её по двум катетам.'][k];
  }else{
    for(let i=1;i<pts.length&&i<=k;i++){
     const a=p(...pts[i-1]),b=p(...pts[i]);
     d+=arrow(a,b,i===1?'liveA':'liveB')+text(b[0]+9,b[1]+(i===pts.length-1?-9:16),labels[i],'ink','start');
    }
    if(k===pts.length)d+=arrow(start,end,'liveC');
    caption=k===0?'Начни построение из начала координат.':k===pts.length?'Найди длину результирующего вектора.':labels[k]+' = ('+pts[k].map(fmt).join(' ; ')+')';
  }
  return [d,caption];
 }
 function flat(id,k){
  const rh=id===15951;
  const y=75+150*Math.sin(78*Math.PI/180),dx=150*Math.cos(78*Math.PI/180);
  const pts=rh?[[110+dx,190],[260+dx,190],[260,190-(y-75)],[110,190-(y-75)]]:[[113,191],[307,191],[210,191-97*Math.sqrt(3)]];
  const [a,b,c,d]=pts,h=[210,191];
  let out=polygon(pts,'liveA',.06)+path('M'+pts.join(' L')+' Z','liveA',2.5);
  if(rh){
   out+=text(d[0]+31,d[1]+23,'78°','liveB');
   if(k)out+=line(a,c,'liveB',3);
   if(k===2)out+=polygon([a,c,b],'liveB')+text(265,90,'?','liveB')+text(215,66,'?','liveB');
  }else if(k){
   out+=line(c,h,'liveB',2,true)+path('M199 191v-11h11','liveB')+text(211,211,'H')+text(219,124,'45√3','ink','start');
   if(k===2)out+=polygon([a,h,c],'liveB')+path('M161 185v12 M259 185v12','liveB');
  }
  pts.forEach(([x,y],i)=>{out+=dot([x,y],'liveA',3)+text(x+(i===0||i===3?-14:14),y+3,'ABCD'[i])});
  return [out,(rh?['Известен угол CDA.','Построй диагональ AC.','Углы DCA и ACB равны.']:['Все три стороны равны.','Проведи высоту CH.','AH = HB. Рассмотри треугольник ACH.'])[k]];
 }
 function volume(id,angle,alt){
  const tri=id===11640,diagonal=id===16273;
  const [w,z,h]=tri?[Math.sqrt(28/Math.sqrt(3)),0,9]:diagonal?[5,14,2]:[9,7,6];
  const base=tri?[[0,0],[w,0],[w/2,w*Math.sqrt(3)/2]]:[[0,0],[w,0],[w,z],[0,z]];
  const n=base.length,yaw=angle*Math.PI/180,pitch=(alt?55:24)*Math.PI/180;
  const xyz=[...base,...base].map(([u,v],i)=>{
   const x=u-w/2,y=v-(tri?w*Math.sqrt(3)/4:z/2),t=i<n?-h/2:h/2;
   const depth=y*Math.cos(yaw)+x*Math.sin(yaw);
   return [x*Math.cos(yaw)-y*Math.sin(yaw),depth*Math.sin(pitch)+t*Math.cos(pitch),depth*Math.cos(pitch)-t*Math.sin(pitch)];
  });
  const scale=Math.min(161/Math.max(...xyz.map(p=>Math.abs(p[0]))),83/Math.max(...xyz.map(p=>Math.abs(p[1]))));
  const ps=xyz.map(([x,y])=>[210+x*scale,111-y*scale]);
  let out='';
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   for(const [a,b] of [[i,j],[i+n,j+n],[i,i+n]])out+=line(ps[a],ps[b],'muted',1.55,true);
  }
  const faces=diagonal?[[2,0,4]]:tri?[[0,2,5,3],[0,3,4],[2,4,5],[3,4,5],[0,2,4]]:[[0,1,2],[0,1,5],[1,2,5],[2,0,5]];
  const depth=face=>face.reduce((sum,i)=>sum+xyz[i][2],0)/face.length;
  for(const f of faces.sort((a,b)=>depth(b)-depth(a))){
   const projected=f.map(i=>ps[i]);
   out+=polygon(projected,'liveA',.12)+path('M'+projected.join(' L')+' Z','liveA',1.9);
  }
  if(diagonal)out+=line(ps[2],ps[4],'liveB',3.4);
  else if(tri)out+=polygon([ps[0],ps[2],ps[4]],'liveB',.28)+path('M'+[ps[0],ps[2],ps[4]].join(' L')+' Z','liveB',2.5);
  else out+=line(ps[1],ps[5],'liveB',3.4);
  ps.forEach(([x,y],i)=>{
   out+=dot([x,y],'ink',3)+text(x+(x<210?-10:10),y+(i<n?16:-9),'ABCD'[i%n]+(i>=n?'₁':''));
  });
  return [out,diagonal?'Оранжевым выделена диагональ CA₁.':tri?'Плоскость ACB₁ отделяет пирамиду от искомой части.':'Треугольник ABC — основание, BB₁ — высота.'];
 }
 const special={
  131318:["Представим 64 как степень восьмёрки. Получаем ~8^{9-x}=8^2¤.","Основания одинаковы и больше единицы, поэтому ~9-x=2¤. Отсюда ~x=7¤.","Проверка даёт ~8^{9-7}=64¤."],
  131349:["Запишем дробь с отрицательным показателем. Так как ~\\frac16=6^{-1}¤, левая часть равна ~6^{2-x}¤.","Приравняем показатели степеней шестёрки. Из ~2-x=x¤ следует ~2x=2¤.","Получаем ~x=1¤. Обе части при этом равны 6."],
  131405:["Перейдём к основанию 2. Слева получим ~2^{-x-6}¤, справа ~2^{4x}¤, так как ~16=2^4¤.","Приравняем показатели. Из ~-x-6=4x¤ получаем ~5x=-6¤.","Делим на 5. Ответ ~x=-\\frac65=-1{,}2¤."],
  131418:["Поскольку ~\\frac17=7^{-1}¤, а ~49=7^2¤, получаем ~7^{-(x+4)}=7^2¤.","Раскрываем скобки в показателе с учётом минуса. Получаем ~-x-4=2¤.","Отсюда ~x=-6¤. При этом степень дроби равна −2 и ~(\\frac17)^{-2}=49¤."],
  131431:["Подлогарифмическое выражение должно быть положительным. Значит, ~-6-5x>0¤, то есть ~x<-\\frac65¤.","По определению логарифма ~-6-5x=3^2=9¤. Переносим −6 вправо и получаем ~-5x=15¤.","Делим на −5. Корень ~x=-3¤ подходит, так как аргумент равен 9."],
  132510:["Логарифм слева определён при ~8-x>0¤, то есть при ~x<8¤.","У равных логарифмов с одним основанием равны аргументы. Получаем ~8-x=5¤.","Отсюда ~x=3¤. Оба аргумента равны 5."],
  132522:["Проверим область определения. Необходимо ~x-3>0¤, значит, ~x>3¤.","Равенство ~\\log_6(x-3)=2¤ означает, что ~x-3=6^2=36¤.","Прибавим 3. Получаем ~x=39¤, что больше 3."],
  132530:["Аргумент логарифма должен быть положительным, так что ~x>0¤.","По определению логарифма ~x=4^{1/2}¤. Показатель ~\\frac12¤ означает арифметический квадратный корень.","Получаем ~x=\\sqrt4=2¤. Отрицательное число не подходит."],
  132532:["Из условия ~2-x>0¤ получаем ~x<2¤.","Переходим от логарифма к степени. Имеем ~2-x=(\\frac13)^{-2}=3^2=9¤.","Значит, ~x=2-9=-7¤. Проверяем, что ~-7<2¤."],
  132534:["Аргумент должен быть положительным. Из ~3x-1>0¤ получаем ~x>\\frac13¤.","По определению логарифма ~3x-1=\\sqrt{\\frac14}=\\frac12¤.","Получаем ~3x=\\frac32¤, поэтому ~x=\\frac12=0{,}5¤. Это больше одной трети."],
  132536:["Область определения задаётся условием ~x>0¤. Делим обе части на 2.","Из ~\\log_9 x=\\frac12¤ следует ~x=9^{1/2}¤.","Берём арифметический корень. Получаем ~x=3¤, что удовлетворяет ограничению."],
  132538:["Слева требуется ~x>0¤. Справа используем правило суммы логарифмов с одинаковым основанием.","Получаем ~\\log_3(1{,}5\\cdot8)=\\log_3 12¤.","Сравниваем аргументы. Ответ ~x=12¤, и он положителен."],
  132540:["Аргумент слева должен быть положительным, поэтому ~x>3¤.","Сумма десятичных логарифмов равна логарифму произведения. Справа получаем ~\\lg(0{,}6\\cdot15)=\\lg 9¤.","Приравниваем аргументы. Из ~x-3=9¤ находим ~x=12¤. Условие ~x>3¤ выполнено."],
  132542:["Основание логарифма должно быть положительным и отличным от 1. Поэтому ~x>2¤ и ~x\\ne3¤.","По определению логарифма ~(x-2)^2=49¤. Следовательно, ~x-2=7¤ или ~x-2=-7¤.","Отрицательное основание исключаем. Единственный допустимый корень ~x=9¤, его и записываем."],
  132584:["Оба аргумента положительны при ~x>0¤. Перепишем слева ~2\\log_2x=\\log_2(x^2)¤, а единицу справа как ~\\log_2 2¤.","Сложив логарифмы справа, приравниваем аргументы. Получаем ~x^2=2(x+4)¤.","Переносим всё влево. Имеем ~x^2-2x-8=0¤, или ~(x-4)(x+2)=0¤.","Из корней 4 и −2 подходит только ~x=4¤, так как ~x>0¤."],
  132586:["Требуется ~x^2-1>0¤ и ~1-x>0¤. Первое условие даёт ~x<-1¤ или ~x>1¤. Вместе они дают ~x<-1¤.","Так как ~0{,}5=2^{-1}¤, второй логарифм равен ~-\\log_2(1-x)¤. Разность логарифмов равна логарифму отношения.","При ~x<-1¤ можно сократить дробь. Получаем ~\\frac{x^2-1}{1-x}=-(x+1)¤.","Аргумент логарифма равен ~2^2=4¤. Из ~-x-1=4¤ получаем ~x=-5¤. Он входит в область определения."],
  132589:["Для внешнего логарифма необходимо ~\\log_3(\\log_4 x)>0¤. Так как основания больше 1, это означает ~\\log_4 x>1¤, то есть ~x>4¤.","Раскрываем логарифмы снаружи внутрь. Сначала ~\\log_3(\\log_4 x)=2^0=1¤.","Далее ~\\log_4 x=3^1=3¤. Отсюда ~x=4^3=64¤.","Проверяем по порядку. Логарифмы принимают значения 3, 1 и 0. Корень подходит."],
  132663:["Знаменатель равен ~81=3^4¤, поэтому правая часть равна ~3^{-4}¤.","У степеней тройки равны показатели. Получаем ~2x-16=-4¤.","После переноса ~2x=12¤, значит, ~x=6¤."],
  132706:["Проверяем основание. Нужно ~6+x>0¤ и ~6+x\\ne1¤. Это даёт ~x>-6¤ и ~x\\ne-5¤.","По определению логарифма ~(6+x)^2=4¤. Возможные основания равны 2 и −2.","Отрицательное основание не подходит. Из ~6+x=2¤ получаем единственный допустимый корень ~x=-4¤."],
  132724:["Логарифм определён при ~x-5>0¤, то есть при ~x>5¤.","Перейдём к степени. Равенство означает, что ~x-5=4^3=64¤.","Получаем ~x=69¤. Корень удовлетворяет ограничению."],
  132740:["Оба логарифма определены при ~x>1¤. Поскольку ~4=2^2¤, имеем ~\\log_4(5+x)=\\frac12\\log_2(5+x)¤.","Умножаем уравнение на 2 и вносим двойку под логарифм справа. Приравняв аргументы, получим ~5+x=(x-1)^2¤.","Раскрываем скобки и переносим слагаемые. Уравнение ~x^2-3x-4=0¤ даёт ~(x-4)(x+1)=0¤.","Из корней −1 и 4 первый нарушает условие ~x>1¤. Остаётся единственный корень ~x=4¤."],
  132758:["Для положительности обоих аргументов необходимо ~-\\frac12<x<1¤.","Заменяем единицу на ~\\log_2 2¤. Сумма справа равна ~\\log_2(2(1-x))¤.","Из равенства аргументов ~2x+1=2-2x¤ получаем ~4x=1¤.","Корень ~x=\\frac14=0{,}25¤ находится в нужном интервале."],
  132786:["Знаменатель не должен обращаться в ноль, поэтому ~x\\ne0¤.","Кубический корень из 27 равен 3. Получаем ~\\frac1x+8=3¤.","Вычитаем 8. Из ~\\frac1x=-5¤ следует ~x=-\\frac15=-0{,}2¤. При подстановке получаем ~3^3=27¤."],
  132811:["Подкоренное выражение должно быть неотрицательным. Правая часть ~x^2¤ также неотрицательна. Возводим обе части в квадрат.","Получаем ~18x^2-81=x^4¤, то есть ~x^4-18x^2+81=0¤. Левую часть можно свернуть в квадрат.","Из ~(x^2-9)^2=0¤ следует ~x^2=9¤. Поэтому ~x=-3¤ или ~x=3¤.","Для обоих корней слева ~\\sqrt{162-81}=9¤ и справа 9. По условию выбираем меньший корень ~-3¤."],
  132829:["Число ~32^{5-x}¤ положительно для любого действительного ~x¤. По определению логарифма ~32^{5-x}=8^4¤.","Представим основания как степени двойки. Получаем ~2^{5(5-x)}=2^{12}¤.","Приравниваем показатели. Из ~25-5x=12¤ следует ~5x=13¤. Отсюда ~x=2{,}6¤."],
  132848:["Запишем обе части как степени двойки. Слева ~4^{3-x}=2^{6-2x}¤, справа ~\\sqrt8=2^{3/2}¤.","Приравниваем показатели. Из ~6-2x=\\frac32¤ получаем ~2x=\\frac92¤.","Делим на 2. Ответ ~x=\\frac94=2{,}25¤."],
  132871:["Поскольку ~9=3^2¤, правая часть равна ~3^{-2}¤.","Уравнение сводится к равенству показателей ~-5x+3=-2¤.","Вычитаем 3 и делим на −5. Получаем ~x=1¤. Показатель действительно равен −2."],
  132873:["Заметим, что ~\\frac8{27}=(\\frac23)^3=(\\frac32)^{-3}¤.","Обе части имеют одно основание, поэтому ~7x+11=-3¤.","Получаем ~7x=-14¤, откуда ~x=-2¤. Проверка показателя даёт ~7\\cdot(-2)+11=-3¤."],
  132875:["Заменяем дробь в основании на ~7^{-1}¤. Тогда ~(\\frac17)^{-4x+1}=7^{4x-1}¤.","Справа стоит ~7^1¤. Приравняв показатели, получаем ~4x-1=1¤.","Решаем ~4x=2¤. Корень ~x=0{,}5¤. Исходный показатель при нём равен −1."],
  132762:'Производная ln(2x + 3) − 3 равна 2 / (2x + 3). Приравниваем её к угловому коэффициенту прямой. Из 2 / (2x + 3) = 2 получаем x = −1. Эта точка лежит в области определения x > −1,5.',
  62616:'Первое уравнение равносильно (x − 3)² + (y − 4)² = 16. Расстояние между центрами равно 5. Радиусы равны 4 и |a|. Две точки пересечения существуют при |4 − |a|| < 5 < 4 + |a|. Отсюда 1 < |a| < 9. При |a| = 1 или 9 окружности касаются. Ответ (−9; −1) ∪ (1; 9).'
 };
 function markup(id){
  const row=entry(id);if(!row)return '';
  const [,title,,min,max,step,initial,label]=row;
  return '<section class="liveModel" aria-label="'+title+'"><div class="liveHead"><b>'+title+'</b>'+
    '<button type="button" data-reset-model>Сбросить</button></div>'+
    '<svg viewBox="0 0 420 224" role="img" aria-label="'+title+'"></svg>'+
    '<div class="modelCaption" aria-live="polite"></div>'+
    '<div class="liveAdjust"><button data-change="-1" aria-label="Уменьшить">−</button><input type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+initial+'"><button data-change="1" aria-label="Увеличить">+</button><output></output></div>'+
    (solid(id)?'<div class="liveView"><small>Поверни фигуру пальцем или мышью</small><button data-tilt aria-pressed="false">Вид сверху</button></div>':'')+'</section>';
 }
 function mount(id){
  const box=$('.liveModel');if(!box)return;
  const row=entry(id),svg=box.querySelector('svg'),slider=box.querySelector('input'),tilt=box.querySelector('[data-tilt]');
  let alt=false;
  const cache=quiz.models?.[id];
  if(cache&&Number.isFinite(cache.v)){slider.value=cache.v;alt=cache.alt===true}
  function paint(){
   const v=+slider.value;
   const [html,msg]=solid(id)?volume(id,v,alt):[1958,1694,1965].includes(id)?vectors(id,v):[15951,16077].includes(id)?flat(id,v):graph(id,v);
   svg.innerHTML=html;
   box.querySelector('.modelCaption').textContent=msg;
   box.querySelector('output').textContent=solid(id)?fmt(v)+'°':row[7]==='Шаг'?'Шаг '+v+' / '+row[4]:row[7]+' = '+fmt(v);
   box.querySelectorAll('[data-change]').forEach(b=>b.disabled=+b.dataset.change<0?v<=row[3]:v>=row[4]);
   if(tilt)tilt.setAttribute('aria-pressed',String(alt));
   (quiz.models??={})[id]={v,alt};
  }
  slider.oninput=paint;slider.onchange=persist;
  box.querySelectorAll('[data-change]').forEach(b=>b.onclick=()=>{slider.stepUp(+b.dataset.change);paint();persist()});
  box.querySelector('[data-reset-model]').onclick=()=>{slider.value=row[6];alt=false;paint();persist()};
  if(tilt){
   tilt.onclick=()=>{alt=!alt;paint();persist()};
   svg.classList.add('turnable');
   let drag;
   svg.onpointerdown=e=>{if(!e.isPrimary)return;drag=[e.clientX,+slider.value];svg.setPointerCapture(e.pointerId)};
   svg.onpointermove=e=>{if(!drag||!svg.hasPointerCapture(e.pointerId))return;slider.value=(drag[1]+(e.clientX-drag[0])*310/svg.clientWidth+900)%360-180;paint()};
   svg.onlostpointercapture=()=>{drag=null;persist()};
  }
  paint();
 }
 return {entry,cards,menu,markup,mount,special};
})();

// Scratch work belongs to this particular attempt. The drawing has no effect on grading.
const scratchpad=(()=>{
 const tools=[['pen','Карандаш'],['ruler','Прямая'],['undo','Отменить'],['redo','Вернуть']];
 function markup(){
  return '<details class="pad"><summary>'+ic('pen')+' Черновик на клетках</summary><div class="padTools">'+
   tools.map(([id,title],i)=>'<button type="button" data-pen="'+id+'"'+(i<2?' aria-pressed="'+(i===0)+'"':'')+'>'+title+'</button>').join('')+
   '</div><svg viewBox="0 0 600 300" aria-label="Поле для записей от руки"><defs><pattern id="padGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="var(--line)" fill="none" stroke-width="1.5"/></pattern></defs><rect width="600" height="300" fill="url(#padGrid)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"></g></svg></details>';
 }
 function mount(){
  const pad=$('.pad');if(!pad)return;
  const svg=pad.querySelector('svg:not(.ico)'),g=svg.querySelector('g'),current=quiz,idx=current.pos;
  const controls=k=>pad.querySelector('[data-pen="'+k+'"]');
  const old=current.drawings?.[idx];
  const lines=Array.isArray(old)?old.slice(0,160).filter(a=>Array.isArray(a)&&a.length>4&&a.length<=2001&&a.every(Number.isFinite)):[];
  const redo=[];
  let mode='pen',active=null;
  function draw(stroke,path){
   if(!path){
    path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('stroke',stroke[0]?'var(--blue)':'var(--ink)');g.append(path);
   }
   path.setAttribute('d','M'+stroke.slice(1).join(' '));
   return path;
  }
  function buttons(){
   controls('undo').disabled=!lines.length;
   controls('redo').disabled=!redo.length;
   for(const k of ['pen','ruler'])controls(k).setAttribute('aria-pressed',String(mode===k));
  }
  function sync(){
   if(current!==quiz||idx!==quiz.pos)return;
   (current.drawings??={})[idx]=lines;
   buttons();persist();
  }
  for(const l of lines)draw(l);
  buttons();
  pad.ontoggle=()=>{if(quiz===current&&current.pos===idx)current.padOpen=pad.open};
  pad.open=!!current.padOpen;
  pad.querySelector('.padTools').onclick=e=>{
   const k=e.target.dataset.pen;
   if(active||!k)return;
   if(k==='undo'&&lines.length){redo.push(lines.pop());g.lastElementChild.remove()}
   else if(k==='redo'&&redo.length){const a=redo.pop();lines.push(a);draw(a)}
   else mode=k;
   sync();
  };
  function point(e){
   const r=svg.getBoundingClientRect();
   return [Math.min(600,Math.max(0,Math.round(600*(e.clientX-r.left)/r.width))),Math.min(300,Math.max(0,Math.round(300*(e.clientY-r.top)/r.height)))];
  }
  svg.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||active)return;
   if(lines.length>=160||lines.reduce((n,l)=>n+l.length,0)>11000){toast('Лист заполнен. Отмени несколько штрихов.');return}
   svg.setPointerCapture(e.pointerId);
   const p=point(e),l=[mode==='ruler'?1:0,...p,...p];
   active={l,el:draw(l),id:e.pointerId};
  };
  svg.onpointermove=e=>{
   if(e.pointerId!==active?.id)return;
   const {l,el}=active,p=point(e);
   if(l[0])l.splice(3,2,...p);
   else if(l.length<2001&&Math.hypot(p[0]-l.at(-2),p[1]-l.at(-1))>=2)l.push(...p);
   draw(l,el);
  };
  svg.onlostpointercapture=e=>{
   if(e.pointerId!==active?.id)return;
   lines.push(active.l);active=null;redo.length=0;sync();
  };
 }
 return {mount,markup};
})();
