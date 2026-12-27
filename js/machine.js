'use strict';
// La machine à sestos : tu y donnes une photo, elle la mâche, pis elle recrache une fiche pour le frigo.
// La fiche est d'abord gardée sur l'appareil. « Publier » la met sur le frigo de tout le monde : une ligne
// dans js/ajouts.js et une image dans images/ajouts/, envoyées par l'API de GitHub avec « la clé du frigo ».

// ── Les niaiseries fournies : aucune phrase dit si c'est un gars ou une fille ──
const GRADES = ['Sesto de Garage', 'Sesto à Batteries', 'Sesto Trois-Quarts', 'Sesto de Patio', 'Méga-Sess', 'Sesto Tout Garni', 'Sesto de Rechange', 'Sesto sans Fil', 'Sesto Format Familial',
  'Sestache Turbo', 'Sesto en Promotion', 'Sesto de Fin de Semaine', 'Haut-Sesto', 'Sesto Quatre Saisons', 'Sestache de Combat', 'Sesto Double Épaisseur', 'Sesto à Retardement', 'Sesto sur Commande'];
const LEGENDES = ['Pris sur le fait.', 'Aucun regret.', "C'est ça, le bon profil.", 'Une seconde avant la chute.', 'Preuve numéro un.', 'Ça charge encore.', 'Mode avion.', 'En pleine mise à jour.', 'Regard de dépanneur.',
  'Photo de passeport (refusée).', 'Le calme avant le pogo.', 'Cherche la caméra.', 'Voulait pas être là.', 'A dit oui sans écouter.', 'Dans son élément : le divan.', 'Là, mais à peu près.', 'On lui avait dit de sourire.', 'Témoin de rien.'];
const HISTOIRES = [
  "A cherché son char pendant une heure dans le stationnement d'une épicerie où on va à pied. L'a retrouvé le lendemain, dans sa cour.",
  "Tient la porte à du monde qui est encore à deux coins de rue. Attend. Attend encore. La politesse, c'est un sport d'endurance.",
  "A appelé le service à la clientèle pour se plaindre de la musique d'attente. S'est fait mettre en attente. A fini par aimer la toune.",
  "Règle son réveil une heure plus tôt pour avoir le temps de se rendormir. Ça marche. C'est ça, le pire.",
  'Range les plats pis les couvercles dans deux pièces différentes, pour que ça reste excitant.',
  'A dit « allô » en entrant dans un ascenseur vide, pis a trouvé le silence un peu froid.',
  'Connaît un raccourci. Ça prend quinze minutes de plus, mais ça passe devant le casse-croûte.',
  'A lu les instructions après. On sait pas ce que c\'est, comme meuble, mais ça tient.',
  'A répondu « toi aussi » à quelqu\'un qui disait « bon film ». Y repense encore, la nuit, vers trois heures.',
  'Peut réparer n\'importe quoi avec du tape. Rien a jamais été réparé, mais tout est ben enveloppé.',
  "A fait la file pendant vingt minutes. C'était pas une file. C'était du monde.",
  "Met son manteau dix minutes avant de partir, pis jase quarante-cinq minutes dans l'entrée. En sueur. Par principe.",
  'A goûté à la bouffe du chat pour voir. A demandé la recette au chat.',
  'Stationne du bon bord de la rue, le mauvais jour. Trois semaines de suite. La Ville lui envoie une carte à Noël.',
  "A un tiroir plein de piles. Personne sait lesquelles sont bonnes. C'est pour ça que c'est un beau tiroir.",
  "Fait semblant de savoir où on s'en va. Tout le monde suit. C'est comme ça qu'on a trouvé la rivière.",
];

