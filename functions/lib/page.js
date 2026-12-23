// The pages that show posts: home, older posts, one post, and the list of them all.
import{icon,sprite}from'./icons.js';
import{render,readTime,summary,esc,inline}from'./markup.js';
import{DEFAULT_ABOUT}from'./texts.js';
export const PAGE_SIZE=8;
const SITE='https://jessemaxwell.com',ABOUT='Short, pointed posts by Jesse Maxwell, VP of Operations at SwiftOtter, on how leaders should think about AI.';
const FONTS='https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,400..900&family=Newsreader:ital,opsz,wght@0,6..72,200..700;1,6..72,200..700&display=swap';
const letters=(w,from)=>[...w].map((c,i)=>`<i style="--i:${from+i}">${c}</i>`).join('');
const day=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',...o}),longDate=d=>day(d,{year:'numeric'});
const ME={'@type':'Person','@id':SITE+'/#jesse',name:'Jesse Maxwell',url:SITE+'/',jobTitle:'VP of Operations',worksFor:{'@type':'Organization',name:'SwiftOtter'},sameAs:['https://www.linkedin.com/in/jessemaxwelltech']};

function article(p,i,alone=false){
  let r;try{r=render(p.body)}catch(e){console.error(`post ${p.id} did not render`,e);return null} // one bad post must not take the page down
  const h=alone?'h1':'h2',html=alone?r.html.replace(/<(\/?)h3>/g,'<$1h2>'):r.html;
  return{text:summary(r.html),html:`<article class="post t${p.tone}${i%2?'':' r'}" id="${esc(p.id)}" data-tone="${p.tone}">
<${h} class="ti">${esc(p.title)}</${h}>
<div class="plate"><div class="face"><div class="cover" aria-hidden="true"></div>
<div class="meta"><time datetime="${esc(p.date)}">${icon('cal')}${longDate(p.date)}</time><span>${icon('clock')}${readTime(r.words)}</span>${alone?'':`<a href="/posts/${esc(p.id)}">${icon('link')}Link<span class="sr"> to ${esc(p.title)}</span></a>`}</div>
${html}
</div></div>
</article>`}}

const APPS=`<section id="apps" aria-label="Apps">
<a class="app" href="/score/"><span><b>Card game scores</b><small>The convenient way to count score.</small></span>
<span class="fan" aria-hidden="true"><i style="--c:#2f8fe8;--n:-1.5">29</i><i style="--c:#f4602c;--n:-.5">41</i><i style="--c:#4fae55;--n:.5">48</i><i style="--c:#fdd835;--n:1.5">62</i></span></a>
<a class="app" href="/lift"><span><b>Weight lifting timer</b><small>Easily track breaks.</small></span>
<span class="sec" id="sec" aria-hidden="true">90</span></a>
</section>`;
const pager=(links,label='More posts')=>{const a=links.filter(Boolean);return a.length?`<nav class="pager" aria-label="${label}">${a.map(([href,text,small])=>`<a href="${esc(href)}">${small?`<small>${small}</small> `:''}${esc(text)}</a>`).join('')}</nav>`:''};
const empty=t=>`<p class="empty">${t}</p>`;

// home: its link to itself shows only in the phone menu, where the current page is marked. index: false for pages that are not worth finding in a search.
function page({title,about=ABOUT,path,main,home=false,index=true,type='website',extra='',data}){
  const url=SITE+path;
  return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
${index?`<link rel="canonical" href="${esc(url)}">
<meta property="og:url" content="${esc(url)}">`:'<meta name="robots" content="noindex">'}
<meta property="og:site_name" content="Jesse Maxwell">
<meta property="og:title" content="${esc(title.replace(/ \| Jesse Maxwell$/,''))}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:type" content="${type}">
<meta property="og:image" content="${SITE}/icons/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Jesse Maxwell, over a mountain valley at sunrise">
<meta name="twitter:card" content="summary_large_image">
${extra}<meta name="theme-color" content="#7aa5b6">
<link rel="icon" href="/icons/favicon.png">
<link rel="apple-touch-icon" href="/icons/icon-300.png">
<link rel="manifest" href="/manifest.json">
<script src="/assets/early.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" crossorigin href="${esc(FONTS)}">
<link rel="stylesheet" href="/assets/home.css">
<link rel="stylesheet" href="/assets/menu.css">
${data?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...data}).replace(/</g,'\\u003c')}</script>\n`:''}</head>
<body>
${sprite}
<div id="sky" aria-hidden="true"><div id="sun"></div></div>
<canvas id="stars" aria-hidden="true"></canvas>
<canvas id="land" aria-hidden="true"></canvas>
<nav id="menu" aria-label="Main"><a class="me${home?' here':''}" href="/"${home?' aria-current="page"':''}>Jesse<span> Maxwell</span></a><a href="/score/">Scores</a><a href="/lift">Timer</a></nav>
<main>
${main}
</main>
<footer><p>© ${new Date().getFullYear()} Jesse Maxwell</p></footer>
<script type="module" src="/assets/home.js"></script>
<script type="module" src="/assets/menu.js"></script>
</body>
</html>`}

