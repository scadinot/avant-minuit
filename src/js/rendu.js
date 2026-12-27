/* ---------- Rendu ---------- */
const HDR =
  moteur.capabilities.isWebGL2 &&
  (moteur.extensions.has('EXT_color_buffer_float') ||
    moteur.extensions.has('EXT_color_buffer_half_float'));
/* niveau 0 : ordinateur, 1 : téléphone, 2 : appareil lent (choisi en jeu selon la fluidité mesurée) */
const MOBILE = matchMedia('(pointer:coarse)').matches;
let niveau = MOBILE ? 1 : 0;
let densite = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.3 : 1.6);
if (!HDR) {
  moteur.toneMapping = THREE.ACESFilmicToneMapping;
  moteur.outputEncoding = THREE.sRGBEncoding;
}
const SORTIE_COULEUR = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(62, 1, 1, 2600);
const BRUME = new THREE.Color(0.03, 0.033, 0.044);
scene.fog = new THREE.Fog(BRUME, 60, 900);
const lumiereAmbiante = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
scene.add(lumiereAmbiante);
const LUMIERE_CIEL = new THREE.Color(0.1, 0.13, 0.19),
  LUMIERE_SOL = new THREE.Color(0.13, 0.075, 0.04),
  eclat = new THREE.Color(0, 0, 0);
const DIRECTION_LUNE = new THREE.Vector3(-0.42, 0.44, -0.8).normalize(),
  lumiereLune = new THREE.DirectionalLight(0xffffff, 0.55);
lumiereLune.color.setRGB(0.62, 0.76, 1);
lumiereLune.position.copy(DIRECTION_LUNE);
scene.add(lumiereLune);
