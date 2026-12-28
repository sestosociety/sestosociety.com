'use strict';
const $ = id => document.getElementById(id);
const hasard = liste => liste[Math.floor(Math.random() * liste.length)];
const pause = ms => new Promise(ok => setTimeout(ok, ms));
const dateLongue = d => d.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
const argent = n => n.toFixed(2).replace('.', ',') + ' $';
const COULEURS = ['#e4473b', '#ffd447', '#f6a329', '#58c7d8', '#7ccb5a', '#ff8fb0'];
const AIMANTS = ['#f6a329', '#e4473b', '#45b8cb', '#ffd447', '#7ccb5a'];

// Le stockage peut être bloqué (navigation privée) : le site marche pareil
const memoire = {
  lire(cle, defaut) { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } },
  ecrire(cle, valeur) { try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch {} },
};

// Toutes les photos à plat ; l'ancre d'une fiche ressemble à « dom-2 »
const PHOTOS = SESTOS.flatMap(s => s.photos.map((p, i) => ({
  ...p, id: `${s.id}-${i + 1}`, sesto: s, src: 'images/' + p.fichier, nomComplet: `${s.nom} :: ${s.titre}`,
})));
const parId = id => PHOTOS.find(p => p.id === id);
const portrait = s => PHOTOS.find(p => p.sesto === s).src;

// ── Les fiches faites par la machine à sestos (js/machine.js) ──
// Celles de tout le monde sont dans js/ajouts.js, les tiennes dans la mémoire du navigateur.
// Leur texte finit dans du HTML : on garde juste ce qui peut être rien d'autre que du texte.
const texteSur = (t, max) => String(t ?? '').replace(/"/g, "'").replace(/&/g, ' et ').replace(/[<>`\\\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
function verifierFiche(f) {
  if (!f || !/^f-[a-z0-9]{6,24}$/.test(f.id) || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(f.sesto)
    || !/^(images\/ajouts\/[a-z0-9-]+\.(webp|jpg)|data:image\/(webp|jpeg);base64,[\w+/]+=*)$/.test(f.image)) return null;
  const tete = Array.isArray(f.tete) && f.tete.length === 4 && f.tete.every(v => v > 0 && v < 1) ? f.tete : [.5, .42, .27, .35];
  return { id: f.id, sesto: f.sesto, nom: texteSur(f.nom, 40) || 'Jean-Personne', titre: texteSur(f.titre, 40) || 'Sesto sans Grade',
    legende: texteSur(f.legende, 60), desc: texteSur(f.desc, 600), image: f.image, tete, date: texteSur(f.date, 10), publiee: +f.publiee || 0 };
}
function adresseDe(image) {                // en blob : sinon chaque <img> traîne 150 Ko de lettres
  if (!image.startsWith('data:')) return image;
  const [type, corps] = image.slice(5).split(';base64,'), s = atob(corps), o = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  return URL.createObjectURL(new Blob([o], { type }));
}
function inscrire(brute) {
  const f = verifierFiche(brute);
  if (!f || parId(f.id)) return null;
  let s = SESTOS.find(x => x.id === f.sesto);
  if (!s) SESTOS.push(s = { id: f.sesto, nom: f.nom, titre: f.titre, neuf: true });
  const p = { id: f.id, sesto: s, src: adresseDe(f.image), legende: f.legende, desc: f.desc, nomComplet: `${s.nom} :: ${s.titre}`, fiche: f };
  const derniere = PHOTOS.findLastIndex(q => q.sesto === s);       // les photos d'un même sesto restent ensemble
  PHOTOS.splice(derniere < 0 ? PHOTOS.length : derniere + 1, 0, p);
  return p;
}
// « frigoFiches », pas « sesto… » : le bouton « Tout remettre à zéro » a pas le droit d'y toucher
let mesFiches = memoire.lire('frigoFiches', []);
if (!Array.isArray(mesFiches)) mesFiches = [];
const decroches = new Set(memoire.lire('frigoDecroches', []));       // enlevées tantôt, mais le site en ligne le sait peut-être pas encore
for (const f of [...(window.AJOUTS || []), ...mesFiches]) { try { if (!decroches.has(f.id)) inscrire(f); } catch {} }

// ── Confettis ────────────────────────────────────────────────
// Le canevas est un popover pour passer par-dessus les fenêtres ouvertes.
const toile = document.createElement('canvas');
toile.id = 'confettis';
toile.setAttribute('popover', 'manual');
toile.setAttribute('aria-hidden', 'true');
document.body.append(toile);
const tirer = window.confetti && toile.showPopover
  ? confetti.create(toile, { resize: true, disableForReducedMotion: true }) : null;
let tirsActifs = 0;
function confettis(x = innerWidth / 2, y = innerHeight / 2, options = {}) {
  if (!tirer) return;
  requestAnimationFrame(async () => {
    if (toile.matches(':popover-open')) toile.hidePopover();
    toile.showPopover();
    tirsActifs++;
    await tirer({
      particleCount: innerWidth < 600 ? 80 : 150, spread: 90,
      origin: { x: x / innerWidth, y: y / innerHeight }, ...options,
    });
    if (--tirsActifs === 0 && toile.matches(':popover-open')) toile.hidePopover();
  });
}
// Un seul écouteur pour tous les boutons du site
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.closest('[data-calme]')) return; // data-calme : pas de confettis à chaque clic
  const r = b.getBoundingClientRect();
  e.detail ? confettis(e.clientX, e.clientY) : confettis(r.x + r.width / 2, r.y + r.height / 2);
}, true);

