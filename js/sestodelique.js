'use strict';
// Sestodélique : le fond liquide, la connexion à la réalité et le mot-symbole.
// Le fond est dessiné par la carte graphique. Chaque élément visible (photos, notes,
// lettres aimantées) est une forme ; les bandes de couleur sont les courbes de niveau
// de la distance à ces formes, brassées comme de l'encre dans l'eau.
const racine = document.documentElement;
// Grossir les jeux et les fenêtres sur un grand écran (croche.css) : juste si le navigateur sait mesurer un élément grossi
racine.classList.toggle('loupe', 'currentCSSZoom' in Element.prototype);
const delique = () => racine.dataset.sesto === 'delique';     // assez parti pour que les jeux débordent de leur fenêtre

const VERTEX = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

const ENCRES = `
const vec3 NUIT = vec3(.106, .027, .212), PRUNE = vec3(.290, .059, .420), MAGENTA = vec3(.878, .149, .490),
  FEU = vec3(.949, .314, .118), ORANGE = vec3(.965, .639, .161), JAUNE = vec3(1., .831, .278),
  TURQUOISE = vec3(.271, .722, .796), SARCELLE = vec3(.051, .447, .510), CREME = vec3(1., .953, .839);`;

const OEIL = `
// Un œil. rgb = couleur, a = couverture
vec4 oeil(vec2 q, float a, float ouv, vec2 vers, float px) {
  float b = a * .56 * ouv, bord = b * (1. - q.x * q.x / (a * a));
  float pente = 2. * b * q.x / (a * a), d = (abs(q.y) - bord) / sqrt(1. + pente * pente);
  if (abs(q.x) > a) d = max(d, abs(q.x) - a);
  float trait = a * .07 + 1.5 * px;
  vec2 r = q - vers * vec2(a * .36, b * .34);
  float rr = length(r) / a, e = px / a * 1.2;
  vec3 c = CREME;
  c = mix(TURQUOISE, c, smoothstep(.42 - e, .42 + e, rr));
  c = mix(SARCELLE, c, smoothstep(.36 - e, .36 + e, rr));
  c = mix(ORANGE, c, smoothstep(.29 - e, .29 + e, rr));
  c = mix(NUIT, c, smoothstep(.2 - e, .2 + e, rr));
  c = mix(CREME, c, smoothstep(.055 - e, .055 + e, length(r / a - vec2(-.09, -.09))));
  c = mix(c, NUIT, smoothstep(-trait - px, -trait + px, d));
  return vec4(c, 1. - smoothstep(-px, px, d));
}`;

