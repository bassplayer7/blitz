// The whole site on this machine, with sample posts held in memory: npm --prefix functions run dev
// Serves site/ the way firebase.json tells Hosting to, so headers, clean URLs and rewrites match.
import{createServer}from'node:http';
import{readFile}from'node:fs/promises';
import{extname,join,resolve}from'node:path';
import{fileURLToPath}from'node:url';
import{app}from'../functions/lib/app.js';
import{memoryStore}from'../functions/lib/store.js';
import samples from'./sample-posts.js';
const root=fileURLToPath(new URL('../site/',import.meta.url)),conf=JSON.parse(await readFile(new URL('../firebase.json',import.meta.url))).hosting;
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const glob=s=>new RegExp('^'+s.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*\*/g,'\u0001').replace(/\*/g,'[^/]*').replace(/\u0001/g,'.*')+'$');
// MANY=40 adds that many older posts, to see the site with a long history
const many=n=>Array.from({length:n},(_,i)=>({...samples[i%samples.length],title:`${samples[i%samples.length].title}, part ${i+1}`,date:new Date(Date.UTC(2026,8,1)-(n-i)*12*864e5).toISOString().slice(0,10)}));
export const DEV_KEY='local-development-key-not-a-secret-0000';
export async function start(port=0,{store=memoryStore(process.env.EMPTY?[]:[...many(+process.env.MANY||0),...samples]),key=DEV_KEY}={}){
  await store.ready;const handle=app({store,key:()=>key});
  const srv=createServer(async(req,res)=>{try{
    if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host||'')){res.writeHead(403);return res.end()} // only this machine, by name
    const url=new URL(req.url,'http://x'),path=decodeURIComponent(url.pathname);
    for(const h of conf.headers)if(glob(h.source).test(path))for(const{key:k,value}of h.headers)res.setHeader(k,value);
    const go=conf.redirects.find(r=>glob(r.source).test(path));if(go){res.writeHead(go.type,{Location:go.destination});return res.end()}
    for(const f of[path,path+'.html',join(path,'index.html')]){const file=resolve(root,'.'+f);if(!file.startsWith(root)||f.endsWith('/'))continue; // nothing outside site/
      const b=await readFile(file).catch(()=>null);if(!b)continue;if(f===join(path,'index.html')&&!path.endsWith('/')){res.writeHead(301,{Location:path+'/'});return res.end()}
      res.setHeader('Content-Type',TYPE[extname(f)]||'application/octet-stream');return res.end(b)}
    if(!conf.rewrites.some(r=>glob(r.source).test(path))){res.writeHead(404,{'Content-Type':TYPE['.html']});return res.end(await readFile(join(root,'404.html')))}
    // the small part of Express that Cloud Functions provides
    const chunks=[];for await(const c of req)chunks.push(c);const raw=Buffer.concat(chunks).toString();try{req.body=raw?JSON.parse(raw):undefined}catch{res.writeHead(400);return res.end()}
    Object.assign(req,{path});Object.assign(res,{status(c){res.statusCode=c;return res},set(k,v){res.setHeader(k,v);return res},type(t){res.setHeader('Content-Type',t==='html'?TYPE['.html']:t.includes('/')?t:'text/plain; charset=utf-8');return res},send(b){res.end(b);return res},json(o){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o));return res}});
    await handle(req,res);
  }catch(e){console.error(e);if(!res.headersSent)res.writeHead(500);res.end()}});
  await new Promise(r=>srv.listen(port,'127.0.0.1',r));return srv;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const s=await start(+process.env.PORT||8080);console.log(`http://127.0.0.1:${s.address().port}  (MCP at /mcp, key ${DEV_KEY})`)}
