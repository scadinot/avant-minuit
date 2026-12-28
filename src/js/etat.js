/* ---------- État ---------- */
/*
 * Contenu de `partie` :
 *   mode      'accueil', 'jeu', 'pause', 'final' ou 'bilan'
 *   graine    nombre qui détermine le parcours tiré au sort
 *   d, t      distance parcourue et temps écoulé
 *   x, y      position de la fusée, tx, ty : position visée par le joueur
 *   v, elan   vitesse, et bonus de vitesse temporaire donné par un anneau
 *   jauge     réserve de turbo, de 0 à 100
 *   inv       secondes d'invincibilité restantes après un choc
 *   mult      multiplicateur de score
 *   etin, ann nombre d'étincelles et d'anneaux ramassés
 *   fin       temps écoulé depuis la fin de la partie
 *   montee    vrai pendant la montée de la tour, envol : son début, de 0 à 1
 *   annTour   anneaux franchis dans la tour, reste : secondes d'avance à la ligne
 *   issue     'gagne', 'tard' (minuit dépassé) ou 'eteint' (plus de vies)
 */
const partie = {
  mode: 'accueil',
  graine: 7,
  d: 0,
  t: 0,
  x: 0,
  y: 14,
  tx: 0,
  ty: 14,
  v: VITESSE_BASE,
  elan: 0,
  jauge: 30,
  vies: 4,
  inv: 0,
  score: 0,
  mult: 1,
  etin: 0,
  ann: 0,
  sec: 0,
  fin: 0,
  issue: '',
  turbo: false,
  montee: false,
  envol: 0,
  departY: 0,
  annTour: 0,
  reste: 0,
};
let record = 0,
  muet = false;
try {
  record = +localStorage.getItem('avant-minuit-record') || 0;
  muet = localStorage.getItem('avant-minuit-muet') === '1';
} catch (e) {}
const memorise = (cle, valeur) => {
  try {
    localStorage.setItem(cle, valeur);
  } catch (e) {}
};
const nombre = (n) => Math.round(n).toLocaleString('fr-FR');
const touches = {},
  tactile = matchMedia('(pointer:coarse)').matches;
let turboPointeur = false,
  turboBouton = false,
  secousse = 0,
  dureeMessage = 0,
  flash = 0,
  prochainFeu = 0,
  prochaineAnnee = 0,
  coups = 0,
  prochainCoup = 0,
  prochainJet = 0,
  trajetFinal = null,
  etagesPasses = 0;
if (tactile) document.body.classList.add('tactile');
$('aide').textContent = tactile
  ? 'Fais glisser ton doigt pour diriger la fusée, et maintiens Turbo pour accélérer.'
  : 'Souris ou flèches (ZQSD) pour diriger, clic maintenu ou Espace pour le turbo, P pour la pause.';
