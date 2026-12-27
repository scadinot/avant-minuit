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
const ogive = (x, X, Y, w, h) => {
  x.beginPath();
  x.moveTo(X - w / 2, Y + h);
  x.lineTo(X - w / 2, Y + w * 0.8);
  x.quadraticCurveTo(X - w / 2, Y + w * 0.2, X, Y);
  x.quadraticCurveTo(X + w / 2, Y + w * 0.2, X + w / 2, Y + w * 0.8);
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
      ogive(a, X, Y - 14, cw + 26, ch + 20);
      b.fillStyle = '#fff';
      ogive(b, X, Y - 14, cw + 26, ch + 20);
      e.fillStyle = 'rgba(255,190,120,.14)';
      ogive(e, X, Y - 14, cw + 26, ch + 20);
      a.fillStyle = '#0a0806';
      ogive(a, X, Y, cw, ch);
      b.fillStyle = '#111';
      ogive(b, X, Y, cw, ch);
      e.fillStyle = '#000';
      ogive(e, X, Y, cw, ch);
      e.fillStyle = degrade(e, 0, Y, 0, Y + ch, [0, '#ffcf90'], [1, '#a4602a']);
      ogive(e, X, Y + 5, cw - 10, ch - 10);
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
const murFut = murTour(512, 1024, baies(3, 3, 512, 1024, 72, 210), 1.15),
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
  murBaies = murTour(512, 256, baies(5, 1, 512, 256, 58, 170), 1.2),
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
bloc(pierreLisse, 52, 8, 52, 0, 4, 0);
bloc(neigeTour, 50, 0.8, 50, 0, 8.3, 0);
bloc(murFut, 30, 62, 30, 0, 38, 0);
for (const y of [10, 30.2, 50.8, 67.6]) bloc(pierreLisse, 33, 1.7, 33, 0, y, 0);
for (const x of [-15, 15]) for (const z of [-15, 15]) bloc(pierreLisse, 3.6, 60, 3.6, x, 38, z);
bloc(murBeffroi, 40, 39, 38, 0, 88.5, 0);
for (const [w, h, y] of [
  [43, 1.6, 68.8],
  [45.5, 1.5, 70.2],
  [42, 1.2, 106.8],
  [46, 1.8, 108.8],
])
  bloc(pierreLisse, w, h, w - 2, 0, y, 0);
bloc(neigeTour, 45, 0.6, 43, 0, 110, 0);
bloc(murBaies, 30, 12, 30, 0, 116, 0);
bloc(pierreLisse, 33, 1.4, 33, 0, 122.4, 0);
for (const x of [-20, 20])
  for (const z of [-19, 19]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 44, 10), pierreLisse);
    t.position.set(x, 91, z);
    tour.add(t);
    const k = new THREE.Mesh(new THREE.ConeGeometry(2.7, 11, 10), zincTour);
    k.position.set(x, 118.5, z);
    tour.add(k);
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), orTour);
    o.position.set(x, 124.4, z);
    tour.add(o);
  }
const fleche = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 22.5, 24, 4, 1), zincTour);
fleche.rotation.y = Math.PI / 4;
fleche.position.y = 135;
tour.add(fleche);
const lanterneTour = new THREE.Mesh(
  new THREE.CylinderGeometry(3.4, 3.4, 7, 8),
  new THREE.MeshBasicMaterial({ color: rvb(3, 1.7, 0.7), fog: false }),
);
lanterneTour.position.y = 150;
tour.add(lanterneTour);
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4;
  bloc(pierreLisse, 0.8, 7.4, 0.8, Math.cos(a) * 3.7, 150, Math.sin(a) * 3.7);
}
const pointe = new THREE.Mesh(new THREE.ConeGeometry(5, 25, 8), zincTour);
pointe.position.y = 166;
tour.add(pointe);
{
  const o = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), orTour);
  o.position.y = 179;
  tour.add(o);
}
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
cadran.position.set(0, 88, 19.35);
tour.add(cadran);
{
  const o = new THREE.Mesh(new THREE.TorusGeometry(16.9, 0.75, 12, 80), orTour);
  o.position.set(0, 88, 19.4);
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
