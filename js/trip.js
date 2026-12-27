'use strict';
// Le Grand Trip : six portes, chacune dessinée par sa propre formule, pis un pogo au bout.
// Rien ne clignote : tout glisse lentement, et la sortie est toujours visible.
const COMMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
out vec4 sortie;
uniform vec2 uTaille, uSouris;            // canevas en pixels ; souris dans le repère de la scène
uniform float uT, uAge, uOuv, uSon, uParle;
uniform int uNb;
uniform sampler2DArray uFaces;            // les sestos ; alpha = clarté égalisée, pour les quatre encres
${ENCRES}
const vec3 ROSE = vec3(1., .561, .690), BRUN = vec3(.290, .137, .043);
float PX;                                 // un pixel, dans le repère de la scène
${OEIL}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float hache(int n) { uint h = uint(n) * 374761393u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return float(h & 65535u) / 65535.; }
int tour(int k, int n) { return ((k % n) + n) % n; }
vec3 bande(float v, float fl, vec3 a, vec3 b) { return mix(a, b, smoothstep(1. - fl, 1., fract(v))); }
// Pose une encre là où d est négatif
vec3 poser(vec3 fond, vec3 encre, float d, float e) { return mix(encre, fond, smoothstep(-e, e, d)); }
vec3 teinte(int k) {
  k = tour(k, 7);
  return k == 0 ? MAGENTA : k == 1 ? FEU : k == 2 ? ORANGE : k == 3 ? JAUNE : k == 4 ? TURQUOISE : k == 5 ? SARCELLE : PRUNE;
}
vec3 encre(int p, int k) {
  p = tour(p, 6);
  if (k == 0) return p == 5 ? PRUNE : NUIT;
  if (k == 1) return p == 0 ? MAGENTA : p == 1 ? SARCELLE : p == 2 ? PRUNE : p == 3 ? FEU : p == 4 ? SARCELLE : MAGENTA;
  if (k == 2) return p < 2 ? ORANGE : p == 2 ? ROSE : p == 4 ? TURQUOISE : JAUNE;
  return CREME;
}
// Clarté d'un sesto (0 à 1), et ce qu'elle varie sur un pixel. e = taille d'un pixel sur la photo
vec2 clarte(vec2 uv, int n, vec2 e) {
  float c = float(tour(n, uNb));
  vec2 dx = vec2(e.x, 0.), dy = vec2(0., e.y);
  float l = textureGrad(uFaces, vec3(uv, c), dx, dy).a;
  return vec2(l, clamp(abs(textureGrad(uFaces, vec3(uv + dx, c), dx, dy).a - l) + abs(textureGrad(uFaces, vec3(uv + dy, c), dx, dy).a - l), .008, .2) * .8);
}
vec3 encrer(vec2 l, vec3 a, vec3 b, vec3 c, vec3 d) {
  vec3 r = mix(a, b, smoothstep(.25 - l.y, .25 + l.y, l.x));
  r = mix(r, c, smoothstep(.5 - l.y, .5 + l.y, l.x));
  return mix(r, d, smoothstep(.77 - l.y, .77 + l.y, l.x));
}
vec3 encrer(vec2 l, int pal) { return encrer(l, encre(pal, 0), encre(pal, 1), encre(pal, 2), encre(pal, 3)); }
vec3 sesto(vec2 uv, int n, int pal, vec2 e) { return encrer(clarte(uv, n, e), pal); }
vec2 marbre(vec2 w, float t) {
  for (float i = 1.; i < 5.; i++) w += vec2(sin(w.y * 1.35 * i + t * .31 + i * 1.7), cos(w.x * 1.25 * i - t * .23 + i * 2.3)) * .62 / i;
  return w;
}
vec3 scene(vec2 p);
void main() {
  float m = min(uTaille.x, uTaille.y);
  vec2 p = (2. * gl_FragCoord.xy - uTaille) / m;
  PX = 2. / m;
  // la porte suivante s'ouvre comme une bulle molle par-dessus l'ancienne, bordée de foncé : un anneau pâle ferait un éclair de plus au passage
  float b = -9.;
  if (uOuv < 1.) {
    float a = atan(p.y, p.x), R = uOuv * uOuv * (length(uTaille) / m * 1.16 + .3);
    b = length(p) - R * (1. + .07 * sin(a * 5. + uT * 1.7) + .05 * sin(a * 3. - uT * 1.1));
    if (b > 0.) discard;
  }
  vec3 c = scene(p);
  c = poser(c, NUIT, -.11 - b, PX); c = poser(c, PRUNE, -.09 - b, PX); c = poser(c, NUIT, -.02 - b, PX);
  sortie = vec4(c, 1.);
}
`;

// Porte 1 : trois miroirs, un mur de portraits qui se promène en arrière, pis des billes
const KALEIDOSESTO = `
vec3 scene(vec2 p) {
  p -= uSouris * .1;
  float r = length(p), z = 1.2 + .22 * sin(uT * .11), e = PX * z;
  vec2 q = rot(uT * .05 + .3 * sin(r * 1.6 - uT * .27)) * p * z + vec2(0., -1.);
  float bord = 9.;
  for (int i = 0; i < 9; i++) for (int k = 0; k < 3; k++) {
    float a = float(k) * 2.0943951 + 1.5707963; vec2 n = vec2(cos(a), sin(a));
    q -= 2. * max(0., dot(q, n) - .5) * n;
  }
  for (int k = 0; k < 3; k++) { float a = float(k) * 2.0943951 + 1.5707963; bord = min(bord, .5 - dot(q, vec2(cos(a), sin(a)))); }
  float anneau = r * 1.15 - uT * .11 + .06 * sin(atan(p.y, p.x) * 6. + uT * .3);
  int pal = int(floor(anneau));
  vec2 s = rot(uT * .06) * q * .95 + vec2(uT * .05, .5 * sin(uT * .083)), c = floor(s), f = s - c, g = min(f, 1. - f);
  vec3 col = sesto(vec2(f.x, 1. - f.y), int(c.x) * 5 + int(c.y) * 11 + 100, pal, vec2(e * .95));
  col = poser(col, NUIT, min(g.x, g.y) - .05, e);
  col = poser(col, teinte(pal + 2), min(g.x, g.y) - .036, e);
  for (int i = 0; i < 6; i++) {
    float h = hache(i + 40), d;
    vec2 b = .38 * vec2(sin(uT * (.1 + .08 * h) + h * 9.), cos(uT * (.12 + .06 * h) + h * 17.));
    d = length(q - b) - .05 - .07 * h;
    col = poser(col, NUIT, d - .015, e);
    col = poser(col, teinte(i * 2 + pal), d, e);
    col = poser(col, CREME, length(q - b + vec2(.022, -.026)) - .014, e);
  }
  col = poser(col, NUIT, bord - .009, e);
  float fa = fract(anneau);
  col = poser(col, NUIT, min(fa, 1. - fa) / 1.15 - .018, PX);
  return col;
}`;

// Porte 2 : le tunnel. Une seule voie ouverte.
const TUNNEL = `
const vec2 DEMI = vec2(1.9, 1.05);
const float FOC = 1.15, VIT = 1.15;      // l'heure de pointe. Plus vite, les murs clignotent
vec2 axe(float w) { return vec2(sin(w * .061) * 3.4 + sin(w * .023) * 4., sin(w * .047) * 1.4); }
vec2 centre(float z) { float w = uT * VIT; return axe(w + z) - axe(w) - (axe(w + .5) - axe(w - .5)) * z; }
float section(vec2 q) { q = abs(q) / DEMI; q = q * q * q; return pow(dot(q, q), 1. / 6.); }
vec3 mur(int k) { k = tour(k, 6); return k == 0 ? PRUNE : k == 1 ? MAGENTA : k == 2 ? FEU : k == 3 ? ORANGE : k == 4 ? FEU : MAGENTA; }
vec3 cone(vec3 col, vec2 q, float e, float h) {
  float t = clamp(q.y / .82, 0., 1.), d = max(abs(q.x) - mix(.23, .05, t), max(-q.y, q.y - .82)), s = max(abs(q.x) - .33, abs(q.y - .035) - .035);
  col = poser(col, NUIT, min(d, s) - .035, e);
  vec3 c = poser(FEU, CREME, abs(q.y - .3) - .06, e);
  c = poser(c, CREME, abs(q.y - .66) - .035, e);
  // y'a quelqu'un là-dedans
  for (float k = -1.; k < 2.; k += 2.) {
    vec2 o = q - vec2(k * .058, .475);
    c = poser(c, CREME, length(o) - .052, e);
    c = poser(c, NUIT, length(o - .02 * vec2(sin(uT * .7 + h * 9.), cos(uT * .5 + h * 5.))) - .025, e);
  }
  col = poser(col, c, d, e);
  return poser(col, FEU, s, e);
}
vec3 scene(vec2 p) {
  p = rot(.05 * sin(uT * .21)) * p - uSouris * .06;
  p.y += .1;
  float z = 2.;
  for (int i = 0; i < 9; i++) z = mix(z, clamp(FOC / max(section(p - FOC * centre(z) / z), .001), .25, 24.), .75);   // plus loin que ça, c'est la lumière
  vec2 o = p * z / FOC - centre(z), no = abs(o / DEMI);
  float w = z + uT * VIT, fw = clamp(fwidth(w), .0005, 4.), ez = z * PX / FOC;
  float v = w * .36 + .4 * sin(o.y * 2.4 + w * .35) + .3 * sin(o.x * 1.4 - uT * .2);
  int k = int(floor(v));
  vec3 col = bande(v, clamp(fw * .5, .012, .6), mur(k), mur(k + 1));
  // les murs : une galerie de sestos
  float u = (fract(w / 4.6) - .5) * 4.6;
  int id = int(floor(w / 4.6)) * 2 + (o.x > 0. ? 1 : 0);
  vec2 q = vec2(o.x > 0. ? -u : u, o.y - .04);
  // de proche, le cadre et les quatre encres ont la même clarté : ça vibre au lieu de clignoter quand on passe à côté
  float recul = smoothstep(1.7, 2.7, z); vec3 trait = mix(SARCELLE, NUIT, recul);
  vec2 cl = clarte(vec2(q.x, -q.y) / 1.5 + .5, id * 5 + 60, vec2(max(fw, ez), ez) / 1.5);
  vec3 portrait = mix(encrer(cl, SARCELLE, MAGENTA, FEU, vec3(.85, .42, .02)), encrer(cl, id), recul);
  float cadre = max(abs(q.x), abs(q.y)) - .74;
  vec3 mu = poser(col, trait, cadre - .15, max(fw, ez));
  mu = poser(mu, mix(MAGENTA, JAUNE, recul), cadre - .1, max(fw, ez));
  mu = poser(mu, trait, cadre - .03, max(fw, ez));
  mu = poser(mu, portrait, cadre, max(fw, ez));
  // la route
  vec3 ro = mix(NUIT, vec3(.17, .05, .30), smoothstep(-.1 - fw, .1 + fw, sin(w * 1.1 + 2. * sin(o.x * 2.2 + uT * .3))));
  ro = mix(ro, JAUNE, (1. - smoothstep(.05, .05 + ez, abs(o.x))) * smoothstep(.5 - fw * .4, .5 + fw * .4, abs(fract(w / 3.) - .5) * 2.));
  ro = poser(ro, CREME, abs(abs(o.x) - 1.5) - .035, ez);
  // le plafond
  vec3 pl = poser(col, NUIT, abs(abs(o.x) - .62) - .2, ez);
  pl = poser(pl, CREME, abs(abs(o.x) - .62) - .13, ez);
  col = no.x > no.y ? mu : o.y < 0. ? ro : pl;
  col = poser(col, NUIT, abs(no.x - no.y) - .035, ez);
  // la lumière au bout (c'est un autre tunnel)
  col = mix(col, NUIT, smoothstep(17., 17.6, z)); col = mix(col, CREME, smoothstep(20., 20.8, z));
  for (int i = 2; i >= 0; i--) {
    float zi = float(i + 1) * 8. - mod(uT * VIT, 8.), s = FOC / zi, e = PX / s;
    if (zi < .7 || zi > 17.) continue;
    for (float k2 = -1.; k2 < 2.; k2 += 2.) {
      vec2 c = p / s - centre(zi) - vec2(k2 * .85, .62);
      float bt = max(abs(c.x) - .3, abs(c.y) - .24);
      col = poser(col, JAUNE, bt - .045, e); col = poser(col, NUIT, bt, e);
      float x = max(abs(abs(c.x) - abs(c.y)) - .05, max(abs(c.x), abs(c.y)) - .17);
      float f = min(max(abs(c.x) - .045, abs(c.y - .06) - .1), max(abs(c.x) - .17 - (c.y + .02), c.y + .02));
      col = k2 < 0. ? poser(col, FEU, x, e) : poser(col, TURQUOISE, f, e);
    }
  }
  for (int i = 6; i >= 0; i--) {
    float zi = float(i + 1) * 2.6 - mod(uT * VIT, 2.6), s = FOC / zi;
    if (zi < .55 || zi > 17.) continue;
    float h = hache(int(floor(uT * VIT / 2.6)) + i);
    col = cone(col, p / s - centre(zi) - vec2(-.95 + .5 * (h - .5), -DEMI.y), PX / s, h);
  }
  return col;
}`;

// Porte 3 : une lampe à lave, vue de l'intérieur
const LAVE = `
vec3 cire(int k) { k = tour(k, 5); return k == 0 ? FEU : k == 1 ? ORANGE : k == 2 ? JAUNE : k == 3 ? ORANGE : MAGENTA; }
vec3 huile(int k) { k = tour(k, 6); return k == 0 ? NUIT : k == 1 ? PRUNE : k == 2 ? SARCELLE : k == 3 ? TURQUOISE : k == 4 ? SARCELLE : PRUNE; }
vec3 scene(vec2 p) {
  vec2 H = uTaille / min(uTaille.x, uTaille.y);
  float f = 0., fort = 0., second = 0., ray = 1.; int id = 0; vec2 loc = vec2(9.);
  for (int i = 0; i < 12; i++) {
    float h = hache(i * 7 + 1), g = hache(i * 7 + 2), r = (.22 + .2 * h) * (H.x > 1.2 ? 1.15 : .95);
    float ph = uT * (.16 + .13 * g) + h * 40.;
    float col = (float(i) + .5) / 12. * 2. - 1.;
    vec2 c = vec2(col * H.x * .95 + .14 * sin(uT * .23 + g * 20.), -sin(ph) * (H.y + r * .4)), q = p - c;
    if (i == 0) q -= vec2(uSouris - c) * .35;                       // une bulle suit la souris, sans se presser
    float et = 1. + .16 * cos(ph) * cos(ph); q *= vec2(et, 1. / et);  // s'étire en montant
    float a = r * r / (dot(q, q) + 1e-4), b = a * a;
    f += b;
    if (b > fort) { second = fort; fort = b; id = i; loc = q / r; ray = r; } else second = max(second, b);
  }
  vec2 m = marbre(p * 1.1 + vec2(0., -uT * .05), uT * .7);
  float mm = sin(m.x * 1.6) + cos(m.y * 1.4);
  float vh = log(f + .004) * 1.05 + mm * .55 - uT * .16; int kh = int(floor(vh));
  vec3 col = bande(vh, clamp(fwidth(vh) * 1.3, .01, .5), huile(kh), huile(kh + 1));
  float d = (1. - f) / max(fwidth(f), 1e-4) * PX * .75;             // distance au bord de la cire
  col = poser(col, NUIT, d - .022, PX);
  float vc = p.y * 1.5 + mm * .5 + uT * .1; int kc = int(floor(vc));
  vec3 ci = bande(vc, clamp(fwidth(vc) * 1.3, .01, .5), cire(kc), cire(kc + 1));
  // chaque bulle a son sesto
  float rl = length(loc), e = PX / ray;
  ci = poser(ci, NUIT, rl - .8, e); ci = poser(ci, CREME, rl - .76, e); ci = poser(ci, NUIT, rl - .71, e);
  vec2 uv = rot(.18 * sin(uT * .4 + float(id))) * loc;
  if (rl < .72) ci = poser(ci, sesto(vec2(uv.x, -uv.y) * .6 + .5, id * 5 + int(floor(uT / 40.)), id + 1, vec2(e * .6)), rl - .68, e);
  if (second > 1.6) ci = poser(ci, NUIT, max((pow(second, -.25) - rl) * .5 - .022, rl - .8), e);   // deux bulles collées : un trait entre les deux
  return poser(col, ci, d, PX);
}`;

// Porte 4 : un sesto, dans un cadre, dans un sesto, dans un cadre
const MISEENABYME = `
const float K = 3.1;
vec3 tableau(vec2 q, int n, float e) {
  float b = max(abs(q.x), abs(q.y));
  vec2 s = rot(.05 * sin(uT * .3 + float(n) * 2.)) * (q + vec2(.17, -.16));
  vec3 c = sesto(vec2(s.x, -s.y) * .52 + .5, n * 7 + 3, n, vec2(e * .52));
  if (b > .8) {
    // la moulure : des perles, pis un filet
    float u = (abs(q.x) > abs(q.y) ? q.y : q.x), r = b - .9;
    float perle = length(vec2((fract(u * 7.) - .5) / 7., r)) - .05;
    vec3 m = tour(n, 2) == 0 ? ORANGE : TURQUOISE;
    m = poser(m, NUIT, perle - .014, e); m = poser(m, tour(n, 2) == 0 ? JAUNE : CREME, perle, e);
    m = poser(m, NUIT, abs(abs(q.x) - abs(q.y)) - .012, e);
    c = mix(c, m, smoothstep(.835 - e, .835 + e, b));
    c = poser(c, NUIT, abs(b - .825) - .016, e);
    c = poser(c, NUIT, abs(b - .985) - .02, e);
  }
  return c;
}
vec3 scene(vec2 p) {
  p -= uSouris * .08;
  float zoom = uT * .17, base = fract(zoom), a0 = .5 * sin(uT * .06);
  int n0 = int(floor(zoom));
  vec3 col = NUIT;
  for (int i = 0; i < 9; i++) {
    float x = float(i) - base, s = 9. * pow(K, -x), e = PX / s;
    vec2 q = rot(.42 * x + a0) * p / s + vec2(.47, -.47);
    float b = max(abs(q.x), abs(q.y));
    if (b < 1. + e) col = mix(tableau(q, n0 + i, e), col, smoothstep(1. - e, 1. + e, b));
  }
  return col;
}`;

// Porte 5 : la moutarde. Un ensemble de Julia avec un sesto pris dedans, à toutes les grandeurs
const MOUTARDE = `
vec3 mout(int k) {
  k = tour(k, 8);
  return k == 0 ? vec3(.851, .635, .106) : k == 1 ? JAUNE : k == 2 ? CREME : k == 3 ? JAUNE : k == 4 ? ORANGE : k == 5 ? FEU : k == 6 ? vec3(.478, .231, .055) : ORANGE;
}
vec3 scene(vec2 p) {
  // tout doux : au centre, chaque petit mouvement est multiplié par les répétitions, pis ça clignote vite
  float t = uT * .034 + .9, s = 1.18 + .16 * sin(uT * .09);
  vec2 z = rot(uT * .035) * (p - uSouris * .08) * s;
  // le long de la cardioïde, un peu en dehors : c'est là que ça frise
  vec2 c = 1.035 * vec2(.5 * cos(t) - .25 * cos(2. * t), .5 * sin(t) - .25 * sin(2. * t));
  vec2 piege = .34 * vec2(cos(uT * .06), sin(uT * .078)), dz = vec2(1., 0.);
  float n = 0., ech = 1.; bool pris = false; vec2 pq = vec2(0.); int gen = 0; float pe = 1.;
  for (int i = 0; i < 90; i++) {
    vec2 q = (z - piege) / .36;
    if (!pris && i > 0 && dot(q, q) < 1.) { pris = true; pq = q; gen = i; pe = PX * s * length(dz) / .36; }
    dz = 2. * vec2(z.x * dz.x - z.y * dz.y, z.x * dz.y + z.y * dz.x);
    z = vec2(z.x * z.x - z.y * z.y, 2. * z.x * z.y) + c;
    if (dot(z, z) > 400.) break;
    n++;
  }
  float l2 = dot(z, z), sn = l2 > 400. ? n - log2(log2(l2)) + 3.1 : 90.;
  float v = sqrt(max(sn, 0.)) * 3.4 - uT * .22, fl = clamp(fwidth(v) * 1.3, .01, 1.);
  int k = int(floor(v));
  vec3 col = bande(v, min(fl, .6), mout(k), mout(k + 1));
  // distance à la frontière : un trait d'encre, pas du bruit
  float dist = l2 > 400. ? .5 * sqrt(l2) * log(l2) / max(length(dz), 1e-6) / s : 0.;
  col = poser(col, NUIT, dist - .006, PX);
  if (l2 <= 400.) col = NUIT;
  if (pris) {
    float r = length(pq), e = clamp(pe, .001, .5);
    vec3 f = sesto(vec2(pq.x, -pq.y) * .55 + .5, gen * 3 + 2, gen + 3, vec2(e * .55));
    f = poser(BRUN, f, r - .82, e); f = mix(f, JAUNE, smoothstep(.86 - e, .86 + e, r) * (1. - smoothstep(.95 - e, .95 + e, r)));
    col = mix(col, f, (1. - smoothstep(1. - e, 1., r)) * (1. - smoothstep(.12, .3, pe)));
  }
  return col;
}`;

// Porte 6 : le Grand Pogo, enfin dégelé
const GRANDPOGO = `
float capsule(vec3 p, float a, float b, float r) { p.y -= clamp(p.y, a, b); return length(p) - r; }
float pogo(vec3 p) {
  vec3 q = p * 15. + 1.7 * sin(p.yzx * 6.3) + .9 * sin(p.zxy * 11.);       // une panure pas trop régulière
  return capsule(p, -.5, .85, .72) + .011 * sin(q.x) * sin(q.y) * sin(q.z);
}
float carte(vec3 p) { return min(pogo(p), capsule(p, -3.4, -1., .125)); }
vec3 dorure(float l, float e) {
  vec3 c = mix(vec3(.361, .165, .047), vec3(.659, .353, .110), smoothstep(.2 - e, .2 + e, l));
  c = mix(c, vec3(.816, .494, .180), smoothstep(.46 - e, .46 + e, l));
  c = mix(c, vec3(.925, .667, .365), smoothstep(.74 - e, .74 + e, l));
  return mix(c, vec3(1., .847, .608), smoothstep(.93 - e, .93 + e, l));
}
vec3 scene(vec2 p) {
  const float G = 1.85;
  p *= G; p.y += .12; float e = PX * G;
  float r = length(p), a = atan(p.y, p.x);
  // l'auréole : des rayons, des festons, pis tous les sestos qui tournent autour
  float ra = a / 6.2831853 * 28. + uT * .22 + .5 * sin(r * 1.7 - uT * .35);
  float fr = abs(fract(ra * .5) * 2. - 1.) - .5;
  float a2 = mod(a + 6.2831853, 6.2831853) / 6.2831853 * 28.;           // l'autre moitié du cercle : pas de couture à 180°
  vec3 col = mix(PRUNE, MAGENTA, smoothstep(-.5, .5, fr / max(min(fwidth(ra), fwidth(a2) + .02), 1e-4)));
  float fe = r - .09 * abs(sin(a * 9. + uT * .12));
  col = poser(col, NUIT, fe - 2.02, e); col = poser(col, SARCELLE, fe - 1.96, e); col = poser(col, TURQUOISE, fe - 1.84, e);
  col = poser(col, NUIT, fe - 1.71, e); col = poser(col, FEU, fe - 1.65, e); col = poser(col, ORANGE, fe - 1.52, e); col = poser(col, JAUNE, fe - 1.38, e); col = poser(col, CREME, fe - 1.2, e);
  for (int k = 0; k < 2; k++) {
    float R = k == 0 ? 2.5 : 3.55, N = k == 0 ? 12. : 17., t = uT * (k == 0 ? .07 : -.05), T = k == 0 ? .43 : .5;
    float s = (a + t) / 6.2831853 * N, i = floor(s + .5), b = i / N * 6.2831853 - t;
    vec2 q = p - R * vec2(cos(b), sin(b)); float d = length(q) - T;
    col = poser(col, NUIT, d - .06, e); col = poser(col, JAUNE, d - .035, e); col = poser(col, NUIT, d + .01, e);
    if (d < 0.) { int n = tour(int(i), int(N)); col = poser(col, sesto(vec2(q.x, -q.y) / T * .5 + .5, n + k * 7, n, vec2(e / T * .5)), d + .035, e); }
  }
  // la moutarde fait office d'auréole
  float hal = abs(length(p - vec2(0., .55)) - 1.22 - .07 * sin(atan(p.y - .55, p.x) * 14. + uT * .6)) - .075;
  col = poser(col, NUIT, hal - .045, e); col = poser(col, JAUNE, hal, e);

  // le pogo lui-même
  p.y += 4.6 * exp(-uAge * 1.15) - .035 * sin(uT * .8);
  float lac = .38 * sin(uT * .33) + uSouris.x * .3, tan2 = .1 * sin(uT * .27) - uSouris.y * .14;
  // le contour d'encre se calcule à plat : net, même si la panure est grumeleuse
  float co = cos(tan2), bord = min(length(p - vec2(0., clamp(p.y, -.5 * co, .85 * co))) - .72, length(p - vec2(0., clamp(p.y, -3.4 * co, -co))) - .125);
  col = poser(col, NUIT, bord - .05, e);
  if (bord < 0.) {
    vec3 o = vec3(p, 2.2), dir = vec3(0., 0., -1.); float t = 0., d = 1.;
    mat2 my = rot(lac), mx = rot(tan2);
    vec3 l;
    for (int i = 0; i < 44; i++) {
      l = o + dir * t; l.yz = mx * l.yz; l.xz = my * l.xz;
      d = carte(l);
      if (d < .002 || t > 4.) break;
      t += d * .9;
    }
    if (d < .012) {
      vec2 h = vec2(.004, -.004);
      vec3 n = normalize(h.xyy * carte(l + h.xyy) + h.yyx * carte(l + h.yyx) + h.yxy * carte(l + h.yxy) + h.xxx * carte(l + h.xxx));
      n.xz = n.xz * my; n.yz = n.yz * mx;                        // retour au repère de la caméra
      float lum = dot(n, normalize(vec3(-.5, .65, .75))) * .5 + .5;
      bool baton = pogo(l) > .02;
      vec3 c = baton ? mix(vec3(.62, .45, .25), vec3(.89, .76, .55), smoothstep(.5, .53, lum)) : dorure(lum, .012);
      if (!baton && l.z > 0.) {
        vec2 vers = clamp(uSouris * .8, -1., 1.);
        for (float k = -1.; k < 2.; k += 2.) {
          vec2 q = l.xy - vec2(k * .27, .42 + k * .015); float g = k < 0. ? .19 : .215;
          float cl = smoothstep(.985, 1., sin(uT * .9));       // cligne des deux yeux
          q.y /= 1. - .92 * cl;
          c = poser(c, NUIT, length(q) - g - .03, e); c = poser(c, CREME, length(q) - g, e);
          c = poser(c, NUIT, length(q - vers * .09 - vec2(-k * .02, 0.)) - .08, e);
          c = poser(c, CREME, length(q - vers * .09 - vec2(-k * .02 - .025, .03)) - .022, e);
          c = poser(c, vec3(.878, .36, .30), length((l.xy - vec2(k * .44, .1)) * vec2(1., 1.35)) - .085, e);
        }
        // la bouche s'ouvre quand il parle
        vec2 q = l.xy - vec2(0., .04); float y = q.y - 1.5 * q.x * q.x + .1, ouv = .012 + .1 * uParle * max(0., 1. - q.x * q.x / .055);
        float bo = max(abs(y + ouv * .5) - ouv - .012, abs(q.x) - .235);
        c = poser(c, NUIT, bo - .012, e);
        c = poser(c, MAGENTA, max(bo + .012, y + ouv * .55), e);
        // le troisième œil
        float o3 = smoothstep(2.6, 4.4, uAge) * (1. - .96 * smoothstep(.99, 1., sin(uT * .61 + 2.)));
        vec2 q3 = l.xy - vec2(0., .98);
        c = poser(c, NUIT, length(q3 * vec2(1., 1.5)) - .37 * smoothstep(1.8, 2.6, uAge), e);
        c = poser(c, TURQUOISE, length(q3 * vec2(1., 1.5)) - .34 * smoothstep(1.8, 2.6, uAge), e);
        if (o3 > .02) { vec4 oe = oeil(q3 * vec2(1., -1.), .29, o3, vers * vec2(1., -1.), e); c = mix(c, oe.rgb, oe.a); }
      }
      col = mix(NUIT, c, smoothstep(.012, .012 + 2. * e, -bord));
    }
  }
  return col;
}`;

const PORTES = [
  { nom: 'Le kaléidosesto', glsl: KALEIDOSESTO, niveaux: { bourdon: 1, sitar: .5, choeur: .35, betises: 1 },
    get mantras() { return ['Respire par les genoux.', `Y'a pas juste toi là-dedans. Vous êtes ${PHOTOS.length}.`, 'Le plafond a toujours été là.', 'Deviens la chaise.']; } },
  { nom: 'Le tunnel Louis-Hippolyte-La Fontaine', glsl: TUNNEL, niveaux: { bourdon: .8, rythme: 1, basse: .9, sitar: .3, betises: 1 },
    mantras: ["Une seule voie ouverte. C'est la tienne.", 'Réouverture prévue : hier.', 'Au bout du tunnel, y\'a un autre tunnel.', 'As-tu barré la porte ?'] },
  { nom: 'La lampe à lave', glsl: LAVE, niveaux: { bourdon: .6, rythme: .6, basse: 1, choeur: .8, betises: 1 },
    mantras: ['Monte. Redescends. Monte.', "T'es tiède. C'est correct.", 'Ton divan juge personne.', 'Colle-toi. Décolle-toi. Appelle ta mère.'] },
  { nom: 'Le sesto dans le sesto', glsl: MISEENABYME, niveaux: { bourdon: 1, sitar: .6, rythme: .7, basse: .5, choeur: .4, betises: 1 },
    mantras: ['Dans chaque sesto, y\'a un plus petit sesto.', 'Lui aussi, y te regarde.', 'Personne sait qui était là en premier.', 'C\'est rendu creux en titi.'] },
  { nom: 'La moutarde cosmique', glsl: MOUTARDE, niveaux: Toune.PLEIN,
    mantras: ['La moutarde se souvient.', 'Jaune, c\'est pas une couleur. C\'est une décision.', 'Tout est un pogo, sauf le pogo.', 'T\'en as sur le menton.'] },
  { nom: 'Le Grand Pogo', glsl: GRANDPOGO, niveaux: { bourdon: 1, choeur: 1, sitar: .25, betises: 1 }, parle: true,
    mantras: ['Approche, sesto.', "J'étais gelé au milieu. Comme toi.", "Pis un jour, quelqu'un a pesé sur « 30 secondes de plus ».", 'Astheure, je suis chaud partout.', 'Va en paix. Pis barre la porte.'] },
];

