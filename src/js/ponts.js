/* ---------- Ponts : Pont Neuf, pont Alexandre III, pont des Arts ---------- */
/*
 * Les trois ponts ont exactement les mêmes ouvertures (voir sousPont dans etat.js) : seul l'habillage change.
 * Rien ne dépasse du tablier entre x = -24 et x = 24, car la fusée passe aussi par-dessus.
 */
const ARCHES = [
    [-22, 7],
    [0, 11],
    [22, 7],
  ],
  HAUTEUR_TABLIER = 21;
const vecteur2 = (a) => new THREE.Vector2(...a);
const formePont = (() => {
  const s = new THREE.Shape();
  s.moveTo(-36, 0);
  for (const [c, w] of ARCHES) {
    s.lineTo(c - w, 0);
    s.lineTo(c - w, 10);
    s.absellipse(c, 10, w, 6.5, Math.PI, 0, true);
    s.lineTo(c + w, 0);
  }
  s.lineTo(36, 0);
  s.lineTo(36, HAUTEUR_TABLIER);
  s.lineTo(-36, HAUTEUR_TABLIER);
  const g = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 26 });
  g.translate(0, 0, -4);
  return g;
})();
/* point du contour d'une arche, a de 0 à π, agrandi de `marge` */
const surArche = ([c, w], a, marge, z) => [
  c + Math.cos(a) * (w + marge),
  10 + Math.sin(a) * (6.5 + marge),
  z,
];
const matierePierrePont = texturesPhoto
  ? matiere({ ...matierePhoto(texturesPhoto.quai, [1 / 8, 1 / 8]), color: rvb(0.86, 1, 1.22) })
  : (() => {
      const couleurPont = creeToile(1024, 1024),
        reliefPont = creeToile(1024, 1024);
      pierre(couleurPont, reliefPont, 1024, 1024, 64, 150, '#a89a7e');
      return matiere({
        map: textureDepuis(couleurPont, { rep: [1 / 15, 1 / 15] }),
        bumpMap: textureDepuis(reliefPont, { lin: 1, rep: [1 / 15, 1 / 15] }),
        bumpScale: 0.35,
        roughness: 0.88,
      });
    })();
const matiereOrnePont = matiere({ color: rvb(0.4, 0.34, 0.25), roughness: 0.85 }),
  matiereLanterne = new THREE.MeshBasicMaterial({ color: rvb(5.5, 3.3, 1.5) });
const ponts = [];
const ajoutePont = (parties, lampes) => {
  const boules = lampes.map(([x, y, z]) => [new THREE.SphereGeometry(0.5, 10, 8), matrice(x, y, z)]);
  ponts.push({ parties: [...parties, [fusionne(boules), matiereLanterne]], lampes });
};
/* candélabre à trois globes */
function candelabre(l, lampes, x, z) {
  l.push(
    [new THREE.CylinderGeometry(0.5, 0.75, 1.6, 8), matrice(x, 22.2, z)],
    [new THREE.CylinderGeometry(0.14, 0.24, 4.6, 8), matrice(x, 25, z)],
    [boite, matrice(x, 26.2, z, 2.2, 0.18, 0.18)],
  );
  lampes.push([x, 27.8, z], [x - 1.1, 26.8, z], [x + 1.1, 26.8, z]);
}
const balustre = new THREE.LatheGeometry(
  [
    [0.16, 0],
    [0.24, 0.35],
    [0.12, 0.8],
    [0.16, 1],
  ].map(vecteur2),
  6,
);

