/* ---------- Façades et toits ---------- */
/* façades haussmanniennes */
const COULEUR_FER = '#101315';
function facade(teinte, n) {
  const S = 1024,
    HD = texturesPhoto && !matchMedia('(pointer:coarse)').matches ? 2 : 1,
    a = creeToile(S * HD, S * HD),
    b = creeToile(S, S),
    e = creeToile(S, S),
    r = creeToile(S, S),
    D = S / 6;
  a.scale(HD, HD);
  pierre(a, b, S, S, D / 6, 86, teinte, texturesPhoto?.fac, 256);
  r.fillStyle = '#e0e0e0';
  r.fillRect(0, 0, S, S);
  if (texturesPhoto) {
    carrele(r, texturesPhoto.fac.r, 256, S, S);
    r.fillStyle = 'rgba(224,224,224,.45)';
    r.fillRect(0, 0, S, S);
  }
  e.fillStyle = '#000';
  e.fillRect(0, 0, S, S);
  e.fillStyle = degrade(
    e,
    0,
    S,
    0,
    S * 0.5,
    [0, 'rgba(255,160,80,.34)'],
    [0.35, 'rgba(255,150,75,.13)'],
    [1, 'rgba(255,140,70,0)'],
  );
  e.fillRect(0, 0, S, S);
  for (let f = 0; f < 6; f++) {
    const Y = f * D;
    a.fillStyle = 'rgba(255,246,226,.35)';
    a.fillRect(0, Y, S, 9);
    a.fillStyle = degrade(a, 0, Y + 9, 0, Y + 40, [0, 'rgba(10,8,6,.62)'], [1, 'rgba(10,8,6,0)']);
    a.fillRect(0, Y + 9, S, 31);
    b.fillStyle = '#fff';
    b.fillRect(0, Y, S, 9);
    for (let c = 0; c < 6; c++) {
      const X = c * D + D / 2;
      if (f === 5) {
        // boutiques
        const w = 128,
          h = 118,
          x0 = X - w / 2,
          y0 = S - h,
          L2 = ['#ffcf8a', '#ffe2b0', '#ffb765', '#ffd9a0'][(hasardVille() * 4) | 0],
          ouv = hasardVille() < 0.75,
          col = ['#3a1414', '#122a22', '#14202e', '#2b2118'][n];
        a.fillStyle = col;
        a.fillRect(x0 - 9, y0 - 24, w + 18, h + 24);
        b.fillStyle = '#ddd';
        b.fillRect(x0 - 9, y0 - 24, w + 18, h + 24);
        a.fillStyle = '#0a0d10';
        a.fillRect(x0, y0, w, h);
        r.fillStyle = '#181818';
        r.fillRect(x0, y0, w, h);
        e.fillStyle = '#000';
        e.fillRect(x0 - 9, y0 - 24, w + 18, h + 24);
        if (ouv) {
          e.fillStyle = degrade(e, 0, y0, 0, S, [0, L2], [0.55, '#c98645'], [1, '#5a3315']);
          e.fillRect(x0, y0, w, h);
          for (let k = 0; k < 9; k++) {
            e.fillStyle = `rgba(${(hasardVille() * 70) | 0},${(hasardVille() * 40) | 0},20,.75)`;
            const q = 8 + hasardVille() * 16;
            e.fillRect(x0 + hasardVille() * (w - q), S - 14 - hasardVille() * 34, q, 60);
          }
          e.fillStyle = L2;
          e.globalAlpha = 0.55;
          e.fillRect(x0 + 18, y0 - 16, w - 36, 7);
          e.globalAlpha = 1;
        }
        for (const q of [e, a]) {
          q.fillStyle = q === e ? '#000' : col;
          q.fillRect(X - 2, y0, 4, h);
          q.fillRect(x0, y0 + 26, w, 3);
        }
        continue;
      }
      const w = 62,
        h = 112,
        x0 = X - w / 2,
        y0 = Y + 36,
        on = hasardVille() < 0.46,
        I = 0.3 + hasardVille() * 0.7;
      a.fillStyle = 'rgba(255,244,222,.42)';
      a.fillRect(x0 - 12, y0 - 12, w + 24, h + 14);
      b.fillStyle = '#e8e8e8';
      b.fillRect(x0 - 12, y0 - 12, w + 24, h + 14);
      a.fillRect(x0 - 17, y0 - 19, w + 34, 8);
      b.fillStyle = '#fff';
      b.fillRect(x0 - 17, y0 - 19, w + 34, 8);
      a.fillStyle = 'rgba(10,8,6,.5)';
      a.fillRect(x0 - 17, y0 - 11, w + 34, 3);
      b.fillStyle = '#222';
      b.fillRect(x0, y0, w, h);
      a.fillStyle = '#070a0d';
      a.fillRect(x0, y0, w, h);
      r.fillStyle = '#1c1c1c';
      r.fillRect(x0, y0, w, h);
      e.fillStyle = '#000';
      e.fillRect(x0, y0, w, h);
      if (on) {
        const T = ['255,196,120', '255,170,88', '255,214,158', '255,226,186'][
          (hasardVille() * 4) | 0
        ];
        e.fillStyle = degrade(
          e,
          0,
          y0,
          0,
          y0 + h,
          [0, `rgba(${T},${I})`],
          [0.45, `rgba(${T},${I * 0.72})`],
          [1, `rgba(${T},${I * 0.3})`],
        );
        e.fillRect(x0, y0, w, h);
        if (hasardVille() < 0.8)
          for (const s of [0, 1]) {
            const k = 9 + hasardVille() * 13;
            e.fillStyle = 'rgba(70,34,16,.62)';
            e.beginPath();
            const p = s ? x0 + w : x0,
              q = s ? -1 : 1;
            e.moveTo(p, y0);
            e.lineTo(p + q * k * 1.6, y0);
            e.quadraticCurveTo(p + q * k * 1.3, y0 + h * 0.6, p + q * k * 0.5, y0 + h);
            e.lineTo(p, y0 + h);
            e.fill();
          }
        if (hasardVille() < 0.3) {
          e.fillStyle = 'rgba(20,8,4,.8)';
          const q = x0 + 16 + hasardVille() * 24;
          e.beginPath();
          e.arc(q, y0 + 56, 6, 0, 7);
          e.fill();
          e.fillRect(q - 9, y0 + 63, 18, 50);
        }
      } else {
        a.fillStyle = degrade(
          a,
          x0,
          y0,
          x0 + w,
          y0 + h,
          [0, 'rgba(90,120,150,.35)'],
          [0.5, 'rgba(40,55,70,.1)'],
          [1, 'rgba(90,120,150,.25)'],
        );
        a.fillRect(x0, y0, w, h);
        if (hasardVille() < 0.5) {
          a.fillStyle = 'rgba(190,185,170,.35)';
          a.fillRect(x0, y0, 16, h);
          a.fillRect(x0 + w - 16, y0, 16, h);
        }
      }
      for (const q of [a, e, b, r]) {
        q.fillStyle = q === a ? '#b9b3a4' : q === e ? '#0a0604' : '#aaa';
        q.fillRect(x0, y0, w, 4);
        q.fillRect(x0, y0, 4, h);
        q.fillRect(x0 + w - 4, y0, 4, h);
        q.fillRect(X - 3, y0, 6, h);
        for (const k of [0.27, 0.52, 0.77]) q.fillRect(x0, y0 + h * k, w, 2.6);
      }
      a.fillStyle = 'rgba(12,9,7,.20)';
      for (let k = 0; k < 5; k++)
        a.fillRect(
          x0 - 14 + hasardVille() * (w + 28),
          y0 + h,
          2 + hasardVille() * 5,
          30 + hasardVille() * 60,
        );
      if (f !== 1 && f !== 4) {
        // garde-corps
        for (const q of [a, e]) {
          q.fillStyle = q === a ? COULEUR_FER : '#000';
          q.fillRect(x0 - 4, y0 + h - 34, w + 8, 3);
          q.fillRect(x0 - 4, y0 + h - 5, w + 8, 3);
          for (let k = 0; k <= 9; k++) q.fillRect(x0 - 2 + k * 7.2, y0 + h - 34, 1.8, 32);
        }
        a.fillStyle = '#e9eef2';
        a.fillRect(x0 - 13, y0 + h, w + 26, 5);
      }
    }
  }
  patine(a, S, S, 0.25, 0.5);
  return matiere({
    map: textureDepuis(a),
    ...(texturesPhoto
      ? {
          normalMap: textureDepuis(normales(b, S, 256), { lin: 1 }),
          normalScale: new THREE.Vector2(1.1, 1.1),
        }
      : { bumpMap: textureDepuis(b, { lin: 1 }), bumpScale: 0.22 }),
    ...(texturesPhoto ? { color: rvb(1.05, 1.2, 1.42) } : {}),
    roughnessMap: textureDepuis(r, { lin: 1 }),
    roughness: 1,
    emissiveMap: textureDepuis(e),
    emissive: rvb(3, 2.7, 2.5),
    envMapIntensity: 1.5,
  });
}
const facades = ['#a8977a', '#9c8d74', '#b09f84', '#93866f'].map(facade);
const corps = [[], [], [], []],
  teintesCorps = [[], [], [], []],
  toits = [],
  neigeToits = [],
  cheminees = [],
  pots = [],
  corniches = [],
  balcons = [],
  neigeBalcons = [],
  grilles = [],
  lucarnes = [],
  neigeLucarnes = [],
  tourelles = [[], [], [], []],
  teintesTourelles = [[], [], [], []],
  coupoles = [],
  pointesCoupoles = [],
  stores = [],
  teintesStores = [];
