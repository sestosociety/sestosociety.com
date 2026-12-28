'use strict';
// Le sous-sol : widgets inutiles, trophées et surprises.
// Utilise $, hasard, pause, toast, confettis, memoire, SESTOS et PHOTOS de app.js, pis son() de bruits.js.
const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const melanger = liste => {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
};
const occupe = () => document.hidden || !!document.querySelector('dialog[open]');
function pluieEmoji(...emojis) {
  if (!window.confetti?.shapeFromText) return confettis();
  confettis(innerWidth / 2, innerHeight * .4, { shapes: emojis.map(text => confetti.shapeFromText({ text, scalar: 3 })), scalar: 3, particleCount: 45 });
}

// ── Le son : ouvert ou fermé. Les bruits eux-mêmes sont dans bruits.js ──
function majSon() {
  $('sonBtn').textContent = sonOuvert ? '🔊 Son ouvert' : '🔇 Son fermé';
  $('sonBtn').setAttribute('aria-pressed', sonOuvert);
}
function changerSon() {
  sonOuvert = !sonOuvert;
  memoire.ecrire('sestoSon', sonOuvert);
  majSon();
  if (!sonOuvert) { Bruits.taire(); Toune.arreter(); window.speechSynthesis?.cancel(); }
}
$('sonBtn').addEventListener('click', () => { changerSon(); son('Boing'); });
majSon();

