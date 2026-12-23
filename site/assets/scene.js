// Landscape controller for the apps: look() sets the time of day, go() drives, fire is overtime red, speed is a steady cruise.
import{still as paused,onMotion,cl,mixo,SKY,landscape}from'./landscape.js';
let bare=()=>[];const land=landscape(document.getElementById('land'),document.getElementById('stars'),{text:()=>bare(),redraw:()=>kick()});
let now=SKY[0],want=SKY[0],z=30,zt=30,raf=0,last=0,first=true,far=true;
function frame(t){raf=0;if((api.speed||!far)&&t-last<30&&!first)return kick(); // about 30 frames a second is plenty, and spares the battery
const dt=Math.min(.1,(t-last)/1000||.016);last=t;const still=paused(),e=first||still?1:1-Math.exp(-dt*3.2);first=false;
if(!still)zt+=api.speed*dt;now=mixo(now,want,e);if(!still)z+=(zt-z)*(1-Math.exp(-dt*3));let k=now;
if(api.fire)k=mixo(now,SKY[5],still?1:.82+.18*Math.sin(t/480));
land.draw(k,{z,still});far=Math.abs(zt-z)>.01||['top','hor'].some(c=>now[c].some((v,i)=>Math.abs(v-want[c][i])>.002))||Math.abs(now.y-want.y)>.002;
if(!still)kick()}
const kick=()=>{raf||=requestAnimationFrame(frame)};
const api={speed:0,fire:false,kick,text(fn){bare=fn},look(list,f){f=cl(f)*(list.length-1);const i=Math.min(list.length-2,Math.floor(f));want=mixo(SKY[list[i]],SKY[list[i+1]],f-i);kick()},go(v){zt=30+v;far=true;kick()}};
const size=()=>{land.size();kick()};
addEventListener('resize',size);onMotion(kick);size();
export default api;
