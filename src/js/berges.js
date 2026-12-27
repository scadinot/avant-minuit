/* ---------- Berges : bouquinistes, colonnes Morris, bancs et péniches ---------- */
/* distance au pont le plus proche (les ponts sont placés par creeParcours, un toutes les 8 étapes) */
const ecartPont = (z) => {
  let ecart = 1e9;
  for (let i = 6; i < 50; i += 8) ecart = Math.min(ecart, Math.abs(-z - i * ESPACEMENT));
  return ecart;
};
{
  const vert = matiere({ color: rvb(0.025, 0.1, 0.06), roughness: 0.55, envMapIntensity: 1.6 }),
    caisses = [],
    couvercles = [],
    neigeCaisses = [],
    livres = [],
    bancs = [],
    colonnes = [],
    affiches = [],
    dernierement = [],
    coquesPeniches = [],
    cabines = [],
    hublots = [],
    pontsPeniches = [],
    positionsLampes = [],
    couleursLampes = [];
  for (const s of [-1, 1]) {
    /* boîtes des bouquinistes, posées sur le parapet par groupes de quatre */
    for (let z = 90; z > -FIN_VILLE + 200; z -= 24) {
      if (ecartPont(z - 5) < 16 || hasardVille() < 0.25) continue;
      const x = s * (DEMI_FLEUVE + 0.55);
      for (let i = 0; i < 4; i++) {
        const zc = z - i * 2.7,
          ouverte = hasardVille() < 0.45;
        caisses.push([x, 6.75, zc, 1.2, 1.05, 2.4]);
        if (ouverte) {
          couvercles.push([x - s * 0.5, 7.95, zc, 0.12, 1.3, 2.4]);
          livres.push([x + s * 0.1, 7.35, zc, 0.85, 0.35, 2.1]);
        } else neigeCaisses.push([x, 7.36, zc, 1.3, 0.18, 2.45]);
      }
    }
    for (let z = 75; z > -FIN_VILLE + 200; z -= 30) {
      if (hasardVille() < 0.6) bancs.push([s * (DEMI_FLEUVE + 2.7), 5, z, 1, 1, 1, s > 0 ? 0 : Math.PI]);
    }
    for (let z = s > 0 ? 40 : -20; z > -FIN_VILLE + 200; z -= 120) {
      const x = s * (DEMI_FLEUVE + 6.8);
      colonnes.push([x, 5, z, 1, 1, 1]);
      affiches.push([x, 8.3, z, 1.32, 4.2, 1.32, hasardVille() * 6]);
      dernierement.push([x, 11.75, z, 1, 1, 1]);
    }
    /* péniches amarrées, hors de la zone de vol et loin des ponts */
    for (let z = s > 0 ? -90 : -190; z > -LONGUEUR + 60; z -= 210) {
      if (ecartPont(z) < 45) continue;
      const x = s * 27.4;
      coquesPeniches.push([x, 0, z, 1, 1, 1]);
      pontsPeniches.push([x, 1.72, z, 3.5, 0.16, 23]);
      cabines.push([x, 2.7, z + 6, 2.8, 1.9, 8]);
      hublots.push([x, 2.75, z + 6, 2.86, 0.8, 7.2]);
      for (let k = 0; k <= 12; k++) {
        const u = k / 12,
          c = PALETTE_GUIRLANDE[k % 4];
        positionsLampes.push(x, 5.6 - 5 * u * (1 - u), z + 10 - 21 * u);
        couleursLampes.push(c.r, c.g, c.b);
      }
    }
  }
  semis(boite, vert, caisses, null, 200, false);
  semis(boite, vert, couvercles, null, 120, false);
  semis(boite, neige, neigeCaisses, null, 120, false);
  semis(
    boite,
    matiere({
      map: textureDessinee(256, 32, (x) => {
        for (let i = 0; i < 256; ) {
          const w = 3 + hasardVille() * 7;
          x.fillStyle = ['#8c2f22', '#d9c79a', '#2c4a5c', '#5b6a3a', '#b98a3a'][(hasardVille() * 5) | 0];
          x.fillRect(i, 0, w, 32);
          i += w;
        }
      }),
      emissive: rvb(0.12, 0.07, 0.03),
    }),
    livres,
    null,
    60,
    false,
  );
  /* bancs verts */
  {
    const l = [];
    for (const [x, y, w, h] of [
      [0, 0.75, 0.9, 0.1],
      [0.5, 1.15, 0.1, 0.25],
      [0.55, 1.5, 0.1, 0.25],
    ])
      l.push([boite, matrice(x, y, 0, w, h, 3.2)]);
    for (const z of [-1.3, 1.3]) l.push([boite, matrice(0.1, 0.38, z, 0.8, 0.75, 0.12)]);
    semis(fusionne(l), vert, bancs, null, 90, false);
  }
  /* colonnes Morris */
  const rotation = (profil, n) => new THREE.LatheGeometry(profil.map((a) => new THREE.Vector2(...a)), n);
  semis(
    rotation(
      [
        [1.6, 0],
        [1.6, 0.4],
        [1.4, 0.6],
        [1.4, 1.2],
        [1.28, 1.25],
        [1.28, 5.4],
      ],
      20,
    ),
    vert,
    colonnes,
    null,
    240,
    false,
  );
  semis(
    rotation(
      [
        [1.3, -1.4],
        [1.75, -1.25],
        [1.75, -0.8],
        [1.5, -0.6],
        [1.35, 0.3],
        [0.7, 1],
        [0.25, 1.25],
        [0.14, 2],
        [0, 2.4],
      ],
      20,
    ),
    vert,
    dernierement,
    null,
    240,
    false,
  );
  const affiche = textureDessinee(768, 256, (x) => {
    [
      ['#7d1712', '#f6dfa6', 'GRAND BAL', 'de minuit'],
      ['#123a4c', '#f3e6c8', 'CABARET', '31 décembre'],
      ['#c98a1e', '#2a120a', 'PARIS', 'fête 2027'],
    ].forEach(([fond, encre, titre, sous], i) => {
      const X = i * 256;
      x.fillStyle = fond;
      x.fillRect(X, 0, 256, 256);
      x.strokeStyle = encre;
      x.lineWidth = 5;
      x.strokeRect(X + 12, 12, 232, 232);
      x.fillStyle = encre;
      x.textAlign = 'center';
      x.font = '700 36px Georgia,serif';
      x.fillText(titre, X + 128, 74, 210);
      x.font = 'italic 30px Georgia,serif';
      x.fillText(sous, X + 128, 220, 200);
      x.beginPath();
      for (let k = 0; k < 20; k++) {
        const a = (k * Math.PI) / 10,
          r = k % 2 ? 18 : 50;
        x.lineTo(X + 128 + Math.cos(a) * r, 135 + Math.sin(a) * r);
      }
      x.fill();
    });
    patine(x, 768, 256, 0.15, 0.3);
  });
  semis(
    new THREE.CylinderGeometry(1, 1, 1, 20, 1, true),
    matiere({ map: affiche, emissiveMap: affiche, emissive: rvb(0.75, 0.62, 0.45), roughness: 0.6 }),
    affiches,
    null,
    240,
    false,
  );
  /* péniches */
  const contour = new THREE.Shape();
  contour.moveTo(-2.1, 11);
  contour.lineTo(2.1, 11);
  contour.lineTo(2.1, -9);
  contour.quadraticCurveTo(1.9, -13, 0, -14.5);
  contour.quadraticCurveTo(-1.9, -13, -2.1, -9);
  contour.closePath();
  const coquePeniche = new THREE.ExtrudeGeometry(contour, {
    depth: 1.9,
    bevelEnabled: false,
    curveSegments: 6,
  });
  coquePeniche.rotateX(Math.PI / 2);
  coquePeniche.translate(0, 1.75, 0);
  semis(coquePeniche, matiere({ color: rvb(0.09, 0.022, 0.018), roughness: 0.45 }), coquesPeniches, null, 300);
  semis(boite, neige, pontsPeniches, null, 300, false);
  semis(boite, matiere({ color: rvb(0.3, 0.27, 0.2), roughness: 0.6 }), cabines, null, 300, false);
  semis(
    boite,
    new THREE.MeshBasicMaterial({
      color: rvb(2.2, 1.35, 0.6),
      map: textureDessinee(256, 32, (x) => {
        x.fillStyle = '#ffe0a8';
        x.fillRect(0, 0, 256, 32);
        x.fillStyle = '#1c130c';
        for (let i = 0; i <= 256; i += 32) x.fillRect(i - 6, 0, 12, 32);
      }),
    }),
    hublots,
    null,
    300,
  );
  scene.add(points(positionsLampes, couleursLampes, matiereHalo(0.8, 1, 2.6)));
}