// ── La gueule ────────────────────────────────────────────────
// o : 0 fermée, 1 grande ouverte ; langue : 0 rentrée, 1 ben sortie. Une dent en or, une dent qui manque.
function gueule(id, o, langue = 0) {
  const n = v => v.toFixed(1), x0 = 34 + 16 * o, x1 = 400 - x0, haut = 138 - 100 * o, bas = 158 + 118 * o;
  const ph = 150 + .75 * (haut - 150), pb = 150 + .75 * (bas - 150), lb = 150 + (pb - 104) / .75, trait = 'stroke="#1b0736" stroke-width="8" stroke-linejoin="round"';
  const sur = (t, y) => { const u = 1 - t; return [u ** 3 * x0 + 3 * u * u * t * (x0 + 62) + 3 * u * t * t * (x1 - 62) + t ** 3 * x1, 150 + 3 * u * t * (y - 150)]; };
  const dents = (y, sens, longueurs, or = -1) => longueurs.map((h, i) => {
    if (!h) return '';
    const [a, ya] = sur(.09 + .82 * i / longueurs.length + .007, y), [b, yb] = sur(.09 + .82 * (i + 1) / longueurs.length - .007, y), d = h * sens, c = 9 * sens;
    return `<path d="M${n(a)} ${n(ya - 2 * c)}V${n(ya + d - c)}Q${n(a)} ${n(ya + d)} ${n(a + 9)} ${n(ya + d)}L${n(b - 9)} ${n(yb + d)}Q${n(b)} ${n(yb + d)} ${n(b)} ${n(yb + d - c)}V${n(yb - 2 * c)}Z" fill="${i === or ? '#ffd447' : '#fff3d6'}"/>`;
  }).join('');
  const y0 = ph + .5 * (pb - ph), yl = pb + 6 + 84 * langue;
  return `<clipPath id="${id}"><path d="M${n(x0)} 150C${n(x0 + 62)} ${n(haut)} ${n(x1 - 62)} ${n(haut)} ${n(x1)} 150C${n(x1 - 62)} ${n(bas)} ${n(x0 + 62)} ${n(bas)} ${n(x0)} 150Z"/></clipPath>
    <path d="M6 150C46 ${n(ph - 66)} 138 ${n(ph - 68)} 200 ${n(ph - 26)}C262 ${n(ph - 68)} 354 ${n(ph - 66)} 394 150C346 ${n(lb)} 54 ${n(lb)} 6 150Z" fill="#e0267d" ${trait}/>
    <path d="M104 ${n(pb + 14)}Q150 ${n(pb + 33)} 214 ${n(pb + 31)}" fill="none" stroke="#ff8fb0" stroke-width="9" stroke-linecap="round"/>
    <g clip-path="url(#${id})"><rect width="400" height="400" fill="#1b0736"/><ellipse cx="200" cy="${n(pb + 6)}" rx="96" ry="${n(12 + 46 * o)}" fill="#f2501e"/><path d="M200 ${n(pb - 26 * o)}V${n(pb + 40)}" stroke="#1b0736" stroke-width="5"/>${dents(bas, -1, [24, 28, 0, 27, 29, 23])}</g>
    ${langue > .02 ? `<path d="M138 ${n(y0)}L126 ${n(yl)}C126 ${n(yl + 66)} 274 ${n(yl + 66)} 274 ${n(yl)}L262 ${n(y0)}Z" fill="#f2501e" ${trait}/><path d="M200 ${n(y0 + 10)}V${n(yl + 18)}" stroke="#1b0736" stroke-width="6" stroke-linecap="round"/>` : ''}
    <g clip-path="url(#${id})">${dents(haut, 1, [27, 34, 40, 37, 42, 33, 26], 4)}</g>
    <path d="M${n(x0)} 150C${n(x0 + 62)} ${n(haut)} ${n(x1 - 62)} ${n(haut)} ${n(x1)} 150" fill="none" stroke="#1b0736" stroke-width="7"/>`;
}
document.querySelector('.vide svg').innerHTML = gueule('gueuleVide', .62);

