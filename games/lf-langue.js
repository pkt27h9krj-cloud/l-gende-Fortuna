/* Légendes Fortuna — langue FR / EN (v99, 26 décembre 2026).
   Réglage dans le profil principal, gardé sur l'appareil.
   Traduit l'accueil OS, le Guide, la Boutique, les profils et le
   casino (écrans + annonces VoiceOver). Les voix générées des jeux
   d'histoire restent françaises pour l'instant : en anglais, le
   croupier ne parle pas français par-dessus, les annonces passent
   en anglais au lecteur d'écran. */
(function(){
'use strict';
var KEY='lf_langue';
var lang='fr';
try{var saved=localStorage.getItem(KEY);
 if(saved==='fr'||saved==='en')lang=saved;
 else if(/^en\b/i.test(navigator.language||''))lang='en';}catch(e){}

/* ---- Cartes et nombres dynamiques ---- */
var RANKS={as:'Ace',valet:'Jack',dame:'Queen',roi:'King'};
var SUITS={pique:'spades','cœur':'hearts',coeur:'hearts',carreau:'diamonds','trèfle':'clubs',trefle:'clubs'};
function cardEN(r,s){return (RANKS[r.toLowerCase()]||r)+' of '+SUITS[s.toLowerCase()]}
var DYN=[
 [/(\d[\d\s\u202f]*)\s*jetons?\b/gi,'$1 chips'],
 [/(\d[\d\s\u202f]*)\s*cristaux\b/gi,'$1 crystals'],
 [/(\d[\d\s\u202f]*)\s*grilles?\b/gi,'$1 grids'],
 [/(\d+)\s*applications\b/gi,'$1 apps'],
 [/(\d+)\s*articles\b/gi,'$1 items'],
 [/(\d+)\s*cartes\b/gi,'$1 cards'],
 [/(\d+)\s*circuits\b/gi,'$1 tracks'],
 [/(\d+)\s*voitures\b/gi,'$1 cars'],
 [/(\d+)\s*chapitres\b/gi,'$1 chapters'],
 [/(\d+)\s*jeux\b/gi,'$1 games'],
 [/(\d+)\s*points\b/gi,'$1 points'],
 [/position (\d+) sur (\d+)/gi,'position $1 of $2'],
 [/(\d+) jeux affichés/gi,'$1 games shown'],
 [/(\d+) jeu affiché/gi,'$1 game shown'],
 [/main (\d+)/gi,'hand $1'],
 [/Main (\d+)/g,'Hand $1'],
 [/niveau (\d+)/gi,'level $1'],
 [/Niveau (\d+)/g,'Level $1'],
 [/(\d+)\s*pour cent/gi,'$1 percent'],
 [/(\d+)\s*fois\b/gi,'$1 times'],
 [/(\d+)\s*à minuit/gi,'$1 at midnight'],
 [/(\d+)\s*par jour/gi,'$1 per day'],
 [/(\d+)\s*€\/mois/gi,'€$1/month'],
 [/(\d+)\s*à\s*(\d+)\s*€/gi,'€$1 to €$2']
];

/* ---- Dictionnaire (phrases entières d'abord) ---- */
var D={
/* Accueil / OS */
"Écran de verrouillage":"Lock screen","Déverrouiller":"Unlock","Bureau":"Home screen",
"Bureau déverrouillé":"Home screen unlocked","Retour au bureau":"Back to home screen",
"Choisir une application":"Choose an app","Applications":"Apps",
"Applications, jeux rangés du plus joué au moins joué":"Apps, games ranked from most played to least played",
"Applications, ordre manuel choisi dans le profil principal":"Apps, manual order chosen in the main profile",
"Événement du jour":"Event of the day","Récompense du jour à réclamer":"Daily reward to claim",
"Soldes":"Balances","Centre de contrôle":"Control Center","Verrouiller":"Lock",
"Retour à l’écran de verrouillage":"Back to the lock screen",
"Ancien accueil":"Old home screen","Revoir l’écran d’accueil d’avant, sans rien perdre":"See the old home screen again, without losing anything",
"Retour au système":"Back to the system","Retour au bureau du système":"Back to the system home screen",
"Musique du menu":"Menu music","activée":"on","coupée":"off","activé":"on","coupé":"off",
"Hors ligne":"Offline","Hors ligne, mode avion actif":"Offline, airplane mode on",
"Course néon, 17 circuits":"Neon racing, 17 tracks",
"Voitures, couleurs, jantes, ailerons, néons, plaque, tuning":"Cars, colors, rims, spoilers, neons, plate, tuning",
"Rivaux, classement, saison, trophées":"Rivals, rankings, season, trophies",
"La Guerre des Flammes":"War of Flames","L’Anneau Noir":"The Black Ring",
"Casino isolé, 38 jeux, 500 jetons gratuits par jour":"Isolated casino, 38 games, 500 free chips per day",
"Bonus, trophées, statistiques":"Bonuses, trophies, statistics",
"Profil du souverain":"Sovereign profile","Réglages":"Settings",
"Notifications, code d’accès, version":"Notifications, access code, version",
"Trophées":"Trophies","Vitrine de l’empire, gagnés et verrouillés":"Empire showcase, earned and locked",
"Cadeaux":"Gifts","Grille de 9 cadeaux, packs de rareté, niveaux":"9-gift grid, rarity packs, levels",
"Inventaire":"Inventory","Tes chiffres de joueur, cinq jeux":"Your player numbers, five games",
"Statistiques":"Statistics","Circuits":"Tracks","Les 17 circuits Street Racing":"The 17 Street Racing tracks",
"Calendrier":"Calendar","Événements de l’empire, prochains jours":"Empire events, coming days",
"Journal":"Journal","Tes exploits récents dans l’empire":"Your recent feats in the empire",
"Guide":"Guide","Cristaux, cadeaux, jetons, profils, boutique":"Crystals, gifts, chips, profiles, shop",
"Personnalisation":"Customization","Championnat":"Championship","Radio de l’Empire":"Empire Radio",
"grilles gratuites":"free grids","Casino isolé, jetons non affichés ici":"Isolated casino, chips not shown here",
/* Guide */
"Tout comprendre, vite.":"Understand everything, fast.","Touche une carte.":"Tap a card.",
"Guide Légendes Fortuna. Touche une carte pour comprendre et ouvrir le bon endroit.":"Legends Fortuna Guide. Tap a card to understand and open the right place.",
"Cartes du guide":"Guide cards","Cristaux":"Crystals",
"Gagnés en course. Ils achètent voitures, pièces, grilles et packs.":"Earned by racing. They buy cars, parts, grids and packs.",
"Ouvrir Cadeaux":"Open Gifts","9 cases, tu en ouvres 3. Une voiture secrète peut tomber.":"9 boxes, you open 3. A secret car can drop.",
"Grilles gratuites":"Free grids","En jouant hors casino : 300 points d’activité = 1 grille offerte.":"By playing outside the casino: 300 activity points = 1 free grid.",
"Voir mes cadeaux":"See my gifts","Jetons casino":"Casino chips",
"500 gratuits à minuit. Casino isolé : jamais en argent, jamais ailleurs.":"500 free at midnight. Isolated casino: never cash, never anywhere else.",
"Ouvrir Royal Fortuna":"Open Royal Fortuna","5 profils":"5 profiles",
"Principal = tout. Chaque jeu = ses infos seulement. Course = un seul profil.":"Main = everything. Each game = only its own info. Racing = one single profile.",
"Ouvrir le profil":"Open the profile","Boutique":"Shop",
"Prix affichés, bientôt. Aucun paiement branché pour le moment.":"Prices shown, coming soon. No payment connected yet.",
"Voir la boutique":"See the shop","Course en trois":"Racing in three",
"Street Racing, Personnalisation, Championnat : une application, toujours ensemble.":"Street Racing, Customization, Championship: one app, always together.",
"Ouvrir Street Racing":"Open Street Racing","Accueil à ton goût":"Home screen your way",
"Fonds d’écran, plus joué en premier, ordre manuel : profil principal.":"Wallpapers, most played first, manual order: main profile.",
"Ouvrir les réglages":"Open settings","Hors connexion":"Offline",
"Ouvre une fois en ligne. Ensuite, mode avion : les jeux restent là.":"Open once online. Then airplane mode: the games stay there.",
"Vies Anneau Noir":"Black Ring lives","Idée bientôt : racheter des vies pour repartir sans attendre.":"Coming soon idea: buy lives to jump back in without waiting.",
"Ouvrir L’Anneau Noir":"Open The Black Ring",
"cartes courtes : cristaux, cadeaux, jetons, profils, boutique":"short cards: crystals, gifts, chips, profiles, shop",
/* Boutique */
"Boutique de l’empire":"Empire shop","Choisis un jeu, vois ses trésors. Aucun paiement pour le moment.":"Pick a game, see its treasures. No payment yet.",
"Boutique de l’empire. Aucun paiement pour le moment, articles bientôt.":"Empire shop. No payment yet, items coming soon.",
"Jeux de la boutique":"Shop games","BIENTÔT":"COMING SOON","Bientôt":"Coming soon",
"Bientôt. Aucun paiement pour le moment.":"Coming soon. No payment yet.",
"POPULAIRE":"POPULAR","EXCLUSIF":"EXCLUSIVE","MEILLEUR RAPPORT":"BEST VALUE","VIP":"VIP",
"choisi":"selected","Touche un article pour son prix.":"Tap an item for its price.",
"Cristaux":"Crystals","Pour ta prochaine voiture":"For your next car","Le pack des pilotes":"The drivers' pack",
"Le coffre de l’empereur":"The emperor's chest","Pièce exclusive":"Exclusive part",
"Achetable seulement, jamais gagnée":"Buy-only, never won","Moteur exclusif":"Exclusive engine",
"Voiture exclusive":"Exclusive car","Grille de cadeaux":"Gift grid","3 cases à ouvrir":"3 boxes to open",
"3 grilles":"3 grids","Triple chance":"Triple chance","Pack rare":"Rare pack","Pack légendaire":"Legendary pack",
"3 packs légendaires":"3 legendary packs","Le trésor complet":"The complete treasure",
"Voiture possible":"Possible car","Packs de jetons":"Chip packs","Pour tenir la soirée":"To last the evening",
"Le tapis des rois":"The kings' table","Abonnement":"Subscription",
"1 000 jetons à minuit au lieu de 500":"1,000 chips at midnight instead of 500",
"Chargeur XL":"XL magazine","Tire plus longtemps sans recharger":"Shoot longer without reloading",
"Puissance +":"Power +","Des balles qui font mal":"Bullets that hurt",
"Viseur personnalisé":"Custom sight","Ton style, ta précision":"Your style, your precision",
"Une arme unique, la tienne":"A unique weapon, yours","Pack complet":"Complete pack",
"Toutes les améliorations":"All upgrades","5 vies":"5 lives",
"Reprends le combat sans attendre":"Jump back into the fight without waiting",
/* Profils / réglages accueil */
"Langue":"Language","Français":"French","Anglais":"English",
"Fond d’écran de l’accueil principal":"Main home screen wallpaper","Fond d’écran":"Wallpaper",
"Empire violet":"Purple empire","Cristal-dragon":"Crystal dragon","Néon rose et bleu":"Pink and blue neon",
"Or royal":"Royal gold","Flammes":"Flames","Nuit profonde":"Deep night","Aurore verte":"Green aurora",
"Océan":"Ocean","Galaxie":"Galaxy","Rouge royal":"Royal red","Forêt":"Forest",
"Soleil couchant":"Sunset","Arc-en-ciel sombre":"Dark rainbow","Carbone":"Carbon",
"Accueil adaptatif":"Adaptive home screen","Accueil adaptatif, plus joué en premier":"Adaptive home screen, most played first",
"Réorganiser les applications":"Rearrange apps","Monter":"Move up","Descendre":"Move down",
"Monte ou descends chaque application. Street Racing, Personnalisation et Championnat bougent ensemble. Ton ordre est utilisé quand l’accueil adaptatif est désactivé.":"Move each app up or down. Street Racing, Customization and Championship move together. Your order is used when the adaptive home screen is off.",
"Street Racing, Personnalisation et Championnat":"Street Racing, Customization and Championship",
"Volumes Street Racing":"Street Racing volumes","Volume":"Volume","Musique":"Music","Moteur":"Engine","Sons":"Sounds",
"Retour":"Back","Sous-titres":"Subtitles","Retour au jeu":"Back to the game",
"Le Profil n’a pas pu s’ouvrir, retour au bureau":"The Profile could not open, back to home screen",
"n’a pas pu s’ouvrir, retour au bureau":"could not open, back to home screen",
/* Casino : accueil et onglets */
"Choisis ton jeu":"Pick your game","Rechercher un jeu":"Search for a game",
"Argent 100 % fictif":"100% fake money",
"500 jetons fictifs gratuits chaque jour à minuit, cumulables.":"500 free fake chips every day at midnight, they add up.",
"Tous":"All","Favoris":"Favorites","Nouveautés":"New","Pokers":"Pokers","Blackjacks":"Blackjacks",
"Cartes":"Cards","Roulettes":"Roulettes","Roues":"Wheels","Dés":"Dice","Machines":"Slots",
"Numéros":"Numbers","Paris":"Bets","Tension":"Tension","Profil":"Profile",
"Mes favoris":"My favorites","Mes trophées":"My trophies","Entraînement":"Training","Mon bilan":"My report",
"Les pokers":"Pokers","Les blackjacks":"Blackjacks","Les autres jeux de cartes":"Other card games",
"Les roulettes":"Roulettes","Les roues":"Wheels","Les dés":"Dice","Les machines à sous":"Slot machines",
"Numéros et grattage":"Numbers and scratch cards","Les paris":"Bets",
"Touche un jeu pour l'ouvrir directement.":"Tap a game to open it directly.",
"Recherche":"Search","Fermer la recherche":"Close search",
/* Casino : jeux et descriptions */
"Poker fermé":"Draw poker","Poker 3 cartes":"3-card poker","Poker des Caraïbes":"Caribbean poker",
"Laisse rouler":"Let it ride","Baccara":"Baccarat","Bataille":"War","Chien rouge":"Red dog",
"Plus ou moins":"Over or under","Dés poker":"Poker dice","Roulette américaine":"American roulette",
"Roulette russe":"Russian roulette","Roue de la fortune":"Wheel of fortune","Roue d'argent":"Money wheel",
"Machine à sous":"Slot machine","Machine 5 rouleaux":"5-reel slots","Machine Fruits":"Fruit slots",
"Carte à gratter":"Scratch card","Pile ou face":"Heads or tails","Course de chevaux":"Horse racing",
"Bluffe et rafle les jetons":"Bluff and grab the chips","5 cartes, jette et échange":"5 cards, discard and draw",
"La banque doit se qualifier":"The dealer must qualify","Deux mains à battre":"Two hands to beat",
"La banque montre une carte":"The dealer shows one card","Flop, tournant, rivière":"Flop, turn, river",
"Retire tes mises en route":"Pull back your bets as you go","Approche 21 sans dépasser":"Get close to 21 without going over",
"Échange tes cartes":"Switch your cards","Le plus proche de 9 gagne":"Closest to 9 wins",
"Ta carte contre la banque":"Your card against the dealer","Tombe entre les bornes":"Land between the posts",
"La bille décide":"The ball decides","Avec le double zéro":"With the double zero",
"Duel contre Marcel":"Duel against Marcel","Le Joker paie 40 fois":"The Joker pays 40 times",
"La roue des fêtes":"The fairground wheel","Les dés font la loi":"The dice rule",
"Trois dés, triple à 30 fois":"Three dice, triple pays 30 times","La cage aux dés":"The dice cage",
"Moins, 7, ou plus ?":"Under, 7, or over?","Une main de poker aux dés":"A poker hand with dice",
"Trois Cœurs = jackpot":"Three Hearts = jackpot","Cinq rouleaux, gros gains":"Five reels, big wins",
"Grille 3×3, 5 lignes":"3×3 grid, 5 lines","Tes numéros porte-bonheur":"Your lucky numbers",
"Complète ta ligne":"Complete your line","Trois pareils gagnent":"Three of a kind wins",
"Double à chaque victoire":"Double with every win","Mise sur ton champion":"Bet on your champion",
/* Casino : table et actions */
"Distribuer":"Deal","Nouvelle main":"New hand","Nouvelle partie":"New game","Menu":"Menu","Règles":"Rules",
"Tirer":"Hit","Rester":"Stand","Doubler":"Double","Séparer":"Split","Conseil":"Advice",
"Banque":"Dealer","Joueur":"Player","Égalité":"Tie","Vos cartes":"Your cards","Tes cartes":"Your cards",
"Votre carte":"Your card","Ta carte":"Your card","Le tableau":"The board","Tableau":"Board",
"Cartes communes":"Community cards","Main suivante":"Next hand","Se coucher":"Fold","Relancer":"Raise",
"Tapis":"All in","Suivre":"Call","Miser":"Bet","Mise":"Bet","Ta mise":"Your bet","Votre mise":"Your bet",
"mise":"bet","Solde":"Balance","solde":"balance","Caisse commune":"Shared bankroll","caisse commune":"shared bankroll",
"Choisissez votre mise":"Choose your bet","Choisis ta mise":"Choose your bet",
"puis Distribuer":"then Deal","Le but : approcher 21 sans dépasser":"Goal: get close to 21 without going over",
"Pas assez de jetons":"Not enough chips","Pas assez de jetons pour cette mise":"Not enough chips for this bet",
"Blackjack paie 3 pour 2 · La banque reste à 17":"Blackjack pays 3 to 2 · Dealer stands on 17",
"Blackjack paie 1 pour 1 · Banque 22 = égalité":"Blackjack pays 1 to 1 · Dealer 22 = tie",
"Échange de cartes":"Card exchange","Mise de départ":"Ante","Jouer":"Play","Bonus de main":"Hand bonus",
"Les bornes et la troisième carte":"The posts and the third card",
"Grande main + petite main":"High hand + low hand","Tes 7 cartes (touche pour la petite main)":"Your 7 cards (tap for the low hand)",
"Banque qualifiée dès As-Roi":"Dealer qualifies with Ace-King or better",
"Le barillet":"The cylinder","La pièce":"The coin","Lancer":"Spin","Lancer la bille":"Spin the ball",
"Lancer les dés":"Roll the dice","Lancer les rouleaux":"Spin the reels","Lancer le tirage":"Start the draw",
"Tourner la roue":"Spin the wheel","Acheter une carte":"Buy a card","Commencer le duel":"Start the duel",
"Échanger les cartes du dessus":"Switch the top cards","Garder et jouer":"Keep and play",
"Ambiance":"Ambiance","Ambiance casino":"Casino ambiance",
"Le croupier lit les cartes":"The dealer reads the cards","Jouer sans VoiceOver":"Play without VoiceOver","jouer sans VoiceOver":"play without VoiceOver",
"Adversaires":"Opponents","Niveau de l'IA":"AI level","Débutant":"Beginner","Confirmé":"Intermediate","Expert":"Expert",
"Échange d'une carte":"One-card exchange","Avec":"With","Sans":"Without",
"Analyse de fin de partie":"End-of-game analysis","Activée":"On","Désactivée":"Off","Comment jouer":"How to play",
"Reprendre la partie":"Resume the game","Jeux affichés":"Games shown",
/* Casino : annonces */
"La banque montre":"The dealer shows","La banque retourne":"The dealer reveals",
"La banque tire":"The dealer draws","La banque avait":"The dealer had","La banque a":"The dealer has",
"La banque gagne":"The dealer wins","Le croupier gagne":"The dealer wins",
"La banque reste à":"The dealer stands on","Vous restez à":"You stand on","Tu restes à":"You stand on",
"Votre total":"Your total","Ton total":"Your total","Son total":"Their total","Total":"Total","total":"total",
"dépassé":"bust","Dépassé":"Bust","souple":"soft","Vous gagnez":"You win","Tu gagnes":"You win",
"Vous perdez":"You lose","Tu perds":"You lose","gagné":"won","perdu":"lost",
"Victoire":"Victory","Défaite":"Defeat","égalité":"tie","mise rendue":"bet returned","mises rendues":"bets returned",
"Vous récupérez votre mise":"You get your bet back","Tu récupères ta mise":"You get your bet back",
"Vous doublez":"You double","Vous tirez":"You draw","Tu tires":"You draw",
"Vous échangez":"You exchange","Tu échanges":"You exchange",
"Vous gardez vos cartes":"You keep your cards","Tu gardes tes cartes":"You keep your cards",
"Vous montrez vos cartes":"You show your cards","Vous cachez vos cartes":"You hide your cards",
"Cartes échangées":"Cards exchanged","Paire séparée en deux mains":"Pair split into two hands",
"À vous de jouer":"Your turn","À vous":"Your turn","À toi":"Your turn",
"Main terminée":"Hand over","Touchez Main suivante pour continuer":"Tap Next hand to continue",
"Retour au menu":"Back to the menu","Les rouleaux tournent":"The reels are spinning",
"Les dés roulent":"The dice are rolling","Rien ne va plus":"No more bets","la bille tourne":"the ball is spinning",
"face cachée":"face down","première carte":"first card","deuxième carte":"second card",
"troisième carte":"third card","quatrième carte":"fourth card","cinquième carte":"fifth card",
"carte commune":"community card","petite main":"low hand","grande main":"high hand",
"double paire":"two pair","quinte flush royale":"royal flush","quinte flush":"straight flush",
"carte haute":"high card","brelan":"three of a kind","suite":"straight","couleur":"flush","carré":"four of a kind",
"paire":"pair","rien":"nothing","le flop":"the flop","le tournant":"the turn","la rivière":"the river","le pot":"the pot",
"jetons":"chips","Jeton":"Chip","cristaux":"crystals","et":"and",
"Ambiance de casino activée":"Casino ambiance on","Ambiance de casino désactivée":"Casino ambiance off",
"Le croupier ne lit plus les cartes":"The dealer no longer reads the cards",
"Onglets du casino":"Casino tabs","Onglets du casino par type de jeu":"Casino tabs by game type",
"Catégories de jeux":"Game categories","Réglages du casino":"Casino settings",
"Profil Royal Fortuna":"Royal Fortuna Profile","Nouveau":"New","Contre Marcel, une case tue":"Against Marcel, one square kills",
"Le Morpion de la Mort":"Death Tic-Tac-Toe","La Tour de la Mort":"Tower of Death","Le Coffre piégé":"The Trapped Chest",
"jeux affichés":"games shown","jeu affiché":"game shown","les derniers ajoutés":"the latest additions",
"Tous les jeux, rangés par familles":"All games, sorted by family","Catégorie":"Category",
"niveau, trophées, défis du jour, jackpot, statistiques et réglages":"level, trophies, daily challenges, jackpot, statistics and settings",
"Son":"Sound","Croupier":"Dealer","Boutique, packs de jetons":"Shop, chip packs",
"Rechercher un jeu par son nom":"Search for a game by name","Mes jeux préférés":"My favorite games",
"Touche le cœur sur un jeu pour l’ajouter ici":"Tap the heart on a game to add it here",
"aucun pour le moment":"none yet","Roues et dés":"Wheels and dice","Machines et numéros":"Slots and numbers",
"Jeux de cartes":"Card games","Familles FORTUNA":"FORTUNA families",
};
var KEYS=Object.keys(D).sort(function(a,b){return b.length-a.length});
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
var RES=KEYS.map(function(k){
 return [new RegExp('(^|[^A-Za-zÀ-ÖØ-öø-ÿ])'+esc(k)+'(?![A-Za-zÀ-ÖØ-öø-ÿ])','g'),D[k]]});

function translate(s){
 if(lang!=='en'||typeof s!=='string'||!s)return s;
 var out=s;
 out=out.replace(/\b(as|valet|dame|roi|10|9|8|7|6|5|4|3|2)\s+de\s+(pique|cœur|coeur|carreau|trèfle|trefle)\b/gi,
   function(m,r,su){return cardEN(r,su)});
 for(var i=0;i<RES.length;i++)(function(re,val){
   out=out.replace(re,function(m,pre){return pre+val})})(RES[i][0],RES[i][1]);
 for(var j=0;j<DYN.length;j++)out=out.replace(DYN[j][0],DYN[j][1]);
 return out;
}

/* ---- Application au DOM, avec retour FR propre ---- */
var origText=new WeakMap(),origAttr=new WeakMap();
function skip(node){var p=node.parentNode;
 while(p){if(p.nodeType===1&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))return true;p=p.parentNode}
 return false}
function doText(node){
 if(skip(node))return;
 if(!origText.has(node))origText.set(node,node.nodeValue);
 var src=origText.get(node);
 /* si le jeu a réécrit le texte en français, on repart de lui */
 if(lang==='en'&&node.nodeValue!==translate(src)&&node.nodeValue!==src){origText.set(node,node.nodeValue);src=node.nodeValue}
 var want=lang==='en'?translate(src):src;
 if(node.nodeValue!==want)node.nodeValue=want;
}
function doAttrs(el){
 if(/^(SCRIPT|STYLE)$/.test(el.tagName))return;
 ['aria-label','title','placeholder'].forEach(function(a){
  if(!el.hasAttribute||!el.hasAttribute(a))return;
  var store=origAttr.get(el);if(!store){store={};origAttr.set(el,store)}
  if(!(a in store))store[a]=el.getAttribute(a);
  var cur=el.getAttribute(a),src=store[a];
  if(lang==='en'&&cur!==translate(src)&&cur!==src){store[a]=cur;src=cur}
  var want=lang==='en'?translate(src):src;
  if(cur!==want)el.setAttribute(a,want);
 });
}
function apply(root){
 root=root||document.body;if(!root)return;
 document.documentElement.lang=lang;
 var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 var n;while((n=walker.nextNode()))doText(n);
 if(root.querySelectorAll)root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(doAttrs);
 if(root.nodeType===1)doAttrs(root);
}
var applying=false;
function applySafe(root){if(applying)return;applying=true;
 try{apply(root)}catch(e){}applying=false}
var obs=null;
function watch(){
 if(obs||!document.body)return;
 obs=new MutationObserver(function(muts){
  if(applying)return;
  muts.forEach(function(m){
   if(m.type==='characterData')applySafe(m.target.parentNode||document.body);
   else if(m.type==='attributes')applySafe(m.target);
   else m.addedNodes.forEach(function(nd){
     if(nd.nodeType===3)applySafe(nd.parentNode||document.body);
     else if(nd.nodeType===1)applySafe(nd)});
  });
 });
 obs.observe(document.body,{childList:true,subtree:true,characterData:true,
  attributes:true,attributeFilter:['aria-label','title','placeholder']});
}
function set(l){
 if(l!=='fr'&&l!=='en')return;
 lang=l;try{localStorage.setItem(KEY,l)}catch(e){}
 applySafe(document.body);
 try{window.dispatchEvent(new CustomEvent('lf-langue',{detail:{lang:l}}))}catch(e){}
}
window.LFLangue={get:function(){return lang},set:set,t:translate,apply:function(){applySafe(document.body)}};
function reread(){try{var sv=localStorage.getItem(KEY);
 if((sv==='fr'||sv==='en')&&sv!==lang){lang=sv}}catch(e){}
 applySafe(document.body)}
try{window.addEventListener('storage',function(e){if(e.key===KEY)reread()});
 window.addEventListener('pageshow',reread);
 window.addEventListener('focus',reread);}catch(e){}
function boot(){applySafe(document.body);watch();
 /* les écrans dynamiques du casino se reconstruisent après coup
    (onglets ~700 ms, profil ~900 ms) : on réapplique par-dessus */
 [150,400,800,1300,2200].forEach(function(ms){
   setTimeout(function(){reread()},ms)});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
