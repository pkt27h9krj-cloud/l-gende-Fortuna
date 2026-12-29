/* Légendes Fortuna — réglages iOS partagés (v45, 23 décembre 2026).
   Même style sombre partout : lignes une par une, interrupteurs iOS
   (exception réglages), curseurs. Aucun paragraphe.
   Volumes Street persistés : musique 0-100 %, moteur 0-200 %,
   sons 0-150 % — le moteur peut passer au-dessus de la musique. */
(function(){
'use strict';
var KEY='lf_audio_prefs';
var DEF={music:.8,engine:1,sfx:1};
var MAX={music:1,engine:2,sfx:1.5};
function clamp(k,v){v=parseFloat(v);if(!isFinite(v))v=DEF[k];
  return Math.max(0,Math.min(MAX[k],v))}
function load(){var p={music:DEF.music,engine:DEF.engine,sfx:DEF.sfx};
  try{var o=JSON.parse(localStorage.getItem(KEY)||'null');
    if(o&&typeof o==='object'){p.music=clamp('music',o.music);
      p.engine=clamp('engine',o.engine);p.sfx=clamp('sfx',o.sfx)}
    else{var old=parseFloat(localStorage.getItem('sr_vol'));
      if(isFinite(old))p.music=clamp('music',old)}}catch(e){}
  return p}
var prefs=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));
  localStorage.setItem('sr_vol',String(prefs.music))}catch(e){}
  try{window.dispatchEvent(new CustomEvent('lf-audio-prefs',
    {detail:{music:prefs.music,engine:prefs.engine,sfx:prefs.sfx}}))}catch(e){}}
function set(k,v){if(!(k in DEF))return prefs;prefs[k]=clamp(k,v);save();return prefs}

var CSS='.lfIosGroup{background:#1c1c1e;border-radius:14px;overflow:hidden;margin:10px 0;text-align:left}'
+'.lfIosRow{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;'
+'min-height:52px;padding:8px 14px;background:#1c1c1e;color:#fff;border:0;'
+'border-bottom:1px solid #38383a;font:inherit;font-size:16px;text-align:left;cursor:pointer}'
+'.lfIosGroup .lfIosRow:last-child{border-bottom:0}'
+'.lfIosRow .lfLab{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.lfIosRow .lfVal{color:#98989f;font-size:15px;min-width:52px;text-align:right}'
+'.lfSwitch{width:51px;height:31px;min-width:51px;border-radius:999px;background:#39393d;'
+'position:relative;flex:none;transition:background .25s}'
+'.lfSwitch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;'
+'border-radius:50%;background:#fff;box-shadow:0 2px 6px #0008;transition:left .25s}'
+'.lfIosRow[aria-checked="true"] .lfSwitch{background:#34c759}'
+'.lfIosRow[aria-checked="true"] .lfSwitch::after{left:22px}'
+'.lfIosRow input[type=range]{flex:1;min-width:90px;accent-color:#34c759;height:32px}'
+'.lfIosTitle{color:#98989f;font-size:13px;text-transform:uppercase;'
+'margin:18px 4px 6px;text-align:left;letter-spacing:.04em}'
+'.lfIosHelp{color:#98989f;font-size:14px;text-align:left;margin:8px 4px}'
+'.lfIosHelp summary{color:#ffd94d;cursor:pointer;padding:8px 0}';
function injectCSS(){if(document.getElementById('lfReglagesCss'))return;
  var s=document.createElement('style');s.id='lfReglagesCss';s.textContent=CSS;
  (document.head||document.documentElement).appendChild(s)}

