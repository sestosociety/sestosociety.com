'use strict';
// Le sesto-sol : en dessous de toute, il reste juste un mot.
// Des sestos y vivent en liberté : ils marchent, mangent des pogos, se multiplient, chantent.
// Leurs têtes sont découpées dans les photos, comme dans un collage de 1969.

// photo ; centre, demi-largeur et demi-hauteur de la tête, hauteur de la bouche (en fraction de la photo)
const TETES = [
  ['Benito_01', .513, .46, .35, .44, .70], ['Emilie_02', .49, .42, .24, .34, .595], ['Chris_03', .565, .48, .40, .46, .70], ['Ben_01', .487, .39, .27, .32, .527],
  ['Dom_01', .49, .43, .33, .43, .665], ['Arthur_02', .447, .335, .26, .31, .493], ['Gilebert_03', .5, .42, .44, .43, .625], ['Simon_02', .49, .32, .33, .31, .51],
  ['Chris_02', .52, .49, .42, .48, .735], ['Gilebert_01', .51, .47, .46, .50, .745], ['Dom_02', .485, .50, .50, .50, .77], ['Emilie_03', .46, .50, .37, .48, .73],
];
// Ce qu'ils disent : le ton, pis ce que ça veut dire pour vrai
const PAROLES = {
  jase: [['.', "J'étais venu chercher de quoi."], ['?', "C'est-tu à toi, ça ?"], ['...', "J'ai oublié mon nom."], ['.', "C'est mardi, je pense."], ['?', 'As-tu vu mon autre bas ?'], ['!', 'Enfin de la visite !'], ['...', "C'est long, l'éternité."],
    ['.', "Y'a quelqu'un dans ma chaise."], ['?', "T'es qui, toi ?"], [':', 'Moi non plus.'], ['!', 'Fermez la porte !'], ['.', "Je cherchais la salle de bain."], ['?', 'On est-tu rendus ?'], ['...', 'Mon genou annonce de la neige.'], [':', "Je l'avais dit."]],
  pogne: [['!', 'Lâche-moi !'], ['!', 'Mes lunettes !'], ['!', 'Pas dans face !'], ['?', "C'est-tu un ascenseur ?"]],
  mange: [[':', 'Encore gelé au milieu.'], ['.', 'Manque de moutarde.'], ['...', "J'en prendrais un autre."]],
  tombe: [['!', 'La marcheeeee !'], ['...', 'Pas encore.'], ['!', 'À tantôt !']],
  revient: [['?', "C'est le même étage ?"], ['.', "J'ai vu ma vie. Plate."], ['!', 'Encore !']],
};

