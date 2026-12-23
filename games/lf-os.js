/* Légendes Fortuna OS — coque système par-dessus l'accueil existant.
   Ne touche ni sauvegardes, ni caisse, ni jeux : il appelle openGame(),
   le Profil et LFRadio déjà en place. Ancien accueil intact dessous,
   accessible via Centre de contrôle → « Ancien accueil », ou ?os=ancien. */
(function(){
'use strict';
if(/[?&]os=ancien/.test(location.search))return;
var LFOS_BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/lf-os\.js(?:\?.*)?$/,''):'games/';
var APPS=[
 ['street','🏎️','Street Racing','Course néon, 17 circuits','#ff2e88'],
 ['perso','🎨','Personnalisation','Voitures, couleurs, jantes, ailerons, néons, plaque, tuning','#ff2bd6'],
 ['championnat','🏆','Championnat','Rivaux, classement, saison, trophées','#ffd94d'],
 ['flammes','🔥','La Guerre des Flammes','Audio spatial, 26 armes','#ff7a1a'],
 ['casino','🎰','FORTUNA','Casino isolé, 38 jeux, 3 000 jetons gratuits par jour','#ffd94d'],
 ['anneau','💍','L’Anneau Noir','Aventure audio, 10 chapitres','#8b5cf6'],
 ['radio','📻','Radio de l’Empire','Empire FM, Station Drill, Marcel','#22d3ee'],
 ['profil','👑','Profil du souverain','Bonus, trophées, statistiques','#f5c542'],
 ['reglages','⚙️','Réglages','Notifications, code d’accès, version','#9ca3af'],
 ['evenement','🎁','Événement du jour','Récompense du jour à réclamer','#34d399'],
 ['trophees','🏆','Trophées','Vitrine de l’empire, gagnés et verrouillés','#ffd94d'],
 ['cadeaux','🎁','Cadeaux','Grille de 9 cadeaux, packs de rareté, niveaux','#ff2bd6'],
 ['inventaire','🎒','Inventaire','Cristaux, voitures, armes, chapitres','#f59e0b'],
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

'.lfos-garage{margin:0 0 10px}'+
'.lfos-stage{position:relative;height:330px;border-radius:28px;overflow:hidden;border:1px solid #ffffff3d;background:radial-gradient(90% 80% at 50% 8%,#4c1d95 0%,#1b0b36 48%,#07030f 100%);box-shadow:0 22px 55px #000b,inset 0 1px 0 #fff5}'+
'.lfos-stagecv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}'+
'.lfos-stagebadge{position:absolute;top:14px;left:14px;padding:7px 12px;border-radius:999px;background:#ffd94d;color:#1c0b3d;font-size:13px;font-weight:1000;letter-spacing:.08em;box-shadow:0 8px 24px #0008}'+
'.lfos-stagename{position:absolute;left:16px;right:16px;bottom:14px;display:flex;flex-direction:column;gap:2px;text-shadow:0 3px 14px #000;pointer-events:none}'+
'.lfos-stagename strong{font-size:25px;line-height:1.05}.lfos-stagename span{color:#e9e2ff;font-size:15px;font-weight:700}'+
'.lfos-stagefail{position:absolute;inset:auto 16px 64px;text-align:center;color:#fff;font-weight:800}'+
'.lfos-stagebar,.lfos-applybtns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}'+
'.lfos-opt{display:flex;align-items:center;gap:11px;width:100%;min-height:64px;text-align:left;padding:13px 14px;border-radius:18px;border:1px solid #ffffff33;background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.045));color:#fff;font:inherit;cursor:pointer;box-sizing:border-box;box-shadow:0 10px 26px #0006;transition:transform .2s cubic-bezier(.34,1.8,.64,1),border-color .2s,background .2s}'+
'.lfos-opt:active{transform:scale(.97)}.lfos-opt strong{display:block;font-size:16px;line-height:1.25}'+
'.lfos-opt small{display:block;color:#cfc6ea;font-size:13px;line-height:1.35;margin-top:3px}'+
'.lfos-sel{border-color:#ffd94d;background:linear-gradient(160deg,rgba(255,217,77,.24),rgba(255,43,214,.13));box-shadow:0 0 0 1px #ffd94d66,0 14px 34px #0008}'+
'.lfos-check{margin-left:auto;width:30px;height:30px;flex:0 0 30px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#ffd94d;color:#1c0b3d;font-weight:1000}'+
'.lfos-swatch{width:38px;height:38px;flex:0 0 38px;border-radius:50%;border:2px solid #ffffff88;box-shadow:inset 0 4px 10px #fff7,0 8px 18px #0008}'+
'.lfos-opttx{min-width:0}.lfos-delta{color:#7cfc00;font-weight:900}'+
'.lfos-apply{position:relative;margin:0 0 12px;padding:14px;border-radius:22px;border:1px solid #ffd94d66;background:rgba(24,10,48,.92);backdrop-filter:blur(16px);box-shadow:0 18px 44px #000a}'+
'.lfos-apply>div:first-child{display:flex;flex-direction:column;gap:3px}.lfos-apply strong{font-size:17px}.lfos-apply span{color:#ffe9a8;font-weight:800}'+
'.lfos-applybtns{margin:11px 0 0}.lfos-changes{margin:11px 0 0;padding-left:20px;color:#e9e2ff;line-height:1.45;font-size:14px}'+
'.lfos-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 12px;scrollbar-width:none}.lfos-tabs::-webkit-scrollbar{display:none}'+
'.lfos-tabs .lfos-opt{width:auto;flex:0 0 auto;min-height:58px;border-radius:999px;padding:10px 16px}.lfos-tabs .lfos-opt small{display:none}.lfos-tabs .lfos-check{width:24px;height:24px;flex-basis:24px}'+
'.lfos-pbody{padding-bottom:4px}.lfos-phead{font-size:21px;margin:22px 0 6px}.lfos-psmall{color:#cfc6ea;line-height:1.45;margin:0 0 12px}'+
'.lfos-optgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lfos-optgrid4{grid-template-columns:repeat(4,1fr)}'+
'.lfos-optgrid4 .lfos-opt{padding:11px 8px}.lfos-optgrid4 strong{font-size:14px}.lfos-optgrid4 small{font-size:11px}'+
'.lfos-platelab{display:block;font-size:17px;font-weight:800;margin:0 0 10px}'+
'.lfos-plate{display:block;width:100%;min-height:64px;margin-top:8px;padding:14px;border-radius:16px;border:2px solid #ffffff44;background:#f8fafc;color:#111827;font-size:22px;font-weight:1000;letter-spacing:2px;text-transform:uppercase;text-align:center;box-sizing:border-box}'+
'.lfos-engstatus{padding:14px 16px;border-radius:18px;background:rgba(255,217,77,.12);border:1px solid #ffd94d55;line-height:1.45;font-weight:700}'+
'@media (max-width:430px){.lfos-stage{height:300px}.lfos-opt{padding:12px 11px}.lfos-opt strong{font-size:15px}.lfos-stagebar,.lfos-applybtns{grid-template-columns:1fr 1fr}.lfos-optgrid4{grid-template-columns:1fr 1fr}}'+
'.lfos-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
document.head.appendChild(css);
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function num(v){return Number(v||0).toLocaleString('fr-FR')}
function balances(){var c=0,g=0;
 try{c=(JSON.parse(localStorage.getItem('f1save')||'{}')||{}).c||0}catch(e){}
 try{g=(JSON.parse(localStorage.getItem('lf_recompenses_v1')||'{}')||{}).freeGrids||0}catch(e){}
 return '💎 '+num(c)+' · 🎁 '+num(g)}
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
  var m=bal.match(/([\d\s\u202f]+) · 🎁 ([\d\s\u202f]+)/);
  barBal.setAttribute('aria-label',m?('Soldes : '+m[1].trim()+' cristaux principaux, '+m[2].trim()+' grilles gratuites. Casino isolé, jetons non affichés ici'):'Soldes');}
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
function showLock(){stopPersoEngine(false);screen.innerHTML='';dock.hidden=true;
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
function showDesk(pop){stopPersoEngine(false);screen.innerHTML='';dock.hidden=false;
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
 if(window.LFRecompenses)LFRecompenses.renderTrophies(w,{say:say,refresh:function(){showTrophees()}});
 else card(w,'Vitrine en chargement, reviens dans un instant.');
 w.appendChild(row('🎁 Cadeaux et packs','Grille de 9 cadeaux, packs de rareté',function(){openApp(appById('cadeaux'))}));
 backRow(w);finishWin(w)}
function showCadeaux(){if(window.LFRecompenses){
  LFRecompenses.show(screen,{say:say,refresh:function(){showCadeaux()},
   back:function(){showDesk()},openStreet:function(){openApp(appById('street'))}});lastApp='cadeaux';tick();return}
 screen.innerHTML='';var w=winTitle('🎁 Cadeaux');
 card(w,'Module cadeaux en chargement, reviens dans un instant.');backRow(w);finishWin(w)}
var CARS='Vortex GT-Ra|Aurora S9|Kobra Venin|Zephyr Aile|Onyx Foudre|Soleil V12|Volt Citadine|Volt Familiale X|Flèche F1 Azur|Flèche F1 Rouge|Flèche F1 Nuit|Puma RS Violet|Lynx Sport|Sakura Turbo|Ronin Drift|Kaiju GT|Bison V8|Mustangue Libre|Tonnerre Hemi-X|Comète Huayra-X|Phantom P1-X|Éclair Nevera-X|Horizon Bleu|Aventis Soleil|GT Le Mans-X|Spectre Néon S15-X (secrète)|Spectre Impérial X'.split('|');
var CHAPS=['L’appartement','Le bar Le Phare','Les égouts','L’immeuble abandonné','Le marché noir','La fonderie','L’hôpital abandonné','Le toit','La galerie du Collectionneur','L’Anneau Noir'];
function ownedCars(sr){var out,rec=rd('lf_recompenses_v1',{});
 if(Array.isArray(sr.o))out=sr.o.filter(function(v,i,a){return a.indexOf(v)===i&&v>=0&&(v<26||(v===26&&rec.exclusiveCar))});
 else if(sr.o&&typeof sr.o==='object')out=Object.keys(sr.o).map(Number).filter(function(v){return v>=0&&(v<26||(v===26&&rec.exclusiveCar))});
 else out=[];
 if(rec&&rec.exclusiveCar&&out.indexOf(26)<0)out.push(26);
 return out.sort(function(a,b){return a-b})}
function showInventaire(){screen.innerHTML='';var w=winTitle('🎒 Inventaire du souverain');
 var sr=rd('f1save',{}),rec=rd('lf_recompenses_v1',{}),
     echo=rd('echo_pr',{}),an=rd('anneau_save',{}),av=avatar();
 var cars=ownedCars(sr);
 card(w,'💎 <b>'+num(sr.c||0)+' cristaux principaux</b><br>🎁 <b>'+
  num(rec.freeGrids||0)+' grilles gratuites</b> · packs offerts : rare '+
  num((rec.packCredits||{}).rare||0)+', légendaire '+num((rec.packCredits||{}).legendaire||0)+
  '<br>🎰 Casino isolé : aucun jeton ici, aucun transfert possible<br>🏆 '+
  num(localStorage.getItem('sr_champ_pts')||0)+' points de championnat');
 card(w,'🏎️ <b>'+cars.length+' voitures possédées</b>'+(cars.length?
  '<br>'+cars.map(function(i){return escT(CARS[i]||('Voiture '+(i+1)))}).join(', '):
  '<br>Ta première voiture t’attend en concession.'));
 card(w,'🔥 <b>Arsenal des Flammes : 26 armes fictives</b> au Champ de tir'+
  (av?'<br>Grade actuel : '+escT(av.jeux.flammes.grade)+' ('+num(av.jeux.flammes.xp)+' XP)':''));
 var done=av?av.jeux.anneau.chapitresTermines:0;
 card(w,'💍 <b>L’Anneau Noir : '+done+' chapitres terminés sur 10</b>'+
  (done?'<br>'+CHAPS.slice(0,done).map(function(c,i){return (i+1)+'. '+escT(c)}).join('<br>'):
  '<br>Chapitre 1, L’appartement, t’attend.'));
 card(w,'🎁 <b>Récompenses de l’empire</b><br>'+
  num(rec.gridsPlayed||0)+' grilles jouées · '+num(rec.packsOpened||0)+' packs ouverts'+
  (rec.exclusiveCar?'<br>🏎️ Voiture exclusive Spectre Impérial X gagnée, pilotable dans Street Racing.':''));
 backRow(w);finishWin(w)}
function showStats(){screen.innerHTML='';var w=winTitle('📊 Statistiques du souverain');
 var av=avatar(),sr=rd('f1save',{}),ex=rd('sr_extra',{}),st=ex.stats||{},
     mort=rd('lf_mort_save',{}),rec=rd('lf_recompenses_v1',{}),fst=rd('echo_st',{}),
     fins=rd('echo_fins',[]),an=rd('anneau_save',{});
 if(av)card(w,'👑 <b>Niveau d’empire '+av.niveau+'</b>, '+escT(av.rang)+'<br>'+
  num(av.score)+' points · '+av.mondesJoues+' mondes explorés sur 4');
 card(w,'🏎️ <b>Street Racing</b><br>'+num(sr.c||0)+' cristaux · '+
  ownedCars(sr).length+' voitures · '+num(localStorage.getItem('sr_champ_pts')||0)+
  ' points de championnat<br>Meilleure course : '+num(st.bestRun||0)+' m · meilleur combo : '+
  num(st.bestCombo||0)+'<br>Cristaux gagnés en course : '+num(st.crys||0)+' · drifts : '+
  num(st.drifts||0)+' · courses sans dégât : '+num(st.clean||0));
 card(w,'☠️ <b>Course de la Mort</b><br>'+num(mort.runs||0)+' courses · '+
  num(mort.near||0)+' frôlements · meilleur encaissement '+num(mort.best||0)+
  ' cristaux<br>🎁 '+num(rec.gridsPlayed||0)+' grilles · '+num(rec.packsOpened||0)+
  ' packs · '+num(rec.freeGrids||0)+' grilles gratuites en réserve'+
  '<br>🎰 Casino FORTUNA totalement isolé : statistiques internes au casino, aucun lien avec l’empire.');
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
  ['☠️','Frôlements de la Mort',250,'cristaux'],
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
 var rep=u.rep||{},names={marcel:'👑 Marcel',lina:'💍 Lina',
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
 if(['#7cfc00','#00e5ff','#ff2bd6','#ffd94d','#9d4dff','#f8fafc'].indexOf(c.neon)<0)c.neon='#7cfc00';
 if(['origine','#c51218','#1f4fd8','#7c3aed','#ff2bd6','#16a34a','#f07d12','#f4d10f','#eef1f4','#15151c'].indexOf(c.peinture)<0)c.peinture='origine';
 if(!ex.moteur||typeof ex.moteur!=='object')ex.moteur={};
 ['cames','cylindres','echappement','turbo','rupteur'].forEach(function(k){
  ex.moteur[k]=Math.max(0,Math.min(2,Math.floor(+ex.moteur[k]||0)))});
 ex.dmg=Math.max(0,Math.min(100,Math.floor(+ex.dmg||0)));
 if(['Néon','Or','Glace','Feu'].indexOf(ex.style)<0)ex.style='Néon';
 return ex}
function srWrite(sr,ex){try{localStorage.setItem('f1save',JSON.stringify(sr));
 localStorage.setItem('sr_extra',JSON.stringify(ex))}catch(e){}tick()}
var NEONS=[['#7cfc00','vert néon'],['#00e5ff','cyan'],['#ff2bd6','rose'],['#ffd94d','doré'],['#9d4dff','violet impérial exclusif'],['#f8fafc','blanc glacier exclusif']];
var JANTES=['Jantes d’origine','Jantes sport','Jantes course'];
var TUNE=[['Moteur','+8 km/h par niveau'],['Accélération','départ plus vif par niveau'],
 ['Adhérence','direction plus stable par niveau'],['Aérodynamique','+5 km/h et direction plus stable par niveau']];
/* ----- Personnalisation premium + atelier moteur -----
   Aperçu avant/après : rien n'est écrit ni payé avant « Appliquer ».
   Sauvegardes Street prudentes, casino jamais touché. */
var PAINTS=[['origine','Couleur d’origine',0],['#c51218','Rouge course',80],
 ['#1f4fd8','Bleu électrique',80],['#7c3aed','Violet impérial',80],
 ['#ff2bd6','Rose néon',80],['#16a34a','Vert venin',80],
 ['#f07d12','Orange soleil',80],['#f4d10f','Jaune éclair',80],
 ['#eef1f4','Blanc glacier',80],['#15151c','Noir nuit',80]];
var PAINT0=['#1e8b40','#4bd30d','#ce1e27','#f4d10f','#8d0d10','#083469','#481e25','#841a25','#353535','#4a2326','#6a3639','#531682','#c51218','#c7956e','#480910','#7c161d','#3d3d3d','#3f3f3f','#d16065','#604b3e','#480e14','#47292b','#1f4fd8','#f07d12','#eef1f4','#00ffcc','#12002e'];
var CAR_ACCENT=['#00e5ff','#ff2bd6','#7cfc00','#ffd94d','#9c6bff','#ff7a1f','#b3ecff','#ffffff','#00b0ff','#ff1744','#263238','#b388ff','#69f0ae','#ff80ab','#40c4ff','#76ff03','#ff6d00','#d50000','#ffd600','#cfd8dc','#82b1ff','#00e5ff','#1f4fd8','#f07d12','#eef1f4','#00ffcc','#ffd94d'];
var CAR_TYPE=['gt','supercar','hyper','supercar','gt','supercar','truck','suv','f1','f1','f1','gt','coupe','coupe','coupe','coupe','muscle','muscle','coupe','hyper','hyper','hyper','coupe','hyper','hyper','hyper','hyper'];
var CAR_SPD=[320,345,450,340,330,395,270,285,430,440,460,335,310,320,300,330,310,300,320,385,375,390,335,400,380,478,512];
var CAR_ACC=[1,1.2,.7,1.1,1.2,1.1,1.7,1.5,1.3,1.25,1.35,1.2,1.4,1.25,1.35,1.6,1.3,1.45,1.4,1.8,1.45,1.35,1.2,1.45,1.4,1.5,1.55];
var CAR_GRIP=[.35,.45,.25,.38,.55,.42,.22,.30,.50,.48,.46,.55,.50,.48,.58,.52,.36,.30,.54,.44,.46,.54,.52,.50,.50,.60,.62];
var ENGINE_PARTS=[
 ['cames','⚙️ Arbres à cames','Ralenti, caractère et reprise',[
  ['Origine','Souple et discret',0],['Sport','Ralenti plus bas, reprise plus franche',220],
  ['Course','Caractère agressif, haut du compte-tours plus vivant',520]]],
 ['cylindres','🧱 Cylindres et admission','Compression, couple et charge moteur',[
  ['Origine','Réglage de série',0],['Forgés','Plus de couple, moteur plus plein',260],
  ['Haute compression','Réponse très franche, charge maximale',620]]],
 ['echappement','🔊 Échappement','Filtre et présence du vrai enregistrement',[
  ['Origine','Son feutré',0],['Sport','Plus clair et plus présent',160],
  ['Ligne libre','Très ouvert, aigus libérés, aucun son fabriqué',380]]],
 ['turbo','🌀 Turbo','Pression et performances, sans faux flutter',[
  ['Sans turbo','Moteur atmosphérique',0],['Petit turbo','Reprise forte, adhérence légèrement plus délicate',420],
  ['Gros turbo','Poussée maximale, adhérence à surveiller',950]]],
 ['rupteur','🚦 Rupteur','Limite de régime réelle du test et de la course',[
  ['6 500 tours','Limite d’origine',0],['7 200 tours','Plus d’allonge',140],
  ['7 800 tours','Allonge maximale',320]]]];
var persoBase=null,persoDraft=null,persoTab='garage',persoCompare='apres';
var persoSpin=true,persoAngle=-.55,perso3d=null,persoCanvas=null;
var persoAudio=null,persoEngineTimer=null,persoEngineUntil=0;
function cloneState(x){return JSON.parse(JSON.stringify(x))}
function paintName(v){for(var i=0;i<PAINTS.length;i++)if(PAINTS[i][0]===v)return PAINTS[i][1];return 'Couleur d’origine'}
function paintColor(st){return st.peinture==='origine'?PAINT0[st.car]:st.peinture}
function engineName(key,lvl){for(var i=0;i<ENGINE_PARTS.length;i++)
 if(ENGINE_PARTS[i][0]===key)return ENGINE_PARTS[i][3][lvl][0];return ''}
function persoSnapshot(sr,ex,sel){return{car:sel,peinture:ex.custom.peinture,
 neon:ex.custom.neon,style:ex.style,jantes:ex.custom.jantes,
 aileron:ex.custom.aileron,plaque:ex.custom.plaque,tune:ex.tune.slice(),
 moteur:cloneState(ex.moteur),repair:false,dmg:ex.dmg}}
function persoInit(sr,ex,cars){var sel=Math.floor(+localStorage.getItem('f1mode')||0);
 if(cars.indexOf(sel)<0)sel=cars[0]||0;
 if(!persoBase||!persoDraft||cars.indexOf(persoDraft.car)<0){
  persoBase=persoSnapshot(sr,ex,sel);persoDraft=cloneState(persoBase);persoCompare='apres'}}
function persoStats(st){var m=st.moteur,elec=[6,7,21].indexOf(st.car)>=0;
 var ms=elec?0:[0,4,9][m.cames]+[0,3,7][m.cylindres]+[0,2,5][m.echappement]+[0,6,13][m.turbo]+[0,2,5][m.rupteur];
 var ma=elec?1:(1+[0,.035,.075][m.cames])*(1+[0,.025,.055][m.cylindres])*(1+[0,.06,.13][m.turbo]);
 var mg=elec?1:1-[0,.012,.025][m.turbo];
 return{spd:CAR_SPD[st.car]+st.tune[0]*8+st.tune[3]*5+ms,
  acc:Math.round(CAR_ACC[st.car]*7)+st.tune[1]+(elec?0:m.cames+m.turbo),
  grip:Math.round(CAR_GRIP[st.car]*16)+st.tune[2],
  accPct:Math.round((Math.pow(1.13,st.tune[1])*ma-1)*100),
  gripPct:Math.round(((1+.09*st.tune[2])*(1+.04*st.tune[3])*mg-1)*100)}}
function persoCost(){var total=0,b=persoBase,d=persoDraft;
 if(d.peinture!==b.peinture&&d.peinture!=='origine')total+=80;
 for(var i=0;i<4;i++)for(var l=b.tune[i]+1;l<=d.tune[i];l++)total+=l*120;
 ENGINE_PARTS.forEach(function(p){var k=p[0];
  if(d.moteur[k]>b.moteur[k])total+=p[3][d.moteur[k]][2]-p[3][b.moteur[k]][2]});
 if(d.repair&&b.dmg>0)total+=b.dmg*2;return total}
function persoChanges(){var b=persoBase,d=persoDraft,out=[];
 if(d.car!==b.car)out.push('Voiture : '+CARS[b.car]+' → '+CARS[d.car]);
 if(d.peinture!==b.peinture)out.push('Peinture : '+paintName(b.peinture)+' → '+paintName(d.peinture));
 if(d.neon!==b.neon)out.push('Néons : '+neonName(b.neon)+' → '+neonName(d.neon));
 if(d.style!==b.style)out.push('Style : '+b.style+' → '+d.style);
 if(d.jantes!==b.jantes)out.push('Jantes : '+JANTES[b.jantes]+' → '+JANTES[d.jantes]);
 if(d.aileron!==b.aileron)out.push('Aileron : '+(b.aileron?'posé':'retiré')+' → '+(d.aileron?'posé':'retiré'));
 if(d.plaque!==b.plaque)out.push('Plaque : '+b.plaque+' → '+d.plaque);
 TUNE.forEach(function(t,i){if(d.tune[i]!==b.tune[i])
  out.push(t[0]+' : niveau '+b.tune[i]+' → '+d.tune[i])});
 ENGINE_PARTS.forEach(function(p){var k=p[0];if(d.moteur[k]!==b.moteur[k])
  out.push(p[1].replace(/^[^ ]+ /,'')+' : '+engineName(k,b.moteur[k])+' → '+engineName(k,d.moteur[k]))});
 if(d.repair&&b.dmg>0)out.push('Réparation : dégâts '+b.dmg+' % → 0 %');
 return out}
function neonName(v){for(var i=0;i<NEONS.length;i++)if(NEONS[i][0]===v)return NEONS[i][1];return v}
function pBtn(parent,key,label,small,selected,fn,swatch){
 var b=el('button','lfos-opt'+(selected?' lfos-sel':''));b.dataset.focus=key;
 b.setAttribute('aria-label',label+(selected?', choisi':'')+(small?'. '+small:''));
 if(swatch){var s=el('span','lfos-swatch');s.style.background=swatch;
  s.setAttribute('aria-hidden','true');b.appendChild(s)}
 var tx=el('span','lfos-opttx');tx.appendChild(el('strong','',label));
 if(small)tx.appendChild(el('small','',small));b.appendChild(tx);
 if(selected)b.appendChild(el('span','lfos-check','✓'));
 b.addEventListener('click',fn);parent.appendChild(b);return b}
function pHead(parent,t,small){var h=el('h3','lfos-phead',t);parent.appendChild(h);
 if(small)parent.appendChild(el('p','lfos-psmall',small));return h}
function loadScriptOnce(src){return new Promise(function(resolve,reject){
 var old=document.querySelector('script[data-lfos-src="'+src+'"]');
 if(old){if(old.dataset.done)resolve();else{old.addEventListener('load',resolve);
  old.addEventListener('error',reject)}return}
 var sc=document.createElement('script');sc.src=src;sc.dataset.lfosSrc=src;
 sc.onload=function(){sc.dataset.done='1';resolve()};sc.onerror=reject;
 document.head.appendChild(sc)})}
function stopPersoEngine(announce){if(persoEngineTimer){clearInterval(persoEngineTimer);
  persoEngineTimer=null}
 if(window.LFMoteurV8&&persoAudio)LFMoteurV8.drive(persoAudio,0,0,false,0);
 if(announce)say('Test moteur arrêté')}
function testPersoEngine(kind,status){
 stopPersoEngine(false);
 loadScriptOnce(LFOS_BASE+'lf-moteur-v8.js').then(function(){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error('audio');
  if(!persoAudio)persoAudio=new AC();
  if(persoAudio.state==='suspended')persoAudio.resume();
  LFMoteurV8.setTune(persoDraft.moteur);LFMoteurV8.init(persoAudio);
  var start=Date.now(),dur=kind==='montee'?5200:3600;persoEngineUntil=start+dur;
  var label=kind==='ralenti'?'Ralenti du vrai V8 HEMI':
   kind==='gaz'?'Coup de gaz du vrai V8 HEMI':'Montée en régime du vrai V8 HEMI';
  if(status)status.textContent='🔊 '+label+' · échantillon atelier à valider à ton oreille';
  say(label+'. Échantillon atelier, aucun faux turbo flutter.');
  persoEngineTimer=setInterval(function(){var t=(Date.now()-start)/dur;
   if(t>=1){stopPersoEngine(false);
    if(status)status.textContent='Test terminé. Ton oreille tranche avant intégration définitive du son.';
    say('Test moteur terminé');return}
   var speed=0,gaz=.18;
   if(kind==='gaz'){speed=t<.45?.03+t*.55:Math.max(.02,.28-(t-.45)*.45);gaz=t<.55?1:.25}
   if(kind==='montee'){speed=Math.min(1,t*1.08);gaz=1}
   LFMoteurV8.drive(persoAudio,speed,gaz,true,.82)},80);
 }).catch(function(){if(status)status.textContent=
   'Son indisponible pour le moment. Silence honnête, aucun son fabriqué.';
  say('Son moteur indisponible, silence honnête')})}
function persoStage(parent,st,sr){
 var stage=el('section','lfos-stage');
 stage.setAttribute('aria-label','Aperçu 3D '+(persoCompare==='avant'?'avant':'après')+
  ' de '+CARS[st.car]+', peinture '+paintName(st.peinture)+', néons '+neonName(st.neon));
 if(!persoCanvas){persoCanvas=el('canvas','lfos-stagecv');
  persoCanvas.setAttribute('aria-hidden','true')}
 stage.appendChild(persoCanvas);
 var badge=el('span','lfos-stagebadge',persoCompare==='avant'?'AVANT':'APRÈS');
 stage.appendChild(badge);
 var name=el('div','lfos-stagename');name.innerHTML='<strong>'+escT(CARS[st.car])+'</strong><span>'+
  escT(paintName(st.peinture))+' · plaque '+escT(st.plaque)+'</span>';stage.appendChild(name);
 parent.appendChild(stage);
 var bar=el('div','lfos-stagebar');
 pBtn(bar,'compare',persoCompare==='avant'?'👁️ Voir après':'👁️ Voir avant',
  'Comparer sans payer ni appliquer',false,function(){
   persoCompare=persoCompare==='avant'?'apres':'avant';
   say('Aperçu '+(persoCompare==='avant'?'avant':'après'));showPerso('compare')});
 pBtn(bar,'spin',persoSpin?'⏸️ Arrêter la rotation':'🔄 Tourner la voiture',
  'Glisse aussi ton doigt sur la voiture',false,function(){persoSpin=!persoSpin;
   say(persoSpin?'Rotation relancée':'Rotation arrêtée');showPerso('spin')});
 parent.appendChild(bar);
 requestAnimationFrame(function(){initPerso3d(st)});
}
function disposeGroup(g){if(!g)return;g.traverse(function(o){
 if(o.geometry)o.geometry.dispose();
 if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
  if(m.map)m.map.dispose();m.dispose()})}})}
