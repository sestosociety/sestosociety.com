'use strict';
// L'imprimeur d'affiches : lettrage étiré entre deux courbes, portrait en quatre encres,
// et des anneaux qui suivent la forme de tout ça. Comme à San Francisco en 1967, mais à Montréal.
const TIRAGES = [
  { anneaux: ['#e0267d', '#f2501e', '#f6a329', '#ffd447', '#f6a329', '#f2501e'], lettres: ['#fff3d6', '#8be4ee'], face: ['#1b0736', '#e0267d', '#f6a329', '#fff3d6'] },
  { anneaux: ['#0d7282', '#45b8cb', '#fff3d6', '#45b8cb', '#0d7282', '#4a0f6b'], lettres: ['#f6a329', '#ffd447'], face: ['#1b0736', '#0d7282', '#f6a329', '#fff3d6'] },
  { anneaux: ['#4a0f6b', '#e0267d', '#ff8fb0', '#e0267d', '#4a0f6b', '#1b0736'], lettres: ['#ffd447', '#f6a329'], face: ['#1b0736', '#4a0f6b', '#ff8fb0', '#fff3d6'] },
  { anneaux: ['#f2501e', '#ffd447', '#45b8cb', '#0d7282', '#45b8cb', '#ffd447'], lettres: ['#fff3d6', '#ff8fb0'], face: ['#1b0736', '#f2501e', '#ffd447', '#fff3d6'] },
  { anneaux: ['#f6a329', '#ffd447', '#fff3d6', '#ffd447', '#f6a329', '#e0267d'], lettres: ['#e0267d', '#f2501e'], face: ['#1b0736', '#0d7282', '#45b8cb', '#fff3d6'] },
];
const FORMES_CADRE = [a => 1 + .06 * Math.cos(a * 8), a => 1 + .035 * Math.cos(a * 16), () => 1, a => 1 + .09 * Math.cos(a * 5 + Math.PI / 2), a => 1 + .05 * Math.cos(a * 3 - Math.PI / 2)];
const SOUS_TITRES = ['En spectacle sous le viaduc', 'La tournée des dépanneurs', 'Live dans un char stationné en double', 'Débranché (panne de courant)', 'Avec les Bas Orphelins', 'Supplémentaire dans le garage', 'Première partie : un pogo',
  'Plein air, si y mouille pas', 'Complet (douze chaises)', 'Le retour, sans jamais être parti', 'Une voix, une guitare, pas de cordes', 'En trio, sans les deux autres'];
const enRvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
let tirage = 0, imprimeur = 0;

