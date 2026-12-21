/* FORTUNA 3D (2026-12-21) — couche visuelle Three.js uniquement.
   Miroite le DOM existant (cartes .cw, des .die, rouleaux .reel, rotation des roues CSS).
   Ne lit/ecrit ni caisse he_wallet, ni probabilites, ni annonces VoiceOver.
   Sans THREE ou sans WebGL : ne fait rien, le rendu actuel reste intact. */
(function(){
'use strict';
if(!window.THREE)return;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var stage=document.createElement('div');
stage.id='lf3d';stage.setAttribute('aria-hidden','true');
stage.style.cssText='height:236px;width:100%;box-sizing:border-box;margin:8px auto;border-radius:22px;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse at 50% 30%,#123d26,#050d08 75%);box-shadow:inset 0 0 0 2px #8a6a2c,0 10px 30px #000c;max-width:560px';
var renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}
catch(e){return;}
if(!renderer.getContext())return;
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputEncoding=THREE.sRGBEncoding;
stage.appendChild(renderer.domElement);
renderer.domElement.style.cssText='width:100%;height:100%;display:block';

var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(42,2,0.1,100);
var root=null,tweens=[],ctx='',mode='',sig='',spinState=null,idle=[];
var clock=new THREE.Clock();

function tex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);
  t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}
function mat(o){return new THREE.MeshStandardMaterial(o);}
var GOLD=mat({color:0xd9a441,metalness:.85,roughness:.28});
var WOOD=mat({color:0x4a2a12,roughness:.55,metalness:.1});

function lights(){scene.add(new THREE.AmbientLight(0xfff2d8,.75));
  var k=new THREE.DirectionalLight(0xffe9b0,1.15);k.position.set(3,6,5);scene.add(k);
  var p=new THREE.PointLight(0xffd94d,.7,30);p.position.set(0,4,3);scene.add(p);}
function felt(rx,rz,y){var t=tex(512,512,function(g){var gr=g.createRadialGradient(256,256,40,256,256,256);
    gr.addColorStop(0,'#1c7a4a');gr.addColorStop(.65,'#0d5a35');gr.addColorStop(1,'#053620');
    g.fillStyle=gr;g.fillRect(0,0,512,512);g.strokeStyle='#e8c66a';g.lineWidth=5;
    g.beginPath();g.arc(256,256,205,0,7);g.stroke();g.lineWidth=2;
    g.beginPath();g.arc(256,256,188,0,7);g.stroke();
    g.fillStyle='#e8c66acc';g.font='900 34px Georgia';g.textAlign='center';
    g.fillText('FORTUNA',256,120);});
  var m=new THREE.Mesh(new THREE.CylinderGeometry(1,1.06,.16,48),
    [WOOD,mat({map:t,roughness:.9}),WOOD]);
  m.scale.set(rx,1,rz);m.position.y=y||-1.15;return m;}
function chip(color,val){var side=tex(256,64,function(g){g.fillStyle=color;g.fillRect(0,0,256,64);
    g.fillStyle='#fff';for(var i=0;i<8;i++)g.fillRect(i*32+8,0,14,64);});
  var top=tex(192,192,function(g){g.fillStyle=color;g.beginPath();g.arc(96,96,94,0,7);g.fill();
    g.strokeStyle='#fff';g.lineWidth=10;g.setLineDash([22,16]);
    g.beginPath();g.arc(96,96,80,0,7);g.stroke();g.setLineDash([]);
    g.fillStyle='#fff';g.beginPath();g.arc(96,96,52,0,7);g.fill();
    g.fillStyle='#1a1a2e';g.font='900 '+(val.length>3?34:44)+'px Arial';
    g.textAlign='center';g.textBaseline='middle';g.fillText(val,96,98);});
  return new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.09,36),
    [mat({map:side,roughness:.4}),mat({map:top,roughness:.35}),mat({color:0xeeeeee})]);}
function chipStacks(g,y){var defs=[['#1565c0','50',-3.1,.9,6],['#c62828','100',-2.55,1.25,8],
    ['#2e7d32','250',2.6,1.2,7],['#212121','500',3.15,.85,5],['#b8860b','1000',2.95,-.55,4]];
  defs.forEach(function(d){for(var i=0;i<d[4];i++){var c=chip(d[0],d[1]);
    c.position.set(d[2]+((i%3)-1)*.02,(y||-1.02)+i*.095,d[3]+((i%2)*.02-.01));
    c.rotation.y=i*.7;g.add(c);}});}

