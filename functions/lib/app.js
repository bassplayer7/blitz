// Routes: / and /page/N are the site, /mcp is the blog's MCP server. Everything else is a static file on Hosting.
import{homePage,PAGE_SIZE}from'./page.js';
import{handleMcp}from'./mcp.js';
const within=(ms,p)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error(`The posts took longer than ${ms} ms`)),ms)})]).finally(()=>clearTimeout(t))};
export const app=({store,key})=>async(req,res)=>{
  const path=req.path.replace(/(.)\/$/,'$1');
  if(path==='/mcp')return handleMcp(req,res,{store,key:key()});
  const m=path.match(/^\/page\/([1-9]\d{0,3})$/);
  if(path!=='/'&&!m)return res.status(404).type('text').send('Not found');
  if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).type('text').send('Use GET');
  const page=m?+m[1]:1;let data,status=200;
  try{data=await within(8000,store.live(page,PAGE_SIZE));if(page>1&&!data.posts.length)status=404}catch(e){console.error(e);data={failed:true};status=503}
  res.status(status).set('Cache-Control',status===503?'no-store':'public, max-age=0, s-maxage=60').type('html').send(homePage({...data,page}));
};
