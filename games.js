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
 if(gap&&n===10&&['партячейка','спецотдел'].includes(key)){
  rulesByWord[gap[1]+'∅'+gap[2]]={topic:'10',why:d.why,exercise:id};
  continue;
 }
 if(!gap||key.length!==gap[1].length+gap[2].length+1)continue;
 const pos=gap[1].length,word=key.slice(0,pos)+key[pos].toUpperCase()+key.slice(pos+1);
 const prior=Object.keys(rulesByWord).find(w=>w.toLowerCase()===key);
 if(prior){rulesByWord[prior].exercise=id;continue}
 rulesByWord[word]={topic:String(n),why:d.why,exercise:id};
}
wordLists.mix=Object.keys(rulesByWord);
for(const n of letterTopics)wordLists[n]=wordLists.mix.filter(w=>rulesByWord[w].topic===n);
// Keep existing game keys for records and retries. Add one card per distinct spelling.
const vocabularyInfo=new Map();
const vocabularyKey=word=>word.toLowerCase().replace('∅','');
const vocabularyWords=new Map(wordLists.words.map(w=>[vocabularyKey(w),w]));
for(const id of [9,10].flatMap(dictations)){
 const d=dataFor(id),key=d.key.toLowerCase(),prompt=d.q.split('\n').pop();
 const mask=prompt.match(/[а-яё]*(?:\.{2,}[а-яё]*)+/i)?.[0];
 if(!mask)continue;
 const pos=mask.indexOf('..');
 const empty=mask.replaceAll('..','').length===key.length;
 const card=empty?key.slice(0,pos)+'∅'+key.slice(pos):key.slice(0,pos)+key[pos].toUpperCase()+key.slice(pos+1);
 if(!vocabularyWords.has(key))vocabularyWords.set(key,card);
 if(!vocabularyInfo.has(key))vocabularyInfo.set(key,{why:d.why,context:prompt.replace(mask,'…')});
}
wordLists.words=[...vocabularyWords.values()];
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
 ${(spellingModes[id]?.tiles||[...(accent?'кот':'л_с')]).map((c,i)=>`<g transform="translate(${80+i*70} ${i===1?70:87}) rotate(${[-12,4,13][i]})">
 <rect x="-32" y="-32" width="66" height="80" rx="13" fill="currentColor" opacity=".24"/>
 <rect x="-33" y="-38" width="66" height="80" rx="13" fill="${i===1?'currentColor':'white'}"/>
 <text x="0" y="18" text-anchor="middle" font-size="${c.length>2?17:c.length===2?35:58}" font-weight="800" fill="${i===1?'white':'#213153'}">${i===1&&id==='letters'?'?':c}</text>
 ${i===1&&accent?'<path d="M0-16 10-27" stroke="white" stroke-width="6" stroke-linecap="round"/>':''}</g>`).join('')}
 </svg>`;
}
const spellingModes={
 '13':{topics:[13],title:'№ 13 · НЕ и НИ'},
 '14':{topics:[14],title:'№ 14 · Слитно, раздельно, через дефис'},
 spelling:{topics:[13,14],title:'Слитно или раздельно?',hint:'№ 13–14 · Выбери слитное, раздельное или дефисное написание.',tiles:['по','-','моему']},
 doubleN:{topics:[15],title:'Н или НН?',hint:'№ 15 · Определи, сколько букв Н нужно вставить.',tiles:['н','?','нн']}
};
for(const [id,mode] of Object.entries(spellingModes)){
 gameNames[id]=mode.title;
 wordLists[id]=mode.topics.flatMap(dictations).map(String);
 if(mode.tiles)gameIds.push(id);
}
function spellingMenu(){
 const entry=id=>{
  const stats=gameStats(id),errors=missedFor(id).length;
  const label=id==='spelling'?'№ 13 + 14 · Вперемешку':gameNames[id];
  const subtitle=id==='spelling'?'По 5 примеров каждого номера':'10 примеров';
  return `<div class="modeEntry"><a href="#${id}"><b>${label}</b><small>${subtitle}${stats.played?' · Рекорд '+stats.best+' из 10':''}</small></a>
  ${errors?`<a class="retryLink" href="#${id}-retry">Повторить ошибки · ${errors}</a>`:''}</div>`;
 };
 return `<section class="arena spelling"><div class="gameTitle"><a href="#games">${icon('again')}Мини-игры</a></div>
 <div class="board modes"><h1>Слитно или раздельно?</h1><h3>По номеру ЕГЭ</h3>
 <div class="modeGrid">${entry('13')}${entry('14')}</div><h3>Смешанный раунд</h3>${entry('spelling')}</div></section>`;
}
// Один пропуск в разных контекстах не должен подсказывать следующий ответ.
const spellingMarks=new Map();
function spellingForms(id){
 const key=+id;if(spellingMarks.has(key))return spellingMarks.get(key);
 const {n,q}=dataFor(key);
 const words=n===15?q.match(/[а-яё]+(?:\.\.|…|\(\d+\))[а-яё]*/giu):q.match(/(?:[А-ЯЁ]*\([А-ЯЁ]+\)[А-ЯЁ]*)+/gu);
 const forms=(words||[]).map(x=>n+'-'+x.toLowerCase().replace(/\(\d+\)|\.\.|…/g,'…').replace(/[()]/g,'').replace(/ё/g,'е'));
 spellingMarks.set(key,forms);return forms
}
School.distinctForms=ids=>{
 const seen=new Set();
 return ids.filter(id=>{
  const forms=spellingForms(id);
  if(forms.some(x=>seen.has(x)))return false;
  forms.forEach(x=>seen.add(x));return true
 })
};
function separateRound(id,deck,review,missed){
 const delayed=new Set(),due=new Set();
 for(const x of gameFollowups())(x.skip?delayed:due).add(x.word);
 const weight=w=>missed.includes(w)?2:due.has(w)?1:0;
 const keep=new Set(School.distinctForms(deck.slice().sort((a,b)=>weight(b)-weight(a))));
 if(review)return deck.filter(w=>keep.has(w));
 const picked=[...keep],pool=shuffle(wordLists[id]).filter(w=>!delayed.has(w));
 return deck.map(w=>{
  if(keep.has(w))return w;
  const next=pool.find(x=>reviewGroup(id,x)===reviewGroup(id,w)&&!picked.includes(x)&&School.distinctForms([...picked,x]).length>picked.length);
  if(next)picked.push(next);
  return next
 }).filter(Boolean)
}
School.spellingPairs=n=>{
 const groups=new Map();
 for(const id of dictations(n)){
  const forms=spellingForms(id);
  if(forms.length!==1)continue;
  const k=forms[0],d=dataFor(id);
  if(!d.why||!d.key)continue;
  if(!groups.has(k))groups.set(k,new Map());
  const byAnswer=groups.get(k);
  if(!byAnswer.has(d.key))byAnswer.set(d.key,[]);
  byAnswer.get(d.key).push(id)
 }
 return [...groups.values()].filter(g=>g.size>=2).map(g=>[...g.values()])
};
function spellingDeck(id){
 const groups=spellingModes[id].topics,seen=covered();
 return shuffle(groups.flatMap(n=>shuffle(dictations(n)).sort((a,b)=>Number(seen.has(a))-Number(seen.has(b))).slice(0,10/groups.length))).map(String);
}
function gameMenu(){
 return `<div class="gameIntro"><h1>Мини-игры</h1><p>По 10 слов за раунд. Сложные слова можно повторить отдельно.</p></div>
 <div class="gameCards">${gameIds.map(id=>{
 const stat=gameStats(id),mode=spellingModes[id],missed=missedFor(id);
 return `<div class="gameCard ${mode?id:id==='stress'?id:'words'}"><div class="gameArt">${gamePoster(id)}</div>
 <div class="gameInfo"><div class="gameMeta"><span>${mode?wordLists[id].length+' примеров':(id==='letters'?wordLists.mix.length+wordLists.words.length:180)+' слов'}</span><span>${['letters','spelling'].includes(id)?'3 режима':stat.played?'Рекорд · '+stat.best+' / 10':'Первый раунд'}</span></div>
 <h2>${gameNames[id]}</h2><p>${mode?mode.hint:id==='stress'?'Нажми на гласную, на которую падает ударение.':'Задания № 9–12, смешанный раунд или словарные слова.'}</p>
 <div class="row"><a href="#${id==='spelling'?'spelling-modes':id}" class="primary">${icon('play')}${['letters','spelling'].includes(id)?'Выбрать режим':'Играть'}</a>
 ${missed.length?`<button class="outline" data-retry="${id}">Повторить ошибки · ${missed.length}</button>`:''}</div></div></div>`
 }).join('')}</div><button class="repeatItem" data-ax="contrast">Сравнить написания <small>№ 13–15 · одно слово в двух контекстах</small></button><button class="repeatItem" data-dictmenu>Диктанты <small>№ 9–15 · до 10 примеров</small></button>`;
}
const missedFor=id=>spellingModes[id]?wordLists[id].filter(w=>state.wrong.includes(+w)):id==='mix'?letterTopics.flatMap(k=>gameStats(k).missed):gameStats(id).missed;
function letterMenu(){
 const entry=id=>{
 const st=gameStats(id),m=missedFor(id).length;
 return `<div class="modeEntry"><a href="#${id}"><b>${gameNames[id]}</b><small>${st.played?'Рекорд '+st.best+' из 10':'10 слов'} · ${wordLists[id].length} в банке</small></a>${m?`<a class="retryLink" href="#${id}-retry">Повторить ошибки · ${m}</a>`:''}</div>`
 };
 return `<section class="arena words">${gameTop('letters')}<div class="board modes"><h1>Пропущенная буква</h1><p>Выбери режим на 10 слов без повторов.</p><h3>По номеру ЕГЭ</h3><div class="modeGrid">${letterTopics.map(entry).join('')}</div><h3>Другие режимы</h3><div class="modeGrid">${entry('mix')}${entry('words')}</div></div></section>`;
}
function mixedDeck(){
 const pool=shuffle(letterTopics).map(k=>shuffle(wordLists[k]));
 return shuffle(Array.from({length:10},(_,j)=>pool[j%4].pop()));
}
// Mixed rounds share a queue with their individual topics.
function reviewGroup(id,word){
 if(id==='mix')return rulesByWord[word].topic;
 if(id==='spelling')return String(topicOf(+word));
 return String(id);
}
const followupCount=3;
function gameFollowups(){
 if(!Array.isArray(state.gameFollowups)){
  state.gameFollowups=[];
  const seen=new Set();
  for(const [,id,word] of [...(state.gameHistory||[])].reverse()){
   if(!Object.hasOwn(wordLists,id)||!wordLists[id].includes(word))continue;
   const group=reviewGroup(id,word),key=group+':'+word;
   if(seen.has(key))continue;
   seen.add(key);
   state.gameFollowups.push({group,word,remaining:followupCount});
  }
 }
 return state.gameFollowups;
}
function recordFollowup(id,word,ok,wasMissed,review){
 const group=reviewGroup(id,word),queue=gameFollowups();
 const i=queue.findIndex(x=>x.group===group&&x.word===word);
 if(ok&&!wasMissed&&review)return;
 const left=!ok||wasMissed?followupCount:i<0?0:queue[i].remaining-1;
 if(i>=0)queue.splice(i,1);
 if(left>0)queue.push({group,word,remaining:left,skip:followupCount-left});
}
function addFollowups(id,deck,missed){
 const pool=wordLists[id],pending=new Set(missed);
 const eligible=gameFollowups().filter(x=>pool.includes(x.word)&&reviewGroup(id,x.word)===x.group);
 // Keep scheduled words out of the random draw during the interval.
 const waiting=new Set(eligible.filter(x=>x.skip>0).map(x=>x.word));
 for(let j=0;j<deck.length;j++){
  if(!waiting.has(deck[j]))continue;
  const group=reviewGroup(id,deck[j]);
  const alternatives=pool.filter(w=>!waiting.has(w)&&!deck.includes(w)&&reviewGroup(id,w)===group);
  if(alternatives.length)deck[j]=alternatives[Math.floor(Math.random()*alternatives.length)];
 }
 const picks=eligible.filter(x=>!x.skip&&!pending.has(x.word)).slice(0,2).map(x=>x.word);
 if(missed.length)picks.push(missed[0]);
 const fixed=new Set();
 for(const [i,word] of picks.entries()){
  const group=reviewGroup(id,word);
  const slots=deck.map((w,j)=>j).filter(j=>!fixed.has(j)&&reviewGroup(id,deck[j])===group);
  if(!slots.length)continue;
  const slot=slots.reduce((a,b)=>Math.abs(b-(2+i*3))<Math.abs(a-(2+i*3))?b:a);
  const old=deck.indexOf(word);
  if(old>=0)deck[old]=deck[slot];
  deck[slot]=word;
  fixed.add(slot);
 }
}
let round=null;
function startGame(id,retry=false){
 const stats=gameStats(id),all=wordLists[id];
 const fresh=all.filter(w=>!stats.seen.includes(w));
 const missed=shuffle(missedFor(id).filter(w=>all.includes(w)));
 const deck=retry&&missed.length?missed:spellingModes[id]?spellingDeck(id):id==='mix'?mixedDeck():shuffle(fresh).concat(shuffle(all.filter(w=>stats.seen.includes(w))));
 deck.length=Math.min(deck.length,sessionSize);
 if(!retry||!missed.length)addFollowups(id,deck,missed);
 const selected=spellingModes[id]?separateRound(id,deck,retry&&!!missed.length,missed):deck;
 round={id,review:retry&&!!missed.length,deck:selected.slice(0,sessionSize),answers:[],streak:0,longest:0,index:0};
 showQuestion();
 focusGameTitle();
}
function focusGameTitle(){
 const board=$('games').querySelector('.board'),heading=board?.querySelector('h1');
 if(!heading||document.querySelector('dialog[open]'))return;
 const parts=board.querySelectorAll('.gameMeta span:first-child,.spellPrompt,.wordLine,.medal');
 const ids=Array.from(parts,(el,i)=>el.id='gameContext'+i);
 heading.tabIndex=-1;
 if(ids.length)heading.setAttribute('aria-describedby',ids.join(' '));
 window.scrollTo({top:0,behavior:'instant'});
 heading.focus({preventScroll:true});
}
const vowel=/[аеёиоуыэюя]/i;
function questionFor(id,word){
 const correct=word.search(/[А-ЯЁ∅]/),lower=word.toLowerCase();
 if(id==='stress')return {correct,choices:[...lower].map((c,i)=>vowel.test(c)?i:-1).filter(i=>i>=0)};
 const letter=lower[correct];
 if(letter==='∅'||letter==='ъ'||letter==='ь')return {correct,choices:shuffle(['ъ','ь','∅'])};
 if(id==='words'&&['д','т'].includes(letter))return {correct,choices:shuffle(['д','т','с'])};
 if(id==='words'&&['и','ы'].includes(letter))return {correct,choices:shuffle(['и','ы','е'])};
 const options=['з','с'].includes(letter)?['з','с','ц']:['я','ю','у'].includes(letter)?['я','ю','у']:letter==='ы'?['и','ы','е']:['а','о'].includes(letter)?['а','о','е']:['и','е','я'];
 if(!options.includes(letter))options[2]=letter;return {correct,choices:shuffle(options)};
}
function gameTop(id=round.id){
 return `<div class="gameTitle"><a href="#games">${icon('again')}Мини-игры</a><span>${['13','14','spelling'].includes(id)?'<a href="#spelling-modes">Режимы</a> · '+(id==='spelling'?'№ 13 + 14':'№ '+id):gameIds.includes(id)?gameNames[id]:'<a href="#letters">Режимы</a> · '+gameNames[id]} ${round?.review?'· Повторение':''}</span></div>`;
}
function highlighted(word){
 word=word.replace('∅','');
 return [...word].map(c=>c===c.toUpperCase()?'<strong>'+c+'</strong>':c).join('');
}
function spellingQuestion(){
 const {id,deck,index,answers,streak}=round,d=dataFor(+deck[index]);
 const parts=d.q.split(/\n\s*\n/),heading=parts.length>1?parts.shift():gameNames[id];
 const choices=d.n===15?['Н','НН']:d.n===13?['Слитно','Раздельно']:['Слитно','Раздельно','Через дефис'];
 round.q={choices,correct:choices.find(c=>matches(d.n,c,d.key))};
 const meter=deck.map((w,i)=>`<span class="${i<index?answers[i]?'hit':'miss':i===index?'now':''}"></span>`).join('');
 $('games').innerHTML=`<section class="arena ${id==='doubleN'?id:'spelling'}">${gameTop()}<div class="board">
 <div class="gameMeta"><span>№ ${d.n} · ${index+1} из ${deck.length}</span><span id="combo">Серия · ${streak}</span></div>
 <div class="meter" aria-hidden="true">${meter}</div>
 <h1>${esc(heading)}</h1>
 <div class="spellPrompt">${rich(parts.join("\n\n"))}</div>
 <div class="letterKeys spellKeys">${choices.map((c,i)=>`<button data-index="${i+1}" data-answer="${c}">${c}</button>`).join('')}</div>
 <div id="judgement" role="status"></div></div><p class="gameHint">Клавиши 1–${choices.length} · Enter — дальше</p></section>`;
}
function showQuestion(){
 if(spellingModes[round.id])return spellingQuestion();
 const {id,deck,index,answers,streak}=round;
 const word=deck[index],lower=word.toLowerCase(),accent=id==='stress';
 const q=round.q=questionFor(id,word);
 if(round.savedChoices){
  if(round.savedChoices.length===q.choices.length&&q.choices.every(c=>round.savedChoices.includes(c)))q.choices=round.savedChoices;
  delete round.savedChoices;
 }
 const context=id==='words'?vocabularyInfo.get(vocabularyKey(word))?.context:'';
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
 <p>${accent?'Нажми на ударную гласную':q.choices.includes('∅')?'Выбери знак или ∅, если вставлять ничего не нужно':lower==='касатка'?'Ласточка':lower==='косатка'?'Морское млекопитающее':context&&context!=='…'?esc(context):'Выбери одну из трёх букв'}</p>
 <div class="wordLine" role="group" aria-label="${accent?lower:lower.slice(0,q.correct)+' пропуск '+lower.slice(q.correct+1)}" style="--size:${Math.min(62,Math.floor(820/width))}px;--fluid:${(113/width).toFixed(2)}vw">${letters}</div>
 ${accent?'':`<div class="letterKeys">${q.choices.map((c,i)=>`<button data-index="${i+1}" data-answer="${c}">${c}</button>`).join('')}</div>`}
 <div id="judgement" role="status"></div></div>
 <p class="gameHint">${accent?'Нажми номер слога · Enter — дальше':'Клавиши 1–3 или буква · Enter — дальше'}</p></section>`;
}
function answerGame(choice){
 const r=round;
 if(!r||r.answers.length>r.index)return;
 const {id,deck,index,q}=r,word=deck[index],lower=word.toLowerCase();
 const key=spellingModes[id]?q.correct:id==='stress'?String(q.correct):lower[q.correct];
 if(!q.choices.map(String).includes(choice))return;
 studyDay();const ok=choice===key,stats=gameStats(id);
 recordFollowup(id,word,ok,missedFor(id).includes(word),r.review);
 const exercise=spellingModes[id]?+word:id!=='stress'&&id!=='words'&&rulesByWord[word]?.exercise;if(exercise)logResult(exercise,ok,false,'letters',choice);
 if(!exercise)School.record('game:'+id+':'+word,ok,choice,'game',id==='stress'?4:9,{prompt:word,key,mode:id});
 r.answers.push(ok);r.streak=ok?r.streak+1:0;r.longest=Math.max(r.longest,r.streak);
 const owner=id==='words'?stats:gameStats(rulesByWord[word]?.topic||id);

 if(!spellingModes[id])owner.missed=toggle(owner.missed,word,!ok);
 if(!ok)(state.gameHistory??=[]).push([Date.now(),id,word,choice,false]);
 if(!r.review){
  if(stats.seen.length>=wordLists[id].length)stats.seen=[];
  stats.seen=toggle(stats.seen,word,true);
 }
 const last=index===deck.length-1;
 if(last&&!r.review){
  // Only completed, relevant rounds count. Do not count the round that set the interval.
  for(const x of gameFollowups()){
   if(x.skip>0&&!deck.includes(x.word)&&wordLists[id].includes(x.word)&&reviewGroup(id,x.word)===x.group)x.skip--;
  }
  stats.played++;stats.best=Math.max(stats.best,r.answers.filter(Boolean).length)}
 r.choice=choice;
 persist();
 showGameFeedback(r,choice,key,ok,last);
}
function showGameFeedback(r,choice,key,ok,last){
 const {id,deck,index,q}=r,word=deck[index];
 $('games').querySelectorAll('[data-answer]').forEach(b=>{
  b.disabled=true;
  if(b.dataset.answer===key)b.classList.add('right');
  else if(b.dataset.answer===choice)b.classList.add('incorrect');
 });
 if(!spellingModes[id]&&id!=='stress'){
 const hole=$('games').querySelector('.hole');hole.textContent=key==='∅'?'':key;if(key==='∅')hole.style.display='none';hole.classList.add('filled');
 }
 $('combo').textContent='Серия · '+r.streak;
 $('games').querySelector('.now').classList.add(ok?'hit':'miss');
 const dictionaryHint=id==='words'?vocabularyInfo.get(vocabularyKey(word))?.why:null;
 const expl=id==='stress'?'Ударение на '+(q.choices.indexOf(q.correct)+1)+'-й слог':'Пишется «'+key+'»';
 $('judgement').innerHTML=`<div class="judged ${ok?'correct':'incorrect'}"><b>${ok?'Верно!':'Запомни'} ${spellingModes[id]?key:highlighted(word)}</b><span>${spellingModes[id]?esc(dataFor(+word).why):dictionaryHint?esc(dictionaryHint):rulesByWord[word]?.why||expl}</span>${memoryNote(id,word)}</div>
 <button class="primary" data-advance>${last?'Итоги раунда':'Дальше'} →</button>`;
 $('judgement').querySelector('button').focus({preventScroll:true});
}
function advanceGame(){
 const r=round;if(!r||r.answers.length!==r.index+1)return;
 if(++r.index<r.deck.length){showQuestion();focusGameTitle();return}
 const {id,answers,deck,longest,review}=r,stats=gameStats(id);
 const wrong=deck.filter((w,i)=>!answers[i]),score=answers.length-wrong.length;
 $('games').innerHTML=`<section class="arena ${spellingModes[id]?(id==='doubleN'?id:'spelling'):id==='stress'?id:'words'}">${gameTop()}<div class="board finalBoard">
 <div class="medal">${score} / ${deck.length}</div>
 <h1>${score===deck.length?'Всё верно!':'Раунд завершён'}</h1>
 <p>Лучшая серия · ${longest}${review?'':' &nbsp; Рекорд · '+stats.best+' из 10'}</p>
 ${wrong.length?`<h3>Стоит запомнить</h3><div class="missedWords">${wrong.map(w=>'<span>'+(spellingModes[id]?esc(dataFor(+w).q+' — '+dataFor(+w).key):highlighted(w))+'</span>').join('')}</div>`:''}
 <div class="row"><button class="primary" data-play="${id}">Новый раунд</button>
 ${missedFor(id).length?`<button class="outline" data-retry="${id}">Повторить ошибки · ${missedFor(id).length}</button>`:''}</div>
 <a class="gameOther" href="#${id==='stress'?'letters':'stress'}">Другая игра →</a></div></section>`;
 round=null;
 focusGameTitle();
}
function gameRoute(){
 const route=location.hash.slice(1),id=route.replace('-retry','');
 const inGames=route==='games'||route==='spelling-modes'||Object.hasOwn(gameNames,id);
 rememberCatalog();
 $('catalog').hidden=inGames;$('games').hidden=!inGames;
 document.querySelectorAll('[data-page]').forEach(b=>{
 const active=b.dataset.page===(inGames?'games':page);
 b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);
 });
 round=null;
 if(inGames){
 if(panel.open)panel.close();
 if(route==='games')$('games').innerHTML=gameMenu();
 else if(route==='spelling-modes')$('games').innerHTML=spellingMenu();
 else if(id==='letters')$('games').innerHTML=letterMenu();
 else startGame(id,route.endsWith('-retry'));
   if(!round)window.scrollTo(0,0);
 }else{
   if(panel.open)panel.close();
   showCatalog(['hw','saved','wrong','all'].includes(route)?route:'all');
 }
}
$('games').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if('dictmenu'in d)dictationMenu();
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
 if(!round||e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(document.querySelector('dialog[open]')||e.target.closest?.('a,nav,input,textarea,select,[contenteditable],summary,[role="button"]'))return;
 const button=e.target.closest?.('button');
 if(button&&!button.matches('#games [data-answer],#games [data-advance]'))return;
 if(e.repeat){
  if(button&&['Enter',' '].includes(e.key))e.preventDefault();
  return
 }
 const {id,q,answers,index}=round;
 if(answers.length>index){
 if(['Enter',' '].includes(e.key)){e.preventDefault();advanceGame()}
 return;
 }
 const num=Number(e.code?.match(/^(?:Digit|Numpad)([1-9])$/)?.[1]||e.key);
 const choice=num?q.choices[num-1]:id==='stress'?undefined:e.key.toLowerCase();
 if(q.choices.includes(choice)){e.preventDefault();answerGame(String(choice))}
});
window.addEventListener('hashchange',gameRoute);
if(location.hash&&!School.start.failed)gameRoute();
 // Ассоциации по материалу «Запоминалки для словарных слов», урок 12, задание 9.