/* ---------- cartes ---------- */
var cardTexCache={};
function cardFace(rank,suit){var k=rank+suit;if(cardTexCache[k])return cardTexCache[k];
  var red=(suit==='♥'||suit==='♦');
  var t=tex(256,358,function(g){g.fillStyle='#fffdf4';
    g.beginPath();g.roundRect(2,2,252,354,26);g.fill();
    g.strokeStyle='#d8c9a3';g.lineWidth=3;g.stroke();
    g.fillStyle=red?'#c62828':'#1a1a2e';g.textAlign='center';
    g.font='900 54px Georgia';g.fillText(rank,42,58);
    g.font='44px Georgia';g.fillText(suit,42,108);
    g.save();g.translate(214,300);g.rotate(Math.PI);
    g.font='900 54px Georgia';g.fillText(rank,0,0);
    g.font='44px Georgia';g.fillText(suit,0,50);g.restore();
    if('JQK'.indexOf(rank)>=0||rank==='A'){g.strokeStyle='#b8860b';g.lineWidth=4;
      g.beginPath();g.roundRect(66,66,124,226,16);g.stroke();
      g.fillStyle='#8a6a2c';g.font='900 118px Georgia';g.fillText(rank,128,205);
      g.fillStyle=red?'#c62828':'#1a1a2e';g.font='64px Georgia';g.fillText(suit,128,272);}
    else{g.font='150px Georgia';g.fillText(suit,128,238);}});
  cardTexCache[k]=t;return t;}
var cardBackTex=null;
function cardBack(){if(cardBackTex)return cardBackTex;
  cardBackTex=tex(256,358,function(g){g.fillStyle='#7c1a24';
    g.beginPath();g.roundRect(2,2,252,354,26);g.fill();
    g.strokeStyle='#f3e9c9';g.lineWidth=8;g.stroke();
    g.strokeStyle='#ffffff33';g.lineWidth=3;
    for(var i=-8;i<14;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+180,358);g.stroke();
      g.beginPath();g.moveTo(i*32,358);g.lineTo(i*32+180,0);g.stroke();}
    g.fillStyle='#f3e9c9';g.font='110px Georgia';g.textAlign='center';
    g.fillText('♠',128,225);});return cardBackTex;}
function card3d(rank,suit,up){var grp=new THREE.Group();
  var geo=new THREE.PlaneGeometry(.86,1.2);
  var front=new THREE.Mesh(geo,mat({map:cardFace(rank,suit),roughness:.5,alphaTest:.1,transparent:true}));
  front.position.z=.012;
  var back=new THREE.Mesh(geo,mat({map:cardBack(),roughness:.5,alphaTest:.1,transparent:true}));
  back.rotation.y=Math.PI;back.position.z=-.012;
  var edge=new THREE.Mesh(new THREE.BoxGeometry(.84,1.18,.02),
    mat({color:0xf3e9c9,roughness:.6}));
  grp.add(edge,front,back);grp.userData.up=up;
  grp.rotation.y=up?0:Math.PI;return grp;}
function readCards(container){var rows=[];
  container.querySelectorAll('.cs').forEach(function(cs){
    if(cs.closest('[hidden]'))return;
    var cards=[];cs.querySelectorAll(':scope > .cw, :scope .cw').forEach(function(cw){
      var f=cw.querySelector('.card .f');if(!f)return;
      var sp=f.querySelectorAll('span');if(sp.length<2)return;
      var cardEl=cw.querySelector('.card');
      cards.push({r:sp[0].textContent.trim(),s:sp[1].textContent.trim(),
        up:!!(cardEl&&cardEl.classList.contains('up'))});});
    /* dedupe imbriques */
    if(cards.length)rows.push(cards.slice(0,9));});
  return rows.slice(0,4);}