function buildPersoCar(st){
 var T=window.THREE,g=new T.Group(),type=CAR_TYPE[st.car];
 var tall=type==='suv'||type==='truck',f1=type==='f1',muscle=type==='muscle';
 var W=tall?2.05:f1?1.72:1.95;
 function mat(c,r,m,e,ei){return new T.MeshStandardMaterial({color:new T.Color(c),
  roughness:r==null?.35:r,metalness:m==null?.55:m,
  emissive:new T.Color(e||'#000000'),emissiveIntensity:ei||0})}
 var paint=mat(paintColor(st),.24,.72),accent=mat(CAR_ACCENT[st.car],.3,.45,CAR_ACCENT[st.car],.65),
  glass=mat('#0a1626',.1,.9,'#123a5e',.35),dark=mat('#0b0c10',.72,.3),
  chrome=mat('#d7dee9',.18,.95),tire=mat('#08080a',.92,.05),
  neon=mat(st.neon,.25,.2,st.neon,2.2),tail=mat('#ff1744',.25,.2,'#ff1744',2),
  head=mat('#dff2ff',.15,.25,'#bfe6ff',2.4);
 function box(w,h,d,material,x,y,z,rz){var o=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  o.position.set(x,y,z);if(rz)o.rotation.z=rz;g.add(o);return o}
 function extrude(pts,width,material){var sh=new T.Shape();
  sh.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);
  sh.closePath();var geo=new T.ExtrudeGeometry(sh,{depth:width,bevelEnabled:true,
   bevelThickness:.07,bevelSize:.07,bevelSegments:3,steps:1});
  geo.translate(0,0,-width/2);var o=new T.Mesh(geo,material);g.add(o);return o}
 var deck=tall?1.08:f1?.62:muscle?.82:.78,nose=tall?.86:f1?.36:muscle?.68:.52;
 extrude([[-2.35,.28],[-2.38,deck-.08],[-1.72,deck],[-.35,deck+.04],
  [1.12,nose+.1],[2.08,nose],[2.38,nose-.17],[2.34,.28],[1.82,.18],[-1.86,.18]],W-.16,paint);
 var cabY=tall?1.42:f1?.8:1.1;
 extrude([[-1.22,deck-.02],[-.86,cabY],[.22,cabY],[.86,deck+.02]],W-.52,glass);
 box(1.05,.06,W-.62,paint,-.32,cabY+.015,0);
 box(2.9,.045,.13,accent,.25,deck+.035,.19);box(2.9,.045,.13,accent,.25,deck+.035,-.19);
 box(.16,.16,W-.34,dark,2.34,nose-.22,0);
 box(.1,.13,.42,head,2.43,nose-.08,W/2-.38);box(.1,.13,.42,head,2.43,nose-.08,-W/2+.38);
 box(.09,.14,W-.42,tail,-2.43,deck-.18,0);
 box(3.9,.08,.07,neon,0,.22,W/2+.015);box(3.9,.08,.07,neon,0,.22,-W/2-.015);
 if(st.moteur.turbo>0)box(.12,.34,W-.55,chrome,2.42,.38,0);
 var exR=.055+st.moteur.echappement*.025;
 [-.48,.48].forEach(function(z){var ex=new T.Mesh(
   new T.CylinderGeometry(exR,exR,.34,18),chrome);
  ex.rotation.z=Math.PI/2;ex.position.set(-2.48,.3,z);g.add(ex)});
 if(st.aileron){box(.42,.09,W+.18,dark,-2.18,deck+.48,0,-.08);
  box(.12,.48,.1,dark,-2.08,deck+.22,W/2-.22);
  box(.12,.48,.1,dark,-2.08,deck+.22,-W/2+.22);
  box(.44,.04,W+.2,neon,-2.18,deck+.54,0,-.08)}
 function wheel(x,z){var wg=new T.Group();wg.position.set(x,.43,z);
  var t=new T.Mesh(new T.CylinderGeometry(.43,.43,.3,36),tire);
  t.rotation.x=Math.PI/2;wg.add(t);
  var rimMat=st.jantes===1?mat('#ffd94d',.2,.9,'#ffd94d',.25):
   st.jantes===2?mat(st.neon,.2,.7,st.neon,.8):chrome;
  var rim=new T.Mesh(new T.CylinderGeometry(.27,.27,.32,28),dark);
  rim.rotation.x=Math.PI/2;wg.add(rim);
  var n=st.jantes===0?5:st.jantes===1?7:1;
  for(var i=0;i<n;i++){var sp=new T.Mesh(new T.BoxGeometry(.1,.52,.08),rimMat);
   sp.position.z=(z>0?1:-1)*.18;sp.rotation.z=i*Math.PI*2/n;wg.add(sp)}
  var hub=new T.Mesh(new T.CylinderGeometry(.09,.09,.36,18),accent);
  hub.rotation.x=Math.PI/2;wg.add(hub);g.add(wg)}
 wheel(1.48,W/2);wheel(1.48,-W/2);wheel(-1.48,W/2);wheel(-1.48,-W/2);
 var pc=document.createElement('canvas');pc.width=512;pc.height=128;
 var px=pc.getContext('2d');px.fillStyle='#f8fafc';px.fillRect(0,0,512,128);
 px.strokeStyle='#111827';px.lineWidth=10;px.strokeRect(8,8,496,112);
 px.fillStyle='#111827';px.font='900 58px system-ui';px.textAlign='center';
 px.textBaseline='middle';px.fillText(st.plaque,256,68);
 var plate=new T.Mesh(new T.PlaneGeometry(.86,.22),
  new T.MeshBasicMaterial({map:new T.CanvasTexture(pc)}));
 plate.position.set(-2.5,.48,0);plate.rotation.y=-Math.PI/2;g.add(plate);
 if(st.dmg>0&&!st.repair){for(var i=0;i<5;i++)
  box(.42,.018,.018,mat('#6b7280',.85,.15),-1.1+i*.5,.58+(i%2)*.16,W/2+.03,.45)}
 if(st.car===26){var gold=mat('#ffd94d',.16,.95,'#ffd94d',1),crysM=mat('#e8fbff',.08,.25,'#bfe6ff',1.1);
  box(.68,.08,2.45,gold,-2.2,deck+.72,0,-.08);
  [-1,1].forEach(function(sd){box(.36,.72,.09,dark,-2.1,deck+.34,sd*1.04);
   box(3.9,.07,.07,gold,0,.22,sd*(W/2+.05));box(1.05,.16,.42,gold,-1.3,.52,sd*(W/2+.08),sd*.22)});
  [[-1.05,-.72],[-1.05,.72],[.15,-.82],[.15,.82],[1.05,-.62],[1.05,.62]].forEach(function(q,k){
   var cr=new T.Mesh(new T.OctahedronGeometry(.19),k%2?crysM:gold);
   cr.scale.set(.72,1.65,.72);cr.position.set(q[0],.92,q[1]);cr.rotation.x=(q[1]>0?-1:1)*.28;g.add(cr)})}
 var glow=new T.Mesh(new T.PlaneGeometry(5.1,2.55),
  new T.MeshBasicMaterial({color:new T.Color(st.neon),transparent:true,opacity:.12,
   blending:T.AdditiveBlending,depthWrite:false}));
 glow.rotation.x=-Math.PI/2;glow.position.y=.035;g.add(glow);
 g.position.y=.02;return g}
