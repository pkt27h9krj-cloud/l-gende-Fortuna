/* ============================================================
   LÉGENDES FORTUNA — Cristaux secrets + fin secrète (lf-secrets.js)
   Quinze cristaux cachés traversent Street Racing, le casino
   FORTUNA, La Guerre des Flammes, L'Anneau Noir et l’univers partagé.
   - Indices en énigmes : jamais d'emplacement exact révélé.
   - Conditions vérifiées sur la progression réelle, lue de façon
     défensive dans les sauvegardes existantes (aucune n'est
     réinitialisée, aucune clé inconnue n'est écrasée).
   - Collecte une seule fois, mémorisée dans lf_univers_v1.secrets
     (fusion défensive) et reflétée dans lf_univers_v1.flags, car
     certains modules de l'univers ne conservent que leurs clés
     connues : le miroir flags permet de reconstruire secrets.
   - Récompense : cristaux Street Racing uniquement (f1save,
     relecture fraîche puis fusion). Jamais de jetons de casino.
   - Tous les cristaux : fin secrète (épilogue texte) + titre de
     profil. Fond sombre premium, vrais boutons, VoiceOver en
     français, aucune voix de synthèse du téléphone.
   - API : window.LFSecrets { mount(el), collect(id), get() }
   ============================================================ */