function buildCards(rows,animate){var g=new THREE.Group();g.add(felt(3.9,2.3));chipStacks(g);
  var deck=card3d('A','♠',false);deck.position.set(3.2,.55,-1.15);
  deck.rotation.x=-.5;g.add(deck);
  if(!rows.length){['A','K','Q','J'].forEach(function(r,i){
    var c=card3d(r,['♠','♥','♦','♣'][i],true);
    c.position.set(-1.35+i*.9,-.15,0);c.rotation.z=(i-1.5)*.09;g.add(c);});}
  rows.forEach(function(cards,ri){var n=cards.length;
    var sc=Math.min(1,5.6/Math.max(n,1)/.95);
    var y=rows.length>1?(.78-ri*(1.55/Math.max(rows.length-1,1))):-.1;
    cards.forEach(function(cd,ci){var c=card3d(cd.r,cd.s,cd.up);
      var x=(ci-(n-1)/2)*.95*sc;
      c.scale.setScalar(sc);c.position.set(x,y,-ri*.25);
      c.rotation.z=(ci-(n-1)/2)*.035;
      g.add(c);
      if(animate&&!RM){var tx=x,ty=y,tz=-ri*.25,up=cd.up,delay=(ri*n+ci)*90;
        c.position.set(3.2,.9,-1);c.rotation.y=Math.PI;
        tween(620,delay,function(k){var e=1-Math.pow(1-k,3);
          c.position.set(3.2+(tx-3.2)*e,.9+(ty-.9)*e+Math.sin(e*Math.PI)*.55,-1+(tz+1)*e);
          c.rotation.y=Math.PI+(up?-Math.PI:0)*Math.max(0,(e-.35)/.65);});}});});
  return g;}

/* ---------- roues / roulettes ---------- */
var RO_ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RU_ORDER=[0,28,9,26,30,11,7,20,32,17,5,22,34,15,3,24,36,13,1,37,27,10,25,29,12,8,19,31,18,6,21,33,16,4,23,35,14,2];
var RO_RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var WF_SEG=[1,2,1,5,1,2,10,1,2,1,5,1,20,1,2,1,5,1,2,10,1,2,5,'J'];
var BS_SEG=[1,2,1,5,2,1,10,2,1,5,1,2,20,1,2,5,1,2,1,10,2,1,5,'J'];
function wheelDisc(labels,colors){var n=labels.length;
  var t=tex(1024,1024,function(g){g.translate(512,512);
    for(var i=0;i<n;i++){var a0=i/n*Math.PI*2-Math.PI/2-Math.PI/n,a1=(i+1)/n*Math.PI*2-Math.PI/2-Math.PI/n;
      g.fillStyle=colors[i];g.beginPath();g.moveTo(0,0);
      g.arc(0,0,505,a0,a1);g.closePath();g.fill();
      g.strokeStyle='#e8c66a';g.lineWidth=3;g.stroke();
      g.save();g.rotate((a0+a1)/2+Math.PI/2);g.translate(0,-428);
      g.fillStyle='#fff';g.font='900 '+(n>30?40:52)+'px Arial';
      g.textAlign='center';g.textBaseline='middle';
      g.shadowColor='#000';g.shadowBlur=5;g.fillText(labels[i],0,0);g.restore();}
    var gr=g.createRadialGradient(0,0,30,0,0,300);
    gr.addColorStop(0,'#8a5a24');gr.addColorStop(.7,'#4a2a12');gr.addColorStop(1,'#2a1808');
    g.fillStyle=gr;g.beginPath();g.arc(0,0,300,0,7);g.fill();
    g.strokeStyle='#e8c66a';g.lineWidth=6;g.beginPath();g.arc(0,0,296,0,7);g.stroke();
    g.fillStyle='#ffd94d';g.font='900 54px Georgia';g.textAlign='center';
    g.fillText('FORTUNA',0,150);});
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(2.35,2.45,.22,64),
    [WOOD,mat({map:t,roughness:.45}),WOOD]);
  var grp=new THREE.Group();grp.add(disc);
  for(var i=0;i<n;i++){var a=i/n*Math.PI*2;
    var sep=new THREE.Mesh(new THREE.BoxGeometry(.035,.12,.42),GOLD);
    sep.position.set(Math.sin(a)*2.08,.1,-Math.cos(a)*2.08);
    sep.rotation.y=a;grp.add(sep);}
  var cone=new THREE.Mesh(new THREE.ConeGeometry(.55,.75,32),GOLD);
  cone.position.y=.45;grp.add(cone);
  var hub=new THREE.Mesh(new THREE.SphereGeometry(.2,24,18),GOLD);
  hub.position.y=.9;grp.add(hub);
  return grp;}