const COULEURS_STORES = ['#8c1f1a', '#1c4a34', '#1d2f55', '#a8752a'].map(couleur);
for (const s of [-1, 1])
  for (let rang = 0; rang < 2; rang++)
    for (let z = 140; z > -FIN_VILLE; z -= 27) {
      const trouee = dansTrouee(s, z);
      if (trouee && !rang) continue;
      /* derrière un monument, le second rang recule */
      const h = (trouee ? 30 : rang ? 46 : 29) + hasardVille() * 9,
        x = s * (DEMI_FLEUVE + 25 + rang * 34 + (trouee ? 62 : 0) + hasardVille() * 1.2),
        w = 26.6,
        k = (hasardVille() * 4) | 0,
        v = 0.72 + hasardVille() * 0.42,
        fx = x - s * 11.5;
      corps[k].push([x, 5 + h / 2, z, 23, h, w]);
      teintesCorps[k].push(
        rvb(v, v * (0.95 + hasardVille() * 0.06), v * (0.88 + hasardVille() * 0.12)),
      );
      toits.push([x, 5 + h + 3.6, z, 23.6, 7, w + 0.3]);
      neigeToits.push([x, 5 + h + 7.2, z, 17.7, 0.6, w * 0.75]);
      corniches.push([x, 5 + h - 0.1, z, 24.8, 0.9, w + 0.35]);
      for (const q of [-12.4, 3]) {
        cheminees.push([x + s * 2, 5 + h + 8.4, z + q, 9, 4.4, 1.5]);
        for (let j = 0; j < 6; j++)
          pots.push([x + s * 2 - 3.7 + j * 1.5, 5 + h + 11.3, z + q, 0.42, 1.5, 0.42]);
      }
      for (let j = 0; j < 4; j++) {
        const q = z - 9.6 + j * 6.4;
        lucarnes.push([x - s * 10.2, 5 + h + 3.1, q, 3.2, 3.6, 2.3]);
        neigeLucarnes.push([x - s * 10.2, 5 + h + 5.05, q, 3.6, 0.35, 2.8]);
      }
      if (!rang)
        for (const f of [1, 4]) {
          const y = 5 + h * (1 - (f + 1) / 6) + h * 0.018;
          balcons.push([fx - s * 0.55, y, z, 1.3, 0.32, w * 0.95]);
          neigeBalcons.push([fx - s * 0.6, y + 0.22, z, 1.1, 0.14, w * 0.95]);
          grilles.push([fx - s * 1.15, y + 0.75, z, w * 0.95, 1.25, 1, Math.PI / 2]);
        }
      if (!rang) {
        /* stores des cafés et des boutiques, une couleur par immeuble */
        const teinte = COULEURS_STORES[(hasardVille() * 4) | 0];
        if (hasardVille() < 0.75)
          for (let c = 0; c < 6; c++) {
            if (hasardVille() < 0.25) continue;
            stores.push([
              fx - s * 1.05,
              5 + h * 0.112,
              z + ((c + 0.5) / 6 - 0.5) * w,
              2.1,
              1.15,
              4.1,
              s > 0 ? Math.PI : 0,
            ]);
            teintesStores.push(teinte);
          }
        /* tourelle d'angle à coupole */
        if (hasardVille() < 0.2) {
          const zAngle = z + w / 2 - 1;
          tourelles[k].push([fx + s * 0.8, 5 + (h + 2.5) / 2, zAngle, 3.9, h + 2.5, 3.9]);
          teintesTourelles[k].push(teintesCorps[k][teintesCorps[k].length - 1]);
          coupoles.push([fx + s * 0.8, 5 + h + 2.5, zAngle, 4.3, 7.5, 4.3]);
          pointesCoupoles.push([fx + s * 0.8, 5 + h + 11.6, zAngle, 0.35, 4, 0.35]);
        }
      }
    }