// ── Trophées ─────────────────────────────────────────────────
const TROPHEES = {
  descente: ['🪜', 'Rendu ben bas', 'Descendre au sous-sol'],
  bouton: ['🔴', 'A pesé pareil', 'Ignorer une consigne très claire'],
  bouton25: ['🙉', 'Aucune écoute', 'Ignorer la consigne 25 fois'],
  breakers: ['⚡', 'Électricien pas de cartes', 'Allumer tout le panneau en même temps'],
  prout: ['💨', 'Musicien', 'Dix prouts. Félicitations à tes parents.'],
  pepe: ['🧓', 'Harceleur de Pépé', 'Lui poser cinq questions'],
  file: ['🎟️', 'Patient, mais pas brillant', 'Prendre trois numéros'],
  livre: ['✒️', 'Auteur publié', "Signer le livre d'or"],
  tete: ['🎳', 'Pogneur de tête', 'Attraper un sesto qui roule'],
  pogo: ['🌭', 'Ami du pogo', "Achaler l'adjoint dix fois"],
  pubs: ['🪟', 'Ménage du printemps', 'Fermer toutes les fenêtres'],
  biscuit: ['🍪', 'Doigts rapides', 'Réussir à refuser les biscuits'],
  pogne: ['🧤', 'Mains de sesto', 'Pogner 15 sestos'],
  chef: ['👨‍🍳', 'Grand chef', 'Dégeler un pogo à la perfection'],
  feu: ['🔥', 'Pompier volontaire', 'Mettre le feu au pogo'],
  jackpot: ['🎰', 'Riche de rien', 'Trois faces pareilles au casino'],
  casse: ['🪙', 'Cassé comme un clou', 'Recevoir une allocation de sesto'],
  vol: ['🪽', "Contrôleur aérien", 'Passer cinq pogos en volant'],
  course: ['🏁', 'Gambler de sous-sol', 'Gagner un pari sur un sesto'],
  memoire: ['🧠', "S'en est rappelé", 'Finir le jeu de mémoire'],
  captcha: ['🤖', 'Pas un robot', 'Se faire refuser par le captcha'],
  peinture: ['🎨', 'Vie palpitante', 'Regarder la peinture sécher au complet'],
  roche: ['📡', 'Perdant professionnel', 'Perdre cinq fois contre un micro-ondes'],
  deconnecte: ['📵', 'Hors réseau', 'Perdre la connexion à la réalité'],
  mur: ['👁️', 'Doigt dans l\'œil', 'Piquer le mur du sous-sol dans l\'œil'],
  sestophone: ['🎷', 'Musicien cosmique', 'Jouer 60 notes de sestophone'],
  tarot: ['🔮', 'Avenir incertain', 'Se faire tirer au tarot du pogo'],
  affiche: ['🖼️', 'Tête d\'affiche', 'Télécharger une affiche'],
  parking: ['🅿️', 'Vrai Montréalais', 'Ramasser trois contraventions'],
  magique: ['🥴', 'Yeux croches', 'Trouver le mot caché dans l\'image magique'],
  telephone: ['☎️', 'Grande jasette', 'Parler à trois objets'],
  bilingue: ['🗣️', 'Bilingue', 'Traduire une phrase en sesto'],
  aura: ['🌈', 'Transparent', 'Se faire lire l\'aura au complet'],
  cloture: ['⚖️', 'Assis sur la clôture', 'Tenir la réalité à 50 % pile'],
  sestosol: ['🕳️', 'Rendu trop bas', 'Trouver ce qu\'y a en dessous de toute'],
  elevage: ['🐣', 'Éleveur de sestos', 'Remplir le marais de sestos'],
  lancer: ['🤾', 'Lanceur de sesto', 'En lancer un à vingt mètres'],
  zapette: ['📺', 'Roi de la zapette', 'Peser sur les neuf pitons pareils'],
  fabrique: ['🤳', 'Contremaître de la machine', 'Coller un sesto neuf sur le frigo'],
  boucle: ['🔄', 'Le tour du propriétaire', 'Ressortir par en arrière du frigo'],
  frigo: ['🚪', 'Laisse-lui le temps d\'ouvrir', 'Pogner le party dans le frigo'],
  zesto: ['🍺', 'Héros du frigo à bière', 'Sauver la Dernière Frette'],
  metrovania: ['🚇', 'Terminus, tout le monde descend', 'Toucher le fond du congélateur'],
  tupper: ['🏛️', 'Dieu du tupperware', 'Suivre une civilisation jusqu\'au bout'],
  legumes: ['🥬', 'Condoléances', 'Rendre visite à tous les légumes'],
  greve: ['🪧', 'Mauvais patron', 'Mettre le gars de la lumière en grève'],
  illumine: ['✨', 'Dégelé au milieu', 'Rencontrer le Grand Pogo'],
};
const gagnes = new Set(memoire.lire('sestoTrophees', []).filter(t => t in TROPHEES));
function majTrophees() {
  const total = Object.keys(TROPHEES).length;
  // plus t'en as, plus y'a du bruit en arrière du mur
  const n = gagnes.size;
  $('tropheesCompte').textContent = n === total ? 'Tu les as tous. Y\'a une porte, astheure.'
    : `${n} sur ${total}. ${n === total - 1 ? 'Y\'ont arrêté de parler, en arrière du mur.' : n >= total * .8 ? 'Y\'a du monde qui jase en arrière du mur.' : n >= total * .5 ? 'Coudonc, ça sent-tu le BBQ ?' : 'Ça vaut rien, mais il t\'en manque.'}`;
  $('allerDehors').hidden = n < total;
  $('trophees').innerHTML = Object.entries(TROPHEES).map(([id, [e, nom, desc]]) =>
    `<li class="${gagnes.has(id) ? 'oui' : ''}"><span aria-hidden="true">${e}</span><div><b>${gagnes.has(id) ? nom : 'Pas encore'}</b>${desc}</div></li>`).join('');
}
function trophee(id) {
  if (gagnes.has(id)) return;
  gagnes.add(id);
  memoire.ecrire('sestoTrophees', [...gagnes]);
  majTrophees();
  son('Victoire');
  toast(`${TROPHEES[id][0]} Sestrophée : ${TROPHEES[id][1]}`);
  if (gagnes.size === Object.keys(TROPHEES).length) setTimeout(() => Dehors.appeler(), 3500);      // le gros morceau : dehors.js
}
majTrophees();
$('allerDehors').addEventListener('click', () => Dehors.ouvrir());

