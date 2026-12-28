/* Légendes Fortuna — service worker v32 (21 décembre 2026).
   Cache progressif : accueil + modules dès l'installation ; chaque jeu
   (page, voix, musiques) entre en cache quand il est ouvert une fois
   avec connexion, puis reste disponible hors-ligne. Un jeu jamais
   ouvert demande une première connexion (dit honnêtement dans l'app).
   Notifications : prêt pour un vrai push serveur (Cloudflare préparé,
   non déployé) ; sans serveur, aucun push ne réveille un site fermé. */
const CACHE='lf-v102-20261228-cartes-visuelles';
const MUSIC_CACHE='lf-musiques-v1'; /* séparé : un nouveau code ne jette pas les musiques */
/* Mode hors connexion : TOUS les jeux + modules précachés dès la
   première ouverture avec connexion (~11 Mo), puis mode avion OK.
   Voix Flammes/Anneau (~30 Mo) précachées en arrière-plan ensuite,
   une par une, sans bloquer le jeu. Musiques Street/radio : gardées
   en cache quand écoutées une fois (trop lourdes pour tout précacher). */
const SHELL=['./','index.html','manifest.json','logo.svg','image.png','games/three.min.js','games/lf-casino3d.js','games/lf-croupier-voix.js','games/lf-croupier-voix2.js',
  'games/lf-langue.js','games/lf-avatar.js','games/lf-meteo.js','games/lf-saisons.js','games/lf-radio.js',
  'games/lf-reglages.js','games/lf-spectateur.js','games/lf-secrets.js','games/lf-recompenses.js','games/lf-os.js','games/lf-moteur-calcule.js','games/lf-moteur-v8.js','games/lf-univers.js','games/lf-tilt.js',
  'games/street.html','games/casino.html','games/flammes.html','games/anneau.html','games/mort.html'];
const VOIX=[0,1,2,3].map(k=>'games/flammes-voix-'+k+'.txt')
  .concat(['games/anneau-amb-bar.txt'])
  .concat(Array.from({length:62},(_,k)=>'games/anneau-voix-'+k+'.txt'));
