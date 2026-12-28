'use strict';
// La porte du frigo. Le site est une porte depuis le début ; astheure, elle ouvre.
// Tant que la lumière est éteinte, y'a un party là-dedans. À partir d'un certain jour dans la porte, clic,
// la lumière s'allume, pis tout le monde fait semblant d'être de la bouffe. Faut ouvrir ben, ben lentement.
// Dedans, y'a de quoi fouiller (CACHETTES, plus bas). Les deux jeux s'ouvrent juste quand t'es embarqué, la porte fermée :
// le frigo à bière (js/zesto.js, La Légende du Sesto) pis le congélo à gratter (js/metrovania.js, Les Aventures du Sesto surgelé).
window.Porte = (() => {
  const NUIT = '#1b0736', CREME = '#fff3d6', NEONS = ['#e0267d', '#ffd447', '#45b8cb', '#f2501e', '#ff8fb0', '#7ccb5a'];
  const borner = (v, a, b) => Math.max(a, Math.min(b, v)), doux = v => { v = borner(v, 0, 1); return v * v * (3 - 2 * v); }, rnd = (a, b) => a + Math.random() * (b - a);
  const hache = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const rvb = {}, enChiffres = h => rvb[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  // ── Les morceaux ──
  document.body.insertAdjacentHTML('beforeend', `<i id="joint" aria-hidden="true"></i>
    <button id="poignee" type="button" data-calme aria-label="La poignée du frigo. Tire dessus, ou pèse sur les flèches."><svg viewBox="0 0 40 260" aria-hidden="true"><path d="M31 14H20Q8 14 8 30V230Q8 246 20 246H31" fill="none" stroke="#1b0736" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 14H20Q8 14 8 30V230Q8 246 20 246H31" fill="none" stroke="#fff3d6" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 44V216" stroke="#45b8cb" stroke-width="4" stroke-linecap="round"/></svg></button>`);
  document.documentElement.insertAdjacentHTML('beforeend', `<div id="dedans" data-calme hidden><canvas></canvas><div class="cachettes"></div>
    <div class="dedans-pitons"><button class="btn" id="porteFermer" type="button">Ferme la porte&nbsp;!</button><button class="btn pale" id="porteEntrer" type="button">Embarquer pis fermer la porte</button></div></div><i id="tranche" aria-hidden="true"><b></b></i>`);
  const voile = document.body.appendChild(Object.assign(document.createElement('i'), { id: 'voile' })), dedans = $('dedans'), toile = dedans.querySelector('canvas'), x = toile.getContext('2d'), tranche = $('tranche'), poignee = $('poignee'), corps = document.body.style;

  // ── La géométrie : des pentures à gauche, pis un œil qui part de la poignée et s'en vient en face ──
  const RAD = Math.PI / 180, MAX = 96 * RAD;
  let W = innerWidth, H = innerHeight, defil = 0;
  const loin = () => 1.5 * Math.max(W, H * .8), oeilX = a => W * (1 - .5 * doux((a / RAD - 20) / 55));
  const bord = (a, r = W, o = oeilX(a)) => { const P = loin(); return o + (r * Math.cos(a) - o) * P / (P - r * Math.sin(a)); };      // où est rendu, à l'écran, un point à r px des pentures
  const angleDe = (px, r) => { let a = 0, b = MAX; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; bord(m, r) > px ? a = m : b = m; } return a; };
  const jour = () => borner(1 - bord(angle) / W, 0, 1);          // le jour dans la porte, de 0 à 1
  const seuil = () => W < 700 ? .34 : .19;                       // à partir d'ici, la lumière s'allume
  let bordSens = 1, vire = -9;
  let vite = 0, vit = 0, ombre = 0, regard = W;                              // rad/s, la noirceur sur la face de la porte, pis où est rendu l'œil
  let angle = 0, but = 0, etat = 'fermee', boucle = 0, avant = 0, horloge = 0;       // fermee, tiree (dans la main), libre (elle bouge toute seule), ouverte
  function virer() {
    const P = loin(), o = regard, vue = (yo) => `translate(${o}px, ${yo}px) perspective(${P}px) translate(${-o}px, ${-yo}px) rotateY(${-angle}rad)`;
    corps.transform = vue(defil + H / 2);
    tranche.style.transform = `${vue(0)} translateX(${W}px) rotateY(90deg)`;      // son origine à elle est déjà à mi-hauteur
    voile.style.opacity = ombre.toFixed(3);      // sur le voile lui-même : une variable posée sur la page ferait recalculer toute la page à chaque image
  }

  // ── La lumière ──
  let allumee = false, lum = 0, declic = -9, depuis = 0, complice = false, noirceur = 0, rideau = 0, mefiance = 0;
  const c = (clair, sombre) => { if (lum >= 1) return clair; if (lum <= 0) return sombre; const p = enChiffres(sombre), q = enChiffres(clair); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * lum)).join()})`; };
  let encre = NUIT;

  // ── La mise en place ──
  let niveaux = 3, u = 300, haut = 0, vx = 0, vy = 0, cam = 1, choses = [], gars = [];
  const FOND = .74;                                              // la grosseur du mur du fond
  const proj = (px, py, d) => { const s = 1 - (1 - FOND) * d; return [vx + (px - vx) * s, vy + (py - vy) * s, s]; };
  const sol = n => haut + (n + 1) * u;
  const LARGE = { frigobiere: .86, civil: .96, tiroir: 1.14, platines: 1.2, lait: .5, moutarde: .24, oeufs: .68, cornichons: .36, tupper: .62, jello: .62, dinde: 1, pate: .66 }, CACHE = new Set(['frigobiere', 'civil', 'tiroir', 'lait', 'dinde', 'jello', 'cornichons', 'tupper', 'pate']);
  const MENU = [['platines', 'lait', 'oeufs', 'moutarde', 'pate'], ['civil', 'jello', 'cornichons', 'moutarde', 'lait', 'oeufs'], ['frigobiere', 'tiroir', 'dinde', 'moutarde', 'pate', 'oeufs']];
  const MENU_CELL = [['platines'], ['civil', 'lait'], ['frigobiere', 'cornichons', 'moutarde'], ['tiroir', 'oeufs']], CONGELO = 1.2;      // le congélo prend le coin d'en haut, à gauche
  let graine = 0; const brasser = (l, n) => l.map((q, i) => [hache(graine + n * 31 + i * 7.3), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  function placer() {
    W = innerWidth; H = innerHeight;
    const k = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(5.2e6 / (W * H)));
    toile.width = Math.round(W * k); toile.height = Math.round(H * k); toile.ech = k;
    niveaux = H / W > 1.3 ? 4 : 3; haut = H * .085; u = (H * (niveaux > 3 ? .87 : .965) - haut) / niveaux; vy = H * .05;
    choses = [];
    for (let n = 0; n < niveaux; n++) {
      const large = !n, gauche = n ? 0 : CONGELO, place = W / u - (large ? 1.3 : 0) - gauche, liste = []; if (!n) choses.push({ quoi: 'congelo', n, x: .64 * u, d: .5, l: 0 });
      if (large) choses.push({ quoi: 'platines', n, x: W - (niveaux > 3 ? .55 : .69) * u, d: .5, l: LARGE.platines * u });
      let reste = place - .25;
      for (const q of (niveaux > 3 ? MENU_CELL : MENU)[n].slice(large ? 1 : 0)) if (LARGE[q] + .2 < reste) { liste.push(q); reste -= LARGE[q] + .2; }
      const rang = n === 2 && niveaux < 4 ? [...brasser(liste.slice(2), n), ...liste.slice(0, 2).reverse()] : n || large ? brasser(liste, n) : [...liste.slice(1, Math.ceil(liste.length / 2)), liste[0], ...liste.slice(Math.ceil(liste.length / 2))], air = (place - .3 - rang.reduce((s, q) => s + LARGE[q], 0)) / rang.length;
      let px = gauche + .15 + air / 2;
      for (const q of rang) { choses.push({ quoi: q, n, x: (px + LARGE[q] / 2) * u, d: { frigobiere: .2, tiroir: .3 }[q] ?? .5 + .12 * hache(px), l: LARGE[q] * u }); px += LARGE[q] + air; }
    }
    inviter(); poserPitons();
  }
  // Ce qu'on voit par la craque, en coordonnées de frigo, quand on espionne comme du monde
  function craque() {
    const X = W * (1 - .62 * seuil()), o = oeilX(angleDe(X, W)), monde = px => (px - o) / (1 - (1 - FOND) * .24) + o;
    return [monde(X + tranche.offsetWidth * .65), monde(W)];
  }
  // ── La gang ──
  function inviter() {
    const { tetes } = Sestosol;
    if (!tetes.length) return;
    const faces = melanger([...tetes.keys()]), parNiveau = borner(Math.round(W / u / 1.3), 2, 5), [g0, g1] = craque(), conga = Math.min(4, Math.max(2, parNiveau));
    gars = [];
    const dj = choses.find(q => q.quoi === 'platines');
    for (let n = 0; n < niveaux && faces.length; n++) {
      const file = n === 1, nb = Math.min(file ? conga : parNiveau, faces.length);
      for (let i = 0; i < nb; i++) {
        let px = W * (i + .5 + rnd(-.16, .16)) / nb;
        if (!n && Math.abs(px - dj.x) < u * .5) px = borner(dj.x + (px < dj.x && dj.x > u ? -1 : 1) * u * .72, u * .2, W - u * .2);
        const ici = (choses.some(q => q.n === n && CACHE.has(q.quoi)) ? choses.filter(q => q.n === n && CACHE.has(q.quoi)) : choses.filter(q => q.n === n)).sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px));
        const foule = !n && W >= 700 ? dj.x - (.8 + i * .43) * u : (g0 + g1) / 2 + ((i - (nb - 1) / 2) * .43 + rnd(-.03, .03)) * u;
        gars.push({ b: Sestosol.nouvelle(0, 0, { tete: faces.pop(), dir: i % 2 ? 1 : -1 }), n, chez: px, foule, x: foule, d: file ? .3 : rnd(.14, .3), danse: file ? 'conga' : hasard(['saute', 'balance', 'moulin', 'course']), ph: Math.floor(rnd(0, 4)), rang: i, cachette: ici[Math.min(ici.length - 1, i % 2)] ?? { x: px, d: .3, l: u * .3 }, etat: 'danse', t: 0, cote: Math.random() < .5 ? -1 : 1, taille: rnd(.33, .4) });
      }
    }
    gars.piste = [g0 - u * .5, Math.max(g1 + u * .5, g0 + u * 1.6)];
    // celui qui a pas eu le temps
    gars.pris = gars.find(g => g.n === 1) ?? gars[0];
  }

  // ── Les danses. k : l'entrain, de 0 (figé) à 1 ──
  const DANSES = {
    saute(b, t, k) { const s = Math.abs(Math.sin(Math.PI * t)); b.y -= s * b.l * .4 * k; b.mou = 1 + (s - .45) * .22 * k; b.bras = (.55 + .45 * Math.sin(Math.PI * t)) * k; b.allure = .5 * k; b.pas = Math.PI * t; },
    balance(b, t, k) { const s = Math.cos(Math.PI * t); b.a = s * .26 * k; b.x += s * b.l * .2 * k; b.bras = k; b.allure = .8 * k; b.pas = Math.PI * t; b.mou = 1 - .06 * Math.abs(s) * k; },
    course(b, t, k) { b.pas = 2 * Math.PI * t; b.allure = 1.2 * k; b.a = .12 * k * Math.sin(Math.PI * t); b.y -= Math.abs(Math.sin(2 * Math.PI * t)) * b.l * .12 * k; b.bras = .5 * k; b.bouche = .4 * k * Math.abs(Math.sin(Math.PI * t)); },
    moulin(b, t, k) { b.a = 2 * Math.PI * doux(t % 8 - 6.6) * b.dir * k + Math.sin(2 * Math.PI * t) * .08 * k; b.y -= (Math.sin(Math.PI * borner(t % 8 - 6.6, 0, 1)) * .7 + .1 * Math.abs(Math.sin(Math.PI * t))) * b.l * k; b.bras = k * (.6 + .4 * Math.sin(Math.PI * t / 2)); b.allure = .6 * k; b.pas = Math.PI * t; },
    conga(b, t, k) { const hop = Math.max(0, Math.sin(Math.PI * (t % 4 - 3))) * (t % 4 > 3 ? 1 : 0); b.pas = 2 * Math.PI * t; b.allure = 1.1 * k; b.bras = .75 * k; b.a = b.dir * (.1 - .24 * hop) * k; b.y -= (Math.abs(Math.sin(2 * Math.PI * t)) * .1 + .12 * hop) * b.l * k; b.bouche = .6 * hop * k; },
  };
  const enFile = (fait, L) => { const p = ((fait / L) % 2 + 2) % 2; return p < 1 ? [p * L, 1] : [(2 - p) * L, -1]; };      // la file va au bout de la tablette, pis elle revient
  function vivre(g, dt, t) {
    const { b } = g, l0 = u * g.taille;
    g.t += dt;
    if (g.etat === 'danse') {
      let but = complice || greve ? g.chez : g.foule;
      if (g.danse === 'conga') { const [g0, g1] = complice || greve ? [W * .06, W * .94] : gars.piste, [q, s] = enFile(t * u * .2 - g.rang * u * .4 + 9 * u, g1 - g0); but = g0 + q; b.dir = s; }
      g.x += (but - g.x) * Math.min(1, dt * 7); g.d += ((g.danse === 'conga' ? .3 : g.dDanse ??= g.d) - g.d) * Math.min(1, dt * 6);
    } else if (g.etat === 'fuit' && g.t > 0) {
      g.v = Math.min(W * .5, (g.v || 0) + W * 2.4 * dt);      // y part pas à pleine vitesse, pis y freine en arrivant
      const loin = g.cachette.x - g.x, pas = Math.sign(loin) * Math.min(Math.abs(loin), g.v * dt, (Math.abs(loin) * 11 + 40) * dt);
      g.x += pas; g.d += (g.cachette.d + .2 - g.d) * Math.min(1, dt * 14); b.dir = Math.sign(loin) || 1;
      if (Math.abs(loin) < 3) { g.etat = 'cache'; g.t = -rnd(1.6, 5); }
    } else if (g.etat === 'cache') {
      // un petit coup d'œil sur le côté, de temps en temps ; si ça bouge dehors, il rentre la tête
      const guette = g.t > 0 && g.t < 1.7 && horloge - bouge > .35, but = g.cachette.x + (guette ? g.cote * (g.cachette.l * .5 + l0 * .1) : 0);
      g.x += (but - g.x) * Math.min(1, dt * (guette ? 3.5 : 16));
      if (g.t > 1.9) { g.t = -rnd(1.5, 5); g.cote *= -1; }
    } else if (g.etat === 'pris') {
      // un, deux, trois, sesto : il avance juste quand tu bouges pas
      if (g.t > 2.2 && horloge - bouge > .4) {
        const loin = g.cachette.x - g.x;
        g.x += Math.sign(loin) * Math.min(Math.abs(loin), u * .3 * dt); g.d += (g.cachette.d + .2 - g.d) * dt * .25; g.glisse = (g.glisse || 0) + dt;
        if (Math.abs(loin) < 3) { g.etat = 'cache'; g.t = -3; g.dit = ''; }
      }
    }
    const [X, Y, s] = proj(g.x, sol(g.n), g.d);
    Object.assign(b, { l: l0 * s, x: X, a: 0, mou: 1, bras: 0, allure: 0, bouche: 0, naissance: 1 });
    const plancher = b.y = Y - Sestosol.demi(b);
    const entrain = g.etat === 'danse' ? (1 - mefiance) * 1 : 0;
    if (g.etat === 'danse') DANSES[g.danse](b, t + g.ph * (g.danse === 'conga' ? 0 : 1), entrain);
    if (g.etat === 'danse' && mefiance > .5) b.dir = 1;
    if (g.etat === 'fuit' && g.t < 0) { b.bras = 1; b.mou = 1.05; }
    else if (g.etat === 'fuit') { b.allure = 1.3; b.pas = horloge * 34; b.bras = 1; b.bouche = .7; b.a = b.dir * .22; }
    if (g.etat === 'pris') { b.bras = 1; b.bouche = g.dit && g.t < 2.6 ? .3 * Math.abs(Math.sin(horloge * 12)) : 0; if (g.glisse && horloge - bouge > .4 && g.t > 2.2) { b.pas = g.glisse * 9; b.allure = .35; b.a = Math.sin(g.glisse * 9) * .04; } }
    // D'une pose à l'autre, on glisse. Pis quand la lumière allume, chacun reste pogné dans sa pose, même dans les airs
    const fige = g.etat === 'fuit' && g.t < 0 || g.etat === 'pris' && g.t < .5, phase = g.etat + fige;
    let p = { x: (b.x - X) / b.l, y: (b.y - plancher) / b.l, a: b.a, mou: b.mou, bras: b.bras, allure: b.allure, bouche: b.bouche };
    if (g.etat === 'danse') g.danseuse = p; else if (fige && g.danseuse) p = { ...g.danseuse };
    if (phase !== g.phase) { g.phase = phase; g.avant = g.pose ?? p; g.fondu = 0; if (g.etat !== 'fuit') g.v = 0; }
    g.fondu = Math.min(1, g.fondu + dt / (fige ? .06 : .26)); const q = doux(g.fondu);
    for (const k in p) { let e = p[k] - g.avant[k]; if (k === 'a') e -= 2 * Math.PI * Math.round(e / (2 * Math.PI)); p[k] = g.avant[k] + e * q; }
    g.pose = p; Object.assign(b, { x: X + p.x * b.l, y: plancher + p.y * b.l, a: p.a, mou: p.mou, bras: p.bras, allure: p.allure, bouche: p.bouche });
  }
  function lumiere(oui) {
    allumee = oui; declic = horloge; depuis = 0; son('Interrupteur', { fort: .8 }); ronron(oui);
    bip = 0; alerte = '';
    if (oui) {
      gigue = 1; compter();
      for (const g of gars) { g.dit = ''; g.glisse = 0; g.etat = g === gars.pris ? 'pris' : 'fuit'; g.t = 0; if (g === gars.pris) g.x = Math.min(g.x, W - u * .32); }
      // La panique : tout le monde fige, pis y détalent un par un, en domino, chacun vers la cachette la plus proche encore libre
      for (let n = 0; n < niveaux; n++) {
        const ici = choses.filter(q => q.n === n), bonnes = ici.filter(q => CACHE.has(q.quoi)), places = (bonnes.length ? bonnes : ici).sort((a, b) => b.x - a.x), eux = gars.filter(g => g.n === n && g.etat === 'fuit').sort((a, b) => a.x - b.x);
        eux.forEach((g, i) => { g.cachette = places[Math.floor((eux.length - 1 - i) * Math.min(1, places.length / eux.length))]; g.t = -(.22 + .24 * i + rnd(0, .08)); });
        if (gars.pris?.n === n) gars.pris.cachette = places.find(q => Math.abs(q.x - gars.pris.x) > u * .5) ?? places[0];
      }
      if (sonOuvert) Toune.cloisonner(jour(), 0, .012);
      setTimeout(() => { if (allumee && gars.pris?.etat === 'pris') gars.pris.dit = hasard(EXCUSES); }, 1100);
    } else {
      for (const g of gars) { g.etat = 'danse'; g.dit = ''; }
      if (sonOuvert) Toune.cloisonner(jour() / seuil() * .5, .8, .5);
    }
  }
  const EXCUSES = ["J'suis un reste de dinde.", 'Moi ? J\'suis un céleri.', 'On faisait rien.', "C'est pas nous autres, la musique.", "J'étais venu me chercher du lait."];

  // ── La bouffe. Tout est dessiné sur 1 de haut : la hauteur d'une tablette ──
  const forme = (chemin, fond, trait = .017) => { x.beginPath(); chemin(); if (fond) { x.fillStyle = fond; x.fill(); } if (trait) { x.lineWidth = trait; x.strokeStyle = encre; x.stroke(); } };
  const boite = (a, b, l, h, r, fond, trait) => forme(() => x.roundRect(a, b, l, h, r), fond, trait);
  const ovale = (a, b, rx, ry, fond, trait) => forme(() => x.ellipse(a, b, rx, ry, 0, 0, 7), fond, trait);
  const mots = (t, a, b, taille, couleur, police = '400 100px "Titan One"') => { x.save(); x.translate(a, b); x.scale(taille / 100, taille / 100); x.font = police + ', sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = couleur; x.fillText(t, 0, 0); x.restore(); };
  // un œil : ouvert dans le noir, fermé dur quand la lumière est allumée
  const oeil = (a, b, r, ouvert = 1 - lum, dx = 0) => { if (ouvert < .5) return forme(() => x.arc(a, b - r * .3, r, .35, Math.PI - .35), null, .012); ovale(a, b, r, r, CREME, .012); ovale(a + dx * r * .4, b, r * .42, r * .42, NUIT, 0); };
  let gigue = 0, tb = 0, ici = null;                              // ici : l'affaire qu'on est en train de dessiner
                                         // ce qui reste de gigue dans le Jell-O, pis le battement de la toune
  const BOUFFE = {
    lait() {
      forme(() => { x.moveTo(.2, 0); x.lineTo(.29, -.035); x.lineTo(.29, -.57); x.lineTo(.2, -.56); x.closePath(); }, c('#c4d8df', '#0d7282'));
      boite(-.2, -.56, .4, .56, 0, c('#ffffff', '#45b8cb'), 0);
      forme(() => { x.moveTo(-.2, -.13); x.quadraticCurveTo(-.09, -.24, .01, -.15); x.quadraticCurveTo(.1, -.07, .2, -.18); x.lineTo(.2, 0); x.lineTo(-.2, 0); x.closePath(); }, c('#3b8fd0', '#e0267d'), 0);
      forme(() => { x.moveTo(-.2, -.56); x.lineTo(-.14, -.72); x.lineTo(.23, -.72); x.lineTo(.29, -.57); x.lineTo(.2, -.56); x.closePath(); }, c('#e6f0f3', CREME));
      boite(-.2, -.56, .4, .56, 0, null);
      boite(-.15, -.79, .39, .075, .008, c('#3b8fd0', '#e0267d'));
      mots('LAIT', 0, -.485, .115, c('#1f5f96', NUIT)); mots('réalité : 2 %', 0, -.41, .046, c('#1f5f96', NUIT), '700 100px Nunito');
      const te = Sestosol.tetes[(disparu + (ici?.n ?? 0) * 5) % (Sestosol.tetes.length || 1)]; if (te) { boite(-.085, -.375, .17, .205, .01, '#ffffff', .009); const h = Math.min(.19, .15 * te.h / te.l), l = h * te.l / te.h; x.drawImage(te.encree, -l / 2, -.272 - h / 2, l, h); }
      mots('AVEZ-VOUS VU', 0, -.13, .036, NUIT); mots('CE SESTO ?', 0, -.09, .036, NUIT);
    },
    moutarde() {
      forme(() => { x.moveTo(-.034, -.46); x.lineTo(-.008, -.62); x.lineTo(.008, -.62); x.lineTo(.034, -.46); x.closePath(); }, c('#d9402f', '#f2501e'));
      boite(-.1, -.44, .2, .44, .05, c('#f5c02c', '#ffd447')); boite(-.065, -.475, .13, .05, .01, c('#d9402f', '#f2501e'));
      ovale(0, -.2, .072, .1, c('#ffffff', CREME)); oeil(-.028, -.215, .022); oeil(.03, -.222, .026); forme(() => x.arc(.002, -.175, .03, .3, Math.PI - .3), null, .011);
    },
    oeufs() {
      for (let i = 0; i < 5; i++) { const px = -.25 + i * .125, dy = lum < .5 ? -.035 * Math.abs(Math.sin(Math.PI * (tb + i * .5))) * (1 - mefiance) : 0; ovale(px, -.13 + dy, .056, .078, c('#fdf1df', NEONS[(i + 1) % 6])); oeil(px - .02, -.155 + dy, .016); oeil(px + .021, -.155 + dy, .016); }
      boite(-.33, -.115, .66, .115, .025, c('#a9b9b5', '#4a0f6b')); for (let i = 0; i < 4; i++) forme(() => { x.moveTo(-.1875 + i * .125, -.1); x.lineTo(-.1875 + i * .125, -.02); }, null, .012);
    },
    cornichons() {
      boite(-.16, -.4, .32, .4, .04, c('#dcefc4', '#0d7282'));
      const nage = lum < .5 ? Math.sin(Math.PI * tb) * .02 : 0;
      for (const [i, [a, b, r]] of [[-.075, -.15, -.18], [.075, -.17, .14], [0, -.14, .02]].entries()) { x.save(); x.translate(a, b + (i % 2 ? nage : -nage)); x.rotate(r); boite(-.044, -.13, .088, .25, .044, c('#7a9a3a', '#7ccb5a')); oeil(-.015, -.075, .014); oeil(.018, -.077, .016); x.restore(); }
      boite(-.16, -.4, .32, .4, .04, null); x.save(); const saute = pot.saute ? borner((horloge - pot.saute) / 1.4, 0, 1) : 0; x.translate(saute * .3, -Math.sin(saute * Math.PI) * .5); x.rotate(saute * 6.283); boite(-.17, -.465, .34, .075, .015, c('#d9402f', '#e0267d')); x.restore();
      x.fillStyle = '#ffffff66'; x.fillRect(-.135, -.36, .022, .27);
    },
    tupper() {
      boite(-.28, -.18, .56, .18, .03, c('#e3f3f4', '#0d7282'));
      forme(() => { x.moveTo(-.265, -.015); x.lineTo(-.265, -.08); for (let i = 0; i <= 10; i++) x.lineTo(-.265 + i * .053, -.085 - .022 * Math.sin(i * 1.9)); x.lineTo(.265, -.015); x.closePath(); }, c('#8b7a3c', '#f2501e'), .01);
      boite(-.28, -.18, .56, .18, .03, null);
      x.save(); x.translate(.015, -.19); x.rotate(-.075); boite(-.3, -.03, .6, .05, .015, c('#3b8fd0', '#ffd447')); x.restore();
      x.save(); x.translate(-.04, -.09); x.rotate(.05); boite(-.1, -.04, .2, .08, 0, '#f3e6b3', .009); mots('2019 ?', 0, .002, .078, '#2b2008', '700 100px Caveat'); x.restore();
    },
    jello() {
      ovale(0, -.012, .3, .05, c('#ffffff', '#45b8cb'));
      const j = gigue * Math.sin(lum > .5 ? horloge * 15 : Math.PI * 2 * tb), h = -.38 + .035 * gigue * Math.cos(lum > .5 ? horloge * 15 : Math.PI * 2 * tb), g = y => j * .13 * (y / h) ** 1.6;
      x.globalAlpha = .82;
      forme(() => { x.moveTo(-.225, -.03); x.bezierCurveTo(-.25, -.17, -.17 + g(-.27), -.3, -.115 + g(h), h); x.quadraticCurveTo(g(h) * 1.1, h - .05, .115 + g(h), h); x.bezierCurveTo(.17 + g(-.27), -.3, .25, -.17, .225, -.03); x.quadraticCurveTo(0, .025, -.225, -.03); }, c('#e3254f', '#e0267d'), 0);
      x.globalAlpha = 1;
      forme(() => { x.moveTo(-.225, -.03); x.bezierCurveTo(-.25, -.17, -.17 + g(-.27), -.3, -.115 + g(h), h); x.quadraticCurveTo(g(h) * 1.1, h - .05, .115 + g(h), h); x.bezierCurveTo(.17 + g(-.27), -.3, .25, -.17, .225, -.03); x.quadraticCurveTo(0, .025, -.225, -.03); }, null);
      for (const k of [-.55, 0, .55]) forme(() => { x.moveTo(k * .22, -.02); x.quadraticCurveTo(k * .24 + g(-.2) * .8, -.2, k * .11 + g(h), h - .015); }, null, .009);
      x.fillStyle = '#ffffff88'; x.beginPath(); x.ellipse(-.1 + g(-.3), -.29, .02, .055, .35, 0, 7); x.fill();
      ovale(g(h) * 1.12, h - .055, .034, .034, c('#c81d2c', '#ffd447'));
    },
    dinde() {
      ovale(0, -.025, .48, .065, c('#dbe4e6', '#45b8cb')); ovale(0, -.032, .39, .042, c('#c3d0d3', '#0d7282'), 0);
      for (const s of [-1, 1]) { x.save(); x.translate(s * .3, -.17); x.rotate(s * .75); boite(-.022, -.26, .044, .16, .02, c('#fbf3e0', CREME)); boite(-.04, -.29, .08, .06, .02, c('#ffffff', '#ff8fb0')); ovale(0, -.04, .085, .13, c('#b0601c', '#f2501e')); x.restore(); }
      forme(() => { x.moveTo(-.33, -.06); x.bezierCurveTo(-.4, -.3, -.18, -.42, 0, -.4); x.bezierCurveTo(.18, -.42, .4, -.3, .33, -.06); x.quadraticCurveTo(0, 0, -.33, -.06); }, c('#c97325', '#f6a329'));
      forme(() => { x.moveTo(-.22, -.19); x.quadraticCurveTo(-.17, -.32, -.05, -.34); }, null, 0); x.strokeStyle = c('#eaa65c', '#ffd447'); x.lineWidth = .035; x.lineCap = 'round'; x.stroke();
      for (const [a, b] of [[-.2, -.05], [.17, -.045], [.02, -.03]]) ovale(a, b, .03, .02, c('#7fa544', '#7ccb5a'), .01);
    },
    pate() {
      const v = i => .008 * Math.sin(i * 2.3);
      for (const [y, h, clair, sombre] of [[-.06, .06, '#7b4a2a', '#4a0f6b'], [-.115, .058, '#f2c53d', '#ffd447'], [-.2, .088, '#f7ecd2', '#ff8fb0']]) forme(() => { x.moveTo(-.29, y + h); for (let i = 0; i <= 8; i++) x.lineTo(-.29 + i * .0725, y + v(i + y * 90)); x.lineTo(.29, y + h); x.closePath(); }, c(clair, sombre), .009);
      boite(-.31, -.215, .62, .215, .03, null); x.fillStyle = '#ffffff55'; x.fillRect(-.285, -.19, .02, .15);
      boite(-.36, -.2, .05, .045, .012, c('#cfe6ea', '#45b8cb')); boite(.31, -.2, .05, .045, .012, c('#cfe6ea', '#45b8cb'));
    },
    // Le frigo à bière dans le frigo. Dedans, y'a un royaume (js/zesto.js)
    frigobiere() {
      const lueur = lum < .5 ? .5 + .5 * Math.sin(Math.PI * tb / 2) : 0;
      for (const s of [-1, 1]) boite(s * .3 - .05, -.04, .1, .04, .01, NUIT, 0);
      boite(-.42, -.8, .84, .77, .05, c('#c9d3d6', '#4a0f6b')); boite(-.36, -.64, .6, .55, .03, c('#22343a', lueur > .5 ? '#f6a329' : '#e8902a'), .013);
      for (let r = 0; r < 2; r++) { for (let i = 0; i < 5; i++) { const a = -.295 + i * .118, b = -.385 + r * .275, coul = hache(i + r * 9) > .5 ? ['#8a4a16', '#7a2f1a'] : ['#3f7a3a', '#1f6a4a'], v = lum < .5 ? .012 * Math.abs(Math.sin(Math.PI * (tb + i * .5))) : 0; boite(a - .014, b - .21 - v, .028, .09, .008, c(...coul), .009); boite(a - .036, b - .135 - v, .072, .135, .018, c(...coul), .009); boite(a - .032, b - .095 - v, .064, .055, .004, c('#f3e6b3', CREME), 0); if (lum < .5) { oeil(a - .014, b - .07 - v, .011); oeil(a + .014, b - .07 - v, .011); } } forme(() => { x.moveTo(-.36, -.38 + r * .275); x.lineTo(.24, -.38 + r * .275); }, null, .013); }
      x.fillStyle = '#ffffff38'; x.beginPath(); x.moveTo(-.33, -.3); x.lineTo(-.12, -.62); x.lineTo(-.02, -.62); x.lineTo(-.33, -.15); x.fill();
      boite(.275, -.6, .06, .46, .025, c('#8f9ea5', '#ffd447')); mots('FRETTES', -.06, -.72, .1, c('#c93c32', '#ffd447')); mots('sonnez avant d\'ouvrir', -.06, -.045, .034, c('#4d5f66', CREME), '700 100px Nunito');
    },
    // Le congélo : le frimas par-dessus se gratte pour vrai
    congelo() {
      const o = doux(givre.ouvre); boite(-.57, -1.5, 1.14, 1.05, .04, c('#dcecef', '#1d1147')); boite(-.5, -.96, 1, .44, .03, c('#8fd0e6', '#1a6aa8'), .013);
      if (o > 0) { x.fillStyle = '#ffffff' + Math.round(150 * o).toString(16).padStart(2, '0'); for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(-.4 + i * .13, -.52 + .05 * Math.sin(horloge * 2 + i) + .1 * o, .1 + .03 * Math.sin(i), 0, 7); x.fill(); } }
      x.save(); x.translate(-.5, 0); x.scale(1 - .9 * o, 1); x.translate(.5, 0); boite(-.5, -.96, 1, .44, .03, c('#ffffff', '#2a1a6a')); mots('CONGÉLATEUR', -.03, -.8, .1, c('#2f8696', '#8be4ee')); mots('à dégivrer (depuis 1974)', -.03, -.69, .055, c('#2f8696', '#8be4ee'), '700 100px Nunito'); boite(.41, -.84, .05, .2, .02, c('#b9c7cc', '#ffd447'));
      if (givre.toile) x.drawImage(givre.toile, -.54, -1, 1.08, .52); x.restore();
      for (let i = 0; i < 6; i++) forme(() => { const a = -.45 + i * .18, l = .05 + .07 * hache(i + 3); x.moveTo(a - .025, -.45); x.lineTo(a, -.45 + l); x.lineTo(a + .025, -.45); x.closePath(); }, c('#eefcff', '#8be4ee'), .01);
    },
    // Le tupperware de 2019 : à chaque fois que la porte ferme, y'a du temps qui passe là-dedans
    civil() {
      boite(-.47, -.35, .94, .35, .03, c('#e3f3f4', '#0d3a52')); x.save(); x.beginPath(); x.rect(-.455, -.34, .91, .325); x.clip();
      forme(() => { x.moveTo(-.47, 0); x.lineTo(-.47, -.06); for (let i = 0; i <= 12; i++) x.lineTo(-.47 + i * .079, -.062 - .012 * Math.sin(i * 1.9)); x.lineTo(.48, 0); x.closePath(); }, c('#8b7a3c', '#7a3a1a'), .008);
      ERES[ere].dessin(); x.restore(); boite(-.47, -.35, .94, .35, .03, null); x.fillStyle = '#ffffff44'; x.fillRect(-.44, -.32, .02, .26);
      x.save(); x.translate(.01, -.365); x.rotate(-.03 - .02 * Math.max(0, Math.sin(horloge * 1.3))); boite(-.5, -.035, 1, .06, .02, c('#3b8fd0', '#ffd447')); x.restore(); x.save(); x.translate(.33, -.33); x.rotate(.09); boite(-.1, -.045, .2, .09, 0, '#f3e6b3', .009); mots('2019 ?', 0, .002, .08, '#2b2008', '700 100px Caveat'); x.restore();
    },
    // Le tiroir à légumes. On connaît tous l'histoire
    tiroir() {
      const o = doux(tir.ouvre);
      boite(-.56, -.36, 1.12, .36, .02, c('#b7d6db', '#0b2a4a')); for (let i = 0; i < LEGUMES.length; i++) { const a = -.42 + i * .168; forme(() => { x.moveTo(a - .06, 0); x.lineTo(a - .06, -.3 - .1 * o); x.arc(a, -.3 - .1 * o, .06, Math.PI, 0); x.lineTo(a + .06, 0); }, c('#a9b4b8', '#5b48a8'), .011); mots('R.I.P.', a, -.29 - .1 * o, .038, c('#4d5f66', CREME)); }
      x.save(); x.translate(0, .035 * o); x.scale(1 + .05 * o, 1 + .05 * o); boite(-.57, -.28, 1.14, .28, .03, c('#dff1f4', '#1a5a7a')); boite(-.16, -.25, .32, .05, .02, c('#8fb8c0', '#ffd447')); mots('FRUITS ET LÉGUMES', 0, -.135, .076, c('#2f8696', '#8be4ee')); mots('(de bonnes intentions)', 0, -.06, .05, c('#2f8696', '#8be4ee'), '700 100px Nunito'); x.restore();
    },
    // les tables tournantes, c'est deux pizzas. Le DJ, c'est un pogo
    platines() {
      const couche = doux((horloge - declic) / .22 * (allumee ? 1 : -1) + (allumee ? 0 : 1)), saut = (1 - lum) * Math.abs(Math.sin(Math.PI * tb)) * .05 * (1 - mefiance);
      x.save(); x.translate(couche * .36, -.1 - saut - couche * .13); x.rotate(-1.52 * couche + (1 - lum) * .1 * Math.sin(Math.PI * tb));
      boite(-.03, -.2, .06, .24, .02, c('#e3c18c', CREME)); boite(-.125, -.7, .25, .54, .125, c('#c9792b', '#f6a329'));
      forme(() => { x.moveTo(-.07, -.62); x.quadraticCurveTo(-.09, -.5, -.075, -.36); }, null, 0); x.strokeStyle = c('#e8a55a', '#ffd447'); x.lineWidth = .025; x.lineCap = 'round'; x.stroke();
      oeil(-.045, -.5, .042, couche < .5 ? 1 : 0, Math.sin(Math.PI * tb)); oeil(.052, -.51, .05, couche < .5 ? 1 : 0, Math.sin(Math.PI * tb));
      forme(() => couche < .5 ? x.arc(.003, -.42, .05, .2, Math.PI - .2) : (x.moveTo(-.035, -.4), x.lineTo(.04, -.4)), null, .014);
      if (couche < .5) { forme(() => x.arc(0, -.52, .15, Math.PI * 1.06, Math.PI * 1.94), null, .032); for (const s of [-1, 1]) boite(s * .145 - .032, -.56, .064, .12, .025, '#e0267d'); }
      x.restore();
      boite(-.58, -.07, 1.16, .07, .015, c('#c98f4e', '#4a0f6b'));
      const tour = allumee ? 0 : horloge * 1.6;
      for (const s of [-1, 1]) {
        ovale(s * .37, -.085, .195, .058, c('#d99a4a', '#f2501e')); ovale(s * .37, -.09, .165, .046, c('#f7d06a', '#ffd447'), .009);
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + tour * s, r = i % 2 ? .11 : .06; ovale(s * .37 + Math.cos(a) * r, -.09 + Math.sin(a) * r * .28, .026, .009, c('#c23a22', '#e0267d'), 0); }
      }
      boite(-.115, -.15, .23, .08, .015, c('#f7e08a', '#45b8cb')); for (let i = 0; i < 3; i++) ovale(-.06 + i * .06, -.11, .015, .015, c('#5b3a1a', NUIT), 0);
      mots('DJ DÉGEL', 0, -.032, .05, c('#5b3a1a', '#ffd447'));
    },
  };
  const xBoule = () => W - u * .27, lampe = () => W * (niveaux > 3 ? .7 : .5);      // en hauteur, le congélo prend le milieu
  // la boule disco : un reste, dans du papier d'aluminium
  function bouleDisco(t) {
    const [X0, Y0] = proj(xBoule(), haut * .3, .45), r = Math.min(u * .19, W * .12), L = u * .16, balance = (allumee ? .32 * gigue * Math.sin((horloge - declic) * 4.4) : .04 * Math.sin(t * Math.PI / 2));
    const X = X0 + Math.sin(balance) * (L + r), Y = Y0 + Math.cos(balance) * (L + r);
    x.beginPath(); x.moveTo(X0, Y0 - haut); x.lineTo(X, Y); x.strokeStyle = encre; x.lineWidth = 9; x.stroke(); x.strokeStyle = c('#f7e3a0', '#ffd447'); x.lineWidth = 4; x.stroke();
    x.save(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = c('#9fb0b6', '#4a0f6b'); x.fill(); x.clip();
    const tour = allumee ? .3 : horloge * .35, R = 7, C = 12;
    for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
      const p = q => (q / R - .5) * Math.PI, l = q => ((q + (j % 2) * .5) / C + tour / 6.283) * 2 * Math.PI, a = l(i), a2 = l(i + .86);
      if (Math.cos((a + a2) / 2) < 0) continue;
      const P = (la, lo) => [X + r * Math.cos(la) * Math.sin(lo), Y + r * Math.sin(la)], h = hache(i * 7 + j * 31);
      x.beginPath(); for (const [la, lo] of [[p(j + .08), a], [p(j + .08), a2], [p(j + .92), a2], [p(j + .92), a]]) x.lineTo(...P(la, lo)); x.closePath();
      x.fillStyle = c(['#ffffff', '#dfe8ea', '#c4d1d5', '#eef4f5'][Math.floor(h * 4)], [CREME, '#ffd447', '#45b8cb', '#ff8fb0', '#e0267d'][Math.floor(h * 5)]); x.fill();
    }
    x.restore(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.strokeStyle = encre; x.lineWidth = Math.max(4, u * .017); x.stroke();
    return [X, Y];
  }
  const poly = (pts, couleur) => { x.beginPath(); for (const p of pts) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = couleur; x.fill(); };
  function murs(t) {
    const A = proj(0, 0, 0), B = proj(W, 0, 0), C = proj(W, H, 0), D = proj(0, H, 0), a = proj(0, 0, 1), b = proj(W, 0, 1), e = proj(W, H, 1), f = proj(0, H, 1);
    x.fillStyle = c('#dbeef1', '#14052b'); x.fillRect(0, 0, W, H);
    poly([A, B, b, a], c('#c9e4e9', '#120427')); poly([D, C, e, f], c('#bcdbe1', '#23083f')); poly([A, a, f, D], c('#d8ecef', '#2a0a4c')); poly([B, b, e, C], c('#cfe7eb', '#23083f'));
    poly([a, b, e, f], c('#f3fbfc', '#2d0b52'));
    if (lum < 1) {
      // des ronds mous qui sortent de la boule, un tiers de rond par seconde
      x.save(); x.globalAlpha = 1 - lum; x.beginPath(); for (const p of [a, b, e, f]) x.lineTo(p[0], p[1]); x.clip();
      const cx = (a[0] + b[0]) / 2, cy = a[1] + u * .42, ph = horloge * .3, N = 11, pas = Math.hypot(b[0] - a[0], f[1] - a[1]) / 2 / (N - 2);
      for (let i = N; i >= 0; i--) {
        const r = (i + ph % 1) * pas;
        x.beginPath(); for (let q = 0; q < 72; q++) { const an = q / 72 * 2 * Math.PI, s = r * (1 + .06 * Math.sin(an * 5 + horloge * .4 + i) + .04 * Math.sin(an * 3 - horloge * .3)); x.lineTo(cx + s * Math.cos(an), cy + s * Math.sin(an)); }
        x.fillStyle = ['#2d0b52', '#4a0f6b', '#7a1470', '#4a0f6b', '#2d0b52', '#0b4a5c'][(((i - Math.floor(ph)) % 6) + 6) % 6]; x.fill();
      }
      x.restore();
      // les éclats de la boule, qui se promènent
      x.globalAlpha = 1 - lum;
      for (let i = 0; i < 34; i++) {
        const p = (hache(i) + horloge * .014 * (1 + hache(i + 50))) % 1, y = .05 + .9 * hache(i + 90), d = .8 + .2 * hache(i + 20), [X, Y] = proj(p * W, y * H, d), r = u * (.022 + .03 * hache(i + 7));
        x.beginPath(); x.ellipse(X, Y, r * 1.35, r * .8, hache(i) - .5, 0, 7); x.fillStyle = [CREME, '#ffd447', '#45b8cb', '#ff8fb0'][i % 4]; x.fill();
      }
      x.globalAlpha = 1;
    }
    x.strokeStyle = encre; x.lineWidth = Math.max(3, u * .012); x.lineJoin = 'round';
    x.beginPath(); for (const p of [a, b, e, f]) x.lineTo(p[0], p[1]); x.closePath(); x.stroke();
    for (const [p, q] of [[A, a], [B, b], [C, e], [D, f]]) { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
    // l'ampoule
    const [X, Y, s] = proj(lampe(), 0, .28), l = Math.min(u * .5, W * .4) * s;
    if (lum > 0) { x.globalAlpha = lum; for (const [k, h] of [[1.9, '#fffbe6'], [1.4, '#fff3b8']]) { x.fillStyle = h; x.beginPath(); x.ellipse(X, Y, l * k * .6, u * .16 * k, 0, 0, Math.PI); x.fill(); } x.globalAlpha = 1; }
    x.beginPath(); x.roundRect(X - l / 2, Y - u * .05, l, u * .1, u * .03); x.fillStyle = c('#fffdf0', '#3a1560'); x.fill(); x.stroke();
  }
  function tablette(n, devant) {
    const y = sol(n), a = proj(0, y, .02), b = proj(W, y, .02), e = proj(W, y, 1), f = proj(0, y, 1), h = u * .036;
    if (!devant) { x.globalAlpha = .72; poly([a, b, e, f], c('#cfeaee', '#0d4a63')); x.globalAlpha = 1; x.strokeStyle = encre; x.lineWidth = Math.max(2, u * .008); x.beginPath(); x.moveTo(f[0], f[1]); x.lineTo(e[0], e[1]); x.stroke(); return; }
    x.beginPath(); x.rect(a[0], a[1] - h * .3, b[0] - a[0], h); x.fillStyle = c('#8fd0da', '#1b0736'); x.fill();
    if (lum < 1) { x.save(); x.globalAlpha = 1 - lum; x.clip(); const l = u * .42; for (let i = -1; i * l < W + l; i++) { x.fillStyle = NEONS[((i + n * 2 - Math.floor(horloge * .4)) % 6 + 6) % 6]; x.fillRect(a[0] + (i + horloge * .4 % 1) * l, a[1] - h, l * .62, h * 3); } x.restore(); }
    x.strokeStyle = encre; x.lineWidth = Math.max(3, u * .013); x.strokeRect(a[0] - 9, a[1] - h * .3, b[0] - a[0] + 18, h);
  }
  function bulle(X, Y, texte, dessous) {                // dessous : la bulle pend en bas de celui qui parle
    const t = borner(u * .075, 15, 32); x.font = `400 ${t}px "Titan One", sans-serif`;
    const L = ['']; for (const m of texte.split(' ')) { const e = L.at(-1) ? L.at(-1) + ' ' + m : m; if (L.at(-1) && x.measureText(e).width > Math.min(W * .8, t * 21)) L.push(m); else L[L.length - 1] = e; }
    const l = Math.max(...L.map(s => x.measureText(s).width)) + t * 1.3, h = t * (.65 + 1.25 * L.length), cx = borner(X, l / 2 + 8, W - l / 2 - 8), y = dessous ? Y + h + t * .8 : Math.max(h + 8, Y);
    x.beginPath(); x.roundRect(cx - l / 2, y - h, l, h, t * .8); const b = dessous ? y - h + 2 : y - 2; x.moveTo(X - t * .4, b); x.lineTo(X, b + (dessous ? -1 : 1) * t * .75); x.lineTo(X + t * .4, b);
    x.lineJoin = 'round'; x.strokeStyle = NUIT; x.lineWidth = t * .3; x.stroke(); x.fillStyle = CREME; x.fill(); x.fillStyle = NUIT; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((s, i) => x.fillText(s, cx, y - h + t * (.98 + 1.25 * i)));
  }
  const trou = (X, Y, r) => { x.moveTo(X + r, Y); x.arc(X, Y, r, 0, 2 * Math.PI); };      // sans le moveTo, la toile tire une ligne du coin jusqu'au rond
  let bip = 0, alerte = '', bouge = -9;
  function peindre(dt) {
    const k = toile.ech, joue = Toune.battement;
    // L'horloge de la carte de son avance par coups, des fois à reculons. Pour danser, on garde la nôtre, pis on la ramène doucement sur la mesure.
    const ecart = joue === null ? 0 : ((joue - tb + 2) % 4 + 4) % 4 - 2;
    tb += dt * (1 / .652 + borner(ecart * 1.5, -.5, .5));
    vx = complice ? W * (.5 + .5 * cam) : regard;
    encre = c('#17343a', NUIT);
    x.setTransform(k, 0, 0, k, 0, 0);
    if (plonge) { const z = 1 + 5.5 * doux(plonge.t) ** 2, [X, Y] = centre(plonge.q); x.translate(X, Y); x.scale(z, z); x.translate(-X, -Y); }
    murs(tb); dessinerWatt();
    gars.forEach(g => vivre(g, dt, tb));
    for (let n = niveaux - 1; n >= 0; n--) {
      if (n < niveaux - 1) { tablette(n, false); tablette(n, true); }
      if (!n) bouleDisco(tb);
      const file = [...choses.filter(q => q.n === n), ...gars.filter(g => g.n === n)].sort((a, b) => b.d - a.d);
      for (const q of file) {
        const [X, Y, s] = proj(q.x, sol(n), q.d);
        x.fillStyle = c('#a9cdd4', '#0b0220'); x.globalAlpha = .55; x.beginPath(); x.ellipse(X, Y + u * .006, (q.b ? q.b.l * .5 : q.l * .5 * s) * 1.06, u * .028, 0, 0, 7); x.fill(); x.globalAlpha = 1;
        if (q.b) { Sestosol.dessinerA(x, q.b, horloge, 1 - lum); if (q === gars.pris && q.etat === 'pris') { x.save(); const e = u / 190; x.translate(X + q.b.l * .72, Y - q.b.l * 1.05); x.scale(e, e); Sestosol.dessinerPogo(x, { x: 0, y: 0, a: .35, mange: .45 }); x.restore(); } }
        else { x.save(); x.translate(X, Y); x.scale(s * u, s * u); x.lineJoin = 'round'; x.lineCap = 'round'; ici = q; if (q.brasse) { const e = horloge - q.brasse; x.rotate(.07 * Math.sin(e * 17) * Math.exp(-e * 5)); } BOUFFE[q.quoi](); x.restore(); }
      }
    }
    const lg = choses.find(q => q.quoi === 'tiroir'), f = tir.fantome;
    if (lg && f) { const t = horloge - f.t, k = Math.min(1, t / .5) * Math.min(1, Math.max(0, (4.6 - t) / .6)), [X, Y, s] = proj(lg.x, sol(lg.n), lg.d); x.save(); x.translate(X, Y); x.scale(s * u, s * u); x.lineJoin = x.lineCap = 'round'; x.globalAlpha = .95 * Math.max(0, k); x.translate((-.42 + f.i * .168) * .7 + .04 * Math.sin(t * 2), -.38 - .1 * doux(t / 1.4)); x.scale(1.5, 1.5); LEGUMES[f.i].dessin(); x.restore(); }
    for (const g of gars) if (g.dit) bulle(g.b.x, g.b.y - g.b.l * .82, g.dit);
    for (const q of [...choses, watt]) if (q.dit) { if (horloge > q.fin) { q.dit = ''; continue; } const [X, Y, s] = q === watt ? watt.ou() : proj(q.x, sol(q.n), q.d), b = CACHETTES[q.quoi]; q === watt ? bulle(X, Y + u * (greve ? .42 : .3), q.dit, true) : q.quoi === 'congelo' ? bulle(X, Y + (b[3] + .1) * s * u, q.dit, true) : bulle(X, Y + (b[1] - (q.quoi === 'tiroir' ? .52 : .07)) * s * u, q.dit); }
    if (plonge) { x.setTransform(k, 0, 0, k, 0, 0); const [X, Y] = centre(plonge.q), r = Math.hypot(W, H) * (1 - doux(plonge.t)) ** 1.6; x.fillStyle = NUIT; x.beginPath(); x.rect(0, 0, W, H); if (r > 1) trou(X, Y, r); x.fill('evenodd'); }
    if (alerte) { const dj = choses.find(q => q.quoi === 'platines'), [X, Y] = proj(dj.x - u * .35, sol(0), dj.d); bulle(X, Y - u * .3, alerte); }
    if (rideau > 0) { x.fillStyle = NUIT; x.beginPath(); const X = W * 1.25 * doux(rideau); x.moveTo(0, 0); x.lineTo(X, -H * .2 * (1 - rideau)); x.lineTo(X * .93, H * (1 + .2 * (1 - rideau))); x.lineTo(0, H); x.fill(); }
    if (noirceur > 0) dansLeNoir(k);
  }
  // Rendu en dedans, la porte fermée : le noir, des yeux, pis le party repart
  let entree = 0;
  function dansLeNoir() {
    const dj = choses.find(q => q.quoi === 'platines'), t = entree;
    x.fillStyle = NUIT;
    if (t < 5.6) x.fillRect(0, 0, W, H);
    else { const [X, Y] = proj(xBoule(), u * .5, .45), r = Math.hypot(W, H) * doux((t - 5.6) / .9); x.beginPath(); x.rect(0, 0, W, H); trou(X, Y, Math.max(1, r)); x.fill('evenodd'); if (t > 6.6) { noirceur = 0; dedans.classList.add('leve'); } return; }
    for (const [i, g] of gars.entries()) {
      const ne = 1.3 + i * .17, cligne = Math.sin(t * 2.1 + i * 9) > .985 ? .1 : 1, o = doux((t - ne) / .16) * cligne;
      if (o < .05) continue;
      const r = g.b.l * .17; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(g.b.x + s * r * 1.25, g.b.y - r * .4, r, r * o, 0, 0, 7); x.fillStyle = CREME; x.fill(); x.beginPath(); x.ellipse(g.b.x + s * r * 1.25 + r * .3 * Math.sin(t * 1.4 + i), g.b.y - r * .4, r * .45, r * .45 * o, 0, 0, 7); x.fillStyle = NUIT; x.fill(); }
    }
    if (t > 2.9 && t < 4.3) bulle(gars[0].b.x, gars[0].b.y - gars[0].b.l * .6, "Y'est-tu parti ?");
    if (t > 4.4 && t < 5.6) { const g = gars.at(-1); bulle(g.b.x, g.b.y - g.b.l * .6, 'Ouin.'); }
  }

  // ── Ce qui se fouille. Un vrai bouton invisible par-dessus chaque affaire : ça marche au clavier, pis ça se fait lire ──
  const dire = (q, texte, s = 3.6) => { if (q) { q.dit = texte; q.fin = horloge + s; } }, dedansPitons = dedans.querySelector('.cachettes');
  const CACHETTES = {                                // ce que ça prend de place (en hauteurs de tablette), ce que c'est, ce que ça fait
    congelo: [-.55, -.99, .55, -.46, 'Le congélateur, plein de frimas. Gratte-le.', q => { if (!complice) return tropFrette(q); for (let i = 0; i < 5; i++) gratter(.1 + .8 * Math.random(), .1 + .8 * Math.random()); }],
    frigobiere: [-.42, -.82, .42, 0, 'Un frigo à bière dans le frigo. Ouvre-le.', q => complice ? plonger(q, Zesto.jeu) : dire(q, hasard(['Y\'a rien à voir icitte. Ferme la porte.', 'C\'est barré tant que la lumière est allumée.', 'Embarque, pis ferme la porte. Là, on jasera.']), 3.4)],
    civil: [-.5, -.42, .5, 0, 'Un tupperware de 2019. Ça bouge là-dedans.', q => { dire(q, ERES[ere].dit, 4.6); son(ere === 7 ? 'Couvercle' : 'Goutte'); if (ere === 7) trophee('tupper'); }],
    tiroir: [-.57, -.4, .57, 0, 'Le tiroir à légumes.', q => { tir.but = 1; tir.i = (tir.i + 1) % LEGUMES.length; tir.fantome = { i: tir.i, t: horloge }; tir.vus.add(tir.i); dire(q, LEGUMES[tir.i].dit, 4.4); son('Tiroir', { fort: .7 }); if (tir.vus.size === LEGUMES.length) trophee('legumes'); }],
    cornichons: [-.19, -.48, .19, 0, "Un pot de cornichons que personne est capable d'ouvrir.", q => { if (pot.saute && horloge - pot.saute < 7) return; pot.saute = 0; if (++pot.n < 5) { dire(q, POT[pot.n - 1]); son('Grince', { fort: .5, vite: 1.4 }); } else { pot.n = 0; pot.saute = horloge; son('Bouchon'); dire(q, 'POP !', 1.4); const g = [...gars].sort((a, b) => Math.abs(a.x - q.x) + 9e3 * (a.n !== q.n) - Math.abs(b.x - q.x) - 9e3 * (b.n !== q.n))[0]; setTimeout(() => { if (g && g.etat !== 'pris') { g.dit = "C'est moi qui l'avais dévissé."; setTimeout(() => { g.dit = ''; }, 3400); } }, 1300); } }],
    lait: [-.2, -.8, .29, 0, 'Une pinte de lait avec une face dessus : avez-vous vu ce sesto ?', q => { dire(q, hasard(["Disparu depuis le party. Si tu le vois, dis-y que le souper est prêt.", "Vu pour la dernière fois dans le congélateur. Y cherchait un pogo.", "Récompense : une demi-pinte de lait."]), 4.6); son('Vache', { fort: .6 }); }],
    watt: [-.24, -.04, .24, .34, 'Le gars de la lumière.', () => jaserWatt()],
  };
  const tropFrette = q => { if (horloge > (q.fin || 0)) dire(q, hasard(['Pris dur. Ça dégèle juste quand la porte est fermée.', 'Pas devant la lumière, voyons.', 'Embarque, pis ferme la porte. Après, tu gratteras.']), 3.4); };
  const POT = ['Nnnnngh.', "Attends, j'l'ai.", 'Passe-moi une guenille.', "Cogne-lé su'l bord du comptoir."], pot = { n: 0, saute: 0 };
  let disparu = Math.floor(Math.random() * 14);
  // un petit bonhomme gros comme un pois, vu de loin
  const pti = (a, b, coul, saut = 0) => { const s = Math.abs(Math.sin(horloge * 3 + a * 40)) * saut; ovale(a, b - .024 - s, .015, .022, coul, .006); x.fillStyle = CREME; for (const k of [-1, 1]) { x.beginPath(); x.arc(a + k * .006, b - .03 - s, .0045, 0, 7); x.fill(); } };
  const ERES = [
    { dit: '...', dessin() { for (let i = 0; i < 6; i++) { const r = .055 + .02 * hache(i) + .004 * Math.sin(horloge * 1.5 + i); ovale(-.36 + i * .14, -.09, r, r * .8, ['#8fc97a', '#5fae8a', '#b7d98a'][i % 3], .008); for (let k = 0; k < 5; k++) forme(() => { const a = -.36 + i * .14 + (k - 2) * .02; x.moveTo(a, -.09 - r * .6); x.lineTo(a + .006 * Math.sin(horloge * 2 + k), -.12 - r * .75); }, null, .005); } oeil(-.1, -.1, .012, 1); oeil(-.06, -.105, .014, 1); } },
    { dit: "ON A DÉCOUVERT LE FEU ! On a brûlé le dessert.", dessin() { for (const [r, coul] of [[1, '#f2501e'], [.6, '#ffd447']]) forme(() => { const f = 1 + .12 * Math.sin(horloge * 5); x.moveTo(-.05 * r, -.07); x.quadraticCurveTo(-.07 * r, -.12, 0, -.07 - .15 * r * f); x.quadraticCurveTo(.07 * r, -.12, .05 * r, -.07); }, coul, .007); for (const a of [-.32, -.24, -.14, .14, .23, .33]) pti(a, -.065, '#c98f4e', .025); } },
    { dit: 'GLOIRE AU GRAND COUVERCLE ! Y nous protège du Dehors.', dessin() { for (const [a, s] of [[-.17, .2], [.12, .26]]) { forme(() => { x.moveTo(a - s * .75, -.06); x.lineTo(a, -.06 - s); x.lineTo(a + s * .75, -.06); x.closePath(); }, '#ffd447', .009); for (let r = 1; r < 5; r++) forme(() => { x.moveTo(a - s * .75 * (1 - r / 5), -.06 - s * r / 5); x.lineTo(a + s * .75 * (1 - r / 5), -.06 - s * r / 5); }, null, .006); } for (const a of [-.42, -.36, .33, .38, .43]) pti(a, -.06, '#e08a4a', .02); } },
    { dit: 'HALTE ! Qui ose ouvrir le Couvercle ?', dessin() { boite(-.2, -.2, .4, .15, 0, '#a9b4b8', .009); for (const a of [-.24, .16]) { boite(a, -.27, .08, .22, 0, '#c4d1d5', .009); forme(() => { x.moveTo(a - .01, -.27); x.lineTo(a + .04, -.33); x.lineTo(a + .09, -.27); x.closePath(); }, '#c93c32', .008); } boite(-.04, -.13, .08, .08, .03, '#5b3a1a', .008); for (const a of [-.36, -.3, .3, .37]) { pti(a, -.06, '#8f9ea5', .012); forme(() => { x.moveTo(a + .02, -.06); x.lineTo(a + .02, -.15); }, null, .006); } } },
    { dit: "On produit quarante macaronis à l'heure. On sait pas pourquoi.", dessin() { for (const [a, h] of [[-.3, .13], [-.08, .17], [.16, .12]]) { boite(a, -.05 - h, .19, h, 0, '#a3561c', .009); boite(a + .13, -.12 - h, .035, .08, 0, '#7a2f1a', .008); for (let i = 0; i < 3; i++) { const t = (horloge * .25 + i / 3 + a) % 1; x.globalAlpha = .5 * (1 - t); ovale(a + .147 + t * .06, -.13 - h - t * .13, .02 + t * .03, .018 + t * .025, '#6b7a80', 0); x.globalAlpha = 1; } for (let i = 0; i < 3; i++) boite(a + .02 + i * .05, -.03 - h * .7, .028, .035, 0, '#ffd447', .005); } pti(-.38, -.05, '#4a7a9a', .01); pti(.4, -.05, '#4a7a9a', .01); } },
    { dit: '3 et demi, pas chauffé, vue sur la moutarde. 2 400 $ par mois.', dessin() { for (const [a, h, coul] of [[-.38, .2, '#45b8cb'], [-.24, .27, '#ff8fb0'], [-.09, .22, '#f3e6b3'], [.05, .28, '#7ccb5a']]) { boite(a, -.05 - h, .12, h, 0, coul, .009); for (let r = 0; r < h / .055 - 1; r++) for (let i = 0; i < 2; i++) boite(a + .022 + i * .046, -.03 - h + r * .05, .028, .028, 0, hache(r * 7 + i + a * 90 + Math.floor(horloge * .5)) > .5 ? '#ffd447' : '#22343a', .004); } for (const a of [.23, .29, .35, .41]) forme(() => { x.moveTo(a - .024, -.05); x.lineTo(a, -.13); x.lineTo(a + .024, -.05); x.closePath(); }, '#f2801e', .007); } },
    { dit: "Dix. Neuf. Huit. Sept. ...Quelqu'un a-tu barré la porte ?", dessin() { const v = .006 * Math.sin(horloge * 4); x.save(); x.translate(v, 0); forme(() => { x.moveTo(-.05, -.08); x.lineTo(-.05, -.22); x.quadraticCurveTo(-.04, -.3, 0, -.33); x.quadraticCurveTo(.04, -.3, .05, -.22); x.lineTo(.05, -.08); x.closePath(); }, CREME, .009); ovale(0, -.21, .022, .022, '#45b8cb', .008); for (const s of [-1, 1]) forme(() => { x.moveTo(s * .05, -.14); x.lineTo(s * .1, -.07); x.lineTo(s * .05, -.08); x.closePath(); }, '#e0267d', .008); x.restore(); for (let i = 0; i < 5; i++) ovale(-.1 + i * .05, -.055 + .006 * Math.sin(horloge * 3 + i), .035, .022, '#dfe8ea', .006); for (const a of [-.38, -.31, -.24, .24, .31, .38]) pti(a, -.055, '#b98be0', .02); } },
    { dit: '« On est partis. Merci pour le logement. »', dessin() { x.save(); x.rotate(-.05); boite(-.13, -.25, .3, .17, 0, '#ffe97a', .009); mots('On est partis.', .02, -.195, .06, '#2b2008', '700 100px Caveat'); mots('Merci pour le logement', .02, -.13, .034, '#2b2008', '700 100px Caveat'); x.restore(); } },
  ];
  let ere = memoire.lire('sestoTupper', 0) % 8;
  // Six légumes, six bonnes intentions
  const corpsDe = (coul, l, h) => { forme(() => { x.moveTo(-l, 0); x.quadraticCurveTo(-l * 1.15, -h, 0, -h); x.quadraticCurveTo(l * 1.15, -h, l, 0); for (let i = 0; i < 3; i++) x.quadraticCurveTo(l - (i + .5) * l * .667, .04 + .015 * Math.sin(horloge * 5 + i), l - (i + 1) * l * .667, 0); }, coul, .011); oeil(-l * .36, -h * .62, .021, 1); oeil(l * .4, -h * .62, .021, 1); ovale(0, -h * .38, .013, .018, NUIT, 0); }, feuille = (a, r, coul = '#7ccb5a') => forme(() => { x.moveTo(0, -.2); x.quadraticCurveTo(a - .03, -.2 - r * .6, a, -.2 - r); x.quadraticCurveTo(a + .04, -.2 - r * .5, 0, -.2); }, coul, .009);
  const LEGUMES = [
    { dit: 'Céleri. Acheté avec espoir le 3 janvier.', dessin() { for (const a of [-.05, .05, 0]) feuille(a, .1); corpsDe('#b7e08a', .055, .22); } },
    { dit: 'Avocat. Pas prêt. Pas prêt. Pas prêt. Trop tard.', dessin() { corpsDe('#5f8a3a', .085, .2); } },
    { dit: 'Laitue. Est devenue un jus.', dessin() { for (const a of [-.07, .07]) feuille(a, .07, '#a9e08a'); corpsDe('#a9e08a', .1, .17); } },
    { dit: "Carotte. J'étais pour ton smoothie.", dessin() { for (const a of [-.04, .04, 0]) feuille(a, .11); corpsDe('#f2801e', .06, .23); } },
    { dit: 'Betterave. Personne savait quoi faire avec.', dessin() { for (const a of [-.05, .05]) feuille(a, .1, '#e0267d'); corpsDe('#a3195b', .09, .18); } },
    { dit: "Demi-oignon. Dans du plastique depuis l'automne. Y pleure encore.", dessin() { corpsDe('#f3e6f3', .085, .17); } },
  ], tir = { ouvre: 0, but: 0, i: -1, fantome: null, vus: new Set() };

  // ── Le frimas du congélo : ça se gratte au doigt ou à la souris ──
  const givre = { toile: null, y: null, fait: new Set(), ouvre: 0, dernier: null, bruit: 0 };
  function givrer() {
    const t = givre.toile = new OffscreenCanvas(432, 208), y = givre.y = t.getContext('2d'); givre.fait.clear(); givre.ouvre = 0; givre.dernier = null;
    for (let i = 0; i < 260; i++) { const a = hache(i) * 432, b = hache(i + 300) * 208; y.fillStyle = ['#ffffff', '#eefcff', '#d8f3f9', '#f6feff'][i % 4]; y.beginPath(); y.arc(a, b, 16 + 26 * hache(i + 600), 0, 7); y.fill(); }
    y.strokeStyle = '#bfe6ef'; y.lineWidth = 3; y.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = 20 + hache(i + 9) * 392, b = 16 + hache(i + 40) * 176, r = 8 + 12 * hache(i + 70); y.beginPath(); for (let k = 0; k < 6; k++) { y.moveTo(a, b); y.lineTo(a + r * Math.cos(k * 1.047 + i), b + r * Math.sin(k * 1.047 + i)); } y.stroke(); }
  }
  function gratter(a, b) {
    if (givre.ouvre || !givre.y || plonge) return; const y = givre.y, d = givre.dernier ?? [a, b]; y.globalCompositeOperation = 'destination-out'; y.lineWidth = 54; y.lineCap = 'round'; y.beginPath(); y.moveTo(d[0] * 432, d[1] * 208); y.lineTo(a * 432 + .1, b * 208); y.stroke();
    for (let q = 0; q <= 1; q += .1) { const X = d[0] + (a - d[0]) * q, Y = d[1] + (b - d[1]) * q; for (const [p, r] of [[0, 0], [.05, 0], [-.05, 0], [0, .11], [0, -.11]]) givre.fait.add(Math.floor(borner(X + p, 0, .999) * 14) + ',' + Math.floor(borner(Y + r, 0, .999) * 7)); }
    givre.dernier = [a, b]; if (horloge - givre.bruit > .16) { givre.bruit = horloge; son('Gratte', { fort: .6, vite: rnd(.9, 1.2) }); }
    if (givre.fait.size > 52) { givre.ouvre = .01; son('Grince'); const q = choses.find(q => q.quoi === 'congelo'); setTimeout(() => plonger(q, Metrovania.jeu), 900); }
  }

  // ── Jean-Watt, le gars de la lumière. C'est lui. C'est toute lui ──
  let greve = false; const watt = { quoi: 'watt', dit: '', fin: 0, fois: [], n: 0, ou: () => proj(lampe() + Math.min(u * .5, W * .4) * .1, 0, .28) };
  const REPROCHES = ["Oui, c'est moi, la lumière. Une job de fou.", 'Décide-toi.', "J'ai-tu l'air d'un stroboscope ?", "Une dernière fois, pis j'débarque."], NEGO = ["J'allume, j'éteins. J'allume, j'éteins. Depuis 1987.", 'On veut deux pogos par semaine.', 'Pis des pieds.', 'Bon. Deal.'];
  function compter() { watt.fois = watt.fois.filter(t => horloge - t < 100); watt.fois.push(horloge); const n = watt.fois.length; setTimeout(() => { if (allumee) dire(watt, REPROCHES[Math.min(n, 4) - 1], 3.2); }, n > 1 ? 350 : 4200); }
  function jaserWatt() {
    if (!greve) return dire(watt, hasard(["Quand tu fermes, j'éteins pas. J'écoute la musique.", "Le secret du métier ? Faut aimer ça, pogner le monde en flagrant délit.", 'Le gars du four, lui, y a une fenêtre.', "J'dors jamais. J'attends."]), 3.8);
    dire(watt, NEGO[watt.n], 4); son('Boing', { fort: .3 }); if (++watt.n === NEGO.length) { watt.n = 0; watt.fois = []; trophee('greve'); setTimeout(() => { greve = false; if (etat === 'ouverte' && !complice) lumiere(true); poserPitons(); }, 1700); }
  }
  function dessinerWatt() {
    const [X, Y, s] = watt.ou(), tire = 1 - borner((horloge - declic) / .4, 0, 1), b = .03 * Math.sin(horloge * 1.7); x.save(); x.translate(X, Y + u * .035); x.scale(u * s, u * s); x.lineJoin = x.lineCap = 'round'; x.rotate(b * (greve ? 2 : 1));
    forme(() => { x.moveTo(.15, -.02); x.lineTo(.15, .17 + .05 * tire); }, null, .009); ovale(.15, .185 + .05 * tire, .013, .013, '#ffd447', .009); forme(() => { x.moveTo(.07, .11); x.quadraticCurveTo(.12, .13, .148, .14 + .05 * tire); x.moveTo(-.07, .11); x.quadraticCurveTo(-.13, .15 + .02 * Math.sin(horloge * 2), -.12, greve ? .24 : .08); }, null, .016);
    boite(-.045, -.03, .09, .06, .012, c('#9fb0b6', '#6b5a8a'), .012); forme(() => { x.moveTo(-.043, .03); x.bezierCurveTo(-.05, .06, -.1, .07, -.095, .135); x.arc(0, .135, .095, Math.PI, 0, true); x.bezierCurveTo(.1, .07, .05, .06, .043, .03); x.closePath(); }, c('#fff3b8', '#4a3a6a'), .013);
    oeil(-.034, .125, .022, greve ? .2 : 1); oeil(.034, .125, .022, greve ? .2 : 1); forme(() => watt.dit && horloge < watt.fin ? x.ellipse(0, .175, .016, .006 + .012 * Math.abs(Math.sin(horloge * 9)), 0, 0, 7) : x.arc(0, .195, .024, Math.PI + .5, -.5), NUIT, .009);
    if (greve) { x.translate(0, .245); x.rotate(-.05); boite(-.2, -.01, .4, .13, .015, CREME, .013); mots('EN GRÈVE', 0, .058, .075, '#c93c32'); } x.restore();
  }

  // ── Les pitons invisibles pis la plongée ──
  function poserPitons() {
    dedansPitons.replaceChildren(...[...choses, watt].filter(q => CACHETTES[q.quoi]).map(q => { const b = document.createElement('button'), [, , , , nom, faire] = CACHETTES[q.quoi]; b.type = 'button'; b.setAttribute('aria-label', nom); b.dataset.quoi = q.quoi; b.onclick = e => { if (plonge || q.quoi === 'congelo' && e.detail) return; q.brasse = horloge; faire(q); }; b.chose = q; if (q.quoi === 'congelo') { const la = e => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }; b.onpointermove = e => { if (complice && (e.pointerType === 'mouse' || e.buttons)) gratter(...la(e)); }; b.onpointerdown = e => { if (!complice) return tropFrette(q); b.setPointerCapture(e.pointerId); givre.dernier = null; gratter(...la(e)); }; b.onpointerleave = b.onpointerup = () => { givre.dernier = null; }; } return b; })); suivrePitons();
  }
  function suivrePitons() { for (const b of dedansPitons.children) { const q = b.chose, k = CACHETTES[q.quoi], [X, Y, s] = q === watt ? watt.ou() : proj(q.x, sol(q.n), q.d), e = s * u; b.style.transform = `translate(${(X + k[0] * e).toFixed(1)}px, ${(Y + k[1] * e).toFixed(1)}px)`; b.style.width = (k[2] - k[0]) * e + 'px'; b.style.height = (k[3] - k[1]) * e + 'px'; } }
  let plonge = null, hum = null;
  const centre = q => { const [X, Y, s] = proj(q.x, sol(q.n), q.d), k = CACHETTES[q.quoi]; return [X + (k[0] + k[2]) / 2 * s * u, Y + (k[1] + k[3]) / 2 * s * u]; };
  let appel = 0; const essayes = new Set(), APPELS = { frigobiere: ['Psst. Ouvre-moi.', 'Y\'a un royaume icitte dedans.', 'Toc toc. La bière est en danger.'], congelo: ['Gratte-moi le dos.', 'Y\'a un métro en arrière de la glace.', 'Gratte, gratte.'] };
  function plonger(q, jeu) { if (plonge || !complice || etat !== 'ouverte' || !q) return; essayes.add(q.quoi); plonge = { q, jeu, t: 0, sens: 1 }; dedans.classList.add('plonge'); son('Fouette', { vite: .55 }); }
  function pasPlonge(dt) {
    plonge.t = borner(plonge.t + plonge.sens * dt / (mouvementReduit ? .05 : plonge.sens > 0 ? .85 : .6), 0, 1);
    if (plonge.sens > 0 && plonge.t >= 1) { plonge.sens = -1; ronron(false); Fond.fige = false; Aventure.ouvrir(plonge.jeu, centre(plonge.q), () => { Fond.fige = true; avant = performance.now(); ronron(allumee); if (sonOuvert) Toune.cloisonner(allumee ? jour() : 1, allumee ? 0 : 1, .05); }); }
    else if (plonge.sens < 0 && plonge.t <= 0) { if (plonge.q.quoi === 'congelo') givrer(); plonge = null; dedans.classList.remove('plonge'); }
  }
  // le moteur du frigo, qu'on entend juste quand tout le monde se tait
  function ronron(oui) { if (!sonOuvert && oui) return; if (hum) return hum.volume(oui ? .5 : 0); if (oui) { hum = { volume() {} }; reveiller(); Bruits.boucle('Ronron').then(b => { hum = b; b.volume(allumee && etat !== 'fermee' ? .5 : 0); }, () => { hum = null; }); } }

  // ── La boucle : elle roule juste quand la porte est pas fermée ──
  function image(t) {
    boucle = requestAnimationFrame(image);
    const dt = borner((t - avant) / 1000, 0, .05); avant = Math.max(avant, t); horloge = avant / 1000;      // la première image peut arriver avec une heure d'avant le départ
    if (window.Aventure?.ouverte) return;                        // on joue dans le frigo à bière : le reste attend
    if (mouvementReduit && etat === 'libre') angle = but;
    if (plonge) pasPlonge(dt); tir.ouvre += (tir.but - tir.ouvre) * Math.min(1, dt * 7); if (tir.fantome && horloge - tir.fantome.t > 4.6) { tir.fantome = null; tir.but = 0; } if (givre.ouvre) givre.ouvre = Math.min(1, givre.ouvre + dt * 1.4);
    // Une porte de frigo, ça a un poids : un ressort ben amorti. Brasse-la tant que tu veux, elle vibre pas.
    const main = etat === 'tiree', raide = main ? 11 : 7, vu = 1 - bord(angle, W, regard) / W, plafond = main ? 1.8 : but ? 1.15 : vu > 0 && vu < .24 ? .42 : 1.2;      // en refermant, elle ralentit juste assez pour voir la lumière s'éteindre
    if (etat !== 'ouverte') {
      vit = borner(vit + (raide * raide * (but - angle) - 2 * raide * vit) * dt, -plafond, plafond);
      if (Math.abs(vit) > .05 && Math.sign(vit) !== bordSens) { if (horloge - vire < .5) vit = 0; else { bordSens = Math.sign(vit); vire = horloge; } }
      angle += vit * dt;
      if (angle < 0) { angle = 0; vit = 0; }
      if (etat === 'libre' && Math.abs(but - angle) < .012) { angle = but; vit = 0; if (!but) return fermee(); etat = 'ouverte'; dedans.classList.add('grande'); racine.classList.add('beante'); setTimeout(() => { if (etat === 'ouverte') trophee('frigo'); }, 5200); }
    }
    // la lumière est en dedans : la face tombe à contre-jour, surtout quand ça bouge. Ça noircit vite, ça revient lentement, donc ça flashe pas
    const nuit = Math.max(.05 + .75 * doux((angle / RAD - 20) / 25), .82 * doux((Math.abs(vit) - .22) / .5)) * (angle > .01 ? 1 : 0);
    const vif = doux((Math.abs(vit) - .22) / .5); vite += (vif - vite) * (1 - Math.exp(-dt / (vif > vite ? .06 : .45)));
    tranche.firstChild.style.opacity = ((1 - .94 * vite) * (.42 + .58 * lum)).toFixed(3);      // la tranche est éclairée par en dedans, pis elle s'éteint quand ça bouge
    ombre += (nuit - ombre) * (1 - Math.exp(-dt / (nuit > ombre ? .07 : .4)));
    // L'œil prend son temps : tout l'intérieur glisse avec lui, pis des pots noirs sur blanc qui défilent vite, ça flashe. En refermant, y bouge pas.
    const ferme = etat === 'libre' && !but;
    if (!ferme && !complice) regard += borner((oeilX(angle) - regard) * (1 - Math.exp(-dt * 9)), -W * .36 * dt, W * .36 * dt);
    const j = ferme ? borner(1 - bord(angle, W, regard) / W, 0, 1) : jour(), s = seuil();
    if (!complice && horloge - declic > .7) { if (!allumee && !greve && j > s) { if (watt.fois.filter(t => horloge - t < 100).length >= 4) { greve = true; watt.n = 0; declic = horloge; setTimeout(() => { dire(watt, 'NON.', 2.5); for (const g of gars.slice(0, 1)) { g.dit = 'Y éteint pus ! ENVOYEZ !'; setTimeout(() => { g.dit = ''; }, 3600); } }, 500); } else lumiere(true); } else if (allumee && j < s * .8) lumiere(false); }
    lum = borner(lum + (allumee ? 1 : -1) * dt / .08, 0, 1);
    mefiance = allumee || complice || greve ? 0 : doux((j / s - .74) / .2);
    if (gars.length && !allumee && !complice) gars.at(-1).dit = mefiance > .55 ? 'Chut !' : '';
    if (gars.length > 4 && !allumee && !complice) gars[1].dit = mefiance > .85 ? 'La porte !' : '';
    cam = complice ? .16 * Math.sin(horloge * .35) : (regard / W - .5) * 2;
    gigue += ((allumee ? 0 : 1 - mefiance * .6) - gigue) * (1 - Math.exp(-dt / (allumee ? 2.4 : .3)));
    if (allumee) {
      depuis += dt;
      if (depuis > 7 && !bip) { bip = 1; son('Micro-ondes'); alerte = 'Ferme la porte, tu fais sortir le froid.'; setTimeout(() => { alerte = ''; }, 5200); }
    } else if (sonOuvert && !complice && !plonge) Toune.cloisonner(greve && j > s ? 1 : borner(j / s, 0, 1) * .72 * (1 - .5 * mefiance), greve && j > s ? 1 : .75 * (1 - .6 * mefiance), .06);
    if (complice) { entree += dt; if (entree < .9) rideau = entree / .9; else if (rideau) { rideau = 0; noirceur = 1; allumee = false; lum = 0; for (const g of gars) { g.etat = 'danse'; g.dit = ''; } } if (entree > 5.5 && entree - dt <= 5.5 && sonOuvert) Toune.cloisonner(1, 1, .02); }
    if (complice && entree > appel && !plonge && dedans.classList.contains('leve')) {
      appel = entree + 10; const q = choses.find(q => q.quoi === ['frigobiere', 'congelo'][Math.floor(entree / 10) % 2]);
      if (q && !essayes.has(q.quoi) && !(q.fin > horloge)) { q.brasse = horloge; dire(q, hasard(APPELS[q.quoi]), 3.2); son(q.quoi === 'congelo' ? 'Glace' : 'Tinte', { fort: .4 }); }
    }
    virer(); peindre(dt); if (etat === 'ouverte') suivrePitons();
  }

  // ── Ouvrir, fermer ──
  let avaitToune = false, finParty = 0;
  const FIXES = '#fond, #flotteurs, .compteur, .pogo, .bulle, #poignee, #joint';
  function debarrer() {
    if (etat !== 'fermee') return;
    Bruits.prechaufferFrigo?.(); son('Frigo qui ouvre', { fort: .8 }); givrer(); plonge = null; dedans.classList.remove('plonge'); disparu = Math.floor(Math.random() * 14); graine = Math.random() * 99;
    etat = 'tiree'; angle = but = vit = vite = ombre = 0; regard = innerWidth; bordSens = 1; vire = -9; declic = -9; allumee = complice = false; lum = noirceur = rideau = entree = 0; gigue = 1;
    defil = scrollY; racine.classList.add('ouvre'); placer();
    corps.setProperty('--defil', defil + 'px');
    dedans.hidden = false; dedans.classList.remove('grande', 'party', 'leve');
    Fond.fige = true;
    if (!finParty) avaitToune = Toune.joue();
    clearTimeout(finParty); finParty = 0;
    if (sonOuvert) { Toune.partir({ bourdon: .4, rythme: 1, basse: 1, sitar: .5, choeur: .3, betises: .6 }); Toune.cloisonner(0, .5, .01); }
    Sestosol.preparer().then(() => { if (!gars.length) inviter(); });
    const t0 = avant = performance.now(); horloge = t0 / 1000;
    cancelAnimationFrame(boucle); boucle = requestAnimationFrame(image);
  }
  function fermee() {
    if (watt.vu !== watt.fois.at(-1)) { watt.vu = watt.fois.at(-1); ere = (ere + 1) % 8; memoire.ecrire('sestoTupper', ere); }      // la lumière a passé : une ère de plus dans le tupperware
    cancelAnimationFrame(boucle); boucle = 0; etat = 'fermee'; angle = 0; son('Frigo qui ferme'); ronron(false);
    corps.transform = ''; racine.classList.remove('ouvre'); voile.style.opacity = ''; voile.animate([{ opacity: ombre }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }); dedans.hidden = true; Fond.fige = false;
    if (sonOuvert && !avaitToune) Toune.cloisonner(.04, .6, .25);
    clearTimeout(finParty); finParty = setTimeout(() => { finParty = 0; if (etat !== 'fermee') return; if (!avaitToune) Toune.arreter(); setTimeout(() => { if (etat === 'fermee') Toune.cloisonner(1, 1, .05); }, 900); }, avaitToune ? 0 : 4200);
    poignee.focus({ preventScroll: true });
  }
  const lacher = vers => { but = vers; etat = 'libre'; dedans.classList.remove('grande'); racine.classList.remove('beante'); };
  const fermer = () => { if (etat === 'fermee') return; if (complice) { complice = false; dedans.classList.remove('party', 'leve'); $('porteFermer').textContent = 'Ferme la porte\u00a0!'; } lacher(0); };
  function entrer() { if (etat !== 'ouverte' || complice) return; complice = true; entree = 0; appel = 11; alerte = ''; dedans.classList.add('party'); $('porteFermer').textContent = 'Sortir du frigo'; }

  // ── La main sur la poignée ──
  let prise = null;
  poignee.addEventListener('pointerdown', e => {
    if (e.button) return;
    poignee.setPointerCapture(e.pointerId);
    debarrer();
    const r = W - (poignee.offsetWidth * .6 + parseFloat(getComputedStyle(poignee).right));
    prise = { id: e.pointerId, r, dx: e.clientX - bord(angle, r), x0: e.clientX, bouge: false };
    etat = 'tiree';
  });
  poignee.addEventListener('pointermove', e => { if (prise?.id !== e.pointerId) return; if (Math.abs(e.clientX - prise.x0) > 6) prise.bouge = true; if (prise.bouge) but = angleDe(e.clientX - prise.dx, prise.r); });
  for (const q of ['pointerup', 'pointercancel']) poignee.addEventListener(q, e => { if (prise?.id !== e.pointerId) return; const { bouge: b } = prise; prise = null; lacher(!b || jour() > seuil() ? MAX : 0); });
  poignee.addEventListener('click', e => { if (!e.detail) { if (etat === 'fermee') { debarrer(); lacher(MAX); } else fermer(); } });            // au clavier
  poignee.addEventListener('keydown', e => { const p = { ArrowLeft: 2, ArrowRight: -2 }[e.key]; if (!p) return; e.preventDefault(); debarrer(); etat = 'tiree'; but = borner(but + p * RAD, 0, MAX); if (1 - bord(but) / W > seuil() && p > 0) lacher(MAX); else if (!but) lacher(0); });
  poignee.addEventListener('blur', () => { if (etat === 'tiree' && !prise) lacher(0); });
  dedans.addEventListener('pointermove', () => { bouge = horloge; }, { passive: true });
  dedans.addEventListener('pointerdown', () => { bouge = horloge; }, { passive: true });
  $('porteFermer').addEventListener('click', fermer); $('porteEntrer').addEventListener('click', entrer);
  addEventListener('keydown', e => { if (etat === 'fermee' || Aventure.ouverte) return; if (e.key === 'Escape') fermer(); else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); });
  for (const q of ['wheel', 'touchmove']) addEventListener(q, e => { if (etat !== 'fermee' && !Aventure.ouverte) e.preventDefault(); }, { passive: false });
  addEventListener('resize', () => { if (etat !== 'fermee') placer(); });
  // la main approche : la musique pis les bruits se préparent, pour que la porte parte pas avec le hoquet
  poignee.addEventListener('pointerenter', () => { if (sonOuvert) { Toune.echauffer(); Bruits.prechaufferFrigo(); } }, { once: true });
  // les têtes se font découper d'avance, une fois la page tranquille
  setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => Sestosol.preparer()), 2500);

  return { debarrer, lacher, fermer, entrer, FIXES, viser(px) { etat = 'tiree'; but = angleDe(px, W); }, get etat() { return { etat, angle: angle / RAD, jour: jour(), allumee, lum, mefiance, complice, entree, gars: gars.length, u, niveaux }; }, get gars() { return gars; }, get choses() { return choses; }, get tupper() { return ere; }, set tupper(v) { ere = v % 8; }, get greve() { return greve; }, get plonge() { return plonge; }, watt, tir, givre };
})();