let minuterieToast;
function toast(texte) {
  const t = $('toast');
  // Dans la fenêtre ouverte s'il y en a une, sinon il serait caché derrière
  (document.querySelector('dialog[open]') || document.querySelector('.beante #dedans') || document.body).append(t);
  t.textContent = texte.replace(/« /g, '«\u00a0').replace(/ (?=[»?!:;])/g, '\u00a0');   // pas de guillemet tout seul en bout de ligne
  t.classList.add('on');
  clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => t.classList.remove('on'), 3200);
}

// ── Titre en lettres aimantées, déplaçables ──────────────────
["T'ES", 'JUSTE', 'UN', 'SESTO'].forEach((mot, m) => {
  const boite = document.createElement('span');
  boite.className = 'mot';
  boite.ariaHidden = 'true';
  [...mot].forEach((car, i) => {
    const l = document.createElement('span');
    l.className = 'lettre';
    l.textContent = car;
    l.style.setProperty('--c', COULEURS[(m * 2 + i) % COULEURS.length]);
    l.style.setProperty('--r', [-13, 8, -5, 15, -9, 5, 11][(m * 3 + i) % 7] + 'deg');
    l.style.setProperty('--h', [0, .07, -.06, .1, -.03][(m + i * 2) % 5] + 'em');
    let x = 0, y = 0;
    l.addEventListener('pointerdown', e => { l.setPointerCapture(e.pointerId); e.preventDefault(); });
    l.addEventListener('pointermove', e => {
      if (!l.hasPointerCapture(e.pointerId)) return;
      x += e.movementX; y += e.movementY;
      l.style.setProperty('--x', x + 'px');
      l.style.setProperty('--y', y + 'px');
    });
    boite.append(l);
  });
  $('aimants').append(boite);
});