if (record) {
  $('record').hidden = false;
  $('record').textContent = 'Ton record : ' + nombre(record) + ' points';
}
const montreEcran = (ecran) => {
  for (const nom of ['accueil', 'pause', 'fin']) $(nom).hidden = nom !== ecran;
  $('hud').hidden = partie.mode === 'accueil' || ecran === 'fin';
};
const annonce = (texte, duree = 1.3) => {
  $('msg').textContent = texte;
  $('msg').style.opacity = 1;
  dureeMessage = duree;
};
function depart(graine) {
  Object.assign(partie, {
    mode: 'jeu',
    graine: graine ?? (Math.random() * 1e9) | 0,
    d: 0,
    t: 0,
    x: 0,
    y: 14,
    tx: 0,
    ty: 14,
    v: VITESSE_BASE,
    elan: 26,
    jauge: 30,
    vies: 4,
    inv: 0,
    score: 0,
    mult: 1,
    etin: 0,
    ann: 0,
    fin: 0,
    issue: '',
    turbo: false,
    montee: false,
    envol: 0,
    annTour: 0,
    reste: 0,
  });
  creeParcours(partie.graine);
  creeAscension(partie.graine);
  fusee.visible = true;
  turboPointeur = turboBouton = false;
  for (const k in touches) delete touches[k];
  positionCamera.set(0, 19, 16);
  $('hud').classList.remove('final', 'montee');
  matiereScintillement.uniforms.force.value = 0;
  montreEcran('');
  annonce('File vers la tour Eiffel');
  son.musique('valse');
  document.activeElement?.blur?.();
}
function pause(v) {
  if (v && partie.mode === 'jeu') {
    partie.mode = 'pause';
    son.vent(0);
    son.musique(null);
    montreEcran('pause');
  } else if (!v && partie.mode === 'pause') {
    partie.mode = 'jeu';
    montreEcran('');
    son.musique('valse', true);
  }
}
function termine(issue) {
  partie.mode = 'final';
  partie.issue = issue;
  partie.fin = 0;
  partie.turbo = false;
  son.vent(0);
  son.musique(null);
  prochainFeu = 0.2;
  prochaineAnnee = 0;
  coups = 0;
  prochainCoup = 0;
  $('msg').style.opacity = 0;
  /* l'heure reste à l'écran jusqu'à minuit */
  $('hud').hidden = issue === 'eteint';
  $('hud').classList.add('final');
  if (issue === 'gagne') {
    son.finale();
    trajetFinal = cheminFinal(partie.x, partie.y, -partie.d);
    prochainJet = 0;
    partie.score += partie.reste * 100 + partie.vies * 300;
  } else {
    gerbe(
      partie.x,
      partie.y,
      -partie.d,
      issue === 'eteint' ? 6 : 16,
      issue === 'eteint' ? 50 : 160,
      'pivoine',
      BRAISE,
      CREME,
      0.35,
    );
    fusee.visible = false;
    issue === 'eteint' ? son.eteint() : son.boum(40);
  }
}
function bilan() {
  const nouveauRecord = partie.score > record;
  if (nouveauRecord) {
    record = Math.round(partie.score);
    memorise('avant-minuit-record', record);
  }
  const titres = {
      gagne: 'Bonne année 2027 !',
      tard: 'Minuit a sonné sans toi',
      eteint: 'Pétard mouillé',
    },
    metresRestants = Math.ceil((LONGUEUR - partie.d) / 2);
  $('ftitre').textContent = titres[partie.issue];
  $('ftexte').textContent =
    partie.issue === 'gagne'
      ? `Arrivée avec ${partie.reste.toFixed(1).replace('.', ',')} s d'avance, ${partie.annTour} anneau${partie.annTour > 1 ? 'x' : ''} sur ${NB_ANNEAUX_TOUR} dans la tour.${nouveauRecord ? ' Nouveau record !' : ''}`
      : partie.issue === 'tard'
        ? `Il restait ${nombre(metresRestants)} m. Prends plus d'anneaux et garde le turbo appuyé.`
        : `Mèche éteinte à ${nombre(metresRestants)} m de la tour Eiffel. Un choc coûte aussi le multiplicateur.`;
  $('fscore').textContent = nombre(partie.score);
  $('frecord').textContent = nombre(record);
  $('fetin').textContent = partie.etin + ' / ' + circuit.etin.length;
  $('fann').textContent = partie.ann + ' / 12';
  partie.mode = 'bilan';
  montreEcran('fin');
  $('rejouer').focus({ preventScroll: true });
}
function choc() {
  partie.vies--;
  partie.inv = 2.2;
  partie.elan = -26;
  partie.mult = 1;
  flash = 1;
  secousse = calme ? 0 : 1;
  son.choc();
  gerbe(partie.x, partie.y, -partie.d - 2, 7, 50, 'pivoine', BRAISE, CREME, 0.3);
  if (partie.vies <= 0) termine('eteint');
  else annonce(partie.vies === 1 ? 'Dernière mèche' : 'Aïe !', 0.9);
}
const sousPont = (x, y) => {
  for (const [c, w] of [
    [0, 11],
    [-22, 7],
    [22, 7],
  ]) {
    const u = (x - c) / (w - 0.8);
    if (Math.abs(u) < 1) return y < 9.4 + 6.3 * Math.sqrt(1 - u * u);
  }
  return false;
};
