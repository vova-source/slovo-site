'use strict';
((A)=>{
 const pending=new Map();
 const source=n=>A.ru?homework[n]:byN[n];
 const key=t=>A.ru?t.bankId:t[0];
 const solution=t=>A.ru?t.why:t[5];
 A.solutionPath=n=>A.ru&&n===27?null:'data/solutions/'+n+'.js?v=1';
 // Only the script for this request may supply its data, including after a timeout.
 A.hydrate=(n,items)=>{
  const job=pending.get(n);
  if(job&&job.script===document.currentScript)job.items=items
 };
 A.ensure=n=>{
  if(!Number.isInteger(n)||!source(n))return Promise.reject(Error('Unknown lesson'));
  const current=pending.get(n);
  if(current)return current.promise;
  const rows=source(n).filter(t=>solution(t)?.chunk===n);
  if(!rows.length)return Promise.resolve();
  const script=document.createElement('script'),job={script};
  pending.set(n,job);
  job.promise=new Promise((resolve,reject)=>{
   const finish=ok=>{
    if(pending.get(n)!==job)return;
    clearTimeout(timer);
    script.onload=script.onerror=null;
    pending.delete(n);script.remove();
    if(ok)resolve();else reject(Error('Lesson unavailable'))
   };
   const timer=setTimeout(()=>finish(false),30000);
   script.src=A.solutionPath(n);
   script.onload=()=>{
    const complete=rows.every(t=>{
     const body=job.items?.[key(t)];
     return typeof body==='string'&&body.length===solution(t).length
    });
    if(!complete)return finish(false);
    for(const row of rows){
     const value=job.items[key(row)];
     if(A.ru)row.why=value;else row[5]=value
    }
    finish(true)
   };
   script.onerror=()=>finish(false);
   try{document.head.append(script)}catch{finish(false)}
  });
  return job.promise
 };
 // A review may build its HTML before the student answers or inside closed details.
 // Start loading only when the actual solution is mounted and expanded.
 class SlovoSolution extends HTMLElement{
  connectedCallback(){this.openIfNeeded()}
  disconnectedCallback(){this.detach()}
  detach(){
   this.waitFor?.removeEventListener('toggle',this.recheck);
   this.waitFor=null
  }
  openIfNeeded(){
   this.detach();
   if(!this.isConnected||this.started)return;
   this.waitFor=this.closest('details:not([open])');
   if(this.waitFor){
    this.recheck??=()=>this.openIfNeeded();
    this.waitFor.addEventListener('toggle',this.recheck);
    return
   }
   this.started=true;this.draw()
  }
  async draw(){
   this.setAttribute('aria-busy','true');
   this.textContent='Загружаю разбор…';
   const slow=setTimeout(()=>{if(this.isConnected)this.textContent='Разбор загружается дольше обычного…'},5000);
   try{
    const n=Number(this.dataset.lesson),id=Number(this.dataset.problem);
    await A.ensure(n);
    if(!this.isConnected){this.started=false;return}
    const row=A.ru?source(n).find(t=>key(t)===id):ids.get(id);
    const body=row&&solution(row);
    if(typeof body!=='string')throw Error('Missing solution');
    this.innerHTML=A.ru?rich(body):math(body)
   }catch{
    if(!this.isConnected){this.started=false;return}
    this.textContent=navigator.onLine?'Не удалось загрузить разбор. ':'Нет связи. Проверь подключение. ';
    const retry=document.createElement('button');
    retry.type='button';retry.className='axBtn';retry.textContent='Повторить загрузку';
    retry.onclick=()=>this.draw();this.append(retry)
   }finally{clearTimeout(slow);this.removeAttribute('aria-busy')}
  }
 }
 customElements.define('slovo-solution',SlovoSolution);
 A.lazy=meta=>'<slovo-solution data-lesson="'+Number(meta.chunk)+'" data-problem="'+Number(meta.id)+'" aria-live="polite"></slovo-solution>';
})(School);
