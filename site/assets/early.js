// Runs before the page is drawn, so nothing starts moving and then stops, or the other way round. motion.js takes over from here.
(()=>{let m=null;try{m=localStorage.getItem('motion')}catch(e){}
document.documentElement.classList.add(m==='on'?'moves':m==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'moves')})();
