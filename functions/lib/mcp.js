// The MCP server, behind one key: tools for running the blog, and two skills: the steps for publishing a post, and how to write one.
import{createHash,timingSafeEqual}from'node:crypto';
import{McpServer,createMcpHandler}from'@modelcontextprotocol/server';
import{SkillsExtension,skillEntry}from'@modelcontextprotocol/server/ext/skills';
import{toNodeHandler}from'@modelcontextprotocol/node';
import{z}from'zod';
import{render,readTime,about,MarkupError,MAX_WORDS,MAX_ABOUT}from'./markup.js';
import{ICONS}from'./icons.js';
import{NotFound,today}from'./store.js';
import{DEFAULT_ABOUT,DEFAULT_GUIDE}from'./texts.js';
import{PLAN,SECTIONS,ASK_FIRST,ROUTINE,PROCESS}from'./publishing.js';

const FORMAT=`Posts are short: ${MAX_WORDS} words at most. The whole post shows on the home page, and it has its own address for sharing. The first paragraph is also what search results show.

Start with a plain paragraph. Its first letter is set large, so avoid opening with an acronym. A very short post may need nothing else. Otherwise use one or two of these:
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
const title=z.string().trim().min(1).max(80),body=z.string().min(1).max(8000),storyline=z.string().trim().max(80).describe('The storyline in the publishing plan that this post belongs to. Private: it never shows on the site');
const say=o=>({content:[{type:'text',text:JSON.stringify(o,null,2)}]});
const show=p=>{const{words}=render(p.body);return{id:p.id,title:p.title,date:p.date,live:p.live,storyline:p.storyline||null,words,readTime:readTime(words),url:p.live?`https://jessemaxwell.com/posts/${p.id}`:null}};
// One line in the log for each change and each refused sign-in. Never the key or the text.
const log=(severity,message,more)=>console.log(JSON.stringify({severity,message,...more}));
const did=(tool,p)=>{log('NOTICE','Post changed',{tool,post:p.id,live:p.live});return p};
const guard=fn=>async a=>{try{return say(await fn(a))}catch(e){
  const known=e instanceof MarkupError?e.message:e instanceof NotFound?`There is no post with the id "${e.message}". Use list_posts to see the ids.`:null;
  if(!known)console.error(e);return{isError:true,content:[{type:'text',text:known??'That did not work. Try again.'}]}}};

// The writing guide is one saved text. Apps that load skills get it as the write-post skill, and the rest get it from get_writing_guide.
const guide=async store=>{try{return await store.text('guide')??DEFAULT_GUIDE}catch(e){console.error(e);throw new Error('The writing guide could not be read. Try again.')}};
const SKILLS={
'publish-post':async()=>({'SKILL.md':`---
name: publish-post
description: The steps for publishing on Jesse's blog, jessemaxwell.com, from choosing an idea to updating the publishing plan. Start here whenever Jesse wants to write, plan or publish a post, asks what to write about next, or wants to set up or change his publishing goals.
---

${PROCESS}
`}),
'write-post':async store=>({'SKILL.md':`---
name: write-post
description: How a post on Jesse's blog, jessemaxwell.com, should sound. Covers topics, voice, length, formatting and what to keep private. Use while drafting or editing the text of a post. For the steps around it, start with publish-post.
---

${(await guide(store)).trim()}

# Formatting

Read [references/formatting.md](references/formatting.md) before you draft.
`,'references/formatting.md':FORMAT+'\n'}),
};
const find=uri=>{const m=/^skill:\/\/([a-z-]+)\/(.+)$/.exec(uri);return m&&Object.hasOwn(SKILLS,m[1])?{name:m[1],file:m[2]}:null};
const skills=store=>new SkillsExtension({source:{
  list:async()=>({skills:await Promise.all(Object.entries(SKILLS).map(async([name,files])=>skillEntry(name,await files(store))))}),
  get:async uri=>{const f=find(uri);return f?.file==='SKILL.md'?skillEntry(f.name,await SKILLS[f.name](store)):undefined},
  read:async uri=>{const f=find(uri),all=f?await SKILLS[f.name](store):{};return f&&Object.hasOwn(all,f.file)?{text:all[f.file],mimeType:'text/markdown'}:undefined},
}});

