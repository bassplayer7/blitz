// Animals and hikers for the landscape. Each one's place is worked out from the clock alone, so
// nothing is stored and everyone carries on where they were when you move between pages.
const TAU=Math.PI*2,F=Math.fround,fr=x=>x-Math.floor(x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>(x=cl(x))*x*(3-2*x),mod=(a,n)=>((a%n)+n)%n;

// ---- the ground, exactly as the terrain mesh draws it. h1, ns and hill must match the shader in landscape.js
const h1=(a,b)=>{let x=F(fr(F(a*F(.1031)))),y=F(fr(F(b*F(.1030))));const d=F(F(x*F(y+F(33.33)))+F(y*F(x+F(33.33))));x=F(x+d);y=F(y+d);return fr(F(F(F(F(x+y)*x)*F(7.13))+y))};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h1(i,j),b=h1(i+1,j),c=h1(i,j+1),d=h1(i+1,j+1);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v};
const step=(a,b,x)=>ss((x-a)/(b-a)),trail=z=>Math.sin(z*.021)*15+Math.sin(z*.047)*5;
const hill=(x,z)=>{const d=Math.abs(x-trail(z)),r=1-Math.abs(2*ns(x*.021+50,z*.021+50)-1),r2=1-Math.abs(2*ns(x*.052+90,z*.052+90)-1),m=step(4,66,d)*(.5+.5*step(70,150,z));
return m*(r*r*22+r2*8)+ns(x*.3+20,z*.3+20)*(.5+2.8*m)+step(5,14,d)*2};
const C=2.6,seen=new Map(),corner=(i,j)=>{const k=i*100003+j;let p=seen.get(k);if(!p){if(seen.size>6000)seen.clear();const x=(i+(h1(i+500,j+500)-.5)*.8)*C,z=(j+(h1(i+901,j+901)-.5)*.8)*C;seen.set(k,p=[x,hill(x,z),z])}return p};
const on=(p,a,b,c)=>{const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]),u=((b[2]-c[2])*(p[0]-c[0])+(c[0]-b[0])*(p[1]-c[2]))/d,v=((c[2]-a[2])*(p[0]-c[0])+(a[0]-c[0])*(p[1]-c[2]))/d;return u>-1e-6&&v>-1e-6&&u+v<1.000001?u*a[1]+v*b[1]+(1-u-v)*c[1]:null};
export function ground(x,z){const I=Math.floor(x/C),J=Math.floor(z/C),p=[x,z];
for(const dj of[0,-1,1])for(const di of[0,-1,1]){const i=I+di,j=J+dj,a=corner(i,j),b=corner(i+1,j),c=corner(i,j+1),d=corner(i+1,j+1),y=mod(i+j,2)?on(p,a,b,c)??on(p,b,d,c):on(p,a,b,d)??on(p,a,d,c);if(y!==null)return y}
return hill(x,z)}

// ---- shapes. A point carries its colour, what kind of part it is on, and the joints that move it
const LIMB=1,ARM=2,NECK=3,WING=4,LAMP=5,TINT=[-1,0,0];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function shape(){const v=[];let col=[1,1,1],kind=0,j=[0,0,0,0];
const tri=(...p)=>{for(const q of p)v.push(...q,...j,...col,kind)},quad=(a,b,c,d)=>tri(a,b,c,a,c,d);
const tube=(a,b)=>{for(let i=0;i<4;i++)quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i]);quad(...a);quad(...b)};
const s={v,tri(...p){tri(...p);return s},as(c,k=0,...jj){col=typeof c==='string'?rgb(c):c;kind=k;j=[...jj,0,0,0,0].slice(0,4);return s},
z(...r){const c=([z,y,w,h,x=0])=>[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2*.72,y+h/2,z],[x-w/2*.72,y+h/2,z]];for(let i=1;i<r.length;i++)tube(c(r[i-1]),c(r[i]));return s}, // rings along the body
y(...r){const c=([y,z,w,d,x=0])=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];for(let i=1;i<r.length;i++)tube(c(r[i-1]),c(r[i]));return s}};return s}

