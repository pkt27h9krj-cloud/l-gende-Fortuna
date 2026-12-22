/* Légendes Fortuna OS — coque système par-dessus l'accueil existant.
   Ne touche ni sauvegardes, ni caisse, ni jeux : il appelle openGame(),
   le Profil et LFRadio déjà en place. Ancien accueil intact dessous,
   accessible via Centre de contrôle → « Ancien accueil », ou ?os=ancien. */
(function(){
'use strict';
if(/[?&]os=ancien/.test(location.search))return;
var APPS=[
 ['street','🏎️','Street Racing','Course néon, 17 circuits','#ff2e88'],
 ['perso','🎨','Personnalisation','Voitures, couleurs, jantes, ailerons, néons, plaque, tuning','#ff2bd6'],
 ['championnat','🏆','Championnat','Rivaux, classement, saison, trophées','#ffd94d'],
 ['mort','☠️','Course de la Mort','Sans freins, trafic de face, mise et frôlements','#ff2244'],
 ['flammes','🔥','La Guerre des Flammes','Audio spatial, 26 armes','#ff7a1a'],
 ['casino','🎰','FORTUNA','Casino, 38 jeux, caisse commune','#ffd94d'],
 ['anneau','💍','L’Anneau Noir','Aventure audio, 10 chapitres','#8b5cf6'],
 ['radio','📻','Radio de l’Empire','Empire FM, Station Drill, Marcel','#22d3ee'],
 ['profil','👑','Profil du souverain','Bonus, trophées, statistiques','#f5c542'],
 ['reglages','⚙️','Réglages','Notifications, code d’accès, version','#9ca3af'],
 ['evenement','🎁','Événement du jour','Récompense du jour à réclamer','#34d399'],
 ['trophees','🏆','Trophées','Vitrine de l’empire, gagnés et verrouillés','#ffd94d'],
 ['inventaire','🎒','Inventaire','Cristaux, jetons, voitures, armes, chapitres','#f59e0b'],
 ['stats','📊','Statistiques','Tes chiffres de joueur, cinq jeux','#38bdf8'],
 ['circuits','🗺️','Circuits','Les 17 circuits Street Racing','#22c55e'],
 ['calendrier','📅','Calendrier','Événements de l’empire, prochains jours','#fb7185'],
 ['journal','📖','Journal','Tes exploits récents dans l’empire','#a78bfa']];
var css=document.createElement('style');css.textContent=
'#lfos{position:fixed;inset:0;z-index:200;background:radial-gradient(120% 90% at 50% 0%,#2a1150 0%,#12081f 55%,#07030f 100%);color:#fff;font-family:-apple-system,system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
'#lfos[hidden]{display:none}'+
'.lfos-bar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 10px) 16px 8px;background:rgba(10,4,24,.72);backdrop-filter:blur(14px);font-size:15px;font-weight:700}'+
'.lfos-bal{color:#ffe9a8;font-weight:800;white-space:nowrap}'+
'.lfos-lock{min-height:calc(100dvh - 60px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;box-sizing:border-box}'+
'.lfos-clock{font-size:84px;font-weight:800;letter-spacing:-2px;line-height:1;text-shadow:0 6px 40px #8b5cf688}'+
'.lfos-date{font-size:19px;color:#d8ccff;margin:8px 0 4px;text-transform:capitalize}'+
'.lfos-notif{margin:22px auto 0;max-width:420px;width:100%;background:rgba(255,255,255,.1);border:1px solid #ffffff33;border-radius:20px;padding:14px 16px;text-align:left;font-size:16px;line-height:1.45;box-sizing:border-box}'+
'.lfos-unlock{margin-top:34px;min-height:64px;padding:16px 34px;border-radius:999px;border:2px solid #ffd94d;background:linear-gradient(180deg,#3b1d6e,#1c0b3d);color:#fff;font-size:19px;font-weight:900;cursor:pointer;box-shadow:0 10px 34px #000a}'+
'.lfos-desk{padding:14px 16px calc(env(safe-area-inset-bottom) + 110px);max-width:640px;margin:0 auto;box-sizing:border-box}'+
'.lfos-widget{background:rgba(255,255,255,.08);border:1px solid #ffffff2a;border-radius:22px;padding:16px;margin:0 0 12px;font-size:16px;line-height:1.5}'+
'.lfos-widget b{color:#ffe9a8}'+
'.lfos-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px;margin-top:20px}'+
'.lfos-app{background:none;border:0;color:#fff;cursor:pointer;padding:0;font:inherit}'+
'.lfos-ico{display:flex;align-items:center;justify-content:center;width:68px;height:68px;margin:0 auto;border-radius:19px;font-size:36px;background:linear-gradient(160deg,var(--c),#140826 130%);border:1px solid #ffffff44;box-shadow:0 10px 24px #0009;transition:transform .24s cubic-bezier(.34,1.8,.64,1);will-change:transform}'+
'.lfos-app:active .lfos-ico{transform:scale(.87)}'+
'.lfos-dock button,.lfos-row,.lfos-unlock{transition:transform .22s cubic-bezier(.34,1.8,.64,1)}'+
'.lfos-dock button:active{transform:scale(.93)}.lfos-row:active{transform:scale(.975)}.lfos-unlock:active{transform:scale(.95)}'+
'@keyframes lfosDrop{0%{transform:translateY(-96px) scale(.94);opacity:0}55%{transform:translateY(9px) scale(1.012);opacity:1}78%{transform:translateY(-4px)}100%{transform:none;opacity:1}}'+
'.lfos-notif{animation:lfosDrop .68s cubic-bezier(.22,1.15,.36,1) .18s both}'+
'@keyframes lfosZoom{from{opacity:0;transform:scale(.9) translateY(30px)}to{opacity:1;transform:none}}'+
'.lfos-win{animation:lfosZoom .4s cubic-bezier(.22,1.25,.36,1) both;transform-origin:50% 88%}'+
'@keyframes lfosPop{from{opacity:0;transform:scale(.55) translateY(16px)}to{opacity:1;transform:none}}'+
'.lfos-pop .lfos-app{animation:lfosPop .48s cubic-bezier(.22,1.35,.36,1) both}'+
'@keyframes lfosUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}'+
'.lfos-widget{animation:lfosUp .5s cubic-bezier(.22,1.2,.36,1) both}'+
'@keyframes lfosLockIn{from{transform:translateY(-102%)}to{transform:none}}'+
'.lfos-lock{animation:lfosLockIn .48s cubic-bezier(.22,1,.36,1) both}'+
'@keyframes lfosShake{0%,100%{transform:none}18%{transform:translateX(-9px)}38%{transform:translateX(8px)}58%{transform:translateX(-6px)}78%{transform:translateX(4px)}}'+
'.lfos-shake{animation:lfosShake .45s ease-in-out}'+
'.lfos-fly{position:fixed;z-index:300;display:flex;align-items:center;justify-content:center;pointer-events:none;border:1px solid #ffffff44;box-shadow:0 18px 50px #000c;will-change:left,top,width,height,opacity}'+
'.lfos-lockclone{position:fixed;inset:0;z-index:290;pointer-events:none;background:radial-gradient(120% 90% at 50% 0%,#2a1150 0%,#12081f 55%,#07030f 100%);transition:transform .48s cubic-bezier(.22,1,.36,1),opacity .48s}'+
'@media (prefers-reduced-motion:reduce){#lfos *,#lfos *::before,#lfos *::after{animation:none!important;transition:none!important}}'+
'.lfos-name{display:block;margin-top:7px;font-size:13px;font-weight:700;line-height:1.25;text-shadow:0 2px 8px #000}'+
'.lfos-dock{position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:6;display:flex;justify-content:space-around;background:rgba(255,255,255,.12);border:1px solid #ffffff2e;border-radius:28px;padding:10px;backdrop-filter:blur(16px);max-width:612px;margin:0 auto;box-sizing:border-box}'+
'.lfos-dock button{min-width:64px;min-height:56px;border:0;border-radius:18px;background:rgba(0,0,0,.35);color:#fff;font-size:15px;font-weight:800;cursor:pointer;padding:6px 10px}'+
'.lfos-win{padding:18px 16px calc(env(safe-area-inset-bottom) + 110px);max-width:640px;margin:0 auto;box-sizing:border-box}'+
'.lfos-win h2{font-size:28px;margin:6px 0 14px}'+
'.lfos-row{display:block;width:100%;text-align:left;margin:0 0 10px;padding:16px;border-radius:18px;border:1px solid #ffffff33;background:rgba(255,255,255,.08);color:#fff;font-size:17px;font-weight:700;cursor:pointer;box-sizing:border-box}'+
'.lfos-row small{display:block;color:#cfc6ea;font-weight:500;margin-top:3px;line-height:1.4}'+
'#lfos button:focus-visible{outline:4px solid #fff;outline-offset:3px}'+
'.lfos-card{background:rgba(255,255,255,.08);border:1px solid #ffffff2a;border-radius:20px;padding:15px 16px;margin:0 0 10px;font-size:16px;line-height:1.55}'+
'.lfos-card b{color:#ffe9a8}.lfos-locked{opacity:.55;filter:grayscale(.7)}'+
'.lfos-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
document.head.appendChild(css);
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function num(v){return Number(v||0).toLocaleString('fr-FR')}
function balances(){var j=0,c=0;try{j=(JSON.parse(localStorage.getItem('he_wallet')||'{}')||{}).chips||0}catch(e){}
 try{c=(JSON.parse(localStorage.getItem('f1save')||'{}')||{}).c||0}catch(e){}
 return '💎 '+num(c)+' · 🪙 '+num(j)}
function eventText(){var b=document.getElementById('lfEventBanner');
 var t=b?b.textContent.trim():'';return t||'Événement du jour : ouvre le jeu du jour pour réclamer ta récompense.'}
var lastApp=null;
var root=el('div');root.id='lfos';root.setAttribute('role','region');
root.setAttribute('aria-label','Légendes Fortuna OS, système de l’empire');
var bar=el('div','lfos-bar');
var barTime=el('span','', '');barTime.setAttribute('aria-hidden','true');
var barBal=el('span','lfos-bal','');barBal.setAttribute('aria-label','Soldes');
bar.appendChild(barTime);bar.appendChild(barBal);root.appendChild(bar);
var live=el('p','lfos-sr');live.setAttribute('aria-live','polite');root.appendChild(live);
var screen=el('div');root.appendChild(screen);
var dock=el('nav','lfos-dock');dock.setAttribute('aria-label','Dock');
[['🏠 Accueil','Accueil',function(){showDesk()}],
 ['🎛️ Contrôle','Centre de contrôle',function(){showControl()}],
 ['🔒 Verrouiller','Verrouiller',function(){showLock()}]
].forEach(function(d){var b=el('button','',d[0]);b.setAttribute('aria-label',d[1]);
 b.addEventListener('click',d[2]);dock.appendChild(b)});
root.appendChild(dock);document.body.appendChild(root);
var lastTick='';
function tick(){var d=new Date();
 var h=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 var bal=balances(),key=h+'|'+bal;
 if(key===lastTick)return;lastTick=key;
 if(barTime.textContent!==h)barTime.textContent=h;
 if(barBal.textContent!==bal){barBal.textContent=bal;
  var m=bal.match(/([\d\s\u202f]+) · 🪙 ([\d\s\u202f]+)/);
  barBal.setAttribute('aria-label',m?('Soldes : '+m[1].trim()+' cristaux, '+m[2].trim()+' jetons'):'Soldes');}
 var c=root.querySelector('.lfos-clock');if(c&&c.textContent!==h)c.textContent=h;
 var dt=root.querySelector('.lfos-date');
 var ds=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 if(dt&&dt.textContent!==ds)dt.textContent=ds;}
setInterval(tick,1000);
function say(t){live.textContent='';setTimeout(function(){live.textContent=t},30)}
var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function shake(e){if(!e||RM)return;e.classList.remove('lfos-shake');void e.offsetWidth;
 e.classList.add('lfos-shake');setTimeout(function(){e.classList.remove('lfos-shake')},500)}
/* Déploiement façon iOS : l'application grandit depuis son icône,
   et se replie dans l'icône au retour. Visuel seul, aria-hidden. */
function fly(from,to,a,shrink,done){
 if(RM||!from||!to){if(done)done();return}
 var o=el('div','lfos-fly',a[1]);o.setAttribute('aria-hidden','true');
 o.style.cssText='left:'+from.left+'px;top:'+from.top+'px;width:'+from.width+'px;height:'+
  from.height+'px;border-radius:'+(shrink?0:19)+'px;font-size:'+(shrink?72:36)+
  'px;background:linear-gradient(160deg,'+a[4]+',#140826 130%)';
 document.body.appendChild(o);void o.offsetWidth;
 o.style.transition='left .44s cubic-bezier(.22,1,.36,1),top .44s cubic-bezier(.22,1,.36,1),'+
  'width .44s cubic-bezier(.22,1,.36,1),height .44s cubic-bezier(.22,1,.36,1),'+
  'border-radius .44s,opacity .3s ease .2s,font-size .44s';
 o.style.left=to.left+'px';o.style.top=to.top+'px';o.style.width=to.width+'px';
 o.style.height=to.height+'px';o.style.borderRadius=(shrink?19:0)+'px';
 o.style.fontSize=(shrink?36:72)+'px';o.style.opacity='0';
 setTimeout(function(){o.remove();if(done)done()},470)}
function fullRect(){return{left:0,top:0,width:innerWidth,height:innerHeight}}
function iconRect(id){var b=root.querySelector('[data-app="'+id+'"] .lfos-ico');
 return b?b.getBoundingClientRect():null}
function appById(id){for(var i=0;i<APPS.length;i++)if(APPS[i][0]===id)return APPS[i];return null}
/* Rebond caoutchouc : liste poussée trop loin, résistance puis retour élastique. */
(function(){var y0=null,pulled=false;
 root.addEventListener('touchstart',function(e){y0=e.touches[0].clientY;pulled=false},{passive:true});
 root.addEventListener('touchmove',function(e){if(y0==null||RM)return;
  var dy=e.touches[0].clientY-y0;
  var top=root.scrollTop<=1,bot=root.scrollTop>=root.scrollHeight-root.clientHeight-1;
  if((dy>0&&top)||(dy<0&&bot)){pulled=true;screen.style.transition='none';
   screen.style.transform='translateY('+Math.max(-72,Math.min(72,dy*.38))+'px)'}
  else if(pulled){pulled=false;screen.style.transform=''}},{passive:true});
 function end(){if(y0==null)return;y0=null;if(!pulled)return;pulled=false;
  screen.style.transition='transform .58s cubic-bezier(.22,1.45,.36,1)';
  screen.style.transform='';setTimeout(function(){screen.style.transition=''},600)}
 root.addEventListener('touchend',end,{passive:true});
 root.addEventListener('touchcancel',end,{passive:true})})();
function showLock(){screen.innerHTML='';dock.hidden=true;
 var w=el('section','lfos-lock');w.setAttribute('aria-label','Écran de verrouillage');
 var dh=el('p','lfos-date','');dh.tabIndex=-1;dh.setAttribute('aria-label','Écran de verrouillage');w.appendChild(dh);w.appendChild(el('p','lfos-clock',''));
 var n=el('div','lfos-notif');n.innerHTML='<b>🎁 Événement du jour</b><br>';
 n.appendChild(document.createTextNode(eventText()));w.appendChild(n);
 var b=el('button','lfos-unlock','👑 Déverrouiller');
 b.setAttribute('aria-label','Déverrouiller');
 b.addEventListener('click',function(){
   if(!RM){var cl=w.cloneNode(true);cl.className='lfos-lockclone';
    cl.setAttribute('aria-hidden','true');
    cl.querySelectorAll('button,[tabindex]').forEach(function(x){x.tabIndex=-1});
    document.body.appendChild(cl);void cl.offsetWidth;
    cl.style.transform='translateY(-103%)';cl.style.opacity='.55';
    setTimeout(function(){cl.remove()},520)}
   showDesk(true);say('Bureau déverrouillé. '+APPS.length+' applications.')});
 w.appendChild(b);screen.appendChild(w);tick();dh.focus();}
function showDesk(pop){screen.innerHTML='';dock.hidden=false;
 var w=el('main','lfos-desk'+(pop&&!RM?' lfos-pop':''));w.setAttribute('aria-label','Bureau');
 var wid=el('section','lfos-widget');wid.setAttribute('aria-label','Widgets');
 wid.innerHTML='<b>🎁 Événement du jour</b><br>';wid.appendChild(document.createTextNode(eventText()));
 wid.appendChild(el('br'));var s=el('span');s.innerHTML='<b>Soldes</b> ';s.appendChild(document.createTextNode(balances()));
 wid.appendChild(s);w.appendChild(wid);
 var g=el('div','lfos-grid');g.setAttribute('role','group');g.setAttribute('aria-label','Applications');
 APPS.forEach(function(a,idx){var b=el('button','lfos-app');
  if(pop&&!RM)b.style.animationDelay=(idx*38)+'ms';
  b.setAttribute('aria-label',a[2]);
  var i=el('span','lfos-ico',a[1]);i.style.setProperty('--c',a[4]);i.setAttribute('aria-hidden','true');
  var n=el('span','lfos-name',a[2]);n.setAttribute('aria-hidden','true');
  b.appendChild(i);b.appendChild(n);
  b.dataset.app=a[0];b.addEventListener('click',function(){lastApp=a[0];
   var r=iconRect(a[0]);fly(r,fullRect(),a,false);
   setTimeout(function(){openApp(a)},RM?0:210)});g.appendChild(b)});
 w.appendChild(g);screen.appendChild(w);tick();
 var f=(lastApp&&g.querySelector('[data-app="'+lastApp+'"]'))||g.querySelector('button');if(f)f.focus();}
function winTitle(t){var w=el('section','lfos-win');w.appendChild(el('h2','',t));return w}
function row(label,small,fn){var b=el('button','lfos-row',label);
 if(small)b.appendChild(el('small','',small));
 b.setAttribute('aria-label',label+(small?'. '+small:''));
 b.addEventListener('click',fn);return b}
/* ----- Applications du bureau : lecture seule des sauvegardes ----- */
function rd(k,fb){try{var v=JSON.parse(localStorage.getItem(k)||'null');
 return v==null?fb:v}catch(e){return fb}}
function card(w,html,label,locked){var c=el('section','lfos-card'+(locked?' lfos-locked':''));
 c.innerHTML=html;if(label)c.setAttribute('aria-label',label);w.appendChild(c);return c}
function escT(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function avatar(){try{return window.LFAvatar?LFAvatar.get():null}catch(e){return null}}
function finishWin(w){screen.appendChild(w);var f=w.querySelector('button');if(f)f.focus()}
function backRow(w){w.appendChild(row('🏠 Retour au bureau','Choisir une application',function(){showDesk()}))}
function showTrophees(){screen.innerHTML='';var w=winTitle('🏆 Trophées de l’empire');
 var av=avatar();
 if(!av||!av.trophees){card(w,'Vitrine en chargement, reviens dans un instant.')}
 else{card(w,'<b>'+av.tropheesDebloques+' trophées gagnés sur '+av.trophees.length+'</b><br>'+escT(av.resume));
  av.trophees.forEach(function(t){
   card(w,t.emoji+' <b>'+escT(t.nom)+'</b> — '+(t.debloque?'✅ gagné':'🔒 verrouillé')+
    '<br>'+escT(t.desc)+'<br>Progression : '+escT(t.progression),
    'Trophée '+t.nom+', '+(t.debloque?'gagné':'verrouillé, condition : '+t.desc)+
    '. Progression : '+t.progression,!t.debloque)});}
 backRow(w);finishWin(w)}
var CARS='Vortex GT-Ra|Aurora S9|Kobra Venin|Zephyr Aile|Onyx Foudre|Soleil V12|Volt Citadine|Volt Familiale X|Flèche F1 Azur|Flèche F1 Rouge|Flèche F1 Nuit|Puma RS Violet|Lynx Sport|Sakura Turbo|Ronin Drift|Kaiju GT|Bison V8|Mustangue Libre|Tonnerre Hemi-X|Comète Huayra-X|Phantom P1-X|Éclair Nevera-X|Horizon Bleu|Aventis Soleil|GT Le Mans-X|Spectre Néon S15-X (secrète)'.split('|');
var CHAPS=['L’appartement','Le bar Le Phare','Les égouts','L’immeuble abandonné','Le marché noir','La fonderie','L’hôpital abandonné','Le toit','La galerie du Collectionneur','L’Anneau Noir'];
function ownedCars(sr){if(Array.isArray(sr.o))return sr.o.filter(function(v,i,a){return a.indexOf(v)===i});
 if(sr.o&&typeof sr.o==='object')return Object.keys(sr.o).map(Number);return[]}
function showInventaire(){screen.innerHTML='';var w=winTitle('🎒 Inventaire du souverain');
 var sr=rd('f1save',{}),wal=rd('he_wallet',{}),prog=rd('he_prog',{}),
     echo=rd('echo_pr',{}),an=rd('anneau_save',{}),av=avatar();
 var cars=ownedCars(sr);
 card(w,'💎 <b>'+num(sr.c||0)+' cristaux</b> Street Racing<br>🪙 <b>'+
  num(wal.chips==null?0:wal.chips)+' jetons</b> FORTUNA, fictifs et gratuits<br>🏆 '+
  num(localStorage.getItem('sr_champ_pts')||0)+' points de championnat');
 card(w,'🏎️ <b>'+cars.length+' voitures possédées sur 26</b>'+(cars.length?
  '<br>'+cars.map(function(i){return escT(CARS[i]||('Voiture '+(i+1)))}).join(', '):
  '<br>Ta première voiture t’attend en concession.'));
 card(w,'🔥 <b>Arsenal des Flammes : 26 armes fictives</b> au Champ de tir'+
  (av?'<br>Grade actuel : '+escT(av.jeux.flammes.grade)+' ('+num(av.jeux.flammes.xp)+' XP)':''));
 var done=av?av.jeux.anneau.chapitresTermines:0;
 card(w,'💍 <b>L’Anneau Noir : '+done+' chapitres terminés sur 10</b>'+
  (done?'<br>'+CHAPS.slice(0,done).map(function(c,i){return (i+1)+'. '+escT(c)}).join('<br>'):
  '<br>Chapitre 1, L’appartement, t’attend.'));
 card(w,'🎰 <b>'+(prog.trophies?Object.keys(prog.trophies).length:0)+
  ' trophées casino</b> gagnés à FORTUNA');
 backRow(w);finishWin(w)}
function showStats(){screen.innerHTML='';var w=winTitle('📊 Statistiques du souverain');
 var av=avatar(),sr=rd('f1save',{}),ex=rd('sr_extra',{}),st=ex.stats||{},
     wal=rd('he_wallet',{}),prog=rd('he_prog',{}),fst=rd('echo_st',{}),
     fins=rd('echo_fins',[]),an=rd('anneau_save',{});
 if(av)card(w,'👑 <b>Niveau d’empire '+av.niveau+'</b>, '+escT(av.rang)+'<br>'+
  num(av.score)+' points · '+av.mondesJoues+' mondes explorés sur 4');
 card(w,'🏎️ <b>Street Racing</b><br>'+num(sr.c||0)+' cristaux · '+
  ownedCars(sr).length+' voitures · '+num(localStorage.getItem('sr_champ_pts')||0)+
  ' points de championnat<br>Meilleure course : '+num(st.bestRun||0)+' m · meilleur combo : '+
  num(st.bestCombo||0)+'<br>Cristaux gagnés en course : '+num(st.crys||0)+' · drifts : '+
  num(st.drifts||0)+' · courses sans dégât : '+num(st.clean||0));
 card(w,'🎰 <b>FORTUNA</b><br>Caisse : '+num(wal.chips==null?0:wal.chips)+
  ' jetons · '+num(prog.xp||0)+' XP'+(av?' · niveau '+av.jeux.casino.niveau:'')+
  '<br>'+(prog.trophies?Object.keys(prog.trophies).length:0)+' trophées casino');
 var prec=fst.shots?Math.round((fst.hits||0)/fst.shots*100):0;
 card(w,'🔥 <b>La Guerre des Flammes</b>'+(av?' — grade '+escT(av.jeux.flammes.grade):'')+
  '<br>'+num(fst.kills||0)+' éliminations · '+num(fst.boss||0)+' boss neutralisés · précision '+
  prec+' %<br>'+(Array.isArray(fins)?fins.length:0)+' fins découvertes sur 4');
 var ast=an.stats||{};
 card(w,'💍 <b>L’Anneau Noir</b><br>'+(av?av.jeux.anneau.chapitresTermines:0)+
  ' chapitres terminés sur 10 · '+num(ast.parfaits||0)+' coups parfaits · '+
  num(ast.coups||0)+' coups portés');
 backRow(w);finishWin(w)}
var CIRCUITS=[['tunnel','🌀 Tunnel néon',1],['feu','🔥 Route de feu',1.2],
 ['glace','❄️ Route glacée',1.3],['desert','🌅 Désert au couchant',1.15],
 ['lave','🌋 Lave en fusion',1.25],['foret','🌲 Forêt lumineuse',1.1],
 ['doree','✨ Route dorée',1.15],['emeraude','💚 Route émeraude',1.15],
 ['violette','🟣 Route violette',1.1],['rose','🌸 Route rose',1.1],
 ['orbite','🛰️ Orbite',1.35],['tokyo','🌆 Neo-Tokyo',1.2],
 ['hyper','💫 Hyperespace',1.3],['pont','🌉 Pont néon',1.2],
 ['pluie','🌧️ Ville de nuit sous la pluie',1.2],['rampes','🚀 Circuit des rampes',1.2],
 ['bifurcation','🔀 Bifurcations',1.2]];
function showCircuits(){screen.innerHTML='';var w=winTitle('🗺️ Circuits Street Racing');
 var ex=rd('sr_extra',{}),st=ex.stats||{},
     seen=Array.isArray(st.circuits)?st.circuits:[];
 card(w,'<b>'+seen.length+' circuits découverts sur 17</b><br>Meilleure course : '+
  num(st.bestRun||0)+' m · cristaux gagnés en course : '+num(st.crys||0)+
  '<br>Les circuits s’enchaînent tous les 1 000 m. Le jeu ne garde pas de temps par circuit, donc aucun temps inventé ici.');
 CIRCUITS.forEach(function(c,i){var ok=seen.indexOf(c[0])>=0;
  card(w,(i+1)+'. <b>'+escT(c[1])+'</b> — '+(ok?'✅ découvert':'🔒 pas encore découvert')+
   '<br>Bonus cristaux : ×'+String(c[2]).replace('.',','),
   'Circuit '+(i+1)+' sur 17, '+c[1]+', '+(ok?'découvert':'pas encore découvert')+
   ', bonus cristaux fois '+String(c[2]).replace('.',','),!ok)});
 backRow(w);finishWin(w)}
function showCalendrier(){screen.innerHTML='';var w=winTitle('📅 Calendrier de l’empire');
 var DAILY=[['🏎️','Cristaux doublés du jour',100,'cristaux'],
  ['🎰','Heure dorée FORTUNA, 18 h à 20 h',500,'jetons gratuits bonus'],
  ['🔥','Boss du jour des Flammes',50,'XP'],['💍','Défi de L’Anneau Noir',250,'cristaux']];
 var CIRC=['Tunnel Néon','Route de Glace','Autoroute de Flammes','Neo-Tokyo','Pont du Vide','Désert Stellaire','Forêt Lumineuse'];
 for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()+i);
  var doy=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-
   Date.UTC(d.getFullYear(),0,0))/86400000);
  var ev=DAILY[doy%4],we=(d.getDay()===0||d.getDay()===6);
  var jour=i===0?'Aujourd’hui':i===1?'Demain':
   d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  card(w,'<b>'+escT(jour)+'</b> — '+ev[0]+' '+escT(ev[1])+
   (ev[1].indexOf('Cristaux')===0?'<br>Circuit du jour : '+CIRC[doy%7]:'')+
   '<br>Récompense : '+num(ev[2]*(we?2:1))+' '+ev[3]+(we?' (week-end doublé)':''));}
 try{if(window.LFSaisons){var m=LFSaisons.current();
  card(w,'👑 <b>Événement du mois : '+escT(m.event.emoji+' '+m.event.nom)+'</b><br>'+
   escT(m.event.defi)+'<br>Progression : '+num(m.progress)+' sur '+num(m.goal)+' '+
   escT(m.event.unite)+' · récompense '+num(m.event.reward)+' cristaux'+
   (m.claimed?'<br>✅ Déjà réclamée ce mois-ci.':''))}}catch(e){}
 backRow(w);finishWin(w)}