// ── Vider la boîte à biscuits ────────────────────────────────
// Le site a pas de vrais cookies : tout est dans la mémoire du navigateur, sous des clés « sesto… »
function toutOublier() {
  memoire.ecrire = () => {};           // plus rien s'écrit d'ici au rechargement
  for (const boite of ['localStorage', 'sessionStorage']) {
    try { for (const cle of Object.keys(window[boite])) if (/^sesto/.test(cle)) window[boite].removeItem(cle); } catch {}
  }
}
$('oublier').addEventListener('click', () => {
  const pertes = [
    gagnes.size && (gagnes.size > 1 ? `tes ${gagnes.size} sestrophées` : 'ton seul sestrophée'),
    argentSesto && `tes ${argentSesto} piasses`,
    panier.length && 'ton panier',
    memoire.lire('sestoLivre', []).length && "ta signature dans le livre d'or",
    memoire.lire('sestoCle', '') && 'la clé du frigo',
    'tes réglages (le son, le thème, la réalité)',
  ].filter(Boolean);
  $('oubliTexte').textContent = `Tu perds ${pertes.length > 1 ? `${pertes.slice(0, -1).join(', ')} et ` : ''}${pertes.at(-1)}. Le site va faire comme s'il t'avait jamais vu. Ça se défait pas.${mesFiches.length ? ' Les sestos que t\'as collés sur le frigo, eux, restent là.' : ''}`;
  $('oubli').showModal();
});
$('oubliOui').addEventListener('click', async () => {
  $('oubli').close();
  $('oublier').disabled = true;
  // le pogo mange les sestrophées un par un
  const pleins = [...$('trophees').querySelectorAll('.oui')];
  for (const [i, li] of pleins.entries()) {
    li.scrollIntoView({ block: 'nearest' });
    li.classList.add('mange');
    if (i % 2 === 0) son('Croc');
    $('tropheesCompte').textContent = `${pleins.length - i - 1} sur ${Object.keys(TROPHEES).length}. Le pogo mange toute.`;
    await pause(mouvementReduit ? 0 : Math.min(130, 1800 / pleins.length));
  }
  await pause(pleins.length ? 450 : 0);
  if (await son('Toilette')) { $('tropheesCompte').textContent = 'Pis on tire la chasse.'; await pause(2100); }
  toutOublier();
  try { sessionStorage.setItem('sestoOublie', '1'); } catch {}
  location.replace(location.pathname);
});
try {
  if (sessionStorage.getItem('sestoOublie')) {
    sessionStorage.removeItem('sestoOublie');
    setTimeout(() => toast('Allô! Première fois icitte ? On t\'a jamais vu de notre vie.'), 900);
  }
} catch {}
// Un autre onglet vient de tout effacer : on suit, sinon il réécrirait les vieux sestrophées
addEventListener('storage', e => { if (e.key === 'sestoTrophees' && e.newValue === null) location.reload(); });

// ── Piasses (fausses, évidemment) ────────────────────────────
let argentSesto = memoire.lire('sestoPiasses', 20);
if (!Number.isFinite(argentSesto)) argentSesto = 20;
function piasses(delta = 0) {
  argentSesto = Math.max(0, argentSesto + delta);
  memoire.ecrire('sestoPiasses', argentSesto);
  $('piasses').textContent = `💵 ${argentSesto} piasses sesto (valeur réelle\u00a0: un bouton de culotte)`;
}
piasses();
// Vrai si on a pu payer ; sinon on reçoit une allocation
function payer(prix) {
  if (argentSesto >= prix) { piasses(-prix); return true; }
  piasses(20);
  trophee('casse');
  toast("T'es cassé. Voici 20 piasses d'allocation de sesto.");
  return false;
}

// ── Nouvelles en continu ─────────────────────────────────────
const NOUVELLES = [
  'DERNIÈRE HEURE : un homme retrouve ses lunettes, elles étaient dessus',
  'ÉCONOMIE : le pogo atteint un sommet, redescend, a eu peur',
  'TECHNO : une machine mâche les photos de famille, la famille en redemande',
  'SPORT : match nul entre une chaise de patio et le vent',
  "CIRCULATION : un panier d'épicerie bloque l'allée 4, on contourne par les conserves",
  "SCIENCE : le milieu du burrito serait encore gelé, selon tout le monde",
  'POLITIQUE : le toaster refuse de commenter',
  "CULTURE : la télécommande est entre deux coussins, une suite est prévue",
  'FAITS DIVERS : un bas quitte la sécheuse, sa paire demande des réponses',
  "SANTÉ : manger ses émotions contient trop de sel",
  'VOIRIE : un cône orange fête ses onze ans au même coin de rue',
  'CIRCULATION : le pont est ouvert, personne y croit',
  'MÉTÉO : 40 cm attendus, dont 38 dans ton entrée',
  'LOGEMENT : un nid-de-poule se loue 1 400 $ par mois, chauffé',
  'TRANSPORT : le métro ralentit, y voulait profiter du paysage',
  'COSMOS : la Terre tourne, selon des sources étourdies',
  'DERNIÈRE HEURE : le sous-sol aurait un sous-sol',
  'RECTIFICATION : le sous-sol du sous-sol a un sous-sol lui aussi. On sait pas quand ça arrête',
  'FAUNE : des sestos en liberté aperçus dans le fond, gardez vos pogos à l\'œil',
];
$('nouvelles').innerHTML = `<div>${[0, 1].map(n => NOUVELLES.map(t => `<span${n ? ' aria-hidden="true"' : ''}>${t}</span>`).join('')).join('')}</div>`;

