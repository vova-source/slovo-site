'use strict';
((A)=>{
 const {sub,ru,$,all,btn,wrap,field,input,select,handlers:H,pageFn,show,hide,note,safe:e}=A;
 const phys=sub==='physics';
 const fileText=html=>'<div class="math">'+html+'</div>';
 const display=(label,n)=>field(label,input('axVal'+n[0],n[1],'range','min="'+n[2]+'" max="'+n[3]+'" step="'+(n[4]||1)+'"'));
 const v=k=>+$('#axVal'+k).value;
 const svg=s=>'<svg role="img" aria-label="Учебная модель" viewBox="0 0 520 280" style="width:100%;background:var(--wash);border-radius:14px">'+s+'</svg>';
 const line=(a,b,c='var(--accent)',w=2)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const path=points=>'<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="3"/>';
 const graph=(fn,y)=>svg(line([10,140],[510,140],'var(--hint)',1)+line([260,10],[260,270],'var(--hint)',1)+path(Array.from({length:481},(_,i)=>[i+20,140-fn((i-240)/24)*12]))+'<text x="272" y="24" fill="currentColor">'+e(y)+'</text>');
 pageFn('tools',()=>{
  if(ru)return show('Русский язык',wrap(btn('go:4','Ударения')+btn('go:5','Паронимы')+btn('go:8','Грамматика')+btn('go:9','Корни')+btn('go:10','Приставки')+btn('go:16','Пунктуация')+btn('course:15','Н и НН')+btn('contrast','Сравнить правила')+btn('nav:games','Словарные игры')+btn('morph','Морфологический разбор')+btn('flash','Карточки исключений')+btn('notes','Мой словарь')+btn('go:27','Сочинение')));
  show(phys?'Физическая лаборатория':'Математическая мастерская',wrap(btn('formulaList','Справочник формул')+btn('formulaTrain','Тренажёр формул')+btn('latex','Редактор формул')+btn('lab:graph','График функции')+btn('generate','Задача с новыми числами')+
   (phys?btn('lab:fall','Движение')+btn('lab:forces','Силы')+btn('lab:circuit','Электрическая цепь')+btn('unit','Перевод в СИ')+btn('dimension','Размерности')+btn('law','Выбор закона')+btn('given','Дано и решение'):btn('lab:geo','Построить треугольник')+btn('lab:cube','Пространство')+btn('algebra','Проверка преобразования')+btn('partTwo','Вторая часть')+btn('generate:calc','Вычисления')))+btn('rubric','Оформление второй части'))
 });
 pageFn('morph',()=>{
  const sets=[['В комнате стало светло.','светло','Слово категории состояния','Обозначает состояние среды в безличном предложении.'],['Листья пожелтели.','пожелтели','Глагол','Прошедшее время, множественное число, совершенный вид.'],['Стеклянный сосуд упал.','стеклянный','Прилагательное','Относительное, мужской род, единственное число, именительный падеж.'],['Звенит капель.','капель','Существительное','Нарицательное, неодушевлённое, женский род, 3-е склонение, именительный падеж.']];
  const x=shuffle(sets)[0];
  show('Морфологический разбор',note(x[0])+'<b>'+x[1]+'</b>'+wrap(shuffle(sets.map(x=>x[2])).map((v,i)=>'<button class="axBtn kind">'+e(v)+'</button>').join(''))+'<div id="morphOut"></div>'+btn('morph','Дальше'));
  all('.kind').forEach(b=>b.onclick=()=>$('#morphOut').textContent=(b.textContent===x[2]?'Верно. ':'Правильно — '+x[2]+'. ')+x[3])
 });
 const cards=[['Суффиксы -ан-, -ян- с НН','Стеклянный, оловянный, деревянный'],['Глаголы на -ить первого спряжения','Брить, стелить'],['Исключения из правила ЦИ и ЦЫ в корне','Цыган, цыплёнок, на цыпочках, цыц, цыкнуть и производные'],['Безударная О в корне -раст- / -рос- перед СТ','Росток, ростовщик, Ростов, Ростислав']];
 pageFn('flash',()=>show('Исключения',cards.map(x=>'<details><summary>'+x[0]+'</summary>'+x[1]+'</details>').join('')+btn('notes','Мои карточки')));
 H.formulaList=()=>{if(phys){hide();return formulaBook(0)}show('Справочник',A.nums().map(i=>'<details><summary>№ '+i+' · '+A.title(i)+'</summary>'+A.theoryOf(i)+'</details>').join(''))};
 H.formulaTrain=()=>{if(phys){hide();return formulaMenu()}H.drill('formula')};
 pageFn('latex',()=>{
  show('Редактор формул',wrap(['x^2','\\sqrt{x}','\\frac{a}{b}','\\pi','\\sin(x)','\\vec{v}'].map((t,i)=>btn('insert:'+i,t)).join(''))+'<textarea id="texSource" placeholder="LaTeX"></textarea><div class="axScroll" id="texPreview"></div>'+wrap(btn('saveFormula','В заметки')+btn('useFormula','В черновик')));
  const src=$('#texSource');src.oninput=()=>$('#texPreview').innerHTML=A.tex(src.value);
  H.insert=i=>{src.setRangeText($('[data-ax="insert:'+i+'"]').textContent,src.selectionStart,src.selectionEnd,'end');src.focus();src.oninput()};
  H.saveFormula=()=>{if(!src.value.trim())return;A.file({s:sub,name:'Формула',text:'$'+src.value+'$',category:'Формула',tags:'',type:'note',n:A.task?.n||0});A.run('notes')};
  H.useFormula=()=>{const id='draft:'+sub+':'+(A.task?.id||0);A.file({id,type:'scratch',s:sub,text:(A.docs.get(id)?.text||'')+'\n'+src.value});if(A.task)H.scratch();else H.saveFormula()}
 });
 const def={
 graph:['Квадратичная функция',[['a',1,-4,4,.25],['b',0,-8,8],['c',0,-8,8]]],
 geo:['Треугольник по координатам',[['Основание',12,1,20],['Высота',7,1,11],['Абсцисса вершины',4,0,20]]],
 cube:['Поворот куба',[['Азимут',30,-180,180],['Наклон',25,-90,90],['Ребро',3,1,10]]],
 fall:['Свободное падение из состояния покоя',[['Высота, м',40,1,100],['Время, с',1,0,5,.05]]],
 forces:['Наклонная плоскость без трения',[['Угол, °',30,0,80],['Масса, кг',5,1,20]]],
 circuit:['Цепь из двух резисторов',[['Напряжение, В',9,1,24],['R₁, Ом',10,1,50],['R₂, Ом',20,1,50]]]
 };
 pageFn('lab',kind=>{
  const [name,params]=def[kind];
  show(name,'<div id="axPicture"></div><div id="axMeasure" aria-live="polite"></div>'+(kind==='circuit'?select('wires',['Последовательно','Параллельно']):'')+params.map(([l,...p],i)=>display(l,[i,...p])).join('')+wrap(btn('captureLab','Записать измерение')+btn('tools','Все инструменты'))+'<div id="axReadings"></div>');
  function update(){
   const a=v(0),b=v(1),c=params.length===3?v(2):0,rad=Math.PI/180,g=9.81;
   let picture,answer;
   if(kind==='graph'){picture=graph(x=>a*x*x+b*x+c,'y');answer='y = '+a+'x² + ('+b+')x + ('+c+'). Цена деления — по x 24 пикселя, по y 12 пикселей.'}
   if(kind==='geo'){picture=svg(path([[34,250],[34+21*a,250],[34+21*c,250-21*b],[34,250]])+line([34+21*c,250-21*b],[34+21*c,250],'var(--hint)'));answer='S = '+a+' × '+b+' / 2 = '+a*b/2+' кв. ед.'}
   if(kind==='cube'){
    const pts=Array.from({length:8},(_,i)=>{
     const x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1;
     const u=x*Math.cos(a*rad)+z*Math.sin(a*rad),w=z*Math.cos(a*rad)-x*Math.sin(a*rad),k=48+c*2;
     return [260+u*k,140+k*(y*Math.cos(b*rad)-w*Math.sin(b*rad))]
    });
    picture=svg(pts.map((p,i)=>[1,2,4].map(j=>i&j?'':line(p,pts[i+j],j===2?'var(--hint)':'var(--accent)',3)).join('')).join(''));
    answer='Ребро '+c+' · Объём '+c**3+' · Площадь поверхности '+6*c*c
   }
   if(kind==='fall'){
    const t=Math.min(b,Math.sqrt(2*a/g)),h=Math.max(0,a-g*t*t/2);
    picture=svg(line([50,254],[470,254])+line([260,35],[260,245],'var(--hint)',1)+'<circle cx="260" cy="'+(244-2*h)+'" fill="var(--accent)" r="10"/>');
    answer='Без сопротивления воздуха, g = 9,81 м/с². При t = '+t.toFixed(2)+' с высота '+h.toFixed(2)+' м, скорость '+(g*t).toFixed(2)+' м/с.'+(b>t?' Показан момент перед ударом.':'')
   }
   if(kind==='forces'){
    const x=Math.cos(a*rad),y=Math.sin(a*rad),k=58+b*2;
    picture=svg('<defs><marker id="vec" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 6,3 0,6" fill="var(--accent)"/></marker></defs>'+line([260-x*115,140+y*115],[260+x*115,140-y*115],'var(--hint)',4)+'<g marker-end="url(#vec)">'+line([260,140],[260,140+k])+line([260,140],[260-k*x*y,140-k*x*x])+'</g>');
    answer='При '+a+'° и '+b+' кг сила тяжести '+(b*g).toFixed(1)+' Н направлена вниз, реакция опоры '+(b*g*x).toFixed(1)+' Н перпендикулярна плоскости. Ускорение вдоль склона '+(g*y).toFixed(2)+' м/с².'
   }
   if(kind==='circuit'){
    const parallel=$('#wires').selectedIndex,R=parallel?b*c/(b+c):b+c;
    const resistor=(x,y,r)=>'<rect x="'+x+'" y="'+(y-18)+'" width="86" height="36" stroke="var(--accent)" fill="var(--paper)"/><text x="'+(x+12)+'" y="'+(y+6)+'" fill="currentColor">'+r+' Ом</text>';
    picture=svg(path([[60,126],[60,70],[450,70],[450,220],[60,220],[60,148]])+line([32,126],[88,126])+line([45,148],[75,148])+(parallel?path([[135,70],[135,145],[380,145],[380,70]])+resistor(220,70,b)+resistor(220,145,c):resistor(120,70,b)+resistor(300,70,c)));
    answer='Идеальный источник постоянного тока '+a+' В, сопротивление проводов равно нулю. R = '+R.toFixed(2)+' Ом, I = '+(a/R).toFixed(3)+' А, P = '+(a*a/R).toFixed(2)+' Вт.'
   }
   $('#axPicture').innerHTML=picture;$('#axMeasure').textContent=answer
  }
  all('#academy input,#wires').forEach(x=>x.oninput=update);update();
  H.captureLab=()=>{const t=$('#axMeasure').textContent;$('#axReadings').insertAdjacentHTML('beforeend',note(t));A.file({s:sub,type:'note',name,text:t,tags:'лаборатория',category:'Заметка'})}
 });
})(School);
