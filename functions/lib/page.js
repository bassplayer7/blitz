// The home page: opening, posts, links to the two apps.
import{icon,sprite}from'./icons.js';
import{render,readTime,esc}from'./markup.js';
export const PAGE_SIZE=8;
const FONTS='https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,400..900&family=Newsreader:ital,opsz,wght@0,6..72,200..700;1,6..72,200..700&display=swap';
const letters=(w,from)=>[...w].map((c,i)=>`<i style="--i:${from+i}">${c}</i>`).join('');
const longDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric'});

function post(p,i){
  let r;try{r=render(p.body)}catch(e){console.error(`post ${p.id} did not render`,e);return''} // one bad post must not take the page down
  return`<article class="post t${p.tone}${i%2?'':' r'}" id="${esc(p.id)}" data-tone="${p.tone}">
<h2>${esc(p.title)}</h2>
<div class="plate"><div class="face"><div class="cover" aria-hidden="true"></div>
<div class="meta"><time datetime="${esc(p.date)}">${icon('cal')}${longDate(p.date)}</time><span>${icon('clock')}${readTime(r.words)}</span></div>
${r.html}
</div></div>
</article>`}

export function homePage({posts=[],more=false,page=1,failed=false}={}){
  const about="Jesse Maxwell writes short posts about building and using AI at work.";
  const pager=page>1||more?`<nav class="pager" aria-label="More posts">${page>1?`<a href="${page===2?'/':`/page/${page-1}`}">Newer posts</a>`:''}${more?`<a href="/page/${page+1}">Older posts</a>`:''}</nav>`:'';
  const empty=failed?'The posts did not load. Refresh the page to try again.':page>1?'There are no more posts.':'The first post is on its way.';
  return`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Jesse Maxwell${page>1?`, page ${page}`:''}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="Jesse Maxwell">
<meta property="og:description" content="${about}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://jessemaxwell.com/${page>1?`page/${page}`:''}">
<link rel="canonical" href="https://jessemaxwell.com/${page>1?`page/${page}`:''}">
<meta name="theme-color" content="#7aa5b6">
<link rel="icon" href="/icons/favicon.png">
<link rel="apple-touch-icon" href="/icons/icon-300.png">
<link rel="manifest" href="/manifest.json">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(FONTS)}">
<link rel="stylesheet" href="/assets/home.css">
<link rel="stylesheet" href="/assets/menu.css">
</head>
<body>
${sprite}
<div id="sky" aria-hidden="true"><div id="sun"></div></div>
<canvas id="stars" aria-hidden="true"></canvas>
<canvas id="land" aria-hidden="true"></canvas>
<nav id="menu" aria-label="Main"><a href="/score/">Scores</a><a href="/lift">Timer</a></nav>
<main>
<section id="top"><div class="in"><h1 aria-label="Jesse Maxwell"><span class="first" aria-hidden="true">${letters('Jesse',0)}</span><span aria-hidden="true">${letters('Maxwell',5)}</span></h1></div>
<p id="me">I'm VP of Operations at SwiftOtter, an ecommerce agency in the Kansas City area. I started there in 2012 as a front end developer. Now I build AI agents for our software, finance and operations work, and I write here about what I learn. <a href="https://www.linkedin.com/in/jessemaxwelltech">Find me on LinkedIn</a>.</p></section>
${posts.map(post).join('\n')||`<p class="empty">${empty}</p>`}
${pager}
<section id="apps" aria-label="Apps">
<a class="app" href="/score/"><span><b>Card game scores</b><small>The convenient way to count score.</small></span>
<span class="fan" aria-hidden="true"><i style="--c:#2f8fe8;--n:-1.5">29</i><i style="--c:#f4602c;--n:-.5">41</i><i style="--c:#4fae55;--n:.5">48</i><i style="--c:#fdd835;--n:1.5">62</i></span></a>
<a class="app" href="/lift"><span><b>Weight lifting timer</b><small>Easily track breaks.</small></span>
<span class="sec" id="sec" aria-hidden="true">90</span></a>
</section>
</main>
<footer>© ${new Date().getFullYear()} Jesse Maxwell</footer>
<script type="module" src="/assets/home.js"></script>
<script type="module" src="/assets/menu.js"></script>
</body>
</html>`}
