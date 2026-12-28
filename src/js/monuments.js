/* ---------- Monuments : tour Eiffel, Notre-Dame, Grand Palais, Invalides ---------- */
/* barre droite entre deux points, pour les charpentes métalliques */
const AXE_Y = new Vecteur3(0, 1, 0);
function poutre(a, b, epaisseur) {
  const debut = new Vecteur3(...a),
    axe = new Vecteur3(...b).sub(debut),
    longueur = axe.length();
  return [
    boite,
    new THREE.Matrix4().compose(
      debut.addScaledVector(axe, 0.5),
      new THREE.Quaternion().setFromUnitVectors(AXE_Y, axe.clone().normalize()),
      new Vecteur3(epaisseur, longueur, epaisseur),
    ),
  ];
}
/*
 * Assemble des pièces [géométrie, transformation, bas, haut] éclairées par des projecteurs au sol :
 * bas et haut donnent la lumière reçue au pied et au sommet de chaque pièce.
 */
const METRES_PAR_TEXTURE = 6;
function assemble(pieces) {
  const geometrie = fusionne(pieces),
    positions = geometrie.attributes.position,
    normales = geometrie.attributes.normal,
    coordonnees = geometrie.attributes.uv,
    lumieres = new Float32Array(positions.count * 3);
  let debut = 0;
  for (const [piece, , bas = 1, haut = 0.45] of pieces) {
    const fin = debut + (piece.index ? piece.index.count : piece.attributes.position.count);
    let yMin = Infinity,
      yMax = -Infinity;
    for (let i = debut; i < fin; i++) {
      yMin = Math.min(yMin, positions.getY(i));
      yMax = Math.max(yMax, positions.getY(i));
    }
    for (let i = debut; i < fin; i++) {
      const y = positions.getY(i),
        nx = Math.abs(normales.getX(i)),
        ny = normales.getY(i),
        nz = normales.getZ(i),
        /* les faces tournées vers le fleuve et vers le départ sont les plus éclairées */
        lumiere =
          interpole(bas, haut, (y - yMin) / (yMax - yMin || 1)) *
          (ny > 0.8 ? 0.3 : 0.42 + 0.58 * nx * nx + 0.26 * Math.max(0, nz));
      lumieres.fill(lumiere, i * 3, i * 3 + 3);
      if (Math.abs(ny) > 0.8)
        coordonnees.setXY(i, positions.getX(i) / METRES_PAR_TEXTURE, positions.getZ(i) / METRES_PAR_TEXTURE);
      else
        coordonnees.setXY(
          i,
          (nx > Math.abs(nz) ? positions.getZ(i) : positions.getX(i)) / METRES_PAR_TEXTURE,
          y / METRES_PAR_TEXTURE,
        );
    }
    debut = fin;
  }
  geometrie.setAttribute('color', new THREE.BufferAttribute(lumieres, 3));
  return geometrie;
}
/* la lumière des projecteurs suit la couleur des sommets */
const matiereEclairee = (options) => {
  const m = matiere({ vertexColors: true, roughness: 0.9, ...options });
  m.onBeforeCompile = (programme) => {
    programme.fragmentShader = programme.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor;',
    );
  };
  return m;
};
const textureMonument = textureDessinee(
  512,
  512,
  (x) => {
    pierre(x, creeToile(512, 512), 512, 512, 51.2, 102.4, '#b8a888', texturesPhoto?.fac, 256);
    /* pierre claire et ravalée : l'appareillage reste discret */
    x.fillStyle = 'rgba(206,190,160,.55)';
    x.fillRect(0, 0, 512, 512);
  },
  { rep: [1, 1] },
);
const pierreMonument = matiereEclairee({
  map: textureMonument,
  emissiveMap: textureMonument,
  emissive: rvb(0.86, 0.6, 0.37),
});
const plomb = matiere({ color: rvb(0.2, 0.26, 0.31), roughness: 0.65, metalness: 0.3 });
const dorure = matiereEclairee({
  color: rvb(1, 0.66, 0.24),
  metalness: 0.9,
  roughness: 0.32,
  emissive: rvb(0.42, 0.235, 0.06),
  envMapIntensity: 4,
});

/* baie en arc brisé : vitrail allumé ou ouverture sombre */
const baieVitree = (dessin) =>
  new THREE.MeshBasicMaterial({
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    map: textureDessinee(128, 256, (x) => {
      x.clearRect(0, 0, 128, 256);
      x.beginPath();
      x.moveTo(6, 256);
      x.lineTo(6, 90);
      x.quadraticCurveTo(10, 30, 64, 4);
      x.quadraticCurveTo(118, 30, 122, 90);
      x.lineTo(122, 256);
      x.closePath();
      x.clip();
      dessin(x);
    }),
  });
