/* ---------- Qualité adaptée à l'appareil ---------- */
let tourHud = 0,
  portrait = false,
  echellePoints = 800,
  instantPrecedent = 0,
  cumulDurees = 0,
  nbMesures = 0;
const DENSITE_INITIALE = densite,
  NIVEAU_INITIAL = niveau;
let derniereMoyenne = 0,
  essaisVains = 0,
  qualiteFigee = false;
function ajusteQualite(duree) {
  if (duree > 0.2 || qualiteFigee || document.hidden) return;
  cumulDurees += duree;
  if (++nbMesures < 50) return;
  const moyenne = cumulDurees / nbMesures;
  cumulDurees = nbMesures = 0;
  if (moyenne <= 0.0215) {
    essaisVains = 0;
    derniereMoyenne = 0;
    return;
  }
  /* un écran bridé à 30 images/s (économie d'énergie) ne gagne rien à être dégradé : on rend la qualité */
  if (derniereMoyenne && moyenne > derniereMoyenne * 0.94) {
    if (++essaisVains > 2 && moyenne > 0.0315 && moyenne < 0.0352) {
      densite = DENSITE_INITIALE;
      niveau = NIVEAU_INITIAL;
      qualiteFigee = true;
      redimensionne();
      return;
    }
  } else essaisVains = 0;
  derniereMoyenne = moyenne;
  const seuil = niveau ? 0.85 : 1;
  if (densite > seuil) densite = Math.max(seuil, densite * 0.85);
  else if (niveau < 2) niveau++;
  else if (densite > 0.6) densite = Math.max(0.6, densite * 0.85);
  else return;
  redimensionne();
}
function redimensionne() {
  const largeur = innerWidth,
    hauteur = innerHeight;
  portrait = largeur < hauteur * 0.85;
  moteur.setPixelRatio(densite);
  moteur.setSize(largeur, hauteur, false);
  camera.aspect = largeur / hauteur;
  camera.fov = portrait ? 74 : 62;
  camera.updateProjectionMatrix();
  echellePoints = (hauteur * densite) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  creeCibles(Math.max(2, (largeur * densite) | 0), Math.max(2, (hauteur * densite) | 0));
}
addEventListener('resize', redimensionne);
redimensionne();
