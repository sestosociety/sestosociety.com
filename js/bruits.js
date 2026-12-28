'use strict';
// Les bruits du site : des vrais, enregistrés par du vrai monde (les noms sont dans sons/credits.txt).
// Un bruit, c'est des fichiers sons/<fichier>-1.mp3, -2, -3... Pour en ajouter un : dépose le fichier, monte le chiffre.
// Utilise memoire et hasard de app.js. L'écho, c'est ambiance() dans toune.js.
const BRUITS = {
  'Prout': ['prout', 12], 'Boing': ['boing', 5], 'Klaxon': ['klaxon', 7], 'Trombone triste': ['trombone-triste', 1], 'Micro-ondes': ['micro-ondes', 1],
  'Croc': ['croc', 7], 'Vache': ['vache', 4], 'Laser cheap': ['laser-cheap', 5], 'Métro qui part': ['metro-qui-part', 2], 'Victoire': ['victoire', 2],
  'Rot': ['rot', 5], 'Canard fâché': ['canard', 1], 'Un gars en chèvre': ['chevre', 6], 'Même gars, cochon': ['cochon', 6],
  'Coup de poêle': ['poele', 1], 'Ronflement': ['ronflement', 2], 'Toilette': ['toilette', 1], 'Bravo mou': ['applaudissements', 1],
};
// Ceux-là jouent une note : si on les tord, ça sonne juste faux, pas drôle
const JUSTES = new Set(['Trombone triste', 'Micro-ondes', 'Métro qui part', 'Victoire', 'Bravo mou']);

let audio, sonOuvert = memoire.lire('sestoSon', true);
// Une vitesse de son ordinaire, peu importe la carte de son. Y'en a qui roulent à 192 000 échantillons par seconde :
// quatre fois plus d'ouvrage, une réserve quatre fois plus courte, pis la musique se met à trouer.
const VITESSE_SON = 48000;
const contexteSon = options => { try { return new AudioContext({ sampleRate: VITESSE_SON, ...options }); } catch { return new AudioContext(); } };
function reveiller() { audio ??= contexteSon(); audio.resume(); return audio; }

