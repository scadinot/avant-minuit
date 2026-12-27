/* ---------- Horloge ---------- */
const tour = new THREE.Group();
scene.add(tour);
function murTour(w, h, des, k) {
  const a = creeToile(w, h),
    b = creeToile(w, h),
    e = creeToile(w, h);
  pierre(a, b, w, h, 26, 64, '#b59a78', texturesPhoto?.fac, 128);
  e.fillStyle = '#000';
  e.fillRect(0, 0, w, h);
  e.fillStyle = degrade(
    e,
    0,
    h,
    0,
    0,
    [0, 'rgba(255,168,96,.95)'],
    [0.5, 'rgba(235,130,66,.45)'],
    [1, 'rgba(190,96,48,.22)'],
  );
  e.fillRect(0, 0, w, h);
  e.globalCompositeOperation = 'multiply';
  e.drawImage(a.canvas, 0, 0);
  e.globalCompositeOperation = 'source-over';
  des(a, b, e);
  return matiere({
    map: textureDepuis(a),
    bumpMap: textureDepuis(b, { lin: 1 }),
    bumpScale: 0.5,
    emissiveMap: textureDepuis(e),
    emissive: rvb(k, k, k),
    roughness: 0.9,
    fog: false,
  });
}
/* baie en plein cintre */
const cintre = (x, X, Y, w, h) => {
  x.beginPath();
  x.moveTo(X - w / 2, Y + h);
  x.lineTo(X - w / 2, Y + w / 2);
  x.arc(X, Y + w / 2, w / 2, Math.PI, 0);
  x.lineTo(X + w / 2, Y + h);
  x.closePath();
  x.fill();
};
const baies = (cols, rows, w, h, cw, ch) => (a, b, e) => {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const X = ((i + 0.5) * w) / cols,
        Y = ((j + 0.5) * h) / rows - ch / 2;
      a.fillStyle = 'rgba(255,240,215,.5)';
      cintre(a, X, Y - 14, cw + 26, ch + 20);
      b.fillStyle = '#fff';
      cintre(b, X, Y - 14, cw + 26, ch + 20);
      e.fillStyle = 'rgba(255,190,120,.14)';
      cintre(e, X, Y - 14, cw + 26, ch + 20);
      a.fillStyle = '#0a0806';
      cintre(a, X, Y, cw, ch);
      b.fillStyle = '#111';
      cintre(b, X, Y, cw, ch);
      e.fillStyle = '#000';
      cintre(e, X, Y, cw, ch);
      e.fillStyle = degrade(e, 0, Y, 0, Y + ch, [0, '#ffcf90'], [1, '#a4602a']);
      cintre(e, X, Y + 5, cw - 10, ch - 10);
      e.fillStyle = '#120a05';
      e.fillRect(X - 2, Y, 4, ch);
      for (let k = 1; k < 5; k++) e.fillRect(X - cw / 2, Y + (ch * k) / 5, cw, 3);
    }
  for (let j = 1; j < rows; j++) {
    const Y = (j * h) / rows;
    a.fillStyle = 'rgba(20,12,6,.5)';
    a.fillRect(0, Y + 7, w, 10);
    b.fillStyle = '#fff';
    b.fillRect(0, Y - 8, w, 15);
  }
};
const murFut = murTour(512, 1024, baies(2, 4, 512, 1024, 96, 176), 1.15),
  murBeffroi = murTour(
    512,
    512,
    (a, b, e) => {
      b.fillStyle = '#fff';
      b.beginPath();
      b.arc(256, 256, 236, 0, 7);
      b.fill();
      a.fillStyle = 'rgba(255,236,205,.3)';
      a.beginPath();
      a.arc(256, 256, 238, 0, 7);
      a.fill();
    },
    1.05,
  ),
  murBaies = murTour(512, 256, baies(3, 1, 512, 256, 84, 176), 1.2),
  pierreLisse = murTour(256, 64, () => {}, 0.95);
