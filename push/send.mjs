// Légendes Fortuna — envoi Web Push depuis GitHub Actions (aucun serveur)
// Secrets dépôt attendus : VAPID_PRIVATE_JWK (JWK JSON), PUSH_SUBSCRIPTION (JSON abonnement)
// Variable/constante publique : VAPID_PUBLIC ci-dessous (clé publique, sans danger)
const VAPID_PUBLIC='BOvGZMLQjX40REG7-gmSZkso5gTn9PGTSKtTHtJQrp7EoPZDS6X998gZenxSggMDi2_-emtbelgJ_SOmBKMOFy4';
const SUBJECT=process.env.VAPID_SUBJECT||'mailto:legendes-fortuna@example.com';
const b64u=b=>Buffer.from(b).toString('base64url');
const ub64=s=>new Uint8Array(Buffer.from(s,'base64url'));
const cat=(...a)=>{const o=new Uint8Array(a.reduce((t,x)=>t+x.length,0));let p=0;for(const x of a){o.set(x,p);p+=x.length}return o};
async function hkdf(ikm,salt,info,len){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,len*8))}
async function jwt(endpoint){
  const head=b64u(new TextEncoder().encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
  const pay=b64u(new TextEncoder().encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:SUBJECT})));
  const key=await crypto.subtle.importKey('jwk',JSON.parse(process.env.VAPID_PRIVATE_JWK),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(head+'.'+pay));
  return head+'.'+pay+'.'+b64u(sig);
}
async function sendPush(sub,payload){
  const uaPublic=ub64(sub.keys.p256dh),auth=ub64(sub.keys.auth);
  const eph=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const ephPublic=new Uint8Array(await crypto.subtle.exportKey('raw',eph.publicKey));
  const uaKey=await crypto.subtle.importKey('raw',uaPublic,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaKey},eph.privateKey,256));
  const ikm=await hkdf(shared,auth,cat(new TextEncoder().encode('WebPush: info\0'),uaPublic,ephPublic),32);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const cek=await hkdf(ikm,salt,new TextEncoder().encode('Content-Encoding: aes128gcm\0'),16);
  const nonce=await hkdf(ikm,salt,new TextEncoder().encode('Content-Encoding: nonce\0'),12);
  const aes=await crypto.subtle.importKey('raw',cek,{name:'AES-GCM'},false,['encrypt']);
  const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},aes,cat(new TextEncoder().encode(JSON.stringify(payload)),new Uint8Array([2]))));
  const rs=new Uint8Array(4);new DataView(rs.buffer).setUint32(0,4096);
  const body=cat(salt,rs,new Uint8Array([ephPublic.length]),ephPublic,cipher);
  return fetch(sub.endpoint,{method:'POST',headers:{'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream','TTL':'86400','Urgency':'normal','Authorization':'vapid t='+(await jwt(sub.endpoint))+', k='+VAPID_PUBLIC},body});
}
// Filtre heure de Paris (cron UTC double été/hiver) — sauf lancement manuel
if(process.env.GITHUB_EVENT_NAME==='schedule'){
  const paris=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
  if(!paris.startsWith('19:50')){console.log('Pas 19h50 à Paris ('+paris+'), envoi ignoré.');process.exit(0)}
}
if(!process.env.VAPID_PRIVATE_JWK||!process.env.PUSH_SUBSCRIPTION){console.log('Secrets VAPID_PRIVATE_JWK / PUSH_SUBSCRIPTION pas encore définis : rien à envoyer.');process.exit(0)}
let subs;try{const p=JSON.parse(process.env.PUSH_SUBSCRIPTION);subs=Array.isArray(p)?p:[p]}catch(e){console.error('PUSH_SUBSCRIPTION JSON invalide');process.exit(1)}
const payload={title:'🔥 Légendes Fortuna',body:"Viens jouer, chef ! Ta roue bonus du jour et tes défis quotidiens t'attendent — une légende ne casse pas sa série.",url:'https://pkt27h9krj-cloud.github.io/l-gende-Fortuna/'};
let ok=0;for(const s of subs){try{const r=await sendPush(s,payload);console.log('push status',r.status);if(r.ok||r.status===201)ok++;if(r.status===404||r.status===410)console.log('Abonnement expiré : régénérer le code depuis le jeu.')}catch(e){console.error('push erreur',e.message)}}
console.log('Envoyées :',ok+'/'+subs.length);
