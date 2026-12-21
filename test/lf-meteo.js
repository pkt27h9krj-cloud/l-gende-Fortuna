/* ============================================================
   LÉGENDES FORTUNA — Heure et météo réelles (lf-meteo.js)
   Module autonome, sans dépendance.
   API : window.LFMeteo { mount(el), refresh(), get() }
         (+ destroy() pour retirer minuteur et voile d'ambiance)

   - Heure réelle de l'appareil : jour, nuit, aube, crépuscule.
     Sans position, la phase est estimée d'après l'horloge seule
     et présentée honnêtement comme telle.
   - Météo réelle Open-Meteo (sans clé) UNIQUEMENT après le
     bouton explicite « Activer la météo réelle » : c'est ce
     geste, et lui seul, qui déclenche la géolocalisation du
     navigateur. Aucun appel réseau ni demande de position au
     chargement, au montage ou à refresh() avant activation.
   - Position : arrondie à 2 décimales (environ 1 km), gardée
     en mémoire le temps de la session pour « Actualiser »,
     envoyée uniquement à Open-Meteo, jamais stockée (ni
     localStorage, ni lf_univers_v1), jamais exposée par get().
     Refus ou échec : repli honnête sur l'heure locale seule.
   - Fond sombre premium, vrais boutons, VoiceOver en français,
     aucune voix de synthèse, aucun contrôle de formulaire.
   - Voile d'ambiance léger et optionnel (pluie, neige,
     brouillard, soleil, nuit), pointer-events: none, respect
     de prefers-reduced-motion.
   - Influence gameplay exposée en DONNÉES (adhérence,
     visibilité, freinage, vent) : les jeux l'utilisent ou
     l'ignorent, rien n'est imposé.
   - Seule préférence persistée : effet d'ambiance oui/non,
     dans lf_univers_v1.flags.meteo_ambiance, en fusion
     défensive (tout le reste de l'état est préservé tel quel).
   ============================================================ */
