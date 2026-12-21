/* LÉGENDES FORTUNA — Univers partagé (lf-univers.js)
   État transversal entre les jeux : réputations, rivaux, choix,
   événements. Aucune interface, aucun message : le téléphone a été
   retiré le 2026-12-20 (décor sans gameplay). L'ancien tableau
   state.phone est préservé tel quel dans la sauvegarde, jamais affiché.
   API : window.LFUnivers { load, save, choice, event }
   addPhone/toast restent en no-op pour compatibilité des anciens appels. */
(function () {
  'use strict';

  var KEY = 'lf_univers_v1';

  function defaults() {
    return {
      v: 1,
      rep: { marcel: 0, lina: 0, collectionneur: 0, police: 0 },
      rivals: {},
      choices: {},
      flags: {},
      phone: [],
      events: [],
      ville: {},
      seen: {}
    };
  }

  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }

  /* Fusion sans écraser : les valeurs déjà enregistrées gagnent toujours,
     les clés manquantes prennent les valeurs par défaut.
     TOUTES les clés inconnues déjà présentes (avatar, secrets, saisons
     et toute clé future écrite par un autre module) sont préservées,
     en plus des clés connues validées ci-dessous. */
  function setOwn(obj, key, value) {
    /* defineProperty : même « __proto__ » reste une donnée, sans pollution. */
    try {
      Object.defineProperty(obj, key, {
        value: value, enumerable: true, writable: true, configurable: true
      });
    } catch (e) { /* clé non inscriptible : ignorée sans planter */ }
  }

  function merge(base, extra) {
    var out = defaults();
    var src = isObj(extra) ? extra : {};
    var keep = isObj(base) ? base : {};
    /* Clés inconnues d'abord : extra (ancien état) puis base (état
       prioritaire : sauvegarde lue ou nouvel état explicite) qui gagne
       en cas de conflit. Les clés connues sont ensuite revalidées. */
    [src, keep].forEach(function (from) {
      Object.keys(from).forEach(function (k) { setOwn(out, k, from[k]); });
    });
    ['rivals', 'choices', 'flags', 'ville', 'seen'].forEach(function (k) {
      out[k] = {};
      if (isObj(src[k])) Object.keys(src[k]).forEach(function (i) { setOwn(out[k], i, src[k][i]); });
      if (isObj(keep[k])) Object.keys(keep[k]).forEach(function (i) { setOwn(out[k], i, keep[k][i]); });
    });
    out.rep = { marcel: 0, lina: 0, collectionneur: 0, police: 0 };
    [src.rep, keep.rep].forEach(function (r) {
      if (!isObj(r)) return;
      Object.keys(r).forEach(function (k) {
        if (typeof r[k] === 'number' && isFinite(r[k])) out.rep[k] = r[k];
      });
    });
    out.phone = Array.isArray(keep.phone) ? keep.phone.slice()
      : (Array.isArray(src.phone) ? src.phone.slice() : []);
    out.events = Array.isArray(keep.events) ? keep.events.slice()
      : (Array.isArray(src.events) ? src.events.slice() : []);
    out.v = 1;
    return out;
  }

  var state = defaults();

  var illisible = false;
  function load() {
    var raw = null, brut = null;
    try { brut = localStorage.getItem(KEY); raw = JSON.parse(brut || 'null'); } catch (e) { raw = null; }
    illisible = !!(brut && !isObj(raw));
    state = merge(raw, null);
    return state;
  }

  function save(next) {
    if (illisible) return state; /* illisible : préserver, ne pas écraser */
    try {
      if (isObj(next)) state = merge(next, state);
      state.phone = state.phone.slice(-100);
      state.events = state.events.slice(-50);
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* stockage plein ou bloqué : le jeu continue sans planter */ }
    return state;
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' +
      Math.floor(Math.random() * 1e6).toString(36);
  }

  function addPhone() { return null; }
  function toast() {}

  /* choice(id, value, repDelta?) — un choix enregistré ne se rejoue pas :
     la réputation n'est appliquée qu'une seule fois. */
  function choice(id, value, repDelta) {
    load();
    id = String(id);
    if (state.choices[id] != null) return state.choices[id];
    state.choices[id] = String(value);
    if (isObj(repDelta)) {
      Object.keys(repDelta).forEach(function (k) {
        var d = repDelta[k];
        if (typeof d === 'number' && isFinite(d)) {
          var nv = (typeof state.rep[k] === 'number' ? state.rep[k] : 0) + d;
          state.rep[k] = Math.max(-10, Math.min(10, nv));
        }
      });
    }
    save();
    return state.choices[id];
  }

  function event(text, opts) {
    opts = isObj(opts) ? opts : {};
    load();
    var id = opts.id ? String(opts.id) : uid('evt');
    if (state.events.some(function (e) { return e && e.id === id; })) return null;
    var ev = { id: id, text: String(text || '').slice(0, 300), ts: Date.now() };
    state.events.push(ev);
    save();
    return ev;
  }

  window.LFUnivers = {
    load: load,
    save: save,
    addPhone: addPhone,
    choice: choice,
    event: event,
    toast: toast
  };
})();