// ── Le bouton ────────────────────────────────────────────────
const REPROCHES = [
  "T'as pesé.", 'On avait dit non.', "C'est écrit dessus, pourtant.", 'Tu sais lire ?', 'Bon. Encore.',
  'Le bouton a un nom. Il s\'appelle Réjean.', 'Réjean a mal.', "Réjean se sauve.", 'Il est pas vite, Réjean.', "Bravo, t'as fait de la peine à un cercle.",
  'Réjean a rapetissé de honte.', 'Encore plus petit.', 'Il a pris des vitamines.', 'Beaucoup trop de vitamines.', 'On a appelé ta mère.',
  'Ta mère a dit que ça l\'étonne pas.', 'Chaque clic réveille un voisin.', 'Le voisin pèse aussi, astheure.', 'Réjean voit des étoiles.', "Y'a plus rien après ça.",
  'Pour vrai, arrête.', 'Dernière chance.', 'Avant-dernière chance.', "C'est la fin.", "Bon. T'es content ? Réjean prend sa retraite.",
];
let pesees = 0;
$('grosBouton').addEventListener('click', () => {
  const b = $('grosBouton').style, n = pesees++ % REPROCHES.length;
  $('grosTexte').textContent = REPROCHES[n];
  son(hasard(['Boing', 'Prout', 'Klaxon', 'Coup de poêle', 'Rot', 'Canard fâché', 'Un gars en chèvre', 'Même gars, cochon']));
  trophee('bouton');
  const poser = (x, y, s, r) => { b.setProperty('--x', x + 'px'); b.setProperty('--y', y + 'px'); b.setProperty('--s', s); b.setProperty('--rot', r + 'deg'); };
  if (n >= 7 && n < 10) poser(Math.random() * 140 - 70, Math.random() * 40 - 20, 1, Math.random() * 60 - 30);
  else if (n === 10) poser(0, 0, .6, 0);
  else if (n === 11) poser(0, 0, .3, 0);
  else if (n === 12) poser(0, 0, 1.2, 0);
  else if (n === 13) poser(0, 0, 1.6, 0);
  else if (n === 18) { poser(0, 0, 1, 720); pluieEmoji('⭐', '💫'); }
  else poser(0, 0, 1, n > 13 ? Math.random() * 30 - 15 : 0);
  if (n === 14 || n === 16) secousse();
  if (n === 17) { sestoQuiRoule(); setTimeout(sestoQuiRoule, 700); setTimeout(sestoQuiRoule, 1400); }
  if (n === 21) ouvrirPub();
  if (n === 24) { trophee('bouton25'); pluieEmoji('🔴', '🏖️'); }
});
function secousse() {
  document.body.classList.add('secousse');
  setTimeout(() => document.body.classList.remove('secousse'), 520);
}

// ── Panneau électrique ───────────────────────────────────────
document.body.insertAdjacentHTML('beforeend', '<div class="voile arc"></div><div class="voile noir"></div>');
const BREAKERS = [
  ['Lumières du salon', 'miroir'], ['Sécheuse', 'secheuse'], ['Toaster', 'comic'], ['Frigo (je pense)', 'aimants'], ['Pompe à piscine', 'traine'],
  ['Aucune idée', 'couleurs'], ['Chauffe-eau', 'mots'], ['Fournaise', 'prouts'], ['Cabanon', 'dvd'], ['PRINCIPAL, touche pas', 'noir'],
];
const effet = nom => document.body.classList.contains('fx-' + nom);
$('breakers').innerHTML = BREAKERS.map(([nom, fx]) => `<button class="breaker" type="button" role="switch" aria-checked="false" data-fx="${fx}">${nom}</button>`).join('');
function basculer(b, etat) {
  if ((b.getAttribute('aria-checked') === 'true') === etat) return;
  b.setAttribute('aria-checked', etat);
  document.body.classList.toggle('fx-' + b.dataset.fx, etat);
  if (b.dataset.fx === 'mots') etat ? sestoifier() : desestoifier();
  if (b.dataset.fx === 'dvd' && etat) partirDvd();
}
$('breakers').addEventListener('click', e => {
  const b = e.target.closest('.breaker');
  if (!b) return;
  basculer(b, b.getAttribute('aria-checked') !== 'true');
  son('Laser cheap');
  if (document.querySelectorAll('.breaker[aria-checked="true"]').length === BREAKERS.length) trophee('breakers');
});
const toutNormal = () => document.querySelectorAll('.breaker').forEach(b => basculer(b, false));
$('normal').addEventListener('click', () => { toutNormal(); toast('Tout est normal. Sauf toi.'); });
// Sortie de secours : Échap éteint tout quand aucune fenêtre n'est ouverte
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) toutNormal(); });

