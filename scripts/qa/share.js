// Takes the picture that shows when the site is shared, site/icons/share.jpg, from the live scene. Run it when the scenery changes.
import{chromium}from'playwright';
import{fileURLToPath}from'node:url';
import{start}from'../dev.js';
const srv=await start(0),b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'no-preference'});
await p.addInitScript(()=>{const t=Math.floor(Date.UTC(2026,11,23,18)/9900e3)*9900e3+5000;Date.now=()=>t}); // the hikers at the trailhead
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
await p.addStyleTag({content:'#menu,#me,.post,#apps,footer,.pager{visibility:hidden!important}#top{display:block!important;position:absolute!important;top:0;left:0;padding:44px 0 0 64px!important;max-width:none!important;z-index:3}#top .in{width:520px}'});
for(const width of[1201,1200])await p.setViewportSize({width,height:630}); // measure the name again
await p.waitForTimeout(2500);await p.screenshot({path:fileURLToPath(new URL('../../site/icons/share.jpg',import.meta.url)),quality:86,type:'jpeg'});
await b.close();srv.close();console.log('Saved site/icons/share.jpg');
