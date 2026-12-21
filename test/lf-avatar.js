/* ============================================================
   LÉGENDES FORTUNA — Avatar transversal (lf-avatar.js)
   Personnage unique qui traverse les 4 jeux :
   Street Racing, FORTUNA (casino), La Guerre des Flammes,
   L'Anneau Noir et l'univers partagé (réputations, missions).
   - API : window.LFAvatar { mount(el), get(), refresh() }
   - Personnalisation par vrais boutons cycliques (emoji, tenue,
     couleur, titre), état dit dans l'aria-label, en français.
   - Niveau d'empire calculé sur la progression réelle, lue
     défensivement dans les sauvegardes existantes, sans jamais
     les modifier : f1save, he_prog, echo_pr, anneau_save,
     lf_univers_v1. Seul lf_univers_v1.avatar est écrit, en
     fusion défensive (tout le reste de l'univers est préservé).
   - Pseudo lu dans lf_profile_custom, nettoyé anti-injection,
     rendu uniquement en textContent. Aucune voix de synthèse.
   - Fond sombre premium, VoiceOver français.
   ============================================================ */
(function () {
  'use strict';

  var root = (typeof window !== 'undefined') ? window
    : (typeof globalThis !== 'undefined' ? globalThis : this);
  var UNIVERS_KEY = 'lf_univers_v1';
  var PROFILE_KEY = 'lf_profile_custom';

  /* ---------- Catalogues fermés : toute valeur stockée hors
     catalogue retombe sur le défaut (anti-injection). ---------- */
  var EMOJIS = [
    { v: '👑', n: 'couronne' },
    { v: '🦁', n: 'lion' },
    { v: '🐺', n: 'loup' },
    { v: '🦅', n: 'aigle' },
    { v: '🐉', n: 'dragon' },
    { v: '🦊', n: 'renard' },
    { v: '🥊', n: 'gant de boxe' },
    { v: '🏎️', n: 'voiture de course' },
    { v: '🎰', n: 'machine à sous' },
    { v: '🔥', n: 'flamme' },
    { v: '💎', n: 'diamant' },
    { v: '🖤', n: 'cœur noir' }
  ];
  var TENUES = [
    { id: 'souverain', n: 'Manteau du souverain', e: '🧥' },
    { id: 'pilote', n: 'Combinaison de pilote néon', e: '🏁' },
    { id: 'croupier', n: 'Smoking de croupier', e: '🎩' },
    { id: 'boxeur', n: 'Tenue de boxeur', e: '🥊' },
    { id: 'soldat', n: 'Uniforme des Flammes', e: '🪖' },
    { id: 'ombre', n: 'Manteau d’ombre', e: '🕶️' },
    { id: 'baron', n: 'Costume de baron', e: '🤵' },
    { id: 'legende', n: 'Armure de légende', e: '🛡️' }
  ];
  var COULEURS = [
    { id: 'or', n: 'or', hex: '#d8b25c' },
    { id: 'rouge', n: 'rouge néon', hex: '#ff2b4d' },
    { id: 'violet', n: 'violet néon', hex: '#a855f7' },
    { id: 'cyan', n: 'cyan néon', hex: '#22d3ee' },
    { id: 'vert', n: 'vert néon', hex: '#34d399' },
    { id: 'rose', n: 'rose néon', hex: '#f472b6' },
    { id: 'bleu', n: 'bleu nuit', hex: '#60a5fa' },
    { id: 'blanc', n: 'blanc pur', hex: '#f8fafc' }
  ];
  var TITRES = [
    'Souverain de Fortuna',
    'Légende des quatre mondes',
    'Roi de la rue',
    'Baron du casino',
    'Maître des flammes',
    'Gardien de l’anneau noir',
    'Pilote fantôme',
    'Terreur des quatre mondes'
  ];
  var RANGS = [
    [25, 'Légende absolue de Fortuna'],
    [18, 'Empereur des quatre mondes'],
    [14, 'Souverain de Fortuna'],
    [10, 'Seigneur des quatre mondes'],
    [7, 'Baron de Fortuna'],
    [5, 'Maître des quatre mondes'],
    [3, 'Habitant des quatre mondes'],
    [1, 'Apprenti de Fortuna']
  ];
  /* Grades des Flammes : mêmes seuils que echo_pr dans flammes.html. */
  var GRADES = [
    ['Recrue', 0], ['Soldat', 100], ['Caporal', 300], ['Sergent', 700],
    ['Lieutenant', 1300], ['Capitaine', 2200], ['Commandant', 3500]
  ];
  var REP_NOMS = {
    marcel: 'Marcel', lina: 'Lina',
    collectionneur: 'Le Collectionneur', police: 'La police'
  };

  /* ---------- Petits outils défensifs ---------- */
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function num(x) {
    var n = (typeof x === 'number') ? x : Number(x);
    return (isFinite(n) && n > 0) ? n : 0;
  }
  function countOf(x) {
    if (Array.isArray(x)) return x.length;
    if (isObj(x)) return Object.keys(x).filter(function (k) { return !!x[k]; }).length;
    return Math.floor(num(x));
  }
  function storage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  function readJSON(key) {
    try {
      var s = storage();
      if (!s) return null;
      var raw = s.getItem(key);
      if (raw == null || raw === '') return null;
      var v = JSON.parse(raw);
      return isObj(v) ? v : null;
    } catch (e) { return null; }
  }
  function fmt(n) {
    try { return Math.floor(num(n)).toLocaleString('fr-FR'); }
    catch (e) { return String(Math.floor(num(n))); }
  }
  function pluriel(n, sing, plur) { return n > 1 ? plur : sing; }

  /* Pseudo : nettoyé anti-injection, 20 caractères, jamais du HTML. */
  function cleanPseudo(x) {
    var s = String(x == null ? '' : x)
      .replace(/<[^>]*>/g, '')
      .replace(/[<>"'`;\\\/{}[\]()]/g, '')
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20)
      .trim();
    return s || 'Légende';
  }
  function readPseudo(avatar) {
    var p = readJSON(PROFILE_KEY);
    if (p && p.pseudo != null && String(p.pseudo).trim()) return cleanPseudo(p.pseudo);
    if (avatar && avatar.pseudo != null) return cleanPseudo(avatar.pseudo);
    return 'Légende';
  }

  /* ---------- Avatar stocké : validation sur catalogues ---------- */
  function pick(list, test, fallback) {
    for (var i = 0; i < list.length; i++) if (test(list[i])) return list[i];
    return fallback;
  }
  function validAvatar(raw) {
    var a = isObj(raw) ? raw : {};
    var emoji = pick(EMOJIS, function (e) { return e.v === a.emoji; }, EMOJIS[0]);
    var tenue = pick(TENUES, function (t) { return t.id === a.tenue; }, TENUES[0]);
    var couleur = pick(COULEURS, function (c) { return c.id === a.couleur; }, COULEURS[0]);
    var titre = (TITRES.indexOf(a.titre) >= 0) ? a.titre
      : (a.titre === 'Terreur de la ville' ? 'Terreur des quatre mondes' : TITRES[0]);
    return {
      emoji: emoji.v, emojiNom: emoji.n,
      tenue: tenue.id, tenueNom: tenue.n, tenueEmoji: tenue.e,
      couleur: couleur.id, couleurNom: couleur.n, couleurHex: couleur.hex,
      titre: titre
    };
  }
  function loadAvatar() {
    var u = readJSON(UNIVERS_KEY);
    var a = validAvatar(u && u.avatar);
    /* Source unique de l'emoji : le profil principal (lf_profile_custom)
       gagne s'il désigne un emoji du catalogue ; sinon celui de l'empire.
       Les deux écrans affichent donc le même avatar. */
    var p = readJSON(PROFILE_KEY);
    if (p && p.avatar) {
      var e = pick(EMOJIS, function (x) { return x.v === p.avatar; }, null);
      if (e) { a.emoji = e.v; a.emojiNom = e.n; }
    }
    return a;
  }
  /* Écriture en fusion défensive : on relit l'univers entier, on
     préserve toutes ses clés (réputations, téléphone, ville…) et
     les clés inconnues déjà présentes dans avatar, on ne remplace
     que les 4 champs personnalisables validés. */
  function saveAvatar(next) {
    var s = storage();
    if (!s) return false;
    try {
      var brut = s.getItem(UNIVERS_KEY);
      var u = readJSON(UNIVERS_KEY);
      if (brut && !u) return false; /* illisible : préserver, ne pas écraser */
      u = u || { v: 1 };
      var old = isObj(u.avatar) ? u.avatar : {};
      var merged = {};
      Object.keys(old).forEach(function (k) { merged[k] = old[k]; });
      merged.emoji = next.emoji;
      merged.tenue = next.tenue;
      merged.couleur = next.couleur;
      merged.titre = next.titre;
      u.avatar = merged;
      s.setItem(UNIVERS_KEY, JSON.stringify(u));
      /* Synchronisation retour : l'emoji choisi ici devient aussi celui
         du profil principal (même source, affichée des deux côtés). */
      try {
        var prof = readJSON(PROFILE_KEY) || {};
        prof.avatar = next.emoji;
        s.setItem(PROFILE_KEY, JSON.stringify(prof));
      } catch (e2) { /* best effort */ }
      return true;
    } catch (e) { return false; }
  }

  /* ---------- Progression réelle des 4 jeux + ville ---------- */
  function casinoLevel(xp) {
    /* Même courbe que FORTUNA : xpNeed(n) = 80 * n. */
    var l = 1, acc = 0, guard = 0;
    xp = num(xp);
    while (guard++ < 500 && xp >= acc + 80 * l) { acc += 80 * l; l++; }
    return l;
  }
  function gradeIndex(xp) {
    var r = 0;
    GRADES.forEach(function (g, i) { if (num(xp) >= g[1]) r = i; });
    return r;
  }

  function readProgress() {
    /* Street Racing : f1save { c: cristaux, o: voitures possédées } */
    var f1 = readJSON('f1save') || {};
    var cristaux = Math.floor(num(f1.c));
    var voitures = Array.isArray(f1.o)
      ? f1.o.filter(function (v, i, arr) { return arr.indexOf(v) === i; }).length
      : countOf(f1.o);
    /* Caisse de départ du jeu : 600 cristaux, 1 voiture. */
    var streetPts = Math.min(300, Math.floor(Math.sqrt(Math.max(0, cristaux - 600)) * 3))
      + Math.max(0, voitures - 1) * 45;

    /* FORTUNA : he_prog { xp, trophies, wins, rounds, peak… } */
    var he = readJSON('he_prog') || {};
    var casinoXp = Math.floor(num(he.xp));
    var casinoNiveau = casinoLevel(casinoXp);
    /* Format réel : objet { id: 1 }. Un nombre brut est aberrant, ignoré. */
    var casinoTrophees = (isObj(he.trophies) || Array.isArray(he.trophies))
      ? Math.min(100, countOf(he.trophies)) : 0;
    var casinoPts = (casinoNiveau - 1) * 70 + casinoTrophees * 35;

    /* La Guerre des Flammes : echo_pr { xp, … }, grade dérivé de l'XP. */
    var echo = readJSON('echo_pr') || {};
    var flammesXp = Math.floor(num(echo.xp));
    var gi = gradeIndex(flammesXp);
    var flammesPts = Math.floor(Math.sqrt(flammesXp) * 4) + gi * 40;

    /* L'Anneau Noir : anneau_save { chapitre, chapitreMax, termine1,
       termine, stats: { parfaits, coups… } } */
    var an = readJSON('anneau_save') || {};
    var chapitreMax = Math.floor(num(an.chapitreMax));
    var chapitresTermines = Math.max(
      an.termine1 ? 1 : 0,
      an.termine ? Math.max(2, chapitreMax) : 0,
      chapitreMax > 1 ? chapitreMax - 1 : 0
    );
    var parfaits = isObj(an.stats) ? Math.floor(num(an.stats.parfaits)) : 0;
    var coups = isObj(an.stats) ? Math.floor(num(an.stats.coups)) : 0;
    var anneauPts = chapitresTermines * 120 + Math.min(80, parfaits * 4);

    /* Univers partagé : réputations + missions de la ville. */
    var u = readJSON(UNIVERS_KEY) || {};
    var rep = {};
    var repPositive = 0;
    Object.keys(REP_NOMS).forEach(function (k) {
      var v = (isObj(u.rep) && typeof u.rep[k] === 'number' && isFinite(u.rep[k]))
        ? Math.round(u.rep[k]) : 0;
      rep[k] = v;
      if (v > 0) repPositive += v;
    });
    var ville = isObj(u.ville) ? u.ville : {};
    var missions = countOf(ville.missionsDone);
    var choix = isObj(u.choices) ? Object.keys(u.choices).length : 0;
    var universPts = missions * 35 + repPositive * 12 + choix * 10;

    var joue = {
      street: voitures > 1 || cristaux > 600,
      casino: casinoXp > 0 || casinoTrophees > 0,
      flammes: flammesXp > 0,
      anneau: chapitresTermines > 0 || chapitreMax > 1 || coups > 0
    };
    var mondesJoues = [joue.street, joue.casino, joue.flammes, joue.anneau]
      .filter(Boolean).length;

    var score = streetPts + casinoPts + flammesPts + anneauPts + universPts;
    /* Niveau d'empire : palier suivant = 120 + (niveau - 1) * 80 points. */
    var niveau = 1, acc = 0, guard = 0;
    while (guard++ < 500 && score >= acc + 120 + (niveau - 1) * 80) {
      acc += 120 + (niveau - 1) * 80;
      niveau++;
    }
    var need = 120 + (niveau - 1) * 80;
    var cur = score - acc;
    var rang = RANGS[RANGS.length - 1][1];
    for (var i = 0; i < RANGS.length; i++) {
      if (niveau >= RANGS[i][0]) { rang = RANGS[i][1]; break; }
    }

    return {
      score: score, niveau: niveau, rang: rang,
      progression: { cur: cur, need: need, pct: Math.min(100, Math.round(cur / need * 100)) },
      mondesJoues: mondesJoues,
      street: { cristaux: cristaux, voitures: voitures, points: streetPts, joue: joue.street },
      casino: {
        xp: casinoXp, niveau: casinoNiveau, trophees: casinoTrophees,
        points: casinoPts, joue: joue.casino
      },
      flammes: {
        xp: flammesXp, grade: GRADES[gi][0], gradeIndex: gi,
        points: flammesPts, joue: joue.flammes
      },
      anneau: {
        chapitresTermines: chapitresTermines, chapitreMax: chapitreMax,
        parfaits: parfaits, points: anneauPts, joue: joue.anneau
      },
      univers: {
        rep: rep, repPositive: repPositive, missions: missions,
        choix: choix, points: universPts
      }
    };
  }

  /* ---------- Trophées transversaux ---------- */
  function buildTrophees(p) {
    function t(id, emoji, nom, desc, ok, progression) {
      return { id: id, emoji: emoji, nom: nom, desc: desc, debloque: !!ok, progression: progression };
    }
    return [
      t('quatre-mondes', '🌍', 'Quatre mondes, un souverain',
        'Avoir une progression dans les 4 jeux',
        p.mondesJoues >= 4, p.mondesJoues + ' ' + pluriel(p.mondesJoues, 'monde', 'mondes') + ' sur 4'),
      t('bolides-5', '🏎️', 'Collectionneur de bolides',
        'Posséder 5 voitures dans Street Racing',
        p.street.voitures >= 5, p.street.voitures + ' ' + pluriel(p.street.voitures, 'voiture', 'voitures') + ' sur 5'),
      t('garage-legende', '👑', 'Garage de légende',
        'Posséder 15 voitures dans Street Racing',
        p.street.voitures >= 15, p.street.voitures + ' ' + pluriel(p.street.voitures, 'voiture', 'voitures') + ' sur 15'),
      t('tresor-cristaux', '💎', 'Trésor de cristaux',
        'Avoir 5 000 cristaux dans Street Racing',
        p.street.cristaux >= 5000, fmt(p.street.cristaux) + ' cristaux sur 5 000'),
      t('baron-tables', '🎰', 'Baron des tables',
        'Atteindre le niveau 5 au casino FORTUNA',
        p.casino.niveau >= 5, 'niveau ' + p.casino.niveau + ' sur 5'),
      t('roi-casino', '🃏', 'Roi du casino',
        'Atteindre le niveau 10 au casino FORTUNA',
        p.casino.niveau >= 10, 'niveau ' + p.casino.niveau + ' sur 10'),
      t('vitrine', '🏆', 'Vitrine pleine',
        'Gagner 10 trophées au casino FORTUNA',
        p.casino.trophees >= 10, p.casino.trophees + ' ' + pluriel(p.casino.trophees, 'trophée', 'trophées') + ' sur 10'),
      t('sergent-flammes', '🔥', 'Sergent des flammes',
        'Atteindre le grade de Sergent dans La Guerre des Flammes',
        p.flammes.xp >= 700, fmt(p.flammes.xp) + ' XP sur 700'),
      t('commandant', '🎖️', 'Commandant',
        'Atteindre le grade de Commandant dans La Guerre des Flammes',
        p.flammes.xp >= 3500, fmt(p.flammes.xp) + ' XP sur 3 500'),
      t('premier-anneau', '🖤', 'Premier anneau',
        'Terminer le chapitre 1 de L’Anneau Noir',
        p.anneau.chapitresTermines >= 1,
        p.anneau.chapitresTermines + ' ' + pluriel(p.anneau.chapitresTermines, 'chapitre terminé', 'chapitres terminés') + ' sur 1'),
      t('bar-phare', '🍺', 'Le bar Le Phare',
        'Terminer le chapitre 2 de L’Anneau Noir',
        p.anneau.chapitresTermines >= 2,
        p.anneau.chapitresTermines + ' ' + pluriel(p.anneau.chapitresTermines, 'chapitre terminé', 'chapitres terminés') + ' sur 2'),
      t('confiance', '🤝', 'Homme de confiance',
        'Atteindre 10 points de réputation positive dans l’univers',
        p.univers.repPositive >= 10, p.univers.repPositive + ' points sur 10'),
      t('anneau-5', '💍', 'Moitié de la nuit',
        'Terminer 5 chapitres de L’Anneau Noir',
        p.anneau.chapitresTermines >= 5, p.anneau.chapitresTermines + ' ' + pluriel(p.anneau.chapitresTermines, 'chapitre terminé', 'chapitres terminés') + ' sur 5'),
      t('anneau-10', '🖤', 'L’anneau retrouvé',
        'Terminer les 10 chapitres de L’Anneau Noir',
        p.anneau.chapitresTermines >= 10, p.anneau.chapitresTermines + ' ' + pluriel(p.anneau.chapitresTermines, 'chapitre terminé', 'chapitres terminés') + ' sur 10'),
      t('empire-5', '⭐', 'Empire niveau 5',
        'Atteindre le niveau d’empire 5',
        p.niveau >= 5, 'niveau d’empire ' + p.niveau + ' sur 5'),
      t('empire-10', '🌟', 'Empire niveau 10',
        'Atteindre le niveau d’empire 10',
        p.niveau >= 10, 'niveau d’empire ' + p.niveau + ' sur 10')
    ];
  }

  /* ---------- État complet (API get) ---------- */
  function get() {
    var avatar = loadAvatar();
    var univers = readJSON(UNIVERS_KEY);
    var pseudo = readPseudo(univers && univers.avatar);
    var p = readProgress();
    var trophees = buildTrophees(p);
    var nbDebloques = trophees.filter(function (t) { return t.debloque; }).length;
    var resume = pseudo + ', ' + avatar.titre + '. Niveau d’empire ' + p.niveau +
      ', ' + p.rang + ', ' + fmt(p.score) + ' points. ' +
      p.mondesJoues + ' ' + pluriel(p.mondesJoues, 'monde', 'mondes') + ' sur 4 explorés. ' +
      nbDebloques + ' ' + pluriel(nbDebloques, 'trophée transversal débloqué', 'trophées transversaux débloqués') +
      ' sur ' + trophees.length + '.';
    return {
      pseudo: pseudo,
      avatar: avatar,
      niveau: p.niveau,
      rang: p.rang,
      score: p.score,
      progression: p.progression,
      mondesJoues: p.mondesJoues,
      jeux: {
        street: p.street, casino: p.casino, flammes: p.flammes,
        anneau: p.anneau, univers: p.univers
      },
      trophees: trophees,
      tropheesDebloques: nbDebloques,
      resume: resume
    };
  }

  /* ---------- Interface sombre premium ---------- */
  var mounts = [];
  var styleDone = false;

  function ensureStyle() {
    if (styleDone || typeof document === 'undefined' || !document.head) return;
    styleDone = true;
    var st = document.createElement('style');
    st.id = 'lf-avatar-style';
    st.textContent =
      '.lfa{box-sizing:border-box;background:radial-gradient(ellipse at 50% 0%,#1d1508 0%,#0b0906 55%,#050403 100%);' +
      'border:1px solid rgba(216,178,92,.45);border-radius:24px;padding:20px 18px;color:#f2ead8;' +
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:left;' +
      'box-shadow:0 18px 50px rgba(0,0,0,.65)}' +
      '.lfa *{box-sizing:border-box}' +
      '.lfa-head{display:flex;gap:16px;align-items:center}' +
      '.lfa-face{position:relative;flex:0 0 auto;width:92px;height:92px;border-radius:50%;' +
      'display:flex;align-items:center;justify-content:center;font-size:52px;' +
      'background:radial-gradient(circle at 35% 30%,#2a2010,#0d0a06 75%);border:3px solid #d8b25c}' +
      '.lfa-tenue{position:absolute;right:-4px;bottom:-4px;width:38px;height:38px;border-radius:50%;' +
      'background:#14100a;border:2px solid rgba(216,178,92,.6);display:flex;align-items:center;' +
      'justify-content:center;font-size:20px}' +
      '.lfa-pseudo{margin:0;font-size:26px;font-weight:900;color:#fff;overflow-wrap:anywhere}' +
      '.lfa-titre{margin:3px 0 0;font-size:16px;font-weight:700;color:#f4dc9a}' +
      '.lfa-niveau{margin:5px 0 0;font-size:15px;color:#cfc3a5;line-height:1.45}' +
      '.lfa-bar{height:14px;border-radius:999px;background:rgba(255,255,255,.08);' +
      'border:1px solid rgba(216,178,92,.4);overflow:hidden;margin:14px 0 6px}' +
      '.lfa-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#8a6a24,#d8b25c,#f4dc9a)}' +
      '.lfa-bar-txt{margin:0;font-size:13.5px;color:#b8ab8d}' +
      '.lfa h3{margin:22px 0 10px;font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#b8ab8d}' +
      '.lfa-line{margin:0 0 8px;font-size:15.5px;line-height:1.5;color:#f2ead8}' +
      '.lfa-btn{appearance:none;display:block;width:100%;min-height:58px;margin:0 0 10px;' +
      'border:1px solid rgba(216,178,92,.5);border-radius:16px;background:rgba(216,178,92,.09);' +
      'color:#fff;padding:13px 16px;font-size:16.5px;font-weight:700;text-align:left;cursor:pointer}' +
      '.lfa-btn:active{background:rgba(216,178,92,.22)}' +
      '.lfa button:focus-visible{outline:3px solid #f4dc9a;outline-offset:2px}' +
      '.lfa-status{margin:4px 0 0;font-size:14.5px;color:#f4dc9a;min-height:20px;line-height:1.45}' +
      '.lfa-troph{list-style:none;margin:0;padding:0}' +
      '.lfa-troph li{border:1px solid rgba(216,178,92,.28);border-radius:16px;' +
      'background:rgba(255,255,255,.04);padding:12px 14px;margin:0 0 9px;font-size:15px;line-height:1.5}' +
      '.lfa-troph li.lfa-lock{opacity:.62}' +
      '.lfa-troph strong{color:#f4dc9a}';
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function repLine(rep) {
    return Object.keys(REP_NOMS).map(function (k) {
      var v = rep[k] || 0;
      return REP_NOMS[k] + ' ' + (v > 0 ? '+' + v : String(v));
    }).join(' · ');
  }

  /* Boutons cycliques : un toucher = valeur suivante, état complet
     dans l'aria-label (choisi + suivant), focus conservé. */
  var CONTROLS = [
    {
      id: 'emoji', label: 'Emoji',
      values: function () { return EMOJIS.map(function (e) { return { key: e.v, show: e.v + ' ' + e.n, nom: e.n }; }); },
      current: function (a) { return a.emoji; },
      apply: function (a, key) { a.emoji = key; }
    },
    {
      id: 'tenue', label: 'Tenue',
      values: function () { return TENUES.map(function (t) { return { key: t.id, show: t.e + ' ' + t.n, nom: t.n }; }); },
      current: function (a) { return a.tenue; },
      apply: function (a, key) { a.tenue = key; }
    },
    {
      id: 'couleur', label: 'Couleur',
      values: function () { return COULEURS.map(function (c) { return { key: c.id, show: '● ' + c.n, nom: c.n }; }); },
      current: function (a) { return a.couleur; },
      apply: function (a, key) { a.couleur = key; }
    },
    {
      id: 'titre', label: 'Titre',
      values: function () { return TITRES.map(function (t) { return { key: t, show: '👑 ' + t, nom: t }; }); },
      current: function (a) { return a.titre; },
      apply: function (a, key) { a.titre = key; }
    }
  ];

  function cycle(controlId, statusText) {
    var ctrl = pick(CONTROLS, function (c) { return c.id === controlId; }, null);
    if (!ctrl) return;
    var state = get();
    var a = {
      emoji: state.avatar.emoji, tenue: state.avatar.tenue,
      couleur: state.avatar.couleur, titre: state.avatar.titre
    };
    var vals = ctrl.values();
    var idx = 0;
    vals.forEach(function (v, i) { if (v.key === ctrl.current(state.avatar)) idx = i; });
    var next = vals[(idx + 1) % vals.length];
    ctrl.apply(a, next.key);
    var ok = saveAvatar(a);
    refresh();
    /* Focus rendu au même bouton : VoiceOver reste sur le contrôle. */
    mounts.forEach(function (m) {
      var b = m.querySelector('[data-lfa-control="' + controlId + '"]');
      var st = m.querySelector('[data-lfa-status]');
      if (st) st.textContent = ok
        ? (statusText || (ctrl.label + ' : ' + next.nom + ', choisi.'))
        : 'Impossible d’enregistrer pour le moment, le stockage est bloqué.';
      if (b && typeof document !== 'undefined' && document.activeElement &&
          m.contains(document.activeElement)) {
        try { b.focus(); } catch (e) { /* focus best effort */ }
      }
    });
  }

  function render(host) {
    var state = get();
    var a = state.avatar;
    host.textContent = '';
    var box = el('section', 'lfa');
    box.setAttribute('aria-label',
      'Avatar transversal de ' + state.pseudo + ', ' + a.titre +
      ', niveau d’empire ' + state.niveau + ', ' + state.rang + '.');

    /* En-tête personnage */
    var head = el('div', 'lfa-head');
    var face = el('div', 'lfa-face');
    face.setAttribute('aria-hidden', 'true');
    face.style.borderColor = a.couleurHex;
    face.style.boxShadow = '0 0 26px ' + a.couleurHex + '66, inset 0 0 18px rgba(0,0,0,.7)';
    face.appendChild(el('span', null, a.emoji));
    face.appendChild(el('span', 'lfa-tenue', a.tenueEmoji));
    head.appendChild(face);
    var headTxt = el('div');
    headTxt.appendChild(el('p', 'lfa-pseudo', state.pseudo));
    headTxt.appendChild(el('p', 'lfa-titre', a.titre));
    var niv = el('p', 'lfa-niveau',
      '⭐ Niveau d’empire ' + state.niveau + ' · ' + state.rang +
      ' · ' + fmt(state.score) + ' points');
    niv.setAttribute('aria-label',
      'Niveau d’empire ' + state.niveau + ', rang ' + state.rang + ', ' +
      fmt(state.score) + ' points d’empire, calculés sur ta progression réelle ' +
      'dans les 4 jeux.');
    headTxt.appendChild(niv);
    head.appendChild(headTxt);
    box.appendChild(head);

    var bar = el('div', 'lfa-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', String(state.progression.pct));
    bar.setAttribute('aria-label',
      'Progression vers le niveau d’empire ' + (state.niveau + 1) + ' : ' +
      state.progression.pct + ' pour cent, ' + fmt(state.progression.cur) +
      ' points sur ' + fmt(state.progression.need) + '.');
    var fill = el('div', 'lfa-fill');
    fill.style.width = state.progression.pct + '%';
    bar.appendChild(fill);
    box.appendChild(bar);
    box.appendChild(el('p', 'lfa-bar-txt',
      fmt(state.progression.cur) + ' / ' + fmt(state.progression.need) +
      ' points vers le niveau ' + (state.niveau + 1)));

    /* Profil résumé : progression réelle jeu par jeu */
    box.appendChild(el('h3', null, 'Ton empire, jeu par jeu'));
    var j = state.jeux;
    [
      '🏎️ Street Racing : ' + fmt(j.street.cristaux) + ' cristaux, ' +
        j.street.voitures + ' ' + pluriel(j.street.voitures, 'voiture', 'voitures') +
        ' — ' + fmt(j.street.points) + ' points d’empire.',
      '🎰 FORTUNA : niveau ' + j.casino.niveau + ', ' + j.casino.trophees + ' ' +
        pluriel(j.casino.trophees, 'trophée casino', 'trophées casino') +
        ' — ' + fmt(j.casino.points) + ' points d’empire.',
      '🔥 La Guerre des Flammes : ' + fmt(j.flammes.xp) + ' XP, grade ' +
        j.flammes.grade + ' — ' + fmt(j.flammes.points) + ' points d’empire.',
      '🖤 L’Anneau Noir : ' + j.anneau.chapitresTermines + ' ' +
        pluriel(j.anneau.chapitresTermines, 'chapitre terminé', 'chapitres terminés') +
        ' — ' + fmt(j.anneau.points) + ' points d’empire.',
      '🌌 Univers partagé : ' + j.univers.choix + ' ' +
        pluriel(j.univers.choix, 'choix enregistré', 'choix enregistrés') +
        ' — ' + fmt(j.univers.points) + ' points d’empire.',
      '🤝 Réputations : ' + repLine(j.univers.rep) + '.'
    ].forEach(function (line) { box.appendChild(el('p', 'lfa-line', line)); });

    /* Personnalisation */
    box.appendChild(el('h3', null, 'Personnalise ton personnage'));
    CONTROLS.forEach(function (ctrl) {
      var vals = ctrl.values();
      var idx = 0;
      vals.forEach(function (v, i) { if (v.key === ctrl.current(a)) idx = i; });
      var cur = vals[idx];
      var nxt = vals[(idx + 1) % vals.length];
      var b = el('button', 'lfa-btn', ctrl.label + ' : ' + cur.show + '  ›');
      b.type = 'button';
      b.setAttribute('data-lfa-control', ctrl.id);
      b.setAttribute('aria-label',
        ctrl.label + ' de l’avatar : ' + cur.nom + ', choisi. ' +
        'Toucher pour passer au suivant : ' + nxt.nom + '.');
      b.addEventListener('click', function () { cycle(ctrl.id); });
      box.appendChild(b);
    });
    var status = el('p', 'lfa-status', '');
    status.setAttribute('data-lfa-status', '1');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    box.appendChild(status);

    /* Trophées transversaux */
    box.appendChild(el('h3', null,
      'Trophées transversaux de l’empire : ' + state.tropheesDebloques + ' sur ' + state.trophees.length));
    box.appendChild(el('p', 'lfa-line',
      'Trois vitrines distinctes, aucune ne remplace l’autre : ces trophées ' +
      'transversaux de l’empire, la vitrine du profil principal dans ton Profil, ' +
      'et les trophées casino gagnés dans FORTUNA.'));
    var ul = el('ul', 'lfa-troph');
    state.trophees.forEach(function (t) {
      var li = el('li', t.debloque ? null : 'lfa-lock');
      var strong = el('strong', null,
        (t.debloque ? t.emoji : '🔒') + ' ' + t.nom +
        (t.debloque ? ' — débloqué' : ' — à débloquer'));
      li.appendChild(strong);
      li.appendChild(el('span', null,
        '. ' + t.desc + '. Progression : ' + t.progression + '.'));
      li.setAttribute('aria-label',
        'Trophée transversal ' + t.nom + ', ' + (t.debloque ? 'débloqué' : 'à débloquer') +
        '. ' + t.desc + '. Progression : ' + t.progression + '.');
      ul.appendChild(li);
    });
    box.appendChild(ul);
    host.appendChild(box);
    return state;
  }

  function mount(host) {
    if (!host || typeof host.appendChild !== 'function') return null;
    ensureStyle();
    if (mounts.indexOf(host) < 0) mounts.push(host);
    return render(host);
  }

  function refresh() {
    /* Écarte les hôtes retirés du document, re-rend les autres. */
    mounts = mounts.filter(function (m) {
      return typeof document === 'undefined' || !document.contains || document.contains(m);
    });
    mounts.forEach(function (m) { render(m); });
    return get();
  }

  /* Une autre page / un autre jeu a progressé : on se met à jour. */
  try {
    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('storage', function (e) {
        if (!e || !e.key || [UNIVERS_KEY, PROFILE_KEY, 'f1save', 'he_prog',
          'echo_pr', 'anneau_save'].indexOf(e.key) >= 0) refresh();
      });
    }
  } catch (e) { /* écoute optionnelle */ }

  root.LFAvatar = { mount: mount, get: get, refresh: refresh };
})();
