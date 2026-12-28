'use strict';
// L'arcade. Chaque jeu reçoit sa zone et retourne (au besoin) une fonction de ménage appelée à
// la fermeture, pour qu'aucune minuterie ne survive. Le fond psychédélique déménage derrière le
// jeu ouvert, avec ses encres à lui ; brasser(0 à 1) le fait monter, pis la toune avec.
const unParSesto = () => SESTOS.map(s => hasard(PHOTOS.filter(p => p.sesto === s)));

// ── Les faces, imprimées en quatre encres ────────────────────
const facesEncrees = new Map();
const CLARTE_EGALE = ['#128596', '#e0267d', '#f2501e', '#d96b05'];     // aussi claires l'une que l'autre
const enAdresse = async c => URL.createObjectURL(await c.convertToBlob({ type: 'image/webp', quality: .9 }));
async function encrerFace(p, encres, taille = 260) {
  const img = new Image();
  img.src = p.src;
  await img.decode();
  return portraitEncres(img, taille, encres);
}
// Pour les rouleaux du casino : une face nette et une face filée, comme une photo qui bouge.
// Défiler vite avec des vraies photos ferait clignoter l'écran ; de même, non.
async function facesDeRouleau(p) {
  const T = 180, net = await encrerFace(p, CLARTE_EGALE, T), file = new OffscreenCanvas(T, T), x = file.getContext('2d');
  for (let k = 0; k < 10; k++) { x.globalAlpha = 1 / (k + 1); for (const d of [0, T]) x.drawImage(net, 0, k * 10 - d); }
  return Promise.all([net, file].map(enAdresse));
}
async function encrerFaces() {             // rappelée quand un sesto neuf arrive
  for (const p of [...PHOTOS]) {
    if (facesEncrees.has(p.id)) continue;
    facesEncrees.set(p.id, null);
    try { facesEncrees.set(p.id, await enAdresse(await encrerFace(p, TIRAGES[facesEncrees.size % TIRAGES.length].face))); } catch {}   // ouvert du disque dur : on garde les vraies photos
    await pause(0);
  }
}
document.addEventListener('DOMContentLoaded', () => new IntersectionObserver((e, o) => {
  if (e[0].isIntersecting) { o.disconnect(); encrerFaces(); }
}, { rootMargin: '900px' }).observe($('arcade')));
const source = p => (delique() && facesEncrees.get(p.id)) || p.src;
const visage = p => `<img src="${source(p)}" alt="${p.sesto.nom}" draggable="false">`;

// ── Mieux tu joues, plus ça brasse ───────────────────────────
let touneDuJeu = false;
const niveauxJeu = e => ({ bourdon: .45, basse: .2 + .45 * e, rythme: .25 + .5 * e, sitar: .6 * Math.max(0, e - .2), choeur: .8 * Math.max(0, e - .5) });
function brasser(v) {
  const e = Math.max(0, Math.min(1, v));
  Fond.regler({ cible: e });
  if (touneDuJeu) Toune.niveaux(niveauxJeu(e), 1.2);
}
function touneJeu() { if (sonOuvert && delique() && !Toune.joue()) { touneDuJeu = true; Toune.partir(niveauxJeu(.1)); } }
function eclabousser(el) { const r = el.getBoundingClientRect(); Fond.goutte(r.x + r.width / 2, r.y + r.height / 2); }
function flotter(el, texte) {
  const b = document.createElement('b');
  b.className = 'plus'; b.ariaHidden = 'true'; b.textContent = texte;
  el.append(b);
  setTimeout(() => b.remove(), 900);
}