/* Pont Neuf : pierre, tourelles en demi-lune au-dessus des piles, mascarons sous la corniche */
{
  const l = [],
    lampes = [];
  for (const [c, w] of ARCHES) {
    const n = w > 8 ? 25 : 19;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * (i + 0.5)) / n,
        m = new THREE.Matrix4()
          .makeTranslation(c + Math.cos(a) * (w + 0.75), 10 + Math.sin(a) * 7.2, 0)
          .multiply(
            new THREE.Matrix4().makeRotationZ(Math.atan2(Math.sin(a) * w, Math.cos(a) * 6.5)),
          )
          .multiply(new THREE.Matrix4().makeScale(1.7, ((Math.PI * (w + 6.5)) / 2 / n) * 0.9, 8.5));
      l.push([boite, m]);
    }
  }
  l.push([boite, matrice(0, 21.1, 0, 72, 0.7, 9.4)]);
  for (const z of [-4.2, 4.2]) {
    const f = Math.sign(z);
    for (const x of [-13, 13]) {
      l.push(
        [new THREE.CylinderGeometry(1.7, 1.9, 11, 14), matrice(x, 5.5, z)],
        [new THREE.ConeGeometry(1.9, 1.8, 14), matrice(x, 11.9, z)],
        /* demi-lune : cul-de-lampe puis tourelle ouverte sur le tablier */
        [new THREE.CylinderGeometry(2.6, 1.1, 3.4, 16), matrice(x, 16.6, z)],
        [new THREE.CylinderGeometry(2.6, 2.6, 3, 16), matrice(x, 19.7, z)],
        [new THREE.CylinderGeometry(2.9, 2.9, 0.5, 16), matrice(x, 21.4, z)],
      );
      const bord = new THREE.TorusGeometry(2.6, 0.2, 5, 16, Math.PI);
      l.push([
        bord,
        matrice(x, 22.75, z).multiply(new THREE.Matrix4().makeRotationX((f * Math.PI) / 2)),
      ]);
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI;
        l.push([
          balustre,
          matrice(x + Math.cos(a) * 2.6, 21.6, z + f * Math.sin(a) * 2.6, 1, 1.1, 1),
        ]);
      }
    }
    l.push([boite, matrice(0, 22.75, z, 72, 0.28, 0.6)]);
    for (let x = -35; x <= 35; x += 1)
      if (Math.abs(Math.abs(x) - 13) > 2.6) l.push([balustre, matrice(x, 21.45, z, 1, 1.2, 1)]);
    for (let x = -35; x <= 35; x += 1.4)
      l.push(
        [boite, matrice(x, 20.2, z + f * 0.25, 0.55, 1.1, 0.9)],
        [boite, matrice(x, 19.5, z + f * 0.1, 0.4, 0.5, 0.6)],
      );
    for (const x of [-27.5, 27.5]) candelabre(l, lampes, x, z);
  }
  ajoutePont(
    [
      [formePont, matierePierrePont],
      [fusionne(l), matiereOrnePont],
    ],
    lampes,
  );
}

/* Pont Alexandre III : métal clair, guirlandes dorées, colonnes et chevaux ailés */
{
  const l = [],
    pierres = [],
    or = [],
    lampes = [];
  const metal = matiere({
    map: textureDessinee(
      256,
      256,
      (x) => {
        x.fillStyle = '#93a39b';
        x.fillRect(0, 0, 256, 256);
        patine(x, 256, 256, 0.15, 0.5);
        for (let i = 0; i < 256; i += 64) {
          x.fillStyle = 'rgba(20,32,30,.55)';
          x.fillRect(i, 0, 7, 256);
          x.fillStyle = 'rgba(235,245,238,.4)';
          x.fillRect(i + 7, 0, 5, 256);
          x.fillStyle = 'rgba(20,32,30,.6)';
          for (let j = 8; j < 256; j += 16) x.fillRect(i + 16, j, 3, 3);
        }
        x.fillStyle = 'rgba(20,32,30,.45)';
        x.fillRect(0, 0, 256, 6);
      },
      { rep: [1 / 7, 1 / 7] },
    ),
    roughness: 0.45,
    metalness: 0.35,
    emissive: rvb(0.018, 0.018, 0.014),
    envMapIntensity: 1.8,
  });
  for (const x of [-13, 13]) pierres.push([boite, matrice(x, 4.5, 0, 4.2, 9, 9.4)]);
  l.push([boite, matrice(0, 21.1, 0, 72, 0.7, 9.4)]);
  for (const z of [-4.2, 4.2]) {
    const f = Math.sign(z);
    for (const arche of ARCHES) {
      const n = arche[1] > 8 ? 22 : 16;
      for (let i = 0; i < n; i++)
        or.push([
          ...poutre(
            surArche(arche, (Math.PI * i) / n, 0.45, z),
            surArche(arche, (Math.PI * (i + 1)) / n, 0.45, z),
            0.55,
          ),
          1,
          1,
        ]);
      /* cartouche à la clé de l'arche */
      or.push(
        [new THREE.SphereGeometry(1, 12, 8), matrice(arche[0], 18.9, z + f * 0.2, 1.5, 1.7, 0.6), 1, 1],
        [new THREE.SphereGeometry(1, 10, 6), matrice(arche[0] - 1.9, 18.6, z, 1.1, 0.6, 0.4), 1, 1],
        [new THREE.SphereGeometry(1, 10, 6), matrice(arche[0] + 1.9, 18.6, z, 1.1, 0.6, 0.4), 1, 1],
      );
    }
    for (let x = -34; x <= 34; x += 4)
      or.push([
        new THREE.TorusGeometry(1.7, 0.17, 5, 10, Math.PI),
        matrice(x, 20.6, z + f * 0.35).multiply(new THREE.Matrix4().makeRotationZ(Math.PI)),
        1,
        1,
      ]);
    l.push([boite, matrice(0, 22.75, z, 72, 0.28, 0.5)]);
    for (let x = -35; x <= 35; x += 1) l.push([balustre, matrice(x, 21.45, z, 1, 1.2, 1)]);
    for (const x of [-26.5, 26.5]) candelabre(or, lampes, x, z);
    for (const x of [-31, 31]) {
      const c = z * 0.75;
      pierres.push(
        [boite, matrice(x, 13, c, 4.4, 26, 3.6)],
        [boite, matrice(x, 26.4, c, 4.9, 1, 3.9)],
        [boite, matrice(x, 32, c, 2.3, 10.5, 2.3)],
        [boite, matrice(x, 38, c, 4.4, 1.5, 3.7)],
      );
      for (const q of [-1.4, 1.4])
        for (const e of [-1.1, 1.1])
          pierres.push([colonne, matrice(x + q, 32, c + e, 0.5, 10.5, 0.5)]);
      or.push([
        chevalAile,
        matrice(x, 38.7, c)
          .multiply(new THREE.Matrix4().makeRotationY((-Math.sign(x) * Math.PI) / 2))
          .multiply(new THREE.Matrix4().makeScale(0.85, 0.85, 0.85)),
        1.3,
        1.3,
      ]);
    }
  }
  ajoutePont(
    [
      [formePont, metal],
      [fusionne(l), metal],
      [assemble(pierres.map(([g, m]) => [g, m, 0.55, 0.5])), pierreMonument],
      [assemble(or.map(([g, m]) => [g, m, 0.8, 0.8])), dorure],
    ],
    lampes,
  );
}

