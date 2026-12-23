// Shows the break in progress on the Timer button, so it stays in view on every other page.
// moving quickly between pages cuts the page change short, which is fine
for(const n of['pageswap','pagereveal'])addEventListener(n,e=>{const v=e.viewTransition;if(v&&document.documentElement.classList.contains('still'))v.skipTransition();if(v)for(const k of['ready','finished'])v[k].catch(()=>{})});
const link=document.querySelector('#menu a[href="/lift"]');
if(link&&!link.hasAttribute('aria-current')){
  let out=null;
  const show=()=>{let s=null;try{s=JSON.parse(localStorage.getItem('lift')||'null')}catch(e){}
    const left=s&&s.end?Math.ceil((s.end-Date.now())/1000):null,on=left!==null&&left>-600; // the timer page gives up on a break at the same point
    if(!on){out?.remove();out=null;link.classList.remove('over');link.removeAttribute('aria-label');return}
    if(!out){out=document.createElement('output');out.setAttribute('aria-live','off');link.append(out)}
    const t=left<0?'+'+-left:''+left;if(out.textContent!==t)out.textContent=t;
    link.classList.toggle('over',left<0);link.setAttribute('aria-label',left<0?`Timer, ${-left} seconds over`:`Timer, ${left} seconds left`)};
  show();setInterval(show,250);addEventListener('storage',show);addEventListener('pageshow',show);
}
