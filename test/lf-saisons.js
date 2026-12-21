/* ============================================================
   LÉGENDES FORTUNA — Saisons de l'Empire (lf-saisons.js)
   12 événements mensuels thématiques, un par mois réel de
   l'appareil (janvier à décembre, ils reviennent chaque année).
   - Récompenses en cristaux Street Racing UNIQUEMENT : aucun
     jeton de casino n'est lu, offert ni retiré, et aucune
     probabilité de jeu n'est touchée (équité intacte).
   - Défi du mois mesuré en progression réelle depuis le premier
     jour où le mois est consulté (point de départ mémorisé),
     lu défensivement dans les sauvegardes existantes, en
     lecture seule : f1save, sr_extra, sr_champ_pts, echo_pr,
     echo_st, anneau_save.
   - Réclamation une seule fois par mois (clé AAAA-MM),
     mémorisée dans lf_univers_v1 en fusion défensive : toutes
     les clés inconnues des autres jeux sont conservées, le
     marqueur est posé dans flags ET dans saisons (flags survit
     aux fusions des autres modules).
   - Crédit cristaux : f1save relu à frais, fusion, jamais de
     reset ; sauvegarde illisible = on ne touche à rien.
   - Aucune voix de synthèse, aucun bouton radio, aucune
     bascule : de vrais boutons, fond sombre premium,
     VoiceOver en français, état dit dans les étiquettes.
   - API : window.LFSaisons { mount(el), current(), claim() }
     current(date?) et claim(date?) acceptent une date
     optionnelle (tests) ; sans argument, date de l'appareil.
   ============================================================ */
