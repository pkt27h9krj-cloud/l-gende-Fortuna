/* Direction par inclinaison du telephone (gyroscope DeviceOrientation).
   Street Racing. Permission iOS uniquement sur geste
   utilisateur (bouton), calibration du centre, zone morte, sensibilite
   reglable et memorisee. Aucun son, aucune voix du telephone ici. */
(function(){
"use strict";
var sens=1.4;try{var _s=parseFloat(localStorage.getItem("lf_tilt_sens"));if(!localStorage.getItem("lf_tilt_v20")){localStorage.setItem("lf_tilt_v20","1");if(!_s||_s<=1){_s=1.4;localStorage.setItem("lf_tilt_sens","1.4")}}sens=Math.min(2,Math.max(.5,_s||1.4))}catch(e){}
var T={enabled:false,listening:false,value:0,deg:0,raw:null,base:null,angle:null,last:0,sens:sens,lastSay:null,state:"off"};
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function screenAngle(){try{if(screen.orientation&&typeof screen.orientation.angle==="number")return screen.orientation.angle}catch(e){}
 return window.orientation||0}
function rawRoll(e){if(e.gamma==null&&e.beta==null)return null;
 var a=((screenAngle()%360)+360)%360;
 if(a===90)return -(e.beta||0);
 if(a===270)return e.beta||0;
 if(a===180)return -(e.gamma||0);
 return e.gamma||0}
function onOrient(e){var r=rawRoll(e);if(r==null||!isFinite(r))return;
 var ang=((screenAngle()%360)+360)%360;
 if(T.angle!==null&&ang!==T.angle){T.base=r;T.value=0}
 T.angle=ang;T.raw=r;T.last=performance.now();
 if(T.base==null)T.base=r;
 var d=r-T.base;while(d>180)d-=360;while(d<-180)d+=360;T.deg=d;
 var dead=.8,full=18/Math.max(.5,T.sens);
 var norm=Math.abs(d)<=dead?0:clamp((Math.abs(d)-dead)/(full-dead),0,1);
 var target=Math.pow(norm,.75)*(d<0?-1:1); /* petit angle = reponse franche */
 /* attaque quasi immediate, retour un peu plus doux : pas de retard ressenti */
 var alpha=(Math.abs(target)>Math.abs(T.value)||target*T.value<0)?.65:.45;
 T.value+=(target-T.value)*alpha;
 if(Math.abs(T.value)<.01)T.value=0}
T.get=function(){if(!T.enabled||performance.now()-T.last>1200)return 0;return T.value};
T.calibrate=function(){if(T.raw!=null){T.base=T.raw;T.value=0;return true}T.base=null;return false};
T.setSens=function(v){if(!isFinite(v))return T.sens;T.sens=clamp(Math.round(v*10)/10,.5,2);
 try{localStorage.setItem("lf_tilt_sens",String(T.sens))}catch(e){}return T.sens};
T.disable=function(){T.enabled=false;T.state="off";T.value=0};
T.enable=async function(){
 if(typeof DeviceOrientationEvent==="undefined"){T.state="unsupported";return{ok:false,reason:"unsupported"}}
 try{
  if(typeof DeviceOrientationEvent.requestPermission==="function"){
   var res=await DeviceOrientationEvent.requestPermission();
   if(res!=="granted"){T.state="denied";return{ok:false,reason:"denied"}}}
 }catch(e){T.state="denied";return{ok:false,reason:"denied"}}
 if(!T.listening){window.addEventListener("deviceorientation",onOrient,true);T.listening=true}
 T.enabled=true;T.state="on";T.base=null;T.angle=null;T.value=0;T.last=performance.now();
 return{ok:true}};
T.toggle=async function(say){
 if(T.enabled){T.disable();if(say)say("Direction par inclinaison désactivée. Le doigt reste actif.");return{ok:true,enabled:false}}
 var r=await T.enable();
 if(say)say(r.ok?"Direction par inclinaison activée. Tiens ton téléphone comme tu veux conduire, puis penche à gauche ou à droite. Le doigt reste actif en plus. Sensibilité "+Math.round(T.sens*100)+" pour cent.":
  r.reason==="denied"?"Inclinaison refusée par le téléphone. Vérifie dans Réglages iPhone, Safari, Mouvement et orientation, puis réessaie le bouton. Le doigt reste actif.":
  "Ce téléphone ou ce navigateur ne donne pas l'inclinaison. Le doigt reste actif.");
 return{ok:r.ok,enabled:T.enabled,reason:r.reason}};
T.mount=function(el,say){if(!el)return;el.innerHTML="";
 var wrap=document.createElement("div");
 wrap.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin:10px 0";
 function btn(label,aria,fn){var b=document.createElement("button");b.type="button";b.textContent=label;
  b.setAttribute("aria-label",aria);b.style.cssText="flex:1 1 42%;min-height:52px;border-radius:14px;font-weight:800";
  b.onclick=fn;wrap.appendChild(b);return b}
 var main=btn("","",async function(){await T.toggle(say);refresh()});
 var cal=btn("🎯 Calibrer le centre","Calibrer le centre de l'inclinaison : tiens le téléphone droit comme tu veux conduire, puis appuie",
  function(){var ok=T.calibrate();if(say)say(ok?"Centre de l'inclinaison calibré. Penche à gauche ou à droite pour tourner.":
   "Active d'abord l'inclinaison, puis calibre le centre.");refresh()});
 var minus=btn("− Sensibilité","Diminuer la sensibilité de l'inclinaison",function(){T.setSens(T.sens-.1);refresh(true)});
 var plus=btn("+ Sensibilité","Augmenter la sensibilité de l'inclinaison",function(){T.setSens(T.sens+.1);refresh(true)});
 var status=document.createElement("div");status.setAttribute("aria-live","polite");
 status.style.cssText="flex:1 1 100%;font-weight:700;line-height:1.4";wrap.appendChild(status);
 function refresh(announce){main.textContent=T.enabled?"🧭 Inclinaison : activée":"🧭 Activer l'inclinaison";
  main.setAttribute("aria-label",T.enabled?
   "Direction par inclinaison activée. Appuyer pour désactiver. Sensibilité "+Math.round(T.sens*100)+" pour cent.":
   "Activer la direction par inclinaison du téléphone. Le téléphone demandera l'autorisation. Sensibilité "+Math.round(T.sens*100)+" pour cent.");
  status.textContent="Inclinaison : "+(T.enabled?"activée":"désactivée")+" · sensibilité "+Math.round(T.sens*100)+" % · penche à gauche ou à droite, le doigt reste actif."+(T.state==="denied"?" Refusée par le téléphone : Réglages iPhone, Safari, Mouvement et orientation, puis réessaie.":"");
  if(announce&&say)say("Sensibilité de l'inclinaison : "+Math.round(T.sens*100)+" pour cent.")}
 var live=document.createElement("div");live.setAttribute("aria-hidden","true");
 live.style.cssText="flex:1 1 100%;font-weight:900;font-size:18px";wrap.appendChild(live);
 if(T._mountTimer)clearInterval(T._mountTimer);T._mountTimer=setInterval(function(){if(!document.body.contains(live))return;
  if(!T.enabled){live.textContent="🧭 Test inclinaison : active-la, puis penche le téléphone, la valeur bougera ici.";return}
  var fresh=performance.now()-T.last<1200;
  live.textContent=fresh?("🧭 Test : "+Math.round(T.deg)+"° "+(T.value<-.08?"⬅️ gauche":T.value>.08?"➡️ droite":"⏺️ centre")+" · direction "+Math.round(T.value*100)+" %")
   :"🧭 Test : aucun signal du capteur. Penche le téléphone ou réactive l'inclinaison."},200);
 refresh();el.appendChild(wrap);return refresh};
window.LFTilt=T;
})();
