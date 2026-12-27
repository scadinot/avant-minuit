/* ---------- Boucle principale : animation, caméra et feux d'artifice ---------- */
const positionCamera = new Vecteur3(0, 20, 20),
  regardCamera = new Vecteur3(0, 14, -40),
  pointVise = new Vecteur3();
const demiLargeurVue = () => Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
function bouquet(dt, z, echelle) {
  // z : centre des feux
  const richesse =
    partie.issue === 'gagne' ? 0.35 + (0.65 * partie.etin) / circuit.etin.length : 0.22;
  prochainFeu -= dt;
  if (prochainFeu <= 0) {
    prochainFeu = (hasard(0.18, 0.5) / richesse) * (calme ? 2 : 1);
    const demiLargeur = Math.min(120, 190 * demiLargeurVue());
    tireFeu(
      hasard(-demiLargeur, demiLargeur),
      hasard(105, 195),
      z + hasard(-60, 10),
      hasard(24, 30 + 28 * richesse) * echelle,
      (110 + 90 * richesse) | 0,
      1.1,
    );
  }
}
const pixelsAnnee = (() => {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 70;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff';
  x.font = '700 76px Georgia,serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('2027', 100, 36, 190);
  const d = x.getImageData(0, 0, 200, 70).data,
    o = [];
  for (let j = 0; j < 70; j += 2)
    for (let i = 0; i < 200; i += 2)
      if (d[(j * 200 + i) * 4 + 3] > 128) o.push([(i - 100) / 200, (35 - j) / 200]);
  return o;
})();
function afficheAnnee(z) {
  const largeur = Math.min(150, 310 * demiLargeurVue());
  for (const [px, py] of pixelsAnnee)
    particule(
      hasard(-1, 1),
      186 + hasard(-1, 1),
      z,
      px * largeur * 1.7,
      py * largeur * 1.7,
      hasard(-1, 1),
      Math.random() < 0.75 ? OR : PALETTE[0],
      4.6,
      largeur / 38,
      0.5,
    );
  son.boum(60);
}