// a saved text that no longer renders must not take the page down
const bio=t=>{try{return inline(t||DEFAULT_ABOUT)}catch(e){console.error('the about text did not render',e);return inline(DEFAULT_ABOUT)}};

export function homePage({posts=[],more=false,page:n=1,failed=false,me}={}){
  const list=posts.map((p,i)=>article(p,i)?.html).filter(Boolean).join('\n'),first=n===1;
  const top=first?`<section id="top"><div class="in"><h1><span class="sr">Jesse Maxwell</span><span class="first" aria-hidden="true">${letters('Jesse',0)}</span><span aria-hidden="true">${letters('Maxwell',5)}</span></h1></div>
<p id="me">${bio(me)}</p></section>`
    :`<header class="lead"><h1>Older posts</h1><p>Page ${n}</p></header>`;
  return page({title:first?'Jesse Maxwell: how leaders should think about AI':`Older posts, page ${n} | Jesse Maxwell`,about:first?ABOUT:`Older posts by Jesse Maxwell on how leaders should think about AI. Page ${n}.`,path:first?'/':`/page/${n}`,home:first,index:!failed,
    data:first&&!failed?{'@graph':[{'@type':'WebSite','@id':SITE+'/#site',name:'Jesse Maxwell',url:SITE+'/',description:ABOUT,inLanguage:'en-US',publisher:{'@id':ME['@id']}},ME]}:null,
    main:[top,list||empty(failed?'The posts did not load. Refresh the page to try again.':'The first post is on its way.'),
      pager([!first&&[n===2?'/':`/page/${n-1}`,'Newer posts'],more&&[`/page/${n+1}`,'Older posts'],(!first||more)&&['/posts','All posts']]),first?APPS:''].join('\n')})}

export function postPage({post,newer,older}){
  const a=article(post,0,true);if(!a)throw new Error(`post ${post.id} did not render`);
  const url=`${SITE}/posts/${post.id}`;
  return page({title:`${post.title} | Jesse Maxwell`,about:a.text,path:`/posts/${post.id}`,type:'article',extra:`<meta property="article:published_time" content="${esc(post.date)}">\n`,
    data:{'@type':'BlogPosting',headline:post.title,description:a.text,datePublished:post.date,dateModified:post.updatedAt?.slice(0,10)>post.date?post.updatedAt:post.date,url,mainEntityOfPage:url,image:SITE+'/icons/share.jpg',inLanguage:'en-US',author:ME,publisher:ME},
    main:`<div class="solo">${a.html}</div>\n${pager([newer&&[`/posts/${newer.id}`,newer.title,'Newer'],older&&[`/posts/${older.id}`,older.title,'Older'],['/posts','All posts']])}`})}

export function listPage({titles}){
  const years=Map.groupBy(titles,t=>t.date.slice(0,4));
  return page({title:'All posts | Jesse Maxwell',about:'Every post by Jesse Maxwell on how leaders should think about AI, newest first.',path:'/posts',
    main:`<header class="lead"><h1>All posts</h1>${titles.length?`<p>${titles.length} post${titles.length===1?'':'s'}, newest first</p>`:''}</header>\n`+([...years].map(([y,a],i)=>`<section class="post t${i%4}${i%2?'':' r'}">
<h2 class="ti">${y}</h2>
<div class="plate"><div class="face index"><ul>${a.map(t=>`<li><a href="/posts/${esc(t.id)}">${esc(t.title)}</a><time datetime="${esc(t.date)}">${day(t.date,{month:'short'})}</time></li>`).join('')}</ul></div></div>
</section>`).join('\n')||empty('The first post is on its way.'))})}

export const missingPage=()=>page({title:'Page not found | Jesse Maxwell',path:'/',index:false,main:`<header class="lead"><h1>This page isn't here</h1></header>\n${empty('It may have been taken down. Try the <a href="/">newest posts</a> or the <a href="/posts">list of every post</a>.')}`});

export const sitemap=titles=>`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[['/',titles[0]?.updatedAt],['/posts',titles[0]?.updatedAt],...titles.map(t=>[`/posts/${t.id}`,t.updatedAt]),['/score/'],['/lift']].map(([p,d])=>`<url><loc>${SITE}${esc(p)}</loc>${d?`<lastmod>${esc(d)}</lastmod>`:''}</url>`).join('\n')}
</urlset>
`;
