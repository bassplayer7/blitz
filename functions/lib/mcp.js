// The MCP server: four tools for running the blog, behind one key.
import{createHash,timingSafeEqual}from'node:crypto';
import{McpServer}from'@modelcontextprotocol/sdk/server/mcp.js';
import{StreamableHTTPServerTransport}from'@modelcontextprotocol/sdk/server/streamableHttp.js';
import{z}from'zod';
import{render,readTime,MarkupError,MAX_WORDS}from'./markup.js';
import{ICONS}from'./icons.js';
import{NotFound,today}from'./store.js';

const FORMAT=`Posts are short: ${MAX_WORDS} words at most, about AI. The whole post shows on the home page, and it has its own address for sharing. The first paragraph is also what search results show.

Start with a plain paragraph. Its first letter is set large, so avoid opening with an acronym. Then use two or three of these, not all of them:
**bold**  *italic*  ==highlight==  \`code\`  [link](https://example.com)  :idea: (an icon)
## Subheading
- bullet       - [x] checklist item       1. numbered step
> A pull quote, with an optional last line: > -- Name
--- (a mountain divider)
\`\`\` (a code block) \`\`\`
![what the picture shows](https://address "caption")
Blocks open with ::: and a name, and close with ::: on its own line:
::: tip Title        a useful note (also: try, warning)
::: prompt           words to give an AI
::: number 4         one big figure, then a sentence about it
::: tiles            a - list shown as tiles; start each item with an icon
::: more Title       detail that opens on a tap
::: compare          title line, text, then --- on its own line, then title line, text. The second side is the better one.
Icons: ${Object.keys(ICONS).join(', ')}`;

const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Use YYYY-MM-DD').refine(d=>{const t=new Date(d+'T12:00:00Z');return!isNaN(t)&&t.toISOString().startsWith(d)},'That is not a real date').refine(d=>d<=today(),'The date cannot be in the future');
const title=z.string().trim().min(1).max(80),body=z.string().min(1).max(8000);
const say=o=>({content:[{type:'text',text:JSON.stringify(o,null,2)}]});
const show=p=>{const{words}=render(p.body);return{id:p.id,title:p.title,date:p.date,live:p.live,words,readTime:readTime(words),url:p.live?`https://jessemaxwell.com/posts/${p.id}`:null}};
// One line in the log for each change and each refused sign-in. Never the key or the text.
const log=(severity,message,more)=>console.log(JSON.stringify({severity,message,...more}));
const did=(tool,p)=>{log('NOTICE','Post changed',{tool,post:p.id,live:p.live});return p};
const guard=fn=>async a=>{try{return say(await fn(a))}catch(e){
  const known=e instanceof MarkupError?e.message:e instanceof NotFound?`There is no post with the id "${e.message}". Use list_posts to see the ids.`:null;
  if(!known)console.error(e);return{isError:true,content:[{type:'text',text:known??'The post could not be saved. Try again.'}]}}};

function server(store){
  const s=new McpServer({name:'jessemaxwell-blog',version:'1.0.0'},{instructions:'Runs the blog on jessemaxwell.com. Posts are written as Jesse, in the first person, and go live right away. Show Jesse the finished text and get a yes before you create or change a post.'});
  s.registerTool('create_post',{title:'Create a post',description:`Publish a new post. It shows on the site within about a minute.\n\n${FORMAT}`,inputSchema:{title,body,date:date.optional().describe('Defaults to today'),live:z.boolean().optional().describe('false saves it without showing it on the site')},annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:true}},guard(async a=>{render(a.body);return show(did('create_post',await store.create(a)))}));
  s.registerTool('update_post',{title:'Change a post',description:'Change a post. Send only what changes; body replaces the whole text and uses the same format as create_post. live: true puts a post back up after take_down_post.',inputSchema:{id:z.string().regex(/^[a-z0-9-]{1,80}$/),title:title.optional(),body:body.optional(),date:date.optional(),live:z.boolean().optional()},annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:true}},guard(async({id,...c})=>{if(!Object.values(c).some(v=>v!==undefined))throw new MarkupError('Nothing to change. Send a title, body, date or live.');if(c.body!==undefined)render(c.body);return show(did('update_post',await store.update(id,c)))}));
  s.registerTool('list_posts',{title:'List the posts',description:'List posts, newest first, with their full text. Includes posts that are not showing on the site.',inputSchema:{limit:z.number().int().min(1).max(50).optional().describe('How many to return. 20 unless you say otherwise'),skip:z.number().int().min(0).max(10000).optional().describe('How many of the newest posts to pass over, to reach older ones')},annotations:{readOnlyHint:true,openWorldHint:false}},guard(async({limit=20,skip=0})=>(await store.all(limit,skip)).map(({id,title,date,live,body})=>({id,title,date,live,body}))));
  s.registerTool('take_down_post',{title:'Take a post down',description:'Remove a post from the site. The text is kept, so update_post with live: true brings it back.',inputSchema:{id:z.string().regex(/^[a-z0-9-]{1,80}$/)},annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:true}},guard(async({id})=>{const p=did('take_down_post',await store.update(id,{live:false}));return{id:p.id,title:p.title,live:false}}));
  return s;
}

const hash=s=>createHash('sha256').update(s).digest();
export const allowed=(header,key)=>{const k=(key||'').trim(),m=/^Bearer\s+(\S+)$/i.exec(header||'');return k.length>=32&&!!m&&timingSafeEqual(hash(m[1]),hash(k))};

export async function handleMcp(req,res,{store,key}){
  res.setHeader('Cache-Control','no-store');
  if(!allowed(req.headers.authorization,key)){log('WARNING','MCP sign-in refused',{});res.setHeader('WWW-Authenticate','Bearer');return res.status(401).json({error:'This server needs its key.'})}
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Use POST.'})}
  const s=server(store),t=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
  res.on('close',()=>{t.close();s.close()});
  await s.connect(t);await t.handleRequest(req,res,req.body);
}
