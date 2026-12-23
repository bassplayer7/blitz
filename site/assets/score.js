import SC from'./scene.js';
import{cl}from'./landscape.js';
const $=i=>document.getElementById(i),KEY='blitz',COL={blue:'#3d9bf0',yellow:'#fdd835',green:'#5cbf62',orange:'#ff7540'},NAMES=Object.keys(COL);
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const PLUS='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',MINUS='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
let G,nodes=new Map();
const sg=(n,plus)=>(n<0?'−':plus&&n>0?'+':'')+Math.abs(n);
const blank=()=>({players:[],score:75,rounds:[],undo:[],partial:[]});
const nextId=()=>Math.max(0,...G.players.map(p=>p.id))+1;
const mk=(name='')=>({id:nextId(),name,currentScore:0,color:NAMES[G.players.length?(NAMES.indexOf(G.players.at(-1).color)+1)%4:0],allScores:[],lastRecordedRound:0});
// same saved format as the current site, so games in progress carry over
function load(){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}G=blank();
if(raw)try{const d=JSON.parse(raw);G={...G,...d,partial:d.partial||[]};G.score=parseInt(G.score)||75;G.players=(d.players||[]).map((p,i)=>({id:p.id??i+1,name:p.name||'',currentScore:parseInt(p.currentScore)||0,color:COL[p.color]?p.color:NAMES[i%4],allScores:p.allScores||[],lastRecordedRound:p.lastRecordedRound||0}))}catch(e){G=blank()}
if(!G.players.length)G.players.push(mk())}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const top=()=>Math.max(...G.players.map(p=>p.currentScore)),any=()=>G.players.some(p=>p.currentScore!==0||p.allScores.length),leaders=()=>any()?G.players.filter(p=>p.currentScore===top()):[];
function closeRound(){for(const p of G.players)if(!G.partial.some(x=>x.id===p.id))G.partial.push({id:p.id,round:++p.lastRecordedRound,score:p.currentScore,n:0});G.rounds.push({players:G.partial});G.partial=[];return checkWin()}
function checkWin(){const l=leaders();if(top()<G.score||!l.length)return;if(l.length>1){$('live').textContent='It is tied. Play another round.';return}setTimeout(()=>celebrate(l[0]),900)}
function score(p,v){if(!v)return;let hit=G.partial.find(x=>x.id===p.id);
if(hit&&Date.now()-(p.at||0)>6e4){closeRound();hit=null} // a second score within a minute counts as a correction, not a new round
p.at=Date.now();p.currentScore+=v;p.allScores.push({round:v,total:p.currentScore});G.undo.push(p.id);
if(hit){hit.n++;hit.score=p.currentScore}else G.partial.push({id:p.id,round:++p.lastRecordedRound,score:p.currentScore,n:1});
if(G.partial.length>=G.players.length)closeRound();
const i=nodes.get(p.id).querySelector('.tot i');i.textContent=(v>0?'+':'−')+Math.abs(v);i.classList.remove('on');void i.offsetWidth;i.classList.add('on');
$('live').textContent=`${p.name}: ${p.currentScore}`;sync()}
function undo(){const id=G.undo.pop(),p=G.players.find(x=>x.id===id);if(!p)return sync();const s=p.allScores.pop();if(s)p.currentScore-=parseInt(s.round)||0;
if(!G.partial.length&&G.rounds.length){const l=G.rounds.pop();G.partial=l.players.filter(x=>x.n||x.n===undefined).map(x=>({...x,n:x.n||1}));for(const x of l.players)if(x.n===0){const q=G.players.find(y=>y.id===x.id);if(q)q.lastRecordedRound--}}
const h=G.partial.find(x=>x.id===id);if(h&&--h.n<1){G.partial=G.partial.filter(x=>x!==h);p.lastRecordedRound--;p.at=0}
$('live').textContent=`Undone. ${p.name}: ${p.currentScore}`;sync()}
const clearScores=()=>{for(const p of G.players)Object.assign(p,{currentScore:0,allScores:[],lastRecordedRound:0,at:0});G.rounds=[];G.undo=[];G.partial=[];sync()};
function ask(q,yes,fn){$('askq').textContent=q;$('yes').textContent=yes;$('yes').onclick=()=>{$('ask').close();fn()};$('ask').showModal()}
$('no').onclick=()=>$('ask').close();
function remove(p){const go=()=>{G.players=G.players.filter(x=>x!==p);G.partial=G.partial.filter(x=>x.id!==p.id);G.undo=G.undo.filter(x=>x!==p.id);if(!G.players.length)G.players.push(mk());if(G.partial.length&&G.partial.length>=G.players.length)closeRound();sync()};p.allScores.length?ask(`Remove ${p.name} and their scores?`,'Remove',go):go()}
function card(p){const n=el(`<li class="p"><button type="button" class="nm"><b></b><small></small></button>
<div class="ed"><input placeholder="Player's name" aria-label="Player's name" maxlength="24" autocomplete="off"><div class="sw" role="group" aria-label="Card color">${NAMES.map(c=>`<button type="button" data-c="${c}" style="--s:${COL[c]}" aria-label="${c}"></button>`).join('')}</div><div class="btns"><button type="button" class="ok">Done</button><button type="button" class="rm">Remove player</button></div></div>
<button type="button" class="tot" aria-expanded="false"><span></span><i aria-hidden="true"></i></button>
<form class="e"><button type="button" class="mi">${MINUS}</button><input type="tel" class="pt" placeholder="Points" autocomplete="off" maxlength="5"><button class="pl">${PLUS}</button></form>
<div class="hs" hidden></div><button type="button" class="cut">Remove</button></li>`),q=s=>n.querySelector(s),pt=q('.pt'),nm=q('.ed input');
p.edit=!p.name;nm.value=p.name;
const take=s=>{const v=Math.abs(parseInt(pt.value.replace(/[^\d]/g,''))||0)*s;pt.value='';score(p,v)};
const done=()=>{p.name=nm.value.trim()||'Player '+(G.players.indexOf(p)+1);nm.value=p.name;p.edit=false;sync()};
for(const b of n.querySelectorAll('.e button'))b.addEventListener('pointerdown',e=>e.preventDefault());
q('.mi').onclick=()=>take(-1);q('.e').onsubmit=e=>{e.preventDefault();if(!pt.value)return pt.focus();take(1);const all=[...document.querySelectorAll('.pt')],i=all.indexOf(pt);if(document.activeElement===pt)all[(i+1)%all.length].focus()};
pt.addEventListener('blur',e=>{if(pt.value&&e.relatedTarget?.classList.contains('pt'))take(1)});
q('.nm').onclick=()=>{p.edit=true;sync();nm.focus()};q('.ok').onclick=done;nm.onkeydown=e=>{if(e.key==='Enter'){done();pt.focus()}};nm.oninput=()=>{p.name=nm.value.trim();save()};
for(const b of n.querySelectorAll('.sw button'))b.onclick=()=>{p.color=b.dataset.c;sync()};
q('.rm').onclick=q('.cut').onclick=()=>remove(p);q('.tot').onclick=()=>{p.open=!p.open&&p.allScores.length>0;sync()};
let x0=null,y0;n.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){x0=e.clientX;y0=e.clientY}});n.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>50&&Math.abs(e.clientY-y0)<40)n.classList.toggle('sl',d<0);x0=null});
return n}
function sync(){const l=leaders(),t=any()?top():0,ul=$('players');
for(const[id,n]of nodes)if(!G.players.some(p=>p.id===id)){n.remove();nodes.delete(id)}
for(const p of G.players){let n=nodes.get(p.id);if(!n){n=card(p);nodes.set(p.id,n);ul.append(n)}const q=s=>n.querySelector(s);
n.style.setProperty('--c',COL[p.color]);q('.nm b').textContent=p.name;q('.nm small').textContent=l.includes(p)?(l.length>1?'tied':'leading'):'';q('.nm').hidden=p.edit;q('.ed').hidden=!p.edit;
q('.tot span').textContent=String(p.currentScore).replace('-','−');q('.tot').setAttribute('aria-label',`${p.name||'Player'} has ${p.currentScore} points. Show every round.`);
q('.pt').setAttribute('aria-label',`Points for ${p.name||'player'}`);q('.mi').setAttribute('aria-label',`Subtract points from ${p.name||'player'}`);q('.pl').setAttribute('aria-label',`Add points to ${p.name||'player'}`);
for(const b of n.querySelectorAll('.sw button'))b.setAttribute('aria-pressed',b.dataset.c===p.color);
p.open=p.open&&p.allScores.length>0;q('.tot').setAttribute('aria-expanded',!!p.open);const h=q('.hs');h.hidden=!p.open;if(p.open)h.innerHTML='<table><tr><th>Points</th><th>Total</th></tr>'+p.allScores.map(s=>`<tr><td>${sg(parseInt(s.round)||0,1)}</td><td>${sg(parseInt(s.total)||0)}</td></tr>`).join('')+'</table>'}
$('left').textContent=Math.max(0,G.score-t);$('lead').textContent=l.length>1?'Tied!':l[0]?.name||'';$('leadbox').hidden=!l.length;$('round').textContent=G.rounds.length+1;
$('fin').hidden=!(any()&&t>=G.score);$('undo').disabled=!G.undo.length;$('zero').disabled=!any();if(document.activeElement!==$('goal'))$('goal').value=G.score;
flags();view();save()}
const view=()=>{const f=cl((any()?top():0)/G.score);SC.look([0,1,2,3,4],f**1.7);SC.go(f*80+scrollY/innerHeight*10)};
let cw=0;const at=t=>{const W=cw,H=$('climb').clientHeight,x=22+t*(W*.86-22);return[x,H-20-(H-88)*(t**1.35)+Math.sin(t*15)*4]};
function hill(){const b=$('climb'),W=cw=b.clientWidth,H=b.clientHeight;if(!W)return;const k=[];for(let i=0;i<=10;i++)k.push(at(i/10));const e=[W+30,H*.66];k.push([W*.93,H*.5],e);k.unshift([-20,H-12]);
let s='';for(let i=0;i<k.length-1;i++){const[a,c]=[k[i],k[i+1]],m=[(a[0]+c[0])/2+(i%2?9:-9),H+30];[[a,c,m],[a,[a[0],H+30],m],[c,[c[0],H+30],m]].forEach((g,j)=>{s+=`<polygon points="${g.map(v=>v.map(n=>n.toFixed(1)).join()).join(' ')}" fill="${['#5d8a72','#4d7263','#3f6355'][(i+j)%3]}" stroke="#4d7263" stroke-width=".6"/>`})}
for(let i=0;i<W/15;i++){const x=(i*47.3)%W,h=12+(i*7)%15,y=H-2+(i%3)*2;s+=`<path d="M${x} ${y-h}l${h*.28} ${h}h${-h*.56}z" fill="#1f3a31"/>`}
b.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${s}<g id="flags"></g></svg>`;flags()}
function flags(){const g=$('flags');if(!g)return;const ns='http://www.w3.org/2000/svg',seen=new Set(),used=[];
for(const p of [...G.players].sort((a,b)=>a.currentScore-b.currentScore)){const id='f'+p.id;seen.add(id);let f=$(id);if(!f){f=document.createElementNS(ns,'g');f.id=id;f.innerHTML='<path d="M0 0v-40" stroke="#0a0d0e" stroke-width="2.500"/><path d="M1 -41h30l-7 10 7 10H1z" stroke="#0a0d0e" stroke-width="1.500"/><text x="7" y="-26"></text>';g.append(f)}
f.lastChild.previousSibling.setAttribute('fill',COL[p.color]);f.lastChild.textContent=(p.name||'?')[0].toUpperCase();let[x,y]=at(cl(p.currentScore/G.score));f.style.transform=`translate(${x}px,${y+2}px)`;g.append(f)}
for(const c of[...g.children])if(!seen.has(c.id))c.remove()}
function celebrate(p){const w=$('win');if(w.open||!G.players.includes(p)||p.currentScore<G.score)return;w.style.setProperty('--w',COL[p.color]);$('who').textContent=`${p.name} wins`;$('how').textContent=`${p.currentScore} points in ${G.rounds.length} round${G.rounds.length===1?'':'s'}. Congratulations!`;
const k=[[0,150],[70,112],[130,132],[205,70],[262,100],[330,34],[400,92],[455,74],[520,128],[560,116]];let s='<rect y="-8" width="560" height="218" fill="#16293a"/>';for(let i=0;i<46;i++)s+=`<circle cx="${(i*97)%560}" cy="${(i*41)%110}" r="${i%7?1:1.8}" fill="#fff" opacity="${.3+(i%5)*.15}"/>`;
s+='<circle cx="446" cy="46" r="20" fill="#fff3cf"/>';for(let i=0;i<k.length-1;i++){const m=[(k[i][0]+k[i+1][0])/2+8,215];[[k[i],k[i+1],m],[k[i],[k[i][0],215],m],[k[i+1],[k[i+1][0],215],m]].forEach((t,j)=>s+=`<polygon points="${t.map(v=>v.join()).join(' ')}" fill="${['#3f6d72','#2c5158','#21414a'][(i+j)%3]}"/>`)}
for(let i=0;i<34;i++){const x=(i*53)%560,h=26+(i*11)%30;s+=`<path d="M${x} ${212-h}l${h*.27} ${h}h${-h*.54}z" fill="#0c1d22"/>`}
s+=`<path d="M330 36v-32" stroke="#0a0d0e" stroke-width="3"/><path d="M331 3h34l-8 9 8 9h-34z" fill="${COL[p.color]}"/>`;w.querySelector('.art').innerHTML=`<svg viewBox="0 -8 560 218" preserveAspectRatio="xMidYMin slice">${s}</svg>`;
$('fall').innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${(i*37)%100}%;background:${Object.values(COL)[i%4]};--r:${(i%2?1:-1)*(200+i*23)}deg;animation-delay:${(i*83)%1100}ms"></i>`).join('');w.showModal()}
$('again').onclick=()=>{$('win').close();clearScores()};$('keep').onclick=()=>$('win').close();
$('fin').onclick=()=>{const l=leaders();if(l.length>1)return ask('It is tied. Play another round to break the tie.','OK',()=>{});if(G.partial.length)closeRound();else celebrate(l[0]);sync()};
$('add').onclick=()=>{const p=mk();G.players.push(p);sync();nodes.get(p.id).querySelector('.ed input').focus()};$('undo').onclick=undo;
$('zero').onclick=()=>ask('Clear all scores and keep the players?','Clear scores',clearScores);
$('new').onclick=()=>ask('Clear this game, including the players, and start over?','Reset game',()=>{const s=G.score;G=blank();G.score=s;G.players.push(mk());for(const n of nodes.values())n.remove();nodes.clear();sync();document.querySelector('.ed input').focus()});
$('goal').onfocus=e=>e.target.select();$('goal').onchange=e=>{G.score=Math.max(1,parseInt(e.target.value)||75);e.target.value=G.score;sync()};$('goal').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
const bare=document.querySelectorAll('h1,dl>div');SC.text(()=>bare);addEventListener('scroll',view,{passive:true});load();sync();new ResizeObserver(hill).observe($('climb'));
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
