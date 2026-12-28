'use strict';
((A)=>{
 if(!A.ru)return;
 const {pageFn,handlers:H,$,all,show,btn,wrap,note,safe:e,field,select,doc,put}=A;
 const {saveRound}=A;
 const topics=[16,17,18,19,20,21];
 const punctKey='punctuation.ru';
 const parts=d=>{
  const choices=d.n===16||d.n===21;
  const split=d.n===16?/^\s*(\d)[.)]\s*/gm:/\((\d+)\)/g;
  const pieces=d.q.split(split);
  return {choices,lead:pieces[0],slots:pieces.slice(1).flatMap((n,i,a)=>i%2?[]:[{n,text:a[i+1]}])}
 };
 const bestAnswer=(key,raw)=>{
  const cost=v=>[...v].filter(c=>!raw.includes(c)).length+[...raw].filter(c=>!v.includes(c)).length;
  return key.split('|').sort((a,b)=>cost(a)-cost(b))[0]
 };
 function punctBody(d,raw,done){
  const {choices,lead,slots}=parts(d),target=bestAnswer(d.key,raw);
  const words=d.hw?.passage?'<details><summary>Исходный текст</summary><div class="axLines">'+rich(d.hw.passage)+'</div></details>':'';
  return words+'<div class="axPunctText'+(choices?' rows':'')+'">'+rich(lead.trimEnd())+(choices?'':' ')+slots.map(({n,text})=>{
   const selected=raw.includes(n),needed=target.includes(n);
   const status=!done?'':selected?needed?'Верно':'Лишнее':needed?'Пропущено':'';
   const label=choices?'Предложение '+n:'Позиция '+n;
   const mark=done&&status?'<b aria-hidden="true">'+(selected?needed?'✓':'×':'+')+'</b>':'';
   const button='<button type="button" class="axPunctPlace'+(status?(selected===needed?' right':' fix'):'')+'" data-spot="'+n+'" aria-label="'+e(label+(choices?' · '+text.trim():'')+(status?' · '+status:''))+'" aria-pressed="'+selected+'" '+(done?'disabled':'')+'><span>'+n+mark+'</span>'+(choices?'<span>'+rich(text.trim())+'</span>':'')+'</button>';
   return choices?button:button+rich(text)
  }).join('')+'</div>'
 }
 A.punctParts=parts;
 A.punctBody=punctBody;
 const available=n=>(topics.includes(n)?[n]:topics).flatMap(k=>A.pool(k));
 const missed=ids=>ids.filter(id=>state.wrong.includes(id));
 const progress=(done,count)=>'<progress class="axLearnBar" value="'+done+'" max="'+count+'" aria-label="Выполнено '+done+' из '+count+'"></progress>';
 const active=s=>s.ids?.length&&(s.checked||s.log?.length<s.ids.length);
 pageFn('punct',(v='0')=>{
  const n=topics.includes(+v)?+v:0,s=doc(punctKey);
  show('Пунктуация',(s.ids?.length&&Array.isArray(s.log)?'<div class="axRoundLink">'+note('Последний раунд · '+s.log.length+' из '+s.ids.length)+btn('punctWork',s.done?'Результат':'Продолжить','solid')+'</div>':'')+
   wrap(field('Тема',select('axPunctTopic',[[0,'Вперемешку · № 16–21'],...topics.map(k=>[k,'№ '+k+' · '+A.title(k)])],n))+field('Заданий в раунде',select('axPunctSize',[5,10,15],5)))+
   '<div id="axPunctCount" class="axNote"></div>'+wrap(btn('punctStart:all','Начать','solid')+btn('punctStart:bad','Только ошибки'))+
   note('В № 16 и 21 выбери предложения. В № 17–20 нажимай на номера пропусков в тексте. Повторное нажатие отменяет выбор.')+
   '<details><summary>Повторить теорию</summary>'+topics.map(k=>wrap(btn('course:'+k,'№ '+k+' · '+A.title(k)))).join('')+'</details>');
  const current=()=>available(+$('#axPunctTopic').value);
  const update=()=>{
   const pool=current(),bad=missed(pool);
   $('#axPunctCount').textContent='В банке · '+pool.length+'   С ошибками · '+bad.length;
   $('[data-ax="punctStart:bad"]').disabled=!bad.length
  };
  $('#axPunctTopic').onchange=update;update();
  H.punctStart=mode=>{
   const pool=current();
   if(active(s)&&!confirm('Начать новый раунд? Незавершённый раунд заменится, проверенные ответы останутся в статистике.'))return;
   const attempted=new Set(A.events.filter(x=>x.s==='ru').map(x=>x.id));
   const list=shuffle(mode==='bad'?missed(pool):pool).sort((a,b)=>Number(attempted.has(a))-Number(attempted.has(b)));
   const groups=shuffle(topics).map(k=>list.filter(id=>A.topic(id)===k)),ids=[];
   while(ids.length<Math.min(+$('#axPunctSize').value,list.length)){
    const group=groups.shift();if(group.length)ids.push(group.shift());if(group.length)groups.push(group)
   }
   if(ids.length)startPunct(ids)
  }
 });
 function startPunct(ids){
  if(saveRound(punctKey,{ids,log:[],raw:''}))A.run('punctWork')
 }
 pageFn('punctWork',()=>{
  const s=doc(punctKey);
  if(!s.ids?.length||!Array.isArray(s.log)||!s.ids.every(id=>topics.includes(A.topic(id))&&A.pool(A.topic(id)).includes(id)))return A.run('punct');
  const total=s.ids.length,at=s.log.length,wrong=s.log.filter(x=>!x.ok);
  if(at===total&&!s.checked){
   show('Итоги тренировки','<h3>Верно '+(at-wrong.length)+' из '+at+'</h3>'+
    topics.map(n=>{
     const list=s.log.filter(x=>A.topic(x.id)===n);
     return list.length?note('№ '+n+' · '+A.title(n)+' · '+list.filter(x=>x.ok).length+' из '+list.length):''
    }).join('')+wrap((wrong.length?btn('punctRetry','Повторить ошибки · '+wrong.length,'solid'):'')+btn('punct','Новый раунд'))+
    wrong.map(x=>'<details><summary>№ '+A.topic(x.id)+' · Твой ответ '+e(x.raw)+' · Верный '+e(dataFor(x.id).key.split('|').join(' или '))+'</summary>'+punctBody(dataFor(x.id),x.raw,true)+solutionText(dataFor(x.id),true)+'</details>').join(''));
   H.punctRetry=()=>startPunct(shuffle(wrong.map(x=>x.id)));
   return
  }
  const id=s.ids[at-Number(!!s.checked)],d=dataFor(id),raw=s.raw||'',start=A.learningSeconds;
  const target=bestAnswer(d.key,raw),extra=[...raw].filter(c=>!target.includes(c)),missing=[...target].filter(c=>!raw.includes(c));
  const checked=s.checked,finished=at===total;
  const feedback=checked?'<div class="axStack" role="status"><strong>'+(s.log.at(-1).ok?'Верно':'Ответ · '+e(d.key.split('|').join(' или ')))+'</strong>'+
   (missing.length?note('Пропущено · '+missing.join(', ')):'')+(extra.length?note('Лишнее · '+extra.join(', ')):'')+
   solutionText(d,true)+punctuation(d)+'</div>'+wrap(btn('punctNext',finished?'Подвести итоги':'Дальше','solid')+btn('course:'+d.n,'Повторить правило')):'';
  show('Пунктуация · № '+d.n,note('Задание '+(checked?at:at+1)+' из '+total+' · Верно '+(at-wrong.length))+progress(at,total)+
   '<section class="axStack" '+(checked?'':'data-drill-work')+'>'+punctBody(d,raw,checked)+
   wrap('<strong id="axPunctAnswer" aria-live="polite"></strong>'+(checked?'':btn('punctCheck','Проверить','solid')+btn('punctClear','Сбросить','plain')))+'</section>'+
   feedback+btn('punct','К выбору темы','plain'),true);
  const update=()=>{
   $('#axPunctAnswer').textContent='Твой ответ · '+(s.raw||'—');
   if(!checked){
    $('[data-ax="punctCheck"]').disabled=!s.raw;
    $('[data-ax="punctClear"]').disabled=!s.raw;
    for(const b of all('#academy [data-spot]'))b.setAttribute('aria-pressed',String(s.raw.includes(b.dataset.spot)))
   }
  };
  update();
  if(checked){
   for(const b of all('#academy [data-point]'))b.onclick=()=>showPoint(b);
   H.punctNext=()=>{
    s.checked=false;s.raw='';s.done=finished;
    if(saveRound(punctKey,s))A.rerun()
   };
   return
  }
  const set=v=>{s.raw=v;saveRound(punctKey,s);update()};
  for(const b of all('#academy [data-spot]'))b.onclick=()=>{
   const k=b.dataset.spot;
   set(s.raw.includes(k)?s.raw.replace(k,''):[...s.raw,k].sort().join(''))
  };
  H.punctClear=()=>set('');
  H.punctCheck=()=>{
   if(s.checked||!s.raw)return;
   const ok=A.check(id,s.raw);
   s.log.push({id,raw:s.raw,ok});s.checked=true;
   if(!saveRound(punctKey,s))return;
   logResult(id,ok,false,'practice',s.raw,{seconds:A.learningSeconds-start});
   persist();A.refresh();A.rerun()
  }
 });
 // Each gap names the correct spelling first. The order on screen is shuffled.
 const gramota='https://gramota.ru/biblioteka/spravochniki/';
 const academic=gramota+'pravila-russkoy-orfografii-i-punktuatsii/';
 const rules=gramota+'pravila-russkoj-orfografii-i-punktuacii/';
 const roots=academic+'bezudarnye-glasnye-v-kornyakh',prefix=rules+'glasnye-y-i-i-posle-pristavok';
 const verb='https://gramota.ru/spravka/vopros/308967',double=rules+'dvojnye-soglasnye';
 const groups=[
  [9,'РАСТ, РАЩ и РОС','Перед СТ обычно пишется А. В словах этой группы перед СТ сохраняется О. Запомни также имена собственные.',roots,
   'р[о/а]сток|р[о/а]сточек|р[о/а]стовщик|Р[о/а]стов|Р[о/а]стислав|на выр[о/а]ст'],
  [9,'Отрасль','В слове «отрасль» и его производных перед С пишется А.',roots,
   'отр[а/о]сль|отр[а/о]слевой|многоотр[а/о]слевой'],
  [9,'СКАК и СКОЧ','В существительном «скачок» и формах «скакать» перед Ч пишется А. Сравни с формой «вскочу» от «вскочить».',roots,
   'ск[а/о]чок|ск[а/о]чу на коне|ск[а/о]чи быстрее'],
  [9,'ЧЕТ и ЧИТ','В словах с корнем -чет- из этой группы перед суффиксом -а- пишется Е.',roots,
   'соч[е/и]тать|соч[е/и]тание|словосоч[е/и]тание|соч[е/и]таемость'],
  [9,'ПЛАВ и ПЛОВ','В словах «пловец» и «пловчиха» без ударения пишется О. Сравни со словом «плавучий».',roots,
   'пл[о/а]вец|пл[о/а]вчиха'],
  [9,'РАВН и РОВН','Хотя равнина — ровное пространство, в этом слове и его производных запомни букву А.',roots,
   'р[а/о]внина|р[а/о]внинный'],
  [9,'Ы после Ц','В корне обычно пишется И. Запомни слова с Ы и их производные.','https://gramota.ru/uchebnik/pravila/bukvy-y-i-i-posle-ts',
   'ц[ы/и]ган|ц[ы/и]ганский|ц[ы/и]плёнок|ц[ы/и]плята|на ц[ы/и]почках|ц[ы/и]ц|ц[ы/и]кнуть'],
  [10,'Взимать','После русской приставки на согласную начальное И обычно переходит в Ы. В слове «взимать» и его производных пишется И.',prefix,
   'вз[и/ы]мать|вз[и/ы]мание|вз[и/ы]маемый'],
  [10,'Меж- и сверх-','После приставок меж- и сверх- начальное И сохраняется.',prefix,
   'меж[и/ы]нститутский|меж[и/ы]здательский|сверх[и/ы]нтересный|сверх[и/ы]зысканный'],
  [10,'Иноязычные приставки','После иноязычных приставок дез-, контр-, пост- и супер- сохраняй начальное И.',prefix,
   'дез[и/ы]нформация|контр[и/ы]гра|пост[и/ы]ндустриальный|супер[и/ы]гра'],
  [11,'Суффиксы -ив- и -ев-','Без ударения обычно пишется -ев-. Слова «милостивый» и «юродивый» пишутся с -ив-.','',
   'милост[и/е]вый|юрод[и/е]вый'],
  [12,'Первое спряжение','У глаголов «брить», «зиждиться» и «зыбиться» в безударных личных окончаниях пишется Е. У «стелить» личные формы совпадают с формами «стлать» — стелешь, стелет, стелют.',verb,
   'он бре[ет/ит]ся|ты стел[ешь/ишь]|дом зижд[ет/ит]ся на фундаменте|тень зыбл[ет/ит]ся'],
  [12,'Второе спряжение на -ать','Гнать, держать, дышать, слышать и их приставочные производные относятся ко второму спряжению.',verb,
   'он гон[ит/ет]|ты держ[ишь/ешь]|она дыш[ит/ет]|ты слыш[ишь/ешь]|он удерж[ит/ет]'],
  [12,'Второе спряжение на -еть','Видеть, смотреть, ненавидеть, зависеть, терпеть, обидеть, вертеть относятся ко второму спряжению.',verb,
   'ты вид[ишь/ешь]|он смотр[ит/ет]|она ненавид[ит/ет]|он завис[ит/ет]|ты терп[ишь/ешь]|он обид[ит/ет]|она верт[ит/ет]'],
  [15,'Суффикс -ян-','В прилагательных с -ан- и -ян- обычно одна Н. У трёх слов особое написание с НН.',double,
   'стекля[нн/н]ый|оловя[нн/н]ый|деревя[нн/н]ый'],
  [15,'Ветреный','В прилагательном «ветреный» одна Н. У производных с приставкой пишется НН, например «безветренный».',double,
   'ветре[н/нн]ый день|ветре[н/нн]ый человек|ветре[н/нн]ость'],
  [15,'НН в особых случаях','У этих слов запомни НН. Отсутствие зависимого слова само по себе не определяет написание.',double,
   'нежда[нн/н]ый|негада[нн/н]ый|жела[нн/н]ый|невида[нн/н]ый|неслыха[нн/н]ый|свяще[нн/н]ый|нечая[нн/н]ый'],
  [15,'Кованый и жёваный','В этих прилагательных ОВ и ЁВ входят в корень. Сравни с полными причастиями «кованный мастером» и «жёванный ребёнком».',double,
   'кова[н/нн]ый сундук|жёва[н/нн]ая бумага']
 ];
 const catalog=new Map();
 const register=q=>{if(catalog.has(q.id))throw Error('Повтор задания '+q.id);catalog.set(q.id,q);return q};
 A.languageQuestion=id=>catalog.get(id);
 const clean=s=>s.toLowerCase().replace(/ё/g,'е').trim();
 const lexicon=groups.flatMap(([n,title,rule,url,samples],group)=>samples.split('|').map(form=>{
  const [,left,key,other,right]=form.match(/^(.*)\[([^/]+)\/([^\]]+)\](.*)$/);
  const word=left+key+right;
  const infinitive=n===12?{'он бреется':'брить','ты стелешь':'стелить','дом зиждется на фундаменте':'зиждиться','тень зыблется':'зыбиться','он гонит':'гнать','ты держишь':'держать','она дышит':'дышать','ты слышишь':'слышать','он удержит':'удержать','ты видишь':'видеть','он смотрит':'смотреть','она ненавидит':'ненавидеть','он зависит':'зависеть','ты терпишь':'терпеть','он обидит':'обидеть','она вертит':'вертеть'}[word]:'';
  return register({id:'lex:'+word,n,title,infinitive,rule,url,group,word,left,right,key,choices:[key,other],prompt:left+'…'+right,why:word+' · '+rule})
 }));
 A.lexicon=lexicon;
 const lastEntry=id=>A.cards.get('ru:'+id)?.last;
 const openMistake=q=>lastEntry(q.id)?.ok===false;
 const lexKey='lexicon.ru',filterKey='lexFilter.ru';
 function recordChoice(q,value,seconds){
  const ok=value===q.key;
  A.record(q.id,ok,value,'game',q.n,{prompt:q.prompt,drill:'language',key:q.key,explanation:q.why,seconds});
  A.refreshSkills=true;
  return ok
 }
 function linkCards(list){
  return [...new Set(list.map(x=>x.group))].map(g=>{
   const group=list.filter(x=>x.group===g),{n,title,rule,url}=group[0];
   return '<details open><summary>№ '+n+' · '+e(title)+'</summary>'+note(rule)+
    '<div class="axLexWords">'+group.map(q=>'<span>'+(q.infinitive?e(q.infinitive)+' → ':'')+e(q.left)+'<strong>'+e(q.key)+'</strong>'+e(q.right)+'</span>').join('')+'</div>'+
    wrap(btn('lexGroup:'+g,'Проверить себя')+btn('course:'+n,'К урокам','plain')+(url?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">Грамота.ру</a>':''))+'</details>'
  }).join('')
 }
 pageFn('flash',v=>{
  const state=doc(lexKey),filter=v?{n:+v}:doc(filterKey);
  show('Словарь исключений',(state.ids?.length&&!state.done?wrap(btn('lexWork','Продолжить тренировку · '+state.log.length+' из '+state.ids.length,'solid')):'')+
   wrap(field('Слово или правило',A.input('lexSearch',filter.text||'','search','placeholder="Поиск"'))+
    field('Задание',select('lexTopic',[[0,'Все номера'],...[9,10,11,12,15].map(k=>[k,'№ '+k])],filter.n||0)))+
   '<div class="axRow"><span class="axNote" role="status" id="lexCount"></span>'+btn('lexReset','Сбросить','plain')+'</div>'+
   wrap(btn('lexTrain','Тренировка','solid')+btn('lexFix','Мои ошибки')+btn('notes','Мои карточки','plain'))+
   '<div id="axLexList" class="axStack"></div>');
  let list=[];
  const update=()=>{
   const n=+$('#lexTopic').value,text=$('#lexSearch').value;
   put(filterKey,{n,text});
   const tokens=clean(text).split(/\s+/);
   list=lexicon.filter(q=>(!n||q.n===n)&&tokens.every(x=>clean(q.word+' '+q.title+' '+q.infinitive).includes(x)));
   const count=list.filter(openMistake).length;
   $('#lexCount').textContent=list.length?'Примеров · '+list.length+'   С ошибками · '+count:'Совпадений нет. Измени запрос или выбери все номера.';
   $('#axLexList').innerHTML=linkCards(list);
   $('[data-ax="lexTrain"]').disabled=!list.length;
   $('[data-ax="lexFix"]').disabled=!count
  };
  H.lexReset=()=>{$('#lexSearch').value='';$('#lexTopic').value='0';update()};
  $('#lexTopic').onchange=update;$('#lexSearch').oninput=update;update();
  const start=rows=>{
   if(state.ids?.length&&!state.done&&!confirm('Заменить начатую тренировку? Проверенные ответы останутся в статистике.'))return;
   const studied=new Set(A.events.filter(x=>x.s==='ru').map(x=>x.id));
   const order=q=>openMistake(q)?0:studied.has(q.id)?2:1;
   const ids=shuffle(rows).sort((a,b)=>order(a)-order(b)).slice(0,10).map(q=>q.id);
   if(ids.length&&saveRound(lexKey,{ids,log:[]}))A.run('lexWork')
  };
  H.lexTrain=()=>start(list);H.lexFix=()=>start(list.filter(openMistake));
  H.lexGroup=k=>start(list.filter(x=>x.group===+k))
 });
 pageFn('lexWork',()=>{
  const s=doc(lexKey);
  if(!s.ids?.length||!s.ids.every(id=>catalog.has(id)))return A.run('flash');
  const at=s.log.length,total=s.ids.length,bad=s.log.filter(x=>!x.ok);
  if(at===total&&!s.checked){
   show('Итоги тренировки','<h3>Верно '+(at-bad.length)+' из '+at+'</h3>'+
    wrap((bad.length?btn('lexAgain','Повторить ошибки','solid'):'')+btn('flash','К словарю'))+
    bad.map(x=>note(catalog.get(x.id).why)).join(''));
   H.lexAgain=()=>{saveRound(lexKey,{ids:shuffle(bad.map(x=>x.id)),log:[]});A.rerun()};
   return
  }
  const q=catalog.get(s.ids[at-Number(!!s.checked)]),start=A.learningSeconds;
  const action=()=>wrap(shuffle(q.choices).map((choice,i)=>'<button class="axBtn axLexChoice" type="button">'+e(choice)+'</button>').join(''));
  const last=s.log.at(-1);
  show('Словарь · № '+q.n,note('Задание '+(s.checked?at:at+1)+' из '+total)+progress(at,total)+
   '<div class="axLexQuestion">'+e(q.left)+'<strong>'+(s.checked?e(q.key):'…')+'</strong>'+e(q.right)+'</div>'+
   (s.checked?'<strong role="status">'+(last.ok?'Верно':'Твой ответ · '+e(last.value))+'</strong>'+note(q.rule)+
   wrap(btn('lexNext',at===total?'Итоги':'Дальше','solid')+btn('course:'+q.n,'К урокам')):'<div data-drill-work>'+action()+'</div>')+btn('flash','К словарю','plain'));
  all('.axLexChoice').forEach(b=>b.onclick=()=>{
   if(s.checked)return;
   const value=b.textContent;
   s.log.push({id:q.id,value,ok:value===q.key});s.checked=true;
   if(saveRound(lexKey,s)){recordChoice(q,value,A.learningSeconds-start);A.rerun()}
  });
  H.lexNext=()=>{s.checked=false;s.done=at===total;saveRound(lexKey,s);A.rerun()}
 });
 A.russianTools=n=>topics.includes(n)?btn('punct:'+n,'Тренажёр пунктуации'):lexicon.some(q=>q.n===n)?btn('flash:'+n,'Исключения'):'';
 // The sentence supplies the context. A row contains one school analysis and an explanation.
 const types={
  noun:['Имя существительное','Начальная форма','Постоянные признаки','Форма в предложении'],
  adj:['Имя прилагательное','Начальная форма','Разряд','Форма в предложении'],
  pron:['Местоимение','Начальная форма','Разряд','Форма в предложении'],
  num:['Имя числительное','Начальная форма','Разряд и строение','Падеж'],
  verb:['Глагол','Инфинитив','Вид, переходность и возвратность','Форма в предложении'],
  part:['Причастие','Полная форма в мужском роде, ед. числе, им. падеже','Залог и время','Форма в предложении'],
  ger:['Деепричастие','От какого глагола образовано слово?','Вид и возвратность','Изменяемость'],
  adv:['Наречие','На какой вопрос отвечает слово?','Что обозначает?','Изменяемость'],
  state:['Слово категории состояния','Что выражает слово?','Как построено предложение?','Изменяемость']
 };
 const morphology=[
  ['noun','Звенит [капель].','капель/капли/капля','Неодуш., ж. р., 3-е скл.','Ед. ч., им. п.','Подлежащее','Что звенит? Капель. В этом значении слово называет явление природы. Форму родительного падежа множественного числа слова «капля» здесь выбрать нельзя.'],
  ['noun','Мы подошли к [реке].','река/реки/речка','Неодуш., ж. р., 1-е скл.','Ед. ч., дат. п.','Обстоятельство','Подошли куда? К реке. Предлог «к» требует дательного падежа. Окончание -а в начальной форме указывает на первое склонение.'],
  ['noun','Я встретил [учителя].','учитель/учителя/учить','Одуш., м. р., 2-е скл.','Ед. ч., вин. п.','Дополнение','Встретил кого? Учителя. Прямое дополнение при переходном глаголе стоит в винительном падеже, который здесь совпадает по форме с родительным.'],
  ['noun','Туристы любовались [озером].','озеро/озёра/озерцо','Неодуш., ср. р., 2-е скл.','Ед. ч., тв. п.','Дополнение','Любовались чем? Озером. Существительное среднего рода на -о относится ко второму склонению.'],
  ['noun','На ветках сидели [птицы].','птица/птицы/птичка','Одуш., ж. р., 1-е скл.','Мн. ч., им. п.','Подлежащее','Кто сидел? Птицы. Число сказуемого согласовано с подлежащим. Начальная форма — единственное число.'],
  ['adj','[Стеклянный] сосуд упал.','стеклянный/стекло/стеклянная','Относительное','Полная, м. р., ед. ч., им. п.','Определение','Сосуд из стекла. Слово указывает на материал и согласуется с существительным «сосуд».'],
  ['adj','Мы подошли к [высокой] башне.','высокий/высокая/высота','Качественное','Полная, ж. р., ед. ч., дат. п.','Определение','У признака возможна разная степень проявления. Форма зависит от слова «башне» — к какой башне?'],
  ['adj','Озеро [глубоко].','глубокий/глубоко/глубина','Качественное','Краткая, ср. р., ед. ч.','Сказуемое','Озеро каково? Глубоко. Сравни «река глубока». У краткой формы можно изменить род, но нет падежа.'],
  ['adj','У двери лежал [папин] портфель.','папин/папа/папины','Притяжательное','Полная, м. р., ед. ч., им. п.','Определение','Чей портфель? Папин. Прилагательное называет принадлежность конкретному человеку.'],
  ['pron','[Она] решила задачу.','она/он/её','Личное','Ед. ч., ж. р., им. п.','Подлежащее','Кто решил задачу? Она. Это личное местоимение третьего лица.'],
  ['pron','Брат ждал звонка, и я позвонил [ему].','он/они/его','Личное','Ед. ч., дат. п.','Дополнение','В контексте речь о человеке. Позвонил кому? Ему. В именительном падеже — «он».'],
  ['pron','Она гордилась [собой].','себя/свой/сама','Возвратное','Тв. п., без числа и рода','Дополнение','Гордилась кем? Собой. У возвратного местоимения «себя» нет именительного падежа, рода или числа.'],
  ['pron','Мы спросили [кого-то] о дороге.','кто-то/кто/никто','Неопределённое','Вин. п.','Дополнение','Спросили кого? Неизвестное лицо. Частица -то сохраняется в начальной форме.'],
  ['num','Я прочитал [пять] рассказов.','пять/пятый/пятеро','Количественное, простое','Винительный','В составе дополнения','Прочитал что? Пять рассказов. Винительный падеж здесь совпадает с именительным по форме.'],
  ['num','[Трое] ребят вошли в класс.','трое/три/третий','Собирательное, простое','Именительный','В составе подлежащего','Кто вошёл? Трое ребят. Собирательное числительное вместе с существительным образует подлежащее.'],
  ['num','На полке стояло [пятьдесят] книг.','пятьдесят/пятьдесятый/пять','Количественное, сложное','Именительный','В составе подлежащего','Что стояло на полке? Пятьдесят книг. Сложное числительное пишется одним словом, в нём два корня.'],
  ['verb','Листья [пожелтели].','пожелтеть/желтеть/жёлтый','Совершенный, непереходный, невозвратный','Прошедшее, мн. ч.','Сказуемое','Листья что сделали? Пожелтели. Действие достигло результата. В прошедшем времени множественного числа род не определяется.'],
  ['verb','Ты [читаешь] книгу.','читать/прочитать/чтение','Несовершенный, переходный, невозвратный','Настоящее, 2-е л., ед. ч.','Сказуемое','Что делаешь? Читаешь. Глагол управляет винительным падежом без предлога. Окончание -ешь указывает на второе лицо.'],
  ['verb','Завтра мы [встретимся].','встретиться/встречаться/встретить','Совершенный, непереходный, возвратный','Будущее, 1-е л., мн. ч.','Сказуемое','Что сделаем? Встретимся. У глагола совершенного вида простое будущее время. Возвратность обозначена постфиксом -ся.'],
  ['verb','Солнце [скрылось] за лесом.','скрыться/скрыть/скрываться','Совершенный, непереходный, возвратный','Прошедшее, ср. р., ед. ч.','Сказуемое','Что сделало солнце? Скрылось. Постфикс -сь указывает на возвратность, а род в прошедшем времени зависит от слова «солнце».'],
  ['verb','Мастер [построил] дом.','построить/строить/постройка','Совершенный, переходный, невозвратный','Прошедшее, м. р., ед. ч.','Сказуемое','Мастер что сделал? Построил. У глагола есть прямое дополнение «дом».'],
  ['part','Мы обсуждали [прочитанную] вчера книгу.','прочитанный/прочитать/прочитавший','Страдательное, прошедшее','Полная, ж. р., ед. ч., вин. п.','Определение','Книгу прочитали. Предмет испытал действие на себе. Слово согласуется с существительным «книгу».'],
  ['part','[Бегущий] по тропе мальчик помахал рукой.','бегущий/бежать/бежавший','Действительное, настоящее','Полная, м. р., ед. ч., им. п.','Определение','Мальчик сам бежит. Суффикс -ущ- указывает на действительное причастие настоящего времени.'],
  ['part','Задача [решена] ученицей.','решённый/решить/решающий','Страдательное, прошедшее','Краткая, ж. р., ед. ч.','Сказуемое','Ученица решила задачу. Краткое страдательное причастие не склоняется, в нём пишется одна Н.'],
  ['part','Сад, [расцветший] весной, благоухал.','расцветший/расцвести/расцветающий','Действительное, прошедшее','Полная, м. р., ед. ч., им. п.','Определение','Сад сам расцвёл. Причастный оборот относится к слову «сад» и выделен запятыми.'],
  ['ger','[Закрыв] книгу, я задумался.','закрыть/закрывать/закрыться','Совершенный вид, невозвратное','Не изменяется','Обстоятельство','Что сделав? Закрыв. Сначала я закрыл книгу, затем задумался. У обоих действий один исполнитель.'],
  ['ger','Девушка читала, [улыбаясь].','улыбаться/улыбнуться/улыбать','Несовершенный вид, возвратное','Не изменяется','Обстоятельство','Что делая? Улыбаясь. Действие одновременное с чтением. Постфикс -сь указывает на возвратность.'],
  ['ger','[Слушая] музыку, он рисовал.','слушать/послушать/слушаться','Несовершенный вид, невозвратное','Не изменяется','Обстоятельство','Он и слушал, и рисовал. Деепричастие обозначает добавочное действие и не имеет формы времени.'],
  ['adv','Она [глубоко] вздохнула.','Как?/Когда?/Где?','Образ действия','Не изменяется','Обстоятельство','Вздохнула как? Глубоко. Слово зависит от глагола. Сравни с кратким прилагательным в предложении «Озеро глубоко».'],
  ['adv','[Вчера] мы вернулись домой.','Когда?/Куда?/Откуда?','Время','Не изменяется','Обстоятельство','Вернулись когда? Вчера. Наречие называет время действия.'],
  ['adv','[Впереди] показался лес.','Где?/Куда?/Когда?','Место','Не изменяется','Обстоятельство','Показался где? Впереди. В предложении слово не управляет существительным и выступает как наречие.'],
  ['state','В комнате стало [светло].','Состояние среды/Образ действия/Признак предмета','Безличное','Не изменяется','Часть главного члена','Нет подлежащего. «Стало светло» выражает состояние окружающей среды.'],
  ['state','Мне [грустно].','Состояние человека/Образ действия/Признак предмета','Безличное','Не изменяется','Главный член','В этом предложении нет подлежащего. Лицо, которое испытывает состояние, названо в дательном падеже.']
 ];
 const morphKey='morph.ru';
 const distractors={
  'Разряд':['Определительное','Вопросительное','Притяжательное'],
  'Падеж':['Родительный','Дательный','Творительный'],
  'Постоянные признаки':['Одуш., ж. р., 3-е скл.','Неодуш., м. р., 2-е скл.'],
  'Залог и время':['Страдательное, настоящее'],
  'Изменяемость':['Изменяется по падежам','Изменяется по лицам и числам'],
  'Как построено предложение?':['Двусоставное','Определённо-личное'],
  'Синтаксическая роль':['Сказуемое','Определение','Дополнение','Обстоятельство','Подлежащее']
 };
 const analyses=morphology.map(([type,line,base,prop,form,role,why])=>{
  const [part,...questions]=types[type],word=line.match(/\[(.+?)\]/)[1],sentence=line.replace(/[\[\]]/g,'');
  const labels=['Часть речи',...questions,'Синтаксическая роль'];
  const steps=[part,base,prop,form,role].map((v,i)=>{
   const [key,...extra]=v.split('/');
   const pool=i===0?Object.values(types).map(t=>t[0]):i===1?extra:
    i===4&&type==='state'?['Обстоятельство','Определение','Дополнение']:i===4&&type==='num'?['В составе подлежащего','В составе дополнения','В составе сказуемого']:
    [...morphology.filter(r=>r[0]===type).map(r=>r[i+1]),...(distractors[labels[i]]||[])];
   const choices=[key,...new Set(pool.filter(x=>x!==key))];
   return register({id:'morph:'+sentence+'#'+i,n:0,prompt:sentence+' · «'+word+'» · '+labels[i],label:labels[i],key,choices,why})
  });
  return {type,word,sentence,line,steps,why}
 });
 A.analyses=analyses;
 const morphSets=[
  ['Все примеры',Object.keys(types)],['Имена и местоимения',['noun','adj','num','pron']],['Глаголы и их формы',['verb','part','ger']],['Наречия и категория состояния',['adv','state']]
 ];
 const needsWork=row=>row.steps.some(openMistake);
 const morphFlow=()=>doc(morphKey);
 const rowsFor=key=>analyses.filter(r=>key==='bad'?needsWork(r):morphSets[key]?.[1].includes(r.type));
 const mastery=new Set();
 const learnState=()=>{
  mastery.clear();
  for(const a of A.events)if(a.s==='ru'&&typeof a.id==='string'&&a.id.startsWith('morph:')){
   if(a.ok)mastery.add(a.id);else mastery.delete(a.id)
  }
 };
 const learned=r=>r.steps.every(q=>mastery.has(q.id));
 const groupsForMorph=()=>morphSets.map(([label,keys],i)=>[i,label+' · '+rowsFor(i).length]);
 function startMorph(group,last){
  learnState();
  const list=rowsFor(group);
  if(!list.length)return A.run('morph');
  const recent=new Set(A.events.filter(a=>a.s==='ru'&&a.drill==='language').slice(-15).map(a=>a.id));
  const priority=r=>Number(learned(r))*10+Number(r.steps.some(q=>recent.has(q.id)))*4-Number(needsWork(r));
  const r=shuffle(list).filter(r=>list.length===1||r.sentence!==last).sort((a,b)=>priority(a)-priority(b))[0];
  if(saveRound(morphKey,{sentence:r.sentence,group,log:[]}))A.run('morphWork')
 }
 pageFn('morph',()=>{
  const s=morphFlow(),bad=rowsFor('bad');
  learnState();
  show('Морфологический разбор',note('Освоено примеров · '+analyses.filter(learned).length+' из '+analyses.length)+
   (s.sentence?wrap(btn('morphWork',s.done?'Последний разбор':'Продолжить · '+s.log.length+' из 5','solid')):'')+
   note('Разбери выделенное слово в контексте. За каждый шаг получишь объяснение.')+
   field('Подборка',select('axMorphGroup',groupsForMorph(),s.group==='bad'?0:s.group))+
   wrap(btn('morphNew','Начать','solid')+(bad.length?btn('morphNew:bad','С ошибками · '+bad.length):''))+
   '<details><summary>Как проводить разбор</summary>'+note('Определи часть речи и вопрос к слову. Восстанови начальную форму, затем проверь постоянные признаки и форму слова в предложении. В конце определи синтаксическую роль.')+
   note('В этом тренажёре причастие и деепричастие выбираются отдельно от глагола. В безличных предложениях мы отдельно выделяем слова категории состояния.')+'</details>');
  H.morphNew=v=>{
   if(s.sentence&&!s.done&&s.log.length&&!confirm('Перейти к новому примеру? Ответы в журнале сохранятся.'))return;
   startMorph(v||$('#axMorphGroup').value,s.sentence)
  }
 });
 const hintFor=(r,i)=>{
  if(i===4)return r.why;
  const hints={
   noun:['Найди название предмета, лица или явления. Оно отвечает на вопрос «кто?» или «что?».','Поставь слово в именительный падеж единственного числа.','Род, одушевлённость и склонение сохраняются при изменении формы существительного.','Задай вопрос от главного слова и проверь предлог. При совпадении окончаний учитывай смысл.'],
   adj:['Слово обозначает признак предмета и согласуется с ним.','Поставь прилагательное в полную форму мужского рода единственного числа, в именительный падеж.','Материал — относительный признак, принадлежность — притяжательный. Качество может проявляться в разной степени.','Полная форма согласуется с существительным в роде, числе и падеже. У краткой формы падеж не определяют.'],
   pron:['Слово указывает на лицо или предмет, не называя его.','Обычно нужна форма именительного падежа. У возвратного местоимения её нет.','Различай указание на участника речи, возврат к действующему лицу и неопределённое лицо.','Проверь вопрос от глагола и предлог, если он есть.'],
   num:['Слово обозначает количество предметов и отвечает на вопрос «сколько?».','Сохрани значение числа и верни слово в именительный падеж.','Собирательное числительное обозначает группу как целое. У сложного числительного два корня.','Вопрос задаётся ко всему сочетанию с существительным.'],
   verb:['Форма называет действие или изменение состояния предмета.','Сохрани вид и возвратность. Инфинитив отвечает на вопрос «что делать?» или «что сделать?».','Проверь результат действия, возможность прямого дополнения и постфикс -ся или -сь.','В настоящем и будущем времени определи лицо и число. В прошедшем — число и род, если число единственное.'],
   part:['Признак связан с действием. Попробуй заменить слово сочетанием с «который».','Для полной формы сохрани время и залог. Проверь, как слово звучит с существительным «предмет».','Действительное причастие указывает на действие самого предмета, страдательное — на действие над ним.','Сравни с определяемым существительным. У краткой формы падежа нет.'],
   ger:['Слово обозначает добавочное действие того же лица.','Сохрани вид и возвратность исходного глагола.','Сравни «что делая?» и «что сделав?». Проверь наличие -сь.','Деепричастие не склоняется и не спрягается.'],
   adv:['Слово уточняет действие и зависит от глагола.','Задай вопрос от глагола к выделенному слову.','Сопоставь вопрос со значением времени, места или образа действия.','У наречия нет падежных и личных окончаний.'],
   state:['Слово называет состояние, у которого нет подлежащего в именительном падеже.','Кому или чему свойственно состояние?','Проверь, можно ли найти подлежащее в именительном падеже.','Сравни формы «было светло» и «будет светло». Само слово не меняется.']
  };
  return hints[r.type][i]
 };
 pageFn('morphWork',()=>{
  const s=morphFlow(),r=analyses.find(x=>x.sentence===s.sentence);
  if(!r||!Array.isArray(s.log))return A.run('morph');
  const heading='<div class="axMorphLine">'+e(r.line).replace(/\[(.+?)\]/,'<mark>$1</mark>')+'</div>';
  if(s.done){
   show('Разбор слова «'+r.word+'»',heading+note('Верно с первой попытки · '+s.log.filter(a=>a.ok).length+' из 5')+
    '<dl class="axMorphResult">'+r.steps.map((q,i)=>'<dt>'+e(q.label)+'</dt><dd>'+e(q.key)+(s.log[i].ok?' ✓':note('Твой ответ · '+s.log[i].value))+'</dd>').join('')+'</dl>'+
    note(r.why)+wrap(btn('morphNext','Следующее слово','solid')+btn('morph','К подборкам')));
   H.morphNext=()=>startMorph(s.group,s.sentence);
   return
  }
  const i=s.log.length-Number(!!s.checked),q=r.steps[i],start=A.learningSeconds;
  if(!q)return A.run('morph');
  const options=shuffle([q.key,...shuffle(q.choices.slice(1)).slice(0,3)]);
  const last=s.log.at(-1);
  show('Разбор · шаг '+(i+1)+' из 5',progress(s.log.length,5)+heading+'<h3>'+e(q.label)+'</h3>'+
   (s.checked?'<div class="axStack" role="status"><strong>'+(last.ok?'Верно · '+e(q.key):'Ответ · '+e(q.key))+'</strong>'+
    (last.ok?'':note('Твой ответ · '+last.value))+note(hintFor(r,i))+'</div>'+btn('morphContinue',i===4?'Весь разбор':'Дальше','solid'):
    '<div data-drill-work class="axStack">'+options.map((v,k)=>btn('morphChoose:'+k,v,'axMorphBtn')).join('')+'</div>')+
   btn('morph','К подборкам','plain'));
  H.morphChoose=k=>{
   if(s.checked||!options[k])return;
   const value=options[k];
   s.checked=true;s.log.push({value,ok:value===q.key});
   if(saveRound(morphKey,s)){recordChoice(q,value,A.learningSeconds-start);A.rerun()}
  };
  H.morphContinue=()=>{
   if(!s.checked)return;
   s.checked=false;s.done=i===4;saveRound(morphKey,s);A.rerun()
  }
 });
})(School);
