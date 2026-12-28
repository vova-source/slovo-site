'use strict';
((A)=>{
 const {btn,wrap,field,input,note,safe:e,show,pageFn,doc,put,handlers:H,$,all}=A;
 const g=9.81,rad=Math.PI/180,R=8.314;
 const fmt=(n,d=3)=>Number(n.toFixed(d)).toLocaleString('ru',{maximumFractionDigits:d});
 const blue='var(--accent)',ink='var(--ink)',hint='var(--hint)',wash='var(--wash)',green='var(--labGreen)',red='var(--labRed)';
 const line=(x,y,u,v,color=hint,w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
 const dot=(x,y,r=6,color=blue)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 const label=(x,y,text,align='middle',color=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+align+'" font-size="18" font-weight="650">'+e(text)+'</text>';
 const rect=(x,y,w,h,fill,stroke='none',radius=6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
 const path=(points,color=blue,w=3)=>'<polyline points="'+points.map(x=>x.join(',')).join(' ')+'" fill="none" stroke-linejoin="round" stroke="'+color+'" stroke-width="'+w+'"/>';
 const arrow=(x,y,dx,dy,color)=>{
  const L=Math.hypot(dx,dy);if(L<1e-6)return '';
  const t=Math.min(10,L*.42),a=dx*t/L,b=dy*t/L,u=x+dx,v=y+dy;
  return line(x,y,u,v,color,3)+path([[u-a+b*.4,v-b-a*.4],[u,v],[u-a-b*.4,v-b+a*.4]],color)
 };
 function plot(xlabel,ylabel,x0,x1,y0,y1,f,at){
  const x=t=>260+248*(t-x0)/(x1-x0),y=v=>222-166*(v-y0)/(y1-y0);
  const grid=Array.from({length:5},(_,i)=>line(260,56+i*41.5,508,56+i*41.5,'var(--edge)',1)).join('');
  const curve=Array.from({length:101},(_,i)=>{const t=x0+i*(x1-x0)/100;return [x(t),y(f(t))]});
  return grid+line(260,56,260,222)+line(260,y(0),508,y(0))+path(curve)+line(x(at),y(f(at)),x(at),222,blue,1.5,'4 4')+dot(x(at),y(f(at)),6,green)+
   label(260,32,ylabel,'start')+label(250,62,fmt(y1,1),'end',hint)+(y0?label(250,226,fmt(y0,1),'end',hint):'')+
   label(260,248,fmt(x0,1))+label(508,248,fmt(x1,2),'end')+label(375,248,xlabel)
 }
 const models={
  fall:{
   name:'Свободное падение',params:[['Начальная высота, м',40,1,100,1]],motion:true,
   formula:'h = h₀ − gt²/2,   v = gt',
   assumptions:'Начальная скорость равна нулю. Сопротивлением воздуха пренебрегаем, g = 9,81 м/с². В конце показан момент перед ударом. Масштаб рисунка зависит от высоты.',
   cols:['Время, с','Высота, м','Скорость, м/с'],
   calc:([h],time)=>{
    const end=Math.sqrt(2*h/g),t=Math.min(time,end),height=x=>Math.max(0,h-g*x*x/2),y=36+177*(1-height(t)/h);
    return {end,values:[t,height(t),g*t],draw:()=>line(38,225,188,225,ink,3)+line(106,36,106,213,hint,2,'5 5')+
     line(56,36,56,224)+line(50,36,62,36)+label(45,43,h,'end')+label(45,224,'0','end')+label(56,249,'м')+
     dot(106,36,12,'var(--edge)')+dot(106,y,12)+arrow(132,Math.min(y-3,221-51*t/end),0,51*t/end,green)+plot('t, с','h, м',0,end,0,h,height,t)}
   }
  },
  pendulum:{
   name:'Математический маятник',params:[['Длина нити, м',1,.2,2,.05],['Амплитуда, °',8,1,10,1]],motion:true,
   formula:'T ≈ 2π√(L/g),   α(t) ≈ α₀ cos(2πt/T)',
   assumptions:'Малые углы до 10°. Груз считаем точкой, нить — невесомой и нерастяжимой. Отпускаем из покоя, трения нет, g = 9,81 м/с². Показаны два периода.',
   cols:['Время, с','Угол, °','Период, с'],
   calc:([L,angle],time)=>{
    const T=2*Math.PI*Math.sqrt(L/g),end=2*T,t=Math.min(time,end),alpha=v=>angle*Math.cos(2*Math.PI*v/T),r=alpha(t)*rad;
    const x=110+92*L*Math.sin(r),y=33+92*L*Math.cos(r);
    const arc=Array.from({length:41},(_,i)=>{const a=(i/20-1)*angle*rad;return [110+92*L*Math.sin(a),33+92*L*Math.cos(a)]});
    return {end,values:[t,alpha(t),T],draw:()=>rect(50,19,120,14,hint)+line(110,33,110,236,hint,1.5,'5 5')+path(arc,green,4)+
     line(110,33,x,y,ink,2.5)+dot(110,33,5,ink)+dot(x,y,13)+label(110,254,'L = '+fmt(L)+' м')+
     plot('t, с','α, °',0,end,-angle,angle,alpha,t)}
   }
  },
  forces:{
   name:'Наклонная плоскость',params:[['Угол наклона, °',30,0,80,1],['Масса, кг',5,1,20,1]],
   formula:'Fтяж = mg,   N = mg cos α,   a = g sin α',
   assumptions:'Гладкая неподвижная плоскость, трения нет. Брусок сохраняет контакт с опорой. g = 9,81 м/с². Стрелки сил имеют общий масштаб, который зависит от массы.',
   cols:['Тяжесть, Н','Реакция, Н','Ускорение, м/с²'],
   calc:([angle,m])=>{
    const c=Math.cos(angle*rad),s=Math.sin(angle*rad),k=60+2*m,x=203-16*s,y=132-16*c;
    return {values:[m*g,m*g*c,g*s],draw:()=>line(203-c*120,132+s*120,203+c*120,132-s*120,ink,4)+
     '<g transform="translate(203 132) rotate(-'+angle+')">'+rect(-23,-32,46,30,'var(--tint)',blue)+'</g>'+
     arrow(x,y,0,k,red)+arrow(x,y,-k*c*s,-k*c*c,blue)+dot(x,y,4,ink)+
     label(362,94,'mg · тяжесть','start',red)+label(362,130,'N · реакция','start',blue)+label(362,170,'α = '+angle+'°','start')}
   }
  },
  circuit:{
   name:'Цепь из двух резисторов',params:[['Напряжение, В',9,1,24,1],['R₁, Ом',10,1,50,1],['R₂, Ом',20,1,50,1]],
   formula:'I = U/R,   P = UI. Последовательно R = R₁ + R₂. Параллельно 1/R = 1/R₁ + 1/R₂.',
   assumptions:'Постоянное напряжение идеального источника. Провода и амперметр имеют нулевое сопротивление. Нагрев не меняет сопротивления резисторов.',
   cols:['Общее R, Ом','Ток, А','Мощность, Вт'],
   calc:([U,r1,r2],t,parallel)=>{
    const r=parallel?r1*r2/(r1+r2):r1+r2,i=U/r;
    const resistor=(x,y,r)=>rect(x-53,y-20,106,40,'var(--paper)',blue)+label(x,y+6,r+' Ом');
    const drawing=path([[68,117],[68,55],[470,55],[470,220],[68,220],[68,137]],ink)+line(44,117,92,117,ink,4)+
     line(55,137,81,137,ink,4)+label(33,117,'+')+label(105,189,U+' В')+
     (parallel?path([[165,55],[165,147],[411,147],[411,55]],ink)+dot(165,55,4,ink)+dot(411,55,4,ink)+resistor(288,55,r1)+resistor(288,147,r2):
      resistor(209,55,r1)+resistor(366,55,r2))+
     dot(287,220,24,blue)+dot(287,220,22,'var(--paper)')+label(287,226,'А')+arrow(125,55,29,0,green);
    const info=parallel?'По ветвям · I₁ = '+fmt(U/r1)+' А, I₂ = '+fmt(U/r2)+' А':'На резисторах · U₁ = '+fmt(i*r1)+' В, U₂ = '+fmt(i*r2)+' В';
    return {values:[r,i,U*i],info,draw:()=>drawing}
   }
  },
  gas:{
   name:'Изотерма идеального газа',params:[['Объём, л',15,5,30,.5],['Температура, К',300,200,500,10],['Количество, моль',.5,.1,1,.1]],
   formula:'pV = νRT,   p = νRT/V',
   assumptions:'Идеальный газ в равновесии. На одной кривой постоянны температура и количество вещества. R ≈ 8,314 Дж/(моль·К), 1 кПа·л = 1 Дж. При смене температуры строится новая изотерма.',
   cols:['Давление, кПа','Объём, л','pV, Дж'],
   calc:([V,T,nu])=>{
    const pressure=v=>nu*R*T/v,h=V*5,y=218-h;
    return {values:[pressure(V),V,pressure(V)*V],draw:()=>rect(40,y,131,h,'var(--tint)','none',0)+
     path([[38,35],[38,219],[173,219],[173,35]],ink)+rect(40,y-12,131,12,blue,'none',2)+line(105,y-10,105,19,ink,7)+
     label(105,248,fmt(V)+' л')+plot('V, л','p, кПа',5,30,0,pressure(5),pressure,V)}
   }
  }
 };
 const setup=(kind,values)=>{
  const spec=models[kind];
  const params=spec.params.map(([,value,min,max,step],i)=>{
   const x=values?.params?.[i];
   return Number.isFinite(x)?Number(Math.max(min,Math.min(max,min+step*Math.round((x-min)/step))).toFixed(6)):value
  });
  const time=Number.isFinite(values?.time)?Math.max(0,values.time):0;
  const parallel=kind==='circuit'&&!!values?.parallel;
  const result=spec.calc(params,time,parallel);
  return {params,parallel,time:result.end?Math.min(time,result.end):0,...result}
 };
 A.physModels=models;A.physReading=setup;
 const header=(spec,kind)=>[...(kind==='circuit'?['Соединение']:[]),...spec.params.map(x=>x[0]),...spec.cols];
 const values=(kind,row)=>[...(kind==='circuit'?[row.parallel?'Параллельно':'Последовательно']:[]),...row.params,...row.values.map(v=>Number(v.toFixed(6)))];
 const saved=kind=>doc('experiment.physics.'+kind,{});
 const renderInput=([name,def,min,max,step],i,v)=>'<label class="axSimParam"><span>'+e(name)+'</span><output id="simValue'+i+'">'+fmt(v)+'</output>'+input('axVal'+i,v,'range','min="'+min+'" max="'+max+'" step="'+step+'"')+'</label>';
 const title=kind=>models[kind].name;
 pageFn('experiments',()=>{
  show('Лабораторные работы',note('Выбери модель, меняй параметры и записывай показания. Журнал измерений сохраняется на этом устройстве.')+
   Object.keys(models).map(kind=>{
    const s=saved(kind);
    return '<div class="axItem">'+wrap(btn('lab:'+kind,title(kind),'solid')+note('Замеров · '+(s.rows?.length||0)))+note(A.labActivities[kind].title)+note(models[kind].formula)+'</div>'
   }).join('')+btn('tools','К инструментам'))
 });
 A.physicsLab=kind=>{
  const spec=models[kind];if(!spec)return;
  const key='experiment.physics.'+kind,s=saved(kind),live=setup(kind,s);
  let current=live,rows=Array.isArray(s.rows)?s.rows:[],removed=Array.isArray(s.removed)?s.removed:[];
  let undo;
  let frame=0,last=0;
  const snapshot=r=>({params:r.params,parallel:r.parallel,time:r.time});
  const persist=()=>put(key,{...snapshot(current),rows,removed,changed:Date.now()});
  const controls=spec.motion?'<div class="axSimTime">'+btn('simPlay','Старт','solid')+btn('simReset','Сначала')+
   input('simTime',current.time,'range','aria-label="Время, с" min="0" max="'+current.end+'" step="any"')+'</div>':'';
  const guide=A.labActivities[kind];
  show(spec.name,'<div class="axSimGoal"><strong>'+guide.title+'</strong>'+note(guide.steps)+'</div><div class="axSim"><div class="axScene"><svg id="axPicture" role="img" aria-label="'+e(spec.name)+'" viewBox="0 0 540 270"></svg></div>'+
   '<div class="axSimSettings">'+(kind==='circuit'?field('Соединение',A.select('wires',['Последовательно','Параллельно'],current.parallel?'Параллельно':'Последовательно')):'')+
   spec.params.map((p,i)=>renderInput(p,i,current.params[i])).join('')+'</div></div>'+
   controls+'<div id="axMeasure"></div><div id="axSimInfo"></div>'+
   '<div class="axRoundLink">'+btn('captureLab','Записать измерение','solid')+'<output id="axLabCount"></output></div>'+
   '<details id="labSteps"><summary>Лабораторная работа · <span id="labNotice"></span></summary><div class="axStack" id="labGuide"></div></details>'+
   '<div id="axUndoRow"></div><div class="axStack" id="axReadings"></div><details><summary>Формулы и условия модели</summary>'+note(spec.formula)+note(spec.assumptions)+'</details>'+
   wrap(btn('experiments','Другие работы')+btn('tools','Инструменты')),true);
  const picture=$('#axPicture'),axis=$('#simTime'),play=$('[data-ax="simPlay"]');
  const measure=$('#axMeasure'),info=$('#axSimInfo');
  const noteName=spec.name+' · измерения';
  const table=()=>[header(spec,kind),...rows.map(row=>values(kind,setup(kind,row)))];
  const guideUpdate=()=>A.labGuide(kind,rows,current);
  const rowsHtml=()=>{
   guideUpdate();
   $('#axLabCount').textContent='Замеров · '+rows.length+(rows.length>=120?' · Для нового замера освободи место':' из 120');
   $('#axUndoRow').innerHTML=undo?btn('undoReading','Вернуть удалённый замер','plain'):'';
   $('[data-ax="captureLab"]').disabled=rows.length>=120;
   $('#axReadings').innerHTML=rows.length?'<div class="axScroll axLabScroll" tabindex="0"><table><thead><tr><th>№</th>'+header(spec,kind).map(x=>'<th>'+e(x)+'</th>').join('')+'<th>Действие</th></tr></thead><tbody>'+
    table().slice(1).map((row,i)=>'<tr><td>'+(i+1)+'</td>'+row.map((n,j)=>'<td data-col="'+e(header(spec,kind)[j])+'">'+(typeof n==='number'?fmt(n,4):e(n))+'</td>').join('')+'<td>'+btn('removeReading:'+i,'Убрать','plain')+'</td></tr>').reverse().join('')+
    '</tbody></table></div>'+wrap(btn('labNote','В заметки')+btn('labSheet','Скачать Excel'))+'<output id="axLabSaved"></output>':'';
  };
  const paint=()=>{
   picture.innerHTML=current.draw();
   measure.innerHTML=spec.cols.map((name,i)=>'<div><span>'+e(name)+'</span><strong>'+fmt(current.values[i])+'</strong></div>').join('');
   info.textContent=current.info||'';
   if(axis){axis.max=current.end;axis.value=current.time;axis.setAttribute('aria-valuetext',fmt(current.time)+' с')}
  };
  const pause=()=>{
   if(frame)cancelAnimationFrame(frame);
   frame=0;
   if(play)play.textContent=current.time===0?'Старт':current.time>=current.end?'Заново':'Продолжить'
  };
  const advance=now=>{
   if(!picture.isConnected||!A.box().open||document.hidden){pause();return}
   const time=current.time+(now-last)/1000;
   last=now;current=setup(kind,{...snapshot(current),time});paint();
   if(current.time>=current.end){pause();persist()}else frame=requestAnimationFrame(advance)
  };
  H.simPlay=()=>{
   if(frame){pause();persist();return}
   if(current.time>=current.end)current=setup(kind,{...snapshot(current),time:0});
   play.textContent='Пауза';last=performance.now();frame=requestAnimationFrame(advance)
  };
  const seek=t=>{
   current=setup(kind,{...snapshot(current),time:t});pause();paint();persist()
  };
  H.simReset=()=>seek(0);
  if(axis)axis.oninput=()=>seek(+axis.value);
  const change=()=>{
   const params=spec.params.map((_,i)=>+$('#axVal'+i).value);
   current=setup(kind,{params,parallel:$('#wires')?.selectedIndex===1});
   params.forEach((x,i)=>$('#simValue'+i).textContent=fmt(x));
   pause();paint();persist();guideUpdate()
  };
  all('#academy .axSimSettings input,#wires').forEach(x=>x.oninput=change);
  H.captureLab=()=>{
   if(rows.length>=120)return;
   pause();rows.push({id:A.uid(),at:Date.now(),...snapshot(current)});
   if(!persist())rows.pop();rowsHtml();
   if($('#labAnswer'))$('#labSteps').open=true
  };
  H.removeReading=i=>{
   if(!rows[i])return;
   undo={i:+i,row:rows.splice(+i,1)[0]};removed.push(undo.row.id);
   if(!persist()){rows.splice(undo.i,0,undo.row);removed.pop();undo=null}
   rowsHtml()
  };
  H.undoReading=()=>{
   if(!undo)return;
   // Restoring creates a new id to prevent an old deletion from removing it.
   const row={...undo.row,id:A.uid(),at:Date.now()};
   rows.push(row);
   if(persist())undo=null;else rows.pop();
   rowsHtml()
  };
  H.labSheet=()=>A.exportSheet(table());
  H.labNote=async()=>{
   const lines=table().map(line=>line.join(' | '));
   const text=[spec.formula,spec.assumptions,'',...lines].join('\n');
   await A.file({id:'measurements:'+kind+':'+rows.at(-1).id,type:'note',s:'physics',name:noteName,text,tags:'лаборатория',category:'Заметка'});
   if(picture.isConnected&&$('#axLabSaved'))$('#axLabSaved').textContent='Сохранено в «Мои заметки»'
  };
  pause();paint();rowsHtml()
 };
})(School);
