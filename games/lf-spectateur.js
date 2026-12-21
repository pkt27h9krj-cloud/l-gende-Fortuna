/* ============================================================
   LÉGENDES FORTUNA — Mode spectateur commenté (lf-spectateur.js)
   Un commentateur sportif en texte, pour VoiceOver en français :
   il réagit aux événements des jeux (course, rival, police,
   mission, gros gain au casino, chapitre, choix) sans jamais
   influencer le jeu lui-même — au casino, il célèbre le gain
   après coup, sans prédiction ni encouragement à rejouer.

   API publique :
     window.LFSpectateur.mount(el)          monte le panneau dans el
                                            (élément ou sélecteur CSS)
     window.LFSpectateur.commenter(type, data)
                                            met un commentaire en file ;
                                            renvoie le texte, ou false si
                                            les commentaires sont coupés
     window.LFSpectateur.setActif(bool)     active / coupe, mémorisé
                                            dans lf_univers_v1 (flags)
     window.LFSpectateur.enregistrerClips({ course: 'url.mp3', ... })
                                            prêt pour de futurs clips de
                                            voix grave (par type ou par
                                            modèle, ex. 'casino-2') ;
                                            aucun clip n'est intégré ici

   Types reconnus : course, rival, police, mission, casino
   (gros gain), chapitre, choix, univers. Les synonymes courants
   sont acceptés (poursuite -> police, jackpot -> casino...).
   data (objet ou simple texte) : detail, adversaire, circuit,
   position, montant, jeu, chapitre, titre, choix, mission, nom.

   Honnêteté voix : ce module ne contient aucun clip de voix
   grave et n'utilise aucune voix du téléphone. Les commentaires
   sont du texte, lus par VoiceOver. Le panneau le dit clairement.
   ============================================================ */