function showJournal(){screen.innerHTML='';var w=winTitle('📖 Journal de l’empire');
 var u=rd('lf_univers_v1',{}),evs=Array.isArray(u.events)?u.events:[];
 var rep=u.rep||{},names={marcel:'🎰 Marcel',lina:'💍 Lina',
  collectionneur:'🖤 Le Collectionneur',police:'🚓 La police'};
 card(w,'<b>Réputations</b><br>'+Object.keys(names).map(function(k){
  var v=Number(rep[k]||0);return names[k]+' : '+(v>0?'+':'')+v}).join('<br>'));
 if(!evs.length)card(w,'Ton histoire commence. Joue dans les quatre mondes, et le journal écrira la suite.');
 evs.slice(-12).reverse().forEach(function(ev){
  if(!ev||typeof ev.text!=='string')return;
  var dt=ev.ts?new Date(ev.ts).toLocaleDateString('fr-FR',
   {day:'numeric',month:'long',year:'numeric'}):'';
  card(w,escT(ev.text)+(dt?'<br><small>'+escT(dt)+'</small>':''))});
 backRow(w);finishWin(w)}

/* ----- Univers course divisé en trois applications côte à côte -----
   Personnalisation et Championnat lisent/écrivent les mêmes sauvegardes
   Street Racing (f1save, sr_extra, sr_champ_pts, f1mode), prudemment :
   seuls les champs touchés changent, le reste est recopié tel quel.
   Aucun jeton casino touché. */
