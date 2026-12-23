// Landscape controller for the apps: look() sets the time of day, go() drives, fire is overtime red, speed is a steady cruise.
import{mq,cl,mixo,SKY,landscape}from'./landscape.js';
const land=landscape(document.getElementById('land'),document.getElementById('stars'));
let now=SKY[0],want=SKY[0],z=30,zt=30,raf=0,last=0,first=true;
function frame(t){raf=0;if(api.speed&&t-last<30&&!first)return kick(); // cruise at about 30 frames a second to spare the battery
const dt=Math.min(.1,(t-last)/1000||.016);last=t;const still=mq.matches,e=first||still?1:1-Math.exp(-dt*3.2);first=false;
if(!still)zt+=api.speed*dt;now=mixo(now,want,e);z+=(zt-z)*(still?1:1-Math.exp(-dt*3));let k=now;
if(api.fire)k=mixo(now,SKY[5],still?1:.82+.18*Math.sin(t/480));
land.draw(k,{z,still});const far=Math.abs(zt-z)>.01||['top','hor'].some(c=>now[c].some((v,i)=>Math.abs(v-want[c][i])>.002))||Math.abs(now.y-want.y)>.002;
if(far||(!still&&(api.speed||api.fire)))kick()}
const kick=()=>{raf||=requestAnimationFrame(frame)};
const api={speed:0,fire:false,kick,look(list,f){f=cl(f)*(list.length-1);const i=Math.min(list.length-2,Math.floor(f));want=mixo(SKY[list[i]],SKY[list[i+1]],f-i);kick()},go(v){zt=30+v;kick()}};
const size=()=>{land.size();kick()};
addEventListener('resize',size);mq.addEventListener('change',kick);size();
export default api;