// ── Photos ───────────────────────────────────────────────────
function cartePhoto(p, i, legende = p.legende) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'photo';
  b.dataset.photo = p.id;
  b.style.setProperty('--r', [-1.8, 1.4, -0.9, 2][i % 4] + 'deg');
  b.style.setProperty('--aimant', AIMANTS[i % AIMANTS.length]);
  const img = new Image();
  img.loading = 'lazy';
  img.src = p.src;
  img.alt = p.nomComplet;
  const s = document.createElement('span');
  s.textContent = legende;
  b.append(img, s);
  b.addEventListener('click', () => ouvrirFiche(p));
  return b;
}
// Un tas de photos par sesto, posé tout croche : la pose, le penchant pis la hauteur sont pigés à chaque visite
const POSES = { 1: 'ab', 2: 'ab', 3: 'abcd' };
const croche = (a, b) => (a + Math.random() * (b - a)) * (Math.random() < .5 ? -1 : 1);
function deranger(bloc) {
  const photos = bloc.querySelectorAll('.photo, .vide'), n = photos.length;
  bloc.dataset.n = n;
  bloc.dataset.pose = hasard([...POSES[Math.min(n, 3)]]);
  bloc.style.setProperty('--dy', (Math.random() * 5.5).toFixed(2) + 'rem');
  bloc.style.setProperty('--rt', croche(2, 6).toFixed(1) + 'deg');
  photos.forEach((p, i) => { p.style.setProperty('--i', i); p.style.setProperty('--rang', Math.floor(i / 3)); p.style.setProperty('--r', croche(2, 8.5).toFixed(1) + 'deg'); });
}
function monterSesto(s) {
  const bloc = document.createElement('section');
  bloc.className = 'sesto';
  bloc.dataset.id = s.id;
  bloc.innerHTML = `<h3>${s.nom}<small>${s.titre}</small></h3><div class="rangee"></div>`;
  PHOTOS.forEach((p, i) => { if (p.sesto === s) bloc.lastChild.append(cartePhoto(p, i)); });
  deranger(bloc);
  return bloc;
}
SESTOS.forEach(s => $('frigo').append(monterSesto(s)));
$('frigo').insertAdjacentHTML('beforeend', `<section class="sesto manque"><h3>Y'en manque un<small>Ça se peut que ce soit toi</small></h3>
  <div class="rangee"><button class="vide" type="button" data-machine><svg viewBox="0 0 400 300" aria-hidden="true"></svg><span>Ajoute une photo</span></button></div>
  <div class="reserve"><h3>Place réservée : toi</h3>
  <p>Tu pensais t'en sauver ? Il reste de la place sur le frigo.</p>
  <button class="btn" data-quiz type="button">Découvrir mon Sesto intérieur</button></div></section>`);
deranger(document.querySelector('.manque'));

// Clac, sur le frigo : la photo se pose là où elle est rendue. Surtout pas la faire traverser l'écran :
// dix-neuf photos qui volent avec leurs anneaux de couleur, ça faisait clignoter la page au complet.
function claquer(photo, attente = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  photo.animate([{ scale: 1.3, rotate: croche(14, 32) + 'deg' }, { scale: .97, offset: .75 }, { scale: 1 }], { duration: 380, delay: attente, fill: 'backwards', easing: 'ease-in' });
}
// Brasser le frigo : tout le monde change de place, d'un coup sec
function brasserFrigo() {
  const frigo = $('frigo'), blocs = [...frigo.children];
  for (let i = blocs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [blocs[i], blocs[j]] = [blocs[j], blocs[i]]; }
  frigo.append(...blocs);
  frigo.querySelectorAll('.sesto').forEach(deranger);
  frigo.querySelectorAll('.photo, .vide').forEach(p => claquer(p, Math.random() * 420));
  $('brasserFrigo').disabled = true;                       // le temps que ça retombe
  setTimeout(() => { $('brasserFrigo').disabled = false; }, 900);
}

function filtrer(id) {
  $('frigo').classList.toggle('seul', id !== 'all');
  document.querySelectorAll('.sesto').forEach(b => { b.hidden = id !== 'all' && b.dataset.id !== id; });
  document.querySelectorAll('#filtres button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
}
$('filtres').addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtrer(b.dataset.id); });
$('brasserFrigo').addEventListener('click', brasserFrigo);
// Les filtres et le bulletin de vote : un sesto, un bouton. Refaits quand un sesto arrive ou s'en va.
function majListes() {
  const choisi = document.querySelector('#filtres [aria-pressed="true"]')?.dataset.id, vote = document.querySelector('#candidats :checked')?.value;
  $('filtres').innerHTML = '<button type="button" data-id="all">Tous les Sestos</button>' + SESTOS.map(s =>
    `<button type="button" data-id="${s.id}"><img src="${portrait(s)}" alt="">${s.titre}</button>`).join('');
  $('candidats').innerHTML = SESTOS.map(s =>
    `<label><input type="radio" name="vote" value="${s.id}"${s.id === vote ? ' checked' : ''}><img src="${portrait(s)}" alt=""><span>${s.nom}</span></label>`).join('');
  filtrer(SESTOS.some(s => s.id === choisi) ? choisi : 'all');
}
majListes();