function srSave(){var sr=rd('f1save',null);
 if(!sr||typeof sr.c!=='number')sr={c:600,o:[0],r:{}};
 if(!Array.isArray(sr.o)||!sr.o.length)sr.o=[0];return sr}
function srExtra(){var ex=rd('sr_extra',null);
 if(!ex||typeof ex!=='object')ex={};
 if(!Array.isArray(ex.tune))ex.tune=[0,0,0,0];
 ex.tune=[0,1,2,3].map(function(i){return Math.max(0,Math.min(3,Math.floor(+ex.tune[i]||0)))});
 if(!ex.custom||typeof ex.custom!=='object')ex.custom={};
 var c=ex.custom;
 c.jantes=Math.max(0,Math.min(2,Math.floor(+c.jantes||0)));
 c.aileron=c.aileron?1:0;
 c.plaque=String(c.plaque||'FORTUNA').toUpperCase().replace(/[^A-Z0-9 \-]/g,'').slice(0,10)||'FORTUNA';
 if(['#7cfc00','#00e5ff','#ff2bd6','#ffd94d'].indexOf(c.neon)<0)c.neon='#7cfc00';
 ex.dmg=Math.max(0,Math.min(100,Math.floor(+ex.dmg||0)));
 if(['Néon','Or','Glace','Feu'].indexOf(ex.style)<0)ex.style='Néon';
 return ex}
