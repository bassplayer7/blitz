import{root,mq,cl,ss,mixo,SKY,landscape}from'./landscape.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// each post gets its own small landscape, drawn from its title
const PAL=[['#8fbccb','#f9e3bd','#fff3cf','#8fa9a0','#4d7263','#1f3a31'],['#e9b487','#fbe6c4','#fff6dc','#b08a78','#6a5f5c','#26302f'],['#6d8fb0','#f3cfb4','#ffe9c9','#7f8ba0','#48596b','#1c2b33'],['#a9c9b8','#f4efcf','#fffbe2','#86a68f','#4b7257','#1d382b']];
function cover(t,n){let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);const R=()=>{h=Math.imul(h^h>>>15,2246822507)^Math.imul(h^h>>>13,3266489909);return(h>>>0)/4294967296},p=PAL[n%4],W=640,H=132,f=n=>n.toFixed(1),id='g'+(h>>>0);
let o=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/><circle cx="${f(120+R()*400)}" cy="${f(46+R()*26)}" r="${f(15+R()*12)}" fill="${p[2]}"/>`;
for(let l=0;l<3;l++){const n=[7,9,12][l],b=[62,84,106][l],a=[44,34,20][l],st=W/n,pt=[];for(let i=-1;i<=n+1;i++)pt.push([i*st+(R()-.5)*st*.5,b-(i%2?R()*.35:.5+R()*.5)*a+8]);
for(let i=0;i<pt.length-1;i++){const[q,w]=[pt[i],pt[i+1]],m=(q[0]+w[0])/2+(R()-.5)*st*.4;for(const[g,x]of[[[q,w,[m,H]],w[1]<q[1]?.12:-.02],[[q,[q[0],H],[m,H]],.04],[[w,[w[0],H],[m,H]],-.04]]){const d=g.map(v=>v.map(f).join()).join(' ');o+=`<polygon points="${d}" fill="${p[3+l]}" stroke="${p[3+l]}"/><polygon points="${d}" fill="${x>0?'#fff':'#000'}" opacity="${Math.abs(x)}"/>`}}}
for(let i=0;i<26;i++){const x=R()*W,y=122+R()*12,z=14+R()*20;o+=`<path d="M${f(x)} ${f(y-z)}l${f(z*.24)} ${f(z*.55)}h${f(-z*.1)}l${f(z*.2)} ${f(z*.6)}h${f(-z*.68)}l${f(z*.2)} ${f(-z*.6)}h${f(-z*.1)}z" fill="${p[5]}"/>`}
return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">${o}</svg>`}
$$('.post').forEach(a=>a.querySelector('.cover').innerHTML=cover(a.querySelector('h2').textContent,+a.dataset.tone||0));
const many=(n,u)=>`${n} ${u}${n===1?'':'s'} ago`;
function ago(iso){const[y,m,d]=iso.split('-').map(Number),n=new Date(),days=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(y,m-1,d))/864e5);
if(days<1)return'Today';if(days<2)return'Yesterday';if(days<7)return many(days,'day');if(days<31)return many(Math.floor(days/7),'week');if(days<365)return many(Math.max(1,Math.floor(days/30.44)),'month');return many(Math.floor(days/365.25)||1,'year')}
for(const t of $$('.meta time')){t.title=t.textContent;t.lastChild.textContent=ago(t.dateTime)}
if('IntersectionObserver'in window){root.classList.add('js');const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -22% 0px'});$$('mark').forEach(m=>seen.observe(m))}
const land=landscape($('#land'),$('#stars'));
const F=106;let nar=false,W,Hh,total=1,heads=[],plates=[],apps,cur=scrollY,vel=0,dip=0,dv=0,mx=0,my=0,tx=0,ty=0,raf=0;
const off=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y};
function size(){W=innerWidth;Hh=innerHeight;land.size();
for(const e of $$('h2')){const cs=getComputedStyle(e),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),t=e.dataset.t||=e.textContent;e.setAttribute('aria-label',t);e.style.setProperty('--w',F);const words=t.split(' '),fill=max=>{e.textContent='';let l,wide=0;for(const w of words){const o=l?.textContent;if(l){l.textContent=o+' '+w;if(l.offsetWidth<=max)continue;l.textContent=o}l=document.createElement('span');l.textContent=w;e.append(l)}for(const c of e.children)wide=Math.max(wide,c.offsetWidth);return[e.children.length,wide]};
let max=e.clientWidth-pad,[n]=fill(max),best=max;for(let m=max;m>max*.4;m-=12){const[c,wd]=fill(m);if(c>n||wd>max)break;best=m}fill(best)}
for(const e of $$('h1')){e.style.setProperty('--fs','100px');e.style.setProperty('--w',F);const w=Math.max(...[...e.querySelectorAll('span')].map(s=>s.offsetWidth));e.style.setProperty('--fs',Math.min(e.parentNode.clientWidth*.99/w*100,Hh*(W>1040?.2:.135))+'px')}
total=Math.max(1,document.body.offsetHeight-Hh);heads=$$('h1,h2').map(e=>({e,y:off(e.closest('article,section')),h:e.offsetHeight}));nar=matchMedia('(max-width:1040px)').matches;$$('.plate,.post').forEach(e=>e.style.transform='');plates=$$(nar?'.post,.app':'.plate,.app').map(e=>({e,y:off(e),h:e.offsetHeight,app:e.matches('.app')}));apps={y:off($('#apps'))};
wake()}
const S=[0,.2,.47,.72,.93];
function sky(){const f=cl(cur/total);let i=0;while(i<3&&f>S[i+1])i++;const t=ss(((f-S[i])/(S[i+1]-S[i])-.3)/.62),a=SKY[i];return mixo(a,SKY[i+1],t)}
// With Reduce Motion on, everyone still walks and the page still eases into the valley, but slowly, and nothing tilts, swoops or slides
let calm=false,drawn=0;
function frame(t){raf=0;const still=mq.matches,d=scrollY-cur;if(calm&&t-drawn<30)return kick();drawn=t; // while nobody scrolls, only the landscape is redrawn, at about 30 frames a second
cur+=still?d:d*.11;if(Math.abs(d)<.2)cur=scrollY;
const nv=still?0:cl(d/Hh,-1,1);dv+=(nv*.05-dip)*.09;dv*=.82;dip+=dv;mx+=(tx-mx)*.06;my+=(ty-my)*.06;
land.draw(sky(),{z:30+cur/Hh*(still?7:24),mx,my,pitch:dip+my*-.02,still});$('#stars').style.transform=`translate(${-mx*14}px,${-cur/total*45}px)`;
if(calm)return kick();
heads.forEach((h,i)=>{if(still){if(!i){const o=1-ss((cur/Hh-.015)/.18);h.e.style.opacity=o;h.e.style.visibility=o<.01?'hidden':''}h.e.style.setProperty('--w',F);return}
if(!i){h.e.style.transform=nar?'':`translateY(${Math.min(cur,Hh)}px)`;const o=1-ss((cur/Hh-.015)/(nar?.16:.21));h.e.style.opacity=o;h.e.style.visibility=o<.01?'hidden':'';h.e.style.setProperty('--w',F-30*cl(cur/Hh*1.5))}
else{const p=(cur+Hh-h.y)/Hh;h.e.style.setProperty('--w',76+(F-76)*ss(p/.75))}});
for(const p of plates){const q=(cur+Hh-p.y)/Hh,o=still?1:ss(q/.42);p.e.style.setProperty('--g',(still?60:-20+q*75)+'%');p.e.style.transform=still?'':p.app?`perspective(1600px) translateY(${(1-o)*70}px) rotateY(${mx*5}deg) rotateX(${(1-o)*24-my*3}deg)`:o>.999?'none':`perspective(1300px) translateY(${(1-o)*70}px) rotateX(${(1-o)*-Math.min(40,(nar?7000:10500)/p.h)}deg)`}
const ap=still?.5:cl((cur+Hh*.8-apps.y)/(Hh*.6));$('.fan').style.setProperty('--f',still?17:ss(ap*1.4)*19);$('#sec').textContent=still?90:Math.round(90-ap*52);
calm=cur===scrollY&&Math.abs(dip)+Math.abs(dv)<=2e-4&&Math.abs(tx-mx)+Math.abs(ty-my)<=.002;kick()}
const kick=()=>{raf||=requestAnimationFrame(frame)},wake=()=>{calm=false;kick()};
$$('details').forEach(d=>d.addEventListener('toggle',size));addEventListener('scroll',wake,{passive:true});addEventListener('resize',size);mq.addEventListener('change',wake);
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||mq.matches)return;tx=e.clientX/W*2-1;ty=e.clientY/Hh*2-1;wake()},{passive:true});
size();document.fonts.load('340 19px "Newsreader"').then(size);document.fonts.ready.then(size);document.fonts.load('800 40px "Mona Sans"').then(size);document.fonts.addEventListener('loadingdone',size);new ResizeObserver(()=>{if(innerWidth!==W)size()}).observe(document.body);
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