let duMoment;
function nouveauMoment() {
  duMoment = hasard(PHOTOS.filter(p => p.sesto !== duMoment?.sesto));
  $('moment').replaceChildren(cartePhoto(duMoment, 3, duMoment.nomComplet));
}
$('autreMoment').addEventListener('click', nouveauMoment);
nouveauMoment();

// ── Compteur ─────────────────────────────────────────────────
const MOQUERIES = [
  "T'es un vrai sesto de perdre ton temps ici!",
  "Encore un sesto de plus? Tu n'as rien de mieux à faire?",
  'Wow, tu continues à regarder? Sesto confirmé!',
  'Ton niveau de sesterie augmente avec chaque clic!',
  "Tu collectionnes les sestos comme d'autres collectionnent les timbres!",
];
const vus = new Set(memoire.lire('sestoVus', []).filter(parId));
function majCompteur() {
  $('compteur').textContent = vus.size < PHOTOS.length
    ? `Sestos vus : ${vus.size} sur ${PHOTOS.length}` : '🎓 Sestos tous vus : réclame ton diplôme';
}
$('compteur').addEventListener('click', () => {
  const reste = PHOTOS.filter(p => !vus.has(p.id));
  reste.length ? ouvrirFiche(hasard(reste)) : ouvrirDiplome('Sesto accompli');
});
majCompteur();

// ── Fiche ────────────────────────────────────────────────────
const PRODUITS = { Print: 14.99, 'T-Shirt': 24.99, Casquette: 19.99 };
function maquette(type, src) {
  const face = (x, y, t, style = '') => `<image href="${src}" x="${x}" y="${y}" width="${t}" height="${t}" preserveAspectRatio="xMidYMin slice" style="${style}"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${{
    Print: `<rect x="12" y="8" width="76" height="84" fill="#f6a329"/><rect x="18" y="14" width="64" height="72" fill="#fff"/>${face(23, 23, 54)}`,
    'T-Shirt': `<path d="M34 10 8 24l9 22 11-5v51h44V41l11 5 9-22-26-14c-5 9-27 9-32 0Z" fill="#45b8cb"/>${face(34, 34, 32)}`,
    Casquette: `<path d="M14 66c-2-62 74-62 72 0Z" fill="#f6a329"/><path d="M12 64c22-9 54-9 76 0 9 5 10 14 7 18-26-13-64-13-90 0-3-4-2-13 7-18Z" fill="#b26d08"/>${face(33, 25, 34, 'clip-path:circle(50%)')}`,
  }[type]}</svg>`;
}
let courante;
function ouvrirFiche(p) {
  courante = p;
  $('ficheImg').src = p.src;
  $('ficheImg').alt = p.nomComplet;
  $('ficheReel').hidden = true;
  $('ficheNom').textContent = p.nomComplet;
  $('ficheDesc').textContent = p.desc;
  window.Machine?.gerer(p);                // publier, décrocher : juste pour les fiches ajoutées
  $('produits').innerHTML = Object.entries(PRODUITS).map(([type, prix]) =>
    `<button type="button" data-type="${type}" aria-label="Ajouter ${type} au panier, ${argent(prix)}">${maquette(type, p.src)}<b>${type}</b><span>${argent(prix)}</span></button>`).join('');
  history.replaceState(null, '', '#' + p.id);
  if (!$('fiche').open) $('fiche').showModal();
  $('fiche').scrollTop = 0;
  const avant = vus.size;
  vus.add(p.id);
  memoire.ecrire('sestoVus', [...vus]);
  majCompteur();
  if (vus.size > avant) {
    toast(vus.size === PHOTOS.length ? 'Tu les as tous vus. Ton diplôme t\'attend en bas à gauche!' : hasard(MOQUERIES));
  }
}
const voisine = pas => ouvrirFiche(PHOTOS[(PHOTOS.indexOf(courante) + pas + PHOTOS.length) % PHOTOS.length]);
$('prec').addEventListener('click', () => voisine(-1));
$('suiv').addEventListener('click', () => voisine(1));
$('fiche').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') voisine(-1);
  if (e.key === 'ArrowRight') voisine(1);
});
$('fiche').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
$('produits').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const ligne = panier.find(a => a.type === b.dataset.type && a.photo === courante.id);
  ligne ? ligne.qte++ : panier.push({ type: b.dataset.type, photo: courante.id, qte: 1 });
  majPanier();
  toast(`${b.dataset.type} ${courante.sesto.nom} dans le panier. Quel goût!`);
});
async function copier(texte, message) {
  try { await navigator.clipboard.writeText(texte); toast(message); }
  catch { toast('Ton navigateur veut pas copier. Même lui est sesto.'); }
}
$('copier').addEventListener('click', () => copier(
  `${hasard(INSULTES)} https://sestosociety.com/#${courante.id}`, 'Lien copié, avec une insulte en prime!'));

