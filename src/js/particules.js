/* ---------- Particules (calculées par le GPU) ---------- */
const NB_PARTICULES = MOBILE ? 11000 : 26000,
  formeParticules = new THREE.BufferGeometry(),
  attributs = {};
for (const [n, k] of [
  ['position', 3],
  ['vel', 3],
  ['color', 3],
  ['info', 4],
]) {
  attributs[n] = new THREE.BufferAttribute(new Float32Array(NB_PARTICULES * k), k).setUsage(
    THREE.DynamicDrawUsage,
  );
  formeParticules.setAttribute(n, attributs[n]);
}
attributs.info.array.fill(-99);
const uniformesPoints = (s) => ({ t: { value: 0 }, h: { value: 800 } });
const matiereParticules = new THREE.ShaderMaterial({
  uniforms: uniformesPoints(),
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
attribute vec3 vel,color;
attribute vec4 info;
uniform float t,h;
varying vec4 c;
void main(){
  float a=t-info.x,u=a/max(info.y,.01);
  if(a<0.||u>1.){
    gl_Position=vec4(2.,2.,2.,1.);
    gl_PointSize=0.;
    c=vec4(0.);
    return;
  }
  vec3 p=position+vel*(1.-exp(-1.7*a))/1.7;
  p.y-=info.w*a*a*.5;
  vec4 m=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*m;
  gl_PointSize=clamp(info.z*h/max(-m.z,1.),1.,${MOBILE ? '110.' : '170.'});
  float s=u>.55?.55+.45*sin(a*38.+info.x*9e2+vel.x*7.):1.;
  c=vec4(color,pow(1.-u,1.3)*s);
}
`,
  fragmentShader: `
precision highp float;
varying vec4 c;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  if(d>1.)discard;
  float g=pow(1.-d,1.9);
  gl_FragColor=vec4(mix(c.rgb,vec3(1.,.92,.8)*max(c.r,max(c.g,c.b)),smoothstep(.6,1.,g)*.45)*g*c.a*2.6,1.);
}
`,
});
const nuageParticules = new THREE.Points(formeParticules, matiereParticules);
nuageParticules.frustumCulled = false;
scene.add(nuageParticules);
let prochaineParticule = 0,
  debutEnvoi = -1,
  nbEnvoi = 0,
  temps = 0;
function particule(x, y, z, vx, vy, vz, teinte, vie, taille, gravite, retard = 0) {
  if (debutEnvoi < 0) debutEnvoi = prochaineParticule;
  nbEnvoi++;
  const indice = prochaineParticule;
  prochaineParticule = (prochaineParticule + 1) % NB_PARTICULES;
  attributs.position.setXYZ(indice, x, y, z);
  attributs.vel.setXYZ(indice, vx, vy, vz);
  attributs.color.setXYZ(indice, teinte.r, teinte.g, teinte.b);
  attributs.info.setXYZW(indice, temps + retard, vie, taille, gravite);
}
function envoieParticules() {
  if (debutEnvoi < 0) return;
  const deborde = debutEnvoi + nbEnvoi > NB_PARTICULES;
  for (const nom in attributs) {
    const attribut = attributs[nom];
    attribut.updateRange.offset = deborde ? 0 : debutEnvoi * attribut.itemSize;
    attribut.updateRange.count = deborde ? -1 : nbEnvoi * attribut.itemSize;
    attribut.needsUpdate = true;
  }
  debutEnvoi = -1;
  nbEnvoi = 0;
}
const PALETTE = ['#ff6f52', '#ffcf7d', '#fbeedb', '#5fe0cf', '#ff9fb0', '#8fd0ff'].map(couleur),
  OR = couleur('#ffc060'),
  BRAISE = couleur('#ff7a3c'),
  CREME = couleur('#fbeedb');
function gerbe(x, y, z, rayon, nombreEclats, genre, teinte, teinte2, taille = 1) {
  if (MOBILE) {
    nombreEclats = (nombreEclats * 0.62) | 0;
    taille *= 1.15;
  }
  for (let i = 0; i < nombreEclats; i++) {
    const hauteur = Math.random() * 2 - 1,
      angle = Math.random() * 6.283,
      cercle = Math.sqrt(1 - hauteur * hauteur);
    let direction = [cercle * Math.cos(angle), hauteur, cercle * Math.sin(angle)],
      vitesse = rayon * 1.7 * hasard(0.88, 1.04),
      vie = hasard(1.5, 2.3),
      gravite = 5,
      trainee = 4,
      teinteEclat = teinte;
    if (genre === 'anneau') {
      direction = [
        Math.cos(angle),
        Math.sin(angle) * 0.45 + Math.cos(angle) * 0.3,
        Math.sin(angle) * 0.8,
      ];
    }
    if (genre === 'saule') {
      vie = hasard(2.6, 3.6);
      gravite = 11;
      trainee = 8;
      vitesse *= 0.85;
    }
    if (genre === 'double' && i % 3 === 0) {
      vitesse *= 0.5;
      teinteEclat = teinte2;
    }
    if (genre === 'pivoine') teinteEclat = i % 2 ? teinte : teinte2;
    for (let j = 0; j < trainee; j++)
      particule(
        x,
        y,
        z,
        direction[0] * vitesse,
        direction[1] * vitesse,
        direction[2] * vitesse,
        teinteEclat,
        vie,
        taille * (1 - (j / trainee) * 0.7) * 4.6,
        gravite,
        j * 0.04,
      );
  }
  if (rayon > 14)
    for (let i = 0; i < 5; i++)
      particule(
        x + hasard(-rayon, rayon) * 0.4,
        y + hasard(-rayon, rayon) * 0.4,
        z,
        hasard(-2, 2),
        hasard(-1, 2),
        0,
        fumee,
        hasard(2.5, 4.5),
        rayon * 1.5,
        0,
        0.25,
      );
  if (rayon > 14) {
    const intensite = borne(rayon / 60, 0.2, 0.9);
    eclat.r += teinte.r * intensite;
    eclat.g += teinte.g * intensite;
    eclat.b += teinte.b * intensite;
  }
}
const fumee = new THREE.Color(0.012, 0.011, 0.012);
const GENRES = ['sphere', 'anneau', 'saule', 'double', 'pivoine'];
function tireFeu(x, y, z, rayon, nombreEclats, taille) {
  const teinte = PALETTE[(Math.random() * 6) | 0],
    teinte2 = PALETTE[(Math.random() * 6) | 0],
    genre = GENRES[(Math.random() * 5) | 0];
  gerbe(
    x,
    y,
    z,
    rayon,
    genre === 'saule' ? (nombreEclats * 0.6) | 0 : nombreEclats,
    genre,
    genre === 'saule' ? OR : teinte,
    teinte2,
    taille,
  );
  son.boum(rayon, x, z);
}

/* neige */
const NB_FLOCONS = MOBILE ? 260 : 700,
  positionsFlocons = new Float32Array(NB_FLOCONS * 3);
for (let i = 0; i < NB_FLOCONS; i++) {
  positionsFlocons[i * 3] = hasard(-60, 60);
  positionsFlocons[i * 3 + 1] = hasard(-30, 40);
  positionsFlocons[i * 3 + 2] = hasard(-120, 0);
}
const flocons = points(
  positionsFlocons,
  new Float32Array(NB_FLOCONS * 3).fill(1),
  matiereHalo(0.42, 0.55),
);
scene.add(flocons);
