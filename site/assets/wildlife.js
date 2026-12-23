// Animals and hikers for the landscape. Each one's place is worked out from the clock alone, so
// nothing is stored and everyone carries on where they were when you move between pages.
const TAU=Math.PI*2,F=Math.fround,fr=x=>x-Math.floor(x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>(x=cl(x))*x*(3-2*x),mod=(a,n)=>((a%n)+n)%n;

// ---- the ground, exactly as the terrain mesh draws it. h1, ns and hill must match the shader in landscape.js
const h1=(a,b)=>{let x=F(fr(F(a*F(.1031)))),y=F(fr(F(b*F(.1030))));const d=F(F(x*F(y+F(33.33)))+F(y*F(x+F(33.33))));x=F(x+d);y=F(y+d);return fr(F(F(F(F(x+y)*x)*F(7.13))+y))};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h1(i,j),b=h1(i+1,j),c=h1(i,j+1),d=h1(i+1,j+1);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v};
const step=(a,b,x)=>ss((x-a)/(b-a)),trail=z=>Math.sin(z*.021)*15+Math.sin(z*.047)*5,tread=z=>trail(z)+Math.sin(z*.13)*.9; // the valley floor, and the hiking trail along it
const hill=(x,z)=>{const d=Math.abs(x-trail(z)),r=1-Math.abs(2*ns(x*.021+50,z*.021+50)-1),r2=1-Math.abs(2*ns(x*.052+90,z*.052+90)-1),m=step(4,66,d)*(.5+.5*step(70,150,z));
const y=m*(r*r*22+r2*8)+ns(x*.3+20,z*.3+20)*(.5+2.8*m)+step(5,14,d)*2;return .35+(y-.35)*step(1,1.7,Math.hypot((x-tread(z)-6.6)/7,(z-51)/3.4))};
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
bear:(()=>{const s=shape(),coat='#7a5138',back='#8b6044',dark='#46301f',n=[.86,.52];
// rounded rings: [place along it, middle, width, height, x]. up: the rings stack upward (legs, ears) instead of along the body
const round=(up,...r)=>{const N=8,c=([k,m,w,h,x=0])=>[...Array(N)].map((_,i)=>{const t=(i+.5)*TAU/N,p=Math.cos(t)*w/2*1.06+x,q=Math.sin(t)*h/2*1.06;return up?[p,k,m+q]:[p,m+q,k]});
for(let i=1;i<r.length;i++){const a=c(r[i-1]),b=c(r[i]);for(let k=0;k<N;k++){const l=(k+1)%N;s.tri(a[k],a[l],b[l]).tri(a[k],b[l],b[k])}}
for(const e of[r[0],r.at(-1)]){const a=c(e);for(let k=1;k<N-1;k++)s.tri(a[0],a[k],a[k+1])}};
s.as(coat);round(0,[-.98,.72,.26,.3],[-.86,.72,.58,.56],[-.6,.71,.76,.7],[-.2,.69,.8,.7],[.12,.72,.76,.72],[.38,.78,.7,.78],[.58,.78,.58,.68],[.72,.78,.42,.5]); // round rump, dip in the back, hump over the shoulders
s.as(back);round(0,[.02,1.0,.2,.1],[.3,1.1,.34,.2],[.52,1.05,.24,.16]);
s.as(coat,NECK,...n);round(0,[.5,.84,.52,.54],[.78,.84,.44,.46],[.98,.86,.42,.4],[1.12,.86,.4,.37],[1.22,.84,.28,.27]);
s.as('#b48d63',NECK,...n);round(0,[1.16,.79,.23,.2],[1.34,.77,.18,.16],[1.42,.77,.13,.12]);s.as('#17110e',NECK,...n);round(0,[1.4,.81,.09,.07],[1.45,.81,.06,.05]);
for(const x of[-1,1]){s.as(dark,NECK,...n);round(1,[1.0,.98,.1,.07,x*.15],[1.09,.97,.13,.07,x*.17],[1.14,.97,.07,.04,x*.17]);s.as('#17110e',NECK,...n);round(0,[1.17,.91,.05,.05,x*.105],[1.215,.905,.03,.03,x*.1])}
// legs: a heavy thigh or shoulder that starts inside the body, a thick shin, and a long flat paw
for(const[x,z,p]of[[-1,-.6,0],[-1,.44,.78],[1,-.6,.5],[1,.44,.28]]){const X=x*.235,hip=z<0,k=.3,J=[.66,z,k,p];
s.as(coat,LIMB,...J);round(1,[.86,z,.12,.24,X*.8],[.66,z,hip?.33:.29,hip?.52:.4,X],[.46,z+(hip?.02:0),.28,hip?.38:.31,X],[k,z,.23,.26,X]);
s.as(dark,LIMB,...J);round(1,[k,z,.23,.26,X],[.12,z,.2,.22,X]);round(1,[.12,z+.03,.21,.28,X],[.04,z+.06,.25,.38,X],[0,z+.06,.25,.38,X])}
return s.v})(),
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