(function (root) {
  'use strict';

  var KEY = 'lf_univers_v1';
  var DELAI_MS = 2800;          /* respiration entre deux commentaires */
  var MAX_FILE = 15;            /* au-delà, on laisse tomber les plus vieux */
  var MAX_HISTORIQUE = 50;
  var RECENT_MS = 24 * 60 * 60 * 1000;  /* événements d'univers « récents » */

  var LIBELLES = {
    course: 'Course', rival: 'Rival', police: 'Police',
    mission: 'Mission', casino: 'Casino', chapitre: 'Chapitre',
    choix: 'Choix', univers: 'Univers', spectateur: 'Spectateur'
  };

  var ALIAS = {
    race: 'course', depart: 'course', arrivee: 'course',
    depassement: 'course', victoire: 'course', circuit: 'course',
    rivaux: 'rival', duel: 'rival', boss: 'rival', ennemi: 'rival',
    poursuite: 'police', sirenes: 'police', barrage: 'police',
    objectif: 'mission', quete: 'mission',
    gros_gain: 'casino', grosgain: 'casino', gain: 'casino',
    jackpot: 'casino', jetons: 'casino',
    chapter: 'chapitre', histoire: 'chapitre',
    decision: 'choix', dilemme: 'choix',
    generique: 'univers', evenement: 'univers', ville: 'univers'
  };

  /* Huit modèles par type, tirés en sac mélangé : jamais le même
     modèle deux fois de suite, même quand le sac se recharge. */
  var MODELES = {
    course: [
      'Feu vert sur {circuit} ! Tu lâches tout dès les premiers mètres, le peloton est déjà sous pression !',
      'On est en direct de {circuit} : {detail}. Et ça ne ralentit pas, mesdames et messieurs !',
      'Quelle trajectoire ! Tu coupes la courbe au millimètre, {position}, et les poursuivants n’en reviennent pas !',
      'Ça frotte, ça glisse, ça repart ! {detail}. On ne sait plus où regarder !',
      'Le moteur hurle, la route défile, et toi tu tiens la ligne comme un pilote de légende !',
      'Attention, le peloton se resserre derrière toi ! Un seul faux pas et tout peut basculer !',
      'C’est du grand spectacle sur {circuit} : de la vitesse, du cran, et un champion qui ne lâche rien !',
      'Tout le monde est debout dans les tribunes : {detail} !'
    ],
    rival: [
      'Et voilà {adversaire} qui entre en scène ! Le duel que tout le monde attendait commence maintenant !',
      'Regardez ce face-à-face : {detail}. Personne ne veut céder un centimètre !',
      '{adversaire} te provoque, mais tu restes de marbre. C’est ça, les grands champions !',
      'La tension monte d’un cran ! {adversaire} rôde, et chaque seconde compte double !',
      'Quel duel, mesdames et messieurs ! {detail}. Le public est en transe !',
      'Il veut ta place, {adversaire}, mais il va devoir venir la chercher. Et ce ne sera pas une promenade !',
      'On sent l’électricité dans l’air : toi d’un côté, {adversaire} de l’autre. Que le meilleur gagne !',
      'C’est personnel, maintenant ! {detail}. La suite s’annonce explosive !'
    ],
    police: [
      'Sirènes au loin ! La police entre dans la danse, et la poursuite vient de changer de niveau !',
      'Attention, ça chauffe : {detail}. Il va falloir garder la tête froide !',
      'Les forces de l’ordre sont sur tes talons ! Chaque virage peut tout décider !',
      'Quel sang-froid ! La police serre la vis, mais tu trouves encore une porte de sortie !',
      'On entend les sirènes partout : {detail}. Le public retient son souffle !',
      'C’est une chasse à l’homme en direct ! La police ne lâche rien, et toi non plus !',
      'Barrage en vue ? Piège ou bluff ? Une chose est sûre : la police joue gros, là !',
      'La pression est maximale ! {detail}. Qui va craquer en premier ?'
    ],
    mission: [
      'Nouvelle mission sur la table : {mission}. Et vu ton regard, ça ne va pas traîner !',
      'C’est parti pour {mission} ! Plan simple : avancer, viser juste, ne rien lâcher !',
      'On entre dans le vif du sujet : {detail}. Tout l’empire regarde !',
      'Mission acceptée, sans trembler ! {mission}, et le chrono tourne déjà !',
      'Quel cran ! Tu fonces sur {mission} pendant que les autres hésitent encore !',
      'Le terrain est miné, les enjeux sont énormes : {detail}. On y croit !',
      'C’est le moment de vérité pour {mission}. Un geste, un seul, et tout bascule !',
      'Et ça avance, ça avance ! {detail}. La mission prend une tournure de légende !'
    ],
    /* Casino : on célèbre le gain passé, point. Aucune prédiction,
       aucune « veine », aucun encouragement à miser encore. */
    casino: [
      'Incroyable ! {montant} sur {jeu} ! Le hasard a parlé, et il a parlé fort !',
      'Regardez-moi ce gain : {montant} ! Rien n’était écrit d’avance, c’est ça, la magie du direct !',
      'Et ça tombe ! {detail}. {montant}, mesdames et messieurs, on se lève !',
      'Quel coup du destin sur {jeu} : {montant} ! Aucun système, aucun trucage, juste un moment énorme !',
      'La table explose de joie : {montant} ! On savoure, on souffle, on admire le moment !',
      'C’est le genre de gain qu’on raconte pendant des années : {montant} sur {jeu} !',
      'Et voilà le gros coup ! {detail}. Le hasard ne doit rien à personne, et cette fois il a souri !',
      'Mesdames et messieurs, {montant} ! On applaudit le champion, et on respecte le hasard qui a tranché !'
    ],
    chapitre: [
      'Et nous ouvrons {chapitre} ! Accrochez-vous, l’histoire ne fait que commencer à mordre !',
      'Nouveau chapitre, nouvelle tension : {detail}. On ne cligne pas des yeux !',
      'La page se tourne sur {chapitre}, et l’air devient électrique !',
      'C’est reparti pour {chapitre} ! Les enjeux montent, le cœur cogne, on y est !',
      'Attention, séquence majeure : {detail}. Ce chapitre va laisser des traces !',
      'Et l’histoire bascule dans {chapitre} ! Personne ne sortira indemne de celui-là !',
      'Silence dans les tribunes… {chapitre} commence, et chaque pas compte !',
      'Quel retournement nous attend dans {chapitre} ? Une chose est sûre : ça va secouer !'
    ],
    choix: [
      'Et le choix tombe : {choix} ! Tout l’univers vient de retenir son souffle !',
      'Décision énorme, mesdames et messieurs : {detail}. Les conséquences arrivent !',
      'Tu as tranché : {choix}. C’est courageux, c’est net, et ça va compter partout !',
      'Le moment que tout le monde attendait : {choix} ! Tout l’empire va en parler !',
      'Quel cran dans ce choix ! {detail}. On assume, on avance, on ne regarde pas en arrière !',
      'Et voilà, {choix} ! Un seul geste, et l’histoire change de direction !',
      'Les tribunes murmurent : {choix}. Était-ce le bon choix ? L’avenir le dira, en direct !',
      'C’est officiel : {detail}. Et croyez-moi, ce choix va résonner dans tous les jeux !'
    ],
    univers: [
      'Pendant ce temps, dans l’univers Fortuna : {detail}. Ça bouge, ça vit, ça prépare quelque chose !',
      'Flash spécial de l’empire : {detail}. Restez avec nous, la suite arrive !',
      'On nous signale ceci : {detail}. L’univers Fortuna ne dort jamais !',
      'Et ça bouge encore dans les coulisses : {detail}. Le public veut la suite !',
      'Direct de l’empire : {detail}. Quelle ambiance, mesdames et messieurs !',
      'Petit séisme dans l’univers : {detail}. On suit ça de très près !'
    ],
    spectateur: [
      'Bienvenue en mode spectateur commenté ! Je commente tes exploits en direct, en texte, pour VoiceOver.',
      'Le micro est ouvert, les tribunes sont pleines : bienvenue dans le mode spectateur commenté !',
      'Installe-toi, champion : le mode spectateur commenté est en direct, et ça va vibrer !'
    ]
  };

  var DETAIL_DEFAUT = {
    course: 'la course bat son plein',
    rival: 'ton rival montre les dents',
    police: 'les gyrophares se rapprochent',
    mission: 'l’objectif est en vue',
    casino: 'les jetons tombent en cascade',
    chapitre: 'l’histoire prend un nouveau virage',
    choix: 'la décision est prise',
    univers: 'quelque chose se prépare',
    spectateur: 'le direct commence'
  };

  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

  /* ---------- Stockage lf_univers_v1, fusion défensive ----------
     On relit l'état frais avant chaque écriture et on ne touche
     qu'à nos clés dans flags (préservées par lf-univers.js) :
     réputations, téléphone, événements et choix restent intacts. */

  function stockage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }

  function lireUnivers() {
    var ls = stockage();
    if (!ls) return {};
    try {
      var brut = JSON.parse(ls.getItem(KEY) || 'null');
      return isObj(brut) ? brut : {};
    } catch (e) { return {}; }
  }

  function majUnivers(mutation) {
    var ls = stockage();
    if (!ls) return false;
    try {
      var brut = ls.getItem(KEY);
      var univers = lireUnivers();
      if (brut && !Object.keys(univers).length) {
        try { if (!isObj(JSON.parse(brut))) return false; } catch (e) { return false; }
      }
      if (!isObj(univers.flags)) univers.flags = {};
      mutation(univers.flags, univers);
      ls.setItem(KEY, JSON.stringify(univers));
      return true;
    } catch (e) { return false; }
  }

  function lireActifStocke(defaut) {
    var flags = lireUnivers().flags;
    if (isObj(flags) && typeof flags.spectateurActif === 'boolean') {
      return flags.spectateurActif;
    }
    return defaut;
  }

  /* ---------- État du module ---------- */

  var actif = lireActifStocke(true);
  var monte = false;
  var accueilFait = false;
  var ecouteInstallee = false;
  var file = [];              /* commentaires en attente d'annonce */
  var historique = [];        /* { type, texte, ts }, ordre chronologique */
  var dernierItem = null;
  var minuteur = null;        /* respiration entre deux annonces */
  var clips = {};             /* futurs clips de voix grave, par type/modèle */
  var sacs = {};              /* sacs mélangés anti-répétition, par type */
  var dernierModele = {};     /* dernier modèle tiré, par type */
  var ui = null;              /* références DOM du panneau */

  /* ---------- Fabrication des commentaires ---------- */

  function normaliserType(type) {
    var t = String(type == null ? '' : type).toLowerCase().trim()
      .replace(/[\s-]+/g, '_');
    if (MODELES[t]) return t;
    if (ALIAS[t]) return ALIAS[t];
    return 'univers';
  }

  function nettoyer(valeur, max) {
    var s = String(valeur == null ? '' : valeur)
      .replace(/[<>{}]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (s.length > max) s = s.slice(0, max - 1).trim() + '…';
    return s;
  }

  function champ(data, noms, defaut, max) {
    for (var i = 0; i < noms.length; i++) {
      var v = data[noms[i]];
      if (v != null && String(v).trim() !== '') return nettoyer(v, max || 100);
    }
    return defaut;
  }

  function formaterMontant(data) {
    var v = data.montant != null ? data.montant
      : (data.gain != null ? data.gain : data.jetons);
    if (typeof v === 'number' && isFinite(v)) {
      var n = Math.round(v);
      var txt;
      try { txt = n.toLocaleString('fr-FR'); }
      catch (e) { txt = String(n); }
      return txt + ' jetons';
    }
    if (v != null && String(v).trim() !== '') return nettoyer(v, 60);
    return 'un gros paquet de jetons';
  }

  function formaterChapitre(data) {
    var v = data.chapitre != null ? data.chapitre : data.numero;
    if (typeof v === 'number' && isFinite(v)) return 'le chapitre ' + Math.round(v);
    if (v != null && /^\d+$/.test(String(v).trim())) {
      return 'le chapitre ' + String(v).trim();
    }
    if (v != null && String(v).trim() !== '') return nettoyer(v, 80);
    if (data.titre != null && String(data.titre).trim() !== '') {
      return '« ' + nettoyer(data.titre, 80) + ' »';
    }
    return 'la suite de l’histoire';
  }

  function formaterPosition(data) {
    var v = data.position;
    if (typeof v === 'number' && isFinite(v)) {
      var n = Math.round(v);
      return n === 1 ? 'en tête, premier' : n + 'e au classement';
    }
    if (v != null && String(v).trim() !== '') return nettoyer(v, 60);
    return 'au coude à coude';
  }

  function valeurs(data, type) {
    return {
      nom: champ(data, ['nom', 'joueur', 'pseudo'], 'champion'),
      adversaire: champ(data, ['adversaire', 'rival', 'nomRival', 'ennemi'],
        'ton rival'),
      circuit: champ(data, ['circuit', 'lieu', 'piste'], 'le circuit'),
      position: formaterPosition(data),
      montant: formaterMontant(data),
      jeu: champ(data, ['jeu', 'table'], 'la table'),
      chapitre: formaterChapitre(data),
      choix: champ(data, ['choix', 'label', 'decision'], 'ce choix'),
      mission: champ(data, ['mission', 'titreMission', 'objectif'],
        'la mission'),
      detail: champ(data, ['detail', 'texte', 'message'],
        DETAIL_DEFAUT[type] || DETAIL_DEFAUT.univers, 180)
        .replace(/\.+$/, '')
    };
  }

  /* Sac mélangé : chaque modèle sort une fois avant recharge, et la
     recharge ne remet jamais le dernier modèle en tête. */
  function tirerModele(type) {
    var modeles = MODELES[type];
    if (!sacs[type] || !sacs[type].length) {
      var indices = modeles.map(function (_, i) { return i; });
      for (var i = indices.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = indices[i]; indices[i] = indices[j]; indices[j] = tmp;
      }
      if (indices.length > 1 && indices[0] === dernierModele[type]) {
        var t2 = indices[0]; indices[0] = indices[1]; indices[1] = t2;
      }
      sacs[type] = indices;
    }
    var idx = sacs[type].shift();
    dernierModele[type] = idx;
    return idx;
  }

  function construire(type, data) {
    var idx = tirerModele(type);
    var vals = valeurs(data, type);
    var texte = MODELES[type][idx].replace(/\{(\w+)\}/g, function (_, cle) {
      return vals[cle] != null ? vals[cle] : '';
    });
    texte = texte.replace(/\s+/g, ' ')
      .replace(/\s+([,.])/g, '$1')
      .replace(/\.\./g, '.')
      .trim();
    return { type: type, modele: type + '-' + idx, texte: texte, ts: Date.now() };
  }

  /* ---------- File d'attente aria-live poli ---------- */

  function majFileInfo() {
    if (!ui) return;
    var n = file.length;
    ui.fileInfo.textContent = n === 0
      ? 'Aucun commentaire en attente.'
      : n + (n > 1 ? ' commentaires en attente d’annonce.'
                   : ' commentaire en attente d’annonce.');
  }

  function jouerClip(item) {
    /* Prêt pour de vrais clips de voix grave : s'ils sont fournis un
       jour via enregistrerClips, ils jouent par-dessus le texte,
       qui reste toujours affiché et annoncé. Rien n'est généré ici. */
    var src = clips[item.modele] || clips[item.type];
    if (!src || typeof Audio === 'undefined') return;
    try {
      var audio = new Audio(src);
      var p = audio.play && audio.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (e) { /* le texte suffit, jamais d'erreur visible */ }
  }

  function heure(ts) {
    try {
      return new Date(ts).toLocaleTimeString('fr-FR',
        { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function annoncer(item) {
    dernierItem = item;
    historique.push(item);
    if (historique.length > MAX_HISTORIQUE) {
      historique = historique.slice(-MAX_HISTORIQUE);
    }
    if (ui) {
      ui.live.textContent = item.texte;
      var li = creer('li', 'lfs-hist-item');
      var meta = creer('span', 'lfs-hist-meta',
        (LIBELLES[item.type] || 'Univers') + ' · ' + heure(item.ts) + ' — ');
      li.appendChild(meta);
      li.appendChild(document.createTextNode(item.texte));
      ui.liste.insertBefore(li, ui.liste.firstChild || null);
      while (ui.liste.children.length > MAX_HISTORIQUE) {
        ui.liste.removeChild(ui.liste.lastChild);
      }
    }
    jouerClip(item);
    majFileInfo();
  }

  function traiterFile() {
    if (!actif || !monte || minuteur != null || !file.length) return;
    var item = file.shift();
    annoncer(item);
    minuteur = setTimeout(function () {
      minuteur = null;
      traiterFile();
    }, DELAI_MS);
    if (minuteur && typeof minuteur.unref === 'function') minuteur.unref();
    majFileInfo();
  }

  function commenter(type, data) {
    if (isObj(type) && data == null) { data = type.data; type = type.type; }
    if (!actif) return false;
    var d = isObj(data) ? data
      : (data != null ? { detail: String(data) } : {});
    var item = construire(normaliserType(type), d);
    /* Même texte déjà en attente : on ne le met pas deux fois en file. */
    for (var i = 0; i < file.length; i++) {
      if (file[i].texte === item.texte) return item.texte;
    }
    if (file.length >= MAX_FILE) file.shift();
    file.push(item);
    majFileInfo();
    traiterFile();
    return item.texte;
  }

  /* ---------- Activation mémorisée ---------- */

  function majBoutonsEtat() {
    if (!ui) return;
    ui.etat.textContent = actif
      ? 'État : commentaires activés, en direct.'
      : 'État : commentaires coupés.';
    ui.btnActiver.textContent = actif ? '✓ Activés' : 'Activer';
    ui.btnActiver.className = 'lfs-btn' + (actif ? ' lfs-btn-choisi' : '');
    ui.btnActiver.setAttribute('aria-label', actif
      ? 'Commentaires activés, choisi. Les commentaires défilent en texte pour VoiceOver.'
      : 'Activer les commentaires du spectateur, non choisi. Toucher pour les entendre en texte avec VoiceOver.');
    ui.btnCouper.textContent = actif ? 'Couper' : '✓ Coupés';
    ui.btnCouper.className = 'lfs-btn' + (actif ? '' : ' lfs-btn-choisi');
    ui.btnCouper.setAttribute('aria-label', actif
      ? 'Couper les commentaires du spectateur, non choisi. Toucher pour les arrêter et vider la file.'
      : 'Commentaires coupés, choisi. Aucun commentaire ne sera annoncé.');
  }

  function setActif(valeur, interne) {
    interne = isObj(interne) ? interne : {};
    var nouveau = !!valeur;
    var change = nouveau !== actif;
    actif = nouveau;
    if (!interne.sansEcrire) {
      majUnivers(function (flags) { flags.spectateurActif = actif; });
    }
    if (!change) { majBoutonsEtat(); return actif; }
    if (!actif) {
      file = [];
      if (minuteur != null) { clearTimeout(minuteur); minuteur = null; }
      if (monte && ui) {
        annoncer({
          type: 'spectateur', modele: 'spectateur-off', ts: Date.now(),
          texte: 'Commentaires coupés. Le spectateur se tait, à toi de jouer en paix.'
        });
      }
    } else if (monte && ui) {
      annoncer({
        type: 'spectateur', modele: 'spectateur-on', ts: Date.now(),
        texte: 'Commentaires activés ! Le spectateur reprend le micro, en texte pour VoiceOver.'
      });
      traiterFile();
    }
    majBoutonsEtat();
    majFileInfo();
    return actif;
  }

  /* ---------- Événements lf_univers ----------
     Au montage, on commente les événements récents de l'univers
     partagé (events de lf_univers_v1), puis on écoute les nouveaux :
     événement storage (autre onglet), CustomEvent 'lf_univers' si un
     jeu en émet, et une vérification douce toutes les 5 secondes
     pour les écritures du même onglet. Un filigrane dans flags
     évite de recommenter deux fois le même événement. */

  function classifier(texte) {
    var t = String(texte || '').toLowerCase();
    if (/police|gyrophare|sirène|commissariat|patrouille/.test(t)) return 'police';
    if (/casino|jetons|jackpot|gros gain|blackjack|roulette/.test(t)) return 'casino';
    if (/chapitre/.test(t)) return 'chapitre';
    if (/choix|décision|decision/.test(t)) return 'choix';
    if (/rival|collectionneur|duel|tricheur/.test(t)) return 'rival';
    if (/course|circuit|pilote|voiture/.test(t)) return 'course';
    if (/mission|objectif/.test(t)) return 'mission';
    return 'univers';
  }

  function scannerEvenements() {
    if (!monte) return 0;
    var univers = lireUnivers();
    var events = Array.isArray(univers.events) ? univers.events : [];
    events = events.filter(function (e) { return isObj(e) && e.text; });
    if (!events.length) return 0;

    var flags = isObj(univers.flags) ? univers.flags : {};
    var dernierId = flags.spectateurDernierEvenement;
    var candidats;
    if (dernierId) {
      var idx = -1;
      events.forEach(function (e, i) { if (e.id === dernierId) idx = i; });
      candidats = idx >= 0 ? events.slice(idx + 1) : []; /* filigrane perdu : ne pas recommenter l'ancien */
    } else {
      candidats = events.slice(-3);
    }

    var maintenant = Date.now();
    var recents = candidats.filter(function (e) {
      return typeof e.ts !== 'number' || (maintenant - e.ts) <= RECENT_MS;
    }).slice(-3);

    var dernier = events[events.length - 1];
    if (dernier.id && dernier.id !== dernierId) {
      majUnivers(function (f) { f.spectateurDernierEvenement = String(dernier.id); });
    }
    if (!actif) return 0;
    var n = 0;
    recents.forEach(function (e) {
      if (commenter(classifier(e.text), { detail: String(e.text) })) n++;
    });
    return n;
  }

  function synchroniserActif() {
    var stocke = lireActifStocke(actif);
    if (stocke !== actif) setActif(stocke, { sansEcrire: true });
  }

  function installerEcoute() {
    if (ecouteInstallee || typeof root.addEventListener !== 'function') return;
    ecouteInstallee = true;
    root.addEventListener('storage', function (e) {
      if (e && e.key && e.key !== KEY) return;
      synchroniserActif();
      scannerEvenements();
    });
    ['lf_univers', 'lf-univers', 'lf:univers'].forEach(function (nom) {
      root.addEventListener(nom, function (e) {
        var d = e && e.detail;
        if (typeof d === 'string') commenter(classifier(d), { detail: d });
        else if (isObj(d) && d.type) commenter(d.type, isObj(d.data) ? d.data : d);
        else if (isObj(d) && d.text) commenter(classifier(d.text), { detail: d.text });
        else scannerEvenements();
      });
    });
    var intervalle = setInterval(function () {
      synchroniserActif();
      scannerEvenements();
    }, 5000);
    if (intervalle && typeof intervalle.unref === 'function') intervalle.unref();
  }

  /* ---------- Panneau sombre premium ---------- */

  function creer(tag, classe, texte) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texte != null) el.textContent = texte;
    return el;
  }

  function injecterStyle() {
    if (document.getElementById && document.getElementById('lfs-style')) return;
    var style = document.createElement('style');
    style.id = 'lfs-style';
    style.textContent =
      '.lfs-panel{box-sizing:border-box;max-width:560px;margin:12px auto;' +
      'padding:18px;border-radius:22px;color:#f2ead8;' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;' +
      'background:radial-gradient(ellipse at 50% 0%,#1d150a 0%,#0a0805 55%,#050403 100%);' +
      'border:1px solid rgba(216,178,92,.5);' +
      'box-shadow:0 18px 50px rgba(0,0,0,.65),inset 0 1px 0 rgba(244,220,154,.18)}' +
      '.lfs-panel *{box-sizing:border-box}' +
      '.lfs-entete{display:flex;justify-content:space-between;align-items:center;gap:12px}' +
      '.lfs-titre{margin:0;color:#f4dc9a;font-size:20px;line-height:1.25}' +
      '.lfs-direct{flex:none;color:#ff8a7a;font-size:12px;font-weight:800;letter-spacing:.08em}' +
      '.lfs-etat{color:#b8ab8d;font-size:13.5px;line-height:1.5;margin:8px 0 12px}' +
      '.lfs-live{min-height:56px;background:rgba(255,255,255,.05);' +
      'border:1px solid rgba(216,178,92,.35);border-left:4px solid #d8b25c;' +
      'border-radius:14px;padding:13px 15px;font-size:17.5px;line-height:1.5;color:#fff8e7}' +
      '.lfs-file{color:#8d8168;font-size:12.5px;margin:8px 2px 0}' +
      '.lfs-boutons{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}' +
      '.lfs-btn{flex:1 1 140px;min-height:52px;appearance:none;cursor:pointer;' +
      'border:1px solid rgba(216,178,92,.55);border-radius:14px;' +
      'background:rgba(216,178,92,.08);color:#f2ead8;' +
      'font-size:15.5px;font-weight:700;padding:12px 14px}' +
      '.lfs-btn-choisi{background:linear-gradient(180deg,#f4dc9a,#d8b25c);' +
      'color:#171106;border-color:#f4dc9a}' +
      '.lfs-btn:focus-visible{outline:3px solid #f4dc9a;outline-offset:2px}' +
      '.lfs-note{color:#b8ab8d;font-size:13px;line-height:1.55;margin:14px 2px 0}' +
      '.lfs-hist{margin:12px 0 0;padding:0 0 0 22px;max-height:260px;overflow-y:auto}' +
      '.lfs-hist-item{margin:0 0 10px;font-size:15px;line-height:1.5;color:#f2ead8}' +
      '.lfs-hist-meta{color:#d8b25c;font-weight:700;font-size:13px}' +
      '@media (prefers-reduced-motion:reduce){.lfs-panel *{transition:none!important}}';
    (document.head || document.body).appendChild(style);
  }

  function construirePanneau() {
    injecterStyle();
    var panel = creer('section', 'lfs-panel');
    panel.setAttribute('aria-label', 'Mode spectateur commenté');

    var entete = creer('div', 'lfs-entete');
    var titre = creer('h2', 'lfs-titre', '🎙️ Spectateur commenté');
    titre.id = 'lfs-titre';
    var direct = creer('span', 'lfs-direct', '● EN DIRECT');
    direct.setAttribute('aria-hidden', 'true');
    entete.appendChild(titre);
    entete.appendChild(direct);
    panel.appendChild(entete);
    panel.setAttribute('aria-labelledby', 'lfs-titre');

    var etat = creer('p', 'lfs-etat');
    panel.appendChild(etat);

    var live = creer('div', 'lfs-live');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    live.setAttribute('aria-label', 'Dernier commentaire du spectateur');
    live.textContent = actif
      ? 'Le spectateur est prêt. Les commentaires arriveront ici, en texte pour VoiceOver.'
      : 'Commentaires coupés. Touche Activer pour rouvrir le micro du spectateur.';
    panel.appendChild(live);

    var fileInfo = creer('p', 'lfs-file');
    panel.appendChild(fileInfo);

    var boutons = creer('div', 'lfs-boutons');
    var btnActiver = creer('button', 'lfs-btn');
    btnActiver.type = 'button';
    btnActiver.addEventListener('click', function () { setActif(true); });
    var btnCouper = creer('button', 'lfs-btn');
    btnCouper.type = 'button';
    btnCouper.addEventListener('click', function () { setActif(false); });
    var btnHistorique = creer('button', 'lfs-btn', 'Voir l’historique');
    btnHistorique.type = 'button';
    btnHistorique.setAttribute('aria-expanded', 'false');
    btnHistorique.setAttribute('aria-controls', 'lfs-historique');
    btnHistorique.setAttribute('aria-label',
      'Voir l’historique des commentaires, du plus récent au plus ancien.');
    var btnRejouer = creer('button', 'lfs-btn', 'Rejouer le dernier');
    btnRejouer.type = 'button';
    btnRejouer.setAttribute('aria-label',
      'Rejouer le dernier commentaire du spectateur.');
    var btnEffacer = creer('button', 'lfs-btn', 'Effacer l’historique');
    btnEffacer.type = 'button';
    btnEffacer.setAttribute('aria-label',
      'Effacer tout l’historique des commentaires.');
    boutons.appendChild(btnActiver);
    boutons.appendChild(btnCouper);
    boutons.appendChild(btnHistorique);
    boutons.appendChild(btnRejouer);
    boutons.appendChild(btnEffacer);
    panel.appendChild(boutons);

    var liste = creer('ol', 'lfs-hist');
    liste.id = 'lfs-historique';
    liste.hidden = true;
    liste.setAttribute('aria-label',
      'Historique des commentaires, du plus récent au plus ancien');
    panel.appendChild(liste);

    var note = creer('p', 'lfs-note',
      'En toute honnêteté : pour l’instant, les commentaires sont en texte ' +
      'seul, lus par VoiceOver. Aucun clip de voix grave n’est intégré à ce ' +
      'module et aucune voix du téléphone n’est utilisée. L’API est prête à ' +
      'recevoir de vrais clips plus tard, sans changer les commentaires.');
    panel.appendChild(note);

    btnHistorique.addEventListener('click', function () {
      var ouvrir = liste.hidden;
      liste.hidden = !ouvrir;
      btnHistorique.textContent = ouvrir ? 'Masquer l’historique' : 'Voir l’historique';
      btnHistorique.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
      btnHistorique.setAttribute('aria-label', ouvrir
        ? 'Masquer l’historique des commentaires.'
        : 'Voir l’historique des commentaires, du plus récent au plus ancien.');
    });

    btnRejouer.addEventListener('click', function () {
      if (!dernierItem) {
        live.textContent = 'Aucun commentaire à rejouer pour le moment.';
        return;
      }
      if (minuteur != null || file.length) {
        file.unshift({
          type: dernierItem.type, modele: dernierItem.modele,
          texte: dernierItem.texte, ts: Date.now()
        });
        majFileInfo();
      } else {
        live.textContent = '';
        var texte = dernierItem.texte;
        setTimeout(function () { live.textContent = texte; }, 60);
      }
    });

    btnEffacer.addEventListener('click', function () {
      historique = []; dernierItem = null;
      while (liste.firstChild) liste.removeChild(liste.firstChild);
      live.textContent = 'Historique des commentaires effacé.';
    });

    ui = {
      panel: panel, live: live, etat: etat, fileInfo: fileInfo,
      liste: liste, btnActiver: btnActiver, btnCouper: btnCouper
    };
    majBoutonsEtat();
    majFileInfo();
    return panel;
  }

  function mount(el) {
    if (typeof document === 'undefined') return null;
    var cible = null;
    if (typeof el === 'string') {
      try { cible = document.querySelector(el); } catch (e) { cible = null; }
    } else if (el && typeof el.appendChild === 'function') {
      cible = el;
    }
    if (!cible) cible = document.body;
    if (!cible) return null;

    actif = lireActifStocke(actif);
    if (!ui) construirePanneau();
    if (ui.panel.parentNode && ui.panel.parentNode !== cible) {
      ui.panel.parentNode.removeChild(ui.panel);
    }
    if (ui.panel.parentNode !== cible) cible.appendChild(ui.panel);
    monte = true;
    majBoutonsEtat();
    majFileInfo();
    installerEcoute();

    accueilFait = true; /* pas d'annonce au chargement : le panneau dit l'état */
    scannerEvenements();
    traiterFile();
    return ui.panel;
  }

  /* ---------- Clips futurs + lectures ---------- */

  function enregistrerClips(nouveaux) {
    clips = {};
    if (!isObj(nouveaux)) return 0;
    Object.keys(nouveaux).forEach(function (cle) {
      var v = nouveaux[cle];
      var src = typeof v === 'string' ? v
        : (isObj(v) && typeof v.src === 'string' ? v.src : '');
      if (src) clips[cle] = src;
    });
    return Object.keys(clips).length;
  }

  function getHistorique() {
    return historique.map(function (item) {
      return { type: item.type, texte: item.texte, ts: item.ts };
    });
  }

  var api = {
    mount: mount,
    commenter: commenter,
    setActif: function (valeur) { return setActif(valeur); },
    estActif: function () { return actif; },
    getHistorique: getHistorique,
    enregistrerClips: enregistrerClips,
    setClips: enregistrerClips,
    /* Lecture d'état pour les tests et le débogage, sans effet de bord. */
    _etat: function () {
      return {
        actif: actif, monte: monte, enAttente: file.length,
        historique: getHistorique(),
        dernierTexte: dernierItem ? dernierItem.texte : null
      };
    }
  };

  root.LFSpectateur = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window
  : (typeof globalThis !== 'undefined' ? globalThis : this));