function buildWheel(kind){var g=new THREE.Group();g.add(felt(3.9,2.5,-1.5));
  var labels,colors;
  if(kind==='ro'||kind==='ru'){var order=kind==='ro'?RO_ORDER:RU_ORDER;
    labels=order.map(function(v){return v===37?'00':''+v;});
    colors=order.map(function(v){return (v===0||v===37)?'#1b7a3d':
      (RO_RED.indexOf(v)>=0?'#b71c1c':'#16161f');});}
  else{var seg=kind==='bsg'?BS_SEG:WF_SEG;
    var cols={1:'#2e7d32',2:'#1565c0',5:'#c49000',10:'#c62828',20:'#6a1b9a',J:'#e8c66a'};
    labels=seg.map(function(v){return v==='J'?'★':''+v;});
    colors=seg.map(function(v){return cols[v];});}
  var wheel=wheelDisc(labels,colors);wheel.position.y=-.55;g.add(wheel);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(2.62,.14,14,64),WOOD);
  rim.rotation.x=Math.PI/2;rim.position.y=-.42;g.add(rim);
  var ball=null;
  if(kind==='ro'||kind==='ru'){ball=new THREE.Mesh(new THREE.SphereGeometry(.14,24,18),
    mat({color:0xffffff,roughness:.15,metalness:.1}));
    ball.position.set(0,-.28,-2.02);g.add(ball);}
  var pointer=new THREE.Mesh(new THREE.ConeGeometry(.16,.42,4),GOLD);
  pointer.position.set(0,.15,-2.75);pointer.rotation.x=Math.PI;g.add(pointer);
  chipStacks(g,-1.35);
  g.userData={wheel:wheel,ball:ball};
  return g;}
function syncWheel(el){if(!el||!root||!root.userData.wheel)return;
  var m=/rotate\(([-\d.]+)deg\)/.exec(el.style.transform||'');
  var target=m?parseFloat(m[1]):0;
  var dm=/([\d.]+)s/.exec(el.style.transition||'');
  var dur=dm?parseFloat(dm[1])*1000:0;
  var key=target+'/'+dur;
  if(spinState&&spinState.key===key)return;
  var wheel=root.userData.wheel,ball=root.userData.ball;
  var from=wheel.rotation.y,to=-target*Math.PI/180;
  var ballFrom=spinState?spinState.ballAngle:0;
  spinState={key:key,ballAngle:ballFrom};
  if(RM||dur<300||Math.abs(to-from)<.01){wheel.rotation.y=to;
    if(ball)ball.position.set(0,-.28,-2.02);return;}
  tween(dur,0,function(k){var e=1-Math.pow(1-k,4);
    wheel.rotation.y=from+(to-from)*e;
    if(ball){var turns=Math.PI*2*7;
      var ang=ballFrom-turns*e; /* sens inverse, finit en haut (multiple de 2pi) */
      var r=2.55-.53*Math.pow(k,2.2);
      ball.position.set(Math.sin(ang)*r,-.28+Math.sin(k*Math.PI)*.12,-Math.cos(ang)*r);
      spinState.ballAngle=ang;}});}

/* ---------- machines a sous ---------- */
var SLOT_SYMS=['🍒','🍋','🍇','🔔','💎','7️⃣','❤️','⭐'];
function reelMesh(){var t=tex(1024,256,function(g){
    SLOT_SYMS.forEach(function(s,i){var x=i*128;
      g.fillStyle=i%2?'#fff3d6':'#ffffff';g.fillRect(x,0,128,256);
      g.strokeStyle='#8a6a2c';g.lineWidth=4;g.strokeRect(x+4,4,120,248);
      g.save();g.translate(x+64,128);g.rotate(Math.PI/2);
      g.font='118px Arial';g.textAlign='center';g.textBaseline='middle';
      var glyph=s.indexOf('❤')>=0?'♥':s.indexOf('⭐')>=0?'★':
        s.indexOf('7')>=0?'7':s.replace('️','');
      g.fillStyle=glyph==='♥'?'#d81b3a':glyph==='★'?'#e8a400':
        glyph==='7'?'#1565c0':'#1a1a2e';
      g.fillText(glyph,0,4);g.restore();});});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  var m=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,.72,36,1,true),
    mat({map:t,roughness:.35,side:THREE.DoubleSide}));
  m.rotation.z=Math.PI/2;
  var spin=new THREE.Group();spin.add(m);
  var grp=new THREE.Group();grp.add(spin);
  [-.38,.38].forEach(function(x){var ring=new THREE.Mesh(
    new THREE.TorusGeometry(.78,.05,10,36),GOLD);
    ring.rotation.y=Math.PI/2;ring.position.x=x;grp.add(ring);});
  grp.userData.cyl=spin;return grp;}
