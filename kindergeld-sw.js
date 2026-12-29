const CACHE='feierabendamt-kindergeld-2027-v1';
const PAGE='/kindergeld-auszahlungstermine';
const STATIC=['/logo-creme.svg','/kindergeld-icon-192.png','/kindergeld-icon-512.png','/kindergeld.webmanifest','/favicon.ico','/favicon.png','/favicon.svg','/apple-touch-icon.png'];
self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.add(PAGE);
    await Promise.allSettled(STATIC.map(path=>cache.add(path)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith('feierabendamt-kindergeld-')&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(request.mode==='navigate'&&(url.pathname===PAGE||url.pathname===PAGE+'.html')){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(request);
        if(response.ok&&response.headers.get('content-type')?.includes('text/html'))await cache.put(PAGE,response.clone());
        return response;
      }catch{
        const saved=await cache.match(PAGE);
        return saved||new Response('Die Übersicht wurde noch nicht offline gespeichert. Bitte öffne sie einmal mit Internet.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
  }else if(STATIC.includes(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;}
      catch{return (await cache.match(request))||Response.error();}
    })());
  }
});
