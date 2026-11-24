/* Only the public app shell is cached. Account, tutor and sync endpoints always use the network. */
const CACHE='italian-study-2026-11-forest-v1';
const BASE=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png','/art/dolomiti-desktop.webp','/art/dolomiti-mobile.webp','/fonts/NotoSansBengali-Regular.ttf','/fonts/NotoSansBengali-Bold.ttf', ...Array.from({length:6},(_,i)=>'/fonts/type'+i+'.ttf')];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(BASE);
    const html=await (await cache.match('/')).text();
    const assets=[...new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match=>match[1].replaceAll('&amp;','&')).filter(url=>url.startsWith('/_next/static/')))];
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith('italian-study-')&&key!==CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api')||req.headers.has('rsc'))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(()=>caches.match('/').then(r=>r||Response.error())));
    return;
  }
  if(!/^\/(?:_next\/static\/|art\/|fonts\/|icon-)/.test(url.pathname))return;
  event.respondWith((async()=>{
    const cached=await caches.match(req);
    if(cached)return cached;
    const response=await fetch(req);
    if(response.ok){const cache=await caches.open(CACHE);await cache.put(req,response.clone());}
    return response;
  })());
});