// Remplace les longs mots par « sesto », et sait revenir en arrière
let motsChanges = [];
function sestoifier() {
  for (const racine of [document.querySelector('main'), $('soussol'), $('dimension')]) {
    const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    while (marche.nextNode()) {
      const n = marche.currentNode;
      if (n.parentElement.closest('.w-breakers, .aimants, #magiqueChoix, #tradSortie, select, noscript')) continue;
      const neuf = n.data.replace(/\p{L}{5,}/gu, m => Math.random() < .3 ? m : /^\p{Lu}/u.test(m) ? 'Sesto' : 'sesto');
      if (neuf !== n.data) { motsChanges.push([n, n.data, neuf]); n.data = neuf; }
    }
  }
}
function desestoifier() {
  for (const [n, avant, neuf] of motsChanges) if (n.data === neuf) n.data = avant;
  motsChanges = [];
}
function partirDvd() {
  const img = new Image();
  img.className = 'dvd'; img.alt = ''; img.src = hasard(PHOTOS).src;
  document.body.append(img);
  let x = 40, y = 120, vx = 190, vy = 150, avant = performance.now();
  const tic = t => {
    if (!effet('dvd')) return img.remove();
    const dt = Math.min(.05, (t - avant) / 1000); avant = t;
    if (!mouvementReduit) { x += vx * dt; y += vy * dt; }
    const mx = innerWidth - 120, my = innerHeight - 120;
    if (x < 0 || x > mx || y < 0 || y > my) {
      if (x < 0 || x > mx) vx = Math.abs(vx) * (x < 0 ? 1 : -1);
      if (y < 0 || y > my) vy = Math.abs(vy) * (y < 0 ? 1 : -1);
      x = Math.max(0, Math.min(mx, x)); y = Math.max(0, Math.min(my, y));
      img.src = hasard(PHOTOS).src;
    }
    img.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(tic);
  };
  requestAnimationFrame(tic);
}
let derniereTrace = 0;
document.addEventListener('pointermove', e => {
  if (effet('noir')) { document.body.style.setProperty('--mx', e.clientX + 'px'); document.body.style.setProperty('--my', e.clientY + 'px'); }
  if (effet('traine') && !mouvementReduit && e.timeStamp - derniereTrace > 45) {
    derniereTrace = e.timeStamp;
    const s = document.createElement('span');
    s.className = 'traine'; s.textContent = hasard(['🌭', '🌭', '🧦', '🥴']);
    s.style.left = e.clientX - 10 + 'px'; s.style.top = e.clientY + 6 + 'px';
    document.body.append(s);
    setTimeout(() => s.remove(), 900);
  }
}, { passive: true });
document.addEventListener('pointerdown', () => { if (effet('prouts')) compterProut(); });

// ── Faiseur de bruit ─────────────────────────────────────────
let prouts = 0;
function compterProut(options) { if (++prouts === 10) trophee('prout'); return son('Prout', options); }
$('sons').innerHTML = Object.keys(BRUITS).map((n, i) => `<button type="button" data-son="${n}" style="--b:${COULEURS[i % COULEURS.length]}">${n}</button>`).join('');
// Le piton branle tant que son bruit dure
async function peser(b, options = { patient: true }) {
  const n = b.dataset.son, duree = await (n === 'Prout' ? compterProut(options) : son(n, options));
  if (duree && !mouvementReduit) b.animate({ rotate: ['0deg', '-2.4deg', '2.4deg', '0deg'], translate: ['0 0', '0 3px', '0 0'] }, { duration: 150, iterations: Math.max(1, Math.round(duree / .15)) });
}
$('sons').addEventListener('click', e => {
  if (!e.target.dataset.son) return;
  if (!sonOuvert) return toast('Le son est fermé. Ouvre-le en haut du sous-sol.');
  peser(e.target);
});
$('sonsTous').addEventListener('click', () => {
  if (!sonOuvert) return toast('Le son est fermé. Ouvre-le en haut du sous-sol.');
  melanger([...$('sons').children]).forEach((b, i) => setTimeout(() => peser(b, { patient: true, fort: .7 }), i * 90));
});

// ── Pépé ─────────────────────────────────────────────────────
const REPONSES = [
  'Oui, mais pas de la façon que tu penses.', 'Demande à ta mère.', "Dans mon temps, on posait pas de questions de même.", "C'est dans le garage.",
  "J'ai rien entendu, mais oui.", 'Non. Attends. Non.', 'As-tu essayé de le fermer pis de le rouvrir ?', "Ça dépend. C'est quoi un wifi ?",
  'Mets du WD-40 dessus.', 'Je dormais pas, je me reposais les yeux.', 'La réponse est 14. Ça a toujours été 14.', 'Mange de la soupe, ça va passer.',
];
let questions = 0;
$('pepe').addEventListener('submit', async e => {
  e.preventDefault();
  const b = e.target.querySelector('button');
  if (!$('pepeQ').value.trim()) { $('pepeR').textContent = "T'as rien demandé. Je réponds « peut-être »."; return; }
  b.disabled = true;
  $('pepeR').textContent = 'Pépé cherche ses lunettes...';
  await pause(1300);
  $('pepeR').textContent = hasard(REPONSES);
  b.disabled = false;
  if (++questions === 5) trophee('pepe');
});