corps.forEach((l, i) => semis(boite, facades[i], l, teintesCorps[i]));
{
  const store = boite.clone(),
    p = store.attributes.position;
  /* le bord libre descend, comme une toile tendue */
  for (let i = 0; i < p.count; i++)
    if (p.getX(i) > 0) p.setY(i, p.getY(i) > 0 ? -0.2 : -0.5);
    else p.setY(i, p.getY(i) > 0 ? 0.5 : 0.4);
  store.computeVertexNormals();
  const toile = textureDessinee(128, 32, (x) => {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 128, 32);
    x.fillStyle = '#ddd2bd';
    for (let i = 0; i < 128; i += 32) x.fillRect(i, 0, 5, 32);
    patine(x, 128, 32, 0.2, 0.5);
  });
  semis(
    store,
    matiere({ map: toile, roughness: 0.85, emissive: rvb(0.03, 0.02, 0.012) }),
    stores,
    teintesStores,
    420,
    false,
  );
}
{
  const rond = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true);
  tourelles.forEach((l, i) => semis(rond, facades[i], l, teintesTourelles[i]));
}
const pierreUnie = matiere({ color: rvb(0.34, 0.29, 0.215), roughness: 0.88 });
semis(boite, pierreUnie, corniches);
semis(boite, pierreUnie, balcons, null, 420, false);
semis(boite, neige, neigeBalcons, null, 240, false);
{
  const t = textureDessinee(1024, 64, (x) => {
    x.clearRect(0, 0, 1024, 64);
    x.strokeStyle = x.fillStyle = COULEUR_FER;
    x.fillRect(0, 0, 1024, 6);
    x.fillRect(0, 56, 1024, 6);
    x.lineWidth = 2.4;
    for (let i = 0; i < 1024; i += 16) {
      x.fillRect(i, 0, 3, 64);
    }
    for (let i = 8; i < 1024; i += 32) {
      x.beginPath();
      x.arc(i + 1.5, 30, 11, 0, 7);
      x.stroke();
    }
  });
  semis(
    new THREE.PlaneGeometry(1, 1),
    matiere({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.6 }),
    grilles,
    null,
    320,
    false,
  );
}
const zinc = texturesPhoto
  ? (() => {
      const a = creeToile(2048, 512),
        n = creeToile(1024, 256),
        k = creeToile(1024, 256);
      carrele(a, texturesPhoto.toit.d, 410, 2048, 512);
      carrele(n, texturesPhoto.toit.n, 205, 1024, 256);
      carrele(k, texturesPhoto.toit.r, 205, 1024, 256);
      /* le zinc parisien : gris-bleu, en longues feuilles séparées par des joints debout */
      a.fillStyle = 'rgba(112,130,146,.84)';
      a.fillRect(0, 0, 2048, 512);
      n.fillStyle = 'rgba(128,128,255,.85)';
      n.fillRect(0, 0, 1024, 256);
      k.fillStyle = 'rgba(150,150,150,.8)';
      k.fillRect(0, 0, 1024, 256);
      for (let i = 0; i < 2048; i += 64) {
        a.fillStyle = `rgba(${hasardVille() < 0.5 ? '10,20,30' : '225,238,250'},${hasardVille() * 0.16})`;
        a.fillRect(i, 0, 64, 512);
        a.fillStyle = 'rgba(14,20,26,.6)';
        a.fillRect(i + 5, 0, 5, 512);
        a.fillStyle = 'rgba(225,238,248,.6)';
        a.fillRect(i, 0, 5, 512);
        n.fillStyle = 'rgb(60,128,215)';
        n.fillRect(i / 2 - 2, 0, 3, 256);
        n.fillStyle = 'rgb(196,128,215)';
        n.fillRect(i / 2 + 2, 0, 3, 256);
      }
      patine(a, 2048, 512, 0.12, 0.6);
      const m = creeToile(2048, 512);
      carrele(m, texturesPhoto.nei.d, 512, 2048, 512);
      m.globalCompositeOperation = 'destination-in';
      const g = creeToile(2048, 512);
      for (let i = 0; i < 620; i++) {
        const y = hasardVille() ** 2.2;
        g.fillStyle = `rgba(255,255,255,${0.3 + hasardVille() * 0.6})`;
        g.beginPath();
        g.ellipse(
          hasardVille() * 2048,
          512 - y * 320,
          14 + hasardVille() * 70,
          5 + hasardVille() * 16,
          0,
          0,
          7,
        );
        g.fill();
      }
      m.drawImage(g.canvas, 0, 0);
      a.drawImage(m.canvas, 0, 0);
      const o = { rep: [4, 1] };
      return matiere({
        map: textureDepuis(a, o),
        normalMap: textureDepuis(n, { lin: 1, ...o }),
        roughnessMap: textureDepuis(k, { lin: 1, ...o }),
        roughness: 0.9,
        metalness: 0.25,
        envMapIntensity: 1.6,
      });
    })()
  : (() => {
      const a = creeToile(512, 256),
        b = creeToile(512, 256);
      a.fillStyle = '#56636c';
      a.fillRect(0, 0, 512, 256);
      b.fillStyle = '#777';
      b.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 512; i += 26) {
        a.fillStyle = `rgba(${hasardVille() < 0.5 ? '0,0,0' : '255,255,255'},${hasardVille() * 0.12})`;
        a.fillRect(i, 0, 26, 256);
        a.fillStyle = 'rgba(0,0,0,.4)';
        a.fillRect(i + 2, 0, 2, 256);
        a.fillStyle = 'rgba(255,255,255,.25)';
        a.fillRect(i, 0, 2, 256);
        b.fillStyle = '#fff';
        b.fillRect(i, 0, 4, 256);
      }
      patine(a, 512, 256, 0.4, 0.8);
      for (let i = 0; i < 420; i++) {
        const y = hasardVille() ** 2.2;
        a.fillStyle = `rgba(226,234,242,${0.25 + hasardVille() * 0.5})`;
        a.beginPath();
        a.ellipse(
          hasardVille() * 512,
          256 - y * 150,
          6 + hasardVille() * 26,
          3 + hasardVille() * 9,
          0,
          0,
          7,
        );
        a.fill();
      }
      return matiere({
        map: textureDepuis(a, { rep: [4, 1] }),
        bumpMap: textureDepuis(b, { lin: 1, rep: [4, 1] }),
        bumpScale: 0.12,
        roughness: 0.55,
        metalness: 0.35,
      });
    })();
