/* Légendes Fortuna OS — coque système par-dessus l'accueil existant.
   Ne touche ni sauvegardes, ni caisse, ni jeux : il appelle openGame(),
   le Profil et LFRadio déjà en place. Ancien accueil intact dessous,
   accessible via Centre de contrôle → « Ancien accueil », ou ?os=ancien. */
(function(){
'use strict';
if(/[?&]os=ancien/.test(location.search))return;
var APPS=[
 ['street','🏎️','Street Racing','Course néon, 17 circuits','#ff2e88'],
 ['flammes','🔥','La Guerre des Flammes','Audio spatial, 26 armes','#ff7a1a'],
 ['casino','🎰','FORTUNA','Casino, 38 jeux, caisse commune','#ffd94d'],
 ['anneau','💍','L’Anneau Noir','Aventure audio, 10 chapitres','#8b5cf6'],
 ['radio','📻','Radio de l’Empire','Empire FM, Station Drill, Marcel','#22d3ee'],
 ['profil','👑','Profil du souverain','Bonus, trophées, statistiques','#f5c542'],
 ['reglages','⚙️','Réglages','Notifications, code d’accès, version','#9ca3af'],
 ['evenement','🎁','Événement du jour','Récompense du jour à réclamer','#34d399']];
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
'.lfos-ico{display:flex;align-items:center;justify-content:center;width:68px;height:68px;margin:0 auto;border-radius:19px;font-size:36px;background:linear-gradient(160deg,var(--c),#140826 130%);border:1px solid #ffffff44;box-shadow:0 10px 24px #0009}'+
'.lfos-app:active .lfos-ico{transform:scale(.92)}'+
'.lfos-name{display:block;margin-top:7px;font-size:13px;font-weight:700;line-height:1.25;text-shadow:0 2px 8px #000}'+
'.lfos-dock{position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 12px);z-index:6;display:flex;justify-content:space-around;background:rgba(255,255,255,.12);border:1px solid #ffffff2e;border-radius:28px;padding:10px;backdrop-filter:blur(16px);max-width:612px;margin:0 auto;box-sizing:border-box}'+
'.lfos-dock button{min-width:64px;min-height:56px;border:0;border-radius:18px;background:rgba(0,0,0,.35);color:#fff;font-size:15px;font-weight:800;cursor:pointer;padding:6px 10px}'+
'.lfos-win{padding:18px 16px calc(env(safe-area-inset-bottom) + 110px);max-width:640px;margin:0 auto;box-sizing:border-box}'+
'.lfos-win h2{font-size:28px;margin:6px 0 14px}'+
'.lfos-row{display:block;width:100%;text-align:left;margin:0 0 10px;padding:16px;border-radius:18px;border:1px solid #ffffff33;background:rgba(255,255,255,.08);color:#fff;font-size:17px;font-weight:700;cursor:pointer;box-sizing:border-box}'+
'.lfos-row small{display:block;color:#cfc6ea;font-weight:500;margin-top:3px;line-height:1.4}'+
'#lfos button:focus-visible{outline:4px solid #fff;outline-offset:3px}'+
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
[['🏠 Accueil','Accueil, retour au bureau',function(){showDesk()}],
 ['🎛️ Contrôle','Centre de contrôle',function(){showControl()}],
 ['🔒 Verrouiller','Verrouiller le système',function(){showLock()}]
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
function showLock(){screen.innerHTML='';dock.hidden=true;
 var w=el('section','lfos-lock');w.setAttribute('aria-label','Écran de verrouillage');
 var dh=el('p','lfos-date','');dh.tabIndex=-1;dh.setAttribute('aria-label','Écran de verrouillage');w.appendChild(dh);w.appendChild(el('p','lfos-clock',''));
 var n=el('div','lfos-notif');n.innerHTML='<b>🎁 Événement du jour</b><br>';
 n.appendChild(document.createTextNode(eventText()));w.appendChild(n);
 var b=el('button','lfos-unlock','👑 Déverrouiller');
 b.setAttribute('aria-label','Déverrouiller, ouvrir le bureau de Légendes Fortuna OS');
 b.addEventListener('click',function(){showDesk();say('Bureau déverrouillé. Huit applications.')});
 w.appendChild(b);screen.appendChild(w);tick();dh.focus();}
function showDesk(){screen.innerHTML='';dock.hidden=false;
 var w=el('main','lfos-desk');w.setAttribute('aria-label','Bureau');
 var wid=el('section','lfos-widget');wid.setAttribute('aria-label','Widgets');
 wid.innerHTML='<b>🎁 Événement du jour</b><br>';wid.appendChild(document.createTextNode(eventText()));
 wid.appendChild(el('br'));var s=el('span');s.innerHTML='<b>Soldes</b> ';s.appendChild(document.createTextNode(balances()));
 wid.appendChild(s);w.appendChild(wid);
 var g=el('div','lfos-grid');g.setAttribute('role','group');g.setAttribute('aria-label','Applications');
 APPS.forEach(function(a){var b=el('button','lfos-app');
  b.setAttribute('aria-label','Ouvrir '+a[2]+'. '+a[3]);
  var i=el('span','lfos-ico',a[1]);i.style.setProperty('--c',a[4]);i.setAttribute('aria-hidden','true');
  var n=el('span','lfos-name',a[2]);n.setAttribute('aria-hidden','true');
  b.appendChild(i);b.appendChild(n);
  b.dataset.app=a[0];b.addEventListener('click',function(){lastApp=a[0];openApp(a)});g.appendChild(b)});
 w.appendChild(g);screen.appendChild(w);tick();
 var f=(lastApp&&g.querySelector('[data-app="'+lastApp+'"]'))||g.querySelector('button');if(f)f.focus();}
function winTitle(t){var w=el('section','lfos-win');w.appendChild(el('h2','',t));return w}
function row(label,small,fn){var b=el('button','lfos-row',label);
 if(small)b.appendChild(el('small','',small));
 b.setAttribute('aria-label',label+(small?'. '+small:''));
 b.addEventListener('click',fn);return b}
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
 w.appendChild(row('🔔 Notifications','Rappels 12 h 30 et 19 h 50, réglés dans le Profil',function(){openProfil(false)}));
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
 if(!ok){root.hidden=false;showDesk();say('Le Profil n’a pas pu s’ouvrir, retour au bureau');return}
 root.hidden=true;
 if(toSettings){setTimeout(function(){var v=document.getElementById('lfVersion');
   if(v){v.tabIndex=-1;v.scrollIntoView({block:'center'});v.focus()}},350)}
 else{var back=document.getElementById('lfProfileBack');if(back)back.focus()}}
function openApp(a){
 if(a[0]==='radio')return showRadio();
 if(a[0]==='evenement')return showEvent();
 if(a[0]==='profil')return openProfil(false);
 if(a[0]==='reglages')return openProfil(true);
 var ok=false;try{if(window.openGame){openGame(a[0],a[2]);
   ok=!document.getElementById('player').hidden}}catch(e){}
 if(ok){root.hidden=true}
 else{root.hidden=false;showDesk();say(a[2]+' n’a pas pu s’ouvrir, retour au bureau')}}
/* Synchronisation sans fantôme : jeu ou profil ouvert = OS caché ;
   retour accueil existant = bureau OS, ancien accueil gardé caché. */
function sync(){if(sessionStorage.getItem('lfos_off')==='1'){root.hidden=true;return}
 var player=document.getElementById('player'),profil=document.getElementById('profil'),
     home=document.getElementById('home');
 var appOpen=(player&&!player.hidden)||(profil&&!profil.hidden);
 if(appOpen){if(!root.hidden)root.hidden=true}
 else{if(home&&!home.hidden)home.hidden=true;if(root.hidden){root.hidden=false;showDesk();tick()}}}
['player','profil','home'].forEach(function(id){var e=document.getElementById(id);
 if(e)new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['hidden']})});
window.__lfos={ready:true,apps:APPS.length,showDesk:showDesk,showLock:showLock};
if(sessionStorage.getItem('lfos_off')==='1'){showOldHome()}
else{var h=document.getElementById('home');if(h&&!h.hidden)h.hidden=true;showLock()}
})();