function el(tag,cls,txt){var e=document.createElement(tag);
  if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
/* Ligne interrupteur iOS : une ligne, VoiceOver lit nom + état. */
function switchRow(icon,label,on,onToggle){
  var b=el('button','lfIosRow');b.type='button';
  b.setAttribute('role','switch');b.setAttribute('aria-checked',on?'true':'false');
  b.setAttribute('aria-label',label);
  var lab=el('span','lfLab',(icon?icon+' ':'')+label);lab.setAttribute('aria-hidden','true');
  var sw=el('span','lfSwitch');sw.setAttribute('aria-hidden','true');
  b.appendChild(lab);b.appendChild(sw);
  b.addEventListener('click',function(){
    var now=b.getAttribute('aria-checked')!=='true';
    b.setAttribute('aria-checked',now?'true':'false');
    if(onToggle)onToggle(now,b)});
  b.lfSet=function(v){b.setAttribute('aria-checked',v?'true':'false')};
  return b}
/* Ligne curseur : nom, curseur, pourcentage. */
function sliderRow(icon,label,pct,maxPct,onInput){
  var row=el('div','lfIosRow');
  var lab=el('span','lfLab',(icon?icon+' ':'')+label);lab.setAttribute('aria-hidden','true');
  var inp=document.createElement('input');inp.type='range';
  inp.min='0';inp.max=String(maxPct);inp.step='5';inp.value=String(Math.round(pct));
  inp.setAttribute('aria-label',label);
  inp.setAttribute('aria-valuetext',Math.round(pct)+' pour cent');
  var val=el('span','lfVal',Math.round(pct)+' %');val.setAttribute('aria-hidden','true');
  inp.addEventListener('input',function(){
    val.textContent=inp.value+' %';
    inp.setAttribute('aria-valuetext',inp.value+' pour cent');
    if(onInput)onInput(parseFloat(inp.value))});
  row.appendChild(lab);row.appendChild(inp);row.appendChild(val);
  row.lfInput=inp;return row}
function group(rows){var g=el('div','lfIosGroup');
  rows.forEach(function(r){if(r)g.appendChild(r)});return g}
function title(t){return el('div','lfIosTitle',t)}
/* Les trois curseurs Street, branchés sur les préférences persistées. */
function audioSliders(onChange){
  return group([
    sliderRow('🎵','Musique',prefs.music*100,100,function(v){
      set('music',v/100);if(onChange)onChange('music',prefs)}),
    sliderRow('🏎️','Moteur',prefs.engine*100,200,function(v){
      set('engine',v/100);if(onChange)onChange('engine',prefs)}),
    sliderRow('💎','Sons',prefs.sfx*100,150,function(v){
      set('sfx',v/100);if(onChange)onChange('sfx',prefs)})
  ])}

window.LFReglages={prefs:function(){return{music:prefs.music,
    engine:prefs.engine,sfx:prefs.sfx}},
  set:set,switchRow:switchRow,sliderRow:sliderRow,group:group,
  title:title,audioSliders:audioSliders,injectCSS:injectCSS};

/* ---------- Indicateur hors ligne (pastille discrète, VoiceOver) ---------- */
function offlinePill(){
  if(document.getElementById('lfOffline'))return;
  var p=el('div');p.id='lfOffline';p.textContent='✈️ Hors ligne';
  p.setAttribute('role','status');p.setAttribute('aria-label','Hors ligne, mode avion actif');
  p.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;'
    +'transform:translateX(-50%);z-index:9999;background:#1c1c1ee6;color:#ffd94d;'
    +'border:1px solid #ffd94d66;border-radius:999px;padding:5px 14px;'
    +'font:600 13px -apple-system,system-ui,sans-serif;pointer-events:none;display:none';
  document.body.appendChild(p);
  function maj(){p.style.display=navigator.onLine===false?'block':'none'}
  window.addEventListener('offline',maj);window.addEventListener('online',maj);maj();
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',offlinePill);
else offlinePill();

/* ---------- Cohérence des autres jeux, sans toucher leurs soldes ---------- */

/* Vrais boutons premium partout : aucun radio, aucune bascule hors
   réglages. Les choix segmentés du casino deviennent de vrais
   <button>, état « choisi » dit dans l'étiquette VoiceOver. */
function realButtons(){
  document.querySelectorAll('.sg b').forEach(function(b){
    var btn=document.createElement('button');btn.type='button';
    for(var i=0;i<b.attributes.length;i++){var a=b.attributes[i];
      if(a.name!=='role'&&a.name!=='tabindex')btn.setAttribute(a.name,a.value)}
    btn.innerHTML=b.innerHTML;
    btn.style.cssText='flex:1;text-align:center;padding:12px 4px;border:none;'+
      'border-radius:10px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;'+
      'background:transparent;color:#d8c690;min-height:48px';
    b.parentNode.replaceChild(btn,b)});
  function refresh(){
    document.querySelectorAll('.sg button').forEach(function(btn){
      var on=btn.classList.contains('on');
      btn.style.background=on?'linear-gradient(160deg,#ffe082,#f9a825)':'transparent';
      btn.style.color=on?'#221a00':'#d8c690';
      btn.style.boxShadow=on?'0 3px 10px rgba(0,0,0,.35)':'none';
      var base=(btn.getAttribute('aria-label')||btn.textContent.trim())
        .replace(/, (choisi|selected)$/,'');
      var en=window.LFLangue&&LFLangue.get()==='en';
      btn.setAttribute('aria-label',base+(on?(en?', selected':', choisi'):''))})}
  document.querySelectorAll('.sg').forEach(function(g){
    g.addEventListener('click',function(){setTimeout(refresh,30)})});
  refresh();
  /* Bouclier Flammes : état dans l'étiquette, jamais de bascule. */
  document.querySelectorAll('[aria-pressed]').forEach(function(e){
    e.removeAttribute('aria-pressed')});
}
function enhanceCasino(){realButtons();
  var box=document.getElementById('settings');if(!box||box.dataset.lfIos)return;
  box.dataset.lfIos='1';injectCSS();
  box.style.background='transparent';box.style.borderTop='0';
  /* Interrupteurs en bas, comme demandé : son, ambiance, croupier.
     Ils cliquent les vrais boutons du casino, état synchronisé. */
  var rows=[];
  function proxy(icon,label,btnId,isOn){
    var btn=document.getElementById(btnId);if(!btn)return null;
    var r=switchRow(icon,label,isOn(btn),function(){btn.click();
      setTimeout(function(){r.lfSet(isOn(btn))},60)});
    return r}
  rows.push(proxy('🔊','Son','bm',function(b){
    return b.textContent.indexOf('🔇')<0}));
  rows.push(proxy('🎰','Ambiance','ambBtn',function(b){
    return /activée/.test(b.textContent)}));
  var croup=document.getElementById('v30croup');
  if(croup)rows.push(proxy('🎙️','Croupier','v30croup',function(b){
    return /activé/.test(b.textContent)}));
  var help=box.querySelector('#tu');
  var g=group(rows.filter(Boolean));
  if(help)box.insertBefore(g,help);else box.appendChild(g);
}
function enhanceFlammes(){realButtons();
  var st=document.getElementById('st');if(!st||st.dataset.lfIos)return;
  st.dataset.lfIos='1';injectCSS();
  st.style.background='#000';
  var names={s_voice:'🎙️ Voix',s_fx:'💥 Effets',s_amb:'🌫️ Ambiance',
    s_spat:'🎧 Spatialisation'};
  Object.keys(names).forEach(function(id){
    var inp=document.getElementById(id);if(!inp)return;
    var lab=inp.parentNode;lab.className='lfIosRow';
    lab.style.margin='0 auto 2px';lab.style.maxWidth='520px';
    lab.style.borderRadius='14px';
    var txt=lab.firstChild;
    if(txt&&txt.nodeType===3)txt.textContent=names[id]+' ';
    inp.setAttribute('aria-label',names[id].replace(/^\S+\s/,''));
    inp.style.flex='1';inp.style.accentColor='#34c759'});
  var bk=document.getElementById('bk');
  if(bk){bk.style.background='#1c1c1e';bk.style.color='#fff';
    bk.style.borderRadius='14px'}
}
function enhanceAnneau(){
  var nav=document.querySelector('#ecran-menu .menu');
  if(!nav||document.getElementById('lfAnneauReglages'))return;
  injectCSS();
  var btn=el('button',null,'⚙️ Réglages');btn.type='button';
  btn.id='lfAnneauReglages';btn.setAttribute('aria-label','Réglages');
  nav.appendChild(btn);
  var panel=el('div');panel.id='lfAnneauPanel';panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Réglages');
  panel.style.cssText='position:fixed;inset:0;background:#000;z-index:60;'
    +'overflow:auto;padding:24px 16px;box-sizing:border-box';
  var h=el('h1',null,'⚙️ Réglages');h.style.fontSize='28px';panel.appendChild(h);
  var sous=document.getElementById('btn-sous');
  var rows=[];
  if(sous)rows.push(switchRow('💬','Sous-titres',
    /oui/.test(sous.textContent),function(){sous.click()}));
  rows.push(sliderRow('🔊','Volume',prefs.sfx*100,150,function(v){
    set('sfx',v/100);applyAnneau()}));
  panel.appendChild(group(rows));
  var back=el('button',null,'Retour');back.type='button';
  back.className='principal';back.style.width='100%';
  back.addEventListener('click',function(){panel.hidden=true;btn.focus()});
  panel.appendChild(back);document.body.appendChild(panel);
  btn.addEventListener('click',function(){panel.hidden=false;back.focus()});
  applyAnneau();
}
function applyAnneau(){
  try{if(window.master&&window.master.gain)
    window.master.gain.value=0.92*prefs.sfx}catch(e){}}

/* Réglages de l'accueil principal : profil principal uniquement
   (cette fonction ne tourne que sur la page d'accueil, jamais
   dans un jeu). Fonds d'écran, accueil adaptatif, ordre manuel. */
/* Langue FR / EN : TOUT EN HAUT des Reglages, avant tout
   (premier bloc apres le bouton retour, avant le titre).
   Vrais boutons, etat choisi dans l'etiquette VoiceOver. */
function languageTop(){
 var mount=document.getElementById('lfLangueTop');
 if(!mount||mount.dataset.lfLang)return;
 mount.dataset.lfLang='1';injectCSS();
 var box=mount;
 var live=el('p');live.setAttribute('aria-live','polite');
 live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden';
 /* Langue FR / EN : profil principal uniquement, vrais boutons,
    état « choisi » dans l'étiquette VoiceOver. */
 box.appendChild(title('🌍 Langue / Language'));
 var langRow=el('div');langRow.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px';
 [['fr','🇫🇷 Français'],['en','🇬🇧 English']].forEach(function(L){
  var b=el('button',null,L[1]);b.type='button';b.dataset.lang=L[0];
  function paint(){var cur=window.LFLangue?LFLangue.get():'fr';
   b.style.cssText='min-height:72px;border-radius:18px;border:2px solid '+
    (cur===L[0]?'#ffd94d':'#ffffff33')+';background:#1c1c1e;color:#fff;'+
    'font:900 17px -apple-system,system-ui,sans-serif;cursor:pointer';
   b.setAttribute('aria-label',L[1].replace(/^\\S+\\s/,'')+
    (cur===L[0]?(cur==='en'?', selected':', choisi'):''))}
  paint();
  b.addEventListener('click',function(){
   if(window.LFLangue)LFLangue.set(L[0]);
   else try{localStorage.setItem('lf_langue',L[0])}catch(e){}
   langRow.querySelectorAll('button').forEach(function(x){
    var cur=window.LFLangue?LFLangue.get():L[0];
    x.style.borderColor=x.dataset.lang===cur?'#ffd94d':'#ffffff33';
    x.setAttribute('aria-label',x.textContent.replace(/^\\S+\\s/,'')+
     (x.dataset.lang===cur?(cur==='en'?', selected':', choisi'):''))});
   live.textContent=L[0]==='en'?'Language: English':'Langue : français'});
  langRow.appendChild(b)});
 box.appendChild(langRow);
 box.appendChild(live);
}
function homeSettings(wrap){
 if(document.getElementById('lfHomeSettings'))return;
 var box=el('div');box.id='lfHomeSettings';
 var WALLS=[['empire','👑 Empire violet','radial-gradient(120% 90% at 50% 0%,#6d28d9,#0b0418)'],
  ['cristal','💎 Cristal-dragon','linear-gradient(rgba(7,3,15,.35),rgba(7,3,15,.65)),url(logo.svg) center/cover'],
  ['neon','🌃 Néon rose et bleu','linear-gradient(135deg,#ff2bd6,#160a33 55%,#22d3ee)'],
  ['or','🏆 Or royal','radial-gradient(110% 85% at 50% 0%,#d97706,#170b00)'],
  ['flammes','🔥 Flammes','radial-gradient(circle at 50% 110%,#ff7a1a,#450a0a 60%,#12030f)'],
  ['nuit','🌙 Nuit profonde','linear-gradient(180deg,#172554,#020617)'],
  ['aurore','🌌 Aurore verte','linear-gradient(145deg,#34d399,#052e2b 55%,#020617)'],
  ['ocean','🌊 Océan','linear-gradient(180deg,#0ea5e9,#082f49)'],
  ['galaxie','🪐 Galaxie','radial-gradient(circle at 80% 10%,#f472b6,#1e1b4b 55%,#030014)'],
  ['rouge','♦️ Rouge royal','radial-gradient(circle at 50% 0%,#dc2626,#1a0202)'],
  ['foret','🌲 Forêt','linear-gradient(180deg,#16a34a,#021207)'],
  ['soleil','🌅 Soleil couchant','linear-gradient(180deg,#c2410c,#831843,#1c0b3d)'],
  ['arc','🌈 Arc-en-ciel sombre','linear-gradient(160deg,#7f1d1d,#854d0e,#166534,#1e3a8a,#581c87)'],
  ['carbone','⬛ Carbone','repeating-linear-gradient(45deg,#18181b 0 14px,#27272a 14px 28px)']];
 var UNITS=[['trio','🏎️ Street Racing, Personnalisation et Championnat'],
  ['flammes','🔥 La Guerre des Flammes'],['casino','🎰 FORTUNA'],
  ['anneau','💍 L’Anneau Noir'],['radio','📻 Radio de l’Empire'],
  ['profil','👑 Profil du souverain'],['reglages','⚙️ Réglages'],
  ['evenement','🎁 Événement du jour'],['trophees','🏆 Trophées'],
  ['cadeaux','🎁 Cadeaux'],['inventaire','🎒 Inventaire'],
  ['stats','📊 Statistiques'],['circuits','🗺️ Circuits'],
  ['calendrier','📅 Calendrier'],['journal','📖 Journal'],['guide','🧭 Guide']];
 function load(){var d={wallpaper:'empire',adaptive:true,order:null};
  try{var o=JSON.parse(localStorage.getItem('lf_home_prefs_v1')||'null');
   if(o&&typeof o==='object'){d.wallpaper=o.wallpaper||d.wallpaper;
    d.adaptive=o.adaptive!==false;
    if(Array.isArray(o.order))d.order=o.order}}catch(e){}
  var keys=UNITS.map(function(u){return u[0]});
  var ord=(d.order||[]).filter(function(k){return keys.indexOf(k)>=0});
  keys.forEach(function(k){if(ord.indexOf(k)<0)ord.push(k)});
  d.order=ord;return d}
 var prefs=load();
 var live=el('p');live.setAttribute('aria-live','polite');
 live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden';
 function save(msg){try{localStorage.setItem('lf_home_prefs_v1',
   JSON.stringify(prefs))}catch(e){}
  try{window.dispatchEvent(new CustomEvent('lf-home-prefs'))}catch(e){}
  if(msg)live.textContent=msg}
 /* Audit simplicité 29 déc : les longues listes (14 fonds,
    32 boutons monter/descendre) sont repliées derrière un
    résumé, comme Sauvegarde et aide dans Street. Un seul
    balayage pour passer, on déplie seulement si on veut. */
 function fold(label){var d=el('details');d.className='lfIosHelp';
  var sm=el('summary',null,label);d.appendChild(sm);return d}
 var foldWalls=fold('🖼️ Fond d’écran de l’accueil principal, 14 choix');
 box.appendChild(foldWalls);
 var grid=el('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px';
 WALLS.forEach(function(w){
  var b=el('button',null,w[1]);b.type='button';
  b.style.cssText='min-height:92px;border-radius:18px;border:2px solid '+
   (prefs.wallpaper===w[0]?'#ffd94d':'#ffffff33')+';background:'+w[2]+
   ';color:#fff;font:900 16px -apple-system,system-ui,sans-serif;'
   +'text-shadow:0 2px 8px #000;cursor:pointer';
  function lab(){b.setAttribute('aria-label','Fond d’écran '+w[1].replace(/^\S+\s/,'')+
   (prefs.wallpaper===w[0]?', choisi':''))}
  lab();
  b.addEventListener('click',function(){prefs.wallpaper=w[0];
   save('Fond d’écran '+w[1].replace(/^\S+\s/,'')+' choisi');
   grid.querySelectorAll('button').forEach(function(x,i){
    x.style.borderColor=WALLS[i][0]===prefs.wallpaper?'#ffd94d':'#ffffff33';
    x.setAttribute('aria-label','Fond d’écran '+
     WALLS[i][1].replace(/^\S+\s/,'')+
     (WALLS[i][0]===prefs.wallpaper?', choisi':''))})});
  grid.appendChild(b)});
 foldWalls.appendChild(grid);
 box.appendChild(title('Accueil adaptatif'));
 box.appendChild(group([switchRow('✨','Accueil adaptatif, plus joué en premier',
  prefs.adaptive,function(on){prefs.adaptive=on;
   save('Accueil adaptatif '+(on?'activé, jeux du plus joué au moins joué':
    'désactivé, ton ordre manuel est utilisé'))})]));
 var foldOrder=fold('↕️ Réorganiser les applications, 16 applications');
 box.appendChild(foldOrder);
 var note=el('p',null,'Monte ou descends chaque application. '+
  'Street Racing, Personnalisation et Championnat bougent ensemble. '+
  'Ton ordre est utilisé quand l’accueil adaptatif est désactivé.');
 note.className='lfIosHelp';foldOrder.appendChild(note);
 var list=el('div');
 function renderList(focusKey){
  list.textContent='';
  prefs.order.forEach(function(k,i){
   var u=UNITS.filter(function(x){return x[0]===k})[0];if(!u)return;
   var row=el('div','lfIosRow');
   var lab=el('span','lfLab',u[1]);row.appendChild(lab);
   [['⬆️','Monter',-1],['⬇️','Descendre',1]].forEach(function(m){
    var b=el('button',null,m[0]);b.type='button';
    b.disabled=(i+m[2]<0||i+m[2]>=prefs.order.length);
    b.setAttribute('aria-label',m[1]+' '+u[1].replace(/^\S+\s/,'')+
     ', position '+(i+1)+' sur '+prefs.order.length);
    b.style.cssText='min-width:52px;min-height:52px;border-radius:14px;'
     +'border:1px solid #ffffff33;background:#2c2c2e;color:#fff;font-size:20px;'
     +'cursor:pointer;opacity:'+(b.disabled?'.35':'1');
    b.addEventListener('click',function(){
     var j=i+m[2];var t=prefs.order[i];
     prefs.order[i]=prefs.order[j];prefs.order[j]=t;
     save(u[1].replace(/^\S+\s/,'')+', position '+(j+1)+
      ' sur '+prefs.order.length);
     renderList(k+':'+m[1])});
    row.appendChild(b)});
   list.appendChild(row)});
  if(focusKey){var parts=focusKey.split(':');
   var rows=list.querySelectorAll('.lfIosRow');
   var idx=prefs.order.indexOf(parts[0]);
   if(rows[idx]){var btns=rows[idx].querySelectorAll('button');
    var target=parts[1]==='Monter'?btns[0]:btns[1];
    if(target&&!target.disabled)target.focus();
    else if(btns[0]&&!btns[0].disabled)btns[0].focus();
    else if(btns[1])btns[1].focus()}}}
 renderList(null);
 foldOrder.appendChild(list);box.appendChild(live);
 wrap.appendChild(box);
}
function enhanceAccueil(){
  /* Profil et Reglages separes : les vrais reglages vivent dans
     l'ecran Reglages, langue tout en haut, jamais dans le Profil. */
  var mount=document.getElementById('lfReglagesMount');
  if(!mount)return;
  languageTop();
  if(document.getElementById('lfAccueilAudio'))return;
  injectCSS();
  var wrap=el('div');wrap.id='lfAccueilAudio';
  wrap.appendChild(title('Volumes Street Racing'));
  wrap.appendChild(audioSliders(function(k,p){
    try{if(window.LFRadio&&k==='music')LFRadio.setVolume(p.music)}catch(e){}}));
  homeSettings(wrap);
  mount.appendChild(wrap);
}

/* Boutiques prix affichés, aucun paiement réel (bientôt). */
function lfShop(kind,anchor){
 if(!anchor||document.getElementById('lfShopBtn'))return;
 var data=kind==='street'?{t:'🛒 Boutique Street Racing',items:[
  ['💎 500 cristaux','1 €'],['💎 1 500 cristaux','2 €'],['💎 5 000 cristaux','5 €'],
  ['🔧 Pièce moteur exclusive','2 €'],['🏎️ Moteur exclusif','5 €'],
  ['👑 Voiture exclusive, achetable seulement','10 €'],['🎁 Grille de cadeaux','1 €'],['🎁🎁🎁 3 grilles de cadeaux','2 €'],['⭐ Pack rare','2 €'],['👑 Pack légendaire','5 €'],['👑👑 3 packs légendaires','10 €']]}
 :{t:'🛒 Boutique des Flammes',items:[
  ['🔋 Chargeur XL, plus de balles','1 €'],['💥 Puissance +','2 €'],
  ['🎯 Viseur personnalisé','1 €'],['🎨 Personnalisation d’arme','2 €'],
  ['👑 Pack améliorations complet','5 €']]};
 var b=el('button',null,'🛒 Boutique');b.type='button';b.id='lfShopBtn';
 b.setAttribute('aria-label','Boutique, prix affichés, bientôt');
 anchor.parentNode.appendChild(b);
 var o=el('div');o.hidden=true;o.setAttribute('role','dialog');
 o.setAttribute('aria-label',data.t);
 o.style.cssText='position:fixed;inset:0;background:#07030f;z-index:999;overflow:auto;padding:24px 16px;box-sizing:border-box;color:#fff;text-align:center';
 var h=el('h1',null,data.t);h.tabIndex=-1;o.appendChild(h);
 var live=el('div');live.setAttribute('aria-live','polite');
 live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden';o.appendChild(live);
 data.items.forEach(function(x){var it=el('button',null,x[0]+' — '+x[1]+' · Bientôt');
  it.type='button';it.style.cssText='display:block;width:100%;max-width:430px;margin:12px auto;padding:18px;border:2px solid #ffd94d;border-radius:20px;background:linear-gradient(135deg,#2a1450,#120826);color:#fff;font-size:19px;font-weight:900';
  it.onclick=function(){live.textContent='Bientôt. Aucun paiement pour le moment.'};
  o.appendChild(it)});
 var note=el('p',null,'Aucun paiement pour le moment.');o.appendChild(note);
 var back=el('button',null,'Retour');back.type='button';
 back.style.cssText='padding:16px 34px;border-radius:999px;font-size:18px;font-weight:900';
 back.onclick=function(){o.hidden=true;b.focus()};o.appendChild(back);
 document.body.appendChild(o);
 b.onclick=function(){o.hidden=false;h.focus();
  live.textContent=data.t+'. '+data.items.map(function(x){return x[0]+', '+x[1]}).join('. ')+'. Bientôt, aucun paiement pour le moment.'};
}

/* Profil propre à chaque jeu, accessible depuis le jeu :
   infos de ce jeu seulement. Street Racing, Personnalisation et
   Championnat partagent le même profil. Le casino a déjà le sien.
   Le profil principal (tous les jeux) reste sur l'accueil. */
function lfGameProfile(kind){
 if(document.getElementById('lfGameProfileBtn'))return;
 /* Audit simplicité 29 déc : Street a déjà son bouton profil
    riche (lfGpBtn) ; ne pas en ajouter un deuxième identique. */
 if(document.getElementById('lfGpBtn'))return;
 var G={street:{id:'street',icon:'🏎️',name:'Street Racing',
   sub:'Course, Personnalisation et Championnat : un seul profil'},
  flammes:{id:'flammes',icon:'🔥',name:'La Guerre des Flammes',sub:''},
  anneau:{id:'anneau',icon:'💍',name:'L’Anneau Noir',sub:''}}[kind];
 if(!G)return;
 function rd(k,f){try{var v=JSON.parse(localStorage.getItem(k)||'null');
  return v==null?f:v}catch(e){return f}}
 function lines(){
  if(kind==='street'){var sr=rd('f1save',{});
   var owned=Array.isArray(sr.o)?sr.o.length:
    (sr.o&&typeof sr.o==='object'?Object.keys(sr.o).length:0);
   return ['💎 Cristaux : '+Number(sr.c||0).toLocaleString('fr-FR'),
    '🏎️ Voitures possédées : '+owned,
    '🏆 Points de championnat : '+
     Number(localStorage.getItem('sr_champ_pts')||0).toLocaleString('fr-FR')]}
  if(kind==='flammes'){var fins=rd('echo_fins',[]),st=rd('echo_st',{}),
    pr=rd('echo_pr',{});
   var prec=st.shots?Math.round((st.hits||0)/st.shots*100):0;
   return ['🎬 Fins découvertes : '+(Array.isArray(fins)?fins.length:0)+' sur 4',
    '🎯 Éliminations : '+Number(st.kills||0).toLocaleString('fr-FR')+
     ' · Précision : '+prec+' %',
    '⭐ XP : '+Number(pr.xp||0).toLocaleString('fr-FR')+
     ' · Points : '+Number(pr.pts||0).toLocaleString('fr-FR')]}
  var an=rd('anneau_save',{});
  var chap=Math.max(1,Math.floor(Number(an.chapitreMax||an.chapitre||
   an.chapter||1))||1);
  return ['📖 Chapitre : '+chap+(chap===1?' — L’appartement':''),
   '💍 '+(an.termine?'Histoire terminée':
    an.termine1?'Chapitre 1 terminé':'Progression en cours')]}
 var key='lf_profile_'+G.id;
 var btn=el('button',null,'👤 Profil');btn.type='button';
 btn.id='lfGameProfileBtn';
 btn.setAttribute('aria-label','Profil '+G.name);
 btn.style.cssText='position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);'
  +'z-index:998;min-height:52px;padding:12px 18px;border-radius:999px;'
  +'border:2px solid #ffd94d;background:rgba(28,11,61,.94);color:#fff;'
  +'font:900 16px -apple-system,system-ui,sans-serif;box-shadow:0 10px 28px #000a';
 var o=el('div');o.hidden=true;o.setAttribute('role','dialog');
 o.setAttribute('aria-label','Profil '+G.name);
 o.style.cssText='position:fixed;inset:0;background:#07030f;z-index:999;'
  +'overflow:auto;padding:24px 16px;box-sizing:border-box;color:#fff;'
  +'font-family:-apple-system,system-ui,sans-serif';
 var h=el('h1',null,G.icon+' Profil '+G.name);h.tabIndex=-1;o.appendChild(h);
 if(G.sub)o.appendChild(el('p',null,G.sub));
 var box=el('div');o.appendChild(box);
 var cfg=rd(key,{});if(!cfg||typeof cfg!=='object')cfg={};
 var av=el('div',null,cfg.avatar||G.icon);
 av.style.cssText='font-size:64px;text-align:center';av.setAttribute('aria-hidden','true');
 o.appendChild(av);
 var nm=el('p',null,cfg.pseudo||'Légende');
 nm.style.cssText='text-align:center;font-size:24px;font-weight:900';o.appendChild(nm);
 function save(){try{localStorage.setItem(key,JSON.stringify(cfg))}catch(e){}
  av.textContent=cfg.avatar||G.icon;nm.textContent=cfg.pseudo||'Légende'}
 var picks=el('div');picks.style.cssText='display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
 [G.icon,'👑','💎','🦁','🐺','⭐'].filter(function(v,i,a){
  return a.indexOf(v)===i}).forEach(function(icon){
  var b=el('button',null,icon);b.type='button';
  b.style.cssText='width:56px;height:56px;border-radius:50%;font-size:28px;'
   +'border:2px solid #ffd94d;background:#1c1c1e;color:#fff';
  function lab(){b.setAttribute('aria-label','Avatar '+icon+' pour '+G.name+
   ((cfg.avatar||G.icon)===icon?', choisi':''))}
  lab();b.addEventListener('click',function(){cfg.avatar=icon;save();
   picks.querySelectorAll('button').forEach(function(x){
    x.setAttribute('aria-label',x.getAttribute('aria-label').replace(/, choisi$/,''))});
   lab()});
  picks.appendChild(b)});
 o.appendChild(picks);
 var lab=el('label',null,'Pseudo '+G.name+', 20 caractères maximum');
 lab.style.cssText='display:block;margin:18px auto 6px;max-width:430px;font-weight:800';
 var inp=document.createElement('input');inp.maxLength=20;inp.value=cfg.pseudo||'';
 inp.setAttribute('aria-label','Pseudo '+G.name+', 20 caractères maximum');
 inp.style.cssText='display:block;width:100%;max-width:430px;margin:0 auto;'
  +'min-height:54px;border-radius:14px;border:1px solid #ffffff44;'
  +'background:#1c1c1e;color:#fff;font-size:18px;padding:10px;box-sizing:border-box';
 inp.addEventListener('change',function(){
  cfg.pseudo=inp.value.replace(/[<>"'`;\\\/]/g,'').trim().slice(0,20);save()});
 o.appendChild(lab);o.appendChild(inp);
 var back=el('button',null,'Retour au jeu');back.type='button';
 back.style.cssText='display:block;margin:24px auto;padding:16px 34px;'
  +'border-radius:999px;font-size:18px;font-weight:900';
 back.addEventListener('click',function(){o.hidden=true;btn.focus()});
 o.appendChild(back);
 document.body.appendChild(btn);document.body.appendChild(o);
 btn.addEventListener('click',function(){
  box.textContent='';
  lines().forEach(function(t){var c=el('p',null,t);
   c.style.cssText='max-width:430px;margin:10px auto;padding:15px;'
    +'border-radius:16px;background:rgba(255,255,255,.08);font-size:17px';
   box.appendChild(c)});
  o.hidden=false;h.focus()});
}
function enhance(){
  var path=location.pathname;
  try{
    if(/casino\.html$/.test(path))enhanceCasino();
    else if(/flammes\.html$/.test(path)){enhanceFlammes();lfShop('flammes',document.getElementById('plusBtn'));lfGameProfile('flammes')}
    else if(/street\.html$/.test(path)){lfShop('street',document.getElementById('mShop'));lfGameProfile('street')}
    else if(/anneau\.html$/.test(path)){enhanceAnneau();lfGameProfile('anneau')}
    else if(/mort\.html$/.test(path))injectCSS();
    else enhanceAccueil();
  }catch(e){}
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',enhance);
else enhance();
/* Casino : le bouton croupier est créé après coup, on réessaie. */
var tries=0;var iv=setInterval(function(){tries++;enhance();
  if(tries>20)clearInterval(iv)},700);
})();
