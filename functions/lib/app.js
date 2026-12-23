// Routes: /, /page/N and /posts are the site, /mcp is the blog's MCP server. Everything else is a static file on Hosting.
import{homePage,listPage,postPage,missingPage,sitemap,PAGE_SIZE}from'./page.js';
import{mcp}from'./mcp.js';
const within=(ms,p)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error(`Firestore took longer than ${ms} ms`)),ms)})]).finally(()=>clearTimeout(t))};
const ROUTES=[
  [/^\/$/,async s=>{const[d,me]=await Promise.all([s.live(1,PAGE_SIZE),within(2000,s.text('about')).catch(e=>{console.error(e);return null})]);return homePage({...d,me})}],
  [/^\/page\/([2-9]|[1-9]\d{1,3})$/,(s,n)=>s.live(+n,PAGE_SIZE).then(d=>d.posts.length?homePage({...d,page:+n}):null)],
  [/^\/posts$/,s=>s.titles().then(titles=>listPage({titles}))],
  [/^\/posts\/([a-z0-9-]{1,80})$/,async(s,id)=>{const[post,titles]=await Promise.all([s.get(id),s.titles()]),i=titles.findIndex(t=>t.id===id);return post?.live?postPage({post,newer:titles[i-1],older:i<0?undefined:titles[i+1]}):null}],
  [/^\/sitemap\.xml$/,s=>s.titles().then(sitemap),'application/xml'],
];
export const app=({store,key})=>{const blog=mcp({store,key});return async(req,res)=>{
  const path=req.path.replace(/(.)\/$/,'$1');
  if(path==='/mcp')return blog(req,res);
  if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).type('text').send('Use GET');
  const send=(status,body,type='html')=>res.status(status).set('Cache-Control',status===503?'no-store':'public, max-age=0, s-maxage=60').type(type).send(body);
  for(const[re,make,type]of ROUTES){const m=path.match(re);if(!m)continue;
    try{const body=await within(8000,make(store,...m.slice(1)));return body===null?send(404,missingPage()):send(200,body,type)}
    catch(e){console.error(e);return type?send(503,'Try again soon','text'):send(503,homePage({failed:true}))}}
  send(404,missingPage());
};};