const neigeTour = neige.clone();
neigeTour.fog = false;
const zincTour = zinc.clone();
zincTour.fog = false;
zincTour.emissive = rvb(0.035, 0.05, 0.06);
const orTour = matiere({
  color: rvb(1, 0.62, 0.2),
  metalness: 1,
  roughness: 0.28,
  emissive: rvb(0.35, 0.18, 0.04),
  fog: false,
});
const bloc = (m, w, h, d, x, y, z) => {
  const b = new THREE.Mesh(boite, m);
  b.scale.set(w, h, d);
  b.position.set(x, y, z);
  tour.add(b);
  return b;
};
/* tour inspirée de celle de la gare de Lyon : fût élancé, étage du cadran, dôme de zinc et lanternon */
const pieceTour = (geometrie, mat, x, y, z) => {
  const m = new THREE.Mesh(geometrie, mat);
  m.position.set(x, y, z);
  tour.add(m);
  return m;
};
bloc(pierreLisse, 52, 8, 52, 0, 4, 0);
bloc(neigeTour, 50, 0.8, 50, 0, 8.3, 0);
bloc(murFut, 29, 56, 29, 0, 35, 0);
for (const y of [10, 22, 36, 50]) bloc(pierreLisse, 31.5, 1.3, 31.5, 0, y, 0);
for (const x of [-14, 14]) for (const z of [-14, 14]) bloc(pierreLisse, 5, 56, 5, x, 35, z);
/* encorbellement et balcon sous le cadran */
for (const [w, h, y] of [
  [32, 1.6, 63.6],
  [35, 1.6, 65.2],
  [38, 1.6, 66.8],
  [42, 1.4, 68.3],
])
  bloc(pierreLisse, w, h, w, 0, y, 0);
for (let x = -20; x <= 20; x += 2.5) bloc(pierreLisse, 0.8, 2.4, 0.8, x, 70.2, 20.2);
bloc(pierreLisse, 42, 0.7, 1.4, 0, 71.6, 20.2);
bloc(neigeTour, 42, 0.3, 1.5, 0, 72.1, 20.2);
/* étage du cadran, pilastres d'angle arrondis */
bloc(murBeffroi, 37, 40, 37, 0, 89, 0);
for (const x of [-18, 18])
  for (const z of [-18, 18]) {
    pieceTour(new THREE.CylinderGeometry(2.9, 2.9, 38, 16), pierreLisse, x, 88, z);
    pieceTour(new THREE.CylinderGeometry(3.6, 3.2, 1.6, 16), pierreLisse, x, 106.4, z);
  }
for (const [w, h, y] of [
  [42, 1.4, 108.2],
  [45, 1.6, 109.7],
])
  bloc(pierreLisse, w, h, w, 0, y, 0);