document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d) {
    const r = d.getBoundingClientRect(); // clic à l'extérieur seulement
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  } else if (e.target.closest('[data-fermer]')) d.close();
}));

// ── Panier ───────────────────────────────────────────────────
let panier = memoire.lire('sestoPanier', []).filter(a => PRODUITS[a.type] && parId(a.photo) && a.qte > 0);
function majPanier() {
  memoire.ecrire('sestoPanier', panier);
  const nb = panier.reduce((t, a) => t + a.qte, 0);
  $('cartCount').textContent = nb;
  $('cartCount').hidden = !nb;
  $('cartBtn').setAttribute('aria-label', `Voir le panier (${nb})`);
  $('total').textContent = argent(panier.reduce((t, a) => t + a.qte * PRODUITS[a.type], 0));
  $('panierContenu').innerHTML = panier.map((a, i) => {
    const p = parId(a.photo);
    return `<div class="article">${maquette(a.type, p.src)}<div><strong>${a.type}${a.qte > 1 ? ' × ' + a.qte : ''}</strong><br>${p.nomComplet}<br>${argent(a.qte * PRODUITS[a.type])}</div>
      <button type="button" data-retirer="${i}" aria-label="Retirer ${a.type} ${p.sesto.nom}">✕</button></div>`;
  }).join('') || '<p>Votre panier est vide. Clique sur une photo pour porter un sesto sur ton chandail.</p>';
}
majPanier();
$('cartBtn').addEventListener('click', () => $('panier').showModal());
$('panierContenu').addEventListener('click', e => {
  const b = e.target.closest('[data-retirer]');
  if (b) { panier.splice(+b.dataset.retirer, 1); majPanier(); }
});
$('vider').addEventListener('click', () => { panier = []; majPanier(); });
$('commander').addEventListener('click', async () => {
  if (!panier.length) return toast('Votre panier est vide ! Commander du vide, ça c\'est sesto.');
  const b = $('commander');
  b.disabled = $('vider').disabled = true;
  for (const m of ["Consultation de l'oracle sesto...", 'Recalibrage du sesto-mètre...', "Vérification du niveau d'absurdité...",
    'Application du vernis à sesterie...', 'Recherche de chaussettes perdues...', 'Presque là, courage !']) {
    b.textContent = m;
    await pause(1000);
  }
  b.textContent = "Ben non, t'es juste un sesto 🙃😘";
  confettis();
  await pause(3500);
  b.textContent = 'Passer la commande';
  b.disabled = $('vider').disabled = false;
});

// ── Phrases : on fait le tour avant de se répéter ────────────
let pige = [];
function nouvellePhrase() {
  if (!pige.length) pige = [...PHRASES];
  $('phrase').textContent = pige.splice(Math.floor(Math.random() * pige.length), 1)[0];
}
$('phraseBtn').addEventListener('click', nouvellePhrase);
nouvellePhrase();

