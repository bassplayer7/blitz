import test,{before,after}from'node:test';import assert from'node:assert/strict';
import{Client,StreamableHTTPClientTransport}from'@modelcontextprotocol/client';
import{start,DEV_KEY}from'../../scripts/dev.js';import{memoryStore}from'../lib/store.js';import{DEFAULT_GUIDE}from'../lib/texts.js';import{allowed}from'../lib/mcp.js';import{homePage,postPage}from'../lib/page.js';
let srv,base,c;const store=memoryStore();
before(async()=>{srv=await start(0,{store});base=`http://127.0.0.1:${srv.address().port}`;c=new Client({name:'test',version:'1'});await c.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp'),{requestInit:{headers:{Authorization:`Bearer ${DEV_KEY}`}}}))});
after(async()=>{await c.close();srv.close()});
const call=async(name,args)=>{const r=await c.callTool({name,arguments:args});let v=r.content[0].text;try{v=JSON.parse(v)}catch{}return{err:!!r.isError,v}},get=p=>fetch(base+p,{redirect:'manual'});
test('the key is required',async()=>{
  for(const a of[undefined,'Bearer wrong','Bearer ',DEV_KEY,`Basic ${DEV_KEY}`])for(const method of['POST','GET','DELETE']){const r=await fetch(base+'/mcp',{method,headers:{'Content-Type':'application/json',...(a&&{Authorization:a})},body:method==='POST'?'{}':undefined});assert.equal(r.status,401);assert.equal(r.headers.get('cache-control'),'no-store')}
  for(const k of[undefined,'','short'])assert.equal(allowed(`Bearer ${k}`,k),false)});
test('exactly these tools',async()=>assert.deepEqual((await c.listTools()).tools.map(t=>t.name).sort(),['create_post','get_about','get_publishing_plan','get_writing_guide','list_posts','take_down_post','update_about','update_post','update_publishing_goals','update_publishing_plan','update_writing_guide']));
test('a post goes up, changes, comes down and comes back',async()=>{
  assert.match(await(await get('/')).text(),/first post is on its way/);
  const p=await call('create_post',{title:'Hello <there>',body:'My **first** post.'});assert.equal(p.err,false);assert.equal(p.v.url,'https://jessemaxwell.com/posts/hello-there');
  let h=await(await get('/')).text();assert.match(h,/<h2 class="ti">Hello &lt;there&gt;<\/h2>/);assert.match(h,/My <strong>first<\/strong> post/);
  await call('update_post',{id:'hello-there',body:'Better text.'});assert.match(await(await get('/')).text(),/Better text\./);
  await call('take_down_post',{id:'hello-there'});assert.doesNotMatch(await(await get('/')).text(),/Better text/);assert.equal((await call('list_posts',{})).v[0].live,false);
  await call('update_post',{id:'hello-there',live:true});assert.match(await(await get('/')).text(),/Better text/)});
test('mistakes come back as errors Claude can fix',async()=>{
  for(const[n,a,re]of[['create_post',{title:'x',body:'word '.repeat(300)},/limit is 250/],['create_post',{title:'x',body:'Hi.',date:'2026-02-30'},/real date/],['create_post',{title:'x',body:'Hi.',date:'2999-01-01'},/future/],['update_post',{id:'nope',title:'x'},/no post with the id/],['update_post',{id:'hello-there'},/Nothing to change/],['take_down_post',{id:'../x'},/./]]){const r=await call(n,a);assert.equal(r.err,true,n);assert.match(String(r.v.message??JSON.stringify(r.v)),re)}
  assert.equal((await store.all()).length,1)});
test('pages, apps and missing addresses',async()=>{
  for(let i=0;i<9;i++)await store.create({title:`Post ${i}`,body:'Hi.',date:'2026-03-0'+(i+1)});
  assert.match(await(await get('/')).text(),/href="\/page\/2">Older/);const p2=await get('/page/2');assert.equal(p2.status,200);assert.match(await p2.text(),/href="\/">Newer/);
  for(const[p,s]of[['/page/3',404],['/page/0',404],['/page/1',404],['/posts',200],['/posts/hello-there',200],['/posts/nope',404],['/posts/No%20pe',404],['/robots.txt',200],['/icons/share.jpg',200],['/assets/motion.js',200],['/nope',404],['/score/',200],['/score',301],['/lift',200],['/assets/wildlife.js',200],['/assets/menu.js',200],['/assets/menu.css',200],['/sw.js',200],['/manifest.json',200],['/score/manifest.json',200],['/score/credits',301],['/score/credits.html',301]])assert.equal((await get(p)).status,s,p);
  assert.match((await get('/')).headers.get('cache-control'),/s-maxage=60/)});
test('every page has the same menu and every file kept for offline use exists',async()=>{
  for(const p of['/','/page/2','/posts','/posts/hello-there','/score/','/lift','/nope']){const h=await(await get(p)).text();assert.match(h,/<nav id="menu"[^>]*>.*<a href="\/score\/"[^>]*>Scores<\/a><a href="\/lift"[^>]*>Timer<\/a><\/nav>/,p);assert.match(h,/\/assets\/menu\.js/,p)}
  const list=JSON.parse((await(await get('/sw.js')).text()).match(/CORE=(\[.*?\])/)[1].replace(/'/g,'"'));for(const p of list)assert.equal((await get(p)).status,200,p)});
test('the page still loads when the posts cannot',async()=>{const s=await start(0,{store:{live:async()=>{throw new Error('down')},text:async()=>{throw new Error('down')}}});try{const r=await fetch(`http://127.0.0.1:${s.address().port}/`);assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(await r.text(),/did not load/)}finally{s.close()}});
test('no page names his employer',async()=>{for(const p of['/','/posts','/posts/hello-there','/score/','/lift'])assert.doesNotMatch(await(await get(p)).text(),/swiftotter/i,p)});
test('one broken post does not break the rest',()=>{const p={date:'2026-01-01',tone:0,title:'t'};assert.match(homePage({posts:[{...p,id:'a',body:'## bad'},{...p,id:'b',body:'Good.'}]}),/<p>Good\.<\/p>/)});

test('every post has a lasting page of its own, and a list and sitemap that reach it',async()=>{
  const st=memoryStore();for(let i=1;i<=34;i++)await st.create({title:`Note ${i}`,body:`Opening ${i} with **bold** & "quotes".\n\n## Part\nMore.`,date:`20${25+(i>20)}-01-${String((i%28)+1).padStart(2,'0')}`});
  await st.create({title:'Hidden',body:'Not yet.',live:false});const s=await start(0,{store:st}),b=`http://127.0.0.1:${s.address().port}`,read=async p=>{const r=await fetch(b+p);return[r.status,await r.text(),r]};
  try{
    const[,h]=await read('/posts/note-3');assert.match(h,/<h1 class="ti">Note 3<\/h1>/);assert.match(h,/<title>Note 3 \| Jesse Maxwell<\/title>/);assert.match(h,/name="description" content="Opening 3 with bold &amp; &quot;quotes&quot;\."/);assert.match(h,/rel="canonical" href="https:\/\/jessemaxwell\.com\/posts\/note-3"/);assert.match(h,/<h2>Part<\/h2>/);assert.match(h,/<small>Newer<\/small>/);assert.match(h,/<small>Older<\/small>/);
    const data=JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);assert.equal(data['@type'],'BlogPosting');assert.equal(data.headline,'Note 3');assert.equal(data.description,'Opening 3 with bold & "quotes".');
    const seen=new Set();for(let n=1;n<=5;n++){const[c,t]=await read(n===1?'/':`/page/${n}`);assert.equal(c,200);for(const m of t.matchAll(/<article[^>]* id="([^"]+)"/g))seen.add(m[1])}assert.equal(seen.size,34);
    const[,l]=await read('/posts');assert.equal([...l.matchAll(/<li><a href="\/posts\//g)].length,34);assert.ok(l.indexOf('>2026<')<l.indexOf('>2025<'));assert.doesNotMatch(l,/Hidden/);
    const[,m,r]=await read('/sitemap.xml');assert.match(r.headers.get('content-type'),/xml/);assert.equal([...m.matchAll(/<loc>/g)].length,38);assert.doesNotMatch(m,/hidden/);
    const[c,n]=await read('/posts/hidden');assert.equal(c,404);assert.match(n,/noindex/)}finally{s.close()}});
test('Claude can reach posts older than the first 50',async()=>{const r=await call('list_posts',{limit:2,skip:1});assert.equal(r.v.length,2);assert.equal(r.v[0].id,(await store.all())[1].id)});
test('a post title cannot break out of the page data',()=>{const h=postPage({post:{id:'a',title:'</script><b>',date:'2026-01-01',tone:0,body:'Hi.'}});assert.doesNotMatch(h,/<\/script><b>/)});
test('the local server stays inside site/ and answers only to this machine',async()=>{const{request}=await import('node:http');
  const ask=(path,host)=>new Promise((ok,no)=>request({port:srv.address().port,host:'127.0.0.1',path,headers:host?{host}:{}},r=>{r.resume();ok(r.statusCode)}).on('error',no).end());
  for(const p of['/..%2fREADME.md','/..%2f.firebaserc','/assets/..%2f..%2fREADME.md','/%2e%2e%2fREADME.md'])assert.equal(await ask(p),404,p);
  assert.equal(await ask('/assets/motion.js'),200);assert.equal(await ask('/assets/motion.js','evil.example'),403)});
test('changes and refused sign-ins are logged, without the key or the text',async t=>{const lines=[];t.mock.method(console,'log',l=>lines.push(l));
  await call('create_post',{title:'Logged',body:'Private words.'});await call('take_down_post',{id:'logged'});await call('update_writing_guide',{guide:'Private words.'});await fetch(base+'/mcp',{method:'POST',headers:{Authorization:'Bearer wrong-key-value'}});
  const all=lines.join('\n');assert.match(all,/create_post.*logged/);assert.match(all,/take_down_post.*logged/);assert.match(all,/update_writing_guide/);assert.match(all,/refused/);assert.doesNotMatch(all,/Private words|wrong-key|not-a-secret/);await store.setText('guide',DEFAULT_GUIDE)});
test('the writing guide reaches Claude as a skill and as a tool, and changes to it show in both',async()=>{
  const{SkillsClient}=await import('@modelcontextprotocol/client/ext/skills'),m=new Client({name:'new',version:'1'},{versionNegotiation:{mode:'auto'}});
  await m.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp'),{requestInit:{headers:{Authorization:`Bearer ${DEV_KEY}`}}}));
  try{const sk=new SkillsClient(m),load=async()=>{const{skills}=await sk.list(),e=skills.find(x=>JSON.stringify(x).includes('skill://write-post/'));assert.equal(skills.length,2);return[await sk.read(e),await sk.read(e,'references/formatting.md')]}; // read() checks size, digest and frontmatter
    let[a,b]=await load();assert.equal(a.verified,true);assert.equal(a.frontmatter.name,'write-post');assert.match(a.body,/What makes a post/);assert.match(b.text,/::: tip/);
    assert.match((await call('get_writing_guide',{})).v.guide,/What makes a post/);
    const r=await call('update_writing_guide',{guide:'# Rules\n\n---\n\nAlways open with a café story.'});assert.equal(r.err,false);assert.match(r.v.previous,/What makes a post/);
    [a]=await load();assert.equal(a.verified,true);assert.match(a.body,/café story/);assert.doesNotMatch(a.body,/What makes a post/);assert.match((await call('get_writing_guide',{})).v.guide,/café story/);
    assert.equal((await call('update_writing_guide',{guide:' '})).err,true);assert.equal((await call('update_writing_guide',{guide:'x'.repeat(12001)})).err,true);
    assert.equal((await m.listTools()).tools.length,11);
  }finally{await m.close()}});
test('the about text can be changed, safely',async()=>{
  assert.match((await call('get_about',{})).v.about,/VP of Operations/);
  for(const[t,re]of[['one\n\ntwo',/one paragraph/],['word '.repeat(81),/limit is 80/],['[x](javascript:alert)',/must start with/],['   ',/empty/]]){const r=await call('update_about',{about:t});assert.equal(r.err,true);assert.match(String(r.v),re)}
  const r=await call('update_about',{about:'I build **things** & <b>agents</b>. [Say hi](https://example.com).'});assert.match(r.v.previous,/VP of Operations/);assert.match((await call('get_about',{})).v.previous,/VP of Operations/);
  const h=await(await get('/')).text();assert.match(h,/<p id="me">I build <strong>things<\/strong> &amp; &lt;b&gt;agents&lt;\/b&gt;\. <a href="https:\/\/example\.com">Say hi<\/a>\.<\/p>/);
  assert.match(homePage({me:'[x](nope)'}),/<p id="me">Your org chart/)});
test('the home page keeps working if only the about text cannot be read',async()=>{const st=memoryStore();for(const text of[async()=>{throw new Error('down')},()=>new Promise(()=>{})]){st.text=text;const s=await start(0,{store:st});try{const r=await fetch(`http://127.0.0.1:${s.address().port}/`);assert.equal(r.status,200);assert.match(await r.text(),/VP of Operations/)}finally{s.close()}}});
test('no connection is held open, because that would keep the function billing',async()=>{const v='2026-07-28';
  const r=await fetch(base+'/mcp',{method:'POST',signal:AbortSignal.timeout(3000),headers:{Authorization:`Bearer ${DEV_KEY}`,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':v,'Mcp-Method':'subscriptions/listen'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'subscriptions/listen',params:{notifications:{resourcesListChanged:true},_meta:{'io.modelcontextprotocol/protocolVersion':v,'io.modelcontextprotocol/clientInfo':{name:'t',version:'1'},'io.modelcontextprotocol/clientCapabilities':{}}}})});
  assert.match(await r.text(),/limit/i)});
test('a database error never reaches Claude word for word',async()=>{const st=memoryStore();st.text=async()=>{throw new Error('projects/secret-detail')};const s=await start(0,{store:st}),v='2026-07-28',name='skill://write-post/SKILL.md';
  try{for(const method of['skills/list','skills/get','resources/read']){const r=await fetch(`http://127.0.0.1:${s.address().port}/mcp`,{method:'POST',headers:{Authorization:`Bearer ${DEV_KEY}`,'Content-Type':'application/json',Accept:'application/json, text/event-stream','MCP-Protocol-Version':v,'Mcp-Method':method,'Mcp-Name':name},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params:{...(method!=='skills/list'&&{uri:name}),_meta:{'io.modelcontextprotocol/protocolVersion':v,'io.modelcontextprotocol/clientInfo':{name:'t',version:'1'},'io.modelcontextprotocol/clientCapabilities':{}}}})}),t=await r.text();assert.match(t,/could not be read/,method);assert.doesNotMatch(t,/secret-detail/)}}finally{s.close()}});
test('the publishing steps reach Claude as a skill and as a tool',async()=>{
  const{SkillsClient}=await import('@modelcontextprotocol/client/ext/skills'),m=new Client({name:'new',version:'1'},{versionNegotiation:{mode:'auto'}});
  await m.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp'),{requestInit:{headers:{Authorization:`Bearer ${DEV_KEY}`}}}));
  try{const sk=new SkillsClient(m),{skills}=await sk.list(),r=await sk.read(skills.find(x=>JSON.stringify(x).includes('skill://publish-post/')));
    assert.equal(r.verified,true);assert.equal(r.frontmatter.name,'publish-post');const{steps}=(await call('get_publishing_plan',{})).v;assert.ok(r.body.includes(steps));
    const names=(await m.listTools()).tools.map(t=>t.name);for(const t of steps.match(/\b(?:get|create|update|list)_[a-z_]+/g))assert.ok(names.includes(t),t)}finally{await m.close()}});
test('the publishing plan grows one section at a time, and stays off the site',async()=>{
  const st=memoryStore(),s=await start(0,{store:st}),b=`http://127.0.0.1:${s.address().port}`,m=new Client({name:'t',version:'1'});await m.connect(new StreamableHTTPClientTransport(new URL(b+'/mcp'),{requestInit:{headers:{Authorization:`Bearer ${DEV_KEY}`}}}));
  const ask=async(name,args)=>{const r=await m.callTool({name,arguments:args});return{err:!!r.isError,v:r.isError?r.content[0].text:JSON.parse(r.content[0].text)}};
  try{
    let{v}=await ask('get_publishing_plan',{});assert.deepEqual(Object.keys(v.plan),['goals','background','storylines','ideas','lessons']);assert.match(v.plan.goals,/leaders/);assert.equal(v.plan.background,'');assert.deepEqual(v.recentPosts,[]);
    const old=v.versions,change=async(section,text,version,tool='update_publishing_plan')=>ask(tool,{section,text,version:version??(await ask('get_publishing_plan',{})).v.versions[section]});
    assert.equal((await change('storylines','SECRETPLAN one')).v.previous,'');assert.equal((await change('storylines','SECRETPLAN two')).v.previous,'SECRETPLAN one');
    const stale=await change('storylines','from an old copy',old.storylines);assert.equal(stale.err,true);assert.match(stale.v,/changed since you read it/);
    assert.equal((await change('storylines','SECRETPLAN two',old.storylines)).err,false); // the same save again, as a retry does
    assert.equal((await change('goals','x')).err,true);assert.equal((await change('ideas','x',undefined,'update_publishing_goals')).err,true);
    assert.match((await change('goals','SECRETPLAN goals',undefined,'update_publishing_goals')).v.previous,/leaders/);
    await ask('create_post',{title:'First',body:'The claim.\n\nThe reasoning.',storyline:'SECRETPLAN thread'});
    ({v}=await ask('get_publishing_plan',{}));assert.equal(v.plan.storylines,'SECRETPLAN two');assert.equal(v.plan.ideas,'');assert.equal(v.recentPosts[0].storyline,'SECRETPLAN thread');assert.equal(v.recentPosts[0].opening,'The claim.');assert.equal('previous'in v,false);
    ({v}=await ask('get_publishing_plan',{previous:true}));assert.equal(v.previous.storylines,'SECRETPLAN one');assert.equal(v.previous.ideas,null);
    for(const[n,t]of[['nope','x'],['ideas','  '],['ideas','x'.repeat(8001)]])assert.equal((await change(n,t,old.ideas)).err,true);assert.equal((await ask('update_publishing_plan',{section:'ideas',text:'x'})).err,true);
    await ask('update_post',{id:'first',storyline:'SECRETPLAN moved'});assert.equal((await ask('list_posts',{})).v[0].storyline,'SECRETPLAN moved');
    for(const p of['/','/posts','/posts/first','/sitemap.xml']){const r=await fetch(b+p);assert.equal(r.status,200);assert.doesNotMatch(await r.text(),/SECRETPLAN/,p)}
  }finally{await m.close();s.close()}});
