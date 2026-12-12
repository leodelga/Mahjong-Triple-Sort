const CACHE='mahjong-triple-sort-v1.4.0';
const FILES=['./','./index.html','./style.css','./core.js','./game.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(name=>(name.startsWith('mahjong-triple-sort-')||name.startsWith('night-shelves-'))&&name!==CACHE).map(name=>caches.delete(name)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  const url=new URL(event.request.url), scope=new URL(self.registration.scope);
  if(!url.pathname.startsWith(scope.pathname))return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const match=await cache.match(event.request,{ignoreSearch:true});if(match)return match;
    if(event.request.mode==='navigate'){try{return await fetch(event.request);}catch{return await cache.match('./index.html');}}
    return fetch(event.request);
  }));
});
