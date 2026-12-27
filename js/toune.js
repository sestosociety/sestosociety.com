'use strict';
// La toune sestodélique : un orchestre généré en direct, jamais deux fois pareil.
// Ré mixolydien, quatre mesures en boucle (ré, ré, do, sol) : bourdon, corde pincée façon
// sitar, basse-prout, bongos, chœur, pis de temps en temps le micro-ondes.
const PAS = 60 / 92 / 4;                               // une double croche, à 92 à la minute
const hz = n => 440 * 2 ** ((n - 69) / 12);            // numéro de note MIDI vers fréquence
const GAMME = [50, 54, 55, 57, 60, 62, 66, 67, 69, 72, 74, 78, 79, 81, 84];   // ré fa# sol la do, sur trois octaves

function creerToune(ctx, sortie) {
  const gain = (v, vers) => { const g = ctx.createGain(); g.gain.value = v; if (vers) g.connect(vers); return g; };
  const filtre = (type, f, q, vers) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(vers); return x; };

  const compresseur = ctx.createDynamicsCompressor();
  compresseur.threshold.value = -16; compresseur.ratio.value = 5;
  compresseur.connect(sortie);
  const bus = gain(.85, compresseur);

  // écho à bande : trois doubles croches de retard, qui flotte un peu
  const delai = ctx.createDelay(1.5), retour = gain(.46), sombre = filtre('lowpass', 2100, .5, retour);
  delai.delayTime.value = PAS * 3;
  delai.connect(sombre); retour.connect(delai); delai.connect(gain(.55, bus));
  const echo = gain(1, delai), flotte = ctx.createOscillator();
  flotte.frequency.value = .27; flotte.connect(gain(.0028, delai.delayTime)); flotte.start();

  // grande pièce vide : un bruit qui s'éteint
  const piece = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.4), impulsion = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = impulsion.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  piece.buffer = impulsion;
  piece.connect(gain(.2, bus));

  const couche = {};
  for (const [nom, e, r] of [['bourdon', 0, .5], ['sitar', .5, .5], ['rythme', .08, .12], ['basse', .05, 0], ['choeur', .25, .7], ['betises', .8, .4]]) {
    couche[nom] = gain(0, bus);
    if (e) couche[nom].connect(gain(e, echo));
    if (r) couche[nom].connect(gain(r, piece));
  }

  const bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), db = bruit.getChannelData(0);
  for (let i = 0; i < db.length; i++) db[i] = Math.random() * 2 - 1;

  // le bourdon, toujours là, qui s'ouvre et se ferme lentement
  const gorge = filtre('bandpass', 700, 1.1, gain(.13, couche.bourdon)), souffle = ctx.createOscillator();
  souffle.frequency.value = .055; souffle.connect(gain(480, gorge.frequency)); souffle.start();
  const continus = [flotte, souffle];
  for (const [note, desaccord, type] of [[38, -5, 'sawtooth'], [38, 6, 'sawtooth'], [45, 2, 'sawtooth'], [50, -3, 'triangle']]) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = hz(note); o.detune.value = desaccord; o.connect(gorge); o.start();
    continus.push(o);
  }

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
    return o;
  }
  function souffler(t, type, f, q, duree, volume, dest) {
    const s = ctx.createBufferSource(), g = gain(0, dest), x = filtre(type, f, q, g);
    s.buffer = bruit;
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    s.connect(x);
    s.start(t, Math.random() * .8, duree + .02);
  }

  // corde pincée (Karplus-Strong), saturée un peu pour que ça frise comme un sitar
  const cordes = {};
  function corde(note) {
    if (cordes[note]) return cordes[note];
    const sr = ctx.sampleRate, p = sr / hz(note), N = Math.floor(p - .5), frac = p - .5 - N, L = Math.floor(sr * 2.3);
    const b = ctx.createBuffer(1, L, sr), y = b.getChannelData(0), tenue = .9965 - (note - 50) * .00006;
    let a = 0;
    for (let i = 0; i <= N; i++) { a = a * .45 + (Math.random() * 2 - 1) * .55; y[i] = a * Math.sin(Math.PI * i / N); }
    const lire = k => k < 0 ? 0 : y[k];
    for (let i = N + 1; i < L; i++) y[i] = tenue * .5 * ((1 - frac) * (lire(i - N) + lire(i - N - 1)) + frac * (lire(i - N - 1) + lire(i - N - 2)));
    let max = .001;
    for (let i = 0; i < L; i++) { y[i] = Math.tanh(y[i] * 3.4 + .22 * y[i] * y[i] * 9); max = Math.max(max, Math.abs(y[i])); }
    const queue = sr * .25;
    for (let i = 0; i < L; i++) y[i] *= Math.min(1, (L - i) / queue) / max;
    return cordes[note] = b;
  }
  function pincer(note, t, volume = .3, glisse = 0, dest = couche.sitar) {
    const s = ctx.createBufferSource(), g = gain(volume, dest);
    s.buffer = corde(note);
    if (glisse) { s.playbackRate.setValueAtTime(2 ** (-glisse / 12), t + .02); s.playbackRate.linearRampToValueAtTime(1, t + .16); }
    s.connect(g); s.start(t);
  }

  function basse(note, t, duree, prout) {
    const g = gain(0, couche.basse), x = filtre('lowpass', 200, prout ? 2 : 7, g), o = ctx.createOscillator(), o2 = ctx.createOscillator();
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
    const g = gain(0, couche.choeur), a = filtre('bandpass', 720, 5, g), b = filtre('bandpass', 1180, 7, g);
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

  const BETISES = [
    t => [0, 2, 4].forEach(k => osc(t + k * PAS, 'sine', 1900, 1900, .16, .06, couche.betises)),                        // micro-ondes
    t => osc(t, 'sawtooth', 175, 105, 1.1, .05, filtre('lowpass', 620, 1, couche.betises), .08),                         // vache
    t => { osc(t, 'sine', 140, 620, .18, .1, couche.betises); osc(t + .16, 'sine', 620, 180, .4, .1, couche.betises); }, // boing
    t => metro(t),
  ];
  // le « dou-dou-dou » des vieilles voitures du métro : 180, 240, 360 Hz
  function metro(t, v = .07) {
    [[180, 0, .42], [240, .42, .42], [360, .84, 1]].forEach(([f, d, l]) => { for (const k of [1, 2, 3]) osc(t + d, 'triangle', f * k, f * k, l, v / k, couche.betises, .05); });
  }

  // Écrit une double croche de la partition à l'instant t
  let degre = 7, motif = null, tacet = 0;
  const MOTIFS = ['x..x..x.x...x...', 'x...x.x...x.x.x.', 'x.x.x..x..x.....', '..x...x.x.xxx...', 'x.....x.....x.x.', 'xxx.x...x...x...'];
  function jouer(pas, t) {
    const s = pas % 16, mesure = Math.floor(pas / 16), accord = mesure % 4, fond = [38, 38, 36, 31][accord];
    if (s === 0 || s === 10 || (s === 7 && mesure % 2)) osc(t, 'sine', 125, 44, .24, s ? .42 : .6, couche.rythme);
    if (s === 4 || s === 12) { souffler(t, 'bandpass', 1900, .8, .13, .2, couche.rythme); osc(t, 'triangle', 330, 215, .1, .12, couche.rythme); }
    if (s % 2 === 0) souffler(t, 'highpass', 7200, .7, s % 4 === 2 ? .05 : .025, .07, couche.rythme);
    if ([3, 6, 11, 14, 15].includes(s) && Math.random() < .6) osc(t, 'sine', s % 2 ? 330 : 250, s % 2 ? 228 : 172, .17, .16, couche.rythme);
    const ligne = { 0: 0, 3: 0, 6: 12, 8: 0, 11: 7, 14: 10 }[s];
    const finale = mesure % 8 === 7 && s === 14;
    if (ligne !== undefined) basse(fond + (accord === 3 && ligne === 7 ? 12 : ligne) + (fond < 34 ? 12 : 0), t, PAS * (finale ? 3.4 : 2.1), finale);
    if (s === 0) choeur([[62, 66, 69], [62, 66, 69], [60, 64, 67], [59, 62, 67]][accord], t, PAS * 16);
    // le sitar : une phrase, un silence, une phrase
    if (s === 0) { if (tacet > 0) { tacet--; motif = null; } else { motif = MOTIFS[Math.floor(Math.random() * MOTIFS.length)]; if (Math.random() < .42) tacet = 1; } }
    if (motif?.[s] === 'x') {
      degre = Math.max(3, Math.min(GAMME.length - 1, degre + Math.round((Math.random() - .5) * 4.4 + (8 - degre) * .13)));
      pincer(GAMME[degre], t, .28 + Math.random() * .14, Math.random() < .34 ? 2 : 0);
      if (s === 0) pincer(38 + 12, t, .13);
    }
    if (mesure % 8 === 5 && s === 0 && mesure > 0) BETISES[Math.floor(Math.random() * BETISES.length)](t);
  }
  return {
    jouer, pincer, metro, bus, echo, piece, couche, gorge,
    niveaux(n, duree = 1.5) {
      for (const k in couche) { const g = couche[k].gain; g.cancelScheduledValues(ctx.currentTime); g.setTargetAtTime(n[k] ?? 0, ctx.currentTime, duree / 3); }
    },
  };
}