function srWrite(sr,ex){try{localStorage.setItem('f1save',JSON.stringify(sr));
 localStorage.setItem('sr_extra',JSON.stringify(ex))}catch(e){}tick()}
var NEONS=[['#7cfc00','vert néon'],['#00e5ff','cyan'],['#ff2bd6','rose'],['#ffd94d','doré']];
var JANTES=['Jantes d’origine','Jantes sport','Jantes course'];
var TUNE=[['Moteur','+8 km/h par niveau'],['Accélération','départ plus vif par niveau'],
 ['Adhérence','direction plus stable par niveau'],['Aérodynamique','+5 km/h et direction plus stable par niveau']];
function showPerso(){screen.innerHTML='';var w=winTitle('🎨 Personnalisation');
 var sr=srSave(),ex=srExtra(),cars=ownedCars(sr);
 var sel=Math.floor(+localStorage.getItem('f1mode')||0);
 if(cars.indexOf(sel)<0)sel=cars[0]||0;
 card(w,'🏎️ <b>'+escT(CARS[sel]||'Voiture')+'</b> — voiture choisie<br>💎 '+
  num(sr.c)+' cristaux Street Racing · '+cars.length+' voitures possédées sur 26<br>'+
  'Dégâts : '+ex.dmg+' % · Plaque : '+escT(ex.custom.plaque));
 w.appendChild(el('h2','','Tes voitures'));
 cars.forEach(function(i){w.appendChild(row((i===sel?'✅ ':'🏎️ ')+
  (CARS[i]||('Voiture '+(i+1))),i===sel?'Voiture choisie':'Choisir cette voiture',
  function(){try{localStorage.setItem('f1mode',String(i))}catch(e){}
   say((CARS[i]||'Voiture')+' choisie');showPerso()}))});
 w.appendChild(el('h2','','Couleurs et style'));
 NEONS.forEach(function(n){w.appendChild(row((ex.custom.neon===n[0]?'✅ ':'💡 ')+
  'Néons '+n[1],ex.custom.neon===n[0]?'Couleur choisie':'Mettre les néons en '+n[1],
  function(){ex.custom.neon=n[0];srWrite(sr,ex);say('Néons '+n[1]);showPerso()}))});
 ['Néon','Or','Glace','Feu'].forEach(function(st){w.appendChild(row(
  (ex.style===st?'✅ ':'🎨 ')+'Style '+st,ex.style===st?'Style choisi':'Bordures et décors style '+st,
  function(){ex.style=st;srWrite(sr,ex);say('Style '+st);showPerso()}))});
 w.appendChild(el('h2','','Jantes et aileron'));
 JANTES.forEach(function(j,i){w.appendChild(row((ex.custom.jantes===i?'✅ ':'🛞 ')+j,
  ex.custom.jantes===i?'Jantes choisies':'Poser ces jantes',
  function(){ex.custom.jantes=i;srWrite(sr,ex);say(j+' posées');showPerso()}))});
 w.appendChild(row(ex.custom.aileron?'✅ Aileron posé':'🪽 Aileron retiré',
  ex.custom.aileron?'Appuyer pour retirer l’aileron':'Appuyer pour poser l’aileron',
  function(){ex.custom.aileron=ex.custom.aileron?0:1;srWrite(sr,ex);
   say(ex.custom.aileron?'Aileron posé':'Aileron retiré');showPerso()}));
 w.appendChild(el('h2','','Plaque'));
 var lab=el('label','','Texte de la plaque, 10 caractères maximum');
 lab.style.cssText='display:block;font-size:17px;font-weight:700;margin:0 0 10px';
 var inp=el('input');inp.value=ex.custom.plaque;inp.maxLength=10;
 inp.setAttribute('aria-label','Texte de la plaque');
 inp.style.cssText='display:block;width:100%;min-height:60px;margin-top:8px;padding:14px;'+
  'border-radius:16px;border:2px solid #ffffff44;background:rgba(0,0,0,.45);color:#fff;'+
  'font-size:20px;font-weight:900;letter-spacing:2px;text-transform:uppercase;box-sizing:border-box';
 lab.appendChild(inp);w.appendChild(lab);
 w.appendChild(row('✅ Appliquer la plaque','Lettres, chiffres, espace et tiret',
  function(){ex.custom.plaque=String(inp.value||'').toUpperCase()
   .replace(/[^A-Z0-9 \-]/g,'').slice(0,10)||'FORTUNA';
   srWrite(sr,ex);say('Plaque '+ex.custom.plaque);showPerso()}));
 w.appendChild(el('h2','','Tuning'));
 TUNE.forEach(function(t,i){var lvl=ex.tune[i],cost=(lvl+1)*120;
  w.appendChild(row('🔧 '+t[0]+' · niveau '+lvl+'/3',
   lvl>=3?'Niveau maximum':t[1]+' · améliorer pour '+cost+' cristaux',
   function(){if(lvl>=3){say(t[0]+' déjà au niveau maximum');return}
    if(sr.c<cost){shake(w);say('Pas assez de cristaux pour '+t[0]);return}
    sr.c-=cost;ex.tune[i]++;srWrite(sr,ex);
    say(t[0]+' niveau '+ex.tune[i]+' sur 3');showPerso()}))});
 if(ex.dmg>0)w.appendChild(row('🛠️ Réparer la voiture',
  'Dégâts '+ex.dmg+' % · réparation '+(ex.dmg*2)+' cristaux',
  function(){var cost=ex.dmg*2;
   if(sr.c<cost){shake(w);say('Pas assez de cristaux pour réparer');return}
   sr.c-=cost;ex.dmg=0;srWrite(sr,ex);say('Voiture réparée');showPerso()}));
 w.appendChild(row('🏎️ Concession Street Racing',
  'Acheter et admirer les 26 voitures en 3D',function(){openApp(appById('street'))}));
 backRow(w);finishWin(w)}
