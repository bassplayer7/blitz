import test,{before,after}from'node:test';import assert from'node:assert/strict';
import{Client}from'@modelcontextprotocol/sdk/client/index.js';import{StreamableHTTPClientTransport}from'@modelcontextprotocol/sdk/client/streamableHttp.js';
import{start,DEV_KEY}from'../../scripts/dev.js';import{memoryStore}from'../lib/store.js';import{allowed}from'../lib/mcp.js';import{homePage}from'../lib/page.js';
let srv,base,c;const store=memoryStore();
before(async()=>{srv=await start(0,{store});base=`http://127.0.0.1:${srv.address().port}`;c=new Client({name:'test',version:'1'});await c.connect(new StreamableHTTPClientTransport(new URL(base+'/mcp'),{requestInit:{headers:{Authorization:`Bearer ${DEV_KEY}`}}}))});
after(async()=>{await c.close();srv.close()});
const call=async(name,args)=>{const r=await c.callTool({name,arguments:args});let v=r.content[0].text;try{v=JSON.parse(v)}catch{}return{err:!!r.isError,v}},get=p=>fetch(base+p,{redirect:'manual'});
test('the key is required',async()=>{
  for(const a of[undefined,'Bearer wrong','Bearer ',DEV_KEY,`Basic ${DEV_KEY}`])for(const method of['POST','GET','DELETE']){const r=await fetch(base+'/mcp',{method,headers:{'Content-Type':'application/json',...(a&&{Authorization:a})},body:method==='POST'?'{}':undefined});assert.equal(r.status,401);assert.equal(r.headers.get('cache-control'),'no-store')}
  for(const k of[undefined,'','short'])assert.equal(allowed(`Bearer ${k}`,k),false)});
test('exactly four tools',async()=>assert.deepEqual((await c.listTools()).tools.map(t=>t.name).sort(),['create_post','list_posts','take_down_post','update_post']));
test('a post goes up, changes, comes down and comes back',async()=>{
  assert.match(await(await get('/')).text(),/first post is on its way/);
  const p=await call('create_post',{title:'Hello <there>',body:'My **first** post.'});assert.equal(p.err,false);assert.equal(p.v.url,'https://jessemaxwell.com/#hello-there');
  let h=await(await get('/')).text();assert.match(h,/<h2>Hello &lt;there&gt;<\/h2>/);assert.match(h,/My <strong>first<\/strong> post/);
  await call('update_post',{id:'hello-there',body:'Better text.'});assert.match(await(await get('/')).text(),/Better text\./);
  await call('take_down_post',{id:'hello-there'});assert.doesNotMatch(await(await get('/')).text(),/Better text/);assert.equal((await call('list_posts',{})).v[0].live,false);
  await call('update_post',{id:'hello-there',live:true});assert.match(await(await get('/')).text(),/Better text/)});
test('mistakes come back as errors Claude can fix',async()=>{
  for(const[n,a,re]of[['create_post',{title:'x',body:'word '.repeat(300)},/limit is 250/],['create_post',{title:'x',body:'Hi.',date:'2026-02-30'},/real date/],['create_post',{title:'x',body:'Hi.',date:'2999-01-01'},/future/],['update_post',{id:'nope',title:'x'},/no post with the id/],['update_post',{id:'hello-there'},/Nothing to change/],['take_down_post',{id:'../x'},/./]]){const r=await call(n,a);assert.equal(r.err,true,n);assert.match(String(r.v.message??JSON.stringify(r.v)),re)}
  assert.equal((await store.all()).length,1)});
test('pages, apps and missing addresses',async()=>{
  for(let i=0;i<9;i++)await store.create({title:`Post ${i}`,body:'Hi.',date:'2026-03-0'+(i+1)});
  assert.match(await(await get('/')).text(),/href="\/page\/2">Older/);const p2=await get('/page/2');assert.equal(p2.status,200);assert.match(await p2.text(),/href="\/">Newer/);
  for(const[p,s]of[['/page/3',404],['/page/0',404],['/nope',404],['/score/',200],['/score',301],['/lift',200],['/assets/wildlife.js',200],['/assets/menu.js',200],['/assets/menu.css',200],['/sw.js',200],['/manifest.json',200],['/score/manifest.json',200],['/score/credits',301],['/score/credits.html',301]])assert.equal((await get(p)).status,s,p);
  assert.match((await get('/')).headers.get('cache-control'),/s-maxage=60/)});
test('every page has the same menu and every file kept for offline use exists',async()=>{
  for(const p of['/','/score/','/lift','/nope']){const h=await(await get(p)).text();assert.match(h,/<nav id="menu"[^>]*>.*<a href="\/score\/"[^>]*>Scores<\/a><a href="\/lift"[^>]*>Timer<\/a><\/nav>/,p);assert.match(h,/\/assets\/menu\.js/,p)}
  const list=JSON.parse((await(await get('/sw.js')).text()).match(/CORE=(\[.*?\])/)[1].replace(/'/g,'"'));for(const p of list)assert.equal((await get(p)).status,200,p)});
test('the page still loads when the posts cannot',async()=>{const s=await start(0,{store:{live:async()=>{throw new Error('down')}}});try{const r=await fetch(`http://127.0.0.1:${s.address().port}/`);assert.equal(r.status,503);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(await r.text(),/did not load/)}finally{s.close()}});
test('one broken post does not break the rest',()=>{const p={date:'2026-01-01',tone:0,title:'t'};assert.match(homePage({posts:[{...p,id:'a',body:'## bad'},{...p,id:'b',body:'Good.'}]}),/<p>Good\.<\/p>/)});
