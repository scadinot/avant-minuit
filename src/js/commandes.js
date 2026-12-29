/* ---------- Commandes ---------- */
const DIRECTIONS = {
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, 1],
  KeyW: [0, 1],
  ArrowDown: [0, -1],
  KeyS: [0, -1],
};
addEventListener('keydown', (e) => {
  if (DIRECTIONS[e.code] || e.code === 'Space') {
    if (partie.mode === 'jeu') {
      touches[e.code] = 1;
      e.preventDefault();
    }
  }
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') pause(partie.mode === 'jeu');
  if (e.key === 'm' || e.key === 'M') basculeSon();
});
addEventListener('keyup', (e) => {
  delete touches[e.code];
});
const toileJeu = $('c');
let doigt = null,
  doigtX = 0,
  doigtY = 0;
toileJeu.addEventListener('pointerdown', (e) => {
  if (partie.mode !== 'jeu') return;
  e.preventDefault();
  try {
    toileJeu.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (e.pointerType === 'mouse') turboPointeur = true;
  else {
    document.body.classList.add('tactile');
    if (doigt === null) {
      doigt = e.pointerId;
      doigtX = e.clientX;
      doigtY = e.clientY;
    }
  }
});
toileJeu.addEventListener('pointermove', (e) => {
  if (partie.mode !== 'jeu') return;
  if (e.pointerType === 'mouse') {
    partie.tx = borne(((e.clientX / innerWidth) * 2 - 1) * 1.35, -1, 1) * X_MAX;
    partie.ty = interpole(Y_MAX, Y_MIN, borne((e.clientY / innerHeight - 0.18) / 0.66, 0, 1));
  } else if (e.pointerId === doigt) {
    const k = 62 / Math.min(innerWidth, 520);
    partie.tx = borne(partie.tx + (e.clientX - doigtX) * k, -X_MAX, X_MAX);
    partie.ty = borne(partie.ty - (e.clientY - doigtY) * k, Y_MIN, Y_MAX);
    doigtX = e.clientX;
    doigtY = e.clientY;
  }
});
for (const n of ['pointerup', 'pointercancel'])
  toileJeu.addEventListener(n, (e) => {
    if (e.pointerType === 'mouse') turboPointeur = false;
    if (e.pointerId === doigt) doigt = null;
  });
$('turbo').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  turboBouton = true;
  try {
    $('turbo').setPointerCapture(e.pointerId);
  } catch (_) {}
});
for (const n of ['pointerup', 'pointercancel'])
  $('turbo').addEventListener(n, () => (turboBouton = false));
addEventListener('contextmenu', (e) => e.preventDefault());
function basculeSon() {
  muet = !muet;
  son.muet(muet);
  memorise('avant-minuit-muet', muet ? 1 : 0);
  $('ondes').setAttribute('d', muet ? 'M17 9l5 6M22 9l-5 6' : 'M17 8.5a5 5 0 0 1 0 7');
}
muet = !muet;
basculeSon();
for (const b of ['jouer', 'rejouer', 'recommencer'])
  $(b).onclick = () => {
    son.init();
    depart();
  };
$('reprendre').onclick = () => {
  son.init();
  pause(false);
};
$('bpause').onclick = () => pause(true);
$('bson').onclick = basculeSon;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause(true);
    son.endort();
  } else son.reveille();
});
/* les téléphones n'autorisent parfois la reprise du son que pendant un toucher */
for (const n of ['touchend', 'pointerup', 'click', 'keydown'])
  addEventListener(n, () => document.hidden || son.reveille(), true);
addEventListener('blur', () => {
  for (const k in touches) delete touches[k];
  turboPointeur = false;
});