async function precacheVoix(){
  const c=await caches.open(CACHE);
  for(const u of VOIX){
    try{
      if(await c.match(u))continue;
      const r=await fetch(u);if(r.ok)await c.put(u,r);
    }catch(_){return} /* connexion coupée : on reprendra au prochain passage */
  }
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  cs.forEach(cl=>cl.postMessage({type:'lf-hors-ligne-pret'}));
}
const RETIRED=/\/(ville|galaxie|desamorcage)\.html$/; /* jeux retirés : accès bloqué, sauvegardes intactes */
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
function retiredPage(){
  return new Response('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Légendes Fortuna</title></head><body style="background:#12081f;color:#fff;'+
    'font-family:-apple-system,system-ui,sans-serif;padding:24px;line-height:1.5">'+
    '<h1>👑 Légendes Fortuna</h1><p>Ce jeu a été retiré de l’arcade. '+
    'Tes sauvegardes ne sont pas effacées.</p>'+
    '<p><a href="./" style="color:#ffd94d;font-weight:900">Retour à l’accueil</a></p>'+
    '</body></html>',{status:410,headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(RETIRED.test(u.pathname)){e.respondWith(retiredPage());return}
  const isMusic=/\/games\/(music[12]|drill[123])(-\d)?\.(txt|mp3|m4a)$/.test(u.pathname);
  if(isMusic){ /* musiques : cache d'abord (fichiers immuables, identiques bit à bit) */
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
      if(r.ok){const cp=r.clone();caches.open(MUSIC_CACHE).then(c=>c.put(e.request,cp))}return r})));
    return;
  }
  const isGame=/\/games\/[a-z-]+\.html$/.test(u.pathname);
  const isAsset=/\.(txt|mp3|m4a|png|js|json)$/.test(u.pathname);
  if(isGame||isAsset){
    /* Jeux visités et leurs voix/ressources : cache d'abord (hors-ligne
       réel, pas de re-téléchargement de 3,4 Mo), revalidation en arrière-plan. */
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const hit=await c.match(e.request,{ignoreSearch:true});
      const net=fetch(e.request,{cache:'no-store'}).then(r=>{
        if(r.ok)c.put(e.request,r.clone());
        return r;
      }).catch(()=>null);
      const inject=async resp=>{
        if(!resp||!isGame)return resp;
        try{const txt=await resp.clone().text();
          if(txt.includes('lf-reglages.js'))return resp;
          const tag='<script src="lf-reglages.js?v=20261226v99"></'+'script>';
          const out=txt.includes('</body>')?txt.replace('</body>',tag+'</body>'):txt+tag;
          return new Response(out,{status:resp.status,
            headers:{'Content-Type':'text/html; charset=utf-8'}})}catch(_){return resp}};
      if(hit&&!isGame){e.waitUntil(net);return inject(hit)}
      /* pages de jeu : réseau d'abord (3 s max), cache en secours.
         Sinon un correctif publié n'arrive qu'une ouverture plus tard. */
      const r=await Promise.race([net,new Promise(res=>setTimeout(()=>res(null),3000))]);
      if(!r&&hit){e.waitUntil(net);return inject(hit)}
      if(r)return inject(r);
      return new Response('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'+
        '<title>Hors-ligne — Légendes Fortuna</title></head><body style="background:#12081f;'+
        'color:#fff;font-family:-apple-system,system-ui,sans-serif;padding:24px;line-height:1.5">'+
        '<h1>Hors-ligne</h1><p>Ce jeu n’est pas encore en cache sur cet appareil. '+
        'Ouvre Légendes Fortuna une fois avec connexion : tous les jeux se '+
        'téléchargent en arrière-plan, ensuite le mode avion fonctionne.</p>'+
        '<p><a href="./" style="color:#ffd94d;font-weight:900">Retour à l’accueil</a></p>'+
        '</body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
    })());
    return;
  }
  /* accueil et pages : réseau d'abord, cache seulement en secours hors-ligne */
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{
    if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
    return r;
  }).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||await caches.match('index.html')||Response.error()));
});
function showSerie(){
  return self.registration.showNotification('🔥 Légendes Fortuna',{
    body:'Viens jouer, chef ! Ta roue bonus du jour et tes défis quotidiens t\'attendent — une légende ne casse pas sa série.',
    icon:'image.png',badge:'image.png',tag:'lf-serie',renotify:true,
    data:{url:'./'}
  });
}
self.addEventListener('message',e=>{
  if(!e.data)return;
  if(e.data.type==='lf-serie')e.waitUntil(showSerie());
  if(e.data.type==='lf-precache-voix')e.waitUntil(precacheVoix());
});
self.addEventListener('periodicsync',e=>{if(e.tag==='lf-serie')e.waitUntil(showSerie())});
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'🔥 Légendes Fortuna',{
    body:d.body||'Viens compléter ta série, chef !',icon:'image.png',badge:'image.png',
    tag:d.tag||'lf-serie',data:{url:d.url||'./'}}));
});
/* Abonnement renouvelé par le navigateur : ré-abonner et prévenir la page,
   qui le met en file locale vers le serveur (configurable, non déployé). */
self.addEventListener('pushsubscriptionchange',e=>{
  e.waitUntil((async()=>{
    try{
      const sub=await self.registration.pushManager.subscribe(
        e.oldSubscription?{userVisibleOnly:true,applicationServerKey:e.oldSubscription.options.applicationServerKey}
                         :{userVisibleOnly:true});
      const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      cs.forEach(c=>c.postMessage({type:'lf-push-resubscribe',subscription:sub.toJSON?sub.toJSON():null}));
    }catch(_){}
  })());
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
