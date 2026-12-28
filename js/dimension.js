'use strict';
// La dimension : la date, pis des bébelles qui servent à rien.
const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);
const TEINTES = ['#1b0736', '#4a0f6b', '#e0267d', '#f2501e', '#f6a329', '#ffd447', '#45b8cb', '#0d7282', '#fff3d6'];
// Anime seulement ce qu'on voit
function quandVisible(el, dessiner, ips = 60) {
  let visible = false, boucle = 0, lent = 0, avant = 0;
  const tic = t => {
    boucle = requestAnimationFrame(tic);
    if (t - avant < 1000 / ips - 3) return;
    const dt = Math.min(.1, (t - avant) / 1000); avant = t;
    dessiner(t / 1000, dt);
  };
  const maj = () => {
    cancelAnimationFrame(boucle); clearInterval(lent);
    if (!visible || document.hidden) return;
    // mouvement réduit : l'image reste figée, mais l'heure pis les notes suivent
    if (mouvementReduit) { dessiner(0, 0); lent = setInterval(() => dessiner(0, 0), 250); }
    else boucle = requestAnimationFrame(tic);
  };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; maj(); }, { rootMargin: '80px' }).observe(el);
  document.addEventListener('visibilitychange', maj);
}

// ── La voix ──────────────────────────────────────────────────
// Seulement les voix installées sur l'appareil : ce qu'on tape n'est jamais envoyé ailleurs.
function parler(texte, hauteur = 1, vitesse = 1) {
  if (!sonOuvert || !window.speechSynthesis) return false;
  const voix = speechSynthesis.getVoices().filter(v => v.localService && /^fr/i.test(v.lang));
  if (!voix.length) return false;
  const m = new SpeechSynthesisUtterance(texte);
  m.voice = voix.find(v => /ca$/i.test(v.lang)) || voix[0];
  m.lang = m.voice.lang; m.pitch = hauteur; m.rate = vitesse;
  speechSynthesis.cancel();
  speechSynthesis.speak(m);
  return true;
}
window.speechSynthesis?.getVoices();

// ── La date, la vraie pis l'autre ────────────────────────────
const MOIS_SESTO = ['jambonvier', 'fèverier', 'marsmalo', 'avrille', 'maïs', 'jujuin', 'jusillet', 'aoûtarde', 'sestembre', 'octopogo', 'novembouette', 'dégelembre'];
const JOURS_SESTO = ['dimanche de chemise', 'lundur', 'mardifficile', 'mercrevé', 'jeudivan', 'vendredébarque', 'samedîner'];
function majDate() {
  const d = new Date();
  $('dateVraie').textContent = majuscule(d.toLocaleDateString('fr-CA', { weekday: 'long' })) + ' ' + dateLongue(d);
  $('dateSesto').textContent = `${majuscule(JOURS_SESTO[d.getDay()])}, ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS_SESTO[d.getMonth()]}, an ${d.getFullYear() - 2024}`;
  $('annee').textContent = d.getFullYear();
}
majDate();
setInterval(majDate, 60000);
// La date de publication vient du serveur : elle se met à jour toute seule
$('miseAJour').textContent = `Dernière mise à jour du site : ${dateLongue(new Date(document.lastModified))}`;

