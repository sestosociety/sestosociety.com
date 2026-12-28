'use strict';
// La toune sestodélique : un orchestre généré en direct, jamais deux fois pareil.
// Ré mixolydien, quatre mesures en boucle (ré, ré, do, sol) : bourdon, corde pincée façon
// sitar, basse-prout, bongos, chœur, pis de temps en temps le micro-ondes.
// Chaque son est enregistré d'avance, une seule fois. Après, la toune fait juste peser sur « play » :
// un téléphone fatigué suit, pis la page peut figer deux secondes sans que ça s'entende.
// Pour vérifier que ça troue pas : Toune.trous, dans la console (Chrome). Ça doit rester à zéro.
const PAS = 60 / 92 / 4;                               // une double croche, à 92 à la minute
const hz = n => 440 * 2 ** ((n - 69) / 12);            // numéro de note MIDI vers fréquence
const GAMME = [50, 54, 55, 57, 60, 62, 66, 67, 69, 72, 74, 78, 79, 81, 84];   // ré fa# sol la do, sur trois octaves

function outils(ctx) {
  const gain = (v, vers) => { const g = ctx.createGain(); g.gain.value = v; if (vers) g.connect(vers); return g; };
  const filtre = (type, f, q, vers) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(vers); return x; };
  function osc(t, type, f, vers, duree, volume, dest, attaque = .004) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (vers !== f) o.frequency.exponentialRampToValueAtTime(vers, t + duree * .7);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + attaque);
    g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + duree + .02);
  }
  return { gain, filtre, osc };
}

// L'empreinte d'une grande pièce vide : un bruit qui s'éteint. Calculée une fois par vitesse de son.
const empreintes = {};
function empreinte(sr) {
  if (empreintes[sr]) return empreintes[sr];
  const n = Math.floor(sr * 1.8), b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: sr }), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const r = 1 - i / n; d[i] = (Math.random() * 2 - 1) * r * r * r; }
  return empreintes[sr] = b;
}
// Un compresseur, un écho à bande pis la grande pièce. La pièce est en mono, élargie par un petit retard : quatre fois moins de calcul.
function ambiance(ctx, sortie) {
  const { gain, filtre } = outils(ctx);
  const compresseur = ctx.createDynamicsCompressor();
  compresseur.threshold.value = -16; compresseur.ratio.value = 5;
  compresseur.connect(sortie);
  const bus = gain(.85, compresseur);
  // écho : trois doubles croches de retard, qui flotte un peu
  const delai = ctx.createDelay(1.5), retour = gain(.46), sombre = filtre('lowpass', 2100, .5, retour);
  delai.delayTime.value = PAS * 3;
  delai.connect(sombre); retour.connect(delai); delai.connect(gain(.55, bus));
  const echo = gain(1, delai), flotte = ctx.createOscillator();
  flotte.frequency.value = .27; flotte.connect(gain(.0028, delai.delayTime)); flotte.start();
  const piece = ctx.createConvolver();
  piece.channelCount = 1; piece.channelCountMode = 'explicit'; piece.buffer = empreinte(ctx.sampleRate);
  const large = ctx.createChannelMerger(2), retard = ctx.createDelay(.05);
  retard.delayTime.value = .013;
  piece.connect(large, 0, 0); piece.connect(retard); retard.connect(large, 0, 1);
  large.connect(gain(.23, bus));
  return { bus, echo, piece };
}

