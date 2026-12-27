'use strict';
// L'arcade. Chaque jeu reçoit sa zone et retourne (au besoin) une fonction de ménage
// appelée à la fermeture, pour qu'aucune minuterie ne survive.
const visage = p => `<img src="${p.src}" alt="${p.sesto.nom}">`;
const unParSesto = () => SESTOS.map(s => hasard(PHOTOS.filter(p => p.sesto === s)));

const JEUX = [
  { nom: 'Pogne le sesto', icone: '🧤', b: '#c93c32', pub: 'Ils sont dans les micro-ondes', regle: 'Clique sur les sestos. Pas sur les pogos. 25 secondes.',
    jouer(z) {
      z.innerHTML = `<div class="trous">${'<button type="button" aria-label="Micro-ondes"></button>'.repeat(9)}</div><p class="etat" aria-live="polite"></p><button class="btn" type="button">Partir</button>`;
      const trous = [...z.querySelectorAll('.trous button')], etat = z.querySelector('.etat'), go = z.querySelector('.btn');
      let points = 0, fin = 0, minuterie, dernier;
      const vider = () => trous.forEach(t => { t.className = ''; t.innerHTML = ''; });
      const tour = () => {
        vider();
        const reste = Math.ceil((fin - Date.now()) / 1000);
        if (reste <= 0) {
          etat.textContent = `${points} points. ${points >= 15 ? 'Des vraies mains de sesto!' : points > 6 ? 'Correct, pour un sesto.' : 'As-tu joué avec tes coudes ?'}`;
          son(points >= 15 ? 'Victoire' : 'Trombone triste');
          if (points >= 15) trophee('pogne');
          piasses(points > 0 ? points : 0);
          go.hidden = false;
          return;
        }
        etat.textContent = `${points} points, ${reste} s`;
        const t = dernier = hasard(trous.filter(x => x !== dernier)), piege = Math.random() < .2;
        t.className = 'la';
        t.dataset.piege = piege ? '1' : '';
        t.innerHTML = piege ? '🌭' : visage(hasard(PHOTOS));
        minuterie = setTimeout(tour, 560 + reste * 18);
      };
      trous.forEach(t => t.addEventListener('pointerdown', () => {
        if (!t.classList.contains('la')) return;
        const piege = t.dataset.piege;
        points += piege ? -2 : 1;
        son(piege ? 'Prout' : 'Boing');
        t.className = ''; t.innerHTML = piege ? '🤮' : '💥';
      }));
      go.onclick = () => { points = 0; fin = Date.now() + 25000; go.hidden = true; tour(); };
      return () => clearTimeout(minuterie);
    } },

  { nom: 'Dégèle le pogo', icone: '🌭', b: '#d17f12', pub: 'Un jeu de précision et de tristesse', regle: "Arrête le micro-ondes à 8 secondes pile. Le cadran lâche après 3, y'est vieux.",
    jouer(z) {
      z.innerHTML = '<div class="micro"><div><span>🌭</span></div><b>0,0</b></div><p class="etat" aria-live="polite"></p><button class="btn" type="button">Partir le micro-ondes</button>';
      const m = z.querySelector('.micro'), cadran = z.querySelector('b'), pogo = z.querySelector('span'), etat = z.querySelector('.etat'), b = z.querySelector('.btn');
      let debut = 0, minuterie;
      const arreter = () => {
        const s = (Date.now() - debut) / 1000, ecart = s - 8;
        clearInterval(minuterie); debut = 0;
        m.classList.remove('on');
        b.textContent = 'Un autre pogo';
        cadran.textContent = s.toFixed(1).replace('.', ',');
        son('Micro-ondes');
        if (s >= 14) { pogo.textContent = '🔥'; etat.textContent = 'Le pogo est en feu. Le micro-ondes aussi. Toi, ça va ?'; return trophee('feu'); }
        if (Math.abs(ecart) <= .3) { pogo.textContent = '🏆'; etat.textContent = 'PARFAIT. Le pogo le plus dégelé de la boîte! 25 piasses.'; piasses(25); pluieEmoji('🌭'); return trophee('chef'); }
        pogo.textContent = ecart < 0 ? '🧊' : '💥';
        etat.textContent = ecart < -4 ? "C'est un glaçon avec un bâton." : ecart < 0 ? 'Brûlant dehors, gelé en dedans. Un classique.' : ecart < 3 ? 'La saucisse est sortie toute seule.' : 'On peut réparer une galerie avec ça.';
      };
      b.onclick = () => {
        if (debut) return arreter();
        debut = Date.now();
        pogo.textContent = '🌭'; etat.textContent = 'Ça tourne...'; b.textContent = 'ARRÊTE !';
        m.classList.add('on');
        minuterie = setInterval(() => {
          const s = (Date.now() - debut) / 1000;
          cadran.textContent = s < 3 ? s.toFixed(1).replace('.', ',') : hasard(['8:88', '??', 'ALLO', '12:00', 'bip']);
          if (s >= 14) arreter();
        }, 100);
      };
      return () => clearInterval(minuterie);
    } },

  { nom: 'Casino du sesto', icone: '🎰', b: '#7a2f9b', pub: 'La maison gagne. La maison, c\'est un bungalow.', regle: 'Cinq piasses sesto le tour. Deux pareils : 5. Trois pareils : 50.',
    jouer(z) {
      const faces = melanger(unParSesto()).slice(0, 5);
      z.innerHTML = `<div class="rouleaux">${faces.slice(0, 3).map(visage).join('')}</div><p class="etat" aria-live="polite"></p><button class="btn" type="button">Tirer la manche</button>`;
      const imgs = [...z.querySelectorAll('img')], etat = z.querySelector('.etat'), b = z.querySelector('.btn');
      let minuterie;
      const caisse = t => { etat.textContent = `${t} Il te reste ${argentSesto} piasses.`; };
      caisse('Bonne chance, ça prend juste ça.');
      b.onclick = () => {
        if (!payer(5)) return caisse('La banque a eu pitié.');
        b.disabled = true;
        const tirage = imgs.map(() => hasard(faces));
        let n = 0;
        etat.textContent = 'Ça roule...';
        minuterie = setInterval(() => {
          n++;
          imgs.forEach((im, i) => { const p = n > 8 + i * 6 ? tirage[i] : hasard(faces); im.src = p.src; im.alt = p.sesto.nom; });
          if (n < 22) return;
          clearInterval(minuterie);
          b.disabled = false;
          const uniques = new Set(tirage).size;
          if (uniques === 1) { piasses(50); caisse(`TROIS ${tirage[0].sesto.nom} ! C'est trop de ${tirage[0].sesto.nom}.`); son('Victoire'); pluieEmoji('💵', '🪙'); trophee('jackpot'); }
          else if (uniques === 2) { piasses(5); caisse('Deux pareils. Tu te rembourses, champion.'); son('Klaxon'); }
          else { caisse('Rien. Comme prévu.'); son('Prout'); }
        }, 80);
      };
      return () => clearInterval(minuterie);
    } },

  { nom: 'Sesto volant', icone: '🪽', b: '#1f7f93', pub: 'Transport Canada est pas au courant', regle: 'Clique, tape ou pèse sur espace pour voler entre les pogos.',
    jouer(z) {
      z.innerHTML = '<canvas class="flappy" width="400" height="500" tabindex="0" aria-label="Sesto volant"></canvas>';
      const c = z.firstChild, x = c.getContext('2d'), tete = new Image();
      let p, y, v, murs, points, etat = 'pret', avant = 0, boucle, mortA = 0, message = '';
      const neuf = () => { p = hasard(PHOTOS); tete.src = p.src; y = 230; v = 0; murs = [{ x: 480, t: 170 }, { x: 710, t: 230 }]; points = 0; };
      neuf();
      const flap = () => {
        if (etat === 'mort') { if (performance.now() - mortA < 500) return; neuf(); etat = 'pret'; return; }
        etat = 'vol'; v = -330; son('Boing');
      };
      const pogo = (mx, haut, bas) => {
        x.fillStyle = '#c9792b'; x.beginPath(); x.roundRect(mx, haut, 58, bas - haut, 26); x.fill();
        x.fillStyle = '#e8a55a'; x.fillRect(mx + 11, haut + 28, 7, Math.max(0, bas - haut - 56));
      };
      const texte = (t, ty, taille) => { x.font = `${taille}px "Titan One", sans-serif`; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#0d3f49'; x.strokeText(t, 200, ty, 380); x.fillStyle = '#fff'; x.fillText(t, 200, ty, 380); };
      const tic = t => {
        const dt = Math.min(.034, (t - avant) / 1000); avant = t;
        if (etat === 'vol') {
          v += 980 * dt; y += v * dt;
          for (const m of murs) {
            const d = m.x; m.x -= 150 * dt;
            if (d + 58 >= 78 && m.x + 58 < 78) { points++; son('Micro-ondes'); if (points === 5) trophee('vol'); }
            if (m.x < -60) { m.x += 460; m.t = 90 + Math.random() * 230; }
          }
          if (y > 478 || y < 0 || murs.some(m => m.x < 122 && m.x + 58 > 78 && (y - 20 < m.t || y + 20 > m.t + 165))) {
            etat = 'mort'; mortA = t; son('Trombone triste'); piasses(points * 2);
            message = hasard(['Atterrissage sesto', "T'as frappé la bouffe", 'Permis révoqué', 'Il a eu peur']);
          }
        }
        x.fillStyle = '#8bdbe7'; x.fillRect(0, 0, 400, 500);
        x.fillStyle = '#7ccb5a'; x.fillRect(0, 484, 400, 16);
        murs.forEach(m => { pogo(m.x, -40, m.t); pogo(m.x, m.t + 165, 540); });
        x.save(); x.translate(100, y); x.rotate(etat === 'pret' ? 0 : Math.max(-.5, Math.min(1.3, v / 500)));
        x.font = '34px sans-serif'; x.textAlign = 'center'; x.fillText('🪽', -24, 6);
        x.beginPath(); x.arc(0, 0, 27, 0, 7); x.fillStyle = '#fff'; x.fill(); x.clip();
        if (tete.complete && tete.naturalWidth) { const w = tete.naturalWidth, s = Math.min(w, tete.naturalHeight); x.drawImage(tete, (w - s) / 2, (tete.naturalHeight - s) * .25, s, s, -27, -27, 54, 54); }
        x.restore();
        texte(points, 60, 44);
        if (etat === 'pret') { texte(p.sesto.nom, 340, 30); texte('Clique pour décoller', 380, 24); }
        if (etat === 'mort') { texte(message, 230, 32); texte('Clique pour recommencer', 275, 22); }
        boucle = requestAnimationFrame(tic);
      };
      const touche = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) flap(); } };
      c.addEventListener('pointerdown', flap);
      c.addEventListener('keydown', touche);
      setTimeout(() => c.focus(), 50);
      boucle = requestAnimationFrame(t => { avant = t; tic(t); });
      return () => cancelAnimationFrame(boucle);
    } },

  { nom: 'Course de sestos', icone: '🏁', b: '#3b8a3a', pub: 'Aucun athlète impliqué', regle: 'Clique sur un sesto pour parier 5 piasses. Le gagnant en rapporte 20.',
    jouer(z) {
      let minuterie;
      const installer = message => {
        const coureurs = melanger(unParSesto()).slice(0, 4).map(p => ({ p, x: 0, dodo: 0 }));
        z.innerHTML = coureurs.map(c => `<div class="piste"><span>${c.p.sesto.nom}</span><button type="button">${visage(c.p)}</button></div>`).join('') + '<p class="etat" aria-live="polite"></p>';
        const etat = z.querySelector('.etat'), boutons = [...z.querySelectorAll('.piste button')];
        etat.textContent = message;
        boutons.forEach((b, choix) => { b.onclick = () => {
          if (!payer(5)) { etat.textContent = "T'étais cassé. Réessaie avec ton allocation."; return; }
          boutons.forEach(o => { o.disabled = true; });
          b.classList.add('choix');
          son('Klaxon');
          minuterie = setInterval(() => {
            coureurs.forEach((c, i) => {
              if (c.dodo-- > 0) return;
              c.x = Math.max(0, c.x + Math.random() * 3.6);
              if (Math.random() < .018) {
                const [quoi, recul, dodo] = hasard([['fait une sieste', 0, 8], ['est parti du mauvais bord', 14, 0], ['cherche ses lunettes', 0, 6], ['jase avec un spectateur', 0, 7], ['a vu un pogo par terre', 7, 3]]);
                etat.textContent = `${c.p.sesto.nom} ${quoi}!`;
                c.x = Math.max(0, c.x - recul); c.dodo = dodo;
              }
              boutons[i].style.setProperty('--p', Math.min(c.x, 82) + '%');
            });
            const tete = coureurs.reduce((a, c) => c.x > a.x ? c : a);
            if (tete.x < 82) return;
            clearInterval(minuterie);
            const gagne = coureurs.indexOf(tete) === choix;
            if (gagne) { piasses(20); trophee('course'); pluieEmoji('🏁', '🏆'); }
            son(gagne ? 'Victoire' : 'Trombone triste');
            etat.textContent = `${tete.p.sesto.nom} gagne, sans savoir que c'était une course. ${gagne ? '20 piasses pour toi!' : 'Toi, tu perds.'}`;
            const encore = document.createElement('button');
            encore.className = 'btn'; encore.type = 'button'; encore.textContent = 'Une autre course';
            encore.onclick = () => installer('Choisis ton champion.');
            z.append(encore);
          }, 130);
        }; });
      };
      installer('Choisis ton champion.');
      return () => clearInterval(minuterie);
    } },

  { nom: 'Mémoire de sesto', icone: '🧠', b: '#c2487e', pub: 'Déjà joué ? Tu t\'en rappelles pas', regle: 'Trouve les paires. Si tu te trompes trop, les cartes se tannent et changent de place.',
    jouer(z) {
      const paquet = melanger(melanger(unParSesto()).slice(0, 6).flatMap(p => [p, p])), ok = new Set();
      z.innerHTML = `<div class="cartes">${paquet.map((_, i) => `<button type="button" aria-label="Carte ${i + 1}">❓</button>`).join('')}</div><p class="etat" aria-live="polite">Concentre-toi. Pour une fois.</p>`;
      const cartes = [...z.querySelectorAll('.cartes button')], etat = z.querySelector('.etat');
      let ouvertes = [], erreurs = 0, minuterie;
      cartes.forEach((b, i) => { b.onclick = () => {
        if (ouvertes.length === 2 || ouvertes.includes(i) || ok.has(i)) return;
        b.innerHTML = visage(paquet[i]);
        ouvertes.push(i);
        if (ouvertes.length < 2) return;
        const [a, c] = ouvertes;
        if (paquet[a] === paquet[c]) {
          ok.add(a).add(c); ouvertes = []; son('Boing');
          etat.textContent = `Deux ${paquet[a].sesto.nom}. C'est un de trop.`;
          if (ok.size === 12) { etat.textContent = `Fini, avec ${erreurs} erreurs. 15 piasses, si tu te rappelles pourquoi.`; piasses(15); trophee('memoire'); confettis(); }
          return;
        }
        erreurs++; son('Prout');
        minuterie = setTimeout(() => {
          [a, c].forEach(k => { cartes[k].textContent = '❓'; });
          ouvertes = [];
          const libres = melanger(paquet.map((_, k) => k).filter(k => !ok.has(k)));
          if (erreurs % 4 === 0 && libres.length > 2) {
            const [m, n] = libres;
            [paquet[m], paquet[n]] = [paquet[n], paquet[m]];
            etat.textContent = "Deux cartes ont changé de place. Ou c'est toi qui es de travers.";
          } else etat.textContent = hasard(['Non.', 'Presque. Mais non.', 'Tu viens juste de la voir!', "C'était l'autre."]);
        }, 900);
      }; });
      return () => clearTimeout(minuterie);
    } },

  { nom: 'Es-tu un sesto ?', icone: '🤖', b: '#40607a', pub: 'Test de sécurité obligatoire (non)', regle: 'Prouve que tu es humain. Ou au moins un sesto.',
    jouer(z) {
      const faces = () => melanger(PHOTOS).slice(0, 9).map(visage), emojis = l => melanger(l.flatMap(e => [e, e, e]));
      const etapes = [
        ['Sélectionne toutes les cases avec un sesto.', faces, n => n === 9 ? 'Correct. Tout le monde ici en est un.' : `${n} sur 9. T'en as oublié, y'en a partout.`],
        ["Sélectionne quelqu'un qui sait ce qu'il fait.", faces, n => n ? 'Non. Bel optimisme.' : 'Exact. Y\'en a pas.'],
        ['Sélectionne les pogos dégelés.', () => emojis(['🌭', '🧊', '🥴']), () => 'Ils étaient tous gelés au milieu.'],
        ['Sélectionne le bruit.', () => emojis(['🧦', '🚪', '🥔']), () => "C'était la porte. Ou jeudi."],
      ];
      const etape = n => {
        if (n === etapes.length) {
          z.innerHTML = '<p class="etat">Verdict : tu n\'es pas un robot. Un robot aurait réussi.</p><button class="btn" type="button">Contester la décision</button>';
          z.querySelector('.btn').onclick = () => etape(0);
          son('Trombone triste');
          return trophee('captcha');
        }
        const [q, cases, verdict] = etapes[n];
        z.innerHTML = `<p class="etat">${q}</p><div class="captcha">${cases().map(c => `<button type="button" aria-pressed="false">${c}</button>`).join('')}</div><p class="etat" aria-live="polite"></p><button class="btn" type="button">Vérifier</button>`;
        z.querySelectorAll('.captcha button').forEach(b => { b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
        const v = z.querySelector('.btn');
        v.onclick = () => {
          z.querySelectorAll('.etat')[1].textContent = verdict(z.querySelectorAll('.captcha [aria-pressed="true"]').length);
          v.textContent = 'Continuer';
          v.onclick = () => etape(n + 1);
        };
      };
      etape(0);
    } },

  { nom: 'Peinture qui sèche', icone: '🎨', b: '#8a5a2b', pub: 'Élu jeu le plus long de 20 secondes', regle: 'Regarde la peinture sécher pendant 20 secondes. Bouge pas. Touche à rien.',
    jouer(z) {
      z.innerHTML = '<div class="mur" aria-live="polite"></div>';
      const mur = z.firstChild;
      let debut = Date.now() + 2000, fini = false, essais = 0;
      const tic = () => {
        const s = (Date.now() - debut) / 1000;
        if (s < 0) { mur.style.background = '#bfe8f5'; if (!essais) mur.textContent = 'Première couche. Lâche ta souris...'; return; }
        const k = Math.min(1, s / 20);
        mur.style.background = `rgb(${191 - 110 * k}, ${232 - 60 * k}, ${245 - 125 * k})`;
        mur.textContent = s > 20 ? 'Sec. C\'était supposé être bleu ciel. 10 piasses.' : s > 15 ? 'Presque...' : s > 10 ? 'Méchante bulle à gauche.' : s > 5 ? "T'as-tu vu ça ? Moi non plus." : 'Ça sèche.';
        if (s > 20) { fini = true; clearInterval(minuterie); piasses(10); trophee('peinture'); }
      };
      const minuterie = setInterval(tic, 250);
      const bouge = e => {
        if (fini || Date.now() < debut || (e.type === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 3)) return;
        essais++; debut = Date.now() + 2000; son('Prout');
        mur.textContent = "T'as bougé, y'a une trace de doigt. On recommence la couche.";
      };
      const sortes = ['pointermove', 'pointerdown', 'keydown'];
      sortes.forEach(s => document.addEventListener(s, bouge));
      tic();
      return () => { clearInterval(minuterie); sortes.forEach(s => document.removeEventListener(s, bouge)); };
    } },

  { nom: 'Roche, papier, micro-ondes', icone: '📡', b: '#2b4a9b', pub: 'Le règlement change selon l\'humeur', regle: 'Affronte le micro-ondes. Il triche, mais avec classe.',
    jouer(z) {
      z.innerHTML = `<div class="actions">${['🪨 Roche', '📄 Papier', '✂️ Ciseaux', '📡 Micro-ondes'].map(t => `<button class="btn" type="button">${t}</button>`).join('')}</div><p class="etat" aria-live="polite">Fais ton choix.</p>`;
      const etat = z.querySelector('.etat');
      let pertes = 0;
      const raisons = {
        Roche: ['Il joue Feuille. La feuille de temps. Tu perds.', 'La roche est au micro-ondes. Elle sort molle. Tu perds.'],
        Papier: ['Il joue Agrafeuse. Tu perds.', 'Ton papier était une facture. Il te la remet. Tu perds.'],
        Ciseaux: ['Du métal dans le micro-ondes. BZZZT. Tu perds.', 'Il joue Roche. Classique. Tu perds.'],
        'Micro-ondes': ['Lui aussi. Le sien a le plateau qui tourne. Tu perds.', "On joue pas quelqu'un contre lui-même. Tu perds."],
      };
      z.querySelectorAll('.btn').forEach(b => { b.onclick = () => {
        if (Math.random() < .1) { etat.textContent = "T'as gagné. C'est une erreur, on enquête. 10 piasses en attendant."; piasses(10); son('Victoire'); return; }
        etat.textContent = `${hasard(raisons[b.textContent.slice(b.textContent.indexOf(' ') + 1)])} (${++pertes} à 0)`;
        son('Micro-ondes');
        if (pertes === 5) trophee('roche');
      }; });
    } },
];

let menage;
function finirJeu() { menage?.(); menage = undefined; $('jeuZone').replaceChildren(); }
function ouvrirJeu(j) {
  finirJeu();
  $('jeuTitre').textContent = j.nom;
  $('jeuRegle').textContent = j.regle;
  $('jeu').showModal();
  $('jeuTitre').focus();
  menage = j.jouer($('jeuZone'));
}
$('jeu').addEventListener('close', finirJeu);
$('arcade').innerHTML = JEUX.map((j, i) => `<button class="borne" type="button" data-jeu="${i}" style="--b:${j.b}"><b>${j.nom}</b><i aria-hidden="true">${j.icone}</i><span>${j.pub}</span></button>`).join('');
$('arcade').addEventListener('click', e => { const b = e.target.closest('.borne'); if (b) ouvrirJeu(JEUX[b.dataset.jeu]); });
