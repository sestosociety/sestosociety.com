'use strict';
// Les Aventures du Sesto surgelé : Symphonie de la sloche. Le congélateur vu de côté, organisé comme un métro (roule sur js/aventure.js).
// Le réseau est dans batir() : R(nom, où sur le plan, combien de cases, ligne, titre, ce qu'y a dedans). Une case du plan = 34 par 14.
// # plein   = grille (on passe à travers par en dessous)   f frimas (à gratter)   g glace (au séchoir)   ^ pics   ~ sloche   H porte barrée
window.Metrovania = (() => {
  const { PI, sin, cos, abs, hypot, atan2, floor, round, min, max, random, sign } = Math;
  const { forme, boite, ovale, oeil, mots } = Aventure.crayons, { borner, doux } = Aventure.m;
  const NUIT = '#1b0736', CREME = '#fff3d6', GIVRE = '#eefcff', GLACE = '#8be4ee';
  const rnd = (a, b) => a + random() * (b - a), hache = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); };
  const UL = 34, UH = 14, ML = 9, MH = 6, LIGNES = { verte: '#4fbf62', orange: '#f2801e', bleue: '#4aa8ea', jaune: '#ffd447', pain: '#fff3d6' };

  // ── Le réseau ──
  let g = [], objets = [], plan = {}, versions = {}; const SALLES = {};
  function batir() {
    g = Array.from({ length: MH * UH }, () => Array(ML * UL).fill('#')); objets = []; plan = {}; versions = {};
    const R = (id, ux, uy, lu, hu, ligne, nom, dedans) => {
      const X = ux * UL, Y = uy * UH, L = lu * UL, H = hu * UH; SALLES[id] = { id, X, Y, L, H, ux, uy, lu, hu, ligne, nom };
      for (let j = 0; j < hu; j++) for (let i = 0; i < lu; i++) plan[(ux + i) + ',' + (uy + j)] = id;
      const b = (x, y, l, h, c = '#') => { for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) g[Y + y + j][X + x + i] = c; };
      const p = { b, v: (x, y, l, h) => b(x, y, l, h, '.'), q: (x, y, l) => b(x, y, l, 1, '='), e: (y, h = 4) => b(L - 1, y, 1, h, '.'), w: (y, h = 4) => b(0, y, 1, h, '.'),
        pics(x, l) { b(x, H - 2, l, 1, '.'); b(x, H - 1, l, 1, '^'); }, sloche(x, l) { b(x, H - 2, l, 2, '~'); }, o(type, x, y, plus) { objets.push({ type, x: X + x, y: Y + y, salle: id, cle: `${id}:${type}${x},${y}`, ...plus }); }, n(liste) { for (const [quoi, x, y] of liste) p.o('nid', x, y, { quoi }); } };
      p.v(1, 1, L - 2, H - 3); dedans(p);
    };
    // La ligne verte
    R('V1', 0, 2, 1, 1, 'verte', 'La boîte de pogos', p => { p.e(8); p.v(12, 0, 4, 1); p.b(18, 10, 5, 2); p.b(23, 8, 3, 4); p.b(28, 1, 5, 7); p.b(30, 8, 2, 4, 'f'); p.o('boite', 4.6, 12); p.o('pnj', 13.5, 12, { tete: 12, qui: 'mahee' }); p.o('pancarte', 27, 12, { cle: 'gratte' }); });
    R('V2', 1, 2, 2, 1, 'verte', 'Les petits pois', p => { p.w(8); p.e(8); p.b(9, 10, 4, 2); p.pics(20, 4); p.q(14, 8, 4); p.q(26, 9, 4); p.q(31, 7, 5); p.b(37, 3, 9, 1); p.pics(46, 6); p.q(48, 10, 2); p.b(56, 9, 6, 3); p.o('mitaine', 42.5, 3); p.o('pancarte', 6.5, 12, { cle: 'pois' }); p.n([['pois', 15, 12], ['pois', 17, 12], ['pois', 29, 12], ['pois', 34, 12], ['brocoli', 39.5, 12], ['pois', 54, 12], ['brocoli', 59.5, 9]]); });
    R('V3', 3, 2, 1, 1, 'verte', 'Station Petits-Pois', p => { p.w(8); p.e(8); p.v(22, 12, 5, 2); p.o('station', 9, 12, { nom: 'Petits-Pois' }); p.o('pnj', 15.5, 12, { tete: 6, qui: 'gilebert' }); p.o('pancarte', 20.4, 12, { cle: 'trou' }); });
    R('V4', 3, 3, 1, 2, 'verte', 'Le fond du bac à glace', p => { p.b(1, 1, 32, 25); p.v(22, 0, 5, 1); p.v(16, 1, 14, 7); p.v(16, 8, 4, 5); p.v(2, 12, 25, 14); p.v(26, 25, 8, 1); p.b(2, 22, 5, 4); p.b(7, 24, 3, 2); p.o('pouvoir', 4.5, 22, { quoi: 'roulade' }); p.o('pancarte', 24.6, 26, { cle: 'tunnel' }); p.n([['pois', 13, 26], ['pois', 16, 26], ['pois', 20, 26]]); });
    R('V5', 4, 2, 1, 1, 'verte', 'Le rang des brocolis', p => { p.w(8); p.v(14, 12, 5, 2); p.q(14, 13, 5); p.b(24, 1, 9, 10); p.v(24, 11, 10, 1); p.o('pancarte', 22.6, 12, { cle: 'tete' }); p.n([['brocoli', 9.5, 12], ['pois', 20.5, 12]]); });
    R('V6', 4, 3, 1, 2, 'verte', "L'escalier roulant (brisé)", p => { p.b(1, 1, 5, 25); p.v(0, 25, 6, 1); p.v(14, 0, 5, 1); for (const [x, y, l] of [[12, 23, 5], [19, 20, 5], [26, 17, 6], [19, 14, 5], [11, 11, 6], [19, 8, 5], [12, 5, 5], [15, 2, 4], [6, 14, 4]]) p.q(x, y, l); p.v(1, 11, 5, 3); p.b(5, 11, 1, 3, 'f'); p.o('mitaine', 2.5, 14); p.o('pancarte', 9, 26, { cle: 'escalier' }); p.n([['pois', 22, 26], ['pois', 26, 26], ['brocoli', 29.5, 17], ['saucisse', 21.5, 8]]); });
    // La grosse station où tout se croise
    R('H', 5, 2, 1, 2, 'pain', 'Station Pain-Tranché', p => {
      p.v(0, 11, 1, 1); p.e(8); p.b(1, 12, 32, 2); p.v(24, 12, 4, 2); p.q(24, 14, 4); p.b(11, 1, 3, 4); p.b(21, 1, 3, 4); p.b(14, 4, 7, 1, 'g'); p.q(15, 0, 5); p.q(15, 3, 5); p.q(15, 6, 5); p.q(9, 9, 4);
      p.b(1, 14, 12, 8); p.b(13, 22, 2, 4, 'g'); p.q(29, 23, 3); p.q(23, 20, 4); p.q(27, 17, 4); p.v(25, 26, 5, 2); p.q(25, 26, 5); p.v(33, 22, 1, 4);
      p.o('station', 5, 12, { nom: 'Pain-Tranché' }); p.o('pnj', 21.5, 12, { tete: 1, qui: 'emilie' }); p.o('gele', 7, 26, { tete: 7, qui: 'simon' }); p.o('pancarte', 30.4, 12, { cle: 'correspondance' });
    });
    // La ligne orange
    R('O1', 6, 2, 2, 1, 'orange', 'Les viandes mystère', p => { p.w(8); p.e(8); p.b(8, 10, 4, 2); p.b(12, 8, 5, 4); p.pics(20, 5); p.q(21, 9, 4); p.b(27, 6, 17, 1); p.b(30, 1, 14, 4); p.b(44, 1, 2, 6); p.b(48, 10, 6, 2); p.pics(56, 4); p.o('mitaine', 42.4, 6); p.o('pancarte', 18.4, 12, { cle: 'nid' }); p.n([['saucisse', 14.5, 8], ['cone', 33, 12], ['saucisse', 38, 12], ['cone', 51, 10], ['saucisse', 63, 12]]); });
    R('O2', 8, 2, 1, 2, 'orange', 'Le chantier', p => { p.w(8); p.v(0, 22, 1, 4); p.v(26, 0, 4, 1); p.b(1, 12, 16, 2); p.b(1, 14, 9, 8); p.q(20, 14, 5); p.q(28, 17, 4); p.q(21, 20, 5); p.q(28, 23, 4); p.o('pancarte', 5, 12, { cle: 'travaux' }); p.n([['cone', 11, 12], ['cone', 15, 26], ['cone', 20, 26], ['saucisse', 23.5, 20]]); });
    R('O3', 7, 3, 1, 1, 'orange', 'Station Viande-Mystère', p => { p.e(8); p.w(8); p.o('station', 22, 12, { nom: 'Viande-Mystère' }); p.o('pnj', 14.5, 12, { tete: 4, qui: 'dom' }); });
    R('O4', 6, 3, 1, 1, 'orange', 'Le fond du tiroir à viande', p => { p.e(8); p.w(8); p.b(1, 1, 3, 7); p.b(1, 8, 3, 4, 'g'); p.q(8, 8, 5); p.q(22, 8, 5); p.o('boss', 12, 12, { quoi: 'dinde' }); });
    R('O6', 6, 1, 2, 1, 'orange', 'Le détour', p => { p.w(3); p.e(8); p.b(1, 7, 5, 5); p.b(20, 7, 3, 5); p.pics(28, 8); p.b(38, 10, 4, 2); p.q(41, 8, 3); p.b(46, 3, 7, 1); p.o('mitaine', 50.5, 3); p.o('pnj', 11.5, 12, { tete: 2, qui: 'chris' }); p.o('pancarte', 16, 12, { cle: 'detour' }); p.n([['cone', 25.5, 12], ['cone', 49, 12], ['saucisse', 58, 12]]); });
    R('O7', 8, 1, 1, 1, 'orange', 'La fin des travaux (un jour)', p => { p.w(8); p.pics(13, 11); p.v(26, 12, 4, 2); p.o('pouvoir', 8, 12, { quoi: 'carpette' }); p.o('pancarte', 11.4, 12, { cle: 'carpette' }); });
    // La ligne bleue
    R('B1', 5, 0, 1, 2, 'bleue', 'La montée napolitaine', p => { p.v(15, 26, 5, 2); p.q(15, 26, 5); p.b(20, 1, 13, 16); p.b(23, 21, 10, 5); p.v(33, 17, 1, 4); p.w(8); for (const [x, y, l] of [[6, 23, 5], [1, 20, 4], [8, 17, 5], [2, 14, 4], [8, 11, 4]]) p.q(x, y, l); p.b(1, 15, 19, 1, 'g'); p.b(1, 12, 3, 1); p.n([['cornet', 11, 7], ['cornet', 13, 20], ['popsicle', 8, 26]]); });
    R('B2', 4, 0, 1, 1, 'bleue', 'Station Crème-Glacée', p => { p.e(8); p.w(8); p.o('station', 21, 12, { nom: 'Crème-Glacée' }); p.o('pnj', 13.5, 12, { tete: 5, qui: 'arthur' }); });
    R('B3', 2, 0, 2, 1, 'bleue', 'Les cornets', p => { p.e(8); p.w(3); p.b(1, 7, 7, 5); p.b(8, 10, 4, 2); p.sloche(50, 8); p.q(53, 9, 3); p.sloche(31, 12); p.q(39, 9, 3); p.q(34, 8, 3); p.sloche(13, 10); p.q(20, 9, 2); p.q(15, 9, 3); p.o('pancarte', 61, 12, { cle: 'sloche' }); for (const x of [47.5, 45.5, 28.5, 26.5, 24.5]) p.o('nid', x, 1, { quoi: 'glacon' }); p.n([['cornet', 54, 5], ['cornet', 37, 4], ['cornet', 17, 4], ['popsicle', 26, 12]]); });
    R('B4', 1, 0, 1, 1, 'bleue', 'Y reste juste la fraise', p => { p.e(3); p.w(3); p.b(24, 7, 9, 5); p.b(1, 7, 9, 5); p.o('pouvoir', 17, 12, { quoi: 'popsicle' }); p.o('pancarte', 28, 7, { cle: 'fraise' }); });
    R('B5', 0, 0, 1, 2, 'bleue', 'En arrière des pizzas', p => { p.e(3); p.b(24, 7, 9, 1); p.v(12, 26, 4, 2); p.q(15, 12, 5); p.b(1, 9, 7, 1); p.q(4, 17, 6); p.q(22, 20, 5); p.o('mitaine', 3.5, 9); p.n([['popsicle', 21, 26], ['cornet', 12, 15]]); });
    // La ligne jaune : courte, comme toujours
    R('J1', 5, 4, 1, 2, 'jaune', 'La descente', p => { p.v(25, 0, 5, 1); p.q(25, 1, 5); p.b(22, 4, 11, 2); p.b(1, 5, 9, 8); p.v(2, 5, 4, 9); p.b(10, 13, 23, 1); p.b(10, 12, 23, 1, '^'); for (const [x, y, l] of [[2, 8, 4], [2, 11, 4], [2, 14, 4], [8, 17, 4], [2, 20, 4], [8, 23, 4]]) p.q(x, y, l); p.v(0, 22, 1, 4); p.o('pancarte', 31, 4, { cle: 'vide' }); p.n([['fantome', 15, 20], ['fantome', 22, 18], ['popsicle', 16, 26]]); });
    R('J2', 4, 5, 1, 1, 'jaune', 'Station Le-Fond', p => { p.e(8); p.w(8); p.o('station', 21, 12, { nom: 'Le-Fond' }); p.o('pnj', 12.5, 12, { tete: 3, qui: 'pepe' }); });
    R('J3', 2, 5, 2, 1, 'jaune', 'Les affaires oubliées', p => { p.e(8); p.w(8); p.b(53, 9, 6, 3); p.pics(41, 8); p.b(31, 7, 4, 5); p.q(24, 8, 3); p.b(18, 3, 5, 1); p.pics(9, 11); p.o('mitaine', 19.5, 3); p.n([['fantome', 50, 6], ['fantome', 37, 6], ['brocoli', 38, 12], ['fantome', 14, 7], ['cone', 28, 12]]); });
    R('J4', 1, 5, 1, 1, 'jaune', 'Le mur du fond', p => { p.e(8); p.w(8); p.q(14, 8, 4); p.q(24, 8, 4); p.o('boss', 5, 12, { quoi: 'frimasse' }); });
    R('J5', 0, 5, 1, 1, 'jaune', 'Dans le fond à gauche', p => { p.e(8); p.o('alu', 12, 12); });
  }
  const tuile = (x, y) => g[floor(y)]?.[floor(x)] ?? '#', DUR = '#fgH', plein = (x, y) => DUR.includes(tuile(x, y));
  const poser = (x, y, c) => { x = floor(x); y = floor(y); if (!g[y]) return; g[y][x] = c; for (const [a, b] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const k = floor((x + a) / 8) + ',' + floor((y + b) / 8); versions[k] = (versions[k] || 0) + 1; } };
  const salleA = (x, y) => plan[floor(x / UL) + ',' + floor((y - .01) / UH)];

  // ── La physique : la même pour toi, les pois pis la dinde. y, c'est les pieds ──
  const G = 46, SAUT = 17.6, SAUT2 = 15.4, VMAX = 7.6;
  function avancer(o, dx, dy) {
    let cogne = false;
    if (dx) { const nx = o.x + dx, s = sign(dx), c = floor(nx + s * o.D); for (let r = floor(o.y - o.H + .03); r <= floor(o.y - .03); r++) if (plein(c, r)) { o.x = s > 0 ? c - o.D - .001 : c + 1 + o.D + .001; cogne = true; break; } if (!cogne) o.x = nx; }
    if (dy) {
      const ny = o.y + dy, a = floor(o.x - o.D + .03), b = floor(o.x + o.D - .03); cogne = false;
      if (dy > 0) { const r = floor(ny); let dur = false, grille = false; for (let c = a; c <= b; c++) { const q = tuile(c, r); if (DUR.includes(q)) dur = true; else if (q === '=' && o.y <= r + .02 && !(o.traverse > 0)) grille = true; } o.sol = dur || grille; if (o.sol) { o.y = r; o.surGrille = !dur; cogne = true; } else o.y = ny; }
      else { const r = floor(ny - o.H); for (let c = a; c <= b; c++) if (plein(c, r)) { o.y = r + 1 + o.H + .001; cogne = true; break; } if (!cogne) o.y = ny; }
    }
    return cogne;
  }
  function mouvoir(h, c, dt) {                           // c : { x, saute, tient, bas, ruee }. Retourne ce qui vient de se passer
    const P = h.P; let quoi = ''; h.D = h.boule ? .38 : .3; h.H = h.boule ? .78 : 1.32; h.traverse = max(0, h.traverse - dt);
    if (c.ruee && P.carpette && h.ruable && !h.boule && !(h.ruee > 0)) { h.ruee = .21; h.ruable = false; if (c.x) h.dir = sign(c.x); quoi = 'ruee'; }
    if (h.ruee > 0) { h.ruee -= dt; h.vx = h.dir * 19; h.vy = 0; if (h.ruee <= 0) h.vx = h.dir * VMAX; }
    else { const but = c.x * (h.boule ? 8.8 : VMAX), a = h.sol ? 68 : 46; h.vx += borner(but - h.vx, -a * dt, a * dt); h.vy = min(h.vy + G * (h.vy < 0 && !c.tient && !h.rebond ? 2.3 : 1) * dt, 20); }
    h.coyote = h.sol ? .09 : h.coyote - dt; h.tampon = c.saute ? .11 : h.tampon - dt;
    if (h.sol) { h.air = P.popsicle ? 1 : 0; h.ruable = true; h.rebond = false; }
    if (h.tampon > 0 && !h.boule && !(h.ruee > 0)) {
      if (c.bas && h.sol && h.surGrille) { h.traverse = .16; h.tampon = 0; h.y += .03; }
      else if (h.coyote > 0) { h.vy = -SAUT; h.coyote = h.tampon = 0; h.sol = false; quoi = 'saut'; }
      else if (h.air > 0) { h.air--; h.vy = -SAUT2; h.tampon = 0; h.rebond = false; quoi = 'popsicle'; }
    }
    if (avancer(h, (h.vx + h.vent) * dt, 0)) { h.vx = 0; h.ruee = 0; }
    if (avancer(h, 0, h.vy * dt)) h.vy = h.vy > 0 ? 0 : h.vy * .1;
    return quoi;
  }
  const libre = (x, y, D, H) => { for (let r = floor(y - H + .03); r <= floor(y - .03); r++) for (let c = floor(x - D + .03); c <= floor(x + D - .03); c++) if (plein(c, r)) return false; return true; };
  function danger(h) { for (let r = floor(h.y - h.H + .15); r <= floor(h.y - .02); r++) for (let c = floor(h.x - h.D + .1); c <= floor(h.x + h.D - .1); c++) { const q = tuile(c, r); if (q === '^' && h.y > r + .3 || q === '~' && h.y > r + .5) return q; } return ''; }

  // ── Ce qui se dit là-dedans ──
  const HAUTPARLEUR = { nom: 'Annonce aux voyageurs', timbre: .9, dessiner(y, t, j) { y.scale(150, 150); y.rotate(-.12); boite(y, -.55, -.3, .34, .6, .06, '#4aa8ea', .06); forme(y, () => { y.moveTo(-.22, -.24); y.lineTo(.3, -.6); y.lineTo(.3, .6); y.lineTo(-.22, .24); y.closePath(); }, CREME, .06); if (j) for (const i of [1, 2, 3]) forme(y, () => y.arc(.3, 0, .12 + i * .15 + .02 * sin(t * 9 + i), -.7, .7), null, .06); } };
  const ANNONCES = ['Un ralentissement de service est en cours sur la ligne verte. Cause : un petit pois sur la voie.', 'Le pain a été congelé « pour pas qu\'y se perde ». Y s\'est perdu.', 'Un paquet suspect a été signalé sur la ligne orange. C\'est juste de la viande. On pense.', 'La ligne bleue va être prolongée. On dit ça depuis quarante ans.', 'Merci de laisser sortir le froid avant de monter à bord.', 'Le prochain train passe dans trois minutes. Y passe dans trois minutes depuis 1998.', 'Une dinde a été aperçue sur les voies. Ne pas la nourrir. Ne pas la farcir.', 'Pour votre sécurité, tenez votre mitaine. L\'autre est déjà perdue.'];
  const PANCARTES = {
    gratte: ['Du FRIMAS. Personne dégivre jamais.', () => m.auDoigt ? '(Le piton « Gratter ». Ça gratte aussi le monde qui t\'achale.)' : '(X pour gratter. Ça gratte aussi le monde qui t\'achale.)'],
    pois: ['Petits pois surgelés. Usage : les mettre su\'une cheville.'], trou: ['ATTENTION À LA MARCHE.', '(Y\'en a pas, de marche. C\'est ça, l\'affaire.)'], tunnel: ['Sortie pour têtes seulement.'], tete: ['Passage réservé aux têtes. Hauteur maximale : une tête.'],
    escalier: ['Escalier roulant temporairement hors service.', '(Le « temporairement » est gravé dans la roche.)'], correspondance: ['Correspondance : ligne orange à droite, ligne bleue en haut, ligne jaune dans le fond.', 'Le pain, c\'est juste pour le décor. Personne en mange.'],
    nid: ['Nid-de-poule no 4 812. Réparation prévue : oui.'], travaux: ['TRAVAUX. Fin prévue : 2̶0̶1̶9̶ 2̶0̶2̶3̶ bientôt.'], detour: ['DÉTOUR →', '← DÉTOUR', '(Les deux pancartes sont sur le même poteau.)'], carpette: ['Essai du tapis de glisse. Une personne à la fois. Zéro responsabilité.'],
    sloche: ['Sloche à saveur de « bleu ». Baignade interdite.', '(Tombe pas dedans. Ça gèle le cerveau.)'], fraise: ['CHOCOLAT : fini. VANILLE : finie. FRAISE : onze litres.'], vide: ['Le vide. Ça prend un double saut, une bonne glissade, pis un peu de foi.'],
  };
  const POUVOIRS = {
    roulade: ['La Roulade !', "T'es une tête. Roule.", () => m.auDoigt ? 'Tire le pouce vers le bas pour rouler. « Sauter » pour te relever.' : 'Flèche du bas pour rouler. Saute pour te relever.'],
    sechoir: ['Le Séchoir à cheveux !', "Y'était dans la dinde. Pose pas de questions.", () => m.auDoigt ? 'Garde « Sécher » enfoncé : ça fait fondre la glace. Pouce en haut pour viser en haut.' : 'Garde C enfoncé : ça fait fondre la glace. Flèche du haut pour viser en haut.'],
    popsicle: ['Le Popsicle double !', 'Un bâton par saut.', () => m.auDoigt ? 'Pèse « Sauter » une deuxième fois, dans les airs.' : 'Saute une deuxième fois, dans les airs.'],
    carpette: ['Le Tapis de glisse !', 'Un morceau de plastique, zéro frein.', () => m.auDoigt ? '« Glisser » : une fois par saut, même dans le vide.' : 'E pour glisser : une fois par saut, même dans le vide.'],
  };
  const jaser = {
    mahee: () => m.dire(d('jase:mahee') ? [[12, "Moi, chu venu pour un pogo. En octobre."]] : (drapeaux.add('jase:mahee'), [[12, "Toi avec, t'es venu te chercher un pogo ?"], [12, "La boîte est vide. Quelqu'un l'a REMISE dans le congélo. VIDE."], [12, "Tu peux pus ressortir par en haut. Le frimas a pogné. La seule sortie, c'est le métro."], [12, "Y paraît qu'au fond, y'a une affaire enveloppée dans du papier d'alu. Personne sait c'est quoi."]])),
    gilebert: () => m.dire([[6, 'Si un train passe dans le congélateur pis que la porte est fermée, est-ce que sa lumière est allumée ?'], [6, d('roulade') ? "T'as trouvé comment rouler. Moi, je pense encore à comment me lever." : "Le trou, là ? Personne en est jamais revenu debout."]]),
    emilie: () => m.dire(d('sechoir') ? [[1, "Le plafond de la station est gelé dur. Ça prendrait quelqu'un avec un séchoir..."], ['moi', '...'], [1, '...POURQUOI T\'AS UN SÉCHOIR ?']] : [[1, 'Chu musicienne de métro. Je joue pour les canettes.'], [1, 'La ligne bleue est fermée, le plafond est gelé. Prends la orange, à droite. Fais attention aux cônes.'], [1, "Lâche-les pas des yeux. Quand tu regardes pas, y'avancent."]]),
    dom: () => m.dire(d('boss:dinde') ? [[4, "T'as battu la dinde ? On va-tu la manger ?"], [4, '...Est de 2019. On va peut-être pas la manger.']] : [[4, 'Le paquet, là, y\'est écrit « 2017 ». Lui, c\'est juste marqué « ? ».'], [4, "Lui, y'est marqué « PAS À CLAUDE ». On connaît pas de Claude."], [4, 'À gauche, y\'a la dinde. Est pas contente. On la comprend.']]),
    arthur: () => m.dire(d('popsicle') ? [[5, "T'as pris le popsicle double. C'est fait pour PARTAGER, ça."]] : [[5, 'Le chocolat : fini. La vanille : finie.'], [5, 'Y reste juste la fraise. Y reste TOUJOURS juste la fraise.'], [5, "À qui ça sert, la fraise ? J'ai essayé de la libérer. Est restée là."]]),
    pepe: () => m.dire(d('fin') ? [[3, "C'était donc ça. Mon oncle."], [3, "On le cherchait depuis le party de 74."]] : [[3, "C'est moi qui a mis l'affaire dans l'alu, au fond. En 74. Ou en 94."], [3, "J'avais écrit dessus c'était quoi. L'encre a gelé."], [3, "C'est au fond à gauche. C'est TOUJOURS au fond à gauche."]]),
    chris: () => m.dire(hasard([[[2, "Chu signaleur. J'ai une pancarte. Un bord dit LENT, l'autre bord dit LENT."]], [[2, 'Les cônes ? On en a mis un en 2011. On a rien fait. Y se débrouillent tout seuls.']], [[2, "Non, on répare rien. On DÉTOURNE."]]])),
    simon: () => m.dire([[7, "J'avais juste mis mon cerveau en veille."], [7, "As-tu touché à mon cache ? Touche pas à mon cache."]]),
  };

  // ── L'état ──
  let m, heros, salle, gens = [], tirs = [], poussieres = [], drapeaux = new Set(), visites = new Set(), T = 64, W = 1, H = 1, cam = { x: 0, y: 0 }, temps = 0, bossActif = null, planOuvert = false, scene = null, musique = '', pris = false, fonte = {}, bougeCam = 0, dehors = false;
  const d = k => drapeaux.has(k), P = () => ({ roulade: d('roulade'), sechoir: d('sechoir'), popsicle: d('popsicle'), carpette: d('carpette') });
  const sauver = () => m.sauver({ x: heros.depart.x, y: heros.depart.y, vieMax: heros.vieMax, drapeaux: [...drapeaux], visites: [...visites] });
  const gicler = (x, y, n, couleurs, v = 4, plus) => { for (let i = 0; i < n; i++) { const a = rnd(0, 7), s = rnd(.3, 1) * v; poussieres.push({ x, y, vx: cos(a) * s, vy: sin(a) * s - 1, vie: rnd(.3, .8), t: 0, c: hasard(couleurs), l: rnd(.06, .16), ...plus }); } if (poussieres.length > 380) poussieres.splice(0, poussieres.length - 380); };
  const texteVole = (x, y, t, c = CREME) => poussieres.push({ x, y, vx: 0, vy: -1.5, g: 0, vie: 1.1, t: 0, c, texte: t, l: .5 });

  // ── Toi ──
  function pasHeros(dt) {
    const h = heros, a = m.axe(), haut = a.y < -.5, bas = a.y > .5; let cx = abs(a.x) < .28 ? 0 : sign(a.x) * min(1, abs(a.x) * 1.6), saute = m.appuye('A');
    for (const k of ['invul', 'recul', 'frappe', 'pause']) h[k] = max(0, h[k] - dt);
    h.P = P(); if (h.recul > 0) cx = 0; if (h.seche && h.sol) cx *= .55;
    if (m.appuye('b') && h.sol && h.P.roulade && !h.boule) { h.boule = true; m.son('Roule', { fort: .5 }); }
    else if (h.boule && saute && bas && h.sol && h.surGrille) { h.traverse = .16; h.y += .03; h.sol = saute = false; }
    else if (h.boule && (saute || m.appuye('h'))) { if (libre(h.x, h.y, .3, 1.32)) { h.boule = false; saute = false; gicler(h.x, h.y, 5, [GIVRE], 2); } else { saute = false; m.son('Boing', { fort: .3 }); } }
    const quoi = mouvoir(h, { x: cx, saute, tient: m.tenu('A'), bas, ruee: m.appuye('D') }, dt);
    if (quoi === 'saut') { m.son('Neige', { fort: .5 }); gicler(h.x, h.y, 5, [GIVRE], 2.4); } if (quoi === 'popsicle') { m.son('Boing', { fort: .45, vite: 1.3 }); gicler(h.x, h.y, 14, ['#ff8fb0', '#ffd447', '#45b8cb'], 4); h.popsicle = .3; } if (quoi === 'ruee') { m.son('Fouette', { vite: .8 }); h.invul = max(h.invul, .22); }
    h.popsicle = max(0, (h.popsicle || 0) - dt); if (h.ruee > 0) poussieres.push({ x: h.x, y: h.y - .5, vx: 0, vy: 0, g: 0, vie: .28, t: 0, trainee: h.dir });
    if (cx && !(h.frappe > 0)) h.dir = sign(cx); h.pas += abs(h.vx) * dt * 2.1; h.allure += ((h.sol ? min(1, abs(h.vx) / 5) : .5) - h.allure) * min(1, dt * 12); h.tour += h.vx * dt * 2.4;
    if (h.sol && !h.etaitSol) { gicler(h.x, h.y, 4, [GIVRE], 1.8); h.mou = .8; m.son('Neige', { fort: .35, vite: 1.2 }); } h.etaitSol = h.sol; h.mou += (1 - h.mou) * min(1, dt * 12);
    if (m.appuye('B') && !h.boule && !(h.frappe > .05) && !interagir()) gratter(haut ? 'h' : bas && !h.sol ? 'b' : 'c'); else if (m.appuye('h') && h.sol && !h.boule) interagir(true);
    if (h.frappe > .05) balayer();
    // le séchoir : deux secondes et demie, après ça le breaker saute
    h.seche = m.tenu('C') && h.P.sechoir && !h.boule && !h.surchauffe && !(h.ruee > 0); h.chaud = borner(h.chaud + dt * (h.seche ? .36 : h.surchauffe ? -.75 : -.9), 0, 1); if (h.chaud >= 1 && !h.surchauffe) { h.surchauffe = true; m.son('Interrupteur'); texteVole(h.x, h.y - 1.9, 'Le breaker a sauté !', '#ffd447'); } if (h.chaud <= 0) h.surchauffe = false;
    m.ambiance('Séchoir', h.seche ? .5 : 0); if (h.seche) souffler(dt, haut);
    // la place sûre : là où on te remet si tu tombes dans les pics
    if (h.sol && !h.surGrille && !(h.pause > 0)) { let ok = true; for (let i = -2; i <= 2; i++) if ('^~.'.includes(tuile(h.x + i * .5, h.y + .5))) ok = false; if (ok) { h.sur.x = h.x; h.sur.y = h.y; } }
    if (danger(h) && !pris) tomber();
  }
  async function tomber() {
    const h = heros; pris = true; m.son(tuile(h.x, h.y - .1) === '~' ? 'Glace' : 'Un gars en chèvre', { fort: .7 }); h.vie--; m.gelArriere(1); await m.iris(false, ecranX(h.x), ecranY(h.y - .6), .28);
    if (h.vie <= 0) { m.gelArriere(-1); pris = false; return mourir(true); }
    Object.assign(h, { x: h.sur.x, y: h.sur.y, vx: 0, vy: 0, boule: false, invul: 1.2, ruee: 0, recul: 0 }); cadrer(1); await m.iris(true, ecranX(h.x), ecranY(h.y - .6), .28); m.gelArriere(-1); pris = false;
  }
  function gratter(sens) { const h = heros; Object.assign(h, { frappe: .22, sens, cote: -(h.cote || 1), touches: new Set() }); m.son('Gratte', { fort: .6, vite: rnd(.95, 1.15) }); }
  function balayer() {
    const h = heros, z = h.sens === 'h' ? [h.x - .85, h.y - 3.1, h.x + .85, h.y - .9] : h.sens === 'b' ? [h.x - .75, h.y - .4, h.x + .75, h.y + 1.25] : [min(h.x, h.x + h.dir * 1.95), h.y - 1.6, max(h.x, h.x + h.dir * 1.95), h.y - .02];
    const rebondir = () => { if (h.sens === 'b' && h.vy > -4) { h.vy = -14; h.rebond = true; h.air = h.P.popsicle ? 1 : 0; h.ruable = true; h.frappe = .05; m.son('Boing', { fort: .5 }); } };
    for (const e of gens) if (e.pv > 0 && !h.touches.has(e) && touche(e, z)) { h.touches.add(e); blesser(e, 1, h.sens === 'c' ? h.dir : 0, 'gratte'); rebondir(); }
    for (const t of tirs) if (t.cassable && !h.touches.has(t) && t.x > z[0] - .3 && t.x < z[2] + .3 && t.y > z[1] - .3 && t.y < z[3] + .3) { t.fini = true; gicler(t.x, t.y, 6, [GIVRE, CREME], 3); }
    for (let y = floor(z[1]); y <= floor(z[3]); y++) for (let x = floor(z[0]); x <= floor(z[2]); x++) { const c = tuile(x, y); if (c === 'f') { poser(x, y, '.'); garderTrou(x, y); gicler(x + .5, y + .5, 10, [GIVRE, '#d8f7fb', GLACE], 5); m.son('Neige', { fort: .7 }); m.figer(.02); } if ('^'.includes(c) && h.sens === 'b' && h.y > y - 1.2) rebondir(); }
  }
  // Ce qui est défait reste défait : chaque trou est noté, comme un bon plombier
  const garderTrou = (x, y) => { drapeaux.add('t:' + x + ',' + y); };
  const touche = (e, z) => { if (e.quoi === 'frimasse') return z[2] > e.x + 1.2 && z[0] < e.x + 4 && z[3] > e.y - 3.95 && z[1] < e.y - 2.5; const D = e.D ?? .5, B = e.H ?? 1; return e.x + D > z[0] && e.x - D < z[2] && e.y > z[1] && e.y - B < z[3]; };
  function souffler(dt, haut) {
    const h = heros, ox = h.x + (haut ? 0 : h.dir * .5), oy = h.y - (haut ? 1.3 : .75), ax = haut ? 0 : h.dir, ay = haut ? -1 : 0, R = 6.6;      // du plancher, ça rejoint le plafond de Pain-Tranché
    const dans = (x, y, r = 0) => { const u = (x - ox) * ax + (y - oy) * ay, v = abs((x - ox) * ay) + abs((y - oy) * ax); return u > -.4 && u < R + r && v < .85 + max(0, u) * .19 + r; };
    for (let i = 0; i < 2; i++) if (random() < .6) poussieres.push({ x: ox, y: oy, vx: ax * rnd(9, 15.5) + ay * rnd(-2.4, 2.4), vy: ay * rnd(9, 15.5) + ax * rnd(-2.4, 2.4), g: 0, vie: .43, t: 0, c: hasard(['#ffd447', '#f6a329', '#ff8fb0']), l: .1, souffle: 1 });
    for (let y = floor(oy - R - 1); y <= oy + R; y++) for (let x = floor(ox - R - 1); x <= ox + R + 1; x++) if (tuile(x, y) === 'g' && dans(x + .5, y + .5, .2)) { const k = x + ',' + y; fonte[k] = (fonte[k] || 0) + dt; if (random() < dt * 9) poussieres.push({ x: x + rnd(0, 1), y: y + 1, vx: 0, vy: 1, vie: .5, t: 0, c: GLACE, l: .09 }); if (fonte[k] > .42) { delete fonte[k]; poser(x, y, '.'); garderTrou(x, y); gicler(x + .5, y + .5, 6, [GLACE, GIVRE], 3); m.son('Goutte', { fort: .6 }); } }
    for (const e of gens) { if (e.pv > 0 && dans(e.x, e.y - (e.H ?? 1) / 2, e.D ?? .5)) { e.chauffe = (e.chauffe || 0) + dt; if (e.chauffe > .2) { e.chauffe = 0; blesser(e, e.quoi === 'fantome' ? 1 : .5, ax, 'seche'); } } if (e.type === 'gele' && !e.fondu && dans(e.x, e.y - .8, .8)) { e.fonte = (e.fonte || 0) + dt; if (e.fonte > 1.4) degeler(e); } if (e.type === 'alu' && !e.ouvert && dans(e.x, e.y - 1, 1)) { e.fonte = min(1, (e.fonte || 0) + dt / 3.6); if (random() < dt * 8) m.son('Goutte', { fort: .4 }); if (e.fonte >= 1) { e.ouvert = true; finale(e); } } }
  }
  function souffrir(n, x) {
    const h = heros; if (h.invul > 0 || pris || scene || m.parle) return;
    h.vie -= n; Object.assign(h, { invul: 1.25, recul: .2, vx: (h.x < x ? -1 : 1) * 8.5, vy: -8, seche: false, frappe: 0, ruee: 0 }); m.son('Un gars en chèvre', { fort: .7, vite: 1.25 }); m.figer(.08); m.secouer(9); gicler(h.x, h.y - .7, 10, ['#e0267d', CREME], 5);
    if (h.vie <= 0) mourir();
  }
  async function mourir(noir) {
    const h = heros; pris = true; m.gelArriere(1); m.son('Trombone triste'); musiqueDe(''); m.ambiance('Séchoir', 0); if (!noir) await m.iris(false, ecranX(h.x), ecranY(h.y - .6), .9);
    await m.dire([[null, "T'ES RENDU UN POPSICLE."], [HAUTPARLEUR, 'Un usager gelé est retiré de la voie. Retour à la dernière station.']]);
    pris = false; m.gelArriere(-1); placer(h.depart.x, h.depart.y);
  }

  // ── Les bibittes ──
  const loin = e => hypot(heros.x - e.x, heros.y - e.y), vers = e => heros.x > e.x ? 1 : -1;
  const chute = (e, dt) => { e.vy = min(e.vy + G * .75 * dt, 16); const b = avancer(e, e.vx * dt, 0); if (avancer(e, 0, e.vy * dt)) e.vy = 0; return b; };
  const bord = (e, s) => !plein(e.x + s * (e.D + .12), e.y + .3) && tuile(e.x + s * (e.D + .12), e.y + .3) !== '=';
  const BIBITTES = {
    pois: { pv: 1, D: .28, H: .52, pas(e, dt) { chute(e, dt); if (e.sol) { e.vx = 0; e.t += dt; if (e.t > e.pause) { e.t = 0; e.pause = rnd(.35, .95); const s = loin(e) < 9 ? vers(e) : random() < .5 ? -1 : 1; e.dir = s; e.vx = s * rnd(2.4, 4); e.vy = -rnd(7, 10); e.sol = false; } } },
      dessin(y, e, t) { const k = e.sol ? 1 - .12 * max(0, sin(e.t * 9)) : 1.12; y.scale(2 - k, k); ovale(y, 0, -.28, .3, .29, '#7ccb5a', .055); y.fillStyle = '#b9e88a'; y.beginPath(); y.ellipse(-.1, -.42, .09, .05, -.5, 0, 7); y.fill(); oeil(y, -.1 + e.dir * .06, -.3, .09, e.dir, 0); oeil(y, .1 + e.dir * .06, -.3, .09, e.dir, 0); forme(y, () => { y.moveTo(-.2 + e.dir * .06, -.42); y.lineTo(-.02 + e.dir * .06, -.37); y.moveTo(.2 + e.dir * .06, -.42); y.lineTo(.02 + e.dir * .06, -.37); }, null, .045); } },
    brocoli: { pv: 3, D: .5, H: 1.2, pas(e, dt) { e.t += dt; e.dir = vers(e); if (loin(e) > 13) e.t = min(e.t, 1.2); if (e.t > 2.1) { e.t = 0; for (let i = 0; i < 3; i++) tirs.push({ quoi: 'fleuron', x: e.x + (i - 1) * .2, y: e.y - 1.2, vx: e.dir * (2.2 + i * 2.2), vy: -10.5 + i, g: 22, r: .2, vie: 3, cassable: 1 }); m.son('Bouchon', { fort: .5 }); } },
      dessin(y, e, t) { const k = e.t > 1.5 ? 1 + .22 * (e.t - 1.5) / .6 : 1 + .02 * sin(t * 2); boite(y, -.2, -.62, .4, .62, .1, '#a9d65f', .06); y.translate(0, -.62); y.scale(k, k); y.translate(0, .62); for (const c of [NUIT, '#2f8f4e', '#4fbf62']) { y.fillStyle = c; y.beginPath(); for (const [a, b, r] of [[-.38, -.8, .25], [.38, -.8, .25], [-.2, -1.08, .27], [.2, -1.08, .27], [0, -.82, .3]]) { const q = c === NUIT ? r + .055 : c === '#4fbf62' ? r * .55 : r, o = c === '#4fbf62' ? -.06 : 0; y.moveTo(a + q + o, b + o); y.arc(a + o, b + o, q, 0, 7); } y.fill(); } oeil(y, -.13, -.8, .1, e.dir, 0); oeil(y, .13, -.8, .1, e.dir, 0); forme(y, () => y.arc(0, -.55, .07, PI + .4, -.4), null, .045); } },
    saucisse: { pv: 2, D: .55, H: .46, pas(e, dt) { const vu = abs(heros.y - e.y) < 1.2 && abs(heros.x - e.x) < 6 && sign(heros.x - e.x) === e.dir; e.vx = e.dir * (vu ? 4.6 : 1.7); if (chute(e, dt) || e.sol && bord(e, e.dir)) e.dir *= -1; e.t += dt * (vu ? 2.6 : 1); },
      dessin(y, e, t) { y.scale(e.dir, 1); forme(y, () => { for (let i = 0; i <= 10; i++) y.lineTo(-.5 + i * .1, -.25 + .07 * sin(i * .9 - e.t * 9)); }, null, .5); forme(y, () => { for (let i = 0; i <= 10; i++) y.lineTo(-.5 + i * .1, -.25 + .07 * sin(i * .9 - e.t * 9)); }, null, .38, '#c9502f'); y.strokeStyle = '#8f3418'; y.lineWidth = .05; y.beginPath(); for (const a of [-.3, -.1]) { y.moveTo(a, -.36); y.lineTo(a + .08, -.18); } y.stroke(); oeil(y, .3, -.34, .09, 1, 0); oeil(y, .46, -.34, .08, 1, 0); } },
    // Le cône : y bouge juste quand tu le regardes pas. Pis à un moment donné, y'en a plus qu'avant
    cone: { pv: 2, D: .4, H: 1, pas(e, dt) { const vu = heros.dir === sign(e.x - heros.x) || heros.boule && false, pres = loin(e) < 15; e.vu = vu; e.vx = !vu && pres ? vers(e) * 4.7 : 0; if (e.sol && bord(e, sign(e.vx))) e.vx = 0; chute(e, dt); if (!vu && pres) { e.t += dt; if (e.t > 3.2 && gens.filter(q => q.quoi === 'cone' && !q.fini).length < 6) { e.t = 0; naitre('cone', e.x - vers(e) * .9, e.y, { naissance: .2 }); m.son('Bouchon', { fort: .4, vite: .7 }); } } },
      dessin(y, e, t) { const b = e.vx ? .1 * sin(t * 15) : 0; y.rotate(b); boite(y, -.46, -.13, .92, .13, .04, '#c9502f', .055); forme(y, () => { y.moveTo(-.33, -.13); y.lineTo(-.09, -1); y.quadraticCurveTo(0, -1.07, .09, -1); y.lineTo(.33, -.13); y.closePath(); }, '#f2801e', .055); y.fillStyle = CREME; y.beginPath(); y.moveTo(-.245, -.44); y.lineTo(-.18, -.68); y.lineTo(.18, -.68); y.lineTo(.245, -.44); y.fill(); if (!e.vu) { oeil(y, -.09, -.34, .085, vers(e), 0); oeil(y, .09, -.34, .085, vers(e), 0); forme(y, () => { y.moveTo(-.12, -.2); y.lineTo(.12, -.2); }, null, .04); } } },
    cornet: { pv: 2, D: .4, H: .9, vole: 1, pas(e, dt) { e.t += dt; e.x = e.x0 + 2.4 * sin(e.t * .9 + e.g); e.y = e.y0 + .7 * sin(e.t * 1.7 + e.g); e.dir = vers(e); e.tir = (e.tir ?? 1.4) - dt; if (e.tir < 0 && loin(e) < 9) { e.tir = 3.4; const T2 = .8, dx = heros.x - e.x, dy = heros.y - .6 - e.y; tirs.push({ quoi: 'boule', x: e.x, y: e.y - .6, vx: borner(dx / T2, -9, 9), vy: borner(dy / T2 - 9 * T2, -11, 3), g: 18, r: .27, vie: 3, cassable: 1, c: hasard(['#ff8fb0', '#7a4320', '#ffe9c4']) }); m.son('Goutte', { vite: .7 }); } },
      dessin(y, e, t) { y.rotate(.12 * sin(t * 2.2 + e.g)); forme(y, () => { y.moveTo(-.3, -.5); y.lineTo(0, .1); y.lineTo(.3, -.5); y.closePath(); }, '#d98a35', .055); forme(y, () => { y.moveTo(-.2, -.3); y.lineTo(.12, -.12); y.moveTo(.2, -.3); y.lineTo(-.12, -.12); }, null, .035, '#8f5a1e'); if (e.tir === undefined || e.tir > .5 || e.tir < 0) ovale(y, 0, -.68, .33, .3, '#ff8fb0', .055); else ovale(y, 0, -.68, .33 * (1 + .2 * sin(t * 12)), .3, '#ff8fb0', .055); for (const s of [-1, 1]) { ovale(y, s * .42, -.62 + .12 * sin(t * 17), .2, .09, GIVRE, .045); } oeil(y, -.1 + e.dir * .06, -.68, .085, e.dir, .4); oeil(y, .12 + e.dir * .06, -.68, .085, e.dir, .4); } },
    popsicle: { pv: 2, D: .36, H: 1.15, pas(e, dt) { e.t += dt; if (e.t < 0) e.vx = 0; else { e.vx = e.dir * 6.4; if (e.sol && bord(e, e.dir)) { e.dir *= -1; e.t = -.7; } } if (chute(e, dt)) { e.dir *= -1; e.t = -.7; } },
      dessin(y, e, t) { y.rotate(e.dir * (e.t > 0 ? .22 : 0)); boite(y, -.08, -.3, .16, .3, .04, '#e3c18c', .05); boite(y, -.33, -1.2, .66, .95, .3, '#e0267d', .06); y.fillStyle = '#ffd447'; y.fillRect(-.3, -.86, .6, .22); y.fillStyle = '#ffffff99'; y.beginPath(); y.roundRect(-.22, -1.08, .09, .7, .04); y.fill(); oeil(y, -.02 + e.dir * .06, -.7, .1, e.dir, 0); oeil(y, .18 * e.dir + .02, -.7, .1, e.dir, 0); } },
    glacon: { pv: 0, D: .22, H: .9, pas(e, dt) { if (e.etat === 'tombe') { e.vy += G * .7 * dt; e.y += e.vy * dt; if (plein(e.x, e.y)) { e.etat = 'casse'; e.t = 0; gicler(e.x, e.y, 14, [GIVRE, GLACE], 5); m.son('Glace', { fort: .6 }); } } else if (e.etat === 'brasse') { e.t += dt; if (e.t > .5) { e.etat = 'tombe'; e.vy = 0; } } else if (e.etat === 'casse') { e.t += dt; if (e.t > 4) { e.etat = ''; e.x = e.x0; e.y = e.y0 + .9; e.vy = 0; e.naissance = 0; } } else { if (e.y === e.y0) e.y = e.y0 + .9; if (abs(heros.x - e.x) < 1.3 && heros.y > e.y) { e.etat = 'brasse'; e.t = 0; m.son('Grince', { fort: .4 }); } } },
      dessin(y, e, t) { if (e.etat === 'casse') return; y.translate(e.etat === 'brasse' ? .05 * sin(t * 18) : 0, 0); forme(y, () => { y.moveTo(-.26, -.92); y.quadraticCurveTo(-.12, -.4, 0, 0); y.quadraticCurveTo(.12, -.4, .26, -.92); y.closePath(); }, GLACE, .055); y.fillStyle = '#ffffffcc'; y.beginPath(); y.moveTo(-.12, -.86); y.lineTo(-.04, -.3); y.lineTo(-.02, -.86); y.fill(); } },
    fantome: { pv: 2, D: .42, H: 1, vole: 1, pas(e, dt) { e.t += dt; const a = atan2(heros.y - .6 - (e.y - .5), heros.x - e.x), v = loin(e) < 10 ? 2.3 : .5; e.vx += (cos(a) * v - e.vx) * min(1, dt * 1.6); e.vy += (sin(a) * v - e.vy) * min(1, dt * 1.6); e.x += e.vx * dt; e.y += (e.vy + .8 * sin(e.t * 3 + e.g)) * dt; e.dir = vers(e); },
      dessin(y, e, t) { y.globalAlpha *= .82; forme(y, () => { y.moveTo(-.42, .02); y.quadraticCurveTo(-.5, -1.05, 0, -1.08); y.quadraticCurveTo(.5, -1.05, .42, .02); for (let i = 0; i < 3; i++) y.quadraticCurveTo(.42 - i * .28 - .07, -.2 + .08 * sin(t * 6 + i), .42 - (i + 1) * .28, .02 + .04 * sin(t * 5 + i)); }, '#d8f7fb', .06); oeil(y, -.12 + e.dir * .07, -.7, .11, e.dir, 0); oeil(y, .15 + e.dir * .07, -.7, .11, e.dir, 0); ovale(y, e.dir * .08, -.42, .08, .11, NUIT, 0); } },
  };
  function naitre(quoi, x, y, plus) { const B = BIBITTES[quoi], e = { type: 'bibitte', quoi, x, y, x0: x, y0: y, D: B.D, H: B.H, pv: B.pv, vx: 0, vy: 0, dir: random() < .5 ? -1 : 1, t: rnd(0, 1), g: random() * 7, pause: rnd(.3, .9), etat: '', naissance: 0, traverse: 0, ...plus }; gens.push(e); return e; }
  function blesser(e, n, sens, avec) {
    if (e.type === 'boss') return BOSS[e.quoi].touche(e, n, avec); if (e.naissance < .5) return;
    e.pv -= n; e.eclat = .12; if (!BIBITTES[e.quoi].vole) { e.x += sens * .12; } else { e.x0 += sens * .4; e.vx = sens * 5; } if (avec === 'gratte') { m.figer(.04); m.son('Croc', { fort: .6, vite: rnd(.9, 1.2) }); } gicler(e.x, e.y - e.H / 2, avec === 'gratte' ? 7 : 3, [GIVRE, CREME, '#ffd447'], 5);
    if (e.pv <= 0) { e.fini = true; gicler(e.x, e.y - e.H / 2, 16, [GIVRE, GLACE, CREME], 6); m.son('Bouchon', { vite: rnd(.8, 1.3) }); if (random() < (heros.vie < heros.vieMax ? .42 : .08)) gens.push({ type: 'choco', x: e.x, y: e.y, vx: 0, vy: -6, D: .25, H: .5, t: 0, traverse: 0 }); }
  }

  // ── Les boss ──
  const onde = (x, y, s, v = 8.5) => tirs.push({ quoi: 'onde', x, y, vx: s * v, vy: 0, g: 0, r: .34, vie: 2.4, sol: 1 });
  const cogne = (e, n) => { e.pv -= n; e.eclat = .12; m.figer(.045); m.secouer(2); m.son('Croc', { vite: .8 }); gicler(e.x + rnd(-1, 1), e.y - rnd(.4, e.H), 9, [CREME, GIVRE, '#ffd447'], 6); return e.pv <= 0; };
  const DINDE = { nom: 'La Dinde de 2019', timbre: .6, dessiner(y, t, j) { y.translate(0, 110); y.scale(74, 74); BOSS.dinde.dessin(y, { dir: 1, etat: j ? 'jase' : '', t, pv: 28, pvMax: 28 }, t); } };
  const FRIMASSE = { nom: 'Frimasse', timbre: .5, dessiner(y, t, j) { y.translate(0, 10); y.scale(32, 32); BOSS.frimasse.face(y, { nu: 0, gel: 1, etat: j ? 'souffle' : '' }, t); } };
  const BOSS = {
    dinde: { nom: 'La Dinde de 2019', pv: 22, D: 1.35, H: 2.5, intro: () => [[DINDE, "On m'avait dit : « C'est pour Noël. »"], ['moi', 'Quel Noël ?'], [DINDE, 'JUSTEMENT. QUEL NOËL ?!']],
      pas(e, dt) {
        const rage = e.pv <= 11, X = salle.X; e.t += dt; if (rage && !e.nue) { e.nue = true; m.son('Glace'); m.secouer(14); gicler(e.x, e.y - 1.3, 50, [GLACE, GIVRE], 9); e.etat = ''; e.t = 0; }
        if (e.etat === '') { e.vx = 0; chute(e, dt); e.dir = vers(e); if (e.t > (rage ? .5 : .85)) { e.t = 0; e.etat = ['saute', 'saute', 'pilons', 'charge'][e.n = ((e.n ?? -1) + 1) % 4]; if (e.etat === 'saute') { e.vy = -17; e.sol = false; e.vx = borner((heros.x - e.x) / 1, -9, 9); m.son('Boing', { vite: .6 }); } } }
        else if (e.etat === 'saute') { chute(e, dt); if (e.sol && e.t > .2) { m.secouer(13); m.son('Boum', { fort: .8 }); onde(e.x - 1.2, e.y, -1); onde(e.x + 1.2, e.y, 1); if (rage) for (let i = 0; i < 2; i++) naitre('glacon', X + rnd(6, 30), salle.Y + 1, { etat: 'brasse', t: 0, y: salle.Y + 1.9, jetable: 1 }); e.etat = ''; e.t = 0; } }
        else if (e.etat === 'pilons') { chute(e, dt); e.dir = vers(e); for (const [i, q] of [.45, .95].entries()) if (e.t > q && (e.lances || 0) <= i) { e.lances = i + 1; tirs.push({ quoi: 'pilon', x: e.x, y: e.y - (i ? 2.3 : .8), vx: e.dir * 13, vy: 0, g: 0, r: .42, vie: 3.2, retour: e, a: -e.dir * 13 }); m.son('Fouette', { vite: .7 }); } if (e.t > 2.5) { e.etat = ''; e.t = 0; e.lances = 0; } }
        else if (e.etat === 'charge') { if (e.t < .7) { e.dir = vers(e); e.vx = -e.dir * 1.2; chute(e, dt); } else { e.vx = e.dir * (rage ? 15 : 12.5); if (chute(e, dt)) { m.secouer(16); m.son('Boum'); e.etat = 'sonnee'; e.t = 0; e.vx = 0; for (let i = 0; i < 3; i++) naitre('glacon', X + rnd(6, 30), salle.Y + 1, { etat: 'brasse', t: -i * .2, y: salle.Y + 1.9, jetable: 1 }); } } }
        else if (e.etat === 'sonnee') { e.vx = 0; chute(e, dt); if (e.t > 2.8) { e.etat = ''; e.t = 0; } }
      },
      touche(e, n) { if (cogne(e, n)) vaincre(e); },
      dessin(y, e, t) {
        y.scale(e.dir, 1); const s = e.etat === 'sonnee', ch = e.etat === 'charge' && e.t < .7, j = e.etat === 'jase' ? .1 * abs(sin(t * 11)) : 0; if (s) { y.translate(0, -1.3); y.rotate(PI - .2 + .06 * sin(t * 6)); y.translate(0, 1.3); } else if (e.etat === 'charge' && e.t > .7) y.rotate(.22); else if (ch) y.translate(.05 * sin(t * 15), 0);
        for (const q of [-1, 1]) { const p = s ? .2 * sin(t * 7 + q) : 0; y.save(); y.translate(q * .75, -.55); y.rotate(q * .5 + p); forme(y, () => { y.moveTo(-.1, .1); y.lineTo(-.1, .62); y.lineTo(.1, .62); y.lineTo(.1, .1); }, CREME, .07); ovale(y, 0, -.05, .42, .5, '#c9792b', .08); boite(y, -.17, .42, .34, .16, .04, GIVRE, .05); y.restore(); }
        ovale(y, 0, -1.35, 1.42, 1.1, '#d98a35', .1); y.fillStyle = '#f0bd7d'; y.beginPath(); y.ellipse(-.45, -1.85, .5, .22, -.4, 0, 7); y.fill(); y.strokeStyle = '#a3561c'; y.lineWidth = .05; y.beginPath(); for (const [a, b] of [[-.9, -1], [-.6, -.7], [.1, -.55], [-.2, -1.1], [-1, -1.4]]) { y.moveTo(a, b); y.lineTo(a + .12, b - .06); } y.stroke();
        for (const q of [-1, 1]) { y.save(); y.translate(q * 1.15, -1.5); y.rotate(q * (.6 + .25 * sin(t * (s ? 14 : 4)))); ovale(y, 0, .25, .26, .5, '#c9792b', .08); y.restore(); }
        for (const a of [.28, .82]) if (s) forme(y, () => { y.moveTo(a - .14, -1.7); y.lineTo(a + .14, -1.42); y.moveTo(a + .14, -1.7); y.lineTo(a - .14, -1.42); }, null, .08); else { oeil(y, a, -1.55, .24, 1, e.etat === 'saute' ? .8 : 0); forme(y, () => { y.moveTo(a - .28, a < .5 ? -1.98 : -1.78); y.lineTo(a + .24, a < .5 ? -1.8 : -1.98); }, null, .1); }
        forme(y, () => { y.moveTo(.42, -1.12); y.lineTo(.98, -1.2 - j); y.lineTo(.92, -.98 + j); y.closePath(); }, '#ffd447', .06); forme(y, () => y.ellipse(.5, -.92, .1, .2, .2, 0, 7), '#e0267d', .05);
        if (!e.nue && e.pv > 11) { boite(y, -1.75, -2.75, 3.5, 2.75, .28, '#8be4ee66', .08); y.fillStyle = '#ffffffaa'; y.beginPath(); y.roundRect(-1.5, -2.5, .16, 1.4, .08); y.roundRect(-1.2, -2.5, .1, .7, .05); y.fill(); y.save(); y.scale(e.dir, 1); y.rotate(-.1); boite(y, -1.35 * e.dir - .5, -.75, 1, .42, .06, CREME, .05); mots(y, '2019', -1.35 * e.dir, -.53, .32, '#c93c32'); y.restore(); }
        if (s) for (let i = 0; i < 3; i++) mots(y, '★', cos(t * 3 + i * 2.1) * .7, .5 + sin(t * 3 + i * 2.1) * .2, .4, '#ffd447');
      },
      async gagne(e) { await m.dire([[DINDE, '...Chu dégelée.'], [DINDE, 'Chu libre. Chu... ben molle.'], [null, '(Est de 2019. Personne ose la manger. On la salue.)']]); gens.push({ type: 'pouvoir', quoi: 'sechoir', x: salle.X + 17, y: salle.Y + 12, t: 0, cle: 'O4:sechoir' }); m.son('Victoire'); gicler(salle.X + 17, salle.Y + 11.3, 24, ['#ffd447', CREME], 6); } },
    frimasse: { nom: 'Frimasse', pv: 30, D: .9, H: 1.5, intro: () => [[FRIMASSE, 'FERME... LA... PORTE.'], ['moi', 'Quoi ?'], [FRIMASSE, 'TU FAIS... SORTIR... LE FROID.'], ['moi', "Attends. C'est-tu TOI qui pogne les mitaines ?"], [FRIMASSE, "JE LES GARDE. PAR PAIRES. COMME DU MONDE."]],
      pas(e, dt) {
        const X = salle.X, Y = salle.Y, rage = e.pv <= 15; e.t += dt; e.mains ??= [{ x: X + 3, y: Y + 5, etat: '' }, { x: X + 10, y: Y + 4, etat: '' }]; heros.vent = 0;
        // on le fait fondre, pis là on voit la carotte
        if (e.nu > 0) { e.nu -= dt; if (e.nu <= 0) { e.gel = 1; m.son('Glace'); texteVole(e.x + 1.5, e.y - 3, 'Y regèle !', GIVRE); } }
        if (heros.seche && !(e.nu > 0) && heros.x < X + 14.5 && heros.dir < 0 && heros.y > Y + 5) { e.gel -= dt / 1.5; if (random() < dt * 20) poussieres.push({ x: e.x + rnd(-1, 2.4), y: e.y - rnd(0, 3), vx: 0, vy: 1, vie: .6, t: 0, c: GLACE, l: .12 }); if (e.gel <= 0) { e.nu = 6; m.son('Goutte'); m.afficher('LA CAROTTE !', 'Gratte-la !', 1600); } }
        for (const [i, q] of e.mains.entries()) {
          q.t = (q.t || 0) + dt; const bx = X + 3.5 + i * 6.5, by = Y + 4 + .4 * sin(temps * 2 + i * 2);
          if (q.etat === '') { q.x += (bx - q.x) * min(1, dt * 3); q.y += (by - q.y) * min(1, dt * 3); }
          else if (q.etat === 'vise') { q.x += (heros.x - q.x) * min(1, dt * 6); q.y += (Y + 3.4 - q.y) * min(1, dt * 7); if (q.t > .85) { q.etat = 'tombe'; q.t = 0; } }
          else if (q.etat === 'tombe') { q.y += 30 * dt; if (q.y >= Y + 11.9) { q.y = Y + 11.9; q.etat = 'posee'; q.t = 0; m.secouer(12); m.son('Boum', { fort: .8 }); onde(q.x - 1, Y + 12, -1); onde(q.x + 1, Y + 12, 1); } }
          else if (q.t > .75) q.etat = ''; if (q.etat !== 'posee' && abs(heros.x - q.x) < 1.1 && heros.y > q.y - 1.7 && heros.y - 1.3 < q.y) souffrir(1, q.x);
        }
        if (e.etat === '') { if (e.t > (rage ? .8 : 1.3)) { e.t = 0; e.n = ((e.n ?? -1) + 1) % 5; e.etat = ['claque', 'grele', 'claque', 'souffle', 'claque'][e.n]; e.fait = 0; } }
        else if (e.etat === 'claque') { const max_ = rage ? 3 : 2; if (e.fait < max_ && e.t > e.fait * (rage ? .85 : 1.15)) { const q = e.mains[e.fait % 2]; q.etat = 'vise'; q.t = 0; e.fait++; } if (e.fait >= max_ && e.t > max_ * 1.15 + .9) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'grele') { if (e.fait < (rage ? 9 : 6) && e.t > e.fait * .28) { naitre('glacon', borner(e.fait % 2 ? heros.x + rnd(-1, 1) : X + rnd(9, 32), X + 9, X + 32), Y + 1, { etat: 'brasse', t: 0, y: Y + 1.9, jetable: 1 }); e.fait++; } if (e.t > 3.3) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'souffle') { m.ambiance('Blizzard', .5); if (e.t > .7) { heros.vent = 3.6; if (random() < .7) poussieres.push({ x: e.x + 3, y: Y + rnd(2, 12), vx: rnd(14, 22), vy: 0, g: 0, vie: 1.2, t: 0, c: GIVRE, l: .1 }); if (e.t > .9 + e.fait * .62 && e.t < 4) { tirs.push({ quoi: 'neige', x: e.x + 3, y: Y + (e.fait % 2 ? 9.1 : 11.5), vx: 10.5, vy: 0, g: 0, r: .42, vie: 3, cassable: 1 }); e.fait++; m.son('Neige'); } } if (e.t > 4.4) { e.etat = ''; e.t = 0; m.ambiance('Blizzard', 0); } }
        if (heros.x < X + 8.3 && heros.x > X) souffrir(1, X);
      },
      touche(e, n, avec) { if (avec === 'seche') return; if (!(e.nu > 0)) { m.son('Glace', { fort: .5 }); if (random() < .5) texteVole(e.x + 1, e.y - 2.4, 'Gelé dur', GIVRE); return; } if (cogne(e, n)) vaincre(e); },
      face(y, e, t) {
        for (const c of [NUIT, GIVRE]) { y.fillStyle = c; y.beginPath(); const o = c === NUIT ? .2 : 0; for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI, r = 1.15 + .25 * sin(i * 2.7) + o + .05 * sin(t * 2 + i); y.moveTo(2.9 * cos(a) + r, 3.1 * sin(a)); y.arc(2.9 * cos(a), 3.1 * sin(a), r, 0, 7); } y.moveTo(3.3, 0); y.ellipse(0, 0, 3.2, 3.4, 0, 0, 7); y.fill(); }
        y.fillStyle = '#c8f2f8'; for (const [a, b, r] of [[-2.2, 1.7, .5], [1.5, 2.4, .6], [-1.6, -2.6, .4], [2.3, -1.6, .35]]) { y.beginPath(); y.arc(a, b, r, 0, 7); y.fill(); }
        const col = e.nu > 0 ? .5 : 0; for (const q of [-1, 1]) { const a = q * 1.25 + .5; ovale(y, a, -.9, .62, .72 - col * .3, NUIT, 0); ovale(y, a + .2, -.85, .2, .24, e.nu > 0 ? '#ffd447' : '#4aa8ea', 0); forme(y, () => { y.moveTo(a - .8, -1.95 + (q < 0 ? -.1 : .35)); y.lineTo(a + .8, -1.95 + (q < 0 ? .35 : -.1)); }, null, .26); }
        const o = e.etat === 'souffle' ? 1 : .35 + .1 * sin(t * 3); forme(y, () => { y.ellipse(.6, 2 + .2 * o, 1.35, .35 + .55 * o, 0, 0, 7); }, NUIT, .1); y.fillStyle = GLACE; for (let i = 0; i < 5; i++) { y.beginPath(); y.moveTo(-.5 + i * .5, 1.75 - .3 * o); y.lineTo(-.28 + i * .5, 2.1); y.lineTo(-.05 + i * .5, 1.75 - .3 * o); y.fill(); }
      },
      dessin(y, e, t) {
        y.save(); y.translate(-.2, -5.2); this.face(y, e, t); y.restore(); const nu = e.nu > 0; y.save(); y.translate(1.6, -1.0 - 2.2); y.rotate(.06 * sin(t * 3)); forme(y, () => { y.moveTo(-.5, -.36); y.lineTo(1.9, .1); y.lineTo(-.5, .42); y.quadraticCurveTo(-.8, 0, -.5, -.36); }, '#f2801e', .1); forme(y, () => { y.moveTo(.1, -.2); y.lineTo(.2, .02); y.moveTo(.7, .2); y.lineTo(.74, 0); }, null, .05, '#a3561c'); if (!nu) boite(y, -.75, -.62, 2.9, 1.25, .2, `rgba(139,228,238,${(.25 + .5 * max(0, e.gel)).toFixed(2)})`, .08); y.restore();
      },
      async gagne(e) { await m.dire([[FRIMASSE, 'LE FROID... SORT...'], [null, "(Frimasse fond. Dans la flaque : deux mitaines géantes. Pareilles. UNE PAIRE.)"], ['moi', '...Une paire.'], [null, '(Le passage du fond est ouvert. À gauche. Comme de raison.)']]); } },
  };
  async function vaincre(e) {
    if (e.vaincu) return; e.vaincu = true; tirs = []; heros.vent = 0; m.ambiance('Blizzard', 0); for (const q of gens) if (q.type === 'bibitte') q.fini = true; m.figer(.25); m.secouer(18); m.son('Boum'); musiqueDe(''); m.gelArriere(1);
    for (let i = 0; i < 6; i++) { gicler(e.x + rnd(-1.5, 1.5), e.y - rnd(0, 3), 24, [GIVRE, GLACE, CREME], 8); await pause(150); }
    e.fini = true; bossActif = null; drapeaux.add('boss:' + e.quoi); ouvrirPortes(); m.son('Victoire'); await pause(500); heros.vie = heros.vieMax; await BOSS[e.quoi].gagne(e); m.gelArriere(-1); musiqueDe(salle.ligne); sauver();
  }
  // Les portes de boss : des barrières de métro qui se ferment en arrière de toi
  const portes = []; const fermerPorte = (x, y0, h) => { for (let j = 0; j < h; j++) if (tuile(x, y0 + j) !== 'H') { portes.push([x, y0 + j, tuile(x, y0 + j)]); poser(x, y0 + j, 'H'); } m.son('Tiroir'); }, ouvrirPortes = () => { for (const [x, y, c] of portes.splice(0)) poser(x, y, c); m.son('Tiroir', { fort: .6 }); };

  // ── Les affaires ──
  function interagir(doux_) {
    const h = heros; let o = null, dm = 1.5; for (const q of gens) if (['pnj', 'pancarte', 'station'].includes(q.type) || q.type === 'gele' && q.fondu) { const e = abs(q.x - h.x) + abs(q.y - h.y) * 1.5; if (e < dm) { dm = e; o = q; } } if (!o) return false;
    if (o.type === 'pnj' || o.type === 'gele') { o.dir = -vers(o) * -1; m.gelArriere(1); jaser[o.qui]().finally(() => m.gelArriere(-1)); }
    else if (o.type === 'pancarte') m.dire(PANCARTES[o.cle].map(l => [null, typeof l === 'function' ? l() : l])); else if (o.type === 'station') guichet(o); return true;
  }
  async function guichet(o) {
    m.gelArriere(1); heros.depart = { x: o.x, y: o.y }; heros.vie = heros.vieMax; sauver(); m.son('Tinte', { fort: .5 });
    const liste = objets.filter(q => q.type === 'station' && visites.has(q.salle) && q.nom !== o.nom), r = await m.dire([[HAUTPARLEUR, hasard(ANNONCES)], [null, `Station ${o.nom}. Tout est sauvé, tes mitaines sont sèches.${liste.length ? " Tu t'en vas où ?" : ''}`]], liste.length ? { choix: [...liste.map(q => q.nom), 'Nulle part'] } : {});
    if (liste[r]) await embarquer(liste[r]); m.gelArriere(-1);
  }
  async function embarquer(q) {
    await m.iris(false, ecranX(heros.x), ecranY(heros.y - .6), .4); scene = { quoi: 'train', t: 0, vers: q.nom }; m.son('Métro qui part'); musiqueDe('train'); await m.iris(true, W / 2, H / 2, .5); await pause(3600); await m.iris(false, W / 2, H / 2, .5); scene = null; placer(q.x, q.y); heros.depart = { x: q.x, y: q.y }; sauver();
  }
  function degeler(e) { e.fondu = true; m.son('Glace'); gicler(e.x, e.y - .8, 40, [GLACE, GIVRE], 7); m.gelArriere(1); m.dire([[7, "..."], [7, "J'étais en veille."], ['moi', "T'étais GELÉ."], [7, "C'est ça. En veille. Tiens, j'ai trouvé une mitaine. C'est pas la bonne. C'est jamais la bonne."]]).then(() => mitaine('H:simon')).finally(() => m.gelArriere(-1)); }
  async function mitaine(cle) { drapeaux.add(cle); heros.vieMax++; heros.vie = heros.vieMax; m.son('Victoire', { fort: .8 }); heros.montre = 'mitaine'; const n = heros.vieMax; m.afficher('Une mitaine perdue !', n >= 11 ? '11 sur 12. La douzième est dans ton char.' : `${n} sur 12. Pas une pareille.`, 2800); m.gelArriere(1); await pause(1900); heros.montre = null; m.gelArriere(-1); sauver(); }
  async function pouvoir(o) {
    const [gros, petit, comment] = POUVOIRS[o.quoi]; drapeaux.add(o.quoi); o.fini = true; heros.montre = o.quoi; heros.vx = 0; m.gelArriere(1); musiqueDe(''); m.son('Victoire'); m.afficher(gros, petit, 3400); await pause(2900); heros.montre = null; await m.dire([[null, comment()]]); m.gelArriere(-1); musiqueDe(salle.ligne); sauver();
  }
  function pasAffaire(q, dt) {
    const h = heros; q.t = (q.t || 0) + dt; if (q.eclat > 0) q.eclat -= dt;
    if (q.type === 'bibitte') { q.naissance = min(1, q.naissance + dt * 4); if (q.naissance < .6 && q.quoi !== 'glacon') return; q.t -= dt; BIBITTES[q.quoi].pas(q, dt); if (q.jetable && q.etat === 'casse') q.fini = true; if (q.etat !== 'casse' && !(q.quoi === 'glacon' && q.etat !== 'tombe') && !(q.quoi === 'cone' && q.vu) && abs(h.x - q.x) < q.D + h.D - .05 && h.y > q.y - q.H + .08 && h.y - h.H < q.y - .05) souffrir(1, q.x); }
    else if (q.type === 'boss') { if (q.vaincu || q.t < 0) return; q.t -= dt; BOSS[q.quoi].pas(q, dt); if (q.quoi === 'dinde' && q.etat !== 'sonnee' && abs(h.x - q.x) < q.D + h.D - .15 && h.y > q.y - q.H + .2 && h.y - h.H < q.y) souffrir(1, q.x); }
    else if (q.type === 'choco') { q.vy = min((q.vy || 0) + 24 * dt, 12); avancer(q, 0, q.vy * dt) && (q.vy = 0); if (q.t > 12) q.fini = true; if (abs(h.x - q.x) < .75 && abs(h.y - .5 - q.y + .2) < 1) { q.fini = true; h.vie = min(h.vieMax, h.vie + 1); m.son('Gorgée', { fort: .7 }); texteVole(q.x, q.y - 1, 'Chocolat chaud !', '#ff8fb0'); } }
    else if (q.type === 'mitaine' && !q.fini && abs(h.x - q.x) < .8 && abs(h.y - q.y) < 1.2) { q.fini = true; mitaine(q.cle); }
    else if (q.type === 'pouvoir' && !q.fini && q.t > .4 && abs(h.x - q.x) < .7 && abs(h.y - q.y) < 1.2) pouvoir(q);
  }
  function pasTir(t, dt) {
    const h = heros; t.vie -= dt; if (t.vie <= 0) t.fini = true; if (t.retour) { t.vx += t.a * dt * 1.15; t.tour = (t.tour || 0) + dt * 15; if (sign(t.vx) === sign(t.a) && abs(t.x - t.retour.x) < .8) t.fini = true; } t.vy += (t.g || 0) * dt; t.x += t.vx * dt; t.y += t.vy * dt;
    if (t.sol ? plein(t.x + sign(t.vx) * .3, t.y - .4) || !plein(t.x, t.y + .2) : !t.retour && plein(t.x, t.y)) { t.fini = true; gicler(t.x, t.y - .2, 6, [GIVRE, CREME], 3); }
    if (abs(h.x - t.x) < h.D + t.r * .8 && h.y > t.y - t.r - (t.sol ? .35 : 0) && h.y - h.H < t.y + t.r * .8) { souffrir(1, t.x); if (!t.sol && !t.retour) t.fini = true; }
  }

  // ── Changer de pièce ──
  function placer(x, y) { const h = heros; Object.assign(h, { x, y, vx: 0, vy: 0, boule: false, vie: h.vieMax, invul: .8, recul: 0, ruee: 0, vent: 0, sol: true, sur: { x, y } }); if (bossActif || portes.length) { bossActif = null; ouvrirPortes(); } salle = null; entrer(salleA(x, y), true); cadrer(1); m.iris(true, ecranX(x), ecranY(y - .6), .6); }
  function entrer(id, direct) {
    const s = SALLES[id]; if (!s || s === salle) return; if (portes.length) { bossActif = null; ouvrirPortes(); } const neuve = !visites.has(id); salle = s; visites.add(id); gens = []; tirs = []; fonte = {}; heros.vent = 0; if (!direct) bougeCam = .5;
    for (const o of objets) if (o.salle === id) {
      if (o.type === 'nid') { naitre(o.quoi, o.x, o.y); continue; } if (o.type === 'mitaine' && d(o.cle) || o.type === 'pouvoir' && d(o.quoi)) continue;
      if (o.type === 'boss') { if (!d('boss:' + o.quoi)) { const B = BOSS[o.quoi]; bossActif = { type: 'boss', quoi: o.quoi, x: o.x, y: o.y, D: B.D, H: B.H, pv: B.pv, pvMax: B.pv, vx: 0, vy: 0, dir: 1, t: -1, etat: '', gel: 1, nu: 0, traverse: 0 }; gens.push(bossActif); presenter(B); } continue; }
      const q = { ...o, t: 0, dir: 1 }; if (q.type === 'pnj' || q.type === 'gele') { q.corps = Sestosol.nouvelle(0, 0, { tete: q.tete < Sestosol.tetes.length ? q.tete : 9, dir: 1 }); q.g = random() * 9; } if (q.type === 'gele') q.fondu = d('H:simon'); if (q.type === 'alu') q.ouvert = d('fin'); gens.push(q);
    }
    if (id === 'O4' && d('boss:dinde') && !d('sechoir')) gens.push({ type: 'pouvoir', quoi: 'sechoir', x: s.X + 17, y: s.Y + 12, t: 0 });
    const st = objets.find(o => o.type === 'station' && o.salle === id); if (st) { heros.depart = { x: st.x, y: st.y }; if (neuve) sauver(); }
    if (neuve || st) m.afficher(s.nom, neuve ? { verte: 'Ligne verte', orange: 'Ligne orange', bleue: 'Ligne bleue', jaune: 'Ligne jaune', pain: 'Toutes les lignes se croisent icitte' }[s.ligne] : '', 1900); if (!bossActif) musiqueDe(s.ligne);
  }
  async function presenter(B) {
    m.gelArriere(1); await pause(650); const s = salle; fermerPorte(s.X + s.L - 1, s.Y + 8, 4); if (B === BOSS.frimasse) fermerPorte(s.X, s.Y + 8, 4); if (heros.x > s.X + s.L - 1.6) heros.x = s.X + s.L - 1.6; musiqueDe('boss'); await m.dire(B.intro()); m.afficher(B.nom, '', 1700); if (bossActif) bossActif.t = 0; m.gelArriere(-1);
  }
  async function finale(o) {
    m.gelArriere(1); musiqueDe(''); m.ambiance('Séchoir', 0); m.son('Couvercle'); gicler(o.x, o.y - 1, 60, ['#c9d5da', '#9fb0b6', GIVRE], 8); m.secouer(8); await pause(1400); const LUI = { nom: '???', timbre: .62, dessiner: (y, t, j) => ancetre(y, 0, 34, 136, t, j) }, NOMME = { ...LUI, nom: 'Le Premier Sesto' };
    await m.dire([[null, "(L'alu s'ouvre. Ça fume. Y'a quelqu'un.)"], [LUI, '...'], [LUI, "C'est-tu prêt ?"], ['moi', 'Quoi, ça ?'], [LUI, 'Le souper.'], ['moi', "T'es qui, toi ?"], [NOMME, "Chu le Premier Sesto. J'me suis couché deux minutes, au party de 74."], ['moi', "...T'as ma face."], [NOMME, "Non, mon p'tit. C'est TOI qui as MA face. Tout le monde a ma face. Tu regarderas dans l'album."], [NOMME, 'Coudonc. Y fait ben chaud, icitte.'], [NOMME, "Qui c'est qui a laissé la porte ouverte ?"], ['moi', '...'], [NOMME, 'FERME LA PORTE, TU FAIS SORTIR LE FROID !']]);
    drapeaux.add('fin'); scene = { quoi: 'fin', t: 0 }; m.son('Frigo qui ferme'); await pause(1900); m.son('Métro qui part'); musiqueDe('fin'); trophee('metrovania'); scene.generique = 0; await pause(12500); await m.iris(false, W / 2, H / 2, .6); scene = null; const s = objets.find(q => q.nom === 'Le-Fond'); placer(s.x, s.y); heros.depart = { x: s.x, y: s.y }; sauver(); m.gelArriere(-1);
  }

  // ── Une fraction de seconde de congélateur ──
  function pas(dt) {
    temps += dt; if (m.appuye('M')) { planOuvert = !planOuvert; m.son('Interrupteur'); m.afficher('', '', 0); } if (planOuvert || scene || pris) return;
    pasHeros(dt); const id = salleA(heros.x, heros.y); if (id && id !== salle.id) entrer(id);
    for (const q of gens) pasAffaire(q, dt); for (const t of tirs) pasTir(t, dt); gens = gens.filter(q => !q.fini); tirs = tirs.filter(t => !t.fini); cadrer(dt);
  }

  // ── L'image ──
  const ecranX = x => (x - cam.x) * T + W / 2, ecranY = y => (y - cam.y) * T + H / 2;
  let viseX = 0, viseY = 0, avance = 0;
  function cadrer(dt) {
    const vx = W / T / 2, vy = H / T / 2, s = salle, f = dt >= 1 ? 1 : 1 - Math.exp(-dt * (bougeCam > 0 ? 7 : bossActif ? 4.5 : 8)); bougeCam = max(0, bougeCam - dt); // La caméra regarde un peu en avant, mais elle vire pas de bord à chaque pas ; devant un boss, elle bouge presque pus
    avance += (heros.dir * 1.3 - avance) * (1 - Math.exp(-dt * 1.4)); const dx = heros.x + avance - viseX, marge = bossActif ? 3.4 : .7; if (dt >= 1 || abs(dx) > 14) viseX += dx; else if (abs(dx) > marge) viseX += dx - Math.sign(dx) * marge;
    let x = viseX;
    const e = heros.y - 1.4 - viseY; if (heros.sol || dt >= 1 || abs(e) > 9) viseY += e; else if (e < -2.4) viseY += e + 2.4; else if (e > .5) viseY += e - .5;
    let y = viseY;
    x = s.L < vx * 2 ? s.X + s.L / 2 : borner(x, s.X + vx, s.X + s.L - vx); y = s.H < vy * 2 ? s.Y + s.H / 2 : borner(y, s.Y + vy, s.Y + s.H - vy); cam.x += (x - cam.x) * f; cam.y += (y - cam.y) * (heros.sol || heros.vy > 14 ? f : f * .45);
  }
  const local = (x, X, Y, f, e = 1) => { x.save(); x.translate(ecranX(X), ecranY(Y)); x.scale(T * e, T * e); x.lineJoin = x.lineCap = 'round'; f(x); x.restore(); };
  function peindreBloc(y, bx, by) {
    const X = bx * 8, Y = by * 8; y.translate(-X, -Y);      // on dessine un peu plus large que le morceau : pas de ligne entre les deux
    const tous = f => { for (let b = Y - 1; b <= Y + 8; b++) for (let a = X - 1; a <= X + 8; a++) f(a, b, tuile(a, b)); }, dur = (a, b) => tuile(a, b) === '#';
    tous((a, b, c) => { if (c === '#') pave(y, a, b, dur); });
    tous((a, b, c) => { if (c === '#' && hache(a, b) > .82 && a % 3 === 0 && dur(a - 1, b) && dur(a + 1, b) && !(dur(a, b - 1) && dur(a, b + 1)) && SALLES[salleA(a + .5, b + .5)]?.ligne === 'orange') { const s = hasardFixe(['?', '2017', '??', 'ROSBIF ?', '1998', 'PAS À CLAUDE'], a, b), l = .34 + s.length * .115; y.save(); y.translate(a + .5, b + (dur(a, b - 1) ? .4 : .68)); y.rotate(.12 * (hache(b, a) - .5)); boite(y, -l / 2, -.19, l, .38, .05, CREME, .04); mots(y, s, 0, .01, .2, '#7a2f1a'); y.restore(); } });
    // les contours, pis la croûte de neige sur le dessus, pis les glaçons en dessous
    tous((a, b, c) => {
      if (c !== '#') return; y.lineWidth = .11; y.strokeStyle = NUIT; y.beginPath(); if (!dur(a - 1, b)) { y.moveTo(a, b); y.lineTo(a, b + 1); } if (!dur(a + 1, b)) { y.moveTo(a + 1, b); y.lineTo(a + 1, b + 1); } if (!dur(a, b + 1)) { y.moveTo(a, b + 1); y.lineTo(a + 1, b + 1); } y.stroke();
      if (!dur(a, b + 1) && tuile(a, b + 1) === '.' && hache(a, b * 3) < .42) for (let i = 0; i < 2; i++) { const q = a + .2 + i * .38 + .2 * hache(a, i), l = .22 + .5 * hache(a * 3, b + i); forme(y, () => { y.moveTo(q - .1, b + 1); y.lineTo(q, b + 1 + l); y.lineTo(q + .1, b + 1); y.closePath(); }, '#8fd0dd', .045); }
    });
    tous((a, b, c) => { if (c !== '#' || dur(a, b - 1) || 'fg'.includes(tuile(a, b - 1))) return; const e = q => .23 + .07 * hache(q, b), A = dur(a - 1, b) && !dur(a - 1, b - 1) ? 0 : .07, B = dur(a + 1, b) && !dur(a + 1, b - 1) ? 0 : .07; y.beginPath(); y.moveTo(a - A, b + e(a)); y.lineTo(a - A, b - .05); y.quadraticCurveTo(a + .5, b - .13 - .06 * hache(a, 5), a + 1 + B, b - .05); y.lineTo(a + 1 + B, b + e(a + 1)); y.quadraticCurveTo(a + .75, b + .17 * hache(a, 9) + .3, a + .5, b + .24); y.quadraticCurveTo(a + .25, b + .17 * hache(a, 11) + .3, a - A, b + e(a)); y.fillStyle = GIVRE; y.fill(); y.lineWidth = .09; y.strokeStyle = NUIT; y.beginPath(); y.moveTo(a - A, b - .05); y.quadraticCurveTo(a + .5, b - .13 - .06 * hache(a, 5), a + 1 + B, b - .05); y.stroke(); });
    tous((a, b, c) => {
      if (c === '=') { boite(y, a - .01, b + .02, 1.02, .15, .03, '#dfe9ec', .06); for (let i = 0; i < 3; i++) forme(y, () => { y.moveTo(a + .17 + i * .33, b + .17); y.lineTo(a + .17 + i * .33, b + .36); }, null, .05, '#8f9ea5'); }
      if (c === 'f') { forme(y, () => y.roundRect(a + .02, b + .02, .96, .96, .2), '#f4fdff', .05, '#86bccb'); y.strokeStyle = '#a9dfe9'; y.lineWidth = .06; y.beginPath(); for (let i = 0; i < 4; i++) { const q = hache(a + i, b); y.moveTo(a + .15 + i * .2, b + .2 + q * .2); y.lineTo(a + .1 + i * .2 + q * .1, b + .62 + q * .2); } y.stroke(); }
      if (c === 'g') { forme(y, () => y.roundRect(a + .01, b + .01, .98, .98, .09), '#7fe0f0d0', .05, '#2f7f95'); y.fillStyle = '#ffffff80'; y.beginPath(); y.moveTo(a + .16, b + .5); y.lineTo(a + .5, b + .14); y.lineTo(a + .64, b + .14); y.lineTo(a + .16, b + .66); y.fill(); }
      if (c === '^') for (let i = 0; i < 3; i++) forme(y, () => { const q = a + .17 + i * .33; y.moveTo(q - .19, b + 1.02); y.lineTo(q + .05 * (hache(a, i) - .5), b + .22 + .3 * hache(a * 2, i)); y.lineTo(q + .19, b + 1.02); y.closePath(); }, i % 2 ? '#d8f7fb' : GLACE, .055);
      if (c === 'H') { boite(y, a + .22, b - .02, .56, 1.04, .05, b % 2 ? '#f2801e' : CREME, .07); }
    });
  }
  // Le remplissage dépend de la ligne : pois, paquets de viande, crème napolitaine, alu, pain tranché
  function pave(y, a, b, dur) {
    const s = SALLES[salleA(a + .5, b + .5)], l = s?.ligne ?? 'rien', q = hache(a, b); let creux = true; for (let j = -1; j <= 1 && creux; j++) for (let i = -1; i <= 1; i++) if (!dur(a + i, b + j)) { creux = false; break; }
    if (creux || l === 'rien') { y.fillStyle = '#1c1550'; y.fillRect(a - .01, b - .01, 1.02, 1.02); y.strokeStyle = '#2a2170'; y.lineWidth = .05; if (l === 'verte') { y.beginPath(); y.arc(a + .5, b + .5, .3, 0, 7); y.stroke(); } else if (l === 'bleue') { y.beginPath(); y.moveTo(a, b + .5); y.quadraticCurveTo(a + .25, b + .3, a + .5, b + .5); y.quadraticCurveTo(a + .75, b + .7, a + 1, b + .5); y.stroke(); } else if (l === 'jaune') { y.beginPath(); y.moveTo(a, b + q); y.lineTo(a + 1, b + 1 - q); y.stroke(); } else y.strokeRect(a + .12, b + .12, .76, .76); return; }
    if (l === 'verte') { y.fillStyle = '#2f8f4e'; y.fillRect(a, b, 1.02, 1.02); y.fillStyle = '#4fbf62'; for (let i = 0; i < 4; i++) { const u = a + .22 + .56 * (i % 2) + .1 * hache(a + i, b), v = b + .25 + .5 * (i >> 1) + .1 * hache(a, b + i); y.beginPath(); y.arc(u, v, .17, 0, 7); y.fill(); } y.fillStyle = '#a9e08a'; for (let i = 0; i < 4; i++) { const u = a + .22 + .56 * (i % 2) + .1 * hache(a + i, b), v = b + .25 + .5 * (i >> 1) + .1 * hache(a, b + i); y.beginPath(); y.arc(u - .05, v - .06, .05, 0, 7); y.fill(); } }
    else if (l === 'orange') { const c = ['#cf9f66', '#c8975c', '#d4a76f'][floor(hache(a >> 1, b >> 1) * 3)]; y.fillStyle = c; y.fillRect(a, b, 1.02, 1.02); y.strokeStyle = '#a06a34'; y.lineWidth = .05; y.beginPath(); if (a % 2 === 0) { y.moveTo(a + 1, b); y.lineTo(a + 1, b + 1); } if (b % 2 === 0) { y.moveTo(a, b + 1); y.lineTo(a + 1, b + 1); } y.stroke(); }
    else if (l === 'bleue') { const c = ['#7a4320', '#ffe9c4', '#ff8fb0'][((floor(b / 4) % 3) + 3) % 3]; y.fillStyle = c; y.fillRect(a, b, 1.02, 1.02); if (b % 4 === 3) { const n = ['#7a4320', '#ffe9c4', '#ff8fb0'][(floor(b / 4) + 1) % 3]; y.fillStyle = n; y.beginPath(); y.moveTo(a, b + 1.02); y.lineTo(a, b + .8); y.quadraticCurveTo(a + .25, b + .62, a + .5, b + .8); y.quadraticCurveTo(a + .75, b + .98, a + 1.02, b + .8); y.lineTo(a + 1.02, b + 1.02); y.fill(); } if (c === '#ff8fb0' && q > .5) { y.fillStyle = '#e0267d'; y.beginPath(); y.arc(a + q, b + .4, .06, 0, 7); y.fill(); } }
    else if (l === 'jaune') { y.fillStyle = '#b1c0c6'; y.fillRect(a, b, 1.02, 1.02); y.fillStyle = '#c2ced3'; y.beginPath(); y.moveTo(a, b); y.lineTo(a + q, b + .5); y.lineTo(a + 1, b); y.fill(); y.fillStyle = '#a4b4ba'; y.beginPath(); y.moveTo(a, b + 1); y.lineTo(a + q, b + .5); y.lineTo(a, b); y.fill(); y.fillStyle = '#d0dade'; y.beginPath(); y.moveTo(a + 1, b + 1); y.lineTo(a + q, b + .5); y.lineTo(a + 1, b + .3); y.fill(); }
    else { y.fillStyle = '#c48a49'; y.fillRect(a, b, 1.02, 1.02); boite(y, a + .03, b + .03, .94, .94, .24, '#d9a261', 0); boite(y, a + .11, b + .11, .78, .78, .17, '#ecc68c', 0); y.fillStyle = '#d9b077'; for (let i = 0; i < 4; i++) { y.beginPath(); y.arc(a + .28 + .45 * hache(a + i, b), b + .3 + .45 * hache(a, b + i), .035, 0, 7); y.fill(); } }
  }
  const hasardFixe = (l, a, b) => l[floor(hache(a * 5, b * 7) * l.length)];
  function perso(x, b, X, Y, taille, t, barbe) { b.l = taille * T; b.x = ecranX(X); b.y = 0; b.y = ecranY(Y) - Sestosol.demi(b); Sestosol.dessinerA(x, b, t, 1); tuque(x, b); if (barbe) barbeDe(x, b); }
  // Dans le congélo, tout le monde met sa tuque
  const TUQUES = ['#e0267d', '#45b8cb', '#f2801e', '#4fbf62', '#ffd447', '#b98be0'];
  function tuque(x, b) { const { l, h } = Sestosol.taille(b); x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(l, l); const y0 = -h / l / 2; x.lineJoin = 'round'; forme(x, () => { x.moveTo(-.4, y0 + .2); x.quadraticCurveTo(-.42, y0 - .24, 0, y0 - .27); x.quadraticCurveTo(.42, y0 - .24, .4, y0 + .2); x.closePath(); }, TUQUES[b.tete % 6], .055); boite(x, -.46, y0 + .1, .92, .2, .09, CREME, .055); ovale(x, 0, y0 - .32, .13, .13, CREME, .05); x.restore(); }
  function barbeDe(x, b) { const { l, h } = Sestosol.taille(b); x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(l, l); const k = h / l; x.fillStyle = GIVRE; x.strokeStyle = NUIT; x.lineWidth = .045; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-.36, k * .12); for (let i = 0; i < 6; i++) { const a = -.36 + i * .144; x.quadraticCurveTo(a + .03, k * .5 + .24 * sin((i + .5) / 6 * PI), a + .144, k * .36 + .12 * sin((i + 1) / 6 * PI)); } x.lineTo(.36, k * .12); x.quadraticCurveTo(.2, k * .2, .1, k * .17); x.quadraticCurveTo(0, k * .1, -.1, k * .17); x.quadraticCurveTo(-.2, k * .2, -.36, k * .12); x.fill(); x.stroke(); x.restore(); }
  function ancetre(y, a, b, l, t, jase) { const q = (ancetre.b ??= Sestosol.nouvelle(0, 0, { bras: .1, allure: 0 })); Object.assign(q, { tete: m.tete, x: a, y: b, l, dir: 1, a: .04 * sin(t * 1.6), bouche: jase ? .5 * abs(sin(t * 10)) : 0, mou: 1 }); Sestosol.dessinerA(y, q, t, 1); tuque(y, q); barbeDe(y, q); }

  function dessiner(x, dt, t) {
    W = m.W; H = m.H; x.clearRect(-40, -40, W + 80, H + 80); if (scene?.quoi === 'train') return dessinerTrain(x, dt, t); if (scene?.quoi === 'fin') return dessinerFin(x, dt, t); if (!salle) return;
    for (const p of poussieres) { p.t += dt; p.vy += (p.g ?? 9) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.souffle && plein(p.x, p.y)) p.t = p.vie; } poussieres = poussieres.filter(p => p.t < p.vie);
    const x0 = cam.x - W / T / 2, y0 = cam.y - H / T / 2, x1 = x0 + W / T, y1 = y0 + H / T, s = salle, h = heros;
    x.fillStyle = s.ligne === 'jaune' ? '#0b0a2ecc' : '#0d123f96'; x.fillRect(-40, -40, W + 80, H + 80);
    // le panier du congélo, loin en arrière
    x.strokeStyle = '#ffffff16'; x.lineWidth = max(2, T * .05); x.beginPath(); const pp = 3.2; for (let i = floor(x0 * .6 / pp); i * pp < x0 * .6 + W / T; i++) { const X = (i * pp - x0 * .6) * T; x.moveTo(X, 0); x.lineTo(X, H); } for (let i = floor(y0 * .6 / pp); i * pp < y0 * .6 + H / T; i++) { const Y = (i * pp - y0 * .6) * T; x.moveTo(0, Y); x.lineTo(W, Y); } x.stroke();
    for (const q of gens) if (['station', 'boite', 'alu'].includes(q.type)) DECORS[q.type](x, q, t);
    for (let b = floor(y0 / 8); b * 8 < y1; b++) for (let a = floor(x0 / 8); a * 8 < x1; a++) { if (a < 0 || b < 0 || a * 8 >= ML * UL || b * 8 >= MH * UH) continue; const c = m.morceau(`mv${a},${b},${versions[a + ',' + b] || 0}`, 8, 8, y => peindreBloc(y, a, b)), px = round(ecranX(a * 8)), py = round(ecranY(b * 8)); x.drawImage(c, px, py, round(ecranX(a * 8 + 8)) - px + 1, round(ecranY(b * 8 + 8)) - py + 1); }
    sloche(x, x0, y0, x1, y1, t);
    for (const q of gens) if (q.x > x0 - 5 && q.x < x1 + 5) dessinerAffaire(x, q, t); dessinerHeros(x, t); for (const q of tirs) dessinerTir(x, q, t);
    for (const p of poussieres) { const f = 1 - p.t / p.vie; if (p.texte) { x.globalAlpha = min(1, f * 2); x.font = `400 ${max(15, .42 * T)}px "Titan One", sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = .14 * T; x.strokeStyle = NUIT; x.strokeText(p.texte, ecranX(p.x), ecranY(p.y)); x.fillStyle = p.c; x.fillText(p.texte, ecranX(p.x), ecranY(p.y)); x.globalAlpha = 1; } else if (p.trainee) { x.globalAlpha = f * .6; x.fillStyle = '#e0267d'; x.beginPath(); x.ellipse(ecranX(p.x), ecranY(p.y), T * .5, T * .3 * f, 0, 0, 7); x.fill(); x.globalAlpha = 1; } else { x.globalAlpha = p.souffle ? f * .8 : 1; x.fillStyle = p.c; x.beginPath(); x.arc(ecranX(p.x), ecranY(p.y), p.l * T * (p.souffle ? 1.6 - f * .6 : f), 0, 7); x.fill(); x.globalAlpha = 1; } }
    if (s.id === 'J1' || s.id === 'J3') noirceur(x);
    // y neige, dans le congélo. Tout le temps. Doucement
    x.fillStyle = '#ffffffc0'; for (let i = 0; i < 46; i++) { const u = hache(i, 1), v = hache(i, 2), z = .4 + u, X = ((u * 1.7 + t * .012 * (v - .3) - cam.x * T / W * z * .5) % 1 + 1) % 1 * W, Y = ((v + t * .03 * z - cam.y * T / H * z * .5) % 1 + 1) % 1 * H; x.beginPath(); x.arc(X, Y, 1.2 + 2.2 * z * T / 100, 0, 7); x.fill(); }
    // en dehors de la pièce, on voit rien : c'est du frimas noir
    x.fillStyle = NUIT; const a = ecranX(s.X), b = ecranY(s.Y), c = ecranX(s.X + s.L), e = ecranY(s.Y + s.H); if (!(bougeCam > 0)) { if (a > 0) x.fillRect(-40, -40, a + 40, H + 80); if (c < W) x.fillRect(c, -40, W - c + 40, H + 80); if (b > 0) x.fillRect(-40, -40, W + 80, b + 40); if (e < H) x.fillRect(-40, e, W + 80, H - e + 40); }
    if (!m.parle) interface_(x, t); if (planOuvert) dessinerPlan(x, t);
  }
  function noirceur(x) { const h = heros, X = ecranX(h.x), Y = ecranY(h.y - .7), r = T * (h.seche ? 7.5 : 5.2), q = x.createRadialGradient(X, Y, T * 1.2, X, Y, r); q.addColorStop(0, '#0b062000'); q.addColorStop(.6, '#0b062080'); q.addColorStop(1, '#0b0620e6'); x.fillStyle = q; x.fillRect(-40, -40, W + 80, H + 80); }
  function sloche(x, x0, y0, x1, y1, t) {
    for (let b = max(0, floor(y0)); b < y1; b++) for (let a = max(0, floor(x0)); a < x1; a++) if (g[b]?.[a] === '~' && g[b][a - 1] !== '~') { let l = 1; while (g[b][a + l] === '~') l++; const haut = g[b - 1]?.[a] !== '~'; if (!haut) { x.fillStyle = '#1f6fd0'; x.fillRect(ecranX(a), ecranY(b) - 1, l * T, T + 1); continue; } x.beginPath(); x.moveTo(ecranX(a), ecranY(b + 1)); for (let i = 0; i <= l * 4; i++) x.lineTo(ecranX(a + i / 4), ecranY(b + .3 + .09 * sin(i * .9 + t * 2.1) + .05 * sin(i * .5 - t * 1.3))); x.lineTo(ecranX(a + l), ecranY(b + 1)); x.fillStyle = '#1f6fd0'; x.fill(); x.lineWidth = T * .16; x.strokeStyle = '#7fc4ff'; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= l * 4; i++) x.lineTo(ecranX(a + i / 4), ecranY(b + .3 + .09 * sin(i * .9 + t * 2.1) + .05 * sin(i * .5 - t * 1.3))); x.stroke(); x.fillStyle = '#bfe4ff'; for (let i = 0; i < l; i++) { const q = hache(a + i, b); x.fillRect(ecranX(a + i + .2 + .5 * q), ecranY(b + .55 + .3 * q + .04 * sin(t * 2 + i)), T * .16, T * .12); } }
  }
  const DECORS = {
    station(x, q, t) { // le quai : un bac à glaçons qui attend, le nom de la station, la borne
      const nom = 'STATION ' + q.nom.toUpperCase(); local(x, q.x, q.y, y => { const l = nom.length * .27 + 1; boite(y, -l / 2, -5.9, l, 1.15, .18, NUIT, .08, CREME); boite(y, -l / 2 + .1, -5.8, l - .2, .95, .12, LIGNES[salle.ligne], .05); mots(y, nom, 0, -5.31, .44, NUIT); for (const s of [-1, 1]) forme(y, () => { y.moveTo(s * (l / 2 - .5), -5.9); y.lineTo(s * (l / 2 - .5), -9); }, null, .1, '#8f9ea5');
        boite(y, -.45, -1.7, .9, 1.7, .14, '#4aa8ea', .08); boite(y, -.32, -1.55, .64, .55, .07, '#d8f7fb', .05); mots(y, 'M', 0, -1.26, .44, '#1f6fd0'); boite(y, -.28, -.8, .56, .1, .04, NUIT, 0); ovale(y, .18, -.52, .1, .1, '#ffd447', .04); }); },
    boite(x, q, t) { local(x, q.x, q.y, y => { y.rotate(-.04); boite(y, -3, -3.4, 6, 3.4, .1, '#e4473b', .1); boite(y, -2.75, -3.15, 5.5, 1.35, .08, '#ffd447', .07); mots(y, 'POGOS', 0, -2.45, 1.05, '#c93c32', '400 100px Oi, "Titan One"'); mots(y, '20 pogos*', -1.35, -1.3, .4, CREME); mots(y, '* il en restait un, pis tu le sais', 0, -.35, .24, CREME, '700 100px Nunito'); y.save(); y.translate(1.6, -1.2); y.rotate(.2); boite(y, -.75, -.38, 1.5, .76, .06, CREME, .06); mots(y, 'VIDE', 0, .02, .5, '#c93c32'); y.restore(); }); },
    alu(x, q, t) { const f = q.fonte || 0; local(x, q.x, q.y, y => { boite(y, -2.4, -.34, 4.8, .34, .08, '#8f9ea5', .08); if (q.ouvert) { for (const s of [-1, 1]) forme(y, () => { y.moveTo(s * .3, -.34); y.lineTo(s * 2, -.5); y.lineTo(s * 2.3, -1.5); y.lineTo(s * 1.4, -1.1); y.lineTo(s * 1, -1.6); y.closePath(); }, '#c9d5da', .08); return; } y.translate(0, -.34); const k = 1 + .015 * sin(t * 2); y.scale(k, k); forme(y, () => { for (let i = 0; i <= 16; i++) { const a = PI + i / 16 * PI, r = 1 + .13 * hache(i, 3); y.lineTo(1.6 * r * cos(a), 2.7 * r * sin(a)); } y.closePath(); }, '#b7c5ca', .1); for (let i = 0; i < 9; i++) { const a = -1.2 + .3 * i, b = -.4 - 1.8 * hache(i, 4); forme(y, () => { y.moveTo(a, b); y.lineTo(a + .4, b - .3); y.lineTo(a + .3, b + .2); y.closePath(); }, i % 2 ? '#e6edef' : '#8f9ea5', .03); } y.save(); y.rotate(-.08); boite(y, -.8, -1.35, 1.6, .55, .05, CREME, .05); mots(y, '???', 0, -1.06, .42, '#7a2f1a'); y.restore(); if (f > 0) { y.globalAlpha = f; y.fillStyle = '#ffd44766'; y.beginPath(); y.ellipse(0, -1.3, 1.9, 1.9, 0, 0, 7); y.fill(); } }); if (q.ouvert && !scene) { x.save(); ancetre(x, ecranX(q.x), ecranY(q.y - .34) - .84 * T, .95 * T, t, false); x.restore(); } },
  };
  function dessinMitaine(y, c, vide) { forme(y, () => { y.moveTo(-.26, .3); y.lineTo(-.3, -.12); y.quadraticCurveTo(-.3, -.5, 0, -.5); y.quadraticCurveTo(.24, -.5, .24, -.16); y.quadraticCurveTo(.42, -.34, .5, -.16); y.quadraticCurveTo(.52, .02, .22, .18); y.lineTo(.2, .3); y.closePath(); }, vide ? '#1b073688' : c, .09); boite(y, -.32, .24, .58, .22, .08, vide ? '#1b0736aa' : CREME, .08); }
  function dessinerAffaire(x, q, t) {
    if (q.type === 'pnj' || q.type === 'gele') {
      const b = q.corps; b.dir = q.dir; b.pas = 0; b.allure = 0; b.bras = .08 + .06 * sin(t * 1.3 + q.g); b.mou = 1 + .02 * sin(t * 2 + q.g); b.a = q.fondu === false ? .1 : .03 * sin(t * 1.1 + q.g); if (q.fondu === false) { b.bras = .9; b.mou = 1; } perso(x, b, q.x, q.y, .84, t);
      if (q.qui === 'chris') local(x, q.x + .85, q.y, y => { forme(y, () => { y.moveTo(0, 0); y.lineTo(0, -1.9); }, null, .12, '#8f9ea5'); forme(y, () => { for (let i = 0; i < 8; i++) y.lineTo(.5 * cos(i * PI / 4 + PI / 8), -2.2 + .5 * sin(i * PI / 4 + PI / 8)); y.closePath(); }, '#f2801e', .08); mots(y, 'LENT', 0, -2.18, .28, NUIT); });
      if (q.type === 'gele' && !q.fondu) local(x, q.x, q.y, y => { const f = q.fonte || 0; boite(y, -.95 + f * .1, -1.95 + f * .3, 1.9 - f * .2, 1.95 - f * .3, .15, '#7fe0f0a8', .08); y.fillStyle = '#ffffffb0'; y.beginPath(); y.moveTo(-.75, -.9); y.lineTo(-.2, -1.75); y.lineTo(.05, -1.75); y.lineTo(-.75, -.5); y.fill(); });
      if ((q.type === 'pnj' || q.fondu) && abs(heros.x - q.x) < 1.5 && abs(heros.y - q.y) < 1 && !m.parle) bulleA(x, q.x, q.y - 2, t); return;
    }
    // un boss s'écrase à peine quand tu le frappes : une face de sept cases qui sursaute à chaque coup, ça clignote
    if (q.type === 'bibitte' || q.type === 'boss') { const B = q.type === 'boss' ? BOSS[q.quoi] : BIBITTES[q.quoi], n = q.type === 'boss' ? 1 : q.quoi === 'glacon' ? 1 : q.naissance; local(x, q.x, q.y, y => { y.scale(n, n); if (q.eclat > 0) { const z = q.eclat / .12 * (q.type === 'boss' ? .012 : .07); y.scale(1 + z, 1 - z * .8); } B.dessin(y, q, t); }); if (q.quoi === 'frimasse') for (const [i, k] of (q.mains ?? []).entries()) local(x, k.x, k.y, y => { y.scale(i ? 2.6 : -2.6, 2.6); y.translate(-.1, -.42); y.rotate(k.etat === 'tombe' || k.etat === 'posee' ? PI : .1 * sin(t * 2)); dessinMitaine(y, '#c93c32'); }); return; }
    if (q.type === 'pancarte') { local(x, q.x, q.y, y => { boite(y, -.05, -.5, .1, .52, .02, '#8a5222', .05); boite(y, -.48, -1.12, .96, .66, .06, '#ffd447'); mots(y, '!', 0, -.78, .5, NUIT); }); if (abs(heros.x - q.x) < 1.5 && abs(heros.y - q.y) < 1 && !m.parle) bulleA(x, q.x, q.y - 1.6, t); }
    if (q.type === 'station' && abs(heros.x - q.x) < 1.5 && abs(heros.y - q.y) < 1 && !m.parle) bulleA(x, q.x, q.y - 2.2, t);
    if (q.type === 'mitaine') local(x, q.x, q.y - .65 + .1 * sin(t * 2.4), y => { y.fillStyle = '#ffd44744'; y.beginPath(); y.arc(0, 0, .62 + .05 * sin(t * 3), 0, 7); y.fill(); y.scale(.85, .85); y.rotate(.15 * sin(t * 1.7)); dessinMitaine(y, TUQUES[floor(q.x) % 6]); });
    if (q.type === 'choco') local(x, q.x, q.y, y => { y.scale(.75, .75); boite(y, -.26, -.5, .52, .5, .1, '#e0267d', .07); forme(y, () => y.arc(.3, -.26, .14, -1.4, 1.4), null, .08); ovale(y, 0, -.5, .24, .07, '#7a4320', .05); for (const s of [-.1, .1]) forme(y, () => { y.moveTo(s, -.62); y.quadraticCurveTo(s + .1 * sin(t * 4), -.78, s, -.94); }, null, .045, GIVRE); });
    if (q.type === 'pouvoir') { local(x, q.x, q.y, y => { boite(y, -.75, -.3, 1.5, .3, .08, '#8f9ea5', .08); boite(y, -.5, -.5, 1, .22, .06, '#c9d5da', .07); }); local(x, q.x, q.y - 1.25 + .1 * sin(t * 2.2), y => { y.save(); y.rotate(t * .5); y.fillStyle = '#ffd44755'; for (let i = 0; i < 8; i++) { y.rotate(PI / 4); y.beginPath(); y.moveTo(0, 0); y.lineTo(-.16, -1.05); y.lineTo(.16, -1.05); y.fill(); } y.restore(); icone(y, q.quoi, t); }); }
  }
  function bulleA(x, X, Y, t) { const a = ecranX(X), b = ecranY(Y) + 3 * sin(t * 4), r = max(13, .24 * T); x.fillStyle = CREME; x.strokeStyle = NUIT; x.lineWidth = r * .3; x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); x.fill(); x.fillStyle = NUIT; x.font = `400 ${r * 1.15}px "Titan One", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('…', a, b - r * .22); }
  function icone(y, q, t = 0) {
    if (q === 'mitaine') return dessinMitaine(y, '#e0267d');
    if (q === 'roulade') { y.rotate(t * 2); const te = Sestosol.tetes[m.tete % Sestosol.tetes.length], l = .8; y.drawImage(te.encree, -l / 2, -l * te.h / te.l / 2, l, l * te.h / te.l); }
    if (q === 'sechoir') sechoir(y); if (q === 'popsicle') for (const s of [-1, 1]) { boite(y, s * .17 - .05, .25, .1, .32, .03, '#e3c18c', .045); boite(y, s * .17 - .16, -.45, .32, .74, .15, s > 0 ? '#e0267d' : '#ff8fb0', .055); }
    if (q === 'carpette') { y.rotate(-.2); boite(y, -.6, -.2, 1.2, .4, .1, '#4a0f6b', .06); y.fillStyle = '#e0267d'; y.fillRect(-.5, -.1, 1, .08); y.fillStyle = '#ffd447'; y.fillRect(-.5, .04, 1, .06); boite(y, .36, -.08, .16, .16, .04, NUIT, 0); }
  }
  function sechoir(y) { boite(y, -.1, .05, .2, .42, .06, '#4a0f6b', .055); forme(y, () => { y.moveTo(-.34, -.2); y.quadraticCurveTo(-.46, .14, -.2, .16); y.lineTo(.42, .1); y.lineTo(.42, -.16); y.lineTo(-.1, -.26); y.closePath(); }, '#ff8fb0', .06); boite(y, .4, -.19, .12, .32, .03, NUIT, 0); }
  function dessinerHeros(x, t) {
    const h = heros, b = h.corps; b.tete = m.tete; x.globalAlpha = h.invul > 0 && !h.montre && !(h.ruee > 0) ? .62 + .2 * sin(t * 9) : 1;
    if (h.boule) { const te = Sestosol.tetes[m.tete % Sestosol.tetes.length], l = .84; local(x, h.x, h.y - .42, y => { y.rotate(h.tour); const k = l * te.h / te.l; y.drawImage(te.encree, -l / 2, -k / 2, l, k); }); x.globalAlpha = 1; return; }
    if (h.ruee > 0) local(x, h.x, h.y, y => { y.rotate(-.06 * h.dir); boite(y, -.95, -.18, 1.9, .2, .09, '#4a0f6b', .06); y.fillStyle = '#e0267d'; y.fillRect(-.8, -.13, 1.6, .06); });
    Object.assign(b, { dir: h.dir, pas: h.pas, allure: h.allure, bras: h.montre ? 1 : h.frappe > 0 ? .5 : h.sol ? .05 : .75, mou: h.mou, a: h.recul > 0 ? -.3 * h.dir : h.ruee > 0 ? .35 * h.dir : h.sol ? 0 : borner(h.vy * .012, -.2, .2) * h.dir, bouche: h.recul > 0 || h.ruee > 0 ? .6 : 0 }); perso(x, b, h.x, h.y + .03, .84, t); x.globalAlpha = 1;
    if (h.popsicle > 0) local(x, h.x, h.y + .25, y => { y.globalAlpha = h.popsicle / .3; icone(y, 'popsicle'); });
    if (h.seche || h.chaud > .02 && h.P.sechoir && m.tenu('C')) local(x, h.x, h.y - .72, y => { const haut = m.axe().y < -.5; if (haut) { y.translate(0, -.9); y.rotate(-PI / 2); } else { y.scale(h.dir, 1); y.translate(.55, 0); } sechoir(y); });
    if (h.frappe > 0) { const f = 1 - h.frappe / .22, s = h.sens, c = s === 'h' ? -PI / 2 : s === 'b' ? PI / 2 : h.dir > 0 ? 0 : PI, a = c + h.cote * h.dir * (-1.15 + 2.3 * doux(f * 1.3)); local(x, h.x, h.y - .7, y => { y.save(); y.globalAlpha = .55; y.fillStyle = GIVRE; const q = h.cote * h.dir > 0 ? -1.1 : 1.1; y.beginPath(); y.arc(0, 0, 1.75, a + min(0, q), a + max(0, q)); y.arc(0, 0, .85, a + max(0, q), a + min(0, q), true); y.fill(); y.restore(); y.rotate(a); y.translate(.45, 0); boite(y, 0, -.09, .72, .18, .07, '#c93c32', .055); forme(y, () => { y.moveTo(.7, -.12); y.lineTo(1.06, -.3); y.lineTo(1.14, .3); y.lineTo(.7, .12); y.closePath(); }, '#45b8cb', .06); boite(y, 1.05, -.33, .12, .66, .03, '#ffd447', .045); }); }
    if (h.montre) local(x, h.x, h.y - 2.3, y => { y.save(); y.fillStyle = '#ffd44766'; for (let i = 0; i < 8; i++) { y.rotate(PI / 4); y.beginPath(); y.moveTo(0, 0); y.lineTo(-.14, -1.1); y.lineTo(.14, -1.1); y.fill(); } y.restore(); icone(y, h.montre); });
  }
  function dessinerTir(x, q, t) {
    local(x, q.x, q.y, y => { if (q.quoi === 'fleuron') { y.rotate(t * 8); for (const [c, o] of [[NUIT, .05], ['#4fbf62', 0]]) { y.fillStyle = c; y.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; y.moveTo(.1 * cos(a) + .13 + o, .1 * sin(a)); y.arc(.1 * cos(a), .1 * sin(a), .13 + o, 0, 7); } y.fill(); } } if (q.quoi === 'boule') ovale(y, 0, 0, .27, .25, q.c, .055); if (q.quoi === 'neige') { ovale(y, 0, 0, .42, .42, GIVRE, .07); y.fillStyle = '#c8f2f8'; y.beginPath(); y.arc(-.1, .12, .14, 0, 7); y.fill(); }
      if (q.quoi === 'pilon') { y.rotate(q.tour || 0); boite(y, .1, -.09, .55, .18, .07, CREME, .055); ovale(y, .66, -.08, .1, .1, CREME, .05); ovale(y, .66, .08, .1, .1, CREME, .05); ovale(y, -.14, 0, .42, .3, '#c9792b', .07); } if (q.quoi === 'onde') { const s = sign(q.vx); forme(y, () => { y.moveTo(-.55 * s, 0); y.quadraticCurveTo(-.1 * s, -.2, .1 * s, -.85); y.quadraticCurveTo(.55 * s, -.5, .45 * s, 0); y.closePath(); }, GIVRE, .07); } });
  }

  // ── Ce qui est collé sur la vitre ──
  function interface_(x, t) {
    const h = heros, e = borner(H / 900, .74, 1.5), q = 42 * e, M = 16 * e; x.save(); x.lineJoin = 'round';
    const ecrire = (s, a, b, taille, c = CREME, al = 'left') => { x.font = `400 ${taille}px "Titan One", sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineWidth = taille * .32; x.strokeStyle = NUIT; x.strokeText(s, a, b); x.fillStyle = c; x.fillText(s, a, b); };
    ecrire('MITAINES', M, M + 12 * e, 21 * e, GLACE); const rang = max(4, floor((W - 110) / (q * .92))); for (let i = 0; i < h.vieMax; i++) { x.save(); x.translate(M + q * .42 + (i % rang) * q * .9, M + 54 * e + floor(i / rang) * q * 1.15); x.scale(q * .82, q * .82); dessinMitaine(x, TUQUES[(i * 5 + 1) % 6], i >= h.vie); x.restore(); }
    if (d('sechoir') && (h.chaud > .02 || h.surchauffe)) { const l = 150 * e, b = M + 86 * e + floor((h.vieMax - 1) / rang) * q * 1.15; x.fillStyle = NUIT; x.beginPath(); x.roundRect(M - 4, b - 4, l + 8, 20 * e, 8); x.fill(); x.fillStyle = h.surchauffe ? '#c93c32' : '#f6a329'; x.beginPath(); x.roundRect(M, b, max(6, l * h.chaud), 20 * e - 8, 5); x.fill(); }
    if (bossActif && !bossActif.vaincu) { const l = min(W * .6, 900), a = (W - l) / 2, b = H - 44 * e; ecrire(BOSS[bossActif.quoi].nom, W / 2, b - 24 * e, 26 * e, CREME, 'center'); x.fillStyle = NUIT; x.beginPath(); x.roundRect(a - 6, b - 6, l + 12, 26 * e, 10); x.fill(); x.fillStyle = '#4aa8ea'; x.beginPath(); x.roundRect(a, b, max(8, l * max(0, bossActif.pv) / bossActif.pvMax), 26 * e - 12, 6); x.fill(); } x.restore();
  }
  // Le plan du métro : la seule carte que tout le monde sait lire
  const TRACES = { verte: ['V1', 'V2', 'V3', 'V5', 'H'], orange: ['H', 'O1', 'O2', 'O3', 'O4'], bleue: ['H', 'B1', 'B2', 'B3', 'B4', 'B5'], jaune: ['H', 'J1', 'J2', 'J3', 'J4', 'J5'] };
  function dessinerPlan(x, t) {
    x.fillStyle = '#1b0736f2'; x.fillRect(-40, -40, W + 80, H + 80); const c = min(W * .92 / ML, H * .7 / MH / .62), hc = c * .62, a0 = (W - ML * c) / 2, b0 = (H - MH * hc) / 2 + H * .04, cx = s => a0 + (s.ux + s.lu / 2) * c, cy = s => b0 + (s.uy + s.hu / 2) * hc; x.lineJoin = x.lineCap = 'round';
    for (const k in SALLES) { const s = SALLES[k], vu = visites.has(k); x.fillStyle = vu ? LIGNES[s.ligne] + '44' : '#ffffff0a'; x.strokeStyle = vu ? LIGNES[s.ligne] : '#ffffff22'; x.lineWidth = max(1.5, c * .02); x.beginPath(); x.roundRect(a0 + s.ux * c + c * .05, b0 + s.uy * hc + hc * .08, s.lu * c - c * .1, s.hu * hc - hc * .16, c * .1); x.fill(); x.stroke(); }
    for (const l in TRACES) { x.strokeStyle = LIGNES[l]; x.lineWidth = c * .1; x.beginPath(); let debut = true; for (const k of TRACES[l]) { if (!visites.has(k)) { debut = true; continue; } const s = SALLES[k]; debut ? x.moveTo(cx(s), cy(s)) : x.lineTo(cx(s), cy(s)); debut = false; } x.stroke(); }
    const ecrire = (s, a, b, taille, coul) => { x.font = `400 ${taille}px "Titan One", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = taille * .34; x.strokeStyle = NUIT; x.strokeText(s, a, b); x.fillStyle = coul; x.fillText(s, a, b); };
    for (const o of objets) if (o.type === 'station' && visites.has(o.salle)) { const s = SALLES[o.salle]; x.fillStyle = CREME; x.strokeStyle = NUIT; x.lineWidth = c * .05; x.beginPath(); x.arc(cx(s), cy(s), c * (o.salle === 'H' ? .15 : .11), 0, 7); x.fill(); x.stroke(); ecrire(o.nom, cx(s), cy(s) + hc * .34, max(10, c * .13), CREME); }
    for (const o of objets) if (o.type === 'mitaine' && visites.has(o.salle) && !d(o.cle)) { const s = SALLES[o.salle]; x.save(); x.translate(cx(s) + s.lu * c * .32, cy(s) - hc * .22); x.scale(c * .2, c * .2); x.globalAlpha = .75 + .2 * sin(t * 3); dessinMitaine(x, '#e0267d'); x.restore(); }
    const X = a0 + heros.x / UL * c, Y = b0 + heros.y / UH * hc; x.fillStyle = '#e0267d'; x.strokeStyle = CREME; x.lineWidth = c * .03; x.beginPath(); x.arc(X, Y - hc * .05, c * .07 + c * .012 * sin(t * 4), 0, 7); x.fill(); x.stroke();
    x.font = `400 ${min(46, W * .058)}px Oi, "Titan One"`; x.textAlign = 'center'; x.fillStyle = '#ffd447'; x.fillText('Plan du réseau', W / 2, max(46, b0 - 26)); x.font = `700 ${min(20, W * .036)}px Nunito, sans-serif`; x.fillStyle = CREME; x.fillText(`Mitaines : ${heros.vieMax} sur 12`, W / 2, min(H - 18, b0 + MH * hc + 26));
  }
  // Le train : un bac à glaçons, avec du monde assis dedans
  function dessinerTrain(x, dt, t) {
    scene.t += dt; const s = scene.t, n = W > H ? 6 : 3, u = min(W / (n * 2.1 + 2.4), H / 8), y0 = H * (W > H ? .66 : .52); x.fillStyle = '#0b0620'; x.fillRect(-40, -40, W + 80, H + 80); for (let i = -1; i < W / u / 5 + 1; i++) { const a = ((i * 5 - s * 3.4) % (W / u + 5) + W / u + 5) % (W / u + 5) - 2.5; x.fillStyle = '#241a5c'; x.fillRect(a * u, y0 - 4.6 * u, .5 * u, 6.4 * u); x.fillStyle = '#ffd44733'; x.beginPath(); x.ellipse((a + 2.7) * u, y0 - 3.9 * u, .8 * u, .22 * u, 0, 0, 7); x.fill(); } x.fillStyle = '#8f9ea5'; x.fillRect(-40, y0 + 1.75 * u, W + 80, .16 * u);
    x.save(); x.translate(W / 2, y0 + .05 * u * sin(t * 7)); x.scale(u, u); x.lineJoin = 'round'; boite(x, -n * 1.05 - .5, -1.75, n * 2.1 + 1, 3.3, .5, '#4aa8ea', .13); boite(x, -n * 1.05 - .3, .55, n * 2.1 + .6, .32, .1, CREME, .06); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 2.1; boite(x, a - .85, -1.35, 1.7, 1.6, .28, '#d8f7fb', .1); boite(x, a - .72, -1.22, 1.44, 1.34, .2, '#8be4ee', 0); } for (const a of [-n * .8, -n * .35, n * .35, n * .8]) ovale(x, a, 1.55, .3, .3, NUIT, .08); x.restore();
    const total = Sestosol.tetes.length; for (let i = 0; i < n; i++) { const b = (scene.gens ??= [])[i] ??= Sestosol.nouvelle(0, 0, { tete: i === floor(n / 2) ? m.tete : (m.tete + 1 + i * 3) % total, bras: 0, allure: 0 }), a = W / 2 + (i - (n - 1) / 2) * 2.1 * u; x.save(); x.beginPath(); x.roundRect(a - .74 * u, y0 - 1.24 * u, 1.48 * u, 1.38 * u, .2 * u); x.clip(); b.l = .8 * u; b.x = a; b.y = y0 - .29 * u + .04 * u * sin(t * 7 + i); b.a = .05 * sin(t * 3 + i); Sestosol.dessinerA(x, b, t, 1); tuque(x, b); x.restore(); }
    x.textAlign = 'center'; x.lineJoin = 'round'; const L = [['Prochaine station', u * .5, CREME], [scene.vers, u * .95, '#ffd447']]; L.forEach(([s2, taille, c], i) => { taille = min(taille, W / (s2.length * .66)); x.font = `400 ${taille}px ${i ? 'Oi, ' : ''}"Titan One"`; x.lineWidth = taille * .26; x.strokeStyle = NUIT; const Y = H * .15 + i * u * 1.05; x.strokeText(s2, W / 2, Y); x.fillStyle = c; x.fillText(s2, W / 2, Y); });
  }
  // La fin : les portes se ferment
  function dessinerFin(x, dt, t) {
    scene.t += dt; const f = min(1, scene.t / 1.1), k = f * f * (3 - 2 * f); x.fillStyle = '#0b0620'; x.fillRect(-40, -40, W + 80, H + 80); const u = H / 9; for (const s of [-1, 1]) { x.save(); x.translate(W / 2 + s * (W / 2 + 20) * (1 - k), 0); x.scale(s, 1); x.fillStyle = '#4aa8ea'; x.fillRect(0, -40, W / 2 + 60, H + 80); x.fillStyle = CREME; x.fillRect(0, H * .68, W / 2 + 60, u * .4); x.lineWidth = u * .12; x.strokeStyle = NUIT; x.beginPath(); x.moveTo(0, -40); x.lineTo(0, H + 40); x.stroke(); x.fillStyle = '#12123f'; x.beginPath(); x.roundRect(u * .5, u * .9, min(W / 2 - u, u * 5), H * .5, u * .4); x.fill(); x.stroke(); x.restore(); }
    if (scene.generique === undefined) return; scene.generique += dt; const q = scene.generique, L = ['Les Aventures du', 'Sesto surgelé', 'Symphonie de la sloche', '', 'Usager : ' + m.nomDe(m.tete), 'Dinde : de 2019', 'Musique de métro : Jean-Emilie', 'Cônes : ' + (17 + (temps | 0) % 40) + ', pis ça monte', '', `Mitaines retrouvées : ${heros.vieMax} sur 12`, heros.vieMax >= 11 ? 'La douzième est dans ton char.' : 'Les autres sont en dessous du banc.', '', 'Le souper est prêt.', 'Personne a répondu.', '', 'Terminus. Tout le monde descend.'];
    x.fillStyle = '#1b0736b0'; x.fillRect(-40, -40, W + 80, H + 80); const e = min(u * .55, W / 17); L.forEach((s, i) => { const y = H + 40 + i * e * 1.35 - q * e * 2.6; if (y < -60 || y > H + 60) return; const g_ = i < 2; x.font = `400 ${e * (g_ ? 1.15 : .8)}px ${g_ ? 'Oi, ' : ''}"Titan One"`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = e * .22; x.strokeStyle = NUIT; x.strokeText(s, W / 2, y); x.fillStyle = g_ ? '#ffd447' : i > 8 && i < 11 ? GLACE : CREME; x.fillText(s, W / 2, y); });
  }

  // ── La toune : tout part des trois notes du métro (la, ré, la) ──
  function partition(o, p, t) {
    const s = p % 16, mes = floor(p / 16), acc = [0, 0, 1, 0, 2, 2, 1, 0][mes % 8], fond = [38, 36, 43][acc], q = p % 128;
    if (q === 0 || q === 2 || q === 4) o.corde([57, 62, 69][q / 2], t, .34, 0);
    if (musique === 'verte' || musique === 'pain' || musique === 'train') {
      if (s === 0) o.accord(acc, t, .55); const A = [0, 7, 12, 16, 14, 12, 7, 5]; if (s % 2 === 0 && (mes % 4 !== 3)) o.corde(fond + 24 + A[s / 2 | 0], t, .13); if (s === 0 || s === 10) o.basse(fond, t, .8); if (s === 8) o.frapper('claque', t, .35, 'rythme'); if (s % 4 === 2) o.frapper('cymbale', t, .35, 'rythme'); if (s === 0) o.frapper('gros', t, .6, 'rythme'); if (musique === 'train' && s % 4 === 0) o.frapper('bongo' + (s / 4) % 2, t, .7, 'rythme'); if (mes % 8 === 6 && s === 4) o.voix(62, t, .28);
    } else if (musique === 'orange') {
      if (s % 4 === 0) o.frapper('gros', t, .8, 'rythme'); if ([3, 6, 11, 14].includes(s)) o.frapper('bongo' + s % 2, t, .8, 'rythme'); if (s % 8 === 4) o.frapper('claque', t, .8, 'rythme'); o.basse([38, 0, 38, 41, 0, 38, 0, 36, 38, 0, 38, 43, 0, 41, 0, 36][s] || 38, t, [1, 0, .6, .8, 0, .7, 0, .8, 1, 0, .6, .8, 0, .8, 0, .7][s]); if (mes % 4 > 1 && [0, 3, 6, 8, 11].includes(s)) o.corde([62, 65, 67, 68, 67][[0, 3, 6, 8, 11].indexOf(s)], t, .26, 1); if (mes % 8 === 7 && s === 12) o.frapper('prout', t, .7, 'basse');
    } else if (musique === 'bleue') { // le camion de crème glacée, au ralenti, au loin
      const M = { 0: 78, 3: 81, 6: 78, 8: 74, 12: 76, 16: 79, 19: 78, 22: 76, 24: 74, 32: 78, 35: 81, 38: 86, 40: 81, 44: 79, 48: 78, 52: 76, 56: 74 }[p % 64]; if (M) o.corde(M, t, .22, 0); if (s % 8 === 0) o.basse(fond, t, .6); if (s % 8 === 4) o.accord(acc, t, .3); if (s === 4 || s === 12) o.frapper('cymbale', t, .4, 'rythme');
    } else if (musique === 'jaune') { if (s === 0) o.basse(26 + [0, 0, 1, 0][mes % 4], t, .9); if (s === 0 || s === 3) o.frapper('gros', t, s ? .35 : .55, 'rythme'); if (mes % 4 === 2 && s === 8) o.corde(63, t, .18, -1); if (mes % 8 === 7 && s === 0) o.voix(50, t, .3); if (s === 14 && mes % 2) o.corde(81 + mes % 3, t, .06); }
    else if (musique === 'boss') { const b = [38, 38, 50, 38, 41, 38, 50, 43, 38, 38, 50, 38, 44, 43, 41, 36][s]; o.basse(b, t, .95); if (s % 4 === 0) o.frapper('gros', t, 1, 'rythme'); if (s % 8 === 4) o.frapper('claque', t, 1, 'rythme'); if (s % 2) o.frapper('cymbale', t, .8, 'rythme'); if (mes % 2) { const k = [0, 2, 4, 8, 10, 12].indexOf(s); if (k >= 0) o.corde([57, 62, 69, 57, 63, 70][k] + (mes % 4 === 3 ? 2 : 0), t, .32); } }
    else if (musique === 'fin') { if (s === 0) o.accord(acc, t, .8); const M = { 0: 69, 4: 74, 8: 81, 14: 79, 16: 78, 24: 74, 32: 76, 36: 74, 40: 72, 48: 69, 56: 74 }[p % 64]; if (M) { o.corde(M, t, .34, 0); o.voix(M - 12, t, .3); } if (s % 8 === 0) { o.basse(fond, t, .9); o.frapper('gros', t, .8, 'rythme'); } if (s % 8 === 4) o.frapper('claque', t, .7, 'rythme'); if (s % 2 === 0) o.frapper('cymbale', t, .5, 'rythme'); }
  }
  function musiqueDe(q) { if (musique === q) return; musique = q; if (Toune.joue()) Toune.partition(partition); }

  function redim() { W = m.W; H = m.H; T = m.T = max(26, min(H / 14, W / 10.6)); if (W > H * 1.2) T = m.T = H / 13.4; if (salle) cadrer(1); }
  const jeu = {
    id: 'Metrovania', uni: '#12306b', encres: ['#0b1f5e', '#12467f', '#1a6f8f', '#2fa58f', '#5a3fa0', '#1b2a78'], spirale: 0, partition, croix: true, niveaux: { bourdon: .14, rythme: .7, basse: .8, choeur: .5, sitar: .85, betises: .25, voix: .7 },
    titre: { haut: 'Les Aventures du', gros: 'SESTO SURGELÉ', bas: 'Symphonie de la sloche' }, auTitre() { musique = 'fin'; },
    regles: doigt => doigt ? 'Ton pouce gauche marche. À droite : <b>sauter</b> pis <b>gratter</b> (ça jase aussi). Le reste, tu le trouveras gelé quelque part.' : '<kbd>← →</kbd> ou <kbd>A D</kbd> marcher · <kbd>Espace</kbd> sauter · <kbd>X</kbd> gratter, jaser · dans les airs, <kbd>↓</kbd> + <kbd>X</kbd> : le coup de pogo · <kbd>M</kbd> le plan · <kbd>Échap</kbd> pause. Une manette, ça marche aussi.',
    pitons: () => scene ? {} : ({ A: ['Sauter', '#ffd447'], B: ['Gratter', GLACE], ...(d('sechoir') ? { C: ['Sécher', '#ff8fb0'] } : {}), ...(d('carpette') ? { D: ['Glisse', '#b98be0'] } : {}) }),
    demarrer(console_, vieux) {
      m = console_; batir(); drapeaux = new Set(vieux?.drapeaux ?? []); visites = new Set(vieux?.visites ?? []); for (const k of drapeaux) if (k.startsWith('t:')) { const [a, b] = k.slice(2).split(',').map(Number); g[b][a] = '.'; }
      gens = []; tirs = []; poussieres = []; bossActif = null; portes.length = 0; planOuvert = false; scene = null; pris = false; temps = 0; musique = ''; salle = null;
      const x = vieux?.x ?? 7, y = vieux?.y ?? 40, vieMax = vieux?.vieMax ?? 4; heros = { x, y, vx: 0, vy: 0, D: .3, H: 1.32, dir: 1, vie: vieMax, vieMax, P: P(), sol: false, etaitSol: true, coyote: 0, tampon: 0, air: 0, ruable: true, ruee: 0, traverse: 0, vent: 0, boule: false, tour: 0, invul: 0, recul: 0, frappe: 0, pause: 0, chaud: 0, pas: 0, allure: 0, mou: 1, sur: { x, y }, depart: { x, y }, corps: Sestosol.nouvelle(0, 0, { tete: m.tete }) };
      redim(); placer(x, y);
      if (!vieux) { heros.y = 33; heros.sol = false; m.gelArriere(1); setTimeout(async () => { await m.dire([[null, "Dans le fond de chaque congélateur, y'a une affaire enveloppée dans du papier d'alu."], [null, 'Personne sait c\'est quoi. Personne a jamais demandé.'], [null, "Toi, t'as juste mis la main dedans pour te pogner un pogo."], [null, 'Le frimas t\'a pogné, lui.'], [HAUTPARLEUR, 'Prochaine station : dans le fond. Tout le monde descend.']]); m.gelArriere(-1); }, 900); }
      return { pas, dessiner, redim, fermer() { sauver(); musique = ''; m.ambiance('Séchoir', 0); m.ambiance('Blizzard', 0); } };
    },
  };
  return { jeu, get etat() { return { heros, salle: salle?.id, gens, tirs, drapeaux, visites, bossActif, T, cam, scene, musique }; }, triche: { batir, mouvoir, danger, libre, tuile, poser, placer, SALLES, vaincre, get g() { return g; }, get objets() { return objets; }, drapeaux: () => drapeaux } };
})();
