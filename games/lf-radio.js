/*
 * LFRadio — Radio de l'empire, façon GTA, pour Street Racing / Légendes Fortuna.
 *
 * Usage :
 *   LFRadio.mount(document.getElementById('radio'));
 *   LFRadio.play('musiques');   // ou play(0), play('drill'), play('marcel')
 *   LFRadio.next();             // station suivante
 *   LFRadio.stop();             // arrêt propre
 *
 * Stations préenregistrées, aucune connexion à un service de musique :
 *   1. Empire FM — Tes musiques : music1 / music2 d'origine, jamais recompressées.
 *      Essaie d'abord le MP3 direct (games/music1.mp3, puis music1.mp3, puis le
 *      dossier de ce script) ; en repli, les morceaux music1-0.txt … music1-4.txt
 *      en base64, exactement comme street.html (concaténation, décodage, Blob
 *      audio/mpeg). Les octets décodés sont identiques au MP3 d'origine.
 *   2. Radio Marcel : jingle et annonce de Marcel validés après écoute
 *      (radio-marcel-annonce.txt, base64 décodé en Blob), puis infos de
 *      la ville en texte (aria-live), lues par VoiceOver.
 *      Crédits : annonce de Marcel, voix générée par IA.
 *   3. Station Drill de l'Empire : ses trois musiques drill générées avec
 *      Gemini, validées après écoute (drill1/drill2, audio extrait en copie
 *      de flux depuis ses vidéos, zéro recompression ; morceaux base64
 *      drill1-0.txt … en repli, octets identiques).
 *      Crédits : musiques générées par IA (Gemini), choisies par le souverain.
 *   Les échantillons proposés par Muse (drill, trap, réussite, ambiance)
 *   ont été écartés après écoute : pas intégrés.
 *
 * Règle : les musiques générées sont d'abord envoyées pour écoute et
 * validation ; elles ne sont intégrées qu'après verdict favorable.
 *
 * Zéro voix du téléphone, vrais boutons, état dit dans les étiquettes VoiceOver,
 * fond sombre premium. Aucun bouton radio, aucun interrupteur.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Stations                                                            */
  /* ------------------------------------------------------------------ */

  var STATIONS = [
    {
      id: 'musiques', name: 'Empire FM — Tes musiques', short: 'Empire FM',
      desc: 'Tes deux musiques d’origine, enchaînées, jamais recompressées.',
      note: 'Tes musiques d’origine, sans recompression. Première écoute : connexion requise pour télécharger ; ensuite, les morceaux déjà écoutés restent en cache hors-ligne.',
      tracks: [
        { title: 'Ta musique 1', file: 'music1.mp3', chunkPrefix: 'music1-', chunks: 5, mime: 'audio/mpeg' },
        { title: 'Ta musique 2', file: 'music2.mp3', chunkPrefix: 'music2-', chunks: 5, mime: 'audio/mpeg' }
      ]
    },
    {
      id: 'drill', name: 'Station Drill de l’Empire', short: 'Drill de l’Empire',
      desc: 'Tes trois musiques drill, enchaînées : la première, Cold Iron Grip, puis Midnight Perimeter.',
      note: 'Crédits : musiques générées par IA (Gemini), choisies et validées ' +
            'après écoute par le souverain. Audio extrait sans recompression.',
      tracks: [
        { title: 'Drill de l’Empire, premier morceau', file: 'drill1.m4a', chunkPrefix: 'drill1-', chunks: 6, mime: 'audio/mp4' },
        { title: 'Cold Iron Grip', file: 'drill2.m4a', chunkPrefix: 'drill2-', chunks: 6, mime: 'audio/mp4' },
        { title: 'Midnight Perimeter', file: 'drill3.m4a', chunkPrefix: 'drill3-', chunks: 5, mime: 'audio/mp4' }
      ]
    },
    {
      id: 'marcel', name: 'Radio Marcel', short: 'Radio Marcel',
      desc: 'Jingle et annonce de Marcel, puis infos de l’empire en texte lu par VoiceOver.',
      note: 'Crédits : annonce de Marcel, voix générée par IA. ' +
            'Infos fictives de l’empire, en texte lu par VoiceOver.'
    }
  ];

  var MARCEL_CLIP = 'radio-marcel-annonce.txt';

  /* Dossier de ce script, capturé au chargement : permet de retrouver les
     musiques même si la page qui monte la radio n'est pas dans games/. */
  var scriptDir = '';
  try {
    var cs = (typeof document !== 'undefined') && document.currentScript;
    if (cs && cs.src) scriptDir = cs.src.replace(/[^/]*$/, '');
  } catch (e) { scriptDir = ''; }

  /* Ordre d'essai des chemins relatifs : games/ d'abord (page à la racine),
     puis le dossier courant (page dans games/, comme street.html), puis le
     dossier de ce script. */
  function candidateBases() {
    var bases = ['games/', ''];
    if (scriptDir && bases.indexOf(scriptDir) === -1) bases.push(scriptDir);
    return bases;
  }

  function resolveStation(station) {
    if (station === undefined || station === null) return -1;
    if (typeof station === 'number' && isFinite(station)) {
      var n = Math.round(station);
      return (n >= 0 && n < STATIONS.length) ? n : -1;
    }
    var s = String(station).toLowerCase().trim();
    for (var i = 0; i < STATIONS.length; i++) {
      if (STATIONS[i].id === s) return i;
      if (STATIONS[i].name.toLowerCase().indexOf(s) !== -1 && s.length >= 3) return i;
    }
    return -1;
  }

  function nextStationIndex(current) {
    return (current + 1) % STATIONS.length;
  }
  function stationTracks(idx) { return STATIONS[idx].tracks || null; }
  function marcelIndex() {
    for (var i = 0; i < STATIONS.length; i++) if (STATIONS[i].id === 'marcel') return i;
    return -1;
  }

  /* ------------------------------------------------------------------ */
  /* Annonces Radio Marcel : sac mélangé, jamais deux fois la même,      */
  /* intervalles variables, morceaux combinatoires. Pas de boucle        */
  /* perceptible : les 28 gabarits passent tous avant de revenir, et    */
  /* les éléments variables changent à chaque passage.                   */
  /* ------------------------------------------------------------------ */

  var QUARTIERS = ['le port néon', 'les hauteurs de cristal', 'le tunnel arc-en-ciel',
    'la corniche de glace', 'le quartier des flammes', 'la rocade des rampes',
    'le centre-ville doré', 'les docks de minuit', 'la colline des antennes',
    'le marché aux jetons'];
  var CIRCUITS = ['le circuit des flammes', 'le circuit de glace', 'le tunnel multicolore',
    'la route des cristaux', 'le circuit du port', 'la grande rampe jaune',
    'le circuit des bifurcations'];
  var RIVAUX = ['un rival en voiture écarlate', 'une pilote au casque doré',
    'un chauffeur fantôme', 'le champion du tunnel', 'une rivale en bolide turquoise',
    'le roi de la corniche'];

  var ANNOUNCEMENTS = [
    'Radio Marcel, les infos de l’empire. Trafic fluide sur {quartier}, ' +
      'les cristaux brillent, roule comme un souverain.',
    'Ici Marcel. {rival} a été aperçu près de {quartier}. ' +
      'Si tu le croises, montre-lui qui règne sur cette ville.',
    'Météo de la nuit : ciel néon dégagé sur {quartier}, ' +
      'brise légère, visibilité parfaite pour chasser les cristaux.',
    'Flash info. La grande rampe de {circuit} est ouverte. ' +
      'Arc de cristaux signalé au sommet, parfois cinq, parfois quinze, parfois rien. Le ciel décide.',
    'Radio Marcel te rappelle : au casino FORTUNA, les jetons sont fictifs, ' +
      'gratuits chaque jour, et la caisse ne se vide jamais pour de vrai.',
    'Circulation : ralentissement léger sur {circuit}. ' +
      'Un convoi de voitures de collection traverse {quartier}. Klaxon interdit, classe exigée.',
    'Ici Marcel, en direct de {quartier}. ' +
      'Les enseignes néon viennent de changer de couleur. L’empire entier clignote pour toi, chef.',
    'Sport mécanique : {rival} prétend détenir le record de {circuit}. ' +
      'Record non homologué par l’empire, évidemment.',
    'Radio Marcel. Pense à jeter un œil à ta concession : ' +
      'une voiture qui tourne au centre de la roue attend peut-être son souverain.',
    'Info du port : les vedettes rentrent au ralenti, ' +
      'les reflets néon dansent sur l’eau noire de {quartier}. Belle nuit pour rouler.',
    'Ici Marcel. On signale des cristaux particulièrement généreux sur {circuit} ce soir. ' +
      'Premier arrivé, premier couronné.',
    'Rappel de l’empire : bifurquer, c’est choisir. ' +
      'À gauche la glace, à droite les flammes, devant la gloire.',
    'Radio Marcel, édition de nuit. {rival} aurait perdu une course ' +
      'et gagné un surnom. On ne dira pas lequel, par charité.',
    'Météo : fine pluie de lumière sur {quartier}, ' +
      'chaussée brillante, adhérence de velours. Le genre de nuit où les records tombent.',
    'Flash empire. Le tableau de bord du souverain annonce une ville en pleine forme : ' +
      'les pilotes roulent, le casino scintille, Marcel veille.',
    'Ici Marcel. Si tu entends un moteur au loin près de {quartier}, ' +
      'c’est peut-être ton prochain rival qui s’échauffe.',
    'Info pratique : la radio de l’empire ne demande aucun compte, ' +
      'aucun code. La première écoute télécharge les morceaux, ensuite ils restent en cache.',
    'Radio Marcel. Les tunnels de {circuit} sont en pleine forme : ' +
      'anneaux de lumière, écho de moteur, frissons garantis.',
    'Chronique de Marcel : un souverain ne freine pas par peur, ' +
      'il freine par stratégie. Nuance importante sur {circuit}.',
    'Ici Marcel, depuis le studio de {quartier}. ' +
      'Dédicace à tous les pilotes qui roulent les yeux fermés et les oreilles grandes ouvertes.',
    'Trafic : {rival} bloque légèrement la sortie de {circuit}. ' +
      'Il admire le paysage. On le comprend, mais on le dépasse.',
    'Radio Marcel. La nuit appartient à ceux qui connaissent chaque virage de {circuit} ' +
      'par cœur, au doigt et à l’oreille.',
    'Info casino : Marcel a encore perdu aux jetons fictifs. ' +
      'Il réclame une revanche, la caisse de l’empire rigole doucement.',
    'Météo des hauteurs : vent de cristal sur {quartier}, ' +
      'les antennes chantent, les voitures volent presque. Presque.',
    'Ici Marcel. On murmure qu’une nouvelle voiture dort dans la concession, ' +
      'quelque part entre deux parts de roue parfaitement égales.',
    'Flash info : les rampes de {circuit} sont sèches, ' +
      'les atterrissages seront jugés avec sévérité et admiration.',
    'Radio Marcel te souhaite une route droite, un moteur chaud ' +
      'et des cristaux plein les poches, direction {quartier}.',
    'Dernière info avant la musique : {rival} demande une revanche. ' +
      'L’empire répond : quand tu veux, où tu veux, sur {circuit}.'
  ];

  function fillTemplate(tpl, rnd) {
    return tpl
      .replace('{quartier}', QUARTIERS[Math.floor(rnd() * QUARTIERS.length)])
      .replace('{circuit}', CIRCUITS[Math.floor(rnd() * CIRCUITS.length)])
      .replace('{rival}', RIVAUX[Math.floor(rnd() * RIVAUX.length)]);
  }

  /* Sac mélangé : chaque gabarit sort une fois avant de pouvoir revenir,
     et le premier du nouveau sac n'est jamais le dernier du précédent. */
  function createAnnouncementBag(rnd) {
    rnd = rnd || Math.random;
    var bag = [];
    var lastIndex = -1;
    var lastText = '';
    function refill() {
      bag = ANNOUNCEMENTS.map(function (_, i) { return i; });
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
      }
      if (bag.length > 1 && bag[bag.length - 1] === lastIndex) {
        var t = bag[bag.length - 1]; bag[bag.length - 1] = bag[0]; bag[0] = t;
      }
    }
    return {
      next: function () {
        if (!bag.length) refill();
        var idx = bag.pop();
        lastIndex = idx;
        var text = fillTemplate(ANNOUNCEMENTS[idx], rnd);
        var guard = 0;
        while (text === lastText && guard++ < 8) {
          text = fillTemplate(ANNOUNCEMENTS[idx], rnd);
        }
        lastText = text;
        return text;
      },
      remaining: function () { return bag.length; }
    };
  }

  /* ------------------------------------------------------------------ */
  /* État                                                                */
  /* ------------------------------------------------------------------ */

  var state = {
    mounted: false,
    playing: false,
    station: 0,          /* dernière station choisie */
    trackByStation: {},  /* index du morceau, mémorisé par station */
    volume: 0.7,
    generation: 0        /* invalide les chargements en retard */
  };

  var ui = null;         /* références DOM après mount() */
  var audioEl = null;    /* élément audio unique pour les musiques */
  var trackCache = {};   /* track -> {url, mode: 'direct'|'chunks'} */
  var trackLoading = {}; /* track -> Promise */
  var fallbackTried = {};/* fichier -> true si le repli base64 a déjà servi */
  var changeListeners = [];

  var marcelAudioEl = null; /* jingle + annonce Marcel validés */
  var marcelClipCache = null;
  var marcelClipLoading = null;
  var pendingTimers = []; /* minuteurs des annonces Marcel */
  var marcelBag = createAnnouncementBag();

  /* ------------------------------------------------------------------ */
  /* Petits utilitaires                                                  */
  /* ------------------------------------------------------------------ */

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function setStatus(text) {
    if (ui && ui.status) ui.status.textContent = text;
  }

  var globalLive = null;
  function ensureGlobalLive() {
    if (globalLive || typeof document === 'undefined' || !document.body) return globalLive;
    globalLive = document.createElement('div');
    globalLive.setAttribute('role', 'status');
    globalLive.setAttribute('aria-live', 'polite');
    globalLive.setAttribute('aria-atomic', 'true');
    globalLive.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    document.body.appendChild(globalLive);
    return globalLive;
  }
  function setAnnouncement(text) {
    if (!ui || !ui.announcement) return;
    /* Vider puis réécrire : VoiceOver relit même un texte proche du précédent.
       La génération capturée évite qu'une annonce en retard réapparaisse
       après un changement de station ou un arrêt. */
    var gen = state.generation;
    ui.announcement.textContent = '';
    var el = ui.announcement;
    /* Panneau radio ferme (course, accueil) : le root est detache du DOM,
       VoiceOver n'entendrait rien. Relais par une zone live permanente. */
    var relay = (ui.root && ui.root.isConnected === false) ? ensureGlobalLive() : null;
    if (relay) relay.textContent = '';
    setTimeout(function () {
      if (gen !== state.generation) return;
      el.textContent = text;
      if (relay) relay.textContent = text;
    }, 60);
  }

  function volumePercent() { return Math.round(state.volume * 100); }

  /* ------------------------------------------------------------------ */
  /* Musiques d'origine : MP3 direct, sinon morceaux base64              */
  /* ------------------------------------------------------------------ */

  function fetchT(url,opts){ /* jamais d'attente infinie sur un chargement */
    if(typeof AbortController==='undefined')return fetch(url,opts);
    var c=new AbortController(),tm=setTimeout(function(){try{c.abort()}catch(e){}},20000);
    opts=opts||{};opts.signal=c.signal;
    return fetch(url,opts).then(function(r){clearTimeout(tm);return r},function(e){clearTimeout(tm);throw e});
  }
  function headOk(url) {
    return fetchT(url, { method: 'HEAD' }).then(function (r) {
      /* Certains hébergeurs refusent HEAD : on tente alors le direct,
         l'élément audio tranchera, avec repli base64 si ça échoue. */
      return r.ok || r.status === 405 || r.status === 501;
    }).catch(function () { return false; });
  }

  function tryDirect(def) {
    var bases = candidateBases();
    var i = 0;
    function step() {
      if (i >= bases.length) return Promise.resolve(null);
      var url = bases[i++] + def.file;
      return headOk(url).then(function (ok) {
        return ok ? url : step();
      });
    }
    return step();
  }

  function decodeBase64ToBlob(b64, mime) {
    var clean = b64.replace(/\s+/g, '');
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    var CHUNK = 65536;
    for (var off = 0; off < bin.length; off += CHUNK) {
      var end = Math.min(off + CHUNK, bin.length);
      for (var k = off; k < end; k++) bytes[k] = bin.charCodeAt(k);
    }
    /* Octets strictement inchangés : aucune recompression, aucun réencodage. */
    return new Blob([bytes], { type: mime || 'audio/mpeg' });
  }

  function tryChunks(def) {
    var bases = candidateBases();
    var i = 0;
    function attempt() {
      if (i >= bases.length) return Promise.reject(new Error('morceaux introuvables'));
      var base = bases[i++];
      var first = base + def.chunkPrefix + '0.txt';
      return fetchT(first).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (firstText) {
        var rest = [];
        for (var c = 1; c < def.chunks; c++) {
          rest.push(fetchT(base + def.chunkPrefix + c + '.txt')
            .then(function (r) {
              if (!r.ok) throw new Error('HTTP ' + r.status);
              return r.text();
            }));
        }
        return Promise.all(rest).then(function (parts) {
          return [firstText].concat(parts).join('');
        });
      }).then(function (b64) {
        return URL.createObjectURL(decodeBase64ToBlob(b64, def.mime));
      }).catch(function () {
        return attempt();
      });
    }
    return attempt();
  }

  /* Résout l'URL jouable d'une musique. forceChunks saute le MP3 direct
     (utilisé si le direct échoue à la lecture). Résultat mis en cache :
     un seul téléchargement par musique et par session. */
  function trackURL(def, forceChunks) {
    var key0 = def.file;
    if (!forceChunks && trackCache[key0]) return Promise.resolve(trackCache[key0]);
    if (forceChunks && trackCache[key0] && trackCache[key0].mode === 'chunks') return Promise.resolve(trackCache[key0]);
    var key = key0 + (forceChunks ? ':chunks' : ':auto');
    if (trackLoading[key]) return trackLoading[key];
    var p;
    if (forceChunks) {
      p = tryChunks(def).then(function (url) { trackCache[key0] = { url: url, mode: 'chunks' }; return trackCache[key0]; });
    } else {
      p = tryDirect(def).then(function (directUrl) {
        if (directUrl) { trackCache[key0] = { url: directUrl, mode: 'direct' }; return trackCache[key0]; }
        return tryChunks(def).then(function (url) { trackCache[key0] = { url: url, mode: 'chunks' }; return trackCache[key0]; });
      });
    }
    trackLoading[key] = p.then(function (v) { delete trackLoading[key]; return v; },
      function (err) { delete trackLoading[key]; throw err; });
    return trackLoading[key];
  }

  function ensureAudioEl() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.setAttribute('playsinline', '');
    audioEl.volume = state.volume;
    audioEl.addEventListener('ended', function () {
      var tracks = stationTracks(state.station);
      if (!state.playing || !tracks) return;
      var cur = state.trackByStation[state.station] || 0;
      state.trackByStation[state.station] = (cur + 1) % tracks.length;
      playMusic(state.generation);
    });
    audioEl.addEventListener('error', function () {
      var tracks = stationTracks(state.station);
      if (!state.playing || !tracks) return;
      var def = tracks[state.trackByStation[state.station] || 0];
      var cached = trackCache[def.file];
      if (cached && cached.mode === 'direct' && !fallbackTried[def.file]) {
        fallbackTried[def.file] = true;
        delete trackCache[def.file];
        setStatus('Le fichier direct ne répond pas, je passe par les morceaux d’origine, sans recompression.');
        playMusic(state.generation, true);
      } else {
        state.playing = false;
        setStatus('Impossible de charger ' + def.title.toLowerCase() + '. Vérifie la connexion, puis retouche la station.');
        updateUI(); notifyChange();
      }
    });
    return audioEl;
  }

  function playMusic(gen, forceChunks) {
    var stationIdx = state.station;
    var tracks = stationTracks(stationIdx);
    var def = tracks[state.trackByStation[stationIdx] || 0];
    setStatus('Chargement de ' + def.title.toLowerCase() + ', sans recompression…');
    return trackURL(def, !!forceChunks).then(function (res) {
      if (gen !== state.generation || !state.playing || state.station !== stationIdx) return false;
      var el = ensureAudioEl();
      var want = def.file + ':' + res.mode;
      if (el.dataset.lfTrack !== want) { el.src = res.url; el.dataset.lfTrack = want; }
      el.volume = state.volume;
      return el.play().then(function () {
        if (gen !== state.generation) return false;
        setStatus(STATIONS[stationIdx].name + ' : ' + def.title + ', en lecture.');
        updateUI(); notifyChange(); return true;
      }).catch(function () {
        if (gen !== state.generation) return false;
        state.playing = false;
        setStatus('Lecture bloquée par le navigateur : touche la station ' + STATIONS[stationIdx].short + ' pour lancer la musique.');
        updateUI(); notifyChange(); return false;
      });
    }).catch(function () {
      if (gen !== state.generation) return false;
      state.playing = false;
      setStatus('Impossible de charger ' + def.title.toLowerCase() + ', ni en direct ni en morceaux. Vérifie la connexion, puis réessaie.');
      updateUI(); notifyChange(); return false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Radio Marcel : jingle + annonce validés après écoute, puis texte.  */
  /* Ambiance néon : musiques proposées écartées, rien n'est joué.      */
  /* ------------------------------------------------------------------ */

  function marcelClipURL() {
    if (marcelClipCache) return Promise.resolve(marcelClipCache);
    if (marcelClipLoading) return marcelClipLoading;
    var bases = candidateBases();
    var i = 0;
    function attempt() {
      if (i >= bases.length) return Promise.reject(new Error('annonce introuvable'));
      return fetchT(bases[i++] + MARCEL_CLIP).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (b64) {
        marcelClipCache = URL.createObjectURL(decodeBase64ToBlob(b64));
        return marcelClipCache;
      }).catch(function () { return attempt(); });
    }
    marcelClipLoading = attempt().then(function (v) {
      marcelClipLoading = null;
      return v;
    }, function (err) {
      marcelClipLoading = null;
      throw err;
    });
    return marcelClipLoading;
  }

  function playMarcelClip(gen) {
    return marcelClipURL().then(function (url) {
      if (gen !== state.generation || !state.playing || state.station !== marcelIndex()) {
        return false;
      }
      if (!marcelAudioEl) {
        marcelAudioEl = new Audio();
        marcelAudioEl.preload = 'auto';
        marcelAudioEl.setAttribute('playsinline', '');
      }
      if (marcelAudioEl.dataset.lfClip !== 'marcel') {
        marcelAudioEl.src = url;
        marcelAudioEl.dataset.lfClip = 'marcel';
      }
      marcelAudioEl.volume = state.volume;
      try { marcelAudioEl.currentTime = 0; } catch (e) {}
      return marcelAudioEl.play().then(function () { return true; })
        .catch(function () { return false; });
    }).catch(function () { return false; });
  }

  function later(fn, ms) {
    var t = setTimeout(fn, ms);
    pendingTimers.push(t);
    return t;
  }

  function clearPendingTimers() {
    pendingTimers.forEach(function (t) { clearTimeout(t); });
    pendingTimers = [];
  }

  function startMarcel(gen) {
    setStatus(STATIONS[marcelIndex()].name + ' : jingle et annonce de Marcel, ' +
              'puis infos de l’empire en texte lu par VoiceOver.');
    var started = false;
    function announce() {
      if (gen !== state.generation || !state.playing || state.station !== marcelIndex()) return;
      setAnnouncement(marcelBag.next());
      /* Intervalle variable : aucune boucle perceptible. */
      later(announce, 21000 + Math.random() * 13000);
    }
    function first() {
      if (started) return;
      started = true;
      announce();
    }
    /* Le texte attend la fin de l'annonce audio pour ne pas parler
       par-dessus Marcel ; repli immédiat si le clip ne joue pas. */
    playMarcelClip(gen).then(function (ok) {
      if (gen !== state.generation || !state.playing || state.station !== marcelIndex()) return;
      if (ok && marcelAudioEl && !marcelAudioEl.ended) {
        marcelAudioEl.onended = first;
        later(first, 20000);
      } else {
        first();
      }
    });
    updateUI();
    return Promise.resolve(true);
  }

  /* ------------------------------------------------------------------ */
  /* Commandes publiques                                                 */
  /* ------------------------------------------------------------------ */

  function notifyChange() {
    var snapshot = api.current();
    changeListeners.slice().forEach(function (fn) { try { fn(snapshot); } catch (e) {} });
  }

  function silenceSources() {
    clearPendingTimers();
    if (audioEl) audioEl.pause();
    if (marcelAudioEl) { marcelAudioEl.onended = null; marcelAudioEl.pause(); }
  }

  function play(station) {
    var idx = resolveStation(station);
    if (idx === -1) {
      if (station === undefined || station === null) {
        idx = state.station;
      } else {
        setStatus('Station inconnue. Choisis Empire FM, Station Drill de l’Empire ou Radio Marcel.');
        return Promise.resolve(false);
      }
    }
    if (state.playing && idx === state.station) {
      setStatus(STATIONS[idx].name + ', déjà en lecture.');
      return Promise.resolve(true);
    }
    state.generation++;
    var gen = state.generation;
    silenceSources();
    state.suspended = false;
    state.station = idx;
    state.playing = true;
    if (ui && ui.announcement && idx !== marcelIndex()) ui.announcement.textContent = '';
    updateUI();
    notifyChange();
    if (stationTracks(idx)) return playMusic(gen, false);
    return startMarcel(gen);
  }

  function next() {
    return play(nextStationIndex(state.station));
  }

  function pause() {
    if (!state.playing || state.suspended) return false;
    state.suspended = true;
    state.generation++;
    silenceSources();
    return true;
  }
  function resume() {
    if (!state.suspended) return false;
    state.suspended = false;
    if (!state.playing) return false;
    state.generation++;
    var gen = state.generation;
    if (stationTracks(state.station)) playMusic(gen, false);
    else startMarcel(gen);
    return true;
  }
  function stop() {
    state.generation++;
    state.suspended = false;
    state.playing = false;
    silenceSources();
    setStatus('Radio éteinte. ' + STATIONS[state.station].name + ' reste la station choisie.');
    updateUI(); notifyChange();
    return Promise.resolve(true);
  }

  function setVolume(v) {
    state.volume = clamp01((typeof v === 'number'&&isFinite(v)) ? v : state.volume);
    if (audioEl) audioEl.volume = state.volume;
    if (marcelAudioEl) marcelAudioEl.volume = state.volume;
    updateUI();
    return state.volume;
  }

  /* ------------------------------------------------------------------ */
  /* Interface : sombre premium, vrais boutons, VoiceOver français       */
  /* ------------------------------------------------------------------ */

  var STYLE_ID = 'lf-radio-style';
  var CSS = [
    '.lf-radio{box-sizing:border-box;background:linear-gradient(160deg,#14101f,#0a0a12 60%,#101623);',
    'border:1px solid rgba(255,209,102,.35);border-radius:20px;padding:18px;',
    'color:#f5f1e6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;',
    'box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06);max-width:560px}',
    '.lf-radio *{box-sizing:border-box}',
    '.lf-radio-title{font-size:22px;font-weight:800;letter-spacing:.02em;margin:0 0 2px;',
    'background:linear-gradient(90deg,#ffd166,#ff7ad9,#6ee7ff);-webkit-background-clip:text;',
    'background-clip:text;color:transparent}',
    '.lf-radio-sub{margin:0 0 14px;color:#b9b3c9;font-size:14px}',
    '.lf-radio-status{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);',
    'border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.45;margin:0 0 10px}',
    '.lf-radio-announce{border-left:3px solid #ffd166;padding:2px 0 2px 10px;margin:0 0 12px;',
    'font-size:15px;line-height:1.5;color:#ffe9b8;min-height:0}',
    '.lf-radio-announce:empty{display:none}',
    '.lf-radio-stations{display:flex;flex-direction:column;gap:10px;margin:0 0 12px}',
    '.lf-radio-btn{appearance:none;-webkit-appearance:none;width:100%;text-align:left;cursor:pointer;',
    'background:linear-gradient(180deg,#221c33,#171224);color:#f5f1e6;',
    'border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:13px 14px;min-height:56px;',
    'font:inherit;transition:border-color .15s,background .15s}',
    '.lf-radio-btn:active{background:linear-gradient(180deg,#2d2444,#1d1730)}',
    '.lf-radio-btn:focus-visible{outline:3px solid #6ee7ff;outline-offset:2px}',
    '.lf-radio-btn .lf-radio-btn-name{display:block;font-size:17px;font-weight:700}',
    '.lf-radio-btn .lf-radio-btn-desc{display:block;font-size:13px;color:#b9b3c9;margin-top:2px;line-height:1.4}',
    '.lf-radio-btn.lf-radio-chosen{border-color:#ffd166;',
    'background:linear-gradient(180deg,#33270f,#241a08);box-shadow:0 0 0 1px #ffd166 inset}',
    '.lf-radio-row{display:flex;gap:10px;margin:0 0 10px}',
    '.lf-radio-row .lf-radio-btn{text-align:center;font-weight:700;font-size:16px}',
    '.lf-radio-vol{display:flex;align-items:center;gap:10px;margin:0 0 10px}',
    '.lf-radio-vol .lf-radio-btn{flex:1;text-align:center;font-weight:700;font-size:16px}',
    '.lf-radio-vol-value{min-width:64px;text-align:center;font-size:16px;font-weight:700;color:#ffd166}',
    '.lf-radio-note{margin:0;color:#9d97b3;font-size:13px;line-height:1.5}',
    '@media (prefers-reduced-motion:reduce){.lf-radio-btn{transition:none}}'
  ].join('');

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function makeButton(className, nameText, descText, onClick) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    var name = document.createElement('span');
    name.className = 'lf-radio-btn-name';
    name.textContent = nameText;
    btn.appendChild(name);
    if (descText) {
      var desc = document.createElement('span');
      desc.className = 'lf-radio-btn-desc';
      desc.textContent = descText;
      btn.appendChild(desc);
    }
    btn.addEventListener('click', onClick);
    return btn;
  }

  function updateUI() {
    if (!ui) return;
    ui.stationButtons.forEach(function (btn, i) {
      var st = STATIONS[i];
      var chosen = i === state.station;
      btn.classList.toggle('lf-radio-chosen', chosen);
      var label = st.name + '. ' + st.desc;
      if (chosen && state.playing) label += ' Station choisie, en lecture.';
      else if (chosen) label += ' Station choisie, radio éteinte. Touche pour écouter.';
      else label += ' Touche pour écouter.';
      btn.setAttribute('aria-label', label);
    });
    var nextStation = STATIONS[nextStationIndex(state.station)];
    ui.nextBtn.setAttribute('aria-label', 'Station suivante : ' + nextStation.name + '.');
    ui.stopBtn.setAttribute('aria-label', state.playing
      ? 'Éteindre la radio. Actuellement : ' + STATIONS[state.station].name + '.'
      : 'Radio déjà éteinte. Station choisie : ' + STATIONS[state.station].name + '.');
    ui.volValue.textContent = volumePercent() + ' %';
    ui.volDownBtn.setAttribute('aria-label',
      'Volume moins. Volume actuel : ' + volumePercent() + ' pour cent.');
    ui.volUpBtn.setAttribute('aria-label',
      'Volume plus. Volume actuel : ' + volumePercent() + ' pour cent.');
    ui.note.textContent = STATIONS[state.station].note;
  }

  function mount(el) {
    if (!el || typeof el.appendChild !== 'function') {
      throw new Error('LFRadio.mount : élément cible manquant.');
    }
    ensureStyle();
    if (ui && ui.root && ui.root.parentNode) {
      ui.root.parentNode.removeChild(ui.root);
    }

    var root = document.createElement('section');
    root.className = 'lf-radio';
    root.setAttribute('aria-label', 'Radio de l’empire');

    var title = document.createElement('h2');
    title.className = 'lf-radio-title';
    title.textContent = '📻 Radio de l’empire';
    root.appendChild(title);

    var sub = document.createElement('p');
    sub.className = 'lf-radio-sub';
    sub.textContent = 'Façon GTA : change de station en roulant, sans compte. Première écoute : connexion requise pour télécharger ; ensuite, cache hors-ligne pour les morceaux déjà écoutés.';
    root.appendChild(sub);

    var status = document.createElement('p');
    status.className = 'lf-radio-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.textContent = state.playing
      ? STATIONS[state.station].name + ', en lecture.'
      : 'Radio éteinte. Choisis une station.';
    root.appendChild(status);

    var announcement = document.createElement('p');
    announcement.className = 'lf-radio-announce';
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.setAttribute('aria-label', 'Annonce Radio Marcel');
    root.appendChild(announcement);

    var stationsBox = document.createElement('div');
    stationsBox.className = 'lf-radio-stations';
    var stationButtons = STATIONS.map(function (st, i) {
      var btn = makeButton('lf-radio-btn', st.name, st.desc, function () {
        play(i);
      });
      stationsBox.appendChild(btn);
      return btn;
    });
    root.appendChild(stationsBox);

    var row = document.createElement('div');
    row.className = 'lf-radio-row';
    var nextBtn = makeButton('lf-radio-btn', '⏭ Station suivante', '', function () {
      next();
    });
    var stopBtn = makeButton('lf-radio-btn', '⏹ Éteindre', '', function () {
      stop();
    });
    row.appendChild(nextBtn);
    row.appendChild(stopBtn);
    root.appendChild(row);

    var volRow = document.createElement('div');
    volRow.className = 'lf-radio-vol';
    var volDownBtn = makeButton('lf-radio-btn', '🔉 Volume −', '', function () {
      setVolume(state.volume - 0.1);
      setStatus('Volume : ' + volumePercent() + ' pour cent.');
    });
    var volValue = document.createElement('span');
    volValue.className = 'lf-radio-vol-value';
    volValue.setAttribute('aria-hidden', 'true');
    var volUpBtn = makeButton('lf-radio-btn', '🔊 Volume +', '', function () {
      setVolume(state.volume + 0.1);
      setStatus('Volume : ' + volumePercent() + ' pour cent.');
    });
    volRow.appendChild(volDownBtn);
    volRow.appendChild(volValue);
    volRow.appendChild(volUpBtn);
    root.appendChild(volRow);

    var note = document.createElement('p');
    note.className = 'lf-radio-note';
    root.appendChild(note);

    el.appendChild(root);
    ui = {
      root: root,
      status: status,
      announcement: announcement,
      stationButtons: stationButtons,
      nextBtn: nextBtn,
      stopBtn: stopBtn,
      volDownBtn: volDownBtn,
      volUpBtn: volUpBtn,
      volValue: volValue,
      note: note
    };
    state.mounted = true;
    updateUI();
    return api;
  }

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('beforeunload', function () {
      state.generation++;
      silenceSources();
    });
  }

  var api = {
    mount: mount,
    play: play,
    pause: pause,
    resume: resume,
    stop: stop,
    next: next,
    setVolume: setVolume,
    onChange: function (fn) { if (typeof fn === 'function') changeListeners.push(fn); return api; },
    stations: STATIONS.map(function (s) {
      return { id: s.id, name: s.name, desc: s.desc };
    }),
    current: function () {
      return {
        station: STATIONS[state.station].id,
        stationIndex: state.station,
        playing: state.playing,
        suspended: !!state.suspended,
        track: state.trackByStation[state.station] || 0,
        volume: state.volume
      };
    },
    /* Logique pure exposée pour le harnais de test, sans effet de bord. */
    _test: {
      resolveStation: resolveStation,
      nextStationIndex: nextStationIndex,
      createAnnouncementBag: createAnnouncementBag,
      announcementCount: ANNOUNCEMENTS.length,
      candidateBases: candidateBases,
      marcelClip: MARCEL_CLIP,
      pendingStationIds: [],
      tracks: STATIONS.reduce(function (acc, st) {
        return acc.concat((st.tracks || []).map(function (t) {
          return { station: st.id, title: t.title, file: t.file, chunkPrefix: t.chunkPrefix, chunks: t.chunks, mime: t.mime };
        }));
      }, [])
    }
  };

  if (typeof window !== 'undefined') window.LFRadio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
