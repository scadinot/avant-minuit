/* ---------- Réglages ---------- */
const ESPACEMENT = 60,
  NB_ETAPES = 55,
  LONGUEUR = ESPACEMENT * NB_ETAPES,
  DUREE = 73,
  VITESSE_BASE = 40,
  VITESSE_TURBO = 26,
  DISTANCE_TOUR = 190, // de la ligne d'arrivée au centre de la tour Eiffel
  DUREE_MONTEE = 4.2, // montée de la fusée jusqu'au sommet, après la ligne
  HEURE_DEPART = 23 * 3600 + 58 * 60 + 47;
const X_MAX = 24,
  Y_MIN = 3,
  Y_MAX = 42,
  DEMI_FLEUVE = 30;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const Vecteur3 = THREE.Vector3,
  couleur = (h) => new THREE.Color(h).convertSRGBToLinear();
const borne = (v, a, b) => Math.min(b, Math.max(a, v)),
  interpole = (a, b, t) => a + (b - a) * t,
  adoucit = (t) => t * t * (3 - 2 * t);
const generateur = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hasard = (a, b) => a + Math.random() * (b - a);
