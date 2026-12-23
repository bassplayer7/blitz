// The faceted mountains and pines behind every page: sky palettes plus one WebGL2 draw function.
import{wildlife}from'./wildlife.js';
export{still,onMotion}from'./motion.js';
export const root=document.documentElement;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>(x=cl(x))*x*(3-2*x);
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v*255))},${a})`;
export const mixo=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>v+(b[k][i]-v)*t):a[k]+(b[k]-a[k])*t;return o};
// morning, midday, dusk, blue hour, night, overtime
export const SKY=[['#7aa5b6','#f7ddb6','#ffdf9c',.64,.50,1,0,1],['#8fb4c3','#eef0e3','#fffbe8',.30,.12,1.05,0,.95],['#413a5a','#ec9f6b','#ffbd78',.34,.60,1.1,0,.7],['#0f2134','#4b7088','#9cc0dc',.7,.5,.65,.35,.6],['#03070a','#11202a','#6f93a8',.75,.2,.26,1,.5],['#4a0c08','#b92d17','#ff8a4a',.5,.56,1.1,.2,.4]].map(t=>({top:hex(t[0]),hor:hex(t[1]),sun:hex(t[2]),x:t[3],y:t[4],p:t[5],n:t[6],l:t[7]}));
export const path=z=>Math.sin(z*.021)*15+Math.sin(z*.047)*5; // must match path() in the vertex shader
const VS=`#version 300 es
precision highp float;
in vec3 a;uniform vec3 cam;uniform mat3 R;uniform vec2 pr;uniform float hz,tree;out vec3 P;out float tip;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float path(float z){return sin(z*.021)*15.+sin(z*.047)*5.;}
float road(vec2 q){float u=max(51.-q.y,0.);return length(vec2(q.x-path(min(q.y,51.))-9.-.02*u*u,max(q.y-51.,0.)))/length(vec2(1.,.04*u));} // how far from the middle of the road out of the parking lot. Must match road() in wildlife.js
float hill(vec2 q){float d=abs(q.x-path(q.y)),r=1.-abs(2.*ns(q*.021+50.)-1.),r2=1.-abs(2.*ns(q*.052+90.)-1.);
float m=smoothstep(4.,66.,d)*mix(.5,1.,smoothstep(70.,150.,q.y));
return mix(.35,m*(r*r*22.+r2*8.)+ns(q*.3+20.)*(.5+2.8*m)+smoothstep(5.,14.,d)*2.,smoothstep(1.,2.7,length(vec2(q.x-path(q.y)-sin(q.y*.13)*.9-6.6,q.y-51.)/vec2(7.,4.6)))*smoothstep(2.4,13.,road(q)));} // level where the trucks park and drive
void main(){
if(tree<.5){const float C=2.6;vec2 g=a.xz+2.*floor(cam.xz/C/2.);vec2 q=(g+(vec2(h1(g+500.),h1(g+901.))-.5)*.8)*C;P=vec3(q.x,hill(q),q.y);tip=0.;}
else{const float C=2.9;vec2 g=vec2(gl_InstanceID%76-38,gl_InstanceID/76)+floor(cam.xz/C);vec2 q=(g+(vec2(h1(g+71.),h1(g+233.))-.5)*.95)*C;
float d=abs(q.x-path(q.y)),y=hill(q),k=h1(g+17.);
float on=step(.40,ns(q*.045+7.)+k*.22-smoothstep(13.,24.,y)*.6)*step(8.5+k*5.,d)*step(.22,k);
vec2 e=vec2(q.x-path(q.y),q.y);on*=step(1.,length((e-vec2(6.6,51.5))/vec2(8.,7.5)))*step(1.,length((e-vec2(19.,72.))/vec2(6.,13.)))*step(4.2,road(q));
float sz=(1.7+2.6*h1(g+5.))*on,t=k*6.28;vec2 w=mat2(cos(t),sin(t),-sin(t),cos(t))*a.xz;
P=vec3(q.x,y-.5,q.y)+vec3(w.x,a.y,w.y)*sz*vec3(.9,1.15,.9);tip=a.y;}
vec3 v=R*(P-cam);
gl_Position=vec4(v.x*pr.x,v.y*pr.y+hz*v.z,(v.z*300.4-120.)/299.6,v.z);}`;
const FS=`#version 300 es
precision highp float;
in vec3 P;in float tip;uniform vec3 cam,L,sunC,hor,top,beam;uniform float night,lush,tree;out vec4 o;
float path(float z){return sin(z*.021)*15.+sin(z*.047)*5.;}
float road(vec2 q){float u=max(51.-q.y,0.);return length(vec2(q.x-path(min(q.y,51.))-9.-.02*u*u,max(q.y-51.,0.)))/length(vec2(1.,.04*u));} // how far from the middle of the road out of the parking lot. Must match road() in wildlife.js
float tread(float z){return sin(z*.021)*15.+sin(z*.047)*5.+sin(z*.13)*.9;} // the hiking trail. Must match tread() in wildlife.js
float h(vec3 p){return fract(sin(dot(floor(p*52.),vec3(12.9,78.2,37.7)))*43758.5);}
void main(){
vec3 N=normalize(cross(dFdx(P),dFdy(P)));vec3 V=cam-P;float D=length(V);V/=D;
if(dot(N,V)<0.)N=-N;
vec3 H=normalize(L+V),Rf=reflect(-V,N);
float df=max(dot(N,L),0.),sp=pow(max(dot(N,H),0.),46.);
float fr=.03+.5*pow(1.-max(dot(N,V),0.),4.);
float up=smoothstep(.5,.93,N.y)*lush*(1.-smoothstep(17.,27.,P.y));
vec3 amb=mix(hor,top,.5);
vec3 c=vec3(.006,.008,.009)+sunC*(df*.035+sp*.62*(1.-.75*up));
c+=up*(1.-tree)*vec3(.105,.165,.085)*(amb*.55+sunC*df*1.25);
if(tree<.5){float w=.6+.09*sin(P.z*.83)+.05*sin(P.z*2.1+1.),x=abs(P.x-tread(P.z)),s=fwidth(x)+.05,dirt=1.-smoothstep(w-s,w+s,x);
vec2 g=vec2(P.x-tread(P.z)-6.6,P.z-51.);float lot=length(g/vec2(7.,4.6))+.04*sin(atan(g.y,g.x)*5.),e=fwidth(lot)+.02;dirt=max(dirt,1.-smoothstep(1.-e,1.+e,lot));
float rd=road(P.xz),rs=fwidth(rd)+.06,rw=1.75+.1*sin(P.z*.9)+.06*sin(P.z*2.3),rut=(1.-smoothstep(.16,.34+rs,abs(rd-.8)))*smoothstep(.95,1.15,lot);dirt=max(dirt,1.-smoothstep(rw-rs,rw+rs,rd));
c=mix(c,vec3(.31,.245,.175)*(amb*.62+sunC*(df*.95+.12)),dirt*.92)*(1.-.22*rut);}
if(tree>.5)c=vec3(.055,.105,.075)*(amb*(.35+.45*tip)+sunC*(.15+df*1.3)*(.5+.5*tip));
c+=mix(hor,top,clamp(Rf.y*1.4,0.,1.))*fr*step(0.,Rf.y)*.42*(1.-tree)*(1.-.6*up);
c+=sunC*sp*step(.95,h(P))*.9*(1.-tree)*(1.-up)*smoothstep(26.,6.,D);
float k=dot(-V,beam);
float bm=smoothstep(.86,.985,k)*(.06+pow(max(dot(N,V),0.),1.3))*night*exp(-D*.017)*1.5;
c+=mix(vec3(1.,.95,.84),vec3(.34,.44,.33),tree)*bm;
float f=1.-exp(-pow(D*.0078,2.6));
c=mix(c,hor,f*mix(1.,.9,night));
o=vec4(c,1.)*smoothstep(214.,190.,D);}`;
// text(): elements with no panel behind them, which the moon must not sit behind. redraw(): called if the browser drops the drawing and it has to be made again.
export function landscape(cv,stars,{text=()=>[],redraw=()=>{}}={}){
const gl=cv.getContext('webgl2',{antialias:true,premultipliedAlpha:true}),U={},was={};let lag=0,held=0,rise=-1,ticked=0;
const clock=still=>{const n=Date.now();if(still)return(held||=n-lag)/1000;if(held){lag=n-held;held=0}return(n-lag)/1000}; // stops while motion is paused, then carries on from there
const moon=document.createElement('div');moon.id='moon';moon.ariaHidden='true';moon.innerHTML=`<svg viewBox="-50 -50 100 100"><path fill="#dfe6e8" d="M0-48 34-34 48 0 34 34 0 48-34 34-48 0-34-34z"/><path fill="#f4f6f2" d="M0-48-34-34-20-12 8-20zM-34-34-48 0-20-12z"/><path fill="#e9eeec" d="M0-48 34-34 8-20zM-20-12-48 0-34 34-10 16zM8-20-20-12-10 16 18 10z"/><path fill="#c9d3d8" d="M34-34 48 0 18 10 8-20zM-34 34 0 48-10 16z"/><path fill="#b3c0c8" d="M48 0 34 34 18 10zM18 10 34 34 0 48-10 16z"/><path fill="#a9b7bf" opacity=".55" d="M-24-20-14-26-6-19-12-10-22-11zM4 0 13-4 19 3 12 9 4 7zM-20 12-13 8-8 14-14 20zM12 24 18 21 21 26 15 30zM16-26 21-28 24-23 19-20z"/></svg>`;stars.after(moon);let count=0,pine,treeV=0,W,H,pg,life;
const build=()=>{const compile=(vs,fs)=>{const pg=gl.createProgram();
for(const[t,src]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));gl.attachShader(pg,s)}
gl.linkProgram(pg);return pg};
pg=compile(VS,FS);gl.useProgram(pg);
const X=132,Z=84,v=[],ix=[];for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++)v.push(i-X/2,0,j-2);
for(let j=0;j<Z;j++)for(let i=0;i<X;i++){const k=j*(X+1)+i;(i+j)%2?ix.push(k,k+1,k+X+1,k+1,k+X+2,k+X+1):ix.push(k,k+1,k+X+2,k,k+X+2,k+X+1)}
count=ix.length;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
const l=gl.getAttribLocation(pg,'a'),bind=()=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)};bind();
pine=gl.createVertexArray();const tv=[];for(const[y0,y1,r]of[[.12,.62,.34],[.4,.84,.25],[.66,1.12,.16]])for(let i=0;i<5;i++){const p=j=>[Math.cos(j*1.2566)*r,y0,Math.sin(j*1.2566)*r];tv.push(...p(i),...p(i+1),0,y1,0)}
treeV=tv.length/3;gl.bindVertexArray(pine);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tv),gl.STATIC_DRAW);bind();gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);
for(const n of['cam','R','pr','hz','L','sunC','hor','top','beam','night','lush','tree'])U[n]=gl.getUniformLocation(pg,n);
life=wildlife(gl,compile)};
if(gl){build();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{build();gl.viewport(0,0,cv.width,cv.height);redraw()})} // phones drop the drawing when the page is in the background
return{
size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.6);cv.width=W*d;cv.height=cv.clientHeight*d;if(gl)gl.viewport(0,0,cv.width,cv.height);
const sh=stars.clientHeight;if(stars.width===W&&stars.height===sh)return;stars.width=W;stars.height=sh;let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,c=stars.getContext('2d');c.fillStyle='#fff'; // the same stars every time, so a redraw never moves them
for(let i=0;i<W*sh/3400;i++){c.globalAlpha=rnd()**2*.9+.1;const r=rnd()<.06?2:1.1;c.fillRect(rnd()*W,rnd()*sh*.85,r,r)}},
// k: a sky from SKY. z: distance along the valley. mx,my: pointer, -1 to 1. pitch: camera dip.
draw(k,{z,mx=0,my=0,pitch=0,still=false}){
const s={setProperty(n,v){if(was[n]!==v)root.style.setProperty(n,was[n]=v)}};s.setProperty('--top',css(k.top));s.setProperty('--hor',css(k.hor));const day=k.top[1]*.6+k.hor[1]*.4>.5;s.setProperty('--ink',day?'#0a0d0e':'#f6f2ea');s.setProperty('--halo',day?'#fff6e2b0':'#0a1418b8');s.setProperty('--sun',css(k.sun,cl(k.p*.75)));s.setProperty('--sx',k.x*100-mx*2+'%');s.setProperty('--sy',k.y*100+'%');stars.style.opacity=k.n;
// The moon rises from behind the ridge as the sky darkens, and sets the same way. It takes its time even when the sky changes fast.
const h=cv.clientHeight,tall=W<h,want=ss((k.n-.04)/.86),now=performance.now(),far=want-rise;rise=still||rise<0?want:rise+Math.sign(far)*Math.min(Math.abs(far),Math.min(.1,(now-ticked)/1000)*.14);ticked=now;
if(rise>0){const x=tall?.26:.94,y=still?(tall?.16:.2):.8-(tall?.64:.6)*rise,r=cl(Math.max(W,h)*.064,58,104)/2;let v=1; // it clouds over well before it reaches any words
for(const e of text()){const b=e.getBoundingClientRect();if(b.width)v=Math.min(v,ss((Math.hypot(Math.max(b.left-x*W,0,x*W-b.right),Math.max(b.top-y*h,0,y*h-b.bottom))-r-6)/90))}
s.setProperty('--mx',(x*100).toFixed(2)+'%');s.setProperty('--my',(y*100).toFixed(2)+'%');s.setProperty('--moon',((still?rise:cl(.45+rise*.7))*v).toFixed(3))}else s.setProperty('--moon','0');
if(!gl)return;
const x=path(z)+mx*1.2,yaw=Math.atan((path(z+16)-path(z))/16)+mx*.04,rol=still?0:(path(z+14)-2*path(z)+path(z-14))*-.003;
const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(rol),sr=Math.sin(rol);
const r=[cy,0,-sy],u=[-sy*sp,cp,-cy*sp],f=[sy*cp,sp,cy*cp],r2=r.map((v,i)=>v*cr+u[i]*sr),u2=u.map((v,i)=>v*cr-r[i]*sr),asp=W/cv.clientHeight,fo=asp<1?1.35:1.5;
gl.clearColor(0,0,0,0);gl.clear(16640);
const set=u=>{gl.uniform3f(u('cam'),x,5.2,z);gl.uniformMatrix3fv(u('R'),false,[r2[0],u2[0],f[0],r2[1],u2[1],f[1],r2[2],u2[2],f[2]]);gl.uniform2f(u('pr'),fo/asp,fo);gl.uniform1f(u('hz'),-.34);
const la=(k.x-.5)*2.2+yaw,le=.16+(1-k.y)*.75,n=Math.hypot(1,le);gl.uniform3f(u('L'),Math.sin(la)/n,le/n,Math.cos(la)/n);
gl.uniform3fv(u('sunC'),k.sun.map(v=>v*k.p));gl.uniform3fv(u('hor'),k.hor);gl.uniform3fv(u('top'),k.top);
const bx=yaw+mx*.55,by=-.02-my*.22,bn=Math.hypot(1,by);gl.uniform3f(u('beam'),Math.sin(bx)/bn,by/bn,Math.cos(bx)/bn);gl.uniform1f(u('night'),k.n);};
gl.useProgram(pg);set(n=>U[n]);gl.uniform1f(U.lush,k.l);
gl.uniform1f(U.tree,0);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);gl.uniform1f(U.tree,1);gl.bindVertexArray(pine);gl.drawArraysInstanced(gl.TRIANGLES,0,treeV,76*54);gl.bindVertexArray(null);
life(set,z,k.n,clock(still),still)}}}
