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
  if(ru)return show('Русский язык',wrap(btn('go:4','Ударения')+btn('go:5','Паронимы')+btn('go:8','Грамматика')+btn('go:9','Корни')+btn('go:10','Приставки')+btn('punct','Пунктуация')+btn('course:15','Н и НН')+btn('contrast','Сравнить правила')+btn('nav:games','Словарные игры')+btn('morph','Морфологический разбор')+btn('flash','Словарь исключений')+btn('notes','Мой словарь')+btn('go:27','Сочинение')));
  show(phys?'Физическая лаборатория':'Математическая мастерская',wrap(btn('formulaList','Справочник формул')+btn('formulaTrain','Тренажёр формул')+btn('latex','Редактор формул')+btn('lab:graph','График функции')+btn('generate','Задача с новыми числами')+
   (phys?btn('experiments','Лабораторные работы','solid')+btn('lab:fall','Движение')+btn('lab:forces','Силы')+btn('lab:circuit','Электрическая цепь')+btn('unit','Перевод в СИ')+btn('dimension','Размерности')+btn('law','Выбор закона')+btn('given','Дано и решение'):btn('lab:geo','Построить треугольник')+btn('lab:cube','Пространство')+btn('algebra','Проверка преобразования')+btn('partTwo','Вторая часть')+btn('generate:calc','Вычисления')))+btn('rubric','Оформление второй части'))
 });
 H.formulaList=()=>{if(phys){hide();return formulaBook(0)}show('Справочник',A.nums().map(i=>'<details><summary>№ '+i+' · '+A.title(i)+'</summary>'+A.theoryOf(i)+'</details>').join(''))};
 if(phys)H.formulaTrain=()=>{hide();formulaMenu()};
 pageFn('latex',()=>{
  show('Редактор формул',wrap(['x^2','\\sqrt{x}','\\frac{a}{b}','\\pi','\\sin(x)','\\vec{v}'].map((t,i)=>btn('insert:'+i,t)).join(''))+'<textarea id="texSource" aria-label="Формула в формате LaTeX" placeholder="LaTeX"></textarea><div class="axScroll" id="texPreview"></div>'+wrap(btn('saveFormula','В заметки')+btn('useFormula','В черновик')));
  const src=$('#texSource');src.oninput=()=>$('#texPreview').innerHTML=A.tex(src.value);
  H.insert=i=>{src.setRangeText($('[data-ax="insert:'+i+'"]').textContent,src.selectionStart,src.selectionEnd,'end');src.focus();src.oninput()};
  H.saveFormula=()=>{if(!src.value.trim())return;A.file({s:sub,name:'Формула',text:'$'+src.value+'$',category:'Формула',tags:'',type:'note',n:A.task?.n||0});A.run('notes')};
  H.useFormula=()=>{const id='draft:'+sub+':'+(A.task?.id||0);A.file({id,type:'scratch',s:sub,text:(A.docs.get(id)?.text||'')+'\n'+src.value});if(A.task)H.scratch();else H.saveFormula()}
 });
 const def={
 graph:['Квадратичная функция',[['a',1,-4,4,.25],['b',0,-8,8],['c',0,-8,8]]],
 geo:['Треугольник по координатам',[['Основание',12,1,20],['Высота',7,1,11],['Абсцисса вершины',4,0,20]]],
 cube:['Поворот куба',[['Азимут',30,-180,180],['Наклон',25,-90,90],['Ребро',3,1,10]]]
 };
 pageFn('lab',kind=>{
  if(phys&&A.physModels?.[kind])return A.physicsLab(kind);
  const [name,params]=def[kind];
  show(name,'<div id="axPicture"></div><div id="axMeasure" aria-live="polite"></div>'+params.map(([l,...p],i)=>display(l,[i,...p])).join('')+wrap(btn('captureLab','Записать измерение')+btn('tools','Все инструменты'))+'<div id="axReadings"></div>');
  function update(){
   const a=v(0),b=v(1),c=v(2),rad=Math.PI/180;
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
   $('#axPicture').innerHTML=picture;$('#axMeasure').textContent=answer
  }
  all('#academy input').forEach(x=>x.oninput=update);update();
  H.captureLab=()=>{const t=$('#axMeasure').textContent;$('#axReadings').insertAdjacentHTML('beforeend',note(t));A.file({s:sub,type:'note',name,text:t,tags:'лаборатория',category:'Заметка'})}
 });
})(School);