function boucle(instant) {
  requestAnimationFrame(boucle);
  if (MOBILE && instant - instantPrecedent < 10) return; // 60 images/s suffisent sur un écran 120 Hz
  const duree = Math.min(0.25, (instant - instantPrecedent) / 1000 || 0.016);
  instantPrecedent = instant;
  ajusteQualite(duree);
  /* sous 20 images/s, le temps du jeu reste juste grâce à des sous-étapes */
  const sousEtapes = borne(Math.ceil(duree / 0.05), 1, 3);
  for (let i = 1; i < sousEtapes; i++) trame(duree / sousEtapes, true);
  trame(duree / sousEtapes);
}
function trame(dureeBrute, muette) {
  const dt = Math.min(0.05, dureeBrute);
  if (partie.mode === 'pause') {
    if (!muette) rendImage();
    return;
  }
  temps += dt;
  if (partie.mode === 'jeu') {
    simule(dt);
    son.bat(partie.t / DUREE);
  } else if (partie.mode !== 'accueil') son.bat(0);
  const enJeu = partie.mode === 'jeu';
  if (partie.mode === 'accueil') {
    partie.x = portrait ? 0 : 7 + Math.sin(temps * 0.7) * 1.5;
    partie.y = (portrait ? 21 : 14) + Math.sin(temps * 1.1) * 1.2;
    coque.rotation.z = Math.sin(temps * 0.7) * 0.2;
  }
  if (partie.mode === 'final' || partie.mode === 'bilan') {
    partie.fin += dt;
    if (partie.issue === 'gagne') {
      if (partie.fin < 1.6) {
        partie.x *= 0.96;
        partie.y += (20 + partie.fin * 70) * dt;
        partie.d += 30 * dt;
        coque.rotation.x = interpole(coque.rotation.x, 1.35, 0.08);
      } else if (fusee.visible) {
        fusee.visible = false;
        gerbe(partie.x, partie.y, -partie.d, 46, 240, 'double', PALETTE[0], OR, 1.4);
        son.boum(70);
      }
      if (partie.fin > 2.2) {
        prochainCoup -= dt;
        if (coups < 12 && prochainCoup <= 0) {
          coups++;
          prochainCoup = 0.42;
          son.cloche(-5);
          if (coups === 12) son.musique('auld');
        }
        bouquet(dt, -LONGUEUR - 150, 1);
        prochaineAnnee -= dt;
        if (prochaineAnnee <= 0) {
          prochaineAnnee = 5.2;
          afficheAnnee(-LONGUEUR - 95);
        }
      }
      if (partie.mode === 'final' && partie.fin > 8.5) bilan();
    } else {
      if (partie.issue === 'tard') {
        prochainCoup -= dt;
        if (coups < 12 && prochainCoup <= 0) {
          coups++;
          prochainCoup = 0.42;
          son.cloche(-5);
        }
        if (partie.fin > 0.8) bouquet(dt, tour.position.z - 20, 1);
      }
      if (partie.mode === 'final' && partie.fin > 3.2) bilan();
    }
  }
  /* objets */
  for (const o of circuit.obs) {
    const visible = o.d > partie.d - 30 && o.d < partie.d + 560;
    o.o.visible = visible;
    if (o.b) o.b.visible = visible;
    if (!visible) continue;
    if (o.t === 'bal') {
      o.o.position.y = o.y + Math.sin(temps + o.ph) * 0.5;
    } else if (o.t === 'lan') o.o.position.x = o.x + Math.sin(temps * 0.8 + o.ph) * 0.4;
    else if (o.t === 'bou') {
      o.o.position.set(o.x, o.y, -o.d);
      o.o.rotation.set(temps * 7, 0, temps * 9);
    }
  }
  for (const a of circuit.ann) {
    a.o.visible = a.d > partie.d - (a.etat === 1 ? 3 : 20) && a.d < partie.d + 560;
    a.o.children[0].scale.setScalar(1 + Math.sin(temps * 5) * 0.025);
  }
  circuit.etin.forEach((e, i) => {
    if (e.pris || e.d < partie.d - 10 || e.d > partie.d + 260) return;
    pose.position.set(e.x, e.y, -e.d);
    pose.scale.set(0.8, 1.25, 0.8);
    pose.rotation.set(0, temps * 3 + i, 0);
    pose.updateMatrix();
    circuit.im.setMatrixAt(i, pose.matrix);
  });
  circuit.im.instanceMatrix.needsUpdate = true;
  fusee.position.set(partie.x, partie.y, -partie.d);
  coque.visible = !(partie.inv > 0 && Math.sin(temps * 32) > 0.2);
  if (fusee.visible) {
    const f = partie.turbo ? 1.7 : 1;
    flamme.scale.setScalar(hasard(2.6, 3.5) * f);
    torche.intensity = hasard(1.1, 1.5) * f;
    const nombreFlammes = Math.round((partie.turbo ? 260 : 130) * dt + Math.random() * 0.6);
    for (let i = 0; i < nombreFlammes; i++)
      particule(
        partie.x + hasard(-0.25, 0.25),
        partie.y + hasard(-0.25, 0.25),
        -partie.d + 1.8 + Math.random() * partie.v * dt,
        hasard(-3, 3) * f,
        hasard(-3, 3) * f,
        hasard(4, 16),
        Math.random() < 0.4 ? OR : partie.turbo ? PALETTE[3] : BRAISE,
        hasard(0.3, 0.75),
        hasard(0.3, 0.75) * f,
        5,
      );
  }
  /* feux lointains */
  if (enJeu || partie.mode === 'accueil') {
    prochainFeu -= dt;
    if (prochainFeu <= 0) {
      prochainFeu = hasard(0.7, 1.9) * (calme ? 2 : 1);
      const c = Math.random() < 0.5 ? -1 : 1;
      tireFeu(
        c * hasard(60, 240),
        hasard(90, 190),
        -partie.d - hasard(330, 520),
        hasard(18, 34),
        70,
        1.3,
      );
    }
  }
  /* tour : distance compressée pour rester visible dès le départ */
  const reste = Math.max(0, LONGUEUR - partie.d),
    eloignement = 120 + reste * 0.2,
    zTour = partie.issue === 'gagne' ? -LONGUEUR - 120 : -partie.d - eloignement;
  tour.position.z = zTour;
  animeTourEiffel(dt, reste, partie.issue === 'gagne' ? partie.fin > 2.2 : partie.issue === 'tard');
  let heure = partie.mode === 'accueil' ? HEURE_DEPART : HEURE_DEPART + partie.t;
  if (partie.issue === 'gagne')
    heure = interpole(heure, 86400, adoucit(borne(partie.fin / 2.2, 0, 1)));
  if (partie.issue === 'tard') heure = 86400;
  aiguilleSecondes.rotation.z = (-(Math.floor(heure) % 60) / 60) * 6.2832;
  aiguilleMinutes.rotation.z = (-(heure % 3600) / 3600) * 6.2832;
  aiguilleHeures.rotation.z = (-(heure % 43200) / 43200) * 6.2832;
  lueur.material.opacity = 0.32 + 0.06 * Math.sin(temps * 2);
  /* caméra */
  secousse = Math.max(0, secousse - dt * 2.4);
  const k = 1 - Math.exp(-6 * dt);
  let fov = portrait ? 74 : 62;
  if (partie.mode === 'accueil') {
    positionCamera.set(Math.sin(temps * 0.15) * 4, 17, 19);
    pointVise.set(0, portrait ? 6 : 22, -90);
    regardCamera.copy(pointVise);
  } else if (enJeu) {
    positionCamera.x = interpole(positionCamera.x, partie.x * 0.82, k);
    positionCamera.y = interpole(positionCamera.y, borne(partie.y + 4.2, 5, 48), k);
    positionCamera.z = -partie.d + (partie.turbo ? 16 : 14.5);
    pointVise.set(partie.x * 0.72, partie.y * 0.8 + 5, -partie.d - 46);
    regardCamera.x = interpole(regardCamera.x, pointVise.x, k);
    regardCamera.y = interpole(regardCamera.y, pointVise.y, k);
    regardCamera.z = pointVise.z;
    if (!calme) fov += (partie.v - VITESSE_BASE) * 0.32;
  } else {
    const q = 1 - Math.exp(-1.6 * dt),
      g = partie.issue === 'gagne';
    pointVise.set(0, g ? 30 : Math.max(26, partie.y), g ? -LONGUEUR + 95 : -partie.d + 14);
    positionCamera.lerp(pointVise, q);
    pointVise.set(0, g || partie.issue === 'tard' ? 92 : 40, zTour);
    regardCamera.lerp(pointVise, q);
  }
  camera.position.copy(positionCamera);
  if (secousse) {
    camera.position.x += hasard(-1, 1) * secousse;
    camera.position.y += hasard(-1, 1) * secousse;
  }
  camera.lookAt(regardCamera);
  if (enJeu) camera.rotation.z += (partie.x - positionCamera.x) * 0.006;
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = interpole(camera.fov, fov, k);
    camera.updateProjectionMatrix();
  }
  ciel.position.copy(camera.position);
  ciel.position.y = 0;
  const attributFlocons = flocons.geometry.attributes.position,
    valeursFlocons = attributFlocons.array;
  flocons.position.set(0, 0, positionCamera.z);
  const vitesseVent = enJeu ? partie.v : 3;
  for (let i = 0; i < NB_FLOCONS; i++) {
    valeursFlocons[i * 3 + 1] -= 4 * dt;
    valeursFlocons[i * 3] += Math.sin(temps + i) * dt;
    valeursFlocons[i * 3 + 2] += vitesseVent * dt;
    if (valeursFlocons[i * 3 + 2] > -7) valeursFlocons[i * 3 + 2] -= 124;
    if (valeursFlocons[i * 3 + 1] < 1) valeursFlocons[i * 3 + 1] += 60;
  }
  attributFlocons.needsUpdate = true;
  matiereEau.uniforms.t.value =
    matiereParticules.uniforms.t.value =
    matiereCiel.uniforms.t.value =
      temps;
  eclat.multiplyScalar(Math.exp(-3.2 * dt));
  {
    const m = Math.max(1, eclat.r, eclat.g, eclat.b);
    eclat.multiplyScalar(1 / m);
  }
  lumiereAmbiante.color.setRGB(
    LUMIERE_CIEL.r + eclat.r * 0.3,
    LUMIERE_CIEL.g + eclat.g * 0.3,
    LUMIERE_CIEL.b + eclat.b * 0.3,
  );
  lumiereAmbiante.groundColor.copy(LUMIERE_SOL);
  if (!muette) envoieParticules();
  flash = Math.max(0, flash - dt * 2);
  $('flash').style.opacity = flash * 0.7;
  if (enJeu) {
    son.vent(partie.v, partie.turbo);
    if (dureeMessage > 0 && (dureeMessage -= dt) <= 0) $('msg').style.opacity = 0;
    if (!niveau || ++tourHud % 3 === 0) afficheHud(heure);
  }
  if (!muette) rendImage();
}