(function (global) {
  'use strict';

  var KEY = 'lf_univers_v1';
  var STYLE_ID = 'lf-meteo-style';
  var OVERLAY_ID = 'lf-meteo-voile';

  /* ---------- Fonctions pures (testables hors navigateur) ---------- */

  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }
  function round2(v) { return Math.round(v * 100) / 100; }

  /* Codes météo WMO renvoyés par Open-Meteo, traduits en français.
     categorie : clair | nuageux | brouillard | bruine | pluie | neige | orage
     intensite : 0 (calme) à 3 (violent) ; effet : voile d'ambiance associé. */
  var CODES = {
    0:  { label: 'Ciel dégagé', categorie: 'clair', intensite: 0, effet: 'soleil' },
    1:  { label: 'Plutôt dégagé', categorie: 'clair', intensite: 0, effet: 'soleil' },
    2:  { label: 'Partiellement nuageux', categorie: 'nuageux', intensite: 0, effet: 'nuage' },
    3:  { label: 'Couvert', categorie: 'nuageux', intensite: 1, effet: 'nuage' },
    45: { label: 'Brouillard', categorie: 'brouillard', intensite: 2, effet: 'brouillard' },
    48: { label: 'Brouillard givrant', categorie: 'brouillard', intensite: 2, effet: 'brouillard' },
    51: { label: 'Bruine légère', categorie: 'bruine', intensite: 1, effet: 'pluie' },
    53: { label: 'Bruine', categorie: 'bruine', intensite: 1, effet: 'pluie' },
    55: { label: 'Bruine dense', categorie: 'bruine', intensite: 2, effet: 'pluie' },
    56: { label: 'Bruine verglaçante légère', categorie: 'bruine', intensite: 2, effet: 'pluie' },
    57: { label: 'Bruine verglaçante dense', categorie: 'bruine', intensite: 3, effet: 'pluie' },
    61: { label: 'Pluie légère', categorie: 'pluie', intensite: 1, effet: 'pluie' },
    63: { label: 'Pluie', categorie: 'pluie', intensite: 2, effet: 'pluie' },
    65: { label: 'Pluie forte', categorie: 'pluie', intensite: 3, effet: 'pluie' },
    66: { label: 'Pluie verglaçante légère', categorie: 'pluie', intensite: 2, effet: 'pluie' },
    67: { label: 'Pluie verglaçante forte', categorie: 'pluie', intensite: 3, effet: 'pluie' },
    71: { label: 'Neige légère', categorie: 'neige', intensite: 1, effet: 'neige' },
    73: { label: 'Neige', categorie: 'neige', intensite: 2, effet: 'neige' },
    75: { label: 'Neige forte', categorie: 'neige', intensite: 3, effet: 'neige' },
    77: { label: 'Grains de neige', categorie: 'neige', intensite: 1, effet: 'neige' },
    80: { label: 'Averses légères', categorie: 'pluie', intensite: 1, effet: 'pluie' },
    81: { label: 'Averses', categorie: 'pluie', intensite: 2, effet: 'pluie' },
    82: { label: 'Averses violentes', categorie: 'pluie', intensite: 3, effet: 'pluie' },
    85: { label: 'Averses de neige légères', categorie: 'neige', intensite: 1, effet: 'neige' },
    86: { label: 'Averses de neige fortes', categorie: 'neige', intensite: 3, effet: 'neige' },
    95: { label: 'Orage', categorie: 'orage', intensite: 2, effet: 'orage' },
    96: { label: 'Orage avec grêle légère', categorie: 'orage', intensite: 3, effet: 'orage' },
    99: { label: 'Orage avec grêle forte', categorie: 'orage', intensite: 3, effet: 'orage' }
  };

  function infoCode(code) {
    var c = CODES[code];
    if (c) return { code: code, label: c.label, categorie: c.categorie, intensite: c.intensite, effet: c.effet };
    return { code: (typeof code === 'number' ? code : null), label: 'Météo inconnue', categorie: 'inconnu', intensite: 0, effet: 'aucun' };
  }

  /* Phase du jour depuis les minutes écoulées depuis minuit.
     Avec lever/coucher réels (minutes, optionnels) : aube et
     crépuscule sont centrés sur ces instants (±45 min).
     Sans eux : estimation d'horloge, signalée par estime: true. */
  function phasePourMinutes(minutes, leverMin, coucherMin) {
    var m = ((minutes % 1440) + 1440) % 1440;
    var estime = !(typeof leverMin === 'number' && isFinite(leverMin) &&
                   typeof coucherMin === 'number' && isFinite(coucherMin) && coucherMin > leverMin);
    var lever = estime ? 7 * 60 + 30 : leverMin;
    var coucher = estime ? 19 * 60 + 30 : coucherMin;
    var phase, label;
    if (Math.abs(m - lever) <= 45) { phase = 'aube'; label = "Aube, le jour se lève"; }
    else if (Math.abs(m - coucher) <= 45) { phase = 'crepuscule'; label = 'Crépuscule, le jour tombe'; }
    else if (m > lever && m < coucher) {
      if (m < 12 * 60) { phase = 'matin'; label = 'Matin'; }
      else if (m < 14 * 60) { phase = 'midi'; label = 'Milieu de journée'; }
      else { phase = 'apres-midi'; label = 'Après-midi'; }
    } else if (m >= coucher && m < 23 * 60) { phase = 'soiree'; label = 'Soirée, nuit tombée'; }
    else { phase = 'nuit'; label = 'Nuit'; }
    var isDay = (phase === 'matin' || phase === 'midi' || phase === 'apres-midi');
    /* Luminosité indicative 0..1 : courbe douce entre lever et coucher. */
    var luminosite;
    if (m > lever && m < coucher) {
      luminosite = 0.25 + 0.75 * Math.sin(Math.PI * (m - lever) / (coucher - lever));
    } else if (phase === 'aube' || phase === 'crepuscule') { luminosite = 0.3; }
    else if (phase === 'soiree') { luminosite = 0.12; }
    else { luminosite = 0.05; }
    return {
      phase: phase, label: label, isDay: isDay,
      luminosite: round2(clamp(luminosite, 0, 1)), estime: estime
    };
  }

  /* Influence gameplay en données. entree : { info, ventKmh, phase }
     info peut être null (météo non activée) : adhérence neutre,
     seule la visibilité suit la phase du jour. */
  function gameplayPour(entree) {
    var e = isObj(entree) ? entree : {};
    var info = isObj(e.info) ? e.info : null;
    var vent = (typeof e.ventKmh === 'number' && isFinite(e.ventKmh)) ? e.ventKmh : 0;
    var adherence = 1, visibilite = 1, danger = 0, conseil;
    if (info) {
      var i = info.intensite || 0;
      if (info.categorie === 'brouillard') { adherence = 0.92; visibilite = 0.35; danger = 2; }
      else if (info.categorie === 'bruine') { adherence = 0.9 - 0.03 * i; visibilite = 0.8; danger = i >= 2 ? 1 : 0; }
      else if (info.categorie === 'pluie') { adherence = 0.82 - 0.05 * i; visibilite = 0.75 - 0.07 * i; danger = i >= 3 ? 2 : (i >= 2 ? 1 : 0); }
      else if (info.categorie === 'neige') { adherence = 0.62 - 0.07 * i; visibilite = 0.6 - 0.08 * i; danger = i >= 2 ? 2 : 1; }
      else if (info.categorie === 'orage') { adherence = 0.72 - 0.04 * i; visibilite = 0.6; danger = 3; }
      else if (info.categorie === 'nuageux') { adherence = 1; visibilite = 0.95; }
      if (vent >= 70) danger = Math.max(danger, 3);
      else if (vent >= 45) danger = Math.max(danger, 2);
      else if (vent >= 30) danger = Math.max(danger, 1);
    }
    if (e.phase === 'nuit' || e.phase === 'soiree') visibilite *= 0.72;
    else if (e.phase === 'aube' || e.phase === 'crepuscule') visibilite *= 0.85;
    adherence = round2(clamp(adherence, 0.3, 1));
    visibilite = round2(clamp(visibilite, 0.15, 1));
    if (!info) conseil = "Météo réelle non activée : adhérence neutre, visibilité selon l'heure seule.";
    else if (danger >= 3) conseil = 'Conditions dangereuses : prudence maximale, freinages très anticipés.';
    else if (danger === 2) conseil = 'Route piégeuse : freine tôt, accélère en douceur.';
    else if (danger === 1) conseil = 'Adhérence réduite : garde tes distances.';
    else conseil = 'Bonnes conditions : route dégagée.';
    return {
      adherence: adherence,                       /* 1 = sec, plus bas = glissant */
      visibilite: visibilite,                     /* 1 = claire, plus bas = réduite */
      freinage: round2(clamp(1 / adherence, 1, 2.5)), /* multiplicateur de distance */
      ventLateral: round2(clamp(vent / 80, 0, 1)),    /* 0 = calme, 1 = très fort */
      danger: danger,                             /* 0 à 3 */
      conseil: conseil
    };
  }

  function minutesDepuisISO(iso) {
    if (typeof iso !== 'string') return null;
    var m = iso.match(/T(\d{2}):(\d{2})/);
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  function heureDepuisISO(iso) {
    var m = typeof iso === 'string' ? iso.match(/T(\d{2}):(\d{2})/) : null;
    return m ? m[1] + ' h ' + m[2] : null;
  }
  function formatHeure(date) {
    var h = date.getHours(), min = date.getMinutes();
    return h + ' h ' + (min < 10 ? '0' : '') + min;
  }

  function urlOpenMeteo(lat, lon) {
    return 'https://api.open-meteo.com/v1/forecast?latitude=' + round2(lat) +
      '&longitude=' + round2(lon) +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,' +
      'precipitation,rain,showers,snowfall,weather_code,cloud_cover,' +
      'wind_speed_10m,wind_direction_10m,wind_gusts_10m' +
      '&daily=sunrise,sunset&forecast_days=1&timezone=auto';
  }

  /* ---------- État interne (jamais de coordonnées persistées) ---------- */

  var etat = {
    meteo: null,        /* dernier relevé normalisé, sans position */
    coordsSession: null,/* mémoire de session uniquement, jamais stocké */
    statut: 'heure-seule', /* heure-seule | demande | active | refusee | erreur */
    message: '',
    ambiance: lireAmbiance()
  };
  var racine = null, minuteur = null, enCours = false, generation = 0;

  /* ---------- Préférence ambiance dans lf_univers_v1 (fusion défensive) ---------- */

  function lireAmbiance() {
    try {
      var raw = JSON.parse(global.localStorage.getItem(KEY) || 'null');
      if (isObj(raw) && isObj(raw.flags) && typeof raw.flags.meteo_ambiance !== 'undefined') {
        return !!raw.flags.meteo_ambiance;
      }
    } catch (e) { /* stockage bloqué : défaut activé, le jeu continue */ }
    return true;
  }
  function ecrireAmbiance(valeur) {
    try {
      var brut = global.localStorage.getItem(KEY);
      var raw = JSON.parse(brut || 'null');
      if (brut && !isObj(raw)) return; /* illisible : préserver */
      if (!isObj(raw)) raw = { v: 1 };
      if (!isObj(raw.flags)) raw.flags = {};
      raw.flags.meteo_ambiance = valeur ? 1 : 0;
      global.localStorage.setItem(KEY, JSON.stringify(raw));
    } catch (e) { /* idem : jamais bloquant */ }
  }

  /* ---------- Instantané public ---------- */

  function get() {
    var now = new Date();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var leverMin = etat.meteo ? minutesDepuisISO(etat.meteo.leverSoleilISO) : null;
    var coucherMin = etat.meteo ? minutesDepuisISO(etat.meteo.coucherSoleilISO) : null;
    var ph = phasePourMinutes(minutes, leverMin, coucherMin);
    /* is_day d'Open-Meteo fait foi quand la météo réelle est active. */
    var isDay = (etat.meteo && typeof etat.meteo.isDay === 'boolean') ? etat.meteo.isDay : ph.isDay;
    var info = etat.meteo ? infoCode(etat.meteo.code) : null;
    var effet = 'aucun';
    if (etat.ambiance) {
      if (info && info.effet !== 'aucun') effet = (info.effet === 'soleil' && !isDay) ? 'nuit' : info.effet;
      else if (!isDay) effet = 'nuit';
      else if (ph.phase === 'aube' || ph.phase === 'crepuscule') effet = 'soleil';
    }
    var dateLabel = '';
    try {
      dateLabel = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (e) { dateLabel = ''; }
    return {
      heure: formatHeure(now),
      dateLabel: dateLabel,
      phase: ph.phase,
      phaseLabel: ph.label,
      phaseEstimee: ph.estime,
      isDay: isDay,
      luminosite: ph.luminosite,
      source: etat.meteo ? 'meteo-reelle' : 'heure-appareil',
      statut: etat.statut,
      meteo: etat.meteo ? {
        code: etat.meteo.code,
        label: info.label,
        categorie: info.categorie,
        intensite: info.intensite,
        temperature: etat.meteo.temperature,
        ressenti: etat.meteo.ressenti,
        humidite: etat.meteo.humidite,
        precipitation: etat.meteo.precipitation,
        pluie: etat.meteo.pluie,
        neige: etat.meteo.neige,
        nuages: etat.meteo.nuages,
        vent: etat.meteo.vent,
        rafales: etat.meteo.rafales,
        directionVent: etat.meteo.directionVent,
        isDay: etat.meteo.isDay,
        leverSoleil: heureDepuisISO(etat.meteo.leverSoleilISO),
        coucherSoleil: heureDepuisISO(etat.meteo.coucherSoleilISO),
        majA: etat.meteo.majA
      } : null,
      gameplay: gameplayPour({
        info: info,
        ventKmh: etat.meteo ? etat.meteo.vent : 0,
        phase: ph.phase
      }),
      ambiance: {
        activee: etat.ambiance,
        effet: effet,
        mouvementReduit: mouvementReduit()
      }
    };
  }

  function mouvementReduit() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  /* ---------- Météo réelle : uniquement sur geste explicite ---------- */

  function nombreOuNull(v) { return (typeof v === 'number' && isFinite(v)) ? v : null; }

  function normaliserReponse(data) {
    if (!isObj(data) || !isObj(data.current)) return null;
    var c = data.current;
    if (typeof c.weather_code !== 'number') return null;
    var daily = isObj(data.daily) ? data.daily : {};
    return {
      code: c.weather_code,
      temperature: nombreOuNull(c.temperature_2m),
      ressenti: nombreOuNull(c.apparent_temperature),
      humidite: nombreOuNull(c.relative_humidity_2m),
      precipitation: nombreOuNull(c.precipitation),
      pluie: nombreOuNull(c.rain),
      neige: nombreOuNull(c.snowfall),
      nuages: nombreOuNull(c.cloud_cover),
      vent: nombreOuNull(c.wind_speed_10m),
      rafales: nombreOuNull(c.wind_gusts_10m),
      directionVent: nombreOuNull(c.wind_direction_10m),
      isDay: (c.is_day === 1) ? true : (c.is_day === 0 ? false : null),
      leverSoleilISO: (Array.isArray(daily.sunrise) && daily.sunrise[0]) || null,
      coucherSoleilISO: (Array.isArray(daily.sunset) && daily.sunset[0]) || null,
      majA: formatHeure(new Date())
    };
  }

  function recupererMeteo(lat, lon) {
    var url = urlOpenMeteo(lat, lon);
    var options = {};
    var minuteurAbort = null;
    if (typeof AbortController !== 'undefined') {
      var ctrl = new AbortController();
      options.signal = ctrl.signal;
      minuteurAbort = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 12000);
    }
    return global.fetch(url, options).then(function (res) {
      if (minuteurAbort) clearTimeout(minuteurAbort);
      if (!res || !res.ok) throw new Error('http');
      return res.json();
    }).then(function (data) {
      var meteo = normaliserReponse(data);
      if (!meteo) throw new Error('format');
      return meteo;
    });
  }

  /* Déclenchée uniquement par le bouton « Activer la météo réelle ». */
  function activerMeteoReelle() {
    if (enCours) return Promise.resolve(get());
    if (!global.navigator || !global.navigator.geolocation || typeof global.fetch !== 'function') {
      etat.statut = 'erreur';
      etat.message = "La météo réelle n'est pas disponible sur cet appareil. L'heure locale reste affichée.";
      rendre();
      return Promise.resolve(get());
    }
    enCours = true;
    var gen = ++generation;
    etat.statut = 'demande';
    etat.message = 'Demande de position en cours…';
    rendre();
    return new Promise(function (resolve) {
      global.navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = round2(pos.coords.latitude);
          var lon = round2(pos.coords.longitude);
          recupererMeteo(lat, lon).then(function (meteo) {
            if (gen !== generation) return; /* arrêtée entre-temps */
            etat.coordsSession = { lat: lat, lon: lon }; /* session seulement */
            etat.meteo = meteo;
            etat.statut = 'active';
            var info = infoCode(meteo.code);
            etat.message = 'Météo réelle activée : ' + info.label.toLowerCase() +
              (meteo.temperature !== null ? ', ' + Math.round(meteo.temperature) + ' degrés.' : '.');
          }).catch(function () {
            if (gen !== generation) return;
            etat.meteo = null;
            etat.coordsSession = null;
            etat.statut = 'erreur';
            etat.message = "Impossible de récupérer la météo réelle pour le moment. L'heure locale reste affichée.";
          }).then(function () {
            enCours = false;
            rendre();
            resolve(get());
          });
        },
        function (err) {
          enCours = false;
          etat.meteo = null;
          etat.coordsSession = null;
          if (err && err.code === 1) {
            etat.statut = 'refusee';
            etat.message = "Position refusée : aucun souci, on reste sur l'heure locale seule. Rien n'a été envoyé ni stocké.";
          } else {
            etat.statut = 'erreur';
            etat.message = "Position introuvable pour le moment. L'heure locale reste affichée.";
          }
          rendre();
          resolve(get());
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
      );
    });
  }

  function arreterMeteoReelle() {
    generation++; enCours = false;
    etat.meteo = null;
    etat.coordsSession = null; /* la position de session est oubliée */
    etat.statut = 'heure-seule';
    etat.message = "Météo réelle arrêtée. On repasse à l'heure locale seule.";
    rendre();
  }

  /* refresh() : met à jour l'heure ; ne redemande la météo que si
     elle a déjà été activée par le bouton dans cette session.
     Avant activation : ni géolocalisation, ni réseau. */
  function refresh() {
    if (etat.statut === 'active' && etat.coordsSession && !enCours &&
        typeof global.fetch === 'function') {
      enCours = true;
      var gen = generation;
      return recupererMeteo(etat.coordsSession.lat, etat.coordsSession.lon)
        .then(function (meteo) {
          if (gen !== generation) return;
          etat.meteo = meteo;
          etat.message = 'Météo réelle mise à jour à ' + meteo.majA + '.';
        })
        .catch(function () {
          if (gen !== generation) return;
          etat.message = 'Mise à jour météo impossible : dernier relevé conservé.';
        })
        .then(function () { enCours = false; rendre(); return get(); });
    }
    rendre();
    return Promise.resolve(get());
  }

  /* ---------- Interface : fond sombre premium, vrais boutons ---------- */

  var CSS = [
    '.lf-meteo{background:linear-gradient(160deg,#141a2e,#0b1020 65%);color:#f4f1e6;',
    'border:1px solid rgba(245,196,81,.45);border-radius:20px;padding:18px;',
    'font-family:-apple-system,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.45)}',
    '.lf-meteo-titre{font-size:15px;letter-spacing:.14em;text-transform:uppercase;',
    'color:#f5c451;margin:0 0 8px;font-weight:700}',
    '.lf-meteo-heure{font-size:40px;font-weight:800;line-height:1.05;margin:0}',
    '.lf-meteo-resume{font-size:16px;line-height:1.45;margin:8px 0 4px;color:#e8e4d4}',
    '.lf-meteo-conseil{font-size:15px;line-height:1.45;margin:4px 0 12px;color:#b9c2dd}',
    '.lf-meteo-statut{font-size:14px;line-height:1.4;margin:0 0 12px;color:#9fe8b1;min-height:1.4em}',
    '.lf-meteo-boutons{display:flex;flex-wrap:wrap;gap:10px}',
    '.lf-meteo-btn{appearance:none;border-radius:14px;min-height:52px;padding:12px 16px;',
    'font-size:16px;font-weight:700;font-family:inherit;cursor:pointer;',
    'background:#1d2745;color:#f4f1e6;border:1px solid rgba(244,241,230,.35)}',
    '.lf-meteo-btn-principal{background:linear-gradient(160deg,#f5c451,#d99a26);color:#1a1405;border-color:#f5c451}',
    '.lf-meteo-btn:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}',
    '.lf-meteo-btn:active{transform:scale(.98)}',
    '.lf-meteo-note{font-size:13px;line-height:1.4;color:#8d97b8;margin:12px 0 0}',
    '.lf-meteo-sr{position:absolute;width:1px;height:1px;overflow:hidden;',
    'clip:rect(0 0 0 0);white-space:nowrap}',
    /* Voile d'ambiance : décoratif, ne capte jamais le toucher. */
    '#' + OVERLAY_ID + '{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}',
    '#' + OVERLAY_ID + '.lf-effet-pluie{background:repeating-linear-gradient(105deg,',
    'transparent 0 26px,rgba(150,190,255,.13) 26px 27px,transparent 27px 52px);',
    'animation:lf-pluie .55s linear infinite}',
    '#' + OVERLAY_ID + '.lf-effet-orage{background:repeating-linear-gradient(105deg,',
    'transparent 0 20px,rgba(170,200,255,.18) 20px 21px,transparent 21px 40px),',
    'radial-gradient(ellipse at 50% 0%,rgba(40,50,90,.35),transparent 70%);',
    'animation:lf-pluie .4s linear infinite}',
    '#' + OVERLAY_ID + '.lf-effet-neige{background:',
    'radial-gradient(circle,rgba(255,255,255,.55) 1.6px,transparent 2.2px) 0 0/90px 90px,',
    'radial-gradient(circle,rgba(255,255,255,.35) 1.2px,transparent 1.8px) 45px 30px/130px 130px;',
    'animation:lf-neige 7s linear infinite}',
    '#' + OVERLAY_ID + '.lf-effet-brouillard{background:linear-gradient(180deg,',
    'rgba(200,210,225,.16),rgba(200,210,225,.30) 60%,rgba(200,210,225,.18));',
    'animation:lf-brouillard 9s ease-in-out infinite alternate}',
    '#' + OVERLAY_ID + '.lf-effet-soleil{background:radial-gradient(circle at 82% 6%,',
    'rgba(255,205,90,.34),rgba(255,180,60,.10) 34%,transparent 58%)}',
    '#' + OVERLAY_ID + '.lf-effet-nuage{background:linear-gradient(180deg,rgba(120,135,170,.14),transparent 45%)}',
    '#' + OVERLAY_ID + '.lf-effet-nuit{background:radial-gradient(ellipse at center,',
    'transparent 52%,rgba(4,8,28,.42) 100%)}',
    '@keyframes lf-pluie{from{background-position:0 0}to{background-position:-52px 104px}}',
    '@keyframes lf-neige{from{background-position:0 -90px,45px -100px}to{background-position:24px 90px,20px 160px}}',
    '@keyframes lf-brouillard{from{opacity:.65}to{opacity:1}}',
    '@media (prefers-reduced-motion: reduce){',
    '#' + OVERLAY_ID + '{animation:none!important}}'
  ].join('');

  function injecterStyle() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function appliquerVoile(effet) {
    if (typeof document === 'undefined') return;
    var voile = document.getElementById(OVERLAY_ID);
    if (!effet || effet === 'aucun') {
      if (voile && voile.parentNode) voile.parentNode.removeChild(voile);
      return;
    }
    if (!voile) {
      voile = document.createElement('div');
      voile.id = OVERLAY_ID;
      voile.setAttribute('aria-hidden', 'true');
      document.body.appendChild(voile);
    }
    voile.className = 'lf-effet-' + effet;
  }

  function iconePhase(snap) {
    if (snap.meteo) {
      var c = snap.meteo.categorie;
      if (c === 'pluie' || c === 'bruine') return '🌧️';
      if (c === 'neige') return '❄️';
      if (c === 'orage') return '⛈️';
      if (c === 'brouillard') return '🌫️';
      if (c === 'nuageux') return snap.isDay ? '☁️' : '🌙';
      return snap.isDay ? '☀️' : '🌙';
    }
    if (snap.phase === 'aube') return '🌅';
    if (snap.phase === 'crepuscule') return '🌇';
    return snap.isDay ? '☀️' : '🌙';
  }

  function resumeTexte(snap) {
    var morceaux = [];
    if (snap.dateLabel) morceaux.push(snap.dateLabel.charAt(0).toUpperCase() + snap.dateLabel.slice(1) + '.');
    morceaux.push(snap.phaseLabel + (snap.phaseEstimee ? " (estimé d'après l'heure de l'appareil)" : '') + '.');
    if (snap.meteo) {
      var m = snap.meteo;
      var ligne = 'Météo réelle : ' + m.label.toLowerCase();
      if (m.temperature !== null) ligne += ', ' + Math.round(m.temperature) + ' degrés';
      if (m.ressenti !== null && Math.round(m.ressenti) !== Math.round(m.temperature || 0)) {
        ligne += ', ressenti ' + Math.round(m.ressenti) + ' degrés';
      }
      if (m.vent !== null) ligne += ', vent ' + Math.round(m.vent) + ' kilomètres-heure';
      if (m.rafales !== null && m.rafales >= 40) ligne += ', rafales ' + Math.round(m.rafales);
      if (m.humidite !== null) ligne += ', humidité ' + Math.round(m.humidite) + ' pour cent';
      morceaux.push(ligne + '.');
      if (m.leverSoleil && m.coucherSoleil) {
        morceaux.push('Lever du soleil ' + m.leverSoleil + ', coucher ' + m.coucherSoleil + '.');
      }
    } else {
      morceaux.push("Météo réelle non activée : seule l'heure de ton appareil est utilisée.");
    }
    return morceaux.join(' ');
  }

  function rendre() {
    var snap = get();
    /* Sans montage, get()/refresh() restent de simples données :
       aucun voile n'apparaît dans un jeu qui ne l'a pas demandé. */
    if (!racine) return snap;
    /* Voile uniquement sur l'accueil visible : jamais superposé au profil,
       à un jeu ouvert ni aux onglets (z-index 0, derrière le contenu). */
    var homeEl = (typeof document !== 'undefined') && document.getElementById('home');
    var profilEl = (typeof document !== 'undefined') && document.getElementById('profil');
    var playerEl = (typeof document !== 'undefined') && document.getElementById('player');
    var surAccueil = homeEl && !homeEl.hidden && !(profilEl && !profilEl.hidden) && !(playerEl && !playerEl.hidden);
    appliquerVoile(surAccueil ? snap.ambiance.effet : 'aucun');
    var heureEl = racine.querySelector('.lf-meteo-heure');
    var resumeEl = racine.querySelector('.lf-meteo-resume');
    var conseilEl = racine.querySelector('.lf-meteo-conseil');
    var statutEl = racine.querySelector('.lf-meteo-statut');
    if (heureEl) {
      heureEl.innerHTML = '<span class="lf-meteo-sr">Heure réelle : </span>' +
        '<span aria-hidden="true">' + iconePhase(snap) + ' </span>' + snap.heure;
    }
    if (resumeEl) resumeEl.textContent = resumeTexte(snap);
    if (conseilEl) {
      conseilEl.textContent = snap.gameplay.conseil +
        ' Adhérence ' + Math.round(snap.gameplay.adherence * 100) + ' pour cent, visibilité ' +
        Math.round(snap.gameplay.visibilite * 100) + ' pour cent.';
    }
    if (statutEl) statutEl.textContent = etat.message;
    var btnActiver = racine.querySelector('.lf-meteo-activer');
    var btnArreter = racine.querySelector('.lf-meteo-arreter');
    var btnAmbiance = racine.querySelector('.lf-meteo-ambiance');
    if (btnActiver) btnActiver.style.display = (etat.statut === 'active') ? 'none' : '';
    if (btnArreter) btnArreter.style.display = (etat.statut === 'active') ? '' : 'none';
    if (btnAmbiance) {
      btnAmbiance.textContent = etat.ambiance ? "Effet d'ambiance : activé" : "Effet d'ambiance : désactivé";
      btnAmbiance.setAttribute('aria-label', etat.ambiance
        ? "Effet d'ambiance activé. Appuyer pour le désactiver."
        : "Effet d'ambiance désactivé. Appuyer pour l'activer.");
    }
    return snap;
  }

  function mount(el) {
    if (typeof document === 'undefined') return false;
    var cible = (typeof el === 'string') ? document.querySelector(el) : el;
    if (!cible || typeof cible.appendChild !== 'function') return false;
    injecterStyle();
    etat.ambiance = lireAmbiance();
    cible.innerHTML = '';
    var section = document.createElement('section');
    section.className = 'lf-meteo';
    section.setAttribute('aria-label', 'Heure et météo réelles');
    section.innerHTML =
      '<p class="lf-meteo-titre">Heure et météo réelles</p>' +
      '<p class="lf-meteo-heure"></p>' +
      '<p class="lf-meteo-resume"></p>' +
      '<p class="lf-meteo-conseil"></p>' +
      '<p class="lf-meteo-statut" aria-live="polite" aria-atomic="true"></p>' +
      '<div class="lf-meteo-boutons">' +
        '<button type="button" class="lf-meteo-btn lf-meteo-btn-principal lf-meteo-activer">Activer la météo réelle</button>' +
        '<button type="button" class="lf-meteo-btn lf-meteo-arreter" style="display:none">Arrêter la météo réelle</button>' +
        '<button type="button" class="lf-meteo-btn lf-meteo-actualiser">Actualiser</button>' +
        '<button type="button" class="lf-meteo-btn lf-meteo-ambiance"></button>' +
      '</div>' +
      '<p class="lf-meteo-note">La météo réelle demande ta position une seule fois, ' +
      "l'envoie uniquement à Open-Meteo pour le relevé, et ne la stocke jamais. " +
      "Sans activation, seule l'heure de ton appareil compte.</p>";
    cible.appendChild(section);
    racine = section;
    section.querySelector('.lf-meteo-activer').addEventListener('click', function () { activerMeteoReelle(); });
    section.querySelector('.lf-meteo-arreter').addEventListener('click', arreterMeteoReelle);
    section.querySelector('.lf-meteo-actualiser').addEventListener('click', function () { refresh(); });
    section.querySelector('.lf-meteo-ambiance').addEventListener('click', function () {
      etat.ambiance = !etat.ambiance;
      ecrireAmbiance(etat.ambiance);
      etat.message = etat.ambiance ? "Effet d'ambiance activé." : "Effet d'ambiance désactivé.";
      rendre();
    });
    /* Réagir tout de suite à l'ouverture d'un jeu / du profil, sans
       attendre le minuteur : le voile ne doit jamais rester superposé. */
    if (typeof MutationObserver !== 'undefined' && !mount._obs) {
      mount._obs = new MutationObserver(function () { rendre(); });
      ['home', 'profil', 'player'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e) mount._obs.observe(e, { attributes: true, attributeFilter: ['hidden'] });
      });
    }
    if (minuteur) clearInterval(minuteur);
    /* Horloge à jour sans réseau : un rendu par 20 secondes suffit,
       et rien n'est annoncé vocalement à chaque minute. */
    minuteur = setInterval(function () { rendre(); }, 20000);
    rendre();
    return true;
  }

  function destroy() {
    if (mount._obs) { mount._obs.disconnect(); mount._obs = null; }
    if (minuteur) { clearInterval(minuteur); minuteur = null; }
    appliquerVoile('aucun');
    if (racine && racine.parentNode) racine.parentNode.removeChild(racine);
    racine = null;
  }

  var api = {
    mount: mount,
    refresh: refresh,
    get: get,
    destroy: destroy,
    /* Fonctions pures exposées pour les tests, sans effet de bord. */
    _pure: {
      infoCode: infoCode,
      phasePourMinutes: phasePourMinutes,
      gameplayPour: gameplayPour,
      urlOpenMeteo: urlOpenMeteo,
      normaliserReponse: normaliserReponse
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global && typeof global === 'object') global.LFMeteo = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
