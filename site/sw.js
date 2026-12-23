// Keeps the site and both apps working without a connection. Always tries the network first.
// It lives at the old Workbox worker's address so that it replaces it for returning visitors.
const CACHE='site-v1',FONTS=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
const CORE=['/score/','/lift','/assets/app.css','/assets/score.css','/assets/lift.css','/assets/score.js','/assets/lift.js','/assets/scene.js','/assets/landscape.js','/assets/early.js','/assets/motion.js','/assets/saved.js','/assets/home.css','/assets/home.js','/assets/wildlife.js','/assets/menu.css','/assets/menu.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).then(()=>c.add('/').catch(()=>{}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k!==CACHE);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{}); // swap the old site for this one
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),font=FONTS.includes(u.origin);
  if(e.request.method!=='GET'||(!font&&u.origin!==location.origin)||u.pathname==='/mcp')return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),keep=r=>{if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r};
    if(u.origin===FONTS[1]){const hit=await c.match(e.request);if(hit)return hit}
    try{return keep(await fetch(e.request))}catch(err){const hit=await c.match(e.request);if(hit)return hit;throw err}
  })());
});