// ---- the trailhead: a black 4Runner, a Jeep and a sign, in meters
function truck(){const s=shape(),flat=(w,pts)=>{ // a side view made solid. w(y) is half the width at that height
const L=pts.map(([z,y])=>[-w(y),y,z]),R=pts.map(([z,y])=>[w(y),y,z]);for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;s.tri(L[i],L[j],R[j]).tri(L[i],R[j],R[i])}for(let i=1;i<pts.length-1;i++)s.tri(L[0],L[i],L[i+1]).tri(R[0],R[i],R[i+1])};
const t={s,body:(c,w,...p)=>{s.as(c);flat(typeof w==='number'?()=>w:w,p);return t},
side:(c,w,...p)=>{s.as(c);for(const x of[-1,1])for(let i=1;i<p.length-1;i++)s.tri(...[p[0],p[i],p[i+1]].map(([z,y])=>[x*(w(y)+.012),y,z]));return t}, // windows and trim laid on both sides
pane:(c,w0,w1,[z0,y0],[z1,y1])=>{s.as(c);const e=z0>0?.02:-.02,a=[-w0,y0,z0+e],b=[w0,y0,z0+e],d=[w1,y1,z1+e],f=[-w1,y1,z1+e];s.tri(a,b,d).tri(a,d,f);return t}, // windshield and back glass
box:(c,x0,x1,y0,y1,z0,z1,both)=>{s.as(c);for(const m of both?[-1,1]:[1]){const v=(x,y,z)=>[x*m,y,z],q=(a,b,d,e)=>s.tri(a,b,d).tri(a,d,e);
q(v(x0,y0,z0),v(x1,y0,z0),v(x1,y1,z0),v(x0,y1,z0));q(v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1));q(v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1));q(v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1));q(v(x0,y0,z0),v(x0,y1,z0),v(x0,y1,z1),v(x0,y0,z1));q(v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1))}return t},
disc:(c,r,a,b,at,n=10)=>{s.as(c);for(let i=0;i<n;i++){const p=(i,e)=>at(Math.cos(i*TAU/n)*r,Math.sin(i*TAU/n)*r,e);s.tri(p(i,a),p(i+1,a),p(i+1,b)).tri(p(i,a),p(i+1,b),p(i,b)).tri(p(i,b),p(i+1,b),at(0,0,b))}return t},
wheels:(r,x,w,rim,...zs)=>{for(const z of zs)for(const m of[-1,1]){t.disc('#15181a',r,(x-w)*m,x*m,(a,b,e)=>[e,r+b,z+a],12);t.disc(rim,r*.6,x*m,(x+.02)*m,(a,b,e)=>[e,r+b,z+a],6);t.disc('#15181a',r*.2,x*m,(x+.03)*m,(a,b,e)=>[e,r+b,z+a],6)}return t}};return t}
MESH.runner=(()=>{const P='#20262a',top='#343c41',D='#101315',G='#7f9aa3',cab=y=>.9-(y-1.12)*.24,low=()=>.95;return truck()
.body(D,.93,[-2.3,.42],[-2.4,.62],[2.36,.62],[2.24,.42]).body(P,low,[-2.44,.6],[-2.42,1.1],[-2.3,1.16],[2.3,1.13],[2.46,1.02],[2.46,.6])
.body(top,.86,[.8,1.12],[.86,1.27],[2.2,1.21],[2.42,1.08]).box(P,-.3,.3,1.25,1.33,1.05,1.6)
.body(P,cab,[-2.4,1.14],[-2.16,1.76],[-1.95,1.8],[.05,1.82],[.98,1.2]).body(top,()=>.73,[-2.1,1.8],[-1.95,1.835],[0,1.85],[.1,1.8])
.side(G,cab,[.66,1.25],[.08,1.7],[-.46,1.72],[-.46,1.25]).side(G,cab,[-.56,1.25],[-.56,1.72],[-1.16,1.72],[-1.36,1.25]).side(G,cab,[-1.66,1.25],[-1.46,1.72],[-2.06,1.7],[-2.26,1.25])
.pane('#93adb5',.72,.62,[.965,1.24],[.17,1.77]).pane('#5f7780',.76,.64,[-2.4,1.26],[-2.21,1.7]).box(D,.6,.66,1.85,1.92,-1.9,-.1,true)
.box(D,-.62,.62,.76,1.06,2.462,2.475).box('#59636a',-.6,.6,.9,.935,2.476,2.482).box('#f4f1de',.6,.92,.93,1.05,2.4,2.48,true).box('#e8953a',.84,.94,.84,.9,2.4,2.48,true)
.box(D,-.9,.9,.5,.72,2.44,2.54).box('#a7afb1',-.45,.45,.46,.6,2.5,2.56).box('#c2342a',.72,.95,.92,1.14,-2.47,-2.4,true).box(D,-.9,.9,.5,.72,-2.52,-2.42)
.box(D,.88,1,.62,.98,.92,1.98,true).box(D,.88,1,.62,.98,-1.93,-.87,true).wheels(.42,1.02,.26,'#4a5358',1.45,-1.4).s.v})();
MESH.jeep=(()=>{const P='#c2502c',top='#d9683f',D='#14181a',G='#8fa9b1',cab=y=>.8-(y-1.15)*.12,t=truck();
t.body(D,.6,[-1.9,.5],[-1.9,.66],[1.9,.66],[1.9,.5]).body(P,.8,[-1.95,.62],[-1.95,1.17],[.78,1.17],[.78,.62]).body(P,.66,[.7,.62],[.7,1.2],[1.98,1.12],[2,.66]).body(top,.62,[.74,1.19],[.8,1.25],[1.94,1.16],[1.98,1.1])
.body(D,cab,[-1.93,1.17],[-1.88,1.8],[-1.8,1.86],[.08,1.87],[.2,1.8],[.5,1.18]).side(G,cab,[.32,1.26],[.1,1.73],[-.5,1.74],[-.5,1.26]).side(G,cab,[-.62,1.26],[-.62,1.74],[-1.75,1.72],[-1.8,1.26])
.box(D,.62,.98,.96,1.04,.82,2.02,true).box(D,.76,.98,.96,1.04,-1.78,-.6,true).box(D,-.86,.86,.54,.74,2.02,2.24).box('#c2342a',.66,.8,.9,1.1,-2,-1.94,true).pane('#a5bdc4',.68,.64,[.49,1.24],[.235,1.76]);
for(let i=-3;i<4;i++)t.box(D,i*.105-.032,i*.105+.032,.76,1.06,1.99,2.015);
for(const m of[-1,1])t.disc('#f6f2dc',.12,1.98,2.03,(a,b,e)=>[m*.5+a,.97+b,e],8);
return t.disc('#15181a',.41,-1.96,-2.2,(a,b,e)=>[a,1.08+b,e],12).disc('#4a5358',.2,-2.2,-2.22,(a,b,e)=>[a,1.08+b,e],6).wheels(.43,.98,.28,'#4a5358',1.32,-1.2).s.v})();
MESH.sign=truck().box('#6b4a2f',.62,.74,0,1.75,-.06,.06,true).box('#7d5836',-.95,.95,1.05,1.62,.03,.12).box('#e9dcb8',-.8,.8,1.42,1.5,.121,.13).box('#e9dcb8',-.8,.35,1.24,1.31,.121,.13).box('#8d2f22',-1.1,1.1,1.7,1.78,-.16,.2).s.v;

