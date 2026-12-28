'use strict';
// La console des aventures : un écran au complet, des pitons, une manette, des pouces, du monde qui parle, pis une mémoire.
// Deux jeux roulent là-dessus : js/zesto.js (La Légende du Sesto, dans le frigo à bière) pis js/metrovania.js (Les Aventures du Sesto surgelé, dans le congélo).
// Un jeu = { id, titre, encres, uni, regles, demarrer(m, sauvegarde) } ; demarrer retourne { pas(dt), dessiner(x, dt), redim(), fermer() }.
// m, c'est la console : tout ce que le jeu a le droit de toucher est là-dedans.
window.Aventure = (() => {
  const NUIT = '#1b0736', CREME = '#fff3d6', borner = (v, a, b) => Math.max(a, Math.min(b, v)), doux = v => { v = borner(v, 0, 1); return v * v * (3 - 2 * v); };
  document.body.insertAdjacentHTML('beforeend', `<dialog id="aventure" data-calme aria-label="Aventure">
    <canvas class="av-toile" tabindex="0" aria-label="Le jeu"></canvas>
    <button class="av-menu" type="button" aria-label="Pause"><i></i><i></i></button>
    <div class="av-pouces" hidden><div class="av-manche"><i></i></div><div class="av-pitons"></div></div>
    <div class="av-dit" hidden><canvas width="260" height="300" aria-hidden="true"></canvas><div><b></b><p aria-live="polite"></p><div class="av-choix"></div></div></div>
    <div class="av-carton" hidden aria-live="polite"></div>
    <div class="av-titre" hidden></div>
    <div class="av-pause" hidden><h2>Pause pipi</h2><button class="btn enorme" type="button" data-p="reprendre">Continuer</button><button class="btn pale" type="button" data-p="son"></button><button class="btn pale" type="button" data-p="sortir">Sauver pis sortir</button><p class="av-regles"></p></div></dialog>`);
  const dlg = $('aventure'), q = s => dlg.querySelector(s), toile = q('.av-toile'), x = toile.getContext('2d'), dit = q('.av-dit'), titre = q('.av-titre'), menu = q('.av-pause'), pouces = q('.av-pouces'), carton = q('.av-carton');

  // ── Les crayons des deux jeux : tout se dessine en cases, avec le même trait épais que le reste du site ──
  const forme = (y, chemin, fond, trait = .06, encre = NUIT) => { y.beginPath(); chemin(); if (fond) { y.fillStyle = fond; y.fill(); } if (trait) { y.lineWidth = trait; y.strokeStyle = encre; y.stroke(); } };
  const boite = (y, a, b, l, h, r, fond, trait) => forme(y, () => y.roundRect(a, b, l, h, r), fond, trait);
  const ovale = (y, a, b, rx, ry, fond, trait) => forme(y, () => y.ellipse(a, b, rx, ry, 0, 0, 7), fond, trait);
  const oeil = (y, a, b, r, dx = 0, dy = 0) => { ovale(y, a, b, r, r, CREME, .035); ovale(y, a + dx * r * .4, b + dy * r * .4, r * .45, r * .45, NUIT, 0); };
  const mots = (y, t, a, b, taille, couleur = NUIT, police = '400 100px "Titan One"') => { y.save(); y.translate(a, b); y.scale(taille / 100, taille / 100); y.font = police + ', sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillStyle = couleur; y.fillText(t, 0, 0); y.restore(); };
  const crayons = { forme, boite, ovale, oeil, mots };

  // ── Les pitons : g d h b pour bouger, A B C D pour faire de quoi, M la carte, P la pause ──
  const CLES = { ArrowLeft: 'g', KeyA: 'g', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'h', KeyW: 'h', ArrowDown: 'b', KeyS: 'b', Space: 'A', Enter: 'A', KeyJ: 'A', KeyZ: 'A', KeyK: 'B', KeyX: 'B', ShiftLeft: 'B', ShiftRight: 'B', KeyL: 'C', KeyC: 'C', KeyE: 'D', KeyQ: 'D', KeyM: 'M', Tab: 'M', KeyP: 'P', Escape: 'P' };
  const MANETTE = { 0: 'A', 1: 'C', 2: 'B', 3: 'D', 4: 'D', 5: 'B', 6: 'C', 7: 'B', 8: 'M', 9: 'P', 12: 'h', 13: 'b', 14: 'g', 15: 'd' };
  const clavier = new Set(), doigts = new Set(), manette = new Set(), neufs = new Set(), manche = { x: 0, y: 0 }, baton = { x: 0, y: 0 };
  const tenu = p => clavier.has(p) || doigts.has(p) || manette.has(p), appuye = p => neufs.has(p);
  function axe() {
    let a = (tenu('d') ? 1 : 0) - (tenu('g') ? 1 : 0), b = (tenu('b') ? 1 : 0) - (tenu('h') ? 1 : 0);
    if (a || b) { const n = Math.hypot(a, b); return { x: a / n, y: b / n }; }
    return Math.hypot(manche.x, manche.y) > .22 ? manche : Math.hypot(baton.x, baton.y) > .22 ? baton : { x: 0, y: 0 };
  }
  function peser(p) { if (p === 'P') basculerPause(); else if (parole) suite(p); else neufs.add(p); }      // ce qui sert à tourner la page sert pas aussi à frapper
  function lireManette() {
    const g = [...(navigator.getGamepads?.() ?? [])].find(g => g?.connected && g.mapping === 'standard');
    if (!g) return;
    baton.x = g.axes[0]; baton.y = g.axes[1];
    for (const [i, p] of Object.entries(MANETTE)) { const la = g.buttons[i]?.pressed, avant = manette.has(i + p); if (la && !avant) { manette.add(i + p); manette.add(p); if (!titre.hidden) titreManette(p); else peser(p); } else if (!la && avant) { manette.delete(i + p); manette.delete(p); } }
  }
  dlg.addEventListener('keydown', e => {
    const p = (jeu?.cles?.[e.code]) ?? CLES[e.code];
    if (e.ctrlKey || e.metaKey || e.altKey || !p) return;
    if (!titre.hidden && ['Enter', 'Space'].includes(e.code) && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) titre.querySelector('.av-gros .btn')?.click(); return; }
    if (e.target.closest?.('.av-choix') && !['Tab', 'Enter', 'Space', 'Escape'].includes(e.code) && menu.hidden) { e.preventDefault(); if (!e.repeat) choisirReponse(p); return; }
    if (e.code !== 'Escape' && (!titre.hidden || !menu.hidden || e.target.closest?.('.av-choix'))) { if (!titre.hidden && ['g', 'd'].includes(p) && /Arrow/.test(e.code)) { e.preventDefault(); changerTete(p === 'd' ? 1 : -1); } return; }
    e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Escape' && !titre.hidden) return fermer();
    clavier.add(p); peser(p);
  });
  dlg.addEventListener('keyup', e => { const p = (jeu?.cles?.[e.code]) ?? CLES[e.code]; if (p) clavier.delete(p); });
  addEventListener('blur', () => { clavier.clear(); doigts.clear(); if (partie && menu.hidden && titre.hidden && !parole) basculerPause(true); });
  // Les pouces : à gauche, un manche qui apparaît où tu mets le doigt ; à droite, les pitons
  let prise = null;
  toile.addEventListener('pointerdown', e => {
    if (parole) return suite('A');
    if (e.pointerType === 'mouse') { if (jeu?.souris) { clavier.add('A'); peser('A'); } return; }
    montrerPouces();
    if (prise || e.clientX > W * .55) return;
    prise = { id: e.pointerId, x: e.clientX, y: e.clientY }; toile.setPointerCapture(e.pointerId);
    const m = q('.av-manche'); m.style.translate = `${e.clientX}px ${e.clientY}px`; m.classList.add('la');
  });
  toile.addEventListener('pointermove', e => {
    if (prise?.id !== e.pointerId) return;
    const R = 46; let dx = e.clientX - prise.x, dy = e.clientY - prise.y; const d = Math.hypot(dx, dy);
    if (d > R * 1.5) { prise.x += dx * (1 - R * 1.5 / d); prise.y += dy * (1 - R * 1.5 / d); q('.av-manche').style.translate = `${prise.x}px ${prise.y}px`; }
    const n = Math.max(R, d); manche.x = dx / n; manche.y = dy / n;
    q('.av-manche i').style.translate = `${manche.x * R}px ${manche.y * R}px`;
    for (const [p, la] of [['h', manche.y < -.55], ['b', manche.y > .55]]) if (jeu?.croix) { if (la && !doigts.has(p)) { doigts.add(p); neufs.add(p); } else if (!la) doigts.delete(p); }
  });
  for (const ev of ['pointerup', 'pointercancel']) toile.addEventListener(ev, e => {
    if (e.pointerType === 'mouse') clavier.delete('A');
    if (prise?.id !== e.pointerId) return;
    prise = null; manche.x = manche.y = 0; doigts.delete('h'); doigts.delete('b'); q('.av-manche').classList.remove('la'); q('.av-manche i').style.translate = '';
  });
  let auDoigt = matchMedia('(pointer: coarse)').matches;
  function montrerPouces() { auDoigt = true; if (partie) pouces.hidden = false; majPitons(); }
  let pitonsVus = '';
  function majPitons() {                                 // le jeu dit quels pitons existent rendu là
    const liste = jeu?.pitons?.(partie) ?? {}, cle = JSON.stringify(liste);
    if (cle === pitonsVus) return;
    pitonsVus = cle;
    q('.av-pitons').innerHTML = Object.entries(liste).map(([p, [mot, coul]]) => `<button type="button" data-k="${p}" style="--c:${coul}">${mot}</button>`).join('');
  }
  q('.av-pitons').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('la'); doigts.add(b.dataset.k); peser(b.dataset.k); });
  for (const ev of ['pointerup', 'pointercancel']) q('.av-pitons').addEventListener(ev, e => { const b = e.target.closest('[data-k]'); if (b) { b.classList.remove('la'); doigts.delete(b.dataset.k); } });
  dlg.addEventListener('contextmenu', e => e.preventDefault());

  // ── L'écran ──
  let W = 1, H = 1, k = 1, jeu = null, partie = null, boucle = 0, avant = 0, horloge = 0, arret = 0, secousse = 0, lasse = 0, gel = 0;
  const planches = new Map();
  function redim() {
    W = innerWidth; H = innerHeight; k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (W * H)));
    toile.width = Math.round(W * k); toile.height = Math.round(H * k);
    planches.clear(); morceaux.clear(); Object.assign(m, { W, H, k }); partie?.redim?.();
  }
  // Un dessin fait une fois, à la bonne grosseur, pis étampé après. l pis h sont en cases ; m.T = la grosseur d'une case
  function brute(l, h, dessiner) {
    const e = m.T * k, c = new OffscreenCanvas(Math.max(1, Math.ceil(l * e)), Math.max(1, Math.ceil(h * e))), y = c.getContext('2d');
    y.scale(e, e); y.lineJoin = y.lineCap = 'round'; dessiner(y);
    return c;
  }
  function planche(cle, l, h, dessiner) { let c = planches.get(cle); if (!c) planches.set(cle, c = brute(l, h, dessiner)); return c; }
  // Les gros morceaux de décor : on en garde une trentaine, les plus vieux s'en vont
  const morceaux = new Map();
  function morceau(cle, l, h, dessiner) {
    let c = morceaux.get(cle); if (c) morceaux.delete(cle); else c = brute(l, h, dessiner);
    morceaux.set(cle, c); if (morceaux.size > 34) morceaux.delete(morceaux.keys().next().value);
    return c;
  }
  function image(t) {
    boucle = requestAnimationFrame(image);
    const dt = borner((t - avant) / 1000, 0, .05); avant = Math.max(avant, t); horloge += dt;
    lireManette();
    if (partie) {
      if (menu.hidden && titre.hidden && !gel) {
        if (arret > 0) arret -= dt;
        else { const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n && partie; i++) { partie.pas(dt / n); neufs.clear(); } }
      }
      secousse *= Math.exp(-dt * 7); lasse = borner(lasse + dt * (secousse > 1.5 ? 1.7 : -.6), 0, 1);      // brasser une demi-seconde, c'est drôle ; plus longtemps, ça clignote
      if (partie) {
        x.setTransform(k, 0, 0, k, 0, 0);
        const s = mouvementReduit ? 0 : secousse * (1 - lasse); x.translate(s * Math.sin(horloge * 16), s * Math.cos(horloge * 14));      // 2,5 coups par seconde : plus vite que ça, un plancher de neige devient un stroboscope
        partie.dessiner(x, dt, horloge);
        x.setTransform(k, 0, 0, k, 0, 0); peindreIris(dt);
        if (auDoigt) majPitons();
      }
    }
    neufs.clear();
    if (parole) parler(dt);
    if (!titre.hidden) peindreTetes();
  }

  // ── Le rideau rond, comme dans les vues ──
  const rideau = { r: 1, de: 1, a: 1, t: 1, duree: .5, x: .5, y: .5, ok: null };
  function iris(ouvre, cx = W / 2, cy = H / 2, duree = .55) {
    Object.assign(rideau, { de: rideau.r, a: ouvre ? 1 : 0, t: 0, duree: mouvementReduit ? .01 : duree, x: cx, y: cy });
    return new Promise(ok => { rideau.ok = ok; });
  }
  function peindreIris(dt) {
    if (rideau.t < 1) { rideau.t = Math.min(1, rideau.t + dt / rideau.duree); rideau.r = rideau.de + (rideau.a - rideau.de) * doux(rideau.t); if (rideau.t >= 1) { const ok = rideau.ok; rideau.ok = null; ok?.(); } }
    if (rideau.r >= 1) return;
    const R = Math.hypot(Math.max(rideau.x, W - rideau.x), Math.max(rideau.y, H - rideau.y)) * rideau.r;
    x.fillStyle = NUIT; x.beginPath(); x.rect(-20, -20, W + 40, H + 40); if (R > .5) { x.moveTo(rideau.x + R, rideau.y); x.arc(rideau.x, rideau.y, R, 0, 2 * Math.PI); } x.fill('evenodd');
  }

  // ── Le monde qui parle ──
  // dire(['Ligne du narrateur', [3, 'La tête numéro 3 parle.'], ['moi', 'Toi.'], [{ nom, dessiner }, 'Une affaire qui parle.']])
  let parole = null;
  const visage = dit.querySelector('canvas').getContext('2d'), nomDe = i => { const f = TETES[i]?.[0]; return PHOTOS.find(p => f && p.src.includes(f))?.sesto.nom ?? 'Un sesto'; };
  function dire(lignes, options = {}) {
    if (parole) return parole.promesse.then(() => dire(lignes, options));
    if (typeof lignes === 'string' || !Array.isArray(lignes[0]) && typeof lignes[0] !== 'string') lignes = [lignes];
    gel++; clavier.clear(); doigts.clear();
    let fini; const promesse = new Promise(ok => { fini = ok; });
    parole = { lignes, i: -1, fini, promesse, choix: options.choix };
    prochaine();
    return promesse;
  }
  function prochaine() {
    const p = parole; p.i++;
    if (p.i >= p.lignes.length) { parole = null; gel--; dit.hidden = true; toile.focus({ preventScroll: true }); p.fini(p.reponse); return; }
    const l = p.lignes[p.i], [qui, texte] = Array.isArray(l) ? l : [null, l];
    Object.assign(p, { texte, n: 0, t: 0, corps: null, qui });
    const tete = qui === 'moi' ? m.tete : typeof qui === 'number' ? qui : null;
    if (tete !== null) { p.corps = Sestosol.nouvelle(130, 128, { tete, l: 178, bras: .1, allure: 0, dir: 1 }); p.timbre = .8 + (tete * .37 % .8); }
    dit.hidden = false; dit.className = 'av-dit' + (qui === null ? ' narre' : '') + (qui?.classe ? ' ' + qui.classe : '');
    dit.querySelector('b').textContent = qui === 'moi' ? nomDe(m.tete) : typeof qui === 'number' ? nomDe(qui) : qui?.nom ?? '';
    dit.querySelector('p').textContent = ''; dit.querySelector('.av-choix').replaceChildren();
    const ton = /\.\.\.$|…$/.test(texte) ? '...' : /\?\s*$/.test(texte) ? '?' : /!\s*$/.test(texte) ? '!' : texte.length < 14 ? ':' : '.';
    if (qui !== null) Sestosol.voix?.('dit' + ton, p.timbre ?? qui.timbre ?? 1.2, .5, .4);
  }
  function parler(dt) {
    const p = parole; p.t += dt;
    if (p.n < p.texte.length) { p.n = Math.min(p.texte.length, p.n + dt * 48); dit.querySelector('p').textContent = p.texte.slice(0, Math.floor(p.n)); }
    else if (!dit.classList.contains('fini')) {
      dit.classList.add('fini');
      if (p.choix && p.i === p.lignes.length - 1) {
        dit.querySelector('.av-choix').append(...p.choix.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (i ? ' pale' : ''); b.textContent = c; b.onclick = () => { p.reponse = i; prochaine(); }; return b; }));
        dit.querySelector('.av-choix button').focus({ preventScroll: true });
      }
    }
    visage.clearRect(0, 0, 260, 300);
    if (p.corps) { p.corps.bouche = p.n < p.texte.length ? .55 * Math.abs(Math.sin(p.t * 11)) : 0; p.corps.a = Math.sin(p.t * 1.7) * .04; Sestosol.dessinerA(visage, p.corps, p.t, 0); }
    else if (p.qui?.dessiner) { visage.save(); visage.translate(130, 150); p.qui.dessiner(visage, p.t, p.n < p.texte.length); visage.restore(); }
  }
  function choisirReponse(k) {
    const L = [...dit.querySelectorAll('.av-choix button')]; if (!L.length) return false;
    const i = Math.max(0, L.indexOf(document.activeElement)), v = { g: -1, h: -1, d: 1, b: 1 }[k];
    if (v) L[(i + v + L.length) % L.length].focus({ preventScroll: true }); else if ('ABC'.includes(k)) L[i].click(); else return false;
    return true;
  }
  function suite(k) {
    if (parole?.choix && choisirReponse(k)) return;
    if (!parole || !['A', 'B', 'C'].includes(k) || parole.t < .3) return;      // piocher sur le piton saute pas les jokes, pis fait pas clignoter la boîte
    if (parole.n < parole.texte.length) { parole.n = parole.texte.length; parole.t = .12; dit.querySelector('p').textContent = parole.texte; }      // on écrit le reste d'un coup
    else if (!(parole.choix && parole.i === parole.lignes.length - 1)) prochaine();
  }
  dit.addEventListener('click', e => { if (!e.target.closest('button')) suite('A'); });
  // Un gros carton au milieu de l'écran : le nom de la place, l'affaire que tu viens de trouver
  let finCarton = 0;
  function afficher(gros, petit = '', ms = 2600) {
    clearTimeout(finCarton); carton.hidden = false; carton.innerHTML = '<b></b><span></span>'; carton.firstChild.textContent = gros; carton.lastChild.textContent = petit;
    carton.style.animation = 'none'; void carton.offsetWidth; carton.style.animation = '';
    finCarton = setTimeout(() => { carton.hidden = true; }, ms);
  }

  // ── L'écran-titre : tu joues avec ta face ──
  let choisie = memoire.lire('sestoHeros', 7), glisse = 0;
  function changerTete(d) { const n = Sestosol.tetes.length; if (!n) return; choisie = ((choisie + d) % n + n) % n; glisse = d; son('Boing', { fort: .5 }); majNom(); }
  const majNom = () => { const e = titre.querySelector('.av-nom'); if (e) e.textContent = nomDe(choisie); };
  function peindreTetes() {
    const c = titre.querySelector('canvas'); if (!c) return;
    const r = c.getBoundingClientRect(), e = Math.min(devicePixelRatio || 1, 2); if (!r.width) return;
    if (c.width !== Math.round(r.width * e)) { c.width = Math.round(r.width * e); c.height = Math.round(r.height * e); }
    const y = c.getContext('2d'), n = Sestosol.tetes.length; y.setTransform(e, 0, 0, e, 0, 0); y.clearRect(0, 0, r.width, r.height);
    if (!n) return;
    glisse *= .84;
    const pas = Math.min(r.height * .62, r.width / 4.2), bouts = Math.min(Math.floor((n - 1) / 2), Math.ceil(r.width / pas / 2));
    for (const i of Array.from({ length: bouts * 2 + 1 }, (_, i) => i - bouts).sort((a, b) => Math.abs(b) - Math.abs(a))) {
      const d = i + glisse, g = Math.max(.42, 1 - Math.abs(d) * .36), l = r.height * .44 * g;
      const b = Sestosol.nouvelle(r.width / 2 + Math.sign(d) * Math.pow(Math.abs(d), .82) * pas, 0, { tete: ((choisie + i) % n + n) % n, l, dir: 1, bras: i ? 0 : .6 + .4 * Math.sin(horloge * 5), allure: i ? 0 : 1, pas: horloge * 7 });
      b.y = r.height * .93 - Sestosol.demi(b) - (i ? 0 : Math.abs(Math.sin(horloge * 7)) * 7); y.globalAlpha = 1; Sestosol.dessinerA(y, b, horloge, i ? 1 : 0);
    }
  }
  function titreManette(p) { if (p === 'g' || p === 'd') changerTete(p === 'd' ? 1 : -1); else if (p === 'A' || p === 'P') titre.querySelector('.btn')?.click(); else if (p === 'C') fermer(); }
  async function montrerTitre() {
    const vieux = memoire.lire('sesto' + jeu.id, null), t = jeu.titre;
    titre.innerHTML = `<div class="av-affiche"><p class="av-haut">${t.haut}</p><h2 tabindex="-1" aria-label="${t.gros}">${t.gros.split(' ').map((mot, k, tous) => `<i aria-hidden="true">${[...mot].map((l, i) => `<span style="--i:${i + (k ? tous[0].length : 0)}">${l}</span>`).join('')}</i>`).join(' ')}</h2><p class="av-bas">${t.bas}</p></div>
      <div class="av-choisir"><button class="av-fleche" type="button" data-d="-1" aria-label="Tête d'avant">◀</button><canvas aria-hidden="true"></canvas><button class="av-fleche" type="button" data-d="1" aria-label="Tête d'après">▶</button><p>Tu joues avec la face de <b class="av-nom" aria-live="polite"></b></p></div>
      <div class="av-gros">${vieux ? '<button class="btn enorme" type="button" data-t="suite">Continuer</button><button class="btn pale" type="button" data-t="neuf">Recommencer à zéro</button>' : '<button class="btn enorme" type="button" data-t="neuf">Commencer</button>'}<button class="btn pale" type="button" data-t="non">Refermer</button></div><p class="av-regles">${jeu.regles(auDoigt)}</p>`;
    titre.hidden = false; pouces.hidden = true; q('.av-menu').hidden = true;
    if (choisie >= Sestosol.tetes.length && Sestosol.tetes.length) choisie = 0;
    majNom(); titre.querySelector('h2').focus({ preventScroll: true });
    await Sestosol.preparer(); if (choisie >= Sestosol.tetes.length) choisie = 0; majNom();
  }
  titre.addEventListener('click', async e => {
    const f = e.target.closest('.av-fleche'); if (f) return changerTete(+f.dataset.d);
    const b = e.target.closest('[data-t]'); if (!b) return;
    if (b.dataset.t === 'non') return fermer();
    if (sonOuvert) reveiller();
    b.disabled = true; await Sestosol.preparer(); b.disabled = false;      // pas de face, pas de héros
    if (!dlg.open || titre.hidden) return;
    if (!Sestosol.tetes.length) return toast('Les faces veulent pas charger. Recharge la page, pour voir.');
    memoire.ecrire('sestoHeros', choisie); m.tete = choisie;
    const garde = b.dataset.t === 'suite' ? memoire.lire('sesto' + jeu.id, null) : null;
    titre.hidden = true; titre.innerHTML = ''; q('.av-menu').hidden = false; pouces.hidden = !auDoigt; pitonsVus = '';
    rideau.r = 0; gel = 0; arret = secousse = 0; clavier.clear(); neufs.clear();
    partie = jeu.demarrer(m, garde); toile.focus({ preventScroll: true });
  });

  // ── La pause ──
  function basculerPause(force) {
    if (!partie || !titre.hidden) return;
    const ouvre = force ?? menu.hidden;
    menu.hidden = !ouvre; clavier.clear(); doigts.clear();
    if (ouvre) { menu.querySelector('.av-regles').innerHTML = jeu.regles(auDoigt); menu.querySelector('[data-p="son"]').textContent = sonOuvert ? '🔊 Son ouvert' : '🔇 Son fermé'; menu.querySelector('button').focus({ preventScroll: true }); if (Toune.joue()) Toune.cloisonner(.25, .5, .1); }
    else { toile.focus({ preventScroll: true }); if (Toune.joue()) Toune.cloisonner(1, 1, .1); }
  }
  q('.av-menu').addEventListener('click', () => basculerPause());
  menu.addEventListener('click', e => {
    const b = e.target.closest('[data-p]')?.dataset.p;
    if (b === 'reprendre') basculerPause(false);
    if (b === 'sortir') fermer();
    if (b === 'son') { changerSon(); e.target.textContent = sonOuvert ? '🔊 Son ouvert' : '🔇 Son fermé'; if (sonOuvert) lancerToune(); }
  });

  // ── Ouvrir pis fermer ──
  let avaitToune = false, retour = null;
  const lancerToune = () => { if (!sonOuvert || !jeu) return; Toune.partition(jeu.partition ?? null); Toune.partir(jeu.niveaux ?? undefined); Toune.cloisonner(1, 1, .05); };
  // d'ou : le point d'où le jeu s'ouvre, en rond
  let sortie = null, dOu = [0, 0];
  const rond = (de, a, ms, options) => { const [X, Y] = dOu, R = Math.hypot(Math.max(X, W - X), Math.max(Y, H - Y)) + 4; return dlg.animate([de, a].map(r => ({ clipPath: `circle(${r * R}px at ${X}px ${Y}px)` })), { duration: mouvementReduit ? 1 : ms, easing: 'cubic-bezier(.45, 0, .4, 1)', ...options }); };
  function ouvrir(quoi, ou, apres) {
    if (dlg.open) return; menage(); aRanger = true;
    dOu = ou ?? [innerWidth / 2, innerHeight / 2];
    jeu = quoi; retour = apres; partie = null; avaitToune = Toune.joue(); Bruits.prechaufferFrigo();
    dlg.dataset.jeu = jeu.id; dlg.style.setProperty('--uni', jeu.uni ?? NUIT); dlg.showModal(); redim();
    if (Realite.choix === null || Realite.choix < 99) Fond.loger(dlg, jeu);      // là-dedans ça coule tout le temps, sauf pour qui a choisi la réalité à 100 %
    jeu.auTitre?.(); lancerToune(); montrerTitre(); rond(0, 1, 620, { delay: 90, fill: 'backwards' });
    avant = performance.now(); cancelAnimationFrame(boucle); boucle = requestAnimationFrame(image);
  }
  function fermer() {
    if (!dlg.open || sortie) return;
    const s = sortie = rond(1, 0, 380, { fill: 'forwards' });
    // une seule fois : l'annulation peut arriver en retard, quand un autre jeu est déjà ouvert
    s.onfinish = s.oncancel = () => { if (sortie !== s) return; sortie = null; if (dlg.open) dlg.close(); s.cancel(); };
  }
  dlg.addEventListener('cancel', e => e.preventDefault());
  // Le navigateur annonce la fermeture un peu en retard. Si un autre jeu s'est ouvert entre-temps, on touche à rien : le ménage est déjà fait.
  let aRanger = false;
  dlg.addEventListener('close', () => { if (!dlg.open) menage(); });
  function menage() {
    if (!aRanger) return; aRanger = false;
    cancelAnimationFrame(boucle); boucle = 0;
    partie?.fermer?.(); partie = null; parole = null; gel = 0; planches.clear(); morceaux.clear(); rideau.ok = null; rideau.r = rideau.t = 1;
    for (const e of [dit, menu, titre, carton]) e.hidden = true;
    for (const n of Object.keys(ambiances)) ambiance_(n, 0);
    Fond.loger(); Toune.partition(null); if (!avaitToune) Toune.arreter();
    const r = retour; retour = null; jeu = null; r?.();
  }
  addEventListener('resize', () => { if (dlg.open) redim(); });

  // ── Les bruits qui durent (vent, moteur, séchoir) : un par nom, on monte pis on baisse le piton ──
  const ambiances = {};
  function ambiance_(nom, v) {
    const a = ambiances[nom] ??= { v: 0 }; v = sonOuvert ? borner(v, 0, 1) : 0;
    if (v === a.v || v && a.v && Math.abs(v - a.v) < .015) return;
    a.v = v;
    if (a.joue) a.joue.volume(v); else if (v && !a.attend) { a.attend = true; reveiller(); Bruits.boucle(nom).then(b => { a.joue = b; b.volume(a.v); }, () => { a.attend = false; }); }
  }

  const m = {
    x, T: 64, W, H, k, tete: choisie, tenu, appuye, axe, dire, afficher, iris, planche, morceau, nomDe, borner, doux,
    get t() { return horloge; }, get parle() { return !!parole; }, get auDoigt() { return auDoigt; }, get gele() { return gel > 0; },
    figer(s) { if (!mouvementReduit) arret = Math.max(arret, s); }, secouer(v) { secousse = Math.max(secousse, v); },
    son, ambiance: ambiance_,
    sauver(v) { memoire.ecrire('sesto' + jeu.id, v); }, fermer, gelArriere(v) { gel += v; },
  };
  return { ouvrir, fermer, m, crayons, get ouverte() { return dlg.open; }, get partie() { return partie; }, get jeu() { return jeu; }, peser, clavier, sauterTitre() { titre.querySelector('.btn')?.click(); } };
})();