var RIVAUX=[['🌱','Rookie Néon',10],['🔥','Kobra',25],['🌸','Sakura Drift',45],
 ['⚡','Zephyr',65],['👑','Le Roi de la Route',85],['☠️','Spectre',100]];
function showChampionnat(){screen.innerHTML='';var w=winTitle('🏆 Championnat');
 var pts=Math.max(0,Math.min(10000,Math.floor(+localStorage.getItem('sr_champ_pts')||0)));
 var sr=srSave(),ex=srExtra(),st=(ex.stats&&typeof ex.stats==='object')?ex.stats:{};
 var mois=new Date().toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
 var battus=RIVAUX.filter(function(r){return pts>=r[2]}).length;
 card(w,'👑 <b>Saison de '+escT(mois)+'</b><br>🏆 <b>'+num(pts)+' points</b> de championnat'+
  (pts>=100?' — 👑 Coupe de champion gagnée !':' sur 100 pour la coupe')+
  '<br>'+battus+' rivaux battus sur '+RIVAUX.length+' · 💎 '+num(sr.c)+
  ' cristaux · '+ownedCars(sr).length+' voitures');
 w.appendChild(el('h2','','Classement des rivaux'));
 var rang=1+RIVAUX.filter(function(r){return pts<r[2]}).length;
 card(w,'🏁 <b>Ton rang : '+(pts>=100?'1er, champion de l’empire':rang+'e sur '+(RIVAUX.length+1))+'</b>');
 RIVAUX.forEach(function(r){var ok=pts>=r[2];
  card(w,r[0]+' <b>'+escT(r[1])+'</b> — '+(ok?'✅ battu':'🔒 à battre')+
   '<br>Objectif : '+r[2]+' points'+(ok?'':' · encore '+(r[2]-pts)+' points'),
   'Rival '+r[1]+', '+(ok?'battu':'à battre, encore '+(r[2]-pts)+' points'),!ok)});
 w.appendChild(el('h2','','Trophées du championnat'));
 var missions=(ex.missions&&typeof ex.missions==='object')?
  Object.keys(ex.missions).filter(function(k){return ex.missions[k]}).length:0;
 [['👑 Coupe de champion','100 points de championnat',pts>=100],
  ['🎯 Toutes les missions',missions+'/8 missions',missions>=8],
  ['👻 Voiture secrète','Spectre Néon S15-X, 8 missions',ownedCars(sr).indexOf(25)>=0],
  ['🏁 Explorateur','6 circuits découverts, '+
   (Array.isArray(st.circuits)?st.circuits.length:0)+'/17',
   Array.isArray(st.circuits)&&st.circuits.length>=6]].forEach(function(t){
  card(w,(t[2]?'✅ ':'🔒 ')+'<b>'+escT(t[0])+'</b><br>'+escT(t[1]),
   t[0]+', '+(t[2]?'gagné':'verrouillé, '+t[1]),!t[2])});
 card(w,'🏎️ Meilleure course : '+num(st.bestRun||0)+' m · meilleur combo : '+
  num(st.bestCombo||0)+'<br>Les points viennent des courses en mode Championnat dans Street Racing.');
 w.appendChild(row('🏁 Courir en championnat',
  'Ouvre Street Racing, bouton Championnat',function(){openApp(appById('street'))}));
 w.appendChild(row('🎨 Personnalisation','Préparer ta voiture avant la course',
  function(){lastApp='perso';showPerso()}));
 backRow(w);finishWin(w)}