// ---- who lives where. Small groups, well apart, each following one long route beside the trail
const CAST=[['stag','doe'],['fox'],['doe','doe'],['fox']],GAP=38,FIRST=94;
const HOW={doe:{v:.66,walk:21,rest:7},stag:{v:.66,walk:21,rest:7},fox:{v:.95,walk:26,rest:3.5}};
// how far a leg swings and how much of each stride the foot is on the ground
const HEAD=50,ROUND=150,GAIT={doe:[.8,.36,.62],stag:[.8,.36,.62],bear:[.66,.36,.66],fox:[.34,.5,.5],dog:[.36,.5,.5],hiker:[.74,.36,.6]};
const PARTY=[['#e8622c','#2f8fd0','dog'],['#f0c02e','#3f9a78'],['#46a0d8','#d0453f']],BEAT=150;
const homes=new Map();
function home(m){let g=homes.get(m);if(g)return g;if(homes.size>40)homes.clear();
const r=n=>h1(mod(m,500)*7,n),side=mod(m,2)?-1:1,who=CAST[mod(m,CAST.length)],z0=FIRST+m*GAP,W=1.55,S=12,dir=r(5)<.5?-1:1,raw=[],pts=[];let len=0;
for(let i=0;i<=40;i++)raw.push([W,-S+i*S/20]);for(let i=1;i<20;i++)raw.push([W*Math.cos(i*Math.PI/20),S+W*Math.sin(i*Math.PI/20)]);for(let i=0;i<=40;i++)raw.push([-W,S-i*S/20]);for(let i=1;i<=20;i++)raw.push([-W*Math.cos(i*Math.PI/20),-S-W*Math.sin(i*Math.PI/20)]);
if(dir<0)raw.reverse();raw.forEach(([x,z],n)=>{const wander=.3*Math.sin(z*.42+r(3)*6)+.18*Math.sin(z*.9+r(4)*6),q=[trail(z0+z)+side*(5.9+x+wander),z0+z];if(n)len+=Math.hypot(q[0]-pts[n-1][0],q[1]-pts[n-1][1]);pts.push([...q,len])});
g={pts,len,seed:r(6)*97,who:who.map((mesh,i)=>({mesh,...HOW[mesh],size:.95+.1*h1(m+i,7)}))};homes.set(m,g);return g}
const along=(g,s)=>{s=mod(s,g.len);let a=0,b=g.pts.length-1;while(b-a>1){const c=a+b>>1;g.pts[c][2]<=s?a=c:b=c}const p=g.pts[a],q=g.pts[b],t=(s-p[2])/(q[2]-p[2]||1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
// walk, ease to a stop, rest, set off again. Gives distance covered, how fast (0 to 1), and how settled the rest is (0 to 1)
const amble=(t,walk,rest)=>{const T=walk+rest,n=Math.floor(t/T),u=t-n*T,w=Math.min(u,walk),d=w<1?w*w/2:w<walk-1?w-.5:walk-1-(walk-w)**2/2;return{d:n*(walk-1)+d,go:u<walk?cl(Math.min(u,walk-u)):0,calm:u<walk?0:ss((u-walk-.5)/1.2)*ss((T-u-.2)/1.1)}};
const pace=(d,mesh,size)=>{const[leg,amp,duty]=GAIT[mesh];return d/(2*leg*size*Math.sin(amp)/duty)*TAU}; // one stride per stride's worth of ground, so feet do not slide

// a journey from 0 to 1 between two moments, easing off and on. go is how fast, 0 to 1
const mv=(u,a,b,e=.9)=>{const n=b-a,x=cl(u-a,0,n),d=x<e?x*x/2/e:x<n-e?x-e/2:n-e-(n-x)**2/2/e;return{f:d/(n-e),go:u<=a||u>=b?0:cl(Math.min(x,n-x)/e)}};
const swing=(a,b,f)=>a+(mod(b-a+Math.PI,TAU)-Math.PI)*f,put=(mesh,x,z,h,size=1)=>{const c=Math.cos(h),s=Math.sin(h),g=(a,b)=>ground(x+a*c+b*s,z+b*c-a*s),l=[g(-.9,1.4),g(.9,1.4),g(-.9,-1.4),g(.9,-1.4)];return{mesh,x,y:(l[0]+l[1]+l[2]+l[3])/4,z,h,size,tilt:(l[0]+l[1]-l[2]-l[3])/5.6,roll:Math.atan((l[1]+l[3]-l[0]-l[2])/3.6)}};
let lot;const MEADOW=[trail(63)+14,63],CROSS=[trail(77)+2.8,77],TRIP=Math.hypot(CROSS[0]-MEADOW[0],CROSS[1]-MEADOW[1]),WAY=Math.atan2(CROSS[0]-MEADOW[0],CROSS[1]-MEADOW[1]);
// Every ROUND seconds the bear comes down to the trail. The hikers see it, run back to the trailhead, and wait until it has gone.
function bear(u,t,add){const inn=mv(u<100?u:u-ROUND,-10,16),out=mv(u,36,60),loop=u>=62&&u<138,a=amble(u-62,29,9),D=56,th=loop?a.d/D*TAU:0,R=3; // one slow lap of the meadow
const f=u<100?inn.f-out.f:inn.f,x0=MEADOW[0]+(1-Math.cos(th))*R,z0=MEADOW[1]+Math.sin(th)*R,x=x0+(CROSS[0]-MEADOW[0])*f,z=z0+(CROSS[1]-MEADOW[1])*f;
let h=loop?th:u>=138?swing(0,WAY,ss((u-138)/2)):u<34?WAY:u<60?swing(WAY,WAY+3.1,ss((u-34)/2)):swing(WAY+3.1,0,ss((u-60)/2));
const go=loop?a.go:Math.max(inn.go,out.go,(u>34&&u<36||u>60&&u<62||u>138&&u<140)?.6:0),d=loop?a.d/D*TAU*R:(f+(out.f>0?2*out.f:0))*TRIP+u*.25,S=1.3,e=.8,sx=Math.sin(h)*e,cz=Math.cos(h)*e,gf=ground(x+sx,z+cz),gb=ground(x-sx,z-cz),calm=loop?a.calm:u>16&&u<34?ss((u-17)/1.5)*ss((33.5-u)/1.2):0;
const phase=pace(d,'bear',S),w=go*Math.sin(phase); // it lumbers: the weight rolls from side to side, and the low head swings the other way
add('bear',{x,y:(gf+gb)/2,z,h,tilt:cl((gf-gb)/(2*e),-.2,.2),roll:-.05*w,size:S,phase,go,dip:.14*go*(1+.2*Math.sin(phase*2))+.36*calm*(.75+.25*Math.sin(t*.6)),look:-.16*w+calm*Math.sin(t*.8)*.5})}
function walkers(u,t,add){const a=mv(u,0,15),run=mv(u,16.1,19.8,.4),b=mv(u,60,95),c=mv(u,103,138),far=12,up=28,z0=HEAD+a.f*far-run.f*far+(b.f-c.f)*up;
PARTY[0].forEach((who,i)=>{const dog=who==='dog',late=i*.12,q=u-late,turn=ss((q-15.2)/.7)-ss((q-20.4)/.9)+ss((q-100.5)/1.6)-ss((q-146)/1.8),z=z0-(dog?.7:i*1.5),x=tread(z)+(dog?.95:i?-.22:.22),go=Math.max(a.go,b.go,c.go,run.go);
const h=Math.atan2(tread(z+.5)-tread(z-.5),1)+turn*Math.PI,k=dog?'dog':'hiker',d=(a.f*far+(b.f+c.f)*up)+run.f*far*.6,scared=u>15&&u<58?1:0;
add(k,{x,y:ground(x,z)+run.go*.1*Math.abs(Math.sin(run.f*24+i)),z,h,size:dog?1:.97+.07*(i&1),phase:pace(d,k,1)+i*1.3,go:go+(run.go>0?run.go*(dog?.5:1.25):0),duty:run.go>0?.4:undefined,lean:run.go*.24,dip:0,look:go?(run.go?0:Math.sin(t*.35+i*2)*.25):scared?.35+Math.sin(t*1.1+i)*.15:Math.sin(t*.7+i)*.7,tint:dog?null:rgb(who)})})}

export function cast(t,cam,night,add){
if(cam<HEAD+40){const u=mod(t,ROUND);lot||=[put('runner',tread(51)+4.6,51.6,-2.25),put('jeep',tread(51)+9,51.9,-2.4),put('sign',tread(54)-1.9,54,Math.PI+.25)];for(const{mesh,...w}of lot)add(mesh,w);bear(u,t,add);walkers(u,t,add)}
// animals
const m0=Math.floor((cam-FIRST-14)/GAP);for(let m=m0;m<m0+3;m++){const G=home(m);G.who.forEach((g,i)=>{ // the second one follows the first, a moment behind
const a=amble(t+G.seed-i*1.3,g.walk,g.rest),s=a.d*g.v-i*2.7,[x,z]=along(G,s),n=along(G,s+.6),b=along(G,s-.6),h=Math.atan2(n[0]-b[0],n[1]-b[1]),e=.45*g.size,sx=Math.sin(h)*e,cz=Math.cos(h)*e,gf=ground(x+sx,z+cz),gb=ground(x-sx,z-cz);
const nib=g.mesh==='fox'?0:a.calm*(.8+.2*Math.sin(t*.5+i*2));add(g.mesh,{x,y:(gf+gb)/2,z,h,tilt:(gf-gb)/(2*e),size:g.size,phase:pace(s,g.mesh,g.size),go:a.go,dip:nib,look:a.calm*(1-nib)*Math.sin(t*.7+i)*.8+a.go*Math.sin(t*.23+i*2)*.12})})}
// hikers, up the valley and back, one behind the other
const p0=Math.floor((cam-105)/BEAT);for(let p=Math.max(1,p0);p<p0+2;p++){const range=60,v=.8,leg=range/v,rest=7,T=2*(leg+rest);PARTY[mod(p,PARTY.length)].forEach((who,i)=>{const dog=who==='dog',u=mod(t+mod(p,50)*31+18-i*(dog?1.5:2.1),T),back=u>=T/2,w=back?u-T/2:u,q=Math.min(w,leg),go=w<leg?cl(Math.min(w,leg-w)*1.5):0;
const turn=ss((w-leg-rest+1.6)/1.5),dir=back?-1:1,z=45+p*BEAT+(back?range-q*v:q*v),sway=tread,off=(dir*(1-2*turn))*.22+(dog?.8+Math.sin(t*.3)*.25:0),x=sway(z)+off;
const h=Math.atan2((sway(z+.5)-sway(z-.5)),1)+(back?Math.PI:0)+turn*Math.PI;
add(dog?'dog':'hiker',{x,y:ground(x,z),z,h,size:dog?1:.97+.07*((i*7+p)&1),phase:pace(q*v,dog?'dog':'hiker',1)+i,go,dip:0,look:go?Math.sin(t*.35+i*2)*.25:Math.sin(t*.7+i)*.7,tint:dog?null:rgb(who)})})}
if(night>.55)return;
// a flock crosses the sky, then the sky is empty for a while
const T=95,k=Math.floor(t/T),q=(t-k*T)/30,d=k%2?-1:1;if(q<1)for(let i=0;i<5;i++){const r=n=>h1(i+3,n+mod(k,300)),row=Math.ceil(i/2),sd=i%2?1:-1,z=cam+56+sd*row*1.5+r(1)*1.2+Math.sin(t*.4+i)*.5,x=trail(cam+56)+d*(q*150-75-row*2.1-r(2)*.8),y=22+5*h1(mod(k,300),9)+Math.sin(q*7)*1.6+Math.sin(t*.8+i*1.7)*.35,glide=ss((Math.sin(t*.5+i*.35+k)-.45)/.3);
add('bird',{x,y,z,h:d*Math.PI/2+Math.sin(q*7)*.1,size:1,phase:t*(8.5+r(3))+i*1.9,flap:.75*(1-glide),lift:.12,roll:Math.sin(t*.7+i)*.12})}
// a hawk turning on warm air. It stays far off and low, like the flock, so neither crosses a pinned title
const s0=Math.floor((cam-20)/170);for(let s=s0;s<s0+1;s++){const z0=92+s*170,a=t*.24+s*2,R=11+Math.sin(t*.05)*2,beat=ss((Math.sin(t*.31+s)-.8)/.1);if(z0<cam+50)continue;add('hawk',{fade:ss((z0-cam-50)/14),x:trail(z0)+(s%2?-7:7)+Math.cos(a)*R,y:19+Math.sin(t*.11+s)*2,z:z0+Math.sin(a)*R,h:-a,size:1.15,phase:t*7,flap:.5*beat,lift:.2,roll:-.36})}
}

const VS=`#version 300 es
precision highp float;
in vec3 a;in vec4 j,c;uniform vec3 cam,pos,tint;uniform mat3 R;uniform vec2 pr;uniform float hz,head,size,tilt,roll,phase,go,dip,look,flap,lift,amp,duty,lean;out vec3 P;out vec4 col;
vec2 turn(vec2 v,float t){float s=sin(t),k=cos(t);return vec2(v.x*k+v.y*s,v.y*k-v.x*s);} // v is (up, forward)
void main(){vec3 p=a;float k=c.w;
if(k>.5&&k<1.5){float s=fract(phase/6.2832+j.w),w=max(0.,(s-duty)/(1.-duty)),an=s<duty?1.-2.*s/duty:-1.+2.*w*w*(3.-2.*w);
if(p.y<=j.z+.001)p.yz=vec2(j.z,j.y)+turn(p.yz-vec2(j.z,j.y),-.75*go*sin(3.1416*w));
p.yz=j.xy+turn(p.yz-j.xy,go*amp*an);}
else if(k>1.5&&k<2.5){if(p.y<=j.z+.001)p.yz=vec2(j.z,j.y)+turn(p.yz-vec2(j.z,j.y),.3+.25*go);p.yz=j.xy+turn(p.yz-j.xy,go*.36*cos(phase+j.w*6.2832));}
else if(k>2.5&&k<3.5){p.yz=j.xy+turn(p.yz-j.xy,-1.75*dip+.05*go*sin(phase*2.));vec2 q=vec2(p.x,p.z-j.y);p.xz=vec2(0.,j.y)+vec2(q.x*cos(look)+q.y*sin(look),q.y*cos(look)-q.x*sin(look));}
else if(k>3.5&&k<4.5){float sd=sign(p.x),x=abs(p.x)-j.x,w=lift+flap*sin(phase),e=flap*.8*sin(phase-1.1)-.1,in1=min(x,j.z-j.x),o=max(0.,x-(j.z-j.x));
p.x=sd*(j.x+cos(w)*in1+cos(w+e)*o);p.y+=sin(w)*in1+sin(w+e)*o;}
p.z+=p.y*lean;p.y+=go*(.014*cos(phase*2.)-.014);p.x+=go*.012*sin(phase);p*=size;
p.xy=vec2(p.x*cos(roll)-p.y*sin(roll),p.y*cos(roll)+p.x*sin(roll));p.y+=p.z*tilt;
P=pos+vec3(p.x*cos(head)+p.z*sin(head),p.y,p.z*cos(head)-p.x*sin(head));
col=vec4(c.r<0.?tint:c.rgb,step(4.5,k));
vec3 v=R*(P-cam);gl_Position=vec4(v.x*pr.x,v.y*pr.y+hz*v.z,(v.z*300.4-120.)/299.6,v.z);}`;
const FS=`#version 300 es
precision highp float;
in vec3 P;in vec4 col;uniform vec3 cam,L,sunC,hor,top,beam;uniform float night,fade;out vec4 o;
void main(){vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=cam-P;float D=length(V);V/=D;if(dot(N,V)<0.)N=-N;
float df=max(dot(N,L),0.),rim=pow(1.-max(dot(N,V),0.),3.);
vec3 amb=mix(hor,top,.35+.3*N.y);
vec3 c=col.rgb*(amb*(.62+.2*N.y)+sunC*(df*.85+.1))+sunC*rim*.1;
c+=col.rgb*smoothstep(.86,.985,dot(-V,beam))*(.12+max(dot(N,V),0.))*night*exp(-D*.017)*1.3;
c=mix(c,col.rgb*(.75+.6*night),col.a*max(night,.15));
c=mix(c,hor,(1.-exp(-pow(D*.0078,2.6)))*mix(1.,.9,night)*(1.-col.a*night));
o=vec4(c,1.)*smoothstep(150.,120.,D)*fade;}`;

export function wildlife(gl,compile){const pg=compile(VS,FS),U=n=>U[n]??=gl.getUniformLocation(pg,n),mesh={};
for(const k in MESH){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(MESH[k]),gl.STATIC_DRAW);let o=0;
for(const[n,s]of[['a',3],['j',4],['c',4]]){const l=gl.getAttribLocation(pg,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o);o+=s*4}mesh[k]={vao,n:MESH[k].length/11}}
gl.bindVertexArray(null);
return(set,cam,night,t,still)=>{gl.useProgram(pg);set(U);
cast(t%864000,cam,night,(k,w)=>{if(still)w.go=0; // stands where it is
if(w.z<cam-1||w.z>cam+140)return;const m=mesh[k],f=(n,v=0)=>gl.uniform1f(U(n),v);
gl.uniform3f(U('pos'),w.x,w.y,w.z);gl.uniform3fv(U('tint'),w.tint||[1,1,1]);f('head',w.h);f('size',w.size);f('phase',(w.phase||0)%TAU);f('fade',w.fade??1);f('amp',GAIT[k]?.[1]);f('duty',w.duty??GAIT[k]?.[2]??.6);for(const n of['lean','tilt','roll','go','dip','look','flap','lift'])f(n,w[n]);
gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)});gl.bindVertexArray(null)}}