function buildSlot(count){var g=new THREE.Group();
  var box=new THREE.Mesh(new THREE.BoxGeometry(count*1.05+.7,2.5,.5),
    mat({color:0x3e2723,roughness:.4,metalness:.3}));
  box.position.set(0,-.1,-.55);g.add(box);
  var trim=new THREE.Mesh(new THREE.BoxGeometry(count*1.05+.85,2.65,.18),GOLD);
  trim.position.set(0,-.1,-.78);g.add(trim);
  var reels=[];
  for(var i=0;i<count;i++){var r=reelMesh();
    r.position.set((i-(count-1)/2)*1.05,-.1,0);g.add(r);reels.push(r);}
  var lever=new THREE.Group();
  var rod=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,12),GOLD);
  rod.position.y=.75;lever.add(rod);
  var knob=new THREE.Mesh(new THREE.SphereGeometry(.2,20,16),
    mat({color:0xc62828,roughness:.25}));
  knob.position.y=1.55;lever.add(knob);
  lever.position.set(count*1.05/2+.75,-.7,-.2);lever.rotation.z=-.25;g.add(lever);
  for(var j=0;j<9;j++){var bulb=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),
    mat({color:0xffd94d,emissive:0xffaa00,emissiveIntensity:1.4}));
    bulb.position.set(-count*.52+j*(count*1.04/8),1.32,-.35);g.add(bulb);
    idle.push({o:bulb,f:function(o,t){o.material.emissiveIntensity=
      1+Math.sin(t*6+o.position.x*3)*.8;}});}
  chipStacks(g,-1.45);
  g.userData={reels:reels,lever:lever,vel:reels.map(function(){return 0;}),
    target:reels.map(function(){return null;}),lastChange:0};
  return g;}
function symIndex(s){s=(s||'').trim();for(var i=0;i<SLOT_SYMS.length;i++)
  if(s.indexOf(SLOT_SYMS[i].replace('️',''))>=0)return i;return -1;}
function syncReels(symbols){if(!root||!root.userData.reels)return;
  var u=root.userData;u.lastChange=performance.now();
  symbols.forEach(function(s,i){var idx=symIndex(s);
    if(idx>=0&&u.target[i]!==idx){u.target[i]=idx;
      if(u.vel[i]<14)u.vel[i]=14+i*3;}});}

/* ---------- des ---------- */
function dieFace(v){return tex(192,192,function(g){g.fillStyle='#fffdf4';
  g.beginPath();g.roundRect(3,3,186,186,30);g.fill();
  g.strokeStyle='#d8c9a3';g.lineWidth=4;g.stroke();
  var P={1:[[96,96]],2:[[56,56],[136,136]],3:[[52,52],[96,96],[140,140]],
    4:[[56,56],[136,56],[56,136],[136,136]],
    5:[[52,52],[140,52],[96,96],[52,140],[140,140]],
    6:[[56,48],[136,48],[56,96],[136,96],[56,144],[136,144]]};
  g.fillStyle=v===1?'#c62828':'#1a1a2e';
  P[v].forEach(function(p){g.beginPath();g.arc(p[0],p[1],19,0,7);g.fill();});});}
var DIE_ROT={1:[0,0,0],2:[-Math.PI/2,0,0],3:[0,0,Math.PI/2],
  4:[0,0,-Math.PI/2],5:[Math.PI/2,0,0],6:[Math.PI,0,0]};
function buildDice(values){var g=new THREE.Group();g.add(felt(3.9,2.3));chipStacks(g);
  var faces=[3,4,1,6,2,5].map(function(v){return mat({map:dieFace(v),roughness:.3});});
  var dice=values.map(function(v,i){var d=new THREE.Mesh(
      new THREE.BoxGeometry(.92,.92,.92),faces);
    d.position.set((i-(values.length-1)/2)*1.35,-.35,.1);
    var r=DIE_ROT[v]||[0,0,0];d.rotation.set(r[0],r[1],r[2]);
    g.add(d);return d;});
  g.userData={dice:dice};return g;}
