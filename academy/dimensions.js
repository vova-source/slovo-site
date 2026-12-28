'use strict';
((A)=>{
 const {pageFn,handlers:H,show,wrap,field,input,btn,select,note,$,safe:e,doc,put}=A;
 // Base order: mass, length, time, current, temperature, amount, luminous intensity.
 const bases=['кг','м','с','А','К','моль','кд'],symbols=['M','L','T','I','Θ','N','J'];
 const units=new Map(),prefixes=new Map();
 function define(names,powers,scale=1,prefixable=true){
  for(const name of names.split(' '))units.set(name,{powers:bases.map((_,i)=>powers[i]||0),scale,prefixable})
 }
 define('1',[],1,false);define('рад rad',[]);define('кг kg',[1],1,false);define('г g',[1],.001);
 define('м m',[0,1]);define('с s',[0,0,1]);define('А A',[0,0,0,1]);define('К K',[0,0,0,0,1]);
 define('моль mol',[0,0,0,0,0,1]);define('кд cd',[0,0,0,0,0,0,1]);
 define('мин min',[0,0,1],60,false);define('ч h',[0,0,1],3600,false);
 define('л L l',[0,3],.001);define('т t',[1],1000,false);
 define('дптр',[0,-1],1,false);
 define('Гц Hz Бк Bq',[0,0,-1]);define('Н N',[1,1,-2]);define('Па Pa',[1,-1,-2]);
 define('Дж J',[1,2,-2]);define('Вт W',[1,2,-3]);define('Кл C',[0,0,1,1]);
 define('В V',[1,2,-3,-1]);define('Ом Ω Ohm',[1,2,-3,-2]);define('См S',[-1,-2,3,2]);
 define('Ф F',[-1,-2,4,2]);define('Вб Wb',[1,2,-2,-1]);define('Тл T',[1,0,-2,-1]);
 define('Гн H',[1,2,-2,-2]);define('Гр Gy Зв Sv',[0,2,-2]);define('лм lm',[0,0,0,0,0,0,1]);define('лк lx',[0,-2,0,0,0,0,1]);
 for(const [list,power] of [['мк μ µ u',-6],['п p',-12],['н n',-9],['м m',-3],['с c',-2],['д d',-1],['к k',3],['М M',6],['Г G',9],['Т T',12]])for(const name of list.split(' '))prefixes.set(name,power);
 const stop=s=>{throw new Error(s)};
 function lookup(name){
  if(units.has(name))return units.get(name);
  for(const [prefix,power] of prefixes){
   if(!name.startsWith(prefix))continue;
   const rest=name.slice(prefix.length),base=units.get(rest);
   if(base?.prefixable&&(/[а-яё]/i.test(rest)===/[а-яё]/i.test(prefix)))return {...base,scale:base.scale*10**power}
  }
  stop('Не распознано «'+name+'». Проверь регистр и отдели множители знаком ·.')
 }
 const supers='⁰¹²³⁴⁵⁶⁷⁸⁹';
 const up=n=>[...String(n)].map(x=>x==='-'?'⁻':supers[+x]).join('');
 const format=(a,labels)=>a.map((n,i)=>n?labels[i]+(n===1?'':up(n)):'').filter(Boolean).join('·')||'1';
 function dimension(raw){
  if(!raw.trim()||raw.length>100)stop('Введи единицу измерения длиной до 100 знаков.');
  const source=raw.trim().replace(/[×⋅·]/g,'*').replace(/[−–]/g,'-').replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,t=>'^'+[...t].map(x=>x==='⁻'?'-':supers.indexOf(x)).join(''));
  const tokens=source.match(/[a-zа-яёµμΩ]+|\d+|\S/gi)||[];
  let i=0;
  function factor(){
   let v;
   if(tokens[i]==='('){
    i++;v=expr();if(tokens[i++]!==')')stop('Проверь парные скобки.')
   }else{
    if(!tokens[i]||/^[*/^()+-]$/.test(tokens[i]))stop('После знака ожидается единица измерения.');
    v=lookup(tokens[i++])
   }
   if(tokens[i]==='^'){
    i++;const sign=tokens[i]==='-'?(i++,-1):1,raw=tokens[i++];
    if(!/^\d$/.test(raw||''))stop('Запиши целую степень от −9 до 9.');
    const k=sign*Number(raw);
    v={powers:v.powers.map(x=>x*k),scale:v.scale**k}
   }
   return v
  }
  function expr(){
   let a=factor();
   while(i<tokens.length&&tokens[i]!==')'){
    const op=tokens[i];if(op==='*'||op==='/')i++;
    const b=factor(),k=op==='/'?-1:1;
    a={powers:a.powers.map((x,j)=>x+k*b.powers[j]),scale:a.scale*b.scale**k}
   }
   return a
  }
  const out=expr();
  if(i!==tokens.length)stop('Лишняя закрывающая скобка.');
  if(!Number.isFinite(out.scale)||out.scale<=0||out.powers.some(x=>Math.abs(x)>100))stop('Слишком большая степень. Упрости запись.');
  return {...out,si:format(out.powers,bases),dim:format(out.powers,symbols)}
 }
 const display=k=>Number(k.toPrecision(9)).toLocaleString('ru',{maximumSignificantDigits:9,notation:k<1e-5||k>=1e7?'scientific':'standard'});
 function compare(left,right){
  const a=dimension(left),b=dimension(right),multiplier=a.scale/b.scale;
  if(!Number.isFinite(multiplier)||!multiplier)stop('Слишком большая разница масштабов.');
  const differences=bases.flatMap((label,i)=>a.powers[i]===b.powers[i]?[]:[label+' — '+a.powers[i]+' и '+b.powers[i]]);
  const same=!differences.length,ok=same&&Math.abs(multiplier-1)<1e-10;
  const text=ok?'Размерности и масштабы совпадают.':same?'Размерности совпадают. Для перевода из первой единицы во вторую умножь число на '+display(multiplier)+'.':'Разные размерности. Отличаются показатели степеней для '+differences.join(', ')+'.';
  return {a,b,ok,same,multiplier,text}
 }
 A.dimension=dimension;A.compareUnits=compare;
 const bank=[
 ['Скорость','м/с','Раздели путь на время.'],['Ускорение','м/с²','Раздели изменение скорости на время.'],
 ['Частота','Гц','Частота равна обратной величине периода.'],['Плотность','кг/м³','Раздели массу на объём.'],
 ['Сила','Н','Умножь массу на ускорение.'],['Импульс тела','кг·м/с','Произведение массы на скорость. Подойдёт и Н·с.'],
 ['Давление','Па','Раздели нормальную силу на площадь опоры.'],['Работа','Дж','Умножь проекцию силы на перемещение вдоль выбранной оси.'],
 ['Мощность','Вт','Раздели работу на время.'],['Жёсткость пружины','Н/м','Раздели модуль силы упругости на модуль удлинения.'],
 ['Момент силы','Н·м','Умножь силу на её плечо. Размерность такая же, как у энергии, но это разные величины.'],
 ['Кинетическая энергия','Дж','Умножь массу на квадрат скорости и раздели на два.'],
 ['Удельная теплоёмкость','Дж/(кг·К)','Раздели количество теплоты на массу и изменение температуры.'],
 ['Удельная теплота плавления','Дж/кг','Раздели количество теплоты на массу.'],
 ['Молярная масса','кг/моль','Раздели массу на количество вещества.'],
 ['Универсальная газовая постоянная','Дж/(моль·К)','Из pV = νRT вырази R. Произведение давления на объём измеряется в джоулях.'],
 ['Электрический заряд','Кл','Умножь постоянный ток на время.'],['Напряжение','В','Раздели работу поля на заряд.'],
 ['Сопротивление','Ом','Раздели напряжение на ток.'],['Электроёмкость','Ф','Раздели заряд на напряжение.'],
 ['Напряжённость электрического поля','В/м','Раздели силу на пробный заряд. Н/Кл и В/м равнозначны.'],
 ['Магнитная индукция','Тл','Для перпендикулярного полю проводника раздели силу Ампера на ток и длину.'],
 ['Магнитный поток','Вб','Умножь нормальную составляющую индукции на площадь.'],['Индуктивность','Гн','Раздели потокосцепление на ток.'],
 ['Оптическая сила линзы','1/м','Возьми обратную величину фокусного расстояния.'],['Постоянная Планка','Дж·с','Раздели энергию фотона на частоту.'],
 ['Коэффициент трения','1','Это отношение двух сил. Единицы сокращаются.'],['Активность радионуклида','Бк','Число распадов за единицу времени.']
 ].map(([name,key,why])=>({id:'si:'+name,key,prompt:'Единица СИ · '+name,why,name}));
 A.siBank=bank;
 A.siQuestion=id=>{
  const q=bank.find(x=>x.id===id);
  if(q)return {...q,check:raw=>{try{return compare(raw,q.key).ok}catch{return false}}}
 };
 const hint=()=>'<details><summary>Запись и обозначения</summary>'+note('Можно вводить единицы СИ русскими или международными символами, например Н·м, kg*m/s^2, м/с² или Дж/(кг·К). Для безразмерных величин используй 1. Дроби читаются слева направо. Составной знаменатель заключай в скобки.')+
  note('Учитывай регистр и пробелы. мс — миллисекунда, м с — произведение метра и секунды. Температура задаётся в кельвинах. Числа и обозначения переменных в поле единиц не нужны.')+
  note('M — масса, L — длина, T — время, I — ток, Θ — температура, N — количество вещества, J — сила света.')+
  '<a href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes" target="_blank" rel="noopener">Таблицы единиц СИ</a></details>';
 const entry=(id,name,value='')=>field(name,input(id,value,'text','autocomplete="off" spellcheck="false" required maxlength="100"'));
 const describe=(v,u)=>'<div class="axItem"><strong>'+e(v)+(Number(u.scale.toPrecision(9))===u.scale?' = ':' ≈ ')+(Math.abs(u.scale-1)<1e-12?'':display(u.scale)+' × ')+u.si+'</strong>'+note('Размерность · '+u.dim)+'</div>';
 const pick=()=>wrap(['кг','м','с','А','К','·','/','²','³','⁻¹','(',')'].map((label,j)=>'<button type="button" class="axBtn axUnitKey" data-unit="'+j+'">'+label+'</button>').join(''));
 function keypad(form){
  let active=form.querySelector('input');
  form.querySelectorAll('input').forEach(f=>f.onfocus=()=>active=f);
  form.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{
   active.setRangeText(b.textContent,active.selectionStart,active.selectionEnd,'end');
   active.focus();active.dispatchEvent(new Event('input',{bubbles:true}))
  })
 }
 pageFn('dimension',()=>{
  const v=doc('unitsCompare'),round=doc('si.physics');
  show('Размерности',wrap(btn('siStart','Тренировка','solid')+(round.ids?.length?btn('siRound',round.done?'Итоги':'Продолжить раунд'):'')+btn('unit','Перевести в СИ'))+
   '<form class="axStack" id="axDimensions">'+wrap(entry('unitA','Первая единица',v.left??'Н')+entry('unitB','Вторая единица',v.right??'кг·м/с²'))+pick()+
   '<button class="axBtn solid">Сравнить единицы</button></form><div role="status" id="unitReport"></div>'+hint()+
   note('Совпадение размерностей не доказывает закон. Например, у работы и момента силы одинаковая размерность, а смысл разный.'));
  const form=$('#axDimensions'),report=$('#unitReport');
  const values=()=>({left:$('#unitA').value,right:$('#unitB').value});
  keypad(form);form.oninput=()=>{put('unitsCompare',values());report.textContent=''};
  form.onsubmit=ev=>{
   ev.preventDefault();const {left,right}=values();
   try{const {a,b,text}=compare(left,right);report.innerHTML='<strong>'+e(text)+'</strong>'+describe(left,a)+describe(right,b)}
   catch(err){report.textContent=err.message}
  }
 });
 const key='si.physics',save=s=>A.saveRound(key,s);
 const start=list=>{if(save({ids:list.map(x=>x.id),log:[],raw:''}))A.run('siRound')};
 H.siStart=()=>{
  const s=doc(key);
  if(s.ids&&!s.done&&!confirm('Заменить раунд? Отвеченные задания останутся в статистике.'))return;
  const seen=new Set(A.events.filter(a=>a.s==='physics').map(a=>a.id));
  const rank=q=>A.cards.get('physics:'+q.id)?.last?.ok===false?0:seen.has(q.id)?2:1;
  start(shuffle(bank).sort((a,b)=>rank(a)-rank(b)).slice(0,7))
 };
 pageFn('siRound',()=>{
  const s=doc(key);
  if(!s.ids?.length||!s.ids.every(id=>A.siQuestion(id)))return A.run('dimension');
  const i=s.log.length,total=s.ids.length,bad=s.log.filter(x=>!x.ok);
  if(s.done){
   show('Итоги · единицы СИ','<h3>Верно '+(i-bad.length)+' из '+i+'</h3>'+wrap((bad.length?btn('siAgain','Повторить ошибки','solid'):'')+btn('siStart','Новый раунд')+btn('dimension','Размерности'))+
    s.log.map(x=>{const q=A.siQuestion(x.id);return '<details><summary>'+(x.ok?'✓ ':'')+q.name+' · '+q.key+'</summary>'+note('Твой ответ · '+x.raw)+note(q.why)+'</details>'}).join(''));
   H.siAgain=()=>start(shuffle(bad));return
  }
  const q=A.siQuestion(s.ids[i-Number(!!s.checked)]),time=A.learningSeconds;
  const body=()=>{
   if(!s.checked)return '<form data-drill-work class="axStack" id="siWork">'+entry('siRaw','Запиши единицу СИ',s.raw)+pick()+'<button class="axBtn solid">Проверить</button></form><div id="siMsg" role="status"></div>'+hint();
   const result=compare(s.raw,q.key);
   return '<strong>'+(result.ok?'Верно':'Единица СИ · '+q.key)+'</strong>'+note(result.text)+describe(s.raw,result.a)+note(q.why)+btn('siNext',i===total?'Итоги':'Дальше','solid')
  };
  show('Единицы СИ',note('Задание '+(s.checked?i:i+1)+' из '+total+' · Верно '+(i-bad.length))+'<h3>'+q.name+'</h3>'+body()+btn('dimension','К сравнению','plain'));
  if(s.checked){
   H.siNext=()=>{s.raw='';s.checked=false;s.done=i===total;if(save(s))A.rerun()};return
  }
  const form=$('#siWork');keypad(form);
  form.oninput=()=>{s.raw=$('#siRaw').value;save(s);$('#siMsg').textContent=''};
  form.onsubmit=ev=>{
   ev.preventDefault();if(s.checked)return;
   let ok;try{ok=compare(s.raw,q.key).ok}catch(err){$('#siMsg').textContent=err.message;return}
   s.checked=true;s.log.push({id:q.id,raw:s.raw,ok});
   if(save(s)){
    A.record(q.id,ok,s.raw,'game',0,{prompt:q.prompt,key:q.key,explanation:q.why,drill:'si',seconds:A.learningSeconds-time});
    A.refreshSkills=true;A.rerun()
   }
  }
 });
})(School);