const Sestosol = (() => {
  const CREME = '#fff3d6', NUIT = '#1b0736', BAS = ['#e0267d', '#f6a329', '#45b8cb', '#ffd447', '#f2501e', '#ff8fb0', '#7ccb5a', '#0d7282'];
  const tetes = [], MAX = innerWidth < 700 ? 9 : 14, rnd = (a, b) => a + Math.random() * (b - a), borner = (v, a, b) => Math.max(a, Math.min(b, v));
  const rvb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const meler = (a, b, f) => { const p = rvb(a), q = rvb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * f)).join()})`; };

  // ── Le découpage ──
  // La clarté du visage, étalée du plus foncé au plus pâle : le fond en fait un mur de têtes
  function clarteDe(img, source) {
    const c = new OffscreenCanvas(128, 160), x = c.getContext('2d', { willReadFrequently: true });
    x.filter = 'blur(1.6px)'; x.drawImage(img, ...source, 0, 0, 128, 160);
    const d = x.getImageData(0, 0, 128, 160).data, lum = new Float32Array(128 * 160), dedans = [];
    for (let i = 0; i < lum.length; i++) {
      lum[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
      if (((i % 128 - 64) / 64) ** 2 + ((i / 128 - 80) / 80) ** 2 < .9) dedans.push(lum[i]);
    }
    dedans.sort((a, b) => a - b);
    // moitié étalement, moitié égalisation : chaque encre a sa part de visage
    const q = p => dedans[Math.floor(p * (dedans.length - 1))], bas = q(.03), haut = q(.97), rang = new Float32Array(257);
    for (let v = 0, k = 0; v <= 256; v++) { while (k < dedans.length && dedans[k] < v) k++; rang[v] = k / dedans.length; }
    return Uint8Array.from(lum, v => 255 * borner(.45 * (v - bas) / (haut - bas) + .55 * rang[v | 0], 0, 1));
  }
  // Aux ciseaux : le contour a des coins, pis il reste une marge de papier
  function decouper(face, l, h, graine) {
    const M = 18, c = new OffscreenCanvas(l + 2 * M, h + 2 * M), x = c.getContext('2d'), bord = new Path2D();
    for (let i = 0; i < 19; i++) { const a = i / 19 * 2 * Math.PI, r = 1 + .03 * Math.sin(i * 2.4 + graine * 1.7); bord.lineTo(l / 2 * r * Math.cos(a), h / 2 * r * Math.sin(a)); }
    bord.closePath();
    x.translate(M + l / 2, M + h / 2); x.lineJoin = 'round';
    x.strokeStyle = NUIT; x.lineWidth = 34; x.stroke(bord);
    x.strokeStyle = CREME; x.lineWidth = 18; x.stroke(bord);
    x.clip(bord); x.drawImage(face, -l * .52, -h * .52, l * 1.04, h * 1.04);
    return c;
  }
  let pretes = 0, ciseaux = null;                         // combien de TETES sont passées aux ciseaux
  // Une seule personne découpe à la fois : à deux, les faces changeraient de nom
  const preparer = () => ciseaux ??= decouperTout().finally(() => { ciseaux = null; });
  async function decouperTout() {
    while (pretes < TETES.length) {
      const i = pretes++, [nom, cx, cy, rx, ry, b] = TETES[i];
      const img = new Image();
      img.src = /[:/]/.test(nom) ? nom : `images/${nom}.webp`;
      try { await img.decode(); } catch { continue; }
      const w = img.naturalWidth, ht = img.naturalHeight, source = [(cx - rx) * w, (cy - ry) * ht, 2 * rx * w, 2 * ry * ht], l = 164, h = Math.round(l * ry * ht / (rx * w));
      const vraie = new OffscreenCanvas(l, h);
      vraie.getContext('2d').drawImage(img, ...source, 0, 0, l, h);
      let encree = vraie;
      try { encree = encrer(img, source, l, h, TIRAGES[i % TIRAGES.length].face); Fond.tete(tetes.length < MAX_TETES ? tetes.length : i % MAX_TETES, clarteDe(img, source)); } catch {}      // ouvert du disque dur : les photos restent des photos
      const v = decouper(vraie, l, h, i);
      tetes.push({ vraie: v, encree: decouper(encree, l, h, i), l: v.width, h: v.height, coupe: 18 + h * (b - cy + ry) / (2 * ry) });
      await pause(0);
    }
  }

  // ── Le dessin ──
  let dose = 1, vf = false;
  function membre(x, ax, ay, mx, my, bx, by, couleur, gros) {
    x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by);
    x.strokeStyle = NUIT; x.lineWidth = gros; x.stroke(); x.strokeStyle = couleur; x.lineWidth = gros * .46; x.stroke();
  }
  const taille = b => { const te = tetes[b.tete % tetes.length], l = b.l * b.naissance; return { te, l, h: l * te.h / te.l, J: l * .32 }; };
  const demi = b => { const { h, J } = taille(b); return h / 2 + J; };        // du centre de la tête jusqu'aux pieds
  function dessiner(x, b, t) {
    const { te, l, h, J } = taille(b), e = l / te.l, g = Math.max(5, l * .11), o = b.bouche;
    x.save();
    x.translate(b.x, b.y); x.rotate(b.a); x.scale(2 - b.mou, b.mou);
    x.lineCap = x.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const ph = b.pas + (s > 0 ? Math.PI : 0), hx = s * l * .15, px = s * l * .17 + Math.cos(ph) * l * .2 * b.allure, py = h / 2 + J - Math.max(0, Math.sin(ph)) * J * .6 * b.allure - 3, c = b.bas[s > 0 ? 1 : 0];
      membre(x, hx, h * .38, (hx + px) / 2 + b.dir * l * .06, h / 2 + J * .4, px, py - l * .05, c, g);
      x.beginPath(); x.ellipse(px + b.dir * l * .06, py - l * .035, l * .135, l * .075, 0, 0, 7); x.fillStyle = c; x.fill(); x.strokeStyle = NUIT; x.lineWidth = g * .5; x.stroke();
      const w = .95 - 2.3 * b.bras + Math.sin(t * 9 + s) * .3 * (b.bras > .2 ? 1 : .15), mx = s * l * (.46 + .27 * Math.cos(w)), my = h * .1 + l * .3 * Math.sin(w);
      membre(x, s * l * .43, h * .1, s * l * .56, h * .1, mx, my, CREME, g * .85);
    }
    if (b.parapluie) {
      const r = l * .82, y = -h / 2 - l * .16;
      x.save(); x.translate(l * .3, 0); x.rotate(-.12);
      membre(x, l * .28, h * .02, l * .3, -h * .3, 0, y - r * .5, '#e3c18c', g * .7);
      for (let k = 0; k < 5; k++) {                      // cinq pointes de toile
        const a = Math.PI + k * Math.PI / 5, z = a + Math.PI / 5;
        x.beginPath(); x.moveTo(0, y - r * .72); x.quadraticCurveTo(r * .8 * Math.cos(a), y - r * .72 + r * .1, r * Math.cos(a), y); x.quadraticCurveTo(r * (Math.cos(a) + Math.cos(z)) / 2, y - r * .17, r * Math.cos(z), y); x.quadraticCurveTo(r * .8 * Math.cos(z), y - r * .72 + r * .1, 0, y - r * .72);
        x.fillStyle = k % 2 ? CREME : b.bas[0]; x.fill(); x.strokeStyle = NUIT; x.lineWidth = g * .5; x.stroke();
      }
      x.restore();
    }
    if (b.lettre) {                                      // la pancarte, à bout de bras
      const c = l * 1.16, y = -h / 2 - c * .92;
      x.save(); x.translate(0, y + c / 2); x.rotate(Math.sin(t * 1.3 + b.x) * .04 + b.a * .5);
      x.fillStyle = b.papier; x.strokeStyle = NUIT; x.lineWidth = g * .7; x.beginPath(); x.roundRect(-c / 2, -c / 2, c, c, c * .09); x.fill(); x.stroke();
      x.fillStyle = NUIT; x.font = `${c * .74}px Oi, "Titan One", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(b.lettre, 0, c * .27);
      x.restore();
    }
    const y0 = -h / 2 + te.coupe * e;
    const moitie = (sy, sh, dy) => { x.drawImage(te.vraie, 0, sy, te.l, sh, -l / 2, dy, l, sh * e); if (dose > 0) { x.globalAlpha = dose; x.drawImage(te.encree, 0, sy, te.l, sh, -l / 2, dy, l, sh * e); x.globalAlpha = 1; } };
    if (o > .02) {
      // le gosier, la langue pis deux dents
      x.fillStyle = NUIT; x.beginPath(); x.moveTo(-l * .37, y0 + 2); x.lineTo(l * .37, y0 + 2); x.lineTo(l * .4, y0 - o * h * .3); x.lineTo(-l * .34, y0 - o * h * .05); x.fill();
      x.fillStyle = '#e0267d'; x.beginPath(); x.ellipse(l * .1, y0 + 1, l * .17, o * h * .1, -.1, Math.PI, 0); x.fill();
      x.fillStyle = CREME; x.fillRect(-l * .16, y0 - o * h * .055, l * .09, o * h * .06); x.fillRect(-l * .05, y0 - o * h * .055, l * .09, o * h * .06);
    }
    moitie(te.coupe - 1, te.h - te.coupe + 1, y0 - e);
    x.translate(-l * .4, y0); x.rotate(-.36 * o); x.translate(l * .4, -y0 - o * h * .03);
    moitie(0, te.coupe, -h / 2);
    x.restore();
  }
  function bulle(x, b, L) {
    if (!b.texte) return;
    const { h } = taille(b);
    x.font = '400 21px "Titan One", sans-serif';
    const l1 = x.measureText(b.texte).width; x.font = '700 14px Nunito, sans-serif';
    const l = Math.max(l1, vf ? x.measureText(b.vf).width : 0) + 26, ht = vf ? 58 : 38, cx = borner(b.x, l / 2 + 6, L - l / 2 - 6), y = Math.max(ht + 6, (b.etat === 'tombe' ? Math.min(b.y, trou.y) : b.y) - h / 2 - 16 - (b.lettre ? b.l * 1.1 : 0));
    x.fillStyle = CREME; x.strokeStyle = NUIT; x.lineWidth = 5; x.lineJoin = 'round';
    x.beginPath(); x.roundRect(cx - l / 2, y - ht, l, ht, 16); x.moveTo(b.x - 8, y - 2); x.lineTo(b.x + 2, y + 13); x.lineTo(b.x + 10, y - 2); x.stroke(); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = NUIT; x.font = '400 21px "Titan One", sans-serif'; x.fillText(b.texte, cx, y - ht + 20);
    if (vf) { x.font = '700 14px Nunito, sans-serif'; x.fillStyle = '#a3154f'; x.fillText(b.vf, cx, y - 15); }
  }
  function dessinerPogo(x, p) {
    const k = 1 - p.mange;
    x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.lineCap = 'round';
    x.strokeStyle = NUIT; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 12); x.lineTo(0, 34); x.stroke(); x.strokeStyle = '#e3c18c'; x.lineWidth = 5; x.stroke();
    x.strokeStyle = NUIT; x.lineWidth = 27; x.beginPath(); x.moveTo(0, 12 - 30 * k); x.lineTo(0, 11); x.stroke(); x.strokeStyle = '#d98a35'; x.lineWidth = 19; x.stroke();
    x.strokeStyle = '#f0bd7d'; x.lineWidth = 4; x.beginPath(); x.moveTo(-4, 10 - 26 * k); x.lineTo(-4, 6); x.stroke();
    x.restore();
  }

  // ── La parole ──
  function voix(nom, vitesse, x, volume, quand = 0) {
    const b = Toune.echauffer()[nom];
    if (!sonOuvert || !b || audio?.state !== 'running') return;
    const salle = Bruits.salle();
    const s = audio.createBufferSource(), g = audio.createGain(), p = audio.createStereoPanner();
    s.buffer = b; s.playbackRate.value = vitesse; g.gain.value = volume; p.pan.value = borner(x * 1.6 - .8, -.8, .8);
    s.connect(g).connect(p); p.connect(salle.bus); p.connect(salle.piece); s.start(audio.currentTime + quand);
  }
  const TEXTES = { '.': 'Sesto.', '?': 'Sesto ?', '!': 'Sesto !', '...': 'Sesto...', ':': 'Sesto-sesto.' };
  function parler(b, genre, fort = true) {
    const [ton, sens] = hasard(PAROLES[genre]);
    Object.assign(b, { texte: TEXTES[ton], vf: sens, debut: horloge, fin: horloge + (vf ? 2.6 : 1.5), articule: ton === '...' ? 1.2 : .75 });
    if (fort) voix('dit' + ton, b.timbre, b.x / marais.L, .5);
  }

  // ── Le marais ──
  let horloge = 0;
  const toile = $('maraisToile'), marais = { L: 0, H: 0, betes: [], pogos: [], roseaux: [] }, trou = { x: 0, y: 0, rx: 0, ry: 0 };
  const sol = x => marais.H - (marais.L < 700 ? 176 : 196) + 15 * Math.sin(x * .0052 + .8) + 7 * Math.sin(x * .013 + 2);
  const auTrou = x => Math.abs(x - trou.x) < trou.rx * .8;
  const nouvelle = (x, y, plus = {}) => ({ tete: Math.floor(Math.random() * TETES.length), l: (marais.L < 700 ? 70 : 96) * rnd(.85, 1.15), naissance: 1, ile: 0, x, y, vx: 0, vy: 0, a: 0, va: 0, dir: Math.random() < .5 ? -1 : 1, pas: rnd(0, 6), allure: 0, bras: 0, mou: 1, vm: 0, bouche: 0,
    bas: melanger(BAS).slice(0, 2), timbre: rnd(.8, 1.7), etat: 'marche', vitesse: rnd(26, 58), decision: rnd(0, 3), repas: 0, texte: '', debut: -9, fin: 0, articule: .75, ...plus });
  // Ils arrivent du ciel en parapluie : plus lent, plus digne. Un sur sept vise le trou pareil.
  const aCote = () => { let x; do x = rnd(.09, .91) * marais.L; while (auTrou(x)); return x; };
  function naitre(x = Math.random() < .14 ? trou.x : aCote(), y = -70, plus = { parapluie: true }) {
    if (marais.betes.length + evades.betes.length >= MAX) return null;
    const b = nouvelle(x, y, { etat: 'vole', vx: rnd(-60, 60), va: rnd(-3, 3), ...plus });
    // pas deux fois la même face tant qu'il en reste d'autres
    const prises = [...marais.betes, ...evades.betes].map(o => o.tete), libres = TETES.map((_, i) => i).filter(i => !prises.includes(i));
    const neuves = libres.filter(i => i >= 12);            // les têtes de la machine à sestos passent en premier
    if (libres.length) b.tete = hasard(neuves.length ? neuves : libres);
    marais.betes.push(b);
    if (mouvementReduit) { Object.assign(b, { etat: 'marche', parapluie: false, a: 0 }); if (auTrou(b.x)) b.x = aCote(); b.y = sol(b.x) - demi(b); }
    if (marais.betes.length + evades.betes.length >= MAX) trophee('elevage');
    return b;
  }
  function lacherPogo(x, y, vx = 0, vy = 0) {
    if (marais.pogos.length > 9) marais.pogos.shift();
    marais.pogos.push({ x, y, vx, vy, a: rnd(-1, 1), va: rnd(-5, 5), pose: false, mange: 0 });
  }
  // Ce que tout le monde a en commun, dans le marais comme en cavale
  function animer(b, dt) {
    const parle = horloge < b.debut + b.articule, chante = b.chant && horloge < b.chant;
    const ouvre = chante ? .75 : b.etat === 'mange' ? .5 + .5 * Math.sin(horloge * 24) : parle ? Math.abs(Math.sin((horloge - b.debut) / b.articule * 2 * Math.PI)) * .9 : b.etat === 'vole' && b.vy > 420 ? .8 : 0;
    b.bouche += (ouvre - b.bouche) * Math.min(1, dt * 20);
    if (horloge > b.fin) b.texte = '';
    b.vm += ((1 - b.mou) * 260 - b.vm * 13) * dt; b.mou = borner(b.mou + b.vm * dt, .6, 1.35);
    b.naissance = Math.min(1, b.naissance + dt * 2.2);
    const bras = b.lettre || b.etat === 'tenu' || b.etat === 'vole' || b.etat === 'tombe' || chante ? 1 : 0;
    b.bras += (bras - b.bras) * Math.min(1, dt * 8);
    // lancé vite, il traîne pas ses anneaux d'encre : ça ferait clignoter tout ce qu'il traverse
    const file = b.etat === 'vole' || b.etat === 'tenu' ? Math.hypot(b.vx, b.vy) : 0;
    b.ile += (borner(1.15 - file / 420, 0, 1) - b.ile) * Math.min(1, dt * (file > 250 ? 16 : 3.5));
  }
  function marcher(b, dt, L, hauteur, vise) {
    const loin = vise === undefined ? 0 : vise - b.x, presse = vise !== undefined;
    if (presse) b.dir = Math.sign(loin) || 1;
    else if ((b.decision -= dt) < 0) { b.decision = rnd(1.4, 5); b.arret = Math.random() < .28; if (Math.random() < .4) b.dir *= -1; }
    const v = b.arret && !presse || (b.chant && horloge < b.chant) ? 0 : b.vitesse * (presse ? 2.6 : 1) * b.l / 90;
    b.x += b.dir * v * dt; b.pas += v * dt / (b.l * .19); b.allure += ((v ? 1 : 0) - b.allure) * Math.min(1, dt * 8);
    const m = b.l * .5;
    if (b.x < m) { b.x = m; b.dir = 1; } if (b.x > L - m) { b.x = L - m; b.dir = -1; }
    b.y = hauteur(b.x) - demi(b) - Math.abs(Math.sin(b.pas)) * 4 * b.allure;
    b.a += (b.dir * .06 * b.allure + Math.sin(b.pas) * .05 * b.allure - b.a) * Math.min(1, dt * 9);
  }
  let main, record = 0, dernierBoing = 0;                // la bête qu'on tient, pis le plus long lancer
  const boing = () => { if (horloge - dernierBoing > .25) { dernierBoing = horloge; son('Boing'); } };
  function vivre(b, dt) {
    const L = marais.L;
    animer(b, dt);
    if (b.etat === 'tenu') {
      b.vx = (main.x - b.x) * 14; b.vy = (main.y - b.y) * 14;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.va += (-b.a * 60 - b.va * 5 - b.vx * .05) * dt; b.a += b.va * dt; b.allure = .9; b.pas += dt * 16;
    } else if (b.etat === 'vole') {
      if (b.parapluie) { b.vy = Math.min(b.vy + 700 * dt, 215); b.vx = Math.sin(horloge * 1.7 + b.timbre * 9) * 46; b.a = Math.sin(horloge * 1.7 + b.timbre * 9 + 1) * .16; b.va = 0; }
      else b.vy += 1500 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.pas += dt * 13; b.allure = .8;
      if (b.lance != null) b.lance += Math.abs(b.vx) * dt;
      const m = b.l * .5;
      if (b.x < m || b.x > L - m) { b.x = borner(b.x, m, L - m); b.vx *= -.7; b.va *= -1; boing(); }
      const pied = sol(b.x) - demi(b);
      if (b.y > pied && b.vy > 0) {
        b.parapluie = false;
        // on mesure au premier contact, comme au javelot ; les murs comptent
        const metres = (b.lance ?? 0) / (L < 700 ? 45 : 64);
        b.lance = null;
        if (auTrou(b.x)) { b.etat = 'tombe'; b.t = 0; parler(b, 'tombe'); if (metres > 3) b.vf = "Trou d'un coup !"; return; }
        if (metres > 1.5) Object.assign(b, { texte: `${metres.toFixed(1).replace('.', ',')} m`, vf: metres > record ? 'Nouveau record du sesto-sol !' : 'Peut faire mieux.', fin: horloge + 2.4 });
        record = Math.max(record, metres);
        if (metres >= 20) trophee('lancer');
        b.y = pied; b.mou = .68; b.vm = 0;
        if (b.vy > 330) { b.vy *= -.42; b.vx *= .72; b.va = b.vx * .012; boing(); }
        else { b.etat = 'marche'; b.decision = 0; b.a -= Math.round(b.a / (2 * Math.PI)) * 2 * Math.PI; }
      }
    } else if (b.etat === 'tombe') {
      b.t += dt; b.y += (260 + b.t * 900) * dt; b.x += (trou.x - b.x) * dt * 3; b.a += dt * 5; b.pas += dt * 20; b.allure = 1;
      if (b.t > 1.5) { Object.assign(b, { etat: 'vole', parapluie: true, x: aCote(), y: -140, vx: 0, vy: 0, va: 0, a: 0 }); setTimeout(() => { if (b.etat !== 'tenu') parler(b, 'revient'); }, 900); }
    } else if (b.etat === 'mange') {
      const p = b.pogo;
      p.mange = Math.min(1, p.mange + dt * 1.1); b.allure += (0 - b.allure) * Math.min(1, dt * 8);
      if (horloge > (b.croc || 0)) { b.croc = horloge + .3; son('Croc'); }
      if (p.mange >= 1) {
        marais.pogos = marais.pogos.filter(q => q !== p);
        b.etat = 'marche'; b.pogo = null; b.l = Math.min(b.l * 1.06, marais.L < 700 ? 92 : 128);
        if (++b.repas % 2 === 0 && naitre(b.x, b.y - b.l * .4, { vx: rnd(120, 320) * (Math.random() < .5 ? -1 : 1), vy: -rnd(520, 760), naissance: .25 })) { b.mou = 1.3; boing(); }
        else parler(b, 'mange');
      }
    } else {
      const chante = b.chant && horloge < b.chant;
      let but;
      if (!chante) for (const p of marais.pogos) if (p.pose && !p.prise && Math.abs(p.x - b.x) < Math.abs((but?.x ?? 1e9) - b.x) && Math.abs(p.x - b.x) < marais.L * .45 && (p.x - trou.x) * (b.x - trou.x) > 0) but = p;
      if (but && Math.abs(but.x - b.x) < b.l * .3) { b.etat = 'mange'; b.pogo = but; but.prise = true; return; }
      const avant = b.x;
      marcher(b, dt, L, sol, but?.x);
      if (auTrou(b.x) && !auTrou(avant)) { if (Math.random() < .25) { b.etat = 'tombe'; b.t = 0; parler(b, 'tombe'); } else { b.x = avant; b.dir *= -1; b.decision = rnd(1.5, 4); } }
      else if (auTrou(b.x)) b.dir = Math.sign(b.x - trou.x) || 1;
      if (chante && horloge % 1 < .5) b.y -= Math.abs(Math.sin(horloge * 2 * Math.PI)) * 7;
    }
  }
  function tomberPogos(dt) {
    for (const p of marais.pogos) if (!p.pose) {
      p.vy += 1300 * dt; p.x = borner(p.x + p.vx * dt, 14, marais.L - 14); p.y += p.vy * dt; p.a += p.va * dt;
      if (p.y > sol(p.x) - 11 && p.vy > 0) {
        if (auTrou(p.x)) { p.perdu = p.y > marais.H; continue; }
        p.y = sol(p.x) - 11;
        if (p.vy > 240) { p.vy *= -.4; p.vx *= .6; } else { p.pose = true; p.a = Math.PI / 2 * (Math.cos(p.a) > 0 ? 1 : -1); }
      }
    }
    if (marais.pogos.some(p => p.perdu)) marais.pogos = marais.pogos.filter(p => !p.perdu);
  }
  // La colline : des strates de terre dans le réel, un arc-en-ciel quand ça décroche
  const STRATES = [['#4f7a3c', '#0d7282'], ['#5b3f28', '#45b8cb'], ['#4d3522', '#ffd447'], ['#40301f', '#f6a329'], ['#36281a', '#f2501e'], ['#2c2015', '#e0267d'], ['#221910', '#4a0f6b'], ['#0b363f', '#1b0736']];
  function peindreMarais(x, t) {
    const { L, H } = marais;
    x.clearRect(0, 0, L, H);
    for (const r of marais.roseaux) {
      const y = sol(r.x) + 6, p = Math.sin(t * .9 + r.ph) * 9 + r.pousse, tx = r.x + p, ty = y - r.h;
      x.lineCap = 'round'; membre(x, r.x, y, r.x, y - r.h * .5, tx, ty, '#7ccb5a', 11);
      if (r.repousse < 1) continue;
      const k = Math.min(1, (r.repousse - 1) * 2);
      x.save(); x.translate(tx, ty); x.rotate(p * .012); x.scale(k, k);
      x.strokeStyle = NUIT; x.lineWidth = 27; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, -34); x.stroke(); x.strokeStyle = '#d98a35'; x.lineWidth = 18; x.stroke(); x.restore();
    }
    STRATES.forEach(([vrai, fou], k) => {
      x.beginPath(); x.moveTo(0, H + 5);
      for (let i = 0; i <= L + 12; i += 12) x.lineTo(i, sol(i) + k * 25 + (k ? Math.sin(i * .009 * (1 + k * .13) + k * 2 + t * .25) * (4 + k) * (.25 + .75 * dose) : 0));
      x.lineTo(L + 12, H + 5); x.fillStyle = meler(vrai, fou, dose); x.fill();
      if (!k) { x.strokeStyle = NUIT; x.lineWidth = 6; x.stroke(); }
    });
    // le trou, qui aspire
    for (let k = 0; k < 7; k++) {
      const r = 1.12 - ((k + (t * .35) % 1) / 7) * .95;
      x.beginPath(); x.ellipse(trou.x, trou.y, trou.rx * r, trou.ry * r, 0, 0, 7); x.fillStyle = meler(['#1b0736', '#2a1a10'][k % 2], TROU[((k - Math.floor(t * .35)) % 6 + 6) % 6], dose * .9 + .1); x.fill();
    }
    x.beginPath(); x.ellipse(trou.x, trou.y, trou.rx * .62, trou.ry * .6, 0, 0, 7); x.fillStyle = NUIT; x.fill();
    x.beginPath(); x.ellipse(trou.x, trou.y, trou.rx * 1.12, trou.ry * 1.12, 0, 0, 7); x.strokeStyle = NUIT; x.lineWidth = 6; x.stroke();
    for (const p of marais.pogos) dessinerPogo(x, p);
    const dedans = b => b.etat === 'tombe';
    for (const b of marais.betes) if (dedans(b)) {       // il disparaît derrière le bord d'en avant
      x.save(); x.beginPath(); x.rect(0, -200, L, trou.y + 200); x.ellipse(trou.x, trou.y, trou.rx * .95, trou.ry, 0, 0, Math.PI); x.clip(); dessiner(x, b, t); x.restore();
    }
    for (const b of marais.betes) if (!dedans(b) && b !== main?.bete) dessiner(x, b, t);
    if (main?.bete) dessiner(x, main.bete, t);
    for (const b of marais.betes) bulle(x, b, L);
  }
  const TROU = ['#e0267d', '#1b0736', '#f6a329', '#1b0736', '#45b8cb', '#1b0736'];
  // dessine à la bonne résolution ; retourne le contexte, en px CSS
  function mesurer(c, s) {
    const k = Math.min(devicePixelRatio || 1, 1.5), l = c.clientWidth, h = c.clientHeight, x = s.x ??= c.getContext('2d');
    if (c.width !== Math.round(l * k) || c.height !== Math.round(h * k)) { c.width = Math.round(l * k); c.height = Math.round(h * k); }
    x.setTransform(k, 0, 0, k, 0, 0);
    if (l === s.L && h === s.H) return x;
    s.L = l; s.H = h;
    if (s === marais && l) {
      Object.assign(trou, { x: l / 2, rx: Math.min(150, l * .2), ry: Math.min(40, l * .062) }); trou.y = sol(l / 2) + trou.ry * 1.35;
      Object.assign($('trou').style, { top: trou.y - trou.ry * 1.1 - h + $('marais').clientHeight + 'px', width: trou.rx * 2.2 + 'px', height: trou.ry * 2.2 + 'px' });
      const n = Math.max(4, Math.round(l / 130));
      s.roseaux = Array.from({ length: n }, (_, i) => ({ x: (i + rnd(.25, .75)) / n * l, h: rnd(90, 190), ph: rnd(0, 6), pousse: 0, repousse: 2 })).filter(r => Math.abs(r.x - trou.x) > trou.rx * 1.25);
      s.betes.forEach(b => { b.x = Math.min(b.x, l - b.l / 2); if (b.etat === 'marche') b.y = sol(b.x) - demi(b); });
    }
    return x;
  }
  let prochaineJase = 3, attendus = innerWidth < 700 ? 4 : 6, prochaineArrivee = 0;   // ils tombent du ciel un par un, jamais en paquet
  quandVisible(toile, (t, dt) => {
    horloge = t || performance.now() / 1000; dose = Fond.pret ? Fond.dose : +racine.style.getPropertyValue('--d');
    const x = mesurer(toile, marais);
    if (!marais.L || !tetes.length) return;
    if (attendus && horloge > prochaineArrivee) { attendus--; prochaineArrivee = horloge + (mouvementReduit ? 0 : .5); if (naitre()) boing(); }
    for (const r of marais.roseaux) { r.pousse -= r.pousse * Math.min(1, dt * 2); r.repousse = Math.min(2, r.repousse + dt * .12); }
    for (const b of [...marais.betes]) vivre(b, dt);
    tomberPogos(dt);
    if (horloge > prochaineJase) {
      const libres = marais.betes.filter(b => b.etat === 'marche' && !b.texte && !(b.chant > horloge));
      prochaineJase = horloge + rnd(1.6, 3.4);
      if (libres.length) parler(hasard(libres), 'jase', Math.random() < .45);
    }
    peindreMarais(x, t);
  });

  // ── La main ──
  // la page peut être virée à l'envers par la zapette : la souris aussi, d'abord
  const lieu = (e, el) => { const r = el.getBoundingClientRect(), v = racine.classList.contains('vire'); return v ? [r.right - e.clientX, r.bottom - e.clientY] : [e.clientX - r.left, e.clientY - r.top]; };
  const touchee = (betes, x, y) => [...betes].reverse().find(b => { const { l, h } = taille(b); return b.etat !== 'tombe' && ((x - b.x) / (l * .56)) ** 2 + ((y - b.y) / (h * .56)) ** 2 < 1; });
  // le pré prend les clics, pas la toile : elle déborde en haut, pis elle couvrirait la zapette
  const pre = $('marais');
  pre.addEventListener('pointerdown', e => {
    if (!tetes.length || e.target.closest('button')) return;
    if (sonOuvert) reveiller();
    const [x, y] = lieu(e, toile), b = touchee(marais.betes, x, y);
    if (b) {
      pre.setPointerCapture(e.pointerId);
      if (b.pogo) { b.pogo.prise = false; b.pogo = null; }
      main = { bete: b, id: e.pointerId, x, y, dx: b.x - x, dy: b.y - y, trace: [] };
      main.x = b.x; main.y = b.y; b.etat = 'tenu'; b.chant = 0; b.parapluie = false; parler(b, 'pogne');
      return;
    }
    const r = marais.roseaux.find(q => q.repousse >= 1.9 && Math.abs(x - q.x) < 26 && Math.abs(y - (sol(q.x) - q.h - 14)) < 40);
    if (r) { r.repousse = 0; r.pousse = 26; lacherPogo(r.x, sol(r.x) - r.h - 14, rnd(-40, 40)); return son('Croc'); }
    if (y < sol(x)) lacherPogo(x, y);
  });
  pre.addEventListener('touchstart', e => { const p = e.changedTouches[0], [x, y] = lieu(p, toile); if (tetes.length && !e.target.closest('button') && touchee(marais.betes, x, y)) e.preventDefault(); }, { passive: false });   // on tient un sesto : la page défile pas
  pre.addEventListener('pointermove', e => {
    if (main?.id !== e.pointerId) return;
    const [x, y] = lieu(e, toile);
    main.x = x + main.dx; main.y = Math.min(y + main.dy, sol(borner(x, 0, marais.L)) - main.bete.l * .6);
    main.trace.push([e.timeStamp, x, y]); if (main.trace.length > 6) main.trace.shift();
  });
  const lacher = e => {
    if (main?.id !== e.pointerId) return;
    const b = main.bete, [a, z] = [main.trace[0], main.trace.at(-1)], dt = a && z && z[0] > a[0] && e.timeStamp - z[0] < 90 ? (z[0] - a[0]) / 1000 : 0;
    Object.assign(b, { etat: 'vole', lance: 0, vx: dt ? borner((z[1] - a[1]) / dt, -1700, 1700) : 0, vy: dt ? borner((z[2] - a[2]) / dt, -1500, 1200) : 0 });
    b.va = borner(b.vx * .008, -9, 9);
    main = null;
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pre.addEventListener(n, lacher));

  // ── Les pitons du marais ──
  const occasion = f => () => { if (sonOuvert) reveiller(); if (tetes.length && marais.L) f(); };
  $('solPlus').addEventListener('click', occasion(() => { if (marais.betes.length + evades.betes.length + attendus < MAX) attendus++; else { son('Klaxon'); if (marais.betes.length) parler(hasard(marais.betes), 'jase'); } }));
  $('solPluie').addEventListener('click', occasion(() => { for (let i = 0; i < 6; i++) setTimeout(() => { lacherPogo(rnd(.06, .94) * marais.L, -30 - rnd(0, 60)); }, i * 130); son('Laser cheap'); }));
  // La chorale : quatre voix, cinq accords, un mot
  const PARTITION = [[0, [57]], [1.25, [50, 57, 62, 66]], [2.6, [48, 55, 60, 64]], [3.8, [43, 55, 59, 62]], [5, [45, 57, 61, 64]], [6.3, [38, 57, 62, 69]]];
  let concert = 0;
  function chorale() {
    if (horloge < concert || !marais.betes.length) return;
    concert = horloge + 8.2;
    const choeur = marais.betes.filter(b => ['marche', 'mange'].includes(b.etat));
    PARTITION.forEach(([quand, notes], i) => setTimeout(() => {
      choeur.forEach((b, k) => { if (i || !k) { b.chant = horloge + (i === 5 ? 1.9 : 1.05); b.texte = i === 5 ? 'SESTOOO !' : 'Sesto !'; b.vf = ['Un, deux...', 'Quand le micro-ondes', 'fait bip', 'pis que le pogo', 'est encore gelé', 'au miliiiieu !'][i]; b.fin = b.chant; b.debut = -9; } });
      for (const n of notes) { const p = plusPres(NOTES_CHANT, n); voix('chant' + p, 2 ** ((n - p) / 12), rnd(.2, .8), notes.length > 1 ? .4 : .6); }
    }, quand * 1000));
  }
  $('solChorale').addEventListener('click', occasion(chorale));

  // ── En cavale : les sestos évadés se promènent au bas de l'écran, partout sur le site ──
  const evades = { L: 0, H: 0, betes: [], toile: null, boucle: 0, avant: 0 };
  function cavale(t) {
    const c = evades.toile;
    if (!evades.betes.length) { c.remove(); evades.toile = null; evades.boucle = 0; return; }
    evades.boucle = requestAnimationFrame(cavale);
    const dt = Math.min(.1, (t - evades.avant) / 1000); evades.avant = t; horloge = t / 1000; dose = Fond.pret ? Fond.dose : +racine.style.getPropertyValue('--d');
    const x = mesurer(c, evades);
    x.clearRect(0, 0, evades.L, evades.H);
    for (const b of evades.betes) { animer(b, dt); marcher(b, dt, evades.L, () => evades.H - 4); dessiner(x, b, horloge); }
    if (Math.random() < dt * .25) { const b = hasard(evades.betes); if (!b.texte) parler(b, 'jase', false); }
    for (const b of evades.betes) bulle(x, b, evades.L);
  }
  function evasion() {
    if (mouvementReduit) return toast('La cage est ouverte. Personne a le goût de se lever.');
    const partants = marais.betes.filter(b => b.etat === 'marche').slice(0, 5), faces = melanger([...TETES.keys()]);
    marais.betes = marais.betes.filter(b => !partants.includes(b));
    // le marais est encore vide ? y'en avait trois dans la cage
    while (tetes.length && partants.length < 3 && marais.betes.length + evades.betes.length + partants.length < MAX) partants.push(nouvelle(0, 0, { tete: faces.pop() }));
    if (!partants.length) return;
    partants.forEach((b, i) => { Object.assign(b, { x: rnd(.05, .95) * innerWidth, a: 0, etat: 'marche', vitesse: rnd(40, 80) }); evades.betes.push(b); });
    if (!evades.toile) { evades.toile = document.createElement('canvas'); evades.toile.id = 'evades'; evades.toile.ariaHidden = 'true'; evades.x = null; evades.L = 0; document.body.append(evades.toile); evades.avant = performance.now(); evades.boucle = requestAnimationFrame(cavale); }
  }
  document.addEventListener('pointerdown', e => {
    if (!evades.toile || e.target.closest('dialog, button, a, input')) return;
    const r = evades.toile.getBoundingClientRect(), b = touchee(evades.betes, e.clientX - r.left, e.clientY - r.top);
    if (!b) return;
    evades.betes = evades.betes.filter(o => o !== b);
    Object.assign(b, { x: aCote(), y: -140, etat: 'vole', parapluie: true, vy: 0, texte: '' }); marais.betes.push(b);
    son('Boing'); piasses(5);
    toast(evades.betes.length ? `Pogné ! 5 piasses. Y'en reste ${evades.betes.length} en cavale.` : 'Pogné ! Tout le monde est de retour au sesto-sol. 5 piasses.');
  });

  // ── Les pancartes : cinq sestos qui tiennent le titre, à peu près dans l'ordre ──
  const titre = { L: 0, H: 0, betes: [] }, affichage = $('pancartes');
  let melange = 5, ordre = [0, 1, 2, 3, 4];
  quandVisible(affichage, (t, dt) => {
    horloge = t || performance.now() / 1000; dose = Fond.pret ? Fond.dose : +racine.style.getPropertyValue('--d');
    const x = mesurer(affichage, titre), { L, H } = titre;
    if (!L || tetes.length < 5) return;
    const l = Math.min(L / 6.1, H * .34), place = i => L / 2 + (i - 2) * Math.min(L / 5.05, l * 1.55);
    if (!titre.betes.length) titre.betes = [...'SESTO'].map((c, i) => nouvelle(place(i), 0, { tete: [1, 0, 3, 4, 5][i], lettre: c, papier: ['#ffd447', '#45b8cb', '#ff8fb0', '#f6a329', '#fff3d6'][i], bras: 1, saut: 0, vs: 0 }));
    if (dt && horloge > melange) {
      const droit = ordre.every((v, i) => v === i), i = Math.floor(rnd(0, 4));
      if (droit) { [ordre[i], ordre[i + 1]] = [ordre[i + 1], ordre[i]]; melange = horloge + 3.4; setTimeout(() => parler(hasard(titre.betes), 'jase', false), 1500); }
      else { ordre = [0, 1, 2, 3, 4]; melange = horloge + rnd(6, 11); }
    }
    x.clearRect(0, 0, L, H);
    titre.betes.forEach((b, i) => {
      b.l = l;
      const but = place(ordre.indexOf(i)), loin = but - b.x, v = Math.sign(loin) * Math.min(Math.abs(loin) / Math.max(dt, .001), 190);
      animer(b, dt);
      if (dt) { b.x += v * dt; b.pas += Math.abs(v) * dt / (l * .19); b.allure += ((Math.abs(v) > 2 ? 1 : 0) - b.allure) * Math.min(1, dt * 9); if (v) b.dir = Math.sign(v); } else b.x = but;
      b.vs += 1300 * dt; b.saut = Math.min(0, b.saut + b.vs * dt); if (!b.saut) b.vs = 0;
      b.y = H - 6 - demi(b) + b.saut; b.a = Math.sin(t * 1.1 + i * 1.7) * .035;
      dessiner(x, b, t);
    });
    titre.betes.forEach(b => bulle(x, b, L));
  });
  affichage.addEventListener('pointerdown', e => {
    if (sonOuvert) reveiller();
    const b = tetes.length && touchee(titre.betes, ...lieu(e, affichage));
    if (b) { b.vs = -430; b.saut = -1; parler(b, 'pogne'); }
  });

  // Les têtes sont aussi des îles pour le fond : les anneaux d'encre les suivent
  Fond.crochets.formes = () => {
    const iles = [];
    for (const [c, s] of [[toile, marais], [affichage, titre], [evades.toile, evades]]) {
      if (!c || !s.betes.length) continue;
      const r = c.getBoundingClientRect(), v = racine.classList.contains('vire') && c !== evades.toile;
      if (r.bottom < 0 || r.top > innerHeight) continue;
      for (const b of s.betes) if (b.etat !== 'tombe' && b.ile > .05) { const l = taille(b).l * b.ile, h = taille(b).h * b.ile; iles.push([v ? r.right - b.x : r.left + b.x, v ? r.bottom - b.y : r.top + b.y, l * .5, h * .5, b.a]); }
    }
    return iles;
  };

  // ── La zapette : neuf pitons pareils ──
  let photoUnique = false;
  const PITONS = [
    ["Ça vire la page à l'envers.", () => { racine.classList.add('vire'); setTimeout(() => racine.classList.remove('vire'), 7000); }],
    ["Ça ouvre la cage. Y'en a en cavale en bas de l'écran.", evasion],
    ['Ça réveille le grand œil.', () => { if (delique()) grandOeil(); else son('Klaxon'); }],
    ['Ça brasse la bâtisse.', () => { secousse(); son('Vache'); }],
    ['Ça joue avec le curseur de réalité.', () => Realite.derailler()],
    ['Ça part une averse de bas.', () => { pluieEmoji('🧦', '🌭', '🧦'); son('Laser cheap'); }],
    ["Ça change tous les mots d'en haut. Va voir.", () => { if (!effet('mots')) document.querySelector('.breaker[data-fx="mots"]').click(); }],
    ['Ça met la même face sur tout le frigo. Va voir.', () => {
      photoUnique = !photoUnique;
      const vedette = hasard(PHOTOS).src;
      document.querySelectorAll('.photo').forEach(p => {
        const img = p.querySelector('img');
        img.dataset.vraie ??= img.getAttribute('src'); img.src = photoUnique ? vedette : img.dataset.vraie;
        p.querySelector('.encree')?.remove(); delete p.dataset.encre;
      });
      if (Realite.niveau < 14) encrerFrigo();
    }],
    ['Ça fait rien pantoute.', () => son('Prout')],
  ];
  const ordrePitons = melanger(PITONS), essayes = new Set();
  $('zapette').innerHTML = ordrePitons.map((_, i) => `<button type="button" style="--b:${['#f6a329', '#ff8fb0', '#45b8cb', '#ffd447', '#7ccb5a'][i * 2 % 5]}" aria-label="Piton mystère ${i + 1}">Sesto</button>`).join('');
  $('zapette').addEventListener('click', e => {
    const b = e.target.closest('button'), i = [...$('zapette').children].indexOf(b);
    if (i < 0) return;
    if (sonOuvert) reveiller();
    const [effetVf, faire] = ordrePitons[i];
    essayes.add(i); b.classList.add('use'); b.setAttribute('aria-label', `Piton ${i + 1} : ${effetVf}`);
    $('zapTexte').textContent = 'Sesto !'; $('zapTexte').dataset.vf = effetVf;
    voix('dit!', rnd(.9, 1.3), .5, .4);
    faire();
    if (essayes.size === PITONS.length) trophee('zapette');
  });

  // ── Les sous-titres ──
  function sousTitrer(v) {
    vf = v;
    $('sestosol').classList.toggle('traduit', v);
    $('vf').setAttribute('aria-pressed', v); $('vf').textContent = v ? 'Sesto !' : 'Sesto ?';
    memoire.ecrire('sestoSousTitres', v);
  }
  $('vf').addEventListener('click', () => sousTitrer(!vf));
  sousTitrer(memoire.lire('sestoSousTitres', false) === true);

  // ── Le trou : on ressort par en arrière du frigo ──
  $('trou').addEventListener('click', async () => {
    if (document.querySelector('.passage')) return;
    const passage = document.createElement('div'), grand = Math.hypot(innerWidth, innerHeight) / 2 + 20;
    passage.className = 'passage'; document.body.append(passage);
    const glisser = (de, a, ms) => new Promise(ok => { const t0 = performance.now(); (function pas(t) { const f = mouvementReduit ? 1 : borner((t - t0) / ms, 0, 1); passage.style.setProperty('--rayon', de + (a - de) * f * f * (3 - 2 * f) + 'px'); f < 1 ? requestAnimationFrame(pas) : ok(); })(t0); });
    voix('dit...', .8, .5, .6);
    await glisser(grand, 0, 900);
    scrollTo({ top: 0, behavior: 'instant' });
    await pause(450);
    son('Prout');
    await glisser(0, grand, 1100);
    passage.remove();
    toast("T'es ressorti par en arrière du frigo. Ça arrive à tout le monde.");
    trophee('boucle');
  });

  // ── L'arrivée ──
  new IntersectionObserver((e, o) => { if (e.some(q => q.isIntersecting)) { o.disconnect(); preparer(); } }, { rootMargin: '1800px' }).observe($('sestosol'));
  let accueilli = false;
  new IntersectionObserver(e => {
    const la = e.at(-1).isIntersecting;
    Toune.chanter(la);                                   // icitte, même la toune a juste un mot
    if (la && !accueilli) { accueilli = true; trophee('sestosol'); setTimeout(() => { if (!vf && !occupe()) toast('Icitte, ça parle juste sesto. Le piton « Sesto ? » met les sous-titres.'); }, 3600); }
  }, { rootMargin: '-35% 0px' }).observe($('sestosol'));
  const dessinerA = (x, b, t, d) => { const avant = dose; dose = d; dessiner(x, b, t); dose = avant; };       // d : 0, la photo ; 1, les encres
  return { nouvelle, taille, demi, voix, dessinerA, dessinerPogo, marais, evades, titre, tetes, preparer, naitre, lacherPogo, chorale, evasion, get main() { return main; }, get record() { return record; }, PITONS, ordrePitons, sol, trou };
})();
