'use strict';
// Dehors. C'est ce qui attend ceux qui ont trouvé toutes les sestrophées (voir trophee() dans sous-sol.js) :
// une porte faite avec tes trophées, la cour, la gang au complet, un feu d'artifice où chaque trophée explose
// en face de sesto, pis la photo de famille. En dedans, on hallucine ; dehors, le monde a sa vraie face.
window.Dehors = (() => {
  const { forme, boite, ovale, oeil, mots } = Aventure.crayons, NUIT = '#1b0736', CREME = '#fff3d6', PI = Math.PI, FLUOS = ['#e0267d', '#f6a329', '#ffd447', '#45b8cb', '#7ccb5a', '#ff8fb0'];
  const borner = (v, a, b) => Math.max(a, Math.min(b, v)), doux = v => { v = borner(v, 0, 1); return v * v * (3 - 2 * v); }, rnd = (a, b) => a + Math.random() * (b - a), entre = (a, b, q) => a + (b - a) * q, hache = i => (Math.sin(i * 127.1 + 311.7) * 43758.5453 % 1 + 1) % 1;
  const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), coul = (a, b, q) => { const p = rvb(a), r = rvb(b); return `rgb(${p.map((v, i) => Math.round(entre(v, r[i], q))).join(' ')})`; };
  document.body.insertAdjacentHTML('beforeend', `<dialog id="dehors" data-calme aria-label="Dehors" tabindex="-1"><canvas aria-hidden="true"></canvas><p class="dh-bulle" aria-live="polite" hidden></p>
    <div class="dh-bas"><p class="dh-dit" aria-live="polite"></p><div class="dh-pitons"></div></div><button class="dh-rentrer" type="button">Rentrer en dedans</button></dialog>`);
  const dlg = $('dehors'), q = s => dlg.querySelector(s), toile = q('canvas'), bulle = q('.dh-bulle'), dit = q('.dh-dit'), pitons = q('.dh-pitons');
  let x = toile.getContext('2d'), W = 1, H = 1, k = 1, u = 1, G = 1, haut = false, decor = null, couche = null, flash = false;

  // ── Le temps. Tout attend après la même horloge : si l'onglet dort, l'histoire dort aussi ──
  let boucle = 0, avant = 0, horloge = 0, tb = 0, attentes = [], pese = false;
  // si on ferme au milieu, ça lâche tout le monde ; celui que personne attendait se plaint pas
  const noter = quoi => { const p = new Promise((ok, non) => attentes.push({ ...quoi, ok, non })); p.catch(() => {}); return p; };
  const attendre = (s, saute = false) => noter({ fin: horloge + s, saute }), auTemps = n => noter({ temps: n });
  function sonner() { const la = attentes.filter(a => a.saute && pese || (a.temps !== undefined ? tb >= a.temps : horloge >= a.fin)); pese = false; if (la.length) { attentes = attentes.filter(a => !la.includes(a)); la.forEach(a => a.ok()); } }
  // une valeur qui glisse d'un bout à l'autre
  const V = { voile: 0, porte: 0, ouvre: 0, passe: 0, nuit: 0, soleil: 0, lune: 0, leve: 0, eclair: 0, photo: 0, bobine: 0 }, glisses = new Map();
  const glisser = (nom, but, s) => { glisses.set(nom, { de: V[nom], but, t0: horloge, s: mouvementReduit ? .01 : s }); return attendre(mouvementReduit ? .02 : s); };
  function glisserTout() { for (const [n, g] of glisses) { const p = (horloge - g.t0) / g.s; V[n] = entre(g.de, g.but, doux(p)); if (p >= 1) glisses.delete(n); } }

  // ── La cour ──
  function tailler(l, h, e, zoom = 1, sol = 0) { W = l; H = h; k = e; haut = W < H * 1.05; u = Math.min(H / 10, W / (haut ? 6.4 : 15)) * zoom; G = H * (sol || (haut ? .6 : .64)); decor = couche = null; }
  const leve = () => V.leve * (haut ? .012 : .1) * H;      // la tête en l'air : la cour descend, le ciel prend la place
  const la = (y, X, Y, f, e = 1) => { y.save(); y.translate(X, Y); y.scale(u * e, u * e); y.lineJoin = y.lineCap = 'round'; f(y); y.restore(); };
  const calque = (h = H, y0 = 0) => { const c = new OffscreenCanvas(Math.max(1, Math.ceil(W * k)), Math.max(1, Math.ceil(h * k))), y = c.getContext('2d'); y.scale(k, k); y.translate(0, -y0); y.lineJoin = y.lineCap = 'round'; return [c, y]; };
  // le même bout de décor, de jour pis de nuit
  function epaisseur(y0, y1, peindre) { const h = y1 - y0, [jour, y] = calque(h, y0); peindre(y); const [nuit, z] = calque(h, y0); z.drawImage(jour, 0, y0, W, h); z.globalCompositeOperation = 'source-atop'; z.fillStyle = '#150a3ec4'; z.fillRect(0, y0, W, h); return { jour, nuit, y0, h }; }
  const poser = p => { if (V.nuit < 1) x.drawImage(p.jour, 0, p.y0, W, p.h); if (V.nuit > 0) { x.globalAlpha = V.nuit; x.drawImage(p.nuit, 0, p.y0, W, p.h); x.globalAlpha = 1; } };
  // où va chaque affaire, en largeur d'écran ; sur un cellulaire tenu debout, on tasse
  const OU = () => haut ? { bbq: [.13, .95], corde: .62, piscine: [.17, 4.9], table: [.84, 1.25], feu: [.5, 5.15], bonhomme: [.85, 5.2, .64] } : { bbq: [.045, 1.15], corde: .3, piscine: [.2, 2.75], table: [.695, 1.2], feu: [.375, 2.95], bonhomme: [.92, 2.1, 1] };
  const OBJETS = {
    bbq(y) { for (const s of [-1, 1]) forme(y, () => { y.moveTo(s * .2, -.6); y.lineTo(s * .42, 0); }, null, .1); forme(y, () => { y.arc(0, -.86, .55, 0, PI); y.closePath(); }, '#2b2b3a', .06); boite(y, -.62, -.95, 1.24, .12, .05, '#8f9ea5', .05); for (let i = 0; i < 4; i++) { y.save(); y.translate(-.4 + i * .27, -1.05); y.rotate(.1 * (i - 1.5)); boite(y, -.08, -.2, .16, .32, .08, '#c9792b', .04); y.restore(); } },
    corde(y) { boite(y, -.08, -3.9, .16, 4.1, .05, '#8a4a16', .055); boite(y, -.7, -3.75, 1.4, .13, .05, '#8a4a16', .05); },
    piscine(y) { ovale(y, 0, 0, 1.45, .46, '#e0267d', .07); ovale(y, 0, -.1, 1.45, .44, '#ffd447', .06); ovale(y, 0, -.2, 1.42, .4, '#45b8cb', .06); y.fillStyle = '#8be4ee'; for (let i = 0; i < 3; i++) { y.beginPath(); y.ellipse(-.7 + i * .75, -.2 + .1 * (i % 2), .26, .05, 0, 0, 7); y.fill(); } },
    table(y) { for (const s of [-1, 1]) forme(y, () => { y.moveTo(s * .75, -.7); y.lineTo(s * 1.05, .05); }, null, .11); boite(y, -1.35, -.86, 2.7, .2, .04, CREME, .06); y.fillStyle = '#d9402f'; for (let i = 0; i < 9; i++) if (i % 2) y.fillRect(-1.33 + i * .295, -.84, .295, .16); boite(y, -1.05, -1.42, .24, .56, .07, '#ffd447', .05); forme(y, () => { y.moveTo(-1, -1.42); y.lineTo(-.93, -1.62); y.lineTo(-.86, -1.42); }, '#f2501e', .04); forme(y, () => { y.moveTo(-.55, -1.12); y.lineTo(.05, -1.12); y.quadraticCurveTo(0, -.86, -.25, -.86); y.quadraticCurveTo(-.5, -.86, -.55, -1.12); }, '#45b8cb', .05); y.fillStyle = '#f6a329'; for (let i = 0; i < 6; i++) { y.beginPath(); y.arc(-.48 + i * .095, -1.15 - .05 * (i % 2), .07, 0, 7); y.fill(); } boite(y, .3, -1.42, .85, .56, .04, '#c94f2f', .05); boite(y, .3, -1.26, .85, .22, 0, CREME, .03); mots(y, '24', .72, -1.14, .2, '#8f2f1a'); },
    bonhomme(y) { ovale(y, 0, .02, 1.15, .2, '#bfe9f2', .05); boite(y, -.06, -2.9, .12, 2.6, .03, '#e3c18c', .045); for (let i = 0; i < 6; i++) forme(y, () => { const a = PI + i * PI / 6, z = a + PI / 6; y.moveTo(0, -3.5); y.lineTo(1.35 * Math.cos(a), -2.75 + .2 * Math.sin(a)); y.quadraticCurveTo(1.35 * Math.cos((a + z) / 2), -2.98, 1.35 * Math.cos(z), -2.75 + .2 * Math.sin(z)); y.closePath(); }, i % 2 ? CREME : '#e0267d', .05); forme(y, () => { y.moveTo(-.95, 0); y.bezierCurveTo(-1.05, -.7, -.62, -.72, -.62, -1.1); y.bezierCurveTo(-.7, -1.75, .7, -1.75, .62, -1.1); y.bezierCurveTo(.62, -.7, 1.05, -.6, .95, 0); y.closePath(); }, '#eefcff', .065); for (const s of [-1, 1]) { ovale(y, s * .24, -1.16, .1, .12, NUIT, 0); forme(y, () => { y.moveTo(s * .4, -1.4); y.lineTo(s * .13, -1.32); }, null, .06); } forme(y, () => { y.moveTo(0, -1.05); y.lineTo(.62, -.94); y.lineTo(0, -.9); y.closePath(); }, '#f2801e', .045); forme(y, () => { y.moveTo(-.2, -.74); y.quadraticCurveTo(.02, -.84, .24, -.74); }, null, .05); },
  };
  const LINGE = [y => { forme(y, () => { y.moveTo(-.42, 0); y.lineTo(.42, 0); y.lineTo(.46, .28); y.quadraticCurveTo(.2, .3, .1, .58); y.lineTo(-.1, .58); y.quadraticCurveTo(-.2, .3, -.46, .28); y.closePath(); }, CREME, .05); y.fillStyle = '#e0267d'; for (let i = 0; i < 5; i++) { y.beginPath(); y.arc(-.3 + i * .15, .15 + .07 * (i % 2), .035, 0, 7); y.fill(); } },
    y => forme(y, () => { y.moveTo(-.12, 0); y.lineTo(.12, 0); y.lineTo(.12, .4); y.lineTo(.32, .5); y.lineTo(.26, .66); y.lineTo(-.1, .6); y.closePath(); }, '#45b8cb', .05),
    y => { forme(y, () => { y.moveTo(-.3, 0); y.lineTo(.3, 0); y.lineTo(.62, .24); y.lineTo(.48, .44); y.lineTo(.32, .34); y.lineTo(.32, .92); y.lineTo(-.32, .92); y.lineTo(-.32, .34); y.lineTo(-.48, .44); y.lineTo(-.62, .24); y.closePath(); }, '#ffd447', .055); mots(y, 'JUSTE UN', 0, .42, .115); mots(y, 'SESTO', 0, .62, .17, '#c9302c'); }];
  const decor0 = () => ({ loin: [Math.max(0, G - 5.6 * u), Math.min(H, G + .6 * u), voisinage], pres: [Math.max(0, G - 4.4 * u), H, cour] });
  function decorer() { decor ??= {}; for (const [n, a] of Object.entries(decor0())) decor[n] ??= epaisseur(...a); }
  function voisinage(y) {
    const large = W / u;
    // des arbres, un poteau, des fils
    for (let i = 0; i < large / 1.5 + 2; i++) la(y, (i * 1.5 - .6) * u, G, () => ovale(y, .4 * hache(i), -1.55 - .5 * hache(i + 9), 1.1 + .35 * hache(i + 4), 1.15 + .5 * hache(i + 2), ['#2c6b52', '#38805a', '#245a4c'][i % 3], .06));
    la(y, W * (haut ? .93 : .86), G, () => { boite(y, -.09, -5.1, .18, 5, .03, '#6b3f22', .05); boite(y, -.75, -4.8, 1.5, .13, .03, '#6b3f22', .05); y.lineWidth = .035; y.strokeStyle = NUIT; for (const s of [-.6, .6]) { y.beginPath(); y.moveTo(s, -4.85); y.quadraticCurveTo(-large * .45, -3.5, -large, -4.7 + s * .3); y.moveTo(s, -4.85); y.quadraticCurveTo(large * .1, -4.4, large * .3, -5); y.stroke(); } });
  }
  function cour(y) {
    const o = OU(), large = W / u;
    // la clôture ; y'a quelqu'un dans le trou
    for (let i = 0; i * .62 < large + .7; i++) la(y, (i * .62 - .1) * u, G + .3 * u, () => { const h = 1.75 + .1 * (i % 3); forme(y, () => { y.moveTo(0, 0); y.lineTo(0, -h); y.lineTo(.3, -h - .24); y.lineTo(.6, -h); y.lineTo(.6, 0); y.closePath(); }, ['#b5713a', '#a8652f', '#bf7d45'][i % 3], .055); if (i % 11 === 6) { ovale(y, .3, -1.15, .2, .15, NUIT, 0); ovale(y, .23, -1.15, .055, .055, CREME, 0); ovale(y, .37, -1.15, .055, .055, CREME, 0); } });
    // le gazon, tondu croche
    forme(y, () => { y.moveTo(-9, G + .3 * u); for (let i = 0; i <= 24; i++) y.lineTo(W * i / 24, G + (.27 + .07 * Math.sin(i * 1.9)) * u); y.lineTo(W + 9, H + 9); y.lineTo(-9, H + 9); y.closePath(); }, '#5fa84a', .055 * u);
    y.fillStyle = '#549a41'; for (let i = 0; i < 5; i++) { const a = G + (.95 + i * 1.05) * u; y.beginPath(); y.moveTo(0, a); for (let j = 0; j <= 20; j++) y.lineTo(W * j / 20, a + .12 * u * Math.sin(j * .9 + i)); for (let j = 20; j >= 0; j--) y.lineTo(W * j / 20, a + (.46 + .12 * Math.sin(j * .9 + i + .4)) * u); y.fill(); }
    for (let i = 0; i < large * 1.6; i++) la(y, W * hache(i * 3), G + (.6 + 4 * hache(i * 7)) * u, () => { for (let j = 0; j < 5; j++) ovale(y, .05 * Math.cos(j * 1.257), .05 * Math.sin(j * 1.257), .03, .03, CREME, 0); ovale(y, 0, 0, .03, .03, '#ffd447', 0); });
    // la corde à linge
    const px = W * o.corde, py = G - 3.35 * u; la(y, px, G + .35 * u, () => OBJETS.corde(y)); y.strokeStyle = NUIT; y.lineWidth = .035 * u; y.beginPath(); y.moveTo(-9, py - .35 * u); y.quadraticCurveTo(px * .5, py + .5 * u, px - .5 * u, py); y.stroke();
    for (let i = 0, n = haut ? 3 : 5; i < n; i++) { const p = (i + .6) / (n + .3), a = entre(-9, px - .5 * u, p), b = (1 - p) ** 2 * (py - .35 * u) + 2 * p * (1 - p) * (py + .5 * u) + p * p * py; la(y, a, b, () => LINGE[(i * 2) % 3](y)); }
    for (const n of ['bbq', 'table']) la(y, W * o[n][0], G + o[n][1] * u, () => OBJETS[n](y));
  }

  // ── Le monde ──
  // une personne, une ou deux photos ; l'ordre est celui de TETES (sestosol.js)
  let monde = [], toi = null;
  const quiEst = i => { const n = Sestosol.tetes.length; return monde.find(p => p.tetes.includes(i % n)); };
  function inviter() {
    const noms = new Map(); Sestosol.tetes.forEach((_, i) => { const n = Aventure.m.nomDe(i); if (!noms.has(n)) noms.set(n, []); noms.get(n).push(i); });
    const moi = memoire.lire('sestoHeros', null), n = Sestosol.tetes.length;
    monde = [...noms.values()].filter(t => moi === null || !t.includes(moi % n)).slice(0, 12).map((tetes, i) => ({ tetes, i, b: Sestosol.nouvelle(0, 0, { tete: hasard(tetes), dir: 1 }), joie: 0, ph: rnd(0, 6), dit: '', fin: 0 }));
    toi = { b: Sestosol.nouvelle(0, 0, { dir: 1, ...moi !== null && { tete: moi % n } }), visage: moi !== null, joie: 0, ph: 1, la: false }; placer(true);
  }
  // les places : éparpillés dans la cour, ou tassés pour la photo
  function place(i, n, photo) {
    if (photo) { const arr = Math.ceil(n / 2), derriere = i < arr, e = Math.min(1.12, (W / u - .9) / (Math.max(arr, n - arr + 1))), j = derriere ? i - (arr - 1) / 2 : (i - arr) - (n - arr) / 2 + (i - arr >= (n - arr) / 2 ? 1 : 0); return [W / 2 + j * e * u, G + (derriere ? (haut ? 2.1 : 1.35) - (j ? 0 : .42) : (haut ? 3.2 : 2.25)) * u]; }
    if (haut) return [W * [.2, .5, .8][i % 3] + (i % 2 ? .12 : -.12) * u, G + (1.3 + Math.floor(i / 3)) * u];
    const p = (i + .5) / n; return [W * (p < .5 ? .05 + p * .78 : .2 + p * .66), G + (i % 2 ? 2.15 : 1.3) * u];
  }
  function placer(net, photo = false) {
    monde.forEach((p, i) => { [p.bx, p.by] = place(i, monde.length, photo); if (net) { p.x = p.bx; p.y = p.by; } });
    if (toi) { toi.bx = W / 2; toi.by = G + (photo ? haut ? 3.2 : 2.25 : haut ? 4.6 : 2.3) * u; if (net && toi.la) { toi.x = toi.bx; toi.y = toi.by; } }
  }
  const joie = (s = 1) => { for (const p of [...monde, toi]) p.joie = Math.max(p.joie, s * rnd(.7, 1.2)); };
  function pasMonde(dt) {
    for (const p of [...monde, toi]) {
      if (p === toi && !toi.la) continue;
      const { b } = p, dx = p.bx - p.x, dy = p.by - p.y, d = Math.hypot(dx, dy), v = Math.min(d, (4.4 + p.ph * .3) * u * dt); if (d > 1) { p.x += dx / d * v; p.y += dy / d * v; }
      const court = d > .06 * u; p.joie = Math.max(0, p.joie - dt); const saut = p.joie > 0 && !court ? Math.abs(Math.sin(horloge * 7.2 + p.ph)) * Math.min(1, p.joie * 2) : 0, chante = V.bobine > 0;
      b.l = (haut ? .8 : .95) * u * (p === toi ? 1.06 : 1); b.dir = court ? Math.sign(dx) || 1 : 1; b.allure = court ? 1.1 : 0; b.pas = court ? horloge * 13 + p.ph : 0; b.mou = 1 + .03 * Math.sin(horloge * 2.1 + p.ph); b.a = court ? b.dir * .1 : .05 * Math.sin(horloge * 1.3 + p.ph); b.bras += ((saut || p.joie > 0 ? 1 : court ? .5 : chante ? .8 * (p.i % 2) : .08) - b.bras) * Math.min(1, dt * 9);
      b.bouche = p.fin > horloge ? .32 * Math.abs(Math.sin(horloge * 10)) : chante ? .5 * V.bobine : saut > .3 ? .35 : 0; b.x = p.x; p.saut = saut * .42 * u;
    }
  }
  // pas encore choisi de tête ? T'en as une en papier. La face, c'est à toi de la mettre
  function dessinerToi(y, X, Y, l, t, bouche, bras, allure, pas) {
    la(y, X, Y, () => {
      for (const s of [-1, 1]) { const ph = pas + (s > 0 ? PI : 0), mx = s * .17 + Math.cos(ph) * .2 * allure, my = -.03 - Math.max(0, Math.sin(ph)) * .2 * allure; y.lineCap = 'round'; for (const [c, g] of [[NUIT, .12], ['#e0267d', .055]]) { y.strokeStyle = c; y.lineWidth = g; y.beginPath(); y.moveTo(s * .15, -.45); y.quadraticCurveTo(s * .2, -.2, mx, my); y.stroke(); } ovale(y, mx + .06, my, .135, .075, '#e0267d', .055); const w = .95 - 2.3 * bras + .2 * Math.sin(t * 9 + s) * bras; for (const [c, g] of [[NUIT, .1], [CREME, .045]]) { y.strokeStyle = c; y.lineWidth = g; y.beginPath(); y.moveTo(s * .43, -.8); y.quadraticCurveTo(s * .56, -.8, s * (.46 + .27 * Math.cos(w)), -.8 + .3 * Math.sin(w)); y.stroke(); } }
      y.translate(0, -.92); y.rotate(.04 * Math.sin(t * 1.4)); forme(y, () => { for (let i = 0; i < 19; i++) { const a = i / 19 * 2 * PI, r = 1 + .03 * Math.sin(i * 2.4 + 2); y.lineTo(.5 * r * Math.cos(a), .61 * r * Math.sin(a)); } y.closePath(); }, CREME, .06);
      y.setLineDash([.07, .06]); forme(y, () => y.ellipse(0, .01, .39, .49, 0, 0, 7), null, .025, '#b9a98f'); y.setLineDash([]);
      for (const s of [-1, 1]) ovale(y, s * .15, -.08, .042, .06, NUIT, 0); if (bouche > .05) { forme(y, () => { y.arc(0, .12, .19, 0, PI); y.closePath(); }, NUIT, .03); ovale(y, .03, .24, .08, .05, '#e0267d', 0); } else forme(y, () => y.arc(0, .06, .19, .35, PI - .35), null, .045);
      couronne(y, 0, -.5, .72);
    }, l / u);
  }
  const couronne = (y, a, b, l) => { y.save(); y.translate(a, b); y.rotate(-.07); y.scale(l, l); forme(y, () => { y.moveTo(-.46, .08); y.lineTo(-.54, -.46); y.lineTo(-.24, -.2); y.lineTo(0, -.62); y.lineTo(.24, -.2); y.lineTo(.54, -.46); y.lineTo(.46, .08); y.closePath(); }, '#ffd447', .075); for (const [i, p] of [[-.54, -.5], [0, -.66], [.54, -.5]].entries()) ovale(y, p[0], p[1], .075, .075, FLUOS[i * 2 % 6], .045); y.restore(); };
  function dessinerMonde(y0) {
    const [c, y] = couche ??= calque(H - y0 > 0 ? H - y0 : 1); y.clearRect(0, 0, W, H); y.save(); y.translate(0, -y0);
    const o = OU(), L = [...monde.map(p => ({ y: p.y, f: () => { y.fillStyle = '#1b073655'; y.beginPath(); y.ellipse(p.x, p.y, p.b.l * .5, p.b.l * .12, 0, 0, 7); y.fill(); p.b.y = p.y - Sestosol.demi(p.b) - p.saut; Sestosol.dessinerA(y, p.b, horloge, 0); } })), { y: G + o.piscine[1] * u, f: () => { la(y, W * o.piscine[0], G + o.piscine[1] * u, () => { OBJETS.piscine(y); dinde(y, .1 * Math.sin(horloge * .7), -.42 + .03 * Math.sin(horloge * 1.7)); }); } }, { y: G + o.bonhomme[1] * u, f: () => la(y, W * o.bonhomme[0], G + o.bonhomme[1] * u, () => { y.scale(o.bonhomme[2], o.bonhomme[2]); y.scale(1 + .012 * Math.sin(horloge * 1.5), 1 - .02 * Math.sin(horloge * 1.5)); OBJETS.bonhomme(y); }) }, ...flash ? [] : [{ y: G + o.feu[1] * u, f: () => la(y, W * o.feu[0], G + o.feu[1] * u, () => feuDeCamp(y)) }]];
    if (toi.la) L.push({ y: toi.y, f: () => { y.fillStyle = '#1b073655'; y.beginPath(); y.ellipse(toi.x, toi.y, toi.b.l * .5, toi.b.l * .12, 0, 0, 7); y.fill(); const { b } = toi; if (!toi.visage) return dessinerToi(y, toi.x, toi.y - (toi.saut || 0), b.l, horloge, b.bouche, b.bras, b.allure, b.pas); b.y = toi.y - Sestosol.demi(b) - (toi.saut || 0); Sestosol.dessinerA(y, b, horloge, 0); la(y, b.x, b.y, () => { y.rotate(b.a - .36 * b.bouche); couronne(y, 0, -.45 * Sestosol.taille(b).h / b.l - .3 * b.bouche, .78); }, b.l / u); } });
    L.sort((a, b) => a.y - b.y).forEach(q => q.f()); y.restore();
    // la nuit leur tombe dessus, pis les feux les éclairent
    if (V.nuit > .01 && !flash) { y.save(); y.globalCompositeOperation = 'source-atop'; y.globalAlpha = .42 * V.nuit; y.fillStyle = '#150a3e'; y.fillRect(0, 0, W, H); if (lueur.a > .01) { y.globalAlpha = lueur.a * .3; y.fillStyle = lueur.c; y.fillRect(0, 0, W, H); } y.restore(); }
    x.drawImage(c, 0, y0, W, H - y0);
  }
  // la Dinde de 2019, à la retraite
  function dinde(y, a, b) { y.save(); y.translate(a, b); y.rotate(.05 * Math.sin(horloge)); ovale(y, 0, 0, .62, .34, '#c9792b', .06); for (const s of [-1, 1]) { y.save(); y.translate(s * .4, -.2); y.rotate(s * .7); boite(y, -.09, -.42, .18, .4, .08, '#c9792b', .05); boite(y, -.07, -.54, .14, .13, .04, CREME, .04); y.restore(); } boite(y, -.3, -.17, .26, .15, .05, NUIT, 0); boite(y, .03, -.17, .26, .15, .05, NUIT, 0); forme(y, () => { y.moveTo(-.1, -.12); y.lineTo(.1, -.12); }, null, .04); forme(y, () => y.arc(0, .04, .12, .3, PI - .3), null, .04); y.restore(); }
  function feuDeCamp(y) { for (let i = 0; i < 7; i++) ovale(y, .62 * Math.cos(i * .9), .16 * Math.sin(i * .9), .17, .12, i % 2 ? '#8f9ea5' : '#a9b9b5', .045); for (const [c, e] of [['#f2501e', 1], ['#f6a329', .7], ['#ffd447', .42]]) forme(y, () => { const s = .07 * Math.sin(horloge * 5.1 + e * 7), h = (.95 + .1 * Math.sin(horloge * 6.3 + e * 3)) * e; y.moveTo(-.36 * e, 0); y.bezierCurveTo(-.46 * e, -.4 * e, -.1 * e + s, -.5 * e, s, -h); y.bezierCurveTo(.12 * e + s, -.5 * e, .46 * e, -.4 * e, .36 * e, 0); y.closePath(); }, c, e === 1 ? .055 : 0); }

  // ── Le ciel ──
  const ETOILES = Array.from({ length: 170 }, (_, i) => [hache(i), hache(i + 500), .5 + hache(i + 900), hache(i + 77) * 6]);
  function ciel() {
    const g = x.createLinearGradient(0, 0, 0, G), n = V.nuit; g.addColorStop(0, coul('#4a3a96', '#0b0524', n)); g.addColorStop(.55, coul('#e5647f', '#1b1048', n)); g.addColorStop(1, coul('#ffbe5c', '#38216e', n)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (n > .05) { x.fillStyle = CREME; for (const [a, b, s, p] of ETOILES) { x.globalAlpha = n * (.42 + .3 * Math.sin(horloge * 1.3 + p)); x.fillRect(a * W, b * G, s * u * .022 + 1, s * u * .022 + 1); } x.globalAlpha = 1; }
    // le soleil a ses lunettes. Quand Pépé dit d'éteindre, y descend
    if (V.soleil < 1) la(x, W * (haut ? .66 : .56), entre(H * (haut ? .3 : .235), G + 2.2 * u, V.soleil), () => { x.fillStyle = '#ffd44744'; x.beginPath(); x.arc(0, 0, 2.1, 0, 7); x.fill(); x.save(); x.rotate(horloge * .08); for (let i = 0; i < 12; i++) { x.rotate(PI / 6); forme(x, () => { x.moveTo(-.16, -1.32); x.lineTo(0, -1.85); x.lineTo(.16, -1.32); x.closePath(); }, '#ffd447', .055); } x.restore(); ovale(x, 0, 0, 1.22, 1.22, '#ffd447', .065); boite(x, -.72, -.4, .62, .4, .12, NUIT, 0); boite(x, .1, -.4, .62, .4, .12, NUIT, 0); forme(x, () => { x.moveTo(-.95, -.32); x.lineTo(.95, -.32); }, null, .07); x.fillStyle = '#ffffffaa'; for (const s of [-.6, .22]) { x.beginPath(); x.moveTo(s, -.12); x.lineTo(s + .16, -.34); x.lineTo(s + .24, -.34); x.lineTo(s + .08, -.12); x.fill(); } forme(x, () => x.arc(0, .16, .42, .25, PI - .25), null, .075); }, haut ? .8 : 1);
    // pis la lune, ben c'est un pogo
    if (V.lune > 0) { const X = W * (haut ? .8 : .945), Y = entre(G + 2 * u, H * (haut ? .13 : .21), V.lune), l = x.createRadialGradient(X, Y, 0, X, Y, 2.3 * u); l.addColorStop(0, '#fff3d650'); l.addColorStop(1, '#fff3d600'); x.fillStyle = l; x.fillRect(X - 2.4 * u, Y - 2.4 * u, 4.8 * u, 4.8 * u); x.save(); x.translate(X, Y); x.scale(u / 62, u / 62); Sestosol.dessinerPogo(x, { x: 0, y: 0, a: .5, mange: .4 }); x.restore(); }
  }
  const lueurs = new Map();
  function pastille(c) { let l = lueurs.get(c); if (!l) { l = new OffscreenCanvas(32, 32); const y = l.getContext('2d'), g = y.createRadialGradient(16, 16, 0, 16, 16, 16), [r, v, b] = typeof c === 'string' ? rvb(c) : c; g.addColorStop(0, `rgb(${[r, v, b].map(n => Math.min(255, n + 36)).join(' ')})`); g.addColorStop(.42, `rgb(${r} ${v} ${b})`); g.addColorStop(.62, `rgb(${r} ${v} ${b} / .34)`); g.addColorStop(1, `rgb(${r} ${v} ${b} / 0)`); y.fillStyle = g; y.fillRect(0, 0, 32, 32); lueurs.set(c, l); } return l; }
  // les lumières de Noël qu'on a jamais enlevées ; la troisième, c'est Jean-Watt, en congé
  function guirlande() {
    const x0 = W * OU().corde, y0 = G - 3.4 * u, x1 = W + u, y1 = G - 3 * u, n = haut ? 6 : 13, P = p => [entre(x0, x1, p), (1 - p) ** 2 * y0 + 2 * p * (1 - p) * (y0 + 1.7 * u) + p * p * y1];
    x.strokeStyle = NUIT; x.lineWidth = .035 * u; x.beginPath(); for (let i = 0; i <= 20; i++) x.lineTo(...P(i / 20)); x.stroke();
    for (let i = 0; i < n; i++) { const [X, Y] = P((i + .6) / n), w = i === 2, c = w ? '#ffe9a0' : FLUOS[i % 6]; if (V.nuit > .05) { x.globalAlpha = V.nuit * .5; x.globalCompositeOperation = 'lighter'; const s = (w ? 1.7 : 1.1) * u; x.drawImage(pastille(c), X - s / 2, Y + .16 * u - s / 2, s, s); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; } la(x, X, Y, () => { boite(x, -.06, -.04, .12, .12, .02, '#4d555b', .035); if (w) { ovale(x, 0, .3, .24, .26, c, .045); oeil(x, -.08, .27, .065); oeil(x, .09, .27, .065); forme(x, () => x.arc(0, .37, .07, .2, PI - .2), null, .03); } else ovale(x, 0, .18, .085, .125, c, .035); }); }
  }
  const watt = () => { const p = 2.6 / (haut ? 6 : 13), y0 = G - 3.4 * u, y1 = G - 3 * u; return [entre(W * OU().corde, W + u, p), (1 - p) ** 2 * y0 + 2 * p * (1 - p) * (y0 + 1.7 * u) + p * p * y1]; };

  // ── Le feu d'artifice : une face, c'est quelques centaines de points de couleur ──
  const nuages = new Map(); let feux = [], etincelles = [], cris = [], lueur = { a: 0, c: '#ffd447' };
  function nuage(cle, l, h, peindre, dedans) {
    let n = nuages.get(cle); if (n) return n;
    const c = new OffscreenCanvas(l, h), y = c.getContext('2d', { willReadFrequently: true }); peindre(y, l, h); const d = y.getImageData(0, 0, l, h).data, G_ = new Map();
    for (let b = 0; b < h; b++) for (let a = 0; a < l; a++) { const i = (b * l + a) * 4, r = d[i], v = d[i + 1], e = d[i + 2], U = (a + .5) / l - .5, Z = (b + .5) / h - .5; if (d[i + 3] < 150 || .3 * r + .59 * v + .11 * e < 62 || dedans && !dedans(U, Z)) continue; const g = [r, v, e].map(p => Math.min(255, Math.round(p / 51) * 51)), n2 = g.join(); if (!G_.has(n2)) G_.set(n2, { c: g, p: [] }); G_.get(n2).p.push(U, Z, hache(a * 31 + b * 17)); }
    n = { ratio: l / h, pas: 1 / h, groupes: [...G_.values()].map(g => ({ c: g.c, p: Float32Array.from(g.p) })) }; n.combien = n.groupes.reduce((s, g) => s + g.p.length / 3, 0); nuages.set(cle, n); Carte.charger(n); return n;
  }
  // Onze mille étincelles en même temps, c'est de l'ouvrage pour la carte graphique. Pas de carte ? On les dessine une par une.
  const Carte = (() => {
    let gl = null, essaye = false, prog, lieux = {}, page = null;
    const COMMENT = [`#version 300 es
      in vec3 p; in vec3 c; uniform vec4 f, t, m; out vec4 v;      // f : où, sa taille ; t : son âge, combien ça tient, l'échelle, le grain ; m : l'écran
      void main() {
        float r = p.z, o = m.w > .5 ? 1. : 1. - pow(1. - min(1., t.x / .6), 3.), k = max(0., t.x - t.y - r * .7), q = max(0., 1. - k / 1.45);
        vec2 P = vec2(f.x + p.x * f.z * o + (r - .5) * k * t.z * .5, f.y + p.y * f.w * o + k * k * t.z * (.7 + r));
        gl_Position = vec4(P.x / m.x * 2. - 1., 1. - P.y / m.y * 2., 0., 1.); gl_PointSize = max(1., t.w * (.35 + .65 * o) * (.45 + .55 * q) * m.z); v = vec4(c, min(1., t.x * 7.) * q);
      }`, `#version 300 es
      precision mediump float; in vec4 v; out vec4 o;
      void main() { float d = length(gl_PointCoord - .5) * 2., a = d < .42 ? 1. : d < .62 ? mix(1., .34, (d - .42) / .2) : max(0., .34 * (1. - (d - .62) / .38)); a *= v.a; o = vec4(min(vec3(1.), v.rgb + .14 * max(0., 1. - d / .42)) * a, a); }`];
    function preparer() {
      if (essaye) return gl; essaye = true;
      try {
        page = new OffscreenCanvas(4, 4); gl = page.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return null;
        prog = gl.createProgram(); COMMENT.forEach((s, i) => { const o = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); }); gl.bindAttribLocation(prog, 0, 'p'); gl.bindAttribLocation(prog, 1, 'c'); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
        for (const n of ['f', 't', 'm']) lieux[n] = gl.getUniformLocation(prog, n); page.addEventListener('webglcontextlost', () => { gl = null; });
      } catch (e) { console.warn('Dehors, sans carte graphique :', e.message); gl = null; }
      return gl;
    }
    function charger(n) {
      if (!preparer()) return; const D = new Float32Array(n.combien * 6); let i = 0; for (const g of n.groupes) for (let k = 0; k < g.p.length; k += 3) { D.set([g.p[k], g.p[k + 1], g.p[k + 2], g.c[0] / 255, g.c[1] / 255, g.c[2] / 255], i); i += 6; }
      n.vao = gl.createVertexArray(); n.boite = gl.createBuffer(); gl.bindVertexArray(n.vao); gl.bindBuffer(gl.ARRAY_BUFFER, n.boite); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); for (const [k, d] of [[0, 0], [1, 12]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, d); } gl.bindVertexArray(null);
    }
    // vrai si la carte s'en est occupée
    function dessiner(L) {
      if (!L.length) return true; if (!preparer() || L.some(f => !f.n.vao)) return false; const l = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)); if (page.width !== l || page.height !== h) { page.width = l; page.height = h; }
      gl.viewport(0, 0, l, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform4f(lieux.m, W, H, k, mouvementReduit ? 1 : 0);
      for (const f of L) { gl.uniform4f(lieux.f, f.X, f.Y, f.h * f.n.ratio, f.h); gl.uniform4f(lieux.t, horloge - f.t0, f.tient, u, f.h * f.n.pas * 1.62); gl.bindVertexArray(f.n.vao); gl.drawArrays(gl.POINTS, 0, f.n.combien); }
      gl.bindVertexArray(null); x.globalAlpha = 1; x.drawImage(page, 0, 0, W, H); return true;
    }
    const jeter = n => { if (gl && n.vao) { gl.deleteVertexArray(n.vao); gl.deleteBuffer(n.boite); } };
    return { charger, dessiner, jeter, get marche() { return !!gl; } };
  })();
  const petites = new Map();
  async function rapetisser() { const h = haut || W < 1000 ? 30 : 44; for (const [i, te] of Sestosol.tetes.entries()) if (!petites.has(i + '/' + h)) try { petites.set(i + '/' + h, await createImageBitmap(te.encree, { resizeWidth: Math.round(h * te.l / te.h), resizeHeight: h, resizeQuality: 'high' })); } catch {} }
  const face = i => { const te = Sestosol.tetes[i], h = haut || W < 1000 ? 30 : 44; return nuage('f' + i + h, Math.round(h * te.l / te.h), h, (y, l, h2) => { y.imageSmoothingQuality = 'high'; y.drawImage(petites.get(i + '/' + h) ?? te.encree, 0, 0, l, h2); }, (a, b) => (a / .425) ** 2 + (b / .43) ** 2 < 1); };
  const phrase = (t, l = haut ? 74 : 150) => nuage('t' + t + l, l, 20 * t.split('\n').length, (y, L) => { y.textAlign = 'center'; y.textBaseline = 'middle'; t.split('\n').forEach((s, i, tous) => { let f = 21; do y.font = `400 ${f}px "Titan One"`; while (y.measureText(s).width > L - 2 && --f > 8); y.fillStyle = i % 2 ? '#ff8fb0' : '#ffd447'; y.fillText(s, L / 2, 20 * i + 11); }); });
  const vignettes = new Map(); function vignette(e) { let c = vignettes.get(e); if (!c) { const t = Math.ceil(.95 * u * k); c = new OffscreenCanvas(t, t); const y = c.getContext('2d'); y.font = `${t * .72}px sans-serif`; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText(e, t / 2, t * .54); vignettes.set(e, c); } return c; }
  // tient : combien de temps la face reste accrochée au ciel
  function eclater(n, X, Y, h, { tient = 1.15, i = null, nom = null } = {}) {
    X = borner(X, h * n.ratio / 2 + .15 * u, W - h * n.ratio / 2 - .15 * u);      // ça dépasse pas du ciel
    feux.push({ n, X, Y, h, t0: horloge, tient, nom }); lueur = { a: 1, c: hasard(FLUOS) }; son('Pétard', { vite: rnd(.8, 1.15), fort: rnd(.55, .9) }); for (let j = 0; j < 26; j++) { const a = j / 26 * 2 * PI, v = h * rnd(.9, 1.5); etincelles.push({ x: X, y: Y, vx: v * Math.cos(a), vy: v * Math.sin(a), t: 0, vie: rnd(.5, .9), l: pastille(hasard(FLUOS)), s: .16 * u }); }
    for (const p of monde) if (Math.random() < .5) p.joie = Math.max(p.joie, .7);
    if (i !== null) { const p = quiEst(i); if (p && !p.dit) { p.joie = 1.4; crier(p, hasard(["C'est moi, ça !", 'Ma face !', 'Heille ! Moi !', 'J\'explose ben.', 'Encore moi !', 'R\'garde, m\'man !', 'Ça me ressemble pas.', 'Ouch.', 'Chus en feu !'])); } else if (Math.random() < .4) crier(hasard(monde), hasard(['Oooooh.', 'Aaaaah.', 'Wow.', 'Tabarouette.', 'Beau.'])); }
  }
  const crier = (p, t) => { if (p.crie > horloge) return; p.crie = horloge + 1.7; cris.push({ p, t, t0: horloge }); };
  function fusee(emoji, X, Y, monte, arrive) { feux.push({ emoji, X, Y, x0: X + rnd(-1.6, 1.6) * u, t0: horloge, monte, arrive }); son('Fusée', { fort: .3, vite: rnd(.85, 1.2) }); }
  // la patate : elle part, elle tousse, elle r'tombe
  function patate(e, nom) { const p = hasard(monde); fusee(e, p.x, H * .24, 1.2, () => { son('Prout', { vite: 1.4, fort: .7 }); feux.push({ emoji: e, chute: p, X: p.x, Y: H * .24, h: .9 * u, t0: horloge, tient: 1.4, nom: [nom, 'Celle-là venait du dépanneur'] }); }); }
  const dessin = { bobette: () => nuage('bobette', 52, 35, (y, l) => { y.translate(l / 2, 2); y.scale(l, l); LINGE[0](y); }), pogo: () => nuage('pogo', 34, 76, (y, l, h) => { y.translate(l / 2, h * .56); Sestosol.dessinerPogo(y, { x: 0, y: 0, a: 0, mange: 0 }); }), couronne: () => nuage('couronne', 50, 34, (y, l, h) => { y.translate(l / 2, h * .87); y.scale(l / 1.32, l / 1.32); couronne(y, 0, 0, 1); }) };
  // le nom de la sestrophée, en dessous de la face
  function peindreNoms() {
    x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = NUIT;
    for (const f of feux) { if (!f.nom) continue; const a = horloge - f.t0, v = Math.min(1, a * 5, (f.tient + (haut ? .5 : 1) - a) * (haut ? 3 : 1.6)); if (v <= 0) continue; let t = haut ? W * .05 : .37 * u, Y = f.Y + f.h * .46 + t * 1.2; x.globalAlpha = v;
      for (const [i, s] of f.nom.entries()) { if (i && haut) break; x.font = i ? `700 ${t * .66}px Nunito, sans-serif` : `400 ${t}px "Titan One", sans-serif`; const l = x.measureText(s).width / 2 + t * .4; x.lineWidth = t * (i ? .24 : .3); const X = borner(f.X, l, W - l); x.strokeText(s, X, Y + i * t * .95); x.fillStyle = i ? CREME : '#ffd447'; x.fillText(s, X, Y + i * t * .95); } }
    x.globalAlpha = 1;
  }
  function peindreFeux(dt) {
    lueur.a = Math.max(0, lueur.a - dt * 1.1); x.save(); x.globalCompositeOperation = 'lighter'; const eclats = [];
    for (const f of feux) { const a = horloge - f.t0;
      if (f.chute) { const Y = f.Y + 3.4 * u * a * a, sol = f.chute.y + leve() - 1.75 * u; if (Y > sol) { f.chute.joie = 1; crier(f.chute, 'Ouch.'); son('Boing'); f.fini = true; } else { x.save(); x.globalCompositeOperation = 'source-over'; x.translate(f.X, Y); x.rotate(a * 5); x.drawImage(vignette(f.emoji), -.42 * u, -.42 * u, .84 * u, .84 * u); x.restore(); } continue; }
      if (f.emoji) { const p = Math.min(1, a / f.monte), e = 1 - (1 - p) ** 2.2, X = entre(f.x0, f.X, e) + Math.sin(p * 9) * .12 * u * (1 - p), Y = entre(G + leve(), f.Y, e); if (p < 1) { if (Math.random() < dt * 60) etincelles.push({ x: X, y: Y + .3 * u, vx: rnd(-.5, .5) * u, vy: rnd(.4, 1.4) * u, t: 0, vie: .55, l: pastille(hasard(['#ffd447', '#f6a329', '#ff8fb0'])), s: .15 * u }); x.globalCompositeOperation = 'source-over'; x.drawImage(vignette(f.emoji), X - .42 * u, Y - .42 * u, .84 * u, .84 * u); x.globalCompositeOperation = 'lighter'; } else { f.fini = true; f.arrive(); } continue; }
      if (a > f.tient + 2.3) f.fini = true; else eclats.push(f);
    }
    feux = feux.filter(f => !f.fini);
    if (!Carte.dessiner(eclats)) for (const f of eclats) {
      const a = horloge - f.t0, o = mouvementReduit ? 1 : 1 - (1 - Math.min(1, a / .6)) ** 3, l = f.h * f.n.ratio, s0 = f.h * f.n.pas * 1.62;
      for (const g of f.n.groupes) for (let i = 0, P = g.p, grain = pastille(g.c); i < P.length; i += 3) { const r = P[i + 2], c = Math.max(0, a - f.tient - r * .7), v = 1 - c / 1.45; if (v <= 0) continue; const s = s0 * (.35 + .65 * o) * (.45 + .55 * v), X = f.X + P[i] * l * o + (r - .5) * c * u * .5, Y = f.Y + P[i + 1] * f.h * o + c * c * u * (.7 + r); x.globalAlpha = Math.min(1, a * 7) * v; x.drawImage(grain, X - s / 2, Y - s / 2, s, s); }
    }
    for (const e of etincelles) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= 1 - dt * 1.6; e.vy = e.vy * (1 - dt * 1.6) + 1.2 * u * dt; const v = 1 - e.t / e.vie; if (v <= 0) continue; x.globalAlpha = v; x.drawImage(e.l, e.x - e.s / 2, e.y - e.s / 2, e.s, e.s); }
    etincelles = etincelles.filter(e => e.t < e.vie); x.restore();
  }
  function peindreCris() { x.textAlign = 'center'; x.lineJoin = 'round'; for (const c of cris) { const a = horloge - c.t0, v = Math.min(1, a * 6, (1.7 - a) * 3); if (v <= 0) continue; const t = .34 * u; x.globalAlpha = v; x.font = `400 ${t}px "Titan One"`; x.lineWidth = t * .3; x.strokeStyle = NUIT; const X = borner(c.p.x, u * 1.2, W - u * 1.2), Y = c.p.y - (haut ? 1.75 : 2) * u - a * .2 * u; x.strokeText(c.t, X, Y); x.fillStyle = CREME; x.fillText(c.t, X, Y); } x.globalAlpha = 1; cris = cris.filter(c => horloge - c.t0 < 1.7); }

  function peindreCour(dt) {
    if (!decor?.pres || !decor.loin) decorer(); const d = leve();
    ciel(); x.save(); x.translate(0, d); poser(decor.loin); x.restore(); peindreFeux(dt); x.save(); x.translate(0, d); poser(decor.pres);
    if (V.nuit > .02 && lueur.a > .01) { const g = x.createLinearGradient(0, G - 1.9 * u, 0, G + u); g.addColorStop(0, lueur.c + '00'); g.addColorStop(1, lueur.c); x.globalAlpha = lueur.a * .1 * V.nuit; x.fillStyle = g; x.fillRect(0, G - 1.9 * u, W, H); x.globalAlpha = 1; }
    const o = OU(); for (let i = 0; i < 4; i++) { const p = (horloge * .22 + i / 4) % 1; x.globalAlpha = .3 * (1 - p); ovale(x, W * o.bbq[0] + Math.sin(horloge * .8 + i * 2) * .25 * u * p, G + (o.bbq[1] - 1.5 - 2.4 * p) * u, (.2 + .5 * p) * u, (.16 + .4 * p) * u, '#d9e2e6', 0); } x.globalAlpha = 1;
    guirlande(); pasMonde(dt); dessinerMonde(Math.max(0, G - 1.6 * u));
    if (V.nuit > .02 && !flash) { const X = W * o.feu[0], Y = G + (o.feu[1] - .35) * u, R = (2.6 + .14 * Math.sin(horloge * 4)) * u, l = x.createRadialGradient(X, Y, 0, X, Y, R); l.addColorStop(0, '#ffb24a66'); l.addColorStop(1, '#ffb24a00'); x.globalAlpha = V.nuit; x.globalCompositeOperation = 'lighter'; x.fillStyle = l; x.fillRect(X - R, Y - R, 2 * R, 2 * R); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
    peindreCris(); x.restore(); peindreNoms();
  }

  // ── La porte, bâtie avec tes trophées ──
  let briques = [], debutPorte = 0;
  const cadre = () => { const l = (haut ? 2.3 : 2.5) * u, h = (haut ? 4.3 : 4.7) * u; return { l, h, X: W / 2, Y: H * .5 - .15 * u }; };
  // le tour du cadre, de 0 (en bas à gauche) à 1 (en bas à droite)
  function tour(p) { const { l, h, X, Y } = cadre(), r = l / 2 + .36 * u, d = h - l / 2, arc = PI * r, s = p * (2 * d + arc); if (s < d) return [X - r, Y + h / 2 - s]; if (s < d + arc) { const a = PI + (s - d) / r; return [X + r * Math.cos(a), Y - h / 2 + l / 2 + r * Math.sin(a)]; } return [X + r, Y - h / 2 + l / 2 + (s - d - arc)]; }
  const arche = (y, l, h) => { y.moveTo(-l / 2, h / 2); y.lineTo(-l / 2, -h / 2 + l / 2); y.arc(0, -h / 2 + l / 2, l / 2, PI, 0); y.lineTo(l / 2, h / 2); y.closePath(); };
  function peindrePorte(dt) {
    x.clearRect(0, 0, W, H); x.globalAlpha = V.voile; x.fillStyle = '#0d0420'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    const { l, h, X, Y } = cadre(), z = entre(1, Math.max(W / l, H / (h * .8)) * 1.25, V.passe ** 2.2), t = horloge - debutPorte;
    if (V.ouvre > 0) { x.save(); x.beginPath(); x.save(); x.translate(X, Y); x.scale(z, z); arche(x, l, h); x.restore(); x.clip(); peindreCour(dt); x.restore(); }
    x.save(); x.translate(X, Y); x.scale(z, z); x.translate(-X, -Y); x.globalAlpha = borner(1.4 - V.passe * 1.6, 0, 1);
    if (V.porte > 0) {
      x.globalAlpha *= V.porte; const g = x.createRadialGradient(X, Y, l * .4, X, Y, h * 1.1); g.addColorStop(0, `rgb(255 190 92 / ${.16 + .34 * V.ouvre})`); g.addColorStop(1, 'rgb(255 190 92 / 0)'); x.fillStyle = g; x.fillRect(X - h * 1.2, Y - h * 1.2, h * 2.4, h * 2.4);
      const o = Math.cos(V.ouvre * 1.42), b = .16 * V.ouvre * h * .5; x.save(); x.translate(X, Y); x.lineJoin = 'round';
      x.save(); x.beginPath(); arche(x, l, h); x.clip(); x.beginPath(); x.moveTo(-l / 2, -h / 2 - 9); x.lineTo(-l / 2 + l * o, -h / 2 - 9 - b); x.lineTo(-l / 2 + l * o, h / 2 + b); x.lineTo(-l / 2, h / 2 + 9); x.closePath(); x.fillStyle = V.ouvre > .02 ? '#8f2f28' : '#c93c32'; x.fill();
      if (o > .04) { x.translate(-l / 2, 0); x.scale(o, 1); x.strokeStyle = NUIT; x.lineWidth = .055 * u; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(l * i / 5, -h / 2); x.lineTo(l * i / 5, h / 2); x.stroke(); } boite(x, l * .28, -h * .3, l * .44, l * .5, .16 * u, '#ffbe5c', .07 * u); x.beginPath(); x.moveTo(l * .5, -h * .3); x.lineTo(l * .5, -h * .3 + l * .5); x.moveTo(l * .28, -h * .3 + l * .25); x.lineTo(l * .72, -h * .3 + l * .25); x.stroke(); ovale(x, l * .86, h * .06, .13 * u, .13 * u, '#ffd447', .05 * u); } x.restore();
      forme(x, () => arche(x, l, h), null, .1 * u); boite(x, -l * .62, h / 2 - .02 * u, l * 1.24, .3 * u, .06 * u, '#7a5a3a', .06 * u); mots(x, 'ESSUIE TES PIEDS', 0, h / 2 + .135 * u, .17 * u, CREME); x.restore();
      const s = .52 * u; x.save(); x.translate(X, Y - h / 2 - .98 * u); x.rotate(-.03); boite(x, -2.05 * s, -.62 * s, 4.1 * s, 1.24 * s, .2 * s, '#1f7a4a', .12 * s); mots(x, 'DEHORS', 0, .04 * s, .92 * s, CREME); x.restore();
    }
    for (const [i, b] of briques.entries()) {
      const n = briques.length, a = t - .2 - i * .045, pose = t - 4.1 - i * .05, [bx, by] = tour((i + .5) / n); if (a < 0) continue;
      const R = entre(Math.hypot(W, H) * .62, Math.min(W * .44, H * .4), doux(a / 1.5)), w = i / n * 2 * PI + a * .75, ox = X + R * Math.cos(w), oy = Y + R * Math.sin(w) * .86, p = doux(pose / .55); if (p >= 1 && !b.pose) { b.pose = true; if (i % 2 === 0) son('Tinte', { fort: .35, vite: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3][Math.floor(i / 2) % 5] * (i < n / 3 ? .5 : i < 2 * n / 3 ? .75 : 1) }); }
      const T = (p >= 1 ? .62 : .84) * u, bond = p >= 1 ? Math.max(0, 1 - (pose - .55) * 4) * .25 : 0; x.drawImage(vignette(b.e), entre(ox, bx, p) - T / 2 * (1 + bond), entre(oy, by, p) - T / 2 * (1 + bond), T * (1 + bond), T * (1 + bond));
    }
    x.restore();
  }

  // ── La photo ──
  let photo = null;
  function photographier() {
    const avantX = x, s = { W, H, k }, P = monde.map(p => [p.x, p.y, p.joie]), l = 1400, h = 1000, c = new OffscreenCanvas(1500, 1290), y = c.getContext('2d'), F = feux; const garde = [decor, couche], leve0 = V.leve;
    y.fillStyle = '#fffaf0'; y.fillRect(0, 0, 1500, 1290);
    tailler(l, h, 1, 1.5, .6); flash = true; V.leve = 0; placer(true, true); for (const p of [...monde, toi]) { p.joie = 0; p.b.bras = p.i % 3 ? .1 : 1; } feux = [.4, .64, .88].map((a, i) => ({ n: face((toi.b.tete + 3 + i * 5) % Sestosol.tetes.length), X: l * a, Y: h * (i === 1 ? .175 : .2), h: h * .31, t0: horloge - .9, tient: 9 })); const b = V.bobine; V.bobine = 0;      // la bouche fermée, sont ben plus beaux
    const cv = new OffscreenCanvas(l, h); x = cv.getContext('2d'); peindreCour(0); V.bobine = b; x = avantX; y.drawImage(cv, 50, 50);
    y.strokeStyle = '#1b073622'; y.lineWidth = 3; y.strokeRect(50, 50, l, h); y.fillStyle = NUIT; y.textAlign = 'center'; y.font = '700 104px Caveat'; y.fillText('Toute la gang, pis toi', 750, 1160); y.font = '700 58px Caveat'; y.fillStyle = '#7a5a8a'; y.fillText(`Dehors, le ${dateLongue(new Date())}`, 750, 1240);
    feux = F; flash = false; V.leve = leve0; tailler(s.W, s.H, s.k); [decor, couche] = garde; monde.forEach((p, i) => { [p.x, p.y, p.joie] = P[i]; }); placer(true, true); photo = c;
  }
  function peindrePhoto() {
    if (!photo || V.photo <= 0) return;
    const p = doux(V.photo), h = Math.min(H * (haut ? .5 : .63), (W - 24) * .94 * 1290 / 1500), l = h * 1500 / 1290, X = W / 2, Y = entre(H + h, H * (haut ? .37 : .355), p); x.save(); x.fillStyle = `rgb(27 7 54 / ${.5 * p})`; x.fillRect(0, 0, W, H); x.translate(X, Y); x.rotate(entre(.3, -.035, p)); x.shadowColor = '#0008'; x.shadowBlur = .5 * u; x.shadowOffsetY = .14 * u; x.fillStyle = '#fffaf0'; x.fillRect(-l / 2, -h / 2, l, h); x.shadowColor = 'transparent'; x.drawImage(photo, -l / 2, -h / 2, l, h);
    x.globalAlpha = 1 - doux((horloge - photo.t0 - .8) / 3.2); x.fillStyle = '#22333f'; x.fillRect(-l / 2 + l * 50 / 1500, -h / 2 + h * 50 / 1290, l * 1400 / 1500, h * 1000 / 1290); x.restore();
  }

  // ── L'histoire ──
  let acte = 'porte', parle = null, gratuit = false, decompte = '', titreT = -9;
  function dire(ou, texte) { parle = texte ? { ou } : null; bulle.hidden = !texte; bulle.textContent = texte || ''; if (texte && ou.b) { ou.fin = horloge + Math.min(2.4, texte.length * .055); Sestosol.voix?.('dit' + (/\?$/.test(texte) ? '?' : /!$/.test(texte) ? '!' : '.'), ou.b.timbre, .5, .4); } }
  async function replique(ou, texte, s = 1.15 + texte.length * .052) { dire(ou, texte); await attendre(s, true); dire(null, ''); await attendre(.16); }
  const boutons = (...L) => { dlg.classList.toggle('au-choix', L.length > 2); pitons.replaceChildren(...L.map(([t, f, pale]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (pale ? ' pale' : ' enorme'); b.textContent = t; b.onclick = f; return b; })); pitons.firstChild?.focus({ preventScroll: true }); };
  // en arrière, y'a pus personne qui regarde : la page se repose, pis la carte graphique avec
  function cacherLaPage(v) { racine.classList.toggle('dehors', v); Fond.fige = v; v ? Fond.arreter() : Fond.partir(); }
  const lePerso = n => quiEst(n) ?? monde[n % monde.length];
  const ACTES = ['porte', 'cour', 'feux', 'bouquet', 'photo'];
  async function histoire() {
    const E = Object.values(TROPHEES), N = E.length, des = ACTES.indexOf(acte);      // d'où on part
    if (des < 1) {
      await glisser('voile', 1, 1.3); cacherLaPage(true); await attendre(.9); dit.textContent = `${N} sur ${N}.`; await attendre(1.9, true); dit.textContent = "Y'a pus rien à trouver icitte."; await attendre(Math.max(.2, 4.6 + N * .05 - (horloge - debutPorte)), false);
      dit.textContent = ''; son('Couvercle', { fort: .5 }); glisser('porte', 1, .9); await attendre(.7); dit.textContent = 'Fait que... sors donc dehors.';
      await new Promise((ok, non) => { attentes.push({ fin: Infinity, ok, non }); boutons(['Ouvrir la porte', ok]); }); boutons(); dit.textContent = '';
      son('Grince', { fort: .8 }); ambiance('Feu de camp', .5); await glisser('ouvre', 1, 1.5); await glisser('passe', 1, 1.9); acte = 'cour';
    }
    cacherLaPage(true); briques = []; acte = 'cour'; V.voile = 1; if (des < 2) await accueil(); else { toi.la = true; placer(true); V.soleil = V.nuit = V.lune = V.leve = 1; ambiance('Grillons', .55); }
    if (des < 3) await spectacle(E); if (des < 4) await bouquet(); await portrait();
  }
  async function accueil() {
    joie(3.4); son('Ovation', { fort: .75, patient: true });
    await replique(lePerso(3), "AH BEN ! R'gardez qui c'est qui sort enfin dehors !", 3.1); await replique(lePerso(1), "T'as toute trouvé ? TOUTE toute ?"); await replique(lePerso(7), "J'avais caché ça comme du monde, pourtant."); await replique({ de: () => [W * OU().bonhomme[0], G + (OU().bonhomme[1] - (haut ? 1.6 : 1.7)) * u] }, 'LA... PORTE.', 1.7);
    await replique({ de: watt }, "Moi ? En congé. La lumière du frigo, qu'a s'arrange."); toi.la = true; toi.x = W / 2; toi.y = H + 1.8 * u; placer(false); dire(lePerso(4), "Viens, on t'a gardé une place."); await attendre(2.3, true); dire(null, ''); joie(1); await attendre(.7);
    await replique(lePerso(3), 'Bon. Envoye, éteignez le soleil.'); ambiance('Grillons', .55); dire({ de: () => [W * (haut ? .66 : .56), H * .3 - 1.4 * u + V.soleil * (G - H * .3)] }, 'Ben là. Correct.'); glisser('soleil', 1, 3.2); glisser('nuit', 1, 3.8); await attendre(1.6); dire(null, ''); await attendre(1.4); glisser('lune', 1, 5);
  }
  // une fusée par trophée, sur le temps
  async function spectacle(E) {
    if (sonOuvert) { Toune.partition(null); Toune.partir({ bourdon: .4, rythme: 1, basse: 1, sitar: .8, choeur: .9, betises: .5, voix: .8 }); Toune.cloisonner(1, 1, .4); } titreT = horloge; glisser('leve', 1, 3); await attendre(3.1, true);
    const F = melanger([...Sestosol.tetes.keys()]), XS = haut ? [.3, .7, .5, .25, .75] : [.5, .2, .76, .36, .64, .1, .87], YS = haut ? [.13, .345] : [.25, .2, .31, .23], N = E.length; let n = Math.ceil(tb) + 1;
    for (const [i, [e, nom, desc]] of E.entries()) {
      const fin = i === N - 1; await auTemps(fin ? n + 2 : n); n += i < 5 ? 2 : 1; const L = [nom, desc]; if (i === 11) { patate(e, nom); continue; }
      const j = fin ? toi.b.tete : F[i % F.length], X = fin ? W / 2 : W * XS[i % XS.length] + rnd(-.3, .3) * u, h = haut ? Math.min(H * (fin ? .3 : .17), W * .62) : H * (fin ? .44 : .3 + .08 * hache(i)), Y = fin ? H * (haut ? .27 : .31) : Math.max(h * .5, H * YS[i % YS.length] + (haut ? 0 : rnd(-.2, .2) * u));
      fusee(e, X, Y, 1.3, () => {
        if (i === 19) { eclater(phrase('PROUT', 62), X, Y, h * .62, { nom: L }); son('Prout', { fort: 1 }); } else if (i === 29) eclater(dessin.bobette(), X, Y, h * .8, { nom: L }); else if (i === 38) eclater(dessin.pogo(), X, Y, h, { nom: L }); else eclater(face(j), X, Y, h, { i: fin ? null : j, nom: L, tient: fin ? 2.6 : 1.15 });
        if (fin) { eclater(dessin.couronne(), X, Y - h * .55, h * .3, { tient: 2.6 }); joie(2); }      // la dernière, c'est ta face à toi
      });
    }
    await attendre(5.6); Toune.cloisonner(.12, .5, .2); dit.textContent = "...C'est-tu fini ?"; await attendre(2.3, true); dit.textContent = ''; Toune.cloisonner(1, 1, .05);
  }
  async function portrait() {
    dire(lePerso(12), 'BOUGEZ PAS ! La photo !'); placer(false, true); glisser('leve', 0, 2.2); await attendre(2.7); dire(null, '');
    for (const c of ['3', '2', '1']) { decompte = c; son('Tinte', { fort: .6 }); await attendre(.8); } decompte = 'DITES « SESTO » !'; glisser('bobine', 1, .3); joie(.4); await attendre(1);
    decompte = ''; await glisser('eclair', 1, .16); photographier(); photo.t0 = horloge; glisser('eclair', 0, 1.1); glisser('photo', 1, 1.7); son('Ovation', { fort: .5, patient: true }); await attendre(2.6); V.bobine = 0; placer(false);
    memoire.ecrire('sestoDehors', true); sacrer(); const MOTTO = "T'es juste un sesto. Le Suprême, mais un sesto pareil. Pis c'est correct !"; dit.textContent = MOTTO;
    const menu = () => boutons(['Garder la photo', garderPhoto], ['Encore des feux', () => { gratuit = true; boutons(['Revoir la photo', () => { gratuit = false; glisser('photo', 1, .8); glisser('leve', 0, 1); dit.textContent = MOTTO; menu(); }, true]); dit.textContent = 'Clique dans le ciel.'; glisser('photo', 0, .8); glisser('leve', 1, 1.4); dlg.focus(); }, true], ['Rentrer en dedans', fermer, true]); menu();
  }
  async function bouquet() {
    const L = melanger([...Sestosol.tetes.keys()]), n = L.length, col = haut ? 5 : Math.ceil(n / 2); son('Bouquet', { fort: 1, patient: true });
    for (const [i, j] of L.entries()) { const r = Math.floor(i / col), dans = Math.min(col, n - r * col), X = W * (i % col + .5) / dans, h = haut ? H * .108 : Math.min(H * .26, W / col * 1.15); eclater(face(j), X, haut ? H * (.08 + .125 * r) : H * (.155 + .275 * r), h, { tient: 5.2 - i * .16 }); await attendre(.16); }
    await attendre(.5); for (const f of feux) if (!f.emoji) f.tient = Math.min(f.tient, horloge - f.t0 + 1.1); await attendre(1.5); joie(3); const l = Math.min(W * .9, H * 1.75), p = phrase(haut ? 'SESTO\nSUPRÊME' : 'SESTO SUPRÊME'); eclater(p, W / 2, H * (haut ? .26 : .31), l / p.ratio, { tient: 3.2 }); son('Ovation', { fort: .9, patient: true }); await attendre(4.6);
  }
  function garderPhoto() { photo.convertToBlob({ type: 'image/png' }).then(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'toute-la-gang.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); dit.textContent = 'Mets-la sur ton frigo. Le vrai.'; }).catch(() => { dit.textContent = 'La photo marche juste sur le vrai site.'; }); }
  const sacrer = () => racine.classList.toggle('supreme', !!memoire.lire('sestoDehors', false));

  // ── La boucle ──
  const triche = { V, vite: 1, passer() { pese = true; } };      // pour les tests
  function image(t) {
    boucle = requestAnimationFrame(image); const dt = borner((t - avant) / 1000, 0, .05) * triche.vite; avant = Math.max(avant, t); horloge += dt;
    const joue = Toune.battement, e = joue === null ? 0 : ((joue - tb + 2) % 4 + 4) % 4 - 2; tb += dt * (1 / .652 + borner(e * 1.5, -.5, .5)); sonner(); glisserTout();
    x.setTransform(k, 0, 0, k, 0, 0); if (acte === 'porte') peindrePorte(dt); else peindreCour(dt);
    const a = horloge - titreT; if (a > 0 && a < 3.4) { const v = Math.min(1, a * 3, (3.4 - a) * 2), t1 = Math.min(u * 1.25, W / 9.5); x.globalAlpha = v; x.textAlign = 'center'; x.lineJoin = 'round'; for (const [s, Y, c, g] of [['Le feu d\'artifice', H * .27, CREME, .62], ['du Sesto Suprême', H * .27 + t1 * 1.02, '#ffd447', 1]]) { x.font = `400 ${t1 * g * .8}px Oi, "Titan One"`; x.lineWidth = t1 * g * .24; x.strokeStyle = NUIT; x.strokeText(s, W / 2, Y); x.fillStyle = c; x.fillText(s, W / 2, Y); } x.globalAlpha = 1; }
    if (decompte) { const c = decompte.length < 3 ? 3 * u : Math.min(1.1 * u, W / 10); x.textAlign = 'center'; x.lineJoin = 'round'; x.font = `400 ${c}px "Titan One"`; x.lineWidth = c * .2; x.strokeStyle = NUIT; x.strokeText(decompte, W / 2, H * .36); x.fillStyle = '#ffd447'; x.fillText(decompte, W / 2, H * .36); }
    if (V.eclair > 0) { x.fillStyle = `rgb(255 250 240 / ${.85 * V.eclair})`; x.fillRect(0, 0, W, H); } peindrePhoto();
    if (parle) { const o = parle.ou, [X, Y0] = o.de ? o.de() : [o.x, o.y - o.b.l * 1.78 - (o.saut || 0)], Y = Y0 + leve(), l = bulle.offsetWidth / 2 + 10, cx = borner(X, l, W - l); bulle.style.translate = `calc(${cx}px - 50%) calc(${Math.max(bulle.offsetHeight + 12, Y)}px - 100%)`; bulle.style.setProperty('--bec', `${borner(X - cx, -l + 40, l - 40)}px`); }
  }
  function redim() { tailler(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (innerWidth * innerHeight)))); toile.width = Math.round(W * k); toile.height = Math.round(H * k); vignettes.clear(); placer(true, V.photo > 0); }
  const sons = {}; function ambiance(nom, v) { if (!sonOuvert && v) return; const s = sons[nom]; if (s) return s.volume?.(v); if (!v) return; sons[nom] = {}; reveiller(); Bruits.boucle(nom).then(b => { sons[nom] = b; b.volume(dlg.open ? v : 0); }, () => { delete sons[nom]; }); }

  // ── Ouvrir, fermer ──
  // le gros ouvrage se fait un petit peu à la fois, en arrière de la porte
  async function preparerTout(moi) {
    await rapetisser(); const L = [...Sestosol.tetes.map((_, i) => () => face(i)), ...Object.values(dessin), () => phrase('PROUT', 62), () => phrase(haut ? 'SESTO\nSUPRÊME' : 'SESTO SUPRÊME')];
    for (const f of L) { await new Promise(ok => setTimeout(ok, 70)); if (moi !== tour1 || !dlg.open) return; f(); }
  }
  let avaitToune = false, tour1 = 0, dernierFeu = 0;
  async function ouvrir(depart = 'porte') {
    if (dlg.open) return; await Sestosol.preparer(); if (dlg.open) return; if (!Sestosol.tetes.length) return ouvrirDiplome('Sesto Suprême');
    document.fonts.load('700 90px Caveat').catch(() => {}); document.fonts.load('60px Oi').catch(() => {});
    menage(); aRanger = true; const moi = ++tour1; acte = depart; horloge = 0; tb = 0; attentes = []; feux = []; etincelles = []; cris = []; photo = null; gratuit = false; decompte = ''; titreT = -9; parle = null; bulle.hidden = true; glisses.clear(); for (const n in V) V[n] = 0; lueur.a = 0; dit.textContent = ''; pitons.replaceChildren();
    briques = melanger(Object.values(TROPHEES).map(([e]) => ({ e }))); debutPorte = 0; avaitToune = Toune.joue(); if (avaitToune) Toune.cloisonner(0, 0, .5); Bruits.prechaufferDehors();
    dlg.showModal(); dlg.focus({ preventScroll: true }); inviter(); redim(); decorer(); x.globalAlpha = .004; for (const p of Object.values(decor)) for (const c of [p.jour, p.nuit]) x.drawImage(c, 0, 0, W, p.h); x.globalAlpha = 1;      // bâti d'avance, pendant que rien bouge
    avant = performance.now(); cancelAnimationFrame(boucle); boucle = requestAnimationFrame(image);
    preparerTout(moi);
    histoire().catch(e => { if (e !== 'fini') { console.error('Dehors :', e); if (moi === tour1) fermer(); } });
  }
  function fermer() { if (dlg.open) dlg.close(); }
  // le navigateur annonce la fermeture en retard : si on est déjà ressorti entre-temps, on touche à rien
  let aRanger = false;
  dlg.addEventListener('close', () => { if (!dlg.open) menage(); });
  function menage() {
    if (!aRanger) return; aRanger = false;
    cacherLaPage(false); cancelAnimationFrame(boucle); boucle = 0; const A = attentes; attentes = []; A.forEach(a => a.non('fini')); for (const n in sons) ambiance(n, 0); const vue = !!photo; decor = couche = photo = null; nuages.forEach(Carte.jeter); nuages.clear(); vignettes.clear(); if (avaitToune) { Toune.partir(); Toune.cloisonner(1, 1, .3); } else { Toune.arreter(); setTimeout(() => { if (!Toune.joue()) Toune.cloisonner(1, 1, .05); }, 900); }
    if (gagnes.size === Object.keys(TROPHEES).length) memoire.ecrire('sestoDehors', true); sacrer();
    if ((vue || memoire.lire('sestoDehors', false)) && !memoire.lire('sestoDiplomeSupreme', false)) { memoire.ecrire('sestoDiplomeSupreme', true); ouvrirDiplome('Sesto Suprême'); } majTrophees();
  }
  q('.dh-rentrer').addEventListener('click', fermer);
  const peser = e => { if (e.target.closest?.('button')) return; pese = true; if (acte === 'porte') return pitons.querySelector('.btn')?.click(); if (acte !== 'cour' || V.nuit < .9 || horloge - dernierFeu < .5 || V.photo > .1) return; dernierFeu = horloge; const X = borner(e.clientX, u, W - u), Y = borner(e.clientY, u, G - .8 * u), j = Math.floor(Math.random() * Sestosol.tetes.length); fusee(hasard(Object.values(TROPHEES))[0], X, Y, .8, () => eclater(face(j), X, Y, H * (haut ? .2 : .3), { i: j })); };
  dlg.addEventListener('pointerdown', peser);
  dlg.addEventListener('keydown', e => { if (['Space', 'Enter'].includes(e.code) && !e.target.closest('button')) { e.preventDefault(); if (gratuit) peser({ target: dlg, clientX: W * rnd(.1, .9), clientY: H * rnd(.12, .4) }); else pese = true; } });
  addEventListener('resize', () => { if (dlg.open) redim(); });
  // t'as la dernière sestrophée : on attend que t'aies fini ce que tu fais, pis la porte arrive
  function appeler() { if (occupe() || racine.classList.contains('ouvre')) return setTimeout(appeler, 900); ouvrir(); }
  sacrer();
  return { ouvrir, fermer, appeler, get ouvert() { return dlg.open; }, get etat() { return { acte, horloge, V, feux: feux.length, points: feux.reduce((s, f) => s + (f.n?.combien ?? 0), 0), carte: Carte.marche, monde: monde.length, toi: toi?.la, photo: !!photo, attentes: attentes.length }; }, get photo() { return photo; }, triche };
})();