function initPerso3d(st){
 function start(){if(!window.THREE||!persoCanvas||!document.contains(persoCanvas))return;
  var T=window.THREE;
  if(!perso3d||perso3d.canvas!==persoCanvas){
   var renderer;try{renderer=new T.WebGLRenderer({canvas:persoCanvas,alpha:true,
    antialias:true,powerPreference:'high-performance'})}catch(e){return}
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
   renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
   renderer.toneMappingExposure=1.12;
   var scene=new T.Scene();scene.fog=new T.Fog(0x07030f,9,18);
   var camera=new T.PerspectiveCamera(38,1,.1,50);
   camera.position.set(5.4,2.7,5.8);camera.lookAt(0,.55,0);
   scene.add(new T.HemisphereLight(0xd8ccff,0x12081f,1.15));
   var key=new T.DirectionalLight(0xffffff,1.7);key.position.set(4,7,3);scene.add(key);
   var rim=new T.PointLight(0xff2bd6,2.2,12);rim.position.set(-4,2.5,-3);scene.add(rim);
   var floor=new T.Mesh(new T.CircleGeometry(3.65,64),
    new T.MeshStandardMaterial({color:0x0b0618,roughness:.28,metalness:.65}));
   floor.rotation.x=-Math.PI/2;scene.add(floor);
   var ring=new T.Mesh(new T.TorusGeometry(3.45,.035,10,96),
    new T.MeshBasicMaterial({color:0xff2bd6}));
   ring.rotation.x=Math.PI/2;ring.position.y=.025;scene.add(ring);
   var grid=new T.PolarGridHelper(3.4,12,6,64,0x8b5cf6,0x24104a);
   grid.position.y=.018;grid.material.transparent=true;grid.material.opacity=.42;scene.add(grid);
   for(var i=0;i<9;i++){var a=i/9*Math.PI*2;
    var pil=new T.Mesh(new T.BoxGeometry(.04,1.65,.04),
     new T.MeshBasicMaterial({color:i%2?0x00e5ff:0xff2bd6,transparent:true,opacity:.2}));
    pil.position.set(Math.cos(a)*6.3,.83,Math.sin(a)*6.3);scene.add(pil)}
   var holder=new T.Group();scene.add(holder);
   perso3d={canvas:persoCanvas,renderer:renderer,scene:scene,camera:camera,
    holder:holder,ring:ring,rim:rim,raf:0,last:0,key:'',w:0,h:0};
   var dragX=null;
   persoCanvas.addEventListener('pointerdown',function(e){dragX=e.clientX;
    persoCanvas.setPointerCapture(e.pointerId)});
   persoCanvas.addEventListener('pointermove',function(e){if(dragX==null)return;
    persoAngle+=(e.clientX-dragX)*.012;dragX=e.clientX});
   persoCanvas.addEventListener('pointerup',function(){dragX=null});
   persoCanvas.addEventListener('pointercancel',function(){dragX=null});
  }
  var key=JSON.stringify(st);
  if(perso3d.key!==key){perso3d.key=key;
   while(perso3d.holder.children.length){var old=perso3d.holder.children[0];
    perso3d.holder.remove(old);disposeGroup(old)}
   perso3d.holder.add(buildPersoCar(st));
   perso3d.ring.material.color.set(st.neon);perso3d.rim.color.set(st.neon)}
  if(perso3d.raf)return;
  function frame(t){perso3d.raf=0;
   if(!document.contains(persoCanvas)||root.hidden)return;
   var w=persoCanvas.clientWidth,h=persoCanvas.clientHeight;
   if(w&&h&&(w!==perso3d.w||h!==perso3d.h)){perso3d.w=w;perso3d.h=h;
    perso3d.renderer.setSize(w,h,false);perso3d.camera.aspect=w/h;
    perso3d.camera.updateProjectionMatrix()}
   var dt=perso3d.last?Math.min(.05,(t-perso3d.last)/1000):0;perso3d.last=t;
   if(persoSpin&&!RM)persoAngle+=dt*.55;
   perso3d.holder.rotation.y=persoAngle;
   perso3d.holder.position.y=Math.sin(t*.0016)*.025;
   perso3d.renderer.render(perso3d.scene,perso3d.camera);
   perso3d.raf=requestAnimationFrame(frame)}
  perso3d.raf=requestAnimationFrame(frame)}
 if(window.THREE)start();
 else loadScriptOnce(LFOS_BASE+'three.min.js').then(start).catch(function(){
  var stage=persoCanvas&&persoCanvas.parentNode;
  if(stage&&!stage.querySelector('.lfos-stagefail'))
   stage.appendChild(el('p','lfos-stagefail','Aperçu 3D indisponible, réglages toujours utilisables.'))})}
