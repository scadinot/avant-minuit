/* ---------- Démarrage ---------- */
/* reprise après une mise à jour de la page */
window.claude?.hot?.snapshot?.(() =>
  partie.mode === 'jeu' || partie.mode === 'pause'
    ? {
        S: { ...partie },
        pris: circuit.etin.map((e, i) => (e.pris ? i : -1)).filter((i) => i >= 0),
        ann: circuit.ann.map((a) => a.etat),
      }
    : {},
);
function demarre(memoire) {
  if (memoire?.S) {
    depart(memoire.S.graine);
    Object.assign(partie, memoire.S, { mode: 'jeu' });
    memoire.pris.forEach(retireEtincelle);
    memoire.ann.forEach((e, i) => {
      circuit.ann[i].etat = e;
    });
    if (partie.montee) {
      ascension.g.visible = true;
      $('hud').classList.add('montee');
    }
    afficheHud(HEURE_DEPART + partie.t);
    pause(true);
  } else creeParcours(partie.graine);
  /* compile les matières et envoie les textures avant la partie, pour éviter les à-coups en vol */
  try {
    if (HDR) moteur.setRenderTarget(cibleScene);
    moteur.compile(scene, camera);
    const vues = new Set(),
      envoieTextures = (o) => {
        for (const matiere3D of [].concat(o.material || []))
          for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'emissiveMap'])
            if (matiere3D[k] && !vues.has(matiere3D[k])) {
              vues.add(matiere3D[k]);
              moteur.initTexture(matiere3D[k]);
            }
      };
    scene.traverse(envoieTextures);
    for (const matiere3D of [...MATIERES.bal, ...Object.values(MATIERES).flat()])
      envoieTextures({ material: matiere3D });
    moteur.setRenderTarget(null);
  } catch (e) {}
  requestAnimationFrame(boucle);
}
window.essai = {
  R: moteur,
  niveau: (v) => (v === undefined ? niveau : ((niveau = v), redimensionne(), v)),
  S: partie,
  route,
  trame,
  etat: () => circuit,
  tour: () => ascension,
  son,
};
if (window.claude?.hot?.ready) window.claude.hot.ready(demarre);
else demarre(window.claude?.hot?.data ?? {});