// ── L'horloge qui fond ───────────────────────────────────────
// Elle donne l'heure juste. En bas, le 6 est remplacé par « à », pour le 5 à 7.
$('horloge').innerHTML = `<path id="hBord" fill="#1b0736"/><path id="hAnneau" fill="#f2501e"/><path id="hFace" fill="#fff3d6"/>
  <g font-family="'Titan One', sans-serif" font-size="27" text-anchor="middle" fill="#1b0736">${Array.from({ length: 12 }, (_, i) => `<text>${i === 5 ? 'à' : i + 1}</text>`).join('')}</g>
  <g fill="none" stroke-linecap="round" stroke="#1b0736"><path id="hHeure" stroke-width="13"/><path id="hMinute" stroke-width="8"/><path id="hSeconde" stroke="#e0267d" stroke-width="4"/></g><circle r="10" cx="200" cy="138" fill="#e0267d"/>`;
{
  const chiffres = [...$('horloge').querySelectorAll('text')];
  // plus on est bas dans le cadran, plus ça coule
  const coule = (x, t) => [[148, 24, 78, 0], [226, 20, 66, 2], [286, 16, 40, 4], [92, 14, 30, 5]].reduce((s, [c, l, a, p]) => s + a * (.82 + .18 * Math.sin(t * .5 + p)) * Math.exp(-(((x - c) / l) ** 2)), 0);
  const point = (a, r, t) => {
    const x = 200 + Math.cos(a) * r * 1.06 + Math.sin(a * 3 + t * .4) * r * .025, h = Math.sin(a), y = 138 + h * r;
    return [x, y + (h > 0 ? coule(x, t) * h ** 1.6 * (r / 128) ** 3 : 0)];
  };
  const contour = (r, t) => 'M' + Array.from({ length: 96 }, (_, i) => point(i / 96 * 2 * Math.PI, r, t).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  quandVisible($('horloge'), t => {
    $('hBord').setAttribute('d', contour(136, t)); $('hAnneau').setAttribute('d', contour(128, t)); $('hFace').setAttribute('d', contour(114, t));
    chiffres.forEach((c, i) => { const [x, y] = point((i - 2) * Math.PI / 6, 92, t); c.setAttribute('x', x.toFixed(1)); c.setAttribute('y', (y + 9).toFixed(1)); });
    const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
    [['hHeure', h / 12, 50], ['hMinute', m / 60, 78], ['hSeconde', s / 60, 86]].forEach(([id, f, r], i) => {
      const a = (f - .25) * 2 * Math.PI, [x, y] = point(a, r, t), mou = Math.sin(t * .9 + i * 2) * r * .14;
      $(id).setAttribute('d', `M200 138Q${(200 + Math.cos(a) * r * .5 - Math.sin(a) * mou).toFixed(1)} ${(138 + Math.sin(a) * r * .5 + Math.cos(a) * mou).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`);
    });
  }, 30);
}

// ── Le sestophone ────────────────────────────────────────────
{
  const c = $('sestophone'), x = c.getContext('2d'), voix = new Map(), onde = new Uint8Array(512).fill(128), ondeVoix = new Uint8Array(512).fill(128);
  const TOUCHES = 'asdfghjkl';
  let notes = 0, scene;
  // le sestophone joue dans le contexte rapide : ça répond tout de suite sous le doigt
  function monterScene() {
    reveiller();
    if (scene) return scene;
    const analyse = audio.createAnalyser();
    analyse.fftSize = 512;
    analyse.connect(audio.destination);
    return scene = { ...ambiance(audio, analyse), analyse };
  }
  function creerVoix() {
    const m = monterScene(), t = audio.currentTime, g = audio.createGain(), f = audio.createBiquadFilter(), nez = audio.createBiquadFilter(), vib = audio.createOscillator(), vg = audio.createGain();
    f.type = 'lowpass'; f.Q.value = 9; nez.type = 'peaking'; nez.frequency.value = 1150; nez.gain.value = 9; nez.Q.value = 2.4;
    vib.frequency.value = 5.4; vib.connect(vg);
    const os = [['sawtooth', -6], ['sawtooth', 7], ['square', -1200]].map(([type, d], i) => {
      const o = audio.createOscillator(), og = audio.createGain();
      o.type = type; o.detune.value = d; og.gain.value = i === 2 ? .25 : .5;
      vg.connect(o.detune); o.connect(og).connect(f); o.start(); return o;
    });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sonOuvert ? .15 : 0, t + .035);
    f.connect(nez).connect(g); g.connect(m.bus); g.connect(m.echo); g.connect(m.piece);
    vib.start();
    return {
      degre: -1,
      jouer(d, y) {
        const t2 = audio.currentTime;
        if (d !== this.degre) { this.degre = d; os.forEach(o => o.frequency.setTargetAtTime(hz(GAMME[d]), t2, .022)); if (++notes === 60) trophee('sestophone'); }
        f.frequency.setTargetAtTime(420 + (1 - y) * 3600, t2, .03);
        vg.gain.setTargetAtTime(6 + y * 55, t2, .05);
      },
      finir() { const t2 = audio.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setTargetAtTime(0, t2, .06); [...os, vib].forEach(o => o.stop(t2 + .5)); },
    };
  }
  const placer = (v, px, py) => {
    v.x = Math.max(0, Math.min(.999, px)); v.y = Math.max(0, Math.min(1, py));
    v.son.jouer(Math.floor(v.x * GAMME.length), v.y);
  };
  const debut = (id, px, py) => { fin(id); const v = { son: creerVoix(), age: 0 }; voix.set(id, v); placer(v, px, py); };
  const fin = id => { voix.get(id)?.son.finir(); voix.delete(id); };
  const lieu = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); debut(e.pointerId, ...lieu(e)); });
  c.addEventListener('pointermove', e => { const v = voix.get(e.pointerId); if (v) placer(v, ...lieu(e)); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.addEventListener(n, e => fin(e.pointerId)));
  c.addEventListener('keydown', e => { const i = TOUCHES.indexOf(e.key.toLowerCase()); if (i < 0 || e.repeat || e.ctrlKey || e.metaKey) return; e.stopPropagation(); debut('k' + i, (i + 3.5) / GAMME.length, .4); });
  c.addEventListener('keyup', e => { const i = TOUCHES.indexOf(e.key.toLowerCase()); if (i >= 0) fin('k' + i); });
  c.addEventListener('blur', () => [...voix.keys()].forEach(fin));

  // L'image se réinjecte dans elle-même, un peu plus grande à chaque fois : un tunnel gratuit
  let L = 0, H = 0;
  quandVisible(c, (t, dt) => {
    const l = c.clientWidth, h = c.clientHeight;
    if (l !== L || h !== H) { L = c.width = l; H = c.height = h; x.fillStyle = TEINTES[0]; x.fillRect(0, 0, L, H); }
    const z = 1 + dt * .55, a = Math.sin(t * .3) * dt * .12;
    x.setTransform(z * Math.cos(a), z * Math.sin(a), -z * Math.sin(a), z * Math.cos(a), L / 2, H / 2);
    x.drawImage(c, -L / 2, -H / 2);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = mouvementReduit ? 1 : Math.min(1, dt * 1.7); x.fillStyle = TEINTES[0]; x.fillRect(0, 0, L, H); x.globalAlpha = 1;
    Toune.onde(onde);
    scene?.analyse.getByteTimeDomainData(ondeVoix);
    x.lineWidth = 9; x.lineJoin = 'round';
    x.strokeStyle = TEINTES[2 + Math.floor(t * .8) % 5];
    x.beginPath();
    for (let i = 0; i <= 80; i++) x.lineTo(i / 80 * L, H * (.5 + .1 * Math.sin(i * .16 + t * 1.3) + .06 * Math.sin(i * .37 - t)) + (onde[i * 5] + ondeVoix[i * 5] - 256) / 128 * H * .75);
    x.stroke();
    for (const v of voix.values()) {
      v.age += dt;
      const r = 26 + 9 * Math.sin(v.age * 11) + (1 - v.y) * 22;
      for (let k = 4; k >= 0; k--) { x.fillStyle = k === 4 ? TEINTES[0] : TEINTES[2 + (v.son.degre + k) % 6]; x.beginPath(); x.arc(v.x * L, v.y * H, r * (k + 1) / 3.2, 0, 7); x.fill(); }
    }
  });
  const majToune = () => { const j = Toune.joue(); $('touneBtn').textContent = j ? 'Arrêter la toune' : 'Partir la toune'; $('touneBtn').setAttribute('aria-pressed', j); };
  $('touneBtn').addEventListener('click', () => {
    if (!sonOuvert && !Toune.joue()) return toast('Le son est fermé. Ouvre-le en haut du sous-sol.');
    Toune.joue() ? Toune.arreter() : Toune.partir();
  });
  Toune.surChangement = majToune;
}

