'use strict';
((A)=>{
 const {btn,wrap,input,field,select,note,safe:e,doc,put,$}=A;
 const R=8.314;
 const activities={
  fall:{
   title:'Определи ускорение падения',target:'g, м/с²',
   steps:'Зафиксируй высоту. Останови падение в трёх разных точках после 0,2 с. Можно двигать ползунок времени.',
   hint:'Для каждого замера раздели скорость на время. Найди среднее трёх значений g = v/t.',
   question:'Как изменится скорость при удвоении времени до удара?',
   choices:['Вырастет вдвое','Вырастет вчетверо','Не изменится'],
   why:'При старте из покоя v = gt. Время и скорость прямо пропорциональны.',
   variable:'Время, с',reading:'Скорость, м/с',axis:r=>r.time,y:r=>r.values[2],group:r=>r.params[0],valid:r=>r.time>=.2,estimate:r=>r.values[2]/r.time
  },
  pendulum:{
   title:'Найди g по колебаниям',target:'g, м/с²',
   steps:'Оставь угол неизменным. Установи три разные длины нити и для каждой запиши период. Одна полная волна на графике соответствует периоду.',
   hint:'Из T = 2π√(L/g) вырази g = 4π²L/T². Для каждой длины найди g и вычисли среднее.',
   question:'Как изменится период при увеличении длины нити в четыре раза?',
   choices:['Вырастет вдвое','Вырастет вчетверо','Уменьшится вдвое'],
   why:'При малых углах период пропорционален квадратному корню из длины.',
   variable:'Длина, м',reading:'Период, с',axis:r=>r.params[0],y:r=>r.values[2],group:r=>r.params[1],estimate:r=>4*Math.PI**2*r.params[0]/r.values[2]**2
  },
  forces:{
   title:'Найди ускорение по схеме сил',target:'Ускорение, м/с²',
   steps:'Зафиксируй угол наклона от 5°. Сравни три разные массы. Запиши значения силы тяжести и массы.',
   hint:'Направь ось вдоль плоскости. Умножь силу тяжести на sin α, раздели на массу. Найди среднее ускорение.',
   question:'Как меняется ускорение при увеличении массы и том же угле?',
   choices:['Не меняется','Увеличивается','Уменьшается'],
   why:'В уравнении ma = mg sin α масса сокращается. Ускорение не зависит от массы при этих допущениях.',
   variable:'Масса, кг',reading:'Тяжесть, Н',axis:r=>r.params[1],y:r=>r.values[0],group:r=>r.params[0],valid:r=>r.params[0]>=5,estimate:r=>r.values[0]*Math.sin(r.params[0]*Math.PI/180)/r.params[1]
  },
  circuit:{
   title:'Измерь общее сопротивление',target:'R, Ом',
   steps:'Задай сопротивления и способ соединения. Меняй только напряжение. Запиши три пары значений напряжения и тока.',
   hint:'Для каждого измерения найди R = U/I. Вычисли среднее. Учитывай округление тока.',
   question:'Как меняется общий ток, если при тех же сопротивлениях и соединении увеличить напряжение вдвое?',
   choices:['Удваивается','Не меняется','Уменьшается вдвое'],
   why:'Сопротивление модели постоянно. По закону Ома при U → 2U ток I → 2I.',
   variable:'Напряжение, В',reading:'Ток, А',axis:r=>r.params[0],y:r=>r.values[1],group:r=>[r.parallel,...r.params.slice(1)].join(':'),estimate:r=>r.params[0]/r.values[1]
  },
  gas:{
   title:'Найди количество газа',target:'ν, моль',
   steps:'Оставь постоянными температуру и количество вещества. Установи три разных объёма и запиши давления.',
   hint:'Вычисли ν = pV/(RT) для каждой пары и усредни. R = 8,314 Дж/(моль·К), 1 кПа·л = 1 Дж.',
   question:'Как меняется давление, если при постоянной температуре и количестве газа удвоить объём?',
   choices:['Уменьшается вдвое','Увеличивается вдвое','Не меняется'],
   why:'Произведение давления на объём постоянно. При удвоении объёма давление становится вдвое меньше.',
   variable:'Объём, л',reading:'Давление, кПа',axis:r=>r.params[0],y:r=>r.values[0],group:r=>r.params.slice(1).join(':'),estimate:r=>r.values[0]*r.params[0]/(R*r.params[1])
  }
 };
 const num=x=>Number(x.toPrecision(6)).toLocaleString('ru',{maximumSignificantDigits:6});
 const close=(value,target)=>Number.isFinite(value)&&Math.abs(value-target)<=Math.abs(target)*.01+1e-10;
 A.labReview=a=>{
  const spec=activities[a.exercise];
  if(!spec)return;
  const choice=a.drill==='lab-conclusion';
  return {key:a.key,prompt:a.prompt,why:a.explanation,choices:choice?spec.choices:null,check:raw=>choice?raw===a.key:close(checkNumber(raw),Number(a.key))}
 };
 A.labActivities=activities;
 function series(kind,rows,current){
  const cfg=activities[kind],unique=new Map();
  for(const [i,item] of rows.entries()){
   const r=A.physReading(kind,item);
   if(cfg.group(current)!==cfg.group(r)||cfg.valid&&!cfg.valid(r))continue;
   const x=cfg.axis(r);
   unique.set(x.toFixed(3),{n:i+1,id:item.id,x,y:cfg.y(r),result:cfg.estimate(r)})
  }
  return [...unique.values()].sort((a,b)=>a.n-b.n).slice(-3)
 }
 A.labSeries=series;
 const conditions=(kind,r)=>{
  const [a,b,c]=r.params;
  if(kind==='fall')return 'Высота '+num(a)+' м';
  if(kind==='pendulum')return 'Амплитуда '+num(b)+'°';
  if(kind==='forces')return 'Угол '+num(a)+'°';
  if(kind==='circuit')return (r.parallel?'Параллельно':'Последовательно')+', R₁ = '+num(b)+' Ом, R₂ = '+num(c)+' Ом';
  return 'Температура '+num(b)+' К'
 };
 A.labGuide=(kind,rows,current)=>{
  const cfg=activities[kind],spec=A.physModels[kind],measurements=series(kind,rows,current);
  const box=$('#labGuide'),count=measurements.length;
  if(!box)return;
  const task=cfg.title+' · '+conditions(kind,current);
  const message=$('#labNotice');
  message.textContent='Подходящих замеров · '+count+' из 3';
  const ids=measurements.map(r=>r.id).join('.');
  const base='report.physics.'+kind,key=base+'.'+ids;
  const draft=doc(key,doc(base));
  const report=draft.ids===ids?draft:{ids,raw:'',choice:'',attempts:0};
  const save=()=>put(key,{...report,changed:Date.now()});
  const header=[cfg.variable,cfg.reading];
  const table=measurements.map(x=>[num(x.x),num(x.y)]);
  const summary=table.map(x=>x.join(' → ')).join(' / ');
  const condition=conditions(kind,current);
  const expected=A.sum(measurements,x=>x.result)/3;
  const guidance=note(condition)+note('Используются три последних замера с разными значениями параметра «'+cfg.variable+'» при одинаковых условиях.');
  const results=count?'<div class="axScroll"><table><thead><tr><th>Замер</th>'+header.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
   measurements.map((r,i)=>'<tr><td>№ '+r.n+'</td><td>'+table[i][0]+'</td><td>'+table[i][1]+'</td></tr>').join('')+'</tbody></table></div>':'';
  if(count<3){
   box.innerHTML=guidance+results+note('Добавь измерения по инструкции. Повтор одинакового значения заменит его в расчёте.');
   return
  }
  const correct=cfg.choices[0];
  const reviewText=cfg.hint+' '+condition+'. '+header.join(' → ')+'. '+summary;
  const id='lab:'+kind+':'+ids;
  const answerKey=String(Number(expected.toPrecision(6)));
  if(report.done){
   box.innerHTML='<strong>Работа выполнена · '+cfg.target+' = '+num(expected)+'</strong>'+guidance+results+note(cfg.hint)+note('Значения в каждом опыте · '+measurements.map(x=>num(x.result)).join(' / '))+
    note(cfg.why)+A.wrap(btn('writeLab','Отчёт в заметки','solid')+btn('labSheet','Измерения в Excel'))+'<output id="reportSaved"></output>';
   A.handlers.writeLab=async()=>{
    const reportId='report:'+kind+':'+ids;
    if(!A.docs.has(reportId)){
     const text=[cfg.title,spec.assumptions,spec.formula,condition,'',header.join(' | '),...table.map(x=>x.join(' | ')),'',cfg.hint,'Среднее значение · '+cfg.target+' = '+num(expected),'Мой ответ · '+report.raw,cfg.question,correct+'. '+cfg.why].join('\n');
     await A.file({id:reportId,s:'physics',type:'note',name:'Отчёт · '+spec.name,text,tags:'лаборатория',category:'Заметка'})
    }
    if($('#reportSaved'))$('#reportSaved').textContent='Отчёт есть в «Моих заметках».'
   };
   return
  }
  const choices=shuffle(cfg.choices);
  box.innerHTML=guidance+results+'<form class="axStack" id="labAnswer" data-drill-work>'+
   '<h3>1. '+cfg.title+'</h3>'+field('Среднее значение · '+cfg.target,input('labNumber',report.raw,'text','autocomplete="off" required maxlength="60"'))+
   note('Допуск 1% на округление. Можно вводить десятичную дробь с запятой.')+
   '<details id="labHelp"><summary>Как посчитать</summary>'+note(cfg.hint)+'</details>'+
   '<h3>2. Вывод</h3>'+field(cfg.question,select('labChoice',[['','Выбери ответ'],...choices],report.choice))+
   '<button type="submit" class="axBtn solid">Проверить работу</button></form><div id="labFeedback" role="status"></div>';
  const form=$('#labAnswer'),response=$('#labFeedback');
  const elapsed=A.learningSeconds;
  $('#labChoice').required=true;
  $('#labHelp').ontoggle=()=>{if($('#labHelp')?.open){report.help=true;save()}};
  form.oninput=()=>{report.raw=$('#labNumber').value;report.choice=$('#labChoice').value;response.textContent='';save()};
  form.onsubmit=ev=>{
   ev.preventDefault();const actual=checkNumber(report.raw);
   if(!Number.isFinite(actual)){response.textContent='Введи число без обозначения единицы.';return}
   const answer=close(actual,expected),inference=report.choice===correct;
   const changed=report.lastRaw!==report.raw||report.lastChoice!==report.choice;
   if(changed){
    const info={exercise:kind,seconds:0};
    if(report.lastRaw!==report.raw)A.record(id+':value',answer,report.raw,'practice',0,{...info,seconds:report.attempts?0:A.learningSeconds-elapsed,prompt:task+' · '+cfg.target+' · '+header.join(' → ')+' · '+summary,key:answerKey,explanation:reviewText,drill:'lab-value',help:!!report.help});
    if(report.lastChoice!==report.choice)A.record(id+':result',inference,report.choice,'practice',0,{...info,prompt:cfg.question,key:correct,explanation:cfg.why,drill:'lab-conclusion'});
    report.lastRaw=report.raw;report.lastChoice=report.choice;report.attempts++;
    report.done=answer&&inference;save()
   }
   if(report.done){A.labGuide(kind,rows,current);box.scrollIntoView({block:'nearest'});return}
   response.innerHTML=note(answer?'Расчёт верный.':'Проверь расчёт. '+cfg.hint)+note(inference?'Вывод верный.':'Проверь вывод по формуле модели.')+(report.attempts>=2?note('Сверь среднее значение · '+num(expected)+'. '+cfg.why):'')
  }
 };
})(School);