function showRadio(){screen.innerHTML='';var w=winTitle('📻 Radio de l’Empire');
 if(!window.LFRadio){w.appendChild(el('p','','Radio en chargement, reviens dans un instant.'))}
 else{LFRadio.stations.forEach(function(st,i){
   w.appendChild(row('▶️ '+st.name,st.desc,function(){LFRadio.play(i);
     say('Radio : '+st.name+' en lecture')}))});
  w.appendChild(row('⏸️ Pause','Mettre la radio en pause',function(){LFRadio.pause();say('Radio en pause')}));
  w.appendChild(row('⏭️ Morceau suivant','Passer au morceau suivant',function(){LFRadio.next();say('Morceau suivant')}));
  w.appendChild(row('🔊 Volume plus fort','Augmenter le volume de la radio',function(){
    var v=Math.min(1,(LFRadio.current().volume||0.7)+0.15);LFRadio.setVolume(v);say('Volume '+Math.round(v*100)+' pour cent')}));
  w.appendChild(row('🔉 Volume plus bas','Baisser le volume de la radio',function(){
    var v=Math.max(0,(LFRadio.current().volume||0.7)-0.15);LFRadio.setVolume(v);say('Volume '+Math.round(v*100)+' pour cent')}));}
 screen.appendChild(w);var f=w.querySelector('button');if(f)f.focus();}