const MAX_FORMES = 40, MAX_TETES = 32;
const FOND = `#version 300 es
precision highp float; precision highp int;
out vec4 sortie;
uniform vec2 uTaille;            // taille de la fenêtre, en px CSS
uniform float uEch;              // px du canevas par px CSS
uniform float uT, uDefil, uSol, uDim, uBas, uMarais, uSon, uDelire, uOeil;
uniform float uDose;             // 0 : la réalité tient, 1 : complètement parti
uniform float uClair;            // 1 si la lumière du frigo est allumée
uniform vec3 uCalme;             // couleur de la porte quand la réalité tient
uniform vec3 uSouris;            // x, y, présence
uniform vec3 uGouttes[5];        // x, y, âge
uniform int uNb;
uniform ivec2 uPique; uniform float uPiqueA;   // œil du mur qui vient de se faire piquer, et depuis quand
uniform vec4 uFormes[${MAX_FORMES}];   // centre, demi-tailles
uniform vec3 uTours[${MAX_FORMES}];    // cos, sin, 1 si c'est rond
uniform highp sampler2D uLettres;      // distance aux lettres aimantées, en px CSS
uniform vec4 uCadre;                   // position de ce champ
uniform mediump sampler2DArray uTetes; // la clarté des faces du sesto-sol, une par étage
uniform float uNbTetes;
uniform vec4 uMot;                     // position du mot-symbole
uniform float uJeu, uEnergie, uSpirale, uPhase;   // quand le fond est derrière un jeu
uniform vec2 uCentre;
uniform vec3 uEncres[6];
${ENCRES}

float forme(vec2 p, vec4 b, vec3 r) {
  p -= b.xy; p = vec2(r.x * p.x + r.y * p.y, r.x * p.y - r.y * p.x);
  if (r.z > .5) { float k = length(p / b.zw); return k * (k - 1.) / max(length(p / (b.zw * b.zw)), 1e-4); }
  vec2 q = abs(p) - b.zw + 8.;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 8.;
}
float fondre(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }

// Hachage entier : le même calcul est refait en JavaScript pour savoir où sont les yeux
float hache(int x, int y) {
  uint h = uint(x) * 374761393u + uint(y) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16;
  return float(h & 65535u) / 65535.;
}
// Entre la réalité et le trip : chaque encre s'allume à son tour, collée aux objets d'abord, au large à la fin
vec3 melange(vec3 a, vec3 b, float t) { return sqrt(mix(a * a, b * b, t)); }
float allume(float large, int k) { float s = .56 * large + .12 * hache(k, 5); return smoothstep(s, s + .3, uDose) * smoothstep(-1., 1., large * 190.); }
// Marbrure : des sinus qui se tordent les uns les autres
vec2 marbre(vec2 w, float t) {
  for (float i = 1.; i < 5.; i++) w += vec2(sin(w.y * 1.35 * i + t * .31 + i * 1.7), cos(w.x * 1.25 * i - t * .23 + i * 2.3)) * .62 / i;
  return w;
}
// La lisière qui coule d'un étage à l'autre. Négatif : on est encore en haut
float coulisse(vec2 q) {
  float s = q.y - (sin(q.x * .011 + uT * .5) * 14. + sin(q.x * .027 - uT * .33) * 7.) * uDose;
  float i = floor(q.x / 78.);
  for (float k = -1.; k < 2.; k++) {
    float h = hache(int(i + k), 17), h2 = hache(int(i + k), 43);
    vec2 r = vec2(q.x - (i + k + .5 + (h - .5) * .55) * 78., q.y);
    r.y -= clamp(r.y, -40., (h2 * h2 * 125. + 6.) * (.78 + .22 * sin(uT * .24 + h * 20.)) * uDose);
    s = fondre(s, length(r) - (8. + 9. * h) * uDose, 1. + 39. * uDose);
  }
  return s;
}
vec3 bande(float v, float fl, vec3 a, vec3 b) { return mix(a, b, smoothstep(1. - fl, 1., fract(v))); }

vec3 teinteFrigo(int k) {
  k = ((k % 9) + 9) % 9;
  return k == 0 ? SARCELLE : k == 1 ? TURQUOISE : k == 2 ? JAUNE : k == 3 ? ORANGE : k == 4 ? FEU : k == 5 ? MAGENTA : k == 6 ? PRUNE : k == 7 ? NUIT : PRUNE;
}
vec3 teinteBois(int k) {
  k = ((k % 7) + 7) % 7;
  return k == 0 ? vec3(.13, .04, .24) : k == 1 ? vec3(.21, .06, .36) : k == 2 ? vec3(.33, .08, .47) : k == 3 ? vec3(.21, .06, .36)
    : k == 4 ? vec3(.13, .04, .24) : k == 5 ? vec3(.10, .16, .42) : vec3(.16, .05, .30);
}
// Le préfini ordinaire, pareil comme dans sous-sol.css
vec3 prefini(float x, float y) {
  vec3 b = x < 3. ? vec3(.176, .094, .031) : x < 60. ? vec3(.420, .251, .114) : x < 63. ? vec3(.361, .208, .086) : x < 118. ? vec3(.459, .282, .137) : vec3(.227, .125, .047);
  return y < 14. ? vec3(.176, .094, .031) : b * (1. - .6 * clamp(1. - (y - 14.) / 180., 0., 1.));
}
vec3 teinteFluo(int k) {
  k = ((k % 4) + 4) % 4;
  return k == 0 ? vec3(.98, .36, .10) : k == 1 ? vec3(.92, .13, .58) : k == 2 ? vec3(.38, .13, .72) : vec3(.10, .68, .74);
}
vec3 teinteDim(int k) {
  k = ((k % 6) + 6) % 6;
  return k == 0 ? NUIT : k == 1 ? PRUNE : k == 2 ? MAGENTA : k == 3 ? FEU : k == 4 ? ORANGE : MAGENTA;
}

// La terre ordinaire, pareil comme dans sestosol.css
vec3 terre(float y) {
  return y < 26. ? vec3(.561, .541, .502) : y < 70. ? vec3(.420, .376, .333) : y < 460. ? vec3(.310, .220, .149) : y < 1000. ? vec3(.259, .176, .114) : vec3(.208, .137, .082);
}
// Quatre tirages de cinq encres, de la plus foncée à la plus pâle
const vec3 TIRAGE[20] = vec3[20](NUIT, PRUNE, MAGENTA, ORANGE, CREME, NUIT, SARCELLE, TURQUOISE, JAUNE, CREME,
  NUIT, PRUNE, FEU, JAUNE, CREME, PRUNE, SARCELLE, MAGENTA, vec3(1., .561, .690), CREME);
vec3 teinteTete(int jeu, int k) { return TIRAGE[jeu * 5 + clamp(k, 0, 4)]; }

${OEIL}
// Le mot-symbole : la zone entre deux courbes. Mêmes formules que dans courbesMot()
float mot(vec2 p) {
  vec2 q = (p - uMot.xy) / uMot.zw;
  float u = clamp(q.x, 0., 1.), s = sin(3.14159 * u);
  float haut = .27 - .235 * s + .035 * sin(9. * u + uT * .8), bas = .71 + .25 * s + .03 * sin(8. * u + 2. - uT * .6);
  float dy = max(haut - q.y, q.y - bas) * uMot.w * .8, dx = max(-q.x, q.x - 1.) * uMot.z;
  return (dx > 0. ? length(vec2(dx, max(dy, 0.))) : dy) - 10.;
}
float champ(vec2 p) {
  float d = 900.;
  for (int i = 0; i < uNb; i++) d = fondre(d, forme(p, uFormes[i], uTours[i]), 44.);
  if (uMot.z > 0.) d = fondre(d, mot(p), 44.);
  return d;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uTaille.y * uEch - gl_FragCoord.y) / uEch;
  float px = 1. / uEch;
  vec2 g = p + vec2(0., uDefil);   // coordonnées de la page : le motif défile avec elle

  float d = champ(p);
  vec2 c = clamp(p, uCadre.xy, uCadre.xy + uCadre.zw);
  float dl = texture(uLettres, (c - uCadre.xy) / uCadre.zw).r + length(p - c);
  d = fondre(d, dl, 44.);
  float ds = length(p - uSouris.xy) - 10. * uSouris.z + (1. - uSouris.z) * 300.;
  d = fondre(d, ds, 70.);

  float loin = smoothstep(4., 170., d), large = d < 0. ? d / 190. : 1. - exp(-d / 190.);
  vec2 w = marbre(g * .0043, uT);
  float m = sin(w.x * 1.6) + cos(w.y * 1.4) + sin((w.x + w.y) * .9);

  float onde = 0.;
  for (int i = 0; i < 5; i++) if (uGouttes[i].z >= 0.) {
    float x = (length(p - uGouttes[i].xy) - uGouttes[i].z * 460.) / 75.;
    onde += exp(-x * x) * 1.5 * exp(-uGouttes[i].z * 1.5);
  }

  // ── La porte du frigo ──
  onde *= uDose;
  float v = d / 25. + loin * m * (2.1 + 1.2 * uDelire) * uDose + onde - uT * .22;
  float fl = clamp(fwidth(v) * 1.3, .01, .5);
  int k = int(floor(v));
  vec3 col = bande(v, fl, melange(uCalme, teinteFrigo(k), allume(large, k)), melange(uCalme, teinteFrigo(k + 1), allume(large, k + 1)));

  // ── Un jeu est ouvert : ses encres à lui. Mieux tu joues, plus ça brasse ──
  if (uJeu > .5) {
    vec2 q = p - uCentre;
    float vj = mix(d / 24. + loin * m * (1.1 + 2. * uEnergie), 3. - 3. * exp(-d / 55.) + loin * m * .45 + log(length(q) + 40.) * 2.7, uSpirale) + onde * .8 - uPhase;
    float fj = clamp((fwidth(vj) + uSpirale * 2. * px / (length(q) + 1.)) * 1.3, .01, .5);
    vj += uSpirale * atan(q.y, q.x) / .5235988;   // douze bras pour six encres : la couture tombe juste
    int kj = int(floor(vj));
    col = bande(vj, fj, uEncres[((kj % 6) + 6) % 6], uEncres[(((kj + 1) % 6) + 6) % 6]);
  }

  // ── Le sous-sol : du préfini sous une lumière noire ──
  float sol = coulisse(vec2(p.x, p.y - uSol));
  if (sol > -8. && p.y < uDim + 60.) {
    vec2 q = vec2(g.x, p.y - uSol);
    float vague = (sin(q.y * .0061 + uT * .36) * 20. + sin(q.y * .0137 - uT * .21 + q.x * .002) * 9.) * uDose;
    float qx = (q.x + vague) / 120.;
    int latte = int(floor(qx));
    // chaque panneau vire de bord à son tour, comme une pancarte
    float seuil = .04 + .66 * hache(latte, 7), tour = smoothstep(seuil, seuil + .28, uDose) * 3.14159, largeur = abs(cos(tour));
    float fx = (fract(qx) - .5) / max(largeur, .001);
    bool verso = tour > 1.5708;
    float rang = q.y / 430. + hache(latte, 91);
    int noeud = int(floor(rang));
    float h = hache(latte, noeud);
    vec2 n = vec2(fx * 120., (fract(rang) - .5) * 430.);
    float rn = length(n * vec2(1., .55));
    float estNoeud = step(.5, h), fen = 1. - n.y * n.y / 46225.;
    float veine = sin(q.y * .0042 + float(latte) * 2.7) * 1.5 + fx * 5. * (.6 + .5 * sin(q.y * .003 + float(latte))) + m * .55;
    veine += estNoeud * exp(-rn * rn / 5200.) * 5.5 * fen * fen;
    float vb = veine * 1.5 + exp(-d / 70.) * 4. + onde - uT * .07;
    float fb = clamp(fwidth(vb) * 1.3, .01, .5);
    int kb = int(floor(vb));
    vec3 bois = bande(vb, fb, teinteBois(kb), teinteBois(kb + 1));
    // un filet fluo aux deux tiers des veines
    float filet = abs(fract(vb / 7.) - .5) * 7. / max(fwidth(vb), .002);
    bois = mix(teinteFluo(latte + noeud * 3), bois, smoothstep(1.1, 2.2, filet * .5));
    float rainure = (.5 - abs(fx)) * 120.;
    bois = mix(vec3(.05, .01, .11), bois, smoothstep(2., 3.4, rainure));
    if (!verso) bois = prefini(fx * 120. + 60., q.y);
    bois = mix(vec3(.05, .01, .11), bois * (.55 + .45 * largeur), smoothstep(-px, px, rainure * largeur));
    // anneaux fluo autour des machines
    float vf = d / 15. - uT * .32;
    int kf = int(floor(vf));
    vec3 fluo = bande(vf, clamp(fwidth(vf) * 1.3, .01, .5), teinteFluo(kf), teinteFluo(kf + 1));
    float halo = 44. * smoothstep(.06, .8, uDose);
    bois = mix(melange(bois, fluo, smoothstep(.12, .5, uDose)), bois, smoothstep(halo, halo + 1.5, d + m * 5. * uDose));
    // les nœuds du bois sont des yeux
    if (estNoeud > 0. && verso && largeur > .99) {
      vec2 centre = p - n;
      float cycle = fract(uT * .045 + h * 7.);
      float ouv = smoothstep(0., .05, cycle) * (1. - smoothstep(.58, .64, cycle));
      ouv *= 1. - .95 * smoothstep(.985, 1., sin(uT * 1.1 + h * 40.));       // cligne
      ouv = max(ouv, uSouris.z * (1. - smoothstep(90., 210., length(centre - uSouris.xy))));
      if (latte == uPique.x && noeud == uPique.y) ouv *= smoothstep(2.6, 3.4, uPiqueA);
      if (ouv > .02 && abs(n.y) < 60.) ouv *= smoothstep(72., 104., champ(centre));   // seulement s'il a de la place
      if (ouv > .02) {
        vec2 vers = (uSouris.xy - centre) / (length(uSouris.xy - centre) + 120.);
        vec4 o = oeil(n, 47., ouv, vers * step(.01, uSouris.z), px);
        bois = mix(bois, o.rgb, o.a);
      }
    }
    col = mix(col, bois, smoothstep(-px, px, sol));
    col = mix(col, NUIT, (1. - smoothstep(5., 6.4, abs(sol))) * smoothstep(0., .25, uDose));
  }

  // ── La dimension : tout tourne autour du mot ──
  float vd = p.y - uDim - (sin(p.x * .009 - uT * .4) * 22. + sin(p.x * .023 + uT * .27) * 10.) * uDose;
  if (vd > -8. && p.y < uBas + 60.) {
    vec2 q = vec2(p.x - uTaille.x * .5, p.y - uDim - 330.);
    float ang = atan(q.y, q.x) / 6.2831853;
    float ve = d / 27. + ang * 6. + loin * m * 1.7 * uDose + log(length(q) + 60.) * 2.2 + onde - uT * .24;
    float fe = clamp(min(fwidth(ve), fwidth(ve + 3.)) * 1.3, .01, .5);
    int ke = int(floor(ve));
    vec3 cosmos = bande(ve, fe, melange(NUIT, teinteDim(ke), allume(large, ((ke % 6) + 6) % 6)), melange(NUIT, teinteDim(ke + 1), allume(large, (((ke + 1) % 6) + 6) % 6)));
    col = mix(col, cosmos, smoothstep(-px, px, vd));
    col = mix(col, NUIT, 1. - smoothstep(5., 6.4, abs(vd)));
  }

  // ── Le sesto-sol : un mur de têtes qui fondent l'une dans l'autre ──
  float vs = p.y - uBas - (sin(p.x * .012 + uT * .35) * 16. + sin(p.x * .031 - uT * .3) * 8.) * uDose;
  if (vs > -8.) {
    vec2 q = vec2(p.x - uTaille.x * .5, p.y - uBas) + vec2(sin(p.y * .017 + uT * .5), cos(p.x * .019 - uT * .4)) * 8. * uDose;
    const vec2 PAS = vec2(296., 372.);
    // la tête la plus proche, dans une grille décalée une colonne sur deux
    float dt = 1e4, pres = 1e4; vec2 e = vec2(0.); float h = 0.;
    float c0 = floor(q.x / PAS.x + .5);
    for (float i = -1.; i < 2.; i++) {
      float c = c0 + i, dec = mod(c, 2.) * PAS.y * .5, r0 = floor((q.y - 210. + dec) / PAS.y + .5);
      for (float j = -1.; j < 2.; j++) {
        vec2 l = (q - vec2(c * PAS.x, (r0 + j) * PAS.y + 210. - dec)) / vec2(116., 146.);
        float k = length(l), di = k * (k - 1.) / max(length(l / vec2(116., 146.)), 1e-4);
        dt = fondre(dt, di, 70.);
        if (di < pres) { pres = di; e = l; h = hache(int(c) + 31, int(r0 + j) + 57); }
      }
    }
    // chaque tête reste une dizaine de secondes, pis elle coule dans la suivante
    float cycle = uT * .08 + h * 8., n = floor(cycle), fonte = smoothstep(.7, 1., fract(cycle)), brasse = sin(3.14159 * fonte) * .17 * uDose;
    vec2 uv = (e + brasse * vec2(sin(e.y * 7. + uT * 2.), cos(e.x * 6. - uT * 1.7))) * .5 + .5;
    float base = floor(h * 97.), L = .5;
    // sans le + .5 ... - .5, dès que le mur a 26 têtes, y'a une case qui reste toute noire
    if (uNbTetes > .5) L = mix(texture(uTetes, vec3(uv, mod(n * 5. + base + .5, uNbTetes) - .5)).r, texture(uTetes, vec3(uv, mod((n + 1.) * 5. + base + .5, uNbTetes) - .5)).r, fonte);
    float vi = L * 5. + .24 * sin(uT * .5 + h * 20.);
    int ki = int(floor(vi)), jeu = int(mod(floor(h * 41.), 4.));
    vec3 boue = terre(p.y - uBas);
    // à peine décroché de la réalité, on dirait des fossiles
    vec3 fossile = boue * (1. + (L - .5) * .9 * smoothstep(0., .25, uDose));
    vec3 tete = melange(fossile, bande(vi, clamp(fwidth(vi) * 1.3, .01, .5), teinteTete(jeu, ki), teinteTete(jeu, ki + 1)), smoothstep(.08 + .5 * h, .36 + .5 * h, uDose));
    // des auréoles entre les têtes
    float vr = dt / 23. + m * .55 * smoothstep(0., 60., dt) * uDose - uT * .2, au = 1. - exp(-max(dt, 0.) / 120.);
    int kr = int(floor(vr));
    vec3 aura = bande(vr, clamp(fwidth(vr) * 1.3, .01, .5), melange(boue, teinteFluo(kr), allume(au + .02, kr)), melange(boue, teinteFluo(kr + 1), allume(au + .02, kr + 1)));
    vec3 mur = mix(tete, aura, smoothstep(-px, px, pres));
    mur = mix(mur, NUIT, (1. - smoothstep(3.5, 4.5 + px, abs(pres))) * smoothstep(0., .3, uDose));
    // plus creux, la lumière baisse, une marche à la fois
    mur = mix(mur, NUIT, .24 * clamp(floor((p.y - uMarais + m * 22. * uDose) / 64.) + 1., 0., 3.) * uDose);
    // autour de ce qui flotte devant : deux anneaux francs
    float vf = d / 15. - uT * .32, halo = 40. * smoothstep(.06, .8, uDose);
    int kf = int(floor(vf));
    mur = mix(melange(mur, bande(vf, clamp(fwidth(vf) * 1.3, .01, .5), teinteFrigo(kf + 2), teinteFrigo(kf + 3)), smoothstep(.12, .5, uDose)), mur, smoothstep(halo, halo + 1.5, d + m * 4. * uDose));
    col = mix(col, mur, smoothstep(-px, px, vs));
    col = mix(col, NUIT, (1. - smoothstep(5., 6.4, abs(vs))) * smoothstep(0., .25, uDose));
  }

  // ── Le grand œil, de temps en temps ──
  if (uOeil > .01) {
    vec2 centre = uTaille * .5;
    float a = min(uTaille.x * .47, uTaille.y * .8);
    vec4 o = oeil(p - centre, a, uOeil, (uSouris.xy - centre) / (length(uSouris.xy - centre) + 300.) * uSouris.z, px);
    col = mix(col, o.rgb, o.a);
  }

  // contour d'encre autour de toutes les formes
  float trait = smoothstep(0., .22, uDose), encre = min(d - 5. * trait, dl - 9. * trait);
  float ile = mix(smoothstep(0., .3, uDose), smoothstep(.1, .155, uDose), uClair);
  col = mix(mix(col, NUIT, ile), col, smoothstep(-px * .6, px * .6, encre));
  sortie = vec4(col, 1.);
}`;

