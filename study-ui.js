// Shared controls for both subjects. The course scripts supply their own study dates.
(() => {
  const paths = {
    bookcase:'M3 4h5v16H3zM8 4h5v16H8zM14 5l4-1 4 15-4 1zM3 8h5m0 8h5',
    video:'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3Zm5 4v6l5-3Z',
    file:'M6 2h8l5 5v13q0 2-2 2H6q-2 0-2-2V4q0-2 2-2Zm7 0v6h6M8 12h7m-7 4h5',
    folder:'M2 7V6a2 2 0 0 1 2-2h6l2.5 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7ZM2 10h20',
    pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4M13 21h8',
    print:'M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6zM18 11h.1',
    transfer:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.4 1.4m13.2 13.2L20 20M4 20l1.4-1.4M18.6 5.4 20 4',
    timer:'M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM12 9v4.5l3 1.5M9 2h6M12 2v3m7 2 1.5-1.5',
    mix:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    next:'M9 5l7 7-7 7',
    close:'m6 6 12 12M18 6 6 18',
    tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
    check:'m5 12 5 5 9-10'
  };
  const icon = key => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  document.querySelectorAll('[data-ui]').forEach(el => { el.innerHTML=icon(el.dataset.ui) });

  const materials=document.getElementById('materials');
  const mobile=matchMedia('(max-width: 959px)');
  // Older mobile browsers can still open the materials panel without native popovers.
  const toggle=document.querySelector('.materialToggle');
  if(!materials.showPopover){
    const setOpen=open=>{
      materials.classList.toggle('expanded',open);
      toggle.setAttribute('aria-expanded',String(open));
      if(open){materials.scrollTop=0;materials.querySelector('.dismiss').focus({preventScroll:true})}
      else if(materials.contains(document.activeElement))toggle.focus({preventScroll:true})
    };
    toggle.onclick=()=>setOpen(!materials.classList.contains('expanded'));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&materials.classList.contains('expanded'))setOpen(false)});
    document.addEventListener('click',e=>{
      if(!materials.classList.contains('expanded')||toggle.contains(e.target))return;
      if(!materials.contains(e.target)||e.target.closest('button'))setOpen(false)
    });
    mobile.addEventListener('change',()=>setOpen(false));
  }
  function updateMenu(){
    if(mobile.matches)materials.setAttribute('popover','auto');
    else materials.removeAttribute('popover');
  }
  updateMenu();
  mobile.addEventListener('change',updateMenu);
  materials.addEventListener('click',e=>{
    if(e.target.closest('button:not(.dismiss)') && materials.hidePopover && materials.matches(':popover-open'))materials.hidePopover();
  },true);

  if(!document.getElementById('toTop')){
    const up=document.createElement('button');
    up.id='toTop';
    up.setAttribute('aria-label','Наверх');
    up.innerHTML=icon('next');
    up.onclick=e=>window.scrollTo({top:0,behavior:!e.detail||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    document.body.append(up);
    const sync=()=>{up.hidden=scrollY<690};
    window.addEventListener('scroll',sync,{passive:true});
    sync();
  }
  // Move keyboard focus before the scroll hides the button in all three subjects.
  document.getElementById('toTop').addEventListener('click',e=>{
    if(!e.detail)document.querySelector('.brand')?.focus({preventScroll:true})
  });
  // Keep the current catalog and filters while returning to the search box.
  const bar=document.querySelector('header .bar');
  const jump=document.createElement('button');
  jump.id='findOnPage';
  jump.setAttribute('aria-label','Вернуться к поиску');
  jump.title='К поиску (/)';
  jump.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>';
  bar.querySelector('#themeToggle,#theme').before(jump);
  const activeSearch=()=>document.querySelector('#query,#search');
  window.focusStudySearch=()=>{
    const box=activeSearch();
    if(!box?.offsetWidth)return;
    box.closest('.tools').scrollIntoView({block:'start',behavior:'instant'});
    box.focus({preventScroll:true});box.select();
  };
  jump.onclick=window.focusStudySearch;
  const available=el=>el&&!el.closest('[hidden],[inert]')&&!el.matches(':disabled,[aria-disabled="true"]')&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
  // Never swallow a fraction, date or URL typed into an editor.
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(e.target.closest?.('input,select,textarea,[contenteditable],[role="textbox"]')||document.querySelector('dialog[open]'))return;
    if(!available(activeSearch()))return;
    e.preventDefault();window.focusStudySearch()
  });
  // Keyboard shortcuts past the sidebar and header, using the current filtered results.
  const shortcuts=document.createElement('div');
  shortcuts.id='studySkip';
  shortcuts.setAttribute('role','group');
  shortcuts.setAttribute('aria-label','Быстрый переход');
  shortcuts.innerHTML='<button type="button">К содержанию</button><button type="button">К списку</button>';
  document.body.prepend(shortcuts);
  const [contentLink,listLink]=shortcuts.children;
  const firstControl=scope=>{
    for(const el of scope.querySelectorAll('a[href],button,input,select,summary,textarea')){
      if(el.tabIndex>=0&&available(el))return el
    }
  };
  // Enter moves to the first matching material without opening a new tab or changing progress.
  function firstMaterial(library){
    const row=library.querySelector('.lesson');
    if(!row){
      const reviews=document.querySelector('#extra [data-do^="clips:"]');
      return available(reviews)?reviews:null
    }
    const selector={videos:'a[data-clip]',hw:'a.soft',pdf:'a.outline, a.soft'}[library.dataset.kind];
    const link=row.querySelector(selector);
    if(available(link))return link;
    const course=row.querySelector('a.schoolLink');
    return available(course)?course:null
  }
  const listTarget=()=>{
    const library=document.getElementById('library');
    if(library)return firstMaterial(library);
    const grid=document.getElementById('grid');
    if(!grid||grid.closest('[hidden]'))return;
    const item=grid.querySelector('article[data-topic] h3 button');
    return available(item)?item:firstControl(grid)
  };
  contentLink.onfocus=()=>{listLink.hidden=!listTarget()};
  contentLink.onclick=()=>{
    const target=firstControl(document.querySelector('main'));
    if(target)target.focus()
  };
  listLink.onclick=()=>{
    const target=listTarget();
    if(target)target.focus();
    else contentLink.click()
  };
  window.studySearchKey=e=>{
    if(e.key!=='Enter'||e.isComposing)return;
    e.preventDefault();
    if(e.repeat)return;
    const library=document.getElementById('library');
    if(library){firstMaterial(library)?.focus();return}
    const actions=document.querySelectorAll('#extra .taskLink, #grid .actions :is([data-solve],[data-do^="choose:"],[data-do^="retry:"],[data-do^="single:"],[data-do^="themeOpen:"])');
    let single;
    for(const action of actions){
      if(!available(action))continue;
      if(single){e.currentTarget.blur();return}
      single=action
    }
    if(single){
      const filtered=single.closest('article[data-topic]')?.querySelector('.axFiltered');
      (available(filtered)?filtered:single).click()
    }else if(!document.querySelector('#grid'))e.currentTarget.blur()
  };
  // Preserve what the number means before normalising ordinary catalog searches.
  window.studyMaterialNumber=(text,taskByDefault=false)=>{
    const match=text.trim().match(/^(?:(урок|задание|зад\.?|номер)\s*)?[№#]?\s*(\d+)$/i);
    if(!match)return null;
    const prefix=(match[1]||'').toLowerCase();
    return {value:Number(match[2]),task:prefix.startsWith('зад')||taskByDefault&&prefix!=='урок'}
  };
  window.studyQuery=s=>{
    const q=s.toLowerCase().trim().replaceAll('ё','е').replace(/^(?:(?:задание|номер|зад\.)\s*)?[№#]?\s*(?=\d)/,'').replace(/^0+(?=\d)/,'');
    if(!/^[a-z\[\];',.]+$/i.test(q)||['id','pdf','sin','cos','tg','ctg','tan','ln','log','exp','arcsin','arccos','arctg'].includes(q)||q.length<3)return q;
    const en="qwertyuiop[]asdfghjkl;'zxcvbnm,.";
    return [...q].map(c=>"йцукенгшщзхъфывапролджэячсмитьбю"[en.indexOf(c)]||c).join('');
  };
  window.studyProgressAttrs=(n,solved,total)=>total>0?
    `role="progressbar" aria-label="Выполнено · задание ${n}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${solved}" aria-valuetext="${solved} из ${total}"`:'';
  const week=document.getElementById('studyWeek');
  week.onclick=()=>document.querySelector('.bar #stats, .bar #progress').click();
  window.showStudyWeek=isStudied=>{
    const now=new Date(), today=(now.getDay()+6)%7;
    let count=0;
    const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((label,i)=>{
      const d=new Date(now);
      d.setDate(d.getDate()+i-today);
      const done=isStudied(d);
      if(done)count++;
      const title=d.toLocaleDateString('ru',{day:'numeric',month:'long'})+(done?' · Занимались':'');
      return '<span title="'+title+'">'+label+'<b class="'+(done?'attended':i===today?'today':'')+'">'+(done?icon('check'):d.getDate())+'</b></span>';
    }).join('');
    week.innerHTML='<strong>Эта неделя'+icon('next')+'</strong><span>'+days+'</span>';
    week.setAttribute('aria-label','На этой неделе дней занятий — '+count+'. Открыть прогресс');
  };

  // Reveal the focus ring inside the scrolling area that owns the control.
  function revealControl(el){
    const dialog=el.closest('dialog');
    let top,end;
    if(dialog){
      const title=dialog.querySelector(':scope > .top');
      if(!title||dialog===el||title.contains(el))return;
      top=title.getBoundingClientRect().bottom;
      end=dialog.getBoundingClientRect().bottom;
      // Keep the focused item above sticky answer and next-question controls.
      for(const dock of dialog.querySelectorAll('.axDock,.continue')){
        if(dock.offsetHeight&&!dock.contains(el)&&(el.compareDocumentPosition(dock)&Node.DOCUMENT_POSITION_FOLLOWING)
          &&getComputedStyle(dock).position==='sticky')end=Math.min(end,dock.getBoundingClientRect().top)
      }
    }else{
      if(!el.closest('main'))return;
      const nav=document.querySelector('.rail nav').getBoundingClientRect();
      top=document.querySelector('header .bar').getBoundingClientRect().bottom;
      end=nav.height?nav.top:innerHeight
    }
    const r=el.getBoundingClientRect();
    top+=7;end-=7;
    if(r.height>end-top)return;
    let bottom=r.bottom;
    if(el.matches('#games .board h1')){
      // On short screens keep the question and, when they fit, its choices in view.
      const board=el.closest('.board');
      const last=board.querySelector('.letterKeys')||board.querySelector('.wordLine');
      if(last)bottom=Math.min(last.getBoundingClientRect().bottom,r.top+end-top)
    }
    const delta=r.top<top?r.top-top:bottom>end?bottom-end:0;
    if(delta)(dialog||window).scrollBy({top:delta,behavior:'instant'})
  }
  document.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible,#games [data-advance],#games .board h1'))revealControl(e.target)
  });

  // A task can redraw its catalog even before the dialog closes. Keep an action, not a detached DOM node.
  const origins=new WeakMap();
  function homeOrigin(el){
    if(!el?.matches('#axHome summary,#axHome [data-ax]'))return;
    const section=el.closest('.axSummary')?'.axSummary':el.closest('.axMore')?'.axMore':'';
    const scope='#axHome '+section;
    const selector=section?scope+(el.matches('summary')?' > summary':' [data-ax="'+CSS.escape(el.dataset.ax)+'"]'):'#axHome .axPrimary';
    return {selector,offset:el.getBoundingClientRect().top,hash:location.hash,home:true,section}
  }
  window.showStudyDialog=(dialog,el=document.activeElement)=>{
    origins.delete(dialog);
    let selector;
    const home=homeOrigin(el);
    if(home)origins.set(dialog,home);
    else if(el?.matches('#query,#search'))selector='#'+el.id;
    else if(el?.closest('#grid,#extra')){
      const attr=['data-do','data-theory','data-solve','data-watch','data-ax'].find(key=>el.hasAttribute(key));
      if(attr){
        const zone=el.closest('#extra')?'#extra':el.closest('h3')?'#grid h3':el.closest('.actions')?'#grid .actions':'#grid';
        selector=zone+' ['+attr+'="'+CSS.escape(el.getAttribute(attr))+'"]'
      }
    }
    if(selector)origins.set(dialog,{selector,offset:el.getBoundingClientRect().top,hash:location.hash});
    dialog.showModal()
  };
  window.redrawStudyCatalog=(dialog,draw)=>{
    if(dialog.open)return;
    const origin=origins.get(dialog);
    origins.delete(dialog);
    const active=document.activeElement;
    const restore=origin&&origin.hash===location.hash&&(active===document.body||dialog.contains(active)||active?.matches(origin.selector));
    draw();
    if(restore)restoreOrigin(origin)
  };
  window.updateStudyHome=(home,html)=>{
    const origin=homeOrigin(document.activeElement);
    home.innerHTML=html;
    home.hidden=!html;
    if(origin)restoreOrigin(origin)
  };
  function restoreOrigin(origin){
    if(document.querySelector('dialog[open]'))return;
    const target=document.querySelector(origin.selector);
    if(available(target)&&(target.matches('summary')||!target.closest('details:not([open])'))){
      const shift=target.getBoundingClientRect().top-origin.offset;
      if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
      target.focus({preventScroll:true});
      revealControl(target)
    }else if(origin.home){
      const fallback=[origin.section&&'#axHome '+origin.section+' > summary','#axHome .axSummary > summary','#axHome .axMore > summary','#axHome .axPrimary','#axFilterToggle']
        .filter(Boolean).map(key=>document.querySelector(key)).find(available);
      if(fallback){fallback.focus({preventScroll:true});revealControl(fallback)}
    }else{
      const fallback=document.querySelector('#grid .empty button')||activeSearch();
      if(available(fallback))fallback.focus()
    }
  }

  // Catalog filters and saved lists can replace the focused control during a redraw.
  window.updateStudyList=(button,update)=>{
    if(document.activeElement!==button)return update();
    if(button.matches('[data-reset],[data-do="reset"]')){
      const keyboard=button.matches(':focus-visible');
      update();
      if(keyboard)window.focusStudySearch();
      return
    }
    const scope=button.closest('dialog')||document;
    const attr=button.hasAttribute('data-save')?'data-save':'data-do';
    const action=button.getAttribute(attr),kind=action.split(':')[0];
    const group=attr==='data-save'?'[data-save]':['fav','bookmark','complete'].includes(kind)?'[data-do^="'+kind+':"]':null;
    const controls=()=>[...scope.querySelectorAll(group)].filter(available);
    const index=group?controls().indexOf(button):-1;
    update();
    if(button.isConnected||scope!==document&&!scope.open)return;
    const same=scope.querySelector('['+attr+'="'+CSS.escape(action)+'"]');
    const options=index>=0&&!same?controls():[];
    const fallback=()=>['.empty button','#extra .taskLink','#tails .lesson button','#grid .actions button','#axFilter button','main .tools input']
      .map(selector=>scope.querySelector(selector)).find(el=>el?.getClientRects().length);
    const next=same?.getClientRects().length?same:options[Math.min(index,options.length-1)]||fallback();
    if(!next)return;
    next.focus({preventScroll:true});
    if(!next.matches(':focus-visible'))revealControl(next)
  };

  let layout='tiles';
  try{if(localStorage.getItem('slovo-layout')==='list')layout='list'}catch{}
  window.setupLayout=()=>{
    const group=document.querySelector('.layoutChoice');
    if(!group)return;
    group.setAttribute('role','group');
    group.setAttribute('aria-label','Вид заданий');
    if(!group.childElementCount){
      for(const [mode,label] of [['tiles','Карточки'],['list','Список']]){
        const b=document.createElement('button');
        b.title=label;
        b.setAttribute('aria-label',label);
        b.dataset.layout=mode;
        b.innerHTML=icon(mode);
        b.onclick=()=>{
          layout=mode;
          try{localStorage.setItem('slovo-layout',mode)}catch{}
          window.setupLayout();
        };
        group.append(b);
      }
    }
    group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
    document.body.classList.toggle('listMode',layout==='list');
  };
  window.setupLayout();
  window.addEventListener('pageshow',()=>{
    try{layout=localStorage.getItem('slovo-layout')==='list'?'list':'tiles'}catch{}
    window.setupLayout();
  });
})();

// Swipe through the same sections, in the same order, as the navigation bar.
window.enableSectionSwipe=(inGame=()=>false)=>{
 let gesture=null;
 // Chrome may deliver a queued point after the next swipe starts, reusing the same touch ID.
 function currentTouch(e){
  return gesture&&e.timeStamp>=gesture.start&&(!e.changedTouches.length||e.changedTouches[0].identifier===gesture.id)
 }
 const main=document.querySelector('main');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let slide;
 function releaseDrag(g,returning=true){
  if(!g?.drag)return;
  main.style.translate='';
  if(returning&&!reduced.matches){
   slide=main.animate([{translate:g.drag+'px 0'},{translate:'0 0'}],{duration:200,easing:'ease-out'});
  }
 }
 function cancelSwipe(){releaseDrag(gesture);gesture=null}
 function changeSection(next,dx,g){
  const direction=dx<0?1:-1;
  function enter(){
   releaseDrag(g,false);
   if(blocked()||!next.isConnected||!g.tabs[g.index].classList.contains('active'))return;
   next.click();
   if(!reduced.matches)slide=main.animate([{translate:direction*56+'px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.75,.3,1)'});
  }
  if(reduced.matches){enter();return}
  slide=main.animate([{translate:(g.drag||0)+'px 0',opacity:1},{translate:-direction*78+'px 0',opacity:0}],{duration:75,easing:'ease-in',fill:'forwards'});
  const exit=slide;
  exit.onfinish=()=>{exit.onfinish=null;exit.cancel();enter()};
 }
 const blocked=()=>document.querySelector('dialog[open]')||inGame()||document.querySelector('#materials[popover]')?.offsetHeight||window.visualViewport?.scale>1.01;
 document.addEventListener('touchstart',e=>{
  cancelSwipe();
  if(slide?.onfinish)slide.onfinish();
  slide?.cancel();
  if(e.touches.length!==1||blocked()||e.target.closest('input,textarea,select,[contenteditable],dialog,video,iframe'))return;
  const tabs=[...document.querySelectorAll('nav button')];
  const index=tabs.findIndex(b=>b.classList.contains('active'));
  if(index<0||e.target.closest('header'))return;
  const t=e.touches[0];
  if(t.clientX<24||t.clientX>innerWidth-24||getSelection()?.toString())return;
  for(let el=e.target;el&&el!==document.body;el=el.parentElement){
   if(el.scrollWidth>el.clientWidth+1&&['auto','scroll'].includes(getComputedStyle(el).overflowX))return;
  }
  gesture={id:t.identifier,x:t.clientX,y:t.clientY,start:e.timeStamp,scroll:scrollY,tabs,index};
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!currentTouch(e))return;
  const t=e.touches[0];
  if(e.touches.length!==1||Math.abs(t.clientY-gesture.y)>Math.max(16,Math.abs(t.clientX-gesture.x)*0.65))return cancelSwipe();
  const dx=t.clientX-gesture.x;
  if(reduced.matches||Math.abs(dx)<8&&!gesture.drag)return;
  const {tabs,index}=gesture;
  const limit=tabs[index+(dx<0?1:-1)]?60:18;
  gesture.drag=limit*Math.tanh(dx/120);
  main.style.translate=gesture.drag+'px 0';
 },{passive:true});
 document.addEventListener('touchcancel',e=>{if(currentTouch(e))cancelSwipe()},{passive:true});
 document.addEventListener('touchend',e=>{
  if(!currentTouch(e))return;
  const g=gesture;gesture=null;
  if(!e.changedTouches.length||blocked()||e.touches.length||e.timeStamp-g.start>850||Math.abs(scrollY-g.scroll)>8)return releaseDrag(g);
  const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(Math.abs(dx)<Math.max(55,Math.min(100,innerWidth*0.16))||Math.abs(dx)<2*Math.abs(dy))return releaseDrag(g);
  const next=g.tabs[g.index+(dx<0?1:-1)];
  if(!next)return releaseDrag(g);
  changeSection(next,dx,g);
 },{passive:true});
};

/* Keep the exercise underneath the enlarged diagram, including its draft and timer. */
(()=>{
 const viewer=document.createElement('dialog');
 viewer.id='zoom';viewer.setAttribute('aria-label','Увеличенный рисунок');
 viewer.innerHTML=`<div class="figureControls">
  <button type="button" data-figure="close" aria-label="Закрыть рисунок" autofocus>×</button>
  <button type="button" data-figure="out" aria-label="Уменьшить">−</button>
  <button type="button" data-figure="fit" aria-label="Вписать в окно" title="Вписать в окно"><span role="status"></span></button>
  <button type="button" data-figure="in" aria-label="Увеличить">+</button>
 </div>
 <div class="figureViewport" tabindex="0" role="region" aria-label="Область рисунка"><img alt=""></div>`;
 document.body.append(viewer);
 const area=viewer.querySelector('.figureViewport'),image=area.querySelector('img');
 const controls=key=>viewer.querySelector('[data-figure="'+key+'"]');
 const levels=[1,1.5,2,3,4];
 let original,level=0,leaving=false;
 function layout(next=level,point){
  if(!viewer.open||!image.naturalWidth)return;
  const w=area.clientWidth,h=area.clientHeight;
  const x=point?.x??w/2,y=point?.y??h/2;
  const fx=area.scrollWidth>w?(area.scrollLeft+x)/area.scrollWidth:.5;
  const fy=area.scrollHeight>h?(area.scrollTop+y)/area.scrollHeight:.5;
  level=Math.min(levels.length-1,Math.max(0,next));
  const ratio=image.naturalHeight/image.naturalWidth;
  viewer.style.setProperty('--figureHeight',Math.ceil(w*ratio*levels[level])+'px');
  const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight)*levels[level];
  image.style.width=Math.floor(image.naturalWidth*scale)+'px';
  image.style.height=Math.floor(image.naturalHeight*scale)+'px';
  area.scrollLeft=area.scrollWidth*fx-x;
  area.scrollTop=area.scrollHeight*fy-y;
  image.style.cursor=level?'zoom-out':'zoom-in';
  controls('out').setAttribute('aria-disabled',String(level===0));
  controls('in').setAttribute('aria-disabled',String(level===levels.length-1));
  viewer.querySelector('[role=status]').textContent=100*levels[level]+'%';
 }
 function open(el,push){
  if(!el.closest('dialog[open]')||viewer.open||leaving)return;
  original=el;level=0;
  image.alt=el.alt||'Рисунок к заданию';
  image.src=el.currentSrc||el.src;
  if(push)history.pushState({...history.state,slovoFigure:true},'');
  viewer.showModal();layout()
 }
 function dismiss(){
  if(!viewer.open)return;
  viewer.close();
  if(original?.isConnected)original.focus({preventScroll:true})
 }
 function close(){
  leaving=!!history.state?.slovoFigure;
  dismiss();
  if(leaving)history.back()
 }
 // Only reopen a live picture. History holds no URL, exercise text or answers.
 window.addEventListener('popstate',ev=>{
  if(ev.state?.slovoFigure&&original?.closest('dialog[open]')){
   ev.stopImmediatePropagation();open(original,false)
  }else if(viewer.open||leaving){
   ev.stopImmediatePropagation();leaving=false;dismiss()
  }
 },true);
 viewer.oncancel=e=>{e.preventDefault();close()};
 let drag,panned=false;
 image.draggable=false;
 image.onpointerdown=e=>{
  panned=false;
  if(!level||e.pointerType!=='mouse'||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:area.scrollLeft,top:area.scrollTop};
  image.setPointerCapture(e.pointerId)
 };
 image.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!panned&&Math.hypot(dx,dy)<4)return;
  panned=true;area.scrollLeft=drag.left-dx;area.scrollTop=drag.top-dy
 };
 image.onlostpointercapture=()=>{drag=null};
 viewer.onclick=e=>{
  const action=e.target.closest('button')?.dataset.figure;
  if(action==='close'||e.target===viewer)return close();
  if(action==='in')layout(level+1);
  if(action==='out')layout(level-1);
  if(action==='fit')layout(0);
  if(e.target===image&&!panned){
   const r=area.getBoundingClientRect();
   layout(level?0:2,{x:e.clientX-r.left,y:e.clientY-r.top})
  }
 };
 viewer.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(dir){e.preventDefault();area.scrollBy(dir[0]*60,dir[1]*60);return}
  const step={'+':1,'=':1,'-':-1,'0':0}[e.key];
  if(step==null)return;
  e.preventDefault();layout(step?level+step:0)
 };
 image.onload=()=>layout();
 new ResizeObserver(()=>{if(viewer.open)requestAnimationFrame(()=>layout())}).observe(area);
 const selector='#panel img,dialog .math img';
 function enable(el){
  if(!el.matches(selector)||el.closest('a,button,#paper,#zoom'))return;
  el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-haspopup','dialog');
  const alt=el.alt?.trim();
  el.setAttribute('aria-label','Увеличить рисунок'+(alt&&!/^рисунок к (задаче|заданию)$/i.test(alt)?' · '+alt:''));
  el.dataset.enlarge=''
 }
 // Illustrations can arrive after the exercise, including after a retry.
 new MutationObserver(records=>{
  for(const r of records)for(const el of r.addedNodes){
   if(el.nodeType!==1)continue;
   if(el.tagName==='IMG')enable(el);
   else if(el.closest('dialog'))el.querySelectorAll('img').forEach(enable)
  }
 }).observe(document.body,{childList:true,subtree:true});
 for(const type of ['click','keydown'])document.addEventListener(type,e=>{
  if(!e.target.matches?.('img[data-enlarge]')||e.defaultPrevented)return;
  if(type==='keydown'&&(e.repeat||!['Enter',' '].includes(e.key)))return;
  e.preventDefault();e.stopPropagation();open(e.target,true)
 },true)
})();