bloc(neigeTour, 44, 0.5, 44, 0, 110.7, 0);
/* fronton arrondi au-dessus du cadran, vases aux angles */
{
  const fronton = pieceTour(
    new THREE.CylinderGeometry(9.5, 9.5, 5, 32, 1, false, -Math.PI / 2, Math.PI),
    pierreLisse,
    0,
    110.4,
    19,
  );
  fronton.rotation.x = -Math.PI / 2;
  pieceTour(new THREE.TorusGeometry(9.5, 0.9, 8, 32, Math.PI), pierreLisse, 0, 110.4, 21.6);
  pieceTour(new THREE.CircleGeometry(4, 28), orTour, 0, 114.6, 21.7);
  for (const x of [-19.5, 19.5])
    for (const z of [-19.5, 19.5]) {
      pieceTour(new THREE.CylinderGeometry(1.5, 0.8, 4, 10), pierreLisse, x, 112.8, z);
      pieceTour(new THREE.SphereGeometry(1.3, 10, 8), pierreLisse, x, 115.6, z);
    }
}
/* dôme à quatre pans bombés */
{
  const lumiereOeil = new THREE.MeshBasicMaterial({ color: rvb(1.8, 1.05, 0.45), fog: false });
  const dome = new THREE.LatheGeometry(
    [
      [26.5, 0],
      [26.5, 2],
      [25, 3],
      [24.4, 8],
      [22.6, 13.5],
      [19.4, 18.5],
      [15, 22.6],
      [10.4, 25.4],
      [8, 26.6],
      [8, 28],
    ].map((a) => new THREE.Vector2(...a)),
    4,
  ).toNonIndexed();
  dome.computeVertexNormals();
  pieceTour(dome, zincTour, 0, 110.8, 0).rotation.y = Math.PI / 4;
  /* œils-de-bœuf dorés */
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      oeilDeBoeuf = pieceTour(
        new THREE.TorusGeometry(2.1, 0.55, 8, 24),
        orTour,
        Math.sin(a) * 17.2,
        123.6,
        Math.cos(a) * 17.2,
      );
    oeilDeBoeuf.rotation.y = a;
    pieceTour(
      new THREE.CircleGeometry(2, 20),
      lumiereOeil,
      Math.sin(a) * 17.25,
      123.6,
      Math.cos(a) * 17.25,
    ).rotation.y = a;
  }
}
bloc(pierreLisse, 13, 1.4, 13, 0, 139.2, 0);
pieceTour(
  new THREE.CylinderGeometry(3.6, 3.6, 9, 12),
  new THREE.MeshBasicMaterial({ color: rvb(3, 1.7, 0.7), fog: false }),
  0,
  144.4,
  0,
);
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4;
  bloc(pierreLisse, 1, 9, 1, Math.cos(a) * 4.4, 144.4, Math.sin(a) * 4.4);
}
pieceTour(new THREE.CylinderGeometry(5.8, 5.8, 1, 16), pierreLisse, 0, 149.4, 0);
pieceTour(
  new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  zincTour,
  0,
  149.8,
  0,
).scale.y = 1.2;
pieceTour(new THREE.ConeGeometry(0.9, 15, 8), orTour, 0, 162.5, 0);
pieceTour(new THREE.SphereGeometry(1.2, 14, 10), orTour, 0, 157, 0);
const cadran = new THREE.Mesh(
  new THREE.CircleGeometry(16.4, 72),
  new THREE.MeshBasicMaterial({
    fog: false,
    color: rvb(1.25, 1.18, 1.05),
    map: textureDessinee(1024, 1024, (x) => {
      const g = x.createRadialGradient(512, 512, 60, 512, 512, 512);
      g.addColorStop(0, '#fff6e2');
      g.addColorStop(0.7, '#f7e3bd');
      g.addColorStop(1, '#d9b683');
      x.fillStyle = g;
      x.fillRect(0, 0, 1024, 1024);
      patine(x, 1024, 1024, 0.12, 0.18);
      x.translate(512, 512);
      x.strokeStyle = '#2a2118';
      for (const [r, l] of [
        [498, 16],
        [440, 4],
        [330, 4],
        [120, 3],
      ]) {
        x.lineWidth = l;
        x.beginPath();
        x.arc(0, 0, r, 0, 7);
        x.stroke();
      }
      x.lineWidth = 2.5;
      for (let i = 0; i < 24; i++) {
        x.save();
        x.rotate((i * Math.PI) / 12);
        x.beginPath();
        x.moveTo(0, -120);
        x.lineTo(0, -330);
        x.stroke();
        x.restore();
      }
      x.fillStyle = '#1c1610';
      x.font = '700 92px Georgia,serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      'XII,I,II,III,IV,V,VI,VII,VIII,IX,X,XI'.split(',').forEach((n, i) => {
        x.save();
        x.rotate((i * Math.PI) / 6);
        x.scale(0.8, 1);
        x.fillText(n, 0, -384);
        x.restore();
      });
      for (let i = 0; i < 60; i++) {
        x.save();
        x.rotate((i * Math.PI) / 30);
        x.fillRect(-3, -490, 6, i % 5 ? 28 : 46);
        x.restore();
      }
    }),
  }),
);
cadran.position.set(0, 88, 18.9);
tour.add(cadran);
{
  const o = new THREE.Mesh(new THREE.TorusGeometry(16.9, 0.75, 12, 80), orTour);
  o.position.set(0, 88, 19);
  tour.add(o);
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 24),
    new THREE.MeshBasicMaterial({ color: rvb(0.02, 0.015, 0.01), fog: false }),
  );
  m.position.set(0, 88, 20.6);
  tour.add(m);
}
const aiguille = (w, h, c, z) => {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.35, -h * 0.16);
  s.lineTo(w * 0.35, -h * 0.16);
  s.lineTo(w * 0.6, h * 0.62);
  s.lineTo(0, h);
  s.lineTo(-w * 0.6, h * 0.62);
  const m = new THREE.Mesh(
    new THREE.ShapeGeometry(s),
    new THREE.MeshBasicMaterial({ color: c, fog: false }),
  );
  m.position.set(0, 88, z);
  tour.add(m);
  return m;
};
const aiguilleHeures = aiguille(1.9, 9.6, rvb(0.015, 0.012, 0.01), 19.8),
  aiguilleMinutes = aiguille(1.3, 14.4, rvb(0.015, 0.012, 0.01), 20.1),
  aiguilleSecondes = aiguille(0.4, 15, rvb(0.5, 0.05, 0.02), 20.4);
const lueur = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: halo,
    color: rvb(0.55, 0.26, 0.11),
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  }),
);
lueur.scale.set(190, 190, 1);
lueur.position.set(0, 80, 26);
tour.add(lueur);
/* regroupe les pièces fixes par matière : beaucoup moins d'objets à dessiner */
{
  const mobiles = new Set([aiguilleHeures, aiguilleMinutes, aiguilleSecondes]),
    parMatiere = new Map();
  for (const piece of [...tour.children]) {
    if (!piece.isMesh || mobiles.has(piece)) continue;
    piece.updateMatrix();
    if (!parMatiere.has(piece.material)) parMatiere.set(piece.material, []);
    parMatiere.get(piece.material).push([piece.geometry, piece.matrix]);
    tour.remove(piece);
  }
  for (const [mat, pieces] of parMatiere) tour.add(new THREE.Mesh(fusionne(pieces), mat));
}
