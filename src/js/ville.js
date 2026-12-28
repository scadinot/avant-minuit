/* ---------- Ville ---------- */
const FIN_VILLE = LONGUEUR + 640,
  hasardVille = generateur(2027),
  pose = new THREE.Object3D();
/* trouées entre les immeubles, où se dressent les monuments : s = rive, d = distance, l = demi-longueur */
const TROUEES = [
    { s: -1, d: 600, l: 66 },
    { s: 1, d: 1560, l: 84 },
    { s: -1, d: 2520, l: 58 },
    { s: -1, d: 1560, l: 32 },
    { s: -1, d: LONGUEUR + DISTANCE_TOUR, l: 92 },
    { s: 1, d: LONGUEUR + DISTANCE_TOUR, l: 92 },
  ],
  dansTrouee = (s, z) => TROUEES.some((t) => t.s === s && Math.abs(-z - t.d) < t.l + 13);
const troncons = [],
  LONGUEUR_TRONCON = 240;
function semis(geo, mat, liste, teintes, portee = 9999, reflet = true) {
  const groupes = new Map();
  liste.forEach((element, i) => {
    const cle = Math.floor(element[2] / LONGUEUR_TRONCON);
    groupes.has(cle) || groupes.set(cle, []);
    groupes.get(cle).push(i);
  });
  for (const [cle, indices] of groupes) {
    const maillage = new THREE.InstancedMesh(geo, mat, indices.length);
    maillage.frustumCulled = false;
    indices.forEach((indice, i) => {
      const element = liste[indice];
      pose.position.set(element[0], element[1], element[2]);
      pose.scale.set(element[3], element[4], element[5]);
      pose.rotation.set(0, element[6] || 0, 0);
      pose.updateMatrix();
      maillage.setMatrixAt(i, pose.matrix);
      if (teintes) maillage.setColorAt(i, teintes[indice]);
    });
    scene.add(maillage);
    troncons.push({
      m: maillage,
      a: cle * LONGUEUR_TRONCON - 20,
      b: (cle + 1) * LONGUEUR_TRONCON + 20,
      p: portee,
      r: reflet,
    });
  }
}
/* n'affiche que les tronçons devant la caméra, jusqu'à la portée donnée */
const afficheTroncons = (portee, reflet) => {
  const zCamera = camera.position.z;
  for (const troncon of troncons)
    troncon.m.visible =
      troncon.a < zCamera + 15 &&
      troncon.b > zCamera - (niveau ? Math.min(portee, troncon.p) : Math.min(portee, troncon.p * 2.2)) &&
      !(niveau && reflet && !troncon.r);
};
function fusionne(pieces) {
  const positions = [],
    normales = [],
    coordonnees = [];
  for (const [geometrie, transformation] of pieces) {
    const copie = geometrie.index ? geometrie.toNonIndexed() : geometrie.clone();
    if (transformation) copie.applyMatrix4(transformation);
    positions.push(...copie.attributes.position.array);
    normales.push(...copie.attributes.normal.array);
    coordonnees.push(...copie.attributes.uv.array);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  o.setAttribute('uv', new THREE.Float32BufferAttribute(coordonnees, 2));
  return o;
}
const matrice = (x, y, z, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
const boite = new THREE.BoxGeometry(1, 1, 1);
const reliefNeige = textureDessinee(
  256,
  256,
  (x) => {
    x.fillStyle = '#888';
    x.fillRect(0, 0, 256, 256);
    patine(x, 256, 256, 0.5, 1);
  },
  { lin: 1, rep: [3, 3] },
);
const neige = matiere({
  color: rvb(0.62, 0.68, 0.76),
  roughness: 0.92,
  bumpMap: reliefNeige,
  bumpScale: 0.12,
  envMapIntensity: 1.1,
  ...(texturesPhoto
    ? { ...matierePhoto(texturesPhoto.nei, [3, 3]), bumpMap: null, color: rvb(0.95, 1, 1.08) }
    : {}),
});
const neigeLongue = texturesPhoto
  ? matiere({
      color: neige.color,
      envMapIntensity: 1.1,
      ...matierePhoto(texturesPhoto.nei, [0.4, (LONGUEUR + 1500) / 3]),
    })
  : neige;