// ── Horoscope : stable pour la journée ───────────────────────
const SIGNES = ['Pogo ascendant moutarde', 'Bas orphelin', 'Micro-ondes', 'Roulotte', 'Télécommande perdue', 'Tupperware sans couvercle', 'Chaise de patio', 'Sacoche pleine de sacs', 'Mononcle', 'Toaster', 'Râteau', 'Fromage en grains'];
const PRESAGES = [
  ['Vénus est stationnée en double.', 'La Lune te regarde drôle.', 'Mercure rétrograde, toi aussi.', "Les astres sont alignés, mais pas pour toi.", 'Saturne a perdu ton dossier.'],
  ['Amour : un objet ménager pense à toi.', "Travail : fais semblant, comme d'habitude.", 'Argent : regarde sous le divan.', 'Santé : tu vas te cogner le petit orteil, mais avec panache.', 'Famille : quelqu\'un va te traiter de sesto. Il aura raison.'],
  ['Chiffre chanceux : bleu.', 'Aliment à éviter : le savon.', 'Animal totem : un goéland de stationnement.', 'Conseil : porte tes culottes du bon bord.', 'Couleur du jour : jeudi.'],
];
$('signe').innerHTML = SIGNES.map((s, i) => `<option value="${i}">${s}</option>`).join('');
function horoscope() {
  const jour = Math.floor(Date.now() / 864e5), n = +$('signe').value;
  $('horoscope').textContent = PRESAGES.map((l, i) => l[(jour * (i + 2) + n * (i + 1) + (n >> 2)) % l.length]).join(' ');
}
$('signe').addEventListener('change', horoscope);
horoscope();

// ── Météo ────────────────────────────────────────────────────
$('meteo').innerHTML = [
  ['Cuisine', ['21°, risque de toasts', 'Averses de bouillon en soirée', '40° près du four, 4° près du frigo ouvert']],
  ['Salon', ['Brouillard de sieste, visibilité nulle', 'Vents de 30 km/h après les bines', 'Ensoleillé sur la moitié du divan']],
  ['Sous-sol', ['Humide, avec possibilité de sestos', 'Froid aux pieds généralisé', '12°, ressenti chaudière']],
  ['Ta tête', ['Dégagé. Complètement dégagé.', 'Courant d\'air d\'une oreille à l\'autre', 'Aucune activité détectée']],
].map(([lieu, l]) => `<dt>${lieu}</dt><dd>${hasard(l)}</dd>`).join('');

// ── File d'attente qui recule ────────────────────────────────
let servi = 12, monNumero = 0, numerosPris = 0;
setInterval(() => { if (!document.hidden && servi > -99) $('fileServi').textContent = --servi; }, 6000);
$('filePrendre').addEventListener('click', () => {
  monNumero = monNumero ? monNumero + 100 + Math.floor(Math.random() * 300) : 84;
  $('fileMoi').textContent = `Ton numéro : ${monNumero}. ${++numerosPris > 1 ? "T'as perdu ta place, sesto." : 'Ça sera pas long.'}`;
  if (numerosPris === 3) trophee('file');
});

// ── Livre d'or : reste dans ce navigateur ────────────────────
const signatures = memoire.lire('sestoLivre', []).filter(s => typeof s === 'string');
function majLivre() {
  $('livreListe').replaceChildren(...['Bip. Bip. Bip. (Ton micro-ondes)', 'Avez-vous vu mon frère ? (Un bas tout seul)', gagnes.has('illumine') ? 'Dégelé au milieu. Merci, tu sais qui t\'es. (Le pogo)' : 'Je suis encore gelé au milieu. (Le pogo)', ...signatures.map(s => `${s} (Toi, on t'a reconnu)`)].map(t => {
    const li = document.createElement('li');
    li.textContent = t;
    return li;
  }));
}
majLivre();
$('livre').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('livreTexte').value.trim();
  if (!t) return toast("Un message vide. C'est profond.");
  signatures.push(t);
  signatures.splice(0, signatures.length - 8);
  memoire.ecrire('sestoLivre', signatures);
  $('livreTexte').value = '';
  majLivre();
  trophee('livre');
});