// The publishing plan: one saved text for each section, so changing one cannot lose another.
const version=t=>createHash('sha256').update(t).digest('hex').slice(0,12); // of a section's text, so a save from an old copy is refused
const opening=b=>b.trim().split(/\n\s*\n/)[0].slice(0,240);
const plan=async(store,which)=>Object.fromEntries(await Promise.all(SECTIONS.map(async n=>[n,await store.text('plan-'+n,which)??(which==='previous'?null:PLAN[n].start)])));

function server(store,ext){
  const s=new McpServer({name:'jessemaxwell-blog',version:'1.2.0'},{extensions:[ext],capabilities:{tools:{listChanged:false},resources:{listChanged:false}},instructions:'Runs the blog on jessemaxwell.com. To write, plan or publish a post, load the publish-post skill and follow its steps. If you cannot load skills, call get_publishing_plan, which has the same steps, and get_writing_guide. Posts are written as Jesse, in the first person, and go live right away. Show Jesse the finished text and get a yes before you create or change a post, the about text, the writing guide, or the goals or background in the publishing plan.'});
  s.registerTool('create_post',{title:'Create a post',description:`Publish a new post. It shows on the site within about a minute. Follow the publish-post skill, or the steps in get_publishing_plan, first.\n\n${FORMAT}`,inputSchema:z.object({title,body,date:date.optional().describe('Defaults to today'),storyline:storyline.optional(),live:z.boolean().optional().describe('false saves it without showing it on the site')}),annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:true}},guard(async a=>{render(a.body);return show(did('create_post',await store.create(a)))}));
  s.registerTool('update_post',{title:'Change a post',description:'Change a post. Send only what changes; body replaces the whole text and uses the same format as create_post. live: true puts a post back up after take_down_post. If the argument changed, update the publishing plan afterward.',inputSchema:z.object({id:z.string().regex(/^[a-z0-9-]{1,80}$/),title:title.optional(),body:body.optional(),date:date.optional(),storyline:storyline.optional(),live:z.boolean().optional()}),annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:true}},guard(async({id,...c})=>{if(!Object.values(c).some(v=>v!==undefined))throw new MarkupError('Nothing to change. Send a title, body, date, storyline or live.');if(c.body!==undefined)render(c.body);return show(did('update_post',await store.update(id,c)))}));
  s.registerTool('list_posts',{title:'List the posts',description:'List posts, newest first, with their full text. Includes posts that are not showing on the site.',inputSchema:z.object({limit:z.number().int().min(1).max(50).optional().describe('How many to return. 20 unless you say otherwise'),skip:z.number().int().min(0).max(10000).optional().describe('How many of the newest posts to pass over, to reach older ones')}),annotations:{readOnlyHint:true,openWorldHint:false}},guard(async({limit=20,skip=0})=>(await store.all(limit,skip)).map(({id,title,date,live,storyline,body})=>({id,title,date,live,storyline:storyline||null,body}))));
  s.registerTool('take_down_post',{title:'Take a post down',description:'Remove a post from the site. The text is kept, so update_post with live: true brings it back. Update the publishing plan afterward, so it no longer counts this post.',inputSchema:z.object({id:z.string().regex(/^[a-z0-9-]{1,80}$/)}),annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:true}},guard(async({id})=>{const p=did('take_down_post',await store.update(id,{live:false}));return{id:p.id,title:p.title,live:false}}));
  const read={readOnlyHint:true,openWorldHint:false},write={readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:true};
  const save=async(tool,name,text,was,check)=>{const previous=await store.setText(name,text,was,check);log('NOTICE','Text changed',{tool,name});return{saved:text,previous}};
  s.registerTool('get_writing_guide',{title:'Read the writing guide',description:'How Jesse wants posts written: topics, voice, length and what to keep private. The same text as the write-post skill, so skip this if you loaded that. Follow only guide. previous is the version it replaced, and is there only in case Jesse wants it back.',inputSchema:z.object({}),annotations:read},guard(async()=>({guide:await guide(store),previous:await store.text('guide','previous')})));
  s.registerTool('update_writing_guide',{title:'Change the writing guide',description:'Save a new writing guide, in Markdown. Use it when Jesse says how future posts should be written. It replaces the whole guide, so call get_writing_guide right before, even if you loaded the skill, and keep everything he did not ask to change. The reply has the previous version, in case he wants it back.',inputSchema:z.object({guide:z.string().trim().min(1).max(12000)}),annotations:{...write,openWorldHint:false}},guard(a=>save('update_writing_guide','guide',a.guide,DEFAULT_GUIDE)));
  s.registerTool('get_publishing_plan',{title:'Read the publishing plan',description:'Start every post here. Has the steps to follow, the plan (goals, background, storylines, ideas and lessons) and the recent posts, so a new post adds to the story so far. The plan is private to Jesse: never quote its private parts in a post.',inputSchema:z.object({previous:z.boolean().optional().describe('true returns the version before of each section instead, for when Jesse wants one back')}),annotations:read},guard(async a=>{
    if(a.previous)return{previous:await plan(store,'previous')};
    const[now,posts]=await Promise.all([plan(store),store.all(30)]);
    return{today:today(),steps:PROCESS,sections:Object.fromEntries(SECTIONS.map(n=>[n,PLAN[n].about])),plan:now,versions:Object.fromEntries(SECTIONS.map(n=>[n,version(now[n])])),recentPosts:posts.map(p=>({id:p.id,title:p.title,date:p.date,live:p.live,storyline:p.storyline||null,opening:opening(p.body)}))}}));
  const change=(tool,title,names,when)=>s.registerTool(tool,{title,description:`Save one section of the publishing plan, in Markdown. ${when} It replaces that section and leaves the others alone, so call get_publishing_plan right before, keep what still holds, and send that section's version. The reply has the previous text.\n\n${names.map(n=>`${n}: ${PLAN[n].about}`).join('\n')}`,inputSchema:z.object({section:z.enum(names),text:z.string().trim().min(1).max(8000),version:z.string().max(20).describe('The version of this section from get_publishing_plan')}),annotations:{...write,openWorldHint:false}},guard(a=>save(tool,'plan-'+a.section,a.text,PLAN[a.section].start,now=>{if(version(now)!==a.version)throw new MarkupError('This section has changed since you read it, or the version is wrong. Nothing was saved. Call get_publishing_plan, merge your change into the current text and try again.')})));
  change('update_publishing_plan','Update the publishing plan',ROUTINE,'Use it after each post.');
  change('update_publishing_goals','Change the publishing goals or background',ASK_FIRST,'Use it only after Jesse says yes to the exact new text.');
  s.registerTool('get_about',{title:'Read the about text',description:'The paragraph about Jesse at the top of the home page, and the version before it.',inputSchema:z.object({}),annotations:read},guard(async()=>({about:await store.text('about')??DEFAULT_ABOUT,previous:await store.text('about','previous')})));
  s.registerTool('update_about',{title:'Change the about text',description:`Replace the paragraph about Jesse at the top of the home page. It shows within about a minute. One paragraph, ${MAX_ABOUT} words at most, in the first person. It can use **bold**, *italic* and [links](https://example.com). Start from get_about, and keep the LinkedIn link unless Jesse says to drop it. The reply has the previous version, in case he wants it back.`,inputSchema:z.object({about:z.string().min(1).max(2000)}),annotations:write},guard(a=>save('update_about','about',about(a.about),DEFAULT_ABOUT)));
  return s;
}

const hash=s=>createHash('sha256').update(s).digest();
export const allowed=(header,key)=>{const k=(key||'').trim(),m=/^Bearer\s+(\S+)$/i.exec(header||'');return k.length>=32&&!!m&&timingSafeEqual(hash(m[1]),hash(k))};

export function mcp({store,key}){
  // A new server for each request. Claude apps that use the 2026-07-28 protocol get the skill, and older ones get the tools.
  // maxSubscriptions: 0 because a connection held open waiting for changes would keep the function running, and billing, all day.
  const ext=skills(store),onerror=e=>console.error(e),handle=toNodeHandler(createMcpHandler(()=>server(store,ext),{maxSubscriptions:0,onerror}),{onerror});
  return async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    if(!allowed(req.headers.authorization,key())){log('WARNING','MCP sign-in refused',{});res.setHeader('WWW-Authenticate','Bearer');return res.status(401).json({error:'This server needs its key.'})}
    if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Use POST.'})}
    await handle(req,res,req.body);
  };
}
