/* ---------- Montée pilotée : après la ligne, la fusée grimpe le long de la tour Eiffel ---------- */
/*
 * Le temps est gagné dès la ligne franchie : un choc coûte des points, jamais la partie.
 * `ascension` (créé par creeAscension) contient :
 *   g     groupe 3D, visible seulement pendant la montée
 *   ann   anneaux    { x, y, o }
 *   obs   lanternes  { x, y, o, ph }
 */
const DUREE_ENVOL = 3, // de la ligne au bas de la zone de pilotage, en redressant la fusée
  Y_ENVOL = 60,
  Y_SOMMET = 372, // au-dessus, la fusée finit seule
  VITESSE_MONTEE = 38,
  NB_ANNEAUX_TOUR = 8,
  AMENDE = 300;
/* profondeur de la trajectoire, à distance constante de la charpente */
const zMontee = (y) => Z_TOUR + demiLargeurEiffel(y / ECHELLE_TOUR) * ECHELLE_TOUR + 14;
const penteMontee = (y) => Math.atan2(2, zMontee(y - 1) - zMontee(y + 1));
let ascension = null;
function creeAscension(graine) {
  if (ascension) scene.remove(ascension.g);
  /* tirage à part, pour ne pas modifier le parcours sur la Seine */
  const tirage = generateur(graine ^ 0x5e1e27),
    g = new THREE.Group();
  g.visible = false;
  scene.add(g);
  ascension = { g, ann: [], obs: [] };
  const pas = (Y_SOMMET - 25 - 98) / (NB_ANNEAUX_TOUR - 1);
  let x = 0;
  for (let i = 0; i < NB_ANNEAUX_TOUR; i++) {
    const y = 98 + i * pas,
      precedent = x,
      ecart = 7 + tirage() * 8;
    /* toujours un vrai écart avec l'anneau d'avant, sans sortir de la zone de vol */
    x = borne(x + (Math.abs(x) > 8 ? -Math.sign(x) : tirage() < 0.5 ? -1 : 1) * ecart, -16, 16);
    const o = new THREE.Group();
    o.add(new THREE.Mesh(FORMES.ann, MATIERES.ann), new THREE.Mesh(FORMES.ann2, MATIERES.neon));
    o.position.set(x, y, zMontee(y));
    o.rotation.x = penteMontee(y);
    g.add(o);
    ascension.ann.push({ x, y, o });
    if (!i) continue;
    /* deux lanternes entre les anneaux, de part et d'autre du passage */
    for (const cote of [-1, 1]) {
      const lx = (x + precedent) / 2 + cote * (8.5 + tirage() * 5),
        ly = y - pas * (0.35 + tirage() * 0.3);
      if (Math.abs(lx) > X_MAX) continue;
      const lanterne = new THREE.Group(),
        h = new THREE.Sprite(MATIERES.hal);
      h.scale.set(10, 10, 1);
      lanterne.add(new THREE.Mesh(FORMES.lan, MATIERES.lan), h);
      lanterne.position.set(lx, ly, zMontee(ly));
      g.add(lanterne);
      ascension.obs.push({ x: lx, y: ly, o: lanterne, ph: tirage() * 6 });
    }
  }
}
function commenceMontee() {
  Object.assign(partie, {
    montee: true,
    envol: 0,
    departY: partie.y,
    reste: Math.max(0, DUREE - partie.t),
    inv: 0,
    annTour: 0,
    elan: 0,
  });
  etagesPasses = 0;
  ascension.g.visible = true;
  $('hud').classList.add('montee');
  annonce('Grimpe jusqu’au sommet', 2);
  son.cloche(0);
}
/* gerbe de lumière et note de cloche au passage de chaque étage */
function passeEtages() {
  if (partie.y <= [57, 115, 200, 276, 999][etagesPasses] * ECHELLE_TOUR) return;
  son.cloche(etagesPasses * 3);
  etagesPasses++;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 6.283;
    particule(
      partie.x,
      partie.y,
      -partie.d,
      Math.cos(a) * 75,
      hasard(-6, 10),
      Math.sin(a) * 75,
      i % 3 ? OR : CREME,
      0.9,
      1.1,
      8,
    );
  }
}
function simuleMontee(dt) {
  let axeX = 0;
  for (const touche in touches) if (DIRECTIONS[touche]) axeX += DIRECTIONS[touche][0];
  partie.tx = borne(partie.tx + borne(axeX, -1, 1) * 46 * dt, -X_MAX, X_MAX);
  const ancienX = partie.x,
    ancienY = partie.y;
  partie.x += (partie.tx - partie.x) * (1 - Math.exp(-8 * dt));
  partie.inv = Math.max(0, partie.inv - dt);
  let pente;
  if (partie.envol < 1) {
    /* envol : courbe de Bézier entre l'eau et la charpente */
    partie.turbo = false;
    partie.envol = Math.min(1, partie.envol + dt / DUREE_ENVOL);
    const u = partie.envol,
      a = (1 - u) * (1 - u),
      b = 2 * u * (1 - u),
      c = u * u,
      y1 = partie.departY + 4,
      z0 = -LONGUEUR,
      z2 = zMontee(Y_ENVOL),
      z1 = interpole(z0, z2, 0.75),
      ancienZ = -partie.d;
    partie.y = a * partie.departY + b * y1 + c * Y_ENVOL;
    partie.d = -(a * z0 + b * z1 + c * z2);
    partie.v = Math.hypot(partie.y - ancienY, -partie.d - ancienZ) / dt;
    pente = Math.atan2(partie.y - ancienY, ancienZ + partie.d);
  } else {
    const turboDemande = touches.Space || turboPointeur || turboBouton;
    partie.turbo = !!turboDemande && partie.jauge > (partie.turbo ? 0 : 6);
    if (partie.turbo) partie.jauge = Math.max(0, partie.jauge - 28 * dt);
    partie.elan *= Math.exp(-dt / 0.8);
    partie.v = interpole(
      partie.v,
      VITESSE_MONTEE + partie.elan + (partie.turbo ? 20 : 0),
      1 - Math.exp(-5 * dt),
    );
    partie.y += partie.v * Math.sin(penteMontee(partie.y)) * dt;
    partie.d = -zMontee(partie.y);
    pente = penteMontee(partie.y);
  }
  coque.rotation.x = interpole(coque.rotation.x, pente, 0.2);
  coque.rotation.y = 0;
  coque.rotation.z = interpole(coque.rotation.z, (-(partie.x - ancienX) / dt) * 0.03, 0.15);
  passeEtages();
  for (const a of ascension.ann) {
    a.o.visible = a.y > partie.y - 3;
    if (a.y <= ancienY || a.y > partie.y) continue;
    if (Math.abs(a.x - partie.x) >= 7) {
      if (partie.mult > 1) annonce('Anneau raté', 0.7);
      partie.mult = 1;
      continue;
    }
    a.o.children[0].material = MATIERES.pris;
    partie.annTour++;
    partie.score += 250 * partie.mult;
    partie.mult = Math.min(6, partie.mult + 1);
    partie.elan = 12;
    partie.jauge = Math.min(100, partie.jauge + 10);
    son.cloche(partie.annTour + 4);
    annonce(partie.annTour === NB_ANNEAUX_TOUR ? 'Sans faute !' : '×' + partie.mult, 0.7);
    for (let k = 0; k < 70; k++) {
      const q = (k / 70) * 6.283;
      particule(
        a.x + Math.cos(q) * 6,
        a.y,
        -partie.d + Math.sin(q) * 6,
        Math.cos(q) * 14,
        partie.v * 0.3,
        Math.sin(q) * 14,
        k % 2 ? OR : PALETTE[3],
        0.8,
        1.2,
        0,
      );
    }
  }
  for (const o of ascension.obs) {
    o.o.position.x = o.x + Math.sin(temps * 0.9 + o.ph) * 1.2;
    if (partie.inv || Math.hypot(o.o.position.x - partie.x, o.y - partie.y) > 2.2) continue;
    partie.inv = 1.6;
    partie.elan = -20;
    partie.mult = 1;
    partie.score = Math.max(0, partie.score - AMENDE);
    flash = 1;
    secousse = calme ? 0 : 0.7;
    son.choc();
    gerbe(partie.x, partie.y, -partie.d, 7, 50, 'pivoine', BRAISE, CREME, 0.3);
    annonce('Aïe ! −' + AMENDE, 0.9);
    break;
  }
  if (partie.y >= Y_SOMMET) termine('gagne');
}