// Compile un programme, en deux temps pour pouvoir en lancer plusieurs en même temps
function compiler(gl, fragment) {
  const pr = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(pr, s);
  }
  gl.bindAttribLocation(pr, 0, 'a');
  gl.linkProgram(pr);
  return pr;
}
// Lance une erreur lisible si la carte graphique refuse
function relier(gl, pr) {
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    throw new Error(gl.getAttachedShaders(pr).map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(pr) || 'liaison refusée');
  }
  const u = {};
  for (let i = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
    const n = gl.getActiveUniform(pr, i).name.replace('[0]', '');
    u[n] = gl.getUniformLocation(pr, n);
  }
  return { pr, u };
}
function grandTriangle(gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}

// Baisse la résolution quand la carte graphique peine. Si ça change rien, c'est l'écran qui
// est lent (économie d'énergie, 30 Hz) : on remet la belle image pis on y touche plus.
function regulateur(min) {
  const FENETRE = 20, CIBLE = .024;
  let e = 1, avant = 0, eAvant = 1, fige = false;
  const durees = [];
  return {
    get e() { return e; },
    image(dt) {
      if (fige || dt > .3) return;
      if (durees.push(dt) < FENETRE) return;
      const milieu = durees.sort((a, b) => a - b)[FENETRE / 2];        // le milieu, pas la moyenne : un accroc isolé, c'est pas la faute de la carte graphique
      durees.length = 0;
      if (avant && milieu > avant * .9) { e = eAvant; fige = true; return; }
      avant = 0;
      if (milieu > CIBLE && e > min) { avant = milieu; eAvant = e; e = Math.max(min, e * .7); }
    },
  };
}

