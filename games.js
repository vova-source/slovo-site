// Заглавной гласной отмечена проверяемая позиция.
const wordLists={
 stress:`
аэропОрты бАнты бОроду бухгАлтеров вероисповЕдание водопровОд газопровОд граждАнство дефИс дешевИзна диспансЕр договорЁнность докумЕнт досУг еретИк жалюзИ знАчимость Иксы каталОг квартАл киломЕтр кОнусов корЫсть крАны кремЕнь лЕкторов лОктя лыжнЯ мЕстностей намЕрение недУг некролОг нЕнависть нефтепровОд нОгтя новостЕй нОвость Отрочество партЕр портфЕль пОручни придАное призЫв свЁкла сирОты созЫв срЕдства столЯр тамОжня тОрты тУфля цемЕнт цЕнтнер цепОчка шАрфы шофЁр экспЕрт
вернА знАчимый красИвее красИвейший кУхонный ловкА мозаИчный оптОвый прозорлИвый слИвовый
бралА бралАсь взялА взялАсь прожИвший ворвалАсь воспринялА воссоздалА вручИт гналА гналАсь добралА добралАсь дождалАсь дозвонИтся занятА заперлА звонИт звонЯт защемИт исчЕрпать клАла клЕить крАлась кровоточИть лгалА лилА лилАсь навралА наделИт надорвалАсь назвалАсь накренИтся налилА нарвалА началА нАчали нАчал обзвонИт облегчИть занялА обнялА обогналА ободралА ободрИть ободрИт пломбировАть освЕдомиться отбылА отдалА откУпорить отозвалА позвалА полилА положИть понЯть понялА послАла прибЫть прибылА прИбыл прИнял принялА рвалА сверлИт снялА совралА создалА сорвалА углубИть укрепИт чЕрпать щемИт щЁлкать
довезЁнный зАгнутый зАнятый запертА заселЁнный кормЯщий кровоточАщий наделЁнный нажИвший налИвший нанЯвшийся нАчатый низведЁнный ободрЁнный отключЁнный повторЁнный поделЁнный понЯвший прИнятый снятА сОгнутый углублЁнный
закУпорив начАв начАвшись отдАв поднЯв понЯв прибЫв создАв вОвремя дОверху добелА дОнизу дОсуха зАсветло зАтемно надОлго ненадОлго
`.trim().split(/\s+/),
 words:`
абИтуриент абОнемент абрИкос акАдемия аквАрель аккОмпанемент аннОтация антресОли апЕлляция аплОдисменты аппАратура аппЕтит арОмат архИтектор асфАльт атмОсфера аттрАкцион аукцИон
бАгаж бАгровый бАгряный бАдминтон бАланс бАлкон бАскетбол бАссейн бЕрёза бИрюзовый бОгатый бОгатырь брОшюра бюллЕтень
вАкцина вообрАжение воплОтить впЕчатление вырАзительный
гАзон гАлактика гАлерея гАрмония гАрнизон гЕология гЕрой гИпотеза гОрячий гОризонт грАмматика грОмадный грОмоздкий
дЕбаты дЕкларация дЕкорация дЕликатес дЕликатный дЕмократия дЕмонстрация дИалог дИапазон дИнамика дИрижёр дИспетчер дИстанция дИсциплина
Иллюзия инжЕнер инИциатива интЕллект интЕллигент интЕнсивный интЕрьер искАзить
кАморка кАникулы кАнитель кАнцелярия кАпюшон кАрдинальный кАрикатура кАтастрофа квИтанция кИнематограф кОварный кОлдун кОллектив кОллекция кОрзина кОрифей кОричневый кОроль крОмешный
лАбиринт лЕгенда лЕлеять лИберал мАжор мАтериал мЕнталитет мЕридиан мЕроприятие мЕтафора мЕханизм мИнерал мИнор мОнолит мОраторий мОтив
нАваждение нАсекомые нОвелла обАяние обИтать обОняние ошЕломить
пАлисадник пАлитра пАнорама пАраграф пАрадокс пАрашют пАтриот пЕйзаж пЕрила пЕриод пЕссимист пОзиция пОлемика пОлировать пОсетитель прЕзентация прЕзидент
рЕставрация рЕферат рЕформа рЕцензия рИторика рОвесники рОмантичный
сАлют сАтира свИдетель сЕзон сИмпатия сИмптом сИмфония сИнхронный сИрень сИстема сОнет сОциальный спАртакиада стАдион стИпендия сувЕренитет
кОлоссальный фАнтастика фЕстиваль фИгура фИнансы фИолетовый фрАгмент фрАзеология хАрактер цЕмент цИвилизация цИклон цИлиндр цИстерна цИтата чЕловек чЕмпион шЕренга шОколад шОссе шОфёр
эвОлюция экОномика экспЕримент экспОнат экстрЕмальный
`.trim().split(/\s+/)
};
const gameNames={stress:'Ударения',words:'Словарные слова'};
const gameIds=['stress','letters'];
Object.assign(gameNames,{letters:'Пропущенная буква',9:'№ 9 · Корни',10:'№ 10 · Приставки',11:'№ 11 · Суффиксы',12:'№ 12 · Глаголы и причастия',mix:'Вперемешку'});
for(const n of [9,10,11,12])for(const id of dictations(n)){
 const d=dataFor(id),key=d.key.toLowerCase();
 if(!/^[а-яё]+$/.test(key))continue;
 const gap=d.q.split('\n').pop().match(/([а-яё]*)\.{2,}([а-яё]*)/i);
 if(!gap||key.length!==gap[1].length+gap[2].length+1)continue;
 const pos=gap[1].length,word=key.slice(0,pos)+key[pos].toUpperCase()+key.slice(pos+1);
 const prior=Object.keys(rulesByWord).find(w=>w.toLowerCase()===key);
 if(prior){rulesByWord[prior].exercise=id;continue}
 rulesByWord[word]={topic:String(n),why:d.why,exercise:id};
}
wordLists.mix=Object.keys(rulesByWord);
for(const n of letterTopics)wordLists[n]=wordLists.mix.filter(w=>rulesByWord[w].topic===n);
const sessionSize=10;
const gameStats=id=>(state.games??={})[id]??={best:0,played:0,missed:[],seen:[]};
function shuffle(list){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
function gamePoster(id){
 const accent=id==='stress';
 return `<svg class="poster" aria-hidden="true" viewBox="0 0 300 156">
 <defs><pattern id="dots-${id}" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="currentColor" opacity=".18"/></pattern></defs>
 <ellipse cx="150" cy="83" rx="138" ry="69" fill="url(#dots-${id})"/>
 <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
 <path d="M40 29v18m-9-9h18m205 74v15m-7-7h14M22 98l9 5-10 7 10 6M264 55l9-10m-4 19 13-2"/>
 <circle cx="246" cy="25" r="4"/></g>
 ${[...(accent?'кот':'л_с')].map((c,i)=>`<g transform="translate(${80+i*70} ${i===1?70:87}) rotate(${[-12,4,13][i]})">
 <rect x="-32" y="-32" width="66" height="80" rx="13" fill="currentColor" opacity=".24"/>
 <rect x="-33" y="-38" width="66" height="80" rx="13" fill="${i===1?'currentColor':'white'}"/>
 <text x="0" y="18" text-anchor="middle" font-size="58" font-weight="800" fill="${i===1?'white':'#213153'}">${i===1&&!accent?'?':c}</text>
 ${i===1&&accent?'<path d="M0-16 10-27" stroke="white" stroke-width="6" stroke-linecap="round"/>':''}</g>`).join('')}
 </svg>`;
}
const spellingModes={13:'НЕ и НИ',14:'Слитно, раздельно или через дефис',15:'Н и НН'};
function spellingMenu(){
 return '<h3>Правописание · 10 примеров</h3><div class="spellGrid">'+Object.entries(spellingModes).map(([n,title])=>{
  const missed=dictations(+n).filter(id=>state.wrong.includes(id)).length;
  return `<div><button data-spell="${n}"><small>№ ${n}</small>${title}</button>${missed?' <button class="spellRetry" data-spell="'+n+'" data-errors>Повторить ошибки · '+missed+'</button>':''}</div>`;
 }).join('')+'</div>';
}
function gameMenu(){
 return `<div class="gameIntro"><h1>Мини-игры</h1><p>По 10 слов за раунд. Сложные слова можно повторить отдельно.</p></div>
 <div class="gameCards">${gameIds.map(id=>{
 const stat=gameStats(id);
 return `<div class="gameCard ${id==='stress'?id:'words'}"><div class="gameArt">${gamePoster(id)}</div>
 <div class="gameInfo"><div class="gameMeta"><span>${id==='letters'?wordLists.mix.length+wordLists.words.length:180} слов</span><span>${id==='letters'?'3 режима':stat.played?'Рекорд · '+stat.best+' / 10':'Первый раунд'}</span></div>
 <h2>${gameNames[id]}</h2><p>${id==='stress'?'Нажми на гласную, на которую падает ударение.':'Задания № 9–12, смешанный раунд или словарные слова.'}</p>
 <div class="row"><a href="#${id}" class="primary">${icon('play')}${id==='stress'?'Играть':'Выбрать режим'}</a>
 ${stat.missed.length?`<button class="outline" data-retry="${id}">Повторить ошибки · ${stat.missed.length}</button>`:''}</div></div></div>`
 }).join('')}</div>${spellingMenu()}<button class="repeatItem" data-dictmenu>Диктанты <small>№ 9–15 · до 10 примеров</small></button>`;
}
const missedFor=id=>id==='mix'?letterTopics.flatMap(k=>gameStats(k).missed):gameStats(id).missed;
function letterMenu(){
 const entry=id=>{
 const st=gameStats(id),m=missedFor(id).length;
 return `<div class="modeEntry"><a href="#${id}"><b>${gameNames[id]}</b><small>${st.played?'Рекорд '+st.best+' из 10':'10 слов'} · ${wordLists[id].length} в банке</small></a>${m?`<a class="retryLink" href="#${id}-retry">Повторить ошибки · ${m}</a>`:''}</div>`
 };
 return `<section class="arena words">${gameTop('letters')}<div class="board modes"><h1>Пропущенная буква</h1><p>Выбери режим на 10 слов без повторов.</p><h3>По номеру ЕГЭ</h3><div class="modeGrid">${letterTopics.map(entry).join('')}</div>${spellingMenu()}<h3>Другие режимы</h3><div class="modeGrid">${entry('mix')}${entry('words')}</div></div></section>`;
}
function mixedDeck(){
 const pool=shuffle(letterTopics).map(k=>shuffle(wordLists[k]));
 return shuffle(Array.from({length:10},(_,j)=>pool[j%4].pop()));
}
let round=null;
function startGame(id,retry=false){
 const stats=gameStats(id),all=wordLists[id];
 const fresh=all.filter(w=>!stats.seen.includes(w));
 const missed=shuffle(missedFor(id).filter(w=>all.includes(w)));
 const deck=retry&&missed.length?missed:id==='mix'?mixedDeck():shuffle(fresh).concat(shuffle(all.filter(w=>stats.seen.includes(w))));
 if(!retry&&missed.length){
  const due=missed[0],i=deck.indexOf(due);
  if(i>=0)deck.splice(i,1);
  else if(id==='mix')deck.splice(deck.findIndex(w=>rulesByWord[w].topic===rulesByWord[due].topic),1);
  deck.splice(3,0,due)
 }
 round={id,review:retry&&!!missed.length,deck:deck.slice(0,sessionSize),answers:[],streak:0,longest:0,index:0};
 showQuestion();
}
const vowel=/[аеёиоуыэюя]/i;
function questionFor(id,word){
 const correct=word.search(/[А-ЯЁ]/),lower=word.toLowerCase();
 if(id==='stress')return {correct,choices:[...lower].map((c,i)=>vowel.test(c)?i:-1).filter(i=>i>=0)};
 const letter=lower[correct];
 const options=['з','с'].includes(letter)?['з','с','ц']:['я','ю','у'].includes(letter)?['я','ю','у']:letter==='ы'?['и','ы','е']:['а','о'].includes(letter)?['а','о','е']:['и','е','я'];
 if(!options.includes(letter))options[2]=letter;return {correct,choices:shuffle(options)};
}
function gameTop(id=round.id){
 return `<div class="gameTitle"><a href="#games">${icon('again')}Мини-игры</a><span>${['stress','letters'].includes(id)?gameNames[id]:'<a href="#letters">Режимы</a> · '+gameNames[id]} ${round?.review?'· Повторение':''}</span></div>`;
}
function highlighted(word){
 return [...word].map(c=>c===c.toUpperCase()?'<strong>'+c+'</strong>':c).join('');
}
function showQuestion(){
 const {id,deck,index,answers,streak}=round;
 const word=deck[index],lower=word.toLowerCase(),accent=id==='stress';
 const q=round.q=questionFor(id,word);
 const size=word.length;
 const letters=[...lower].map((c,i)=>{
  if(accent&&vowel.test(c))return `<button class="vowel" data-index="${q.choices.indexOf(i)+1}" data-answer="${i}" aria-label="Ударение на ${c}, слог ${q.choices.indexOf(i)+1}">${c}</button>`;
  if(!accent&&i===q.correct)return '<span class="hole">?</span>';
  return '<span>'+c+'</span>';
 }).join('');
 const meter=deck.map((w,i)=>`<span class="${i<index?answers[i]?'hit':'miss':i===index?'now':''}"></span>`).join('');
 const width=size+(accent?q.choices.length*.55:1);
 $('games').innerHTML=`<section class="arena ${id==='stress'?id:'words'}">${gameTop()}
 <div class="board"><div class="gameMeta"><span>Слово ${index+1} из ${deck.length}</span><span id="combo">Серия · ${streak}</span></div>
 <div class="meter" aria-hidden="true">${meter}</div>
 <h1>${accent?'Где ударение?':'Какая буква пропущена?'}</h1>
 <p>${accent?'Нажми на ударную гласную':'Выбери одну из трёх букв'}</p>
 <div class="wordLine" role="group" aria-label="${accent?lower:lower.slice(0,q.correct)+' пропуск '+lower.slice(q.correct+1)}" style="--size:${Math.min(62,Math.floor(820/width))}px;--fluid:${(113/width).toFixed(2)}vw">${letters}</div>
 ${accent?'':`<div class="letterKeys">${q.choices.map((c,i)=>`<button data-index="${i+1}" data-answer="${c}">${c}</button>`).join('')}</div>`}
 <div id="judgement" role="status"></div></div>
 <p class="gameHint">${accent?'Нажми номер слога · Enter — дальше':'Клавиши 1–3 или буква · Enter — дальше'}</p></section>`;
}
function answerGame(choice){
 const r=round;
 if(!r||r.answers.length>r.index)return;
 const {id,deck,index,q}=r,word=deck[index],lower=word.toLowerCase();
 const key=id==='stress'?String(q.correct):lower[q.correct];
 if(!q.choices.map(String).includes(choice))return;
 studyDay();const ok=choice===key,stats=gameStats(id);
 const exercise=id!=='stress'&&rulesByWord[word]?.exercise;if(exercise)logResult(exercise,ok,false,'letters',choice);
 r.answers.push(ok);r.streak=ok?r.streak+1:0;r.longest=Math.max(r.longest,r.streak);
 const owner=gameStats(rulesByWord[word]?.topic||id);

 owner.missed=toggle(owner.missed,word,!ok);
 if(!ok)(state.gameHistory??=[]).push([Date.now(),id,word,choice,false]);
 if(!r.review){
  if(stats.seen.length>=wordLists[id].length)stats.seen=[];
  stats.seen=toggle(stats.seen,word,true);
 }
 const last=index===deck.length-1;
 if(last&&!r.review){stats.played++;stats.best=Math.max(stats.best,r.answers.filter(Boolean).length)}
 persist();
 $('games').querySelectorAll('[data-answer]').forEach(b=>{
  b.disabled=true;
  if(b.dataset.answer===key)b.classList.add('right');
  else if(b.dataset.answer===choice)b.classList.add('incorrect');
 });
 if(id!=='stress'){
 const hole=$('games').querySelector('.hole');hole.textContent=key;hole.classList.add('filled');
 }
 $('combo').textContent='Серия · '+r.streak;
 $('games').querySelector('.now').classList.add(ok?'hit':'miss');
 const expl=id==='stress'?'Ударение на '+(q.choices.indexOf(q.correct)+1)+'-й слог':'Пишется «'+key+'»';
 $('judgement').innerHTML=`<div class="judged ${ok?'correct':'incorrect'}"><b>${ok?'Верно!':'Запомни'} ${highlighted(word)}</b><span>${rulesByWord[word]?.why||expl}</span></div>
 <button class="primary" data-advance>${last?'Итоги раунда':'Дальше'} →</button>`;
 $('judgement').querySelector('button').focus({preventScroll:true});
}
function advanceGame(){
 const r=round;if(!r||r.answers.length!==r.index+1)return;
 if(++r.index<r.deck.length)return showQuestion();
 const {id,answers,deck,longest,review}=r,stats=gameStats(id);
 const wrong=deck.filter((w,i)=>!answers[i]),score=answers.length-wrong.length;
 $('games').innerHTML=`<section class="arena ${id==='stress'?id:'words'}">${gameTop()}<div class="board finalBoard">
 <div class="medal">${score} / ${deck.length}</div>
 <h1>${score===deck.length?'Всё верно!':'Раунд завершён'}</h1>
 <p>Лучшая серия · ${longest}${review?'':' &nbsp; Рекорд · '+stats.best+' из 10'}</p>
 ${wrong.length?`<h3>Стоит запомнить</h3><div class="missedWords">${wrong.map(w=>'<span>'+highlighted(w)+'</span>').join('')}</div>`:''}
 <div class="row"><button class="primary" data-play="${id}">Новый раунд</button>
 ${missedFor(id).length?`<button class="outline" data-retry="${id}">Повторить ошибки · ${missedFor(id).length}</button>`:''}</div>
 <a class="gameOther" href="#${id==='stress'?'letters':'stress'}">Другая игра →</a></div></section>`;
 round=null;
}
function gameRoute(){
 const route=location.hash.slice(1),id=route.replace('-retry','');
 const inGames=route==='games'||Object.hasOwn(gameNames,id);
 $('catalog').hidden=inGames;$('games').hidden=!inGames;
 document.querySelectorAll('[data-page]').forEach(b=>{
 const active=b.dataset.page===(inGames?'games':page);
 b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);
 });
 round=null;
 if(inGames){
 if(panel.open)panel.close();
 if(route==='games')$('games').innerHTML=gameMenu();
 else if(id==='letters')$('games').innerHTML=letterMenu();
 else startGame(id,route.endsWith('-retry'));
 }else draw();
 window.scrollTo(0,0);
}
$('games').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if('spell'in d){
  const n=Number(d.spell),seen=covered();
  const pool=shuffle(dictations(n)).filter(id=>!('errors'in d)||state.wrong.includes(id));
  const roundIds=pool.sort((a,b)=>Number(seen.has(a))-Number(seen.has(b))).slice(0,10);
  if(roundIds.length){
   panel.addEventListener('close',()=>{if(['#games','#letters'].includes(location.hash))$('games').innerHTML=location.hash==='#games'?gameMenu():letterMenu()},{once:true});
   focusStart('dict',roundIds,'№ '+n+' · '+spellingModes[n]);
  }
 }
 else if('dictmenu'in d)dictationMenu();
 else if('answer'in d)answerGame(d.answer);
 else if('advance'in d)advanceGame();
 else if(d.play){
 if(location.hash.endsWith('-retry'))location.hash=d.play;
 else startGame(d.play);
 }
 else if(d.retry){
 if(!location.hash.endsWith('-retry'))location.hash=d.retry+'-retry';
 else startGame(d.retry,true);
 }
};
document.addEventListener('keydown',e=>{
 if(!round||panel.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 const {id,q,answers,index}=round;
 if(answers.length>index){
 if(['Enter',' '].includes(e.key)&&!e.target?.closest?.('a, input, nav, #stats')){e.preventDefault();advanceGame()}
 return;
 }
 const num=Number(e.code?.match(/^(?:Digit|Numpad)([1-9])$/)?.[1]||e.key);
 const choice=num?q.choices[num-1]:id==='stress'?undefined:e.key.toLowerCase();
 if(q.choices.includes(choice)){e.preventDefault();answerGame(String(choice))}
});
window.addEventListener('hashchange',gameRoute);
if(location.hash)gameRoute();
