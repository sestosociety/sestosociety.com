'use strict';
// La Légende du Sesto : le Houblon du temps. Une quête vue d'en haut, dans le frigo à bière (roule sur js/aventure.js).
// Quelqu'un a pris la dernière frette pis a laissé la caisse vide dans le frigo. Le pire crime qui existe.
// Le monde est peint par peindreMonde(), les donjons sont dans SALLES (l'intérieur de chaque pièce, 14 par 10).
window.Zesto = (() => {
  const { PI, sin, cos, abs, hypot, atan2, floor, round, min, max, random, sign } = Math;
  const NUIT = '#1b0736', CREME = '#fff3d6', NEONS = ['#e0267d', '#ffd447', '#45b8cb', '#f2501e', '#ff8fb0', '#7ccb5a'];
  const rnd = (a, b) => a + random() * (b - a), hache = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - floor(s); }, borner = (v, a, b) => max(a, min(b, v));
  const virer = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const SL = 16, SH = 12;                                // une pièce de donjon, murs compris

  const { forme, boite, ovale, oeil, mots } = Aventure.crayons;      // tout se dessine en cases

  // ── Le monde ──
  const PONT = [[51, 25], [55, 27]];
  function peindreMonde() {
    const L = 72, H = 50, g = Array.from({ length: H }, () => Array(L).fill('#')), mettre = (x, y, c) => { x = round(x); y = round(y); if (x > 0 && y > 0 && x < L - 1 && y < H - 1) g[y][x] = c; };
    const rond = (cx, cy, rx, ry, c) => { for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const a = atan2((y - cy) / ry, (x - cx) / rx); if (hypot((x - cx) / rx, (y - cy) / ry) < 1 + .1 * sin(a * 3 + cx) + .07 * sin(a * 5 + cy)) mettre(x, y, c); } };
    const long = (pts, f) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.ceil(hypot(c - a, d - b) * 2); for (let k = 0; k <= n; k++) f(a + (c - a) * k / n, b + (d - b) * k / n); } };
    const chemin = (pts, l, c) => long(pts, (x, y) => { for (let a = 0; a < l; a++) for (let b = 0; b < l; b++) mettre(x + a - (l - 1) / 2, y + b - (l - 1) / 2, c); });
    rond(12, 22, 10, 13, ','); rond(14, 43, 11.5, 5, ':'); rond(62, 26, 8.4, 14, ';'); rond(58, 45, 11, 3.2, '-'); rond(36, 26, 11.5, 7.4, '.'); rond(36, 45, 6, 3.2, '.'); rond(36, 8, 13, 5.6, '_');
    chemin([[36, 44], [36, 32]], 3, '.'); chemin([[27, 26], [18, 26]], 3, ','); chemin([[45, 26], [50, 26]], 3, '.'); chemin([[56, 26], [61, 26]], 3, ';'); chemin([[36, 20], [36, 12]], 3, '_');
    chemin([[31, 45], [24, 44]], 3, ':'); chemin([[13, 33], [14, 40]], 3, ':'); chemin([[41, 45], [49, 45]], 3, '-');
    for (let y = 8; y < 43; y++) for (let k = 0; k < 4; k++) mettre(51 + k + round(sin(y * .33 + .9) * .9), y, '~');
    for (let y = 25; y <= 27; y++) for (let x = 50; x <= 56; x++) if (g[y][x] === '#') mettre(x, y, x < 51 ? '.' : x > 54 ? ';' : '~');
    // les sentiers qui restent dégagés
    const libre = new Set(), garder = (pts, r) => long(pts, (x, y) => { for (let a = -r; a <= r; a += .5) for (let b = -r; b <= r; b += .5) if (hypot(a, b) <= r) libre.add(round(x + a) + ',' + round(y + b)); });
    garder([[27, 26], [16, 26], [12, 20], [9, 15]], 1.7); garder([[16, 26], [13, 33], [14, 42]], 1.6); garder([[12, 20], [17, 15], [16, 11]], 1.2); garder([[12, 20], [5, 23]], 1.1);
    garder([[56, 26], [61, 26], [64, 21], [64, 16]], 1.7); garder([[61, 26], [61, 33], [64, 37]], 1.5); garder([[61, 26], [57, 19], [59, 14]], 1.2);
    garder([[30, 44], [20, 43], [7, 44]], 1.6); garder([[48, 45], [66, 45]], 1.4);
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
      const c = g[y][x], v = hache(x, y); if (libre.has(x + ',' + y)) continue;
      if (c === ',') g[y][x] = v < .36 ? 'T' : v < .5 ? '*' : ',';
      if (c === ';') g[y][x] = sin(x * .9 + sin(y * .7) * 1.4) + sin(y * .85 + x * .2) > .72 ? '~' : v < .1 ? '*' : ';';
      if (c === ':') g[y][x] = v < .07 ? 'o' : ':';
      if (c === '.' && y < 31 && y > 19 && v < .035) g[y][x] = '*';
    }
    for (let x = 35; x <= 37; x++) { g[40][x] = '*'; g[16][x] = 'x'; }
    for (let y = 43; y <= 47; y++) { if (g[y][43] !== '#') g[y][43] = 'x'; if (g[y][29] !== '#') g[y][29] = '*'; }
    for (const [x, y] of [[29, 29], [30, 30], [43, 24], [28, 23]]) g[y][x] = '*';
    return g;
  }
  // Les donjons. . plancher  # mur  ~ bière  T bouteille  * paille  o glaçon  H herse  = pont  x fissure ; le reste, c'est des affaires pis du monde
  const SALLES = {
    caisse: { nom: 'La Caisse vide', sous: 'Donjon 1 : ça résonne là-dedans', sol: 'c', mur: 'carton', entree: [1, 3], pieces: {
      '1,3': { n: 1, s: 'dehors', plan: ['..............', '..T........T..', '..............', '.....m........', '..............', '.........m....', '..............', '..T........T..', '..............', '..............'] },
      '1,2': { n: 'cle', s: 1, o: 1, e: 1, plan: ['..............', '.##........##.', '.#..........#.', '......r.......', '..............', '..............', '.......r......', '.#..........#.', '.##........##.', '..............'] },
      '0,2': { e: 1, plan: ['..............', '..######......', '..#....#......', '..#.1..H...T..', '..#....H......', '..######......', '.......B......', '..............', '...p......m...', '..............'] },
      '2,2': { o: 1, combat: 1, plan: ['..............', '..T........T..', '......k.......', '..........r...', '......2.......', '..............', '..........k...', '.....r........', '..T........T..', '..............'] },
      '1,1': { n: 'grosse', s: 'cle', o: 1, e: 1, plan: ['..............', '.T..........T.', '..............', '...*......*...', '.....d..d.....', '...*......*...', '..............', '.T..........T.', '..............', '..............'] },
      '2,1': { o: 1, combat: 1, plan: ['..............', '.T..........T.', '..............', '..............', '......3.......', '.......D......', '..............', '..............', '.T..........T.', '..............'] },
      '0,1': { e: 1, plan: ['.....~~~......', '..c..~~~......', '.....~~~...k..', '.....~~~......', '..4..PPP......', '.....PPP......', '.....~~~..k...', '.....~~~......', '..T..~~~...T..', '.....~~~......'] },
      '1,0': { s: 'grosse', boss: 'caisse', plan: ['..............', '.T..........T.', '..............', '.......Z......', '..............', '..............', '..............', '..............', '.T..........T.', '..............'] },
    }, coffres: { 1: 'cle', 2: 'cannes10', 3: 'sousverre', 4: 'grosse' } },
    brasserie: { nom: 'La Brasserie', sous: 'Donjon 2 : attention, plancher collant', sol: 't', mur: 'fut', entree: [1, 2], pieces: {
      '1,2': { n: 'herse', s: 'dehors', o: 1, e: 'cle', plan: ['..............', '..~~......~~..', '..~~......~~..', '.....g..g.....', '..............', '..............', '..............', '..~~......~~..', '..~~......~~..', '..............'] },
      '0,2': { e: 1, plan: ['..............', '.T..........T.', '......1.......', '..............', '..............', '..nnnnn..!....', '..............', '..............', '.T..........T.', '..............'] },
      '2,2': { n: 1, o: 'cle', plan: ['..............', 'R.............', '..............', '............R.', '..............', '..............', '....s....s....', '..............', '.T..........T.', '..............'] },
      '2,1': { s: 1, o: 'fissure', combat: 1, plan: ['..............', '.~~........~~.', '.~..........~.', '.......3......', '......S.......', '..............', '..............', '.~..........~.', '.~~........~~.', '..............'] },
      '1,1': { n: 'grosse', s: 'herse', o: 'fissure', e: 'fissure', plan: ['..............', '.T..........T.', '...d......d...', '..............', '..............', '......c.......', '..............', '...g......g...', '.T..........T.', '..............'] },
      '0,1': { n: 'fissure', e: 'fissure', plan: ['..............', '.~~~~~~~~~~~~.', '.~..........~.', '.~..4.......~.', '.~............', '.~............', '.~.....k..k.~.', '.~..........~.', '.~~~~~~~~~~~~.', '..............'] },
      '0,0': { s: 'fissure', plan: ['..............', '..............', '..*..*..*..*..', '..............', '......5.......', '..............', '..*..*..*..*..', '..............', '..............', '..............'] },
      '1,0': { s: 'grosse', boss: 'fut', plan: ['..............', '..............', '..............', '..............', '.......Z......', '..............', '..............', '..............', '..............', '..............'] },
    }, coffres: { 1: 'cle', 3: 'brassee', 4: 'grosse', 5: 'fut' } },
    pyramide: { nom: 'La Pyramide de canettes', sous: 'Construite en une soirée', sol: 'n', mur: 'canette', entree: [0, 3], pieces: {
      '0,3': { n: 1, s: 'dehors', combat: 1, plan: ['..............', '.T..........T.', '..............', '...r......r...', '......d.......', '..............', '...k......k...', '..............', '.T..........T.', '..............'] },
      '0,2': { n: 'herse', s: 1, plan: ['..x.......~~..', '8.x.......~~c.', '..x.......~~..', '######HH######', '..............', '....B.........', '..........g...', '.........p....', '.T..........T.', '......g.......'] },
      '0,1': { n: 1, s: 'herse', plan: ['..............', '..............', '..............', '..............', '...6......7...', '..............', '......!.......', '..............', '..............', '..............'] },
      '0,0': { s: 1, boss: 'canettedorf', plan: ['..............', '.T..........T.', '..............', '.......Z......', '..............', '..............', '..............', '..............', '.T..........T.', '..............'] },
    }, coffres: { 6: 'plein', 7: 'epinette', 8: 'cannes25' } },
  };
  const MONSTRES = { m: 'mouche', g: 'guepe', r: 'canette', k: 'crabe', b: 'bretzel', s: 'mousse', d: 'dessous', D: 'dessousChef', S: 'mousseChef' };
  function batirDonjon(id) {
    const D = SALLES[id], cles = Object.keys(D.pieces).map(k => k.split(',').map(Number)), L = (max(...cles.map(c => c[0])) + 1) * SL, H = (max(...cles.map(c => c[1])) + 1) * SH;
    const g = Array.from({ length: H }, () => Array(L).fill(' ')), objets = [];
    for (const [cx, cy] of cles) {
      const p = D.pieces[cx + ',' + cy], X = cx * SL, Y = cy * SH;
      for (let y = 0; y < SH; y++) for (let x = 0; x < SL; x++) {
        const c = x && y && x < SL - 1 && y < SH - 1 ? p.plan[y - 1][x - 1] : '#';
        if (c === undefined) throw Error(`${id} ${cx},${cy} : plan croche`);
        const o = (type, plus) => objets.push({ type, x: X + x + .5, y: Y + y + .5, ...plus });
        g[Y + y][X + x] = '#~T*ox'.includes(c) ? c : c === 'H' ? 'H' : c === 'P' ? '~' : '.';
        if (c === 'P') o('pont'); if (c === 'B') o('bloc'); if (c === 'p') o('plaque'); if (c === 'c') o('cloche'); if (c === 'n') o('note', { n: x - 3 }); if (c === 'R') o('roule', { vx: x < 8 ? 5 : -5 });
        if (c === '!') o('pancarte', { cle: id + cx + cy }); if (c === 'Z') o('boss', { quoi: p.boss }); if (D.coffres[c]) o('coffre', { quoi: D.coffres[c], cle: `${id}:c${c}`, cache: p.combat }); if (MONSTRES[c]) o('nid', { quoi: MONSTRES[c] });
      }
      for (const [d, dx, dy] of [['n', 7, 0], ['s', 7, 11], ['o', 0, 5], ['e', 15, 5]]) if (p[d]) {
        for (let k = 0; k < 2; k++) g[Y + dy + (dx % 15 ? 0 : k)][X + dx + (dx % 15 ? k : 0)] = '.';
        if (p[d] !== 1 && p[d] !== 'dehors') objets.push({ type: 'porte', sorte: p[d], x: X + dx + (dx % 15 ? 1 : .5), y: Y + dy + (dx % 15 ? .5 : 1), couche: dx % 15 ? 0 : 1, cle: `${id}:p${[[cx, cy, d], [cx + (d === 'e') - (d === 'o'), cy + (d === 's') - (d === 'n'), { n: 's', s: 'n', e: 'o', o: 'e' }[d]]].map(q => q.join('')).sort().join('-')}` });
      }
    }
    return { id, ...D, L, H, g, objets, donjon: true };
  }
  function batirMonde() {
    const o = (type, x, y, plus) => ({ type, x, y, ...plus });
    const c = { id: 'monde', nom: 'Le Frigo à bière', L: 72, H: 50, g: peindreMonde(), sol: null, objets: [
      o('pnj', 39.9, 44.7, { tete: 3, qui: 'pepe' }), o('maison', 40.6, 43.3, { v: 0 }), o('maison', 30, 22.4, { v: 1 }), o('maison', 42, 22.4, { v: 2 }),
      o('monument', 36, 25), o('pnj', 33.6, 25.6, { tete: 0, qui: 'benito' }), o('gobeuse', 29.4, 27), o('pnj', 31.1, 27.4, { tete: 7, qui: 'simon' }), o('table', 41.4, 29.6), o('pnj', 43.2, 29.5, { tete: 6, qui: 'gilebert' }),
      o('comptoir', 43.4, 26), o('pnj', 43.4, 25.3, { tete: 12, qui: 'mahee' }), o('pnj', 30.2, 23.6, { tete: 2, qui: 'chris' }), o('pnj', 37.1, 31.9, { tete: 1, qui: 'emilie' }), o('pnj', 34.2, 30.4, { tete: 5, qui: 'arthur' }),
      ...[0, 1, 2, 3, 4].map(n => o('note', 39.2 + n * .92, 31.7, { n })), o('pnj', 20.2, 41.2, { tete: 4, qui: 'dom' }),
      o('entree', 9, 13.4, { vers: 'caisse' }), o('entree', 64, 14.6, { vers: 'brasserie' }), o('entree', 36, 7.6, { vers: 'pyramide' }), o('cloche', 56.3, 25.4), o('pont', 53, 26, { grand: 1 }),
      o('coffre', 6.5, 43.5, { quoi: 'chips', cle: 'chips' }), o('coffre', 64.5, 37.5, { quoi: 'jus', cle: 'jus' }), o('coffre', 16, 11, { quoi: 'fut', cle: 'fut1' }), o('coffre', 58.5, 16.8, { quoi: 'cannes25', cle: 'riche' }), o('coffre', 5, 23, { quoi: 'cannes10', cle: 'foret' }), o('coffre', 66.4, 45.4, { quoi: 'fut', cle: 'fut2' }), o('fontaine', 57, 43.8),
      o('pancarte', 32.8, 43.4, { cle: 'depart' }), o('pancarte', 33, 32.2, { cle: 'village' }), o('pancarte', 25.4, 24.6, { cle: 'foret' }), o('pancarte', 46, 24.7, { cle: 'marais' }), o('pancarte', 27.6, 43.2, { cle: 'desert' }), o('pancarte', 38, 19.8, { cle: 'pyramide' }), o('pancarte', 49, 43.6, { cle: 'liqueurs' }),
      ...[[34.5, 37, 'mouche'], [37, 35, 'mouche'], [21, 26, 'mouche'], [17, 24, 'guepe'], [13, 23, 'canette'], [10, 18, 'guepe'], [15, 29, 'mouche'], [14, 31, 'crabe'], [16, 14, 'crabe'], [6, 22, 'guepe'], [18, 43, 'bretzel'], [12, 42, 'bretzel'], [10, 45, 'bretzel'], [14, 38, 'crabe'], [8, 42, 'crabe'],
        [60, 24, 'mousse'], [63, 23, 'mousse'], [64, 19, 'guepe'], [61, 30, 'mousse'], [62, 35, 'mousse'], [65, 35, 'guepe'], [58, 18, 'mousse'], [36, 12, 'canette'], [30, 9, 'canette'], [42, 9, 'canette'], [54, 45, 'crabe'], [62, 45, 'canette']].map(([x, y, quoi]) => o('nid', x, y, { quoi })),
    ] };
    // rien pousse en dessous des bâtisses, des coffres pis du monde
    const R = { entree: [3, 4.4, .8], maison: [2.3, 3.2, .8], comptoir: [1.6, 1.4, .8], coffre: [1, 1, 1.4], nid: [.4, .4, .4] };
    for (const q of c.objets) { const [l, h, b] = R[q.type] ?? [.8, .8, .8]; for (let y = floor(q.y - h); y <= q.y + b; y++) for (let x = floor(q.x - l); x <= q.x + l; x++) if (('T*o'.includes(c.g[y]?.[x]) || c.g[y]?.[x] === '~' && x > 57) && y !== 40 && x !== 29) { const s = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2], [2, 0], [-2, 0]].map(([a, d]) => c.g[y + d]?.[x + a]).find(v => v && ',.;:_-'.includes(v)); c.g[y][x] = s ?? (y > 38 && x < 28 ? ':' : x < 26 ? ',' : x > 52 ? ';' : '.'); } }
    return c;
  }

  // ── Ce que le monde dit ──
  const GINETTE = { nom: 'Ginette, mouche à fruits', timbre: 2.1, dessiner(y, t, jase) { y.scale(210, 210); dessinMouche(y, t, jase ? .5 : .1); } };
  const PANCARTES = {
    depart: 'Frigo à bière. Refermez la porte. MERCI. (La direction)', village: 'Village de la Caisse-de-24. Population : 23.', foret: 'Forêt de Bouteilles. Ne pas brasser.', marais: "Marais de Mousse. Baignade interdite depuis l'incident.",
    desert: 'Désert de Chips. Silence impossible.', pyramide: "Pyramide de canettes. Construite en une soirée. Tout le monde s'en souvient, sauf l'architecte.", liqueurs: 'Coin des liqueurs. Personne vient ici. Y reste toujours un seltzer au concombre.',
    brasserie02: 'La toune du brasseur : regarde les bouteilles, pis refais pareil.', pyramide01: 'DERNIÈRE HALTE PIPI AVANT LE BOSS.',
  };
  const TROUVE = {
    epee: ['Le Décapsuleur !', "Y'était dans le tiroir du milieu. Comme toujours."], sousverre: ['Le Sous-verre !', 'Lance-le : y revient. Ça assomme, ça ramasse, ça sonne des cloches.'], brassee: ['La Grosse Brassée !', 'Pose-la, pis tasse-toi. Ça pète les murs fissurés.'],
    cle: ['Une clé !', 'Une seule porte dessus. Classique.'], grosse: ['La Grosse Clé !', 'Celle du boss. Ça paraît, est grosse.'], fut: ['Un fût !', 'Une pinte de santé de plus. Santé !'], chips: ['Des chips au vinaigre !', "Le sac est à moitié plein d'air. Quelqu'un au village va capoter pareil."], jus: ['Un jus de pomme !', 'Avec la paille. Qui rentre dans la boîte pis qui ressort pus.'],
    sousverreplie: ['Un sous-verre plié en quatre !', 'La plus vieille technologie du monde pour caler une table.'], epinette: ["Une bière d'épinette !", 'Si tu vires tablette, elle te ramène.'], cannes10: ['10 canettes !', 'Une piasse de consigne.'], cannes25: ['25 canettes !', "Deux piasses et demie. T'es riche."], plein: ['Une tournée !', 'Santé remplie au bord.'], or: ['Le Décapsuleur plaqué or !', 'Y décapsule deux fois plus fort.'],
    cap1: ["Une capsule d'or !", 'La Caisse vide va enfin au recyclage.'], cap2: ["Une capsule d'or !", 'Le Fût est à terre. Ça goutte encore.'], cap3: ["Une capsule d'or !", 'La table branle pus. La philosophie va en souffrir.'],
  };
  // L'objectif du moment : c'est Ginette qui le dit, encore pis encore
  function objectif() {
    const d = p => drapeaux.has(p);
    if (!d('epee')) return ['Le monsieur aux cheveux blancs, juste là ! Va y parler !', 'monde', 39.9, 45.1];
    if (!d('cap1')) return !d('sousverre') || !d('caisse:c4') ? ["Une capsule d'or dans la Caisse vide ! Au bout de la forêt, à gauche !", 'monde', 9, 14] : ["T'as la Grosse Clé ! Le boss, c'est tout droit en haut !", 'monde', 9, 14];
    if (!d('cap2')) return d('pontouvert') ? ['La Brasserie, dans le marais, à droite pis en haut !', 'monde', 64, 15] : ["La cloche de l'autre bord de la rivière ! Lance le sous-verre dessus !", 'monde', 51, 24.4];
    if (!d('cap3')) return d('sousverreplie') ? ['Le philosophe à la table qui branle ! Donne-lui le sous-verre plié !', 'monde', 43, 30.4] : d('chips') ? ['Les chips, pour le gars à la casquette, en haut à gauche du village !', 'monde', 30.2, 24.4] : d('table') ? ["Des chips au vinaigre ! Dans le désert, en bas à gauche !", 'monde', 7, 43.5] : ["La dernière capsule est en dessous d'une table qui branle, au village !", 'monde', 43, 30.4];
    if (!d('fin')) return d('x:monde:35,16') ? ["LA PYRAMIDE ! En haut ! J'AI PEUR !", 'monde', 36, 8.6] : ["Le chemin de la pyramide est bouché ! T'as de la grosse brassée !", 'monde', 36, 17.5];
    return ["C'est fini ! On peut-tu rentrer ?", 'monde', 36, 26];
  }
  async function memeFace(o) {                           // tu te croises toi-même : une fois, ça se jase
    if (o.qui === 'pepe' || drapeaux.has('double') || m.nomDe(o.tete) !== m.nomDe(m.tete)) return;
    drapeaux.add('double'); await m.dire([[o.tete, "Heille. T'as ma face."], ['moi', "Non. TOI, t'as ma face."], [o.tete, '...'], ['moi', '...'], [null, '(Vous décidez de pus jamais en reparler.)']]);
  }
  const jaser = {
    async pepe() {
      if (drapeaux.has('epee')) return m.dire(drapeaux.has('cap1') ? [[3, "T'en as déjà une ? Moi, à ton âge, j'en avais zéro. J'en ai encore zéro."]] : [[3, 'La forêt, à gauche du village. Perds pas le décapsuleur. Tout le monde perd le décapsuleur.']]);
      await m.dire(m.tete === 3 ? [[3, "C'est dangereux d'y aller tout seul. Prends ça, moi."], ['moi', 'Merci, moi.']] : [[3, "C'est dangereux d'y aller tout seul. Prends ça."]]);
      await trouver('epee');
      await m.dire([[3, 'Canettedorf a volé la Dernière Frette. Y veut débrancher le frigo.'], [3, 'Pis là, toute la bière va virer TABLETTE.'], [3, "Ramasse les trois capsules d'or. Ça ouvre la Pyramide de canettes, en haut."], [GINETTE, "Hé ! Écoute ! Moi, c'est Ginette. J'suis une mouche à fruits."], [GINETTE, "J'te lâcherai pus jamais."], [GINETTE, `Pour frapper : ${m.auDoigt ? 'le gros piton' : 'Espace'} ! Garde-le enfoncé pour virer sur toi-même !`]]);
      sauver();
    },
    benito: () => m.dire(drapeaux.has('fin') ? [[0, "On va mettre une statue de toi. En carton. C'est tout ce qu'on a."]] : [[0, "C'est moi qui a fondé le village. J'avais juste échappé la caisse."], [0, "Le socle est vide depuis cette nuit. Avant, c'était elle. La Dernière Frette."], [0, "On venait la voir le dimanche. Personne y touchait. On savait pas trop pourquoi."]]),
    simon: () => m.dire(hasard([[[7, 'La gobeuse à canettes marche pus.'], [7, 'Est-ce que ça marchait sur mon ordi ? Oui.']], [[7, "As-tu essayé de la fermer pis de la rouvrir ? Moi oui. Pendant neuf ans."]], [[7, "Ta partie se sauve toute seule. J'aime ça le dire pareil."]]])),
    async chris() {
      if (drapeaux.has('sousverreplie') || drapeaux.has('cap3')) return m.dire([[2, "J'en ai 399 astheure. Y m'en manque un. J'dors pus."]]);
      if (!drapeaux.has('chips')) return m.dire([[2, "J'ai 400 sous-verres. Tous pliés en quatre. Demande-moi pas pourquoi."], [2, "J't'en échangerais un contre des chips au vinaigre. Un sac plein. Ça existe pas, j'le sais."]]);
      await m.dire([[2, 'DES CHIPS AU VINAIGRE.'], [2, "Prends-en un. Prends le beau. Regarde-moi pas manger."]]);
      son('Croc'); await trouver('sousverreplie'); sauver();
    },
    async gilebert() {
      if (drapeaux.has('cap3')) return m.dire([[6, 'La table branle pus. Moi, je branle encore. Donc, je suis.']]);
      if (!drapeaux.has('sousverreplie')) { drapeaux.add('table'); return m.dire([[6, "Cette table-là branle depuis 1998. J'y ai mis une capsule d'or en dessous. Ça branle pareil."], [6, "Trouve-moi un sous-verre plié en quatre, pis la capsule est à toi."], [6, "Le gars à la casquette en a. Y'est pas correct, mais y'en a."]]); }
      await m.dire([[6, 'Un sous-verre plié en quatre...'], [6, 'Passe-moi ça. Tiens le coin. Non, l\'autre coin.'], [null, '(La table arrête de branler. Un oiseau chante. Quelqu\'un pleure, au loin.)']]);
      await trouver('cap3'); sauver();
    },
    async arthur() {
      if (drapeaux.has('jusdonne')) return m.dire([[5, "La paille est rentrée dans la boîte. J'attends qu'a ressorte."]]);
      if (!drapeaux.has('jus')) return m.dire([[5, "Moi, j'étais juste venu pour un jus de pomme."], [5, "Ça fait trois jours. Y'en a un dans le marais, y paraît. Au fond, en bas."]]);
      drapeaux.add('jusdonne'); await m.dire([[5, "LE JUS ! T'es malade !"], [5, "Tiens, j'ai trouvé un fût. C'est lourd pis ça se roule mal."]]); await trouver('fut'); sauver();
    },
    async emilie() { await m.dire(drapeaux.has('toune') ? [[1, "T'as l'oreille. L'autre aussi, sûrement."]] : [[1, 'Écoute ça. Cinq bouteilles, cinq hauteurs.'], [1, 'Regarde lesquelles que je joue, pis refais-le en les frappant.']]); if (!drapeaux.has('toune')) jouerToune(); },
    dom: () => m.dire(drapeaux.has('chips') ? [[4, "Les chips ! T'es brave. Les bretzels m'ont salé les deux bottes."]] : [[4, "Les chips au vinaigre sont dans la glacière, au bout du désert. Les bretzels aiment pas la visite."], [4, "J'ai pas de cheval. J'ai jamais eu de cheval. C'est juste un chapeau."]]),
    async mahee() {
      const h = heros, offres = [[`Une frette (6)`, 6, () => { h.pv = h.pvMax; son('Gorgée'); }], drapeaux.has('brassee') && [`Cinq brassées (8)`, 8, () => { h.brassees = min(20, h.brassees + 5); }], !h.epinette && [`Bière d'épinette (20)`, 20, () => trouver('epinette')], drapeaux.has('epee') && !drapeaux.has('or') && ['Plaquer le décapsuleur en or (50)', 50, () => trouver('or')]].filter(Boolean);
      const r = await m.dire([[12, hasard(["Bienvenue au Dép ! Avec ces lunettes-là, j'vois tes canettes d'avance.", "Une canette, c'est dix cennes. Une piasse, c'est dix canettes. J'ai pas inventé ça.", "Prends ton temps. C'est ouvert jour et nuit. On sait pas lequel des deux."])], [12, `T'as ${h.cannes} canettes. Qu'est-ce que ça va être ?`]], { choix: [...offres.map(o => o[0]), 'Rien, merci'] });
      const o = offres[r]; if (!o) return;
      if (h.cannes < o[1]) return m.dire([[12, "Y t'en manque. Va fouiller dans les buissons, comme tout le monde."]]);
      h.cannes -= o[1]; son('Pièce'); await o[2](); sauver();
    },
  };

  // ── L'état de la partie ──
  let m, carte, heros, gens = [], tirs = [], poussieres = [], drapeaux = new Set(), cam = { x: 0, y: 0 }, T = 64, W = 1, H = 1, salle = null, glisse = null, temps = 0, monde, musique = '', bossActif = null, planOuvert = false, ginette, dernierHe = 0, fin = false, versions = {}, visites = new Set(), tounes = null, mort = 0;
  const cartes = {};
  const caseDe = (x, y) => carte.g[floor(y)]?.[floor(x)] ?? '#';
  const poser = (x, y, c) => { x = floor(x); y = floor(y); carte.g[y][x] = c; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = floor((x + a) / 8) + ',' + floor((y + b) / 8); versions[k] = (versions[k] || 0) + 1; } };
  const sauver = () => { if (fin) return; const h = heros; m.sauver({ carte: carte.id, x: carte.donjon ? h.entreeX : h.x, y: carte.donjon ? h.entreeY : h.y, pv: h.pvMax, pvMax: h.pvMax, cannes: h.cannes, cles: h.cles, brassees: h.brassees, epinette: h.epinette, choix: h.choix, drapeaux: [...drapeaux], visites: [...visites] }); };

  // ── Bouger sans passer à travers les affaires ──
  const DUR = '#~ToxH* ';
  function repousser(e, x0, y0, x1, y1) { const px = borner(e.x, x0, x1), py = borner(e.y, y0, y1), dx = e.x - px, dy = e.y - py, d = hypot(dx, dy); if (d >= e.r) return false; if (d < 1e-6) { const s = [[e.x - x0, -1, 0], [x1 - e.x, 1, 0], [e.y - y0, 0, -1], [y1 - e.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; e.x += s[1] * (s[0] + e.r); e.y += s[2] * (s[0] + e.r); } else { e.x += dx / d * (e.r - d); e.y += dy / d * (e.r - d); } return true; }
  function bouger(e, dx, dy, vole) {
    e.x += dx; e.y += dy; let cogne = false;
    const X = floor(e.x), Y = floor(e.y);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const c = caseDe(X + a, Y + b); if (DUR.includes(c) && !(vole && c !== '#' && c !== ' ' && c !== 'H')) { if (c === 'T') { const ox = X + a + .5, oy = Y + b + .5, d = hypot(e.x - ox, e.y - oy), R = e.r + .36; if (d < R && d > 0) { e.x = ox + (e.x - ox) / d * R; e.y = oy + (e.y - oy) / d * R; cogne = true; } } else if (repousser(e, X + a, Y + b, X + a + 1, Y + b + 1)) cogne = true; } }
    if (!vole) for (const o of gens) if (o.dur && o !== e && !o.fini && abs(o.x - e.x) < 4 && abs(o.y - e.y) < 4 && repousser(e, o.x - o.dur[0], o.y - o.dur[1], o.x + o.dur[0], o.y + (o.dur[2] ?? 0))) cogne = true;
    if (e.type === 'bibitte' && carte.id === 'monde') { const a = (e.x - 36) / 12.6, b = (e.y - 26) / 8.4, d = hypot(a, b); if (d < 1) { e.x = 36 + a / d * 12.6; e.y = 26 + b / d * 8.4; cogne = true; } }      // le village, c'est un refuge
    if (carte.donjon && e !== heros && salle) { const s = salle; if (e.x < s.X + 1 + e.r) { e.x = s.X + 1 + e.r; cogne = true; } if (e.x > s.X + SL - 1 - e.r) { e.x = s.X + SL - 1 - e.r; cogne = true; } if (e.y < s.Y + 1 + e.r) { e.y = s.Y + 1 + e.r; cogne = true; } if (e.y > s.Y + SH - 1 - e.r) { e.y = s.Y + SH - 1 - e.r; cogne = true; } }
    return cogne;
  }
  const gicler = (x, y, n, couleurs, v = 4, plus) => { for (let i = 0; i < n; i++) { const a = rnd(0, 7), s = rnd(.3, 1) * v; poussieres.push({ x, y, vx: cos(a) * s, vy: sin(a) * s, vie: rnd(.3, .75), t: 0, c: hasard(couleurs), l: rnd(.07, .17), ...plus }); } if (poussieres.length > 400) poussieres.splice(0, poussieres.length - 400); };
  const texteVole = (x, y, t, c = CREME) => poussieres.push({ x, y, vx: 0, vy: -1.3, vie: 1, t: 0, c, texte: t, l: .5 });

  // ── Le héros ──
  const ANGLES = a => round(a / (PI / 4)) * PI / 4;
  function pasHeros(dt) {
    const h = heros, a = m.axe(), n = hypot(a.x, a.y);
    h.invul -= dt; h.pousse = max(0, h.pousse - dt);
    if (h.recul > 0) { h.recul -= dt; bouger(h, h.rx * dt, h.ry * dt); return; }
    const v = 5.6 * (h.attaque > 0 ? .3 : h.charge > .3 ? .62 : 1);
    if (n > .1) { if (!(h.attaque > 0) && h.charge < .3) { h.angle = ANGLES(atan2(a.y, a.x)); if (abs(a.x) > .3) h.face = sign(a.x); } h.pas += dt * 13 * n; h.allure += (1 - h.allure) * min(1, dt * 14); } else h.allure += -h.allure * min(1, dt * 14);
    const ax = h.x, ay = h.y; bouger(h, a.x * v * dt, a.y * v * dt); h.vx = (h.x - ax) / dt; h.vy = (h.y - ay) / dt;
    if (n > .1) pousserBlocs(a, dt);
    if (h.attaque > 0) { h.attaque -= dt; if (h.attaque < .2) balayer(h.tourne ? 1.85 : 1.5, h.tourne ? PI : 1.25, h.tourne ? 2 : 1); }
    if (m.appuye('A') && !(h.attaque > .06)) { if (interagir()) return; if (drapeaux.has('epee')) frapper(false); }
    if (m.tenu('A') && drapeaux.has('epee') && !(h.attaque > 0)) { const av = h.charge; h.charge += dt; if (av < .7 && h.charge >= .7) { m.son('Tinte', { fort: .5 }); gicler(h.x, h.y - .4, 8, ['#ffd447', CREME], 3); } } else if (!m.tenu('A')) { if (h.charge >= .7) frapper(true); h.charge = 0; }
    if (m.appuye('B')) lancerObjet();
    if (m.appuye('D') && drapeaux.has('sousverre') && drapeaux.has('brassee')) { h.choix = h.choix === 'sousverre' ? 'brassee' : 'sousverre'; m.son('Interrupteur'); }
    if (m.appuye('C') && drapeaux.has('epee')) ecoute();
  }
  function frapper(tourne) {
    const h = heros; h.attaque = tourne ? .34 : .24; h.tourne = tourne; h.touches = new Set(); h.cote = -(h.cote || 1); m.son('Fouette', { vite: tourne ? .8 : 1 });
    if (h.pv >= h.pvMax && !tourne) tirs.push({ quoi: 'capsule', ami: true, x: h.x + cos(h.angle) * .8, y: h.y - .3 + sin(h.angle) * .8, vx: cos(h.angle) * 12, vy: sin(h.angle) * 12, r: .22, vie: .6, degat: 1 });
  }
  function balayer(R, ouv, force) {
    const h = heros, vise = (x, y, r) => { const d = hypot(x - h.x, y - h.y); return d < R + r && (ouv >= PI || d < .55 || abs(virer(h.angle, atan2(y - h.y, x - h.x))) < ouv); };
    for (const e of gens) if (e.pv > 0 && !h.touches.has(e) && vise(e.x, e.y, e.r)) { h.touches.add(e); blesser(e, force * (drapeaux.has('or') ? 2 : 1), h.x, h.y, 'epee'); }
    if (!h.touches.has('son')) {                         // un coup, un son : la bouteille visée, pas ses voisines
      const ecart = e => abs(virer(h.angle, atan2(e.y - h.y, e.x - h.x))) + hypot(e.x - h.x, e.y - h.y) * .4, e = gens.filter(e => (e.type === 'cloche' || e.type === 'note') && vise(e.x, e.y, .3)).sort((a, b) => ecart(a) - ecart(b))[0];
      if (e) { h.touches.add('son'); sonner(e); }
    }
    for (const t of tirs) if (!t.ami && t.renvoi && !h.touches.has(t) && vise(t.x, t.y, t.r + .3)) { h.touches.add(t); renvoyer(t); }
    for (let y = floor(h.y - 2); y <= h.y + 2; y++) for (let x = floor(h.x - 2); x <= h.x + 2; x++) if (caseDe(x, y) === '*' && vise(x + .5, y + .5, .3)) couper(x, y);
  }
  function couper(x, y) { poser(x, y, solDe(x, y)); gicler(x + .5, y + .4, 9, ['#7ccb5a', '#3b8a3a', '#d8e06a'], 4); m.son('Croc', { fort: .45 }); if (random() < .5) lacher(x + .5, y + .5); }
  const solDe = (x, y) => { if (carte.donjon) return '.'; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 2], [2, 0], [-2, 0]]) { const c = carte.g[y + b]?.[x + a]; if (',.;:_-'.includes(c)) return c; } return '.'; };
  function lacher(x, y, sur) { const h = heros, v = random(), quoi = v < .24 && h.pv < h.pvMax ? 'frette' : v < .4 && drapeaux.has('brassee') && h.brassees < 6 ? 'brassee' : v < (sur ? 1 : .85) ? 'canne' : null; if (quoi) gens.push({ type: 'objet', quoi, x, y, r: .3, t: 0, z: .1, vz: 3.4 }); }
  function lancerObjet() {
    const h = heros; if (!h.choix) return;
    if (h.choix === 'sousverre') { if (tirs.some(t => t.quoi === 'sousverre')) return; tirs.push({ quoi: 'sousverre', ami: true, x: h.x, y: h.y - .25, vx: cos(h.angle) * 11, vy: sin(h.angle) * 11, r: .4, vie: 9, t: 0, touches: new Set() }); m.son('Fouette', { vite: .7 }); h.attaque = .12; h.touches = new Set(); h.tourne = false; h.lance = .2; }
    else if (h.brassees > 0) { h.brassees--; tirs.push({ quoi: 'brassee', ami: true, x: h.x + cos(h.angle) * .5, y: h.y + sin(h.angle) * .5, vx: cos(h.angle) * 4.2, vy: sin(h.angle) * 4.2, r: .28, vie: 1.5, z: .5, vz: 2.6 }); m.son('Canette', { fort: .9 }); } else { m.son('Trombone triste', { fort: .35, vite: 1.6 }); texteVole(h.x, h.y - 1.4, 'Pus de brassées'); }
  }
  function souffrir(d, x, y) {
    const h = heros; if (h.invul > 0 || mort || fin || m.parle) return;
    const a = atan2(h.y - y, h.x - x); Object.assign(h, { pv: h.pv - d, invul: 1.15, recul: .16, rx: cos(a) * 11, ry: sin(a) * 11, charge: 0, attaque: 0 });
    m.son('Un gars en chèvre', { fort: .7, vite: 1.25 }); m.figer(.07); m.secouer(9); gicler(h.x, h.y - .4, 8, ['#ffd447', CREME], 5);
    if (h.pv <= 0) mourir();
  }
  async function mourir() {
    const h = heros;
    if (h.epinette) { h.epinette = false; h.pv = h.pvMax; h.invul = 2.5; m.son('Canette', { fort: 1.7 }); m.son('Gorgée'); gicler(h.x, h.y, 40, ['#d8b06a', CREME, '#ffd447'], 7); m.afficher("Sauvé par l'épinette", 'Ça goûte la tapisserie, mais ça marche.', 2200); return; }
    mort = 1; m.son('Trombone triste'); musiqueDe('');
    await m.iris(false, ecranX(h.x), ecranY(h.y - .5), 1.1); await m.dire([[null, "T'ES RENDU TABLETTE."], [null, "(Tiède. Personne veut de toi. On te remet dans le fond, au frette.)"]]);
    h.pv = h.pvMax; const c = carte.donjon ? carte.entree : null; mort = 0; bossActif = null;
    if (c) charger(carte.id, c[0] * SL + 8, c[1] * SH + 10.4); else charger('monde', 36, 30);
  }

  // ── Les bibittes ──
  const versHeros = e => e.x === undefined ? .6 : atan2(heros.y - e.y, heros.x - e.x), loin = e => hypot(heros.x - e.x, heros.y - e.y);
  const BIBITTES = {
    mouche: { pv: 1, r: .26, d: 1, vole: 1, pas(e, dt) { e.t += dt; const a = versHeros(e), pres = loin(e) < 6; e.vx += (cos(a) * (pres ? 6 : 0) + sin(e.t * 5 + e.g) * 13) * dt; e.vy += (sin(a) * (pres ? 6 : 0) + cos(e.t * 6.3 + e.g * 2) * 13) * dt; const n = hypot(e.vx, e.vy); if (n > 2.7) { e.vx *= 2.7 / n; e.vy *= 2.7 / n; } bouger(e, e.vx * dt, e.vy * dt, true); }, dessin(y, e, t) { y.translate(0, -.55 + .1 * sin(t * 6 + e.g)); y.scale(.85, .85); dessinMouche(y, t + e.g, 0); } },
    guepe: { pv: 2, r: .34, d: 1, vole: 1, pas(e, dt) { e.t += dt; const a = versHeros(e), d = loin(e);
      if (e.etat === 'pique') { if (bouger(e, e.vx * dt, e.vy * dt, true) || e.t > .62) { e.etat = ''; e.t = -.7; } }
      else if (e.etat === 'vise') { e.a = a; if (e.t > .55) { Object.assign(e, { etat: 'pique', t: 0, vx: cos(a) * 10.5, vy: sin(a) * 10.5 }); m.son('Mouche', { fort: .5 }); } }
      else { const v = d > 4.2 ? 2.3 : d < 3 ? -1.8 : 0, b = a + PI / 2; bouger(e, (cos(a) * v + cos(b) * 1.5 * sin(e.t * .9 + e.g)) * dt, (sin(a) * v + sin(b) * 1.5 * sin(e.t * .9 + e.g)) * dt, true); if (d < 6 && e.t > 1.3) { e.etat = 'vise'; e.t = 0; } } e.face = cos(a) > 0 ? 1 : -1; },
      dessin(y, e, t) { const vise = e.etat === 'vise'; y.translate(0, -.75 + .07 * sin(t * 7 + e.g)); y.scale(e.face || 1, 1); if (vise) y.rotate(-.35 * sin(min(1, e.t * 3) * 1.57)); for (const s of [-1, 1]) { y.save(); y.rotate(s * .5 + .25 * sin(t * 21 + s)); ovale(y, -.05, -.38, .13, .3, '#d8f3f8', .04); y.restore(); } forme(y, () => { y.moveTo(-.42, .05); y.lineTo(-.68, .14); y.lineTo(-.4, .2); }, NUIT, .05); ovale(y, -.12, .08, .36, .24, '#ffd447'); y.fillStyle = NUIT; for (const a of [-.3, -.12, .06]) y.fillRect(a, -.13, .09, .42); ovale(y, .28, .02, .21, .2, '#f6a329'); oeil(y, .33, -.02, .1, vise ? 1 : .4, 0); if (vise) forme(y, () => { y.moveTo(.2, -.16); y.lineTo(.44, -.1); }, null, .06); } },
    canette: { pv: 2, r: .4, d: 1, pas(e, dt) { e.t += dt; const dx = heros.x - e.x, dy = heros.y - e.y;
      if (e.etat === 'roule') { e.tour += dt * 16; if (bouger(e, e.vx * dt, e.vy * dt)) { e.etat = 'etourdie'; e.t = 0; m.secouer(3); m.son('Tinte', { fort: .5, vite: .7 }); } }
      else if (e.etat === 'vise') { if (e.t > .5) { e.etat = 'roule'; e.t = 0; } }
      else if (e.etat === 'etourdie') { if (e.t > 1.5) { e.etat = ''; e.t = 0; } }
      else { if (e.t > e.pause) { e.t = 0; e.pause = rnd(.7, 1.6); e.a = floor(rnd(0, 4)) * PI / 2; } bouger(e, cos(e.a) * 1.5 * dt, sin(e.a) * 1.5 * dt); if (hypot(dx, dy) < 7.5 && (abs(dx) < .7 || abs(dy) < .7)) Object.assign(e, { etat: 'vise', t: 0, vx: abs(dx) < .7 ? 0 : sign(dx) * 9, vy: abs(dx) < .7 ? sign(dy) * 9 : 0 }); } },
      dessin(y, e, t) { const c = NEONS[floor(e.g * 7) % 4]; if (e.etat === 'roule' || e.etat === 'vise') { const v = e.vy !== 0; if (e.etat === 'vise') y.translate(.05 * sin(t * 17), 0); y.translate(0, -.38); if (v) y.rotate(PI / 2); boite(y, -.36, -.48, .72, .96, .12, c); y.save(); y.beginPath(); y.roundRect(-.36, -.48, .72, .96, .12); y.clip(); y.fillStyle = CREME; const o = ((e.tour || 0) % 2) - 1; y.fillRect(o * .6 - .12, -.4, .24, .8); y.restore(); boite(y, -.36, -.48, .72, .96, .12, null); for (const s of [-1, 1]) boite(y, -.3, s * .5 - .05, .6, .1, .04, '#c9d5da', .05); } else { const k = e.etat === 'etourdie' ? .14 * sin(t * 5) : .06 * sin(t * 9); for (const s of [-1, 1]) ovale(y, s * .18, -.04 - max(0, sin(t * 9 + s)) * .1, .13, .08, c); y.rotate(k); boite(y, -.34, -1.02, .68, .94, .12, c); boite(y, -.29, -1.08, .58, .1, .04, '#c9d5da', .05); boite(y, -.34, -.62, .68, .2, 0, CREME, 0); if (e.etat === 'etourdie') { for (const s of [-1, 1]) forme(y, () => { y.moveTo(s * .15 - .07, -.87); y.lineTo(s * .15 + .07, -.73); y.moveTo(s * .15 + .07, -.87); y.lineTo(s * .15 - .07, -.73); }, null, .05); etoiles(y, t, -1.25); } else { oeil(y, -.14, -.8, .11, cos(e.a), sin(e.a)); oeil(y, .14, -.8, .11, cos(e.a), sin(e.a)); forme(y, () => { y.moveTo(-.12, -.3); y.quadraticCurveTo(0, -.4, .12, -.3); }, null, .05); } } } },
    crabe: { pv: 2, r: .36, d: 1, pas(e, dt) { e.t += dt; if (e.t > e.pause) { e.t = 0; e.pause = rnd(.5, 1.1); const a = versHeros(e), n = loin(e) < 6; e.a = (n && random() < .6 ? a : rnd(0, 7)) + (random() < .5 ? 1 : -1) * .8; e.v = n ? 3.7 : 1.9; } if (e.t < e.pause * .7) { if (bouger(e, cos(e.a) * e.v * dt, sin(e.a) * e.v * dt)) e.a += PI / 2; } },
      dessin(y, e, t) { const va = e.t < e.pause * .7; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) forme(y, () => { const o = va ? .06 * sin(t * 19 + i * 2 + s) : 0; y.moveTo(s * .25, -.22); y.lineTo(s * (.45 + i * .02), -.32 + i * .13 + o); y.lineTo(s * .52, -.05 + i * .06 + o); }, null, .07); const r = .36; forme(y, () => { for (let i = 0; i <= 42; i++) { const a = i / 42 * 2 * PI, q = r * (1 + .1 * cos(a * 14)); y.lineTo(q * cos(a), -.32 + q * .82 * sin(a)); } }, '#c93c32'); ovale(y, 0, -.35, .24, .19, '#e4473b', .035); mots(y, '★', 0, -.34, .26, '#ffd447'); for (const s of [-1, 1]) { forme(y, () => { y.moveTo(s * .12, -.55); y.lineTo(s * .15, -.72); }, null, .05); oeil(y, s * .15, -.76, .09, 0, .6); } } },
    bretzel: { pv: 2, r: .4, d: 1, pas(e, dt) { e.t += dt; e.a += (virer(e.a, versHeros(e)) * .9 + sin(e.t * 2.2 + e.g) * 2) * dt; const n = loin(e) < 7; if (bouger(e, cos(e.a) * (n ? 2.2 : 1.2) * dt, sin(e.a) * (n ? 2.2 : 1.2) * dt)) e.a += 2.4; e.tir = (e.tir ?? rnd(1, 2)) - dt; if (n && e.tir < 0) { e.tir = rnd(1.7, 2.6); const a = versHeros(e); tirs.push({ quoi: 'sel', x: e.x, y: e.y - .35, vx: cos(a) * 5.6, vy: sin(a) * 5.6, r: .17, vie: 2, degat: 1, renvoi: 1 }); m.son('Croc', { fort: .35, vite: 1.5 }); } },
      dessin(y, e, t) { y.translate(0, -.42 + .05 * abs(sin(t * 5))); y.rotate(.14 * sin(t * 5 + e.g)); const tour = () => { y.moveTo(-.12, .3); y.bezierCurveTo(-.75, .3, -.55, -.5, -.2, -.32); y.bezierCurveTo(.05, -.2, .1, .1, .32, .28); y.moveTo(.12, .3); y.bezierCurveTo(.75, .3, .55, -.5, .2, -.32); y.bezierCurveTo(-.05, -.2, -.1, .1, -.32, .28); }; forme(y, tour, null, .27); forme(y, tour, null, .16, '#b0601c'); y.fillStyle = CREME; for (const [a, b] of [[-.45, 0], [.44, .02], [-.3, .27], [.28, .24], [-.02, -.16]]) y.fillRect(a - .03, b - .03, .06, .06); oeil(y, -.2, -.3, .12, cos(versHeros(e)), sin(versHeros(e))); oeil(y, .2, -.3, .12, cos(versHeros(e)), sin(versHeros(e))); } },
    mousse: { pv: 2, r: .42, d: 1, pas(e, dt) { e.t += dt; const g = e.gros || 1; if (e.saute > 0) { e.saute -= dt; bouger(e, e.vx * dt, e.vy * dt); if (e.saute <= 0) { e.ecrase = 1; gicler(e.x, e.y, 5, [CREME, '#ffe9a8'], 2.4); } } else if (e.t > e.pause) { e.t = 0; e.pause = rnd(.6, 1.2); const a = loin(e) < 7.5 ? versHeros(e) + rnd(-.4, .4) : rnd(0, 7), v = 3.6 + g * .4; Object.assign(e, { saute: .42, vx: cos(a) * v, vy: sin(a) * v }); } e.ecrase = max(0, (e.ecrase || 0) - dt * 4); },
      dessin(y, e, t) { const g = e.gros || 1, s = e.saute > 0 ? sin(e.saute / .42 * PI) : 0, k = 1 + .22 * s - .25 * (e.ecrase || 0); y.translate(0, -s * .7 * g); y.scale(g * (2 - k), g * k); forme(y, () => { for (const [i, [a, b, r]] of [[0, -.36, .3], [-.26, -.2, .22], [.26, -.2, .22], [-.12, -.52, .19], [.15, -.5, .17]].entries()) { y.moveTo(a + r, b); y.arc(a, b, r + .02 * sin(t * 4 + i), 0, 7); } }, NUIT, .13); y.fillStyle = CREME; for (const [i, [a, b, r]] of [[0, -.36, .3], [-.26, -.2, .22], [.26, -.2, .22], [-.12, -.52, .19], [.15, -.5, .17]].entries()) { y.beginPath(); y.arc(a, b, r + .02 * sin(t * 4 + i), 0, 7); y.fill(); } y.fillStyle = '#ffe1a0'; for (const [a, b, r] of [[-.2, -.12, .05], [.22, -.3, .06], [.02, -.6, .05]]) { y.beginPath(); y.arc(a, b, r, 0, 7); y.fill(); } oeil(y, -.12, -.36, .1, cos(versHeros(e)), sin(versHeros(e))); oeil(y, .13, -.36, .1, cos(versHeros(e)), sin(versHeros(e))); forme(y, () => y.arc(0, -.2, .08, .2, PI - .2), null, .045); } },
    dessous: { pv: 3, r: .46, d: 1, bouclier: 1, pas(e, dt) { e.t += dt; e.a += borner(virer(e.a, versHeros(e)), -1.7 * dt, 1.7 * dt); const g = e.gros || 1; if (e.etat === 'fonce') { if (bouger(e, cos(e.b) * 8.5 * dt, sin(e.b) * 8.5 * dt) || e.t > .8) { e.etat = ''; e.t = 0; e.etourdi = max(e.etourdi || 0, .9); m.secouer(4); } } else if (e.etat === 'vise') { if (e.t > .6) { e.etat = 'fonce'; e.t = 0; e.b = e.a; } } else { bouger(e, cos(e.a) * 1.7 * dt, sin(e.a) * 1.7 * dt); if (loin(e) < 5 && e.t > 1.8 / g) { e.etat = 'vise'; e.t = 0; } } },
      dessin(y, e, t) { const g = e.gros || 1; y.scale(g, g); for (const s of [-1, 1]) ovale(y, s * .2, -.05 - max(0, sin(t * 9 + s * 1.6)) * .1, .13, .08, '#45b8cb'); if (e.etat === 'vise') y.translate(.04 * sin(t * 17), 0); boite(y, -.42, -.95, .84, .84, .16, '#c98f4e'); ovale(y, 0, -.53, .33, .33, '#e0267d', .045); ovale(y, 0, -.53, .24, .24, CREME, 0); const c = cos(e.a) * .7, d = sin(e.a) * .7; oeil(y, -.12, -.58, .09, c, d); oeil(y, .12, -.58, .09, c, d); forme(y, () => { y.moveTo(-.1, -.4); y.lineTo(.1, -.4); }, null, .05); y.save(); y.translate(0, -.45); y.rotate(e.a); y.translate(.55, 0); boite(y, -.07, -.42, .16, .84, .07, e.etourdi > 0 ? '#8f979a' : '#d9e3e6'); y.restore(); } },
  };
  BIBITTES.dessousChef = { ...BIBITTES.dessous, pv: 9, r: .85, gros: 1.8, chef: 'Dessous-de-verre en chef' };
  BIBITTES.mousseChef = { ...BIBITTES.mousse, pv: 8, r: .95, gros: 2.3, chef: 'La Grosse Mousse' };
  const etoiles = (y, t, h) => { for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; mots(y, '★', cos(a) * .36, h + sin(a) * .1, .22, '#ffd447'); } };
  function dessinMouche(y, t, bec) { for (const s of [-1, 1]) { y.save(); y.rotate(s * .85 + .3 * sin(t * 23)); ovale(y, 0, -.3, .11, .25, '#d8f3f8', .035); y.restore(); } ovale(y, 0, .06, .2, .24, '#6b2c12'); ovale(y, 0, -.12, .17, .14, '#a3452a'); oeil(y, -.1, -.15, .1, .2, .3); oeil(y, .1, -.15, .1, -.2, .3); if (bec) ovale(y, 0, .02, .05, .03 + .05 * bec * abs(sin(t * 11)), NUIT, 0); }
  function naitre(quoi, x, y, plus) { const B = BIBITTES[quoi], e = { type: 'bibitte', quoi, x, y, r: B.r, pv: B.pv, gros: B.gros, chef: B.chef, t: rnd(0, 1), g: random() * 10, a: rnd(0, 7), v: 1.9, vx: 0, vy: 0, pause: rnd(.3, 1), etat: '', recul: 0, naissance: 0, ...plus }; e.pvMax = e.pv; gens.push(e); return e; }
  function blesser(e, d, x, y, avec) {
    if (e.type === 'boss') return BOSS[e.quoi].touche(e, d, x, y, avec);
    const B = BIBITTES[e.quoi], a = atan2(e.y - y, e.x - x);
    if (e.naissance < .3) return;
    if (avec === 'sousverre' && !(e.gros > 1.5)) { e.etourdi = 2.2; m.son('Boing', { fort: .5 }); if (e.pv > 1 || e.quoi !== 'mouche') { e.recul = .1; e.rx = cos(a) * 5; e.ry = sin(a) * 5; return; } }
    if (B.bouclier && !(e.etourdi > 0) && avec !== 'boum' && abs(virer(e.a, atan2(y - e.y, x - e.x))) < 1.15) { m.son('Tinte', { fort: .7 }); gicler((e.x + x) / 2, (e.y + y) / 2 - .4, 6, [CREME, '#ffd447'], 5); e.recul = .08; e.rx = cos(a) * 4; e.ry = sin(a) * 4; if (avec === 'epee') { heros.recul = .1; heros.rx = -cos(a) * 6; heros.ry = -sin(a) * 6; } return; }
    e.pv -= d; e.eclat = .12; e.recul = .13; const f = 9 / (e.gros || 1); e.rx = cos(a) * f; e.ry = sin(a) * f; m.figer(.035); m.son(e.quoi === 'canette' ? 'Tinte' : 'Croc', { fort: .6, vite: rnd(.9, 1.2) }); gicler(e.x, e.y - .4, 7, [CREME, '#ffd447', NEONS[floor(e.g) % 6]], 5);
    if (e.pv <= 0) {
      e.fini = true; m.figer(.05); gicler(e.x, e.y - .3, e.gros > 1.5 ? 40 : 14, [CREME, '#ffe1a0', '#ffd447'], 6); m.son('Bouchon', { vite: rnd(.8, 1.3) });
      if (e.quoi === 'mousseChef') for (let i = 0; i < 3; i++) naitre('mousse', e.x + rnd(-.8, .8), e.y + rnd(-.5, .5), { naissance: .2 });
      else if (e.gros > 1.5) for (let i = 0; i < 5; i++) lacher(e.x + rnd(-1, 1), e.y + rnd(-.7, .7), true); else if (random() < .75) lacher(e.x, e.y);
      if (e.nid) { e.nid.mort = temps; }
    }
  }
  const renvoyer = t => { const v = hypot(t.vx, t.vy) * (t.quoi === 'boulemousse' ? 1.12 : 1.5), b = bossActif, a = b ? atan2(b.y - .6 - t.y, b.x - t.x) : atan2(-t.vy, -t.vx); Object.assign(t, { vx: cos(a) * v, vy: sin(a) * v, ami: true, vie: 3, renvois: (t.renvois || 0) + 1 }); m.son('Tinte'); m.figer(.05); gicler(t.x, t.y, 9, [CREME, '#ffd447'], 6); };

  // ── Les boss ──
  const cercleDe = (e, n, v, quoi, plus) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + (plus?.a0 || 0); tirs.push({ quoi, x: e.x, y: e.y - .3, vx: cos(a) * v, vy: sin(a) * v, r: .2, vie: 2.6, degat: 1, ...plus }); } };
  function abimer(e, d, max_ = 4) { e.pv -= d; e.coups = (e.coups || 0) + 1; if (e.coups >= max_ && e.pv > 0) { e.coups = 0; e.etat = ''; e.t = -.35; const a = versHeros(e); heros.recul = .22; heros.rx = cos(a) * 9; heros.ry = sin(a) * 9; m.son('Boing'); }      // quatre bons coups, pis y se relève
    e.eclat = .12; m.figer(.05); m.secouer(5); m.son('Croc', { vite: .8 }); gicler(e.x + rnd(-.6, .6), e.y - rnd(.3, 1.4), 12, [CREME, '#ffd447', '#e0267d'], 6); return e.pv <= 0; }
  const BOSS = {
    caisse: { nom: 'La Caisse vide', pv: 12, r: 1.15, intro: () => [[{ nom: 'La Caisse vide', timbre: .6, dessiner: (y, t, j) => { y.translate(0, 60); y.scale(84, 84); BOSS.caisse.dessin(y, { etat: j ? 'crache' : '', t: .5, g: 1 }, t); } }, "On m'a laissée ICITTE. VIDE."], [{ nom: 'La Caisse vide', timbre: .6, dessiner: (y, t, j) => { y.translate(0, 60); y.scale(84, 84); BOSS.caisse.dessin(y, { etat: j ? 'crache' : '', t: .5, g: 1 }, t); } }, "Le bac de recyclage était à DEUX PIEDS !"]],
      pas(e, dt) {
        e.t += dt; const a = versHeros(e), rage = e.pv <= 6;
        if (e.etat === '') { if (e.t > (rage ? .45 : .7)) Object.assign(e, { etat: 'saute', t: 0, b: a, sauts: (e.sauts || 0) + 1 }); }
        else if (e.etat === 'saute') { bouger(e, cos(e.b) * 4.6 * dt, sin(e.b) * 4.6 * dt); if (e.t > .55) { m.secouer(10); m.son('Boum', { fort: .6 }); gicler(e.x, e.y, 14, ['#c98f4e', CREME], 6); if (loin(e) < 2.1) souffrir(1, e.x, e.y); const c = e.sauts >= 3; Object.assign(e, { etat: c ? (rage ? 'aspire' : 'crache') : '', t: 0, tirs: 0, sauts: c ? 0 : e.sauts }); } }
        else if (e.etat === 'aspire') { const d = loin(e); if (e.t > .4 && !(heros.recul > 0)) bouger(heros, -cos(a) * 3.5 * dt, -sin(a) * 3.5 * dt); if (random() < dt * 40) { const b = rnd(0, 7); poussieres.push({ x: e.x + cos(b) * 5, y: e.y + sin(b) * 5 - .7, vx: -cos(b) * 9, vy: -sin(b) * 9, vie: .5, t: 0, c: CREME, l: .1 }); } if (d < 1.5) { souffrir(2, e.x, e.y); e.etat = 'crache'; e.t = 0; e.tirs = 0; } if (e.t > 2.1) { e.etat = 'crache'; e.t = 0; e.tirs = 0; } }
        else if (e.etat === 'crache') { const n = rage ? 7 : 5; if (e.tirs < n && e.t > .5 + e.tirs * .26) { const b = a + rnd(-.3, .3); tirs.push({ quoi: 'bouteille', x: e.x, y: e.y - .8, vx: cos(b) * 6.2, vy: sin(b) * 6.2, r: .3, vie: 3, degat: 1, renvoi: 1 }); e.tirs++; m.son('Bouchon'); } if (e.t > .9 + n * .26) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'sonne' && e.t > 3) { e.etat = ''; e.t = 0; }
        if (!['sonne', 'saute'].includes(e.etat) && loin(e) < e.r + .25) souffrir(1, e.x, e.y);
      },
      touche(e, d, x, y, avec) { if (avec === 'bouteille' || avec === 'sousverre' && ['crache', 'aspire'].includes(e.etat)) { e.etat = 'sonne'; e.t = 0; m.son('Coup de poêle'); m.secouer(8); return; } if (e.etat !== 'sonne') { m.son('Tinte', { fort: .5, vite: .6 }); if (avec === 'epee') texteVole(e.x, e.y - 2.4, 'Toc toc'); return; } if (abimer(e, avec === 'capsule' ? d * .5 : d)) return 'mort'; if (e.pv <= 6 && !e.rage) { e.rage = 1; e.etat = ''; e.t = 0; } },
      dessin(y, e, t) { const s = e.etat === 'saute' ? sin(min(1, e.t / .55) * PI) : 0, ouvre = ['crache', 'aspire'].includes(e.etat) ? 1 : e.etat === 'sonne' ? .55 : .12 + .1 * abs(sin(t * 2)); y.translate(0, -s * 1.5); y.scale(1 + .06 * sin(t * 3) * (1 - s), 1 - .05 * sin(t * 3)); if (e.etat === 'sonne') y.rotate(.05 * sin(t * 6));
        forme(y, () => { y.moveTo(-1.25, -1.35); y.lineTo(-1.5, -1.35 - .8 * ouvre); y.lineTo(1.5, -1.35 - .8 * ouvre); y.lineTo(1.25, -1.35); y.closePath(); }, '#8a5a2b', .08); forme(y, () => { y.moveTo(-1.25, -1.35); y.lineTo(1.25, -1.35); y.lineTo(1.1, -1.15); y.lineTo(-1.1, -1.15); y.closePath(); }, NUIT, .08);
        boite(y, -1.3, -1.35, 2.6, 1.35, .06, '#c98f4e', .09); y.fillStyle = '#e0267d'; y.fillRect(-1.26, -.5, 2.52, .28); mots(y, '24', .82, -.98, .4, '#8a5a2b'); if (ouvre > .4) { boite(y, -.95, -1.02, 1.5, .42 * ouvre + .1, .1, NUIT, .06); y.fillStyle = CREME; for (let i = 0; i < 5; i++) { y.beginPath(); y.moveTo(-.9 + i * .3, -1); y.lineTo(-.75 + i * .3, -.84); y.lineTo(-.6 + i * .3, -1); y.fill(); } }
        for (const s of [-1, 1]) { const c = s * .5 - .2, b = -1.72 - .8 * ouvre * .4; if (e.etat === 'sonne') forme(y, () => { y.moveTo(c - .16, b - .16); y.lineTo(c + .16, b + .16); y.moveTo(c + .16, b - .16); y.lineTo(c - .16, b + .16); }, null, .1); else { oeil(y, c, b, .24, cos(versHeros(e)), sin(versHeros(e))); forme(y, () => { const q = e.pv <= 6 ? -1 : 1; y.moveTo(c - .3, b - .2 - s * q * .1); y.lineTo(c + .3, b - .2 + s * q * .1); }, null, .1); } } if (e.etat === 'sonne') { y.save(); y.scale(2, 2); etoiles(y, t, -1.35); y.restore(); } },
      gagne: async () => { await m.dire([[null, "(La caisse s'aplatit toute seule. Est belle, à plat.)"], [{ nom: 'La Caisse vide', timbre: .6 }, "...Merci. J'étais tannée."]]); await trouver('cap1'); await trouver('fut'); } },
    fut: { nom: 'Le Fût', pv: 15, r: 1, intro: () => [[{ nom: 'Le Fût', timbre: .5, dessiner: (y, t) => { y.translate(0, 90); y.scale(90, 90); BOSS.fut.dessin(y, { etat: 'pause', t, g: 1 }, t); } }, 'GLOUGLOUGLOU.'], [null, "(Y parle pas. C'est un fût. Mais y'est pas content, pis juste une grosse brassée peut le débarrer.)"]],
      pas(e, dt) {
        e.t += dt; const rage = e.pv <= 7;
        if (e.etat === '') { const cx = salle.X + 8, cy = salle.Y + 6.6, d = hypot(cx - e.x, cy - e.y); if (d > .15) bouger(e, (cx - e.x) / d * 4 * dt, (cy - e.y) / d * 4 * dt); else if (e.t > .5) Object.assign(e, { etat: 'arrose', t: 0, jet: versHeros(e) + 1.3, sens: random() < .5 ? 1 : -1 }); }
        else if (e.etat === 'arrose') { if (e.t > .8) { e.jet += e.sens * (rage ? 1.15 : .95) * dt; const n = rage ? 2 : 1, d = loin(e), a = versHeros(e); for (let i = 0; i < n; i++) { const b = e.jet + i * PI; if (abs(virer(b, a)) * d < .42 && d < 9 && cos(virer(b, a)) > 0) souffrir(1, e.x, e.y); for (let k = 0; k < 2; k++) if (random() < .5) { const q = rnd(1, 9); poussieres.push({ x: e.x + cos(b) * q, y: e.y - .3 + sin(b) * q, vx: cos(b) * 5 + rnd(-1, 1), vy: sin(b) * 5 + rnd(-1, 1), vie: .3, t: 0, c: hasard([CREME, '#ffe1a0']), l: .14 }); } } } if (e.t > (rage ? 5 : 4.4)) { e.etat = 'penche'; e.t = 0; } }
        else if (e.etat === 'penche') { if (e.t > .7) { const a = versHeros(e); Object.assign(e, { etat: 'roule', t: 0, vx: cos(a), vy: sin(a), bonds: 0 }); } }
        else if (e.etat === 'roule') { const v = rage ? 9.5 : 8, ax = e.x, ay = e.y; e.tour = (e.tour || 0) + dt * 9; if (bouger(e, e.vx * v * dt, e.vy * v * dt)) { const nx = e.x - ax - e.vx * v * dt, ny = e.y - ay - e.vy * v * dt; if (abs(nx) > abs(ny)) e.vx *= -1; else e.vy *= -1; e.bonds++; m.secouer(8); m.son('Boum', { fort: .5, vite: 1.4 }); if (rage) cercleDe(e, 6, 5, 'sel', { a0: random() * 6, renvoi: 1 }); } if (e.bonds >= 5) { e.etat = 'pause'; e.t = 0; } }
        else if (e.etat === 'pause') { if (e.t > 3.2) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'sonne' && e.t > 3.6) { e.etat = ''; e.t = 0; }
        if (e.etat !== 'sonne' && loin(e) < e.r + .28) souffrir(1, e.x, e.y);
        if (heros.brassees < 1 && !gens.some(g => g.type === 'objet' && g.quoi === 'brassee') && !tirs.some(t => t.quoi === 'brassee')) for (const s of [-1, 1]) gens.push({ type: 'objet', quoi: 'brassee', x: salle.X + 8 + s * 5.5, y: salle.Y + 9.5, r: .3, t: 0, z: 3, vz: 0 });
      },
      touche(e, d, x, y, avec) { if (avec === 'boum') { if (e.etat !== 'sonne') { e.etat = 'sonne'; e.t = 0; m.son('Coup de poêle'); } if (abimer(e, 1)) return 'mort'; return; } if (e.etat !== 'sonne') { m.son('Tinte', { fort: .6, vite: .5 }); if (avec === 'epee') texteVole(e.x, e.y - 2.2, 'BONG'); return; } if (abimer(e, avec === 'capsule' ? d * .5 : d)) return 'mort'; },
      dessin(y, e, t) { const r = e.etat === 'roule'; if (e.etat === 'arrose' && e.t !== undefined) for (let i = 0; i < (e.pv <= 7 ? 2 : 1); i++) { const b = e.jet + i * PI, p = e.t < .8; y.save(); y.translate(0, -.3); y.rotate(b); if (p) { y.globalAlpha = .4; y.fillStyle = CREME; y.fillRect(1, -.08, 8, .16); } else { forme(y, () => { y.moveTo(.7, -.16); for (let k = 0; k <= 16; k++) y.lineTo(.8 + k * .52, -.3 - .1 * sin(k * 1.9 - t * 14)); for (let k = 16; k >= 0; k--) y.lineTo(.8 + k * .52, .3 + .1 * sin(k * 1.7 - t * 14)); y.closePath(); }, CREME, .09); } y.restore(); }
        if (r || e.etat === 'penche') { const k = r ? 1 : min(1, e.t / .5); y.translate(0, -.6 * k); y.rotate(r ? atan2(e.vy, e.vx) + PI / 2 : k * 1.2); y.translate(0, .8); }
        boite(y, -1, -2.1, 2, 2.1, .3, '#aebcc2', .09); for (const b of [-1.62, -.62]) boite(y, -1.08, b - .09, 2.16, .2, .09, '#8f9ea5', .06); y.fillStyle = '#d6e0e4'; y.fillRect(-.72, -1.98, .2, 1.86); mots(y, 'FÛT', 0, -.32, .34, '#5b6a72');
        const s = e.etat === 'sonne'; for (const q of [-1, 1]) if (s) forme(y, () => { y.moveTo(q * .38 - .15, -1.25); y.lineTo(q * .38 + .15, -.95); y.moveTo(q * .38 + .15, -1.25); y.lineTo(q * .38 - .15, -.95); }, null, .09); else { oeil(y, q * .38, -1.1, .25, cos(versHeros(e)), sin(versHeros(e))); forme(y, () => { y.moveTo(q * .38 - .28, -1.36 + q * .12); y.lineTo(q * .38 + .28, -1.36 - q * .12); }, null, .1); }
        boite(y, -.12, -2.45, .24, .4, .05, '#8f9ea5', .06); boite(y, -.36, -2.6, .72, .2, .08, '#e0267d', .06); if (e.etat === 'pause') { const g = (t * 1.6) % 1; ovale(y, .5, -2.3 + g * .8, .07, .1, '#ffd447', .03); } if (s) { y.save(); y.scale(2, 2); etoiles(y, t, -1.45); y.restore(); } },
      gagne: async () => { await m.dire([[{ nom: 'Le Fût', timbre: .5 }, 'glou...'], [null, "(C'était de la mousse depuis le début. C'est toujours juste de la mousse, à la fin.)"]]); await trouver('cap2'); await trouver('fut'); } },
    canettedorf: { nom: 'Canettedorf', pv: 22, r: .8, intro: () => [[DORF, 'Tiens, tiens. Un autre qui vient se servir pis qui remplit jamais.'], [DORF, "J'vas débrancher le frigo. Pis TOUTE va virer TABLETTE !"], ['moi', "J'suis juste venu me chercher de quoi à boire."], [DORF, "C'EST CE QU'Y DISENT TOUTES !"]],
      pas(e, dt) {
        e.t += dt; const a = versHeros(e), d = loin(e), p2 = e.pv <= 14;
        if (e.geante) return BOSS.canettedorf.geante(e, dt, a, d);
        if (e.etat === '') { const v = d > 5.5 ? 2.8 : d < 3.8 ? -2.8 : 0, b = a + PI / 2; bouger(e, (cos(a) * v + cos(b) * 2 * sin(temps * .8)) * dt, (sin(a) * v + sin(b) * 2 * sin(temps * .8)) * dt); if (e.t > 1.1) { e.t = 0; e.tour = (e.tour || 0) + 1; e.etat = p2 && e.tour % 3 === 0 ? 'pilon' : e.tour % 2 ? 'boule' : 'elan'; e.b = a; e.lance = false; } }
        else if (e.etat === 'boule') { if (e.t > .7 && !e.lance) { e.lance = true; tirs.push({ quoi: 'boulemousse', x: e.x, y: e.y - 1.2, vx: cos(a) * 6, vy: sin(a) * 6, r: .42, vie: 4, degat: 1, renvoi: 1, renvois: 0 }); m.son('Laser cheap', { fort: .5 }); } if (e.t > 1.1 && !tirs.some(t => t.quoi === 'boulemousse')) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'elan') { if (e.t < .6) e.b = a; else { bouger(e, cos(e.b) * 12 * dt, sin(e.b) * 12 * dt); if (e.t > 1.05) { e.etat = ''; e.t = 0; } } }
        else if (e.etat === 'pilon') { if (e.t < .75) { bouger(e, cos(a) * min(d, 6) * dt * 1.2, sin(a) * min(d, 6) * dt * 1.2); } else if (!e.lance) { e.lance = true; m.secouer(16); m.son('Boum'); if (d < 1.8) souffrir(1, e.x, e.y); cercleDe(e, 10, 5.2, 'capsuleroulante', { a0: random() }); if (gens.filter(g => g.type === 'bibitte').length < 2) naitre('canette', salle.X + (random() < .5 ? 3 : 13), salle.Y + 9); } if (e.t > 1.3) { e.etat = ''; e.t = 0; } }
        else if (e.etat === 'sonne' && e.t > 3.2) { e.etat = ''; e.t = 0; }
        if (e.etat !== 'sonne' && !(e.etat === 'pilon' && e.t < .7) && d < e.r + .3) souffrir(1, e.x, e.y);
      },
      geante(e, dt, a, d) {
        if (e.etat === 'vise') { e.b = a; if (e.t > .75) { e.etat = 'fonce'; e.t = 0; } }
        else if (e.etat === 'fonce') { if (bouger(e, cos(e.b) * 11.5 * dt, sin(e.b) * 11.5 * dt) || e.t > 1.6) { m.secouer(9); m.son('Vitre', { fort: .5 }); e.pression++; cercleDe(e, 7, 4.6, 'capsuleroulante', { a0: random() }); e.etat = e.pression >= 3 ? 'pression' : 'vise'; e.t = 0; if (e.pression >= 3) m.afficher('Y EST BRASSÉ !', 'DÉCAPSULE-LE !', 2200); } }
        else if (e.etat === 'pression') { if (random() < dt * 30) poussieres.push({ x: e.x + rnd(-.3, .3), y: e.y - 3.3, vx: rnd(-1.5, 1.5), vy: rnd(-4, -1), vie: .5, t: 0, c: CREME, l: .13 }); if (e.t > 5) { e.etat = 'vise'; e.t = 0; e.pression = 1; } }
        if (e.etat !== 'pression' && d < e.r + .3) souffrir(1, e.x, e.y);
      },
      touche(e, d, x, y, avec) {
        if (e.geante) { if (e.etat === 'pression' && avec === 'epee') return 'mort'; m.son('Tinte', { vite: .5 }); return; }
        if (avec === 'boulemousse') return;
        if (e.etat !== 'sonne') { m.son('Tinte', { fort: .6 }); if (avec === 'boum') { e.etat = 'sonne'; e.t = 1.2; } else return; }
        if (abimer(e, avec === 'capsule' ? d * .5 : d, 6) || e.pv <= 7) return e.transfo ? undefined : (e.transfo = 1, 'transfo');
      },
      dessin(y, e, t) {
        if (e.geante) { const p = e.etat === 'pression', v = e.etat === 'vise'; y.translate(p ? .03 * sin(t * 13) : 0, 0); if (e.etat === 'fonce') y.rotate(cos(e.b) * .25); if (v) y.scale(1 + .04 * sin(t * 9), 1 - .04 * sin(t * 9)); const c = '#8a4a16'; forme(y, () => { y.moveTo(-1.05, 0); y.lineTo(-1.05, -1.7); y.quadraticCurveTo(-1.05, -2.2, -.42, -2.55); y.lineTo(-.36, -3.15); y.lineTo(.36, -3.15); y.lineTo(.42, -2.55); y.quadraticCurveTo(1.05, -2.2, 1.05, -1.7); y.lineTo(1.05, 0); y.quadraticCurveTo(0, .16, -1.05, 0); }, c, .1); y.fillStyle = '#c9792b'; y.fillRect(-.84, -1.72, .18, 1.5); boite(y, -1.05, -1.5, 2.1, 1.05, 0, CREME, .07); y.fillStyle = '#e0267d'; y.fillRect(-1, -.68, 2, .2); mots(y, '1,18 L', 0, -.56, .22, CREME); for (const s of [-1, 1]) { oeil(y, s * .36, -1.14, .22, cos(versHeros(e)), sin(versHeros(e))); forme(y, () => { const q = p ? 1 : -1; y.moveTo(s * .36 - .27, -1.4 - s * q * .1); y.lineTo(s * .36 + .27, -1.4 + s * q * .1); }, null, .1); } forme(y, () => y.arc(0, -.76, .2, PI + .3, -.3), null, .08); y.save(); y.translate(0, -3.2); if (p) y.rotate(.1 * sin(t * 12)); boite(y, -.46, -.18, .92, .3, .06, '#ffd447', .08); y.restore(); return; }
        const s = e.etat === 'sonne', haut = s ? 0 : .3 + .12 * sin(t * 2.4), sautil = e.etat === 'pilon' && e.t < .75 ? sin(e.t / .75 * PI) * 3 : 0; y.translate(0, -haut - sautil); if (s) y.rotate(.35);
        forme(y, () => { y.moveTo(-.55, -1.7); y.quadraticCurveTo(-1.5, -.7 + .12 * sin(t * 3), -1.2, .12); y.lineTo(-.7, -.08); y.lineTo(-.3, .14); y.lineTo(.3, -.08); y.lineTo(.75, .14); y.lineTo(1.2, 0); y.quadraticCurveTo(1.45, -.7 - .12 * sin(t * 3), .55, -1.7); }, '#4a0f6b', .08);
        forme(y, () => { y.moveTo(-.58, -1.75); y.lineTo(-.44, -1.2); y.lineTo(-.62, -.85); y.lineTo(-.5, -.12); y.lineTo(.5, -.12); y.lineTo(.64, -.8); y.lineTo(.42, -1.15); y.lineTo(.58, -1.75); y.closePath(); }, '#2c8a57', .08); y.fillStyle = '#7ccb5a'; y.fillRect(-.38, -1.65, .12, 1.4); boite(y, -.6, -1.85, 1.2, .17, .06, '#c9d5da', .06);
        for (const [i, c] of ['#ffd447', '#e0267d', '#ffd447'].entries()) forme(y, () => { const X = (i - 1) * .36; y.moveTo(X - .17, -1.85); y.lineTo(X, -2.35 - (i === 1) * .12); y.lineTo(X + .17, -1.85); y.closePath(); }, c, .06);
        for (const q of [-1, 1]) if (s) forme(y, () => { y.moveTo(q * .22 - .1, -1.5); y.lineTo(q * .22 + .1, -1.3); y.moveTo(q * .22 + .1, -1.5); y.lineTo(q * .22 - .1, -1.3); }, null, .07); else { oeil(y, q * .22, -1.4, .16, cos(versHeros(e)), sin(versHeros(e))); forme(y, () => { y.moveTo(q * .22 - .2, -1.57 + q * .09); y.lineTo(q * .22 + .2, -1.57 - q * .09); }, null, .08); }
        forme(y, () => y.arc(0, -.86, .2, s ? PI + .4 : .2, s ? -.4 : PI - .2), s ? null : NUIT, .07); if (e.etat === 'boule' && !e.lance) { const r = min(.42, e.t * .6); forme(y, () => y.arc(cos(e.b) * .9, -1.2, r, 0, 7), CREME, .07); } if (e.etat === 'elan' && e.t < .6) mots(y, '!', 0, -2.9, .9, '#ffd447'); if (s) { y.save(); y.scale(1.6, 1.6); etoiles(y, t, -1.6); y.restore(); }
      },
      gagne: () => finale() },
  };
  const DORF = { nom: 'Canettedorf', timbre: .55, dessiner(y, t) { y.translate(0, 110); y.scale(108, 108); BOSS.canettedorf.dessin(y, { etat: '', t: 0, g: 1, pv: 20 }, t); } };
  async function vaincre(e) {
    if (e.vaincu) return; e.vaincu = true; tirs = []; for (const g of gens) if (g.type === 'bibitte') g.fini = true;
    m.figer(.25); m.secouer(22); m.son('Boum'); musiqueDe('');
    if (e.quoi === 'canettedorf') { await finale(); return; }
    for (let i = 0; i < 5; i++) { gicler(e.x + rnd(-1, 1), e.y - rnd(0, 2), 22, [CREME, '#ffd447', '#c98f4e'], 8); await pause(150); }
    e.fini = true; bossActif = null; m.son('Victoire'); await pause(500); heros.pv = heros.pvMax;
    await BOSS[e.quoi].gagne(); drapeaux.add('boss:' + e.quoi); musiqueDe('donjon');
    gens.push({ type: 'sortie', x: salle.X + 8, y: salle.Y + 5, t: 0 }); sauver();
  }

  // ── Les affaires : cloches, blocs, coffres, portes ──
  const TOUNE_BOUTEILLES = [0, 2, 4, 3, 1], NOTES = [62, 66, 69, 72, 74];
  function sonner(o) {
    o.choc = 1;
    if (o.type === 'cloche') { m.son('Tinte'); if (o.fait) return; o.fait = true; if (carte.id === 'monde') { drapeaux.add('pontouvert'); ouvrirPont(); m.afficher('Ding !', 'Le pont descend. Lentement. Comme tous les ponts.'); sauver(); } else if (carte.id === 'brasserie') { drapeaux.add('brasserie:herse'); lever('herse'); } else if (gens.some(g => g.type === 'pont' && memeSalle(g, o))) { drapeaux.add(`${carte.id}:pont${salle.cle}`); ouvrirPont(); } else { drapeaux.add(`${carte.id}:cloche${salle.cle}`); verifierHerse(); } }
    if (o.type === 'note') { noter(o.n); if (tounes?.joue) return; const s = tounes ??= { suite: [] }; s.suite.push(o.n); const k = s.suite.length - 1; if (s.suite[k] !== TOUNE_BOUTEILLES[k]) { if (k > 0) texteVole(o.x, o.y - 1.5, 'Ouch'); tounes = { suite: s.suite[k] === TOUNE_BOUTEILLES[0] ? [o.n] : [] }; } else if (k === 4) { tounes = null; reussirToune(); } }
  }
  const noter = n => { const o = Toune.joue() && sonOuvert; if (o) Toune.pincer?.(NOTES[n]); m.son('Tinte', { vite: 2 ** ((NOTES[n] - 69) / 12), fort: .8 }); };
  async function jouerToune() { tounes = { joue: true }; for (const n of TOUNE_BOUTEILLES) { await pause(420); const o = gens.find(g => g.type === 'note' && g.n === n); if (o) { o.choc = 1; noter(n); } } await pause(300); tounes = null; }
  async function reussirToune() { m.son('Victoire'); if (carte.id === 'monde') { if (drapeaux.has('toune')) return; drapeaux.add('toune'); await m.dire([[1, "C'est ÇA ! La toune du brasseur ! Garde-la, a peut servir."]]); await trouver('cannes10'); sauver(); } else { drapeaux.add('brasserie:toune'); for (const g of gens) if (g.type === 'coffre' && g.quoi === 'cle') { g.cache = false; gicler(g.x, g.y, 20, ['#ffd447', CREME], 5); } } }
  const memeSalle = (a, b) => floor(a.x / SL) === floor(b.x / SL) && floor(a.y / SH) === floor(b.y / SH);
  function ouvrirPont() { m.son('Tiroir'); for (const g of gens) if (g.type === 'pont' && (carte.id === 'monde' || !salle || memeSalle(g, { x: salle.X + 1, y: salle.Y + 1 }))) { g.ouvert = true; if (g.grand) { for (let y = PONT[0][1]; y <= PONT[1][1]; y++) for (let x = PONT[0][0] - 1; x <= PONT[1][0]; x++) if (caseDe(x, y) === '~') poser(x, y, '='); } else poser(g.x, g.y, '='); } }
  function lever(sorte) { m.son('Tiroir'); for (const g of gens) if (g.type === 'porte' && g.sorte === sorte && !g.ouverte) ouvrirPorte(g); }
  function verifierHerse() {                              // la pyramide : le glaçon sur la plaque ET la cloche
    const a = gens.some(g => g.type === 'plaque' && g.pese), b = drapeaux.has(`${carte.id}:cloche${salle.cle}`);
    if (carte.id === 'pyramide') { if (a) for (let y = 0; y < SH; y++) for (let x = 0; x < SL; x++) if (caseDe(salle.X + x, salle.Y + y) === 'H') { poser(salle.X + x, salle.Y + y, '.'); m.son('Tiroir'); } if (b) { drapeaux.add('pyramide:herse'); lever('herse'); } }
    else if (a) { drapeaux.add(`${carte.id}:plaque${salle.cle}`); let n = 0; for (let y = 0; y < SH; y++) for (let x = 0; x < SL; x++) if (caseDe(salle.X + x, salle.Y + y) === 'H') { poser(salle.X + x, salle.Y + y, '.'); n++; } if (n) { m.son('Tiroir'); m.son('Victoire', { fort: .5 }); } }
  }
  function pousserBlocs(a, dt) {
    const h = heros, dx = abs(a.x) > abs(a.y) ? sign(a.x) : 0, dy = dx ? 0 : sign(a.y);
    for (const b of gens) if (b.type === 'bloc' && !b.va && abs(h.x + dx * .62 - b.x) < .55 && abs(h.y + dy * .62 - b.y) < .55) {
      h.pousse += dt * 2; if (h.pousse < .32) return;
      const X = b.x + dx, Y = b.y + dy; if (!DUR.includes(caseDe(X, Y)) && !gens.some(g => g !== b && g.dur && abs(g.x - X) < .8 && abs(g.y - Y) < .8) && (!carte.donjon || (X > salle.X + 1 && X < salle.X + SL - 1 && Y > salle.Y + 1 && Y < salle.Y + SH - 1))) { b.va = { x: X, y: Y }; m.son('Gratte', { fort: .6 }); h.pousse = 0; }
      return;
    }
  }
  function ouvrirPorte(g) { if (g.ouverte) return; g.ouverte = true; g.dur = null; drapeaux.add(g.cle); m.son('Tiroir', { fort: .7 }); gicler(g.x, g.y, 10, ['#c98f4e', CREME], 4); for (const o of cartes[carte.id].objets) if (o.cle === g.cle) o.ouverte = true; for (const o of gens) if (o.cle === g.cle && !o.ouverte) { o.ouverte = true; o.dur = null; } }
  function interagir() {
    const h = heros, fx = h.x + cos(h.angle) * .7, fy = h.y + sin(h.angle) * .7; let mieux = null, dm = 1.08;
    for (const o of gens) { if (o.cache || o.fini || !['pnj', 'pancarte', 'coffre', 'porte', 'entree', 'gobeuse', 'monument', 'table'].includes(o.type) || o.ouverte) continue; const d = hypot(o.x - fx, (o.y - fy) * 1.05) - (o.type === 'pnj' ? .25 : o.type === 'entree' ? .5 : 0); if (d < dm) { dm = d; mieux = o; } }
    if (!mieux) return false;
    const o = mieux;
    if (o.type === 'pnj') { const d = o.x - h.x; o.dir = d > 0 ? -1 : 1; m.gelArriere(1); memeFace(o).then(() => jaser[o.qui]()).finally(() => m.gelArriere(-1)); }
    else if (o.type === 'pancarte') m.dire([[null, PANCARTES[o.cle] ?? '...']]);
    else if (o.type === 'gobeuse') m.dire([[null, 'GOBEUSE À CANETTES. HORS SERVICE.'], [null, "(Le papier est jauni. Y'a une date dessus. C'est pas de cette décennie-là.)"]]);
    else if (o.type === 'monument') m.dire([[null, drapeaux.has('fin') ? "La Dernière Frette est revenue. Personne y touche. On sait pourquoi, astheure." : 'Ici reposait la Dernière Frette. 2019 – mardi.']]);
    else if (o.type === 'table') m.dire([[null, drapeaux.has('cap3') ? '(Solide comme le roc.)' : '(Toc. Toc. Toc. Toc. A branle.)']]);
    else if (o.type === 'coffre') { if (o.ouvert) return false; o.ouvert = true; drapeaux.add(o.cle); m.son('Couvercle'); m.gelArriere(1); trouver(o.quoi).finally(() => { m.gelArriere(-1); sauver(); }); }
    else if (o.type === 'porte') { if (o.sorte === 'cle') { if (h.cles > 0) { h.cles--; ouvrirPorte(o); sauver(); } else m.dire([[null, "C'est barré. Ça prend une petite clé."]]); } else if (o.sorte === 'grosse') { if (drapeaux.has(carte.id + ':c4')) { ouvrirPorte(o); sauver(); } else m.dire([[null, "La serrure est grosse comme ta face. Ça prend une GROSSE clé."]]); } else if (o.sorte === 'fissure') m.dire([[null, drapeaux.has('brassee') ? '(Le mur est fissuré. Tu sais quoi faire.)' : '(Le mur est fissuré. Si seulement de quoi pouvait péter...)']]); else m.dire([[null, "C'est barré de l'autre bord. Y doit y avoir une cloche."]]); }
    else if (o.type === 'entree') { if (o.vers === 'pyramide' && !['cap1', 'cap2', 'cap3'].every(c => drapeaux.has(c))) { m.dire([[null, `Trois trous ronds dans la porte. T'as ${['cap1', 'cap2', 'cap3'].filter(c => drapeaux.has(c)).length} capsule(s) d'or sur 3.`]]); return true; } entrer(o); }
    return true;
  }
  async function entrer(o) {
    const h = heros; m.gelArriere(1); h.retour = { x: o.x, y: o.y + 1 };
    if (o.vers === 'pyramide' && !drapeaux.has('pyramideouverte')) { drapeaux.add('pyramideouverte'); m.son('Tinte'); await m.dire([[null, 'Clic. Clic. Clic. Les trois capsules rentrent. LA TRICAPSULE EST COMPLÈTE.'], [GINETTE, "Hé ! Écoute ! J't'attends dehors. J'ai de quoi sur le feu."], ['moi', "T'es une mouche."], [GINETTE, '...J\'ai de quoi sur le fruit.']]); }
    await m.iris(false, ecranX(h.x), ecranY(h.y - .5)); const c = SALLES[o.vers].entree; charger(o.vers, c[0] * SL + 8, c[1] * SH + 10.4); m.gelArriere(-1);
  }
  async function trouver(quoi) {
    const h = heros, [gros, petit] = TROUVE[quoi];
    h.montre = quoi; m.gelArriere(1); m.son('Victoire', { fort: .8 }); m.afficher(gros, petit, 3000);
    if (quoi === 'fut') { h.pvMax += 2; h.pv = h.pvMax; } if (quoi === 'cle') h.cles++; if (quoi === 'brassee') { h.brassees = 8; h.choix = 'brassee'; } if (quoi === 'sousverre') h.choix = 'sousverre'; if (quoi === 'epinette') h.epinette = true; if (quoi === 'plein') h.pv = h.pvMax; if (/^cannes/.test(quoi)) h.cannes += +quoi.slice(6);
    if (!['cle', 'grosse', 'fut', 'epinette', 'plein'].includes(quoi) && !/^cannes/.test(quoi)) drapeaux.add(quoi);
    await pause(2300); h.montre = null; m.gelArriere(-1);
  }
  function ecoute() { const [t] = objectif(); m.son('Mouche', { fort: .6 }); m.dire([[GINETTE, 'Hé ! Écoute !'], [GINETTE, t]]); dernierHe = temps; }

  // ── Changer de place ──
  function charger(id, x, y) {
    carte = cartes[id] ??= id === 'monde' ? batirMonde() : batirDonjon(id); versions = carte.versions ??= {};
    gens = []; tirs = []; poussieres = []; salle = null; glisse = null; bossActif = null; tounes = null;
    Object.assign(heros, { x, y, recul: 0, attaque: 0, charge: 0, invul: 1, angle: carte.donjon ? -PI / 2 : PI / 2, entreeX: x, entreeY: y });
    for (const o of carte.objets) {
      const g = { ...o, t: 0 };
      if (g.type === 'nid') { if (!carte.donjon) gens.push(g); continue; }
      if (g.type === 'boss') continue;
      if (g.type === 'coffre') { g.ouvert = drapeaux.has(g.cle); g.dur = [.44, .4]; if (carte.id === 'brasserie' && g.quoi === 'cle') g.cache = !drapeaux.has('brasserie:toune') && !g.ouvert; else if (g.ouvert) g.cache = false; }
      if (g.type === 'porte') { g.ouverte = drapeaux.has(g.cle) || g.sorte === 'herse' && drapeaux.has(id + ':herse'); if (!g.ouverte) g.dur = g.couche ? [.5, 1, 1] : [1, .5, .5]; }
      if (g.type === 'pnj') { g.dur = [.26, .22]; g.corps = Sestosol.nouvelle(0, 0, { tete: g.tete, dir: 1 }); g.g = random() * 9; if (g.tete >= Sestosol.tetes.length) g.corps.tete = 9; }
      if (g.type === 'bloc') { g.dur = [.46, .46, .46]; g.x0 = g.x; g.y0 = g.y; } if (g.type === 'note') { g.dur = [.16, .16, .1]; g.pv = 0; }
      if (g.type === 'cloche') { g.dur = [.2, .15]; g.fait = id === 'monde' ? drapeaux.has('pontouvert') : id === 'brasserie' && drapeaux.has('brasserie:herse'); }
      if (g.type === 'pancarte') g.dur = [.34, .2]; if (g.type === 'maison') g.dur = [2, 1.7, -.1]; if (g.type === 'gobeuse') g.dur = [.6, .5]; if (g.type === 'table') g.dur = [.9, .5]; if (g.type === 'comptoir') g.dur = [1.3, .4]; if (g.type === 'monument') g.dur = [.8, .6]; if (g.type === 'fontaine') g.dur = [1, .7, .3];
      if (g.type === 'entree') g.dur = g.vers === 'pyramide' ? [3.6, 3.2, -.2] : [2.4, 2.4, -.2]; if (g.type === 'roule') g.r = .55;
      gens.push(g);
    }
    if (id === 'monde') { if (drapeaux.has('pontouvert')) ouvrirPont(); if (drapeaux.has('epee')) ginette ??= { x, y }; if (ginette) { ginette.x = x; ginette.y = y - 1; } }
    for (const d of drapeaux) if (d.startsWith(`x:${id}:`)) { const [a, b] = d.split(':')[2].split(',').map(Number); ouvrirFissure(a, b, true); }
    if (carte.donjon) { entrerSalle(floor(x / SL), floor(y / SH), true); musiqueDe('donjon'); } else musiqueDe('monde');
    cam.x = heros.x; cam.y = heros.y; cadrer(1); m.iris(true, ecranX(x), ecranY(y - .5)); m.afficher(carte.nom, carte.sous ?? ''); sauver();
  }
  function entrerSalle(cx, cy, direct) {
    const cle = cx + ',' + cy, p = carte.pieces[cle]; if (!p) return;
    const avant = salle; salle = { cx, cy, X: cx * SL, Y: cy * SH, cle, p }; visites.add(carte.id + ':' + cle);
    gens = gens.filter(g => g.type !== 'bibitte' && g.type !== 'boss' && !(g.type === 'objet')); tirs = [];
    const ici = o => floor(o.x / SL) === cx && floor(o.y / SH) === cy, vide = drapeaux.has(`${carte.id}:vide${cle}`);
    for (const o of carte.objets) if (ici(o)) { if (o.type === 'nid' && !(p.combat && vide)) naitre(o.quoi, o.x, o.y); if (o.type === 'boss' && !drapeaux.has('boss:' + o.quoi)) { const B = BOSS[o.quoi]; bossActif = { type: 'boss', quoi: o.quoi, x: o.x, y: o.y, r: B.r, pv: B.pv, pvMax: B.pv, t: -1, g: 1, a: 0, etat: '' }; gens.push(bossActif); presenter(B); } }
    for (const g of gens) if (g.type === 'coffre' && ici(g) && p.combat) g.cache = !vide && !g.ouvert;
    if (!drapeaux.has(`${carte.id}:plaque${cle}`)) for (const g of gens) if (g.type === 'bloc' && ici(g)) { g.x = g.x0 ??= g.x; g.y = g.y0 ??= g.y; g.va = null; }      // un glaçon coincé ? Sors, rentre, y'est revenu à sa place
    if (carte.id !== 'monde' && drapeaux.has(`${carte.id}:pont${cle}`)) for (const g of gens) if (g.type === 'pont' && ici(g)) { g.ouvert = true; poser(g.x, g.y, '='); }
    if (drapeaux.has(`${carte.id}:plaque${cle}`)) for (let y = 0; y < SH; y++) for (let x = 0; x < SL; x++) if (caseDe(salle.X + x, salle.Y + y) === 'H') poser(salle.X + x, salle.Y + y, '.');
    if (!direct) { glisse = { t: 0, de: { ...cam }, avant }; const h = heros; h.x += cos(h.angle) * .5; h.y += sin(h.angle) * .5; }
    heros.entreeX = heros.x; heros.entreeY = heros.y;
  }
  async function presenter(B) { m.gelArriere(1); await pause(700); musiqueDe('boss'); await m.dire(B.intro()); m.afficher(B.nom, '', 1800); m.gelArriere(-1); }
  const barree = () => carte.donjon && salle && (salle.p.combat && !drapeaux.has(`${carte.id}:vide${salle.cle}`) || bossActif);
  function ouvrirFissure(x, y, muet) { const vus = [[x, y]]; while (vus.length) { const [a, b] = vus.pop(); if (carte.g[b]?.[a] !== 'x') continue; poser(a, b, solDe(a, b)); if (!muet) gicler(a + .5, b + .5, 14, ['#d8f3f8', '#8be4ee', CREME], 6); vus.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } if (!muet) { let a = x, b = y; while (cartes[carte.id].brut?.[b]?.[a - 1] === 'x') a--; drapeaux.add(`x:${carte.id}:${x},${y}`); } }
  function exploser(t) {
    m.son('Boum'); m.secouer(14); gicler(t.x, t.y, 46, [CREME, '#ffe1a0', '#ffd447'], 9); poussieres.push({ x: t.x, y: t.y, vx: 0, vy: 0, vie: .28, t: 0, onde: 2 });
    for (const e of gens) if (e.pv > 0 && hypot(e.x - t.x, e.y - t.y) < 1.9 + e.r) { if (blesser(e, 3, t.x, t.y, 'boum') === 'mort') vaincre(e); }
    if (hypot(heros.x - t.x, heros.y - t.y) < 1.6) souffrir(1, t.x, t.y);
    for (let y = floor(t.y - 1.8); y <= t.y + 1.8; y++) for (let x = floor(t.x - 1.8); x <= t.x + 1.8; x++) { const c = caseDe(x, y); if (c === '*') couper(x, y); if (c === 'x') { let a = x; while (caseDe(a - 1, y) === 'x') a--; let b = y; while (caseDe(a, b - 1) === 'x') b--; ouvrirFissure(a, b); m.son('Vitre'); } }
    for (const g of gens) if (g.type === 'porte' && g.sorte === 'fissure' && !g.ouverte && hypot(g.x - t.x, g.y - t.y) < 2.4) { ouvrirPorte(g); m.son('Vitre'); sauver(); }
    for (const g of gens) if (g.type === 'cloche' && hypot(g.x - t.x, g.y - t.y) < 1.8) sonner(g);
  }

  // ── Une fraction de seconde de la vie du frigo ──
  function pas(dt) {
    temps += dt; const h = heros;
    if (m.appuye('M')) { planOuvert = !planOuvert; m.son('Interrupteur'); m.afficher('', '', 0); } if (planOuvert) return;
    if (glisse) { glisse.t += dt / .42; if (glisse.t >= 1) glisse = null; cadrer(dt); return; }
    if (mort || fin) return;
    pasHeros(dt);
    // les portes de donjon
    if (carte.donjon) {
      const cx = floor(h.x / SL), cy = floor(h.y / SH);
      if (h.y > carte.H - .5 || (salle.p.s === 'dehors' && h.y > salle.Y + SH - .35)) { sortir(); return; }
      if (barree()) { h.x = borner(h.x, salle.X + 1 + h.r, salle.X + SL - 1 - h.r); h.y = borner(h.y, salle.Y + 1 + h.r, salle.Y + SH - 1 - h.r); }
      else if (cx !== salle.cx || cy !== salle.cy) entrerSalle(cx, cy);
      if (salle.p.combat && !drapeaux.has(`${carte.id}:vide${salle.cle}`) && !gens.some(g => g.type === 'bibitte' && !g.fini)) { drapeaux.add(`${carte.id}:vide${salle.cle}`); m.son('Victoire', { fort: .6 }); for (const g of gens) if (g.type === 'coffre' && g.cache && memeSalle(g, h)) { g.cache = false; gicler(g.x, g.y, 24, ['#ffd447', CREME], 5); } }
    } else if (h.y > 47.6) { h.y = 47.5; m.dire([[null, drapeaux.has('fin') ? "(Tu pourrais sortir. Mais y fait frais. C'est correct, icitte.)" : "(La porte du frigo. T'as pas fini. Pis dehors, c'est lundi.)"]]); h.y = 47; }
    for (const g of gens) pasAffaire(g, dt);
    for (const t of tirs) pasTir(t, dt);
    tirs = tirs.filter(t => !t.fini); gens = gens.filter(g => !g.fini);
    if (ginette && !carte.donjon) { const o = objectif(), d = hypot(o[2] - h.x, o[3] - h.y), a = atan2(o[3] - h.y, o[2] - h.x), k = min(2, d * .5), bx = h.x + (d > 2 ? cos(a) * k : 0) + .5 * cos(temps * 2.1), by = h.y - .9 + (d > 2 ? sin(a) * k : 0) + .35 * sin(temps * 3.3); ginette.x += (bx - ginette.x) * min(1, dt * 4); ginette.y += (by - ginette.y) * min(1, dt * 4); if (temps - dernierHe > 45) { dernierHe = temps; texteVole(ginette.x, ginette.y - .4, 'Hé ! Écoute !', '#ffd447'); m.son('Mouche', { fort: .3 }); } }
    cadrer(dt);
  }
  async function sortir() { m.gelArriere(1); const e = cartes.monde?.objets.find(o => o.vers === carte.id) ?? { x: 36, y: 30 }; await m.iris(false, ecranX(heros.x), ecranY(heros.y)); charger('monde', e.x, e.y + 1.3); heros.angle = PI / 2; m.gelArriere(-1); }
  function pasAffaire(g, dt) {
    g.t += dt; if (g.choc) g.choc = max(0, g.choc - dt * 2.2); if (g.eclat > 0) g.eclat -= dt; const h = heros;
    if (g.type === 'bibitte') { g.naissance = min(1, g.naissance + dt * 3); if (g.naissance < .6) { g.t -= dt; return; } if (g.recul > 0) { g.recul -= dt; bouger(g, g.rx * dt, g.ry * dt, BIBITTES[g.quoi].vole); return; } if (g.etourdi > 0) { g.etourdi -= dt; return; } if (hypot(h.x - g.x, h.y - g.y) < 17) BIBITTES[g.quoi].pas(g, dt); if (!(g.saute > .1 && g.saute < .32) && hypot(h.x - g.x, h.y - g.y) < g.r + h.r) souffrir(BIBITTES[g.quoi].d, g.x, g.y); }
    else if (g.type === 'boss') { if (!g.vaincu && g.t > 0) BOSS[g.quoi].pas(g, dt); }
    else if (g.type === 'nid') { const d = hypot(h.x - g.x, h.y - g.y), v = g.vivant && !g.vivant.fini; if (!v && d < 15 && d > 7 && (g.mort === undefined || temps - g.mort > 25)) { g.vivant = naitre(g.quoi, g.x, g.y, { nid: g }); g.mort = temps; } if (v && d > 24) { g.vivant.fini = true; g.vivant = null; g.mort = undefined; } }
    else if (g.type === 'objet') { if (g.z > 0 || g.vz) { g.vz -= 12 * dt; g.z += g.vz * dt; if (g.z <= 0) { g.z = 0; g.vz = abs(g.vz) > 1.5 ? -g.vz * .45 : 0; } } if (g.t > 14 && g.quoi !== 'brassee') g.fini = true; if (g.t > .3 && hypot(h.x - g.x, h.y - g.y) < .75) ramasser(g); }
    else if (g.type === 'bloc' && g.va) { const d = hypot(g.va.x - g.x, g.va.y - g.y), s = min(d, 3.4 * dt); g.x += (g.va.x - g.x) / d * s; g.y += (g.va.y - g.y) / d * s; if (d - s < .01) { g.x = g.va.x; g.y = g.va.y; g.va = null; for (const p of gens) if (p.type === 'plaque' && abs(p.x - g.x) < .4 && abs(p.y - g.y) < .4 && !p.pese) { p.pese = true; m.son('Interrupteur'); verifierHerse(); } } }
    else if (g.type === 'plaque') { const p = gens.some(b => b.type === 'bloc' && abs(b.x - g.x) < .4 && abs(b.y - g.y) < .4); g.enfonce = p || hypot(h.x - g.x, h.y - g.y) < .5; if (g.enfonce && !g.av && !p) { m.son('Interrupteur'); texteVole(g.x, g.y - 1, 'Y faudrait de quoi de plus pesant'); } g.av = g.enfonce; }
    else if (g.type === 'roule') { g.x += g.vx * dt; g.tour = (g.tour || 0) + g.vx * dt * 1.8; const X = floor((g.x0 ??= g.x) / SL) * SL; if (g.x < X + 1.6 || g.x > X + SL - 1.6) { g.vx *= -1; g.x = borner(g.x, X + 1.6, X + SL - 1.6); } if (memeSalle(g, h) && hypot(h.x - g.x, h.y - g.y) < .8) souffrir(1, g.x, g.y); }
    else if (g.type === 'sortie') { if (g.t > .5 && hypot(h.x - g.x, h.y - g.y) < .6) { g.fini = true; sortir(); } }
    else if (g.type === 'fontaine') { if (h.pv < h.pvMax && hypot(h.x - g.x, h.y - g.y) < 1.9) { g.soin = (g.soin || 0) + dt; if (g.soin > .35) { g.soin = 0; h.pv++; m.son('Goutte'); gicler(h.x, h.y - .5, 5, ['#d8b06a', CREME], 3); } } }
  }
  function ramasser(g) { const h = heros; if (g.quoi === 'canne') { h.cannes = min(999, h.cannes + 1); m.son('Pièce', { fort: .5, vite: rnd(.95, 1.1) }); texteVole(g.x, g.y - .6, '+10 ¢', '#ffd447'); } if (g.quoi === 'frette') { h.pv = min(h.pvMax, h.pv + 2); m.son('Gorgée', { fort: .7 }); texteVole(g.x, g.y - .6, 'Santé !', '#7ccb5a'); } if (g.quoi === 'brassee') { h.brassees = min(20, h.brassees + 2); m.son('Canette', { fort: .9 }); texteVole(g.x, g.y - .6, '+2 brassées'); } g.fini = true; }
  function pasTir(t, dt) {
    const h = heros; t.t = (t.t || 0) + dt; t.vie -= dt;
    if (t.quoi === 'sousverre') {
      if (t.t > .62 || t.retour) { t.retour = true; const a = atan2(h.y - .25 - t.y, h.x - t.x), v = 12 + t.t * 3; t.vx = cos(a) * v; t.vy = sin(a) * v; if (hypot(h.x - t.x, h.y - .25 - t.y) < .5) { t.fini = true; return; } }
      t.x += t.vx * dt; t.y += t.vy * dt; if (!t.retour && ['#', 'T', 'H', 'x', ' '].includes(caseDe(t.x, t.y))) { t.retour = true; m.son('Tinte', { fort: .4 }); }
      for (const e of gens) { if (t.touches.has(e)) continue; if (e.pv > 0 && hypot(e.x - t.x, e.y - .3 - t.y) < e.r + .5) { t.touches.add(e); blesser(e, 1, t.x, t.y, 'sousverre'); if (e.type === 'boss') t.retour = true; } if ((e.type === 'cloche' || e.type === 'note' && !t.retour) && hypot(e.x - t.x, e.y - .3 - t.y) < .7) { t.touches.add(e); sonner(e); t.retour = true; } if (e.type === 'objet' && hypot(e.x - t.x, e.y - t.y) < .7) { e.x = t.x; e.y = t.y; if (t.retour && hypot(h.x - t.x, h.y - t.y) < 1) ramasser(e); } }
      for (let q = 0; q < 1; q++) if (caseDe(t.x, t.y) === '*') couper(floor(t.x), floor(t.y));
      return;
    }
    if (t.quoi === 'brassee') { if (t.z > 0 || t.vz) { t.vz -= 14 * dt; t.z += t.vz * dt; if (t.z <= 0) { t.z = 0; t.vz = 0; t.vx = t.vy = 0; } } bouger(t, t.vx * dt, t.vy * dt); if (t.vie <= 0) { t.fini = true; exploser(t); } return; }
    t.x += t.vx * dt; t.y += t.vy * dt; if (t.vie <= 0) t.fini = true;
    if (['#', 'T', 'H', 'x', ' '].includes(caseDe(t.x, t.y + .2))) { t.fini = true; gicler(t.x, t.y, 5, [CREME, '#c98f4e'], 3); if (t.quoi === 'bouteille') m.son('Vitre', { fort: .35 }); return; }
    if (t.ami) { for (const e of gens) if (e.pv > 0 && hypot(e.x - t.x, e.y - (e.type === 'boss' ? .9 : .35) - t.y) < e.r + t.r + .1) { if (t.quoi === 'boulemousse' && e.quoi === 'canettedorf' && e.etat !== 'sonne') { if ((t.renvois || 0) < (e.pv > 16 ? 1 : e.pv > 11 ? 2 : 3)) { const a = versHeros(e), v = hypot(t.vx, t.vy) * 1.12; Object.assign(t, { ami: false, vx: cos(a) * v, vy: sin(a) * v, x: e.x + cos(a) * 1.4, y: e.y - .9 + sin(a) * 1.4 }); m.son('Tinte', { vite: 1.3 }); return; } e.etat = 'sonne'; e.t = 0; m.son('Coup de poêle'); m.secouer(12); gicler(e.x, e.y - 1, 30, [CREME, '#ffd447'], 8); t.fini = true; return; } t.fini = true; const r = blesser(e, t.degat || 1, t.x, t.y, t.quoi); if (r === 'mort') vaincre(e); return; } }
    else if (hypot(h.x - t.x, h.y - .35 - t.y) < h.r + t.r + .04) { t.fini = true; souffrir(t.degat, t.x, t.y); if (t.quoi === 'boulemousse') gicler(t.x, t.y, 20, [CREME], 6); }
  }
  // la fin des coups directs : l'épée passe par blesser(), qui répond « mort » ou « transfo »
  const blesserAvant = blesser; blesser = (e, ...r) => { const v = blesserAvant(e, ...r); if (e.type === 'boss' && !e.vaincu) { if (v === 'mort' && r[3] === 'epee') vaincre(e); if (v === 'transfo') transformer(e); } return v; };
  async function transformer(e) {
    e.etat = 'sonne'; e.t = -99; tirs = []; m.gelArriere(1); musiqueDe(''); await m.dire([[DORF, "Tu penses que c'est fini ?"], [DORF, 'FORMAT...'], [DORF, 'UN VIRGULE DIX-HUIT LITRE !']]);
    m.secouer(24); m.son('Boum'); m.son('Canette', { fort: 1.7 }); gicler(e.x, e.y - 1, 60, [CREME, '#ffd447', '#8a4a16'], 10); Object.assign(e, { geante: true, r: 1.15, etat: 'vise', t: -.6, pression: 0, pv: 7 }); musiqueDe('boss'); m.gelArriere(-1);
  }
  async function finale() {
    const e = bossActif; m.gelArriere(1); m.afficher('', '', 0); musiqueDe(''); m.son('Bouchon'); m.son('Canette', { fort: 1.7 }); await m.dire([[DORF, 'Non... pas le décapsuleur... PAS LE DÉCAPSU'], [null, 'PSCHHHHHHHHHHHHT.']]);
    m.son('Prout', { vite: .7 }); m.secouer(14); for (let i = 0; i < 26; i++) { e.y -= .2 + i * .03; e.x += sin(i * .8) * .5; gicler(e.x, e.y, 12, [CREME, '#ffe1a0'], 6); await pause(40); } e.fini = true; bossActif = null; await pause(600);
    drapeaux.add('fin'); drapeaux.add('boss:canettedorf'); await m.iris(false, W / 2, H / 2, .8); fin = true; scene = { t: 0 }; musiqueDe('fin'); m.iris(true, W / 2, H / 2, 1.2); await pause(1500);
    await m.dire([[null, "LA DERNIÈRE FRETTE."], ['moi', 'Enfin !'], [null, '(Tu la prends. Est frette. Est parfaite. Tu vires la bouteille pour lire l\'étiquette.)']]); scene.vire = true; await pause(1900); m.son('Trombone triste');
    await m.dire([['moi', '...'], ['moi', '« 0,0 %. Sans alcool. »'], [null, "Ça explique pourquoi y'en restait une."], [null, 'Tu la remets dans le frigo. Comme tout le monde avant toi.']]);
    trophee('zesto'); scene.generique = 0; await pause(9500);
    fin = false; scene = null; m.gelArriere(-1); heros.pv = heros.pvMax; charger('monde', 36, 27.5);
  }
  let scene = null;

  // ── L'image ──
  const ecranX = x => (x - cam.x) * T + W / 2, ecranY = y => (y - cam.y) * T + H / 2;
  function cadrer(dt) {
    const vx = W / T / 2, vy = H / T / 2; let x = heros.x, y = heros.y - .4;
    const [x0, y0, x1, y1] = carte.donjon ? [salle.X, salle.Y, salle.X + SL, salle.Y + SH] : [0, 0, carte.L, carte.H];
    x = x1 - x0 < vx * 2 ? (x0 + x1) / 2 : borner(x, x0 + vx, x1 - vx); y = y1 - y0 < vy * 2 ? (y0 + y1) / 2 : borner(y, y0 + vy, y1 - vy);
    if (glisse) { const f = m.doux(glisse.t); cam.x = glisse.de.x + (x - glisse.de.x) * f; cam.y = glisse.de.y + (y - glisse.de.y) * f; } else { const f = dt >= 1 ? 1 : 1 - Math.exp(-dt * 9); cam.x += (x - cam.x) * f; cam.y += (y - cam.y) * f; }
  }
  const SOLS = { '.': ['#e2ad62', '#d49b4e'], ',': ['#0d7282', '#0b6472'], ';': ['#5a1a7c', '#4d146c'], ':': ['#ffd447', '#f4c431'], '_': ['#35205f', '#2c1953'], '-': ['#ff8fb0', '#f57da1'], c: ['#d9a05c', '#cd9450'], t: ['#12525f', '#0f4753'], n: ['#3a2466', '#312058'], '=': ['#c98f4e', '#b57c3d'] };
  const RANG = '_-.:;,';
  function peindreBloc(y, bx, by) {
    const X = bx * 8, Y = by * 8, d = carte.donjon, g = (a, b) => carte.g[b]?.[a] ?? '#', solA = (a, b) => { const c = g(a, b); if (c === '=') return c; if (d) return carte.sol; if (SOLS[c]) return c; if (c === '#') return null; for (const [p, q] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [0, 2], [2, 0], [-2, 0], [0, -2]]) { const e = g(a + p, b + q); if (SOLS[e] && e !== '=') return e; } return ','; };
    y.beginPath(); y.rect(0, 0, 8, 8); y.clip(); y.translate(-X, -Y);
    const tous = f => { for (let b = Y - 1; b <= Y + 8; b++) for (let a = X - 1; a <= X + 8; a++) f(a, b, g(a, b)); };
    tous((a, b, c) => { if (c === ' ') return; const s = solA(a, b) ?? (d ? carte.sol : null); if (s) { y.fillStyle = SOLS[s][0]; y.fillRect(a - .02, b - .02, 1.04, 1.04); } });
    if (!d) for (const r of RANG) tous((a, b) => { if (solA(a, b) === r) { y.fillStyle = SOLS[r][0]; y.beginPath(); y.arc(a + .5, b + .5, .72, 0, 7); y.fill(); } });
    // la texture : des petites marques imprimées croche
    tous((a, b, c) => {
      if (c === '#' || c === ' ' || c === '~') return; const s = solA(a, b), v = hache(a * 3, b * 5), q = hache(a, b * 9), fonce = SOLS[s][1];
      if (s === 'c') { y.fillStyle = fonce; for (let i = 0; i < 4; i++) y.fillRect(a, b + i * .25, 1, .1); } else if (s === 't') { y.fillStyle = (a + b) % 2 ? fonce : SOLS[s][0]; y.fillRect(a, b, 1, 1); y.fillStyle = '#1a6a78'; y.fillRect(a + .04, b + .04, .92, .05); } else if (s === 'n') { if ((a + b) % 2) { y.fillStyle = fonce; y.fillRect(a, b, 1, 1); } y.strokeStyle = '#4a3180'; y.lineWidth = .04; y.beginPath(); y.arc(a + .5, b + .5, .36, 0, 7); y.stroke(); }
      else if (s === '.') { y.fillStyle = fonce; if ((a + (b % 2) * .5) % 2 < 1) y.fillRect(a + .06, b + .1, .88, .8); if (v < .05) capsule(y, a + q, b + .5, .17, NEONS[floor(q * 6)]); } else if (s === ',') { y.fillStyle = fonce; if (v < .5) { y.beginPath(); y.ellipse(a + q, b + v * 2, .28, .1, .4, 0, 7); y.fill(); } if (v > .86) feuille(y, a + .5, b + .6, .2, '#3b8a3a'); if (v > .97) capsule(y, a + .5, b + .5, .17, '#c93c32'); } else if (s === ';') { y.fillStyle = fonce; y.beginPath(); y.ellipse(a + .5, b + .5, .45 * v + .1, .2, 0, 0, 7); y.fill(); if (v > .8) { y.fillStyle = '#fff3d6aa'; for (const [i, j, r] of [[.3, .5, .1], [.5, .42, .13], [.68, .54, .08]]) { y.beginPath(); y.arc(a + i, b + j, r, 0, 7); y.fill(); } } }
      else if (s === ':') { if (v < .32) chips(y, a + q, b + v * 2.4, .2 + v * .3, v * 20); else { y.fillStyle = fonce; y.beginPath(); y.arc(a + q, b + v, .05, 0, 7); y.fill(); } } else if (s === '_') { y.strokeStyle = '#4a3180'; y.lineWidth = .05; y.beginPath(); y.arc(a + .5, b + .5, .4, 0, 7); y.stroke(); } else if (s === '-') { y.fillStyle = fonce; y.beginPath(); y.arc(a + q, b + v, .12 + v * .15, 0, 7); y.fill(); } else if (s === '=') { y.fillStyle = '#e3c18c'; y.fillRect(a, b + .06, 1, .38); y.fillRect(a, b + .54, 1, .38); y.strokeStyle = NUIT; y.lineWidth = .05; y.strokeRect(a - .1, b + .06, 1.2, .38); y.strokeRect(a - .1, b + .54, 1.2, .38); }
    });
    // la bière : des trous dans le dessin, pis c'est le liquide du site qui coule en dessous
    const liq = [], coins = []; for (let b = Y - 2; b <= Y + 9; b++) for (let a = X - 2; a <= X + 9; a++) if (g(a, b) === '~') { liq.push([a + .5, b + .5]); if (g(a + 1, b) === '~' && g(a, b + 1) === '~' && g(a + 1, b + 1) === '~') coins.push([a + 1, b + 1]); }
    if (liq.length) for (const [r, c, mode] of [[.92, CREME], [.76, NUIT], [.67, '#000', 'destination-out']]) { if (mode) y.globalCompositeOperation = mode; y.fillStyle = c; for (const [a, b] of liq) { y.beginPath(); y.arc(a, b, r, 0, 7); y.fill(); } for (const [a, b] of coins) { y.beginPath(); y.arc(a, b, .5, 0, 7); y.fill(); } y.globalCompositeOperation = 'source-over'; }
    tous((a, b, c) => { if (c === '#') mur(y, a, b, g(a, b + 1) !== '#', g); });
  }
  const capsule = (y, a, b, r, c) => { forme(y, () => { for (let i = 0; i <= 36; i++) { const t = i / 36 * 2 * PI, q = r * (1 + .1 * cos(t * 12)); y.lineTo(a + q * cos(t), b + q * sin(t)); } }, c, r * .24); ovale(y, a, b, r * .6, r * .6, null, r * .14); };
  const feuille = (y, a, b, r, c) => forme(y, () => { for (let i = 0; i < 5; i++) { const t = -PI / 2 + (i - 2) * .7; y.moveTo(a, b); y.quadraticCurveTo(a + cos(t - .4) * r, b + sin(t - .4) * r, a + cos(t) * r * 1.5, b + sin(t) * r * 1.5); y.quadraticCurveTo(a + cos(t + .4) * r, b + sin(t + .4) * r, a, b); } }, c, .035);
  const chips = (y, a, b, r, t) => forme(y, () => { for (let i = 0; i <= 14; i++) { const q = i / 14 * 2 * PI, s = r * (1 + .16 * sin(q * 3 + t)); y.lineTo(a + s * cos(q), b + s * .72 * sin(q)); } }, '#f6a329', .05);
  function mur(y, a, b, devant, g) {
    const creux = !devant && g(a, b - 1) === '#' && g(a - 1, b) === '#' && g(a + 1, b) === '#' && g(a, b + 1) === '#' && g(a, b + 2) === '#', v = hache(a, b), style = carte.donjon ? carte.mur : b < 15 && a > 20 && a < 52 ? 'canette' : a < 25 && b < 38 ? 'caissette' : a > 48 && b < 41 ? 'fut' : 'carton', h = devant ? .52 : 1;
    y.fillStyle = '#240c45'; y.fillRect(a - .01, b - .01, 1.02, 1.02);
    if (creux) { y.strokeStyle = '#33155c'; y.lineWidth = .05; if (style === 'canette' || style === 'fut') { y.beginPath(); y.arc(a + .5, b + .5, .36, 0, 7); y.stroke(); } else y.strokeRect(a + .1, b + .1, .8, .8); return; }
    if (style === 'carton') { const c = ['#b0702f', '#c9502f', '#2f7f93', '#b0702f'][floor(hache(a >> 1, b >> 1) * 4)]; boite(y, a + .02, b + .02, .96, h - .02, .04, c, .06); if (devant) { boite(y, a + .02, b + .5, .96, .48, .03, '#8a5222', .06); y.fillStyle = CREME; y.fillRect(a + .12, b + .62, .76, .2); y.fillStyle = c; y.fillRect(a + .2, b + .68, .5, .07); } else { boite(y, a + .3, b + .4, .4, .16, .08, '#5b3310', .04); } }
    else if (style === 'caissette') { boite(y, a + .02, b + .02, .96, h - .02, .06, '#1f6b46', .06); for (let j = 0; j < (devant ? 1 : 2); j++) for (let i = 0; i < 2; i++) capsule(y, a + .27 + i * .46, b + .27 + j * .46, .16, v < .5 ? '#ffd447' : '#e4473b'); if (devant) { boite(y, a + .02, b + .5, .96, .48, .04, '#174f35', .06); for (let i = 0; i < 3; i++) { y.fillStyle = '#0d3324'; y.fillRect(a + .14 + i * .27, b + .6, .17, .26); } } }
    else if (style === 'canette') { if (devant) { boite(y, a + .06, b + .3, .88, .68, .1, NEONS[floor(v * 6)], .06); y.fillStyle = CREME; y.fillRect(a + .1, b + .7, .8, .12); } ovale(y, a + .5, b + (devant ? .32 : .5), .45, devant ? .3 : .45, '#c9d5da', .06); ovale(y, a + .5, b + (devant ? .32 : .5), .34, devant ? .2 : .34, '#e6edef', .035); boite(y, a + .42, b + (devant ? .22 : .32), .16, devant ? .16 : .26, .06, '#9fb0b6', .035); }
    else { if (devant) boite(y, a + .05, b + .3, .9, .68, .12, '#8f9ea5', .06); ovale(y, a + .5, b + (devant ? .32 : .5), .46, devant ? .3 : .46, '#aebcc2', .06); ovale(y, a + .5, b + (devant ? .32 : .5), .3, devant ? .18 : .3, '#8f9ea5', .04); ovale(y, a + .5, b + (devant ? .32 : .5), .1, .08, '#e0267d', .04); if (devant) { y.fillStyle = '#c3ced3'; y.fillRect(a + .14, b + .7, .72, .08); } }
  }
  const VERRES = [['#8a4a16', '#c9792b'], ['#1f6b46', '#4fae6d'], ['#8a4a16', '#c9792b'], ['#0d7282', '#45b8cb'], ['#6b2c12', '#a3452a']], MARQUES = [['FRETTE', '#e0267d'], ['MOLLE', '#2f7f93'], ['RÉALITÉ', '#f2501e'], ['TABLETTE', '#4a0f6b'], ['BLONDE', '#c93c32']];
  function dessinBouteille(y, v) { const [c, p] = VERRES[v % 5], [nom, e] = MARQUES[(v * 3) % 5]; y.translate(.75, 2.85); ovale(y, 0, -.02, .5, .2, '#00000040', 0); forme(y, () => { y.moveTo(-.4, -.12); y.lineTo(-.4, -1.2); y.quadraticCurveTo(-.4, -1.6, -.16, -1.85); y.lineTo(-.14, -2.4); y.lineTo(.14, -2.4); y.lineTo(.16, -1.85); y.quadraticCurveTo(.4, -1.6, .4, -1.2); y.lineTo(.4, -.12); y.quadraticCurveTo(0, .06, -.4, -.12); }, c, .075); y.fillStyle = p; y.beginPath(); y.roundRect(-.3, -1.35, .1, 1.1, .05); y.fill(); boite(y, -.4, -1.08, .8, .58, .02, CREME, .05); y.fillStyle = e; y.fillRect(-.37, -.66, .74, .13); y.save(); y.beginPath(); y.rect(-.38, -1.05, .76, .5); y.clip(); mots(y, nom, 0, -.84, min(.24, 1.05 / nom.length), e); y.restore(); capsule(y, 0, -2.42, .19, e); }
  function dessinBuisson(y, donjon) { y.translate(.6, .95); ovale(y, 0, .02, .44, .14, '#00000040', 0); if (donjon) { for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * .27; forme(y, () => { y.moveTo((i - 4) * .05, 0); y.lineTo(cos(a) * .5, sin(a) * .72); }, null, .1); forme(y, () => { y.moveTo((i - 4) * .05, 0); y.lineTo(cos(a) * .5, sin(a) * .72); }, null, .05, i % 2 ? '#ffd447' : '#e3c18c'); } return; } for (const [a, b, r] of [[-.24, -.2, .2], [.24, -.2, .2], [0, -.46, .24], [0, -.2, .24]]) { for (let j = 2; j >= 0; j--) for (let i = -1; i <= 1; i++) forme(y, () => y.ellipse(a + i * r * .5, b - r * .4 + j * r * .42, r * .42, r * .36, 0, 0, 7), ['#a9d65f', '#7ccb5a', '#5fae4a'][j], .035); } }
  const dessinGlacon = (y, f) => { y.translate(.55, .98); forme(y, () => { y.moveTo(-.44, 0); y.lineTo(-.48, -.62); y.lineTo(-.2, -.92); y.lineTo(.46, -.86); y.lineTo(.48, -.12); y.lineTo(.3, .02); y.closePath(); }, '#8be4ee', .07); forme(y, () => { y.moveTo(-.48, -.62); y.lineTo(.24, -.58); y.lineTo(.46, -.86); y.moveTo(.24, -.58); y.lineTo(.3, .02); }, null, .045); y.fillStyle = '#ffffffcc'; y.fillRect(-.36, -.46, .09, .3); if (f) forme(y, () => { y.moveTo(-.1, -.9); y.lineTo(.02, -.62); y.lineTo(-.14, -.4); y.lineTo(.06, -.2); y.lineTo(-.02, 0); }, null, .06); };
  const etampe = (x, cle, l, h, f, X, Y, ax, ay) => x.drawImage(m.planche(cle, l, h, f), ecranX(X) - ax * T, ecranY(Y) - ay * T, l * T, h * T);
  const local = (x, X, Y, f) => { x.save(); x.translate(ecranX(X), ecranY(Y)); x.scale(T, T); x.lineJoin = x.lineCap = 'round'; f(x); x.restore(); };
  function perso(x, b, X, Y, taille, t) { b.l = taille * T; b.x = ecranX(X); b.y = 0; b.y = ecranY(Y) - Sestosol.demi(b); Sestosol.dessinerA(x, b, t, 1); }
  const ombre = (x, X, Y, r) => { x.fillStyle = '#1b073655'; x.beginPath(); x.ellipse(ecranX(X), ecranY(Y), r * T, r * .36 * T, 0, 0, 7); x.fill(); };

  const DESSINS = {
    pancarte: y => { boite(y, -.05, -.4, .1, .42, .02, '#8a5222', .05); boite(y, -.42, -.95, .84, .58, .06, '#e3c18c'); for (let i = 0; i < 3; i++) { y.fillStyle = '#8a5222'; y.fillRect(-.3, -.83 + i * .14, .6 - i * .14, .06); } },
    maison: (y, g) => { const c = [['#c9502f', '#8f3418'], ['#2f7f93', '#1f5a69'], ['#b0702f', '#7c4c1c']][g.v]; forme(y, () => { y.moveTo(-2.1, -1.9); y.lineTo(-1.6, -3.2); y.lineTo(1.6, -3.2); y.lineTo(2.1, -1.9); y.closePath(); }, c[0], .09); boite(y, -.62, -2.75, 1.24, .32, .14, NUIT, .06); boite(y, -2.1, -1.9, 4.2, 1.9, .05, c[0], .09); y.fillStyle = CREME; y.fillRect(-2.05, -1.62, 4.1, .52); mots(y, ['24 BIÈRES', 'MOLLE LÉGÈRE', 'CONSIGNE 10 ¢'][g.v], 0, -1.35, .34, c[1]); forme(y, () => { y.moveTo(-.42, 0); y.lineTo(-.42, -.72); y.arc(0, -.72, .42, PI, 0); y.lineTo(.42, 0); }, NUIT, .08); for (const s of [-1, 1]) { boite(y, s * 1.3 - .3, -.85, .6, .5, .06, '#ffd447'); forme(y, () => { y.moveTo(s * 1.3, -.85); y.lineTo(s * 1.3, -.35); }, null, .05); } },
    gobeuse: (y, g, t) => { boite(y, -.65, -1.75, 1.3, 1.75, .1, '#2c8a57', .08); boite(y, -.5, -1.58, 1, .34, .05, NUIT, .05); mots(y, 'GOBEUSE', 0, -1.41, .17, '#7ccb5a'); ovale(y, 0, -.85, .3, .3, NUIT, .07); y.save(); y.rotate(-.08); boite(y, -.5, -.72, 1, .36, .02, '#ffe9a8', .05); mots(y, 'HORS SERVICE', 0, -.54, .108, '#c93c32'); y.restore(); },
    table: (y, g, t) => { const k = drapeaux.has('cap3') ? 0 : .045 * sin(t * 3.1); for (const s of [-1, 1]) boite(y, s * .7 - .06, -.55, .12, .55, .03, '#8a5222', .05); if (!drapeaux.has('cap3')) capsule(y, .7, .02, .13, '#ffd447'); y.save(); y.translate(-.7, -.6); y.rotate(k); y.translate(.7, .6); boite(y, -1, -.78, 2, .24, .08, '#c98f4e', .08); boite(y, -.35, -1.12, .22, .36, .04, '#ffd447', .05); y.fillStyle = CREME; y.fillRect(-.35, -1.14, .22, .09); y.restore(); },
    comptoir: y => { boite(y, -1.35, -.95, 2.7, .95, .06, '#c93c32', .08); boite(y, -1.45, -1.12, 2.9, .24, .06, CREME, .07); mots(y, 'LE DÉP', 0, -.5, .42, CREME); for (const s of [-1, 1]) boite(y, s * 1.35 - .06, -2.6, .12, 1.5, .03, '#8a5222', .05); for (let i = 0; i < 6; i++) forme(y, () => { const a = -1.5 + i * .5; y.moveTo(a, -2.75); y.lineTo(a + .5, -2.75); y.lineTo(a + .5, -2.35); y.arc(a + .25, -2.35, .25, 0, PI); y.closePath(); }, i % 2 ? CREME : '#c93c32', .06); },
    monument: (y, g, t) => { boite(y, -.8, -.5, 1.6, .5, .05, '#aebcc2', .08); boite(y, -.55, -.95, 1.1, .5, .05, '#c9d5da', .08); if (drapeaux.has('fin')) { y.save(); y.scale(.6, .6); y.translate(-.75, -4.4); dessinBouteille(y, 1); y.restore(); } else { y.setLineDash([.1, .1]); forme(y, () => { y.moveTo(-.2, -1); y.lineTo(-.2, -1.7); y.lineTo(-.08, -1.95); y.lineTo(-.08, -2.3); y.lineTo(.08, -2.3); y.lineTo(.08, -1.95); y.lineTo(.2, -1.7); y.lineTo(.2, -1); }, null, .06, CREME); y.setLineDash([]); } },
    fontaine: (y, g, t) => { ovale(y, 0, -.1, 1.15, .5, '#aebcc2', .09); ovale(y, 0, -.18, .95, .36, '#8a4a16', .06); ovale(y, .2, -.2, .3, .09, '#c9792b', 0); boite(y, -.13, -1.3, .26, 1.05, .08, '#c9d5da', .07); for (const s of [-1, 1]) forme(y, () => { y.moveTo(0, -1.3); y.quadraticCurveTo(s * .6, -1.6, s * .7, -.3 + .05 * sin(t * 6)); }, null, .1, '#c9792b'); mots(y, 'ÉPINETTE', 0, .28, .22, CREME); },
    coffre: (y, g, t) => { const o = g.ouvert; boite(y, -.46, -.5, .92, .5, .06, '#e4473b', .07); y.fillStyle = CREME; y.fillRect(-.42, -.32, .84, .1); if (o) { forme(y, () => { y.moveTo(-.46, -.5); y.lineTo(-.5, -.98); y.lineTo(.5, -.98); y.lineTo(.46, -.5); y.closePath(); }, '#d9e3e6', .07); boite(y, -.4, -.56, .8, .12, .03, NUIT, .04); } else { boite(y, -.5, -.72, 1, .26, .08, '#f2fbfc', .07); forme(y, () => { y.moveTo(-.2, -.72); y.quadraticCurveTo(0, -1, .2, -.72); }, null, .08); } },
    cloche: (y, g, t) => { boite(y, -.3, -.12, .6, .14, .04, '#8a5222', .05); boite(y, -.05, -.62, .1, .5, .02, '#8a5222', .05); y.save(); y.translate(0, -.95); y.rotate(.5 * (g.choc || 0) * sin(t * 13)); forme(y, () => { y.moveTo(-.34, .28); y.quadraticCurveTo(-.24, .2, -.22, -.05); y.arc(0, -.05, .22, PI, 0); y.quadraticCurveTo(.24, .2, .34, .28); y.closePath(); }, g.fait ? '#f6a329' : '#ffd447', .06); ovale(y, 0, .33, .08, .08, '#8a5222', .04); y.restore(); },
    bloc: y => dessinGlacon((y.translate(-.55, -.52), y)),
    plaque: (y, g) => { boite(y, -.42, -.42, .84, .84, .1, g.enfonce ? '#7ccb5a' : '#8f979a', .06); boite(y, -.28, -.28, .56, .56, .08, g.enfonce ? '#5fae4a' : '#c9d5da', .04); },
    note: (y, g, t) => { const c = NEONS[g.n], n = .25 + g.n * .13; y.translate(.05 * (g.choc || 0) * sin(t * 15), 0); forme(y, () => { y.moveTo(-.2, 0); y.lineTo(-.2, -.75); y.quadraticCurveTo(-.2, -.95, -.08, -1.05); y.lineTo(-.08, -1.3); y.lineTo(.08, -1.3); y.lineTo(.08, -1.05); y.quadraticCurveTo(.2, -.95, .2, -.75); y.lineTo(.2, 0); y.closePath(); }, '#d8f3f8', .06); y.fillStyle = c; y.fillRect(-.17, -n, .34, n - .03); if (g.choc > .1) { y.globalAlpha = min(1, g.choc * 2); mots(y, '♪', 0, -1.65 - (1 - g.choc) * .4, .6, c); y.globalAlpha = 1; } },
    pont: () => {}, nid: () => {},
    roule: (y, g) => { y.translate(0, -.5); ovale(y, 0, 0, .55, .55, '#aebcc2', .08); y.rotate(g.tour || 0); ovale(y, 0, 0, .36, .36, '#8f9ea5', .05); boite(y, -.36, -.06, .72, .12, .03, '#5b6a72', .03); ovale(y, .18, 0, .08, .08, '#e0267d', .03); },
    sortie: (y, g, t) => { for (let i = 3; i >= 0; i--) forme(y, () => { for (let k = 0; k <= 30; k++) { const a = k / 30 * 2 * PI, r = (.22 + i * .2) * (1 + .1 * sin(a * 5 + t * 2 + i)); y.lineTo(r * cos(a), r * .7 * sin(a)); } }, [CREME, '#ffd447', '#f6a329', '#e0267d'][i], .05); mots(y, 'SORTIE', 0, -1.15, .3, CREME); },
    entree(y, g, t) {
      if (g.vers === 'caisse') { forme(y, () => { y.moveTo(-2.5, -2.6); y.lineTo(-3.2, -3.9); y.lineTo(-1, -3.5); y.lineTo(-.8, -2.6); y.moveTo(2.5, -2.6); y.lineTo(3.2, -3.9); y.lineTo(1, -3.5); y.lineTo(.8, -2.6); }, '#a86a2c', .1); boite(y, -2.5, -2.6, 5, 2.6, .06, '#c98f4e', .1); y.fillStyle = '#e0267d'; y.fillRect(-2.44, -2.3, 4.88, .7); mots(y, 'CAISSE DE 24 (VIDE)', 0, -1.95, .4, CREME); }
      else if (g.vers === 'brasserie') { forme(y, () => { y.moveTo(-2.4, -1.6); y.quadraticCurveTo(-2.3, -3.4, -.4, -3.7); y.lineTo(-.3, -4.6); y.lineTo(.3, -4.6); y.lineTo(.4, -3.7); y.quadraticCurveTo(2.3, -3.4, 2.4, -1.6); y.closePath(); }, '#c9792b', .1); y.fillStyle = '#f0bd7d'; y.beginPath(); y.ellipse(-1.2, -2.7, .22, .6, .5, 0, 7); y.fill(); boite(y, -2.5, -1.75, 5, 1.75, .1, '#a3561c', .1); mots(y, 'BRASSERIE', 0, -1.5, .34, CREME); for (let i = 0; i < 3; i++) { const q = (t * .35 + i / 3) % 1; y.globalAlpha = 1 - q; ovale(y, .2 * sin(q * 6 + i), -4.7 - q * 1.5, .2 + q * .25, .18 + q * .2, CREME, 0); y.globalAlpha = 1; } }
      else { for (let r = 0; r < 5; r++) for (let i = 0; i <= 5 - r; i++) { const a = (i - (5 - r) / 2) * 1.24, b = -r * 1.02; boite(y, a - .56, b - 1.12, 1.12, 1.1, .12, NEONS[(i + r * 2) % 6], .08); boite(y, a - .5, b - 1.2, 1, .16, .05, '#c9d5da', .05); y.fillStyle = CREME; y.fillRect(a - .5, b - .5, 1, .18); } if (!drapeaux.has('pyramideouverte')) for (const [i, [a, b]] of [[-.42, -.55], [.42, -.55], [0, -1.15]].entries()) { ovale(y, a, b - .9, .26, .26, NUIT, .05); if (drapeaux.has('cap' + (i + 1))) capsule(y, a, b - .9, .24, '#ffd447'); } }
      forme(y, () => { y.moveTo(-.55, 0); y.lineTo(-.55, -.7); y.arc(0, -.7, .55, PI, 0); y.lineTo(.55, 0); }, NUIT, .1);
    },
    objet: (y, g, t) => { y.translate(0, -g.z - .05 * sin(t * 4 + g.x)); if (g.quoi === 'canne') { boite(y, -.17, -.52, .34, .5, .07, '#45b8cb', .055); boite(y, -.14, -.56, .28, .08, .03, '#c9d5da', .035); y.fillStyle = CREME; y.fillRect(-.14, -.32, .28, .1); } else if (g.quoi === 'frette') pinte(y, 0, 0, .55, 1); else { boite(y, -.22, -.62, .44, .6, .09, '#e0267d', .06); boite(y, -.18, -.67, .36, .1, .03, '#c9d5da', .04); mots(y, '!!', 0, -.32, .34, CREME); } },
    porte(y, g, t) { if (g.ouverte) return; const c = g.couche; if (c) y.rotate(PI / 2); if (g.sorte === 'fissure') { boite(y, -1.02, -.5, 2.04, 1, 0, carte.mur === 'fut' ? '#8f9ea5' : '#b0702f', .07); forme(y, () => { y.moveTo(-.5, -.5); y.lineTo(-.2, -.1); y.lineTo(-.45, .15); y.lineTo(-.1, .5); y.moveTo(.4, -.5); y.lineTo(.2, -.05); y.lineTo(.55, .2); y.lineTo(.3, .5); y.moveTo(-.2, -.1); y.lineTo(.2, -.05); }, null, .07); return; } if (g.sorte === 'herse') { for (let i = 0; i < 6; i++) boite(y, -.95 + i * .36, -.5, .14, 1, .05, '#8f979a', .05); boite(y, -1, -.12, 2, .18, .05, '#5b6a72', .05); return; } boite(y, -1, -.5, 2, 1, .08, g.sorte === 'grosse' ? '#4a0f6b' : '#c9792b', .08); if (c) y.rotate(-PI / 2); ovale(y, 0, -.06, g.sorte === 'grosse' ? .26 : .15, g.sorte === 'grosse' ? .26 : .15, '#ffd447', .06); y.fillStyle = NUIT; y.fillRect(-.045, -.08, .09, g.sorte === 'grosse' ? .24 : .15); },
  };
  function pinte(y, a, b, k, plein) { y.save(); y.translate(a, b); y.scale(k, k); forme(y, () => { y.moveTo(-.4, -1.1); y.lineTo(-.32, 0); y.lineTo(.32, 0); y.lineTo(.4, -1.1); y.closePath(); }, '#fff3d633', .11); if (plein > 0) { const h = -.08 - .84 * plein, l = .325 + .07 * plein; forme(y, () => { y.moveTo(-l, h); y.lineTo(-.3, -.06); y.lineTo(.3, -.06); y.lineTo(l, h); y.closePath(); }, '#f6a329', 0); y.fillStyle = CREME; y.beginPath(); for (const i of [-1, 0, 1]) { y.moveTo(i * l * .62 + .17, h); y.arc(i * l * .62, h, .17, 0, 7); } y.fill(); } forme(y, () => { y.moveTo(-.4, -1.1); y.lineTo(-.32, 0); y.lineTo(.32, 0); y.lineTo(.4, -1.1); y.moveTo(.38, -.85); y.bezierCurveTo(.78, -.9, .74, -.25, .34, -.3); }, null, .11); y.restore(); }
  function dessinTir(x, t, h) {
    if (t.quoi === 'brassee') { ombre(x, t.x, t.y, .28); local(x, t.x, t.y - (t.z || 0), y => { const g = 1 + .14 * sin(t.t * (6 + t.t * 5)); y.scale(g, g); boite(y, -.22, -.62, .44, .62, .09, '#e0267d', .06); boite(y, -.18, -.68, .36, .1, .03, '#c9d5da', .04); mots(y, '!!', 0, -.3, .34, CREME); }); return; }
    local(x, t.x, t.y, y => {
      if (t.quoi === 'sousverre') { y.rotate(t.t * 13); boite(y, -.3, -.3, .6, .6, .12, '#c98f4e', .07); ovale(y, 0, 0, .18, .18, '#e0267d', .045); } else if (t.quoi === 'capsule') { y.rotate(h * 12); capsule(y, 0, 0, .2, '#ffd447'); } else if (t.quoi === 'capsuleroulante') { y.rotate(h * 9); capsule(y, 0, 0, .24, '#e4473b'); } else if (t.quoi === 'sel') { y.rotate(h * 7); boite(y, -.13, -.13, .26, .26, .04, CREME, .06); }
      else if (t.quoi === 'bouteille') { y.rotate(h * 8); y.scale(.36, .36); y.translate(-.75, -1.6); dessinBouteille(y, 0); } else if (t.quoi === 'boulemousse') { const r = t.r; for (const [i, c] of [[1.28, NUIT], [1.1, CREME], [.7, '#ffe1a0']].entries()) { y.fillStyle = c[1]; y.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI + h * 4; y.moveTo(cos(a) * r * .55 + r * .6 * c[0], sin(a) * r * .55); y.arc(cos(a) * r * .55, sin(a) * r * .55, r * .6 * c[0], 0, 7); } y.fill(); } }
    });
  }
  function dessinEpee(x, h) {
    if (!(h.attaque > 0) || h.lance > 0) { if (h.charge > .3) local(x, h.x, h.y - .45, y => { const a = h.angle; y.rotate(a); y.translate(.42, 0); decapsuleur(y, h.charge > .7); }); return; }
    const f = 1 - h.attaque / (h.tourne ? .34 : .24), a = h.tourne ? h.angle + f * 2 * PI * 1.1 : h.angle + h.cote * (-1.25 + 2.5 * m.doux(f * 1.25));
    local(x, h.x, h.y - .42, y => { y.save(); y.globalAlpha = .5; y.fillStyle = CREME; y.beginPath(); const r = h.tourne ? 1.8 : 1.45, d = h.tourne ? -2 : -h.cote * 1.1; y.arc(0, 0, r, a + min(0, d), a + max(0, d)); y.arc(0, 0, r * .62, a + max(0, d), a + min(0, d), true); y.fill(); y.restore(); y.rotate(a); y.translate(.4, 0); decapsuleur(y); });
  }
  function decapsuleur(y, brille) { const o = drapeaux.has('or'); boite(y, 0, -.1, .5, .2, .08, '#c93c32', .06); forme(y, () => { y.moveTo(.46, -.09); y.lineTo(.74, -.09); y.arc(.92, 0, .22, PI + .5, PI - .5); y.lineTo(.46, .09); y.closePath(); }, o ? '#ffd447' : '#c9d5da', .06); ovale(y, .94, 0, .1, .09, brille ? '#ffd447' : NUIT, .04); }

  function dessiner(x, dt, t) {
    W = m.W; H = m.H; x.clearRect(-40, -40, W + 80, H + 80);
    if (fin && scene) return dessinerFin(x, dt, t);
    if (!carte) return;
    for (const p of poussieres) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; } poussieres = poussieres.filter(p => p.t < p.vie);      // même quand le reste est figé
    const x0 = cam.x - W / T / 2, y0 = cam.y - H / T / 2, x1 = x0 + W / T, y1 = y0 + H / T, h = heros;
    // le plancher, par blocs de huit cases déjà dessinés
    x.save();
    if (carte.donjon) { x.beginPath(); for (const s of [salle, glisse?.avant]) if (s) x.rect(ecranX(s.X), ecranY(s.Y), SL * T, SH * T); x.clip(); }
    for (let b = floor(y0 / 8); b * 8 < y1; b++) for (let a = floor(x0 / 8); a * 8 < x1; a++) { if (a < 0 || b < 0 || a * 8 >= carte.L || b * 8 >= carte.H) continue; const c = m.morceau(`${carte.id}${a},${b},${versions[a + ',' + b] || 0}`, 8, 8, y => peindreBloc(y, a, b)), px = Math.round(ecranX(a * 8)), py = Math.round(ecranY(b * 8)); x.drawImage(c, px, py, Math.round(ecranX(a * 8 + 8)) - px + 1, Math.round(ecranY(b * 8 + 8)) - py + 1); }
    // ce qui tient debout, du fond vers l'avant
    const file = [];
    for (let b = max(0, floor(y0)); b < min(carte.H, y1 + 3); b++) for (let a = max(0, floor(x0) - 1); a < min(carte.L, x1 + 1); a++) { const c = carte.g[b][a]; if ('T*oxH'.includes(c)) file.push({ y: b + .8, f: () => { const v = floor(hache(b * 7 + 3, a * 3 + 1) * 5); if (c === 'T') etampe(x, 'bout' + v, 1.5, 3, y => dessinBouteille(y, v), a + .5, b + .86, .75, 2.85); else if (c === '*') etampe(x, 'buis' + !!carte.donjon, 1.2, 1.1, y => dessinBuisson(y, carte.donjon), a + .5, b + .9, .6, .95); else if (c === 'H') local(x, a + .5, b + .5, y => { for (let i = 0; i < 3; i++) boite(y, -.42 + i * .33, -.5, .15, 1, .05, '#8f979a', .05); boite(y, -.5, -.1, 1, .17, .04, '#5b6a72', .05); }); else etampe(x, 'glace' + c, 1.1, 1.1, y => dessinGlacon(y, c === 'x'), a + .5, b + .98, .55, .98); } }); }
    for (const g of gens) { if (g.cache || g.x < x0 - 5 || g.x > x1 + 5 || g.y < y0 - 3 || g.y > y1 + 6) continue; const plat = ['plaque', 'sortie', 'porte'].includes(g.type); file.push({ y: plat ? -1 : g.y, f: () => dessinerAffaire(x, g, t) }); }
    file.push({ y: h.y, f: () => dessinerHeros(x, t) });
    for (const q of tirs) file.push({ y: q.y + .5, f: () => dessinTir(x, q, t) });
    file.sort((a, b) => a.y - b.y); for (const q of file) q.f();
    if (ginette && !carte.donjon) { local(x, ginette.x, ginette.y, y => { y.fillStyle = '#ffd44755'; y.beginPath(); y.arc(0, 0, .42 + .05 * sin(t * 4), 0, 7); y.fill(); y.scale(.62, .62); dessinMouche(y, t, 0); }); }
    for (const p of poussieres) { const f = 1 - p.t / p.vie; if (p.texte) { x.globalAlpha = min(1, f * 2); x.font = `400 ${.42 * T}px "Titan One", sans-serif`; x.textAlign = 'center'; x.lineWidth = .14 * T; x.strokeStyle = NUIT; x.lineJoin = 'round'; x.strokeText(p.texte, ecranX(p.x), ecranY(p.y)); x.fillStyle = p.c; x.fillText(p.texte, ecranX(p.x), ecranY(p.y)); x.globalAlpha = 1; } else if (p.onde) { x.globalAlpha = f * .8; x.strokeStyle = CREME; x.lineWidth = .3 * T * f; x.beginPath(); x.arc(ecranX(p.x), ecranY(p.y), p.onde * T * (1 - f * f), 0, 7); x.stroke(); x.globalAlpha = 1; } else { x.fillStyle = p.c; x.beginPath(); x.arc(ecranX(p.x), ecranY(p.y), p.l * T * f, 0, 7); x.fill(); } }
    x.restore();
    if (barree()) for (const [d, a, b] of [['n', 8, .5], ['s', 8, 11.5], ['o', .5, 6], ['e', 15.5, 6]]) if (salle.p[d]) local(x, salle.X + a, salle.Y + b, y => { if (a % 8) y.rotate(PI / 2); for (let i = 0; i < 6; i++) boite(y, -.95 + i * .36, -.5, .14, 1, .05, '#c93c32', .05); });
    if (!m.parle) interface_(x, t);
    if (planOuvert) dessinerPlan(x, t);
  }
  function dessinerAffaire(x, g, t) {
    if (g.type === 'pnj') { const b = g.corps; b.dir = g.dir ?? 1; b.pas = 0; b.allure = 0; b.bras = g.qui === 'emilie' && tounes?.joue ? .8 : .08 + .06 * sin(t * 1.3 + g.g); b.mou = 1 + .02 * sin(t * 2 + g.g); b.a = .03 * sin(t * 1.1 + g.g); ombre(x, g.x, g.y, .36); perso(x, b, g.x, g.y, .94, t); if (hypot(heros.x - g.x, heros.y - g.y) < 1.7 && !m.parle) bulleA(x, g.x, g.y - 1.75, t); return; }
    if (g.type === 'bibitte' || g.type === 'boss') {
      const B = g.type === 'boss' ? BOSS[g.quoi] : BIBITTES[g.quoi], n = g.type === 'boss' ? 1 : g.naissance; ombre(x, g.x, g.y, g.r * (g.type === 'boss' ? 1.2 : 1.1) * n);
      local(x, g.x, g.y, y => { y.scale(n, n); if (g.eclat > 0) y.scale(1.14, .9); B.dessin(y, g, t); }); if (g.etourdi > 0 && g.type === 'bibitte') local(x, g.x, g.y, y => etoiles(y, t, -1.15 * (g.gros || 1)));
      if (g.chef && g.pv > 0) { const l = 1.8 * T, a = ecranX(g.x) - l / 2, b = ecranY(g.y - g.r * 2.1 - .5); x.fillStyle = NUIT; x.fillRect(a - 4, b - 4, l + 8, 16); x.fillStyle = '#e0267d'; x.fillRect(a, b, l * g.pv / g.pvMax, 8); } return;
    }
    if (g.type !== 'plaque' && g.type !== 'porte' && g.type !== 'sortie' && g.type !== 'objet' && DESSINS[g.type] && !['pont', 'nid'].includes(g.type)) ombre(x, g.x, g.y, g.dur ? max(.3, g.dur[0]) * 1.05 : .5); if (g.type === 'objet') ombre(x, g.x, g.y, .2);
    local(x, g.x, g.y, y => DESSINS[g.type](y, g, t)); if ((g.type === 'coffre' && !g.ouvert || g.type === 'pancarte') && hypot(heros.x - g.x, heros.y - g.y) < 1.5 && !m.parle) bulleA(x, g.x, g.y - 1.4, t);
  }
  function bulleA(x, X, Y, t) { const a = ecranX(X), b = ecranY(Y) + 3 * sin(t * 4), r = max(13, .24 * T); x.fillStyle = CREME; x.strokeStyle = NUIT; x.lineWidth = r * .3; x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); x.fill(); x.fillStyle = NUIT; x.font = `400 ${r * 1.15}px "Titan One", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('…', a, b - r * .22); }
  function dessinerHeros(x, t) {
    const h = heros, b = h.corps, dessus = sin(h.angle) > -.3; h.lance = max(0, (h.lance || 0) - 1 / 60);
    b.tete = m.tete; b.dir = h.face || 1; b.pas = h.pas; b.allure = h.allure; b.bras = h.montre ? 1 : h.attaque > 0 ? .5 : .05; b.mou = 1; b.a = h.recul > 0 ? .3 : 0; b.bouche = h.recul > 0 ? .6 : 0;
    ombre(x, h.x, h.y, .36); if (!dessus) dessinEpee(x, h); x.globalAlpha = h.invul > 0 && !h.montre ? .62 + .2 * sin(t * 9) : 1; perso(x, b, h.x, h.y + .04, .98, t); x.globalAlpha = 1; if (dessus) dessinEpee(x, h);
    if (h.montre) local(x, h.x, h.y - 2.15, y => { y.save(); y.fillStyle = '#ffd44766'; for (let i = 0; i < 8; i++) { y.rotate(PI / 4); y.beginPath(); y.moveTo(0, 0); y.lineTo(-.14, -1.1); y.lineTo(.14, -1.1); y.fill(); } y.restore(); icone(y, h.montre); });
  }
  function icone(y, q) {
    if (q === 'epee' || q === 'or') { y.rotate(-PI / 2); y.translate(-.5, 0); decapsuleur(y); } else if (/^cap/.test(q)) capsule(y, 0, 0, .42, '#ffd447'); else if (q === 'sousverre' || q === 'sousverreplie') { boite(y, -.36, -.36, .72, .72, .13, '#c98f4e', .07); ovale(y, 0, 0, .22, .22, '#e0267d', .05); if (q === 'sousverreplie') forme(y, () => { y.moveTo(-.36, 0); y.lineTo(.36, 0); y.moveTo(0, -.36); y.lineTo(0, .36); }, null, .05); }
    else if (q === 'brassee') { boite(y, -.26, -.36, .52, .76, .1, '#e0267d', .07); boite(y, -.2, -.44, .4, .12, .03, '#c9d5da', .05); mots(y, '!!', 0, .04, .44, CREME); } else if (q === 'cle' || q === 'grosse') { const k = q === 'grosse' ? 1.5 : 1; y.scale(k, k); ovale(y, 0, -.18, .17, .17, null, .16); ovale(y, 0, -.18, .17, .17, null, .08); forme(y, () => { y.moveTo(0, 0); y.lineTo(0, .4); y.moveTo(0, .24); y.lineTo(.14, .24); y.moveTo(0, .38); y.lineTo(.18, .38); }, null, .17); forme(y, () => { y.moveTo(0, 0); y.lineTo(0, .4); y.moveTo(0, .24); y.lineTo(.14, .24); y.moveTo(0, .38); y.lineTo(.18, .38); }, null, .08, q === 'grosse' ? '#ff8fb0' : '#ffd447'); ovale(y, 0, -.18, .17, .17, null, .08); y.strokeStyle = q === 'grosse' ? '#ff8fb0' : '#ffd447'; y.lineWidth = .08; y.beginPath(); y.arc(0, -.18, .17, 0, 7); y.stroke(); }
    else if (q === 'fut') { boite(y, -.36, -.42, .72, .84, .14, '#aebcc2', .07); boite(y, -.4, -.22, .8, .1, .04, '#8f9ea5', .04); boite(y, -.4, .16, .8, .1, .04, '#8f9ea5', .04); } else if (q === 'chips') { boite(y, -.36, -.46, .72, .92, .06, '#f2501e', .07); mots(y, 'CHIPS', 0, -.12, .22, CREME); chips(y, 0, .2, .2, 1); } else if (q === 'jus') { boite(y, -.24, -.36, .48, .72, .04, '#7ccb5a', .07); mots(y, 'JUS', 0, .02, .22, NUIT); forme(y, () => { y.moveTo(.08, -.36); y.lineTo(.12, -.62); y.lineTo(.3, -.66); }, null, .07); } else if (/^cannes/.test(q)) { y.translate(0, .3); DESSINS.objet(y, { quoi: 'canne', z: 0, x: 0 }, 0); } else pinte(y, 0, .4, .8, 1);
  }
  function interface_(x, t) {
    const h = heros, e = borner(H / 900, .72, 1.5), g = 40 * e, marge = 16 * e; x.save(); x.lineJoin = 'round';
    const ecrire = (s, a, b, taille, c = CREME, al = 'left') => { x.font = `400 ${taille}px "Titan One", sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.lineWidth = taille * .32; x.strokeStyle = NUIT; x.strokeText(s, a, b); x.fillStyle = c; x.fillText(s, a, b); };
    ecrire('SANTÉ !', marge, marge + 12 * e, 21 * e, '#ffd447');
    const parRang = floor((W - 100) / (g * 1.02)); for (let i = 0; i < h.pvMax / 2; i++) { x.save(); x.translate(marge + g * .5 + (i % parRang) * g * .98, marge + 74 * e + floor(i / parRang) * g * 1.1); x.scale(g, g); pinte(x, 0, 0, .86, borner((h.pv - i * 2) / 2, 0, 1)); x.restore(); }
    const y2 = marge + 104 * e + floor((h.pvMax / 2 - 1) / parRang) * g * 1.1; x.save(); x.translate(marge + g * .4, y2 + g * .32); x.scale(g * 1.1, g * 1.1); DESSINS.objet(x, { quoi: 'canne', z: 0, x: 0 }, 0); x.restore(); ecrire('× ' + h.cannes, marge + g * .8, y2, 23 * e);
    if (carte.donjon && (h.cles || drapeaux.has(carte.id + ':c4'))) { x.save(); x.translate(marge + g * 2.9, y2); x.scale(g * .8, g * .8); icone(x, 'cle'); x.restore(); ecrire('× ' + h.cles, marge + g * 3.35, y2, 23 * e); if (drapeaux.has(carte.id + ':c4')) { x.save(); x.translate(marge + g * 5, y2); x.scale(g * .62, g * .62); icone(x, 'grosse'); x.restore(); } }
    if (h.choix && !m.auDoigt) { const c = 74 * e, a = W - marge - c - 64, b = marge; x.fillStyle = NUIT; x.beginPath(); x.roundRect(a, b, c, c, 14 * e); x.fill(); x.strokeStyle = CREME; x.lineWidth = 4 * e; x.stroke(); x.save(); x.translate(a + c / 2, b + c / 2 + (h.choix === 'brassee' ? 2 : 0)); x.scale(c * .66, c * .66); icone(x, h.choix); x.restore(); ecrire('X', a + 4, b + c - 2, 17 * e, '#ffd447'); if (h.choix === 'brassee') ecrire(h.brassees, a + c - 6 * e, b + c - 6 * e, 22 * e, CREME, 'right'); }
    if (h.epinette) { x.save(); x.translate(W - marge - 74 * e - 100 * e, marge + 56 * e); x.scale(g * .7, g * .7); x.translate(-.75, -2.2); x.scale(.8, .8); dessinBouteille(x, 1); x.restore(); }
    if (bossActif && !bossActif.vaincu) { const l = min(W * .6, 900), a = (W - l) / 2, b = H - 46 * e; ecrire(BOSS[bossActif.quoi].nom + (bossActif.geante ? ', format 1,18 L' : ''), W / 2, b - 24 * e, 26 * e, CREME, 'center'); x.fillStyle = NUIT; x.beginPath(); x.roundRect(a - 6, b - 6, l + 12, 26 * e, 10); x.fill(); x.fillStyle = '#e0267d'; x.beginPath(); x.roundRect(a, b, max(8, l * max(0, bossActif.pv) / bossActif.pvMax), 26 * e - 12, 6); x.fill(); }
    x.restore();
  }
  function dessinerPlan(x, t) {
    x.fillStyle = '#1b0736e8'; x.fillRect(-40, -40, W + 80, H + 80); const L = carte.L, G = carte.H, c = min(W * .86 / L, H * .72 / G), a0 = (W - L * c) / 2, b0 = (H - G * c) / 2 + 20; x.save(); x.translate(a0, b0); x.scale(c, c);
    if (carte.donjon) { for (const [k, p] of Object.entries(carte.pieces)) { const [cx, cy] = k.split(',').map(Number), vu = visites.has(carte.id + ':' + k); x.fillStyle = vu ? (salle.cle === k ? '#e0267d' : '#c98f4e') : '#3d2263'; x.strokeStyle = CREME; x.lineWidth = .3; x.beginPath(); x.roundRect(cx * SL + 1, cy * SH + 1, SL - 2, SH - 2, 1.5); x.fill(); x.stroke(); if (p.boss) mots(x, '☠', cx * SL + 8, cy * SH + 6, 5, vu ? NUIT : '#7a5fa8'); } }
    else { x.drawImage(m.planche('plan' + drapeaux.has('pontouvert'), L / 8, G / 8, y => { y.scale(1 / 8, 1 / 8); for (let b = 0; b < G; b++) for (let a = 0; a < L; a++) { const q = carte.g[b][a]; y.fillStyle = q === '~' ? '#f6a329' : q === '#' ? '#3d2263' : q === 'T' ? '#0a4f5a' : q === 'x' || q === 'o' ? '#8be4ee' : (SOLS[q] ?? SOLS[solDe(a, b)] ?? SOLS['.'])[0]; y.fillRect(a, b, 1.03, 1.03); } }), 0, 0, L, G); const noms = [['Village', 36, 22], ['Forêt', 12, 20], ['Marais', 62, 27], ['Désert de Chips', 14, 45], ['Pyramide', 36, 5], ['Liqueurs', 58, 47]]; for (const [n, a, b] of noms) { x.lineWidth = .5; x.font = '400 2.1px "Titan One"'; x.textAlign = 'center'; x.strokeStyle = NUIT; x.lineJoin = 'round'; x.strokeText(n, a, b); x.fillStyle = CREME; x.fillText(n, a, b); } const o = objectif(); x.fillStyle = '#e0267d'; x.beginPath(); x.arc(o[2], o[3], 1.1 + .3 * sin(t * 4), 0, 7); x.fill(); mots(x, '!', o[2], o[3], 1.8, CREME); x.fillStyle = '#ffd447'; x.strokeStyle = NUIT; x.lineWidth = .4; x.beginPath(); x.arc(heros.x, heros.y, 1, 0, 7); x.fill(); x.stroke(); }
    x.restore(); x.font = `400 ${min(44, W * .06)}px Oi, "Titan One"`; x.textAlign = 'center'; x.fillStyle = '#ffd447'; x.fillText(carte.nom, W / 2, max(44, b0 - 22));
  }
  function dessinerFin(x, dt, t) {
    scene.t += dt; if (scene.vire) scene.v = min(1, (scene.v || 0) + dt * .8); x.fillStyle = '#1b0736c0'; x.fillRect(-40, -40, W + 80, H + 80); const u = min(W / 7, H / 4.6);
    x.save(); x.translate(W / 2, H * .46); for (let i = 0; i < 16; i++) { x.rotate(PI / 8); x.fillStyle = i % 2 ? '#f6a32966' : '#ffd44755'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, max(W, H), -.13 + t * .1, .13 + t * .1); x.fill(); } x.restore();
    if (scene.generique === undefined) { x.save(); x.translate(W / 2, H * .7 + sin(t * 1.4) * 8); x.scale(u, u); const f = scene.v || 0, k = cos(f * PI); x.scale(abs(k) < .04 ? .04 : abs(k), 1); y_frette(x, k < 0); x.restore(); return; }
    scene.generique += dt; const g = scene.generique, L = ['La Légende du Sesto', 'Le Houblon du temps', '', 'Héros : ' + m.nomDe(m.tete), 'Pépé-Sesto : lui-même', 'Mouche : Ginette', 'Mousse : beaucoup', 'Table : Gilebert (stable)', 'Gobeuse à canettes : hors service', '', 'Aucune canette a été consignée', 'pendant la production.', '', 'Et le frigo fut rempli.', '(Non.)'];
    L.forEach((s, i) => { const y = H + 40 + i * u * .52 - g * u * 1.05; if (y < -60 || y > H + 60) return; x.font = `400 ${u * (i < 2 ? .42 : .27)}px ${i < 2 ? 'Oi, ' : ''}"Titan One"`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = u * .08; x.strokeStyle = NUIT; x.strokeText(s, W / 2, y); x.fillStyle = i < 2 ? '#ffd447' : CREME; x.fillText(s, W / 2, y); });
    const n = min(Sestosol.tetes.length, floor(W / 120)); for (let i = 0; i < n; i++) { const b = (scene.danse ??= [])[i] ??= Sestosol.nouvelle(0, 0, { tete: i }); b.l = min(110, W / n * .7); b.x = (i + .5) * W / n; b.pas = t * 9.6; b.allure = 1; b.bras = .5 + .5 * sin(t * 4.8 + i); b.a = .12 * sin(t * 4.8 + i * PI); b.y = H - Sestosol.demi(b) - 8 - abs(sin(t * 4.8 + i * .5)) * 22; Sestosol.dessinerA(x, b, t, 1); }
  }
  function y_frette(y, dos) { forme(y, () => { y.moveTo(-.55, 0); y.lineTo(-.55, -1.5); y.quadraticCurveTo(-.55, -2, -.22, -2.3); y.lineTo(-.19, -2.9); y.lineTo(.19, -2.9); y.lineTo(.22, -2.3); y.quadraticCurveTo(.55, -2, .55, -1.5); y.lineTo(.55, 0); y.quadraticCurveTo(0, .1, -.55, 0); }, '#1f6b46', .07); y.fillStyle = '#4fae6d'; y.fillRect(-.42, -1.6, .1, 1.4); boite(y, -.55, -1.42, 1.1, .92, .02, CREME, .05); if (dos) { mots(y, '0,0 %', 0, -1.1, .36, '#c93c32'); mots(y, 'SANS ALCOOL', 0, -.78, .15, NUIT); mots(y, 'saveur : regret', 0, -.6, .1, NUIT, '700 100px Nunito'); } else { mots(y, 'LA', 0, -1.27, .15, '#e0267d'); mots(y, 'DERNIÈRE', 0, -1.05, .185, '#e0267d'); mots(y, 'FRETTE', 0, -.77, .25, '#e0267d'); } capsule(y, 0, -2.94, .24, '#ffd447'); }

  // ── La toune : ré mixolydien, comme le reste du site, mais avec de l'héroïsme ──
  const THEME = { 0: 69, 4: 74, 6: 78, 8: 76, 10: 74, 12: 72, 14: 74, 16: 69, 24: 67, 26: 69, 28: 71, 30: 72, 32: 71, 36: 67, 38: 71, 40: 74, 42: 72, 44: 71, 46: 69, 48: 69, 56: 64, 60: 66, 64: 69, 68: 74, 70: 78, 72: 81, 74: 79, 76: 78, 78: 76, 80: 78, 86: 74, 88: 72, 90: 74, 92: 76, 96: 79, 99: 78, 102: 76, 104: 74, 106: 72, 108: 71, 110: 72, 112: 74, 120: 69, 124: 74 };
  function partition(o, p, t) {
    const s = p % 16, mes = floor(p / 16), q = p % 128, acc = [0, 1, 2, 0, 0, 0, 1, 0][mes % 8], fond = [38, 36, 43][acc];
    if (musique === 'monde' || musique === 'fin') {
      if (THEME[q]) { const h = mes % 16 > 7; o.corde(THEME[q], t, .36, s ? 0 : 2); if (h || musique === 'fin') o.voix(THEME[q] - 12, t, .3); }
      if (s === 0) o.accord(acc, t, .8); if ([0, 6, 8, 14].includes(s)) o.basse(fond + (s === 14 ? 7 : 0), t, .9);
      if (s === 0 || s === 8) o.frapper('gros', t, .8, 'rythme'); if ([4, 12, 14, 15].includes(s)) o.frapper('claque', t, s > 12 ? .4 : .8, 'rythme'); if (s % 2 === 0) o.frapper('cymbale', t, .6, 'rythme'); if ([3, 7, 11].includes(s)) o.frapper('bongo' + s % 2, t, .7, 'rythme');
    } else if (musique === 'donjon') {
      const m2 = [50, 53, 52, 51, 50, 45, 48, 49][mes % 8]; if (s === 0) { o.corde(m2, t, .3); o.basse(m2 - 12, t, .7); } if (s === 6) o.corde(m2 + 7, t, .2); if (s === 10) o.corde(m2 + 13, t, .16); if (s === 0 && mes % 2) o.frapper('gros', t, .5, 'rythme'); if (s === 12 && mes % 4 === 3) o.frapper('bongo0', t, .7, 'rythme'); if (mes % 8 === 7 && s === 8) o.voix(57, t, .25);
    } else if (musique === 'boss') {
      const b = [38, 38, 41, 38, 38, 38, 44, 43, 38, 38, 41, 38, 45, 44, 41, 36][s]; o.basse(b, t, .95); if (s % 4 === 0) o.frapper('gros', t, 1, 'rythme'); if (s % 8 === 4) o.frapper('claque', t, 1, 'rythme'); if (s % 2) o.frapper('cymbale', t, .8, 'rythme'); if (mes % 2 && [0, 3, 6, 10, 12].includes(s)) o.corde([74, 72, 69, 68, 65][[0, 3, 6, 10, 12].indexOf(s)] + (mes % 4 === 3 ? 5 : 0), t, .34); if (s === 15 && mes % 4 === 3) o.frapper('prout', t, .8, 'basse');
    }
  }
  function musiqueDe(q) { if (musique === q) return; musique = q; if (Toune.joue()) Toune.partition(partition); }

  const jeu = {
    id: 'Zesto', uni: '#c9792b', encres: ['#8a4a16', '#c9792b', '#f6a329', '#ffd447', '#f6a329', '#c9792b'], spirale: 0, partition, niveaux: { bourdon: .12, rythme: .8, basse: .8, choeur: .55, sitar: .8, betises: .3, voix: .8 },
    titre: { haut: 'La Légende du', gros: 'SESTO', bas: 'Le Houblon du temps' }, auTitre() { musique = 'fin'; },
    regles: doigt => doigt ? 'Ton pouce gauche marche. À droite : <b>frapper</b> (pis jaser), <b>lancer</b>, <b>Ginette</b>. Garde « frapper » enfoncé pour virer sur toi-même.' : '<kbd>← ↑ → ↓</kbd> ou <kbd>WASD</kbd> marcher · <kbd>Espace</kbd> frapper, jaser, ouvrir · <kbd>X</kbd> lancer · <kbd>E</kbd> changer d\'objet · <kbd>C</kbd> Ginette · <kbd>M</kbd> la carte · <kbd>Échap</kbd> pause. Une manette, ça marche aussi.',
    pitons: () => ({ A: ['Frapper', '#ffd447'], ...(heros?.choix ? { B: [heros.choix === 'brassee' ? 'Brassée<br>× ' + heros.brassees : 'Sous-<br>verre', '#ff8fb0'] } : {}), ...(drapeaux.has('epee') ? { C: ['Hé !', '#7ccb5a'] } : {}), ...(drapeaux.has('sousverre') && drapeaux.has('brassee') ? { D: ['⇄', '#45b8cb'] } : {}) }),
    demarrer(console_, vieux) {
      m = console_; for (const k in cartes) delete cartes[k]; carte = null; ginette = null; fin = false; scene = null; mort = 0; planOuvert = false; temps = 0; dernierHe = 0; musique = '';
      drapeaux = new Set(vieux?.drapeaux ?? []); visites = new Set(vieux?.visites ?? []); cartes.monde = batirMonde();
      heros = { x: 0, y: 0, r: .3, pv: vieux?.pv ?? 6, pvMax: vieux?.pvMax ?? 6, cannes: vieux?.cannes ?? 0, cles: vieux?.cles ?? 0, brassees: vieux?.brassees ?? 0, epinette: !!vieux?.epinette, choix: vieux?.choix ?? null, angle: PI / 2, face: 1, pas: 0, allure: 0, invul: 0, attaque: 0, charge: 0, recul: 0, pousse: 0, touches: new Set(), corps: Sestosol.nouvelle(0, 0, { tete: m.tete }) };
      redim(); charger(vieux?.carte ?? 'monde', vieux?.x ?? 36, vieux?.y ?? 45);
      if (!vieux) { m.gelArriere(1); setTimeout(async () => { await m.dire([[null, "Y'a ben longtemps, dans un frigo à bière de garage ben ordinaire..."], [null, '...y restait UNE bière. La Dernière Frette.'], [null, 'La loi était claire : tu prends la dernière, tu remplis le frigo.'], [null, "Mais cette nuit, quelqu'un l'a prise. Pis y'a laissé la caisse vide. DANS LE FRIGO."], ['moi', "Moi, j'étais juste venu me chercher de quoi à boire."]]); m.gelArriere(-1); }, 900); }
      return { pas, dessiner, redim, fermer() { sauver(); musique = ''; } };
    },
  };
  function redim() { W = m.W; H = m.H; T = m.T = max(30, min(H / 12, W / 8.6)); if (carte) cadrer(1); }
  return { jeu, get etat() { return { carte: carte?.id, heros, gens, tirs, drapeaux, salle: salle?.cle, bossActif, musique, T, cam }; }, triche: { charger, drapeaux: () => drapeaux, trouver, vaincre, get carte() { return carte; }, objectif, libre(x, y) { const e = { x, y, r: heros.r }; bouger(e, 0, 0); return hypot(e.x - x, e.y - y) < .02; } }, batirDonjon, peindreMonde, SALLES };
})();
