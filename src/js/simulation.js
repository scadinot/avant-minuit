/* ---------- Simulation ---------- */
function simule(dt) {
  if (partie.montee) return simuleMontee(dt);
  let axeX = 0,
    axeY = 0;
  for (const touche in touches)
    if (DIRECTIONS[touche]) {
      axeX += DIRECTIONS[touche][0];
      axeY += DIRECTIONS[touche][1];
    }
  partie.tx = borne(partie.tx + borne(axeX, -1, 1) * 46 * dt, -X_MAX, X_MAX);
  partie.ty = borne(partie.ty + borne(axeY, -1, 1) * 40 * dt, Y_MIN, Y_MAX);
  const ancienX = partie.x,
    ancienY = partie.y,
    suivi = 1 - Math.exp(-8 * dt);
  partie.x += (partie.tx - partie.x) * suivi;
  partie.y += (partie.ty - partie.y) * suivi;
  const turboDemande = touches.Space || turboPointeur || turboBouton;
  partie.turbo = !!turboDemande && partie.jauge > (partie.turbo ? 0 : 6);
  if (partie.turbo) partie.jauge = Math.max(0, partie.jauge - 28 * dt);
  partie.elan *= Math.exp(-dt / 1.1);
  partie.v = interpole(
    partie.v,
    VITESSE_BASE + partie.elan + (partie.turbo ? VITESSE_TURBO : 0),
    1 - Math.exp(-6 * dt),
  );
  const ancienneDistance = partie.d;
  partie.d += partie.v * dt;
  partie.t += dt;
  partie.inv = Math.max(0, partie.inv - dt);
  coque.rotation.z = interpole(coque.rotation.z, (-(partie.x - ancienX) / dt) * 0.022, 0.15);
  coque.rotation.x = interpole(coque.rotation.x, ((partie.y - ancienY) / dt) * 0.014, 0.15);
  coque.rotation.y = interpole(coque.rotation.y, (-(partie.x - ancienX) / dt) * 0.012, 0.15);
  circuit.etin.forEach((e, i) => {
    if (e.pris || e.d < ancienneDistance - 3 || e.d > partie.d + 3) return;
    if (Math.hypot(e.x - partie.x, e.y - partie.y) < 4.2) {
      retireEtincelle(i);
      partie.etin++;
      partie.score += 10 * partie.mult;
      partie.jauge = Math.min(100, partie.jauge + 2.8);
      son.etin(partie.etin);
      for (let k = 0; k < 7; k++)
        particule(
          e.x,
          e.y,
          -e.d - 2,
          hasard(-9, 9),
          hasard(-9, 9),
          hasard(-partie.v, -partie.v * 0.4),
          OR,
          0.5,
          0.8,
          0,
        );
    }
  });
  for (const a of circuit.ann)
    if (!a.etat && a.d <= partie.d) {
      if (Math.hypot(a.x - partie.x, a.y - partie.y) < 7) {
        a.etat = 1;
        a.o.children[0].material = MATIERES.pris;
        partie.ann++;
        partie.score += 250 * partie.mult;
        partie.mult = Math.min(6, partie.mult + 1);
        partie.elan = 26;
        partie.jauge = Math.min(100, partie.jauge + 10);
        son.cloche(partie.ann);
        annonce(partie.ann === 12 ? 'Les douze coups !' : '×' + partie.mult, 0.7);
        for (let k = 0; k < 70; k++) {
          const q = (k / 70) * 6.283;
          particule(
            a.x + Math.cos(q) * 6,
            a.y + Math.sin(q) * 6,
            -a.d,
            Math.cos(q) * 14,
            Math.sin(q) * 14,
            -partie.v * 1.1,
            k % 2 ? OR : PALETTE[3],
            0.8,
            1.2,
            0,
          );
        }
      } else {
        a.etat = 2;
        if (partie.mult > 1) annonce('Anneau raté', 0.7);
        partie.mult = 1;
      }
    }
  for (const o of circuit.obs) {
    if (o.t === 'bou' && o.t0 < 0 && o.d - partie.d < partie.v * 1.35 && o.d > partie.d) {
      o.t0 = partie.t;
      son.pop();
      for (let k = 0; k < 26; k++)
        particule(
          o.s * (DEMI_FLEUVE - 1),
          19,
          -o.d,
          -o.s * hasard(5, 28),
          hasard(4, 20),
          hasard(-6, 6),
          CREME,
          0.9,
          1.1,
          16,
        );
    }
    if (o.t0 >= 0) {
      const u = (partie.t - o.t0) / 2.1;
      o.x = o.s * (DEMI_FLEUVE - 1) * (1 - 2 * u);
      o.y = u > 1.15 ? -50 : 19 + o.haut * 4 * u * (1 - u) - u * 10;
    }
    if (partie.inv || Math.abs(o.d - partie.d) > 8) continue;
    if (o.t === 'pont') {
      if (Math.abs(o.d - partie.d) < 4.6 && partie.y < 22.9 && !sousPont(partie.x, partie.y)) {
        choc();
        break;
      }
    } else if (
      Math.hypot(o.x - partie.x, o.y - partie.y, (o.d - partie.d) * 0.9) < o.r + 0.2 ||
      (o.t === 'bal' && Math.hypot(o.x - partie.x, o.y - 8 - partie.y, o.d - partie.d) < 2)
    ) {
      choc();
      break;
    }
  }
  if (partie.mode !== 'jeu') return;
  if (partie.d >= LONGUEUR) commenceMontee();
  else if (partie.t >= DUREE) termine('tard');
}
