/* Légendes Fortuna — service worker.
   Sans serveur VAPID, aucun push ne peut réveiller un site fermé :
   ce SW gère le cache, les notifications locales quand l'app vit,
   et il est prêt à recevoir un vrai push le jour où un serveur existera. */
const CACHE='lf-v29-20261221-patron-v2-street-v27';
const MUSIC_CACHE='lf-musiques-v1'; /* séparé : un nouveau code ne jette pas les musiques */
const SHELL=['./','index.html','manifest.json','games/three.min.js','games/lf-casino3d.js']; /* three local : accueil 3D + jeux, hors-ligne dès l'install */
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.all(SHELL.map(async u=>{
    try{const r=await fetch(u,{cache:'no-store'});if(r.ok)await c.put(u,r)}catch(_){}
  }));
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k!==CACHE&&k!==MUSIC_CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  cs.forEach(c=>c.postMessage({type:'lf-sw-updated',cache:CACHE}));
})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const isMusic=/\/games\/(music[12]|drill[123])(-\d)?\.(txt|mp3|m4a)$/.test(u.pathname);
  if(isMusic){ /* musiques : cache d'abord (fichiers immuables, identiques bit à bit) */
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
      if(r.ok){const cp=r.clone();caches.open(MUSIC_CACHE).then(c=>c.put(e.request,cp))}return r})));
    return;
  }
  /* code et pages : réseau d'abord, cache seulement en secours hors-ligne */
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{
    if(r.ok&&/\.(html|json|js)$/.test(u.pathname)){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
    return r;
  }).catch(async()=>await caches.match(e.request)||await caches.match('index.html')||Response.error()));
});
function showSerie(){
  return self.registration.showNotification('🔥 Légendes Fortuna',{
    body:'Viens jouer, chef ! Ta roue bonus du jour et tes défis quotidiens t\'attendent — une légende ne casse pas sa série.',
    icon:'icon-512.png',badge:'icon-512.png',tag:'lf-serie',renotify:true,
    data:{url:'./'}
  });
}
self.addEventListener('message',e=>{if(e.data&&e.data.type==='lf-serie')e.waitUntil(showSerie())});
self.addEventListener('periodicsync',e=>{if(e.tag==='lf-serie')e.waitUntil(showSerie())});
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'🔥 Légendes Fortuna',{
    body:d.body||'Viens compléter ta série, chef !',icon:'icon-512.png',badge:'icon-512.png',
    tag:'lf-serie',data:{url:d.url||'./'}}));
});
function safeUrl(u){
  try{const x=new URL(u||'./',self.registration.scope);
    return x.origin===location.origin&&x.href.startsWith(self.registration.scope)?x.href:self.registration.scope;
  }catch(_){return self.registration.scope}
}
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=safeUrl(e.notification.data&&e.notification.data.url);
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async cs=>{
    for(const c of cs){if('focus'in c){try{if(c.url!==url&&c.navigate)await c.navigate(url)}catch(_){}return c.focus()}}
    return clients.openWindow(url);
  }));
});