const formeMansarde = new THREE.CylinderGeometry(0.52, 0.7071, 1, 4, 1);
formeMansarde.rotateY(Math.PI / 4);
semis(formeMansarde, zinc, toits);
{
  const profil = [
    [1.12, 0],
    [1.12, 0.05],
    [1, 0.08],
    [0.98, 0.3],
    [0.86, 0.58],
    [0.62, 0.8],
    [0.3, 0.93],
    [0.26, 1],
    [0, 1.02],
  ].map((a) => new THREE.Vector2(...a));
  semis(new THREE.LatheGeometry(profil, 20), zinc, coupoles);
  semis(new THREE.ConeGeometry(1, 1, 6), zinc, pointesCoupoles, null, 420, false);
}
semis(boite, neige, neigeToits);
semis(boite, neige, neigeLucarnes, null, 240, false);
semis(
  boite,
  matiere({
    map: textureDessinee(256, 128, (x) => {
      pierre(x, creeToile(256, 128), 256, 128, 12, 30, '#7c4a37');
    }),
    roughness: 0.95,
  }),
  cheminees,
  null,
  480,
  false,
);
semis(
  new THREE.CylinderGeometry(0.8, 1, 1, 7),
  matiere({ color: rvb(0.28, 0.1, 0.055), roughness: 0.9 }),
  pots,
  null,
  240,
  false,
);
{
  const f = (e) => (x) => {
    x.fillStyle = e ? '#000' : '#77726a';
    x.fillRect(0, 0, 64, 96);
    x.fillStyle = e ? degrade(x, 0, 12, 0, 90, [0, '#ffc98a'], [1, '#8a4d20']) : '#0b0f13';
    x.fillRect(14, 14, 36, 70);
    x.fillStyle = e ? '#000' : '#c9c2b2';
    x.fillRect(30, 14, 4, 70);
    x.fillRect(14, 44, 36, 3);
  };
  const m = matiere({
      map: textureDessinee(64, 96, f(0)),
      emissiveMap: textureDessinee(64, 96, f(1)),
      emissive: rvb(1.3, 1.2, 1.1),
      roughness: 0.6,
    }),
    o = matiere({ map: m.map, roughness: 0.5 });
  semis(
    boite,
    m,
    lucarnes.filter((_, i) => i % 5 < 2),
  );
  semis(
    boite,
    o,
    lucarnes.filter((_, i) => i % 5 > 1),
  );
}