// Distance de chaque pixel au contour le plus proche. Chaque pixel retient la position
// exacte (sous-pixel) de son point de contour : sans ça, les bandes font des marches.
function champDistance(alpha, l, h, tours = 2) {
  const n = l * h, sx = new Float32Array(n).fill(1e6), sy = new Float32Array(n).fill(1e6), dist = new Float32Array(n);
  const a = (x, y) => x < 0 || y < 0 || x >= l || y >= h ? 0 : alpha[y * l + x];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < l; x++, i++) {
    const v = alpha[i];
    if (!v) continue;
    if (v === 255 && a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1)) continue;
    const gx = a(x + 1, y - 1) + 2 * a(x + 1, y) + a(x + 1, y + 1) - a(x - 1, y - 1) - 2 * a(x - 1, y) - a(x - 1, y + 1);
    const gy = a(x - 1, y + 1) + 2 * a(x, y + 1) + a(x + 1, y + 1) - a(x - 1, y - 1) - 2 * a(x, y - 1) - a(x + 1, y - 1);
    const g = Math.hypot(gx, gy) || 1, o = .5 - v / 255;
    sx[i] = x + gx / g * o; sy[i] = y + gy / g * o;
  }
  const essaye = (i, x, y, k) => {
    const dx = sx[k] - x, dy = sy[k] - y, ex = sx[i] - x, ey = sy[i] - y;
    if (dx * dx + dy * dy < ex * ex + ey * ey) { sx[i] = sx[k]; sy[i] = sy[k]; }
  };
  for (let tour = 0; tour < tours; tour++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * l; x < l; x++, i++) {
        if (x) essaye(i, x, y, i - 1);
        if (y) { essaye(i, x, y, i - l); if (x) essaye(i, x, y, i - l - 1); if (x < l - 1) essaye(i, x, y, i - l + 1); }
      }
      for (let x = l - 2, i = y * l + x; x >= 0; x--, i--) essaye(i, x, y, i + 1);
    }
    for (let y = h - 1; y >= 0; y--) {
      for (let x = l - 1, i = y * l + x; x >= 0; x--, i--) {
        if (x < l - 1) essaye(i, x, y, i + 1);
        if (y < h - 1) { essaye(i, x, y, i + l); if (x) essaye(i, x, y, i + l - 1); if (x < l - 1) essaye(i, x, y, i + l + 1); }
      }
      for (let x = 1, i = y * l + 1; x < l; x++, i++) essaye(i, x, y, i - 1);
    }
  }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < l; x++, i++) dist[i] = alpha[i] > 127 ? 0 : Math.min(1e4, Math.hypot(sx[i] - x, sy[i] - y));
  return dist;
}

const FORMES = '.feuille, .photo, .postit, .reserve, .filtres, .correct, .moment h2, .grand-titre, .sesto > h3, .descente, #autreMoment, '
  + '.vide, .outils .btn, .ss-tete h2, .ss-tete p, .ss-titre, .borne, .w, #tropheesCompte, .trophees, .forme';