(function () {
  'use strict';

  var UNIVERS_KEY = 'lf_univers_v1';
  var STREET_KEY = 'f1save';
  var PROFILE_KEY = 'lf_profile_custom';
  var TITRE_SECRET = 'Empereur des quinze cristaux';

  /* ---------- Catalogue des secrets ----------
     metric : clé de progression réelle (voir lireProgressions).
     cible  : seuil vérifiable. L'indice reste une énigme : il ne
     dit ni où cliquer, ni dans quel écran le cristal se cache. */
  var SECRETS = [
    { id: 'street-cristaux', zone: 'Street Racing', nom: 'Le cœur qui ne dort jamais',
      indice: 'Quand ta bourse de lumière pèse plus lourd que le néon des avenues, un cœur secret se met à battre quelque part sous l’empire.',
      metric: 'cristaux', cible: 1500, recompense: 150 },
    { id: 'street-garage', zone: 'Street Racing', nom: 'Les trois silhouettes',
      indice: 'Une silhouette dort, deux se regardent, trois forment une cour. Le cristal n’apparaît qu’à celui qui collectionne les montures de métal.',
      metric: 'voitures', cible: 3, recompense: 200 },
    { id: 'street-championnat', zone: 'Street Racing', nom: 'La couronne de points',
      indice: 'La couronne ne se gagne pas en une nuit : elle se compte point par point, course après course, jusqu’à ce que l’empire murmure ton nom.',
      metric: 'championnat', cible: 50, recompense: 250 },

    { id: 'casino-niveau', zone: 'Casino FORTUNA', nom: 'Le troisième palier',
      indice: 'Marcel compte les paliers que gravissent ses joueurs. Au troisième, paraît-il, un cristal roule tout seul sous les tables.',
      metric: 'casinoNiveau', cible: 3, recompense: 150 },
    { id: 'casino-trophees', zone: 'Casino FORTUNA', nom: 'La vitrine de Marcel',
      indice: 'Trois coupes dans la vitrine, et leur reflet dessine une étoile. C’est dans ce reflet que le cristal se cache.',
      metric: 'casinoTrophees', cible: 3, recompense: 200 },
    { id: 'casino-jeux', zone: 'Casino FORTUNA', nom: 'Les cinq tables',
      indice: 'Le cristal méprise les habitués d’une seule table : il ne se montre qu’à celui qui a gagné un peu partout dans le casino.',
      metric: 'casinoJeux', cible: 5, recompense: 250 },

    { id: 'flammes-xp', zone: 'La Guerre des Flammes', nom: 'Les galons de cendre',
      indice: 'La cendre monte en grade avec toi. Quand tes galons pèseront assez lourd, un cristal brillera dans les braises.',
      metric: 'flammesXp', cible: 300, recompense: 150 },
    { id: 'flammes-boss', zone: 'La Guerre des Flammes', nom: 'Les géants tombés',
      indice: 'Chaque géant qui tombe laisse une étincelle. Trois étincelles, et elles fusionnent en un cristal que nul soldat n’a vu.',
      metric: 'flammesBoss', cible: 3, recompense: 200 },
    { id: 'flammes-succes', zone: 'La Guerre des Flammes', nom: 'Le mur des honneurs',
      indice: 'Sur le mur des honneurs, les médailles dessinent une carte. Six médailles suffisent à faire apparaître le cristal.',
      metric: 'flammesSucces', cible: 6, recompense: 250 },

    { id: 'anneau-chapitre-2', zone: 'L’Anneau Noir', nom: 'La première nuit',
      indice: 'Karim a survécu à sa première nuit et Lina retient encore son souffle. Un cristal veille là où la nuit a commencé.',
      metric: 'anneauChapitre', cible: 2, recompense: 150 },
    { id: 'anneau-parfaits', zone: 'L’Anneau Noir', nom: 'La main de l’ancien boxeur',
      indice: 'Ni trop tôt, ni trop tard : la main de Karim se souvient du ring. À force de coups parfaits, un cristal naît dans le noir.',
      metric: 'anneauParfaits', cible: 15, recompense: 200 },
    { id: 'anneau-fin', zone: 'L’Anneau Noir', nom: 'L’anneau retrouvé',
      indice: 'Quand l’anneau reviendra au doigt qu’il n’aurait jamais dû quitter, le dernier cristal de cette histoire se révélera.',
      metric: 'anneauChapitre', cible: 10, recompense: 300 },

    { id: 'ville-missions', zone: 'L’univers', nom: 'Le messager de l’ombre',
      indice: 'L’empire confie ses secrets à celui qui traverse ses mondes sans poser de questions. Dix ouvertures de jeux, et un cristal change de main.',
      metric: 'ouvertures', cible: 10, recompense: 150 },
    { id: 'ville-confiance', zone: 'L’univers', nom: 'Le visage qui te doit tout',
      indice: 'Marcel ou Lina : quand l’un des deux te devra assez de services, sa gratitude prendra la forme d’un cristal.',
      metric: 'villeConfiance', cible: 4, recompense: 200 },
    { id: 'ville-collectionneur', zone: 'L’univers', nom: 'L’ombre qui collectionne',
      indice: 'Le Collectionneur ne donne rien, mais il remarque tout. Quand son estime pour toi sera assez grande, un cristal quittera sa collection.',
      metric: 'villeCollectionneur', cible: 4, recompense: 300 }
  ];

  var FIN_TEXTE = [
    'La nuit où le quinzième cristal s’est allumé, l’empire entier a retenu son souffle.',
    'Le Collectionneur, depuis sa galerie, a regardé sa collection pâlir d’un éclat. « Quinze cristaux… Je collectionnais des objets, Karim, et toi, tu as collectionné un empire. Garde-les. Un homme qui a traversé mes ombres, les flammes, les tables de Marcel et les avenues de néon ne se collectionne pas : il règne. »',
    'Marcel a fermé le casino FORTUNA une heure plus tôt, ce qui ne lui était jamais arrivé. Il a levé son verre vers les tables vides : « À l’Empereur des quinze cristaux ! Que tes jetons restent fictifs, champion, mais que ton nom, lui, soit bien réel dans cette ville. »',
    'Lina a pris la main de Karim, celle où l’anneau était revenu. « Tu as couru, tu t’es battu, tu as joué… et tu es revenu entier, comme promis. L’empire, c’est nous, Karim. Le reste, ce n’est que du néon. »',
    'Alors les quinze cristaux se sont élevés au-dessus de l’empire, un pour chaque secret arraché à la nuit, et leur lumière a dessiné une couronne que seuls les joueurs patients pouvaient voir.',
    'Fin secrète de Légendes Fortuna. Titre débloqué : Empereur des quinze cristaux.'
  ];

  /* ---------- Petits utilitaires défensifs ---------- */

  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

  function num(x) {
    var n = (typeof x === 'number') ? x : parseFloat(x);
    return (typeof n === 'number' && isFinite(n)) ? n : 0;
  }

  function countOf(x) {
    if (Array.isArray(x)) {
      var seen = {}, n = 0;
      x.forEach(function (v) {
        var k = String(v);
        if (!seen[k]) { seen[k] = 1; n++; }
      });
      return n;
    }
    if (isObj(x)) {
      return Object.keys(x).filter(function (k) { return !!x[k]; }).length;
    }
    return 0;
  }

  /* Lit une sauvegarde sans jamais planter.
     { present, lisible, valeur } : une sauvegarde présente mais
     illisible ne doit jamais être écrasée par ce module. */
  function readSave(key) {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { raw = null; }
    if (raw == null || raw === '') return { present: false, lisible: true, valeur: null };
    try {
      return { present: true, lisible: true, valeur: JSON.parse(raw) };
    } catch (e) {
      return { present: true, lisible: false, valeur: null };
    }
  }

  function writeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) { return false; }
  }

  /* ---------- Progression réelle (lecture seule) ---------- */

  function casinoLevel(xp) {
    /* Même formule que le casino : palier n coûte 80 × n XP. */
    var lvl = 1, acc = 0, guard = 0;
    xp = Math.max(0, num(xp));
    while (xp >= acc + 80 * lvl && guard++ < 10000) { acc += 80 * lvl; lvl++; }
    return lvl;
  }

  function lireProgressions(univers) {
    var street = readSave(STREET_KEY).valeur;
    var casino = readSave('he_prog').valeur;
    var flammesPr = readSave('echo_pr').valeur;
    var flammesSt = readSave('echo_st').valeur;
    var flammesAc = readSave('echo_ac').valeur;
    var anneau = readSave('anneau_save').valeur;
    var champRaw = null;
    try { champRaw = localStorage.getItem('sr_champ_pts'); } catch (e) { champRaw = null; }

    var rep = isObj(univers && univers.rep) ? univers.rep : {};
    var ville = isObj(univers && univers.ville) ? univers.ville : {};
    var missions = Array.isArray(ville.missionsDone) ? ville.missionsDone.length
      : countOf(ville.missionsDone); /* historique ville, préservé */
    var opens = readSave('lf_game_opens_v1').valeur;
    var ouvertures = isObj(opens) ? Object.keys(opens).reduce(function (a, k) {
      return a + Math.max(0, Math.floor(num(opens[k]))); }, 0) : 0;

    var anneauChapitre = 0;
    if (isObj(anneau)) {
      anneauChapitre = Math.max(
        num(anneau.chapitreMax), num(anneau.chapitre), num(anneau.chapitreTermine),
        anneau.termine1 ? 2 : 0, anneau.termine ? 10 : 0
      );
    }

    return {
      cristaux: isObj(street) ? Math.max(0, Math.floor(num(street.c))) : 0,
      voitures: isObj(street) ? countOf(street.o) : 0,
      championnat: Math.max(0, Math.floor(num(champRaw))),
      casinoNiveau: casinoLevel(isObj(casino) ? casino.xp : 0),
      casinoTrophees: isObj(casino) ? countOf(casino.trophies) : 0,
      casinoJeux: isObj(casino) ? countOf(casino.games) : 0,
      flammesXp: isObj(flammesPr) ? Math.max(0, Math.floor(num(flammesPr.xp))) : 0,
      flammesBoss: isObj(flammesSt) ? Math.max(0, Math.floor(num(flammesSt.boss))) : 0,
      flammesSucces: countOf(flammesAc),
      anneauChapitre: Math.floor(anneauChapitre),
      anneauParfaits: (isObj(anneau) && isObj(anneau.stats))
        ? Math.max(0, Math.floor(num(anneau.stats.parfaits))) : 0,
      ouvertures: ouvertures + missions * 2,
      villeConfiance: Math.max(num(rep.marcel), num(rep.lina)),
      villeCollectionneur: num(rep.collectionneur)
    };
  }

  /* ---------- État des secrets dans lf_univers_v1 ---------- */

  function collectedFrom(univers) {
    /* Union de secrets.collected et du miroir flags : si un autre
       module a réécrit l'univers en ne gardant que ses clés
       connues, les flags suffisent à tout reconstruire. */
    var out = {};
    if (!isObj(univers)) return out;
    var s = isObj(univers.secrets) ? univers.secrets : {};
    var col = isObj(s.collected) ? s.collected : {};
    SECRETS.forEach(function (sec) {
      if (col[sec.id]) out[sec.id] = col[sec.id];
    });
    var flags = isObj(univers.flags) ? univers.flags : {};
    SECRETS.forEach(function (sec) {
      if (flags['secret_' + sec.id] && !out[sec.id]) out[sec.id] = flags['secret_' + sec.id];
    });
    return out;
  }

  function finVueFrom(univers) {
    if (!isObj(univers)) return false;
    var s = isObj(univers.secrets) ? univers.secrets : {};
    var flags = isObj(univers.flags) ? univers.flags : {};
    return !!(s.finVue || flags.secret_fin_vue);
  }

  /* Réécrit lf_univers_v1 en fusion défensive : relecture fraîche,
     toutes les clés existantes (connues ou non) sont conservées,
     seuls secrets et les flags miroirs sont mis à jour. */
  function persistSecrets(mutator) {
    var save = readSave(UNIVERS_KEY);
    if (save.present && !save.lisible) return null; /* illisible : on ne touche à rien */
    var univers = isObj(save.valeur) ? save.valeur : {};
    var collected = collectedFrom(univers);
    var finVue = finVueFrom(univers);
    if (mutator) mutator(collected, univers);
    var previous = isObj(univers.secrets) ? univers.secrets : {};
    var secrets = {};
    Object.keys(previous).forEach(function (k) { secrets[k] = previous[k]; });
    secrets.v = 1;
    secrets.collected = collected;
    secrets.finVue = finVue || !!secrets.finVue;
    var total = SECRETS.length;
    var trouves = SECRETS.filter(function (sec) { return !!collected[sec.id]; }).length;
    secrets.trouves = trouves;
    secrets.total = total;
    secrets.finDebloquee = trouves >= total;
    if (secrets.finDebloquee) secrets.titre = TITRE_SECRET;
    univers.secrets = secrets;
    if (!isObj(univers.flags)) univers.flags = {};
    SECRETS.forEach(function (sec) {
      if (collected[sec.id]) univers.flags['secret_' + sec.id] = collected[sec.id];
    });
    if (secrets.finVue) univers.flags.secret_fin_vue = 1;
    if (secrets.finDebloquee) {
      univers.flags.secret_fin_debloquee = 1;
      univers.flags.secret_titre = TITRE_SECRET;
    }
    if (!writeSave(UNIVERS_KEY, univers)) return null;
    return univers;
  }

  /* Titre de profil : fusion dans lf_profile_custom sans écraser
     avatar, pseudo, bannière ni clés inconnues. Appliqué une seule
     fois (flag), pour ne jamais forcer le titre si le joueur en
     choisit un autre ensuite. */
  function applyProfileTitle(univers) {
    if (!isObj(univers)) return false;
    if (!isObj(univers.flags)) univers.flags = {};
    if (univers.flags.secret_titre_applique) return true;
    var save = readSave(PROFILE_KEY);
    if (save.present && !save.lisible) return false;
    var profile = isObj(save.valeur) ? save.valeur : {};
    profile.title = TITRE_SECRET;
    if (!writeSave(PROFILE_KEY, profile)) return false;
    univers.flags.secret_titre_applique = 1;
    writeSave(UNIVERS_KEY, univers);
    return true;
  }

  /* ---------- Récompense : cristaux Street Racing ----------
     Relecture fraîche de f1save juste avant l'écriture, fusion :
     toutes les clés existantes sont conservées, seul c augmente.
     Sauvegarde absente : base de départ du jeu (600 cristaux,
     première voiture) + récompense, pour ne pas voler le bonus
     de départ. Sauvegarde illisible : on ne touche à rien. */
  function creditCrystals(amount) {
    var save = readSave(STREET_KEY);
    if (save.present && (!save.lisible || !isObj(save.valeur) ||
        typeof save.valeur.c !== 'number' || !isFinite(save.valeur.c))) {
      return { ok: false, raison: 'sauvegarde-street-illisible', solde: null };
    }
    var street = isObj(save.valeur) ? save.valeur : { c: 600, o: [0], r: {} };
    street.c = Math.max(0, Math.floor(street.c)) + Math.max(0, Math.round(amount));
    if (!writeSave(STREET_KEY, street)) {
      return { ok: false, raison: 'ecriture-impossible', solde: null };
    }
    return { ok: true, solde: street.c };
  }

  /* ---------- État public ---------- */

  function buildState() {
    var save = readSave(UNIVERS_KEY);
    var univers = isObj(save.valeur) ? save.valeur : {};
    var collected = collectedFrom(univers);
    var prog = lireProgressions(univers);
    var secrets = SECRETS.map(function (sec) {
      var actuel = Math.max(0, Math.floor(num(prog[sec.metric])));
      var collecte = !!collected[sec.id];
      return {
        id: sec.id,
        zone: sec.zone,
        nom: sec.nom,
        indice: sec.indice,
        recompense: sec.recompense,
        collecte: collecte,
        eligible: !collecte && actuel >= sec.cible,
        progression: {
          actuel: Math.min(actuel, sec.cible),
          cible: sec.cible,
          texte: Math.min(actuel, sec.cible) + ' sur ' + sec.cible
        }
      };
    });
    var trouves = secrets.filter(function (s) { return s.collecte; }).length;
    var debloquee = trouves >= SECRETS.length;
    return {
      total: SECRETS.length,
      trouves: trouves,
      restants: SECRETS.length - trouves,
      prets: secrets.filter(function (s) { return s.eligible; }).length,
      secrets: secrets,
      titreProfil: debloquee ? TITRE_SECRET : null,
      fin: {
        debloquee: debloquee,
        vue: finVueFrom(univers),
        titre: debloquee ? 'La couronne des quinze cristaux' : null,
        texte: debloquee ? FIN_TEXTE.slice() : null
      }
    };
  }

  function get() {
    try { return buildState(); } catch (e) {
      return { total: SECRETS.length, trouves: 0, restants: SECRETS.length, prets: 0,
        secrets: [], titreProfil: null,
        fin: { debloquee: false, vue: false, titre: null, texte: null } };
    }
  }

  /* ---------- Collecte (une seule fois) ---------- */

  var mounted = null; /* { root, status, finBox } */

  function collect(id) {
    id = String(id == null ? '' : id);
    var sec = null;
    SECRETS.forEach(function (s) { if (s.id === id) sec = s; });
    if (!sec) {
      return { ok: false, id: id, raison: 'secret-inconnu',
        message: 'Ce cristal n’existe pas dans les légendes.' };
    }
    var state = buildState();
    var info = null;
    state.secrets.forEach(function (s) { if (s.id === id) info = s; });

    if (info.collecte) {
      var deja = { ok: false, id: id, dejaCollecte: true, raison: 'deja-collecte',
        recompense: 0, trouves: state.trouves, total: state.total,
        finDebloquee: state.fin.debloquee,
        message: 'Cristal déjà collecté : « ' + sec.nom + ' ». Il ne se donne qu’une fois.' };
      announce(deja.message);
      return deja;
    }
    if (!info.eligible) {
      var pas = { ok: false, id: id, raison: 'condition-non-remplie',
        progression: info.progression, recompense: 0,
        trouves: state.trouves, total: state.total, finDebloquee: false,
        message: 'Le cristal « ' + sec.nom + ' » reste caché. ' + sec.indice +
          ' Progression de l’énigme : ' + info.progression.texte + '.' };
      announce(pas.message);
      return pas;
    }

    var universSave = readSave(UNIVERS_KEY);
    if (universSave.present && !universSave.lisible) {
      var bloque = { ok: false, id: id, raison: 'univers-non-ecrivable', recompense: 0,
        message: 'La mémoire de l’univers est illisible : rien n’a été touché, aucun cristal crédité. Restaure une sauvegarde pour réparer.' };
      announce(bloque.message);
      return bloque;
    }
    /* Récompense d'abord : si les cristaux ne peuvent pas être
       crédités sans risque, le secret n'est pas marqué collecté
       et pourra être retenté plus tard. Aucun jeton de casino
       n'est jamais touché par ce module. */
    var credit = creditCrystals(sec.recompense);
    if (!credit.ok) {
      var echec = { ok: false, id: id, raison: credit.raison, recompense: 0,
        message: 'Le cristal « ' + sec.nom + ' » est prêt, mais tes cristaux ' +
          'Street Racing n’ont pas pu être crédités sans risquer ta sauvegarde. ' +
          'Rien n’a été touché : réessaie après une partie de Street Racing.' };
      announce(echec.message);
      return echec;
    }

    var univers = persistSecrets(function (collected) {
      if (!collected[id]) collected[id] = Date.now();
    });
    if (!univers) {
      /* Cristaux crédités mais univers non écrivable : on le dit
         honnêtement plutôt que de prétendre un succès complet. */
      var partiel = { ok: false, id: id, raison: 'univers-non-ecrivable',
        recompense: sec.recompense, soldeCristaux: credit.solde,
        message: 'Cristaux crédités, mais la mémoire de l’univers n’a pas pu ' +
          'être écrite. Le cristal « ' + sec.nom + ' » n’est pas marqué collecté.' };
      announce(partiel.message);
      return partiel;
    }

    var apres = buildState();
    if (apres.fin.debloquee) applyProfileTitle(univers);
    var message = 'Cristal secret collecté : « ' + sec.nom + ' » (' + sec.zone + ') ! ' +
      'Récompense : ' + sec.recompense + ' cristaux Street Racing. ' +
      'Cristaux secrets : ' + apres.trouves + ' sur ' + apres.total + '.';
    if (apres.fin.debloquee) {
      message += ' C’était le dernier : la fin secrète est débloquée et le titre « ' +
        TITRE_SECRET + ' » est inscrit à ton profil.';
    }
    var result = { ok: true, id: id, recompense: sec.recompense,
      soldeCristaux: credit.solde, trouves: apres.trouves, total: apres.total,
      restants: apres.restants, finDebloquee: apres.fin.debloquee,
      titreProfil: apres.titreProfil, message: message };
    if (mounted && apres.fin.debloquee) markFinVue(); /* la scène s'affiche ci-dessous */
    if (mounted) render(mounted, message, apres.fin.debloquee);
    else announce(message);
    return result;
  }

  /* ---------- Interface sombre premium, VoiceOver français ---------- */

  function announce(message) {
    if (mounted && mounted.status) mounted.status.textContent = message;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function injectStyle() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById && document.getElementById('lf-secrets-style')) return;
    var style = document.createElement('style');
    style.id = 'lf-secrets-style';
    style.textContent =
      '.lfs-root{background:radial-gradient(ellipse at 50% 0%,#1d1508 0%,#0a0805 55%,#050403 100%);' +
      'border:1px solid rgba(216,178,92,.45);border-radius:22px;padding:20px 16px 22px;color:#f2ead8;' +
      'font-family:-apple-system,system-ui,sans-serif;text-align:left}' +
      '.lfs-root h2{margin:0 0 6px;color:#f4dc9a;font-size:22px}' +
      '.lfs-root h3{margin:18px 0 8px;color:#f4dc9a;font-size:16px;letter-spacing:.04em}' +
      '.lfs-intro{color:#cbbd97;line-height:1.55;margin:0 0 6px;font-size:15px}' +
      '.lfs-status{color:#f4dc9a;line-height:1.55;margin:10px 0;font-size:15px;font-weight:600}' +
      '.lfs-card{background:rgba(255,255,255,.045);border:1px solid rgba(216,178,92,.3);' +
      'border-radius:16px;padding:13px 15px;margin:0 0 11px}' +
      '.lfs-card.lfs-done{border-color:rgba(127,220,160,.55)}' +
      '.lfs-card.lfs-ready{border-color:#d8b25c;box-shadow:0 0 18px rgba(216,178,92,.25)}' +
      '.lfs-name{color:#fff;font-size:16.5px;font-weight:700;margin:0}' +
      '.lfs-zone{color:#b8ab8d;font-size:12.5px;margin:2px 0 0;text-transform:uppercase;letter-spacing:.08em}' +
      '.lfs-hint{color:#e8dfc8;line-height:1.55;margin:8px 0 0;font-size:15px}' +
      '.lfs-prog{color:#b8ab8d;font-size:13.5px;margin:8px 0 0}' +
      '.lfs-btn{appearance:none;display:block;width:100%;min-height:52px;margin-top:12px;' +
      'border:1px solid rgba(216,178,92,.6);border-radius:14px;background:rgba(216,178,92,.12);' +
      'color:#fff;font-size:16px;font-weight:700;padding:12px 14px;cursor:pointer;text-align:center}' +
      '.lfs-btn.lfs-gold{background:linear-gradient(160deg,#8a6a1f,#d8b25c);color:#171106;border-color:#f4dc9a}' +
      '.lfs-btn:focus-visible,.lfs-root [tabindex]:focus-visible{outline:3px solid #f4dc9a;outline-offset:2px}' +
      '.lfs-fin{background:rgba(216,178,92,.08);border:1px solid #d8b25c;border-radius:18px;' +
      'padding:16px;margin:0 0 14px}' +
      '.lfs-fin p{color:#f2ead8;line-height:1.65;margin:0 0 12px;font-size:16px}';
    document.head.appendChild(style);
  }

  function renderFin(box, focusIt) {
    box.textContent = '';
    var state = buildState();
    if (!state.fin.debloquee) return;
    var fin = el('section', 'lfs-fin');
    fin.setAttribute('aria-label', 'Fin secrète débloquée : ' + state.fin.titre);
    var title = el('h3', null, '👑 ' + state.fin.titre);
    title.setAttribute('tabindex', '-1');
    fin.appendChild(title);
    state.fin.texte.forEach(function (p) { fin.appendChild(el('p', null, p)); });
    box.appendChild(fin);
    if (focusIt && title.focus) { try { title.focus(); } catch (e) {} }
  }

  function markFinVue() {
    persistSecrets(function (collected, univers) {
      if (!isObj(univers.secrets)) univers.secrets = {};
      univers.secrets.finVue = true;
      if (!isObj(univers.flags)) univers.flags = {};
      univers.flags.secret_fin_vue = 1;
    });
  }

  function render(target, statusMessage, focusFin) {
    var state = buildState();
    target.root.textContent = '';
    target.root.className = 'lfs-root';
    target.root.setAttribute('lang', 'fr');
    target.root.setAttribute('aria-label', 'Cristaux secrets de Légendes Fortuna');

    target.root.appendChild(el('h2', null, '💎 Cristaux secrets'));
    target.root.appendChild(el('p', 'lfs-intro',
      'Quinze cristaux sont cachés dans les quatre jeux et dans l’univers partagé. ' +
      'Chaque énigme avance avec ta vraie progression. Récompense : des cristaux ' +
      'Street Racing, jamais de jetons de casino. Les quinze réunis débloquent ' +
      'une fin secrète et un titre de profil.'));

    var status = el('p', 'lfs-status',
      statusMessage || ('Cristaux secrets collectés : ' + state.trouves + ' sur ' +
        state.total + '.' + (state.prets
          ? ' ' + state.prets + (state.prets > 1 ? ' cristaux sont' : ' cristal est') +
            ' prêt à être révélé.'
          : ' Aucun cristal prêt pour le moment : suis les énigmes.')));
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('tabindex', '-1');
    target.status = status;
    target.root.appendChild(status);
    if (statusMessage && status.focus) { try { status.focus(); } catch (e) {} }

    var finBox = el('div', null);
    target.finBox = finBox;
    target.root.appendChild(finBox);
    if (state.fin.debloquee && state.fin.vue) renderFin(finBox, false);

    if (state.fin.debloquee && !state.fin.vue) {
      var finBtn = el('button', 'lfs-btn lfs-gold', '👑 Lire la fin secrète');
      finBtn.type = 'button';
      finBtn.setAttribute('aria-label',
        'Lire la fin secrète, débloquée par les quinze cristaux. ' +
        'Titre de profil : ' + TITRE_SECRET + '.');
      finBtn.addEventListener('click', function () {
        markFinVue();
        renderFin(finBox, true);
        announce('Fin secrète. Titre de profil : ' + TITRE_SECRET + '.');
        if (finBtn.parentNode) finBtn.parentNode.removeChild(finBtn);
      });
      target.root.appendChild(finBtn);
      if (focusFin) renderFin(finBox, true);
    }

    var zone = null;
    state.secrets.forEach(function (sec) {
      if (sec.zone !== zone) {
        zone = sec.zone;
        target.root.appendChild(el('h3', null, zone));
      }
      var card = el('article', 'lfs-card' + (sec.collecte ? ' lfs-done' : sec.eligible ? ' lfs-ready' : ''));
      card.appendChild(el('p', 'lfs-name',
        (sec.collecte ? '✅ ' : sec.eligible ? '💎 ' : '🔒 ') + sec.nom));
      card.appendChild(el('p', 'lfs-zone', sec.zone));
      card.appendChild(el('p', 'lfs-hint', sec.indice));
      var prog = el('p', 'lfs-prog', sec.collecte
        ? 'Collecté. Récompense déjà reçue : ' + sec.recompense + ' cristaux Street Racing.'
        : 'Progression de l’énigme : ' + sec.progression.texte +
          '. Récompense : ' + sec.recompense + ' cristaux Street Racing.');
      card.appendChild(prog);
      if (!sec.collecte) {
        var btn = el('button', 'lfs-btn' + (sec.eligible ? ' lfs-gold' : ''),
          sec.eligible ? '💎 Révéler le cristal' : '🔎 Tester l’énigme');
        btn.type = 'button';
        btn.setAttribute('aria-label', sec.eligible
          ? 'Révéler le cristal secret « ' + sec.nom + ' », ' + sec.zone +
            '. Prêt à être collecté, récompense ' + sec.recompense +
            ' cristaux Street Racing, une seule fois.'
          : 'Tester l’énigme du cristal « ' + sec.nom + ' », ' + sec.zone +
            '. Encore caché, progression ' + sec.progression.texte + '. ' + sec.indice);
        btn.addEventListener('click', function () { collect(sec.id); });
        card.appendChild(btn);
      }
      target.root.appendChild(card);
    });
  }

  function mount(targetEl) {
    try {
      var root = targetEl;
      if (typeof targetEl === 'string' && typeof document !== 'undefined') {
        root = document.querySelector(targetEl);
      }
      if (!root || typeof root.appendChild !== 'function') return null;
      injectStyle();
      /* Réparation douce : si un autre module a effacé la clé
         secrets en réécrivant l'univers, on la reconstruit depuis
         le miroir flags. Si tout est déjà cohérent, aucun écrit. */
      var save = readSave(UNIVERS_KEY);
      if (save.lisible) {
        var univers = isObj(save.valeur) ? save.valeur : {};
        var collected = collectedFrom(univers);
        var stored = (isObj(univers.secrets) && isObj(univers.secrets.collected))
          ? univers.secrets.collected : {};
        var missing = SECRETS.some(function (sec) {
          return collected[sec.id] && !stored[sec.id];
        });
        var state0 = buildState();
        if (missing || (state0.fin.debloquee && !isObj(univers.secrets))) {
          var repaired = persistSecrets(null);
          if (repaired && state0.fin.debloquee) applyProfileTitle(repaired);
        } else if (state0.fin.debloquee) {
          applyProfileTitle(univers);
        }
      }
      mounted = { root: root, status: null, finBox: null };
      render(mounted, null, false);
      return get();
    } catch (e) { return null; }
  }

  var api = { mount: mount, collect: collect, get: get };
  if (typeof window !== 'undefined') window.LFSecrets = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