const Bruits = (() => {
  const boites = {}, dernier = {}, heures = {}, enCours = new Set(), local = location.protocol === 'file:';
  let decodeur, table, chaud, clic = { x: 0, t: -1e9 };
  const adresse = (f, i) => `sons/${f}-${i + 1}.mp3`;
  // Décoder un fichier demande pas la permission de faire du bruit : tout peut être prêt d'avance
  function charger(f, i) {
    const l = boites[f] ??= [];
    if (l[i]) return l[i];
    const b = l[i] = { tampon: null };
    b.promesse = fetch(adresse(f, i)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })
      .then(d => (decodeur ??= new OfflineAudioContext(1, 1, VITESSE_SON)).decodeAudioData(d)).then(t => b.tampon = t);
    b.promesse.catch(() => { l[i] = null; });      // on réessayera la prochaine fois
    return b;
  }
  // Un de chaque pour commencer, les autres ensuite, deux à la fois pour pas bourrer la ligne
  function prechauffer() {
    if (chaud || local) return chaud;
    const file = [], tous = Object.values(BRUITS), tours = navigator.connection?.saveData ? 1 : Math.max(...tous.map(([, n]) => n));
    for (let i = 0; i < tours; i++) for (const [f, n] of tous) if (i < n) file.push([f, i]);
    const suivant = async () => { for (let q; (q = file.shift());) { try { await charger(...q).promesse; } catch {} } };
    return chaud = Promise.all([suivant(), suivant()]);
  }
  // Tout passe par un limiteur : dix-huit bruits en même temps, ça reste endurable
  function monter() {
    if (table) return table;
    const entree = audio.createDynamicsCompressor();
    entree.threshold.value = -9; entree.knee.value = 6; entree.ratio.value = 14; entree.attack.value = .002; entree.release.value = .14;
    entree.connect(audio.destination);
    return table = { entree, ...ambiance(audio, entree) };
  }
  function lancer(nom, tampon, vite, fort) {
    const { entree, piece, echo } = monter(), t = audio.currentTime, parti = Math.max(0, Math.min(1, (55 - Realite.niveau) / 130));
    const s = audio.createBufferSource(), g = audio.createGain(), p = audio.createStereoPanner(), e = audio.createGain();
    s.buffer = tampon;
    // plus la réalité baisse, plus ça sort croche, avec de l'écho
    s.playbackRate.value = vite * (JUSTES.has(nom) ? 1 : 1 + (Math.random() * 2 - 1) * (.05 + .17 * parti));
    g.gain.value = .55 * fort; e.gain.value = .5 * parti;
    p.pan.value = performance.now() - clic.t < 500 ? Math.max(-.7, Math.min(.7, clic.x)) : 0;       // ça sort du bord où t'as cliqué
    s.connect(g).connect(p).connect(entree); p.connect(e); e.connect(piece); e.connect(echo);
    const moi = { arreter() { g.gain.setTargetAtTime(0, audio.currentTime, .015); s.stop(audio.currentTime + .1); } };
    if (enCours.size >= 24) enCours.values().next().value.arreter();
    enCours.add(moi); s.onended = () => { enCours.delete(moi); p.disconnect(); e.disconnect(); };
    s.start(t);
    return tampon.duration / s.playbackRate.value;
  }
  // Donne la durée en secondes, ou rien si ça joue pas
  async function jouer(nom, { vite = 1, fort = 1, patient = false } = {}) {
    const [f, n] = BRUITS[nom], t0 = performance.now();
    if (t0 - (heures[nom] ?? -1e9) < 45) return;       // dix sestos qui tombent en même temps : un boing, pas dix
    heures[nom] = t0;
    // jamais deux fois le même de suite, pis ceux qui sont prêts passent en premier
    const autres = [...Array(n).keys()].filter(i => n === 1 || i !== dernier[nom]), prets = autres.filter(i => boites[f]?.[i]?.tampon), i = hasard(prets.length ? prets : autres);
    dernier[nom] = i;
    if (local) {                                       // ouvert sans serveur : le navigateur refuse de lire le fichier, mais il veut bien le jouer
      const a = new Audio(adresse(f, i)), moi = { arreter: () => a.pause() };
      a.volume = Math.min(1, .7 * fort); a.playbackRate = vite; a.onended = () => enCours.delete(moi); enCours.add(moi);
      await a.play();
      return a.duration;
    }
    prechauffer();
    const b = charger(f, i), t = b.tampon ?? await b.promesse;
    // un bruit en retard, c'est pire que pas de bruit ; sauf si quelqu'un a pesé dessus exprès
    if (sonOuvert && (patient || performance.now() - t0 < 350)) return lancer(nom, t, vite, fort);
  }
  addEventListener('pointerdown', e => { clic = { x: (e.clientX / innerWidth - .5) * 1.4, t: performance.now() }; prechauffer(); }, { capture: true, passive: true });
  addEventListener('keydown', () => prechauffer(), { once: true });
  // Un bruit déjà décodé, pour la toune ; rien si y'en a pas de prêt
  const pret = nom => { const l = (boites[BRUITS[nom][0]] || []).filter(b => b?.tampon); return l.length ? hasard(l).tampon : null; };
  return { jouer, prechauffer, pret, salle: monter, taire() { enCours.forEach(x => x.arreter()); enCours.clear(); }, get enCours() { return enCours.size; } };
})();
function son(nom, options) {
  if (!sonOuvert) return Promise.resolve();
  try { reveiller(); return Bruits.jouer(nom, options).catch(() => {}); } catch { return Promise.resolve(); }      // pas de son, pas grave
}

// Une note toute nue, pour ce qui sonne vraiment de même dans la vie : un téléphone
function note({ f = 440, t = 0, d = .2, type = 'sine', v = .15 }) {
  const o = audio.createOscillator(), g = audio.createGain(), debut = audio.currentTime + t;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(v, debut); g.gain.exponentialRampToValueAtTime(.001, debut + d);
  o.connect(g).connect(audio.destination);
  o.start(debut); o.stop(debut + d);
}
