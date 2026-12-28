/* Légendes Fortuna OS — coque système par-dessus l'accueil existant.
   Ne touche ni sauvegardes, ni caisse, ni jeux : il appelle openGame(),
   le Profil et LFRadio déjà en place. Ancien accueil intact dessous,
   accessible via Centre de contrôle → « Ancien accueil », ou ?os=ancien. */
(function(){
'use strict';
if(/[?&]os=ancien/.test(location.search))return;
try{sessionStorage.removeItem('lfos_off')}catch(e){} /* ancien accueil jamais rouvert tout seul au chargement */
var oldHomeOpen=false;
var LFOS_BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/lf-os\.js(?:\?.*)?$/,''):'games/';
try{var _lfr=document.createElement('script');_lfr.src=LFOS_BASE+'lf-reglages.js?v=20261226v98';document.head.appendChild(_lfr);var _lfm=document.createElement('script');_lfm.src=LFOS_BASE+'lf-moteur-calcule.js?v=20261223v53';document.head.appendChild(_lfm)}catch(e){}
var APPS=[
 ['street','🏎️','Street Racing','Course néon, 17 circuits','#ff2e88'],
 ['perso','🎨','Personnalisation','Voitures, couleurs, jantes, ailerons, néons, plaque, tuning','#ff2bd6'],
 ['championnat','🏆','Championnat','Rivaux, classement, saison, trophées','#ffd94d'],
 ['flammes','🔥','La Guerre des Flammes','Audio spatial, 26 armes','#ff7a1a'],
 ['casino','🎰','FORTUNA','Casino isolé, 38 jeux, 500 jetons gratuits par jour','#ffd94d'],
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
 ['journal','📖','Journal','Tes exploits récents dans l’empire','#a78bfa'],
 ['guide','🧭','Guide','Cristaux, cadeaux, jetons, profils, boutique','#34d399']];
var css=document.createElement('style');css.textContent=
'#lfos{position:fixed;inset:0;z-index:200;background:radial-gradient(120% 90% at 50% 0%,#2a1150 0%,#12081f 55%,#07030f 100%);color:#fff;font-family:-apple-system,system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch}'+
'#lfos[hidden]{display:none}'+
'.lfos-bar{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 10px) 16px 8px;background:rgba(10,4,24,.72);backdrop-filter:blur(14px);font-size:15px;font-weight:700}'+
'.lfos-bal{color:#ffe9a8;font-weight:800;white-space:nowrap}'+
'.lfos-lock{min-height:calc(100dvh - 60px);display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px 20px calc(env(safe-area-inset-bottom) + 22px);box-sizing:border-box}'+
'.lfos-logo{position:relative;flex:1;width:min(94vw,430px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px 8px 8px;box-sizing:border-box;isolation:isolate}'+
'.lfos-logo:before{content:"";position:absolute;inset:8px 24px;border-radius:50%;background:radial-gradient(circle,#ffd94d42 0%,#ff2bd62b 38%,transparent 70%);filter:blur(12px);z-index:-2;animation:lfosLogoHalo 3.6s ease-in-out infinite}'+
'.lfos-logo:after{content:none}'+
'.lfos-logo-ring{position:relative;width:112px;height:112px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 28%,#fff7c2,#ffd94d 34%,#b45309 72%,#451a03);box-shadow:0 0 0 5px #ffd94d33,0 18px 45px #000b,inset 0 5px 14px #fff9,inset 0 -12px 24px #451a0388;animation:lfosLogoFloat 3.6s ease-in-out infinite}'+
'.lfos-logo-ring:before{content:"";position:absolute;inset:-13px;border-radius:50%;border:2px dashed #ffd94d99;animation:lfosLogoSpin 14s linear infinite}'+
'.lfos-logo-ring:after{content:"✦";position:absolute;right:-18px;top:2px;color:#fff;font-size:26px;text-shadow:0 0 14px #ffd94d;animation:lfosLogoSpark 1.8s ease-in-out infinite}'+
'.lfos-logo-crown{font-size:58px;line-height:1;filter:drop-shadow(0 7px 8px #0008)}'+
'.lfos-logo-name{position:relative;overflow:hidden;font-size:clamp(38px,11vw,58px);font-weight:1000;line-height:.98;letter-spacing:.035em;text-transform:uppercase;background:linear-gradient(100deg,#fff7c2 0%,#ffd94d 28%,#fff 47%,#ff2bd6 68%,#8b5cf6 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 24px #8b5cf677);animation:lfosLogoShine 4.8s ease-in-out infinite}'+
'.lfos-logo-name span{display:block}'+
'.lfos-logo-sub{margin-top:13px;color:#ffe9a8;font-size:13px;font-weight:1000;letter-spacing:.42em;text-transform:uppercase;text-indent:.42em}'+
'@keyframes lfosLogoHalo{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.06)}}'+
'@keyframes lfosLogoFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-7px) scale(1.025)}}'+
'@keyframes lfosLogoSpin{to{transform:rotate(360deg)}}'+
'@keyframes lfosLogoSpark{0%,100%{opacity:.35;transform:scale(.75) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(35deg)}}'+
'@keyframes lfosLogoShine{0%,100%{background-position:110% 0}50%{background-position:-10% 0}}'+
'.lfos-logo-stage{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;perspective:900px}'+
'.lfos-logo-halo{position:absolute;top:50%;left:50%;width:min(96vw,430px);height:min(96vw,430px);border-radius:50%;background:radial-gradient(circle,#e9d5ff55 0%,#a855f744 34%,#ff2bd622 55%,transparent 72%);filter:blur(16px);transform:translate(-50%,-54%);animation:lfosLockHalo 4.8s ease-in-out infinite}'+
'.lfos-logo-flames{position:absolute;top:50%;left:50%;width:min(88vw,392px);height:min(88vw,392px);border-radius:50%;background:conic-gradient(from 210deg,transparent 0 10%,#f9731633 16%,transparent 24% 42%,#a855f733 50%,transparent 58% 76%,#facc1533 83%,transparent 92%);filter:blur(20px);transform:translate(-50%,-54%);animation:lfosLockFlames 16s linear infinite}'+
'.lfos-logo-orbit{position:absolute;top:50%;left:50%;width:min(86vw,382px);height:min(86vw,382px);margin:calc(min(86vw,382px)/-2) 0 0 calc(min(86vw,382px)/-2);border-radius:50%;border:1px solid #ffd94d2e;box-shadow:inset 0 0 0 1px #a855f71f,0 0 34px #a855f722;animation:lfosOrbit 22s linear infinite;pointer-events:none}'+
'.lfos-logo-orbit i{position:absolute;width:13px;height:13px;border-radius:3px;transform:rotate(45deg);box-shadow:0 0 16px currentColor}'+
'.lfos-logo-orbit i:nth-child(1){top:-6px;left:50%;color:#c084fc;background:linear-gradient(135deg,#fff,#a855f7)}'+
'.lfos-logo-orbit i:nth-child(2){top:50%;right:-6px;color:#ffd94d;background:linear-gradient(135deg,#fff7c2,#f59e0b)}'+
'.lfos-logo-orbit i:nth-child(3){bottom:-6px;left:50%;color:#38bdf8;background:linear-gradient(135deg,#e0f2fe,#0284c7)}'+
'.lfos-logo-orbit i:nth-child(4){top:50%;left:-6px;color:#fb7185;background:linear-gradient(135deg,#ffe4e6,#e11d48)}'+
'.lfos-logo-spark{position:absolute;color:#fff;text-shadow:0 0 14px #ffd94d,0 0 26px #a855f7;animation:lfosSpark 3.4s ease-in-out infinite;pointer-events:none}'+
'.lfos-logo-spark.s1{top:6%;right:9%;font-size:24px}.lfos-logo-spark.s2{bottom:13%;left:7%;font-size:18px;animation-delay:1.1s}.lfos-logo-spark.s3{top:18%;left:5%;font-size:15px;animation-delay:2s}'+
'.lfos-logo-wrap{position:relative;overflow:hidden;border-radius:64px;transform-style:preserve-3d;animation:lfosLockZoom 1.35s cubic-bezier(.22,1,.36,1) both,lfosLogoFloat 5.2s ease-in-out 1.35s infinite}'+
'.lfos-logo-wrap:after{content:"";position:absolute;inset:-25% -70%;background:linear-gradient(105deg,transparent 43%,#ffffff70 50%,transparent 57%);transform:translateX(-75%);animation:lfosLockShine 5.6s ease-in-out infinite}'+
'.lfos-logo-img{display:block;width:min(76vw,330px);height:min(76vw,330px);border-radius:64px;object-fit:cover;box-shadow:0 0 0 2px #c084fc66,0 28px 70px #000d,0 0 64px #a855f788}'+
'.lfos-logo-shadow{width:min(58vw,250px);height:26px;margin-top:20px;border-radius:50%;background:radial-gradient(ellipse,#a855f766,transparent 70%);filter:blur(7px);animation:lfosShadow 5.2s ease-in-out 1.35s infinite}'+
'.lfos-logo-reflect{display:none}'+
'@keyframes lfosLockZoom{0%{transform:scale(.72) translateY(26px) rotateX(10deg);opacity:0}55%{opacity:1}78%{transform:scale(1.035) translateY(-4px) rotateX(-2deg)}100%{transform:scale(1) translateY(0) rotateX(0);opacity:1}}'+
'@keyframes lfosLogoFloat{0%,100%{transform:translateY(0) rotateX(1.5deg) rotateY(-2deg) scale(1)}50%{transform:translateY(-11px) rotateX(-1.5deg) rotateY(2deg) scale(1.018)}}'+
'@keyframes lfosLockHalo{0%,100%{opacity:.6;transform:translate(-50%,-54%) scale(.95)}50%{opacity:1;transform:translate(-50%,-54%) scale(1.07)}}'+
'@keyframes lfosLockFlames{from{transform:translate(-50%,-54%) rotate(0)}to{transform:translate(-50%,-54%) rotate(360deg)}}'+
'@keyframes lfosOrbit{from{transform:rotate(0)}to{transform:rotate(360deg)}}'+
'@keyframes lfosSpark{0%,100%{opacity:.25;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.18) rotate(28deg)}}'+
'@keyframes lfosShadow{0%,100%{transform:scaleX(1);opacity:.75}50%{transform:scaleX(.82);opacity:.45}}'+
'@keyframes lfosLockShine{0%,62%{transform:translateX(-75%)}88%,100%{transform:translateX(75%)}}'+
'.lfos-splash{position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(90% 70% at 50% 42%,#2a1150 0%,#12081f 55%,#07030f 100%);pointer-events:none;animation:lfosSplashOut .35s ease 1.15s both}'+
'.lfos-splash-halo{position:absolute;width:340px;height:340px;border-radius:50%;background:radial-gradient(circle,#c084fc66 0%,#ff2bd633 42%,transparent 70%);filter:blur(10px);animation:lfosSplashHalo 1.5s ease-in-out both}'+
'.lfos-splash-flames{position:absolute;width:300px;height:300px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 8%,#f9731655 12%,transparent 18% 30%,#a855f755 36%,transparent 44% 58%,#facc1555 64%,transparent 72% 84%,#ff2bd655 90%,transparent 96%);filter:blur(14px);animation:lfosSplashFlames 1.5s ease-in-out both}'+
'.lfos-splash-wrap{position:relative;overflow:hidden;border-radius:52px;animation:lfosSplashZoom 1.5s cubic-bezier(.22,1,.36,1) both}'+
'.lfos-splash-wrap img{display:block;width:min(62vw,250px);height:min(62vw,250px);object-fit:cover}'+
'.lfos-splash-wrap:after{content:"";position:absolute;inset:-20% -60%;background:linear-gradient(105deg,transparent 42%,#ffffff88 50%,transparent 58%);transform:translateX(-70%);animation:lfosSplashShine 1.1s ease .25s both}'+
'.lfos-splash-reflect{width:min(62vw,250px);height:64px;margin-top:8px;border-radius:52px;background:url(logo.svg) center/cover;transform:scaleY(-1);opacity:.28;-webkit-mask-image:linear-gradient(to top,#000,transparent 85%);mask-image:linear-gradient(to top,#000,transparent 85%);animation:lfosSplashZoom 1.5s cubic-bezier(.22,1,.36,1) both}'+
'@keyframes lfosSplashZoom{0%{transform:scale(.55);opacity:0}45%{opacity:1}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}'+
'@keyframes lfosSplashHalo{0%{transform:scale(.6);opacity:0}40%{opacity:1}65%{transform:scale(1.18)}100%{transform:scale(1);opacity:.75}}'+
'@keyframes lfosSplashFlames{0%{transform:scale(.7) rotate(-14deg);opacity:0}45%{opacity:1}100%{transform:scale(1.12) rotate(18deg);opacity:.55}}'+
'@keyframes lfosSplashShine{to{transform:translateX(70%)}}'+
'@keyframes lfosSplashOut{to{opacity:0;visibility:hidden}}'+
'.lfos-date{font-size:15px;color:#d8ccff;margin:2px 0 0;text-transform:capitalize}'+
'.lfos-notif{margin:12px auto 0;max-width:420px;width:100%;background:rgba(255,255,255,.1);border:1px solid #ffffff33;border-radius:20px;padding:11px 14px;text-align:left;font-size:15px;line-height:1.35;box-sizing:border-box}'+
'.lfos-unlock{margin-top:auto;min-height:64px;padding:16px 34px;border-radius:999px;border:2px solid #ffd94d;background:linear-gradient(180deg,#3b1d6e,#1c0b3d);color:#fff;font-size:19px;font-weight:900;cursor:pointer;box-shadow:0 10px 34px #000a}'+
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
'.lfos-dock button{min-width:58px;min-height:56px;border:0;border-radius:18px;background:rgba(0,0,0,.35);color:#fff;font-size:14px;font-weight:800;cursor:pointer;padding:6px 7px}'+
'.lfos-dock button.lfos-shop{min-width:86px;min-height:70px;margin-top:-16px;border:2px solid #ffd94d;border-radius:22px;background:linear-gradient(160deg,#ffd94d,#ff7a1f 55%,#ff2bd6);color:#1c0b3d;font-size:17px;font-weight:1000;box-shadow:0 14px 34px #000b,0 0 22px #ffd94d88;animation:lfosShopPulse 2.2s ease-in-out infinite}'+
'@keyframes lfosShopPulse{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-3px) scale(1.045)}}'+
'.lfos-win{padding:18px 16px calc(env(safe-area-inset-bottom) + 110px);max-width:640px;margin:0 auto;box-sizing:border-box}'+
'.lfos-win h2{font-size:28px;margin:6px 0 14px}'+
'.lfos-row{display:block;width:100%;text-align:left;margin:0 0 10px;padding:16px;border-radius:18px;border:1px solid #ffffff33;background:rgba(255,255,255,.08);color:#fff;font-size:17px;font-weight:700;cursor:pointer;box-sizing:border-box}'+
'.lfos-row small{display:block;color:#cfc6ea;font-weight:500;margin-top:3px;line-height:1.4}'+
'#lfos button:focus-visible{outline:4px solid #fff;outline-offset:3px}.lfos-logo:focus{outline:none}'+
'.lfos-card{background:rgba(255,255,255,.08);border:1px solid #ffffff2a;border-radius:20px;padding:15px 16px;margin:0 0 10px;font-size:16px;line-height:1.55}'+
'.lfos-card b{color:#ffe9a8}.lfos-locked{opacity:.55;filter:grayscale(.7)}'+

'.lfos-garage{margin:0 0 10px}'+
'.lfos-stage{position:relative;height:330px;border-radius:28px;overflow:hidden;border:1px solid #ffffff3d;background:radial-gradient(90% 80% at 50% 8%,#4c1d95 0%,#1b0b36 48%,#07030f 100%);box-shadow:0 22px 55px #000b,inset 0 1px 0 #fff5}'+
'.lfos-stagecv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}'+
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
'.lfos-dots{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 6px;padding:4px 2px}.lfos-dotwrap{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;color:#fff;font:inherit;cursor:pointer;padding:2px}.lfos-dot{width:50px;height:50px;border-radius:50%;border:3px solid #ffffff55;box-shadow:inset 0 6px 12px #fff8,0 8px 18px #0009;display:grid;place-items:center;font-size:22px;font-weight:900;color:#fff;text-shadow:0 2px 5px #000}.lfos-dotwrap.lfos-sel .lfos-dot{border-color:#fff;outline:3px solid #ffd94d;outline-offset:2px;transform:scale(1.08)}.lfos-dotwrap small{font-size:11px;color:#e9e2ff;text-align:center;line-height:1.1}.lfos-dotwrap:active .lfos-dot{transform:scale(.94)}'+
'.lfos-optgrid4 .lfos-opt{padding:11px 8px}.lfos-optgrid4 strong{font-size:14px}.lfos-optgrid4 small{font-size:11px}'+
'.lfos-platelab{display:block;font-size:17px;font-weight:800;margin:0 0 10px}'+
'.lfos-plate{display:block;width:100%;min-height:64px;margin-top:8px;padding:14px;border-radius:16px;border:2px solid #ffffff44;background:#f8fafc;color:#111827;font-size:22px;font-weight:1000;letter-spacing:2px;text-transform:uppercase;text-align:center;box-sizing:border-box}'+
'.lfos-engstatus{padding:14px 16px;border-radius:18px;background:rgba(255,217,77,.12);border:1px solid #ffd94d55;line-height:1.45;font-weight:700}'+
'@media (max-width:430px){.lfos-stage{height:300px}.lfos-opt{padding:12px 11px}.lfos-opt strong{font-size:15px}.lfos-stagebar,.lfos-applybtns{grid-template-columns:1fr 1fr}.lfos-optgrid4{grid-template-columns:1fr 1fr}}'+
'.lfos-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}.lfos-chip{padding:9px 13px;border-radius:999px;background:rgba(255,255,255,.09);border:1px solid #ffffff2e;font-weight:900;font-size:15px}.lfos-chip b{color:#ffe9a8}.lfos-perf{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.lfos-perf div{padding:11px 8px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid #ffffff2a;text-align:center;font-weight:900;font-size:15px}.lfos-perf small{display:block;color:#cfc6ea;font-size:12px;margin-top:2px}.lfos-rpm{position:absolute;top:14px;right:14px;padding:7px 12px;border-radius:999px;background:#12081fd9;color:#7cfc00;font-weight:1000;font-size:14px;border:1px solid #7cfc0066}'+
'.lfos-throttle{position:absolute;right:12px;top:62px;bottom:78px;width:56px;border-radius:28px;background:rgba(8,3,20,.72);border:2px solid #ffd94d88;touch-action:none;z-index:3;box-shadow:0 12px 30px #000a}.lfos-throttle-fill{position:absolute;left:7px;right:7px;bottom:7px;border-radius:20px;background:linear-gradient(180deg,#ff2bd6,#ff7a1f 55%,#ffd94d);height:8%}.lfos-throttle-thumb{position:absolute;left:4px;right:4px;height:46px;border-radius:23px;background:linear-gradient(180deg,#fff,#ffd94d);color:#1c0b3d;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:1000;bottom:4%;box-shadow:0 8px 20px #000a}.lfos-throttle-lab{position:absolute;left:0;right:0;top:-30px;text-align:center;font-size:13px;font-weight:1000;color:#ffe9a8;text-shadow:0 2px 8px #000}'+
'.lfos-carbar{display:grid;grid-template-columns:72px 1fr 72px;gap:10px;align-items:center;margin:10px 0}'+
'.lfos-carnav{min-height:72px;border-radius:50%;border:2px solid #ffd94d88;background:rgba(28,11,61,.92);color:#fff;font-size:38px;font-weight:1000;cursor:pointer;box-shadow:0 12px 30px #000a}.lfos-carnav:active{transform:scale(.93)}'+
'.lfos-carpos{text-align:center;font-weight:1000;color:#ffe9a8;font-size:17px}.lfos-carpos small{display:block;color:#cfc6ea;font-size:13px;margin-top:2px}'+
'.lfos-customize{display:block;width:100%;min-height:78px;margin:14px 0 10px;border:2px solid #ffd94d;border-radius:24px;background:linear-gradient(135deg,#ff2bd6,#7c3aed 55%,#1c0b3d);color:#fff;font-size:24px;font-weight:1000;cursor:pointer;box-shadow:0 18px 44px #000a}.lfos-customize:active{transform:scale(.98)}'+
'.lfos-listen{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.lfos-listen .lfos-opt{min-height:62px;justify-content:center;text-align:center;padding:10px 6px}.lfos-listen small{display:none}.lfos-listen .lfos-check{position:absolute}'+
'.lfos-tabs4{display:grid;grid-template-columns:repeat(4,1fr);overflow:visible}.lfos-tabs4 .lfos-opt{justify-content:center;padding:10px 4px}.lfos-tabs4 .lfos-opt strong{font-size:13px;white-space:nowrap}.lfos-tabs4 .lfos-check{display:none}'+
'.lfos-guidehero{border-radius:26px;padding:18px;margin:0 0 12px;background:linear-gradient(145deg,#7c3aed,#ff2bd6 60%,#ff7a1f);box-shadow:0 18px 44px #000a;text-align:center}'+
'.lfos-guidehero img{width:92px;height:92px;border-radius:24px;object-fit:cover;box-shadow:0 12px 30px #0009}'+
'.lfos-guidehero strong{display:block;font-size:24px;margin-top:10px}.lfos-guidehero span{font-weight:700;color:#fff3}'+
'.lfos-guidegrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
'.lfos-guidecard{border:1px solid #ffffff33;border-radius:22px;padding:16px 14px;color:#fff;text-align:left;font:inherit;cursor:pointer;box-shadow:0 14px 34px #0008;min-height:168px}'+
'.lfos-guidecard:active{transform:scale(.97)}.lfos-guideico{font-size:44px;line-height:1;display:block;margin-bottom:10px}'+
'.lfos-guidecard strong{display:block;font-size:19px;line-height:1.2}.lfos-guidecard small{display:block;color:#ffffffd9;font-size:15px;line-height:1.4;margin-top:6px;font-weight:600}'+
'.lfos-guidego{display:inline-block;margin-top:10px;padding:7px 12px;border-radius:999px;background:#fff;color:#1c0b3d;font-weight:1000;font-size:14px}'+
'@media (max-width:380px){.lfos-guidegrid{grid-template-columns:1fr}}'+
'.lfos-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}';
document.head.appendChild(css);
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function num(v){return Number(v||0).toLocaleString('fr-FR')}
function balances(){var c=0,g=0;
 /* Synchronise d'abord les grilles gratuites (rétroactif inclus),
    sinon la barre du haut peut afficher 🎁 0 alors que l'activité
    déjà jouée donne droit à des grilles. */
 try{if(window.LFRecompenses&&LFRecompenses.syncActivity)
  LFRecompenses.syncActivity(LFRecompenses.load())}catch(e){}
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
 ['🛒 Boutique','Boutique',function(){showShop()}],
 ['🔒 Verrouiller','Verrouiller',function(){showLock()}]
].forEach(function(d){var b=el('button',d[1]==='Boutique'?'lfos-shop':'',d[0]);b.setAttribute('aria-label',d[1]);
 b.addEventListener('click',d[2]);dock.appendChild(b)});
root.appendChild(dock);document.body.appendChild(root);

/* Musique du menu : sa musique d'origine (music1, jamais recompressée),
   volume bas sous le menu. iOS exige un geste : elle démarre au premier
   toucher / déverrouillage, s'arrête dans un jeu et en arrière-plan. */
var menuMusicOn=true;try{menuMusicOn=localStorage.getItem('lf_menu_music')!=='0'}catch(e){}
var menuAudio=null,menuWanted=false;
var musicBtn=el('button','','🎵 Musique');
function menuVolume(){var v=.8;try{var p=JSON.parse(localStorage.getItem('lf_audio_prefs')||'null');
 if(p&&isFinite(p.music))v=Math.max(0,Math.min(1,p.music))}catch(e){}return v*.42}
function updateMusicBtn(){musicBtn.textContent=menuMusicOn?'🎵 Musique':'🔇 Musique';
 musicBtn.setAttribute('aria-label','Musique du menu, '+(menuMusicOn?'activée':'coupée')+
  '. Appuyer pour '+(menuMusicOn?'couper':'activer')+'.')}
function startMenuMusic(){if(!menuMusicOn||document.hidden||root.hidden)return;
 try{if(!menuAudio){menuAudio=new Audio(LFOS_BASE+'music1.mp3');
   menuAudio.loop=true;menuAudio.preload='auto'}
  menuAudio.volume=menuVolume();menuWanted=true;
  var pr=menuAudio.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
function stopMenuMusic(){menuWanted=false;
 try{if(menuAudio)menuAudio.pause()}catch(e){}}
musicBtn.addEventListener('click',function(){menuMusicOn=!menuMusicOn;
 try{localStorage.setItem('lf_menu_music',menuMusicOn?'1':'0')}catch(e){}
 updateMusicBtn();if(menuMusicOn)startMenuMusic();else stopMenuMusic();
 say('Musique du menu '+(menuMusicOn?'activée':'coupée'))});
dock.appendChild(musicBtn);updateMusicBtn();
root.addEventListener('pointerdown',function(){startMenuMusic()},{passive:true});
document.addEventListener('visibilitychange',function(){
 if(document.hidden){try{if(menuAudio)menuAudio.pause()}catch(e){}}
 else if(menuWanted)startMenuMusic()});
window.addEventListener('lf-audio-prefs',function(){
 try{if(menuAudio)menuAudio.volume=menuVolume()}catch(e){}});
var lastTick='';
function tick(){var d=new Date();
 var h=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 var bal=balances(),key=h+'|'+bal;
 if(key===lastTick)return;lastTick=key;
 if(barTime.textContent!==h)barTime.textContent=h;
 if(barBal.textContent!==bal){barBal.textContent=bal;
  var m=bal.match(/([\d\s\u202f]+) · 🎁 ([\d\s\u202f]+)/);
  barBal.setAttribute('aria-label',m?('Soldes : '+m[1].trim()+' cristaux principaux, '+m[2].trim()+' grilles gratuites. Casino isolé, jetons non affichés ici'):'Soldes');}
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
function showSplash(){} /* logo intégré au verrouillage : il reste animé jusqu’au déverrouillage */
function showLock(){stopPersoEngine(false);applyWallpaper();showSplash();screen.innerHTML='';dock.hidden=true;
 var w=el('section','lfos-lock');w.setAttribute('aria-label','Écran de verrouillage');
 var logo=el('div','lfos-logo');logo.tabIndex=-1;logo.setAttribute('role','img');logo.setAttribute('aria-label','Légendes Fortuna');
 logo.innerHTML='<div class="lfos-logo-stage" aria-hidden="true"><div class="lfos-logo-halo"></div><div class="lfos-logo-flames"></div><div class="lfos-logo-orbit"><i></i><i></i><i></i><i></i></div><span class="lfos-logo-spark s1">✦</span><span class="lfos-logo-spark s2">✦</span><span class="lfos-logo-spark s3">✦</span><div class="lfos-logo-wrap"><img class="lfos-logo-img" src="logo.svg" alt=""></div><div class="lfos-logo-shadow"></div></div>';
 w.appendChild(logo);
 var dh=el('p','lfos-date','');dh.setAttribute('aria-hidden','true');w.appendChild(dh);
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
   startMenuMusic();showDesk(true);say('Bureau déverrouillé. '+APPS.length+' applications.')});
 w.appendChild(b);screen.appendChild(w);tick();logo.focus();}
/* Accueil adaptatif : jeux du plus joué au moins joué.
   Street Racing + Personnalisation + Championnat = une seule
   application en trois : le trio bouge ensemble, jamais séparé. */
function openCounts(k){try{var o=JSON.parse(localStorage.getItem(k)||'{}');
 return o&&typeof o==='object'?o:{}}catch(e){return{}}}
function countApp(id){try{var o=openCounts('lf_app_opens_v1');
 o[id]=(parseInt(o[id],10)||0)+1;
 localStorage.setItem('lf_app_opens_v1',JSON.stringify(o))}catch(e){}}

/* Réglages accueil principal (profil principal uniquement) :
   fond d'écran, accueil adaptatif on/off, ordre manuel.
   Le trio course reste toujours ensemble, même en manuel. */
var HOME_UNITS=[['trio',['street','perso','championnat']],
 ['flammes',['flammes']],['casino',['casino']],['anneau',['anneau']],
 ['radio',['radio']],['profil',['profil']],['reglages',['reglages']],
 ['evenement',['evenement']],['trophees',['trophees']],
 ['cadeaux',['cadeaux']],['inventaire',['inventaire']],
 ['stats',['stats']],['circuits',['circuits']],
 ['calendrier',['calendrier']],['journal',['journal']],['guide',['guide']]];
var WALLPAPERS={
 empire:'radial-gradient(120% 90% at 50% 0%,#6d28d9 0%,#2a1150 52%,#0b0418 100%)',
 cristal:'linear-gradient(rgba(7,3,15,.28),rgba(7,3,15,.62)),url(logo.svg) center/cover no-repeat,#07030f',
 neon:'radial-gradient(100% 80% at 15% 0%,#ff2bd6aa,transparent 55%),radial-gradient(100% 80% at 88% 12%,#22d3eeaa,transparent 55%),linear-gradient(180deg,#2b0a4a,#05020d)',
 or:'radial-gradient(110% 85% at 50% 0%,#d97706 0%,#713f12 48%,#170b00 100%)',
 flammes:'radial-gradient(110% 85% at 50% 108%,#ff7a1acc,transparent 60%),linear-gradient(180deg,#450a0a,#12030f)',
 nuit:'linear-gradient(180deg,#172554,#0f172a 55%,#020617)',
 aurore:'radial-gradient(90% 70% at 20% 0%,#34d39999,transparent 55%),radial-gradient(90% 70% at 85% 10%,#38bdf899,transparent 55%),linear-gradient(180deg,#052e2b,#020617)',
 ocean:'radial-gradient(110% 85% at 50% 0%,#0ea5e9 0%,#075985 48%,#082f49 100%)',
 galaxie:'radial-gradient(70% 55% at 78% 12%,#f472b688,transparent 55%),radial-gradient(80% 60% at 15% 30%,#818cf888,transparent 55%),linear-gradient(180deg,#1e1b4b,#030014)',
 rouge:'radial-gradient(110% 85% at 50% 0%,#dc2626 0%,#7f1d1d 50%,#1a0202 100%)',
 foret:'radial-gradient(110% 85% at 50% 0%,#16a34a 0%,#14532d 52%,#021207 100%)',
 soleil:'linear-gradient(180deg,#7c2d12,#c2410c 42%,#831843 78%,#1c0b3d)',
 arc:'linear-gradient(160deg,#7f1d1d,#9a3412 22%,#854d0e 42%,#166534 62%,#1e3a8a 82%,#581c87)',
 carbone:'repeating-linear-gradient(45deg,#18181b 0 14px,#27272a 14px 28px),linear-gradient(180deg,#09090b,#18181b)'};
function homePrefs(){var d={wallpaper:'empire',adaptive:true,order:null};
 try{var o=JSON.parse(localStorage.getItem('lf_home_prefs_v1')||'null');
  if(o&&typeof o==='object'){if(WALLPAPERS[o.wallpaper])d.wallpaper=o.wallpaper;
   d.adaptive=o.adaptive!==false;
   if(Array.isArray(o.order))d.order=o.order}}catch(e){}
 return d}
function applyWallpaper(){var bg=WALLPAPERS[homePrefs().wallpaper]||WALLPAPERS.empire;
 root.style.setProperty('background',bg,'important');
 root.dataset.wallpaper=homePrefs().wallpaper;
 try{document.body.style.setProperty('background',bg,'important')}catch(e){}}
window.addEventListener('lf-home-prefs',applyWallpaper);
function manualApps(){
 var order=homePrefs().order||[];
 var keys=HOME_UNITS.map(function(u){return u[0]});
 var sorted=order.filter(function(k){return keys.indexOf(k)>=0});
 keys.forEach(function(k){if(sorted.indexOf(k)<0)sorted.push(k)});
 var out=[];
 sorted.forEach(function(k){
  var u=HOME_UNITS.filter(function(x){return x[0]===k})[0];
  if(u)u[1].forEach(function(id){var a=appById(id);if(a)out.push(a)})});
 return out}
function adaptiveApps(){
 if(!homePrefs().adaptive)return manualApps();
 var games=openCounts('lf_game_opens_v1'),apps=openCounts('lf_app_opens_v1');
 function score(ids){return ids.reduce(function(t,id){
  return t+(parseInt(games[id],10)||0)+(parseInt(apps[id],10)||0)},0)}
 var units=[
  {ids:['street','perso','championnat'],score:score(['street','perso','championnat'])},
  {ids:['flammes'],score:score(['flammes'])},
  {ids:['casino'],score:score(['casino'])},
  {ids:['anneau'],score:score(['anneau'])}];
 units=units.map(function(u,i){u.base=i;return u})
  .sort(function(a,b){return b.score-a.score||a.base-b.base});
 var out=[];
 units.forEach(function(u){u.ids.forEach(function(id){
  var a=appById(id);if(a)out.push(a)})});
 manualApps().forEach(function(a){
  if(['street','perso','championnat','flammes','casino','anneau'].indexOf(a[0])<0)out.push(a)});
 return out}
function showDesk(pop){stopPersoEngine(false);applyWallpaper();screen.innerHTML='';dock.hidden=false;
 var w=el('main','lfos-desk'+(pop&&!RM?' lfos-pop':''));w.setAttribute('aria-label','Bureau');
 var wid=el('section','lfos-widget');wid.setAttribute('aria-label','Widgets');
 wid.innerHTML='<b>🎁 Événement du jour</b><br>';wid.appendChild(document.createTextNode(eventText()));
 wid.appendChild(el('br'));var s=el('span');s.innerHTML='<b>Soldes</b> ';s.appendChild(document.createTextNode(balances()));
 wid.appendChild(s);w.appendChild(wid);
 var g=el('div','lfos-grid');g.setAttribute('role','group');g.setAttribute('aria-label',homePrefs().adaptive?'Applications, jeux rangés du plus joué au moins joué':'Applications, ordre manuel choisi dans le profil principal');
 adaptiveApps().forEach(function(a,idx){var b=el('button','lfos-app');
  if(pop&&!RM)b.style.animationDelay=(idx*38)+'ms';
  b.setAttribute('aria-label',a[2]);
  var i=el('span','lfos-ico',a[1]);i.style.setProperty('--c',a[4]);i.setAttribute('aria-hidden','true');
  var n=el('span','lfos-name',a[2]);n.setAttribute('aria-hidden','true');
  b.appendChild(i);b.appendChild(n);
  b.dataset.app=a[0];b.addEventListener('click',function(){lastApp=a[0];
   if(['street','flammes','casino','anneau','profil','reglages','radio'].indexOf(a[0])>=0)stopMenuMusic();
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
function showTrophees(){screen.innerHTML='';var w=winTitle('🏆 Trophées');
 if(window.LFRecompenses)LFRecompenses.renderTrophies(w,{say:say,refresh:function(){showTrophees()}});
 else card(w,'Vitrine en chargement, reviens dans un instant.');
 w.appendChild(row('🎁 Cadeaux','',function(){openApp(appById('cadeaux'))}));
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
 c.aileron=Math.max(0,Math.min(3,Math.floor(+c.aileron||0)));
 if(!Array.isArray(c.aileronOwned))c.aileronOwned=[0,c.aileron];
 c.aileronOwned=[...new Set([0,c.aileron].concat(c.aileronOwned.map(function(v){return Math.max(0,Math.min(3,Math.floor(+v||0)))})))];
 c.plaque=String(c.plaque||'FORTUNA').toUpperCase().replace(/[^A-Z0-9 \-]/g,'').slice(0,10)||'FORTUNA';
 if(['#7cfc00','#00e5ff','#1f4fd8','#9d4dff','#ff2bd6','#ff1744','#f07d12','#ffd94d','#f8fafc','rainbow'].indexOf(c.neon)<0)c.neon='#7cfc00';
 if(['origine','#c51218','#1f4fd8','#7c3aed','#ff2bd6','#16a34a','#f07d12','#f4d10f','#eef1f4','#15151c'].indexOf(c.peinture)<0)c.peinture='origine';
 if(!ex.moteur||typeof ex.moteur!=='object')ex.moteur={};
 ['cames','cylindres','echappement','turbo','rupteur'].forEach(function(k){
  ex.moteur[k]=Math.max(0,Math.min(2,Math.floor(+ex.moteur[k]||0)))});
 if(!ex.moteurByEngine||typeof ex.moteurByEngine!=='object')ex.moteurByEngine={};
 if(!ex.moteurOwned||typeof ex.moteurOwned!=='object')ex.moteurOwned={};
 if(!Array.isArray(ex.tuneOwned))ex.tuneOwned=ex.tune.slice();
 ex.tuneOwned=[0,1,2,3].map(function(i){return Math.max(ex.tune[i],Math.min(3,Math.floor(+ex.tuneOwned[i]||0)))});
 ex.dmg=Math.max(0,Math.min(100,Math.floor(+ex.dmg||0)));
 if(['Néon','Or','Glace','Feu'].indexOf(ex.style)<0)ex.style='Néon';
 return ex}
function srWrite(sr,ex){try{localStorage.setItem('f1save',JSON.stringify(sr));
 localStorage.setItem('sr_extra',JSON.stringify(ex))}catch(e){}tick()}
var NEONS=[['#7cfc00','vert'],['#00e5ff','cyan'],['#1f4fd8','bleu'],['#9d4dff','violet'],['#ff2bd6','rose'],['#ff1744','rouge'],['#f07d12','orange'],['#ffd94d','jaune doré'],['#f8fafc','blanc'],['rainbow','arc-en-ciel']];
var WINGS=[['Sans aileron',0,'Carrosserie d’origine'],['Becquet lip',120,'Bas et discret, collé au coffre'],['Aileron GT',320,'Haut sur pylônes, plaques latérales'],['Double étage col de cygne',650,'Deux plans, supports courbés, style course']];
function wingName(v){return WINGS[Math.max(0,Math.min(3,v||0))][0]}
function wingCompatible(car){return ['f1','truck','suv'].indexOf(CAR_TYPE[car])<0&&car!==26}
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
var CAR_ENGINE=['i4','v6','v8','v10','v12','v12','elec','elec','v10','v12','v10','i3','flat4','flat4','rotary','v6','v8','v8','v8','v12','v12','elec','diesel','v12','v8','i4','w16'];
var ENGINE_INFO={v24:['V24',24,900,9200],v16:['V16',16,850,8200],w16:['W16',16,850,8000],v12:['V12',12,800,8500],v10:['V10',10,850,8300],v8:['V8',8,750,7600],v6:['V6',6,800,7200],i5:['5 cylindres',5,850,7000],i4:['4 cylindres',4,900,7200],i3:['3 cylindres',3,950,6800],twin:['Bicylindre',2,1100,6500],flat4:['Flat-4',4,850,7000],flat6:['Flat-6',6,800,7800],rotary:['Rotatif',2,1000,9000],diesel:['Diesel',6,700,4800],elec:['Électrique',0,0,0]};
function engineKind(st){if(st.listenKind)return st.listenKind;var k=CAR_ENGINE[st.car];if(k==='flat4'&&st.moteur.cylindres>=2)k='flat6';if(k==='i4'&&st.moteur.cylindres>=2)k='i5';if(k==='i3'&&st.moteur.cylindres>=2)k='twin';return k}
var PART_SPD={cames:[0,8,18],cylindres:[0,6,14],echappement:[0,4,10],rupteur:[0,5,12]};
var PART_ACC={cames:[0,6,14],cylindres:[0,5,12],echappement:[0,2,5],rupteur:[0,1,3]};
var ENGINE_PARTS=[
 ['cames','⚙️ Arbres à cames','Ralenti et caractère',[
  ['Origine','Souple et discret',0],['Sport','Ralenti haché léger',220],
  ['Course','Agressif, drag avec cylindres max',520]]],
 ['cylindres','🧱 Cylindres et admission','Couple et charge',[
  ['Origine','Réglage de série',0],['Forgés','Plus de couple',260],
  ['Haute compression','Charge maximale',620]]],
 ['echappement','🔊 Échappement','Son du moteur calculé',[
  ['Origine','Feutré',0],['Sport','Plus clair',160],
  ['Ligne libre','Très ouvert',380]]],
 ['rupteur','🚦 Rupteur','Limite de régime',[
  ['Origine','Limite du moteur',0],['+300 tours','Plus d’allonge',140],
  ['+600 tours','Allonge maximale',320]]]];
var persoBase=null,persoDraft=null,persoTab='esthetique',persoCompare='apres';
var persoScreen='accueil',persoNavFn=null;
function persoEngineView(){return persoScreen==='menu'&&persoTab!=='esthetique'}
var persoView={rpm:800,gaz:.08,phase:0,part:'',until:0,manual:0,held:false},persoEngineAnim=null,persoThrottleTimer=null,persoRpmTimer=null,persoReleaseTimer=null,persoReleaseTimeout=null;
var persoSpin=true,persoAngle=-.85,persoTilt=0,perso3d=null,persoCanvas=null;
var persoListenKind=null;
var LISTEN_ENGINES=['v24','v16','w16','v12','v10','v8','v6','i5','i4','i3','twin','flat4','flat6','rotary','diesel'];
function activeKind(){return persoListenKind||engineKind(persoDraft)}
function inertiaTau(kind,falling){
 var fall={v24:2.9,v16:2.7,w16:2.8,v12:2.45,v10:2.15,v8:1.85,v6:1.55,i5:1.45,i4:1.3,i3:1.05,twin:1,flat4:1.3,flat6:1.8,rotary:.85,diesel:2.25,elec:.7};
 var t=fall[kind]||1.5;return falling?t:Math.max(.38,t*.32)}
function updateRpm(dt){
 if(!persoDraft||persoEngineTimer)return;
 var now=Date.now();if(persoView.rpmLast)dt=Math.min(.3,(now-persoView.rpmLast)/1000);
 persoView.rpmLast=now;if(dt<=0)return;
 var target=throttleTarget(),tau=inertiaTau(activeKind(),target<persoView.rpm);
 persoView.rpm+=(target-persoView.rpm)*(1-Math.exp(-dt/tau));
 if(Math.abs(target-persoView.rpm)<2)persoView.rpm=target}
var persoAudio=null,persoEngineTimer=null,persoEngineUntil=0;
/* iOS Safari : créer/reprendre l'AudioContext DANS le geste (achat, gaz),
   jamais après un chargement asynchrone, sinon il reste suspended et muet. */
function unlockPersoAudio(){try{var AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;if(!persoAudio)persoAudio=new AC();
 if(persoAudio.state!=='running'){var b=persoAudio.createBuffer(1,1,persoAudio.sampleRate);
  var src=persoAudio.createBufferSource();src.buffer=b;src.connect(persoAudio.destination);src.start(0);
  var pr=persoAudio.resume();if(pr&&pr.catch)pr.catch(function(){})}
 return persoAudio}catch(e){return null}}
function cloneState(x){return JSON.parse(JSON.stringify(x))}
function paintName(v){for(var i=0;i<PAINTS.length;i++)if(PAINTS[i][0]===v)return PAINTS[i][1];return 'Couleur d’origine'}
function paintColor(st){return st.peinture==='origine'?PAINT0[st.car]:st.peinture}
function engineName(key,lvl){for(var i=0;i<ENGINE_PARTS.length;i++)
 if(ENGINE_PARTS[i][0]===key)return ENGINE_PARTS[i][3][lvl][0];return ''}
function moteurForCar(ex,car){var kind=CAR_ENGINE[car];
 var m=(ex.moteurByEngine&&ex.moteurByEngine[kind])||ex.moteur||{};
 var out={cames:0,cylindres:0,echappement:0,turbo:0,rupteur:0};
 ['cames','cylindres','echappement','rupteur'].forEach(function(k){
  out[k]=Math.max(0,Math.min(2,Math.floor(+m[k]||0)))});return out}
function ownedLevels(ex,kind,key,installed){var o=(ex.moteurOwned[kind]&&ex.moteurOwned[kind][key])||[];
 var set=[0];o.forEach(function(v){if(set.indexOf(v)<0)set.push(v)});
 if(set.indexOf(installed)<0)set.push(installed);return set}
function persoSnapshot(sr,ex,sel){return{car:sel,peinture:ex.custom.peinture,
 neon:ex.custom.neon,style:ex.style,jantes:ex.custom.jantes,
 aileron:ex.custom.aileron,aileronOwned:ex.custom.aileronOwned.slice(),plaque:ex.custom.plaque,tune:ex.tune.slice(),
 moteur:moteurForCar(ex,sel),repair:false,dmg:ex.dmg}}
function persoInit(sr,ex,cars){var sel=Math.floor(+localStorage.getItem('f1mode')||0);
 if(cars.indexOf(sel)<0)sel=cars[0]||0;
 if(!persoBase||!persoDraft||cars.indexOf(persoDraft.car)<0){
  persoBase=persoSnapshot(sr,ex,sel);persoDraft=cloneState(persoBase);persoCompare='apres'}}
function persoStats(st){var m=st.moteur,elec=[6,7,21].indexOf(st.car)>=0;
 var ms=elec?0:PART_SPD.cames[m.cames]+PART_SPD.cylindres[m.cylindres]+PART_SPD.echappement[m.echappement]+PART_SPD.rupteur[m.rupteur];
 var ma=elec?1:(1+PART_ACC.cames[m.cames]/100)*(1+PART_ACC.cylindres[m.cylindres]/100)*(1+PART_ACC.echappement[m.echappement]/100)*(1+PART_ACC.rupteur[m.rupteur]/100);
 var mg=1;
 return{spd:CAR_SPD[st.car]+st.tune[0]*8+st.tune[3]*5+ms,
  acc:Math.round(CAR_ACC[st.car]*7)+st.tune[1]+(elec?0:m.cames),
  grip:Math.round(CAR_GRIP[st.car]*16)+st.tune[2],
  accPct:Math.round((Math.pow(1.13,st.tune[1])*ma-1)*100),
  gripPct:Math.round(((1+.09*st.tune[2])*(1+.04*st.tune[3])*mg-1)*100)}}
function persoCost(){var total=0,b=persoBase,d=persoDraft;
 if(d.peinture!==b.peinture&&d.peinture!=='origine')total+=80;
 if(d.aileron!==b.aileron&&(b.aileronOwned||[]).indexOf(d.aileron)<0)total+=WINGS[d.aileron][1];
 /* pièces moteur et tuning : achat direct à l'appui, jamais dans Appliquer */
 if(d.repair&&b.dmg>0)total+=b.dmg*2;return total}
function persoChanges(){var b=persoBase,d=persoDraft,out=[];
 if(d.car!==b.car)out.push('Voiture : '+CARS[b.car]+' → '+CARS[d.car]);
 if(d.peinture!==b.peinture)out.push('Peinture : '+paintName(b.peinture)+' → '+paintName(d.peinture));
 if(d.neon!==b.neon)out.push('Néons : '+neonName(b.neon)+' → '+neonName(d.neon));
 if(d.style!==b.style)out.push('Style : '+b.style+' → '+d.style);
 if(d.jantes!==b.jantes)out.push('Jantes : '+JANTES[b.jantes]+' → '+JANTES[d.jantes]);
 if(d.aileron!==b.aileron)out.push('Aileron : '+wingName(b.aileron)+' → '+wingName(d.aileron));
 if(d.plaque!==b.plaque)out.push('Plaque : '+b.plaque+' → '+d.plaque);
 /* pièces installées directement : pas de changement en attente */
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
function dotBtn(parent,key,label,small,selected,fn,color){
 var b=el('button','lfos-dotwrap'+(selected?' lfos-sel':''));b.dataset.focus=key;
 b.setAttribute('aria-label',label+(selected?', choisi':'')+(small?'. '+small:''));
 var d=el('span','lfos-dot',selected?'✓':'');d.setAttribute('aria-hidden','true');
 d.style.background=color==='rainbow'?'conic-gradient(#ff1744,#f07d12,#ffd94d,#7cfc00,#00e5ff,#1f4fd8,#9d4dff,#ff2bd6,#ff1744)':color;
 b.appendChild(d);b.appendChild(el('small','',label.replace(/^(Peinture|Néon) /,'')));
 b.addEventListener('click',fn);parent.appendChild(b);return b}
function pHead(parent,t,small){var h=el('h3','lfos-phead',t);parent.appendChild(h);
 if(small)parent.appendChild(el('p','lfos-psmall',small));return h}
function loadScriptOnce(src){return new Promise(function(resolve,reject){
 if(src.indexOf('lf-moteur-calcule')>=0&&window.LFMoteurCalcule&&LFMoteurCalcule.driveKind){resolve();return}
 if(src.indexOf('three.min')>=0&&window.THREE){resolve();return}
 var old=document.querySelector('script[data-lfos-src="'+src+'"]');
 if(old){if(old.dataset.done)resolve();else{old.addEventListener('load',resolve);
  old.addEventListener('error',reject)}return}
 var sc=document.createElement('script');sc.src=src;sc.dataset.lfosSrc=src;
 sc.onload=function(){sc.dataset.done='1';resolve()};sc.onerror=reject;
 document.head.appendChild(sc)})}
function stopPersoEngine(announce){if(persoEngineTimer){clearInterval(persoEngineTimer);
  persoEngineTimer=null}persoView.gaz=.08;
 if(window.LFMoteurCalcule)LFMoteurCalcule.stop();
 if(announce)say('Test moteur arrêté')}
function testPersoEngine(kind,status){
 unlockPersoAudio();stopPersoEngine(false);
 loadScriptOnce(LFOS_BASE+'lf-moteur-calcule.js?v=20261223v53').then(function(){
  if(!persoAudio||!window.LFMoteurCalcule)throw new Error('audio');
  unlockPersoAudio();
  var cfg=persoListenKind?LFMoteurCalcule.configKind(persoListenKind,persoDraft.moteur):LFMoteurCalcule.configFor(persoDraft.car,persoDraft.moteur);persoView.rpm=cfg.idle||800;
  if(cfg.electric){if(status)status.textContent='⚡ Électrique';
   say(CARS[persoDraft.car]+', électrique, rotor en démonstration');
   var st0=Date.now();persoEngineTimer=setInterval(function(){var t=(Date.now()-st0)/2600;
    if(t>=1){stopPersoEngine(false);if(status)status.textContent='⏹️ Test terminé';return}
    persoView.rpm=Math.sin(Math.min(1,t)*Math.PI)*6000;persoView.gaz=Math.sin(Math.min(1,t)*Math.PI)},80);return}
  var start=Date.now(),dur=kind==='montee'?5200:3600;persoEngineUntil=start+dur;
  var label=cfg.label+' '+(kind==='ralenti'?'au ralenti':
   kind==='gaz'?'coup de gaz':'montée en régime');
  if(status)status.textContent='🔊 '+label;
  say(label+'. Moteur calculé, synthèse.');
  persoEngineTimer=setInterval(function(){var t=(Date.now()-start)/dur;
   if(t>=1){stopPersoEngine(false);
    if(status)status.textContent='⏹️ Test terminé';
    say('Test moteur terminé');return}
   var rpm=cfg.idle,gaz=.08;
   if(kind==='gaz'){var peak=cfg.idle+(cfg.limiter-cfg.idle)*.72;
     rpm=t<.45?cfg.idle+(peak-cfg.idle)*(1-Math.exp(-t*5)):
     cfg.idle+(peak-cfg.idle)*Math.exp(-(t-.45)*dur/1000/inertiaTau(activeKind(),true));gaz=t<.45?1:0}
   if(kind==='montee'){rpm=cfg.idle+Math.min(1,t*1.05)*(cfg.limiter+200-cfg.idle);gaz=1}
   persoView.rpm=rpm;persoView.gaz=gaz;
   var vol=Math.min(1.8,.9*((window.LFReglages?LFReglages.prefs().engine:1)));
   if(persoListenKind)LFMoteurCalcule.driveKind(persoAudio,persoListenKind,persoDraft.moteur,rpm,gaz,true,vol);
   else LFMoteurCalcule.driveRpm(persoAudio,persoDraft.car,persoDraft.moteur,rpm,gaz,true,vol)},80);
 }).catch(function(){if(status)status.textContent='🔇 Indisponible';
  say('Son moteur indisponible, silence')})}

function rpmLoop(){if(persoRpmTimer)return;var last=Date.now();
 persoRpmTimer=setInterval(function(){var now=Date.now(),dt=Math.min(.3,(now-last)/1000);last=now;
  if(!persoDraft||!persoEngineView())return;
  updateRpm(dt);
  var elx=document.querySelector('.lfos-rpm');
  if(elx){var rv=Math.round(persoView.rpm/10)*10+' tr/min';if(elx.textContent!==rv)elx.textContent=rv}},90)}
function throttleTarget(){var kind=activeKind(),info=ENGINE_INFO[kind];
 var lim=info[3]+(kind===engineKind(persoDraft)?[0,300,600][persoDraft.moteur.rupteur]:0);
 return info[2]+(lim-info[2])*persoView.manual}
function throttlePaint(){var th=document.querySelector('.lfos-throttle');if(!th)return;
 var pct=Math.round(persoView.manual*100);
 th.setAttribute('aria-valuenow',pct);
 th.setAttribute('aria-label','Gaz manuel, '+pct+' pour cent. Glisse vers le haut pour monter le régime, relâche pour redescendre');
 var fill=th.querySelector('.lfos-throttle-fill'),thumb=th.querySelector('.lfos-throttle-thumb');
 if(fill)fill.style.height=(8+pct*.84)+'%';
 if(thumb){thumb.style.bottom=(4+pct*.78)+'%';thumb.textContent=pct+'%'}}
function throttleSound(){
 unlockPersoAudio();
 if(persoThrottleTimer)return;
 loadScriptOnce(LFOS_BASE+'lf-moteur-calcule.js?v=20261223v53').then(function(){
  if(!persoAudio||!window.LFMoteurCalcule)return;unlockPersoAudio();
  persoThrottleTimer=setInterval(function(){
   var idle=ENGINE_INFO[activeKind()][2];
   if(!persoDraft||!persoEngineView()||(persoView.manual<=.01&&!persoView.held&&persoView.rpm<=idle+90&&!persoListenKind)){
    clearInterval(persoThrottleTimer);persoThrottleTimer=null;
    if(window.LFMoteurCalcule)LFMoteurCalcule.stop();return}
   /* gaz coupé mais régime haut = pétarades, inertie du volant moteur */
   persoView.gaz=persoView.manual>.01?persoView.manual:(persoView.rpm>idle+300?0:.08);
   var vol=Math.min(1.8,(.55+Math.max(persoView.manual,persoView.rpm/9000)*.75)*((window.LFReglages?LFReglages.prefs().engine:1)));
   if(persoListenKind)LFMoteurCalcule.driveKind(persoAudio,persoListenKind,persoDraft.moteur,persoView.rpm,persoView.gaz,true,vol);
   else LFMoteurCalcule.driveRpm(persoAudio,persoDraft.car,persoDraft.moteur,persoView.rpm,persoView.gaz,true,vol)},70);
 }).catch(function(){})}
function setThrottle(v,announce){if(persoReleaseTimer){clearInterval(persoReleaseTimer);persoReleaseTimer=null}if(persoReleaseTimeout){clearTimeout(persoReleaseTimeout);persoReleaseTimeout=null}
 persoView.manual=Math.max(0,Math.min(1,v));
 persoView.gaz=persoView.manual;throttlePaint();throttleSound();
 if(announce)say('Gaz '+Math.round(persoView.manual*100)+' pour cent')}
function releaseThrottle(){persoView.held=false;
 if(persoReleaseTimer)clearInterval(persoReleaseTimer);
 persoReleaseTimer=setInterval(function(){if(persoView.held){clearInterval(persoReleaseTimer);persoReleaseTimer=null;return}
  persoView.manual=Math.max(0,persoView.manual-.16);persoView.gaz=persoView.manual;
  throttlePaint();if(persoView.manual<=0){clearInterval(persoReleaseTimer);persoReleaseTimer=null}},50)}

function persoStage(parent,st,sr){
 var engine=persoEngineView();
 if(engine&&persoListenKind){st=cloneState(st);st.listenKind=persoListenKind}
 var info=ENGINE_INFO[engineKind(st)];
 var stage=el('section','lfos-stage');
 stage.setAttribute('aria-label',engine?('Moteur 3D '+info[0]+(persoListenKind?', écoute libre':', de '+CARS[st.car])+', pistons animés, glisse ton doigt pour tourner'):( 'Aperçu 3D '+(persoCompare==='avant'?'avant':'après')+' de '+CARS[st.car]));
 if(!persoCanvas){persoCanvas=el('canvas','lfos-stagecv');persoCanvas.setAttribute('aria-hidden','true')}
 stage.appendChild(persoCanvas);
 stage.appendChild(el('span','lfos-stagebadge',engine?('⚙️ '+info[0]):(persoCompare==='avant'?'AVANT':'APRÈS')));
 if(engine){stage.appendChild(el('span','lfos-rpm',''));
  var th=el('div','lfos-throttle');th.setAttribute('role','slider');
  th.setAttribute('aria-valuemin','0');th.setAttribute('aria-valuemax','100');
  th.innerHTML='<span class="lfos-throttle-lab">🔥 GAZ</span><span class="lfos-throttle-fill"></span><span class="lfos-throttle-thumb">0%</span>';
  var setFromEvent=function(e){var r=th.getBoundingClientRect();
   setThrottle(1-(e.clientY-r.top)/r.height,false)};
  th.addEventListener('pointerdown',function(e){e.preventDefault();persoView.held=true;
   try{th.setPointerCapture(e.pointerId)}catch(_){}setFromEvent(e);
   say('Gaz '+Math.round(persoView.manual*100)+' pour cent')});
  th.addEventListener('pointermove',function(e){if(persoView.held)setFromEvent(e)});
  th.addEventListener('pointerup',function(){releaseThrottle();say('Gaz relâché, régime redescend')});
  th.addEventListener('pointercancel',function(){releaseThrottle()});
  stage.appendChild(th);setTimeout(throttlePaint,0);rpmLoop()}
 var name=el('div','lfos-stagename');name.innerHTML='<strong>'+escT(CARS[st.car])+'</strong><span>'+
  (engine?escT(info[0])+(persoListenKind?' · 🎧 écoute libre':'')+' · 🔊 synthèse calculée':escT(paintName(st.peinture))+' · plaque '+escT(st.plaque))+'</span>';stage.appendChild(name);
 if(persoScreen==='accueil'&&persoNavFn){var sx=null;
  stage.addEventListener('pointerdown',function(e){sx=e.clientX});
  stage.addEventListener('pointerup',function(e){if(sx==null)return;
   var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>60)persoNavFn(dx<0?1:-1)})}
 parent.appendChild(stage);
 var bar=el('div','lfos-stagebar');
 if(engine){
  pBtn(bar,'gaz-up','🔥 Monter le gaz','+20 pour cent, annoncé',false,function(){setThrottle(persoView.manual+.2,true)});
  pBtn(bar,'gaz-down','⬇️ Descendre le gaz','−20 pour cent, annoncé',false,function(){setThrottle(persoView.manual-.2,true)});
  pBtn(bar,'spin',persoSpin?'⏸️ Arrêter la rotation':'🔄 Tourner le moteur','Glisse ton doigt sur le moteur',false,function(){persoSpin=!persoSpin;
   say(persoSpin?'Rotation relancée':'Rotation arrêtée, glisse ton doigt pour tourner');showPerso('spin')});
 }else{
  pBtn(bar,'compare',persoCompare==='avant'?'👁️ Voir après':'👁️ Voir avant','Comparer',false,function(){
   persoCompare=persoCompare==='avant'?'apres':'avant';say('Aperçu '+(persoCompare==='avant'?'avant':'après'));showPerso('compare')});
  pBtn(bar,'spin',persoSpin?'⏸️ Arrêter la rotation':'🔄 Tourner la voiture','Glisse ton doigt',false,function(){persoSpin=!persoSpin;
   say(persoSpin?'Rotation relancée':'Rotation arrêtée');showPerso('spin')});
 }
 if(persoScreen!=='accueil')parent.appendChild(bar);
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
  neon=mat(st.neon==='rainbow'?'#ff2bd6':st.neon,.25,.2,st.neon==='rainbow'?'#ff2bd6':st.neon,2.2),tail=mat('#ff1744',.25,.2,'#ff1744',2),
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
 var exR=.055+st.moteur.echappement*.025;
 [-.48,.48].forEach(function(z){var ex=new T.Mesh(
   new T.CylinderGeometry(exR,exR,.34,18),chrome);
  ex.rotation.z=Math.PI/2;ex.position.set(-2.48,.3,z);g.add(ex)});
 if(st.aileron===1){box(.5,.1,W-.08,paint,-2.3,deck+.12,0,-.16);
  box(.52,.035,W-.02,neon,-2.36,deck+.18,0,-.16)}
 else if(st.aileron===2){box(.48,.09,W+.24,dark,-2.22,deck+.58,0,-.1);
  [-1,1].forEach(function(sd){box(.13,.58,.11,dark,-2.1,deck+.28,sd*(W/2-.24));
   box(.52,.34,.06,accent,-2.22,deck+.58,sd*(W/2+.13),-.1)});
  box(.5,.04,W+.26,neon,-2.22,deck+.65,0,-.1)}
 else if(st.aileron===3){box(.42,.08,W+.3,dark,-2.28,deck+.78,0,-.12);
  box(.38,.07,W+.12,accent,-2.2,deck+.5,0,-.08);
  [-1,1].forEach(function(sd){box(.1,.72,.1,dark,-2.02,deck+.42,sd*.42,.42);
   box(.1,.5,.1,dark,-2.28,deck+.55,sd*.42,-.3);
   box(.46,.42,.06,dark,-2.28,deck+.66,sd*(W/2+.15),-.1)});
  box(.44,.04,W+.32,neon,-2.28,deck+.85,0,-.12)}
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
  new T.MeshBasicMaterial({color:new T.Color(st.neon==='rainbow'?'#ff2bd6':st.neon),transparent:true,opacity:.12,
   blending:T.AdditiveBlending,depthWrite:false}));
 glow.rotation.x=-Math.PI/2;glow.position.y=.035;g.add(glow);
 g.position.y=.02;return g}

function buildPersoEngine(st){
 var T=window.THREE,g=new T.Group(),kind=engineKind(st),info=ENGINE_INFO[kind],n=info[1];
 var accent=CAR_ACCENT[st.car];
 function mat(c,r,m,e,ei){return new T.MeshStandardMaterial({color:new T.Color(c),roughness:r==null?.35:r,metalness:m==null?.7:m,emissive:new T.Color(e||'#000'),emissiveIntensity:ei||0})}
 var alu=mat('#9aa7b8',.32,.9),dark=mat('#171a22',.55,.65),steel=mat('#d7dee9',.18,.95),
  acc=mat(accent,.28,.55,accent,.55),gold=mat('#ffd94d',.2,.9,'#ffd94d',.45),
  red=mat('#e11d48',.3,.5,'#e11d48',.5),glass=mat('#67e8f9',.12,.2,'#22d3ee',.35);
 glass.transparent=true;glass.opacity=.28;
 function box(parent,w,h,d,material,x,y,z,rx,rz){var o=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;parent.add(o);return o}
 function cyl(parent,r,len,material,x,y,z,axis){var o=new T.Mesh(new T.CylinderGeometry(r,r,len,20),material);
  o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;parent.add(o);return o}
 var anim={pistons:[],cams:[],parts:{},crank:null,rotor:null,kind:kind};
 ['cames','cylindres','echappement','rupteur'].forEach(function(k){anim.parts[k]=new T.Group();g.add(anim.parts[k])});
 if(kind==='elec'){
  cyl(g,.78,2.5,dark,0,.85,0,'x');
  for(var i=0;i<10;i++){var a=i/10*Math.PI*2;box(g,2.3,.13,.13,acc,0,.85+Math.sin(a)*.82,Math.cos(a)*.82)}
  anim.rotor=new T.Group();anim.rotor.position.set(0,.85,0);g.add(anim.rotor);
  cyl(anim.rotor,.16,3.1,steel,0,0,0,'x');
  for(var j=0;j<6;j++){var b=box(anim.rotor,1.9,.62,.1,gold,0,0,0);b.rotation.x=j*Math.PI/3}
  cyl(g,.5,.22,acc,1.42,.85,0,'x');box(anim.parts.rupteur,.65,.5,.18,dark,-1.55,1.25,.55);
  box(anim.parts.rupteur,.5,.08,.05,red,-1.55,1.42,.66);
  g.position.y=.05;persoEngineAnim=anim;return g}
 if(kind==='rotary'){
  [-0.62,0.62].forEach(function(x,ri){
   var hous=cyl(g,.88,.5,alu,x,.95,0,'x');hous.scale.set(1,1.12,.92);
   var rot=new T.Group();rot.position.set(x,.95,0);g.add(rot);
   var tri=new T.Mesh(new T.CylinderGeometry(.58,.58,.34,3),acc);tri.rotation.z=Math.PI/2;rot.add(tri);
   cyl(rot,.14,.7,steel,0,0,0,'x');anim.pistons.push({mesh:rot,rod:null,base:0,phase:ri*2.1,axis:'rot'})});
  cyl(anim.parts.echappement,.13+.05*st.moteur.echappement,1.7,steel,0,.35,1.05,'x');
  for(var t2=0;t2<2+st.moteur.cylindres;t2++)cyl(anim.parts.cylindres,.14+.05*st.moteur.cylindres,.65,acc,-.5+t2*.5,1.95,0);
  box(anim.parts.rupteur,.6,.45,.16,dark,1.45,1.5,.5);box(anim.parts.rupteur,.45,.07,.05,red,1.45,1.64,.6);
  g.position.y=.02;persoEngineAnim=anim;return g}
 var banks=kind==='w16'?4:(kind[0]==='v'||kind.indexOf('flat')===0)?2:1;
 var per=Math.ceil(n/banks),len=Math.min(4.5,1.15+per*.52);
 box(g,len,.72,banks>2?2.15:banks>1?1.55:.95,dark,0,.62,0);
 box(g,len*.92,.22,banks>2?1.8:1.25,alu,0,.2,0);
 /* vilebrequin + poulie */
 anim.crank=new T.Group();anim.crank.position.set(0,.48,0);g.add(anim.crank);
 cyl(anim.crank,.09,len+.7,steel,0,0,0,'x');
 for(var cw=0;cw<per;cw++)box(anim.crank,.16,.52,.2,acc,-len/2+.35+cw*(len-.7)/Math.max(1,per-1||1),0,0);
 cyl(anim.crank,.34,.16,gold,len/2+.42,0,0,'x');
 cyl(anim.crank,.52,.14,dark,-len/2-.38,0,0,'x');
 for(var ft=0;ft<28;ft++){var fa=ft/28*Math.PI*2;
  box(anim.crank,.15,.11,.11,steel,-len/2-.38,Math.sin(fa)*.55,Math.cos(fa)*.55)}
 cyl(g,.2,.12,acc,len/2+.42,1.05,.34,'x');cyl(g,.15,.12,gold,len/2+.42,.55,-.42,'x');
 box(g,.05,1.15,.09,dark,len/2+.5,.78,.3,.5);box(g,.05,1.05,.09,dark,len/2+.5,.72,-.36,-.55);
 var flat=kind.indexOf('flat')===0;
 for(var bank=0;bank<banks;bank++){
  var side=banks===1?0:(bank%2?1:-1),row=banks===4?Math.floor(bank/2):0;
  var z0=banks===4?(bank-1.5)*.52:(banks===2?side*.42:0);
  var tilt=flat?side*1.25:(banks>1?side*.48:0);
  var head=box(g,len,.24,.5,alu,0,flat?.72:1.52+(banks===4?row*.24:0),flat?side*.82:(banks>1?side*.62:0),tilt);
  box(g,len*.96,.09,.42,acc,0,(flat?.72:1.68+(banks===4?row*.24:0)),flat?side*.86:(banks>1?side*.62:0),tilt);
  /* arbre à cames visible : lobes plus gros selon pièce */
  var cam=new T.Group();cam.position.set(0,flat?.98:1.78+(banks===4?row*.24:0),flat?side*.82:(banks>1?side*.62:0));anim.parts.cames.add(cam);anim.cams.push(cam);
  cyl(cam,.055,len*.94,steel,0,0,0,'x');
  for(var lb=0;lb<per;lb++){var lobe=box(cam,.14,.24+.1*st.moteur.cames,.2+.07*st.moteur.cames,st.moteur.cames?gold:steel,
    -len/2+.35+lb*(len-.7)/Math.max(1,per-1||1),.1,0);lobe.rotation.x=lb*1.7}
  for(var i2=0;i2<per;i2++){
   var idx=bank*per+i2;if(idx>=n)break;
   var x=-len/2+.35+i2*(len-.7)/Math.max(1,per-1||1);
   var sleeve=cyl(g,.21,.98,glass,x,flat?.62:1.16,flat?side*.58:z0,flat?'z':null);
   if(!flat&&banks>1)sleeve.rotation.x=tilt;
   var pist=new T.Group();pist.position.set(x,flat?.62:1.2,flat?side*.58:z0);g.add(pist);
   cyl(pist,.18,.17,st.moteur.cylindres?gold:alu,0,0,0,flat?'z':null);
   var rod=box(pist,.07,flat?.1:.62,.07,steel,0,flat?0:-.36,flat?-side*.3:0);
   cyl(g,.075,.3,steel,x-.09,flat?.95:1.86+(banks===4?row*.24:0),flat?side*.82:(banks>1?side*.62:0));
   cyl(g,.075,.3,steel,x+.09,flat?.95:1.86+(banks===4?row*.24:0),flat?side*.82:(banks>1?side*.62:0));
   var plug=cyl(g,.035,.34,red,x,flat?.78:1.72+(banks===4?row*.24:0),flat?side*.95:(banks>1?side*.86:.3));
   plug.rotation.x=flat?side*.7:.55;
   var man=cyl(anim.parts.echappement,.065,.72,st.moteur.echappement===2?gold:steel,
     x,.72,flat?side*.95:(banks===1?.55:side*.92));man.rotation.x=(banks===1?1:side)*.85;
   anim.pistons.push({mesh:pist,rod:rod,base:flat?side*.58:1.2,phase:idx*(Math.PI*2/Math.max(2,n))*2,axis:flat?'z':'y',side:side});
  }
  /* échappement : diamètre et nombre selon pièce */
  var exN=1+st.moteur.echappement;
  for(var e2=0;e2<exN;e2++)cyl(anim.parts.echappement,.085+.045*st.moteur.echappement,len*.92,
    st.moteur.echappement===2?gold:steel,0,.34+e2*.17,(banks===1?.62:side*1.02),'x');
 }
 /* admission : trompettes plus grosses/nombreuses selon cylindres */
 var trN=Math.min(8,2+st.moteur.cylindres*2+Math.floor(per/2));
 for(var tr=0;tr<trN;tr++){var cone=new T.Mesh(new T.CylinderGeometry(.16+.06*st.moteur.cylindres,.07,.5,18),
   st.moteur.cylindres?acc:alu);cone.position.set(-len/2+.45+tr*(len-.9)/Math.max(1,trN-1),1.92,0);
  anim.parts.cylindres.add(cone)}
 for(var rn=0;rn<trN;rn++){var run=cyl(anim.parts.cylindres,.075,.62,alu,
   -len/2+.45+rn*(len-.9)/Math.max(1,trN-1),1.62,0);run.rotation.x=.5}
 for(var bt=0;bt<per*2;bt++){var bolt=new T.Mesh(new T.CylinderGeometry(.045,.045,.06,6),steel);
  bolt.position.set(-len/2+.3+bt*(len-.6)/Math.max(1,per*2-1),.98,(banks>1?.8:.5));bolt.rotation.x=Math.PI/2;g.add(bolt)}
 /* rupteur : boîtier + LED selon niveau */
 box(anim.parts.rupteur,.62,.46,.18,dark,len/2+.15,1.35,.72);
 for(var led=0;led<=st.moteur.rupteur;led++){var s=new T.Mesh(new T.SphereGeometry(.07,14,14),led?red:gold);
  s.position.set(len/2-.02+led*.18,1.43,.84);anim.parts.rupteur.add(s)}
 g.position.y=.02;persoEngineAnim=anim;return g}

function initPerso3d(st){
 function start(){if(!window.THREE||!persoCanvas||!document.contains(persoCanvas))return;
  var T=window.THREE;
  if(!perso3d||perso3d.canvas!==persoCanvas){
   var renderer;try{renderer=new T.WebGLRenderer({canvas:persoCanvas,alpha:true,
    antialias:true,powerPreference:'high-performance'})}catch(e){
    var stage0=persoCanvas.parentNode;
    if(stage0&&!stage0.querySelector('.lfos-stagefail'))
     stage0.appendChild(el('p','lfos-stagefail','Aperçu 3D indisponible, réglages toujours utilisables.'));
    return}
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
   renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
   renderer.toneMappingExposure=1.12;
   var scene=new T.Scene();scene.fog=new T.Fog(0x07030f,9,18);
   var camera=new T.PerspectiveCamera(38,1,.5,30);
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
   var dragX=null,dragY=null;
   persoCanvas.addEventListener('pointerdown',function(e){dragX=e.clientX;dragY=e.clientY;persoSpin=false;
    try{persoCanvas.setPointerCapture(e.pointerId)}catch(_){}});
   persoCanvas.addEventListener('pointermove',function(e){if(dragX==null)return;
    persoAngle+=(e.clientX-dragX)*.014;
    persoTilt=Math.max(-.45,Math.min(.45,persoTilt+(e.clientY-dragY)*.006));
    dragX=e.clientX;dragY=e.clientY});
   persoCanvas.addEventListener('pointerup',function(){dragX=null;dragY=null});
   persoCanvas.addEventListener('pointercancel',function(){dragX=null;dragY=null});
  }
  var key=persoScreen+'|'+persoTab+'|'+JSON.stringify(st);
  if(perso3d.key!==key){perso3d.key=key;
   while(perso3d.holder.children.length){var old=perso3d.holder.children[0];
    perso3d.holder.remove(old);disposeGroup(old)}
   persoEngineAnim=null;perso3d.holder.add(persoEngineView()?buildPersoEngine(st):buildPersoCar(st));
   var big=persoEngineView()&&ENGINE_INFO[engineKind(st)][1]>=16;
   perso3d.holder.scale.set(big?.8:1,big?.8:1,big?.8:1);
   perso3d.camera.position.set(big?6.4:5.4,big?3.4:2.7,big?7:5.8);perso3d.camera.lookAt(0,.55,0);
   var nc=st.neon==='rainbow'?'#ff2bd6':st.neon;perso3d.ring.material.color.set(nc);perso3d.rim.color.set(nc)}
  if(perso3d.raf)return;
  function frame(t){perso3d.raf=0;
   if(!document.contains(persoCanvas)||root.hidden)return;
   var w=persoCanvas.clientWidth,h=persoCanvas.clientHeight;
   /* ignore les micro-variations de layout (<=2px) : resize = image effacee */
   if(w&&h&&(Math.abs(w-perso3d.w)>2||Math.abs(h-perso3d.h)>2)){perso3d.w=w;perso3d.h=h;
    perso3d.renderer.setSize(w,h,false);perso3d.camera.aspect=w/h;
    perso3d.camera.updateProjectionMatrix()}
   var dt=perso3d.last?Math.min(.25,(t-perso3d.last)/1000):0;perso3d.last=t;
   if(persoSpin&&!RM)persoAngle+=dt*.55;
   perso3d.holder.rotation.y=persoAngle;perso3d.holder.rotation.x=persoEngineView()?persoTilt:0;
   perso3d.holder.position.y=Math.sin(t*.0016)*.025;
   if(persoDraft&&persoDraft.neon==='rainbow'&&!persoEngineView()){perso3d.ring.material.color.setHSL((t*.00012)%1,1,.58);perso3d.rim.color.setHSL((t*.00012+.15)%1,1,.6)}
   if(persoEngineAnim&&persoEngineView()){
    updateRpm(dt);
    var rev=Math.min(9,.8+persoView.rpm/850);persoView.phase+=dt*rev*Math.PI*2;
    var amp=.13+.1*persoView.gaz;
    persoEngineAnim.pistons.forEach(function(p){
     if(p.axis==='rot')p.mesh.rotation.x=persoView.phase/3+p.phase;
     else if(p.axis==='z')p.mesh.position.z=p.base+Math.sin(persoView.phase+p.phase)*amp*p.side;
     else p.mesh.position.y=p.base+Math.sin(persoView.phase+p.phase)*amp});
    if(persoEngineAnim.crank)persoEngineAnim.crank.rotation.x=persoView.phase;
    persoEngineAnim.cams.forEach(function(c){c.rotation.x=persoView.phase/2});
    if(persoEngineAnim.rotor)persoEngineAnim.rotor.rotation.x=persoView.phase*2;
    Object.keys(persoEngineAnim.parts).forEach(function(k){var gr=persoEngineAnim.parts[k];
     var on=persoView.part===k&&Date.now()<persoView.until;
     var sc=on?1+.07*Math.sin(t*.02):1;gr.scale.set(sc,sc,sc);gr.position.y=on?.07*Math.abs(Math.sin(t*.012)):0});
    var rpmEl=document.querySelector('.lfos-rpm');
    if(rpmEl){var rv=Math.round(persoView.rpm/10)*10+' tr/min';
     if(rpmEl.textContent!==rv)rpmEl.textContent=rv}
   }
   perso3d.renderer.render(perso3d.scene,perso3d.camera);
   perso3d.raf=requestAnimationFrame(frame)}
  perso3d.raf=requestAnimationFrame(frame)}
 if(window.THREE)start();
 else loadScriptOnce(LFOS_BASE+'three.min.js').then(start).catch(function(){
  var stage=persoCanvas&&persoCanvas.parentNode;
  if(stage&&!stage.querySelector('.lfos-stagefail'))
   stage.appendChild(el('p','lfos-stagefail','Aperçu 3D indisponible, réglages toujours utilisables.'))})}

function buyEnginePart(p,lvl,focusKey){
 var sr=srSave(),ex=srExtra(),d=persoDraft,k=p[0],kind=CAR_ENGINE[d.car];
 var owned=ownedLevels(ex,kind,k,b0moteur(k));
 function b0moteur(key){return moteurForCar(ex,d.car)[key]}
 var price=owned.indexOf(lvl)>=0?0:p[3][lvl][2];
 var gain='+'+PART_SPD[k][lvl]+' km/h, accélération +'+PART_ACC[k][lvl]+' pour cent';
 if(price>sr.c){say('Achat refusé. '+p[1].replace(/^[^ ]+ /,'')+' '+p[3][lvl][0]+' coûte '+num(price)+
  ' cristaux, solde '+num(sr.c)+'. Aucun débit');showPerso(focusKey);return}
 sr.c-=price;
 if(!ex.moteurOwned[kind])ex.moteurOwned[kind]={};
 if(!Array.isArray(ex.moteurOwned[kind][k]))ex.moteurOwned[kind][k]=owned.slice();
 if(ex.moteurOwned[kind][k].indexOf(lvl)<0)ex.moteurOwned[kind][k].push(lvl);
 var m=moteurForCar(ex,d.car);m[k]=lvl;
 ex.moteurByEngine[kind]=cloneState(m);ex.moteur=cloneState(m);
 srWrite(sr,ex);
 persoBase.moteur=cloneState(m);persoDraft.moteur=cloneState(m);
 persoListenKind=null;persoView.part=k;persoView.until=Date.now()+2600;
 say((price?'Acheté et installé : ':'Installé gratuitement, pièce déjà possédée : ')+
  p[1].replace(/^[^ ]+ /,'')+' '+p[3][lvl][0]+' sur le moteur '+ENGINE_INFO[kind][0]+'. '+gain+
  '. Solde restant '+num(sr.c)+' cristaux');
 showPerso(focusKey);
 setThrottle(Math.max(persoView.manual,.55),false);
 persoReleaseTimeout=setTimeout(function(){persoReleaseTimeout=null;if(!persoView.held)releaseThrottle()},1800)}
function buyTune(i,lvl,focusKey){
 var sr=srSave(),ex=srExtra();
 var price=lvl<=ex.tuneOwned[i]?0:lvl*120;
 if(price>sr.c){say('Achat refusé. '+TUNE[i][0]+' niveau '+lvl+' coûte '+num(price)+
  ' cristaux, solde '+num(sr.c)+'. Aucun débit');showPerso(focusKey);return}
 sr.c-=price;ex.tune[i]=lvl;ex.tuneOwned[i]=Math.max(ex.tuneOwned[i],lvl);
 srWrite(sr,ex);persoBase.tune=ex.tune.slice();persoDraft.tune=ex.tune.slice();
 say((price?'Acheté et installé : ':'Installé gratuitement, déjà possédé : ')+TUNE[i][0]+
  ' niveau '+lvl+'. Solde restant '+num(sr.c)+' cristaux');
 showPerso(focusKey)}

function showPerso(focusKey){screen.innerHTML='';dock.hidden=true;lastApp='perso';
 var w=winTitle('🎨 Personnalisation');
 var sr=srSave(),ex=srExtra(),cars=ownedCars(sr);persoInit(sr,ex,cars);
 var b=persoBase,d=persoDraft,shown=persoCompare==='avant'?b:d;
 var stock=cloneState(d);stock.tune=[0,0,0,0];stock.moteur={cames:0,cylindres:0,echappement:0,turbo:0,rupteur:0};
 var bs=persoStats(stock),ds=persoStats(d),cost=persoCost(),changes=persoChanges();
 var info=ENGINE_INFO[engineKind(d)];
 var chips=el('div','lfos-chips');
 chips.innerHTML='<span class="lfos-chip">💎 <b>'+num(sr.c)+'</b></span><span class="lfos-chip">🏎️ '+cars.length+'/27</span><span class="lfos-chip">⚙️ '+escT(info[0])+'</span>';
 chips.setAttribute('aria-label',num(sr.c)+' cristaux, '+cars.length+' voitures sur 27, moteur '+info[0]);
 w.appendChild(chips);
 function navCar(dir){var i=cars.indexOf(d.car);if(i<0)i=0;
  var ni=cars[(i+dir+cars.length)%cars.length];d.car=ni;persoListenKind=null;
  persoCompare='apres';persoView.manual=0;d.moteur=moteurForCar(ex,ni);
  b.moteur=cloneState(d.moteur);persoView.rpm=ENGINE_INFO[engineKind(d)][2];
  try{localStorage.setItem('f1mode',String(ni))}catch(e){}
  say(CARS[ni]+', voiture '+(cars.indexOf(ni)+1)+' sur '+cars.length+
   ', moteur '+ENGINE_INFO[engineKind(d)][0]+', '+persoStats(d).spd+' kilomètres-heure');
  showPerso(dir>0?'car-next':'car-prev')}
 persoNavFn=navCar;
 if(persoScreen==='accueil'){
  persoStage(w,shown,sr);
  var carbar=el('div','lfos-carbar');
  var prev=el('button','lfos-carnav','‹');prev.dataset.focus='car-prev';
  prev.setAttribute('aria-label','Voiture précédente');prev.addEventListener('click',function(){navCar(-1)});
  var pos=el('div','lfos-carpos');pos.innerHTML=(cars.indexOf(d.car)+1)+' / '+cars.length+
   '<small>glisse sur la voiture</small>';
  pos.setAttribute('aria-label','Voiture '+(cars.indexOf(d.car)+1)+' sur '+cars.length);
  var next=el('button','lfos-carnav','›');next.dataset.focus='car-next';
  next.setAttribute('aria-label','Voiture suivante');next.addEventListener('click',function(){navCar(1)});
  carbar.appendChild(prev);carbar.appendChild(pos);carbar.appendChild(next);w.appendChild(carbar);
  var perf0=el('div','lfos-perf');
  perf0.innerHTML='<div>🏎️ '+ds.spd+' km/h<small>vitesse</small></div>'+
   '<div>🚀 '+(ds.accPct>=0?'+':'')+ds.accPct+'%<small>accélération</small></div>'+
   '<div>🛞 '+(ds.gripPct>=0?'+':'')+ds.gripPct+'%<small>adhérence</small></div>';
  perf0.setAttribute('aria-label','Performances : vitesse '+ds.spd+
   ' kilomètres-heure, accélération plus '+ds.accPct+' pour cent, adhérence plus '+ds.gripPct+' pour cent');
  w.appendChild(perf0);
  var cust=el('button','lfos-customize','🎨 Personnaliser');cust.dataset.focus='customize';
  cust.setAttribute('aria-label','Personnaliser '+CARS[d.car]);
  cust.addEventListener('click',function(){persoScreen='menu';persoTab='esthetique';
   say('Personnaliser '+CARS[d.car]+'. Esthétique');showPerso('tab-esthetique')});
  w.appendChild(cust);
  w.appendChild(row('🏠 Bureau','',function(){stopPersoEngine(false);
   persoView.manual=0;showDesk()}));
  screen.appendChild(w);
  var f0=focusKey?w.querySelector('[data-focus="'+focusKey+'"]'):null;
  if(f0)f0.focus();else{var h0=w.querySelector('h2');h0.tabIndex=-1;h0.focus()}
  return}
 var tabs=el('div','lfos-tabs lfos-tabs4');tabs.setAttribute('role','group');
 tabs.setAttribute('aria-label','Catégories de personnalisation');
 [['esthetique','🎨 Esthétique'],['moteur','⚙️ Moteur'],['ecoute','🎧 Écoute'],['pieces','🔧 Pièces']].forEach(function(t){
  pBtn(tabs,'tab-'+t[0],t[1],persoTab===t[0]?'Catégorie affichée, choisie':'Afficher cette catégorie',
   persoTab===t[0],function(){persoTab=t[0];
    if(t[0]==='esthetique'){stopPersoEngine(false);persoListenKind=null}
    if(t[0]==='moteur'||t[0]==='ecoute')persoSpin=false;
    say(t[1].replace(/^[^ ]+ /,'')+', catégorie choisie');showPerso('tab-'+t[0])})});
 w.appendChild(tabs);
 persoStage(w,shown,sr);
 var perf=el('div','lfos-perf');
 perf.innerHTML='<div>🏎️ '+bs.spd+' → '+ds.spd+' km/h<small>'+(ds.spd-bs.spd>=0?'+':'')+(ds.spd-bs.spd)+' km/h</small></div>'+
  '<div>🚀 '+(bs.accPct>=0?'+':'')+bs.accPct+'% → '+(ds.accPct>=0?'+':'')+ds.accPct+'%<small>accélération</small></div>'+
  '<div>🛞 '+(bs.gripPct>=0?'+':'')+bs.gripPct+'% → '+(ds.gripPct>=0?'+':'')+ds.gripPct+'%<small>adhérence</small></div>';
 perf.setAttribute('aria-label','Performances origine vers actuel : vitesse '+bs.spd+' vers '+ds.spd+' kilomètres-heure, accélération plus '+ds.accPct+' pour cent, adhérence plus '+ds.gripPct+' pour cent');
 w.appendChild(perf);
 var apply=el('section','lfos-apply');
 apply.innerHTML='<div><strong>'+(changes.length?changes.length+' changement'+(changes.length>1?'s':'')+' en aperçu':'Aucun changement')+'</strong><span>'+
  (cost?'💎 '+num(cost)+' · restera 💎 '+num(sr.c-cost):'Gratuit')+'</span></div>';
 var ab=el('div','lfos-applybtns');
 pBtn(ab,'apply','✅ Appliquer',cost?num(cost)+' cristaux':'Gratuit',false,function(){
  if(!changes.length){say('Aucun changement à appliquer');return}
  if(sr.c<cost){shake(apply);say('Pas assez de cristaux. Il manque '+num(cost-sr.c)+' cristaux');return}
  sr.c-=cost;ex.custom.peinture=d.peinture;ex.custom.neon=d.neon;ex.style=d.style;
  ex.custom.jantes=d.jantes;ex.custom.aileron=d.aileron;if(ex.custom.aileronOwned.indexOf(d.aileron)<0)ex.custom.aileronOwned.push(d.aileron);ex.custom.plaque=d.plaque;
  ex.tune=d.tune.slice();ex.moteur=cloneState(d.moteur);ex.moteurByEngine[CAR_ENGINE[d.car]]=cloneState(d.moteur);if(d.repair)ex.dmg=0;
  try{if(d.car<26)localStorage.setItem('f1mode',String(d.car))}catch(e){}
  srWrite(sr,ex);persoBase=persoSnapshot(sr,ex,d.car);persoDraft=cloneState(persoBase);
  persoCompare='apres';say('Personnalisation appliquée. '+changes.join('. ')+'. Solde '+num(sr.c)+' cristaux');showPerso('apply')});
 pBtn(ab,'cancel','↩️ Annuler','Rien payé',false,function(){
  persoDraft=cloneState(persoBase);persoCompare='apres';say('Aperçu annulé, rien payé');showPerso('cancel')});
 apply.appendChild(ab);
 if(changes.length){var ul=el('ul','lfos-changes');
  changes.forEach(function(c){ul.appendChild(el('li','',c))});apply.appendChild(ul)}
 if(persoTab==='esthetique')w.appendChild(apply);
 var body=el('section','lfos-pbody');w.appendChild(body);
 if(persoTab==='esthetique'){
  pHead(body,'🎨 Peinture');
  var pg=el('div','lfos-dots');body.appendChild(pg);
  PAINTS.forEach(function(p){dotBtn(pg,'paint-'+p[0],'Peinture '+p[1].toLowerCase(),p[2]?p[2]+' cristaux':'Gratuit',d.peinture===p[0],
   function(){d.peinture=p[0];persoCompare='apres';say('Peinture '+p[1]+' choisie, aperçu 3D');showPerso('paint-'+p[0])},
   p[0]==='origine'?PAINT0[d.car]:p[0])});
  pHead(body,'💡 Néons');
  var ng=el('div','lfos-dots');body.appendChild(ng);
  NEONS.forEach(function(n){dotBtn(ng,'neon-'+n[0],'Néon '+n[1],'Gratuit',d.neon===n[0],
   function(){d.neon=n[0];persoCompare='apres';say('Néon '+n[1]+' choisi, aperçu 3D');showPerso('neon-'+n[0])},n[0])});
  pHead(body,'🪽 Ailerons 3D');
  var wg=el('div','lfos-optgrid');body.appendChild(wg);
  if(!wingCompatible(d.car))pBtn(wg,'aileron-none','🪽 Aileron d’origine','Non compatible avec cette voiture',true,
   function(){say('Aileron non compatible avec '+CARS[d.car]+', aileron d’origine gardé')});
  else WINGS.forEach(function(wg2,i){var owned=(b.aileronOwned||[]).indexOf(i)>=0;
   pBtn(wg,'aileron-'+i,'🪽 '+wg2[0],wg2[2]+' · '+(owned?'déjà possédé, gratuit':wg2[1]?wg2[1]+' cristaux':'Gratuit'),
   d.aileron===i,function(){d.aileron=i;persoCompare='apres';persoAngle=Math.PI-.65;
    say(wg2[0]+' choisi, aperçu 3D arrière');showPerso('aileron-'+i)})});
  pHead(body,'🛞 Roues');
  var jg=el('div','lfos-optgrid');body.appendChild(jg);
  JANTES.forEach(function(j,i){pBtn(jg,'jantes-'+i,'🛞 '+j,'Gratuit',d.jantes===i,
   function(){d.jantes=i;persoCompare='apres';say(j+' en aperçu');showPerso('jantes-'+i)})});
  pHead(body,'🔢 Plaque');
  var lab=el('label','lfos-platelab','Texte de la plaque');
  var inp=el('input','lfos-plate');inp.value=d.plaque;inp.maxLength=10;
  inp.setAttribute('aria-label','Texte de la plaque');
  inp.addEventListener('input',function(){d.plaque=String(inp.value||'').toUpperCase()
   .replace(/[^A-Z0-9 \-]/g,'').slice(0,10)||'FORTUNA'});
  lab.appendChild(inp);body.appendChild(lab);
  pBtn(body,'plate-see','👁️ Voir la plaque','Arrière 3D',false,function(){persoCompare='apres';persoAngle=Math.PI-.55;
    say('Plaque '+d.plaque+' en aperçu');showPerso('plate-see')});
  pHead(body,'🎨 Style circuits');
  var sg=el('div','lfos-optgrid');body.appendChild(sg);
  ['Néon','Or','Glace','Feu'].forEach(function(st){pBtn(sg,'style-'+st,'🎨 '+st,'Gratuit',d.style===st,
   function(){d.style=st;persoCompare='apres';say('Style '+st+' en aperçu');showPerso('style-'+st)})});
  pHead(body,'🛠️ Réparation');
  var rg=el('div','lfos-optgrid');body.appendChild(rg);
  pBtn(rg,'repair-no','🩹 Garder les dégâts',b.dmg+' % · gratuit',!d.repair,function(){d.repair=false;showPerso('repair-no')});
  pBtn(rg,'repair-yes','🛠️ Réparer',b.dmg?'💎 '+num(b.dmg*2):'Déjà propre',d.repair,function(){
   d.repair=true;persoCompare='apres';say(b.dmg?'Réparation en aperçu':'Voiture déjà propre');showPerso('repair-yes')});
 }
 if(persoTab==='moteur'){
  var status=el('p','lfos-engstatus','⚙️ '+info[0]+' · 🔥 gaz à droite');
  status.setAttribute('aria-live','polite');body.appendChild(status);
  var tg2=el('div','lfos-optgrid');body.appendChild(tg2);
  pBtn(tg2,'gaz-up2','🔥 Monter le gaz','+20 %',false,function(){setThrottle(persoView.manual+.2,true)});
  pBtn(tg2,'gaz-down2','⬇️ Descendre le gaz','−20 %',false,function(){setThrottle(persoView.manual-.2,true)});
  pBtn(tg2,'eng-idle','🔊 Ralenti',info[0],false,function(){testPersoEngine('ralenti',status)});
  pBtn(tg2,'eng-stop','⏹️ Couper','Son et gaz à zéro',false,function(){
   persoView.manual=0;persoListenKind=null;throttlePaint();stopPersoEngine(true);status.textContent='⏹️ Coupé'});
 }
 if(persoTab==='ecoute'){
  pHead(body,'🎧 Moteurs');
  var lg=el('div','lfos-listen');body.appendChild(lg);
  LISTEN_ENGINES.forEach(function(kind){var ei=ENGINE_INFO[kind];
   pBtn(lg,'listen-'+kind,ei[0],'Écouter, barre de gaz à droite',activeKind()===kind,function(){
    unlockPersoAudio();persoListenKind=kind;persoSpin=false;
    persoView.rpm=Math.max(persoView.rpm,ei[2]);
    say('Écoute libre '+ei[0]+', barre de gaz à droite du moteur');
    showPerso('listen-'+kind);setThrottle(Math.max(persoView.manual,.45),false)})});
  pBtn(body,'listen-car','🏎️ Moteur de la voiture',ENGINE_INFO[engineKind(d)][0],!persoListenKind,function(){
   unlockPersoAudio();persoListenKind=null;say('Moteur de la voiture, '+ENGINE_INFO[engineKind(d)][0]);
   showPerso('listen-car');setThrottle(Math.max(persoView.manual,.45),false)});
 }
 if(persoTab==='pieces'){
  pHead(body,'🔧 Pièces moteur');
  ENGINE_PARTS.forEach(function(p){var k=p[0];
   pHead(body,p[1]);
   var eg=el('div','lfos-optgrid');body.appendChild(eg);
   var owned=ownedLevels(ex,CAR_ENGINE[d.car],k,b.moteur[k]);
   p[3].forEach(function(o,lvl){var isOwned=owned.indexOf(lvl)>=0;
    var price=isOwned?0:o[2];
    var gain='+'+PART_SPD[k][lvl]+' km/h · 🚀 +'+PART_ACC[k][lvl]+'%';
    pBtn(eg,'engine-'+k+'-'+lvl,o[0],gain+' · '+(d.moteur[k]===lvl?'installée':price?'💎 '+num(price)+' · acheter et installer':'possédée · installer gratuitement'),
     d.moteur[k]===lvl,function(){buyEnginePart(p,lvl,'engine-'+k+'-'+lvl)})})});

  pHead(body,'🔧 Tuning performances');
  TUNE.forEach(function(t,i){pHead(body,'🔧 '+t[0]);
   var tg=el('div','lfos-optgrid lfos-optgrid4');body.appendChild(tg);
   [0,1,2,3].forEach(function(lvl){var price=lvl<=ex.tuneOwned[i]?0:lvl*120;
    var gain=i===0?'+'+lvl*8+' km/h':i===1?'🚀 +'+Math.round((Math.pow(1.13,lvl)-1)*100)+'%':
     i===2?'🛞 +'+lvl*9+'%':'+'+lvl*5+' km/h · 🛞 +'+lvl*4+'%';
    pBtn(tg,'tune-'+i+'-'+lvl,'Niveau '+lvl,gain+' · '+(d.tune[i]===lvl?'installé':price?'💎 '+num(price)+' · acheter et installer':'possédé · installer gratuitement'),
     d.tune[i]===lvl,function(){buyTune(i,lvl,'tune-'+i+'-'+lvl)})})});
 }
 w.appendChild(row('🏎️ Mes voitures','',function(){stopPersoEngine(false);
  persoView.manual=0;persoListenKind=null;persoScreen='accueil';
  say('Mes voitures');showPerso('customize')}));
 w.appendChild(row('🏠 Bureau',changes.length?'Aperçu gardé':'',function(){
  stopPersoEngine(false);persoView.manual=0;showDesk();
  if(changes.length)say('Retour au bureau. Aperçu gardé, rien appliqué')}));
 screen.appendChild(w);
 var f=focusKey?w.querySelector('[data-focus="'+focusKey+'"]'):null;
 if(f)f.focus();else{var h=w.querySelector('h2');h.tabIndex=-1;h.focus()}
}

var RIVAUX=[['🌱','Rookie Néon',10],['🔥','Kobra',25],['🌸','Sakura Drift',45],
 ['⚡','Zephyr',65],['👑','Le Roi de la Route',85],['☠️','Spectre',100]];
function showChampionnat(){screen.innerHTML='';dock.hidden=true;var w=winTitle('🏆 Championnat');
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
  function(){lastApp='perso';persoScreen='accueil';persoTab='esthetique';persoListenKind=null;showPerso()}));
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
function showShop(){screen.innerHTML='';dock.hidden=false;lastApp='boutique';
 if(!document.getElementById('lfShopCss')){var css=document.createElement('style');css.id='lfShopCss';css.textContent=
 '.lfshop-hero{border-radius:26px;padding:22px 18px;margin:0 0 14px;background:linear-gradient(145deg,#ffd94d,#ff7a1f 48%,#ff2bd6 105%);color:#1c0b3d;box-shadow:0 18px 44px #000a,0 0 34px #ffd94d55;position:relative;overflow:hidden}'+
 '.lfshop-hero b{font-size:27px;display:block}.lfshop-hero span{font-weight:800}'+
 '.lfshop-games{display:flex;gap:9px;overflow-x:auto;padding:4px 2px 12px;scrollbar-width:none}'+
 '.lfshop-game{flex:0 0 auto;border:2px solid #ffffff33;background:rgba(255,255,255,.09);color:#fff;border-radius:20px;padding:12px 15px;font:inherit;font-size:16px;font-weight:900;cursor:pointer}'+
 '.lfshop-game.on{background:linear-gradient(160deg,#ffe082,#f9a825);color:#221a00;border-color:#ffd94d;box-shadow:0 8px 22px #0009,0 0 18px #ffd94d66}'+
 '.lfshop-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
 '.lfshop-item{position:relative;border:1px solid #ffffff3d;border-radius:24px;padding:20px 12px 15px;color:#fff;font:inherit;cursor:pointer;text-align:center;overflow:hidden;box-shadow:0 14px 30px #0009,inset 0 1px 0 #fff6;transition:transform .14s}'+
 '.lfshop-item:active{transform:scale(.96)}.lfshop-item .ic{font-size:52px;display:block;filter:drop-shadow(0 8px 14px #000a)}'+
 '.lfshop-item .nm{display:block;font-size:17px;font-weight:1000;margin:8px 0 3px}.lfshop-item .ds{display:block;font-size:13px;color:#e9e2ff;min-height:32px}'+
 '.lfshop-price{display:inline-block;margin-top:9px;padding:8px 16px;border-radius:999px;background:linear-gradient(160deg,#fff3b0,#ffd94d 55%,#f9a825);color:#221a00;font-weight:1000;font-size:17px;box-shadow:0 6px 16px #0008}'+
 '.lfshop-badge{position:absolute;top:10px;left:-30px;transform:rotate(-32deg);background:#ff2bd6;color:#fff;font-size:11px;font-weight:1000;padding:5px 34px;letter-spacing:.06em}'+
 '.lfshop-soon{display:block;margin-top:7px;font-size:12px;font-weight:900;letter-spacing:.12em;color:#ffe9a8}';
 document.head.appendChild(css)}
 var GAMES=[
  ['🏎️ Street Racing','#7c3aed,#1e1b4b',[
   ['💎','500 cristaux','Pour ta prochaine voiture','1,99 €',''],
   ['💎','1 500 cristaux','Le pack des pilotes','2,99 €','POPULAIRE'],
   ['👑','5 000 cristaux','Le coffre de l’empereur','5 €','MEILLEUR RAPPORT'],
   ['🔧','Pièce exclusive','Introuvable en jouant','2 €','EXCLUSIF'],
   ['🏎️','Moteur exclusif','Un son que personne d’autre n’a','5 €','EXCLUSIF'],
   ['👑','Voiture exclusive','Achetable seulement, jamais gagnée','10 €','EXCLUSIF'],
   ['🎁','Grille de cadeaux','3 cases à ouvrir','1,99 €',''],
   ['🎁','3 grilles de cadeaux','Triple chance','2,99 €','POPULAIRE'],
   ['🟣','Pack rare','Voiture possible : 1 %','2 €',''],
   ['🌟','Pack légendaire','Voiture possible : 8 %','5 €','MEILLEUR RAPPORT'],
   ['🌟','3 packs légendaires','Le trésor complet','10 €','']]],
  ['🎰 FORTUNA','#b8860b,#3a2400',[
   ['🪙','500 jetons','Jetons fictifs, non convertibles','1,99 €',''],
   ['🪙','1 500 jetons','Pour tenir la soirée','2,99 €','POPULAIRE'],
   ['💎','5 000 jetons','Le tapis des rois','5 €','MEILLEUR RAPPORT'],
   ['👑','Abonnement','1 000 jetons à minuit au lieu de 500','3 à 4 €/mois','VIP']]],
  ['🔥 Flammes','#dc2626,#450a0a',[
   ['🔫','Chargeur XL','Tire plus longtemps sans recharger','1,99 €',''],
   ['💥','Puissance +','Des balles qui font mal','2 €','POPULAIRE'],
   ['🎯','Viseur personnalisé','Ton style, ta précision','1,99 €',''],
   ['🎨','Personnalisation','Une arme unique, la tienne','2 €',''],
   ['👑','Pack complet','Toutes les améliorations','5 €','MEILLEUR RAPPORT']]],
  ['🎁 Cadeaux','#db2777,#500724',[
   ['🎁','Grille de cadeaux','3 cases à ouvrir','1,99 €',''],
   ['🎁','3 grilles','Triple chance','2,99 €','POPULAIRE'],
   ['🟣','Pack rare','Voiture possible : 1 %','2 €',''],
   ['🌟','Pack légendaire','Voiture possible : 8 %','5 €','MEILLEUR RAPPORT'],
   ['🌟','3 packs légendaires','Le trésor complet','10 €','']]],
  ['💍 Anneau Noir','#334155,#020617',[
   ['💍','5 vies','Reprends le combat sans attendre','Bientôt','']]]];
 var w=winTitle('🛒 Boutique');
 var hero=el('section','lfshop-hero');hero.setAttribute('aria-label','Boutique de l’empire. Aucun paiement pour le moment, articles bientôt.');
 hero.innerHTML='<b>👑 Boutique de l’empire</b><span>Choisis un jeu, vois ses trésors. Aucun paiement pour le moment.</span>';w.appendChild(hero);
 var gamesRow=el('div','lfshop-games');gamesRow.setAttribute('role','group');gamesRow.setAttribute('aria-label','Jeux de la boutique');
 var grid=el('div','lfshop-grid');
 function render(gi){grid.innerHTML='';var g=GAMES[gi];
  gamesRow.querySelectorAll('button').forEach(function(b,j){b.classList.toggle('on',j===gi);
   b.setAttribute('aria-label',GAMES[j][0].replace(/^\S+\s/,'')+(j===gi?', choisi':''))});
  g[2].forEach(function(it){var b=el('button','lfshop-item');
   b.style.background='linear-gradient(160deg,'+g[1]+')';
   b.setAttribute('aria-label',it[1]+'. '+it[2]+'. '+it[3]+'. Bientôt, aucun paiement pour le moment.');
   b.innerHTML=(it[4]?'<span class="lfshop-badge">'+it[4]+'</span>':'')+
    '<span class="ic" aria-hidden="true">'+it[0]+'</span><span class="nm">'+it[1]+'</span>'+
    '<span class="ds">'+it[2]+'</span><span class="lfshop-price">'+it[3]+'</span><span class="lfshop-soon">BIENTÔT</span>';
   b.addEventListener('click',function(){say(it[1]+', '+it[3]+'. Bientôt. Aucun paiement pour le moment.')});
   grid.appendChild(b)});
  say('Boutique '+g[0].replace(/^\S+\s/,'')+' : '+g[2].length+' articles. Touche un article pour son prix.')}
 GAMES.forEach(function(g,gi){var b=el('button','lfshop-game',g[0]);
  b.addEventListener('click',function(){render(gi)});gamesRow.appendChild(b)});
 w.appendChild(gamesRow);w.appendChild(grid);backRow(w);finishWin(w);render(0)}
function showControl(){screen.innerHTML='';dock.hidden=false;
 var w=winTitle('🎛️ Centre de contrôle');
 w.appendChild(row('📻 Radio','Stations, pause, volume',showRadio));
 w.appendChild(row('🎁 Événement du jour',eventText(),showEvent));
 w.appendChild(row('🏛️ Ancien accueil','Revoir l’écran d’accueil d’avant, sans rien perdre',showOldHome));
 w.appendChild(row('🔒 Verrouiller','Retour à l’écran de verrouillage',showLock));
 screen.appendChild(w);var f=w.querySelector('button');if(f)f.focus();}
var backOs=null;
function showOldHome(){oldHomeOpen=true;root.hidden=true;
 var h=document.getElementById('home');if(h)h.hidden=false;
 if(!backOs){backOs=el('button','','👑 Retour au système');
  backOs.setAttribute('aria-label','Retour au système Légendes Fortuna OS');
  backOs.style.cssText='position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:210;min-height:56px;padding:14px 20px;border-radius:999px;border:2px solid #ffd94d;background:#1c0b3d;color:#fff;font-size:16px;font-weight:900;cursor:pointer';
  backOs.addEventListener('click',function(){oldHomeOpen=false;
   backOs.hidden=true;var hh=document.getElementById('home');if(hh&&!hh.hidden)hh.hidden=true;
   root.hidden=false;showDesk();say('Retour au bureau du système')});
  document.body.appendChild(backOs)}
 backOs.hidden=false;backOs.focus();
 say('Ancien accueil affiché. Bouton Retour au système en bas pour revenir au bureau.')}

/* Guide : cartes courtes, grandes images, aucun roman.
   Chaque carte dit l'essentiel et ouvre le bon endroit. */
function showGuide(){screen.innerHTML='';dock.hidden=false;applyWallpaper();
 var w=winTitle('🧭 Guide');
 var hero=el('section','lfos-guidehero');
 hero.innerHTML='<img src="logo.svg" alt=""><strong>Tout comprendre, vite.</strong><span>Touche une carte.</span>';
 hero.setAttribute('aria-label','Guide Légendes Fortuna. Touche une carte pour comprendre et ouvrir le bon endroit.');
 w.appendChild(hero);
 var cards=[
  ['💎','Cristaux','Gagnés en course. Ils achètent voitures, pièces, grilles et packs.','Ouvrir Cadeaux','linear-gradient(160deg,#7c3aed,#1c0b3d)',function(){openApp(appById('cadeaux'))}],
  ['🎁','Cadeaux','9 cases, tu en ouvres 3. Une voiture secrète peut tomber.','Ouvrir Cadeaux','linear-gradient(160deg,#db2777,#500724)',function(){openApp(appById('cadeaux'))}],
  ['🎁','Grilles gratuites','En jouant hors casino : 300 points d’activité = 1 grille offerte.','Voir mes cadeaux','linear-gradient(160deg,#059669,#022c22)',function(){openApp(appById('cadeaux'))}],
  ['🪙','Jetons casino','500 gratuits à minuit. Casino isolé : jamais en argent, jamais ailleurs.','Ouvrir Royal Fortuna','linear-gradient(160deg,#d97706,#451a03)',function(){openApp(appById('casino'))}],
  ['👑','5 profils','Principal = tout. Chaque jeu = ses infos seulement. Course = un seul profil.','Ouvrir le profil','linear-gradient(160deg,#b45309,#2a1150)',function(){openApp(appById('profil'))}],
  ['🛒','Boutique','Prix affichés, bientôt. Aucun paiement branché pour le moment.','Voir la boutique','linear-gradient(160deg,#ff7a1f,#831843)',function(){showShop()}],
  ['🏎️','Course en trois','Street Racing, Personnalisation, Championnat : une application, toujours ensemble.','Ouvrir Street Racing','linear-gradient(160deg,#be185d,#1e1b4b)',function(){openApp(appById('street'))}],
  ['✨','Accueil à ton goût','Fonds d’écran, plus joué en premier, ordre manuel : dans Réglages.','Ouvrir les réglages','linear-gradient(160deg,#2563eb,#111827)',function(){openApp(appById('reglages'))}],
  ['✈️','Hors connexion','Ouvre une fois en ligne. Ensuite, mode avion : les jeux restent là.','Retour au bureau','linear-gradient(160deg,#0284c7,#082f49)',function(){showDesk()}],
  ['💍','Vies Anneau Noir','Idée bientôt : racheter des vies pour repartir sans attendre.','Ouvrir L’Anneau Noir','linear-gradient(160deg,#6d28d9,#170b2e)',function(){openApp(appById('anneau'))}]];
 var g=el('div','lfos-guidegrid');g.setAttribute('role','group');
 g.setAttribute('aria-label','Cartes du guide');
 cards.forEach(function(c){var b=el('button','lfos-guidecard');
  b.style.background=c[4];
  b.innerHTML='<span class="lfos-guideico" aria-hidden="true">'+c[0]+'</span><strong>'+c[1]+'</strong><small>'+c[2]+'</small><span class="lfos-guidego">'+c[3]+'</span>';
  b.setAttribute('aria-label',c[1]+'. '+c[2]+' '+c[3]+'.');
  b.addEventListener('click',c[5]);g.appendChild(b)});
 w.appendChild(g);backRow(w);finishWin(w);
 say('Guide. '+cards.length+' cartes courtes : cristaux, cadeaux, jetons, profils, boutique.')}
function openProfil(){
 var ok=false;try{if(window.lfTab){lfTab('profil');
   ok=!document.getElementById('profil').hidden}}catch(e){}
 if(!ok){root.hidden=false;showDesk();
  shake(root.querySelector('[data-app="'+(lastApp||'profil')+'"]'));
  say('Le Profil n’a pas pu s’ouvrir, retour au bureau');return}
 root.hidden=true;
 var back=document.getElementById('lfProfileBack');if(back)back.focus()}
function openReglages(){
 /* Reglages separes du Profil : vrais reglages, langue tout en haut. */
 var ok=false;try{if(window.lfTab){lfTab('reglages');
   ok=!document.getElementById('reglages').hidden}}catch(e){}
 if(!ok){root.hidden=false;showDesk();
  shake(root.querySelector('[data-app="reglages"]'));
  say('Les Réglages n’ont pas pu s’ouvrir, retour au bureau');return}
 root.hidden=true;window.scrollTo(0,0);
 var back=document.getElementById('lfReglagesBack');if(back)back.focus()}
function openApp(a){countApp(a[0]);if(['street','flammes','casino','anneau','profil','reglages','radio'].indexOf(a[0])>=0)stopMenuMusic();
 if(a[0]!=='perso')stopPersoEngine(false);
 if(a[0]==='perso'){lastApp='perso';persoScreen='accueil';persoTab='esthetique';persoListenKind=null;return showPerso()}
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
 if(a[0]==='guide')return showGuide();
 if(a[0]==='profil')return openProfil();
 if(a[0]==='reglages')return openReglages();
 var ok=false;try{if(window.openGame){openGame(a[0],a[2]);
   ok=!document.getElementById('player').hidden}}catch(e){}
 if(ok){root.hidden=true}
 else{root.hidden=false;showDesk();
  shake(root.querySelector('[data-app="'+a[0]+'"]'));
  say(a[2]+' n’a pas pu s’ouvrir, retour au bureau')}}
/* Synchronisation sans fantôme : jeu ou profil ouvert = OS caché ;
   retour accueil existant = bureau OS, ancien accueil gardé caché. */
function sync(){if(oldHomeOpen){root.hidden=true;return}
 var player=document.getElementById('player'),profil=document.getElementById('profil'),
     reglages=document.getElementById('reglages'),home=document.getElementById('home');
 var appOpen=(player&&!player.hidden)||(profil&&!profil.hidden)||(reglages&&!reglages.hidden);
 if(appOpen){if(!root.hidden)root.hidden=true}
 else{if(home&&!home.hidden)home.hidden=true;
  if(root.hidden){root.hidden=false;showDesk();startMenuMusic();tick();
   var a=appById(lastApp);if(a)fly(fullRect(),iconRect(lastApp),a,true)}}}
['player','profil','reglages','home'].forEach(function(id){var e=document.getElementById(id);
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
{var h=document.getElementById('home');if(h&&!h.hidden)h.hidden=true;applyWallpaper();showLock();
 /* OS monté : on lève l'écran noir anti-flash seulement maintenant. */
 if(window.__lfBootTimer)clearTimeout(window.__lfBootTimer);
 document.documentElement.classList.remove('lf-boot')}
})();