// ── Compteur de visites, juste les tiennes ───────────────────
const visites = (Number(memoire.lire('sestoVisites', 0)) || 0) + 1;
memoire.ecrire('sestoVisites', visites);
$('odometre').innerHTML = `${[...String(visites).padStart(6, '0')].map(c => `<b>${c}</b>`).join('')}<br>${visites === 1 ? 'visiteur. C\'est toi.' : 'visites. C\'était toutes toi.'}`;

// ── Pogo, l'adjoint ──────────────────────────────────────────
const CONSEILS = [
  gagnes.has('illumine') ? 'Allo. Je suis Pogo, ton adjoint. Je suis dégelé, astheure. Ça fait du bien.' : 'Allo. Je suis Pogo, ton adjoint. Je suis encore gelé au milieu.', 'On dirait que tu perds ton temps. Veux-tu de l\'aide pour en perdre plus ?',
  "Conseil : si tu cherches quelque chose, arrête. Ça marche une fois sur deux.", "J'ai lu tous tes courriels. Ben non, je sais pas lire.",
  'Savais-tu que ? Moi non plus.', 'As-tu pensé à peser sur le bouton rouge ? Moi j\'y pense tout le temps.', "Le breaker « Chauffe-eau » contrôle pas le chauffe-eau.",
  'Le mur te regarde. C\'est normal. Regarde pas le mur.', "La machine à sestos a faim. Moi, j'y toucherais pas.", "Y'a une autre dimension en dessous du sous-sol. Le loyer est correct.", 'Si la réalité baisse trop, glisse l\'œil en haut vers la droite. Moi, ça me fait rien.',
  'Dans le fond du fond, y parlent juste un mot. Tu vas le reconnaître.',
  "J'ai rêvé que j'étais un rouleau impérial. C'était pas pour moi.", 'Fixe-moi dans les yeux. Choisis-en un.',
  'Je sens le plastique. C\'est-tu normal ?', "Tape « sesto » sur ton clavier. Je t'ai rien dit.", 'Mon bâton me gratte.', "T'as quelque chose entre les dents. Dix-huit affaires, même.",
];
document.body.insertAdjacentHTML('beforeend', `<div class="bulle" id="bulle" hidden></div>
  <button class="pogo" id="pogo" type="button" data-calme aria-label="Pogo, ton adjoint"><svg viewBox="0 0 60 110" aria-hidden="true">
  <rect x="26" y="74" width="8" height="34" rx="3" fill="#e3c18c"/><rect x="10" y="4" width="40" height="76" rx="20" fill="#c9792b"/>
  <path d="M20 12q-6 8-4 26" stroke="#e8a55a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="22" cy="34" r="8" fill="#fff"/><circle cx="40" cy="31" r="10" fill="#fff"/><circle cx="24" cy="36" r="3.5"/><circle cx="37" cy="28" r="4"/>
  <path d="M19 54q12 12 23-2" stroke="#4a2308" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M31 57v8q5 3 6-6" fill="#e4473b"/></svg></button>`);
let clicsPogo = 0, finBulle;
function pogoParle(texte = hasard(CONSEILS)) {
  $('bulle').textContent = texte;
  $('bulle').hidden = false;
  clearTimeout(finBulle);
  finBulle = setTimeout(() => { $('bulle').hidden = true; }, 6000);
}
$('pogo').addEventListener('click', () => {
  son('Boing');
  if (++clicsPogo === 10) { trophee('pogo'); return pogoParle('Dix clics. On est-tu en couple ?'); }
  pogoParle();
});
setTimeout(() => { if (!occupe()) pogoParle(CONSEILS[0]); }, 9000);
setInterval(() => { if (!occupe()) pogoParle(); }, 55000);