function showEvent(){screen.innerHTML='';var w=winTitle('🎁 Événement du jour');
 var p=el('p','lfos-widget',eventText());w.appendChild(p);
 w.appendChild(row('🏠 Retour au bureau','Choisir une application',showDesk));
 screen.appendChild(w);var f=w.querySelector('button');if(f)f.focus();}
function showControl(){screen.innerHTML='';dock.hidden=false;
 var w=winTitle('🎛️ Centre de contrôle');
 w.appendChild(row('📻 Radio','Stations, pause, volume',showRadio));
 w.appendChild(row('🎁 Événement du jour',eventText(),showEvent));
 w.appendChild(row('🏛️ Ancien accueil','Revoir l’écran d’accueil d’avant, sans rien perdre',showOldHome));
 w.appendChild(row('🔒 Verrouiller','Retour à l’écran de verrouillage',showLock));
 screen.appendChild(w);var f=w.querySelector('button');if(f)f.focus();}
var backOs=null;
function showOldHome(){sessionStorage.setItem('lfos_off','1');root.hidden=true;
 var h=document.getElementById('home');if(h)h.hidden=false;
 if(!backOs){backOs=el('button','','👑 Retour au système');
  backOs.setAttribute('aria-label','Retour au système Légendes Fortuna OS');
  backOs.style.cssText='position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:210;min-height:56px;padding:14px 20px;border-radius:999px;border:2px solid #ffd94d;background:#1c0b3d;color:#fff;font-size:16px;font-weight:900;cursor:pointer';
  backOs.addEventListener('click',function(){sessionStorage.removeItem('lfos_off');
   backOs.hidden=true;var hh=document.getElementById('home');if(hh&&!hh.hidden)hh.hidden=true;
   root.hidden=false;showDesk();say('Retour au bureau du système')});
  document.body.appendChild(backOs)}
 backOs.hidden=false;backOs.focus();
 say('Ancien accueil affiché. Bouton Retour au système en bas pour revenir au bureau.')}