// ── Les sons, enregistrés d'avance ───────────────────────────
const ACCORDS = [[62, 66, 69], [60, 64, 67], [59, 62, 67]], NOTES_BASSE = [36, 38, 43, 45, 46, 48, 50, 53, 55];
function instruments(ctx) {
  const { gain, filtre, osc } = outils(ctx), sortie = ctx.destination;
  const bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), db = bruit.getChannelData(0);
  for (let i = 0; i < db.length; i++) db[i] = Math.random() * 2 - 1;
  function souffler(t, type, f, q, duree, volume) {
    const s = ctx.createBufferSource(), g = gain(0, sortie), x = filtre(type, f, q, g);
    s.buffer = bruit;
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    s.connect(x);
    s.start(t, Math.random() * .8, duree + .02);
  }
  function basse(note, t, duree, prout) {
    const g = gain(0, sortie), x = filtre('lowpass', 200, prout ? 2 : 7, g), o = ctx.createOscillator(), o2 = ctx.createOscillator();
    o.type = 'sawtooth'; o2.type = 'square';
    for (const [k, f] of [[o, hz(note)], [o2, hz(note) * 1.004]]) {
      k.frequency.setValueAtTime(f, t);
      if (prout) k.frequency.exponentialRampToValueAtTime(f * .55, t + duree);
      k.connect(x); k.start(t); k.stop(t + duree + .05);
    }
    const l = ctx.createOscillator(), lg = gain(prout ? hz(note) * .4 : hz(note) * .025);
    l.type = 'square'; l.frequency.value = prout ? 27 : 13;
    l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + duree + .05);
    x.frequency.setValueAtTime(170, t);
    x.frequency.linearRampToValueAtTime(prout ? 520 : 620, t + .05);
    x.frequency.exponentialRampToValueAtTime(150, t + duree);
    g.gain.setValueAtTime(.0001, t);
    const v = prout ? .15 : .085;
    g.gain.linearRampToValueAtTime(v, t + .012);
    g.gain.setValueAtTime(v, t + duree * .7);
    g.gain.linearRampToValueAtTime(.0001, t + duree);
  }
  function choeur(notes, t, duree) {
    const g = gain(0, sortie), a = filtre('bandpass', 720, 5, g), b = filtre('bandpass', 1180, 7, g);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(.95, t + duree * .35);
    g.gain.linearRampToValueAtTime(.0001, t + duree * 1.15);
    for (const n of notes) for (const d of [-9, 8]) {
      const o = ctx.createOscillator(), v = ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = d;
      v.frequency.value = 4.6 + Math.random(); v.connect(gain(9, o.detune)); v.start(t); v.stop(t + duree * 1.2);
      const og = gain(.16); o.connect(og); og.connect(a); og.connect(b); o.start(t); o.stop(t + duree * 1.2);
    }
  }
  // « Sesto », dit par personne : un bourdonnement qui passe par trois résonances (la bouche), pis du bruit pour les s
  const E = [570, 1780, 2560], O = [430, 820, 2450];
  function dire(quoi, t, note, vers = note, longue = .3) {
    const sort = gain(1.5, sortie), corde = ctx.createOscillator(), glotte = gain(0), nez = [[1, 8], [.62, 11], [.3, 12]].map(([v, q], i) => filtre('bandpass', E[i], q, gain(v, sort)));
    corde.type = 'sawtooth'; corde.connect(glotte); nez.forEach(f => glotte.connect(f));
    const siffle = (a, b) => {
      const s = ctx.createBufferSource(), g = gain(0, sort);
      s.buffer = bruit; s.connect(filtre('highpass', 4300, .6, filtre('bandpass', 6400, .7, g)));
      g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(.34, t + (a + b) / 2); g.gain.linearRampToValueAtTime(0, t + b);
      s.start(t + a, Math.random() * .5, b - a);
    };
    const claquer = a => { const s = ctx.createBufferSource(), g = gain(0, sort); s.buffer = bruit; s.connect(filtre('highpass', 2600, .7, g)); g.gain.setValueAtTime(.42, t + a); g.gain.exponentialRampToValueAtTime(.001, t + a + .03); s.start(t + a, Math.random() * .5, .04); };
    const voyelle = (a, b, formants, f0, f1) => {
      nez.forEach((f, i) => { f.frequency.setValueAtTime(f.frequency.value === formants[i] ? formants[i] : formants[i] * 1.08, t + a); f.frequency.linearRampToValueAtTime(formants[i], t + a + .05); });
      corde.frequency.setValueAtTime(hz(f0), t + a); corde.frequency.setValueAtTime(hz(f0), t + a + (b - a) * .25); corde.frequency.exponentialRampToValueAtTime(hz(f1), t + b);
      glotte.gain.setValueAtTime(0, t + a); glotte.gain.linearRampToValueAtTime(1, t + a + .018); glotte.gain.setValueAtTime(1, t + Math.max(a + .02, b - .07)); glotte.gain.linearRampToValueAtTime(0, t + b);
    };
    let fin;
    if (quoi === 'sesto') { siffle(0, .12); voyelle(.1, .245, E, note + 1, note + 1); siffle(.22, .345); claquer(.385); voyelle(.396, fin = .396 + longue, O, note, vers); }
    else if (quoi === 'ses') { siffle(0, .09); voyelle(.07, fin = .07 + longue, E, note, vers); siffle(fin - .05, fin + .06); }
    else { claquer(0); voyelle(.012, fin = .012 + longue, O, note, vers); }
    const v = ctx.createOscillator(), vg = gain(0); v.frequency.value = 5.3; v.connect(vg); vg.connect(corde.detune);
    if (longue > .6) { vg.gain.setValueAtTime(0, t + .6); vg.gain.linearRampToValueAtTime(26, t + 1); }
    for (const o of [corde, v]) { o.start(t); o.stop(t + fin + .05); }
  }
  return { osc: (...a) => osc(...a, sortie), souffler, basse, choeur, dire };
}
// Les façons de dire « sesto » : note de départ, note d'arrivée, longueur du « o »
const TONS = { '.': [50, 45, .28], '?': [49, 60, .34], '!': [59, 52, .4], '...': [47, 38, .75], ':': [55, 56, .15] };
const NOTES_CHANT = [43, 50, 57, 64], NOTES_SYLLABE = [57, 64, 71, 78];
const plusPres = (liste, n) => liste.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a);
// Corde pincée (Karplus-Strong), saturée un peu pour que ça frise comme un sitar
function corde(note, sr) {
  const p = sr / hz(note), N = Math.floor(p - .5), f = p - .5 - N, L = Math.floor(sr * 2.3), h = (.9965 - (note - 50) * .00006) * .5;
  const y = new Float32Array(L + 2);                   // deux zéros d'élan au début
  let a = 0, max = .001;
  for (let i = 0; i <= N; i++) { a = a * .45 + (Math.random() * 2 - 1) * .55; y[i + 2] = a * Math.sin(Math.PI * i / N); }
  for (let i = N + 3; i < L + 2; i++) y[i] = h * ((1 - f) * y[i - N] + y[i - N - 1] + f * y[i - N - 2]);
  for (let i = 0; i < L + 2; i++) { y[i] = Math.tanh(y[i] * 3.4 + 1.98 * y[i] * y[i]); max = Math.max(max, Math.abs(y[i])); }
  const queue = sr * .25;
  for (let i = 0; i < L + 2; i++) y[i] *= Math.min(1, (L + 2 - i) / queue) / max;
  return y;
}
const enTampon = (y, sr) => { const b = new AudioBuffer({ length: y.length, numberOfChannels: 1, sampleRate: sr }); b.copyToChannel(y, 0); return b; };
// Remplit `sons` au fur et à mesure. Les instruments se calculent hors de la page, les cordes une à la fois.
async function enregistrer(sons, sr = VITESSE_SON) {
  const tirer = async fiches => {
    const o = new OfflineAudioContext(1, Math.ceil(fiches.reduce((s, f) => s + f[1], 0) * sr), sr), k = instruments(o);
    let t = 0;
    const debuts = fiches.map(([, duree, ecrire]) => { const d = t; ecrire(k, d); t += duree; return d; });
    const r = (await o.startRendering()).getChannelData(0);
    fiches.forEach(([nom, duree], i) => { const d = Math.floor(debuts[i] * sr); sons[nom] = enTampon(r.slice(d, d + Math.floor(duree * sr)), sr); });
  };
  await tirer([
    ['gros', .27, (k, t) => k.osc(t, 'sine', 125, 44, .24, .6)],
    ['claque', .16, (k, t) => { k.souffler(t, 'bandpass', 1900, .8, .13, .2); k.osc(t, 'triangle', 330, 215, .1, .12); }],
    ['cymbale', .1, (k, t) => k.souffler(t, 'highpass', 7200, .7, .07, .05)],
    ['bongo0', .2, (k, t) => k.osc(t, 'sine', 250, 172, .17, .16)],
    ['bongo1', .2, (k, t) => k.osc(t, 'sine', 330, 228, .17, .16)],
    ...NOTES_BASSE.map(n => ['basse' + n, PAS * 2.1 + .02, (k, t) => k.basse(n, t, PAS * 2.1, false)]),
    ['prout', PAS * 3.4 + .02, (k, t) => k.basse(53, t, PAS * 3.4, true)],
  ]);
  for (const n of [50, ...GAMME.slice(3)]) { sons['corde' + n] = enTampon(corde(n, sr), sr); await pause(0); }
  sons.pret = true;
  await tirer(ACCORDS.map((notes, i) => ['accord' + i, PAS * 16 * 1.2, (k, t) => k.choeur(notes, t, PAS * 16)]));
  await tirer([
    ...Object.entries(TONS).map(([ton, [de, a, l]]) => ['dit' + ton, .5 + l, (k, t) => k.dire('sesto', t, de, a, l)]),
    ...NOTES_CHANT.map(n => ['chant' + n, 1.75, (k, t) => k.dire('sesto', t, n, n, 1.3)]),
    ...NOTES_SYLLABE.flatMap(n => ['ses', 'to'].map(q => [q + n, .42, (k, t) => k.dire(q, t, n, n, .24)])),
  ]);
  sons.voix = true;
  empreinte(sr);
}