// Coupe un titre en lignes à peu près égales, aux espaces et aux traits d'union
function couperTitre(t, max) {
  const bouts = t.trim().split(/(?<=[\s-])/), lignes = [''];
  const vise = Math.max(max, t.length / 3);
  for (const b of bouts) { if (lignes.at(-1) && (lignes.at(-1) + b).trim().length > vise && lignes.length < 3) lignes.push(b); else lignes[lignes.length - 1] += b; }
  return lignes.map(l => l.trim()).filter(Boolean);
}
// Étire une ligne de texte entre deux courbes, une colonne de pixels à la fois
function lettrage(x, texte, haut, bas, x0, x1, couleur) {
  const t = new OffscreenCanvas(4, 4), y = t.getContext('2d', { willReadFrequently: true }), police = '220px Oi, "Titan One", sans-serif';
  y.font = police;
  const m = y.measureText(texte), g = Math.ceil(m.actualBoundingBoxLeft), L = Math.max(1, g + Math.ceil(m.actualBoundingBoxRight)), a = Math.ceil(m.actualBoundingBoxAscent), H = Math.max(1, a + Math.ceil(m.actualBoundingBoxDescent));
  t.width = L; t.height = H;
  y.font = police; y.fillStyle = couleur; y.fillText(texte, g, a);
  const pas = L / (x1 - x0);
  for (let X = Math.floor(x0); X < x1; X++) { const h = haut(X); x.drawImage(t, Math.max(0, Math.min(L - pas, (X - x0) * pas)), 0, pas, H, X, h, 1, bas(X) - h); }
}
// Le portrait, réduit à quatre encres. Les seuils suivent la photo : une photo sombre reste lisible.
function encrer(img, [sx, sy, sl, sh], l, h, encres) {
  const c = new OffscreenCanvas(l, h), x = c.getContext('2d', { willReadFrequently: true });
  x.filter = `blur(${Math.min(l, h) / 260}px)`;
  x.drawImage(img, sx, sy, sl, sh, 0, 0, l, h);
  const im = x.getImageData(0, 0, l, h), d = im.data, lum = new Float32Array(l * h), histo = new Uint32Array(256);
  for (let i = 0; i < lum.length; i++) { lum[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114; histo[lum[i] | 0]++; }
  const seuils = [.24, .5, .77].map(p => { let s2 = 0, k = 0; while (k < 255 && (s2 += histo[k]) < p * lum.length) k++; return k; });
  // la couleur dépend juste de la clarté : on la calcule une fois par huitième de ton
  const e = encres.map(enRvb), table = new Uint8Array(2041 * 3);
  for (let i = 0; i <= 2040; i++) for (let j = 0; j < 3; j++) {
    let v = e[0][j];
    for (let k = 0; k < 3; k++) v += (e[k + 1][j] - v) * Math.max(0, Math.min(1, (i / 8 - seuils[k]) / 7 + .5));
    table[i * 3 + j] = Math.round(v);
  }
  for (let i = 0; i < lum.length; i++) { const t = Math.round(lum[i] * 8) * 3; d[i * 4] = table[t]; d[i * 4 + 1] = table[t + 1]; d[i * 4 + 2] = table[t + 2]; d[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0);
  return c;
}
function portraitEncres(img, T, encres) {
  const s = Math.min(img.naturalWidth, img.naturalHeight);
  return encrer(img, [(img.naturalWidth - s) / 2, (img.naturalHeight - s) * .25, s, s], T, T, encres);
}

let dureeImpression = 0;
async function imprimer() {
  const ce = ++imprimeur, c = $('affiche'), L = c.width, H = c.height, p = parId($('afficheSesto').value), t = TIRAGES[tirage % TIRAGES.length];
  const img = new Image();
  img.src = p.src;
  try { await Promise.all([img.decode(), document.fonts.load('220px Oi'), document.fonts.load('30px "Titan One"')]); } catch {}
  if (ce !== imprimeur) return;
  const debut = performance.now();
  const cx = L / 2, cy = 612, R = 222, forme = FORMES_CADRE[(tirage * 3 + 1) % FORMES_CADRE.length], phase = tirage * 2.4;
  const contour = (x, r) => { x.beginPath(); for (let i = 0; i < 240; i++) { const a = i / 240 * 2 * Math.PI, q = r * forme(a); x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } x.closePath(); };
  const u = X => (X - cx) / (L / 2 - 46);
  const titre = couperTitre(($('afficheTitre').value.trim() || p.sesto.nom).toLocaleUpperCase('fr'), 9), sous = couperTitre(($('afficheSous').value.trim() || SOUS_TITRES[tirage % SOUS_TITRES.length]).toLocaleUpperCase('fr'), 14);
  // le titre remplit l'espace au-dessus du portrait, le sous-titre celui d'en dessous
  const bloc = (lignes, haut, bas, couleurs) => lignes.map((texte, i) => {
    const entre = k => X => { const h = haut(X), b = bas(X), f = k / lignes.length; return h + (b - h) * f + (k > 0 && k < lignes.length ? 13 * Math.sin(u(X) * 3.4 + phase + k) : 0); };
    const h = entre(i), b = entre(i + 1), j = i ? 6 : 0, k = i < lignes.length - 1 ? 6 : 0;
    return { texte, haut: X => h(X) + j, bas: X => b(X) - k, couleur: couleurs[i % couleurs.length] };
  });
  const lignes = [
    ...bloc(titre, X => 92 + 26 * u(X) ** 2 + 9 * Math.sin(u(X) * 4 + phase), X => 348 + 138 * u(X) ** 2, t.lettres),
    ...bloc(sous, X => 876 - 118 * u(X) ** 2, X => 1092 - 14 * u(X) ** 2 + 7 * Math.sin(u(X) * 5 + phase), [...t.lettres].reverse()),
  ];
  // 1. tout ce qui est plein, en noir et blanc, à demi-taille, pour mesurer les distances
  const l = L / 2, h = H / 2, m = new OffscreenCanvas(l, h), mx = m.getContext('2d', { willReadFrequently: true });
  mx.scale(.5, .5);
  lignes.forEach(q => lettrage(mx, q.texte, q.haut, q.bas, 46, L - 46, '#fff'));
  mx.fillStyle = '#fff'; contour(mx, R); mx.fill();
  let souffle = performance.now();
  const relire = async () => { await pause(0); souffle = performance.now(); return ce !== imprimeur; };       // laisse respirer la page ; vrai si une autre affiche a été demandée
  if (await relire()) return;
  const px = mx.getImageData(0, 0, l, h).data, alpha = new Uint8Array(l * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3];
  const dist = champDistance(alpha, l, h, 1);
  if (await relire()) return;
  // 2. les anneaux, brassés par la même marbrure que le fond du site
  const x = c.getContext('2d', { willReadFrequently: true }), sortie = x.createImageData(L, H), o = sortie.data, encres = t.anneaux.map(enRvb), nuit = enRvb('#1b0736'), G = 8, gl = L / G + 2, gh = H / G + 2, marbre = new Float32Array(gl * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gl; i++) {
    let a = i * G * .0052 + phase, b = j * G * .0052;
    for (let k = 1; k < 5; k++) { a += Math.sin(b * 1.35 * k + k * 1.7 + phase) * .62 / k; b += Math.cos(a * 1.25 * k + k * 2.3) * .62 / k; }
    marbre[j * gl + i] = Math.sin(a * 1.6) + Math.cos(b * 1.4) + Math.sin((a + b) * .9);
  }
  const lire = (g, w, X, Y) => { const i = X | 0, j = Y | 0, f = X - i, e = Y - j, k = j * w + i; return (g[k] * (1 - f) + g[k + 1] * f) * (1 - e) + (g[k + w] * (1 - f) + g[k + w + 1] * f) * e; };
  for (let Y = 0; Y < H; Y++) { if (Y % 8 === 0 && performance.now() - souffle > 24 && await relire()) return; for (let X = 0; X < L; X++) {
    const d = 2 * lire(dist, l, Math.min(l - 1.01, X / 2), Math.min(h - 1.01, Y / 2)), v = d / 23 + Math.min(1, d / 130) * lire(marbre, gl, X / G, Y / G) * 1.9 + phase;
    const n = Math.floor(v), f = Math.max(0, (v - n - .93) / .07), a = encres[((n % 6) + 6) % 6], b = encres[(((n + 1) % 6) + 6) % 6], q = Math.max(0, Math.min(1, d - 7.5)), k = (Y * L + X) * 4;
    for (let r = 0; r < 3; r++) o[k + r] = nuit[r] + (a[r] + (b[r] - a[r]) * f - nuit[r]) * q;
    o[k + 3] = 255;
  } }
  const portrait = await (async () => { try { return portraitEncres(img, 440, t.face); } catch { return null; } })();
  if (await relire()) return;
  x.putImageData(sortie, 0, 0);
  // 3. le lettrage et le portrait par-dessus
  lignes.forEach(q => lettrage(x, q.texte, q.haut, q.bas, 46, L - 46, q.couleur));
  x.fillStyle = t.lettres[0]; contour(x, R); x.fill();
  x.save(); contour(x, R - 11); x.clip();
  if (portrait) x.drawImage(portrait, cx - 230, cy - 230, 460, 460);
  else { x.filter = 'grayscale(1) contrast(1.5)'; x.drawImage(img, cx - 230, cy - 230, 460, 460); x.filter = 'none'; }   // ouvert en file:// : pas le droit de lire la photo
  x.restore();
  // 4. les petites lignes
  x.fillStyle = '#1b0736'; x.fillRect(0, 0, L, 58); x.fillRect(0, H - 82, L, 82);
  x.fillStyle = '#fff3d6'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '25px "Titan One", sans-serif'; x.fillText('Sesto Society est obligée de vous présenter', cx, 31);
  x.font = '30px "Titan One", sans-serif'; x.fillText(`${dateLongue(new Date())}, 20 h`, cx, H - 53);
  x.font = '20px "Titan One", sans-serif'; x.fillStyle = '#ffd447'; x.fillText('Entrée : un pogo. Apporte ta chaise. sestosociety.com', cx, H - 22);
  dureeImpression = performance.now() - debut;
}
function majVedettes(id = $('afficheSesto').value) {
  $('afficheSesto').innerHTML = PHOTOS.map(p => `<option value="${p.id}">${p.sesto.nom} : ${p.legende}</option>`).join('');
  $('afficheSesto').value = parId(id) ? id : hasard(PHOTOS).id;
}
majVedettes();
const proposer = () => { $('afficheTitre').placeholder = parId($('afficheSesto').value).sesto.nom; $('afficheSous').placeholder = SOUS_TITRES[tirage % SOUS_TITRES.length]; };
let delaiAffiche;
$('afficheForm').addEventListener('submit', e => { e.preventDefault(); tirage++; proposer(); son('Laser cheap'); imprimer(); });
$('afficheForm').addEventListener('input', () => { proposer(); clearTimeout(delaiAffiche); delaiAffiche = setTimeout(imprimer, Math.max(260, dureeImpression * 1.5)); });   // un vieux téléphone attend que t'aies fini d'écrire
$('afficheDl').addEventListener('click', () => $('affiche').toBlob ? (() => {
  try {
    $('affiche').toBlob(b => {
      const a = document.createElement('a'), u = URL.createObjectURL(b);
      a.href = u; a.download = `affiche-${parId($('afficheSesto').value).sesto.id}-sestodelique.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
      $('afficheEtat').textContent = 'Imprimée. Colle ça sur un poteau, y\'a de la place entre deux chats perdus.';
      trophee('affiche');
    });
  } catch { $('afficheEtat').textContent = 'Le téléchargement marche juste sur le vrai site.'; }
})() : 0);
tirage = Math.floor(Math.random() * 60);
proposer();
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); imprimer(); } }, { rootMargin: '700px' }).observe($('affiche'));

// ── Tout au fond du baril, les photos du frigo passent à l'encre ──
// Une copie encrée se pose par-dessus la vraie ; le curseur de réalité règle sa transparence.
let encrage = false;
async function encrerFrigo() {
  if (encrage) return;
  encrage = true;
  try {
    for (let b; (b = [...document.querySelectorAll('.photo:not([data-encre])')].map(e => ({ e, y: Math.abs(e.getBoundingClientRect().top - innerHeight / 3) })).sort((a, z) => a.y - z.y)[0]?.e);) {
      b.dataset.encre = '';
      const img = new Image(), copie = new Image(), n = [...document.querySelectorAll('.photo')].indexOf(b);
      img.src = b.querySelector('img').src;
      await img.decode();
      const l = img.naturalWidth, h = img.naturalHeight, s = Math.min(l, h);
      copie.src = await enAdresse(encrer(img, [(l - s) / 2, (h - s) * .3, s, s], 400, 400, TIRAGES[n % TIRAGES.length].face));
      copie.className = 'encree'; copie.alt = '';
      await copie.decode();
      b.append(copie);
      await pause(30);
    }
  } catch {}                                             // ouvert du disque dur : les photos restent vraies
  encrage = false;
}
if (Realite.niveau < 14) encrerFrigo();
$('autreMoment').addEventListener('click', () => { if (Realite.niveau < 14) encrerFrigo(); });

// ── « Sestodéliser » une photo, dans sa fiche ────────────────
let encreFiche = 0, urlFiche;
$('ficheEncre').addEventListener('click', async () => {
  const img = new Image(), p = courante;
  img.src = p.src;
  try {
    await img.decode();
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), l = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const b = await encrer(img, [0, 0, img.naturalWidth, img.naturalHeight], l, h, TIRAGES[encreFiche++ % TIRAGES.length].face).convertToBlob({ type: 'image/webp', quality: .92 });
    if (p !== courante) return;
    URL.revokeObjectURL(urlFiche);
    $('ficheImg').src = urlFiche = URL.createObjectURL(b);
    $('ficheReel').hidden = false;
    son('Laser cheap');
  } catch { toast('Ça marche juste sur le vrai site. Ici, on est trop dans le réel.'); }
});
$('ficheReel').addEventListener('click', () => { $('ficheImg').src = courante.src; $('ficheReel').hidden = true; });