function openProfil(toSettings){
 var ok=false;try{if(window.lfTab){lfTab('profil');
   ok=!document.getElementById('profil').hidden}}catch(e){}
 if(!ok){root.hidden=false;showDesk();
  shake(root.querySelector('[data-app="'+(lastApp||'profil')+'"]'));
  say('Le Profil n’a pas pu s’ouvrir, retour au bureau');return}
 root.hidden=true;
 if(toSettings){setTimeout(function(){var v=document.getElementById('lfVersion');
   if(v){v.tabIndex=-1;v.scrollIntoView({block:'center'});v.focus()}},350)}
 else{var back=document.getElementById('lfProfileBack');if(back)back.focus()}}
function openApp(a){
 if(a[0]==='perso')return showPerso();
 if(a[0]==='championnat')return showChampionnat();
 if(a[0]==='radio')return showRadio();
 if(a[0]==='evenement')return showEvent();
 if(a[0]==='trophees')return showTrophees();
 if(a[0]==='inventaire')return showInventaire();
 if(a[0]==='stats')return showStats();
 if(a[0]==='circuits')return showCircuits();
 if(a[0]==='calendrier')return showCalendrier();
 if(a[0]==='journal')return showJournal();
 if(a[0]==='profil')return openProfil(false);
 if(a[0]==='reglages')return openProfil(true);
 var ok=false;try{if(window.openGame){openGame(a[0],a[2]);
   ok=!document.getElementById('player').hidden}}catch(e){}
 if(ok){root.hidden=true}
 else{root.hidden=false;showDesk();
  shake(root.querySelector('[data-app="'+a[0]+'"]'));
  say(a[2]+' n’a pas pu s’ouvrir, retour au bureau')}}
/* Synchronisation sans fantôme : jeu ou profil ouvert = OS caché ;
   retour accueil existant = bureau OS, ancien accueil gardé caché. */
function sync(){if(sessionStorage.getItem('lfos_off')==='1'){root.hidden=true;return}
 var player=document.getElementById('player'),profil=document.getElementById('profil'),
     home=document.getElementById('home');
 var appOpen=(player&&!player.hidden)||(profil&&!profil.hidden);
 if(appOpen){if(!root.hidden)root.hidden=true}
 else{if(home&&!home.hidden)home.hidden=true;
  if(root.hidden){root.hidden=false;showDesk();tick();
   var a=appById(lastApp);if(a)fly(fullRect(),iconRect(lastApp),a,true)}}}
['player','profil','home'].forEach(function(id){var e=document.getElementById(id);
 if(e)new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['hidden']})});
window.__lfos={ready:true,apps:APPS.length,showDesk:showDesk,showLock:showLock,
 anim:!RM,shake:shake,fly:fly};
if(sessionStorage.getItem('lfos_off')==='1'){showOldHome()}
else{var h=document.getElementById('home');if(h&&!h.hidden)h.hidden=true;showLock()}
})();
