'use strict';
((A)=>{
 const {$,all,doc,put,btn,wrap,show,field,select,input,note,pageFn,handlers:H,safe:e,sub,docs,item}=A;
 const providers=[['off','Не подключена'],['lm','LM Studio · 127.0.0.1:1234'],['ollama','Ollama · 127.0.0.1:11434'],['api','Сервер сайта']];
 const commands=['Объясни с нуля','Дай подсказку','Объясни проще','Покажи следующий шаг','Найди ошибку','Объясни другим способом','Покажи необходимое правило','Проверь моё решение'];
 const status=()=>doc('model');
 pageFn('model',()=>{
  const p=status();
  show('Модель репетитора',note('Локальная модель должна быть запущена на этом устройстве. Для внешнего API нужен авторизованный сервер. Ключи в браузер вводить не нужно.')+
   field('Подключение',select('modelType',providers,p.type))+field('Название модели',input('modelName',p.name,'text','placeholder="Идентификатор установленной модели"'))+
   '<label><input id="aiConsent" type="checkbox"> Разрешаю передавать выбранной модели условие, тему, мой вопрос, последние сообщения и прикреплённое изображение при нажатии «Отправить».</label>'+btn('setModel','Сохранить','solid')+note('История хранится в этом браузере. Подключение можно отключить в любой момент.'))
 });
 H.setModel=()=>{
  const type=$('#modelType').value,name=$('#modelName').value.trim();
  if(type!=='off'&&(!name||!$('#aiConsent').checked))return alert('Укажи модель и подтверди передачу данных либо выключи подключение.');
  put('model',{type,name,allowed:type!=='off'});if(A.task)A.run('tutor:'+A.task.id);else H.sync()
 };
 const message=m=>'<div class="axItem"><b>'+(m.role==='user'?'Мой вопрос':'Ответ модели')+'</b><div>'+m.text.split('$').map((s,i)=>i%2?A.tex(s):e(s)).join('')+'</div></div>';
 pageFn('tutor',id=>{
  const t=item(+id);if(!t||A.task?.id!==t.id)return;
  const key='chat:'+sub+':'+t.id,data=docs.get(key)||{id:key,type:'chat',s:sub,list:[]},p=status(),enabled=p.allowed&&['lm','ollama','api'].includes(p.type);
  show('Репетитор · № '+t.n,wrap(btn('model',enabled?p.name:'Подключить модель')+btn('hint:1','Подсказка сайта')+btn('similar:'+t.n+':'+id,'Похожее задание')+btn('similar:'+t.n,'Составить тренировку'))+
   (enabled?wrap(commands.map((x,i)=>btn('ask:'+i,x)).join('')):note('Модель отключена. Доступны подсказки из материалов и тренировки без ИИ.'))+
   '<div id="dialogue">'+data.list.map(message).join('')+'</div>'+
   (enabled?'<textarea id="askText" aria-label="Вопрос" placeholder="Вопрос или решение, формулы в $…$"></textarea><input type="file" accept="image/jpeg,image/png,image/webp" id="attachment" aria-label="Изображение для репетитора">'+wrap(btn('send','Отправить','solid')+btn('eraseChat','Очистить историю'))+'<div role="status" id="aiStatus"></div>'+note('Для изображений нужна модель со зрением. Проверяй ответ по учебному разбору.'):''));
  A.box().classList.add('tutor');
  H.ask=i=>{$('#askText').value=commands[i];$('#askText').focus()};
  H.eraseChat=()=>{if(confirm('Очистить историю этой задачи?')){data.list=[];A.file(data);A.rerun()}};
  H.send=async()=>{
   const text=$('#askText').value.trim(),pic=$('#attachment').files[0],el=$('#aiStatus'),send=$('[data-ax="send"]');
   if(!text)return el.textContent='Напиши вопрос.';
   if(pic&&(pic.size>2500000||!/^image\/(png|jpeg|webp)$/.test(pic.type)))return el.textContent='Поддерживаются PNG, JPEG и WebP до 2,5 МБ.';
   const payload=[{type:'text',text}];
   send.disabled=true;el.textContent='Ожидаю ответ…';
   try{
    if(pic)payload.push({type:'image_url',image_url:{url:await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(pic)})}});
    const messages=[{role:'system',content:'Ты репетитор. Отвечай на русском. Подводи к решению вопросами. До первой попытки не раскрывай ответ. Формулы обрамляй знаками доллара. Предмет — '+A.names[sub]+'. Тема — '+t.rule+'. Условие — '+A.text(t.q()).slice(0,6500)+(A.task?.answered?' Ученик ответил. Эталон для сверки — '+t.key:'')},...data.list.slice(-10).map(m=>({role:m.role,content:m.text})),{role:'user',content:pic?payload:text}];
    const url=p.type==='api'?'/api/tutor':'http://127.0.0.1:'+(p.type==='lm'?1234:11434)+'/v1/chat/completions';
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:p.type==='api'?'same-origin':'omit',body:JSON.stringify({model:p.name,messages,stream:false}),signal:AbortSignal.timeout(90000)});
    if(!response.ok)throw Error();
    const reply=(await response.json()).choices?.[0]?.message?.content;
    if(typeof reply!=='string'||!reply)throw Error();
    data.list.push({role:'user',text},{role:'assistant',text:reply});await A.file(data);
    if(el.isConnected)A.rerun()
   }catch{el.textContent='Модель не ответила. Проверь запуск сервера, название модели, разрешение доступа и вход. История сохранена.'}
   finally{send.disabled=false}
  }
 })
})(School);
