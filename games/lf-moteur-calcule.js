/* lf-moteur-calcule.js — SYNTHÈSE CALCULÉE ÉTIQUETÉE, aucun échantillon.
   Gamme gardée : V24 V16 W16 (légendaire packs seulement) V12 V10 V8 V6 5/4/3 cylindres bicylindre flat-4 flat-6
   rotatif diesel atmosphérique. Aucun électrique, aucun turbo. */
(function(){
'use strict';
// lf-moteur-calcule.js — SYNTHÈSE CALCULÉE, aucun échantillon.
// Moteur sonore échantillon par échantillon : AudioWorklet, repli ScriptProcessor.
// Entrées : régime (rpm) et gaz (0 à 1), lissés en interne.
// Gamme : v24 v16 w16 v12 v10 v8 v6 i5 i4 i3 twin flat4 flat6 rotary diesel (atmosphérique).
// Options : cam origine|sport|course|drag, exhaust origine|sport|libre,
// limiter (rpm, 0 = celui du moteur).
// Rotatif : approximation calculée honnête, pas un enregistrement.

class EngineSynth {
  constructor({ sampleRate = 48000, cylinders = 'v8', cam = 'origine',
                exhaust = 'origine', limiter = 0, seed = 1234567 } = {}) {
    this.sr = sampleRate;
    this.camName = cam; this.exhaustName = exhaust; this.limiterRpm = limiter || 0; this.charge = 1; this.tone = 1; this.irreg = 1;
    this.rpm = 750; this.rpmTarget = 750;
    this.gas = 0; this.gasTarget = 0;
    this.phase = 0;               // 0..1 = 720° vilebrequin
    this.time = 0;
    this.voices = [];             // explosions en cours
    this._seed = seed >>> 0;
    this.setCylinders(cylinders);
    // Retards rebouclés : banc G, banc D, tube commun.
    this.bankDelay = [this._delay(2.9), this._delay(3.6)];
    this.tubeDelay = this._delay(12.7);
    // États filtres stéréo [G, D].
    this.muff = [[0, 0], [0, 0]];         // silencieux : 2 passe-bas en série
    this.res = [this._biquadState(), this._biquadState()];
    this.res2 = [this._biquadState(), this._biquadState()];
    this.dc = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    this._block = 0;
    this._updateResonances();
  }

  _rand() { // mulberry32, déterministe pour les tests
    this._seed = (this._seed + 0x6D2B79F5) >>> 0;
    let t = this._seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Tables embarquées (AudioWorklet sérialise la classe seule).
  _preset(kind) {
    const P = {
      v24:   { n: 24, step: 30,  idle: 900,  redline: 9200, amp: 0.42, tau: 0.58, cut: 1.5 },
      v16:   { n: 16, step: 45,  idle: 850,  redline: 8200, amp: 0.5,  tau: 0.65, cut: 1.4 },
      // W16 : uniquement voiture légendaire des packs (index 26).
      w16:   { n: 16, step: 45,  idle: 850,  redline: 8000, amp: 0.52, tau: 0.68, cut: 1.38 },
      v12:   { n: 12, step: 60,  idle: 800,  redline: 8500, amp: 0.62, tau: 0.8,  cut: 1.25 },
      v10:   { n: 10, step: 72,  idle: 850,  redline: 8300, amp: 0.68, tau: 0.85, cut: 1.15 },
      v8:    { n: 8,  step: 90,  idle: 750,  redline: 7600, amp: 1,    tau: 1,    cut: 1 },
      v6:    { n: 6,  step: 120, idle: 800,  redline: 7200, amp: 0.95, tau: 1,    cut: 1 },
      i5:    { n: 5,  step: 144, idle: 850,  redline: 7000, amp: 1,    tau: 1,    cut: 1 },
      i4:    { n: 4,  step: 180, idle: 900,  redline: 7200, amp: 1.05, tau: 1,    cut: 1 },
      i3:    { n: 3,  step: 240, idle: 950,  redline: 6800, amp: 1.1,  tau: 1.05, cut: 0.95 },
      twin:  { n: 2,  step: 0,   idle: 1100, redline: 6500, amp: 1.15, tau: 1.1,  cut: 0.9 },
      flat4: { n: 4,  step: 180, idle: 850,  redline: 7000, amp: 1.05, tau: 1.05, cut: 0.9, burble: 1 },
      flat6: { n: 6,  step: 120, idle: 800,  redline: 7800, amp: 0.9,  tau: 0.9,  cut: 1.1 },
      // Rotatif 2 rotors : impulsions rapprochées et douces, approximation calculée.
      rotary:{ n: 8,  step: 90,  idle: 1000, redline: 9000, amp: 0.5,  tau: 0.55, cut: 1.5, smooth: 1 },
      diesel:{ n: 6,  step: 120, idle: 700,  redline: 4800, amp: 1.1,  tau: 1.5,  cut: 0.55, knock: 1 },
    };
    return P[kind] || P.v8;
  }
  // Arbres à cames : durée/levée/croisement -> irrégularité, ralenti haché (lope),
  // souffle de croisement admission/échappement, force variable par explosion.
  _cam() {
    const C = {
      origine: { duration: 240, lift: 0.45, overlap: 20, irregular: 0.7, lope: 0,    spread: 0.05 },
      sport:   { duration: 264, lift: 0.55, overlap: 46, irregular: 2.4, lope: 0.34, spread: 0.20 },
      course:  { duration: 296, lift: 0.68, overlap: 84, irregular: 4.4, lope: 0.66, spread: 0.34 },
      drag:    { duration: 320, lift: 0.78, overlap: 110, irregular: 6.2, lope: 0.86, spread: 0.44 },
    };
    return C[this.camName] || C.origine;
  }
  _exhaust() {
    const E = {
      origine: { cut: 0.72, bankFb: -0.46, tubeFb: -0.32, gain: 0.86, res: 0.9 },
      sport:   { cut: 1.7,  bankFb: -0.66, tubeFb: -0.52, gain: 1.18, res: 1.3 },
      libre:   { cut: 3.1,  bankFb: -0.76, tubeFb: -0.62, gain: 1.42, res: 1.65 },
    };
    return E[this.exhaustName] || E.origine;
  }
  setCam(cam) { this.camName = cam; this.setCylinders(this.kind || 'v8'); }
  setExhaust(exhaust) { this.exhaustName = exhaust; }
  setLimiter(rpm) { this.limiterRpm = rpm || 0; }
  setConfig(cfg = {}) {
    if (cfg.cam) this.camName = cfg.cam;
    if (cfg.exhaust) this.exhaustName = cfg.exhaust;
    if ('limiter' in cfg) this.setLimiter(cfg.limiter);
    if (cfg.charge) this.charge = cfg.charge;
    if (cfg.tone) this.tone = cfg.tone;
    if (cfg.irreg) this.irreg = cfg.irreg;
    if (cfg.seed) this._seed = cfg.seed >>> 0;
    if (cfg.cylinders) this.setCylinders(cfg.cylinders);
    else if (cfg.cam) this.setCylinders(this.kind || 'v8');
  }

  _delay(ms) {
    const n = Math.max(1, Math.round(ms * this.sr / 1000));
    return { buf: new Float32Array(n), idx: 0, lp: 0 };
  }
  _biquadState() { return { x1: 0, x2: 0, y1: 0, y2: 0 }; }

  setCylinders(kind) {
    this.kind = kind;
    this.preset = this._preset(kind);
    const cam = this._cam();
    if (kind === 'twin') {
      this.cyl = [{ angle: 0, bank: 0 }, { angle: 315 / 720, bank: 1 }];
    } else if (kind === 'v8') { // tous les 90°, bancs G D D G D G G D
      const banks = [0, 1, 1, 0, 1, 0, 0, 1];
      this.cyl = banks.map((b, i) => ({ angle: (i * 90) / 720, bank: b }));
    } else if (kind === 'flat4') { // boxer : collecteurs inégaux, burble
      this.cyl = [0, 180, 360, 540].map((a, i) => ({ angle: a / 720, bank: i < 2 ? 0 : 1 }));
    } else if (this.preset.n > 0) {
      this.cyl = Array.from({ length: this.preset.n }, (_, i) => ({
        angle: (i * this.preset.step) / 720, bank: i % 2,
      }));
    } else this.cyl = [];
    // Irrégularité fixe par cylindre, amplifiée par l'arbre à cames.
    for (const c of this.cyl) {
      c.offset = (this._rand() * 2 - 1) * 0.003 * cam.irregular * (this.irreg||1);
      c.strength = (0.9 + this._rand() * 0.2) * (1 + (cam.lift - 0.45));
    }
    this.voices.length = 0;
  }

  set(rpm, gas) {
    this.rpmTarget = Math.max(0, Math.min(16000, rpm));
    const g = Math.max(0, Math.min(1, gas));
    this.gasTarget = g;
  }

  _updateResonances() {
    const peak = (freq, gainDb, q) => {
      const A = Math.pow(10, gainDb / 40), w = 2 * Math.PI * freq / this.sr;
      const alpha = Math.sin(w) / (2 * q), cw = Math.cos(w);
      const a0 = 1 + alpha / A;
      return {
        b0: (1 + alpha * A) / a0, b1: (-2 * cw) / a0, b2: (1 - alpha * A) / a0,
        a1: (-2 * cw) / a0, a2: (1 - alpha / A) / a0,
      };
    };
    this.resCoef = peak(95, 4, 2);    // caisse 95 Hz
    this.resCoef2 = peak(240, 3, 3);  // caisse 240 Hz
  }

  _biquad(coef, st, x) {
    const y = coef.b0 * x + coef.b1 * st.x1 + coef.b2 * st.x2 - coef.a1 * st.y1 - coef.a2 * st.y2;
    st.x2 = st.x1; st.x1 = x; st.y2 = st.y1; st.y1 = y;
    return y;
  }

  _comb(d, x, feedback, lpHz) {
    const read = d.buf[d.idx];
    const a = 1 - Math.exp(-2 * Math.PI * lpHz / this.sr); // passe-bas dans la boucle
    d.lp += a * (read - d.lp);
    const y = x + feedback * d.lp;
    d.buf[d.idx] = y;
    d.idx = (d.idx + 1) % d.buf.length;
    return y;
  }

  _explode(c) {
    const pr = this.preset, cam = this._cam();
    const tauMs = Math.max(1.6, Math.min(6.5, 11000 / Math.max(200, this.rpm))) * pr.tau;
    let amp = (0.3 + 0.7 * this.gas) * c.strength * pr.amp * (this.charge || 1)
      * (1 + (this._rand() * 2 - 1) * cam.spread);
    // Ralenti haché des gros arbres à cames : cycles faibles au hasard à bas régime.
    const idleK = Math.max(0, Math.min(1, (2200 - this.rpm) / 1400));
    if (cam.lope > 0) amp *= 1 - cam.lope * idleK * Math.pow(this._rand(), 1.6);
    if (pr.smooth) amp *= 0.92 + this._rand() * 0.16;
    // Rupteur propre au moteur (ou réglé) : explosions à 45 % par à-coups 40 ms / 90 ms.
    const redline = this.limiterRpm || pr.redline;
    if (this.rpm > redline && (this.time % 0.09) < 0.04) amp *= 0.45;
    // Pétarades : gaz relâché au-dessus de 3500, 2,5 % d'explosion beaucoup plus forte.
    if (this.gas < 0.08 && this.rpm > 3500 && this._rand() < 0.045) amp *= 2.6;
    this.voices.push({
      bank: c.bank, amp, age: 0,
      tau: tauMs * this.sr / 1000,
      attack: 0.18 * tauMs * this.sr / 1000,
      noiseTau: 0.7 * tauMs * this.sr / 1000, noiseAmp: pr.knock ? 1.7 : (0.55 + cam.overlap / 65) * (this.charge || 1),
      noiseLp: 0,
    });
  }

  // Remplit outL/outR (Float32Array de même longueur), échantillon par échantillon.
  process(outL, outR) {
    const sr = this.sr, n = outL.length;
    const aRpm = 1 - Math.exp(-1 / (0.045 * sr));   // lissage régime
    const aGas = 1 - Math.exp(-1 / (0.02 * sr));    // lissage gaz
    for (let i = 0; i < n; i++) {
      this.rpm += aRpm * (this.rpmTarget - this.rpm);
      this.gas += aGas * (this.gasTarget - this.gas);
      this.time += 1 / sr;

      // Phase cycle 720° : avance rpm/120/sampleRate.
      const prev = this.phase;
      this.phase += this.rpm / 120 / sr;
      if (this.phase >= 1) this.phase -= 1;
      for (const c of this.cyl) {
        let a = c.angle + c.offset;
        if (a < 0) a += 1; if (a >= 1) a -= 1;
        const crossed = prev < this.phase
          ? (a > prev && a <= this.phase)
          : (a > prev || a <= this.phase);
        if (crossed) this._explode(c);
      }

      // Explosions : différence de deux décroissances exponentielles + bruit filtré.
      let bankIn = [0, 0];
      for (let v = this.voices.length - 1; v >= 0; v--) {
        const vc = this.voices[v];
        const t = vc.age++;
        const env = Math.exp(-t / vc.tau) - Math.exp(-t / vc.attack);
        const noise = (this._rand() * 2 - 1);
        vc.noiseLp += 0.35 * (noise - vc.noiseLp);
        const nz = vc.noiseLp * Math.exp(-t / vc.noiseTau) * 0.9 * (vc.noiseAmp || 1);
        bankIn[vc.bank] += vc.amp * (env * 1.55 + nz);
        if (t > vc.tau * 9) this.voices.splice(v, 1);
      }

      // Échappement : retard rebouclé par banc, puis tube commun.
      const exh = this._exhaust();
      const b0 = this._comb(this.bankDelay[0], bankIn[0] * 0.5, exh.bankFb, 2600 * exh.cut);
      const b1 = this._comb(this.bankDelay[1], bankIn[1] * 0.5, exh.bankFb, 2600 * exh.cut);
      const mono = (b0 + b1) * 0.5;
      const tube = this._comb(this.tubeDelay, mono, exh.tubeFb, 1800 * exh.cut);
      let sig = [(b0 * 0.65 + tube * 0.55) * exh.gain, (b1 * 0.65 + tube * 0.55) * exh.gain];
      // Souffle de croisement des arbres à cames agressifs + admission.
      const camNow = this._cam();
      if (camNow.overlap > 30) {
        const hiss = (this._rand() * 2 - 1) * 0.012 * (camNow.overlap / 90)
          * (0.3 + this.gas) * Math.min(1, this.rpm / 4000);
        sig[0] += hiss; sig[1] += hiss * 0.9;
      }
      // Silencieux : deux passe-bas en série, coupure 1100 + 3200·gaz + 0,35·rpm.
      const cutoff = (1100 + 3200 * this.gas + 0.35 * this.rpm) * exh.cut * this.preset.cut * (this.tone||1);
      const aM = 1 - Math.exp(-2 * Math.PI * cutoff / sr);
      for (let ch = 0; ch < 2; ch++) {
        let x = sig[ch];
        this.muff[ch][0] += aM * (x - this.muff[ch][0]);
        this.muff[ch][1] += aM * (this.muff[ch][0] - this.muff[ch][1]);
        x = this.muff[ch][1];
        // Caisse : résonances 95 Hz et 240 Hz.
        x = this._biquad(this.resCoef, this.res[ch], x);
        x = this._biquad(this.resCoef2, this.res2[ch], x);
        // Anti-continu puis saturation douce.
        const dc = this.dc[ch];
        const y = x - dc.x + 0.995 * dc.y;
        dc.x = x; dc.y = y;
        const out = Math.tanh(1.5 * y) * 0.92;
        if (ch === 0) outL[i] = out; else outR[i] = out;
      }
    }
  }
}

// --- Branchement navigateur : AudioWorklet, repli ScriptProcessor ---
async function createEngineSound(ctx, cfg = {}) {
  const { cylinders = 'v8' } = cfg;
  const state = { rpm: 750, gas: 0, ...cfg, cylinders };
  if (ctx.audioWorklet) { try {
    const code = `
      const EngineSynth = ${EngineSynth.toString()};
      class EngineProcessor extends AudioWorkletProcessor {
        constructor() {
          super();
          this.synth = new EngineSynth({ sampleRate }); this.synth.setConfig({});
          this.port.onmessage = (e) => {
            const d = e.data;
            if (d.config) this.synth.setConfig(d.config);
            if (d.cam || d.exhaust || 'limiter' in d) this.synth.setConfig(d);
            if (d.cylinders) this.synth.setCylinders(d.cylinders);
            if (typeof d.rpm === 'number') this.synth.set(d.rpm, d.gas);
          };
        }
        process(inputs, outputs) {
          const out = outputs[0];
          this.synth.process(out[0], out[1] || out[0]);
          return true;
        }
      }
      registerProcessor('lf-moteur-calcule', EngineProcessor);`;
    if (!ctx.__lfMoteurCalculeModule) {
      const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
      ctx.__lfMoteurCalculeModule = ctx.audioWorklet.addModule(url)
        .finally(() => URL.revokeObjectURL(url));
    }
    /* Safari/headless : si le module ne répond pas, repli ScriptProcessor
       au lieu d'un silence éternel. */
    await Promise.race([ctx.__lfMoteurCalculeModule,
      new Promise((_, rej) => setTimeout(() => rej(new Error('worklet timeout')), 2500))]);
    const node = new AudioWorkletNode(ctx, 'lf-moteur-calcule', { outputChannelCount: [2] });
    node.port.postMessage(state);
    return {
      node,
      set(rpm, gas) { state.rpm = rpm; state.gas = gas; node.port.postMessage({ rpm, gas }); },
      setCylinders(c) { node.port.postMessage({ cylinders: c }); },
      setConfig(c) { node.port.postMessage({ config: c }); },
      dispose() { node.disconnect(); },
    };
    } catch (e) { ctx.__lfMoteurCalculeModule = null; /* repli ci-dessous */ }
  }
  // Repli ScriptProcessor (aussi si AudioWorklet/Blob refusé par Safari).
  const synth = new EngineSynth({ sampleRate: ctx.sampleRate, ...cfg, cylinders });
  const node = ctx.createScriptProcessor(1024, 0, 2);
  node.onaudioprocess = (e) => {
    synth.process(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1));
  };
  return {
    node,
    set(rpm, gas) { synth.set(rpm, gas); },
    setCylinders(c) { synth.setCylinders(c); },
    setConfig(c) { synth.setConfig(c); },
    dispose() { node.onaudioprocess = null; node.disconnect(); },
  };
}


// --- Branchement Légendes Fortuna : voitures, atelier, course ---
const CAR_ENGINES=['i4','v6','v8','v10','v12','v12',null,null,'v10','v12','v10',
 'i3','flat4','flat4','rotary','v6','v8','v8','v8','v12','v12',null,
 'diesel','v12','v8','i4','w16'];
const ENGINE_LABELS={v24:'V24',v16:'V16',w16:'W16',v12:'V12',v10:'V10',v8:'V8',v6:'V6',i5:'5 cylindres',
 i4:'4 cylindres',i3:'3 cylindres',twin:'Bicylindre',flat4:'Flat-4',
 flat6:'Flat-6',rotary:'Rotatif',diesel:'Diesel atmosphérique'};
const ENGINE_IDLE={v24:900,v16:850,w16:850,v12:800,v10:850,v8:750,v6:800,i5:850,i4:900,i3:950,
 twin:1100,flat4:850,flat6:800,rotary:1000,diesel:700};
const ENGINE_RED={v24:9200,v16:8200,w16:8000,v12:8500,v10:8300,v8:7600,v6:7200,i5:7000,i4:7200,i3:6800,
 twin:6500,flat4:7000,flat6:7800,rotary:9000,diesel:4800};
const CAR_DESCRIPTIONS=["4 cylindres vif et léger, ralenti net, fait pour apprendre et slalomer.", "V6 soyeux qui chante haut, équilibre vitesse et douceur au quotidien.", "V8 rauque et nerveux, morsure franche dès les bas régimes.", "V10 aigu façon aile, il hurle propre quand le régime grimpe.", "V12 profond et noble, poussée longue, caractère de grande GT.", "V12 solaire plus chaud, ralenti rond, souffle puissant en ligne droite.", "Électrique citadine silencieuse, départ instantané, parfaite en ville.", "Électrique familiale douce, sifflement léger, autonomie et confort.", "V10 de F1 clair et tranchant, rupteur haut, précision chirurgicale.", "V12 de F1 rougeoyant, montée violente, fait pour les records.", "V10 de F1 nocturne feutré, souffle sombre, vitesse sans bruit inutile.", "3 cylindres pétillant, petit caractère joueur, idéal drift léger.", "Flat-4 burble grave, bondissant, très vivant dans les virages.", "Flat-4 plus aigu et joueur, esprit turbo sans turbo, drift facile.", "Rotatif qui miaule haut, régime énorme, douceur de turbine.", "V6 musclé et plein, force tranquille, très stable à haute vitesse.", "V8 américain lourd, charge de bison, couple énorme au départ.", "V8 libre et sauvage, galop irrégulier, caractère muscle car.", "V8 Hemi tonnant, ralenti qui cogne, présence de dragster.", "V12 de comète, souffle d'hypercar, allonge interminable.", "V12 fantôme feutré, puissance discrète, vitesse de spectre.", "Électrique Nevera foudroyante, sifflement aigu, accélération éclair.", "Diesel atmosphérique coupleux, souffle grave, traction endurante.", "V12 Aventis chantant, montée lumineuse, hypercar de soleil.", "V8 d'endurance régulier, souffle propre, fait pour durer 24 heures.", "4 cylindres secret néon, ralenti fantôme, nerveux et mystérieux.", "W16 impérial unique des packs, souffle royal, la plus rapide de toutes."];
/* Signature unique par voiture : graine, ralenti, rupteur, timbre, irrégularité, gain. */
const CAR_SIGNATURES=[[1000003, -90, -350, 0.82, 0.7, 0.9], [1007922, -53, -237, 1.11, 0.87, 1.03], [1015841, -16, -124, 1.03, 1.04, 0.95], [1023760, 21, -11, 0.95, 1.21, 1.08], [1031679, 58, 102, 0.87, 0.77, 1.0], [1039598, -86, 215, 1.16, 0.94, 0.92], [1047517, -49, 328, 1.08, 1.11, 1.05], [1055436, -12, -260, 1.0, 1.28, 0.97], [1063355, 25, -147, 0.92, 0.84, 1.1], [1071274, 62, -34, 0.84, 1.01, 1.02], [1079193, -82, 79, 1.13, 1.18, 0.94], [1087112, -45, 192, 1.05, 0.74, 1.07], [1095031, -8, 305, 0.97, 0.91, 0.99], [1102950, 29, -283, 0.89, 1.08, 0.91], [1110869, 66, -170, 1.18, 1.25, 1.04], [1118788, -78, -57, 1.1, 0.81, 0.96], [1126707, -41, 56, 1.02, 0.98, 1.09], [1134626, -4, 169, 0.94, 1.15, 1.01], [1142545, 33, 282, 0.86, 0.71, 0.93], [1150464, 70, -306, 1.15, 0.88, 1.06], [1158383, -74, -193, 1.07, 1.05, 0.98], [1166302, -37, -80, 0.99, 1.22, 0.9], [1174221, 0, 33, 0.91, 0.78, 1.03], [1182140, 37, 146, 0.83, 0.95, 0.95], [1190059, 74, 259, 1.12, 1.12, 1.08], [1197978, -70, -329, 1.04, 1.29, 1.0], [1205897, -33, -216, 0.96, 0.85, 0.92]];
// i5/twin/flat6 : variantes atelier selon cylindres (voir configFor).
function configFor(car,parts){
  const p=parts||{};
  let kind=CAR_ENGINES[car]||'v8';
  if(kind==='flat4'&&(p.cylindres||0)>=2)kind='flat6';
  if(kind==='i4'&&(p.cylindres||0)>=2)kind='i5';
  if(kind==='i3'&&(p.cylindres||0)>=2)kind='twin';
  const cam=(p.cames||0)>=2?((p.cylindres||0)>=2?'drag':'course')
    :(p.cames||0)===1?'sport':'origine';
  const exhaust=['origine','sport','libre'][Math.max(0,Math.min(2,p.echappement||0))];
  const sg=CAR_SIGNATURES[car]||CAR_SIGNATURES[0];
  const limiter=(ENGINE_RED[kind]||7600)+sg[2]+[0,300,600][Math.max(0,Math.min(2,p.rupteur||0))];
  return{cylinders:kind,cam,exhaust,limiter,seed:sg[0],tone:sg[3],irreg:sg[4],signature:sg.join('|'),
    description:CAR_DESCRIPTIONS[car]||'',
    idle:(ENGINE_IDLE[kind]||800)+sg[1],label:!CAR_ENGINES[car]?'Électrique':(ENGINE_LABELS[kind]||kind),
    electric:!CAR_ENGINES[car],charge:[0.82,1.08,1.34][Math.max(0,Math.min(2,p.cylindres||0))],gain:[0.78,1.02,1.28][Math.max(0,Math.min(2,p.cylindres||0))]*sg[5]};
}
function configKind(kind,parts){
  const p=parts||{};
  const cam=(p.cames||0)>=2?((p.cylindres||0)>=2?'drag':'course')
    :(p.cames||0)===1?'sport':'origine';
  const exhaust=['origine','sport','libre'][Math.max(0,Math.min(2,p.echappement||0))];
  const limiter=(ENGINE_RED[kind]||7600)+[0,300,600][Math.max(0,Math.min(2,p.rupteur||0))];
  return{cylinders:kind,cam,exhaust,limiter,idle:ENGINE_IDLE[kind]||800,
    label:ENGINE_LABELS[kind]||kind,electric:false,
    charge:[0.82,1.08,1.34][Math.max(0,Math.min(2,p.cylindres||0))],
    gain:[0.78,1.02,1.28][Math.max(0,Math.min(2,p.cylindres||0))]};
}
let _inst=null,_ctx=null,_gain=null,_key='',_pending=null;
async function _ensure(ctx,cfg){
  if(_inst&&_ctx===ctx)return _inst;
  if(_pending&&_ctx===ctx)return _pending;
  _ctx=ctx;
  _pending=createEngineSound(ctx,cfg).then(inst=>{
    _inst=inst;_gain=ctx.createGain();_gain.gain.value=0;
    inst.node.connect(_gain);_gain.connect(ctx.destination);
    _pending=null;return inst;
  }).catch(e=>{_pending=null;throw e});
  return _pending;
}
function _apply(ctx,car,parts,rpm,gas,on,volume){
  return _applyCfg(ctx,configFor(car,parts),rpm,gas,on,volume);
}
function _applyCfg(ctx,cfg,rpm,gas,on,volume){
  if(ctx&&ctx.state==='suspended'&&ctx.resume)ctx.resume().catch(()=>{});
  if(cfg.electric||!on){stop();return cfg}
  const key=[cfg.cylinders,cfg.cam,cfg.exhaust,cfg.limiter,cfg.charge,cfg.seed,cfg.tone,cfg.irreg].join('|');
  _ensure(ctx,cfg).then(inst=>{
    if(key!==_key){_key=key;inst.setConfig(cfg)}
    inst.set(rpm,gas);
    if(_gain)_gain.gain.setTargetAtTime(
      Math.max(0,Math.min(1.8,volume==null?0.72:volume))*cfg.gain,ctx.currentTime,0.05);
  }).catch(()=>{});
  return cfg;
}
function drive(ctx,car,speed01,gas,on,volume,parts){
  const cfg=configFor(car,parts);
  if(cfg.electric||!on){stop();return cfg}
  const sp=Math.max(0,Math.min(1.12,speed01||0));
  const gear=Math.min(6,Math.floor(Math.min(0.999,sp)*7));
  const frac=Math.min(1,sp*7-gear);
  const load=gas>0.5?1:0.55;
  const rpm=cfg.idle+(cfg.limiter-cfg.idle)*(0.12+0.88*frac)*load
    +(sp<0.02?(gas>0.5?1400:0):0);
  return _apply(ctx,car,parts,Math.min(cfg.limiter+250,rpm),gas,on,volume);
}
function driveRpm(ctx,car,parts,rpm,gas,on,volume){
  return _apply(ctx,car,parts,rpm,gas,on,volume);
}
function driveKind(ctx,kind,parts,rpm,gas,on,volume){
  return _applyCfg(ctx,configKind(kind,parts),rpm,gas,on,volume);
}
function stop(){
  if(_inst)_inst.set(800,0);
  if(_gain&&_ctx)_gain.gain.setTargetAtTime(0,_ctx.currentTime,0.04);
}
function debug(){return{key:_key,ready:!!_inst,state:_ctx?_ctx.state:null,gain:_gain?_gain.gain.value:null,cars:CAR_ENGINES.slice()}}
window.LFMoteurCalcule={EngineSynth,createEngineSound,configFor,configKind,drive,driveRpm,driveKind,stop,debug,
  CAR_ENGINES,ENGINE_LABELS,CAR_DESCRIPTIONS,CAR_SIGNATURES};

})();