const Fond = (() => {
  const c = document.createElement('canvas');
  c.id = 'fond';
  c.setAttribute('aria-hidden', 'true');
  let gl, prog, texture, tetes, nbTetes = 0, cadre = [0, -9999, 1, 1], titreSale = true, lettresLoin = [];
  let boucle = 0, avant = 0, temps = 40, dose = 0, activite = 0, sauter = false;
  let derniereGoutte = 0;
  let tire = false;                       // une lettre est en train de se faire traîner
  const regul = regulateur(.4), finesse = () => Math.min(devicePixelRatio || 1, 1.5) * regul.e;
  const souris = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0, p: 0, cible: 0 }, gouttes = [];
  const formes = new Float32Array(MAX_FORMES * 4), tours = new Float32Array(MAX_FORMES * 3);
  let candidats = [], anglesA = 0, etats = new WeakMap();
  // le jeu derrière lequel le fond est rendu, s'il y en a un
  const jeu = { hote: null, energie: 0, cible: 0, vitesse: 1, phase: 0, spirale: 0, centre: null, encres: new Float32Array(18) };
  const pique = { x: 0, y: 0, a: 9 };
  const etat = { oeil: 0, oeilCible: 0, delire: 0, son: 0 };
  const crochets = { image: null, son: null, formes: null };   // formes : des îles qui sont pas des éléments de la page

  function installer() {
    gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return false;
    try { prog = relier(gl, compiler(gl, FOND)); } catch (e) { console.error('Fond sestodélique :', e.message); return false; }
    grandTriangle(gl);
    gl.useProgram(prog.pr);
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) {
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array([900]));
    // les faces du sesto-sol arrivent plus tard, une à la fois (voir sestosol.js)
    tetes = gl.createTexture(); nbTetes = 0;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tetes);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R8, 128, 160, MAX_TETES);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl['TEXTURE_' + k], gl[v]);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(prog.u.uLettres, 0); gl.uniform1i(prog.u.uTetes, 1);
    clartes.forEach(poserTete);
    return true;
  }

  const clartes = [];                     // gardées pour quand la carte graphique perd la mémoire
  function poserTete(d, i) {
    gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 128, 160, 1, gl.RED, gl.UNSIGNED_BYTE, d);
    gl.activeTexture(gl.TEXTURE0); nbTetes = Math.max(nbTetes, i + 1);
  }
  // Le champ de distance des lettres aimantées, refait quand on en déplace une
  function mesurerTitre() {
    titreSale = false;
    const lettres = [...document.querySelectorAll('.aimants .lettre')].map(el => ({ el, b: el.getBoundingClientRect() }));
    const h1 = $('aimants').getBoundingClientRect(), y0 = scrollY;
    const pres = lettres.filter(({ b }) => b.right > h1.left - 260 && b.left < h1.right + 260 && b.bottom > h1.top - 260 && b.top < h1.bottom + 260);
    lettresLoin = lettres.filter(l => !pres.includes(l)).map(l => l.el);
    if (!pres.length) { cadre = [0, -1e5, 1, 1]; return; }
    const M = 130, g = Math.min(...pres.map(l => l.b.left)) - M, d = Math.max(...pres.map(l => l.b.right)) + M;
    const R = Math.min(tire ? .3 : .5, (tire ? 420 : 760) / (d - g));   // en brouillon pendant qu'on traîne une lettre, pis sur un écran géant
    const ht = Math.min(...pres.map(l => l.b.top)) - M, bs = Math.max(...pres.map(l => l.b.bottom)) + M;
    const l = Math.ceil((d - g) * R), h = Math.ceil((bs - ht) * R);
    const cv = new OffscreenCanvas(l, h), x = cv.getContext('2d', { willReadFrequently: true });
    const famille = getComputedStyle(pres[0].el).fontFamily;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    for (const { el, b } of pres) {
      x.font = `${getComputedStyle(el).fontSize} ${famille}`;   // les mots sont pas tous de la même grosseur
      const m = x.measureText('E'), base = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      x.setTransform(R, 0, 0, R, (b.left + b.width / 2 - g) * R, (b.top + b.height / 2 - ht) * R);
      x.rotate(angle(el));
      x.fillText(el.textContent, 0, base);
    }
    const px = x.getImageData(0, 0, l, h).data, alpha = new Uint8Array(l * h);
    for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3];
    const champ = champDistance(alpha, l, h, tire ? 1 : 2);
    for (let i = 0; i < champ.length; i++) champ[i] /= R;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, l, h, 0, gl.RED, gl.FLOAT, champ);
    cadre = [g, ht + y0, d - g, bs - ht];
  }
  const loupe = el => el.currentCSSZoom ?? 1;          // offsetWidth oublie la loupe des grands écrans
  const angle = el => { const r = getComputedStyle(el).rotate; return r && r !== 'none' ? parseFloat(r) * Math.PI / 180 : 0; };

  // Les formes visibles, qui suivent leur élément avec un peu de mou : ça fait gélatine
  function placerFormes(k, t) {
    if (t - anglesA > (jeu.hote ? 250 : 900)) { anglesA = t; candidats = [...(jeu.hote ? jeu.hote.querySelectorAll('.forme') : document.querySelectorAll(FORMES))]; candidats.forEach(el => { const e = etats.get(el); if (e) e.a = angle(el); }); }
    let n = 0;
    for (const el of lettresLoin.length && !jeu.hote ? [...candidats, ...lettresLoin] : candidats) {
      if (n === MAX_FORMES) break;
      const b = el.getBoundingClientRect();
      if (!b.width || b.bottom < -130 || b.top > innerHeight + 130) { etats.delete(el); continue; }
      const x = b.left + b.width / 2, y = b.top + b.height / 2, z = loupe(el) / 2, l = el.offsetWidth * z, h = el.offsetHeight * z;
      let e = etats.get(el);
      if (!e) etats.set(el, e = { x, y, l, h, a: angle(el) });
      else { e.x += (x - e.x) * k; e.y += (y - e.y) * k; e.l += (l - e.l) * k; e.h += (h - e.h) * k; }
      formes.set([e.x, e.y, e.l, e.h], n * 4);
      tours.set([Math.cos(e.a), Math.sin(e.a), el.classList.contains('ronde') ? 1 : 0], n * 3);
      n++;
    }
    for (const [x, y, l, h, a = 0] of (!jeu.hote && crochets.formes?.()) || []) {
      if (n === MAX_FORMES) break;
      formes.set([x, y, l, h], n * 4); tours.set([Math.cos(a), Math.sin(a), 1], n++ * 3);
    }
    return n;
  }

  function dimensionner() {
    const l = Math.round(c.clientWidth * finesse()), h = Math.round(c.clientHeight * finesse());
    if (l && (c.width !== l || c.height !== h)) { c.width = l; c.height = h; gl.viewport(0, 0, l, h); }
  }

  function image(t) {
    boucle = requestAnimationFrame(image);
    if (!c.clientWidth) return;            // caché : la réalité est à 100 %
    // au repos, une image sur deux suffit
    const calme = t - activite > 1200 && !jeu.hote;
    sauter = !sauter;
    if (calme && sauter && !mouvementReduit) return;
    const dt = Math.min(.1, (t - avant) / 1000); avant = t;
    if (crochets.son) etat.son = crochets.son();
    if (api.fige) { temps += mouvementReduit ? 0 : dt * (.25 + .75 * dose); gl.uniform1f(prog.u.uT, temps); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }   // la porte du frigo vire (porte.js)
    regul.image(calme && !mouvementReduit ? dt / 2 : dt);
    if (!mouvementReduit) {
      jeu.energie += (jeu.cible - jeu.energie) * Math.min(1, dt * 2.5);
      jeu.phase += dt * jeu.vitesse * (.2 + .7 * jeu.energie);
      temps += dt * (1 + etat.son * .8) * (jeu.hote ? jeu.vitesse * (1 + jeu.energie) : .25 + .75 * dose);
    }
    etat.oeil += (etat.oeilCible - etat.oeil) * Math.min(1, dt * 3.2);
    const ks = Math.min(1, dt * 11);
    souris.x += (souris.vx - souris.x) * ks; souris.y += (souris.vy - souris.y) * ks;
    souris.p += (souris.cible - souris.p) * Math.min(1, dt * 5);
    dimensionner();
    if (titreSale && !jeu.hote) mesurerTitre();
    const o = c.getBoundingClientRect().top, u = prog.u, n = placerFormes(mouvementReduit ? 1 : Math.min(1, dt * 24), t);
    gl.uniform2f(u.uTaille, c.clientWidth, c.clientHeight);
    gl.uniform1f(u.uEch, c.width / c.clientWidth);
    gl.uniform1f(u.uT, temps);
    gl.uniform1f(u.uDose, jeu.hote ? 1 : dose);
    gl.uniform1f(u.uDefil, scrollY);
    gl.uniform1f(u.uSol, jeu.hote ? 1e6 : $('soussol').getBoundingClientRect().top - o);
    gl.uniform1f(u.uDim, jeu.hote ? 1e6 : $('dimension').getBoundingClientRect().top - o);
    gl.uniform1f(u.uBas, jeu.hote ? 1e6 : $('sestosol').getBoundingClientRect().top - o);
    gl.uniform1f(u.uMarais, jeu.hote ? 1e6 : $('marais').getBoundingClientRect().top - o);
    gl.uniform1f(u.uNbTetes, nbTetes);
    gl.uniform1f(u.uJeu, jeu.hote ? 1 : 0);
    if (jeu.hote) {
      const b = (jeu.centre || jeu.hote).getBoundingClientRect();
      gl.uniform2f(u.uCentre, b.left + b.width / 2, b.top + b.height / 2 - o);
      gl.uniform1f(u.uEnergie, jeu.energie); gl.uniform1f(u.uPhase, jeu.phase); gl.uniform1f(u.uSpirale, jeu.spirale);
      gl.uniform3fv(u.uEncres, jeu.encres);
    }
    gl.uniform1f(u.uSon, etat.son);
    gl.uniform1f(u.uDelire, etat.delire);
    gl.uniform1f(u.uOeil, etat.oeil);
    pique.a += dt; gl.uniform2i(u.uPique, pique.x, pique.y); gl.uniform1f(u.uPiqueA, pique.a);
    gl.uniform3f(u.uSouris, souris.x, souris.y - o, souris.p);
    const clair = racine.dataset.theme === 'light';
    gl.uniform1f(u.uClair, clair ? 1 : 0);
    gl.uniform3fv(u.uCalme, clair ? [.647, .875, .902] : [.051, .247, .286]);
    const g = new Float32Array(15).fill(-1);
    gouttes.forEach((q, i) => { q.age += dt; g.set([q.x, q.y - o, q.age], i * 3); });
    while (gouttes[0]?.age > 4) gouttes.shift();
    gl.uniform3fv(u.uGouttes, g);
    const bm = $('mot').getBoundingClientRect();
    if (!jeu.hote && bm.bottom > -200 && bm.top < innerHeight + 200) { crochets.image?.(temps, bm); gl.uniform4f(u.uMot, bm.left, bm.top - o, bm.width, bm.height); }
    else gl.uniform4f(u.uMot, 0, 0, 0, 0);
    gl.uniform1i(u.uNb, n);
    gl.uniform4fv(u.uFormes, formes);
    gl.uniform3fv(u.uTours, tours);
    if (jeu.hote) gl.uniform4f(u.uCadre, 0, -1e5, 1, 1);
    else gl.uniform4f(u.uCadre, cadre[0] - scrollX, cadre[1] - scrollY - o, cadre[2], cadre[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function partir() { if (!boucle && prog && (dose || jeu.hote) && !document.hidden && !document.querySelector('#trip[open], #dehors[open]')) { avant = performance.now(); sauter = false; image(avant); } }
  function arreter() { cancelAnimationFrame(boucle); boucle = 0; }

  document.body.prepend(c);
  const pret = installer();
  if (!pret) { c.remove(); racine.classList.add('sans-gl'); }
  else {
    const vivre = () => { activite = performance.now(); };
    addEventListener('pointermove', e => { souris.vx = e.clientX; souris.vy = e.clientY; if (!souris.cible) { souris.x = e.clientX; souris.y = e.clientY; } souris.cible = 1; vivre(); }, { passive: true });
    addEventListener('pointerdown', e => { souris.vx = e.clientX; souris.vy = e.clientY; souris.cible = 1; api.goutte(e.clientX, e.clientY); vivre(); }, { passive: true });
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') souris.cible = 0; }, { passive: true });
    document.addEventListener('pointerleave', () => { souris.cible = 0; });
    addEventListener('scroll', vivre, { passive: true });
    addEventListener('resize', () => { titreSale = true; });
    document.fonts.ready.then(() => { titreSale = true; });
    document.fonts.addEventListener?.('loadingdone', () => { titreSale = true; });
    $('aimants').addEventListener('pointermove', e => { if (e.buttons) tire = titreSale = true; }, { passive: true });
    addEventListener('pointerup', () => { if (tire) { tire = false; titreSale = true; } }, { passive: true });
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); arreter(); });
    c.addEventListener('webglcontextrestored', () => { titreSale = true; if (installer()) partir(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? arreter() : partir(); });
  }
  const api = {
    pret, etat, crochets, canevas: c, partir, arreter, fige: false,
    // 0 : le frigo ordinaire, pis la carte graphique se repose. 1 : tout est liquide
    set dose(v) { dose = v; activite = performance.now(); dose ? partir() : arreter(); },
    get dose() { return dose; },
    titreBouge() { titreSale = true; },
    // Déménage derrière un jeu ; sans rien, le fond revient derrière la page
    loger(hote = null, { encres, spirale = 0 } = {}) {
      if (!pret) return;
      (hote || document.body).prepend(c);
      Object.assign(jeu, { hote, spirale, centre: null, energie: 0, cible: 0, vitesse: 1 });
      if (encres) this.encrer(encres);
      anglesA = -1e9; etats = new WeakMap(); titreSale = true; gouttes.length = 0;
      if (!hote && !dose) arreter(); else partir();
    },
    encrer(liste) { liste.forEach((h, i) => jeu.encres.set([1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255), i * 3)); },
    regler(v) { Object.assign(jeu, v); },           // { cible, vitesse, spirale, centre }
    // Deux ronds dans l'eau par seconde, pas plus : cliquer comme un malade doit pas faire clignoter l'écran
    goutte(x, y) {
      const t = performance.now();
      if (mouvementReduit || t - derniereGoutte < 480) return;
      derniereGoutte = t;
      if (gouttes.length > 4) gouttes.shift();
      gouttes.push({ x, y, age: 0 });
    },
    tete(i, clarte) { clartes[i] = clarte; if (pret) poserTete(clarte, i); },
    piquer(x, y) { Object.assign(pique, { x, y, a: 0 }); },
    get temps() { return temps; },
    get echelle() { return finesse(); }, get jeu() { return jeu; },
  };
  return api;
})();