// ── Biscuits ─────────────────────────────────────────────────
function biscuits() {
  const d = document.createElement('div');
  d.className = 'biscuits';
  d.setAttribute('role', 'region');
  d.setAttribute('aria-label', 'Biscuits');
  d.innerHTML = `<p>🍪 Ce site utilise des biscuits. Des vrais, aux brisures de chocolat. Y'en a dans le clavier.</p>
    <button class="btn" type="button">Accepter les biscuits</button><button class="btn pale" type="button">Refuser</button>`;
  const [oui, non] = d.querySelectorAll('button');
  let fuites = 0;
  const fuir = e => {
    if (fuites >= 5) return;
    e.preventDefault();
    fuites++;
    const r = non.getBoundingClientRect(), x = Math.random() * (innerWidth - r.width - 20) + 10, y = innerHeight * (.35 + Math.random() * .5);
    const [ax, ay] = (non.style.translate || '0px 0px').split(' ').map(parseFloat);
    non.style.translate = `${ax + x - r.left}px ${(ay || 0) + y - r.top}px`;
    if (fuites === 5) non.textContent = 'Bon, ok, refuse';
  };
  non.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') fuir(e); });
  non.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') fuir(e); });
  const finir = () => { memoire.ecrire('sestoBiscuits', true); d.remove(); };
  oui.addEventListener('click', () => { finir(); pluieEmoji('🍪'); toast('Merci. Reste assis, on arrive avec le lait.'); });
  non.addEventListener('click', () => { finir(); trophee('biscuit'); });
  document.body.append(d);
}
if (!memoire.lire('sestoBiscuits', false)) setTimeout(biscuits, 5000);

// ── Fenêtres de 1998 : fermer en ouvre deux, jusqu'à sept ────
const PUBS = [
  ['Félicitations.exe', 'Vous êtes le 1 000 000e sesto ! Votre prix : cette fenêtre.', 'Réclamer'],
  ['Alerte', 'Votre ordinateur contient des sestos. Voulez-vous les supprimer ?', 'Trop tard'],
  ['Mise à jour', 'Une mise à jour de votre personnalité est disponible.', 'Plus tard'],
  ['Erreur 404', 'Votre génie est introuvable.', 'Je sais'],
  ['Rencontres', 'Des pogos célibataires dans votre congélateur !', 'Dégeler'],
  ['Imprimante', "L'imprimante est tannée. Elle veut vous parler.", "L'éviter"],
  ['Rappel', 'Vous avez oublié quelque chose. On vous dira pas quoi.', 'Paniquer'],
];
let pubsOuvertes = 0, pubsTotal = 0;
function ouvrirPub() {
  if (pubsTotal >= PUBS.length) return;
  const [titre, texte, bouton] = PUBS[pubsTotal++];
  pubsOuvertes++;
  const d = document.createElement('div');
  d.className = 'pub';
  d.setAttribute('role', 'region');
  d.setAttribute('aria-label', titre);
  d.dataset.calme = '';
  d.innerHTML = `<header>${titre}<button type="button" aria-label="Fermer">✕</button></header><div><p>${texte}</p>
    <button type="button">${bouton}</button>${pubsTotal > 2 ? ' <button type="button" data-tout>Pitié, ferme tout</button>' : ''}</div>`;
  d.style.left = Math.random() * Math.max(0, innerWidth - 350) + 12 + 'px';
  d.style.top = 100 + Math.random() * Math.max(0, innerHeight - 380) + 'px';
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    son('Micro-ondes');
    if ('tout' in b.dataset) { document.querySelectorAll('.pub').forEach(p => p.remove()); pubsOuvertes = 0; pubsTotal = PUBS.length; }
    else { d.remove(); pubsOuvertes--; ouvrirPub(); ouvrirPub(); }
    if (!pubsOuvertes) { trophee('pubs'); pubsTotal = 0; }
  });
  document.body.append(d);
}
// Une seule fois par visite
let pubVue = false;
try { pubVue = !!sessionStorage.getItem('sestoPub'); } catch {}
if (!pubVue) {
  const attendre = setInterval(() => {
    if (occupe() || document.querySelector('.biscuits')) return;
    clearInterval(attendre);
    try { sessionStorage.setItem('sestoPub', '1'); } catch {}
    ouvrirPub();
  }, 40000);
}

// ── Sesto qui roule ─────────────────────────────────────────
function sestoQuiRoule() {
  if (mouvementReduit) return;
  const p = hasard(PHOTOS), b = document.createElement('button');
  b.type = 'button'; b.className = 'tete'; b.tabIndex = -1;
  b.setAttribute('aria-label', `Attraper ${p.sesto.nom}`);
  b.style.top = 20 + Math.random() * 55 + 'vh';
  b.innerHTML = `<img src="${p.src}" alt="">`;
  b.addEventListener('click', () => { b.remove(); son('Boing'); piasses(5); toast(`${p.sesto.nom} attrapé ! 5 piasses.`); trophee('tete'); });
  b.addEventListener('animationend', () => b.remove());
  document.body.append(b);
}
setInterval(() => { if (!occupe()) sestoQuiRoule(); }, 28000);

// ── Divers ───────────────────────────────────────────────────
const titreOnglet = document.title;
document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Reviens icitte, sesto !' : titreOnglet; });
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); trophee('descente'); } }, { rootMargin: '0px 0px -50% 0px' }).observe($('soussol'));