// ── Quiz ─────────────────────────────────────────────────────
let partie = 0; // invalide l'analyse en cours si on recommence ou ferme
document.querySelectorAll('[data-quiz]').forEach(b => b.addEventListener('click', commencerQuiz));
$('quiz').addEventListener('close', () => partie++);
function commencerQuiz() {
  const pointage = {};
  const cette = ++partie;
  if (!$('quiz').open) $('quiz').showModal();
  const poser = n => {
    if (n === QUIZ.length) return analyser(pointage, cette);
    const { q, r } = QUIZ[n];
    $('quizContenu').innerHTML = `<p>Question ${n + 1} sur ${QUIZ.length}, environ</p><p class="question">${q}</p><div class="reponses"></div>`;
    [...r].sort(() => Math.random() - .5).forEach(([texte, id]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = texte;
      b.addEventListener('click', () => { pointage[id] = (pointage[id] || 0) + 1; poser(n + 1); });
      $('quizContenu').lastChild.append(b);
    });
    $('quizTitre').focus();
  };
  poser(0);
}
async function analyser(pointage, cette) {
  $('quizContenu').innerHTML = '<p class="question" aria-live="polite"></p>';
  for (const m of ['On compte sur nos doigts...', 'On recommence, on a perdu le compte...', 'On demande à un autre sesto...']) {
    $('quizContenu').firstChild.textContent = m;
    await pause(1100);
    if (cette !== partie) return;
  }
  const max = Math.max(...Object.values(pointage)), gagnant = hasard(Object.keys(pointage).filter(id => pointage[id] === max));     // une seule pige, même à égalité
  const neufs = SESTOS.filter(x => x.neuf);                  // les nouveaux ont pas de question à eux : ils pigent dans le tas
  const s = Math.random() < neufs.length / SESTOS.length ? hasard(neufs) : SESTOS.find(x => x.id === gagnant);
  const p = hasard(PHOTOS.filter(x => x.sesto === s));
  $('quizContenu').innerHTML = `<div class="resultat"><img src="${p.src}" alt="${s.nom}"><div><h3>T'es un ${s.titre}!</h3>
    <p>Comme ${s.nom}. Compatibilité : ${90 + Math.floor(Math.random() * 40)}&nbsp;%. Toutes nos condoléances.</p></div></div>
    <div class="actions"><button class="btn" type="button" id="qDiplome">Avoir mon diplôme</button>
    <button class="btn pale" type="button" id="qCopier">Copier mon résultat</button>
    <button class="btn pale" type="button" id="qEncore">Recommencer</button></div>`;
  $('qDiplome').onclick = () => { $('quiz').close(); ouvrirDiplome(s.titre); };
  $('qCopier').onclick = () => copier(`Je suis un ${s.titre}, comme ${s.nom}. Pis toi, quel Sesto es-tu ? https://sestosociety.com/#quiz`, 'Résultat copié. Assume, maintenant.');
  $('qEncore').onclick = commencerQuiz;
  confettis();
}

// ── Diplôme ──────────────────────────────────────────────────
let titreDiplome = 'Sesto accompli';
const nomDiplome = () => {
  const n = $('diplomeNom').value.trim() || 'Mystère';
  return /^jean\b/i.test(n) ? n : 'Jean-' + n;
};
async function dessinerDiplome() {
  const c = $('diplomeCanvas'), x = c.getContext('2d');
  const logo = document.querySelector('.logo img');
  try { await Promise.all([document.fonts.load('700 90px Caveat'), document.fonts.load('30px Nunito'), logo.decode()]); } catch {}
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 850);
  x.strokeStyle = '#f6a329'; x.lineWidth = 26; x.strokeRect(28, 28, 1144, 794);
  x.strokeStyle = '#45b8cb'; x.lineWidth = 6; x.strokeRect(58, 58, 1084, 734);
  x.drawImage(logo, 409, 90);
  x.textAlign = 'center';
  const ligne = (texte, y, taille, police, couleur = '#17343a') => {
    x.fillStyle = couleur;
    do { x.font = `${police === 'Caveat' ? 700 : 400} ${taille}px ${police}`; } while (x.measureText(texte).width > 1000 && --taille > 20);
    x.fillText(texte, 600, y);
  };
  ligne('Diplôme officiel de sesterie', 315, 74, 'Caveat');
  ligne('décerné sans aucune hésitation à', 375, 30, 'Nunito');
  ligne(nomDiplome(), 490, 120, 'Caveat', '#a85f00');
  ligne('pour avoir atteint le grade de', 555, 30, 'Nunito');
  ligne(titreDiplome, 640, 76, 'Caveat', '#12687a');
  ligne("Valide partout où il y a un micro-ondes. T'es juste un sesto, pis c'est correct !", 715, 27, 'Nunito');
  ligne(`Signé dans une cuisine, le ${dateLongue(new Date())}`, 762, 25, 'Nunito');
  x.font = '80px sans-serif';
  x.fillText('🤪', 170, 200); x.fillText('🤪', 1030, 200);
}
function ouvrirDiplome(titre) {
  titreDiplome = titre;
  if (!$('diplome').open) $('diplome').showModal();
  dessinerDiplome();
}
$('diplomeNom').addEventListener('input', dessinerDiplome);
$('diplomeDl').addEventListener('click', () => {
  try {
    const a = document.createElement('a');
    a.href = $('diplomeCanvas').toDataURL('image/png');
    a.download = 'diplome-sesto.png';
    a.click();
    toast('Diplôme téléchargé. Mets-le sur ton frigo.');
  } catch { toast('Le téléchargement marche juste sur le vrai site.'); }
});