const Toune = (() => {
  const PLEIN = { bourdon: 1, rythme: 1, basse: 1, choeur: .7, sitar: .5, betises: 1 };
  let moteur, maitre, analyse, donnees, minuterie, pas = 0, prochain = 0, niveau = 0;
  function preparer() {
    audio ??= new AudioContext();
    audio.resume();
    if (moteur) return moteur;
    maitre = audio.createGain();
    analyse = audio.createAnalyser();
    analyse.fftSize = 512; analyse.smoothingTimeConstant = .7;
    donnees = new Uint8Array(analyse.frequencyBinCount);
    maitre.connect(analyse).connect(audio.destination);
    moteur = creerToune(audio, maitre);
    return moteur;
  }
  // On écrit la partition un tiers de seconde d'avance : l'horloge audio est précise, setInterval non
  function planifier() {
    if (prochain < audio.currentTime) prochain = audio.currentTime + .06;
    while (prochain < audio.currentTime + .35) { moteur.jouer(pas++, prochain); prochain += PAS; }
  }
  const joue = () => !!minuterie;
  function partir(n = PLEIN) {
    preparer().niveaux(n);
    if (!minuterie) { pas = 0; prochain = audio.currentTime + .08; planifier(); minuterie = setInterval(planifier, 90); }
    api.surChangement?.();
  }
  function arreter() {
    clearInterval(minuterie); minuterie = 0;
    moteur?.niveaux({}, .6);
    api.surChangement?.();
  }
  document.addEventListener('visibilitychange', () => { if (audio && moteur) document.hidden ? audio.suspend() : audio.resume(); });
  const api = {
    surChangement: null,      // appelé quand la toune part ou arrête
    PLEIN, preparer, partir, arreter, joue, niveaux: (n, d) => moteur?.niveaux(n, d),
    // énergie des basses, 0 à 1, pour faire bouger les couleurs
    niveau() {
      if (!analyse) return 0;
      analyse.getByteFrequencyData(donnees);
      let s = 0;
      for (let i = 1; i < 6; i++) s += donnees[i];
      return niveau += (Math.max(0, s / 5 / 255 - .35) * 1.5 - niveau) * .25;
    },
    onde(tableau) { analyse?.getByteTimeDomainData(tableau); },
    get taille() { return analyse?.fftSize ?? 512; },
  };
  Fond.crochets.son = () => api.niveau();
  return api;
})();