const wordMemory={
 каморка:'В кАМОРке спряталось итальянское amore — «любовь».',
 барельеф:'Представь на баРЕЛЬефе поезд. Под ним РЕЛЬсы.',
 касатка:'КАсатка — лАсточка. У птицы в обоих названиях А.',
 косатка:'У кОсатки плавник изогнут, как кОса.',
 вермишель:'ВЕра и МИшель делят тарелку ВЕРМИшели.',
 энциклопедия:'В энЦИКЛОПЕДии целый ЦИКЛ О ПЕДагогике.',
 палисадник:'В пАЛИСАднике прячется АЛИСА.',
 оранжерея:'В орАНЖЕрее растут орАНЖЕвые апельсины.',
 мораторий:'МОРаторий — решение заМОРозили на время.',
 аккомпанемент:'Ритм для запоминания — АК-КОМ-ПА-НЕ-МЕНТ. Две К, затем О, как в слове КОМП.',
 аплодисменты:'«А, ПЛОв!» — гости хлопают повару. Так начинаются АПЛОдисменты.',
 апелляция:'Получил оценку, грустно ПЕЛ и подал аПЕЛляцию. После Е две Л.',
 бюллетень:'Юля заслонила свет, и на бЮллеТЕНЬ упала ТЕНЬ.',
 вестибюль:'В ВЕСТИбюле вывесили свежие ВЕСТИ.',
 дисциплина:'В дИсцИплИне три буквы И выстроились в ряд.',
 иждивенец:'Раздели на три слова — И ЖДИ ВЕНЕЦ.',
 привилегия:'ПРИ ВИлке — ПРИВИлегия. В первых двух слогах пишем И.',
 суверенитет:'СуВЕРЕНитет страны — она ВЕРНА себе. В середине спрятано ВЕРЕН.',
 эксперимент:'ЭКСПЕрт И лаборант начали ЭКСПЕрИмент.',
 карикатура:'На КАРИкатуре у героя огромные КАРИе глаза.',
 корифей:'КОРИфей встретил ФЕЙ и угостил их КОРИцей.',
 жюри:'ЖЮри вручило победителю брошЮру и парашЮт. Во всех трёх словах Ю.',
 брошюра:'БРОШь для ЮРы лежит на БРОШЮРе.',
 парашют:'ЖЮри читает брошЮру о парашЮте. После Ж и Ш здесь пишем Ю.',
 параграф:'ПАРА ГРАФов спорит, кто первым прочтёт ПАРАГРАФ.',
 фантастика:'ФАНТА со вкусом звёзд — вот это ФАНТАстика!',
 горизонт:'На ГОРИзонте ГОРИт ЗОНТ.',
 аннотация:'В аННОТации к песне нашлись НОТы. Перед О две Н.',
 конкурент:'Кто кОНкурент? ОН! Сразу после К спрятано ОН.',
 орнамент:'Представь нарисованный ОРех НА ленте. ОР + НА — начало слова ОРНАмент.',
 сувенир:'Привёз ВЕНИк на память. В суВЕНИре спрятано ВЕНИ.',
 парадокс:'ПАРА ДОКументов противоречит друг другу. Вот ПАРАДОКс!',
 полированный:'ПОЛ И РОВ блестят — ПОЛИРОВанный.',
 жокей:'ЖОКЕЙ кричит «ОКЕЙ!» — добавь Ж в начале.',
 мажор:'МАЖет краску и ОРёт — МАЖОР.',
 оригинальный:'оРИГИнальный подарок из РИГИ.',
 абонемент:'Представь билет в БОнусную секцию. В аБОнЕменте после Б пишем О, после Н — Е.',
 канитель:'Канитель — тонкая металлическая НИТь. Найди НИТ в каНИТели.',
 осторожный:'ОСТОРОЖный СТОРОЖ не спит.',
 снаряжение:'Комплект НА РЯд туристов — сНАРЯжение.',
 свидетель:'СвИдетель всё вИдел.',
 троллейбус:'В ТРОЛЛейбус сели ТРОЛЛи. После О две Л.',
 стадион:'На СТАДИОН выбежали СТАДо И ОН.',
 корзина:'Из кОРЗИНы раздался ОР ЗИНы.',
 катакомба:'Подземное эхо повторяет слоги — КА, ТА, КОМ, БА. В первых двух слогах А.',
 презентация:'После ПРЕЗЕНТации вручили ПРЕЗЕНТ.',
 пессимист:'ПЁС СИдит грустный. В пЕссИмисте Ё меняем на Е и сохраняем обе С.',
 сиреневый:'Подари ИРЕ сИРЕневую ветку.',
 компонент:'Пропал КОМП? О нет! Начало слова — КОМПОнент.',
 торжество:'ТОРт на ТОРжестве напоминает об О.',
 новелла:'НОВая НОВелла начинается с НОВ.',
 громадный:'ГРОМ раздался над городом — ГРОМадный грохот.',
 вентилятор:'ВЕНТИЛь и ВЕНТИЛятор начинаются одинаково.',
 деликатес:'Что ЕЛИ? ДЕЛИкатес. После Д идёт ЕЛИ.',
 аквамарин:'У АРИНы серьги с аквамАРИНом.',
 трамвай:'В тРАМвае перевозят РАМу.',
 индивид:'ИНДИйский ВИД — ИНДИВИД.',
 романтичный:'РОМа пишет стихи. Какой РОМантичный!',
 сварливый:'СВАРщик ворчит — СВАРливый.',
 демонстрация:'Представь ДЕМОНов на ДЕМОНстрации.',
 полемика:'Спор с ОЛЕй — пОЛЕмика.',
 впечатление:'НаПЕЧАТай своё вПЕЧАТление.',
 ровесник:'РОВный возраст — РОВесники.',
 ровесники:'РОВные по возрасту — РОВесники.',
 инженер:'ЖЕНя стал инЖЕНером.',
 антресоли:'На анТРЕСОЛИ хранятся ТРЕугольники и пачки СОЛИ.',
};
function memoryNote(id,word){
 if(!['9','mix','words'].includes(String(id)))return '';
 const hint=wordMemory[word.toLowerCase()];
 return hint?'<span class="wordMemory"><strong>Запоминалка</strong> · '+esc(hint)+'</span>':'';
}