function beast({coat,dark=coat,pale=coat,leg,len,wide,deep,neck,head,snout,ear,tail,limb,antlers,trot}){const s=shape(),b=leg+deep*.28,f=len/2,n=[b+deep*.12,f*.86];
s.as(coat).z([-f,b+.02,wide*.7,deep*.72],[-f*.62,b+.03,wide,deep*.95],[f*.1,b,wide*1.04,deep*.96],[f*.72,b+.03,wide*.92,deep],[f,b+.05,wide*.6,deep*.7]);
s.as(pale).z([-f*.5,b-deep*.46,wide*.6,.04],[f*.6,b-deep*.48,wide*.6,.04]);
const ny=n[0]+neck[0],nz=n[1]+neck[1];s.as(coat,NECK,...n).y([n[0]-deep*.2,n[1],wide*.62,deep*.72],[ny,nz,wide*.42,head*.85]);
s.z([nz-head*.6,ny+head*.1,head*.95,head*.95],[nz+head*.45,ny+head*.08,head*.9,head*.85],[nz+head*.6,ny,head*.55,head*.55],[nz+head*.6+snout,ny-head*.12,head*.36,head*.38]);
s.as(dark,NECK,...n).z([nz+head*.6+snout,ny-head*.1,head*.3,head*.24],[nz+head*.68+snout,ny-head*.1,head*.2,head*.16]);
for(const x of[-1,1]){s.as(dark,NECK,...n).y([ny+head*.45,nz-head*.3,head*.3,head*.14,x*head*.38],[ny+head*.45+ear,nz-head*.4,.02,.02,x*(head*.38+ear*.5)]);
if(antlers)s.as('#cdb893',NECK,...n).y([ny+head*.5,nz-.03,.035,.035,x*.05],[ny+.3,nz-.12,.035,.035,x*.2],[ny+.56,nz+.02,.02,.02,x*.24]).y([ny+.3,nz-.12,.03,.03,x*.2],[ny+.44,nz+.12,.015,.015,x*.14]).y([ny+.2,nz-.08,.03,.03,x*.14],[ny+.3,nz+.14,.015,.015,x*.1])}
s.as(tail.color||pale).z([-f*.95,b+deep*.25,tail.wide*.6,tail.wide*.6],[-f-tail.len*.5,b+deep*.25-tail.drop*.5,tail.wide,tail.wide],[-f-tail.len,b+deep*.25-tail.drop,tail.wide*.3,tail.wide*.3]);
(trot?[[-1,-1,0],[-1,1,.5],[1,-1,.5],[1,1,0]]:[[-1,-1,0],[-1,1,.75],[1,-1,.5],[1,1,.25]]).forEach(([x,z,p])=>{const X=x*wide*.3,Z=z>0?f*.68:-f*.74;s.as(coat,LIMB,leg,Z,leg*.5,p).y([leg*1.12,Z,limb*1.5,limb*2.3,X],[leg*.5,Z,limb,limb*1.15,X]).as(dark,LIMB,leg,Z,leg*.5,p).y([leg*.5,Z,limb,limb*1.1,X],[0,Z,limb*.75,limb*.9,X])});
return s.v}
const deer={coat:'#b98556',dark:'#6d4a31',pale:'#eadbc0',leg:.8,len:1.16,wide:.32,deep:.4,neck:[.42,.24],head:.19,snout:.16,ear:.17,tail:{len:.12,wide:.1,drop:.1},limb:.075};
const MESH={
doe:beast(deer),stag:beast({...deer,coat:'#a5714a',antlers:true}),
fox:beast({trot:true,coat:'#d9702e',dark:'#3a2a24',pale:'#f3e6d4',leg:.34,len:.72,wide:.2,deep:.22,neck:[.13,.13],head:.17,snout:.14,ear:.13,tail:{len:.5,wide:.15,drop:.12,color:'#e58a4a'},limb:.05}),
bear:beast({coat:'#5b4131',dark:'#3a2a21',pale:'#4c3629',leg:.52,len:1.5,wide:.66,deep:.72,neck:[.12,.28],head:.36,snout:.2,ear:.09,tail:{len:.08,wide:.12,drop:.04},limb:.2}),
dog:beast({trot:true,coat:'#d8b070',dark:'#b48a4e',pale:'#f0ddb4',leg:.36,len:.7,wide:.22,deep:.26,neck:[.17,.12],head:.18,snout:.12,ear:.08,tail:{len:.34,wide:.09,drop:-.14},limb:.06}),
hiker:(()=>{const s=shape();
for(const x of[-1,1]){const p=x<0?0:.5,X=x*.1;s.as('#4a5560',LIMB,.74,0,.4,p).y([.78,0,.16,.19,X],[.4,0,.12,.14,X],[.09,0,.1,.12,X]).as('#6b4a30',LIMB,.74,0,.4,p).y([.1,.02,.13,.2,X],[0,.03,.13,.26,X]);
const q=x<0?.5:0,A=x*.25;s.as(TINT,ARM,1.24,0,.99,q).y([1.27,0,.12,.14,A],[.99,0,.1,.11,A],[.76,0,.085,.09,A]).as('#e0a880',ARM,1.24,0,.99,q).y([.77,0,.08,.09,A],[.68,0,.07,.08,A]);
s.as('#c9ced0',ARM,1.24,0,.99,q).y([.78,.03,.025,.025,A],[.02,.1,.02,.02,A])}
s.as(TINT).y([.72,0,.3,.2],[1.02,0,.33,.23],[1.3,0,.38,.22],[1.35,0,.2,.16]);
s.as('#e0a880').y([1.34,.01,.1,.1],[1.4,.01,.15,.16],[1.56,.01,.17,.18],[1.61,0,.13,.14]);
s.as('#e8dcc0').y([1.55,.02,.3,.32],[1.575,.02,.3,.32]).y([1.57,0,.19,.2],[1.69,0,.14,.15]);
s.as('#33463c').y([.8,-.2,.3,.18],[1.1,-.23,.34,.25],[1.4,-.2,.28,.17]).as('#d9a441').z([-.34,1.45,.1,.1,0],[-.06,1.45,.1,.1,0]);
s.as('#fff0c0',LAMP).z([.12,1.56,.07,.06],[.16,1.56,.05,.05]);return s.v})(),
};
const bird=(c,tip,w,cd)=>{const s=shape();s.as(c).z([-.34*cd,0,.03,.03],[-.1*cd,0,.13*cd,.13*cd],[.18*cd,.01,.12*cd,.12*cd],[.36*cd,0,.03,.03]);s.tri([-.12*cd,0,-.6*cd],[.12*cd,0,-.6*cd],[0,.02,-.2*cd]);
for(const x of[-1,1]){const q=w*.48;s.as(c,WING,.04,0,q).tri([x*.04,0,.2*cd],[x*q,0,.2*cd],[x*q,0,-.12*cd]).tri([x*.04,0,.2*cd],[x*q,0,-.12*cd],[x*.04,0,-.2*cd]);s.as(tip,WING,.04,0,q).tri([x*q,0,.2*cd],[x*w,0,-.06*cd],[x*q,0,-.12*cd])}return s.v};
MESH.bird=bird('#1d2a30','#31434a',.72,.7);MESH.hawk=bird('#5a3d29','#8a6443',1.5,1.15);