const Trip = (() => {
  const d = $('trip'), toile = $('tripToile'), DUREE = 5.6, derniere = PORTES.length - 1;
  let gl, texture, preparation;
  let boucle = 0, avant = 0, temps = 0, age = 0, porte = -1, ancienne = -1, ageAncien = 0, ouverture = 1, phrase = -1, parle = 0, finParole = 0;
  let avaitToune = false;
  const regul = regulateur(.4);
  const souris = { x: 0, y: 0, vx: 0, vy: 0 };

  // Les photos, réduites et égalisées, empilées dans une seule texture
  let nbFaces = 1;
  async function chargerFaces() {
    const T = 320, c = new OffscreenCanvas(T, T), x = c.getContext('2d', { willReadFrequently: true });
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    const faces = PHOTOS.slice(-200);     // une carte graphique garantit 256 étages
    nbFaces = faces.length;
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 6, gl.RGBA8, T, T, nbFaces);
    for (let n = 0; n < nbFaces; n++) {
      let im;
      x.filter = 'blur(1.2px)';
      x.fillStyle = '#777'; x.fillRect(0, 0, T, T);
      try {
        const img = new Image();
        img.src = faces[n].src;
        await img.decode();
        const s = Math.min(img.naturalWidth, img.naturalHeight);
        x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) * .25, s, s, 0, 0, T, T);
        im = x.getImageData(0, 0, T, T);
      } catch {   // site ouvert directement du disque dur : pas le droit de lire les photos, on met des faces
        const e = new OffscreenCanvas(T, T), y = e.getContext('2d');
        y.fillStyle = '#444'; y.fillRect(0, 0, T, T);
        y.font = '240px sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle';
        y.fillText(['🤪', '🌭', '🥴', '🙃', '🤠'][n % 5], T / 2, T / 2 + 12);
        im = y.getImageData(0, 0, T, T);
      }
      const px = im.data, lum = new Uint8Array(T * T), histo = new Uint32Array(256), rang = new Uint8Array(256);
      for (let i = 0; i < lum.length; i++) { lum[i] = px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114; histo[lum[i]]++; }
      for (let i = 0, s = 0; i < 256; i++) { rang[i] = Math.round((s + histo[i] / 2) / lum.length * 255); s += histo[i]; }
      for (let i = 0; i < lum.length; i++) px[i * 4 + 3] = rang[lum[i]];
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, n, T, T, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px.buffer));
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ani = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ani) gl.texParameteri(gl.TEXTURE_2D_ARRAY, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  // Les portes se compilent pendant que tu lis ton billet
  async function preparer() {
    gl = toile.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return;
    toile.addEventListener('webglcontextlost', () => { gl = null; });
    grandTriangle(gl);
    const par = gl.getExtension('KHR_parallel_shader_compile'), lances = PORTES.map(p => compiler(gl, COMMUN + p.glsl)), faces = chargerFaces();
    for (let i = 0; i < PORTES.length; i++) {
      $('tripEtat').textContent = `On réchauffe les portes : ${i} sur ${PORTES.length}.`;
      while (par && gl && !gl.getProgramParameter(lances[i], par.COMPLETION_STATUS_KHR)) await pause(50);
      if (!gl) return;
      try { PORTES[i].prog = relier(gl, lances[i]); } catch (e) { console.error(`Porte « ${PORTES[i].nom} » :`, e.message); }
      await pause(0);
    }
    await faces;
  }

  function dimensionner() {
    const max = Math.sqrt(2.4e6 / (toile.clientWidth * toile.clientHeight || 1)), e = Math.min(devicePixelRatio || 1, 1.5, max) * regul.e;
    const l = Math.round(toile.clientWidth * e), h = Math.round(toile.clientHeight * e);
    if (l && (toile.width !== l || toile.height !== h)) { toile.width = l; toile.height = h; gl.viewport(0, 0, l, h); }
  }
  function dessiner(n, ouv, a) {
    const p = PORTES[n]?.prog;
    if (!p) return;
    gl.useProgram(p.pr);
    gl.uniform2f(p.u.uTaille, toile.width, toile.height);
    gl.uniform2f(p.u.uSouris, souris.x, souris.y);
    gl.uniform1f(p.u.uT, temps + 30 + n * 17);
    gl.uniform1f(p.u.uAge, a);
    gl.uniform1f(p.u.uOuv, ouv);
    gl.uniform1f(p.u.uParle, parle);
    gl.uniform1i(p.u.uNb, nbFaces);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function image(t) {
    boucle = requestAnimationFrame(image);
    const dt = Math.min(.1, (t - avant) / 1000); avant = t;
    regul.image(dt);
    temps += dt * (mouvementReduit ? .1 : 1 + Toune.niveau() * .35);
    age += dt; ageAncien += dt;
    if (ouverture < 1) ouverture = mouvementReduit ? 1 : Math.min(1, ouverture + dt / 2.6);
    souris.x += (souris.vx - souris.x) * Math.min(1, dt * 3); souris.y += (souris.vy - souris.y) * Math.min(1, dt * 3);
    parle += ((age < finParole ? .45 + .55 * Math.sin(age * 15) * Math.sin(age * 6.1) : 0) - parle) * Math.min(1, dt * 14);
    if (gl) {
      dimensionner();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
      if (ouverture < 1) dessiner(ancienne, 1, ageAncien);
      dessiner(porte, ouverture, age);
    }
    raconter();
  }
  function raconter() {
    const p = PORTES[porte], n = Math.min(p.mantras.length - 1, Math.floor((age - (p.parle ? 4.2 : 1.4)) / DUREE));
    if (n > phrase) {
      phrase = n;
      ecrire(p.mantras[n]);
      if (p.parle) { finParole = age + p.mantras[n].length * .062; parler(p.mantras[n].replace(/[«»]/g, ''), .3, .86); }
      if (porte === derniere && n === p.mantras.length - 1) $('tripSuite').hidden = false;
    }
    if (porte < derniere && age > 1.4 + DUREE * p.mantras.length) ouvrirPorte(porte + 1);
  }
  // Chaque lettre ondule de son bord ; les lecteurs d'écran reçoivent la phrase normale
  function ecrire(texte) {
    const lu = document.createElement('span'), vu = document.createElement('span');
    lu.className = 'cache'; lu.textContent = texte;
    vu.ariaHidden = 'true';
    let i = 0;
    vu.append(...texte.split(' ').flatMap(m => {
      const s = document.createElement('span');
      s.append(...[...m].map(c => { const l = document.createElement('i'); l.textContent = c; l.style.setProperty('--i', i++); return l; }));
      return [s, ' '];
    }));
    $('mantra').replaceChildren(lu, vu);
  }
  function ouvrirPorte(n) {
    ancienne = porte; ageAncien = age;
    porte = n; age = 0; phrase = -1; finParole = 0;
    ouverture = ancienne < 0 ? 1 : 0;
    $('mantra').replaceChildren();
    $('tripPas').textContent = `Porte ${n + 1} sur ${PORTES.length} : ${PORTES[n].nom}`;
    $('tripSuite').textContent = n === derniere ? "Recevoir l'illumination" : 'Porte suivante';
    $('tripSuite').hidden = n === derniere;
    if (sonOuvert) { Toune.niveaux(PORTES[n].niveaux, 2.5); Toune.metro(); }
  }
  function majTripSon() {
    $('tripSon').textContent = sonOuvert ? 'Couper le son' : 'Mettre le son';
    if (porte < 0) return;
    sonOuvert ? Toune.partir(PORTES[porte].niveaux) : (Toune.arreter(), window.speechSynthesis?.cancel());
  }
  function embarquer() {
    avaitToune = Toune.joue();
    $('tripBillet').hidden = true; $('tripScene').hidden = false;
    d.classList.add('parti');
    ouvrirPorte(0);
    majTripSon();
    $('tripSuite').focus({ preventScroll: true });
    avant = performance.now();
    boucle = requestAnimationFrame(image);
  }
  async function ouvrir() {
    if (d.open) return;
    Fond.arreter();
    $('tripBillet').hidden = false; $('tripScene').hidden = true;
    d.classList.remove('parti');
    d.showModal();
    Toune.echauffer();
    $('tripTitre').focus();
    history.replaceState(null, '', '#trip');
    $('tripPartir').disabled = true;
    await (preparation ??= preparer().catch(e => { console.error('Trip :', e); gl = null; }));
    $('tripPartir').disabled = false;
    $('tripEtat').textContent = !gl ? "Ton appareil est trop connecté à la réalité pour les couleurs. Tu vas avoir la version en paroles, pis c'est quand même profond."
      : mouvementReduit ? 'Ton appareil demande moins de mouvement : le trip va rouler au ralenti.' : 'Les portes sont chaudes. Mets tes écouteurs.';
  }
  d.addEventListener('close', () => {
    cancelAnimationFrame(boucle); boucle = 0; porte = -1;
    window.speechSynthesis?.cancel();
    avaitToune && sonOuvert ? Toune.niveaux(Toune.PLEIN) : Toune.arreter();
    history.replaceState(null, '', location.pathname + location.search);
    Fond.partir();
  });
  $('tripBtn').addEventListener('click', ouvrir);
  $('tripPartir').addEventListener('click', embarquer);
  $('tripSon').addEventListener('click', () => { changerSon(); majTripSon(); });
  majTripSon();
  $('tripSuite').addEventListener('click', () => {
    if (porte < derniere) return ouvrirPorte(porte + 1);
    d.close();
    ouvrirDiplome('Sesto Illuminé');
    piasses(94);
    Realite.baisser(100);
    trophee('illumine');
    pluieEmoji('🌭', '✨');
    $('diplome').addEventListener('close', () => pogoParle("Tiens, 94 piasses. C'est pour ton ticket. Pis je suis plus gelé au milieu. Merci."), { once: true });
  });
  d.addEventListener('pointermove', e => {
    const m = Math.min(innerWidth, innerHeight);
    souris.vx = (2 * e.clientX - innerWidth) / m; souris.vy = (innerHeight - 2 * e.clientY) / m;
  }, { passive: true });
  const suivre = () => { if (location.hash === '#trip') ouvrir(); };
  addEventListener('hashchange', suivre);
  suivre();
  return { ouvrir, embarquer, aller: ouvrirPorte, get etat() { return { porte, age, phrase, echelle: regul.e, ouverture, gl: !!gl, pretes: PORTES.filter(p => p.prog).length }; } };
})();
