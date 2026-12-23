import test from'node:test';import assert from'node:assert/strict';
import{render,readTime,MAX_WORDS}from'../lib/markup.js';
import samples from'../../scripts/sample-posts.js';
const h=s=>render('Intro.\n\n'+s).html.replace(/^<p>Intro\.<\/p>\n/,'');
test('text styles',()=>assert.equal(render('A **bold** *it* ==hi== `a<b` [l](https://x.co/a_b).').html,'<p>A <strong>bold</strong> <em>it</em> <mark>hi</mark> <code>a&lt;b</code> <a href="https://x.co/a_b">l</a>.</p>'));
test('maths, times and stray marks are left alone',()=>assert.equal(render('It is 2 * 3 * 4 at 10:30:15 with a_b_c.').html,'<p>It is 2 * 3 * 4 at 10:30:15 with a_b_c.</p>'));
test('styles work around links',()=>assert.equal(render('Go **[here](https://x.co)** now').html,'<p>Go <strong><a href="https://x.co">here</a></strong> now</p>'));
test('lists',()=>{assert.equal(h('- a\n- b'),'<ul><li>a</li><li>b</li></ul>');assert.equal(h('1. a\n2. b'),'<ol><li>a</li><li>b</li></ol>');assert.match(h('- [x] a'),/class="check"><li><svg.*a<\/li>/)});
test('quote with a name',()=>assert.equal(h('> Hello\n> -- Me'),'<blockquote>Hello<cite>Me</cite></blockquote>'));
test('compare has two sides',()=>assert.match(h('::: compare\nBad\nx\n---\nGood\ny\n:::'),/class="pair"><div>.*Bad<\/b>x<\/div><div>.*Good<\/b>y<\/div>/));
test('every sample renders under the limit',()=>{for(const p of samples)assert.ok(render(p.body).words<=MAX_WORDS,p.title)});
test('a post cannot add its own HTML',()=>{
  const evil=['<script>alert(1)</script>','<img src=x onerror=alert(1)>','**<b onclick=x>**','`<script>`','> <iframe>\n> -- <u>','::: tip <script>\n<svg onload=x>\n:::','::: number <i>\nx\n:::','```\n</code><script>\n```','[a"b<](https://x.co/"onmouseover="x)','![a"><script>](https://x.co/a.png "<b>")','\u00000\u0000 `x`','## <h1>'];
  for(const e of evil){const out=h(e).replace(/<\/?(p|strong|code|pre( tabindex="0")?|blockquote|cite|div( class="(note|big|prompt)")?|b|span|svg class="i" aria-hidden="true"|svg|use href="#i-[a-z]+"\/|h3|figure|figcaption|a( href="https:[^"<>]*")?|img src="https:[^"<>]*" alt="[^"<>]*" loading="lazy")>/g,'');assert.doesNotMatch(out,/[<>]/,`${e} -> ${out}`)}});
test('bad links and pictures are refused',()=>{for(const u of['javascript:alert(1)','JaVaScRiPt:x','data:text/html,x','//evil.co','http://x.co'])assert.throws(()=>h(`[a](${u})`),/must start with https/);assert.throws(()=>h('![a](javascript:x)'),/https/)});
test('mistakes get a clear message',()=>{
  assert.throws(()=>render('## Title first'),/plain paragraph/);assert.throws(()=>render('  \n'),/empty/);assert.throws(()=>h('::: tip\nx'),/missing its closing/);assert.throws(()=>h('::: banana\nx\n:::'),/no block named "banana"/);
  assert.throws(()=>h(':nope: hi'),/no icon named "nope"/);assert.throws(()=>h(':constructor: hi'),/no icon/);assert.throws(()=>h('::: constructor\nx\n:::'),/no block/);assert.throws(()=>render('word '.repeat(MAX_WORDS+5)),/cut at least 5/)});
test('read time',()=>{assert.equal(readTime(57),'15 sec read');assert.equal(readTime(180),'45 sec read');assert.equal(readTime(230),'1 min read')});
test('a link can have brackets in its address',()=>{assert.equal(render('See [Foo](https://x.co/Foo_(bar)) now.').html,'<p>See <a href="https://x.co/Foo_(bar)">Foo</a> now.</p>');assert.equal(render('See ([Foo](https://x.co/a)).').html,'<p>See (<a href="https://x.co/a">Foo</a>).</p>')});