function showPerso(focusKey){screen.innerHTML='';lastApp='perso';
 var w=winTitle('🎨 Personnalisation');
 var sr=srSave(),ex=srExtra(),cars=ownedCars(sr);persoInit(sr,ex,cars);
 var b=persoBase,d=persoDraft,shown=persoCompare==='avant'?b:d;
 var bs=persoStats(b),ds=persoStats(d),cost=persoCost(),changes=persoChanges();
 card(w,'💎 <b>'+num(sr.c)+' cristaux</b> · '+cars.length+' voitures possédées sur 27<br>'+
  'Aperçu avant/après : <b>rien n’est payé ni appliqué</b> avant ton bouton Appliquer.');
 persoStage(w,shown,sr);
 var sum=card(w,'<b>'+escT(CARS[d.car])+'</b> · '+ds.spd+' km/h'+
  (ds.spd!==bs.spd?' <span class="lfos-delta">('+(ds.spd>bs.spd?'+':'')+(ds.spd-bs.spd)+' km/h)</span>':'')+
  '<br>Accélération '+ds.acc+' ('+(ds.accPct>=0?'+':'')+ds.accPct+' %) · adhérence '+
  ds.grip+' ('+(ds.gripPct>=0?'+':'')+ds.gripPct+' %)<br>Dégâts : '+
  (d.repair?0:b.dmg)+' % · plaque '+escT(d.plaque),
  'Résumé après aperçu : '+CARS[d.car]+', '+ds.spd+' kilomètres-heure, accélération '+
  ds.acc+', adhérence '+ds.grip+', dégâts '+(d.repair?0:b.dmg)+' pour cent');
 var apply=el('section','lfos-apply');
 apply.innerHTML='<div><strong>'+(changes.length?changes.length+' changement'+
  (changes.length>1?'s':'')+' en aperçu':'Aucun changement en aperçu')+'</strong><span>'+
  (cost?'Total à payer : 💎 '+num(cost)+' cristaux · restera 💎 '+num(sr.c-cost):
   'Total : gratuit')+'</span></div>';
 var ab=el('div','lfos-applybtns');
 pBtn(ab,'apply','✅ Appliquer',cost?num(cost)+' cristaux':'Gratuit',false,function(){
  if(!changes.length){say('Aucun changement à appliquer');return}
  if(sr.c<cost){shake(apply);say('Pas assez de cristaux. Il manque '+num(cost-sr.c)+' cristaux');return}
  sr.c-=cost;ex.custom.peinture=d.peinture;ex.custom.neon=d.neon;ex.style=d.style;
  ex.custom.jantes=d.jantes;ex.custom.aileron=d.aileron;ex.custom.plaque=d.plaque;
  ex.tune=d.tune.slice();ex.moteur=cloneState(d.moteur);if(d.repair)ex.dmg=0;
  try{if(d.car<26)localStorage.setItem('f1mode',String(d.car))}catch(e){}
  srWrite(sr,ex);persoBase=persoSnapshot(sr,ex,d.car);persoDraft=cloneState(persoBase);
  persoCompare='apres';say('Personnalisation appliquée. '+changes.join('. ')+
   '. Solde '+num(sr.c)+' cristaux');showPerso('apply')});
 pBtn(ab,'cancel','↩️ Annuler l’aperçu','Revenir à la voiture actuelle',false,function(){
  persoDraft=cloneState(persoBase);persoCompare='apres';
  say('Aperçu annulé, rien payé');showPerso('cancel')});
 apply.appendChild(ab);
 if(changes.length){var ul=el('ul','lfos-changes');
  changes.forEach(function(c){ul.appendChild(el('li','',c))});apply.appendChild(ul)}
 w.appendChild(apply);
 var tabs=el('div','lfos-tabs');tabs.setAttribute('role','group');
 tabs.setAttribute('aria-label','Sections de personnalisation');
 [['garage','🏎️ Garage'],['couleurs','🎨 Couleurs'],['roues','🛞 Roues'],
  ['tuning','🔧 Tuning'],['moteur','⚙️ Moteur']].forEach(function(t){
  pBtn(tabs,'tab-'+t[0],t[1],persoTab===t[0]?'Section affichée':'Afficher cette section',
   persoTab===t[0],function(){persoTab=t[0];say(t[1].replace(/^[^ ]+ /,''));
    showPerso('tab-'+t[0])})});
 w.appendChild(tabs);
 var body=el('section','lfos-pbody');w.appendChild(body);
 if(persoTab==='garage'){
  pHead(body,'Tes voitures','Choisis en aperçu, applique quand tu es sûr.');
  var grid=el('div','lfos-optgrid');body.appendChild(grid);
  cars.forEach(function(i){pBtn(grid,'car-'+i,'🏎️ '+CARS[i],
   CAR_SPD[i]+' km/h de base'+(i===b.car?' · voiture actuelle':''),
   d.car===i,function(){d.car=i;persoCompare='apres';
    say(CARS[i]+' en aperçu');showPerso('car-'+i)},PAINT0[i])});
  pHead(body,'Réparation','Les dégâts se voient sur l’aperçu avant réparation.');
  var rg=el('div','lfos-optgrid');body.appendChild(rg);
  pBtn(rg,'repair-no','🩹 Garder les dégâts',b.dmg+' % de dégâts · gratuit',
   !d.repair,function(){d.repair=false;showPerso('repair-no')});
  pBtn(rg,'repair-yes','🛠️ Réparer complètement',
   b.dmg?num(b.dmg*2)+' cristaux · dégâts remis à zéro':'Aucun dégât, déjà propre',
   d.repair,function(){d.repair=true;persoCompare='apres';
    say(b.dmg?'Réparation en aperçu, '+num(b.dmg*2)+' cristaux':'Voiture déjà propre');
    showPerso('repair-yes')});
  body.appendChild(row('🏎️ Concession Street Racing',
   changes.length?'Aperçu non appliqué gardé ici · acheter et admirer les voitures de concession en 3D':
   'Acheter et admirer les voitures de concession en 3D',function(){openApp(appById('street'))}));
 }
 if(persoTab==='couleurs'){
  pHead(body,'Peinture de carrosserie','Visible en aperçu, en concession, à l’accueil Street et en course. Retour à l’origine gratuit.');
  var pg=el('div','lfos-optgrid');body.appendChild(pg);
  PAINTS.forEach(function(p){pBtn(pg,'paint-'+p[0],p[1],
   p[2]?num(p[2])+' cristaux si tu appliques':'Gratuit',d.peinture===p[0],
   function(){d.peinture=p[0];persoCompare='apres';
    say('Peinture '+p[1]+' en aperçu');showPerso('paint-'+p[0])},
   p[0]==='origine'?PAINT0[d.car]:p[0])});
  pHead(body,'Néons sous la voiture','Gratuit, halo visible en 3D.');
  var ng=el('div','lfos-optgrid');body.appendChild(ng);
  var recNeons=(rd('lf_recompenses_v1',{}).neons||[]);
  NEONS.filter(function(n){return ['#9d4dff','#f8fafc'].indexOf(n[0])<0||recNeons.indexOf(n[0])>=0})
   .forEach(function(n){pBtn(ng,'neon-'+n[0],'💡 Néons '+n[1],'Gratuit',
   d.neon===n[0],function(){d.neon=n[0];persoCompare='apres';
    say('Néons '+n[1]+' en aperçu');showPerso('neon-'+n[0])},n[0])});
  pHead(body,'Style des circuits','Bordures et décors en course, gratuit.');
  var sg=el('div','lfos-optgrid');body.appendChild(sg);
  ['Néon','Or','Glace','Feu'].forEach(function(st){pBtn(sg,'style-'+st,'🎨 Style '+st,
   'Gratuit',d.style===st,function(){d.style=st;persoCompare='apres';
    say('Style '+st+' en aperçu');showPerso('style-'+st)})});
 }
 if(persoTab==='roues'){
  pHead(body,'Jantes','Trois modèles visibles sur la voiture 3D, gratuits.');
  var jg=el('div','lfos-optgrid');body.appendChild(jg);
  JANTES.forEach(function(j,i){pBtn(jg,'jantes-'+i,'🛞 '+j,'Gratuit',
   d.jantes===i,function(){d.jantes=i;persoCompare='apres';
    say(j+' en aperçu');showPerso('jantes-'+i)})});
  pHead(body,'Aileron','Posé ou retiré, gratuit.');
  var ag=el('div','lfos-optgrid');body.appendChild(ag);
  pBtn(ag,'aileron-1','🪽 Aileron posé','Gratuit',d.aileron===1,function(){
   d.aileron=1;persoCompare='apres';say('Aileron posé en aperçu');showPerso('aileron-1')});
  pBtn(ag,'aileron-0','🚗 Sans aileron','Gratuit',d.aileron===0,function(){
   d.aileron=0;persoCompare='apres';say('Aileron retiré en aperçu');showPerso('aileron-0')});
  pHead(body,'Plaque','10 caractères maximum, visible à l’arrière en 3D, gratuit.');
  var lab=el('label','lfos-platelab','Texte de la plaque');
  var inp=el('input','lfos-plate');inp.value=d.plaque;inp.maxLength=10;
  inp.setAttribute('aria-label','Texte de la plaque');
  inp.addEventListener('input',function(){d.plaque=String(inp.value||'').toUpperCase()
   .replace(/[^A-Z0-9 \-]/g,'').slice(0,10)||'FORTUNA'});
  lab.appendChild(inp);body.appendChild(lab);
  pBtn(body,'plate-see','👁️ Voir la plaque sur la voiture','Aperçu arrière en tournant la voiture',
   false,function(){persoCompare='apres';persoAngle=Math.PI-.55;
    say('Plaque '+d.plaque+' en aperçu');showPerso('plate-see')});
 }
 if(persoTab==='tuning'){
  pHead(body,'Tuning','Quatre axes, trois niveaux. Prix exact avant application, baisse gratuite sans remboursement.');
  TUNE.forEach(function(t,i){pHead(body,'🔧 '+t[0],t[1]+' · actuel niveau '+b.tune[i]+'/3');
   var tg=el('div','lfos-optgrid lfos-optgrid4');body.appendChild(tg);
   [0,1,2,3].forEach(function(lvl){var c=0;
    for(var l=b.tune[i]+1;l<=lvl;l++)c+=l*120;
    pBtn(tg,'tune-'+i+'-'+lvl,'Niveau '+lvl,
     lvl===b.tune[i]?'Actuel':c?num(c)+' cristaux à payer':'Baisse gratuite, aucun remboursement',
     d.tune[i]===lvl,function(){d.tune[i]=lvl;persoCompare='apres';
      say(t[0]+' niveau '+lvl+' en aperçu');showPerso('tune-'+i+'-'+lvl)})})});
 }
 if(persoTab==='moteur'){
  var elec=[6,7,21].indexOf(d.car)>=0;
  card(body,'🔊 <b>Atelier moteur honnête</b><br>Le test part du <b>vrai V8 HEMI</b> découpé en régimes. '+
   'Les pièces changent filtres, régime et charge. <b>Aucun faux turbo flutter, aucun son fabriqué.</b> '+
   'Échantillon à valider à ton oreille avant intégration définitive du son.');
  if(elec)card(body,'⚡ <b>'+escT(CARS[d.car])+' est électrique.</b><br>'+
   'Les pièces thermiques ci-dessous ne lui donnent ni performance ni son. Choisis une voiture thermique pour les appliquer.');
  ENGINE_PARTS.forEach(function(p){var k=p[0];
   pHead(body,p[1],p[2]+' · actuel : '+engineName(k,b.moteur[k]));
   var eg=el('div','lfos-optgrid');body.appendChild(eg);
   p[3].forEach(function(o,lvl){var c=lvl>b.moteur[k]?o[2]-p[3][b.moteur[k]][2]:0;
    pBtn(eg,'engine-'+k+'-'+lvl,o[0],
     o[1]+' · '+(lvl===b.moteur[k]?'actuel':c?num(c)+' cristaux à payer':
      'retour gratuit, aucun remboursement'),
     d.moteur[k]===lvl,function(){d.moteur[k]=lvl;persoCompare='apres';
      say(p[1].replace(/^[^ ]+ /,'')+' '+o[0]+' en aperçu');
      showPerso('engine-'+k+'-'+lvl)})})});
  pHead(body,'Test moteur immédiat','Avec les pièces en aperçu, avant de payer.');
  var status=el('p','lfos-engstatus','Prêt à tester le vrai V8 HEMI.');
  status.setAttribute('aria-live','polite');body.appendChild(status);
  var tg2=el('div','lfos-optgrid');body.appendChild(tg2);
  pBtn(tg2,'eng-idle','🔊 Ralenti','Vrai V8 HEMI, pièces en aperçu',false,
   function(){testPersoEngine('ralenti',status)});
  pBtn(tg2,'eng-gaz','🔥 Coup de gaz','Montée franche puis retombée',false,
   function(){testPersoEngine('gaz',status)});
  pBtn(tg2,'eng-montee','🚀 Montée en régime','Rapports et rupteur en aperçu',false,
   function(){testPersoEngine('montee',status)});
  pBtn(tg2,'eng-stop','⏹️ Arrêter le test','Couper le moteur tout de suite',false,
   function(){stopPersoEngine(true);status.textContent='Test arrêté.'});
 }
 w.appendChild(row('🏠 Retour au bureau',
  changes.length?'Aperçu non appliqué gardé dans Personnalisation':'Choisir une application',
  function(){stopPersoEngine(false);showDesk();
   if(changes.length)say('Retour au bureau. Aperçu Personnalisation gardé, rien appliqué')}));
 screen.appendChild(w);
 var f=focusKey?w.querySelector('[data-focus="'+focusKey+'"]'):null;
 if(f)f.focus();else{var h=w.querySelector('h2');h.tabIndex=-1;h.focus()}
}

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
function openApp(a){if(a[0]!=='perso')stopPersoEngine(false);
 if(a[0]==='perso'){lastApp='perso';return showPerso()}
 if(a[0]==='championnat')return showChampionnat();
 if(a[0]==='radio')return showRadio();
 if(a[0]==='evenement')return showEvent();
 if(a[0]==='trophees')return showTrophees();
 if(a[0]==='cadeaux')return showCadeaux();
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
/* Avant le gain, le nom/modèle exclusif n'apparaît nulle part, trophée Profil compris. */
try{if(typeof pfTrophies==='function'){var _pfTrophies=pfTrophies;
 window.pfTrophies=function(){var rec=rd('lf_recompenses_v1',{});
  return _pfTrophies().map(function(t){
   if(!rec.exclusiveCar&&/Spectre Impérial/.test(t[1]))
    return [t[0],'Trophée légendaire caché','Gagner la voiture exclusive dans les cadeaux, introuvable ailleurs',false,'pas encore gagnée'];
   return t})}}}catch(e){}
window.__lfos={ready:true,apps:APPS.length,showDesk:showDesk,showLock:showLock,
 anim:!RM,shake:shake,fly:fly,perso:function(){return{base:persoBase,draft:persoDraft,
 cost:persoBase?persoCost():0,changes:persoBase?persoChanges():[],tab:persoTab,
 compare:persoCompare,three:!!(perso3d&&perso3d.key),angle:persoAngle}}};
if(sessionStorage.getItem('lfos_off')==='1'){showOldHome()}
else{var h=document.getElementById('home');if(h&&!h.hidden)h.hidden=true;showLock()}
})();
