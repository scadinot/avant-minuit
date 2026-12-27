/* ---------- Quais, réverbères, arbres et guirlandes ---------- */
/* halos */
const halo = textureDessinee(
  128,
  128,
  (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      g.addColorStop(u, `rgba(255,255,255,${Math.pow(1 - u, 2.6).toFixed(3)})`);
    }
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  },
  { lin: 1 },
);
const etoile = textureDessinee(
  128,
  128,
  (x) => {
    x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 40);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.2, '#fff8');
    g.addColorStop(1, '#fff0');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++) {
      x.save();
      x.translate(64, 64);
      x.rotate((i * Math.PI) / 4);
      const l = i % 2 ? 34 : 62;
      x.fillStyle = degrade(x, -l, 0, l, 0, [0, '#fff0'], [0.5, '#fff'], [1, '#fff0']);
      x.fillRect(-l, -1.1, l * 2, 2.2);
      x.restore();
    }
  },
  { lin: 1 },
);
const matiereHalo = (taille, o = 1, k = 1, map = halo) =>
  new THREE.PointsMaterial({
    map,
    size: taille,
    color: rvb(k, k, k),
    vertexColors: true,
    transparent: true,
    opacity: o,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
function points(p, c, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Points(g, mat);
  m.frustumCulled = false;
  return m;
}

/* quais */
{
  const LQ = LONGUEUR + 1500,
    a = creeToile(1024, 512),
    b = creeToile(1024, 512);
  pierre(a, b, 1024, 512, 64, 150, '#6f6a5e');
  a.fillStyle = degrade(
    a,
    0,
    512,
    0,
    230,
    [0, 'rgba(6,12,10,.92)'],
    [0.4, 'rgba(14,22,16,.6)'],
    [1, 'rgba(0,0,0,0)'],
  );
  a.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) {
    a.fillStyle = 'rgba(8,10,8,.25)';
    a.fillRect(hasardVille() * 1024, 0, 3 + hasardVille() * 12, 60 + hasardVille() * 300);
  }
  const mur = texturesPhoto
    ? matiere({
        ...matierePhoto(texturesPhoto.quai, [LQ / 5.4, 1]),
        color: rvb(0.62, 0.76, 0.98),
        envMapIntensity: 1.3,
      })
    : matiere({
        map: textureDepuis(a, { rep: [LQ / 14, 1] }),
        bumpMap: textureDepuis(b, { lin: 1, rep: [LQ / 14, 1] }),
        bumpScale: 0.3,
        roughness: 0.72,
        envMapIntensity: 1.3,
      });
  const sol = creeToile(512, 1024),
    lum = creeToile(512, 1024);
  sol.fillStyle = '#b9c3cd';
  sol.fillRect(0, 0, 512, 1024);
  const solN = texturesPhoto && creeToile(512, 1024);
  if (texturesPhoto) {
    carrele(sol, texturesPhoto.nei.d, 256, 512, 1024);
    carrele(solN, texturesPhoto.nei.n, 256, 512, 1024);
  }
  patine(sol, 512, 1024, 0.35, 0.9);
  sol.fillStyle = 'rgba(50,52,56,.55)';
  sol.fillRect(300, 0, 150, 1024);
  patine(sol, 512, 1024, 0.3, 0.5);
  for (const X of [330, 415]) {
    sol.fillStyle = 'rgba(20,22,26,.45)';
    sol.fillRect(X, 0, 16, 1024);
  }
  for (let i = 0; i < 70; i++) {
    const X = 190 + Math.sin(i * 0.4) * 26 + (i % 2) * 13,
      Y = i * 15;
    sol.fillStyle = 'rgba(60,70,84,.5)';
    sol.beginPath();
    sol.ellipse(X, Y, 4, 7, 0.1, 0, 7);
    sol.fill();
  }
  lum.fillStyle = '#000';
  lum.fillRect(0, 0, 512, 1024);
  for (const Y of [0, 1024]) {
    const g = lum.createRadialGradient(128, Y, 0, 128, Y, 420);
    g.addColorStop(0, 'rgba(255,176,96,.95)');
    g.addColorStop(0.25, 'rgba(255,160,80,.42)');
    g.addColorStop(1, 'rgba(255,150,70,0)');
    lum.fillStyle = g;
    lum.fillRect(0, 0, 512, 1024);
  }
  lum.globalCompositeOperation = 'multiply';
  lum.drawImage(sol.canvas, 0, 0);
  const dg = (lum.globalCompositeOperation = 'lighter');
  lum.fillStyle = degrade(
    lum,
    512,
    0,
    300,
    0,
    [0, 'rgba(255,160,80,.35)'],
    [1, 'rgba(255,150,70,0)'],
  );
  lum.fillRect(300, 0, 212, 1024);
  const mk = (c, s, l) => textureDepuis(c, { rep: [s, LQ / 30], lin: l });
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LQ, 5.4), mur);
    m.rotation.y = (-s * Math.PI) / 2;
    m.position.set(s * DEMI_FLEUVE, 2.7, -LONGUEUR / 2);
    scene.add(m);
    if (texturesPhoto) {
      const v = textureDessinee(
        256,
        256,
        (x) => {
          x.fillStyle = degrade(
            x,
            0,
            256,
            0,
            0,
            [0, 'rgba(3,7,5,.94)'],
            [0.22, 'rgba(6,11,8,.8)'],
            [0.5, 'rgba(8,10,8,.3)'],
            [1, 'rgba(0,0,0,.05)'],
          );
          x.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 22; i++) {
            x.fillStyle = `rgba(6,8,6,${hasardVille() * 0.3})`;
            x.fillRect(hasardVille() * 256, 0, 2 + hasardVille() * 9, 50 + hasardVille() * 200);
          }
        },
        { rep: [LQ / 22, 1] },
      );
      const o = new THREE.Mesh(
        m.geometry,
        new THREE.MeshBasicMaterial({ map: v, transparent: true, depthWrite: false }),
      );
      o.rotation.y = m.rotation.y;
      o.position.set(s * (DEMI_FLEUVE - 0.04), 2.7, -LONGUEUR / 2);
      scene.add(o);
    }
    const q = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, LQ),
      matiere({
        map: mk(sol, s),
        emissiveMap: mk(lum, s),
        emissive: rvb(0.75, 0.72, 0.68),
        roughness: 0.85,
        ...(texturesPhoto
          ? { normalMap: mk(solN, s, 1) }
          : { bumpMap: reliefNeige, bumpScale: 0.05 }),
      }),
    );
    q.rotation.x = -Math.PI / 2;
    q.position.set(s * (DEMI_FLEUVE + 7.25), 5, -LONGUEUR / 2);
    if (s < 0) {
      for (const t of [q.material.map, q.material.emissiveMap, q.material.normalMap].filter(
        Boolean,
      ))
        t.offset.x = 1;
    }
    scene.add(q);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(200, LQ), neige);
    f.rotation.x = -Math.PI / 2;
    f.position.set(s * (DEMI_FLEUVE + 112), 4.8, -LONGUEUR / 2);
    scene.add(f);
    for (const [mt, w, h, y] of [
      [pierreUnie, 1, 1, 5.5],
      [neigeLongue, 1.15, 0.24, 6.1],
    ]) {
      const o = new THREE.Mesh(boite, mt);
      o.scale.set(w, h, LQ);
      o.position.set(s * (DEMI_FLEUVE + 0.45), y, -LONGUEUR / 2);
      scene.add(o);
    }
  }
}
/* réverbères, platanes, guirlandes, glaces */
const PALETTE_GUIRLANDE = ['#ffc070', '#ff5a3c', '#fff0d8', '#58d8c4'].map(couleur);
{
  const fut = new THREE.LatheGeometry(
    [
      [0.62, 0],
      [0.62, 0.5],
      [0.36, 0.9],
      [0.3, 1.7],
      [0.17, 2],
      [0.12, 7.6],
      [0.24, 7.8],
      [0.12, 8],
      [0.34, 8.35],
    ].map((a) => new THREE.Vector2(...a)),
    10,
  );
  const tete = new THREE.CylinderGeometry(0.62, 0.36, 1.25, 6),
    chap = new THREE.ConeGeometry(0.78, 0.6, 6);
  const mats = [],
    p = [],
    c = [],
    p2 = [],
    c2 = [],
    p3 = [],
    c3 = [],
    te = PALETTE_GUIRLANDE,
    arb = [[], []];
  /* platane nu enneigé : écorce claire tachetée */
  const arbre = (gr) => {
    const r = generateur(gr),
      l = [],
      bouts = [],
      cy = new THREE.CylinderGeometry(0.62, 1, 1, 5, 1, true);
    cy.translate(0, 0.5, 0);
    (function br(o, q, lg, ra, n) {
      const m = new THREE.Matrix4().compose(o, q, new Vecteur3(ra, lg, ra));
      l.push([cy, m]);
      const f = new Vecteur3(0, lg, 0).applyQuaternion(q).add(o);
      if (!n) {
        bouts.push(f);
        return;
      }
      const nb = n > 2 ? 4 : 3;
      for (let i = 0; i < nb; i++) {
        const e = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(
            (0.35 + r() * 0.5) * Math.cos((i * 6.283) / nb + r()),
            r() * 6,
            (0.35 + r() * 0.5) * Math.sin((i * 6.283) / nb + r()),
          ),
        );
        br(f.clone(), q.clone().multiply(e), lg * (0.6 + r() * 0.2), ra * 0.56, n - 1);
      }
    })(new Vecteur3(), new THREE.Quaternion(), 4, 0.32, 3);
    const g = fusionne(l),
      N = g.attributes.normal,
      k = [];
    for (let i = 0; i < N.count; i++) {
      const s = borne((N.getY(i) - 0.12) * 2.4, 0, 1);
      {
        const tache = r() < 0.4 ? 0.45 : 1;
        k.push(
          interpole(0.15 * tache, 0.6, s),
          interpole(0.13 * tache, 0.66, s),
          interpole(0.085 * tache, 0.74, s),
        );
      }
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3));
    g.b = bouts;
    return g;
  };
  const A = [arbre(4), arbre(9)];
  for (const s of [-1, 1])
    for (let z = 120, i = 0; z > -FIN_VILLE; z -= 30, i++) {
      const x = s * (DEMI_FLEUVE + 3.6);
      mats.push([x, 5, z, 1, 1, 1]);
      p.push(x, 14, z);
      c.push(1, 0.62, 0.28);
      for (let k = 1; k < 18; k++) {
        const u = k / 18,
          t = te[k % 4];
        p2.push(x, 12.9 - 2.2 * 4 * u * (1 - u), z - 30 * u);
        c2.push(t.r, t.g, t.b);
      }
      const v = (i + (s > 0)) % 2,
        e = 1 + hasardVille() * 0.3,
        ax = s * (DEMI_FLEUVE + 5.2),
        az = z - 15,
        ro = hasardVille() * 6;
      arb[v].push([ax, 5, az, e, e, e, ro]);
      if (i % 2 === 0)
        for (const b of A[v].b) {
          const q = b
            .clone()
            .multiplyScalar(e)
            .applyAxisAngle(new Vecteur3(0, 1, 0), ro);
          p3.push(ax + q.x, 5 + q.y, az + q.z);
          c3.push(1, 0.66, 0.32);
        }
    }
  const fonte = matiere({ color: rvb(0.012, 0.018, 0.017), roughness: 0.42, metalness: 0.75 });
  semis(fut, fonte, mats, null, 360, false);
  semis(
    tete,
    new THREE.MeshBasicMaterial({ color: rvb(5.5, 3.3, 1.5) }),
    mats.map((m) => [m[0], 13.95, m[2], 1, 1, 1]),
  );
  semis(
    chap,
    fonte,
    mats.map((m) => [m[0], 14.85, m[2], 1, 1, 1]),
    null,
    240,
    false,
  );
  A.forEach((g, i) =>
    semis(g, matiere({ vertexColors: true, roughness: 0.95 }), arb[i], null, 320, false),
  );
  scene.add(
    points(p, c, matiereHalo(8, 0.32)),
    points(p2, c2, matiereHalo(0.9, 1, 2.6)),
    points(p3, c3, matiereHalo(0.55, 1, 2)),
  );
  const gg = new THREE.CylinderGeometry(1, 1.04, 1, 13);
  {
    const P = gg.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const X = P.getX(i),
        Z = P.getZ(i),
        a = Math.atan2(Z, X),
        f = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5);
      P.setX(i, X * f);
      P.setZ(i, Z * f);
    }
    gg.computeVertexNormals();
  }
  const gl = [];
  for (let i = 0; i < 380; i++)
    gl.push([
      (hasardVille() * 2 - 1) * (DEMI_FLEUVE - 2),
      0.03,
      140 - hasardVille() * (FIN_VILLE + 140),
      0.7 + hasardVille() ** 2 * 4,
      0.22,
      0.6 + hasardVille() ** 2 * 3,
      hasardVille() * 3,
    ]);
  semis(gg, neige, gl);
}