// ── Le mot-symbole : chaque point des lettres est placé entre deux courbes qui ondulent ──
const PISTES = (() => {
  const res = {};
  for (const [c, { l, d }] of Object.entries(LETTRES_MOT)) {
    const sous = [];
    let x = 0, y = 0, x0 = 0, y0 = 0, ligne;
    const vers = (n, f) => { for (let i = 1; i <= n; i++) ligne.push(...f(i / n)); };
    for (const [, t, s] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
      const v = s.trim().split(/\s+/).map(Number), ax = x, ay = y;
      if (t === 'M') { sous.push(ligne = [v[0], v[1]]); [x, y] = [x0, y0] = v; continue; }
      const [bx, by] = t === 'Z' ? [x0, y0] : v.slice(-2);
      const n = t === 'Z' || t === 'L' ? Math.max(1, Math.ceil(Math.abs(bx - ax) / 170)) : 5;
      vers(n, q => {
        const r = 1 - q;
        if (t === 'Q') return [r * r * ax + 2 * r * q * v[0] + q * q * bx, r * r * ay + 2 * r * q * v[1] + q * q * by];
        if (t === 'C') return [r ** 3 * ax + 3 * r * r * q * v[0] + 3 * r * q * q * v[2] + q ** 3 * bx, r ** 3 * ay + 3 * r * r * q * v[1] + 3 * r * q * q * v[3] + q ** 3 * by];
        return [ax * r + bx * q, ay * r + by * q];
      });
      [x, y] = [bx, by];
    }
    res[c] = { l: l ** .8, sous };
  }
  return res;
})();
function courbesMot(t) {
  const s = u => Math.sin(3.14159 * u);
  return {
    haut: u => .27 - .235 * s(u) + .035 * Math.sin(9 * u + t * .8),
    mil: u => .49 - .05 * s(u) + .05 * Math.sin(7 * u + 1 + t * .7),
    bas: u => .71 + .25 * s(u) + .03 * Math.sin(8 * u + 2 - t * .6),
  };
}
function cheminMot(mot, haut, bas, L, H, espace) {
  const g = [...mot].map(c => PISTES[c]), dispo = 1 - espace * (g.length - 1), total = g.reduce((s, a) => s + a.l, 0);
  let x = 0, s = '';
  for (const a of g) {
    const l = a.l / total * dispo;
    for (const p of a.sous) {
      for (let i = 0; i < p.length; i += 2) {
        const u = x + p[i] / 1000 * l, h = haut(u);
        s += (i ? 'L' : 'M') + (u * L).toFixed(1) + ' ' + ((h + (bas(u) - h) * p[i + 1] / 1000) * H).toFixed(1);
      }
      s += 'Z';
    }
    x += l + espace;
  }
  return s;
}
function dessinerMot(t, { width: L, height: H }) {
  if (!L || !H) return;
  const { haut, mil, bas } = courbesMot(t), svg = $('mot').querySelector('svg'), j = 7 / H;
  svg.setAttribute('viewBox', `0 0 ${L} ${H}`);
  const [a, b] = svg.querySelectorAll('path');
  a.setAttribute('d', cheminMot('SESTO', haut, u => mil(u) - j, L, H, .014));
  b.setAttribute('d', cheminMot('DÉLIQUE', u => mil(u) + j, bas, L, H, .012));
}
$('mot').innerHTML = '<svg aria-hidden="true"><path/><path/></svg>';
dessinerMot(0, $('mot').getBoundingClientRect());
Fond.crochets.image = dessinerMot;
addEventListener('resize', () => dessinerMot(0, $('mot').getBoundingClientRect()));

