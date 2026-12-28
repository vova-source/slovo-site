'use strict';
((A)=>{
 // Exact fractions and coefficients in ascending powers. Only numeric divisors
 // are accepted, so cancelling a variable cannot erase a domain restriction.
 function fail(s){throw new Error(s)}
 function rat(a,b=1n){
  if(b===0n)fail('Делить на ноль нельзя.');
  if(!a)return [0n,1n];
  if(b<0n){a=-a;b=-b}
  if(String(a).length+String(b).length>450)fail('Слишком большие числа. Упрости выражение.');
  let u=a<0n?-a:a,v=b;while(v){const r=u%v;u=v;v=r}
  return [a/u,b/u]
 }
 const zero=rat(0n),one=rat(1n),minus=rat(-1n);
 const sum=([a,b],[c,d])=>rat(a*d+c*b,b*d),times=([a,b],[c,d])=>rat(a*c,b*d);
 const same=([a,b],[c,d])=>a===c&&b===d;
 const number=([a,b])=>a+(b===1n?'':'/'+b);
 const poly=(a,b=zero,c=zero)=>[a,b,c],add=(p,q)=>p.map((a,i)=>sum(a,q[i]));
 const scale=(p,k)=>p.map(x=>times(x,k));
 const degree=p=>p[2][0]?2:p[1][0]?1:0;
 function mul(p,q){
  if(degree(p)+degree(q)>2)fail('Поддерживаются многочлены степени не выше двух.');
  const result=poly(zero);
  for(let i=0;i<=degree(p);i++)for(let j=0;j<=degree(q);j++)result[i+j]=sum(result[i+j],times(p[i],q[j]));
  return result
 }
 const normal=s=>s.trim().replace(/[−–—]/g,'-').replace(/[×·]/g,'*').replace(/[÷:]/g,'/').replace(/[хХX]/g,'x').replaceAll('²','^2').replaceAll(',','.');
 const literal=/^(?:\d+(?:\.\d*)?|\.\d+)$/;
 function parse(s,numeric=false){
  s=normal(s);
  if(!s||s.length>160)fail('Введи выражение длиной до 160 знаков.');
  const list=s.match(/\d+(?:\.\d*)?|\.\d+|\S/g)||[];
  let i=0;
  const peek=()=>list[i],take=c=>peek()===c&&++i;
  function factor(){
   let negative=false;
   while(peek()==='+'||peek()==='-')if(list[i++]==='-')negative=!negative;
   let p;
   if(take('(')){p=expr();if(!take(')'))fail('Проверь парные скобки.')}
   else if(take('x')){if(numeric)fail('В ответе нужно число без переменных.');p=poly(zero,one)}
   else{
    const t=list[i++];
    if(!literal.test(t))fail('Ожидается число'+(numeric?'':', x')+' или скобка.');
    const decimals=t.split('.')[1]||'';
    p=poly(rat(BigInt(t.replace('.','')),10n**BigInt(decimals.length)))
   }
   if(take('^')){
    const power=list[i++];if(power!=='2')fail('Можно возводить только в квадрат. Используй ^2.');
    p=mul(p,p)
   }
   return negative?scale(p,minus):p
  }
  function term(){
   let p=factor();
   while(peek()==='*'||peek()==='/'||peek()==='('||peek()==='x'){
    if(take('/')){
     const start=i,q=factor();
     if(degree(q)||list.slice(start,i).includes('x'))fail('Знаменатель с x требует проверки области определения. Этот случай пока не поддерживается.');
     if(peek()==='x'||peek()==='(')fail('После дроби укажи знак умножения или заключи знаменатель в скобки.');
     p=scale(p,rat(q[0][1],q[0][0]))
    }else{take('*');p=mul(p,factor())}
   }
   return p
  }
  function expr(){
   let p=term();
   while(peek()==='+'||peek()==='-'){
    const sign=list[i++];p=add(p,scale(term(),sign==='-'?minus:one))
   }
   return p
  }
  const result=expr();
  if(i!==list.length)fail('Проверь запись около «'+peek()+'». Используй +, −, *, /, ^2 и скобки.');
  return result
 }
 function discriminant([c,b,a]){return sum(times(b,b),times(rat(-4n),times(c,a)))}
 function reduced(p,equation){
  if(!equation)return p;
  if(degree(p)===2){
   const D=discriminant(p);
   if(D[0]<0n)return poly(one);
   if(!D[0])p=poly(p[1],times(rat(2n),p[2]))
  }
  const [a,b]=p[degree(p)];
  return a?scale(p,rat(b,a)):p
 }
 function read(s){
  const [left,right,...extra]=s.split('=');
  if(extra.length)fail('В каждой строке допускается один знак равенства.');
  const equation=right!==undefined,r=equation?parse(right):poly(zero);
  const p=add(parse(left),scale(r,minus));
  return {equation,p,right:r,canonical:reduced(p,equation)}
 }
 function compare(a,b){
  const u=read(a),v=read(b);
  if(u.equation!==v.equation)fail('Сравни два выражения или два уравнения.');
  return u.canonical.every((x,i)=>same(x,v.canonical[i]))
 }
 function numeric(s){
  try{return {value:number(parse(s,true)[0])}}catch(e){return {error:e.message}}
 }
 A.compareMath=compare;A.mathValue=numeric;
 const {pageFn,handlers:H,show,btn,note,wrap,input,field,doc,$,safe:e}=A;
 const help=()=>'<details><summary>Как вводить выражения</summary>'+note('Используй x, числа, скобки, +, −, * и /. Для квадрата подойдёт x² или x^2. Примеры — 2(x+3), (1/2)*x, x/2 и 0,5x. В делителе допускаются только числа. Степень многочлена — не выше двух.')+'</details>';
 const fieldFor=(k,label,v='')=>field(label,input(k,v,'text','required autocomplete="off" maxlength="160"'));
 const key='algebra.math',save=s=>A.saveRound(key,s);
 pageFn('algebra',()=>{
  const s=doc(key);
  show('Проверка преобразований',(s.log&&!s.done?wrap(btn('algebraSteps','Продолжить · '+s.log.length+' из 3','solid')):'')+
   '<h3>Решить по шагам</h3>'+wrap(btn('alStart:linear','Линейное уравнение')+btn('alStart:quadratic','Квадратное уравнение'))+
   '<h3>Проверить свой переход</h3>'+note('Сравни два выражения или два уравнения с действительными корнями.')+
   '<form class="axStack" id="axCompare">'+fieldFor('alLeft','Было',doc('mathCompare').from??'2(x + 3) = 14')+
   fieldFor('alRight','Стало',doc('mathCompare').to??'2x = 8')+
   '<button class="axBtn solid">Сравнить</button></form><div id="alResult" role="status"></div>'+help());
  const form=$('#axCompare');
  form.oninput=()=>{$('#alResult').textContent='';A.put('mathCompare',{from:$('#alLeft').value,to:$('#alRight').value})};
  form.onsubmit=ev=>{
   ev.preventDefault();
   const a=$('#alLeft').value,b=$('#alRight').value;
   try{
    const same=compare(a,b);
    $('#alResult').textContent=a.includes('=')?(same?'Уравнения равносильны. Множества действительных решений совпадают.':'Множества решений различаются. Проверь знаки и множители.'):(same?'Выражения тождественно равны.':'Выражения различаются. Проверь коэффициенты при одинаковых степенях x.')
   }catch(err){$('#alResult').textContent=err.message}
  }
 });
 const sign=x=>x<0?' − '+(-x):' + '+x;
 function makeProblem(mode){
  const random=()=>1+Math.floor(8*Math.random()),r=random(),t=-r-random(),a=random()+1,b=random(),linear=mode==='linear';
  const question=linear?a+'(x + '+b+') = '+a*(r+b):'x(x'+sign(-r-t)+') = '+(-r*t);
  return {mode,r,t,a,b,question,log:[],hints:0}
 }
 H.alStart=mode=>{
  const s=doc(key);
  if(s.log&&!s.done&&(s.log.length||s.raw)&&!confirm('Заменить незавершённое уравнение? Ответы останутся в истории.'))return;
  if(save(makeProblem(mode)))A.run('algebraSteps')
 };
 function steps(s){
  const {a,b,r,t}=s,linear=s.mode==='linear',n=linear?1:2;
  const expanded=linear?a+'x + '+a*b+' = '+a*(r+b):'x^2'+sign(-r-t)+'x = '+(-r*t);
  const standard=linear?a+'x'+sign(-a*r)+' = 0':'x^2'+sign(-r-t)+'x'+sign(r*t)+' = 0';
  return [
   ['Раскрой скобки','Умножь каждое слагаемое на множитель перед скобкой.',linear?'Проверь свободное слагаемое. Оно равно '+a+' · '+b+'.':'При умножении x на x получается x².',expanded,'expand'+n],
   ['Перенеси всё влево и приведи к виду '+(linear?'Ax + B = 0':'Ax² + Bx + C = 0'),'Вычти правую часть из обеих частей уравнения.',linear?'После переноса свободный член равен '+a*b+' − '+a*(r+b)+'.':'Поменяй знак свободного члена при переносе вправо или влево.',standard,'standard'+n],
   [linear?'Найди x':'Введи оба корня через точку с запятой',linear?'Если Ax + B = 0, то x = −B/A.':'Примени теорему Виета. Для x² + bx + c = 0 сумма корней равна −b, произведение равно c.',linear?'Для '+standard+' раздели '+a*r+' на '+a+'.':'Их сумма '+(r+t)+', а произведение '+r*t+'.',linear?String(r):t+'; '+r,'roots'+n]
  ]
 }
 function stepCheck(type,raw,expected){
  const n=+type.slice(-1);
  if(type.startsWith('roots')){
   const parts=raw.replace(/^\s*[xх]\s*=/i,'').split(';');
   if(parts.length!==n)fail(n===2?'Нужны два числа через точку с запятой.':'Введи одно число.');
   const ordered=list=>list.map(x=>number(parse(x,true)[0])).sort().join(';');
   return ordered(parts)===ordered(expected.split(';'))
  }
  const x=read(raw);
  if(!x.equation)fail('Запиши обе части уравнения со знаком =.');
  if(!compare(raw,expected))return false;
  if(degree(x.p)!==n)fail('Сохрани степень уравнения.');
  if(/[()]/.test(raw))fail('Уравнение равносильно исходному. Осталось раскрыть скобки.');
  if(type.startsWith('standard')&&!/=\s*[+-]?0(?:[.,]0*)?\s*$/.test(raw))fail('Корни сохранены. Теперь оставь в правой части ноль.');
  return true
 }
 A.mathStep=(type,raw,expected)=>{try{return stepCheck(type,raw,expected)}catch{return false}};
 pageFn('algebraSteps',()=>{
  const s=doc(key),at=s.log?.length;
  if(!s.question||!Array.isArray(s.log))return A.run('algebra');
  const list=steps(s),history=s.log.map((x,i)=>'<div class="axItem">'+note((i+1)+'. '+list[i][0])+'<strong>✓ '+e(x)+'</strong></div>').join('');
  if(s.done)return show('Уравнение решено','<h3>'+e(s.question)+'</h3>'+history+note('Ошибок · '+(s.errors||0)+'   Подсказок · '+(s.helpCount||0))+
    wrap(btn('alStart:'+s.mode,'Ещё пример','solid')+btn('algebra','К разделам')));
  const [label,rule,hint,expected,type]=list[at],start=A.learningSeconds;
  const hintList=[rule,hint,'Пример записи · '+expected];
  show('Шаг '+(at+1)+' из 3','<h3>'+e(s.question)+'</h3>'+history+
   '<form id="alForm" data-drill-work class="axStack">'+fieldFor('alRaw',label,s.raw)+wrap('<button class="axBtn solid">Проверить</button>'+btn('alHint','Подсказка · '+s.hints+' из 3'))+'</form>'+
   '<strong id="alMsg" role="status"></strong>'+hintList.slice(0,s.hints).map(note).join('')+help()+
   btn('algebra','К разделам','plain'));
  const raw=$('#alRaw'),message=$('#alMsg');
  raw.oninput=()=>{s.raw=raw.value;save(s);message.textContent=''};
  $('[data-ax="alHint"]').disabled=s.hints===3;
  H.alHint=()=>{
   if(s.hints>=3)return;
   s.hints++;s.helpCount=(s.helpCount||0)+1;save(s);A.rerun()
  };
  $('#alForm').onsubmit=ev=>{
   ev.preventDefault();const value=raw.value.trim();let ok;
   try{ok=stepCheck(type,value,expected)}catch(err){message.textContent=err.message;return}
   if(s.previous===value&&!ok){message.textContent='Измени ответ или открой подсказку.';return}
   const used=s.hints>0;
   if(ok){s.log.push(value);s.done=s.log.length===3;s.hints=0;s.raw='';s.previous=''}
   else{s.previous=value;s.errors=(s.errors||0)+1}
   if(!save(s))return;
   A.record('algebra:'+s.question+':'+at,ok,value,'practice',6,{prompt:s.question+' · '+label,drill:'algebra',exercise:type,key:expected,help:used,explanation:rule+' '+hint,seconds:A.learningSeconds-start});
   if(ok)A.rerun();
   else{message.textContent=at<2?'При переходе изменились корни. '+rule:'Ответ не подходит. '+rule;raw.focus()}
  }
 });
})(School);