// ---- who lives where. Small groups, well apart, each following one long route beside the trail
const CAST=[['stag','doe'],['fox'],['doe','doe'],['bear'],['stag'],['fox']],GAP=64,FIRST=53;
const HOW={doe:{v:.66,walk:21,rest:7},stag:{v:.66,walk:21,rest:7},fox:{v:.95,walk:26,rest:3.5},bear:{v:.5,walk:24,rest:6}};
// how far a leg swings and how much of each stride the foot is on the ground
const GAIT={doe:[.8,.36,.62],stag:[.8,.36,.62],bear:[.52,.36,.64],fox:[.34,.5,.5],dog:[.36,.5,.5],hiker:[.74,.36,.6]};
const PARTY=[['#e8622c','#2f8fd0','dog'],['#f0c02e','#3f9a78'],['#46a0d8','#d0453f']],BEAT=150;
const homes=new Map();
function home(m){let g=homes.get(m);if(g)return g;if(homes.size>40)homes.clear();
const r=n=>h1(mod(m,500)*7,n),side=mod(m,2)?-1:1,z0=FIRST+m*GAP,W=1.55,S=12,dir=r(5)<.5?-1:1,raw=[],pts=[];let len=0;
for(let i=0;i<=40;i++)raw.push([W,-S+i*S/20]);for(let i=1;i<20;i++)raw.push([W*Math.cos(i*Math.PI/20),S+W*Math.sin(i*Math.PI/20)]);for(let i=0;i<=40;i++)raw.push([-W,S-i*S/20]);for(let i=1;i<=20;i++)raw.push([-W*Math.cos(i*Math.PI/20),-S-W*Math.sin(i*Math.PI/20)]);
if(dir<0)raw.reverse();raw.forEach(([x,z],n)=>{const wander=.3*Math.sin(z*.42+r(3)*6)+.18*Math.sin(z*.9+r(4)*6),q=[trail(z0+z)+side*(5.9+x+wander),z0+z];if(n)len+=Math.hypot(q[0]-pts[n-1][0],q[1]-pts[n-1][1]);pts.push([...q,len])});
g={pts,len,seed:r(6)*97,who:CAST[mod(m,CAST.length)].map((mesh,i)=>({mesh,...HOW[mesh],size:.95+.1*h1(m+i,7)}))};homes.set(m,g);return g}
const along=(g,s)=>{s=mod(s,g.len);let a=0,b=g.pts.length-1;while(b-a>1){const c=a+b>>1;g.pts[c][2]<=s?a=c:b=c}const p=g.pts[a],q=g.pts[b],t=(s-p[2])/(q[2]-p[2]||1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
// walk, ease to a stop, rest, set off again. Gives distance covered, how fast (0 to 1), and how settled the rest is (0 to 1)
const amble=(t,walk,rest)=>{const T=walk+rest,n=Math.floor(t/T),u=t-n*T,w=Math.min(u,walk),d=w<1?w*w/2:w<walk-1?w-.5:walk-1-(walk-w)**2/2;return{d:n*(walk-1)+d,go:u<walk?cl(Math.min(u,walk-u)):0,calm:u<walk?0:ss((u-walk-.5)/1.2)*ss((T-u-.2)/1.1)}};
const pace=(d,mesh,size)=>{const[leg,amp,duty]=GAIT[mesh];return d/(2*leg*size*Math.sin(amp)/duty)*TAU}; // one stride per stride's worth of ground, so feet do not slide

function cast(t,cam,night,add){
// animals
const m0=Math.floor((cam-FIRST-14)/GAP);for(let m=m0;m<m0+3;m++){const G=home(m);G.who.forEach((g,i)=>{ // the second one follows the first, a moment behind
const a=amble(t+G.seed-i*1.3,g.walk,g.rest),s=a.d*g.v-i*2.7,[x,z]=along(G,s),n=along(G,s+.6),b=along(G,s-.6),h=Math.atan2(n[0]-b[0],n[1]-b[1]),e=.45*g.size,sx=Math.sin(h)*e,cz=Math.cos(h)*e,gf=ground(x+sx,z+cz),gb=ground(x-sx,z-cz);
const nib=g.mesh==='fox'?0:a.calm*(.8+.2*Math.sin(t*.5+i*2));add(g.mesh,{x,y:(gf+gb)/2,z,h,tilt:(gf-gb)/(2*e),size:g.size,phase:pace(s,g.mesh,g.size),go:a.go,dip:nib,look:a.calm*(1-nib)*Math.sin(t*.7+i)*.8+a.go*Math.sin(t*.23+i*2)*.12})})}
// hikers, up the valley and back, one behind the other
const p0=Math.floor((cam-FIRST-52)/BEAT);for(let p=p0;p<p0+2;p++){const range=60,v=.8,leg=range/v,rest=7,T=2*(leg+rest);PARTY[mod(p,PARTY.length)].forEach((who,i)=>{const dog=who==='dog',u=mod(t+mod(p,50)*31+18-i*(dog?1.5:2.1),T),back=u>=T/2,w=back?u-T/2:u,q=Math.min(w,leg),go=w<leg?cl(Math.min(w,leg-w)*1.5):0;
const turn=ss((w-leg-rest+1.6)/1.5),dir=back?-1:1,z=FIRST-8+p*BEAT+(back?range-q*v:q*v),sway=z=>trail(z)+Math.sin(z*.13+p)*1.1,off=(dir*(1-2*turn))*.55+(dog?.8+Math.sin(t*.3)*.25:0),x=sway(z)+off;
const h=Math.atan2((sway(z+.5)-sway(z-.5)),1)+(back?Math.PI:0)+turn*Math.PI;
add(dog?'dog':'hiker',{x,y:ground(x,z),z,h,size:dog?1:.97+.07*((i*7+p)&1),phase:pace(q*v,dog?'dog':'hiker',1)+i,go,dip:0,look:go?Math.sin(t*.35+i*2)*.25:Math.sin(t*.7+i)*.7,tint:dog?null:rgb(who)})})}
if(night>.55)return;
// a flock crosses the sky, then the sky is empty for a while
const T=95,k=Math.floor(t/T),q=(t-k*T)/30,d=k%2?-1:1;if(q<1)for(let i=0;i<5;i++){const r=n=>h1(i+3,n+mod(k,300)),row=Math.ceil(i/2),sd=i%2?1:-1,z=cam+56+sd*row*1.5+r(1)*1.2+Math.sin(t*.4+i)*.5,x=trail(cam+56)+d*(q*150-75-row*2.1-r(2)*.8),y=25+8*h1(mod(k,300),9)+Math.sin(q*7)*1.6+Math.sin(t*.8+i*1.7)*.35,glide=ss((Math.sin(t*.5+i*.35+k)-.45)/.3);
add('bird',{x,y,z,h:d*Math.PI/2+Math.sin(q*7)*.1,size:1,phase:t*(8.5+r(3))+i*1.9,flap:.75*(1-glide),lift:.12,roll:Math.sin(t*.7+i)*.12})}
// a hawk turning on warm air
const s0=Math.floor((cam-20)/170);for(let s=s0;s<s0+1;s++){const z0=92+s*170,a=t*.24+s*2,R=11+Math.sin(t*.05)*2,beat=ss((Math.sin(t*.31+s)-.8)/.1);if(z0-R<cam+8)continue;add('hawk',{x:trail(z0)+(s%2?-7:7)+Math.cos(a)*R,y:23+Math.sin(t*.11+s)*3,z:z0+Math.sin(a)*R,h:-a,size:1.15,phase:t*7,flap:.5*beat,lift:.2,roll:-.36})}
}

const VS=`#version 300 es
precision highp float;
in vec3 a;in vec4 j,c;uniform vec3 cam,pos,tint;uniform mat3 R;uniform vec2 pr;uniform float hz,head,size,tilt,roll,phase,go,dip,look,flap,lift,amp,duty;out vec3 P;out vec4 col;
vec2 turn(vec2 v,float t){float s=sin(t),k=cos(t);return vec2(v.x*k+v.y*s,v.y*k-v.x*s);} // v is (up, forward)
void main(){vec3 p=a;float k=c.w;
if(k>.5&&k<1.5){float s=fract(phase/6.2832+j.w),w=max(0.,(s-duty)/(1.-duty)),an=s<duty?1.-2.*s/duty:-1.+2.*w*w*(3.-2.*w);
if(p.y<=j.z+.001)p.yz=vec2(j.z,j.y)+turn(p.yz-vec2(j.z,j.y),-.75*go*sin(3.1416*w));
p.yz=j.xy+turn(p.yz-j.xy,go*amp*an);}
else if(k>1.5&&k<2.5){if(p.y<=j.z+.001)p.yz=vec2(j.z,j.y)+turn(p.yz-vec2(j.z,j.y),.3+.25*go);p.yz=j.xy+turn(p.yz-j.xy,go*.36*cos(phase+j.w*6.2832));}
else if(k>2.5&&k<3.5){p.yz=j.xy+turn(p.yz-j.xy,-1.75*dip+.05*go*sin(phase*2.));vec2 q=vec2(p.x,p.z-j.y);p.xz=vec2(0.,j.y)+vec2(q.x*cos(look)+q.y*sin(look),q.y*cos(look)-q.x*sin(look));}
else if(k>3.5&&k<4.5){float sd=sign(p.x),x=abs(p.x)-j.x,w=lift+flap*sin(phase),e=flap*.8*sin(phase-1.1)-.1,in1=min(x,j.z-j.x),o=max(0.,x-(j.z-j.x));
p.x=sd*(j.x+cos(w)*in1+cos(w+e)*o);p.y+=sin(w)*in1+sin(w+e)*o;}
p.y+=go*(.014*cos(phase*2.)-.014);p.x+=go*.012*sin(phase);p*=size;
p.xy=vec2(p.x*cos(roll)-p.y*sin(roll),p.y*cos(roll)+p.x*sin(roll));p.y+=p.z*tilt;
P=pos+vec3(p.x*cos(head)+p.z*sin(head),p.y,p.z*cos(head)-p.x*sin(head));
col=vec4(c.r<0.?tint:c.rgb,step(4.5,k));
vec3 v=R*(P-cam);gl_Position=vec4(v.x*pr.x,v.y*pr.y+hz*v.z,(v.z*300.4-120.)/299.6,v.z);}`;
const FS=`#version 300 es
precision highp float;
in vec3 P;in vec4 col;uniform vec3 cam,L,sunC,hor,top,beam;uniform float night;out vec4 o;
void main(){vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=cam-P;float D=length(V);V/=D;if(dot(N,V)<0.)N=-N;
float df=max(dot(N,L),0.),rim=pow(1.-max(dot(N,V),0.),3.);
vec3 amb=mix(hor,top,.35+.3*N.y);
vec3 c=col.rgb*(amb*(.62+.2*N.y)+sunC*(df*.85+.1))+sunC*rim*.1;
c+=col.rgb*smoothstep(.86,.985,dot(-V,beam))*(.12+max(dot(N,V),0.))*night*exp(-D*.017)*1.3;
c=mix(c,col.rgb*(.75+.6*night),col.a*max(night,.15));
c=mix(c,hor,(1.-exp(-pow(D*.0078,2.6)))*mix(1.,.9,night)*(1.-col.a*night));
o=vec4(c,1.)*smoothstep(150.,120.,D);}`;

export function wildlife(gl,compile){const pg=compile(VS,FS),U=n=>U[n]??=gl.getUniformLocation(pg,n),mesh={};
for(const k in MESH){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(MESH[k]),gl.STATIC_DRAW);let o=0;
for(const[n,s]of[['a',3],['j',4],['c',4]]){const l=gl.getAttribLocation(pg,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o);o+=s*4}mesh[k]={vao,n:MESH[k].length/11}}
gl.bindVertexArray(null);
return(set,cam,night)=>{gl.useProgram(pg);set(U);
cast(Date.now()/1000%864000,cam,night,(k,w)=>{if(w.z<cam-1||w.z>cam+140)return;const m=mesh[k],f=(n,v=0)=>gl.uniform1f(U(n),v);
gl.uniform3f(U('pos'),w.x,w.y,w.z);gl.uniform3fv(U('tint'),w.tint||[1,1,1]);f('head',w.h);f('size',w.size);f('phase',w.phase%TAU);f('amp',GAIT[k]?.[1]);f('duty',GAIT[k]?.[2]??.6);for(const n of['tilt','roll','go','dip','look','flap','lift'])f(n,w[n]);
gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)});gl.bindVertexArray(null)}}
