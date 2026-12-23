// Checks the whole site in Chromium, WebKit (Safari's engine), an iPhone size and Firefox, on its own local server with 40 posts.
//   npm run qa                 everything, in about a minute. Screenshots go in .qa/
//   npm run qa -- <address>    only looks, at a site that is already up. It never saves or posts anything there
import{chromium,webkit,firefox,devices}from'playwright';
import{readFile,mkdir}from'node:fs/promises';
import{createRequire}from'node:module';
import{fileURLToPath}from'node:url';
process.env.MANY??='35';
const{start}=await import('../dev.js');
const live=process.argv[2]?.replace(/\/$/,''),srv=live?null:await start(0),BASE=live||`http://127.0.0.1:${srv.address().port}`;
const OUT=fileURLToPath(new URL('../../.qa/',import.meta.url)),AXE=await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8');
await mkdir(OUT,{recursive:true});
const bad=[],good=[],check=(ok,what)=>(ok?good:bad).push(what);
const PAGES=['/','/posts','/score/','/lift',...(live?[]:['/page/2','/posts/tell-it-why'])];
const wide={viewport:{width:1440,height:900}},phone={viewport:{width:390,height:844}};

// a fresh visitor, whose browser errors count as failures
async function visit(b,opt,name,fn){const c=await b.newContext({reducedMotion:'no-preference',...opt}),p=await c.newPage();
  p.on('pageerror',e=>bad.push(`${name}: ${e.message}`));p.on('console',m=>{if(m.type()==='error'&&!/status of 404/.test(m.text()))bad.push(`${name}: ${m.text()}`)});
  try{await fn(p)}catch(e){bad.push(`${name}: ${e.message.split('\n')[0]}`)}finally{await c.close()}}
const open=async(p,path,wait=1200)=>{await p.goto(BASE+path);await p.waitForTimeout(wait)};

const looks=(b,opt,name)=>visit(b,opt,name,async p=>{for(const path of PAGES){await open(p,path,1800);
  const r=await p.evaluate(()=>({over:document.documentElement.scrollWidth-innerWidth,land:!!document.getElementById('land')?.getContext('webgl2'),button:!!document.getElementById('motion')}));
  check(r.over<=0,`${name} ${path}: nothing scrolls sideways`);check(r.land,`${name} ${path}: the landscape draws`);check(r.button,`${name} ${path}: the pause button is there`);
  await p.screenshot({path:`${OUT}${name}${path.replace(/\W+/g,'-')}.png`})}});

const apps=(b,opt,name)=>visit(b,opt,name+' apps',async p=>{
  await open(p,'/score/',400);await p.fill('.ed input','Ann');await p.click('.ok');await p.fill('.pt','30');await p.click('.pl');await p.fill('.pt','-5');await p.click('.pl');
  check(await p.textContent('.tot span')==='25',`${name}: scores add up, with a typed minus`);await p.reload();check(await p.textContent('.tot span')==='25',`${name}: the game is still there after a reload`);
  await open(p,'/lift',400);await p.click('#go');await p.waitForTimeout(1300);await p.click('#menu a[href="/score/"]');await p.waitForTimeout(900);check(/Timer8\d/.test(await p.textContent('#menu a[href="/lift"]')),`${name}: a break shows in the menu on other pages`)});

const access=(b,opt,name)=>visit(b,{...opt,reducedMotion:'reduce',bypassCSP:true},name+' accessibility',async p=>{for(const path of[...PAGES,'/nope']){await open(p,path,700);await p.evaluate(AXE);
  const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>`${v.id} at ${v.nodes.map(n=>n.target).join(' ')}`));
  check(!v.length,`${name} ${path}: accessibility${v.length?': '+v.join('; '):''}`)}});

const motion=b=>visit(b,{...wide,reducedMotion:'reduce'},'Reduce Motion',async p=>{for(const path of['/','/score/','/lift']){await open(p,path,2200);const a=await p.screenshot();await p.waitForTimeout(1200);check(a.equals(await p.screenshot()),`Reduce Motion ${path}: nothing moves`)}
  await open(p,'/',500);await p.click('#motion');await p.reload();await p.waitForTimeout(400);check(await p.evaluate(()=>document.documentElement.classList.contains('moves')),'the play button is remembered')});

const moon=(b,opt,name)=>visit(b,opt,name+' moon',async p=>{await open(p,'/');const T=await p.evaluate(()=>document.body.offsetHeight-innerHeight);let over=0,seen=0;
  for(let f=0;f<=1.001;f+=.025){await p.evaluate(y=>scrollTo(0,y),T*f);await p.waitForTimeout(130);
    const r=await p.evaluate(()=>{const m=document.getElementById('moon'),b=m.getBoundingClientRect(),on=+getComputedStyle(m).opacity>.03,hit=[...document.querySelectorAll(innerWidth<=1040?'.lead h1,.lead p':'.ti>span,.lead h1,.lead p')].some(e=>{const q=e.getBoundingClientRect();return q.width&&q.left<b.right&&q.right>b.left&&q.top<b.bottom&&q.bottom>b.top});return[on,on&&hit]});seen+=r[0];over+=r[1]}
  check(!over,`${name}: the moon is never behind words`);if(!live)check(seen>0,`${name}: the moon comes up`)});

const t0=Date.now(),[cr,wk,ff]=await Promise.all([chromium.launch(),webkit.launch(),firefox.launch()]);
await Promise.all([looks(cr,wide,'chrome'),looks(cr,phone,'chrome-phone'),looks(wk,wide,'safari'),looks(wk,devices['iPhone 15'],'iphone'),looks(ff,wide,'firefox')]);
await Promise.all([...(live?[]:[apps(cr,wide,'chrome'),apps(wk,devices['iPhone 15'],'iphone'),apps(ff,wide,'firefox')]),access(cr,wide,'wide'),access(cr,phone,'phone'),motion(cr),moon(cr,wide,'wide'),moon(cr,phone,'phone')]);
await Promise.all([cr,wk,ff].map(b=>b.close()));srv?.close();
console.log(`${BASE}: ${good.length} checks passed, ${bad.length} failed, in ${Math.round((Date.now()-t0)/1000)} s. Screenshots: ${OUT}`);
for(const x of bad)console.log('FAILED  '+x);
process.exit(bad.length?1:0);