// ── L'orchestre ──────────────────────────────────────────────
function creerToune(ctx, sortie, sons) {
  const { gain, filtre, osc } = outils(ctx), { bus, echo, piece } = ambiance(ctx, sortie);
  const couche = {}, prevues = [];                     // prevues : ce qui est écrit, avec l'heure. L'image lit ça au lieu d'écouter
  for (const [nom, e, r] of [['bourdon', 0, .5], ['sitar', .5, .5], ['rythme', .08, .12], ['basse', .05, 0], ['choeur', .25, .7], ['betises', .8, .4], ['voix', .4, .5]]) {
    couche[nom] = gain(0, bus);
    if (e) couche[nom].connect(gain(e, echo));
    if (r) couche[nom].connect(gain(r, piece));
  }
  // le bourdon, toujours là, qui s'ouvre et se ferme lentement
  const gorge = filtre('bandpass', 700, 1.1, gain(.13, couche.bourdon)), souffle = ctx.createOscillator();
  try { gorge.frequency.automationRate = 'k-rate'; } catch {}
  souffle.frequency.value = .055; souffle.connect(gain(480, gorge.frequency)); souffle.start();
  for (const [note, desaccord, type] of [[38, -5, 'sawtooth'], [38, 6, 'sawtooth'], [45, 2, 'sawtooth'], [50, -3, 'triangle']]) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = hz(note); o.detune.value = desaccord; o.connect(gorge); o.start();
  }
  function frapper(nom, t, volume, quelle, glisse = 0, vitesse = 1) {
    if (!sons[nom]) return;                            // pas encore enregistré : on saute la note
    const dest = couche[quelle];
    prevues.push({ t, volume, vitesse, gain: dest.gain, duree: sons[nom].duration / vitesse, y: sons[nom].getChannelData(0), grave: quelle === 'basse' || nom === 'gros' });
    const s = prevues.at(-1).s = ctx.createBufferSource();
    s.buffer = sons[nom]; s.playbackRate.value = vitesse;
    if (glisse) { s.playbackRate.setValueAtTime(2 ** (-glisse / 12), t + .02); s.playbackRate.linearRampToValueAtTime(1, t + .16); }
    s.connect(volume === 1 ? dest : gain(volume, dest));
    s.start(t);
  }
  const pincer = (note, t, volume, glisse) => frapper('corde' + note, t, volume, 'sitar', glisse);

  // les vrais bruits, s'ils sont arrivés ; sinon, une imitation
  function vrai(nom, t, volume = .24) {
    const b = Bruits.pret(nom);
    if (!b) return false;
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(gain(volume, couche.betises)); s.start(t);
    return true;
  }
  const BETISES = [
    t => vrai('Micro-ondes', t, .16) || [0, 2, 4].forEach(k => osc(t + k * PAS, 'sine', 1900, 1900, .16, .06, couche.betises)),                        // micro-ondes
    t => vrai('Vache', t) || osc(t, 'sawtooth', 175, 105, 1.1, .05, filtre('lowpass', 620, 1, couche.betises), .08),                         // vache
    t => { if (vrai('Boing', t)) return; osc(t, 'sine', 140, 620, .18, .1, couche.betises); osc(t + .16, 'sine', 620, 180, .4, .1, couche.betises); }, // boing
    t => metro(t), t => vrai('Un gars en chèvre', t, .2), t => vrai('Canard fâché', t, .16), t => vrai('Klaxon', t, .16),
  ];
  // le « dou-dou-dou » des vieilles voitures du métro : 180, 240, 360 Hz
  function metro(t, v = .07) {
    [[180, 0, .42], [240, .42, .42], [360, .84, 1]].forEach(([f, d, l]) => { for (const k of [1, 2, 3]) osc(t + d, 'triangle', f * k, f * k, l, v / k, couche.betises, .05); });
  }

  // Écrit une double croche de la partition à l'instant t
  let degre = 7, motif = null, tacet = 0, chante = false, syllabe = 0;
  // au sesto-sol, une voix prend la place de la corde. Elle connaît juste un mot.
  function chanter(note, t, volume) { const n = plusPres(NOTES_SYLLABE, note); frapper(['ses', 'to'][syllabe++ % 2] + n, t, volume, 'voix', 0, 2 ** ((note - n) / 12)); }
  const MOTIFS = ['x..x..x.x...x...', 'x...x.x...x.x.x.', 'x.x.x..x..x.....', '..x...x.x.xxx...', 'x.....x.....x.x.', 'xxx.x...x...x...'];
  // Un jeu peut amener sa propre partition : une fonction qui reçoit l'orchestre, le numéro du pas pis l'heure (js/aventure.js)
  const CORDES = [50, ...GAMME.slice(3)];
  let partition = null;
  const orchestre = {
    frapper, vrai, PAS,
    corde(n, t, v = .3, glisse = 0, quelle = 'sitar') { const c = plusPres(CORDES, n); frapper('corde' + c, t, v, quelle, glisse, 2 ** ((n - c) / 12)); },
    basse(n, t, v = 1) { const c = plusPres(NOTES_BASSE, n); frapper('basse' + c, t, v, 'basse', 0, 2 ** ((n - c) / 12)); },
    accord(i, t, v = 1, demiTons = 0) { frapper('accord' + i, t, v, 'choeur', 0, 2 ** (demiTons / 12)); },
    voix(n, t, v = .4) { if (sons.voix) chanter(n, t, v); },
  };
  function jouer(pas, t) {
    if (partition) return partition(orchestre, pas, t);
    const s = pas % 16, mesure = Math.floor(pas / 16), accord = mesure % 4, fond = [38, 38, 36, 31][accord];
    if (s === 0 || s === 10 || (s === 7 && mesure % 2)) frapper('gros', t, s ? .7 : 1, 'rythme');
    if (s === 4 || s === 12) frapper('claque', t, 1, 'rythme');
    if (s % 2 === 0) frapper('cymbale', t, s % 4 === 2 ? 1 : .5, 'rythme');
    if ([3, 6, 11, 14, 15].includes(s) && Math.random() < .6) frapper('bongo' + s % 2, t, 1, 'rythme');
    const ligne = { 0: 0, 3: 0, 6: 12, 8: 0, 11: 7, 14: 10 }[s];
    if (ligne !== undefined) frapper(mesure % 8 === 7 && s === 14 ? 'prout' : 'basse' + (fond + (accord === 3 && ligne === 7 ? 12 : ligne) + (fond < 34 ? 12 : 0)), t, 1, 'basse');
    if (s === 0) frapper('accord' + [0, 0, 1, 2][accord], t, 1, 'choeur');
    // le sitar : une phrase, un silence, une phrase
    if (s === 0) { if (tacet > 0) { tacet--; motif = null; } else { motif = MOTIFS[Math.floor(Math.random() * MOTIFS.length)]; if (Math.random() < .42) tacet = 1; } }
    if (motif?.[s] === 'x') {
      degre = Math.max(3, Math.min(GAMME.length - 1, degre + Math.round((Math.random() - .5) * 4.4 + (8 - degre) * .13)));
      if (chante && sons.voix) chanter(GAMME[degre], t, .3 + Math.random() * .1);
      else pincer(GAMME[degre], t, .28 + Math.random() * .14, Math.random() < .34 ? 2 : 0);
      if (s === 0) pincer(38 + 12, t, .13);
    }
    if (mesure % 8 === 5 && s === 0 && mesure > 0) BETISES[Math.floor(Math.random() * BETISES.length)](t);
  }
  return {
    jouer, metro, couche, prevues,
    oublier(t) { while (prevues.length && prevues[0].t + 4 < t) prevues.shift(); },
    set partition(f) {                                 // ce qui était écrit d'avance se tait : la nouvelle toune part tout de suite
      for (const p of prevues.splice(0)) { if (p.t > ctx.currentTime + .03) try { p.s.stop(); } catch {} }
      partition = f; syllabe = 0;
    },
    set chante(v) { if (v !== chante) { chante = v; syllabe = 0; } },
    niveaux(n, duree = 1.5) {
      n = { voix: n.sitar, ...n };
      for (const k in couche) { const g = couche[k].gain; g.cancelScheduledValues(ctx.currentTime); g.setTargetAtTime(n[k] ?? 0, ctx.currentTime, duree / 3); }
    },
  };
}

