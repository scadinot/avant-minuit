/* ---------- Fusée ---------- */
const fusee = new THREE.Group(),
  coque = new THREE.Group();
fusee.add(coque);
scene.add(fusee);
const laiton = matiere({
  color: rvb(1, 0.66, 0.27),
  metalness: 1,
  roughness: 0.24,
  envMapIntensity: 3,
});
{
  const ray = creeToile(1024, 512),
    rb = creeToile(1024, 512);
  ray.fillStyle = '#efe2c8';
  ray.fillRect(0, 0, 1024, 512);
  ray.strokeStyle = '#b8281a';
  ray.lineWidth = 74;
  for (let i = -512; i < 1536; i += 204.8) {
    ray.beginPath();
    ray.moveTo(i, 540);
    ray.lineTo(i + 568, -28);
    ray.stroke();
  }
  ray.fillStyle = '#efe2c8';
  ray.fillRect(0, 190, 1024, 132);
  ray.fillStyle = '#8f1c12';
  ray.fillRect(0, 196, 1024, 4);
  ray.fillRect(0, 312, 1024, 4);
  ray.font = '700 92px Georgia,serif';
  ray.textAlign = 'center';
  ray.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) ray.fillText('2027', 170 + i * 341, 258);
  patine(ray, 1024, 512, 0.35, 0.35);
  rb.fillStyle = '#888';
  rb.fillRect(0, 0, 1024, 512);
  patine(rb, 1024, 512, 0.8, 0.5);
  const M = (g, m, x, y, z, rx = -Math.PI / 2) => {
    const o = new THREE.Mesh(g, m);
    o.rotation.x = rx;
    o.position.set(x, y, z);
    coque.add(o);
    return o;
  };
  const laque = matiere({
      color: rvb(0.02, 0.13, 0.14),
      metalness: 0.25,
      roughness: 0.2,
      envMapIntensity: 3,
    }),
    carton = matiere({ color: rvb(0.05, 0.032, 0.02), roughness: 1, side: THREE.DoubleSide });
  M(
    new THREE.CylinderGeometry(0.75, 0.75, 3, 48, 1, true),
    matiere({
      map: textureDepuis(ray),
      bumpMap: textureDepuis(rb, { lin: 1 }),
      bumpScale: 0.015,
      roughness: 0.5,
      envMapIntensity: 2.2,
    }),
    0,
    0,
    0,
  );
  M(
    new THREE.LatheGeometry(
      [
        [0.98, 0],
        [0.96, 0.1],
        [0.72, 0.7],
        [0.4, 1.35],
        [0.12, 1.8],
        [0, 1.9],
      ].map((a) => new THREE.Vector2(...a)),
      40,
    ),
    laque,
    0,
    0,
    -1.5,
  );
  for (const z of [-1.45, -0.1 + 1.55])
    M(new THREE.TorusGeometry(0.77, 0.07, 12, 48), laiton, 0, 0, z, 0);
  M(new THREE.SphereGeometry(0.16, 18, 14), laiton, 0, 0, -3.4);
  M(new THREE.CylinderGeometry(0.74, 0.5, 0.5, 32, 1, true), carton, 0, 0, 1.55);
  M(
    new THREE.CircleGeometry(0.52, 28),
    new THREE.MeshBasicMaterial({ color: rvb(7, 2.6, 0.6) }),
    0,
    0,
    1.42,
    0,
  );
  M(
    new THREE.CylinderGeometry(0.1, 0.1, 6.6, 10),
    matiere({
      map: textureDessinee(64, 512, (x) => {
        x.fillStyle = '#a87b4c';
        x.fillRect(0, 0, 64, 512);
        for (let i = 0; i < 40; i++) {
          x.fillStyle = `rgba(60,34,14,${Math.random() * 0.35})`;
          x.fillRect(Math.random() * 64, 0, 1 + Math.random() * 2, 512);
        }
      }),
      roughness: 0.75,
    }),
    0,
    -0.86,
    2.2,
  );
  const sh = new THREE.Shape();
  sh.moveTo(0.7, -0.75);
  sh.quadraticCurveTo(1.55, 0.2, 1.6, 1);
  sh.lineTo(0.7, 0.7);
  const ai = new THREE.ExtrudeGeometry(sh, {
    depth: 0.06,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  ai.translate(0, 0, -0.03);
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(),
      o = new THREE.Mesh(ai, laque);
    o.rotation.x = Math.PI / 2;
    g.add(o);
    g.position.z = 0.75;
    g.rotation.z = i * 2.094 + 1.57;
    coque.add(g);
  }
}
const flamme = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: halo,
    color: rvb(2.6, 1, 0.28),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
);
flamme.position.z = 2.6;
fusee.add(flamme);
const torche = new THREE.PointLight(0xffffff, 1.6, 75, 1.7);
torche.color.setRGB(1, 0.5, 0.2);
torche.position.set(0, 2, 7);
fusee.add(torche);