// ── Dessins ──────────────────────────────────────────────────
const TRAIT = 'stroke="#1b0736" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const autour = (n, f) => 'M' + Array.from({ length: n }, (_, i) => { const [x, y] = f(i / n * 2 * Math.PI, i); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join('L') + 'Z';
const etoile = (cx, cy, R, r, n) => autour(n * 2, (a, i) => { const q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const rosace = (cx, cy, r, n, k) => autour(140, a => { const q = r * (1 + k * Math.cos(a * n)); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
// Un œil dont la pupille suit la souris (voir .regarde plus bas)
const dessinOeil = (iris = '#45b8cb') => `<svg class="regarde" viewBox="0 0 100 100" aria-hidden="true"><path d="M4 50Q50 0 96 50Q50 100 4 50Z" fill="#fff3d6" ${TRAIT}/><g class="suit"><circle cx="50" cy="50" r="22" fill="${iris}"/><circle cx="50" cy="50" r="15" fill="#f6a329"/><circle cx="50" cy="50" r="9" fill="#1b0736"/><circle cx="45" cy="45" r="3.5" fill="#fff3d6"/></g></svg>`;
function dessinPogo(etat) {
  const mort = etat === 'explose' || etat === 'feu', peau = { gele: '#8be4ee', parfait: '#e39a45', feu: '#3a160a' }[etat] || '#c9792b';
  const oeil = (x, y, r) => mort ? `<path d="M${x - 8} ${y - 8}l16 16m0-16l-16 16" fill="none" stroke="#fff3d6" stroke-width="6" stroke-linecap="round"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d6" ${TRAIT}/><circle cx="${x + 1}" cy="${y + 2}" r="${r * .42}" fill="#1b0736"/>`;
  return `<svg viewBox="-40 -40 200 270" aria-hidden="true">${{
    parfait: `<path d="${rosace(60, 72, 88, 14, .06)}" fill="none" stroke="#1b0736" stroke-width="24"/><path d="${rosace(60, 72, 88, 14, .06)}" fill="none" stroke="#ffd447" stroke-width="13"/>`,
    explose: `<path d="${etoile(60, 76, 98, 62, 12)}" fill="#ffd447" ${TRAIT}/><path d="${etoile(60, 76, 76, 50, 12)}" fill="#f2501e"/>`,
    feu: `<path d="M-6 150C-36 84 2 70-8 8 22 24 26-10 58-36 74-8 92 22 124 0 114 60 156 86 124 150Z" fill="#f2501e" ${TRAIT}/><path d="M14 150C-4 104 24 84 20 44 44 54 48 24 60 10 74 34 80 52 100 44 98 88 124 106 106 150Z" fill="#ffd447"/>`,
  }[etat] || ''}
    <rect x="51" y="140" width="18" height="72" rx="8" fill="#e3c18c" ${TRAIT}/><rect x="22" y="6" width="76" height="146" rx="38" fill="${peau}" ${TRAIT}/>
    <path d="M36 44q-4 26 0 62" fill="none" stroke="${mort ? '#6b2c12' : etat === 'gele' ? '#fff3d6' : '#f0bd7d'}" stroke-width="7" stroke-linecap="round"/>
    ${oeil(47, 66, 13)}${oeil(76, 63, 15)}<path d="${mort ? 'M46 108q14-14 30 0' : etat === 'gele' ? 'M46 102l7-6 7 6 7-6 7 6' : 'M44 96q16 18 33-1'}" fill="none" stroke="${mort ? '#fff3d6' : '#1b0736'}" stroke-width="6" stroke-linecap="round"/>
    ${etat === 'parfait' ? '<path d="M36 32Q60 8 84 32Q60 54 36 32Z" fill="#fff3d6" stroke="#1b0736" stroke-width="5"/><circle cx="60" cy="32" r="10" fill="#45b8cb"/><circle cx="60" cy="32" r="5" fill="#1b0736"/>' : ''}
    ${etat === 'gele' ? `<path d="M4 18 26-6H100L118 20V142L98 164H20L2 140Z" fill="#45b8cb" fill-opacity=".42" ${TRAIT}/><path d="M16 34V84M16 98v12" stroke="#fff3d6" stroke-width="6" stroke-linecap="round"/>` : ''}</svg>`;
}
const DOS_CARTE = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#4a0f6b"/>${[62, 52, 43, 34, 25, 16].map((r, i) => `<path d="${rosace(50, 50, r, 8, .05)}" fill="${['#e0267d', '#f2501e', '#f6a329', '#ffd447', '#45b8cb', '#1b0736'][i]}"/>`).join('')}<text x="50" y="59" font-size="22" text-anchor="middle">🌭</text></svg>`;
const DESSIN_MICRO = `<svg class="regarde" viewBox="0 0 170 120" aria-hidden="true"><rect x="5" y="8" width="160" height="96" rx="16" fill="#45b8cb" ${TRAIT}/><path d="M24 104v10M146 104v10" ${TRAIT}/><rect x="18" y="21" width="98" height="70" rx="12" fill="#1b0736"/>
  <circle cx="48" cy="60" r="14" fill="#fff3d6"/><circle cx="86" cy="60" r="14" fill="#fff3d6"/><g class="suit petit"><circle cx="48" cy="60" r="6" fill="#1b0736"/><circle cx="86" cy="60" r="6" fill="#1b0736"/></g>
  <path d="M44 34Q67 16 90 34Q67 52 44 34Z" fill="#fff3d6"/><g class="suit petit"><circle cx="67" cy="34" r="8" fill="#e0267d"/><circle cx="67" cy="34" r="4" fill="#1b0736"/></g><path d="M52 80q15 8 30 0" fill="none" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/>
  <rect x="125" y="24" width="30" height="16" rx="3" fill="#1b0736"/><circle cx="133" cy="54" r="5" fill="#ffd447"/><circle cx="148" cy="54" r="5" fill="#e0267d"/><circle cx="133" cy="70" r="5" fill="#f2501e"/><circle cx="148" cy="70" r="5" fill="#ffd447"/></svg>`;
const pied = (texte, bouton) => `<div class="pied forme"><p class="etat" aria-live="polite">${texte}</p><button class="btn" type="button">${bouton}</button></div>`;

const JEUX = [
  { nom: 'Pogne le sesto', icone: '👁️', b: '#c93c32', encres: ['#4a0f6b', '#e0267d', '#f2501e', '#f6a329', '#f2501e', '#e0267d'], pub: 'Ils sont dans les yeux du mur',
    regle: 'Neuf yeux. Pique ceux qui cachent un sesto, pas ceux qui cachent un pogo. 25 secondes. Cinq de suite, ça compte double.',
    jouer(z) {
      z.innerHTML = `<div class="yeux">${'<button type="button" class="paupiere forme ronde regarde" aria-label="Œil fermé"><span class="globe"><span class="iris suit"></span></span></button>'.repeat(9)}</div>${pied('Le mur dort. Profites-en.', 'Réveiller le mur')}`;
      const yeux = [...z.querySelectorAll('.paupiere')], etat = z.querySelector('.etat'), go = z.querySelector('.btn');
      let points = 0, serie = 0, fin = 0, minuterie, ouvert, dernier;
      const fermer = () => { ouvert?.classList.remove('la'); ouvert?.setAttribute('aria-label', 'Œil fermé'); ouvert = null; };
      const tour = () => {
        if (ouvert?.dataset.quoi === 'sesto') { serie = 0; brasser(.1); }       // celui-là s'est sauvé
        fermer();
        const reste = Math.ceil((fin - Date.now()) / 1000);
        if (reste <= 0) {
          etat.textContent = `${points} points. ${points >= 15 ? 'Des vraies mains de sesto! Le mur voit plus rien.' : points > 6 ? 'Correct, pour un sesto.' : 'As-tu joué avec tes coudes ?'}`;
          son(points >= 15 ? 'Victoire' : 'Trombone triste');
          if (points >= 15) { trophee('pogne'); brasser(1); }
          piasses(Math.max(0, points));
          go.hidden = false;
          return;
        }
        etat.textContent = `${points} points, ${reste} s${serie > 1 ? `, ${serie} de suite` : ''}`;
        const o = ouvert = dernier = hasard(yeux.filter(x => x !== dernier)), piege = Math.random() < .2;
        o.dataset.quoi = piege ? 'pogo' : 'sesto';
        o.setAttribute('aria-label', piege ? 'Œil ouvert : un pogo' : 'Œil ouvert : un sesto');
        o.querySelector('.iris').innerHTML = piege ? '<span>🌭</span>' : visage(hasard(PHOTOS));
        o.classList.add('la');
        minuterie = setTimeout(tour, 560 + reste * 18);
      };
      const piquer = o => {
        if (o !== ouvert) return;
        const piege = o.dataset.quoi === 'pogo', gain = piege ? -2 : serie >= 5 ? 2 : 1;
        points += gain; serie = piege ? 0 : serie + 1;
        brasser(piege ? 0 : serie / 9);
        son(piege ? 'Prout' : 'Boing');
        flotter(o, piege ? 'Ark, −2' : gain > 1 ? `Double ! +${gain}` : 'Ayoye ! +1');
        o.dataset.quoi = '';
        fermer();
      };
      yeux.forEach(o => { o.addEventListener('pointerdown', () => piquer(o)); o.addEventListener('click', e => { if (!e.detail) piquer(o); }); });
      go.onclick = () => { points = serie = 0; fin = Date.now() + 25000; go.hidden = true; brasser(.1); tour(); };
      return () => clearTimeout(minuterie);
    } },

  { nom: 'Dégèle le pogo', icone: '🌭', b: '#d17f12', encres: ['#0d7282', '#45b8cb', '#fff3d6', '#ffd447', '#f6a329', '#f2501e'], spirale: 1, pub: 'Un jeu de précision et de tristesse',
    regle: "Arrête le micro-ondes à 8 secondes pile. Le cadran lâche après 3, pis le temps ramollit.",
    jouer(z) {
      z.innerHTML = `<div class="micro"><div class="hublot"><span>${dessinPogo('gele')}</span></div><div class="cadran"><b>0,0</b><i></i><i></i><i></i><i></i></div></div>${pied('Y est gelé au milieu. Comme d\'habitude.', 'Partir le micro-ondes')}`;
      const m = z.querySelector('.micro'), cadran = z.querySelector('.cadran b'), pogo = z.querySelector('.hublot span'), etat = z.querySelector('.etat'), b = z.querySelector('.btn');
      let debut = 0, minuterie, tic = 0;
      Fond.regler({ centre: z.querySelector('.hublot') });
      const arreter = () => {
        const s = (Date.now() - debut) / 1000, ecart = s - 8;
        clearInterval(minuterie); debut = 0;
        m.classList.remove('on');
        b.textContent = 'Un autre pogo';
        cadran.textContent = s.toFixed(1).replace('.', ',');
        cadran.style.rotate = '';
        son('Micro-ondes'); eclabousser(m);
        const montrer = (e, texte) => { pogo.innerHTML = dessinPogo(e); etat.textContent = texte; };
        if (s >= 14) { montrer('feu', 'Le pogo est en feu. Le micro-ondes aussi. Toi, ça va ?'); return trophee('feu'); }
        if (Math.abs(ecart) <= .3) { montrer('parfait', 'PARFAIT. Le pogo le plus dégelé de la boîte! Il voit tout, astheure. 25 piasses.'); brasser(1); piasses(25); pluieEmoji('🌭'); return trophee('chef'); }
        brasser(.1);
        montrer(ecart < 0 ? 'gele' : 'explose', ecart < -4 ? "C'est un glaçon avec un bâton." : ecart < 0 ? 'Brûlant dehors, gelé en dedans. Un classique.' : ecart < 3 ? 'La saucisse est sortie toute seule.' : 'On peut réparer une galerie avec ça.');
      };
      b.onclick = () => {
        if (debut) return arreter();
        debut = Date.now(); tic = 0;
        pogo.innerHTML = dessinPogo('cru'); etat.textContent = 'Ça tourne...'; b.textContent = 'ARRÊTE !';
        m.classList.add('on');
        minuterie = setInterval(() => {
          const s = (Date.now() - debut) / 1000;
          if (s < 3) cadran.textContent = s.toFixed(1).replace('.', ',');
          else if (tic++ % 4 === 0) { cadran.textContent = hasard(['8:88', 'HIER', 'ALLO', 'MOU', 'JEUDI', 'BIP', '∞', 'MAUVE', 'TANTÔT']); cadran.style.rotate = Math.random() * 24 - 12 + 'deg'; }
          brasser(.1 + s / 11);
          if (s >= 14) arreter();
        }, 100);
      };
      return () => clearInterval(minuterie);
    } },

  { nom: 'Casino du sesto', icone: '🎰', b: '#7a2f9b', encres: ['#1b0736', '#e0267d', '#ffd447', '#f2501e', '#ffd447', '#e0267d'], pub: 'La maison gagne. La maison, c\'est un bungalow.', regle: 'Cinq piasses sesto le tour. Deux pareils : 5. Trois pareils : 50.',
    jouer(z) {
      const faces = melanger(unParSesto()).slice(0, 5), vite = new Map();
      z.innerHTML = `<div class="machine"><div class="rouleaux forme">${faces.slice(0, 3).map(p => `<div class="rouleau"><div>${visage(p)}</div></div>`).join('')}</div><button class="manche" type="button" tabindex="-1" aria-hidden="true"><i></i></button></div>${pied('', 'Tirer la manche')}`;
      const bandes = [...z.querySelectorAll('.rouleau div')], etat = z.querySelector('.etat'), b = z.querySelector('.pied .btn'), manche = z.querySelector('.manche');
      let avant = faces.slice(0, 3), anims = [], vivant = true;
      Promise.all(faces.map(async p => vite.set(p, await facesDeRouleau(p)))).catch(() => {});
      const caisse = t => { etat.textContent = `${t} Il te reste ${argentSesto} piasses.`; };
      caisse('Bonne chance, ça prend juste ça.');
      b.onclick = manche.onclick = async () => {
        if (b.disabled) return;
        if (!payer(5)) return caisse('La banque a eu pitié.');
        b.disabled = true;
        const tirage = bandes.map(() => hasard(faces));
        etat.textContent = 'Ça roule...';
        brasser(.6);
        manche.firstChild.animate([{ rotate: '0deg' }, { rotate: '72deg', offset: .4 }, { rotate: '0deg' }], { duration: 700, easing: 'ease-in-out' });
        // une longue bande de faces qui glisse, pis qui s'arrête sur la bonne
        anims = bandes.map((bande, i) => {
          const pret = vite.size === faces.length, n = pret ? 14 + i * 7 : 4 + i;      // les vraies photos, elles, roulent lentement
          bande.innerHTML = visage(avant[i]) + Array.from({ length: n - 2 }, (_, k) => { const p = hasard(faces); return `<img src="${pret ? vite.get(p)[k < n - 5 ? 1 : 0] : source(p)}" alt="">`; }).join('') + visage(tirage[i]);
          const a = bande.animate([{ transform: 'none' }, { transform: `translateY(-${(n - 1) / n * 100}%)` }], { duration: mouvementReduit ? 1 : 1500 + i * 650, easing: 'cubic-bezier(.2, .5, .2, 1)', fill: 'forwards' });
          a.finished.then(() => { if (vivant) { son('Boing'); eclabousser(bande.parentElement); } }, () => {});
          return a;
        });
        try { await Promise.all(anims.map(a => a.finished)); } catch { return; }   // fenêtre fermée pendant que ça roulait
        bandes.forEach((bande, i) => { bande.innerHTML = visage(tirage[i]); anims[i].cancel(); });
        avant = tirage; b.disabled = false;
        const uniques = new Set(tirage).size;
        if (uniques === 1) { piasses(50); caisse(`TROIS ${tirage[0].sesto.nom} ! C'est trop de ${tirage[0].sesto.nom}.`); brasser(1); son('Victoire'); pluieEmoji('💵', '🪙'); trophee('jackpot'); }
        else if (uniques === 2) { piasses(5); caisse('Deux pareils. Tu te rembourses, champion.'); brasser(.45); son('Klaxon'); }
        else { caisse('Rien. Comme prévu.'); brasser(.1); son('Prout'); }
      };
      return () => { vivant = false; anims.forEach(a => a.cancel()); vite.forEach(paire => paire.forEach(u => URL.revokeObjectURL(u))); };
    } },

  { nom: 'Sesto volant', icone: '🪽', b: '#1f7f93', encres: ['#45b8cb', '#0d7282', '#45b8cb', '#fff3d6', '#ff8fb0', '#fff3d6'], pub: 'Transport Canada est pas au courant', regle: 'Clique, tape ou pèse sur espace pour voler entre les pogos. Tous les cinq pogos, tu changes de ciel.',
    jouer(z) {
      z.innerHTML = '<canvas class="flappy forme" tabindex="0" role="application" aria-label="Sesto volant. Clique ou pèse sur espace pour voler."></canvas>';
      const CIELS = [['#8be4ee', '#45b8cb', '#fff3d6', '#ffd447', '#0d7282', '#f6a329'], ['#f6a329', '#f2501e', '#ffd447', '#e0267d', '#4a0f6b', '#e0267d'], ['#ff8fb0', '#e0267d', '#fff3d6', '#f6a329', '#0d7282', '#45b8cb'], ['#0d7282', '#4a0f6b', '#45b8cb', '#e0267d', '#ffd447', '#f2501e']];
      const N = '#1b0736', c = z.firstChild, x = c.getContext('2d'), tete = new Image();
      let k = 0, p, y, v, murs, points, etat = 'pret', avant = 0, boucle, mortA = 0, message = '', t = 0, queue = [], aile = 0, ciel = 0, ancien = 0, bulle = 1;
      const neuf = () => { p = hasard(PHOTOS); tete.src = source(p); y = 230; v = 0; murs = [{ x: 480, t: 170 }, { x: 710, t: 230 }]; points = 0; queue = []; ciel = 0; bulle = 1; brasser(.1); };
      neuf();
      const flap = () => {
        if (etat === 'mort') { if (performance.now() - mortA < 500) return; neuf(); etat = 'pret'; return; }
        etat = 'vol'; v = -330; aile = 1; son('Boing');
      };
      const rond = (cx, cy, r, couleur) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = couleur; x.fill(); };
      const oeil = (cx, cy, r) => { const dx = 100 - cx, dy = y - cy, n = Math.hypot(dx, dy) || 1; rond(cx, cy, r + 3, N); rond(cx, cy, r, '#fff3d6'); rond(cx + dx / n * r * .4, cy + dy / n * r * .4, r * .45, N); };
      // Le ciel : des anneaux mous qui sortent du soleil, pis deux rangées de collines
      const peindre = e => {
        const ph = t * .15, f = ph % 1, b = Math.floor(ph);
        for (let i = 9; i >= 0; i--) {
          const r = (i + f) * 56 + 30;
          x.beginPath();
          for (let q = 0; q < 64; q++) { const a = q / 64 * 2 * Math.PI, s = r * (1 + .05 * Math.sin(a * 5 + t * .4 + i) + .03 * Math.sin(a * 3 - t * .3)); x.lineTo(290 + s * Math.cos(a), 130 + s * Math.sin(a)); }
          x.fillStyle = e[(((i - b) % 4) + 4) % 4]; x.fill();
        }
        for (const [h, amp, fr, vi, teinte] of [[128, 28, .013, 12, e[4]], [84, 20, .019, 30, e[5]]]) {
          x.beginPath(); x.moveTo(0, 500);
          for (let q = 0; q <= 400; q += 8) x.lineTo(q, 500 - h - amp * Math.sin((q + t * vi) * fr) - amp * .35 * Math.sin((q + t * vi) * fr * 2.7));
          x.lineTo(400, 500); x.closePath(); x.fillStyle = teinte; x.fill(); x.lineWidth = 4; x.strokeStyle = N; x.stroke();
        }
      };
      const pogo = (mx, haut, bas, face) => {
        x.beginPath(); x.roundRect(mx, haut, 58, bas - haut, 28); x.fillStyle = '#c9792b'; x.fill(); x.lineWidth = 5; x.strokeStyle = N; x.stroke();
        // de la moutarde, pis une face du bord du trou
        const a = face > 0 ? haut + 66 : haut + 20, b = face > 0 ? bas - 20 : bas - 66;
        for (const [l, teinte] of [[13, N], [7, '#ffd447']]) { x.beginPath(); for (let q = a; q < b; q += 5) x.lineTo(mx + 29 + 10 * Math.sin(q * .15), q); x.lineWidth = l; x.lineCap = 'round'; x.strokeStyle = teinte; x.stroke(); }
        const oy = face > 0 ? haut + 32 : bas - 32;
        oeil(mx + 18, oy, 9); oeil(mx + 39, oy - 2, 11);
      };
      const texte = (s, ty, taille) => { x.font = `${taille}px "Titan One", sans-serif`; x.textAlign = 'center'; x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = N; x.strokeText(s, 200, ty, 380); x.fillStyle = '#ffd447'; x.fillText(s, 200, ty, 380); };
      const tic = maintenant => {
        const dt = Math.min(.034, (maintenant - avant) / 1000); avant = maintenant;
        if (!mouvementReduit) t += dt * (1 + points * .04);
        aile = Math.max(0, aile - dt * 3.5); bulle = Math.min(1, bulle + dt / 1.5);
        if (etat === 'pret') y = 230 + 8 * Math.sin(t * 2.4);
        if (etat === 'vol') {
          v += 980 * dt; y += v * dt;
          queue.forEach(q => { q.x -= 150 * dt; }); queue.unshift({ x: 100, y }); while (queue.at(-1).x < -20) queue.pop();
          for (const m of murs) {
            const d = m.x; m.x -= 150 * dt;
            if (d + 58 >= 78 && m.x + 58 < 78) {
              points++; son('Micro-ondes'); brasser(points / 12); eclabousser(c);
              if (points === 5) trophee('vol');
              if (points % 5 === 0) { ancien = ciel; ciel = (ciel + 1) % CIELS.length; bulle = 0; }
            }
            if (m.x < -60) { m.x += 460; m.t = 90 + Math.random() * 230; }
          }
          if (y > 478 || y < 0 || murs.some(m => m.x < 122 && m.x + 58 > 78 && (y - 20 < m.t || y + 20 > m.t + 165))) {
            etat = 'mort'; mortA = maintenant; son('Trombone triste'); piasses(points * 2); brasser(0);
            message = hasard(['Atterrissage sesto', "T'as frappé la bouffe", 'Permis révoqué', 'Il a eu peur']);
          }
        }
        const net = Math.min(3, Math.max(.5, c.getBoundingClientRect().width * (devicePixelRatio || 1) / 400));
        if (net !== k) { k = net; c.width = Math.round(400 * k); c.height = Math.round(500 * k); }
        x.setTransform(k, 0, 0, k, 0, 0);
        x.save();
        // plus t'avances, plus l'horizon est chaud
        const penche = mouvementReduit ? 0 : .045 * Math.sin(t * .4) * Math.min(1, points / 6), g = 1 + Math.abs(penche) * 1.25;
        x.translate(200, 250); x.rotate(penche); x.scale(g, g); x.translate(-200, -250);
        peindre(CIELS[bulle < 1 ? ancien : ciel]);
        if (bulle < 1) {
          const r = bulle * bulle * 640;
          rond(100, y, r + 14, N); rond(100, y, r + 9, '#ffd447');
          x.save(); x.beginPath(); x.arc(100, y, r, 0, 7); x.clip(); peindre(CIELS[ciel]); x.restore();
        }
        rond(290, 130, 43, N); rond(290, 130, 38, '#ffd447'); oeil(290, 130, 21);
        x.fillStyle = N; x.fillRect(-60, 486, 520, 60);
        // la traînée : tout ce que le sesto a mangé cette semaine
        if (queue.length > 1) ['#e0267d', '#f2501e', '#f6a329', '#ffd447', '#45b8cb', '#4a0f6b'].forEach((teinte, i) => {
          x.beginPath();
          for (const q of queue) x.lineTo(q.x, q.y + (i - 2.5) * 7 + 4 * Math.sin(q.x * .05 + t * 5));
          x.lineWidth = 7.6; x.lineCap = 'butt'; x.lineJoin = 'round'; x.strokeStyle = teinte; x.stroke();
        });
        murs.forEach(m => { pogo(m.x, -40, m.t, -1); pogo(m.x, m.t + 165, 560, 1); });
        x.save(); x.translate(100, y); x.rotate(etat === 'pret' ? 0 : Math.max(-.5, Math.min(1.3, v / 500)));
        x.save(); x.translate(-18, 2); x.rotate(.7 - aile * 1.5);
        x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-34, -30, -44, 2); x.quadraticCurveTo(-34, 0, -32, 10); x.quadraticCurveTo(-22, 6, -18, 15); x.quadraticCurveTo(-8, 12, 0, 0);
        x.fillStyle = '#fff3d6'; x.fill(); x.lineWidth = 4; x.strokeStyle = N; x.stroke(); x.restore();
        rond(0, 0, 32, N); rond(0, 0, 28.5, '#ffd447'); rond(0, 0, 25, '#fff3d6');
        x.beginPath(); x.arc(0, 0, 25, 0, 7); x.clip();
        if (tete.complete && tete.naturalWidth) { const w = tete.naturalWidth, s = Math.min(w, tete.naturalHeight); x.drawImage(tete, (w - s) / 2, (tete.naturalHeight - s) * .25, s, s, -25, -25, 50, 50); }
        x.restore(); x.restore();
        texte(points, 62, 46);
        if (etat === 'pret') { texte(p.sesto.nom, 345, 32); texte('Clique pour décoller', 384, 24); }
        if (etat === 'mort') { texte(message, 240, 32); texte('Clique pour recommencer', 284, 22); }
        boucle = requestAnimationFrame(tic);
      };
      const touche = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) flap(); } };
      c.addEventListener('pointerdown', flap);
      c.addEventListener('keydown', touche);
      setTimeout(() => c.focus({ preventScroll: true }), 50);
      boucle = requestAnimationFrame(m => { avant = m; tic(m); });
      return () => cancelAnimationFrame(boucle);
    } },

  { nom: 'Course de sestos', icone: '🏁', b: '#3b8a3a', encres: ['#0d7282', '#45b8cb', '#ffd447', '#f6a329', '#ffd447', '#45b8cb'], pub: 'Aucun athlète impliqué', regle: 'Clique sur un sesto pour parier 5 piasses. Le gagnant en rapporte 20. La piste est pas droite, eux autres non plus.',
    jouer(z) {
      const BANDES = [['#e0267d', '#f2501e', '#ffd447'], ['#0d7282', '#45b8cb', '#fff3d6'], ['#f2501e', '#f6a329', '#ffd447'], ['#e0267d', '#ff8fb0', '#fff3d6']];
      const vague = (q, i) => Math.sin(q * 9.5 + i * 1.9) * 10, chemin = i => 'M' + Array.from({ length: 61 }, (_, n) => `${(n / 60 * 1000).toFixed(0)} ${(39 + vague(n / 60, i)).toFixed(1)}`).join('L');
      const svg = (classe, interieur) => `<svg class="${classe}" viewBox="0 0 1000 78" preserveAspectRatio="none" aria-hidden="true">${interieur}</svg>`;
      let minuterie;
      const installer = message => {
        const coureurs = melanger(unParSesto()).slice(0, 4).map(p => ({ p, x: 0, dodo: 0 }));
        z.innerHTML = `<div class="pistes forme">${coureurs.map((c, i) => `<div class="piste">${svg('sol', `<path d="${chemin(i)}"/>`)}${svg('trace', BANDES[i].map((t, n) => `<path d="${chemin(i)}" transform="translate(0 ${(n - 1) * 13})" stroke="${t}"/>`).join(''))}<span>${c.p.sesto.nom}</span><button type="button">${visage(c.p)}</button></div>`).join('')}</div><p class="etat forme" aria-live="polite"></p>`;
        const etat = z.querySelector('.etat'), pistes = [...z.querySelectorAll('.piste')], boutons = pistes.map(p => p.querySelector('button'));
        const placer = i => { pistes[i].style.setProperty('--p', Math.min(coureurs[i].x, 82) + '%'); pistes[i].style.setProperty('--y', vague(Math.min(coureurs[i].x, 82) / 100 + .045, i).toFixed(1) + 'px'); };
        coureurs.forEach((_, i) => placer(i));
        etat.textContent = message;
        brasser(.1);
        boutons.forEach((b, choix) => { b.onclick = () => {
          if (!payer(5)) { etat.textContent = "T'étais cassé. Réessaie avec ton allocation."; return; }
          boutons.forEach(o => { o.disabled = true; });
          b.classList.add('choix');
          son('Klaxon');
          minuterie = setInterval(() => {
            coureurs.forEach((c, i) => {
              if (c.dodo-- > 0) return;
              c.x = Math.max(0, c.x + Math.random() * 3.6);
              if (Math.random() < .02) {
                const [quoi, recul, dodo] = hasard([['fait une sieste', 0, 8], ['est parti du mauvais bord', 14, 0], ['cherche ses lunettes', 0, 6], ['jase avec un spectateur', 0, 7], ['a vu un pogo par terre', 7, 3],
                  ['a fusionné avec la clôture', 0, 9], ['a pris un raccourci par mardi', -9, 0], ['a vu sa vie défiler, y\'en manquait des bouts', 0, 6]]);
                etat.textContent = `${c.p.sesto.nom} ${quoi}!`;
                c.x = Math.max(0, c.x - recul); c.dodo = dodo;
              }
              placer(i);
            });
            const tete = coureurs.reduce((a, c) => c.x > a.x ? c : a);
            brasser(tete.x / 90);
            if (tete.x < 82) return;
            clearInterval(minuterie);
            const gagne = coureurs.indexOf(tete) === choix;
            if (gagne) { piasses(20); trophee('course'); pluieEmoji('🏁', '🏆'); }
            brasser(gagne ? 1 : .1);
            eclabousser(boutons[coureurs.indexOf(tete)]);
            son(gagne ? 'Victoire' : 'Trombone triste');
            etat.textContent = `${tete.p.sesto.nom} gagne, sans savoir que c'était une course. ${gagne ? '20 piasses pour toi!' : 'Toi, tu perds.'}`;
            const encore = document.createElement('button');
            encore.className = 'btn forme'; encore.type = 'button'; encore.textContent = 'Une autre course';
            encore.onclick = () => installer('Choisis ton champion.');
            z.append(encore);
          }, 130);
        }; });
      };
      installer('Choisis ton champion.');
      return () => clearInterval(minuterie);
    } },

  { nom: 'Mémoire de sesto', icone: '🧠', b: '#c2487e', encres: ['#4a0f6b', '#e0267d', '#ff8fb0', '#fff3d6', '#ff8fb0', '#e0267d'], pub: 'Déjà joué ? Tu t\'en rappelles pas', regle: 'Trouve les paires. Si tu te trompes trop, les cartes se tannent et changent de place.',
    jouer(z) {
      const paquet = melanger(melanger(unParSesto()).slice(0, 6).flatMap(p => [p, p])), ok = new Set();
      z.innerHTML = `<div class="cartes forme">${paquet.map((_, i) => `<button type="button" aria-label="Carte ${i + 1}"><span class="dos">${DOS_CARTE}</span><span class="face"></span></button>`).join('')}</div><p class="etat forme" aria-live="polite">Concentre-toi. Pour une fois.</p>`;
      const cartes = [...z.querySelectorAll('.cartes button')], etat = z.querySelector('.etat');
      let ouvertes = [], erreurs = 0, minuterie, menageFace;
      cartes.forEach((b, i) => { b.onclick = () => {
        if (ouvertes.length === 2 || ouvertes.includes(i) || ok.has(i)) return;
        b.querySelector('.face').innerHTML = visage(paquet[i]);
        b.classList.add('vue'); b.setAttribute('aria-label', paquet[i].sesto.nom);
        ouvertes.push(i);
        if (ouvertes.length < 2) return;
        const [a, c] = ouvertes;
        if (paquet[a] === paquet[c]) {
          ok.add(a).add(c); ouvertes = []; son('Boing');
          [a, c].forEach(n => { cartes[n].classList.add('paire'); eclabousser(cartes[n]); });
          brasser(ok.size / 12);
          etat.textContent = `Deux ${paquet[a].sesto.nom}. C'est un de trop.`;
          if (ok.size === 12) { etat.textContent = `Fini, avec ${erreurs} erreurs. 15 piasses, si tu te rappelles pourquoi.`; piasses(15); trophee('memoire'); confettis(); }
          return;
        }
        erreurs++; son('Prout');
        minuterie = setTimeout(() => {
          [a, c].forEach(n => { cartes[n].classList.remove('vue'); cartes[n].setAttribute('aria-label', `Carte ${n + 1}`); });
          menageFace = setTimeout(() => {
            [a, c].forEach(n => { cartes[n].querySelector('.face').innerHTML = ''; });
            ouvertes = [];
            const libres = melanger(paquet.map((_, n) => n).filter(n => !ok.has(n)));
            if (erreurs % 4 === 0 && libres.length > 2) {
              const [m, n] = libres, A = cartes[m], B = cartes[n], ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect(), loupe = ra.width / A.offsetWidth || 1, dx = (rb.x - ra.x) / loupe, dy = (rb.y - ra.y) / loupe;
              [paquet[m], paquet[n]] = [paquet[n], paquet[m]];
              if (!mouvementReduit) [[A, 1], [B, -1]].forEach(([el, s]) => el.animate([{ transform: `translate(${dx * s}px, ${dy * s}px) rotate(${s * 180}deg)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }], { duration: 750, easing: 'ease-in-out' }));
              etat.textContent = "Deux cartes sont tannées, y'ont changé de place. T'as-tu suivi ?";
            } else etat.textContent = hasard(['Non.', 'Presque. Mais non.', 'Tu viens juste de la voir!', "C'était l'autre."]);
          }, 260);
        }, 800);
      }; });
      return () => { clearTimeout(minuterie); clearTimeout(menageFace); };
    } },

  { nom: 'Es-tu un sesto\u00a0?', icone: '🤖', b: '#40607a', encres: ['#1b0736', '#0d7282', '#45b8cb', '#fff3d6', '#45b8cb', '#0d7282'], pub: 'Test de sécurité obligatoire (non)', regle: 'Prouve que tu es humain. Ou au moins un sesto.',
    jouer(z) {
      const faces = () => melanger(PHOTOS).slice(0, 9).map(visage), emojis = l => melanger(l.flatMap(e => [e, e, e])), teintes = ['#e0267d', '#f2501e', '#f6a329', '#ffd447', '#45b8cb', '#0d7282', '#4a0f6b', '#ff8fb0', '#fff3d6'];
      const etapes = [
        ['Sélectionne toutes les cases avec un sesto.', faces, n => n === 9 ? 'Correct. Tout le monde ici en est un.' : `${n} sur 9. T'en as oublié, y'en a partout.`],
        ["Sélectionne quelqu'un qui sait ce qu'il fait.", faces, n => n ? 'Non. Bel optimisme.' : 'Exact. Y\'en a pas.'],
        ['Sélectionne les cases qui te regardent.', () => melanger(teintes).map(dessinOeil), n => n === 9 ? 'Exact. Y vont te suivre jusque chez vous.' : `Y'en a ${9 - n} que t'as pas vus. Eux autres, y t'ont vu.`],
        ['Sélectionne les pogos dégelés.', () => emojis(['🌭', '🧊', '🥴']), () => 'Ils étaient tous gelés au milieu.'],
        ['Sélectionne la couleur qui sent le dimanche.', () => melanger(teintes).map((t, i) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${rosace(50, 50, 36, 3 + i % 6, .14)}" fill="${t}" ${TRAIT}/></svg>`), n => n ? "C'était celle d'à côté. Elle vient de partir." : 'Bonne réponse. Le dimanche sent rien.'],
        ['Sélectionne le bruit.', () => emojis(['🧦', '🚪', '🥔']), () => "C'était la porte. Ou jeudi."],
      ];
      const etape = n => {
        brasser(n / etapes.length);
        if (n === etapes.length) {
          z.innerHTML = pied('Verdict : tu n\'es pas un robot. Un robot aurait réussi.', 'Contester la décision');
          z.querySelector('.btn').onclick = () => etape(0);
          son('Trombone triste');
          return trophee('captcha');
        }
        const [q, cases, verdict] = etapes[n];
        z.innerHTML = `<p class="etat question forme">${q}</p><div class="captcha forme">${cases().map(c => `<button type="button" aria-pressed="false">${c}</button>`).join('')}</div>${pied('', 'Vérifier')}`;
        z.querySelectorAll('.captcha button').forEach((b, i) => { if (!b.querySelector('img')) b.setAttribute('aria-label', `Case ${i + 1}`); b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
        const v = z.querySelector('.pied .btn');
        v.onclick = () => {
          z.querySelector('.pied .etat').textContent = verdict(z.querySelectorAll('.captcha [aria-pressed="true"]').length);
          v.textContent = 'Continuer';
          v.onclick = () => etape(n + 1);
        };
      };
      etape(0);
    } },

  { nom: 'Peinture qui sèche', icone: '🎨', b: '#8a5a2b', encres: ['#ffd447', '#f6a329', '#f2501e', '#e0267d', '#45b8cb', '#0d7282'], pub: 'Élu jeu le plus long de 20 secondes', regle: 'La peinture, c\'est tout ce qui bouge en arrière. Attends 20 secondes qu\'elle sèche. Bouge pas. Touche à rien.',
    jouer(z) {
      z.innerHTML = '<div class="mur forme" aria-live="polite"></div>';
      const mur = z.firstChild, fraiches = this.encres, BEIGE = '#d8c6a4', aPlat = !Fond.pret || !delique();
      const melange = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
      // en séchant, tout ralentit pis tout vire au beige
      const secher = k => {
        Fond.regler({ vitesse: 1 - k }); Fond.encrer(fraiches.map(h => melange(h, BEIGE, k ** 1.6))); brasser((1 - k) * .75);
        if (aPlat) mur.style.cssText = `background:${melange('#f6a329', BEIGE, k)};color:#1b0736`;
      };
      let debut = Date.now() + 2000, fini = false, essais = 0, dort = false;
      const tic = () => {
        const s = (Date.now() - debut) / 1000;
        secher(Math.max(0, Math.min(1, s / 20)));
        if (s < 0) { if (!essais) mur.textContent = 'Première couche. Lâche ta souris...'; return; }
        mur.textContent = s > 20 ? 'Sec. Tout est beige. T\'as éteint l\'univers. 10 piasses.' : s > 15 ? 'Presque... L\'univers épaissit.' : s > 10 ? 'Méchante bulle à gauche.' : s > 5 ? "T'as-tu vu ça ? Moi non plus." : 'Ça sèche.';
        if (s > 10 && !dort) { dort = true; son('Ronflement'); }
        if (s > 20) { fini = true; clearInterval(minuterie); piasses(10); trophee('peinture'); }
      };
      const minuterie = setInterval(tic, 250);
      const bouge = e => {
        if (fini || Date.now() < debut || (e.type === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 3)) return;
        essais++; dort = false; debut = Date.now() + 2000; son('Prout');
        if (e.type === 'pointermove') Fond.goutte(e.clientX, e.clientY);
        mur.textContent = "T'as bougé, y'a une trace de doigt. On recommence la couche.";
      };
      const sortes = ['pointermove', 'pointerdown', 'keydown'];
      sortes.forEach(s => document.addEventListener(s, bouge));
      tic();
      return () => { clearInterval(minuterie); sortes.forEach(s => document.removeEventListener(s, bouge)); };
    } },

  { nom: 'Roche, papier, micro-ondes', icone: '📡', b: '#2b4a9b', encres: ['#4a0f6b', '#1b0736', '#0d7282', '#45b8cb', '#0d7282', '#e0267d'], pub: 'Le règlement change selon l\'humeur', regle: 'Affronte le micro-ondes. Il triche, mais avec classe. Plus tu perds, plus t\'as de choix.',
    jouer(z) {
      const CHOIX = [['🪨', 'Roche'], ['📄', 'Papier'], ['✂️', 'Ciseaux'], ['📡', 'Micro-ondes']], EN_PLUS = [['🫠', 'Concept'], ['🪞', 'Toi-même'], ['🕳️', 'Rien pantoute']];
      const RAISONS = {
        Roche: [['🗓️', 'Il joue Feuille. La feuille de temps. Tu perds.'], ['🥣', 'La roche est au micro-ondes. Elle sort molle. Tu perds.']],
        Papier: [['📎', 'Il joue Agrafeuse. Tu perds.'], ['🧾', 'Ton papier était une facture. Il te la remet. Tu perds.']],
        Ciseaux: [['⚡', 'Du métal dans le micro-ondes. BZZZT. Tu perds.'], ['🪨', 'Il joue Roche. Classique. Tu perds.']],
        'Micro-ondes': [['📡', 'Lui aussi. Le sien a le plateau qui tourne. Tu perds.'], ['🪑', "On joue pas quelqu'un contre lui-même. Tu perds."]],
        Concept: [['📖', "Il demande la définition. Y'en a pas. Tu perds."], ['💡', "Il a eu la même idée, mais hier. Tu perds."]],
        'Toi-même': [['🪞', 'Il joue toi aussi, en mieux. Tu perds.'], ['🫵', "Toi contre toi, c'est lui qui gagne. Tu perds."]],
        'Rien pantoute': [['🌌', 'Rien bat tout, sauf lui. Tu perds.'], ['🕳️', 'Il joue Encore moins. Tu perds.']],
      };
      z.innerHTML = `<div class="duel"><figure class="forme"><div class="toi">${visage(hasard(PHOTOS))}</div><span>🤔</span><figcaption>Toi</figcaption></figure><figure class="forme">${DESSIN_MICRO}<span>❔</span><figcaption>Lui</figcaption></figure></div><p class="etat forme" aria-live="polite">Fais ton choix. Y a déjà fait le sien.</p><div class="choix-duel forme"></div>`;
      const duel = z.querySelector('.duel'), [moi, lui] = duel.querySelectorAll('span'), etat = z.querySelector('.etat'), barre = z.querySelector('.choix-duel');
      let pertes = 0, enCours = false, vivant = true;
      const ajouter = ([emoji, nom]) => { const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = `${emoji} ${nom}`; b.onclick = () => coup(emoji, nom); barre.append(b); };
      const coup = async (emoji, nom) => {
        if (enCours) return;
        enCours = true;
        moi.textContent = emoji; lui.textContent = '❔'; etat.textContent = 'Roche... papier... micro-ondes...';
        duel.classList.add('pompe');
        await pause(mouvementReduit ? 250 : 960);
        if (!vivant) return;
        duel.classList.remove('pompe');
        enCours = false;
        duel.querySelectorAll('figure').forEach(eclabousser);
        if (Math.random() < .1) { lui.textContent = '😶'; etat.textContent = "T'as gagné. C'est une erreur, on enquête. 10 piasses en attendant."; piasses(10); son('Victoire'); return brasser(1); }
        const [sien, raison] = hasard(RAISONS[nom]);
        lui.textContent = sien;
        etat.textContent = `${raison} (${++pertes}\u00a0à\u00a00)`;
        brasser(pertes / 10);
        son('Micro-ondes');
        if (pertes === 5) trophee('roche');
        if (pertes % 3 === 0 && EN_PLUS[pertes / 3 - 1]) { ajouter(EN_PLUS[pertes / 3 - 1]); etat.textContent += ` Tiens, t'as un nouveau choix : ${EN_PLUS[pertes / 3 - 1][1]}.`; }
      };
      CHOIX.forEach(ajouter);
      return () => { vivant = false; };
    } },
];

let menage;
function finirJeu() {
  menage?.(); menage = undefined;
  if (touneDuJeu) { touneDuJeu = false; Toune.arreter(); }
  Fond.loger();
  $('jeuZone').replaceChildren();
}
const majJeuSon = () => { $('jeuSon').textContent = sonOuvert ? '🔊' : '🔇'; $('jeuSon').setAttribute('aria-label', sonOuvert ? 'Couper le son' : 'Mettre le son'); };
function ouvrirJeu(j) {
  finirJeu();
  $('jeuTitre').textContent = j.nom;
  $('jeuRegle').textContent = j.regle;
  $('jeu').showModal();
  $('jeu').scrollTop = 0;
  if (delique()) Fond.loger($('jeu'), j);
  majJeuSon();
  touneJeu();
  $('jeuTitre').focus();
  menage = j.jouer($('jeuZone'));
}
// l'avis de fermeture arrive un peu en retard : si un autre jeu est déjà ouvert, on y touche pas
$('jeu').addEventListener('close', () => { if (!$('jeu').open) finirJeu(); });
$('jeuSon').addEventListener('click', () => { changerSon(); majJeuSon(); touneJeu(); });
// Les yeux qui suivent la souris
$('jeu').addEventListener('pointermove', e => {
  for (const o of $('jeuZone').querySelectorAll('.regarde')) {
    const r = o.getBoundingClientRect(), dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2, n = Math.hypot(dx, dy) + 50;
    o.style.setProperty('--dx', (dx / n).toFixed(2)); o.style.setProperty('--dy', (dy / n).toFixed(2));
  }
}, { passive: true });
$('arcade').innerHTML = JEUX.map((j, i) => `<button class="borne motif-${i % 5}" type="button" data-jeu="${i}" style="--b:${j.b};--e1:${j.encres[1]};--e2:${j.encres[2]};--e3:${j.encres[3]}"><b>${j.nom}</b><i aria-hidden="true"><span>${j.icone}</span></i><em>${j.pub}</em></button>`).join('');
$('arcade').addEventListener('click', e => {
  const b = e.target.closest('.borne');
  if (!b) return;
  // connexion lente : le reste du site est pas encore arrivé, on ouvre dès qu'il est là
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => ouvrirJeu(JEUX[b.dataset.jeu]), { once: true });
  else ouvrirJeu(JEUX[b.dataset.jeu]);
});
