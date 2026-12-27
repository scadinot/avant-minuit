/* ---------- Textures dessinées ---------- */
const creeToile = (largeur, hauteur) => {
  const toile = document.createElement('canvas');
  toile.width = largeur;
  toile.height = hauteur;
  return toile.getContext('2d');
};
function textureDepuis(ctx, { lin: lineaire, rep: repetition } = {}) {
  const texture = new THREE.CanvasTexture(ctx.canvas);
  texture.anisotropy = MOBILE ? 2 : 8;
  if (!lineaire) texture.encoding = THREE.sRGBEncoding;
  if (repetition) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repetition);
  }
  return texture;
}
const textureDessinee = (largeur, hauteur, dessin, options) => {
  const ctx = creeToile(largeur, hauteur);
  dessin(ctx, largeur, hauteur);
  return textureDepuis(ctx, options);
};
const GRAIN = (() => {
  const x = creeToile(256, 256),
    d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random();
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v < 0.5 ? 0 : 255;
    d.data[i + 3] = Math.abs(v - 0.5) * 110;
  }
  x.putImageData(d, 0, 0);
  return x.canvas;
})();
function patine(ctx, largeur, hauteur, fin = 1, relief = 1) {
  ctx.save();
  ctx.globalAlpha = fin;
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat');
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.imageSmoothingQuality = 'high';
  for (const [n, a] of [
    [90, 0.5],
    [34, 0.6],
    [11, 0.7],
  ]) {
    ctx.globalAlpha = a * relief;
    ctx.drawImage(
      GRAIN,
      Math.random() * 150,
      Math.random() * 150,
      n,
      (n * hauteur) / largeur > 100 ? 100 : (n * hauteur) / largeur,
      0,
      0,
      largeur,
      hauteur,
    );
  }
  ctx.restore();
}
const degrade = (x, x0, y0, x1, y1, ...s) => {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  s.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};
const carrele = (ctx, image, cote, largeur, hauteur) => {
  for (let px = 0; px < largeur; px += cote)
    for (let py = 0; py < hauteur; py += cote) ctx.drawImage(image, px, py, cote, cote);
};
const texturePhoto = (image, repetition, lineaire) => {
  const texture = new THREE.Texture(image);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repetition);
  texture.anisotropy = MOBILE ? 2 : 8;
  if (!lineaire) texture.encoding = THREE.sRGBEncoding;
  texture.needsUpdate = true;
  return texture;
};
const matierePhoto = (photos, repetition) => ({
  map: texturePhoto(photos.d, repetition),
  normalMap: texturePhoto(photos.n, repetition, 1),
  roughnessMap: texturePhoto(photos.r, repetition, 1),
  roughness: 1,
});
/* relief dessiné (cadres, corniches) + relief photo de la pierre là où le mur est nu */
function normales(relief, cote, carreau) {
  const normales = creeToile(cote, cote);
  carrele(normales, texturesPhoto.fac.n, carreau, cote, cote);
  const image = normales.getImageData(0, 0, cote, cote),
    pixels = image.data,
    hauteurs = relief.getImageData(0, 0, cote, cote).data;
  for (let y = 0; y < cote; y++)
    for (let x = 0; x < cote; x++) {
      const i = (y * cote + x) * 4,
        X0 = hauteurs[i - (x ? 4 : 0)],
        X1 = hauteurs[i + (x < cote - 1 ? 4 : 0)],
        Y0 = hauteurs[i - (y ? cote * 4 : 0)],
        Y1 = hauteurs[i + (y < cote - 1 ? cote * 4 : 0)],
        mur = Math.abs(hauteurs[i] - 153) < 3 ? 1 : 0;
      pixels[i] = borne((mur ? pixels[i] : 128) + (X0 - X1) * 0.55, 0, 255);
      pixels[i + 1] = borne((mur ? pixels[i + 1] : 128) + (Y1 - Y0) * 0.55, 0, 255);
      if (!mur) pixels[i + 2] = 255;
    }
  normales.putImageData(image, 0, 0);
  return normales;
}
/* appareillage de pierre : couleur + relief */
function pierre(ctx, relief, largeur, hauteur, hauteurRang, largeurBloc, teinte, photos, cote) {
  if (texturesPhoto && photos) {
    carrele(ctx, photos.d, cote, largeur, hauteur);
    relief.fillStyle = '#999';
    relief.fillRect(0, 0, largeur, hauteur);
    if (photos !== texturesPhoto.fac || largeur !== hauteur || largeur < 1000)
      carrele(relief, photos.d, cote, largeur, hauteur);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = teinte;
    ctx.fillRect(0, 0, largeur, hauteur);
    ctx.restore();
    for (let j = 0, y = 0; y < hauteur; j++, y += hauteurRang) {
      ctx.fillStyle = 'rgba(18,14,10,.42)';
      ctx.fillRect(0, y, largeur, 1.8);
      ctx.fillStyle = 'rgba(255,250,238,.16)';
      ctx.fillRect(0, y + 2, largeur, 1.2);
      relief.fillStyle = '#5a5a5a';
      relief.fillRect(0, y, largeur, 2);
      for (let i = 0; i * largeurBloc < largeur; i++) {
        const X = i * largeurBloc + ((j % 2) * largeurBloc) / 2,
          v = Math.random();
        ctx.fillStyle =
          v < 0.5 ? `rgba(30,24,18,${v * 0.26})` : `rgba(255,248,232,${(v - 0.5) * 0.3})`;
        ctx.fillRect(X, y + 2, largeurBloc, hauteurRang - 2);
        ctx.fillStyle = 'rgba(18,14,10,.36)';
        ctx.fillRect(X, y, 1.6, hauteurRang);
        relief.fillRect(X, y, 2, hauteurRang);
      }
    }
    patine(ctx, largeur, hauteur, 0.12, 0.5);
    return;
  }
  ctx.fillStyle = teinte;
  ctx.fillRect(0, 0, largeur, hauteur);
  relief.fillStyle = '#999';
  relief.fillRect(0, 0, largeur, hauteur);
  for (let j = 0, y = 0; y < hauteur; j++, y += hauteurRang)
    for (let i = -1; i * largeurBloc < largeur; i++) {
      const X = i * largeurBloc + ((j % 2) * largeurBloc) / 2,
        v = Math.random();
      ctx.fillStyle =
        v < 0.5 ? `rgba(30,22,14,${v * 0.22})` : `rgba(255,246,228,${(v - 0.5) * 0.24})`;
      ctx.fillRect(X, y, largeurBloc, hauteurRang);
      ctx.fillStyle = 'rgba(20,15,10,.42)';
      ctx.fillRect(X, y, largeurBloc, 1.6);
      ctx.fillRect(X, y, 1.6, hauteurRang);
      ctx.fillStyle = 'rgba(255,250,235,.16)';
      ctx.fillRect(X + 2, y + 2, largeurBloc - 3, 1.2);
      relief.fillStyle = '#444';
      relief.fillRect(X, y, largeurBloc, 2.4);
      relief.fillRect(X, y, 2.4, hauteurRang);
    }
  patine(ctx, largeur, hauteur, 0.55, 0.55);
  patine(relief, largeur, hauteur, 0.5, 0.2);
}
const matiere = (o) => new THREE.MeshStandardMaterial(o);
const rvb = (r, g, b) => new THREE.Color(r, g, b);