const vitrail = baieVitree((x) => {
  x.fillStyle = degrade(x, 0, 0, 0, 256, [0, '#e0a050'], [1, '#8a4a20']);
  x.fillRect(0, 0, 128, 256);
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 8; i++) {
      x.fillStyle = ['#2b4fa8', '#a83a2a', '#f0c060', '#3a7f8a'][(i * 3 + j * 5 + (i ^ j)) % 4];
      x.globalAlpha = 0.55;
      x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14);
    }
  x.globalAlpha = 1;
  x.fillStyle = '#140d08';
  for (const X of [0, 40, 84, 122]) x.fillRect(X, 0, 6, 256);
});
vitrail.color = rvb(1.5, 1.35, 1.2);
const baieSombre = baieVitree((x) => {
  x.fillStyle = '#c99a62';
  x.fillRect(0, 0, 128, 256);
  x.fillStyle = degrade(x, 0, 0, 0, 256, [0, '#120b06'], [1, '#5a3214']);
  x.fillRect(16, 26, 96, 230);
  x.fillStyle = '#8a6238';
  x.fillRect(58, 40, 12, 216);
});
baieSombre.color = rvb(0.75, 0.68, 0.6);
const fenetre = baieVitree((x) => {
  x.fillStyle = degrade(x, 0, 0, 0, 256, [0, '#ffd9a0'], [1, '#a8622c']);
  x.fillRect(0, 0, 128, 256);
  x.fillStyle = '#1c120a';
  for (const X of [0, 60, 120]) x.fillRect(X, 0, 8, 256);
  for (let Y = 90; Y < 256; Y += 54) x.fillRect(0, Y, 128, 6);
});
fenetre.color = rvb(1.35, 1.25, 1.15);
const rosace = new THREE.MeshBasicMaterial({
  color: rvb(1.7, 1.45, 1.25),
  side: THREE.DoubleSide,
  map: textureDessinee(256, 256, (x) => {
    x.fillStyle = '#1a110a';
    x.fillRect(0, 0, 256, 256);
    x.translate(128, 128);
    for (const [n, r, t] of [
      [24, 104, 11],
      [12, 72, 13],
      [12, 40, 8],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832;
        x.fillStyle = ['#4a6fd0', '#d0563a', '#f2c468'][i % 3];
        x.beginPath();
        x.arc(Math.cos(a) * r, Math.sin(a) * r, t, 0, 7);
        x.fill();
      }
    x.fillStyle = '#f2d08a';
    x.beginPath();
    x.arc(0, 0, 18, 0, 7);
    x.fill();
  }),
});
const plan = new THREE.PlaneGeometry(1, 1),
  disque = new THREE.CircleGeometry(1, 32);
const oriente = (x, y, z, angle, largeur, hauteur) =>
  matrice(x, y, z)
    .multiply(new THREE.Matrix4().makeRotationY(angle))
    .multiply(new THREE.Matrix4().makeScale(largeur, hauteur, 1));
/* toit à deux pentes, faîte le long de z */
const prisme = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
prisme.rotateX(-Math.PI / 2);
prisme.computeBoundingBox();
{
  const { min, max } = prisme.boundingBox;
  prisme.translate(-(min.x + max.x) / 2, -min.y, 0);
  prisme.scale(1 / (max.x - min.x), 1 / (max.y - min.y), 1);
}
const colonne = new THREE.CylinderGeometry(0.85, 1, 1, 10);

const monuments = [tour];
/* un monument est un groupe posé sur le quai, dans une trouée entre les immeubles */
function poseMonument({ s, d }, recul, parties) {
  const groupe = new THREE.Group();
  for (const [geometrie, mat] of parties) groupe.add(new THREE.Mesh(geometrie, mat));
  groupe.position.set(s * (DEMI_FLEUVE + recul), 4.8, -d);
  scene.add(groupe);
  monuments.push(groupe);
}
const afficheMonuments = (portee) => {
  for (const m of monuments)
    m.visible =
      m.position.z - 90 < camera.position.z && m.position.z + 90 > camera.position.z - portee;
};

/* Notre-Dame : la façade regarde vers le départ, le flanc vers la Seine */
{
  const p = [],
    toit = [],
    v = [],
    sombre = [],
    roses = [];
  const b = (w, h, l, x, y, z, bas, haut) => p.push([boite, matrice(x, y + h / 2, z, w, h, l), bas, haut]);
  /* massif occidental */
  b(43, 25, 14, 0, 0, 46, 1.25, 0.6);
  b(44, 2.4, 15, 0, 25, 46, 0.9, 0.9);
  b(41.5, 16, 13, 0, 27.4, 46, 1, 0.55);
  b(43, 1.4, 14.4, 0, 43.4, 46, 0.9, 0.9);
  for (let x = -20; x <= 20; x += 2) b(0.7, 4.6, 0.7, x, 44.8, 52.4, 1, 0.8);
  b(42, 0.8, 1.4, 0, 49.4, 52.4, 0.9, 0.9);
  for (const c of [-13.6, 13.6]) {
    b(12.6, 24, 12, c, 44.8, 46, 1, 0.5);
    b(14.2, 1.6, 13.6, c, 68.4, 46, 0.9, 0.9);
    for (const x of [-6.2, 6.2])
      for (const z of [-5.9, 5.9]) b(1.8, 24.5, 1.8, c + x, 44.8, 46 + z, 1.1, 0.7);
    for (const q of [-2.7, 2.7]) {
      sombre.push([plan, oriente(c + q, 59, 52.1, 0, 3.6, 17)]);
      for (const f of [-1, 1])
        sombre.push([plan, oriente(c + f * 6.4, 59, 46 + q, (f * Math.PI) / 2, 3.6, 17)]);
    }
  }
  for (const x of [-21.4, -7.2, 7.2, 21.4]) b(2.4, 43, 2.2, x, 0, 53, 1.3, 0.6);
  for (const [x, w, h] of [
    [-14.2, 8.5, 14],
    [0, 9.5, 16],
    [14.2, 8.5, 14],
  ])
    sombre.push([plan, oriente(x, h / 2, 53.2, 0, w, h)]);
  for (let x = -19; x <= 19; x += 2) b(0.9, 3.4, 0.6, x, 20.6, 53.3, 1.3, 1.1);
  roses.push([disque, oriente(0, 35.4, 52.7, 0, 5.6, 5.6)]);
  for (const x of [-14.2, 14.2]) v.push([plan, oriente(x, 34.6, 52.7, 0, 7.4, 11)]);
  /* nef, bas-côtés, transept et chevet */
  b(23, 33, 88, 0, 0, -4, 0.9, 0.55);
  b(38, 14, 88, 0, 0, -4, 1.2, 0.55);
  b(46, 33, 13, 0, 0, -8, 1.1, 0.5);
  toit.push([prisme, matrice(0, 33, -4, 25, 11, 88)]);
  toit.push([
    prisme,
    matrice(0, 33, -8)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
      .multiply(new THREE.Matrix4().makeScale(14.5, 11, 46)),
  ]);
  p.push(
    [new THREE.CylinderGeometry(11.5, 11.5, 33, 14), matrice(0, 16.5, -48), 0.9, 0.55],
    [new THREE.CylinderGeometry(19, 19, 14, 18), matrice(0, 7, -48), 1.2, 0.55],
  );
  toit.push([new THREE.ConeGeometry(12.4, 11, 14), matrice(0, 38.5, -48)]);
  for (const f of [-1, 1]) {
    for (const z of [30, 21.5, 13, 4.5, -20, -28.5, -37, -45.5]) {
      b(1.7, 24, 3.4, f * 22, 0, z, 1.3, 0.55);
      p.push(
        [new THREE.ConeGeometry(1.5, 5, 4), matrice(f * 22, 26.5, z), 0.7, 0.4],
        [...poutre([f * 21.6, 20.5, z], [f * 11.4, 28.5, z], 1.1), 1, 0.7],
      );
      const milieu = z + (z > 0 ? 4.2 : -4.2);
      if (Math.abs(milieu + 8) < 8) continue;
      v.push(
        [plan, oriente(f * 11.6, 25.5, milieu, (f * Math.PI) / 2, 4.4, 11)],
        [plan, oriente(f * 19.1, 7.4, milieu, (f * Math.PI) / 2, 4.2, 8.6)],
      );
    }
    roses.push([disque, oriente(f * 23.1, 24.5, -8, (f * Math.PI) / 2, 5, 5)]);
    p.push([
      new THREE.CylinderGeometry(6.8, 6.8, 0.8, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2),
      matrice(f * 23, 36.2, -8, 1, 1, 1),
      0.9,
      0.5,
    ]);
    for (const z of [-14.4, -1.6]) {
      b(2, 38, 2, f * 23, 0, z, 1.2, 0.6);
      p.push([new THREE.ConeGeometry(1.7, 6, 6), matrice(f * 23, 41, z), 0.7, 0.4]);
    }
    for (const q of [-2.4, 2.4])
      v.push([plan, oriente(f * 23.1, 11, -8 + q, (f * Math.PI) / 2, 3.6, 12)]);
  }
  /* flèche */
  toit.push(
    [new THREE.CylinderGeometry(2.6, 3.4, 9, 8), matrice(0, 46, -8)],
    [new THREE.ConeGeometry(2.5, 45, 8), matrice(0, 73, -8)],
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    toit.push([new THREE.ConeGeometry(0.6, 8, 4), matrice(Math.cos(a) * 3.2, 54, -8 + Math.sin(a) * 3.2)]);
  }
  poseMonument(TROUEES[0], 49, [
    [assemble(p), pierreMonument],
    [fusionne(toit), plomb],
    [fusionne(v), vitrail],
    [fusionne(sombre), baieSombre],
    [fusionne(roses), rosace],
  ]);
}

/* Grand Palais : colonnade de pierre et grande verrière éclairée de l'intérieur */
const chevalAile = (() => {
  const boule = new THREE.SphereGeometry(1, 10, 8),
    l = [
      [boule, matrice(0, 3.1, 0, 0.75, 0.85, 1.7)],
      [boule, matrice(0, 5.9, 2.3, 0.36, 0.42, 0.85)],
      [...poutre([0, 3.5, 1.2], [0, 6, 1.9], 0.75)],
      [...poutre([0, 3.3, -1.4], [0, 1.6, -2.7], 0.35)],
      [...poutre([0.4, 2.7, -1.1], [0.4, 0, -1.4], 0.35)],
      [...poutre([-0.4, 2.7, -1.1], [-0.4, 0, -0.8], 0.35)],
      [...poutre([0.4, 2.9, 1.2], [0.4, 3.3, 2.8], 0.3)],
      [...poutre([0.4, 3.3, 2.8], [0.4, 2, 3], 0.26)],
      [...poutre([-0.4, 2.7, 1.2], [-0.4, 0, 1.5], 0.32)],
    ];
  for (const f of [-1, 1])
    for (let i = 0; i < 4; i++)
      l.push([
        boite,
        new THREE.Matrix4().compose(
          new Vecteur3(f * (0.9 + i * 0.35), 5 + i * 0.35, -0.5 - i * 0.45),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, -f * 0.6)),
          new Vecteur3(0.14, 3.6 - i * 0.45, 0.8),
        ),
      ]);
  return assemble(l.map(([g, m]) => [g, m, 1, 1]));
})();
{
  const p = [],
    verre = [],
    v = [],
    statues = [],
    DEMI = 74;
  const b = (w, h, l, x, y, z, bas, haut) => p.push([boite, matrice(x, y + h / 2, z, w, h, l), bas, haut]);
  b(40, 19, DEMI * 2, 4, 0, 0, 1.1, 0.5);
  b(46, 2.4, DEMI * 2 + 6, 2, 0, 0, 0.8, 0.8);
  b(45, 2.2, DEMI * 2 + 4, 2.4, 18, 0, 0.9, 0.9);
  b(42, 2.6, DEMI * 2 + 1, 3, 20.2, 0, 0.8, 0.6);
  b(12, 25, 34, -19, 0, 0, 1.2, 0.6);
  b(13, 2, 36, -19, 25, 0, 0.9, 0.9);
  for (const z of [-DEMI + 3, DEMI - 3]) b(8, 24, 12, -17, 0, z, 1.2, 0.6);
  for (let z = -DEMI + 12; z < DEMI - 8; z += 5.4) {
    if (Math.abs(z) < 19) continue;
    p.push([colonne, matrice(-19.4, 10.2, z, 1, 15.6, 1), 1.45, 0.75]);
    v.push([plan, oriente(-16.1, 9.4, z + 2.7, -Math.PI / 2, 2.8, 10)]);
  }
  for (const z of [-11, 0, 11]) v.push([plan, oriente(-25.1, 9.5, z, -Math.PI / 2, 7, 17)]);
  for (const z of [-15.5, -5.5, 5.5, 15.5])
    for (const e of [-1, 1]) p.push([colonne, matrice(-26, 11.5, z + e * 0.9, 0.9, 19, 0.9), 1.5, 0.8]);
  const armature = textureDessinee(
    128,
    128,
    (x) => {
      x.fillStyle = degrade(x, 0, 0, 0, 128, [0, '#dfe6cf'], [1, '#ffd9a0']);
      x.fillRect(0, 0, 128, 128);
      patine(x, 128, 128, 0.2, 0.8);
      x.fillStyle = '#3d5148';
      for (const q of [0, 32, 64, 96]) {
        x.fillRect(q, 0, q ? 4 : 10, 128);
        x.fillRect(0, q, 128, q ? 4 : 10);
      }
    },
    { rep: [1, 1] },
  );
  const berceau = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true, 0, Math.PI);
  berceau.rotateZ(Math.PI / 2);
  berceau.rotateY(Math.PI / 2);
  berceau.computeBoundingBox();
  if (berceau.boundingBox.min.y < -0.5) berceau.rotateZ(Math.PI);
  const quadrille = (g, u, w) => {
    const c = g.attributes.uv;
    for (let i = 0; i < c.count; i++) c.setXY(i, c.getX(i) * u, c.getY(i) * w);
    return g;
  };
  verre.push(
    [quadrille(berceau.clone(), 6, 18), matrice(6, 22.6, 0, 16, 15, DEMI * 2 - 6)],
    [
      quadrille(new THREE.SphereGeometry(1, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2), 16, 5),
      matrice(4, 27, 0, 22, 21, 22),
    ],
    [quadrille(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), 16, 1), matrice(4, 25, 0, 22, 5, 22)],
    [quadrille(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), 4, 1), matrice(4, 49.5, 0, 3, 4, 3)],
  );
  p.push(
    [new THREE.CylinderGeometry(3.6, 3.6, 0.7, 14), matrice(4, 51.6, 0), 0.8, 0.8],
    [boite, matrice(4, 57, 0, 0.35, 11, 0.35), 0.7, 0.7],
  );
  for (const z of [-DEMI + 3, DEMI - 3])
    for (const e of [-2.6, 2.6]) statues.push([chevalAile, matrice(-17, 24, z + e, 1.1, 1.1, 1.1)]);
  const drapeau = [];
  for (let i = 0; i < 3; i++) drapeau.push([plan, matrice(5.3 + i * 2.2, 60.4, 0, 2.2, 4.4, 1)]);
  const couleurs = [];
  for (const c of ['#1d3f8f', '#f2efe6', '#c8202c'].map(couleur))
    for (let i = 0; i < 6; i++) couleurs.push(c.r, c.g, c.b);
  const geometrieDrapeau = fusionne(drapeau);
  geometrieDrapeau.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));
  /* dessiné pour la rive gauche de l'image, retourné pour l'autre rive */
  const { s } = TROUEES[1],
    versSeine = new THREE.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI);
  poseMonument(
    TROUEES[1],
    45,
    [
      [assemble(p), pierreMonument],
      [
        fusionne(verre),
        new THREE.MeshBasicMaterial({
          map: armature,
          color: rvb(0.6, 0.5, 0.36),
          side: THREE.DoubleSide,
        }),
      ],
      [fusionne(v), fenetre],
      [assemble(statues.map(([g, m]) => [g, m, 1, 1])), dorure],
      [
        geometrieDrapeau,
        new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
      ],
    ].map(([g, m]) => [g.applyMatrix4(versSeine), m]),
  );
}

