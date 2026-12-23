// Post markup: a small Markdown dialect turned into the site's typeset blocks.
// Every character of the source is escaped first, so a post can never add its own HTML.
import{ICONS,icon}from'./icons.js';
export const MAX_WORDS=250;
export class MarkupError extends Error{}
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fail=m=>{throw new MarkupError(m)};
const safeUrl=(u,what,re=/^(https:\/\/|mailto:|\/(?![\/\\])|#)/i)=>re.test(u)?u:fail(`${what} must start with https://: ${u}`);

export function inline(src){
  const hold=[],keep=h=>`\u0000${hold.push(h)-1}\u0000`;
  let s=String(src).replace(/\u0000/g,'');
  s=s.replace(/`([^`]+)`/g,(_,c)=>keep(`<code>${esc(c)}</code>`));
  s=s.replace(/\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g,(_,t,u)=>keep(`<a href="${esc(safeUrl(u,'A link'))}">`)+t+keep('</a>'));
  s=s.replace(/(?<![\w:]):([a-z]+):(?![\w:])/g,(m,k)=>Object.hasOwn(ICONS,k)?keep(icon(k)):fail(`There is no icon named "${k}". Icons: ${Object.keys(ICONS).join(', ')}`));
  s=esc(s)
    .replace(/==(\S(?:.*?\S)?)==/g,'<mark>$1</mark>')
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g,'<strong>$1</strong>')
    .replace(/(?<![\w*])\*(\S(?:.*?\S)?)\*(?![\w*])/g,'<em>$1</em>');
  return s.replace(/\u0000(\d+)\u0000/g,(_,i)=>hold[i]);
}

const items=(lines,re)=>{const out=[];for(const l of lines){const m=l.match(re);if(m)out.push(m.at(-1));else if(out.length)out[out.length-1]+=' '+l.trim()}return out};
const li=(a,pre='')=>a.map(t=>`<li>${pre}${inline(t)}</li>`).join('');
const paras=lines=>lines.join('\n').split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean).map(t=>inline(t.replace(/\n/g,' ')));

const BOX={
  tip:(t,b)=>note('idea',t||'Tip',b),
  try:(t,b)=>note('bolt',t||'Try it',b),
  warning:(t,b)=>note('warn',t||'Be careful',b,' warn'),
  prompt:(t,b)=>`<div class="prompt"><b>${icon('chat')}${inline(t||'Prompt')}</b>${paras(b).join('<br>')}</div>`,
  number:(t,b)=>`<div class="big"><b>${t?inline(t):fail('A number block needs the number after its name, like ::: number 4')}</b><span>${paras(b).join(' ')}</span></div>`,
  more:(t,b)=>`<details><summary>${icon('next')}${inline(t||'More')}</summary>${paras(b).map(p=>`<p>${p}</p>`).join('')}</details>`,
  tiles:(t,b)=>{const a=items(b,/^[-*]\s+(.*)$/);return a.length?`<ul class="tiles">${li(a)}</ul>`:fail('A tiles block needs a list with - in front of each item')},
  compare:(t,b)=>{
    const cut=b.findIndex(l=>/^\s*---\s*$/.test(l));if(cut<0)fail('A compare block needs --- on its own line between the two sides');
    const side=(ls,k)=>{const i=ls.findIndex(l=>l.trim());if(i<0||!ls.slice(i+1).join('').trim())fail('Each side of a compare block needs a title line and then its text');return`<div><b>${icon(k)}${inline(ls[i].trim())}</b>${paras(ls.slice(i+1)).join('<br>')}</div>`};
    return`<div class="pair">${side(b.slice(0,cut),'x')}${side(b.slice(cut+1),'check')}</div>`},
};
const note=(k,t,b,c='')=>`<div class="note${c}">${icon(k)}<div><b>${inline(t)}</b>${paras(b).join('<br>')}</div></div>`;
export const BLOCKS=Object.keys(BOX);

export function render(src){
  const L=String(src??'').replace(/\r\n?/g,'\n').split('\n'),out=[];let i=0;
  const starts=/^(#{1,6}\s|[-*]\s|\d+[.)]\s|>|```|:::|!\[|\s*(-{3,}|\*{3,})\s*$)/;
  const take=re=>{const a=[];while(i<L.length&&L[i].trim()&&(re.test(L[i])||(a.length&&/^\s+\S/.test(L[i]))))a.push(L[i++]);return a};
  while(i<L.length){
    const l=L[i];let m;
    if(!l.trim()){i++;continue}
    if(!out.length&&starts.test(l))fail('Start the post with a plain paragraph. Its first letter is set large.');
    if(m=l.match(/^:::\s*([a-z]+)\s*(.*)$/)){
      const b=[];i++;while(i<L.length&&L[i].trim()!==':::')b.push(L[i++]);if(i++>=L.length)fail(`The ${m[1]} block is missing its closing :::`);
      if(!Object.hasOwn(BOX,m[1]))fail(`There is no block named "${m[1]}". Blocks: ${BLOCKS.join(', ')}`);
      if(!b.join('').trim())fail(`The ${m[1]} block is empty`);
      out.push(BOX[m[1]](m[2].trim(),b));
    }else if(l.startsWith('```')){
      const b=[];i++;while(i<L.length&&!L[i].startsWith('```'))b.push(L[i++]);if(i++>=L.length)fail('A code block is missing its closing ```');
      out.push(`<pre tabindex="0"><code>${esc(b.join('\n'))}</code></pre>`);
    }else if(m=l.match(/^#{1,6}\s+(.*)$/)){i++;out.push(`<h3>${inline(m[1])}</h3>`)}
    else if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){i++;out.push('<hr>')}
    else if(m=l.match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)\s*$/)){i++;if(!m[1].trim())fail('Describe the picture between the square brackets, for people who cannot see it');
      out.push(`<figure><img src="${esc(safeUrl(m[2],'A picture address',/^(https:\/\/|\/(?![\/\\]))/i))}" alt="${esc(m[1])}" loading="lazy">${m[3]?`<figcaption>${inline(m[3])}</figcaption>`:''}</figure>`)}
    else if(/^[-*]\s+\[[xX ]\]\s/.test(l))out.push(`<ul class="check">${li(items(take(/^[-*]\s/),/^[-*]\s+(?:\[[xX ]\]\s+)?(.*)$/),icon('check'))}</ul>`);
    else if(/^[-*]\s/.test(l))out.push(`<ul>${li(items(take(/^[-*]\s/),/^[-*]\s+(.*)$/))}</ul>`);
    else if(/^\d+[.)]\s/.test(l))out.push(`<ol>${li(items(take(/^\d+[.)]\s/),/^\d+[.)]\s+(.*)$/))}</ol>`);
    else if(l.startsWith('>')){const q=[];while(i<L.length&&L[i].startsWith('>'))q.push(L[i++].replace(/^>\s?/,''));
      const c=q.length>1&&q.at(-1).match(/^(?:--|—|–)\s*(.+)$/);if(c)q.pop();out.push(`<blockquote>${paras(q).join('<br>')}${c?`<cite>${inline(c[1])}</cite>`:''}</blockquote>`)}
    else if(l.startsWith(':::'))fail('A ::: line needs a block name after it, like ::: tip');
    else{const p=[L[i++].trim()];while(i<L.length&&L[i].trim()&&!starts.test(L[i]))p.push(L[i++].trim());out.push(`<p>${inline(p.join(' '))}</p>`)}
  }
  if(!out.length)fail('The post is empty');
  const html=out.join('\n'),words=html.replace(/<[^>]+>/g,' ').trim().split(/\s+/).filter(Boolean).length;
  if(words>MAX_WORDS)fail(`The post is ${words} words. The limit is ${MAX_WORDS}, so cut at least ${words-MAX_WORDS}.`);
  return{html,words};
}
export const MAX_ABOUT=80;
// The text about Jesse at the top of the home page: one paragraph, no blocks
export function about(src){
  const t=String(src??'').trim();if(!t)fail('The about text is empty');
  if(/\n/.test(t))fail('The about text is one paragraph, so take out the line breaks');
  const n=inline(t).replace(/<[^>]+>/g,' ').trim().split(/\s+/).length;if(n>MAX_ABOUT)fail(`The about text is ${n} words. The limit is ${MAX_ABOUT}, so it does not crowd the top of the page.`);
  return t;
}
// The opening paragraph as plain text, for search results and shared links
export const summary=(html,max=155)=>{const t=(html.match(/<p>(.*?)<\/p>/s)?.[1]||'').replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39);/g,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"})[k]).replace(/\s+/g,' ').trim();return t.length<=max?t:t.slice(0,max).replace(/\s+\S*$/,'').replace(/[,;:.]$/,'')+'…'};
export const readTime=words=>{const s=words/230*60;return s<57?`${Math.max(5,Math.round(s/5)*5)} sec read`:`${Math.round(s/60)} min read`};