// ── Élection (truquée, évidemment) ───────────────────────────
$('election').addEventListener('submit', async e => {
  e.preventDefault();
  const choix = SESTOS.find(s => s.id === new FormData(e.target).get('vote'));
  if (!choix) return toast('Faut choisir quelqu\'un avant de voter, sesto.');
  const b = e.target.querySelector('.btn'), r = $('resultats');
  b.disabled = true;
  for (const m of ['Dépouillement du bulletin...', 'On a échappé la boîte de scrutin...', 'Recomptage judiciaire...']) {
    r.innerHTML = `<p>${m}</p>`;
    await pause(1200);
  }
  const mois = new Date().toLocaleDateString('fr-CA', { month: 'long', year: 'numeric' });
  const voix = 4000 + Math.floor(Math.random() * 900);
  r.innerHTML = `<div class="barre toi" style="--w:100%"><strong>Toi</strong>, ${voix.toLocaleString('fr-CA')} votes<i></i></div>
    <div class="barre" style="--w:1%"><strong>${choix.nom}</strong>, 1 vote (le tien)<i></i></div>
    <p class="verdict">Félicitations, c'est toi le Sesto ${/^[ao]/.test(mois) ? "d'" : 'de '}${mois}!</p>
    <p>Le résultat est final. Le pogo a dégelé pendant le recomptage.</p>`;
  b.disabled = false;
  confettis();
  son('Bravo mou');
});

// ── Lumière du frigo ─────────────────────────────────────────
$('themeToggle').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('sestoTheme', t); } catch {}
});

// ── Mode ultra sesto ─────────────────────────────────────────
let clics = [], touches = '';
function ultra() {
  if (document.body.classList.contains('ultra')) return;
  document.body.classList.add('ultra');
  toast('MODE ULTRA SESTO');
  const formes = window.confetti?.shapeFromText ? ['🤪', '🌭', '🧦'].map(text => confetti.shapeFromText({ text, scalar: 3 })) : undefined;
  [.2, .5, .8].forEach(x => confettis(innerWidth * x, innerHeight * .4, formes && { shapes: formes, scalar: 3, particleCount: 40 }));
  setTimeout(() => document.body.classList.remove('ultra'), 7000);
}
$('logo').addEventListener('click', () => {
  clics = [...clics.filter(t => Date.now() - t < 2500), Date.now()];
  if (clics.length >= 5) { clics = []; ultra(); }
});
document.addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.target.matches('input, textarea')) return;
  touches = (touches + e.key.toLowerCase()).slice(-5);
  if (touches === 'sesto') ultra();
});

// ── Emojis flottants, liens directs, confettis d'accueil ─────
for (let i = 0; i < 12; i++) {
  const s = document.createElement('span');
  s.textContent = hasard(['🤪', '🙃', '😵‍💫', '🫠', '🥴', '😜', '🤣', '🤓', '🤡', '😎', '🤠']);
  s.style.cssText = `left:${Math.random() * 95}%;top:${Math.random() * 92}%;font-size:${18 + Math.random() * 22}px;animation-delay:-${Math.random() * 9}s`;
  $('flotteurs').append(s);
}
function suivreAncre() {
  const id = location.hash.slice(1), p = parId(id);
  if (p) ouvrirFiche(p);
  else if (id === 'quiz' && !$('quiz').open) commencerQuiz();
}
addEventListener('hashchange', suivreAncre);
suivreAncre();
setTimeout(confettis, 700);