window.Machine = (() => {
  const d = $('machine'), DEPOT = 'sestosociety/sestosociety.com', borner = (v, a, b) => Math.max(a, Math.min(b, v));
  const FAIM = 'Elle a faim. Donne-y une photo, elle te recrache un sesto.';
  let file = [], derniere = null;           // les photos qui attendent leur tour ; la dernière fiche faite

  // ── Les étapes : la gueule, le portrait, la fiche faite, la clé ──
  const TITRES = { machineFaim: () => 'La machine à sestos', machineForm: () => 'Arrange-lui le portrait', machineFini: () => `${derniere.nom} est sur le frigo`, machineCle: () => 'La clé du frigo' };
  function etape(id) {
    for (const e of Object.keys(TITRES)) $(e).hidden = e !== id;
    $('machineTitre').textContent = TITRES[id]();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    $('machineTitre').focus({ preventScroll: true });
    if (id === 'machineFaim') { Object.assign(g, { cible: .5, langue: 0, mache: 0 }); $('machineDit').textContent = FAIM; if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(animer); } }
  }
  const ouvrir = () => etape(source ? 'machineForm' : 'machineFaim');      // fermée par accident : le portrait est encore là
  document.addEventListener('click', e => { if (e.target.closest('[data-machine]')) ouvrir(); });

  // ── La gueule qui vit ──
  const g = { o: .1, cible: .5, l: 0, langue: 0, mache: 0 };
  let boucle = 0, avant = 0;
  function animer(t) {
    boucle = 0;
    if (!d.open || $('machineFaim').hidden) return;
    const dt = Math.min(.05, (t - avant) / 1000); avant = t;
    const vise = g.mache ? .06 + .26 * (.5 - .5 * Math.cos((t - g.mache) * .0082)) : g.cible + (mouvementReduit ? 0 : .045 * Math.sin(t / 480));
    g.o += (vise - g.o) * (mouvementReduit ? 1 : 1 - Math.exp(-dt * (g.mache ? 40 : 12)));
    g.l += (g.langue - g.l) * (1 - Math.exp(-dt * 16));
    $('gueule').innerHTML = gueule('gueuleTrou', borner(g.o, 0, 1), g.l);
    if (!mouvementReduit) boucle = requestAnimationFrame(animer);
  }

  // ── Manger ──
  async function lire(f) {
    const u = URL.createObjectURL(f), img = new Image();
    try {
      img.src = u;
      await img.decode();
      const L = img.naturalWidth, H = img.naturalHeight, e = Math.min(1, 1600 / Math.max(L, H)), c = document.createElement('canvas');
      if (Math.min(L, H) < 60) throw Error('trop petite');
      c.width = Math.round(L * e); c.height = Math.round(H * e);
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);            // un PNG transparent serait noir en JPEG
      x.drawImage(img, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(u); }
  }
  async function manger(fichiers) {
    const photos = [...fichiers].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|avif|bmp|hei[cf])$/i.test(f.name));
    file.push(...photos);
    if (occupee) return;
    if (source) { if (photos.length) toast(photos.length > 1 ? `Elle garde ces ${photos.length}-là pour dessert.` : 'Elle garde celle-là pour dessert.'); return ouvrir(); }
    if (photos.length) return suivante();
    etape('machineFaim');
    $('machineDit').textContent = "Ça, c'est pas une photo. Elle mange de toute, mais y'a des limites.";
  }
  let occupee = false;
  const mangeons = oui => { occupee = oui; $('machineFaim').classList.toggle('mange', oui); $('machineFichier').disabled = oui; };
  async function suivante() {
    mangeons(true);
    source = null;
    etape('machineFaim');
    let c;
    while (file.length && !c) {
      const f = file.shift();
      try { c = await lire(f); }
      catch (e) {
        son('Prout');
        $('machineDit').textContent = e.message === 'trop petite' ? 'Trop petite : on voit pas qui c\'est. Elle a recraché ça.'
          : /hei[cf]/i.test(f.name + f.type) ? 'Du HEIC d\'iPhone : ton navigateur sait pas ouvrir ça. Envoie-toi la photo en JPG, pis réessaye.' : 'Elle a recraché ça : le fichier est pas une image qu\'elle connaît. Essaye un JPG ou un PNG.';
        g.cible = .25;
      }
    }
    if (c) { await macher(c); if (d.open) cadrer(c); else source = null; }
    mangeons(false);
  }
  async function macher(c) {
    $('machineDit').textContent = 'Ça mâche…';
    if (mouvementReduit) return son('Croc');
    const b = $('bouchee'), x = b.getContext('2d'), s = Math.min(c.width, c.height), r = $('gueule').getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height * .45;
    x.drawImage(c, (c.width - s) / 2, (c.height - s) * .3, s, s, 0, 0, b.width, b.height);
    await pause(320);                                      // la fenêtre finit de s'ouvrir avant que la photo tombe
    b.hidden = false; g.cible = 1;
    // elle apparaît devant la gueule, attend une seconde de trop, pis se fait aspirer
    await b.animate([{ transform: 'translate(-50%, -74%) rotate(-20deg) scale(.1)' }, { transform: 'translate(-50%, -74%) rotate(-7deg)', offset: .16 }, { transform: 'translate(-50%, -76%) rotate(-5deg)', offset: .72, easing: 'ease-in' }, { transform: 'translate(-50%, -50%) rotate(50deg) scale(.05)' }], { duration: 1150 }).finished;
    b.hidden = true; g.cible = .04; son('Croc');
    confettis(cx, cy, { particleCount: 16, spread: 120, startVelocity: 14, scalar: .7, ticks: 50, colors: ['#fff3d6', '#ffffff', '#45b8cb'] });
    await pause(380);
    g.mache = performance.now();                           // 1,3 mâchée par seconde : plus vite, ça clignote
    for (let i = 0; i < 2; i++) { await pause(766); son('Croc'); }
    g.mache = 0; g.cible = .02;
    await pause(420);
    son('Boing'); g.cible = .5; g.langue = 1;
    $('machineDit').textContent = "Pas pire. Ça goûtait l'été.";
    await pause(620);
  }
  $('machineFichier').addEventListener('change', e => { manger(e.target.files); e.target.value = ''; });
  // Garrocher une photo n'importe où sur le site, ou la coller avec Ctrl+V
  let interne = false, parGlisse = false;
  document.addEventListener('dragstart', () => { interne = true; });
  document.addEventListener('dragend', () => { interne = false; });
  const fichierVole = e => !interne && e.dataTransfer?.types.includes('Files');
  document.addEventListener('dragenter', e => {
    if (!fichierVole(e)) return;
    e.preventDefault();
    if (!d.open) { parGlisse = true; etape('machineFaim'); }
    if (!occupee) { g.cible = 1; if (!$('machineFaim').hidden) $('machineDit').textContent = 'Lâche ça icitte.'; }
  });
  document.addEventListener('dragover', e => { if (fichierVole(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  document.addEventListener('dragleave', e => {
    if (!fichierVole(e) || e.relatedTarget) return;
    if (parGlisse) d.close(); else if (!occupee) { g.cible = .5; $('machineDit').textContent = FAIM; }
    parGlisse = false;
  });
  document.addEventListener('drop', e => { if (fichierVole(e)) { e.preventDefault(); parGlisse = false; manger(e.dataTransfer.files); } });
  document.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.some(q => /^image\//.test(q.type))) { e.preventDefault(); manger(f); } });

  // ── Le cadrage ──
  // vue : le carré gardé, en pixels de la photo. tete : l'ovale sur la face (r = sa demi-hauteur).
  const toile = $('cadreurToile'), ctx = toile.getContext('2d'), cadreur = $('cadreur'), LARGEUR = .78, vue = { x: 0, y: 0, c: 1 }, tete = { x: 0, y: 0, r: 1 };
  let source = null;
  const petit = () => Math.min(source.width, source.height), zoomMax = () => borner(petit() / 150, 1, 5);
  function placer() {
    vue.c = borner(vue.c, petit() / zoomMax(), petit());
    vue.x = borner(vue.x, 0, source.width - vue.c); vue.y = borner(vue.y, 0, source.height - vue.c);
    tete.r = borner(tete.r, vue.c * .07, vue.c * .5);
    const rx = tete.r * LARGEUR;
    tete.x = borner(tete.x, vue.x + rx, vue.x + vue.c - rx); tete.y = borner(tete.y, vue.y + tete.r, vue.y + vue.c - tete.r);
    ctx.drawImage(source, vue.x, vue.y, vue.c, vue.c, 0, 0, toile.width, toile.height);
    const o = $('ovale').style;
    o.left = (tete.x - rx - vue.x) / vue.c * 100 + '%'; o.top = (tete.y - tete.r - vue.y) / vue.c * 100 + '%';
    o.width = 2 * rx / vue.c * 100 + '%'; o.height = 2 * tete.r / vue.c * 100 + '%';
    $('mZoom').value = zoomMax() > 1 ? Math.log(petit() / vue.c) / Math.log(zoomMax()) * 100 : 0;
  }
  function zoomer(c, fx = .5, fy = .5) {                // fx, fy : le point qui bouge pas
    const n = borner(c, petit() / zoomMax(), petit());
    vue.x += (vue.c - n) * fx; vue.y += (vue.c - n) * fy; vue.c = n;
    placer();
  }
  function cadrer(c) {
    source = c;
    Object.assign(vue, { c: petit(), x: (c.width - petit()) / 2, y: (c.height - petit()) * .3 });
    Object.assign(tete, { x: vue.x + vue.c / 2, y: vue.y + vue.c * .42, r: vue.c * .3 });
    remplir();
    etape('machineForm');
    $('mZoom').disabled = zoomMax() === 1;
    placer();
    $('polaroid').classList.remove('developpe'); void $('polaroid').offsetWidth; $('polaroid').classList.add('developpe');
  }
  const doigts = new Map();
  let geste = null;
  const ecart = () => { const [a, b] = [...doigts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cadreur.addEventListener('pointerdown', e => {
    if (e.button) return;
    cadreur.setPointerCapture(e.pointerId);
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    geste = doigts.size > 1 ? { quoi: 'pince', ecart: ecart(), c: vue.c } : { quoi: e.target.closest('.poignee') ? 'grosseur' : e.target.closest('.ovale') ? 'ovale' : 'photo' };
  });
  cadreur.addEventListener('pointermove', e => {
    const p = doigts.get(e.pointerId);
    if (!p || !source) return;
    const r = cadreur.getBoundingClientRect(), k = vue.c / r.width, dx = (e.clientX - p.x) * k, dy = (e.clientY - p.y) * k;
    Object.assign(p, { x: e.clientX, y: e.clientY });
    if (geste.quoi === 'pince') { if (doigts.size > 1) zoomer(geste.c * geste.ecart / ecart()); return; }
    if (geste.quoi === 'photo') { const x = vue.x, y = vue.y; vue.x = borner(x - dx, 0, source.width - vue.c); vue.y = borner(y - dy, 0, source.height - vue.c); }
    if (geste.quoi === 'ovale') { tete.x += dx; tete.y += dy; }
    if (geste.quoi === 'grosseur') tete.r = Math.hypot(vue.x + (e.clientX - r.x) * k - tete.x, vue.y + (e.clientY - r.y) * k - tete.y) / (Math.SQRT1_2 * Math.hypot(LARGEUR, 1));
    placer();
  });
  for (const t of ['pointerup', 'pointercancel']) cadreur.addEventListener(t, e => { doigts.delete(e.pointerId); if (!doigts.size) geste = null; else if (geste) geste = { quoi: 'photo' }; });
  cadreur.addEventListener('wheel', e => { if (!source) return; e.preventDefault(); const r = cadreur.getBoundingClientRect(); zoomer(vue.c * Math.exp(e.deltaY * .0015), (e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height); }, { passive: false });
  $('mZoom').addEventListener('input', e => zoomer(petit() / zoomMax() ** (e.target.value / 100), (tete.x - vue.x) / vue.c, (tete.y - vue.y) / vue.c));
  cadreur.addEventListener('keydown', e => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || [0, 0], pas = vue.c * (e.shiftKey ? .06 : .015), ovale = e.target === $('ovale'), gros = { '+': 1.05, '=': 1.05, '-': 1 / 1.05 }[e.key];
    if (!dx && !dy && !gros) return;
    e.preventDefault();
    if (gros) { if (ovale) tete.r *= gros; else return zoomer(vue.c / gros); }
    else if (ovale) { tete.x += dx * pas; tete.y += dy * pas; } else { vue.x += dx * pas; vue.y += dy * pas; }
    placer();
  });

  // ── Les champs ──
  const touches = new Set();                // ce que la personne a écrit elle-même, on le brasse pas
  const CHAMPS = { mTitre: GRADES, mLegende: LEGENDES, mDesc: HISTOIRES };
  const dejaPris = () => new Set(PHOTOS.flatMap(p => [p.legende, p.desc, p.sesto.titre]));
  function brasserTextes() {
    const pris = dejaPris();
    for (const [id, liste] of Object.entries(CHAMPS)) if (!touches.has(id)) { const reste = liste.filter(t => t !== $(id).value && !pris.has(t)); $(id).value = hasard(reste.length ? reste : liste); }
  }
  for (const id of Object.keys(CHAMPS)) $(id).addEventListener('input', () => { if ($(id).value.trim()) touches.add(id); else touches.delete(id); });
  $('mBrasser').addEventListener('click', () => { if (touches.size === 3) touches.clear(); brasserTextes(); son('Micro-ondes'); });
  $('mChanger').addEventListener('click', () => { source = null; etape('machineFaim'); });
  const majQui = () => { const neuf = !$('mQui').value; $('mNeuf').hidden = !neuf; $('mNom').required = neuf; };
  $('mQui').addEventListener('change', majQui);
  function remplir() {
    $('mQui').innerHTML = '<option value="">Un sesto neuf</option>' + SESTOS.map(s => `<option value="${s.id}">${s.nom}, encore</option>`).join('');
    $('mNom').value = '';
    touches.clear(); brasserTextes(); majQui();
  }
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^jean[\s-]+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  function idLibre(nom) {
    const base = simple(nom) || 'sesto', pris = id => id === 'all' || SESTOS.some(s => s.id === id);
    let id = base;
    for (let n = 2; pris(id); n++) id = `${base}-${n}`;
    return id;
  }
  // Une nouvelle image, dessinée par nous : la photo d'origine (avec l'endroit où elle a été prise) sort jamais d'ici
  function developper() {
    const T = Math.round(borner(vue.c, 240, 900)), c = document.createElement('canvas');
    c.width = c.height = T;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(source, vue.x, vue.y, vue.c, vue.c, 0, 0, T, T);
    let u;
    for (const q of [.84, .76, .68, .58, .46]) {
      u = c.toDataURL('image/webp', q);
      if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', q);      // Safari sait pas faire de WebP
      if (u.length < 180000) break;
    }
    return u;
  }
  $('machineForm').addEventListener('submit', e => {
    e.preventDefault();
    const lui = SESTOS.find(s => s.id === $('mQui').value), ecrit = texteSur($('mNom').value, 24), nom = /^jean\b/i.test(ecrit) ? ecrit[0].toUpperCase() + ecrit.slice(1) : 'Jean-' + (ecrit || 'Mystère').replace(/^./, c => c.toUpperCase());
    const s = lui || SESTOS.find(x => simple(x.nom) === simple(nom));         // « Simon » : on le connaît, lui
    const f = verifierFiche({
      id: `f-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, sesto: s ? s.id : idLibre(nom), nom: s ? s.nom : nom, titre: s ? s.titre : $('mTitre').value || hasard(GRADES),
      legende: $('mLegende').value || hasard(LEGENDES), desc: $('mDesc').value || hasard(HISTOIRES), image: developper(), date: new Date().toLocaleDateString('fr-CA'),
      tete: [(tete.x - vue.x) / vue.c, (tete.y - vue.y) / vue.c, tete.r * LARGEUR / vue.c, tete.r / vue.c].map(v => +borner(v, .01, .99).toFixed(3)),
    });
    if (!f) return toast('La machine s\'est étouffée. Réessaye avec une autre photo.');
    derniere = f;
    source = null;
    const garde = modifier(l => [...l, f]);
    if (!garde) f.volante = true;
    navigator.storage?.persist?.().catch(() => {});       // « vide pas ça quand t'as pu de place »
    ajouter(f);
    finir(garde);
    trophee('fabrique');
  });

  // ── Sur le frigo ──
  // On relit avant d'écrire : un autre onglet a peut-être ajouté quelqu'un. « volante » : l'appareil a pas voulu la garder.
  function modifier(changer) {
    const lues = memoire.lire('frigoFiches', []), base = Array.isArray(lues) ? lues : [];
    mesFiches = changer([...base, ...mesFiches.filter(f => f.volante && !base.some(l => l.id === f.id))]);
    try { localStorage.setItem('frigoFiches', JSON.stringify(mesFiches.map(({ volante, ...f }) => f))); mesFiches.forEach(f => delete f.volante); return true; } catch { return false; }
  }
  // Une tête de plus dans le fond du fond (voir TETES dans sestosol.js). La bouche est à mi-chemin entre le nez pis le menton.
  const pourLeFond = p => { const [cx, cy, rx, ry] = p.fiche.tete; TETES.push([p.src, cx, cy, rx, ry, cy + ry * .5]); };
  function ajouter(f) {
    const p = inscrire(f);
    if (!p) return null;
    const s = p.sesto, vieux = $('frigo').querySelector(`.sesto[data-id="${s.id}"]`), bloc = monterSesto(s);
    vieux ? vieux.replaceWith(bloc) : document.querySelector('.manque').before(bloc);
    majListes(); majCompteur(); majVedettes();
    pourLeFond(p);
    if (Sestosol.tetes.length) Sestosol.preparer();
    if (facesEncrees.size) encrerFaces();
    if (Realite.niveau < 14) encrerFrigo();
    return p;
  }
  PHOTOS.filter(p => p.fiche).forEach(pourLeFond);

  // ── La fiche est faite ──
  const pasPubliees = () => mesFiches.filter(f => !f.publiee);
  function finir(garde = true) {
    const p = parId(derniere.id), n = pasPubliees().length;
    $('finiImg').src = p.src; $('finiImg').alt = p.nomComplet; $('finiLegende').textContent = p.legende;
    $('finiTexte').textContent = garde ? "C'est collé pour de bon sur ton appareil : tu peux fermer, ça va être encore là. Pour que toute la gang le voie, publie-le."
      : "Ton navigateur veut rien retenir (il est plein, ou en navigation privée). Publie-le, sinon il part quand tu fermes.";
    $('finiForm').hidden = false; $('finiEtat').textContent = '';
    $('finiPublier').textContent = n > 1 ? `Publier mes ${n} fiches` : 'Publier pour tout le monde';
    $('finiEncore').textContent = file.length ? `Le suivant (${file.length} qui attend${file.length > 1 ? 'ent' : ''})` : 'Un autre sesto';
    etape('machineFini');
    $('machineFini').querySelector('.polaroid').animate(mouvementReduit ? [] : [{ transform: 'translateY(-120%) rotate(-30deg)' }, { transform: 'translateY(6%) rotate(5deg)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    son('Victoire');
  }
  $('finiEncore').addEventListener('click', () => { if (file.length) suivante(); else { etape('machineFaim'); } });
  $('finiVoir').addEventListener('click', () => {
    d.close(); filtrer('all');
    const b = $('frigo').querySelector(`.sesto[data-id="${derniere.sesto}"] [data-photo="${derniere.id}"]`);
    if (!b) return;
    b.scrollIntoView({ block: 'center', behavior: 'instant' });
    b.focus({ preventScroll: true });
    claquer(b, 260);
    setTimeout(() => { const r = b.getBoundingClientRect(); son('Boing'); confettis(r.x + r.width / 2, r.y + r.height / 2, { particleCount: 60 }); }, mouvementReduit ? 0 : 560);
  });

  // ── Publier ──
  // La clé : un jeton GitHub « fine-grained » qui a juste le droit d'écrire dans le dépôt du site.
  let cleSession = '';
  const lireCle = () => cleSession || memoire.lire('sestoCle', '');
  $('cleLien').href = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'La clé du frigo', description: 'La machine à sestos ajoute des fiches sur sestosociety.com', target_name: 'sestosociety', expires_in: 366, contents: 'write' });
  async function github(chemin, methode = 'GET', corps) {
    const r = await fetch(`https://api.github.com/repos/${DEPOT}/${chemin}`, { method: methode, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${lireCle()}` }, body: corps && JSON.stringify(corps) });
    if (!r.ok) throw Object.assign(Error(`GitHub ${r.status}`), { code: r.status });
    return r.json();
  }
  const enListe = texte => JSON.parse(texte.slice(texte.indexOf('['), texte.lastIndexOf(']') + 1));
  const enTexte = liste => `// Les fiches collées sur le frigo de tout le monde. La machine à sestos écrit ici toute seule, une fiche par ligne.
// On peut corriger un mot à la main, mais c'est du JSON : guillemets doubles, pis une virgule entre les fiches.
var AJOUTS = [\n${liste.map(f => JSON.stringify(f)).join(',\n')}\n];\n`;
  // Un seul commit pour toute : « changer » reçoit la liste publiée et retourne la nouvelle, les images étant déjà envoyées
  async function commettre(message, changer, images = []) {
    for (let essai = 1; ; essai++) {
      const base = (await github('git/ref/heads/main')).object.sha, commit = await github('git/commits/' + base);
      let texte;
      try { texte = new TextDecoder().decode(Uint8Array.from(atob((await github('contents/js/ajouts.js?ref=' + base)).content.replace(/\s/g, '')), c => c.charCodeAt(0))); }
      catch (e) { throw e.code === 404 ? Object.assign(e, { code: 'vieux' }) : e; }
      const arbre = await github('git/trees', 'POST', { base_tree: commit.tree.sha, tree: [...images, { path: 'js/ajouts.js', mode: '100644', type: 'blob', content: enTexte(changer(enListe(texte))) }] });
      const neuf = await github('git/commits', 'POST', { message, tree: arbre.sha, parents: [base] });
      try { return await github('git/refs/heads/main', 'PATCH', { sha: neuf.sha, force: false }); }
      catch (e) { if (essai > 3 || ![409, 422].includes(e.code)) throw e; await pause(700 * essai); }     // quelqu'un d'autre vient de publier : on recommence par-dessus
    }
  }
  async function publier(fiches) {
    const images = [], lignes = [];
    for (const f of fiches) {
      const [type, contenu] = f.image.split(';base64,'), path = `images/ajouts/${f.id}.${type.endsWith('webp') ? 'webp' : 'jpg'}`;
      images.push({ path, mode: '100644', type: 'blob', sha: (await github('git/blobs', 'POST', { content: contenu, encoding: 'base64' })).sha });
      const { publiee, ...reste } = verifierFiche(f);
      lignes.push({ ...reste, image: path });
    }
    const noms = [...new Set(fiches.map(f => f.nom))].join(', ');
    await commettre(`Machine à sestos : ${noms}`, liste => [...liste.filter(f => !lignes.some(l => l.id === f.id)), ...lignes], images);
    modifier(l => l.map(f => lignes.some(p => p.id === f.id) ? { ...f, publiee: Date.now() } : f));
  }
  const MALHEURS = {
    401: 'GitHub reconnaît pas cette clé-là. Elle est mal copiée, ou elle est expirée.',
    403: "La clé est bonne, mais pas pour ce frigo-là : il lui faut « Contents : Read and write » sur sestosociety.com.",
    404: "La clé voit pas le dépôt sestosociety.com. À l'étape 2, faut le choisir dans la liste.",
    vieux: "Le site en ligne a pas encore la machine. Publie d'abord la nouvelle version du site.",
  };
  const malheur = e => MALHEURS[e.code] || (e.code ? `GitHub fait la baboune (erreur ${e.code}). Réessaye dans une minute.` : 'Ça passe pas. Regarde ton Internet, pis réessaye.');
  let enCours = false;
  async function toutPublier(ouEcrire) {
    if (enCours) return;
    enCours = true;
    const fiches = pasPubliees();
    if (!fiches.length) { enCours = false; return; }
    ouEcrire.textContent = 'Ça colle…';
    try {
      await publier(fiches);
      const dit = `${fiches.length > 1 ? `Publiées, les ${fiches.length}` : 'Publié'} ! Dans une minute ou deux, toute la gang va voir ça.`;
      if (d.open) { etape('machineFini'); $('finiForm').hidden = true; $('finiEtat').textContent = dit; } else toast(dit);
      son('Victoire'); confettis();
    } catch (e) {
      if ([401, 403, 404].includes(e.code)) { oublierCle(); etape('machineCle'); ouEcrire = $('cleEtat'); }
      ouEcrire.textContent = malheur(e);
    }
    enCours = false;
  }
  function oublierCle() { cleSession = ''; try { localStorage.removeItem('sestoCle'); } catch {} }
  $('finiForm').addEventListener('submit', e => { e.preventDefault(); if (lireCle()) toutPublier($('finiEtat')); else { $('cleEtat').textContent = ''; etape('machineCle'); } });
  $('machineCle').addEventListener('submit', e => {
    e.preventDefault();
    cleSession = $('cleTexte').value.trim();
    if ($('cleGarder').checked) memoire.ecrire('sestoCle', cleSession);
    $('cleTexte').value = '';
    toutPublier($('cleEtat'));
  });
  // Pas de clé : la fiche part par texto, à quelqu'un qui l'a
  $('cleSans').addEventListener('click', async () => {
    const img = new Image(), c = document.createElement('canvas');
    img.src = parId(derniere.id).src;
    await img.decode();
    c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0);
    const photo = new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92))], `${derniere.sesto}.jpg`, { type: 'image/jpeg' }), text = `Un sesto pour le frigo : ${derniere.nom}, ${derniere.titre}. ${derniere.legende} ${derniere.desc}`;
    if (navigator.canShare?.({ files: [photo] })) { try { await navigator.share({ files: [photo], text }); } catch {} return; }
    const a = document.createElement('a'), u = URL.createObjectURL(photo);
    a.href = u; a.download = photo.name; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
    copier(text, "La photo est téléchargée pis le texte est copié. Envoie les deux à quelqu'un qui a la clé.");
  });

  // ── Dans la fiche : publier, décrocher ──
  let aDecrocher = 0;
  function gerer(p) {
    const f = p.fiche, mienne = f && mesFiches.find(x => x.id === f.id);
    aDecrocher = 0;
    $('ficheAjout').hidden = !f || !(mienne || lireCle());
    if (!f) return;
    $('ficheOu').textContent = !mienne ? 'Sur le frigo de tout le monde.' : mienne.publiee ? 'Publié. Le site se met à jour, ça prend une minute ou deux.' : 'Juste sur ton appareil, pour l\'instant.';
    $('fichePublier').hidden = !mienne || !!mienne.publiee;
    $('ficheDecrocher').textContent = 'Décrocher';
  }
  $('fichePublier').addEventListener('click', () => { derniere = courante.fiche; $('fiche').close(); finir(); });
  $('ficheDecrocher').addEventListener('click', async () => {
    const f = courante.fiche, b = $('ficheDecrocher'), publique = f.image.startsWith('images/') || mesFiches.find(x => x.id === f.id)?.publiee;
    if (!aDecrocher) { aDecrocher = 1; b.textContent = publique ? 'Le décrocher pour tout le monde, sûr ?' : 'Le décrocher pour vrai ?'; return; }
    if (aDecrocher > 1) return;
    aDecrocher = 2;
    if (publique) {
      if (!lireCle()) { $('ficheOu').textContent = "Pour l'enlever du frigo de tout le monde, ça prend la clé. Publie une fiche avec la clé, pis reviens."; aDecrocher = 0; b.textContent = 'Décrocher'; return; }
      $('ficheOu').textContent = 'Ça décolle…';
      try {
        const ext = /\.jpg$|image\/jpeg/.test(f.image.slice(0, 60)) ? 'jpg' : 'webp';
        await commettre(`Machine à sestos : ${f.nom} est décroché du frigo`, liste => liste.filter(x => x.id !== f.id), [{ path: `images/ajouts/${f.id}.${ext}`, mode: '100644', type: 'blob', sha: null }]);
        memoire.ecrire('frigoDecroches', [...memoire.lire('frigoDecroches', []), f.id].slice(-200));       // le temps que le site se mette à jour
      } catch (e) { $('ficheOu').textContent = malheur(e); aDecrocher = 0; b.textContent = 'Décrocher'; return; }
    }
    modifier(l => l.filter(x => x.id !== f.id));
    // sa face est rendue partout, jusque dans les murs : on repart à neuf
    try { sessionStorage.setItem('frigoDit', `${f.nom} est plus sur le frigo. Y'a juste une trace de colle.`); } catch {}
    location.replace(location.pathname + location.search);
  });
  try { const dit = sessionStorage.getItem('frigoDit'); if (dit) { sessionStorage.removeItem('frigoDit'); setTimeout(() => toast(dit), 900); } } catch {}
  if ($('fiche').open) gerer(courante);                  // arrivé par un lien direct

  // ── Quoi de neuf sur le frigo de tout le monde ? ──
  // Le navigateur garde js/ajouts.js dix minutes : on redemande la vraie liste, en arrière-plan.
  if (location.protocol !== 'file:') setTimeout(async () => {
    try {
      const r = await fetch('js/ajouts.js', { cache: 'no-cache' });
      if (!r.ok) return;
      const liste = enListe(await r.text()), ici = new Set(liste.map(f => f.id)), perdue = f => f.publiee && Date.now() - f.publiee > 20 * 60000;
      // publiée pis arrivée : pu besoin de la copie. Publiée, mais disparue : décrochée ailleurs, elle reste ici.
      if (mesFiches.some(f => ici.has(f.id) || perdue(f))) modifier(l => l.filter(f => !ici.has(f.id)).map(f => perdue(f) ? { ...f, publiee: 0 } : f));
      const neufs = liste.filter(f => !parId(f.id) && !decroches.has(f.id)).map(f => { try { return ajouter(f); } catch { return null; } }).filter(Boolean);
      if (neufs.length) toast(neufs.length > 1 ? `${neufs.length} sestos viennent d'apparaître sur le frigo.` : `${neufs[0].sesto.nom} vient d'apparaître sur le frigo.`);
    } catch {}                                            // pas d'Internet : tant pis
  }, 2500);

  return { ouvrir, manger, gerer, publier: toutPublier, get etat() { return { occupee, file: file.length, vue: { ...vue }, tete: { ...tete }, bouche: { ...g } }; } };
})();