function rollDice(values){if(!root||!root.userData.dice)return;
  root.userData.dice.forEach(function(d,i){var v=values[i];if(!v)return;
    var r=DIE_ROT[v],from=[d.rotation.x,d.rotation.y,d.rotation.z];
    var to=[r[0]+Math.PI*4,r[1]+Math.PI*2*(i+1),r[2]+Math.PI*2];
    var y0=d.position.y;
    if(RM){d.rotation.set(r[0],r[1],r[2]);return;}
    tween(950,i*140,function(k){var e=1-Math.pow(1-k,3);
      d.rotation.set(from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,
        from[2]+(to[2]-from[2])*e);
      d.position.y=y0+Math.sin(k*Math.PI)*.85*(1-k*.4);});});}

/* ---------- generique / accueil / divers ---------- */
function buildGeneric(kind){var g=new THREE.Group();g.add(felt(3.9,2.3));chipStacks(g);
  if(kind==='pf'){var coin=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.1,48),
      [GOLD,mat({map:tex(256,256,function(c){c.fillStyle='#e8c66a';
        c.beginPath();c.arc(128,128,126,0,7);c.fill();c.fillStyle='#7a5510';
        c.font='900 120px Georgia';c.textAlign='center';c.textBaseline='middle';
        c.fillText('F',128,134);}),metalness:.7,roughness:.3}),GOLD]);
    coin.rotation.x=Math.PI/2;coin.position.y=.1;g.add(coin);
    g.userData={coin:coin};idle.push({o:coin,f:function(o,t){
      if(!root||!root.userData.flipping)o.rotation.y=Math.sin(t*1.4)*.5;}});}
  else if(kind==='rr'){var cyl=new THREE.Group();
    for(var i=0;i<6;i++){var a=i/6*Math.PI*2;
      var ch=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.7,24),
        mat({color:i===0?0xc62828:0x37474f,metalness:.7,roughness:.3}));
      ch.rotation.x=Math.PI/2;
      ch.position.set(Math.sin(a)*.78,Math.cos(a)*.78,0);cyl.add(ch);}
    var hub2=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.8,24),GOLD);
    hub2.rotation.x=Math.PI/2;cyl.add(hub2);
    cyl.position.y=.05;g.add(cyl);g.userData={cyl:cyl};
    idle.push({o:cyl,f:function(o,t){o.rotation.z=t*.5;}});}
  else if(kind==='kn'||kind==='bg'){g.userData={balls:new THREE.Group()};
    g.add(g.userData.balls);}
  else{['A','K','Q','J'].forEach(function(r,i){
      var c=card3d(r,['♠','♥','♦','♣'][i],true);
      c.position.set(-1.35+i*.9,-.15,0);c.rotation.z=(i-1.5)*.09;g.add(c);});}
  return g;}
function syncBalls(nums){if(!root||!root.userData.balls)return;
  var grp=root.userData.balls;
  while(grp.children.length)grp.remove(grp.children[0]);
  var cols=['#c62828','#1565c0','#2e7d32','#6a1b9a','#ef6c00','#00838f'];
  nums.slice(0,10).forEach(function(n,i){var b=new THREE.Mesh(
    new THREE.SphereGeometry(.42,28,20),
    mat({map:tex(256,256,function(c){c.fillStyle=cols[i%6];c.fillRect(0,0,256,256);
      c.fillStyle='#fff';c.beginPath();c.arc(128,128,62,0,7);c.fill();
      c.fillStyle='#1a1a2e';c.font='900 74px Arial';c.textAlign='center';
      c.textBaseline='middle';c.fillText(n,128,132);}),roughness:.25}));
    b.position.set((i-(Math.min(nums.length,10)-1)/2)*.92,
      -.35+Math.abs(Math.sin(i*1.7))*.25,.15);
    grp.add(b);
    if(!RM)tween(600,i*70,function(k){b.position.y+=0;
      b.scale.setScalar(.3+.7*(1-Math.pow(1-k,3)));});});}

/* ---------- moteur ---------- */
function tween(dur,delay,fn){tweens.push({t0:performance.now()+(delay||0),
  dur:dur,fn:fn});}