// ── La connexion à la réalité ────────────────────────────────
// Un curseur : à droite, le frigo ordinaire ; à gauche, plus rien de solide. Tout se mélange
// entre les deux à partir d'une seule valeur, la dose (--d dans les feuilles de style, uDose
// dans le fond). Si on y touche pas, la réalité baisse toute seule en descendant.
const Realite = (() => {
  const b = $('realite'), curseur = $('curseur'), bulle = $('curseurBulle'), depart = performance.now();
  const ETATS = [[99.5, 'Frigo ordinaire. Plate, mais sécuritaire.'], [85, 'Le frigo fait un drôle de bruit.'], [68, 'Les couleurs se réveillent.'], [52, 'T\'es-tu correct ?'], [47, 'Ni icitte, ni ailleurs.'],
    [32, 'Le plancher est mou.'], [15, 'Allo, le mur.'], [1, 'Même les photos fondent.'], [-1e9, 'Y\'a pus personne au volant.']];
  const PANNES = [[45, 'La réalité grésille. T\'as perdu une barre.'], [12, 'Panne de réalité dans ton secteur. Rétablissement prévu : bientôt, qu\'y disent.'], [-40, 'Tu captes une autre réalité. Y parlent en pogo.'], [-82, 'Sesto.']];
  const garde = memoire.lire('sestoRealite', null);
  // le choix de la personne, de 0 à 100 ; null si la réalité se débrouille toute seule
  let choix = garde === 'calme' ? 100 : Number.isFinite(garde) ? Math.max(0, Math.min(100, garde)) : matchMedia('(prefers-contrast: more)').matches ? 100 : null;
  let zero = false, annonce = false, montre = 100, bonus = 0, sonne = false, palier = 0, boucle = 0, avant = 0, affiche, chute = 0, sens = 0, virage = 0;
  function seule() {
    const s = $('soussol').getBoundingClientRect().top + scrollY - 200, h = racine.scrollHeight - innerHeight, y = scrollY, fuite = bonus + (performance.now() - depart) / 20000;
    if (y < s && !sonne) return Math.max(15.5, 21 - 4 * y / s - fuite);       // les photos du frigo restent des photos
    return 12 - 100 * Math.max(0, (y - s) / Math.max(1, h - s)) - fuite;
  }
  const cible = () => choix ?? seule();
  // le grand titre change de police une lettre à la fois, dans le désordre
  const titre = $('grandTitre'), lettres = [...titre.textContent].map((l, i) => { const e = document.createElement('span'); e.textContent = l; e.seuil = .12 + .62 * (i * 7 % 22) / 22; return e; });
  titre.setAttribute('aria-label', titre.textContent);
  // Toucher à la racine, c'est faire recalculer le style de toute la page : --d y va par crans
  // de un sur cent, pis le reste va juste sur les morceaux qui s'en servent.
  const joint = curseur.parentElement, fondants = document.querySelectorAll('.moment, #frigo');
  const mots = document.createElement('span');
  mots.ariaHidden = 'true'; mots.append(...lettres);
  titre.replaceChildren(mots);
  function peindre() {
    const r = Math.round(montre), dose = Math.max(0, Math.min(1, (100 - montre) / 84)), parti = dose >= .5;
    racine.style.setProperty('--d', dose.toFixed(2));
    const fondu = Math.max(0, Math.min(1, (14 - montre) / 14));
    fondants.forEach(e => e.style.setProperty('--fondu', fondu.toFixed(2)));
    if (fondu) window.encrerFrigo?.();       // dans affiche.js, qui arrive un peu plus tard
    joint.style.setProperty('--r', Math.max(0, Math.min(1, montre / 100)).toFixed(4));
    racine.classList.toggle('reel', !dose);
    if (zero ? montre > 1.6 : montre < .5) { racine.classList.toggle('zero', zero = !zero); if (zero && !annonce) { annonce = true; setTimeout(() => { if (zero && !occupe()) toast('Zéro réalité. Tiens, y\'a une poignée su\'l bord.'); }, 900); } }      // la poignée du frigo (porte.js) sort juste à 0 %
    lettres.forEach(l => l.classList.toggle('folle', dose > l.seuil));
    if (parti !== delique()) racine.dataset.sesto = parti ? 'delique' : 'calme';
    Fond.etat.delire = Math.max(0, Math.min(1.4, (100 - montre) / 100));
    if (Fond.dose !== dose) Fond.dose = dose;
    if (r === affiche) return;
    affiche = r;
    const nom = ETATS.find(([v]) => montre >= v)[1];
    curseur.value = choix ?? r;              // sinon l'animation tirerait sur le curseur pendant qu'on le bouge
    curseur.setAttribute('aria-valuetext', `${String(r).replace('-', 'moins ')} %. ${nom}`);
    bulle.textContent = nom;
    b.lastElementChild.textContent = `${String(r).replace('-', '−')} %`;
    b.querySelectorAll('rect').forEach((x, i) => x.setAttribute('opacity', r > i * 25 ? 1 : .25));
    b.setAttribute('aria-pressed', !parti);
    b.setAttribute('aria-label', parti ? `Réalité : ${r} %. Se rebrancher d'un coup` : `Réalité : ${r} %. Décrocher d'un coup`);
    b.title = parti ? 'Trop intense ? Clique pour te rebrancher à la réalité.' : 'Réalité stable. Clique pour décrocher.';
    document.querySelector('meta[name="theme-color"]').content = '#' + [[13, 27], [63, 7], [73, 54]].map(([p, q]) => Math.round(p + (q - p) * dose).toString(16).padStart(2, '0')).join('');
    while (choix === null && palier < PANNES.length && r <= PANNES[palier][0]) {
      if (++palier === 2) trophee('deconnecte');
      else if (!occupe()) toast(PANNES[palier - 1][1]);
    }
  }
  // Une chute, c'est une suite d'étapes : [seconde, réalité]. null : là où elle est censée être.
  // À l'arrivée, ça pogne, ça lâche, ça repogne, ça lâche pour vrai.
  const ARRIVEE = [[0, 100], [.5, 92], [.8, 95], [1.7, 60], [2.1, 65], [3.6, null]];
  let etapes = ARRIVEE;
  const derouler = liste => { etapes = liste; chute = performance.now(); suivre(); };
  function tic(t) {
    boucle = 0;
    if (Fond.fige) { if (chute) chute += t - avant; avant = t; return suivre(); }      // dans le frigo, la réalité attend ; sinon, en ressortant, le décor changerait d'un coup sec
    const dt = Math.min(.1, (t - avant) / 1000), but = cible(); avant = t;
    if (chute) {
      const s = Math.max(0, (t - chute) / 1000), i = etapes.findIndex(([q]) => q > s);
      if (i < 0) { chute = 0; montre = but; }
      else { const [t0, v0] = etapes[i - 1], [t1, v1] = etapes[i], f = (s - t0) / (t1 - t0); montre = v0 + ((v1 ?? but) - v0) * f * f * (3 - 2 * f); }
    } else {
      // brasser le curseur comme un malade doit pas faire clignoter l'écran : quatre virages par seconde, pas plus
      const ecart = but - montre, vers = Math.sign(ecart);
      if (Math.abs(ecart) > 4 && vers !== sens) {
        if (t - virage < 250) return suivre();
        sens = vers; virage = t;
      }
      montre = Math.abs(ecart) < .08 || mouvementReduit ? but : montre + ecart * (1 - Math.exp(-dt * 5));
    }
    peindre();
    if (montre !== but || chute) suivre();
  }
  function suivre() { if (!boucle) { if (performance.now() - avant > 100) avant = performance.now() - 16; boucle = requestAnimationFrame(tic); } }
  function choisir(v) { choix = v; chute = 0; memoire.ecrire('sestoRealite', v === null ? 'non' : v); suivre(); }

  curseur.addEventListener('input', () => choisir(+curseur.value));
  curseur.addEventListener('change', () => {
    if (+curseur.value === 50) trophee('cloture');
    else if (+curseur.value === 0) son('Laser cheap');
  });
  b.addEventListener('click', () => {
    const vers = racine.dataset.sesto === 'delique';
    if (vers) toast('Réalité rebranchée. Ça va être plate, tu vas voir.');
    else { bonus = 0; sonne = false; toast('Connexion à la réalité perdue. Bonne chance.'); }
    choisir(vers ? 100 : null);
  });
  document.addEventListener('click', e => { if (e.target.closest('button')) bonus += .3; }, { passive: true });
  setInterval(() => { if (!document.hidden && choix === null && !chute && racine.classList.contains('parti')) suivre(); }, 700);
  addEventListener('scroll', () => { if (choix === null && racine.classList.contains('parti')) suivre(); }, { passive: true });
  // À l'arrivée, le frigo est normal pendant une seconde. Une.
  const partir = tout => { racine.classList.add('parti'); if (tout) { montre = cible(); peindre(); } else derouler(ARRIVEE); };
  if (choix !== null) partir(true);
  else { peindre(); document.fonts.ready.then(() => setTimeout(() => { if (choix === null) partir(mouvementReduit || scrollY > 900); }, mouvementReduit ? 0 : 1000)); }
  return { baisser(n) { bonus += n; sonne = true; choisir(null); }, choisir,
    // la zapette joue avec le curseur, pis elle le remet où il était
    derailler() { if (!chute && !mouvementReduit) derouler([[0, montre], [1.6, 100], [3.2, 0], [4.6, 80], [6, 5], [7.4, null]]); },
    get niveau() { return montre; }, get choix() { return choix; } };
})();

// Le grand œil : de temps en temps, le fond te regarde
async function grandOeil() {
  if (!Fond.pret || !delique() || mouvementReduit || Fond.etat.oeilCible) return;
  Fond.etat.oeilCible = 1; await pause(4200);
  Fond.etat.oeilCible = .04; await pause(650);
  Fond.etat.oeilCible = 1; await pause(2200);
  Fond.etat.oeilCible = 0;
}
setInterval(() => { if (!occupe()) grandOeil(); }, 74000);
