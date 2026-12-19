/* ============================================================
   LÉGENDES FORTUNA — Univers partagé (lf-univers.js)
   Module défensif et autonome : état transversal entre les jeux
   (réputations, rivaux, choix, téléphone, événements, ville).
   - Aucune voix de synthèse, aucun bouton radio, aucune bascule :
     de vrais boutons, fond sombre premium, VoiceOver en français.
   - Ne bloque jamais un combat : petit bouton en coin, toast
     discret non bloquant, panneau ouvert uniquement au toucher.
   - API : window.LFUnivers { load, save, addPhone, choice, event, toast }
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'lf_univers_v1';
  var NAMES = {
    marcel: 'Marcel',
    lina: 'Lina',
    collectionneur: 'Le Collectionneur',
    police: 'La police',
    ville: 'La ville',
    karim: 'Karim'
  };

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
      if (isObj(src[k])) Object.keys(src[k]).forEach(function (i) { out[k][i] = src[k][i]; });
      if (isObj(keep[k])) Object.keys(keep[k]).forEach(function (i) { out[k][i] = keep[k][i]; });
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

  function load() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
    state = merge(raw, null);
    return state;
  }

  function save(next) {
    try {
      if (isObj(next)) state = merge(next, state);
      state.phone = state.phone.slice(-100);
      state.events = state.events.slice(-50);
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* stockage plein ou bloqué : le jeu continue sans planter */ }
    refreshBadge();
    return state;
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' +
      Math.floor(Math.random() * 1e6).toString(36);
  }

  function sanitizeChoices(list) {
    if (!Array.isArray(list)) return null;
    var out = [];
    list.forEach(function (c) {
      if (!isObj(c) || !c.value || !c.label) return;
      var replies = [];
      if (Array.isArray(c.replies)) {
        c.replies.forEach(function (r) {
          if (isObj(r) && r.from && r.text) replies.push({ from: String(r.from), text: String(r.text) });
        });
      } else if (c.replyFrom && c.replyText) {
        replies.push({ from: String(c.replyFrom), text: String(c.replyText) });
      }
      out.push({
        value: String(c.value),
        label: String(c.label),
        rep: isObj(c.rep) ? c.rep : {},
        replies: replies
      });
    });
    return out.length ? out : null;
  }

  /* addPhone(from, text, opts?) — opts: { id, choiceId, choices, silent }
     Dédupliqué par id : un même message transversal n'arrive qu'une fois. */
  function addPhone(from, text, opts) {
    opts = isObj(opts) ? opts : {};
    load();
    var id = opts.id ? String(opts.id) : uid('msg');
    var exists = state.phone.some(function (m) { return m && m.id === id; });
    if (exists || state.seen['phone:' + id]) return null;
    var msg = {
      id: id,
      from: String(from || 'ville'),
      text: String(text || ''),
      ts: Date.now(),
      read: false
    };
    if (opts.choiceId) msg.choiceId = String(opts.choiceId);
    var ch = sanitizeChoices(opts.choices);
    if (ch) msg.choices = ch;
    state.phone.push(msg);
    state.seen['phone:' + id] = 1;
    save();
    if (!opts.silent) toast('📱 Nouveau message de ' + (NAMES[msg.from] || msg.from) + '.');
    return msg;
  }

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
          state.rep[k] = (typeof state.rep[k] === 'number' ? state.rep[k] : 0) + d;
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
    var ev = { id: id, text: String(text || ''), ts: Date.now() };
    state.events.push(ev);
    save();
    if (!opts.silent) toast('🌆 ' + ev.text);
    return ev;
  }

  /* ---------- Interface : bouton coin + toast + panneau ---------- */

  var btn = null, badge = null, panel = null, toastEl = null, toastTimer = 0;
  var lastFocus = null, pendingToast = null;

  function unreadCount() {
    return state.phone.filter(function (m) { return m && !m.read; }).length;
  }

  function refreshBadge() {
    if (!btn) return;
    var n = unreadCount();
    if (badge) {
      badge.textContent = n > 0 ? String(n) : '';
      badge.style.display = n > 0 ? 'inline-block' : 'none';
    }
    btn.setAttribute('aria-label', n > 0
      ? 'Messages, ' + n + (n > 1 ? ' messages non lus' : ' message non lu') +
        '. Toucher pour ouvrir le téléphone de l’univers partagé.'
      : 'Messages. Aucun message non lu. Toucher pour ouvrir le téléphone de l’univers partagé.');
  }

  function toast(text) {
    if (!toastEl) { pendingToast = String(text || ''); return; }
    try {
      toastEl.textContent = String(text || '');
      toastEl.style.opacity = '1';
      toastEl.style.transform = 'translateY(0)';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.style.opacity = '0';
        toastEl.style.transform = 'translateY(-8px)';
      }, 6500);
    } catch (e) { /* discret par nature : jamais d'erreur visible */ }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtDate(ts) {
    try {
      return new Date(ts).toLocaleString('fr-FR', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }

  function repLine() {
    var parts = ['marcel', 'lina', 'collectionneur', 'police'].map(function (k) {
      var v = state.rep[k] || 0;
      return NAMES[k] + ' ' + (v > 0 ? '+' + v : String(v));
    });
    return parts.join(' · ');
  }

  function renderPanel(statusText) {
    if (!panel) return;
    load();
    var list = panel.querySelector('[data-lfu-list]');
    var rep = panel.querySelector('[data-lfu-rep]');
    var status = panel.querySelector('[data-lfu-status]');
    if (rep) {
      rep.textContent = 'Réputations — ' + repLine();
      rep.setAttribute('aria-label', 'Réputations dans l’univers partagé : ' + repLine() + '.');
    }
    if (status) status.textContent = statusText || '';
    if (!list) return;
    if (!state.phone.length) {
      list.innerHTML = '<p style="color:#b8ab8d;line-height:1.55;margin:8px 2px">' +
        'Aucun message pour le moment. Lina, Marcel, le Collectionneur et la police ' +
        'écriront ici au fil de tes parties, dans tous les jeux.</p>';
      return;
    }
    list.innerHTML = state.phone.slice().reverse().map(function (m) {
      var name = NAMES[m.from] || m.from;
      var html = '<article style="background:rgba(255,255,255,.045);border:1px solid rgba(216,178,92,.28);' +
        'border-radius:16px;padding:13px 15px;margin:0 0 11px;text-align:left">' +
        '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
        '<strong style="color:#f4dc9a;font-size:16px">' + esc(name) + '</strong>' +
        '<span style="color:#8d8168;font-size:12px">' + esc(fmtDate(m.ts)) +
        (m.read ? '' : ' · non lu') + '</span></div>' +
        '<p style="color:#f2ead8;line-height:1.55;margin:7px 0 0;font-size:15.5px">' +
        esc(m.text) + '</p>';
      if (m.choiceId && Array.isArray(m.choices)) {
        var done = state.choices[m.choiceId];
        html += '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">';
        m.choices.forEach(function (c) {
          var chosen = done === c.value;
          html += '<button type="button" data-lfu-choice="' + esc(m.id) + '" data-lfu-value="' +
            esc(c.value) + '"' + (done ? ' disabled' : '') +
            ' aria-label="' + esc(chosen
              ? 'Réponse choisie : ' + c.label
              : done ? 'Réponse non choisie : ' + c.label
                : 'Répondre : ' + c.label + '. Ce choix comptera dans tout l’univers.') + '"' +
            ' style="appearance:none;border:1px solid ' + (chosen ? '#d8b25c' : 'rgba(216,178,92,.45)') +
            ';background:' + (chosen ? 'rgba(216,178,92,.22)' : 'rgba(216,178,92,.08)') +
            ';color:#fff;border-radius:13px;padding:12px 14px;font-size:15.5px;font-weight:600;' +
            'text-align:left;cursor:pointer;opacity:' + (done && !chosen ? '.45' : '1') + '">' +
            (chosen ? '✓ ' : '') + esc(c.label) + '</button>';
        });
        html += '</div>';
        if (done) {
          html += '<p style="color:#b8ab8d;font-size:13px;margin:9px 0 0">Choix enregistré, ' +
            'il comptera dans les autres jeux.</p>';
        }
      }
      return html + '</article>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('[data-lfu-choice]'), function (b) {
      b.addEventListener('click', function () {
        answerChoice(b.getAttribute('data-lfu-choice'), b.getAttribute('data-lfu-value'));
      });
    });
  }

  function answerChoice(msgId, value) {
    load();
    var msg = null;
    state.phone.forEach(function (m) { if (m && m.id === msgId) msg = m; });
    if (!msg || !msg.choiceId || !Array.isArray(msg.choices)) return;
    if (state.choices[msg.choiceId] != null) { renderPanel(); return; }
    var opt = null;
    msg.choices.forEach(function (c) { if (c.value === value) opt = c; });
    if (!opt) return;
    choice(msg.choiceId, opt.value, opt.rep);
    (opt.replies || []).forEach(function (r, i) {
      addPhone(r.from, r.text, {
        id: 'reponse-' + msg.choiceId + '-' + opt.value + '-' + i,
        silent: true
      });
    });
    load();
    state.phone.forEach(function (m) { if (m) m.read = true; });
    save();
    renderPanel('Choix enregistré : ' + opt.label + '. ' +
      (opt.replies && opt.replies.length
        ? (NAMES[opt.replies[0].from] || opt.replies[0].from) + ' t’a déjà répondu, en haut de la liste.'
        : ''));
    toast('✓ Choix enregistré. Il comptera dans tout l’univers.');
    var status = panel && panel.querySelector('[data-lfu-status]');
    if (status) { try { status.focus(); } catch (e) {} }
  }

  function openPanel() {
    if (!panel) buildUI();
    if (!panel) return;
    lastFocus = document.activeElement;
    /* Lus dès l'ouverture : le badge retombe, les choix restent ouverts. */
    load();
    var changed = false;
    state.phone.forEach(function (m) { if (m && !m.read) { m.read = true; changed = true; } });
    if (changed) save();
    renderPanel();
    panel.style.display = 'flex';
    refreshBadge();
    var title = panel.querySelector('[data-lfu-title]');
    if (title) { try { title.focus(); } catch (e) {} }
  }

  function closePanel() {
    if (!panel) return;
    panel.style.display = 'none';
    refreshBadge();
    var target = (lastFocus && document.contains(lastFocus)) ? lastFocus : btn;
    if (target) { try { target.focus(); } catch (e) {} }
  }

  function buildUI() {
    if (btn || !document.body) return;
    var style = document.createElement('style');
    style.textContent =
      '#lfu-btn:focus-visible,#lfu-panel button:focus-visible{outline:3px solid #f4dc9a;outline-offset:2px}' +
      '#lfu-panel [data-lfu-status]:focus{outline:none}';
    document.head.appendChild(style);

    btn = document.createElement('button');
    btn.id = 'lfu-btn';
    btn.type = 'button';
    btn.innerHTML = '📱 Messages <span data-lfu-badge style="display:none;background:#c0392b;color:#fff;' +
      'border-radius:999px;padding:1px 7px;font-size:12px;font-weight:800;vertical-align:2px"></span>';
    btn.style.cssText =
      'position:fixed;top:calc(62px + env(safe-area-inset-top,0px));right:12px;z-index:30;' +
      'appearance:none;border:1px solid rgba(216,178,92,.55);border-radius:999px;' +
      'background:rgba(10,8,5,.88);color:#f4dc9a;padding:8px 13px;font-size:14px;font-weight:700;' +
      'box-shadow:0 6px 22px rgba(0,0,0,.55);cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)';
    badge = btn.querySelector('[data-lfu-badge]');
    btn.addEventListener('click', openPanel);
    document.body.appendChild(btn);

    toastEl = document.createElement('div');
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.style.cssText =
      'position:fixed;left:16px;right:16px;top:calc(112px + env(safe-area-inset-top,0px));z-index:31;' +
      'pointer-events:none;text-align:center;background:rgba(12,9,5,.92);color:#f2ead8;' +
      'border:1px solid rgba(216,178,92,.5);border-radius:15px;padding:11px 15px;font-size:15px;' +
      'line-height:1.45;box-shadow:0 10px 30px rgba(0,0,0,.6);opacity:0;transform:translateY(-8px);' +
      'transition:opacity .35s ease,transform .35s ease';
    document.body.appendChild(toastEl);

    panel = document.createElement('section');
    panel.id = 'lfu-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Téléphone de l’univers partagé, messages et choix');
    panel.style.cssText =
      'position:fixed;inset:0;z-index:40;display:none;align-items:flex-end;justify-content:center;' +
      'background:rgba(0,0,0,.55)';
    panel.innerHTML =
      '<div style="width:100%;max-width:560px;max-height:86vh;overflow-y:auto;' +
      'background:radial-gradient(ellipse at 50% 0%,#1b1409 0%,#0a0805 55%,#050403 100%);' +
      'border:1px solid rgba(216,178,92,.45);border-bottom:none;border-radius:24px 24px 0 0;' +
      'padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));box-shadow:0 -18px 50px rgba(0,0,0,.7)">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px">' +
      '<h2 data-lfu-title tabindex="-1" style="margin:0;color:#f4dc9a;font-size:21px">📱 Messages</h2>' +
      '<button type="button" data-lfu-close aria-label="Fermer les messages et revenir au jeu" ' +
      'style="appearance:none;border:1px solid rgba(216,178,92,.55);background:rgba(216,178,92,.1);' +
      'color:#fff;border-radius:999px;padding:9px 16px;font-size:15px;font-weight:700;cursor:pointer">Fermer</button></div>' +
      '<p data-lfu-rep style="color:#b8ab8d;font-size:13.5px;line-height:1.5;margin:10px 0 14px"></p>' +
      '<p data-lfu-status tabindex="-1" role="status" aria-live="polite" ' +
      'style="color:#f4dc9a;font-size:14.5px;line-height:1.5;margin:0 0 10px"></p>' +
      '<div data-lfu-list></div></div>';
    panel.querySelector('[data-lfu-close]').addEventListener('click', closePanel);
    panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && panel.style.display !== 'none') closePanel();
    });
    document.body.appendChild(panel);
    refreshBadge();
    if (pendingToast) { var t = pendingToast; pendingToast = null; toast(t); }
  }

  /* ---------- Événements transversaux (Anneau Noir) ---------- */

  function anneauLevel() {
    /* Lecture défensive de la progression : aucun couplage dur au jeu. */
    try {
      var s = JSON.parse(localStorage.getItem('anneau_save') || 'null');
      if (!isObj(s)) return 1;
      var lvl = Math.max(
        typeof s.chapitreMax === 'number' ? s.chapitreMax : 0,
        typeof s.chapitre === 'number' ? s.chapitre : 0,
        typeof s.chapitreTermine === 'number' ? s.chapitreTermine : 0,
        s.termine1 ? 2 : 0,
        s.termine ? 10 : 0
      );
      return Math.max(1, Math.min(10, lvl || 1));
    } catch (e) { return 1; }
  }

  function isAnneau() {
    try {
      return /anneau/i.test(location.pathname) ||
        /anneau noir/i.test(document.title || '') ||
        !!localStorage.getItem('anneau_save');
    } catch (e) { return false; }
  }

  function seedTransversal() {
    if (!isAnneau()) return 0;
    var lvl = anneauLevel();
    var added = 0;

    if (addPhone('lina',
      'Karim, c’est Lina. Je sais que tu ne lâcheras pas avant d’avoir retrouvé ' +
      'notre anneau. Promets-moi juste une chose : reviens-moi entier, d’accord ?',
      {
        id: 'lina-premier-message', silent: true, choiceId: 'lina-promesse',
        choices: [
          {
            value: 'promettre-prudence', label: '« Promis. Je reviendrai entier. »',
            rep: { lina: 1 },
            replies: [{ from: 'lina', text: 'Merci. Alors je te guiderai jusqu’au bout, ' +
              'et je retiendrai mon souffle quand il le faudra. On y va, ensemble.' }]
          },
          {
            value: 'foncer', label: '« Je fonce. Le Collectionneur va payer. »',
            rep: { lina: -1, collectionneur: 1 },
            replies: [{ from: 'lina', text: 'Karim… c’est exactement ce qui me fait peur. ' +
              'Je reste à tes côtés, mais ne me laisse pas veuve pour une bague.' }]
          }
        ]
      })) added++;

    if (lvl >= 2 && addPhone('marcel',
      'Karim, c’est Marcel, du casino FORTUNA. Un tricheur rôde à mes tables et ' +
      'Lina m’a dit que tu avais l’oreille plus fine que nous tous. Tu passes ' +
      'm’aider ce soir, ou tu restes près de Lina ? Je comprendrai, mais choisis.',
      {
        id: 'marcel-vs-lina', silent: true, choiceId: 'aider-marcel-ou-lina',
        choices: [
          {
            value: 'aider-marcel', label: 'Aider Marcel au casino ce soir',
            rep: { marcel: 2, lina: -1 },
            replies: [
              { from: 'marcel', text: 'Je savais que je pouvais compter sur toi, champion. ' +
                'Le casino te revaudra ça : ma porte et mes jetons te sont ouverts.' },
              { from: 'lina', text: 'Tu pars encore… D’accord. Mais rentre avant l’aube, ' +
                'et appelle-moi si ça tourne mal.' }
            ]
          },
          {
            value: 'rester-avec-lina', label: 'Rester avec Lina, Marcel se débrouillera',
            rep: { lina: 2, marcel: -1 },
            replies: [
              { from: 'lina', text: 'Tu restes… Merci, Karim. Ce soir, on respire. ' +
                'Demain, on repartira plus forts.' },
              { from: 'marcel', text: 'Compris, champion. La famille d’abord. ' +
                'Je réglerai mon tricheur tout seul, comme un grand.' }
            ]
          }
        ]
      })) added++;

    if (lvl >= 3 && addPhone('collectionneur',
      'Karim. Tu cherches un anneau, moi je collectionne les hommes qui ne ' +
      'reculent jamais. Rendez-vous seul, sans Lina, et je te dirai où il est. ' +
      'Ou préviens la police… et tu ne le reverras jamais.',
      {
        id: 'collectionneur-offre', silent: true, choiceId: 'collectionneur-ou-police',
        choices: [
          {
            value: 'accepter-rendez-vous', label: 'Accepter le rendez-vous, seul',
            rep: { collectionneur: 1, police: -1, lina: -1 },
            replies: [
              { from: 'collectionneur', text: 'Bien. Tu as du cran, Karim. ' +
                'Je t’enverrai le lieu. Viens seul, ou ne viens pas du tout.' },
              { from: 'lina', text: 'Seul ?! Karim, non… S’il te plaît, ' +
                'dis-moi au moins où tu vas.' }
            ]
          },
          {
            value: 'prevenir-police', label: 'Prévenir la police',
            rep: { police: 2, collectionneur: -2 },
            replies: [
              { from: 'police', text: 'Ici le commissariat. Merci pour le signalement, ' +
                'monsieur. On surveille le Collectionneur : votre aide compte, ' +
                'et on vous tiendra au courant.' },
              { from: 'collectionneur', text: 'La police, Karim ? Décevant. ' +
                'Tu viens de rendre notre partie beaucoup plus intéressante.' }
            ]
          }
        ]
      })) added++;

    return added;
  }

  /* Événement rare, seedé par jour : même résultat pour tout le monde
     ce jour-là, une seule fois, jamais deux jours de suite par hasard pur. */
  function dailyEvent() {
    var now = new Date();
    var day = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    load();
    if (state.seen['jour:' + day]) return 0;
    state.seen['jour:' + day] = 1;
    save();
    var h = 2166136261;
    for (var i = 0; i < day.length; i++) {
      h ^= day.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    var roll = ((h >>> 0) % 1000) / 1000;
    if (roll >= 0.18) return 0; /* rare : environ un jour sur cinq */
    var pool = [
      { from: 'marcel', text: 'Marcel : « Grosse nuit au casino FORTUNA, champion. ' +
        'Quelqu’un a prononcé ton nom à la table de blackjack. En bien, je crois. »' },
      { from: 'lina', text: 'Lina : « J’ai croisé une voisine qui parlait d’un ' +
        'collectionneur d’objets volés dans le quartier. Je te raconterai ce soir. »' },
      { from: 'police', text: 'La police patrouille près du bar Le Phare ce soir. ' +
        'Mieux vaut éviter le quartier, ou y aller en sachant qu’ils regardent.' },
      { from: 'ville', text: 'La ville murmure : un anneau noir aurait été aperçu ' +
        'chez un prêteur sur gages. Rumeur ou piège, personne ne sait.' }
    ];
    var pick = pool[(h >>> 0) % pool.length];
    var ev = event(pick.text, { id: 'jour-' + day, silent: true });
    if (!ev) return 0;
    addPhone(pick.from, pick.text, { id: 'jour-msg-' + day, silent: true });
    return 1;
  }

  function init() {
    try {
      load();
      var fresh = seedTransversal() + dailyEvent();
      buildUI();
      var n = unreadCount();
      if (n > 0) {
        toast('📱 ' + n + (n > 1 ? ' messages non lus' : ' message non lu') +
          (fresh ? ' dans l’univers partagé' : '') +
          '. Touche le bouton Messages quand tu veux, rien ne presse.');
      }
    } catch (e) { /* le module ne doit jamais casser le jeu hôte */ }
  }

  /* Différé : jamais par-dessus un combat de façon bloquante.
     On attend que la page soit visible, puis un petit délai. */
  function scheduleInit() {
    var start = function () { setTimeout(init, 1400); };
    if (document.hidden) {
      var onVis = function () {
        if (!document.hidden) {
          document.removeEventListener('visibilitychange', onVis);
          start();
        }
      };
      document.addEventListener('visibilitychange', onVis);
    } else {
      start();
    }
  }

  window.LFUnivers = {
    load: load,
    save: save,
    addPhone: addPhone,
    choice: choice,
    event: event,
    toast: toast
  };

  try {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scheduleInit);
    } else {
      scheduleInit();
    }
  } catch (e) { /* silencieux */ }
})();
