import SC from'./scene.js';
import{cl}from'./landscape.js';
const $=i=>document.getElementById(i),KEY='lift';
let limit=90,rounds=[],left=90,running=false,paused=false,end=0,iv=0,lock=null;
// same saved format as the old site: breakLimit, rounds, transientBreak, roundTimestamp. end is new: when a running break finishes
let back=0;
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');limit=parseInt(s.breakLimit)||90;left=limit;if((s.rounds||[]).length&&s.transientBreak!=null&&Date.now()-new Date(s.roundTimestamp)<432e5){rounds=s.rounds;left=s.transientBreak;paused=true;if(s.end&&s.end-Date.now()>-6e5){left=Math.ceil((s.end-Date.now())/1000);back=s.end}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({breakLimit:limit,rounds,transientBreak:left,roundTimestamp:new Date(),end:running?end:null}))}catch(e){}};
const awake=async on=>{try{if(on&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}else if(!on&&lock){lock.release();lock=null}}catch(e){lock=null}};
const PINE='<svg viewBox="0 0 17 28"><path d="M8.500 0l4 8h-2l4 7h-2.500l4.500 8H9.800v5H7.200v-5H.5L5 15H2.500l4-7h-2z"/></svg>';
function show(){const on=rounds.length>0,over=left<0;
const d=over?'+'+-left:''+left;$('num').innerHTML=[...d].map(c=>`<span>${c}</span>`).join('');$('num').ariaLabel=over?`${-left} seconds over`:`${left} seconds`;$('num').style.setProperty('--n',d.length);
const say=!on?'Ready':paused?'Paused':over?'Time to lift':'Rest';if($('say').textContent!==say)$('say').textContent=say;
$('count').textContent=on?`${rounds.length} round${rounds.length===1?'':'s'} completed`:'Tap anywhere when you finish a set';
const t=$('trees'),n=Math.min(rounds.length,15);while(t.children.length>n)t.lastChild.remove();while(t.children.length<n)t.insertAdjacentHTML('beforeend',PINE);
const past=rounds.slice(1).slice(-4).map(r=>limit-r.dur+'s');$('past').textContent=past.length?'Last breaks: '+past.join(', '):'';
$('set').hidden=on;$('act').hidden=!on;$('go').textContent=paused?'Resume break':'Start break';$('pause').textContent=paused?'Resume':'Pause';
if(document.activeElement!==$('len'))$('len').value=limit;
SC.fire=over&&!paused;SC.speed=running?1.8:0;SC.look([4,3,0],on?1-Math.max(0,left)/limit:1);SC.kick()}
function tick(){const l=Math.ceil((end-Date.now())/1000);if(l!==left){left=l;if(left%5===0)save();show()}}
function run(at){clearInterval(iv);end=at||Date.now()+left*1000;running=true;paused=false;iv=setInterval(tick,200);awake(true)}
function start(){if(document.activeElement===$('len')){$('len').blur();return}
if(paused)run();else{rounds.push({dur:left});left=limit;run()}save();show()}
function hold(){if(paused)run();else{tick();clearInterval(iv);running=false;paused=true;awake(false)}save();show()}
function clear(){clearInterval(iv);rounds=[];running=paused=false;left=limit;awake(false);save();show()}
function setLen(v){limit=Math.min(999,Math.max(5,parseInt(v)||90));left=limit;save();show();$('len').value=limit}
$('tap').onclick=start;$('go').onclick=start;$('pause').onclick=hold;$('clear').onclick=clear;
$('less').onclick=()=>setLen(limit-15);$('more').onclick=()=>setLen(limit+15);$('len').onfocus=e=>e.target.select();$('len').onblur=e=>setLen(e.target.value);$('len').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();start()}});
addEventListener('pagehide',()=>{if(rounds.length)save()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running){tick();awake(true)}});
const bare=['say','rounds','past','num'].map($);SC.text(()=>bare);if(back)run(back);show();
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