// ── Le tarot du pogo ─────────────────────────────────────────
const ARCANES = [
  ['Le Sesto', null, "C'est toi. C'était toi depuis le début."],
  ['Le Cône', '🚧', 'Un détour t\'attend. Il mène à un autre détour.'],
  ['Le Nid-de-poule', '🕳️', 'Tu vas tomber sur quelque chose. Ou dedans.'],
  ['Le Pogo pendu', '🌭', 'Attends encore trente secondes.'],
  ['Les Bas amoureux', '🧦', 'Tu vas trouver ta moitié. Elle est dans la sécheuse.'],
  ['La Tour de lavage', '🧺', 'Ce que tu remets à demain commence à sentir.'],
  ['La Force du cornichon', '🥒', "Tu vas forcer. Quelqu'un d'autre va ouvrir le pot en une seconde."],
  ["L'Ermite du garage", '🔦', 'Cherche la réponse en toi. Sinon, deuxième tablette à gauche.'],
  ['La Tempérance du bain', '🛁', 'Trop chaud, trop froid, trop chaud. Ainsi va la vie.'],
  ['Le Diable aux vaches', '🐄', 'Ça va brasser.'],
  ['La Lune de miel', '🍯', "Quelqu'un pense à toi. Il se demande t'es qui."],
  ['Le Soleil dans face', '☀️', 'Une révélation arrive. Mets de la crème.'],
  ['Le Jugement de ta mère', '👀', 'Elle sait.'],
  ['La Mort du cellulaire', '🪫', 'Un pour cent. Dis ce que t\'as à dire.'],
  ['Le Monde est petit', '🌎', "Tu vas croiser quelqu'un à l'épicerie, en pantoufles."],
  ["L'Étoile du match", '⭐', 'Troisième étoile. Sur deux joueurs.'],
  ['La Roue du Bixi', '🚲', 'La chance tourne. La chaîne débarque.'],
  ['Le Déménagement', '📦', "Le 1er juillet, quelqu'un va te demander de l'aide. Réponds pas."],
  ['Le Char enneigé', '🚗', 'Tu vas pelleter longtemps. Ça va être le char du voisin.'],
];
const ENVERS = ["À l'envers en plus. Ça veut dire la même affaire, mais en pire.", "À l'envers. C'est peut-être toi qui l'es.", "À l'envers. Les esprits sont couchés sur le dos."];
const RESUMES = ['En résumé : mets tes bottes.', 'En résumé : fais semblant que tu savais.', 'En résumé : ça va bien aller, à peu près.', 'En résumé : appelle ta mère.', 'En résumé : va te coucher.', 'En résumé : mange avant de partir.'];
function dessinArcane([nom, emoji], graine) {
  const e = [['#e0267d', '#f6a329', '#4a0f6b'], ['#0d7282', '#ffd447', '#45b8cb'], ['#f2501e', '#ffd447', '#1b0736'], ['#4a0f6b', '#45b8cb', '#e0267d'], ['#f6a329', '#fff3d6', '#f2501e']][graine % 5];
  const rayons = Array.from({ length: 18 }, (_, i) => { const p = k => `${(100 + 260 * Math.cos((i * 2 + k) * Math.PI / 18)).toFixed(0)} ${(142 + 260 * Math.sin((i * 2 + k) * Math.PI / 18)).toFixed(0)}`; return `M100 142L${p(0)}L${p(1)}Z`; }).join('');
  const fleur = (r, n, k) => 'M' + Array.from({ length: 90 }, (_, i) => { const a = i / 90 * 2 * Math.PI, q = r * (1 + k * Math.cos(a * n)); return `${(100 + q * Math.cos(a)).toFixed(1)} ${(142 + q * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
  const id = 'tc' + graine, coeur = emoji ? `<text x="100" y="168" font-size="74" text-anchor="middle">${emoji}</text>`
    : `<clipPath id="${id}"><path d="${fleur(50, 8, .05)}"/></clipPath><image href="${hasard(PHOTOS).src}" x="48" y="90" width="104" height="104" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/>`;
  const mots = nom.split(' '), milieu = nom.length > 13 ? Math.ceil(mots.length / 2) : mots.length, lignes = [mots.slice(0, milieu).join(' '), mots.slice(milieu).join(' ')].filter(Boolean);
  return `<svg viewBox="0 0 200 320" aria-hidden="true"><rect width="200" height="320" fill="${e[0]}"/><path d="${rayons}" fill="${e[1]}"/><path d="${fleur(82, 12, .07)}" fill="#1b0736"/><path d="${fleur(74, 12, .07)}" fill="${e[2]}"/><path d="${fleur(62, 8, .06)}" fill="#1b0736"/><path d="${fleur(55, 8, .05)}" fill="#fff3d6"/>${coeur}
    <path d="M0 256q50-16 100 0t100 0v64H0Z" fill="#1b0736"/><g font-family="'Titan One', sans-serif" fill="#ffd447" text-anchor="middle" font-size="19">${lignes.map((l, i) => `<text x="100" y="${lignes.length === 1 ? 296 : 285 + i * 22}">${l}</text>`).join('')}</g><rect x="4" y="4" width="192" height="312" fill="none" stroke="#1b0736" stroke-width="8"/></svg>`;
}
const DOS = `<svg viewBox="0 0 200 320" aria-hidden="true"><rect width="200" height="320" fill="#1b0736"/>${[150, 126, 104, 84, 66, 50, 36, 23, 11].map((r, i) => `<ellipse cx="100" cy="160" rx="${r * .82}" ry="${r}" fill="${TEINTES[2 + i % 5]}"/>`).join('')}<text x="100" y="172" font-size="32" text-anchor="middle">🌭</text><rect x="4" y="4" width="192" height="312" fill="none" stroke="#ffd447" stroke-width="8"/></svg>`;
function brasserTarot() {
  const main = melanger(ARCANES.map((a, i) => ({ a, i, envers: Math.random() < .28 }))).slice(0, 3);
  let vues = 0;
  $('tarotTexte').textContent = 'Trois cartes : avant, astheure, tantôt. Retourne-les. Elles savent déjà.';
  $('tapis').replaceChildren(...main.map(({ a, i, envers }, n) => {
    const quand = ['Avant', 'Astheure', 'Tantôt'][n], b = document.createElement('button'), boite = document.createElement('div');
    boite.className = 'arcane';
    b.type = 'button';
    b.setAttribute('aria-label', `${quand} : retourner la carte`);
    b.innerHTML = `<span class="recto">${DOS}</span><span class="verso${envers ? ' envers' : ''}">${dessinArcane(a, i)}</span>`;
    const p = document.createElement('p');
    p.innerHTML = `<b>${quand}</b>`;
    b.addEventListener('click', () => {
      if (b.classList.contains('vue')) return;
      b.classList.add('vue');
      b.setAttribute('aria-label', `${quand} : ${a[0]}${envers ? ', à l\'envers' : ''}`);
      son(envers ? 'Trombone triste' : 'Boing');
      const texte = a[2] + (envers ? ' ' + hasard(ENVERS) : '');
      p.innerHTML = `<b>${quand} : ${a[0]}</b><br>${texte}`;
      if (++vues < 3) return;
      trophee('tarot');
      setTimeout(() => { $('tarotTexte').textContent = hasard(RESUMES); }, 900);
    });
    boite.append(b, p);
    return boite;
  }));
}
$('tarotBrasser').addEventListener('click', () => { son('Laser cheap'); brasserTarot(); });
brasserTarot();

// ── Peux-tu te parker icitte ? ───────────────────────────────
const PANNEAUX = [
  ['non', '7 h – 9 h 30', 'LUN AU VEN'], ['non', '15 h 30 – 18 h 30', 'EXCEPTÉ TAXIS PIS SESTOS'], ['non', 'EN TOUT TEMPS', '1er AVRIL AU 1er DÉC.'],
  ['non', 'ENTRETIEN', 'MARDI 9 h 30 – 10 h 30, MAIS PAS CELUI-LÀ'], ['non', 'DÉNEIGEMENT', 'QUAND ON VA Y PENSER'], ['non', 'SAUF SUR SEMAINE', 'SAUF LA FIN DE SEMAINE'],
  ['oui', '2 h', 'MAXIMUM, MINIMUM 3 h'], ['oui', 'RÉSIDENTS', 'MUNIS D\'UN POGO, SECTEUR 14'], ['oui', 'LIVRAISON', 'DE DIVANS SEULEMENT'], ['oui', 'LES DEUX BORDS', 'MAIS PAS EN MÊME TEMPS'],
  ['oui', 'VISITEURS', 'QUI RESTENT PAS LONGTEMPS'], ['cone', 'TRAVAUX', 'FIN PRÉVUE : 14 DÉGELEMBRE'], ['cone', 'DÉTOUR', 'VERS UN AUTRE DÉTOUR'],
];
const AMENDES = ["La flèche voulait dire l'autre bord.", "C'était écrit en arrière du poteau.", 'Tu dépassais de quatre pouces.', 'Le règlement a changé pendant que tu lisais.', "C'est mardi quelque part.", "T'étais dans la zone de livraison de divans."];
let contraventions = 0;
function planterPanneaux() {
  const d = new Date();
  $('poteau').innerHTML = melanger(PANNEAUX).slice(0, 4).map(([type, haut, bas], i) => `<div class="panneau ${type}" style="--r:${[-1.5, 1, -.6, 2][i]}deg"><i aria-hidden="true">${type === 'cone' ? '🚧' : 'P'}</i><span><b>${haut}</b>${bas}</span><em aria-hidden="true">${hasard(['⟵', '⟶', '⟷'])}</em></div>`).join('');
  $('parkingTexte').textContent = `On est ${d.toLocaleDateString('fr-CA', { weekday: 'long' })}, il est ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}. T'as dix secondes, y'a un char en arrière.`;
  $('parkingChoix').innerHTML = '<button class="btn" type="button" data-park="oui">Oui</button><button class="btn pale" type="button" data-park="non">Non</button>';
}
$('parkingChoix').addEventListener('click', e => {
  const choix = e.target.dataset.park;
  if (!choix) return;
  if (choix === 'encore') return planterPanneaux();
  if (choix === 'contester') { $('parkingTexte').textContent = "Ta contestation a été reçue, lue à voix haute, pis tout le bureau a ri. Ça va faire 12 piasses de plus."; piasses(-12); son('Trombone triste'); }
  else if (choix === 'oui' && Math.random() < .1) { $('parkingTexte').textContent = "Oui, t'as le droit. On comprend pas non plus. Voici 20 piasses pour pas que tu le dises à personne."; piasses(20); son('Victoire'); pluieEmoji('🅿️'); }
  else {
    const casse = argentSesto < 94;
    $('parkingTexte').textContent = `${choix === 'non' ? "Bonne réponse. Contravention pareil, pour avoir hésité." : 'Contravention.'} ${hasard(AMENDES)} ${casse ? "T'as pas 94 piasses ? On va garder ton char." : 'Ça fait 94 piasses.'}`;
    piasses(-94);
    son('Klaxon');
    if (++contraventions === 3) trophee('parking');
  }
  $('parkingChoix').innerHTML = `${choix === 'contester' ? '' : '<button class="btn pale" type="button" data-park="contester">Contester</button>'}<button class="btn" type="button" data-park="encore">Faire le tour du bloc</button>`;
});
planterPanneaux();

// ── L'image magique : un vrai autostéréogramme ───────────────
// Le motif se répète aux 100 px ; dans le mot, il se répète aux 84 px. Le cerveau fait le reste.
const MOTS_CACHES = ['POGO', 'SESTO', 'TOAST', 'CÔNE', 'FRIGO', 'DIVAN'], PERIODE = 100, RELIEF = 16;
let motCache = '', reliefMagique;
async function nouvelleImageMagique() {
  motCache = hasard(MOTS_CACHES.filter(m => m !== motCache));
  try { await document.fonts.load('200px "Titan One"'); } catch {}
  const c = $('magique'), L = c.width, H = c.height, x = c.getContext('2d', { willReadFrequently: true }), m = new OffscreenCanvas(L, H), y = m.getContext('2d', { willReadFrequently: true });
  y.font = '330px "Titan One"';
  const taille = Math.min(329, Math.floor(330 * (L - 190) / y.measureText(motCache).width));   // règle de trois
  y.font = `${taille}px "Titan One"`;
  y.textAlign = 'center'; y.fillStyle = '#fff';
  y.fillText(motCache, L / 2 + 40, H / 2 + taille * .36);
  reliefMagique = y.getImageData(0, 0, L, H).data;
  const ondes = Array.from({ length: 13 }, () => [1 + Math.floor(Math.random() * 9), (Math.random() - .5) * .34, Math.random() * 7]);
  const encres = melanger(TEINTES.slice(0, 9)).slice(0, 6).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  const sortie = x.createImageData(L, H), o = sortie.data, rang = new Uint8Array(L);
  let debut = 0;
  for (let j = 0; j < H; j++) {
    // par petites bouchées, pour pas figer la page
    if (performance.now() - debut > 8) { await new Promise(r => setTimeout(r)); debut = performance.now(); }
    for (let i = 0; i < L; i++) {
      const pas = PERIODE - (reliefMagique[(j * L + i) * 4 + 3] > 127 ? RELIEF : 0);
      if (i < pas) { let s = 0; for (const [k, ky, p] of ondes) s += Math.sin(i * k * 2 * Math.PI / PERIODE + j * ky + p); rang[i] = Math.floor(((s * .55 + Math.random() * .7) % 6 + 6) % 6); }
      else rang[i] = rang[i - pas];
      const e = encres[rang[i]], k = (j * L + i) * 4;
      o[k] = e[0]; o[k + 1] = e[1]; o[k + 2] = e[2]; o[k + 3] = 255;
    }
  }
  x.putImageData(sortie, 0, 0);
  $('magiqueTexte').textContent = "Regarde à travers l'écran, comme quand on te parle d'assurances. Y'a un mot en relief. Pour vrai, cette fois.";
  $('magiqueChoix').innerHTML = melanger([motCache, ...melanger(MOTS_CACHES.filter(k => k !== motCache)).slice(0, 2)]).map(k => `<button class="btn" type="button">${k}</button>`).join('')
    + '<button class="btn pale" type="button" data-rien>Rien, vous riez de moi</button>';
}
$('magiqueChoix').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.textContent === motCache) {
    $('magiqueTexte').textContent = `OUI ! « ${motCache} » ! Tu peux décroiser les yeux. Tu peux, hein ?`;
    son('Victoire'); trophee('magique');
    $('magiqueChoix').innerHTML = '';
    await pause(3200);
    return nouvelleImageMagique();
  }
  son('Prout');
  if (!('rien' in b.dataset)) { $('magiqueTexte').textContent = 'Non. Colle ton nez sur l\'écran, pis recule lentement. Oui, comme un sesto.'; return; }
  // on montre le mot un instant, pour prouver qu'on riait pas
  const x = $('magique').getContext('2d'), im = x.getImageData(0, 0, 900, 480), avant = new Uint8ClampedArray(im.data);
  for (let i = 3; i < im.data.length; i += 4) if (reliefMagique[i] < 128) for (let k = 1; k < 4; k++) im.data[i - k] *= .18;
  x.putImageData(im, 0, 0);
  $('magiqueTexte').textContent = "On te jure que non. Regarde. C'était là pendant tout ce temps-là.";
  await pause(1700);
  x.putImageData(new ImageData(avant, 900, 480), 0, 0);
});
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); nouvelleImageMagique(); } }, { rootMargin: '500px' }).observe($('magique'));

// ── Appelle un objet ─────────────────────────────────────────
const OBJETS = [
  { nom: 'Ton toaster', ton: 1.7, dit: "Allo ? C'est ton toaster. As-tu deux minutes ?", choix: [
    ['Oui', "Bon. C'est pas moi qui a brûlé la toast. C'est toi qui a mis ça à 6."], ['Non', "C'est long, hein, attendre après quelqu'un ? Ben c'est ça mes matins."]] },
  { nom: 'Un bas gauche', ton: 1.9, dit: 'Allo, je cherche mon frère. Gris, un peu troué, ben sensible.', choix: [
    ["Je l'ai pas vu", 'Menteur. Tu le portes.'], ['Décris-le mieux', 'Y sent comme toi.']] },
  { nom: 'Un cône orange', ton: .9, dit: "Allo ? C'est le cône. Ça fait onze ans que je suis icitte. Je m'ennuie.", choix: [
    ["Qu'est-ce que tu gardes ?", "Personne le sait. J'ai demandé. Y'ont envoyé un autre cône."], ['Va-t\'en chez vous', "Chez nous, c'est icitte. Pis à côté. Pis toute la rue."]] },
  { nom: 'Toi, dans 20 minutes', ton: 1, dit: "C'est toi, dans vingt minutes. J'ai pas beaucoup de temps. Enfin, j'en ai vingt minutes de moins que toi.", choix: [
    ["Qu'est-ce qui s'en vient ?", "Rien. T'es encore sur ce site-là."], ['Prouve-le', 'Tu vas dire « ben voyons donc ». Attends... Voilà.']] },
  { nom: 'Le frigo', ton: .2, dit: "C'est le frigo. Ça fait neuf fois que tu m'ouvres à soir. J'ai pas changé.", choix: [
    ['T\'as-tu du fromage ?', "Tu l'as mangé debout, à onze heures, dans le noir. On en a jamais reparlé."], ['Désolé', "C'est beau. Mais ferme la porte, d'abord."]] },
  { nom: 'Le nid-de-poule', ton: .3, dit: "Salut, c'est le nid-de-poule en avant de chez vous. On s'est frappés ce matin.", choix: [
    ['Tu m\'as magané un pneu', "Pis moi, tu penses que ça m'a rien fait ? J'ai grandi."], ['Quand est-ce qu\'y te bouchent ?', "Au printemps. Ça fait six printemps."]] },
  { nom: 'La réalité', ton: 1.1, dit: 'Bonjour, ici la réalité. On a perdu le contact tantôt. Voulez-vous vous rebrancher ?', choix: [
    ['Oui', "Parfait. Ça va être plate, vous allez voir.", () => Realite.choisir(100)], ['Non', "C'est ce qu'on pensait. Bonne journée."]] },
  { nom: 'Le pogo que vous tentez de joindre', ton: .6, dit: 'Le pogo que vous tentez de joindre est présentement gelé. Rappelez dans trente secondes.', choix: [
    ['Attendre', 'Bip. Bip. Bip. Encore un peu. Bip.'], ['Laisser un message', 'La boîte vocale est pleine. De moutarde.']] },
];
const parles = new Set();
let filObjets = [];
const prochainObjet = () => { if (!filObjets.length) filObjets = melanger(OBJETS); return filObjets.pop(); };
function converser(zone, objet, fin) {
  const dire = t => { const p = document.createElement('p'); p.innerHTML = `<b>${objet.nom}</b><br>« ${t} »`; parler(t, objet.ton, 1.02); return p; };
  const actions = document.createElement('div');
  actions.className = 'actions';
  const boutonFin = () => { const b = document.createElement('button'); b.className = 'btn pale'; b.type = 'button'; b.textContent = 'Raccrocher'; b.onclick = () => { window.speechSynthesis?.cancel(); fin(); }; return b; };
  actions.append(...objet.choix.map(([texte, reponse, effet]) => {
    const b = document.createElement('button');
    b.className = 'btn'; b.type = 'button'; b.textContent = texte;
    b.onclick = () => {
      actions.replaceChildren(boutonFin());
      zone.replaceChildren(dire(reponse), actions);
      effet?.();
      if (parles.add(objet.nom).size === 3) trophee('telephone');
    };
    return b;
  }));
  zone.replaceChildren(dire(objet.dit), actions);
}
$('cadran').innerHTML = `<svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="106" fill="#1b0736"/><circle cx="110" cy="110" r="96" fill="#fff3d6"/><g class="tourne"><circle cx="110" cy="110" r="88" fill="#1b0736"/><circle cx="110" cy="110" r="80" fill="#f2501e"/>
  ${Array.from({ length: 10 }, (_, i) => { const a = (i * 30 - 60) * Math.PI / 180, x = 110 + 57 * Math.cos(a), y = 110 + 57 * Math.sin(a); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14.5" fill="#fff3d6"/><text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" font-family="'Titan One'" font-size="17" text-anchor="middle" fill="#1b0736">${(i + 1) % 10}</text>`; }).join('')}</g><circle cx="110" cy="110" r="31" fill="#1b0736"/><text x="110" y="122" font-size="33" text-anchor="middle">🌭</text></svg>`;
const auRepos = () => { $('appel').innerHTML = "<p>Signale n'importe quoi. C'est sûr que quelque chose va répondre.</p>"; $('cadran').disabled = false; };
auRepos();
$('cadran').addEventListener('click', async () => {
  $('cadran').disabled = true;
  $('appel').innerHTML = '<p>Ça sonne...</p>';
  $('cadran').classList.add('compose');
  if (sonOuvert) { reveiller(); for (let i = 0; i < 12; i++) note({ f: 900, t: i * .09, d: .02, type: 'square', v: .05 }); [1.3, 2.3].forEach(t => [440, 480].forEach(f => note({ f, t, d: .75, v: .07, tremble: 0 }))); }
  await pause(2900);
  $('cadran').classList.remove('compose');
  converser($('appel'), prochainObjet(), auRepos);
});
// Des fois, c'est eux autres qui appellent
function appelEntrant() {
  if (document.querySelector('.entrant')) return;
  const o = prochainObjet(), d = document.createElement('div');
  d.className = 'entrant'; d.dataset.calme = '';
  d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Appel entrant');
  d.innerHTML = `<p>☎️ <b>${o.nom}</b> t'appelle.</p><div class="actions"><button class="btn" type="button">Répondre</button><button class="btn pale" type="button">Laisser sonner</button></div>`;
  const [oui, non] = d.querySelectorAll('button'), partir = () => d.remove();
  oui.onclick = () => { clearTimeout(tanne); converser(d, o, partir); };
  non.onclick = partir;
  const tanne = setTimeout(partir, 16000);
  document.body.append(d);
  // seulement si le navigateur a déjà le droit de faire du bruit
  if (sonOuvert && audio?.state === 'running') [0, 1].forEach(t => [440, 480].forEach(f => note({ f, t, d: .7, v: .05 })));
}
setTimeout(function relance() { if (!occupe() && delique() && !document.querySelector('.pub, .biscuits')) appelEntrant(); setTimeout(relance, 150000); }, 95000);

// ── Traducteur français-sesto ────────────────────────────────
const GARDES = new Set(('le la les un une des du de au aux et ou où mais donc ni car que qui quoi dont ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs je tu il elle on nous vous ils elles me te se lui y en ne pas plus moins très trop '
  + 'ben pis avec sans pour par dans sur sous chez vers est es suis sommes êtes sont était étais étaient ai as a avons avez ont va vas vais vont oui non si comme quand tout tous toute '
  + 'moi toi eux depuis pendant jamais toujours encore aussi bien mal peu rien chaque quel quelle pourquoi parce deux trois').split(' '));
const DETERMINANTS = new Set(('le la les un une des du au aux ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs').split(' '));
const FEMININS = new Set(['la', 'une', 'ma', 'ta', 'sa', 'cette']), PLURIELS = new Set(['les', 'des', 'mes', 'tes', 'ses', 'ces', 'nos', 'vos', 'leurs', 'aux', 'deux', 'trois']);
const FINALES = [[/ments?$/, 'sestement'], [/[ts]ions?$/, 'sestation'], [/euses?$/, 'sesteuse'], [/eurs?$/, 'sesteur'], [/iques?$/, 'sestique'], [/[ai]bles?$/, 'sestable'], [/aient$/, 'sestaient'], [/ait$/, 'sestait'], [/ais$/, 'sestais'],
  [/erai$/, 'sesterai'], [/eras?$/, 'sestera'], [/erons$/, 'sesterons'], [/eront$/, 'sesteront'], [/ez$/, 'sestez'], [/ons$/, 'sestons'], [/er$/, 'sester'], [/ées?$/, 'sestée'], [/és?$/, 'sesté'], [/ir$/, 'sestir'], [/ant$/, 'sestant']];
const VERBALES = /(aient|ait|ais|erai|era|erons|eront|ez|ons|er|ir|ant)$/;
const ELISIONS = { l: 'le ', d: 'de ', j: 'je ', m: 'me ', t: 'te ', s: 'se ', n: 'ne ', qu: 'que ', c: 'ce ' };
function motSesto(mot, avant, pluriel, nom) {
  const m = mot.toLowerCase();
  if (GARDES.has(m) || m.length < 3 || /^sest/.test(m)) return mot;
  // après « le » ou « mon », c'est un nom : « l'hiver » fait « le sesto », pas « le sester »
  let r = FINALES.find(([f, v]) => f.test(m) && !(nom && VERBALES.test(v)))?.[1] ?? (FEMININS.has(avant) ? 'sestache' : 'sesto');
  if (pluriel && /[sx]$/.test(m) && !VERBALES.test(r)) r += 's';
  return mot === mot.toUpperCase() ? r.toUpperCase() : /^\p{Lu}/u.test(mot) ? majuscule(r) : r;
}
function traduire(texte) {
  let avant = '', pluriel = false;
  return texte.replace(/(?:(qu|[ldjmtsnc])(['’]))?(\p{L}+)/giu, (tout, el, apo, mot) => {
    pluriel = PLURIELS.has(avant) || (pluriel && /[sx]$/i.test(mot));
    const r = motSesto(mot, avant, pluriel, /^l$/i.test(el ?? '') || (!el && DETERMINANTS.has(avant)));
    avant = mot.toLowerCase();
    if (!el) return r;
    if (r === mot) return el + apo + mot;
    const e = ELISIONS[el.toLowerCase()];   // devant « sesto », plus besoin d'élision
    return (/^\p{Lu}/u.test(el) ? majuscule(e) : e) + r;
  });
}
const EXEMPLES = ["J'ai oublié mon lunch dans l'autobus.", 'Passe-moi la moutarde, vite.', "L'amour, c'est comme une laveuse : ça brasse.", 'Je cherche une place de stationnement depuis novembre.'];
$('tradEntree').placeholder = hasard(EXEMPLES);
const majTrad = () => { $('tradSortie').textContent = traduire($('tradEntree').value.trim() || $('tradEntree').placeholder); };
$('tradEntree').addEventListener('input', () => { majTrad(); if ($('tradEntree').value.trim().split(/\s+/).length > 3) trophee('bilingue'); });
$('tradDire').addEventListener('click', () => {
  if (!sonOuvert) return toast('Le son est fermé. Ouvre-le en haut du sous-sol.');
  if (!parler($('tradSortie').textContent, hasard([.2, .7, 1.5, 2]), .92)) toast("Ton appareil a pas de voix en français. Lis-le fort, avec conviction.");
});
$('tradCopier').addEventListener('click', () => copier(`${$('tradSortie').textContent} (traduit du français) https://sestosociety.com/#dimension`, "Copié. Envoie ça à quelqu'un, sans explication."));
majTrad();

// ── Lecteur d'aura ───────────────────────────────────────────
const AURAS = [
  ['beige salle d\'attente', 'Rassurante. Personne s\'en souvient.', ['#e8d7b5', '#c9b28a', '#8f7a58']], ['moutarde de Dijon', "Tu te penses fancy. T'es une moutarde.", ['#ffd447', '#d9a21b', '#8a6200']],
  ['turquoise piscine hors terre', 'Profonde. Jusqu\'à quatre pieds.', ['#8be4ee', '#45b8cb', '#0d7282']], ['orange cône', 'Tout le monde fait un détour pour pas te frapper.', ['#ffb347', '#f2501e', '#fff3d6']],
  ['brun préfini', 'Chaleureuse, mais faut pas la licher.', ['#a86a35', '#6b401d', '#2d1808']], ['vert oublié dans le frigo', "Y'a de la vie là-dedans.", ['#b8e06a', '#5f9c2e', '#24501a']],
  ['gris minou de sécheuse', 'Douce. Très inflammable.', ['#c9c6d1', '#8d889b', '#4d485c']], ['transparente', "On voit le mur à travers. C'est le mur qui a une aura.", ['#fff3d6', '#e6f6f8', '#ffffff']],
  ['rose gomme balloune', "T'éclates pour rien, pis après tu colles.", ['#ff8fb0', '#e0267d', '#4a0f6b']], ['bleu écran de la mort', 'Un problème est survenu. Redémarrez.', ['#3b6cf0', '#1b34b8', '#0a1650']],
];
{
  const b = $('aura'), DUREE = 2800;
  let depart = 0, boucle = 0;
  const poser = (p, c) => { b.style.setProperty('--p', p); (c || ['#e0267d', '#f6a329', '#45b8cb']).forEach((v, i) => b.style.setProperty('--a' + i, v)); };
  poser(0);
  const lire = () => {
    const [nom, sens, couleurs] = hasard(AURAS);
    depart = 0; poser(1, couleurs);
    $('auraTexte').innerHTML = `Ton aura est <b>${nom}</b>. ${sens}`;
    b.firstChild.textContent = 'Encore';
    son('Micro-ondes'); trophee('aura');
  };
  const tic = () => {
    if (!depart) return;
    const p = (performance.now() - depart) / DUREE;
    if (p >= 1) return lire();
    poser(p);
    b.firstChild.textContent = p < .4 ? 'Lâche pas' : p < .75 ? 'Ça chatouille ?' : 'Presque';
    boucle = requestAnimationFrame(tic);
  };
  const debut = () => { if (depart) return; depart = performance.now(); $('auraTexte').textContent = 'Lecture en cours. Pense à rien. Ça devrait bien aller.'; tic(); };
  const lacher = () => { if (!depart) return; depart = 0; cancelAnimationFrame(boucle); poser(0); b.firstChild.textContent = 'Garde ton pouce icitte'; $('auraTexte').textContent = "T'as lâché trop vite. Ton aura est partie en courant."; };
  b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); debut(); });
  ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, lacher));
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); debut(); } });
  b.addEventListener('keyup', lacher);
  b.addEventListener('blur', lacher);
  b.addEventListener('contextmenu', e => e.preventDefault());
}

// ── Les yeux du préfini : on peut les piquer ─────────────────
// Mêmes formules que dans le dessin du fond (sestodelique.js)
function hacheMur(x, y) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return (h & 65535) / 65535;
}
$('soussol').addEventListener('click', e => {
  if (!Fond.pret || Fond.dose < .98 || !e.target.matches('.soussol, .ss-dedans, .ss-tete, .arcade, .stock')) return;
  const t = Fond.temps, y = e.clientY - $('soussol').getBoundingClientRect().top, x = e.clientX;
  const qx = (x + Math.sin(y * .0061 + t * .36) * 20 + Math.sin(y * .0137 - t * .21 + x * .002) * 9) / 120, latte = Math.floor(qx);
  const rang = y / 430 + hacheMur(latte, 91), noeud = Math.floor(rang);
  if (hacheMur(latte, noeud) < .5 || Math.abs(qx - latte - .5) * 120 > 46 || Math.abs(rang - noeud - .5) * 430 > 27) return;
  Fond.piquer(latte, noeud);
  son('Boing');
  toast(hasard(['Ayoye! Ça, c\'était mon œil.', 'Le mur pleure. Bravo.', 'Bravo, t\'as piqué un mur dans l\'œil.']));
  trophee('mur');
});