/* Invalides : dôme doré */
{
  const p = [],
    toit = [],
    v = [],
    or = [];
  const b = (w, h, l, x, y, z, bas, haut) => p.push([boite, matrice(x, y + h / 2, z, w, h, l), bas, haut]);
  b(14, 17, 96, -16, 0, 0, 1.1, 0.5);
  b(15.4, 1.2, 97, -16, 17, 0, 0.9, 0.9);
  toit.push([formeMansarde, matrice(-16, 20.9, 0, 14.4, 5.6, 96)]);
  for (let z = -44; z <= 44; z += 5.5) {
    if (Math.abs(z) < 10) continue;
    for (const y of [5, 12.4]) v.push([plan, oriente(-23.1, y, z, -Math.PI / 2, 2.2, 4.6)]);
  }
  b(16, 24, 19, -17, 0, 0, 1.2, 0.6);
  toit.push([
    prisme,
    matrice(-17, 24, 0)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
      .multiply(new THREE.Matrix4().makeScale(20, 5, 17)),
  ]);
  v.push([plan, oriente(-25.1, 9, 0, -Math.PI / 2, 8, 17)]);
  for (const z of [-8, -5.6, 5.6, 8]) p.push([colonne, matrice(-25.8, 12, z, 0.9, 22, 0.9), 1.5, 0.8]);
  b(36, 33, 36, 8, 0, 0, 1, 0.6);
  b(38, 1.8, 38, 8, 33, 0, 0.9, 0.9);
  const rond = (r, h, y, bas, haut) =>
    p.push([new THREE.CylinderGeometry(r, r, h, 32), matrice(8, y + h / 2, 0), bas, haut]);
  rond(13.2, 17, 34.8, 1.2, 0.7);
  rond(15.6, 1.4, 51.8, 1, 1);
  rond(13, 7, 53.2, 1, 0.7);
  rond(14.4, 1.2, 60.2, 1, 1);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.2832;
    p.push([
      colonne,
      matrice(8 + Math.cos(a) * 14.6, 43.3, Math.sin(a) * 14.6, 0.75, 17, 0.75),
      1.5,
      0.9,
    ]);
    if (i % 2)
      v.push([
        plan,
        oriente(8 + Math.cos(a) * 13.35, 43.5, Math.sin(a) * 13.35, Math.PI / 2 - a, 2.4, 10),
      ]);
  }
  const profil = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * 1.42;
    profil.push(new THREE.Vector2(13.4 * Math.cos(a), 61.4 + 22 * Math.sin(a)));
  }
  toit.push([new THREE.LatheGeometry(profil, 36), matrice(8, 0, 0)]);
  /* côtes et trophées dorés */
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.2832,
      point = (q, r = 0.15) => [
        8 + Math.cos(a) * (profil[q].x + r),
        profil[q].y,
        Math.sin(a) * (profil[q].x + r),
      ],
      milieu = a + Math.PI / 12;
    for (let q = 0; q < 14; q += 2) or.push([...poutre(point(q), point(Math.min(14, q + 2)), 1), 1.2, 1.2]);
    for (const q of [2, 5, 8])
      or.push([
        boite,
        new THREE.Matrix4().compose(
          new Vecteur3(
            8 + Math.cos(milieu) * profil[q].x,
            profil[q].y,
            Math.sin(milieu) * profil[q].x,
          ),
          new THREE.Quaternion().setFromAxisAngle(AXE_Y, -milieu),
          new Vecteur3(0.8, 4.6 - q * 0.2, 3.6 - q * 0.26),
        ),
        1,
        1,
      ]);
  }
  or.push(
    [new THREE.CylinderGeometry(3.1, 3.4, 1.4, 16), matrice(8, 83.6, 0), 1.2, 1.2],
    [new THREE.CylinderGeometry(1.9, 1.9, 8, 10), matrice(8, 88, 0), 1.4, 1],
    [new THREE.CylinderGeometry(2.6, 2.6, 0.8, 14), matrice(8, 92.2, 0), 1.2, 1.2],
    [new THREE.ConeGeometry(2, 14, 10), matrice(8, 99.6, 0), 1.2, 1],
  );
  const versSeine = new THREE.Matrix4().makeRotationY(TROUEES[2].s > 0 ? 0 : Math.PI);
  poseMonument(
    TROUEES[2],
    50,
    [
      [assemble(p), pierreMonument],
      [fusionne(toit), plomb],
      [fusionne(v), fenetre],
      [assemble(or), dorure],
    ].map(([g, m]) => [g.applyMatrix4(versSeine), m]),
  );
}