/* Pont des Arts : arcs et treillis de métal, tablier de bois */
{
  const l = [],
    pierres = [],
    lampes = [];
  for (const x of [-13, 13])
    pierres.push([boite, matrice(x, 5, 0, 4, 10, 9.4)], [boite, matrice(x, 10.2, 0, 4.6, 0.8, 9.8)]);
  for (const x of [-32.5, 32.5]) pierres.push([boite, matrice(x, 10.5, 0, 7, 21, 9)]);
  /* bas du treillis pour une abscisse donnée : le contour des arches */
  const sousTreillis = (x) => {
    for (const [c, w] of ARCHES) {
      const u = (x - c) / (w + 0.35);
      if (Math.abs(u) < 1) return 10 + 6.85 * Math.sqrt(1 - u * u);
    }
    return 10;
  };
  for (const z of [-3.9, 0, 3.9]) {
    for (const arche of ARCHES)
      for (let i = 0; i < 16; i++)
        l.push(
          poutre(
            surArche(arche, (Math.PI * i) / 16, 0.4, z),
            surArche(arche, (Math.PI * (i + 1)) / 16, 0.4, z),
            0.75,
          ),
        );
    let precedent = -29;
    for (let x = -28; x <= 29; x++) {
      l.push(poutre([x, sousTreillis(x), z], [x, 20.7, z], 0.26));
      if (z) l.push(poutre([precedent, sousTreillis(precedent), z], [x, 20.7, z], 0.2));
      precedent = x;
    }
    if (!z) continue;
    for (const [y, e] of [
      [21.6, 0.12],
      [22.1, 0.12],
      [22.8, 0.24],
    ])
      l.push([boite, matrice(0, y, z * 1.08, 72, e, e)]);
    for (let x = -36; x <= 36; x += 1.5)
      l.push([boite, matrice(x, 21.9, z * 1.08, 0.12, 1.7, 0.12)]);
    for (const x of [-28.5, 28.5]) candelabre(l, lampes, x, z);
  }
  const fer = matiere({
    color: rvb(0.1, 0.16, 0.14),
    roughness: 0.5,
    metalness: 0.35,
    emissive: rvb(0.03, 0.026, 0.017),
    envMapIntensity: 2,
  });
  ajoutePont(
    [
      [fusionne(l), fer],
      [
        fusionne([[boite, matrice(0, 20.95, 0, 72, 0.7, 9)]]),
        matiere({ color: rvb(0.13, 0.08, 0.045), roughness: 0.85 }),
      ],
      [fusionne(pierres), matiereOrnePont],
    ],
    lampes,
  );
}
