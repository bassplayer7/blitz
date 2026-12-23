// Whether things move. The system's Reduce Motion setting decides, until the visitor uses the button in the menu.
const mq=matchMedia('(prefers-reduced-motion: reduce)'),KEY='motion',told=new Set(),read=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
let choice=read();
export const still=()=>choice==='on'?false:choice==='off'||mq.matches;
export const onMotion=fn=>told.add(fn);
const b=document.createElement('button'),ICON={true:'M8 5v14l11-7z',false:'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z'};
b.type='button';b.id='motion';
const tell=()=>{const s=still(),c=document.documentElement.classList;c.toggle('still',s);c.toggle('moves',!s); // the stylesheets go by these
b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[s]}"/></svg>`;b.title=s?'Play motion':'Pause motion';b.setAttribute('aria-label',b.title);told.forEach(fn=>fn())};
b.onclick=()=>{choice=still()?'on':'off';try{localStorage.setItem(KEY,choice)}catch(e){}tell()};
mq.addEventListener('change',()=>{choice=null;try{localStorage.removeItem(KEY)}catch(e){}tell()}); // a new system setting wins over an old choice
addEventListener('storage',e=>{if(e.key===KEY){choice=read();tell()}});
document.querySelector('#menu a[href="/score/"]')?.before(b);tell();