/* Tour Eiffel : le but du jeu. Elle enjambe la Seine, juste après la ligne d'arrivée */
const tourEiffel = new THREE.Group(),
  ECHELLE_TOUR = 1.25,
  Z_TOUR = -LONGUEUR - DISTANCE_TOUR;
tourEiffel.scale.setScalar(ECHELLE_TOUR);
scene.add(tourEiffel);
const DEMI_LARGEURS = [
  [0, 62.5],
  [28, 47],
  [57, 35],
  [86, 26],
  [115, 19.5],
  [160, 12.6],
  [210, 8.4],
  [276, 5],
];
const demiLargeurEiffel = (y) => {
  for (let i = 1; i < DEMI_LARGEURS.length; i++) {
    const [y0, l0] = DEMI_LARGEURS[i - 1],
      [y1, l1] = DEMI_LARGEURS[i];
    if (y <= y1) return interpole(l0, l1, (y - y0) / (y1 - y0));
  }
  return 5;
};
const ampoules = [];
/* hauteur jusqu'où la tour s'est embrasée, dans son repère */
const embrasement = { value: -100 };
{
  const l = [],
    lueurs = [];
  /* un tronçon de treillis entre deux carrés horizontaux [centre x, centre z, demi-côté] */
  const treillis = (y0, [x0, z0, r0], y1, [x1, z1, r1], e) => {
    const COINS = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    COINS.forEach(([a, c], i) => {
      const [f, g] = COINS[(i + 1) % 4],
        bas = [x0 + a * r0, y0, z0 + c * r0],
        haut = [x1 + a * r1, y1, z1 + c * r1],
        bas2 = [x0 + f * r0, y0, z0 + g * r0],
        haut2 = [x1 + f * r1, y1, z1 + g * r1];
      l.push(
        poutre(bas, haut, e),
        poutre(bas, haut2, e * 0.55),
        poutre(bas2, haut, e * 0.55),
        poutre(haut, haut2, e * 0.6),
      );
      /* croisillons plus fins, visibles de près */
      const sur = (u, v) =>
        bas.map((b, k) => interpole(interpole(b, bas2[k], u), interpole(haut[k], haut2[k], u), v));
      for (const u of [0, 0.5])
        for (const v of [0, 0.5])
          l.push(
            poutre(sur(u, v), sur(u + 0.5, v + 0.5), e * 0.2),
            poutre(sur(u + 0.5, v), sur(u, v + 0.5), e * 0.2),
          );
      l.push(poutre(sur(0, 0.5), sur(1, 0.5), e * 0.3), poutre(sur(0.5, 0), sur(0.5, 1), e * 0.3));
      ampoules.push(...haut, ...bas.map((v, k) => (v + haut2[k]) / 2));
    });
  };
  const ETAGES = [0, 14, 28, 42, 57, 71, 86, 100, 115];
  for (let i = 1; i < ETAGES.length; i++)
    for (const a of [-1, 1])
      for (const c of [-1, 1]) {
        const carre = (y) => {
          const w = demiLargeurEiffel(y),
            r = interpole(12.5, 5.2, y / 115);
          return [a * (w - r), c * (w - r), r];
        };
        treillis(ETAGES[i - 1], carre(ETAGES[i - 1]), ETAGES[i], carre(ETAGES[i]), 1.9);
      }
  for (let y = 115, pas = 15; y < 276; pas *= 0.94) {
    const y1 = Math.min(276, y + pas);
    treillis(y, [0, 0, demiLargeurEiffel(y)], y1, [0, 0, demiLargeurEiffel(y1)], 1.7);
    y = y1;
  }
  for (const [y, w, h] of [
    [57, 74, 5],
    [62, 70, 2],
    [115, 43, 4],
    [119, 38, 2.5],
    [276, 16, 3],
    [279, 12, 6],
    [286, 8, 5],
  ])
    l.push([boite, matrice(0, y + h / 2, 0, w, h, w)]);
  l.push(
    [new THREE.SphereGeometry(4, 12, 8), matrice(0, 291, 0)],
    poutre([0, 292, 0], [0, 330, 0], 1.5),
  );
  for (const angle of [0, Math.PI / 2])
    for (const z of [-46, 46])
      l.push([
        new THREE.TorusGeometry(37, 1.5, 5, 24, Math.PI),
        new THREE.Matrix4().makeRotationY(angle).multiply(matrice(0, 13, z)),
      ]);
  const charpente = fusionne(l),
    positions = charpente.attributes.position,
    normales = charpente.attributes.normal,
    couleurs = [];
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i),
      ny = normales.getY(i),
      face = ny < -0.8 ? 0.45 : ny > 0.8 ? 0.3 : 0.6 + 0.5 * Math.abs(normales.getZ(i)),
      k = (0.62 + 0.5 * Math.exp(-((y % 58) / 26)) + (y > 270 ? 0.5 : 0)) * face;
    couleurs.push(k, k * 0.5, k * 0.14);
  }
  charpente.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));
  const matiereCharpente = new THREE.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
    color: rvb(1.05, 1, 0.95),
  });
  matiereCharpente.onBeforeCompile = (programme) => {
    programme.uniforms.embrasement = embrasement;
    programme.vertexShader = programme.vertexShader
      .replace('void main() {', 'varying vec3 pTour;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\npTour=position;');
    programme.fragmentShader = programme.fragmentShader
      .replace('void main() {', 'uniform float embrasement;\nvarying vec3 pTour;\nvoid main() {')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
/* de près, la lumière baisse pour laisser voir la charpente */
diffuseColor.rgb*=mix(.3,1.15,smoothstep(120.,900.,1./gl_FragCoord.w));
/* arcades des deux premiers étages */
float etage=max(step(58.,pTour.y)*step(pTour.y,61.),step(115.8,pTour.y)*step(pTour.y,118.2));
diffuseColor.rgb*=1.-.75*etage*step(.3,fract((pTour.x+pTour.z)/2.4));
float ecart=embrasement-pTour.y;
diffuseColor.rgb*=1.+smoothstep(-8.,4.,ecart)*(.35+2.*exp(-max(ecart,0.)/14.));`,
      );
  };
  tourEiffel.add(new THREE.Mesh(charpente, matiereCharpente));
  /* massifs de pierre sous les quatre pieds */
  const socles = [];
  for (const a of [-1, 1])
    for (const c of [-1, 1])
      socles.push(
        [boite, matrice(a * 50, 5, c * 50, 29, 5, 29), 1, 0.7],
        [boite, matrice(a * 50, 8, c * 50, 30.5, 1, 30.5), 1, 1],
      );
  tourEiffel.add(new THREE.Mesh(assemble(socles), pierreMonument));
  /* lueur intérieure : la tour reste pleine et lisible de loin */
  for (let i = 5; i < DEMI_LARGEURS.length; i++) {
    const [y0, r0] = DEMI_LARGEURS[i - 1],
      [y1, r1] = DEMI_LARGEURS[i];
    lueurs.push([
      new THREE.CylinderGeometry(r1 * 1.35, r0 * 1.35, y1 - y0, 4, 1, true).rotateY(Math.PI / 4),
      matrice(0, (y0 + y1) / 2, 0),
    ]);
  }
  tourEiffel.add(
    new THREE.Mesh(
      fusionne(lueurs),
      new THREE.MeshBasicMaterial({
        color: rvb(0.16, 0.08, 0.022),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    ),
  );
}
/* phare : deux faisceaux opposés */
const phare = new THREE.Group();
phare.position.y = 291;
tourEiffel.add(phare);
{
  const LONG = 420,
    cone = new THREE.CylinderGeometry(15, 1, LONG, 20, 8, true),
    positions = cone.attributes.position,
    couleurs = [];
  for (let i = 0; i < positions.count; i++) {
    const k = Math.pow(1 - (positions.getY(i) / LONG + 0.5), 2);
    couleurs.push(k, k * 0.95, k * 0.85);
  }
  cone.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));
  cone.translate(0, LONG / 2, 0);
  const matierePhare = new THREE.MeshBasicMaterial({
    color: rvb(0.065, 0.072, 0.082),
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  for (const f of [-1, 1]) {
    const faisceau = new THREE.Mesh(cone, matierePhare);
    faisceau.rotation.z = (f * Math.PI) / 2 - f * 0.05;
    phare.add(faisceau);
  }
}
/* scintillement de minuit */
const matiereScintillement = new THREE.ShaderMaterial({
  uniforms: {
    t: matiereParticules.uniforms.t,
    h: matiereParticules.uniforms.h,
    force: { value: 0 },
    rythme: { value: calme ? 1.2 : 9 },
    embrasement,
  },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
uniform float t,h,force,rythme,embrasement;
varying float k;
void main(){
  float n=fract(sin(dot(position,vec3(12.9898,78.233,37.719)))*43758.5453);
  k=force*step(position.y,embrasement)*pow(.5+.5*sin(t*rythme*(.7+n*.6)+n*44.),10.);
  vec4 m=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*m;
  gl_PointSize=clamp(11.*h/max(-m.z,1.),2.,26.);
}
`,
  fragmentShader: `
precision highp float;
varying float k;
void main(){
  vec2 p=abs(gl_PointCoord-.5)*2.;
  float d=max(0.,1.-length(p)),e=max(0.,1.-p.x*9.)*(1.-p.y)+max(0.,1.-p.y*9.)*(1.-p.x);
  gl_FragColor=vec4(vec3(1.,.96,.88)*(d*d*1.6+e)*k*5.,1.);
}
`,
});
const scintillement = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(ampoules, 3));
  const m = new THREE.Points(g, matiereScintillement);
  m.frustumCulled = false;
  tourEiffel.add(m);
  return m;
})();
/* de loin, la distance est compressée pour que la tour se voie dès le départ ; près du but, elle devient réelle */
const distanceCompressee = (reste) => 0.12 * reste + 0.88 * 350 * (1 - Math.exp(-reste / 350));
function animeTourEiffel(dt, reste, scintille, hauteur) {
  tourEiffel.position.set(0, 0, Z_TOUR + reste - distanceCompressee(reste));
  embrasement.value = hauteur;
  if (!calme) phare.rotation.y = temps * 0.35;
  const force = matiereScintillement.uniforms.force;
  force.value = interpole(force.value, scintille ? 1 : 0, 1 - Math.exp(-2.5 * dt));
  scintillement.visible = force.value > 0.01;
}
/* chemin de la fusée après la ligne : elle quitte l'eau, longe la charpente et éclate au-dessus de la flèche */
const cheminMontee = (x, y) =>
  new THREE.CatmullRomCurve3(
    [
      [x, y, -LONGUEUR],
      [x * 0.5, y + 14, -LONGUEUR - 55],
      [0, 98, Z_TOUR + 62],
      [0, 160, Z_TOUR + 40],
      [0, 250, Z_TOUR + 26],
      [0, 345, Z_TOUR + 21],
      [0, 428, Z_TOUR],
    ].map((p) => new Vecteur3(...p)),
  );
/* feux tirés depuis les étages, vers l'extérieur */
function feuxDeLaTour(richesse) {
  const etage = [57, 115, 170, 225, 276][(Math.random() * 5) | 0],
    demi = demiLargeurEiffel(etage) * ECHELLE_TOUR,
    teinte = PALETTE[(Math.random() * 6) | 0],
    jets = Math.round((MOBILE ? 60 : 110) * (0.4 + richesse));
  for (let i = 0; i < jets; i++) {
    const c = i % 2 ? 1 : -1,
      angle = hasard(-0.25, 0.75),
      vitesse = hasard(70, 170);
    particule(
      c * demi,
      etage * ECHELLE_TOUR,
      tourEiffel.position.z + hasard(-demi, demi),
      c * Math.cos(angle) * vitesse,
      Math.sin(angle) * vitesse,
      hasard(-20, 30),
      i % 5 ? teinte : OR,
      hasard(1.4, 2.6),
      hasard(3, 6),
      16,
      hasard(0, 0.25),
    );
  }
  son.boum(34);
}
