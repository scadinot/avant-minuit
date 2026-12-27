/* ---------- Parcours ---------- */
/*
 * Contenu de `circuit` (créé par creeParcours) :
 *   g     groupe 3D qui contient tout le parcours
 *   pts   points de passage [x, y], un tous les ESPACEMENT mètres
 *   ann   anneaux      { d, x, y, o, etat }   etat : 0 à venir, 1 franchi, 2 raté
 *   etin  étincelles   { d, x, y, pris }
 *   obs   obstacles    { t, d, x, y, r, o }   t : 'pont', 'bal' (montgolfière), 'lan' (lanterne), 'bou' (bouchon)
 *   im    étincelles affichées en une seule fois, ih : leurs halos
 * d = distance depuis le départ, r = rayon de collision, o = objet 3D.
 *
 * Clés de FORMES et MATIERES : ann = anneau, bal = ballon, nac = nacelle, lan = lanterne,
 * etin = étincelle, bou = bouchon, btl = bouteille, etq = étiquette, gou = goulot, orne = ornements du pont.
 */
const vecteur2 = (a) => new THREE.Vector2(...a);
const FORMES = {
  ann: new THREE.TorusGeometry(6, 0.3, 18, 90),
  ann2: new THREE.TorusGeometry(5.68, 0.09, 8, 90),
  bal: new THREE.LatheGeometry(
    [
      [1.15, -6.7],
      [1.5, -6.1],
      [2.6, -4.6],
      [4.1, -2.7],
      [5.2, -0.8],
      [5.6, 1],
      [5.3, 2.8],
      [4.3, 4.3],
      [2.7, 5.4],
      [1.1, 5.85],
      [0, 5.9],
    ].map(vecteur2),
    64,
  ),
  nac: new THREE.BoxGeometry(1.9, 1.4, 1.9),
  lan: new THREE.LatheGeometry(
    [
      [1.1, -1.8],
      [1.35, -0.8],
      [1.7, 0.6],
      [1.66, 1.25],
      [1.25, 1.8],
      [0.6, 2.05],
      [0, 2.1],
    ].map(vecteur2),
    28,
  ),
  etin: new THREE.OctahedronGeometry(0.34),
  bou: new THREE.LatheGeometry(
    [
      [0, -1.3],
      [0.95, -1.3],
      [1, -1.2],
      [0.98, 0.1],
      [1.3, 0.4],
      [1.36, 1],
      [1.1, 1.35],
      [0, 1.45],
    ].map(vecteur2),
    24,
  ),
  btl: new THREE.LatheGeometry(
    [
      [0, 0],
      [2.1, 0],
      [2.2, 0.2],
      [2.2, 6.8],
      [2.1, 7.8],
      [1.7, 9],
      [1.1, 10.2],
      [0.85, 11],
      [0.8, 14],
      [1, 14.1],
      [1, 14.7],
      [0.8, 14.8],
      [0, 14.8],
    ].map(vecteur2),
    40,
  ),
};
{
  const s = new THREE.Shape();
  s.moveTo(-36, 0);
  for (const [c, w] of [
    [-22, 7],
    [0, 11],
    [22, 7],
  ]) {
    s.lineTo(c - w, 0);
    s.lineTo(c - w, 10);
    s.absellipse(c, 10, w, 6.5, Math.PI, 0, true);
    s.lineTo(c + w, 0);
  }
  s.lineTo(36, 0);
  s.lineTo(36, 21);
  s.lineTo(-36, 21);
  FORMES.pont = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 26 });
  FORMES.pont.translate(0, 0, -4);
  /* voussoirs, piles, corniche et balustrade */
  const l = [];
  for (const [c, w] of [
    [-22, 7],
    [0, 11],
    [22, 7],
  ]) {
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
  for (const x of [-13, 13])
    l.push(
      [new THREE.CylinderGeometry(1.7, 1.9, 11, 14), matrice(x, 5.5, 4.2)],
      [new THREE.CylinderGeometry(1.7, 1.9, 11, 14), matrice(x, 5.5, -4.2)],
    );
  l.push([boite, matrice(0, 21.1, 0, 72, 0.7, 9.4)]);
  const ba = new THREE.LatheGeometry(
    [
      [0.16, 0],
      [0.24, 0.35],
      [0.12, 0.8],
      [0.16, 1],
    ].map(vecteur2),
    6,
  );
  for (const z of [-4.2, 4.2]) {
    l.push([boite, matrice(0, 22.75, z, 72, 0.28, 0.6)]);
    for (let x = -35; x <= 35; x += 1) l.push([ba, matrice(x, 21.45, z, 1, 1.2, 1)]);
  }
  FORMES.orne = fusionne(l);
}
const pontCouleur = creeToile(1024, 1024),
  pontRelief = creeToile(1024, 1024);