function disposeScene(){idle=[];tweens=[];spinState=null;
  scene.traverse(function(o){if(o.geometry)o.geometry.dispose();
    if(o.material){(Array.isArray(o.material)?o.material:[o.material])
      .forEach(function(m){if(m.map&&Object.values(cardTexCache).indexOf(m.map)<0
        &&m.map!==cardBackTex)m.map.dispose();m.dispose();});}});
  scene=new THREE.Scene();lights();root=null;}
function setScene(grp,camPos,lookY){disposeScene();root=grp;scene.add(grp);
  camera.position.set(camPos[0],camPos[1],camPos[2]);
  camera.lookAt(0,lookY||0,0);resize();}
function resize(){var w=stage.clientWidth||340,h=stage.clientHeight||236;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);

var WHEEL_EL={ro:'roWheel',ru:'ruWheel',wf:'wfWheel',bsg:'bsWheel'};
var DICE_SEC={cr:1,sb:1,ck:1,uo:1,pd:1};
var SLOT_SEC={slot:3,s5:5,sg:3};
function visible(el){if(!el||el.hidden)return false;
  var s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return false;
  var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
function context(){var md=document.getElementById('md');
  if(visible(md)){var h=md.querySelector('.bx h1');
    return{key:'modal:'+(h?h.textContent.trim():''),el:md.querySelector('.bx'),
      modal:true};}
  var secs=document.querySelectorAll('section[id]');
  for(var i=0;i<secs.length;i++)if(visible(secs[i]))
    return{key:secs[i].id,el:secs[i]};
  var st=document.getElementById('st');
  if(visible(st))return{key:'home',el:st.querySelector('.bx')};
  var app=document.getElementById('app');
  if(visible(app))return{key:'app',el:app};
  return null;}
function attach(c){var anchor=c.el.querySelector(':scope > h1, :scope > .rohead, :scope > #hd');
  if(anchor&&anchor.nextSibling!==stage)
    c.el.insertBefore(stage,anchor.nextSibling);
  else if(!anchor&&stage.parentNode!==c.el)c.el.insertBefore(stage,c.el.firstChild);
  resize();}
function dieValues(el){var vals=[];
  el.querySelectorAll('.die').forEach(function(d){
    var t=d.textContent.trim(),faces='⚀⚁⚂⚃⚄⚅',i=faces.indexOf(t[0]);
    if(i>=0)vals.push(i+1);
    else{var m=/(\d)/.exec(d.getAttribute('aria-label')||t);
      vals.push(m?+m[1]:0);}});
  return vals;}
function startContext(c){attach(c);sig='';
  stage.style.height=(WHEEL_EL[c.key]?'292px':'236px');
  if(WHEEL_EL[c.key]){mode='wheel';
    setScene(buildWheel(c.key),[0,4.6,6.2],-.35);}
  else if(SLOT_SEC[c.key]){mode='slot';
    setScene(buildSlot(SLOT_SEC[c.key]),[0,1.4,5.9],-.1);}
  else if(DICE_SEC[c.key]){mode='dice';
    var v=dieValues(c.el);if(!v.length)v=[1,1];
    setScene(buildDice(v),[0,2.6,6.4],-.3);}
  else if(c.key==='home'){mode='home';
    var g=buildWheel('ro');g.scale.setScalar(.82);
    setScene(g,[0,4.4,6.6],-.4);
    idle.push({o:g.userData.wheel,f:function(o,t){o.rotation.y=t*.35;}});}
  else if(c.key==='pf'||c.key==='rr'||c.key==='kn'||c.key==='bg'){
    mode=c.key;setScene(buildGeneric(c.key),[0,2.4,6.6],-.25);}
  else if(c.modal){var title=c.key.toLowerCase();
    if(/roue|bonus/.test(title)){mode='wheel';
      setScene(buildWheel('wf'),[0,4.6,6.2],-.35);}
    else if(/421|yam|dés|des |menteur/.test(title)){mode='dice';
      setScene(buildDice([4,2,1]),[0,2.6,6.4],-.3);}
    else if(/tournoi|poker/.test(title)){mode='cards';
      setScene(buildCards(readCards(c.el),true),[0,2.2,6.8],-.15);}
    else{mode='generic';setScene(buildGeneric('x'),[0,2.4,6.6],-.25);}}
  else{mode='cards';setScene(buildCards(readCards(c.el),true),[0,2.2,6.8],-.15);}}
function poll(){var c=context();
  if(!c){if(stage.parentNode)stage.parentNode.removeChild(stage);ctx='';return;}
  if(c.key!==ctx){ctx=c.key;startContext(c);return;}
  if(stage.parentNode!==c.el)attach(c);
  if(mode==='wheel'&&WHEEL_EL[ctx])
    syncWheel(document.getElementById(WHEEL_EL[ctx]));
  else if(mode==='cards'){var rows=readCards(c.el);
    var s=JSON.stringify(rows);
    if(s!==sig){var first=sig==='';sig=s;
      setScene(buildCards(rows,!first),[0,2.2,6.8],-.15);}}
  else if(mode==='dice'&&!c.modal){var v=dieValues(c.el),s2=v.join(',');
    if(s2!==sig){var f2=sig==='';sig=s2;
      if(!root||!root.userData.dice||root.userData.dice.length!==v.length)
        setScene(buildDice(v),[0,2.6,6.4],-.3);
      else if(!f2)rollDice(v);}}
  else if(mode==='dice'&&c.modal){var txt=c.el.textContent;
    var found=[];txt.replace(/[⚀-⚅]/g,function(ch){
      found.push('⚀⚁⚂⚃⚄⚅'.indexOf(ch)+1);return ch;});
    var s3=found.join(',');
    if(found.length&&s3!==sig){sig=s3;
      if(root.userData.dice.length!==found.length)
        setScene(buildDice(found),[0,2.6,6.4],-.3);
      else rollDice(found);}}
  else if(mode==='slot'){var reels=c.el.querySelectorAll('.reel'),syms=[];
    reels.forEach(function(r){syms.push(r.textContent.trim());});
    if(ctx==='sg')syms=syms.slice(3,6);
    var s4=syms.join('|');
    if(s4!==sig){sig=s4;syncReels(syms);}}
  else if(mode==='pf'){var coinEl=document.getElementById('pfCoin');
    if(root)root.userData.flipping=!!(coinEl&&coinEl.classList.contains('flipping'));}
  else if(mode==='kn'||mode==='bg'){var nums=[];
    c.el.querySelectorAll('.hit,.drawn').forEach(function(n){
      var t=n.textContent.trim();if(/^\d+$/.test(t))nums.push(t);});
    var s5=nums.join(',');
    if(s5!==sig){sig=s5;syncBalls(nums);}}}
function frame(){requestAnimationFrame(frame);
  if(document.hidden||!stage.parentNode)return;
  var dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,now=performance.now();
  tweens=tweens.filter(function(tw){if(now<tw.t0)return true;
    var k=Math.min(1,(now-tw.t0)/tw.dur);tw.fn(k);return k<1;});
  if(!RM)idle.forEach(function(i){i.f(i.o,t);});
  if(mode==='slot'&&root&&root.userData.reels){var u=root.userData;
    var stable=now-u.lastChange>380;
    u.reels.forEach(function(r,i){var cyl=r.userData.cyl;
      if(u.vel[i]>0){cyl.rotation.x+=u.vel[i]*dt;
        if(stable&&u.target[i]!==null){u.vel[i]*=Math.pow(.02,dt);
          var step=Math.PI*2/SLOT_SYMS.length;
          var want=u.target[i]*step;
          var cur=cyl.rotation.x%(Math.PI*2);
          var diff=((want-cur)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;
          cyl.rotation.x+=diff*Math.min(1,dt*7);
          if(Math.abs(diff)<.01&&u.vel[i]<.4){u.vel[i]=0;
            cyl.rotation.x=Math.round(cyl.rotation.x/(Math.PI*2))*Math.PI*2+want;}}}
      else if(u.target[i]!==null&&!RM)cyl.rotation.x+=Math.sin(t*2+i)*.0006;});}
  if(mode==='pf'&&root&&root.userData.coin&&root.userData.flipping&&!RM)
    root.userData.coin.rotation.y+=dt*22;
  renderer.render(scene,camera);}
lights();setInterval(poll,220);poll();frame();
window.__lfCasino3D={stage:stage,mode:function(){return mode;},
  ctx:function(){return ctx;},renderer:renderer};
})();