const Toune = (() => {
  const PLEIN = { bourdon: 1, rythme: 1, basse: 1, choeur: .7, sitar: .5, betises: 1 };
  const AVANCE = 2;                                    // secondes de partition écrites d'avance
  let ctx, moteur, cloison, volume, minuterie, dodo, sons, chante = false, pas = 0, prochain = 0, niveau = 0;
  // Enregistre les sons avant qu'on en ait besoin. Pas besoin de permission pour ça, ça fait pas de bruit.
  const echauffer = () => { if (!sons) { sons = {}; enregistrer(sons).catch(e => console.error('Toune :', e)); } return sons; };
  // La toune a son propre contexte, réglé pour la solidité ; les bruits pis le sestophone gardent le rapide
  function preparer() {
    if (moteur) return moteur;
    ctx = contexteSon({ latencyHint: .17 });           // presque un cinquième de seconde de réserve : l'ordi peut avoir le hoquet
    cloison = ctx.createBiquadFilter(); cloison.type = 'lowpass'; cloison.frequency.value = 20000; cloison.Q.value = .4;
    volume = ctx.createGain(); cloison.connect(volume); volume.connect(ctx.destination);
    moteur = creerToune(ctx, cloison, echauffer());
    moteur.chante = chante;
    return moteur;
  }
  function planifier() {
    if (!sons.pret) return;                            // le bourdon joue tout seul en attendant
    if (prochain < ctx.currentTime + .02) { pas = Math.ceil(pas / 16) * 16; prochain = ctx.currentTime + .1; }   // un trou : on repart au début d'une mesure
    while (prochain < ctx.currentTime + AVANCE) { moteur.jouer(pas++, prochain); prochain += PAS; }
    moteur.oublier(ctx.currentTime);
  }
  const joue = () => !!minuterie;
  // L'heure de ce qui sort des haut-parleurs en ce moment, pas de ce qui est déjà calculé
  function entendu() {
    const h = ctx.getOutputTimestamp?.();
    return h?.performanceTime ? h.contextTime + (performance.now() - h.performanceTime) / 1000 : ctx.currentTime - (ctx.baseLatency || 0);
  }
  function partir(n = PLEIN) {
    preparer().niveaux(n);
    clearTimeout(dodo);
    ctx.resume();
    if (!minuterie) { minuterie = setInterval(planifier, 250); planifier(); }
    api.surChangement?.();
  }
  function arreter() {
    if (!minuterie) return;
    clearInterval(minuterie); minuterie = 0;
    moteur.niveaux({}, .6);
    dodo = setTimeout(() => ctx.suspend(), 3200);      // plus rien à jouer : on laisse la pile tranquille
    api.surChangement?.();
  }
  document.addEventListener('visibilitychange', () => {
    if (minuterie) document.hidden ? ctx.suspend() : ctx.resume();
    if (audio) document.hidden ? audio.suspend() : audio.resume();
  });
  const api = {
    surChangement: null,      // appelé quand la toune part ou arrête
    PLEIN, echauffer, partir, arreter, joue, niveaux: (n, d) => moteur?.niveaux(n, d),
    chanter(v) { chante = v; if (moteur) moteur.chante = v; },
    metro() { preparer().metro(ctx.currentTime + .05); },
    // 0 : à travers une porte fermée, il reste juste les basses. 1 : la porte est grande ouverte
    partition(f) { preparer().partition = f; pas = 0; prochain = 0; },      // null : la toune ordinaire
    cloisonner(o, v = 1, duree = .08) { preparer(); const t = ctx.currentTime; cloison.frequency.setTargetAtTime(110 * 180 ** o, t, duree); volume.gain.setTargetAtTime(v, t, duree); },
    get battement() { return minuterie && sons?.pret && ctx.state === 'running' ? (pas - (prochain - entendu()) / PAS) / 4 : null; },
    // énergie des basses, 0 à 1, pour faire bouger les couleurs
    niveau() {
      if (!minuterie && niveau < .001) return 0;
      const t = entendu();
      let force = moteur.couche.bourdon.gain.value * .35;
      for (const n of moteur.prevues) { const a = (t - n.t) / n.duree; if (n.grave && a >= 0 && a < 1) force += n.volume * n.gain.value * (1 - a) ** 2; }
      // en décibels, comme une oreille
      return niveau += (Math.max(0, Math.min(1, .8 + Math.log10(force + 1e-4) * .35)) - niveau) * .25;
    },
    // la forme du son qui joue, 128 = silence
    onde(tableau) {
      tableau.fill(128);
      if (!minuterie || ctx.state !== 'running') return;
      const t = entendu(), g = moteur.couche.bourdon.gain.value, w = 2 * Math.PI / VITESSE_SON;
      for (let i = 0; i < tableau.length; i++) {
        const q = t * VITESSE_SON + i;
        let s = g * (.05 * Math.sin(q * hz(38) * w) + .04 * Math.sin(q * hz(45) * w));
        for (const n of moteur.prevues) { const k = Math.floor((q - n.t * VITESSE_SON) * n.vitesse); if (k >= 0 && k < n.y.length) s += n.y[k] * n.volume * n.gain.value; }
        tableau[i] = 128 + Math.max(-1, Math.min(1, s)) * 127;
      }
    },
    // les silences que la carte de son a dû boucher, en secondes (Chrome)
    get trous() { return ctx?.playbackStats?.underrunDuration; },
    get avance() { return minuterie ? prochain - ctx.currentTime : 0; },
  };
  Fond.crochets.son = () => api.niveau();
  // dès qu'on approche de l'arcade ou de la dimension, l'orchestre s'accorde
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); echauffer(); } }, { rootMargin: '1200px' }).observe($('soussol'));
  return api;
})();