pierre(pontCouleur, pontRelief, 1024, 1024, 64, 150, '#8d8168');
const oeil = (w, h, f) => textureDessinee(w, h, f);
const MATIERES = {
  ann: matiere({
    color: rvb(1, 0.66, 0.25),
    metalness: 1,
    roughness: 0.2,
    emissive: rvb(0.75, 0.36, 0.09),
    envMapIntensity: 3,
  }),
  pris: matiere({ color: rvb(0.2, 0.8, 0.7), emissive: rvb(0.2, 1.4, 1.1) }),
  neon: new THREE.MeshBasicMaterial({ color: rvb(4.2, 2.5, 1) }),
  pont: texturesPhoto
    ? matiere({ ...matierePhoto(texturesPhoto.quai, [1 / 8, 1 / 8]), color: rvb(0.72, 0.92, 1.25) })
    : matiere({
        map: textureDepuis(pontCouleur, { rep: [1 / 15, 1 / 15] }),
        bumpMap: textureDepuis(pontRelief, { lin: 1, rep: [1 / 15, 1 / 15] }),
        bumpScale: 0.35,
        roughness: 0.88,
      }),
  orne: matiere({ color: rvb(0.33, 0.28, 0.21), roughness: 0.85 }),
  lan: new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide,
    color: rvb(2.1, 1.5, 1.2),
    map: oeil(256, 128, (x) => {
      x.fillStyle = degrade(
        x,
        0,
        128,
        0,
        0,
        [0, '#ffe9b0'],
        [0.3, '#ff9d42'],
        [0.75, '#d1501f'],
        [1, '#7c2410'],
      );
      x.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 256; i += 32) {
        x.fillStyle = 'rgba(70,16,4,.5)';
        x.fillRect(i, 0, 2, 128);
      }
      patine(x, 256, 128, 0.3, 0.9);
    }),
  }),
  nac: matiere({
    map: oeil(128, 128, (x) => {
      x.fillStyle = '#6b4526';
      x.fillRect(0, 0, 128, 128);
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 16; i++) {
          x.fillStyle = (i + j) % 2 ? 'rgba(20,10,4,.5)' : 'rgba(230,180,120,.25)';
          x.fillRect(i * 8, j * 8, 7, 7);
        }
    }),
    roughness: 0.9,
  }),
  etin: new THREE.MeshBasicMaterial({ color: rvb(6, 4.2, 2) }),
  bou: matiere({
    roughness: 0.95,
    emissive: rvb(0.05, 0.03, 0.015),
    map: oeil(256, 128, (x) => {
      x.fillStyle = '#c39a68';
      x.fillRect(0, 0, 256, 128);
      patine(x, 256, 128, 0.7, 0.8);
      for (let i = 0; i < 120; i++) {
        x.fillStyle = `rgba(70,40,18,${0.2 + Math.random() * 0.5})`;
        x.beginPath();
        x.ellipse(
          Math.random() * 256,
          Math.random() * 128,
          1 + Math.random() * 4,
          1 + Math.random() * 2,
          Math.random() * 3,
          0,
          7,
        );
        x.fill();
      }
    }),
  }),
  btl: matiere({
    color: rvb(0.008, 0.05, 0.022),
    roughness: 0.07,
    metalness: 0.1,
    envMapIntensity: 5,
  }),
  et: matiere({ color: rvb(0.9, 0.55, 0.2), metalness: 1, roughness: 0.35, envMapIntensity: 3 }),
  etq: matiere({
    roughness: 0.7,
    map: oeil(1024, 256, (x) => {
      x.fillStyle = '#ece0c4';
      x.fillRect(0, 0, 1024, 256);
      x.strokeStyle = '#a37a2c';
      x.lineWidth = 8;
      x.strokeRect(-20, 14, 1064, 228);
      x.fillStyle = '#2a1c10';
      x.textAlign = 'center';
      x.font = '700 92px Georgia,serif';
      for (let i = 0; i < 4; i++) x.fillText('Minuit', 128 + i * 256, 132);
      x.font = '34px Georgia,serif';
      for (let i = 0; i < 4; i++) x.fillText('brut 2027', 128 + i * 256, 188);
      patine(x, 1024, 256, 0.2, 0.3);
    }),
  }),
  hal: new THREE.SpriteMaterial({
    map: halo,
    color: rvb(1, 0.36, 0.1),
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
  corde: matiere({ color: rvb(0.12, 0.09, 0.06), roughness: 1 }),
  bal: [
    ['#a32616', '#e6d9bd'],
    ['#0f5a58', '#e6d9bd'],
    ['#c98a1e', '#7d1d18'],
  ].map(([a, b]) => {
    const f = (e) => (x) => {
      for (let i = 0; i < 16; i++) {
        x.fillStyle = i % 2 ? a : b;
        x.fillRect(i * 64, 0, 64, 512);
      }
      x.fillStyle = a;
      x.fillRect(0, 190, 1024, 96);
      x.fillStyle = '#efe3c8';
      x.font = '700 84px Georgia,serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      for (let i = 0; i < 4; i++) x.fillText('2027', i * 256 + 128, 240);
      for (let i = 0; i < 32; i++) {
        x.fillStyle = degrade(
          x,
          i * 32,
          0,
          i * 32 + 32,
          0,
          [0, 'rgba(0,0,0,.45)'],
          [0.2, 'rgba(0,0,0,0)'],
          [0.8, 'rgba(0,0,0,0)'],
          [1, 'rgba(0,0,0,.45)'],
        );
        x.fillRect(i * 32, 0, 32, 512);
      }
      for (let j = 0; j < 512; j += 43) {
        x.fillStyle = 'rgba(0,0,0,.18)';
        x.fillRect(0, j, 1024, 2);
      }
      patine(x, 1024, 512, 0.2, 0.35);
      if (e) {
        x.fillStyle = degrade(
          x,
          0,
          512,
          0,
          0,
          [0, 'rgba(0,0,0,0)'],
          [0.45, 'rgba(0,0,0,.55)'],
          [1, 'rgba(0,0,0,.93)'],
        );
        x.fillRect(0, 0, 1024, 512);
      }
    };
    return matiere({
      map: oeil(1024, 512, f(0)),
      emissiveMap: oeil(1024, 512, f(1)),
      emissive: rvb(1.5, 1, 0.62),
      roughness: 0.62,
      side: THREE.DoubleSide,
    });
  }),
};
{
  const l = [];
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const a = new Vecteur3(x * 0.9, -8.3, z * 0.9),
        b = new Vecteur3(x * 0.75, -6.6, z * 0.75),
        q = new THREE.Quaternion().setFromUnitVectors(
          new Vecteur3(0, 1, 0),
          b.clone().sub(a).normalize(),
        );
      l.push([
        new THREE.CylinderGeometry(0.05, 0.05, 1, 5),
        new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new Vecteur3(1, 1.75, 1)),
      ]);
    }
  FORMES.corde = fusionne(l);
}
const chiffresRomains = 'I II III IV V VI VII VIII IX X XI XII'.split(' ').map(
  (n) =>
    new THREE.SpriteMaterial({
      map: textureDessinee(128, 64, (x) => {
        x.fillStyle = '#ffe2ad';
        x.font = '700 50px Georgia,serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(n, 64, 34);
      }),
      transparent: true,
      depthWrite: false,
    }),
);
let circuit = null;
function route(distance) {
  const position = borne(distance / ESPACEMENT, 0, NB_ETAPES - 0.001),
    etape = position | 0,
    fraction = adoucit(position - etape),
    depart = circuit.pts[etape],
    arrivee = circuit.pts[etape + 1];
  return [interpole(depart[0], arrivee[0], fraction), interpole(depart[1], arrivee[1], fraction)];
}
function creeParcours(graine) {
  if (circuit) {
    scene.remove(circuit.g);
    circuit.im.dispose();
    circuit.ih.geometry.dispose();
  }
  const tirage = generateur(graine),
    groupe = new THREE.Group();
  scene.add(groupe);
  circuit = { g: groupe, pts: [], ann: [], obs: [], etin: [] };
  let x = 0,
    y = 16;
  for (let i = 0; i <= NB_ETAPES; i++) {
    if (i % 8 === 6 && i < 50) {
      x = (tirage() * 2 - 1) * 5;
      y = tirage() < 0.55 ? 8 : 31;
    } else if (i > 1 && i < NB_ETAPES - 1) {
      x = borne(x + (tirage() * 2 - 1) * 19, -18, 18);
      y = borne(y + (tirage() * 2 - 1) * 15, 8, 35);
    } else if (i >= NB_ETAPES - 1) {
      x = 0;
      y = 24;
    }
    circuit.pts.push([x, y]);
  }
  const place = (o, distance, x, y) => {
    o.position.set(x, y, -distance);
    groupe.add(o);
    return o;
  };
  for (let i = 2; i < NB_ETAPES; i++) {
    const distance = i * ESPACEMENT,
      [routeX, routeY] = circuit.pts[i];
    if (i % 4 === 0 && i <= 48) {
      const n = circuit.ann.length,
        o = new THREE.Group();
      o.add(new THREE.Mesh(FORMES.ann, MATIERES.ann));
      o.add(new THREE.Mesh(FORMES.ann2, MATIERES.neon));
      const s = new THREE.Sprite(chiffresRomains[n]);
      s.scale.set(5, 2.5, 1);
      s.position.y = 8;
      o.add(s);
      place(o, distance, routeX, routeY);
      circuit.ann.push({ d: distance, x: routeX, y: routeY, o, etat: 0 });
    } else if (i % 8 === 6 && i < 50) {
      const o = place(new THREE.Mesh(FORMES.pont, MATIERES.pont), distance, 0, 0),
        n = new THREE.Mesh(boite, neige);
      n.scale.set(72, 0.3, 7.8);
      n.position.y = 21.5;
      o.add(n);
      o.add(new THREE.Mesh(FORMES.orne, MATIERES.orne));
      const q = [],
        c = [];
      for (let k = -34; k <= 34; k += 3.4) {
        const t = PALETTE[Math.abs(Math.round(k / 3.4)) % 4];
        q.push(k, 23.4, 4.4);
        c.push(t.r, t.g, t.b);
      }
      o.add(points(q, c, haloPont));
      circuit.obs.push({ t: 'pont', d: distance, o });
    } else if (i > 2 && i % 2) {
      const sorte = tirage(),
        difficulte = i / NB_ETAPES;
      if (sorte < 0.36) {
        const nombreObjets = difficulte > 0.6 ? 2 : 1;
        for (let k = 0; k < nombreObjets; k++) {
          const a = tirage() * 6.283;
          let ballonX = borne(routeX + Math.cos(a + k * 3) * 13, -21, 21),
            ballonY = borne(routeY + Math.sin(a + k * 3) * 12, 11, 38);
          if (Math.hypot(ballonX - routeX, ballonY - routeY) < 9.5) {
            ballonX = routeX > 0 ? routeX - 13 : routeX + 13;
          }
          const o = new THREE.Group();
          o.add(new THREE.Mesh(FORMES.bal, MATIERES.bal[(tirage() * 3) | 0]));
          const c = new THREE.Mesh(FORMES.nac, MATIERES.nac);
          c.position.y = -9;
          o.add(c);
          o.add(new THREE.Mesh(FORMES.corde, MATIERES.corde));
          const flammeBallon = new THREE.Sprite(MATIERES.feu);
          flammeBallon.position.y = -6.6;
          flammeBallon.scale.set(3, 4, 1);
          o.add(flammeBallon);
          o.rotation.y = tirage() * 6;
          place(o, distance + k * 14, ballonX, ballonY);
          circuit.obs.push({
            t: 'bal',
            d: distance + k * 14,
            x: ballonX,
            y: ballonY,
            r: 6.1,
            o,
            ph: tirage() * 6,
          });
        }
      } else if (sorte < 0.7) {
        const nombreObjets = (4 + difficulte * 5) | 0;
        for (let k = 0; k < nombreObjets; k++) {
          const lanterneX = (tirage() * 2 - 1) * 22,
            lanterneY = 6 + tirage() * 32,
            lanterneD = distance + (tirage() * 2 - 1) * 20,
            c = route(lanterneD);
          if (Math.hypot(lanterneX - c[0], lanterneY - c[1]) < 6) continue;
          const o = new THREE.Group();
          o.add(new THREE.Mesh(FORMES.lan, MATIERES.lan));
          const h = new THREE.Sprite(MATIERES.hal);
          h.scale.set(10, 10, 1);
          o.add(h);
          place(o, lanterneD, lanterneX, lanterneY);
          circuit.obs.push({
            t: 'lan',
            d: lanterneD,
            x: lanterneX,
            y: lanterneY,
            r: 2,
            o,
            ph: tirage() * 6,
          });
        }
      } else {
        const nombreObjets = difficulte > 0.6 ? 3 : 2;
        for (let k = 0; k < nombreObjets; k++) {
          const s = (k + (i >> 1)) % 2 ? 1 : -1,
            bouteilleD = distance + k * 17 - 10,
            b = new THREE.Group();
          b.add(new THREE.Mesh(FORMES.btl, MATIERES.btl));
          const e = new THREE.Mesh(FORMES.etq, MATIERES.et);
          e.position.y = 4;
          e.material = MATIERES.etq;
          b.add(e);
          const goulot = new THREE.Mesh(FORMES.gou, MATIERES.et);
          goulot.position.y = 12.2;
          b.add(goulot);
          b.rotation.z = s * 0.42;
          b.scale.setScalar(1.1);
          place(b, bouteilleD, s * (DEMI_FLEUVE + 5.5), 5);
          const o = new THREE.Mesh(FORMES.bou, MATIERES.bou);
          place(o, bouteilleD, 0, -50);
          circuit.obs.push({
            t: 'bou',
            d: bouteilleD,
            x: 0,
            y: -50,
            r: 1.6,
            o,
            b,
            s,
            t0: -1,
            haut: -6 + tirage() * 24,
          });
        }
      }
    }
    if (i < NB_ETAPES - 1 && (i % 3 || tirage() < 0.5)) {
      for (let k = 1; k < 8; k++) {
        const etincelleD = distance + (k * ESPACEMENT) / 8,
          c = route(etincelleD);
        if (circuit.obs.some((o) => o.t === 'pont' && Math.abs(o.d - etincelleD) < 7)) continue;
        circuit.etin.push({ d: etincelleD, x: c[0], y: c[1], pris: 0 });
      }
    }
  }
  circuit.obs.sort((a, b) => a.d - b.d);
  const n = circuit.etin.length,
    q = [],
    c = [];
  circuit.im = new THREE.InstancedMesh(FORMES.etin, MATIERES.etin, n);
  circuit.im.frustumCulled = false;
  circuit.etin.forEach((e, i) => {
    q.push(e.x, e.y, -e.d);
    c.push(1, 0.72, 0.35);
    pose.position.set(e.x, e.y, -e.d);
    pose.scale.setScalar(1);
    pose.rotation.set(0, 0, 0);
    pose.updateMatrix();
    circuit.im.setMatrixAt(i, pose.matrix);
  });
  circuit.ih = points(q, c, haloEtincelle);
  groupe.add(circuit.im, circuit.ih);
}
const haloPont = matiereHalo(1.7, 1, 2.2),
  haloEtincelle = matiereHalo(4.6, 1, 1.5, etoile);
MATIERES.feu = new THREE.SpriteMaterial({
  map: halo,
  color: rvb(4, 2, 0.7),
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
FORMES.etq = new THREE.CylinderGeometry(2.24, 2.24, 3.2, 40, 1, true);
FORMES.gou = new THREE.CylinderGeometry(0.9, 1, 3.6, 24);
function retireEtincelle(indice) {
  circuit.etin[indice].pris = 1;
  pose.scale.setScalar(0);
  pose.updateMatrix();
  circuit.im.setMatrixAt(indice, pose.matrix);
  circuit.im.instanceMatrix.needsUpdate = true;
  circuit.ih.geometry.attributes.position.setY(indice, -9999);
  circuit.ih.geometry.attributes.position.needsUpdate = true;
}