(function () {
  'use strict';

  var root = (typeof window !== 'undefined') ? window
    : (typeof globalThis !== 'undefined' ? globalThis : this);

  var UKEY = 'lf_univers_v1';
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  /* metric = compteur cumulé et sans plafond dans les sauvegardes
     existantes (jamais une collection plafonnée : le défi doit
     rester faisable chaque année). */
  var EVENTS = [
    { mois: 1, id: 'couronne-de-givre', emoji: '❄️', nom: 'La Couronne de Givre',
      theme: 'L’Empire gèle, les rues brillent comme du verre. Le souverain ne glisse jamais : il dérive avec style.',
      defi: 'Réussir 25 drifts dans Street Racing', metric: 'drifts', goal: 25,
      unite: 'drifts', reward: 300, accent: '#7dd7fc' },
    { mois: 2, id: 'serment-de-lanneau', emoji: '💍', nom: 'Le Serment de l’Anneau',
      theme: 'Le mois de Karim et Lina. On protège ce qu’on aime, et on neutralise ceux qui menacent l’Empire.',
      defi: 'Neutraliser 3 boss dans La Guerre des Flammes', metric: 'boss', goal: 3,
      unite: 'boss neutralisés', reward: 350, accent: '#f0a6c0' },
    { mois: 3, id: 'reveil-des-circuits', emoji: '🌱', nom: 'Le Réveil des Circuits',
      theme: 'L’Empire se réveille, les néons refleurissent. Les circuits de l’Empire rapportent à nouveau.',
      defi: 'Gagner 250 cristaux en course dans Street Racing', metric: 'crys', goal: 250,
      unite: 'cristaux gagnés en course', reward: 300, accent: '#8fe388' },
    { mois: 4, id: 'pluie-de-neon', emoji: '🌧️', nom: 'La Pluie de Néon',
      theme: 'Routes mouillées, reflets partout. Ce mois-ci, l’Empire récompense la conduite propre, sans une rayure.',
      defi: 'Finir 3 courses sans aucun dégât dans Street Racing', metric: 'clean', goal: 3,
      unite: 'courses sans dégât', reward: 350, accent: '#6fd3e7' },
    { mois: 5, id: 'mois-du-championnat', emoji: '🏆', nom: 'Le Mois du Championnat',
      theme: 'Les rivaux regardent le classement. Le souverain, lui, le grimpe.',
      defi: 'Gagner 30 points de championnat dans Street Racing', metric: 'champ', goal: 30,
      unite: 'points de championnat', reward: 400, accent: '#f4dc9a' },
    { mois: 6, id: 'flammes-dete', emoji: '🔥', nom: 'Les Flammes d’Été',
      theme: 'La chaleur monte sur l’Empire et La Guerre des Flammes fait rage. L’Empire tient ses positions.',
      defi: 'Neutraliser 60 ennemis dans La Guerre des Flammes', metric: 'kills', goal: 60,
      unite: 'ennemis neutralisés', reward: 400, accent: '#ff9a5c' },
    { mois: 7, id: 'soleil-de-lempire', emoji: '☀️', nom: 'Le Soleil de l’Empire',
      theme: 'Plein été, pleine vitesse. Les cristaux pleuvent sur les circuits du souverain.',
      defi: 'Gagner 500 cristaux en course dans Street Racing', metric: 'crys', goal: 500,
      unite: 'cristaux gagnés en course', reward: 450, accent: '#ffd94d' },
    { mois: 8, id: 'nuits-du-collectionneur', emoji: '🌌', nom: 'Les Nuits du Collectionneur',
      theme: 'Le Collectionneur rôde dans la nuit d’août. Ses plus grosses pièces tombent une à une.',
      defi: 'Neutraliser 5 boss dans La Guerre des Flammes', metric: 'boss', goal: 5,
      unite: 'boss neutralisés', reward: 500, accent: '#b79af0' },
    { mois: 9, id: 'rentree-des-rivaux', emoji: '🍂', nom: 'La Rentrée des Rivaux',
      theme: 'Les rivaux reviennent de vacances, affûtés. On leur répond en drifts.',
      defi: 'Réussir 50 drifts dans Street Racing', metric: 'drifts', goal: 50,
      unite: 'drifts', reward: 450, accent: '#f0b26b' },
    { mois: 10, id: 'anneau-noir-halloween', emoji: '🎃', nom: 'L’Anneau Noir d’Halloween',
      theme: 'Le mois le plus sombre de l’Empire. Karim écoute dans le noir, et l’expérience fait le reste.',
      defi: 'Gagner 150 points d’expérience dans La Guerre des Flammes', metric: 'flammesXp', goal: 150,
      unite: 'points d’expérience des Flammes', reward: 500, accent: '#ff7a59' },
    { mois: 11, id: 'couronne-du-souverain', emoji: '👑', nom: 'La Couronne du Souverain',
      theme: 'Avant les fêtes, on assoit le règne : le championnat n’a qu’un roi.',
      defi: 'Gagner 60 points de championnat dans Street Racing', metric: 'champ', goal: 60,
      unite: 'points de championnat', reward: 550, accent: '#f4dc9a' },
    { mois: 12, id: 'noel-de-lempire', emoji: '🎄', nom: 'Le Noël de l’Empire',
      theme: 'Guirlandes sur les circuits, cadeaux du souverain : le plus beau mois pour remplir le coffre de cristaux.',
      defi: 'Gagner 400 cristaux en course dans Street Racing', metric: 'crys', goal: 400,
      unite: 'cristaux gagnés en course', reward: 600, accent: '#7ce8a8' }
  ];

  /* ---------- utilitaires défensifs ---------- */
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function num(x) {
    var n = Number(x);
    return isFinite(n) ? n : null;
  }
  function storage() {
    try { return (typeof localStorage !== 'undefined') ? localStorage : null; }
    catch (e) { return null; }
  }
  /* {raw, value, ok} : ok=false si présent mais illisible. */
  function readJson(key) {
    var ls = storage();
    if (!ls) return { raw: null, value: null, ok: false, absent: true };
    var raw = null;
    try { raw = ls.getItem(key); } catch (e) { return { raw: null, value: null, ok: false, absent: true }; }
    if (raw == null || raw === '') return { raw: raw, value: null, ok: true, absent: true };
    try { return { raw: raw, value: JSON.parse(raw), ok: true, absent: false }; }
    catch (e) { return { raw: raw, value: null, ok: false, absent: false }; }
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function fmt(n) {
    var v = Math.round(Number(n) || 0);
    try { return v.toLocaleString('fr-FR'); } catch (e) { return String(v); }
  }

  function toDate(d) {
    var dt = (d instanceof Date) ? d : (d == null ? new Date() : new Date(d));
    if (!dt || isNaN(dt.getTime())) dt = new Date();
    return dt;
  }
  function ymOf(dt) {
    var m = dt.getMonth() + 1;
    return dt.getFullYear() + '-' + (m < 10 ? '0' : '') + m;
  }

  /* ---------- lf_univers_v1 : fusion sans jamais écraser ---------- */
  /* Retourne l'objet brut relu à frais, ou null si illisible /
     structure inattendue (dans ce cas on n'écrit jamais). */
  function loadUnivers() {
    var r = readJson(UKEY);
    if (!r.ok) return null;
    if (r.absent) return {};
    if (!isObj(r.value)) return null;
    if (r.value.flags != null && !isObj(r.value.flags)) return null;
    if (r.value.saisons != null && !isObj(r.value.saisons)) return null;
    if (isObj(r.value.saisons)) {
      if (r.value.saisons.claims != null && !isObj(r.value.saisons.claims)) return null;
      if (r.value.saisons.departs != null && !isObj(r.value.saisons.departs)) return null;
    }
    return r.value;
  }
  function ensureShape(u) {
    if (!isObj(u.flags)) u.flags = {};
    if (!isObj(u.saisons)) u.saisons = {};
    if (!isObj(u.saisons.claims)) u.saisons.claims = {};
    if (!isObj(u.saisons.departs)) u.saisons.departs = {};
    return u;
  }
  /* Écrit u (déjà fusionné depuis une relecture fraîche) et
     vérifie la persistance. Retourne true seulement si relu. */
  function writeUnivers(u) {
    var ls = storage();
    if (!ls) return false;
    try { ls.setItem(UKEY, JSON.stringify(u)); } catch (e) { return false; }
    var back = loadUnivers();
    return !!back;
  }
  function claimedIn(u, ym) {
    if (!u) return false;
    if (isObj(u.flags) && u.flags['saison:' + ym]) return true;
    if (isObj(u.saisons) && isObj(u.saisons.claims) && u.saisons.claims[ym]) return true;
    return false;
  }
  function baselineIn(u, ym) {
    if (!u) return null;
    if (isObj(u.saisons) && isObj(u.saisons.departs) && isObj(u.saisons.departs[ym])) {
      var v = num(u.saisons.departs[ym].valeur);
      if (v != null) return v;
    }
    if (isObj(u.flags)) {
      var f = num(u.flags['saison-depart:' + ym]);
      if (f != null && u.flags['saison-depart:' + ym] != null) return f;
    }
    return null;
  }
  /* Pose ou corrige le point de départ du mois (flags + saisons).
     Relecture fraîche juste avant l'écriture, clés inconnues
     conservées. Ne fait rien si l'univers est illisible. */
  function saveBaseline(ym, valeur, metric, ts) {
    var u = loadUnivers();
    if (!u) return false;
    if (claimedIn(u, ym)) return true;
    ensureShape(u);
    u.flags['saison-depart:' + ym] = valeur;
    u.saisons.departs[ym] = { valeur: valeur, metric: metric, ts: ts };
    return writeUnivers(u);
  }

  /* ---------- progression réelle, lecture seule ---------- */
  /* {value, ok} : ok=false si la sauvegarde du compteur est
     présente mais illisible (on ne devine pas, on ne réclame pas). */
  function readMetric(metric) {
    var r, v;
    if (metric === 'crys' || metric === 'drifts' || metric === 'clean') {
      r = readJson('sr_extra');
      if (!r.ok) return { value: null, ok: false };
      if (r.absent) return { value: 0, ok: true };
      if (!isObj(r.value)) return { value: null, ok: false };
      var st = isObj(r.value.stats) ? r.value.stats : {};
      v = num(st[metric]);
      return { value: Math.max(0, v == null ? 0 : v), ok: true };
    }
    if (metric === 'champ') {
      var ls = storage();
      if (!ls) return { value: null, ok: false };
      var raw = null;
      try { raw = ls.getItem('sr_champ_pts'); } catch (e) { return { value: null, ok: false }; }
      if (raw == null || raw === '') return { value: 0, ok: true };
      v = num(raw);
      if (v == null) return { value: null, ok: false };
      return { value: Math.max(0, v), ok: true };
    }
    if (metric === 'kills' || metric === 'boss') {
      r = readJson('echo_st');
      if (!r.ok) return { value: null, ok: false };
      if (r.absent) return { value: 0, ok: true };
      if (!isObj(r.value)) return { value: null, ok: false };
      v = num(r.value[metric]);
      return { value: Math.max(0, v == null ? 0 : v), ok: true };
    }
    if (metric === 'flammesXp') {
      r = readJson('echo_pr');
      if (!r.ok) return { value: null, ok: false };
      if (r.absent) return { value: 0, ok: true };
      if (!isObj(r.value)) return { value: null, ok: false };
      v = num(r.value.xp);
      return { value: Math.max(0, v == null ? 0 : v), ok: true };
    }
    return { value: null, ok: false };
  }

  /* Résumé empire affiché, chaque lecture défensive et optionnelle. */
  function empireSummary() {
    var out = { cristaux: null, voitures: null, circuits: null,
      champ: null, flammesXp: null, chapitreAnneau: null };
    var f1 = readJson('f1save');
    if (f1.ok && isObj(f1.value) && typeof f1.value.c === 'number' && isFinite(f1.value.c)) {
      out.cristaux = Math.floor(f1.value.c);
      if (Array.isArray(f1.value.o)) out.voitures = f1.value.o.length;
    }
    var ex = readJson('sr_extra');
    if (ex.ok && isObj(ex.value) && isObj(ex.value.stats) &&
        Array.isArray(ex.value.stats.circuits)) {
      out.circuits = ex.value.stats.circuits.length;
    }
    var ch = readMetric('champ');
    if (ch.ok) out.champ = Math.floor(ch.value);
    var xp = readMetric('flammesXp');
    if (xp.ok) out.flammesXp = Math.floor(xp.value);
    var an = readJson('anneau_save');
    if (an.ok && isObj(an.value)) {
      var cap = num(an.value.chapitreMax);
      if (cap == null) cap = num(an.value.chapitre);
      if (cap != null) out.chapitreAnneau = Math.max(1, Math.floor(cap));
    }
    return out;
  }

  /* ---------- état du mois ---------- */
  function current(date) {
    var dt = toDate(date);
    var ev = EVENTS[dt.getMonth()];
    var ym = ymOf(dt);
    var u = loadUnivers();
    var claimed = claimedIn(u, ym);
    var metric = readMetric(ev.metric);
    var baseline = baselineIn(u, ym);
    var progress = 0;
    var progressOk = metric.ok && !!u;

    if (progressOk && !claimed) {
      if (baseline == null) {
        /* Première consultation du mois : le point de départ est
           le compteur d'aujourd'hui, le défi compte à partir de là. */
        baseline = metric.value;
        saveBaseline(ym, baseline, ev.metric, dt.getTime());
      } else if (metric.value < baseline) {
        /* Sauvegarde repartie de zéro : on recale le départ sur
           la valeur actuelle plutôt que rendre le défi impossible. */
        baseline = metric.value;
        saveBaseline(ym, baseline, ev.metric, dt.getTime());
      }
    }
    if (metric.ok && baseline != null) {
      progress = Math.max(0, Math.floor(metric.value - baseline));
    }
    var done = progressOk && progress >= ev.goal;
    var lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0);
    var today = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    var daysLeft = Math.round((lastDay - today) / 86400000);

    return {
      event: {
        mois: ev.mois, id: ev.id, emoji: ev.emoji, nom: ev.nom,
        theme: ev.theme, defi: ev.defi, goal: ev.goal, unite: ev.unite,
        reward: ev.reward, accent: ev.accent
      },
      year: dt.getFullYear(),
      month: ev.mois,
      monthName: MOIS[ev.mois - 1],
      ym: ym,
      progress: Math.min(progress, ev.goal),
      progressRaw: progress,
      goal: ev.goal,
      remaining: Math.max(0, ev.goal - progress),
      done: done,
      claimed: claimed,
      claimable: done && !claimed,
      progressReadable: progressOk,
      daysLeft: daysLeft,
      endsLabel: lastDay.getDate() + ' ' + MOIS[ev.mois - 1] + ' ' + dt.getFullYear(),
      empire: empireSummary()
    };
  }

  /* ---------- crédit cristaux Street : relecture-fusion ---------- */
  /* {ok, balance, reason} — jamais de reset : toutes les clés de
     f1save sont conservées, seul c augmente. Absent : on crée la
     sauvegarde avec le solde de départ du jeu (600) + récompense,
     pour ne pas voler le cadeau de bienvenue de Street Racing. */
  function creditCrystals(reward) {
    var ls = storage();
    if (!ls) return { ok: false, reason: 'stockage-indisponible' };
    var r = readJson('f1save');
    if (!r.ok) return { ok: false, reason: 'sauvegarde-illisible' };
    var save;
    if (r.absent) {
      save = { c: 600, o: [0], r: {} };
    } else {
      if (!isObj(r.value) || typeof r.value.c !== 'number' || !isFinite(r.value.c)) {
        return { ok: false, reason: 'sauvegarde-illisible' };
      }
      save = r.value; /* fusion : o, r et toute clé future restent */
    }
    var expected = save.c + reward;
    save.c = expected;
    try { ls.setItem('f1save', JSON.stringify(save)); }
    catch (e) { return { ok: false, reason: 'stockage-indisponible' }; }
    var back = readJson('f1save');
    if (!back.ok || !isObj(back.value) || back.value.c !== expected) {
      return { ok: false, reason: 'stockage-indisponible' };
    }
    return { ok: true, balance: Math.floor(expected) };
  }
  function f1Readable() {
    var r = readJson('f1save');
    if (!r.ok) return false;
    if (r.absent) return true;
    return isObj(r.value) && typeof r.value.c === 'number' && isFinite(r.value.c);
  }

  /* ---------- réclamation : une fois par mois, jamais deux ---------- */
  function claim(date) {
    var dt = toDate(date);
    var st = current(dt);
    var ev = st.event;
    function refuse(reason, message) {
      return { ok: false, reason: reason, message: message, event: ev,
        ym: st.ym, progress: st.progress, goal: st.goal,
        reward: ev.reward, claimed: st.claimed, balance: st.empire.cristaux };
    }
    if (st.claimed) {
      return refuse('deja-reclame',
        'Récompense de ' + st.monthName + ' ' + st.year + ' déjà réclamée : ' +
        'une seule fois par mois, souverain. Le prochain événement arrive le mois prochain.');
    }
    if (!st.progressReadable) {
      return refuse('progression-illisible',
        'Progression illisible pour le moment : rien n’a été touché, réessaie après avoir relancé le jeu concerné.');
    }
    if (!st.done) {
      return refuse('defi-inacheve',
        'Défi pas encore terminé : ' + fmt(st.progress) + ' sur ' + fmt(st.goal) + ' ' +
        ev.unite + ', encore ' + fmt(st.remaining) + ' avant le ' + st.endsLabel + '.');
    }
    if (!f1Readable()) {
      return refuse('sauvegarde-illisible',
        'Ta sauvegarde Street Racing est illisible : je ne touche à rien pour ne rien écraser. ' +
        'Relance Street Racing puis réessaie.');
    }

    /* 1) Marquer d'abord (anti-doublon), relecture fraîche et
          fusion défensive de lf_univers_v1. */
    var u = loadUnivers();
    if (!u) {
      return refuse('univers-illisible',
        'État de l’univers illisible : rien n’a été touché pour ne rien écraser.');
    }
    if (claimedIn(u, st.ym)) {
      return refuse('deja-reclame',
        'Récompense de ' + st.monthName + ' ' + st.year + ' déjà réclamée : une seule fois par mois.');
    }
    ensureShape(u);
    var ts = dt.getTime();
    u.flags['saison:' + st.ym] = ts;
    u.saisons.claims[st.ym] = { ts: ts, event: ev.id, reward: ev.reward };
    if (!writeUnivers(u)) {
      return refuse('stockage-indisponible',
        'Stockage indisponible : récompense non réclamée, rien n’a été perdu.');
    }
    var check = loadUnivers();
    if (!check || !claimedIn(check, st.ym)) {
      return refuse('stockage-indisponible',
        'Stockage indisponible : récompense non réclamée, rien n’a été perdu.');
    }

    /* 2) Créditer les cristaux. Échec détecté = on retire le
          marqueur pour que la récompense reste réclamable. */
    var credit = creditCrystals(ev.reward);
    if (!credit.ok) {
      var back = loadUnivers();
      if (back) {
        ensureShape(back);
        delete back.flags['saison:' + st.ym];
        delete back.saisons.claims[st.ym];
        writeUnivers(back);
      }
      return refuse(credit.reason,
        'Crédit impossible pour le moment : la récompense reste réclamable, rien n’a été perdu.');
    }

    /* 3) Noter le solde obtenu dans la trace (best effort). */
    var trace = loadUnivers();
    if (trace && isObj(trace.saisons) && isObj(trace.saisons.claims) &&
        isObj(trace.saisons.claims[st.ym])) {
      trace.saisons.claims[st.ym].balanceAfter = credit.balance;
      writeUnivers(trace);
    }

    return { ok: true, reason: 'reclame',
      message: '👑 ' + ev.nom + ' accompli : plus ' + fmt(ev.reward) +
        ' cristaux Street Racing. Nouveau solde : ' + fmt(credit.balance) + ' cristaux.',
      event: ev, ym: st.ym, progress: st.progress, goal: st.goal,
      reward: ev.reward, claimed: true, balance: credit.balance };
  }


  /* ---------- événement du jour : rotation entre les 4 jeux ----------
     Récompense une fois par jour (anti-farm), mesurée en progression
     réelle depuis la première consultation du jour. Casino : bonus de
     jetons gratuits SÉPARÉ, aucune probabilité ni mise touchée. */
  var CIRCUITS=['Tunnel Néon','Route de Glace','Autoroute de Flammes','Neo-Tokyo','Pont du Vide','Désert Stellaire','Forêt Lumineuse'];
  var DAILY=[
    {id:'street',emoji:'🏎️',nom:'Cristaux doublés du jour',metric:'crys',goal:100,unite:'cristaux gagnés en course',reward:100,kind:'cristaux'},
    {id:'fortuna',emoji:'🎰',nom:'Heure dorée FORTUNA',metric:null,goal:0,unite:'',reward:500,kind:'jetons'},
    {id:'flammes',emoji:'🔥',nom:'Boss du jour des Flammes',metric:'boss',goal:1,unite:'boss neutralisé',reward:50,kind:'xp'},
    {id:'anneau',emoji:'💍',nom:'Défi de L’Anneau Noir',metric:'anneau',goal:1,unite:'chapitre terminé',reward:250,kind:'cristaux'}];
  function dayKey(dt){return dt.getFullYear()+'-'+(dt.getMonth()+1)+'-'+dt.getDate();}
  function dailyOf(dt){
    var doy=Math.round((Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())-Date.UTC(dt.getFullYear(),0,0))/86400000); /* UTC : insensible au changement d'heure */
    var ev=DAILY[doy%4],weekend=(dt.getDay()===0||dt.getDay()===6);
    var circuit=CIRCUITS[doy%CIRCUITS.length];
    var defi=ev.id==='street'?'Gagner 100 cristaux en course (circuit du jour : '+circuit+') : ils sont doublés par le bonus.'
      :ev.id==='fortuna'?'Entre 18 h et 20 h, réclame '+(weekend?1000:500)+' jetons gratuits bonus, séparés des parties. Les probabilités ne changent jamais.'
      :ev.id==='flammes'?'Neutraliser 1 boss dans La Guerre des Flammes : +50 XP bonus.'
      :'Terminer 1 chapitre de L’Anneau Noir : trophée du jour + 250 cristaux.';
    return {ev:ev,weekend:weekend,reward:ev.reward*(weekend?2:1),defi:defi,circuit:circuit,key:dayKey(dt)};
  }
  function readDailyMetric(m){
    if(m==='anneau'){var r=readJson('anneau_save');if(!r.ok)return{value:null,ok:false};
      if(r.absent||!isObj(r.value))return{value:0,ok:true};
      var v=num(r.value.chapitreMax);if(v==null)v=num(r.value.chapitre);
      /* Vétéran : histoire terminée (10 chapitres), le compteur ne peut
         plus monter — le défi du jour est accompli d'office, pas impossible. */
      var veteran=r.value.termine===true||(v!=null&&v>10)||num(r.value.chapitresTermines)>=10;
      return{value:Math.max(0,(v==null?1:v)-1),ok:true,veteran:!!veteran};}
    return readMetric(m);
  }
  function dailyState(date){
    var dt=toDate(date),d=dailyOf(dt),u=loadUnivers();
    var claimed=!!(u&&isObj(u.flags)&&u.flags['evenement:'+d.key]);
    var progress=0,ok=!!u,veteran=false;
    if(d.ev.metric){var m=readDailyMetric(d.ev.metric);ok=ok&&m.ok;veteran=!!m.veteran;
      if(veteran)progress=d.ev.goal;
      if(ok&&!claimed&&!veteran){var base=u.flags?num(u.flags['evenement-depart:'+d.key]):null;
        if(base==null||m.value<base){base=m.value;
          var u2=loadUnivers();if(u2){ensureShape(u2);u2.flags['evenement-depart:'+d.key]=base;writeUnivers(u2);}}
        progress=Math.max(0,Math.floor(m.value-base));}}
    var hour=dt.getHours(),golden=d.ev.id!=='fortuna'||(hour>=18&&hour<20);
    var end=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()+1);
    var mins=Math.max(0,Math.round((end-dt)/60000));
    return {d:d,claimed:claimed,veteran:veteran,progress:Math.min(progress,d.ev.goal||0),goal:d.ev.goal,
      done:ok&&golden&&(d.ev.goal===0||progress>=d.ev.goal),golden:golden,ok:ok,
      countdown:Math.floor(mins/60)+' h '+(mins%60<10?'0':'')+(mins%60)+' min'};
  }
  function creditKind(kind,amount){
    if(kind==='cristaux')return creditCrystals(amount);
    var ls=storage();if(!ls)return{ok:false};
    if(kind==='jetons'){var r=readJson('he_wallet');if(!r.ok)return{ok:false};
      var w=r.absent?{chips:6000}:r.value;if(!isObj(w)||typeof w.chips!=='number'||!isFinite(w.chips))return{ok:false};
      w.chips=Math.min(10000000,Math.max(0,Math.round(w.chips))+amount);
      try{ls.setItem('he_wallet',JSON.stringify(w));}catch(e){return{ok:false};}
      var b=readJson('he_wallet');return{ok:b.ok&&isObj(b.value)&&b.value.chips===w.chips,balance:w.chips};}
    if(kind==='xp'){var r2=readJson('echo_pr');if(!r2.ok)return{ok:false};
      var pr=r2.absent?{xp:0}:r2.value;if(!isObj(pr))return{ok:false};
      var xp=num(pr.xp);pr.xp=Math.max(0,xp==null?0:xp)+amount;
      try{ls.setItem('echo_pr',JSON.stringify(pr));}catch(e){return{ok:false};}
      var b2=readJson('echo_pr');return{ok:b2.ok&&isObj(b2.value)&&num(b2.value.xp)===pr.xp,balance:Math.floor(pr.xp)};}
    return{ok:false};
  }
  function claimDaily(date){
    var st=dailyState(date),d=st.d;
    if(st.claimed)return{ok:false,message:'Événement du jour déjà réclamé : une seule fois par jour, anti-farm. Le prochain arrive demain.'};
    if(!st.golden)return{ok:false,message:'Heure dorée FORTUNA : reviens entre 18 h et 20 h pour les '+fmt(d.reward)+' jetons gratuits bonus.'};
    if(!st.done)return{ok:false,message:'Défi du jour en cours : '+fmt(st.progress)+' sur '+fmt(st.goal)+' '+d.ev.unite+'. Encore '+st.countdown+'.'};
    var u=loadUnivers();if(!u)return{ok:false,message:'État illisible : rien n’a été touché.'};
    ensureShape(u);u.flags['evenement:'+d.key]=Date.now();
    if(d.ev.id==='anneau')u.flags['trophee-anneau:'+d.key]=Date.now();
    if(!writeUnivers(u))return{ok:false,message:'Stockage indisponible : rien n’a été perdu.'};
    var c=creditKind(d.ev.kind,d.reward);
    if(!c.ok){var back=loadUnivers();if(back){ensureShape(back);delete back.flags['evenement:'+d.key];delete back.flags['trophee-anneau:'+d.key];writeUnivers(back);}
      return{ok:false,message:'Crédit impossible pour le moment : la récompense reste réclamable.'};}
    var label=d.ev.kind==='jetons'?fmt(d.reward)+' jetons gratuits bonus FORTUNA (probabilités inchangées)'
      :d.ev.kind==='xp'?'+'+fmt(d.reward)+' XP des Flammes':fmt(d.reward)+' cristaux Street Racing';
    return{ok:true,message:'🎉 '+d.ev.nom+' accompli : '+label+'.'+(d.weekend?' Bonus week-end doublé inclus.':'')};
  }
  function dailyHtml(){
    var st=dailyState(),d=st.d,ev=d.ev;
    var state=st.veteran&&!st.claimed?'🖤 Histoire de L’Anneau Noir déjà terminée : défi vétéran accompli d’office, réclame ta récompense.'
      :st.claimed?'✅ Récompense du jour déjà réclamée. Prochain événement demain.'
      :!st.golden?'⏳ Heure dorée de 18 h à 20 h. Fin de l’événement dans '+st.countdown+'.'
      :st.done?'🎉 Défi terminé : ta récompense t’attend. Plus que '+st.countdown+'.'
      :'⏳ Progression : '+fmt(st.progress)+' / '+fmt(st.goal)+' '+esc(ev.unite)+'. Plus que '+st.countdown+'.';
    return '<article aria-label="Événement du jour : '+esc(ev.nom)+'. '+esc(d.defi)+'" '+
      'style="background:linear-gradient(150deg,rgba(255,217,77,.14),rgba(255,255,255,.04));border:1px solid rgba(255,217,77,.6);border-radius:18px;padding:16px;margin:0 0 16px">'+
      '<p style="color:#ffd94d;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:13px;margin:0">Événement du jour'+(d.weekend?' · week-end spécial, récompense doublée':'')+'</p>'+
      '<h3 style="color:#fff6dd;font-size:21px;margin:6px 0 8px">'+ev.emoji+' '+esc(ev.nom)+'</h3>'+
      '<p style="line-height:1.55;margin:0 0 8px;font-size:15.5px">'+esc(d.defi)+'</p>'+
      '<p style="margin:0;font-size:15px;line-height:1.5">'+esc(state)+'</p>'+
      '<button type="button" data-lfd-claim aria-label="Réclamer la récompense de l’événement du jour, '+esc(ev.nom)+'" '+
      'style="display:block;width:100%;min-height:54px;margin:14px 0 0;border:0;border-radius:16px;font-size:16px;font-weight:800;cursor:pointer;color:#1a1206;background:'+
      (st.done&&!st.claimed?'linear-gradient(180deg,#ffe9a8,#d8b25c)':'linear-gradient(180deg,#5c5340,#3d372a);color:#e8dfc8')+'">'+
      (st.claimed?'✅ Récompense du jour réclamée':'🎁 Réclamer la récompense du jour')+'</button></article>';
  }

  /* ---------- interface sombre premium ---------- */
  var mountedEl = null;
  var calendarOpen = false;
  var lastStatus = '';

  function claimLabel(st) {
    if (st.claimed) {
      return 'Récompense de ' + st.monthName + ' ' + st.year +
        ' déjà réclamée, ' + fmt(st.event.reward) + ' cristaux reçus. ' +
        'Toucher pour réentendre l’explication.';
    }
    if (st.claimable) {
      return 'Réclamer ' + fmt(st.event.reward) +
        ' cristaux Street Racing pour ' + st.event.nom + ', défi terminé.';
    }
    return 'Réclamer ' + fmt(st.event.reward) + ' cristaux Street Racing pour ' +
      st.event.nom + ', défi en cours : ' + fmt(st.progress) + ' sur ' +
      fmt(st.goal) + ' ' + st.event.unite + '.';
  }

  function calendarHtml(st) {
    var u = loadUnivers();
    var items = EVENTS.map(function (ev) {
      var ym = st.year + '-' + (ev.mois < 10 ? '0' : '') + ev.mois;
      var status, statusColor;
      if (claimedIn(u, ym)) { status = '✅ Réclamé en ' + st.year; statusColor = '#7ce8a8'; }
      else if (ev.mois === st.month) { status = '🔥 En cours'; statusColor = '#ffd94d'; }
      else if (ev.mois < st.month) { status = 'Passé cette année, revient l’an prochain'; statusColor = '#8d8168'; }
      else { status = 'À venir'; statusColor = '#b8ab8d'; }
      var label = MOIS[ev.mois - 1] + ' : ' + ev.nom + '. Défi : ' + ev.defi +
        '. Récompense : ' + fmt(ev.reward) + ' cristaux Street Racing. ' + status + '.';
      return '<li aria-label="' + esc(label) + '" style="background:rgba(255,255,255,.04);' +
        'border:1px solid rgba(216,178,92,' + (ev.mois === st.month ? '.65' : '.22') + ');' +
        'border-radius:16px;padding:13px 15px;margin:0 0 10px;list-style:none">' +
        '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
        '<strong style="color:' + ev.accent + ';font-size:16px">' + ev.emoji + ' ' +
        esc(MOIS[ev.mois - 1]) + ' — ' + esc(ev.nom) + '</strong>' +
        '<span style="color:#f4dc9a;font-weight:700;white-space:nowrap">💎 ' + fmt(ev.reward) + '</span></div>' +
        '<p style="color:#f2ead8;line-height:1.5;margin:6px 0 0;font-size:15px">' + esc(ev.defi) + '</p>' +
        '<p style="color:' + statusColor + ';margin:5px 0 0;font-size:14px;font-weight:600">' +
        esc(status) + '</p></li>';
    }).join('');
    return '<h3 style="color:#f4dc9a;font-size:18px;margin:18px 0 10px">📅 Calendrier annuel de l’Empire</h3>' +
      '<ul style="margin:0;padding:0">' + items + '</ul>' +
      '<p style="color:#b8ab8d;line-height:1.55;font-size:14px;margin:4px 2px 0">' +
      'Chaque événement revient chaque année, le défi compte à partir de ta première ' +
      'consultation du mois, et la récompense se réclame une seule fois par mois, ' +
      'en cristaux Street Racing uniquement.</p>';
  }

  var lastBanner='';
  function updateBanner(){try{var b=document.getElementById('lfEventBanner');if(!b)return;var st=dailyState();
      /* Texte stable (pas de compte à rebours) et DOM touché seulement si
         le texte change : VoiceOver ne ré-annonce pas chaque minute. */
      var txt=st.d.ev.emoji+' Événement du jour : '+st.d.ev.nom+(st.d.weekend?' — week-end spécial, récompense doublée':'')+(st.claimed?' · récompense réclamée':'');
      if(txt===lastBanner)return;lastBanner=txt;
      b.textContent=txt;
      b.setAttribute('aria-label',txt+'. Détail et compte à rebours dans les Saisons de l’Empire, plus bas.');}catch(e){}}
  function render(focus) {
    if (!mountedEl) return;
    updateBanner();
    var st = current();
    var ev = st.event;
    var pct = st.goal > 0 ? Math.round(100 * st.progress / st.goal) : 0;
    var empireBits = [];
    if (st.empire.cristaux != null) empireBits.push('💎 ' + fmt(st.empire.cristaux) + ' cristaux');
    if (st.empire.voitures != null) empireBits.push('🚗 ' + fmt(st.empire.voitures) + ' voitures');
    if (st.empire.circuits != null) empireBits.push('🏁 ' + fmt(st.empire.circuits) + ' circuits découverts');
    if (st.empire.champ != null) empireBits.push('🏆 ' + fmt(st.empire.champ) + ' points de championnat');
    if (st.empire.flammesXp != null) empireBits.push('🔥 ' + fmt(st.empire.flammesXp) + ' XP des Flammes');
    if (st.empire.chapitreAnneau != null) empireBits.push('💍 chapitre ' + fmt(st.empire.chapitreAnneau) + ' de L’Anneau Noir');

    var stateLine = st.claimed
      ? '✅ Récompense déjà réclamée ce mois-ci. Rendez-vous le mois prochain, souverain.'
      : (st.claimable
        ? '🎉 Défi terminé : ta récompense t’attend.'
        : '⏳ Plus que ' + fmt(st.remaining) + ' ' + ev.unite + ', avant le ' + st.endsLabel +
          ' (' + (st.daysLeft === 0 ? 'dernier jour' :
            st.daysLeft === 1 ? 'plus qu’un jour' : 'plus que ' + st.daysLeft + ' jours') + ').');

    mountedEl.innerHTML =
      '<section aria-label="Saisons de l’Empire, événements mensuels" ' +
      'style="background:linear-gradient(160deg,#14101f 0%,#0b0b14 55%,#171106 100%);' +
      'border:1px solid rgba(216,178,92,.45);border-radius:22px;padding:20px 18px;' +
      'color:#f2ead8;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',sans-serif;' +
      'box-shadow:0 12px 34px rgba(0,0,0,.55);text-align:left;max-width:640px;margin:0 auto">' +
      '<h2 style="color:#f4dc9a;font-size:23px;margin:0 0 4px">👑 Saisons de l’Empire</h2>' +
      '<p style="color:#b8ab8d;line-height:1.55;margin:0 0 16px;font-size:15px">' +
      'Un événement par mois, un défi dans tes jeux, des cristaux Street Racing à la clé.</p>' +

      dailyHtml() +
      '<article aria-label="Événement de ' + esc(st.monthName) + ' ' + st.year + ' : ' +
      esc(ev.nom) + '. ' + esc(ev.theme) + ' Défi : ' + esc(ev.defi) +
      '. Récompense : ' + fmt(ev.reward) + ' cristaux Street Racing." ' +
      'style="background:rgba(255,255,255,.045);border:1px solid ' + ev.accent + '66;' +
      'border-radius:18px;padding:16px 16px 14px">' +
      '<p style="color:' + ev.accent + ';font-weight:700;letter-spacing:.06em;' +
      'text-transform:uppercase;font-size:13px;margin:0">' + esc(st.monthName) + ' ' + st.year +
      ' · événement du mois</p>' +
      '<h3 style="color:#fff6dd;font-size:21px;margin:6px 0 8px">' + ev.emoji + ' ' + esc(ev.nom) + '</h3>' +
      '<p style="line-height:1.55;margin:0 0 12px;font-size:15.5px">' + esc(ev.theme) + '</p>' +
      '<p style="line-height:1.55;margin:0 0 4px;font-size:16px"><strong style="color:#f4dc9a">Défi :</strong> ' +
      esc(ev.defi) + '</p>' +
      '<p style="line-height:1.55;margin:0 0 12px;font-size:16px"><strong style="color:#f4dc9a">Récompense :</strong> ' +
      '💎 ' + fmt(ev.reward) + ' cristaux Street Racing</p>' +
      '<div role="progressbar" aria-label="Progression du défi de ' + esc(st.monthName) +
      '" aria-valuemin="0" aria-valuemax="' + st.goal + '" aria-valuenow="' + st.progress +
      '" aria-valuetext="' + fmt(st.progress) + ' sur ' + fmt(st.goal) + ' ' + esc(ev.unite) + '" ' +
      'style="background:rgba(255,255,255,.10);border-radius:999px;height:14px;overflow:hidden">' +
      '<div style="width:' + pct + '%;height:100%;border-radius:999px;' +
      'background:linear-gradient(90deg,' + ev.accent + ',#f4dc9a)"></div></div>' +
      '<p style="margin:8px 0 0;font-size:15px;color:#f2ead8">Progression : <strong>' +
      fmt(st.progress) + ' / ' + fmt(st.goal) + '</strong> ' + esc(ev.unite) +
      ' (' + pct + ' %)</p>' +
      '<p style="margin:6px 0 0;font-size:15px;line-height:1.5">' + esc(stateLine) + '</p>' +
      '</article>' +

      '<button type="button" data-lfs-claim aria-label="' + esc(claimLabel(st)) + '" ' +
      'style="display:block;width:100%;min-height:56px;margin:16px 0 0;border:0;border-radius:16px;' +
      'font-size:17px;font-weight:800;cursor:pointer;color:#1a1206;' +
      'background:' + (st.claimable
        ? 'linear-gradient(180deg,#ffe9a8,#d8b25c)'
        : 'linear-gradient(180deg,#5c5340,#3d372a)') + ';' +
      (st.claimable ? '' : 'color:#e8dfc8;') + '">' +
      (st.claimed ? '✅ Récompense réclamée — 💎 ' + fmt(ev.reward)
        : '💎 Réclamer ' + fmt(ev.reward) + ' cristaux') + '</button>' +

      '<p data-lfs-status role="status" aria-live="polite" tabindex="-1" ' +
      'style="min-height:24px;line-height:1.55;margin:12px 2px 0;font-size:15.5px;color:#ffe9a8">' +
      esc(lastStatus) + '</p>' +

      (empireBits.length
        ? '<p aria-label="Ton empire : ' + esc(empireBits.join(', ')) + '." ' +
          'style="color:#b8ab8d;line-height:1.6;font-size:14.5px;margin:10px 2px 0">' +
          esc(empireBits.join(' · ')) + '</p>'
        : '') +

      '<button type="button" data-lfs-cal aria-expanded="' + (calendarOpen ? 'true' : 'false') + '" ' +
      'aria-label="' + (calendarOpen
        ? 'Masquer le calendrier annuel des 12 événements de l’Empire.'
        : 'Voir le calendrier annuel des 12 événements de l’Empire, de janvier à décembre.') + '" ' +
      'style="display:block;width:100%;min-height:52px;margin:16px 0 0;border-radius:16px;' +
      'border:1px solid rgba(216,178,92,.55);background:rgba(255,255,255,.05);color:#f4dc9a;' +
      'font-size:16px;font-weight:700;cursor:pointer">' +
      (calendarOpen ? '📅 Masquer le calendrier annuel' : '📅 Voir le calendrier annuel') + '</button>' +

      (calendarOpen ? calendarHtml(st) : '') +
      '</section>';

    var claimBtn = mountedEl.querySelector('[data-lfs-claim]');
    if (claimBtn) {
      claimBtn.addEventListener('click', function () {
        var res = claim();
        lastStatus = res.message;
        render('status');
      });
    }
    var dailyBtn = mountedEl.querySelector('[data-lfd-claim]');
    if (dailyBtn) dailyBtn.addEventListener('click', function () {
      lastStatus = claimDaily().message; render('status');
    });
    var calBtn = mountedEl.querySelector('[data-lfs-cal]');
    if (calBtn) {
      calBtn.addEventListener('click', function () {
        calendarOpen = !calendarOpen;
        render('cal');
      });
    }
    if (focus === 'status') {
      var s = mountedEl.querySelector('[data-lfs-status]');
      if (s && s.focus) s.focus();
    } else if (focus === 'cal' && calBtn && calBtn.focus) {
      calBtn.focus();
    }
    return st;
  }

  function mount(el) {
    if (!el || typeof el !== 'object') return null;
    mountedEl = el;
    lastStatus = '';
    updateBanner();
    if (mount._bannerTimer) clearInterval(mount._bannerTimer);
    mount._bannerTimer = setInterval(updateBanner, 60000); /* compte à rebours + bascule de jour */
    return render();
  }

  root.LFSaisons = { mount: mount, current: current, claim: claim, daily: dailyState, claimDaily: claimDaily };
})();
