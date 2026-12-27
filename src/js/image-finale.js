/* ---------- Image finale : reflet, HDR, bloom, développement ---------- */
const pleinEcran = (() => {
  const sc = new THREE.Scene(),
    ca = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  m.frustumCulled = false;
  sc.add(m);
  return (mat, rt) => {
    m.material = mat;
    moteur.setRenderTarget(rt);
    moteur.render(sc, ca);
  };
})();
const SOMMETS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  passe = (u, f, o) =>
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: SOMMETS,
      fragmentShader: 'precision highp float;varying vec2 v;' + f,
      depthTest: false,
      depthWrite: false,
      ...o,
    });
let cibleScene = null,
  niveauxBloom = [],
  echelleReflet = 0.6,
  nbRendus = 0;
const passeReduction = passe(
  { a: { value: null }, p: { value: new THREE.Vector2() }, s: { value: 0 } },
  `
uniform sampler2D a;
uniform vec2 p;
uniform float s;
vec3 q(vec2 o){
  vec3 c=min(texture2D(a,v+o*p).rgb,vec3(24.));
  if(s>0.){
    float l=max(c.r,max(c.g,c.b));
    c*=smoothstep(s*.5,s*1.6,l);
    c/=1.+l*.12;
  }
  return c;
}

void main(){
  gl_FragColor=vec4((q(vec2(0.))*4.+q(vec2(-1.,-1.))+q(vec2(1.,-1.))+q(vec2(-1.,1.))+q(vec2(1.,1.)))/8.,1.);
}
`,
);
const passeAgrandissement = passe(
  { a: { value: null }, p: { value: new THREE.Vector2() } },
  `
uniform sampler2D a;
uniform vec2 p;
void main(){
  vec3 c=vec3(0.);
  c+=texture2D(a,v+vec2(-2.,0.)*p).rgb+texture2D(a,v+vec2(2.,0.)*p).rgb+texture2D(a,v+vec2(0.,2.)*p).rgb+texture2D(a,v+vec2(0.,-2.)*p).rgb;
  c+=2.*(texture2D(a,v+vec2(-1.,1.)*p).rgb+texture2D(a,v+vec2(1.,1.)*p).rgb+texture2D(a,v+vec2(-1.,-1.)*p).rgb+texture2D(a,v+vec2(1.,-1.)*p).rgb);
  gl_FragColor=vec4(c/12.*.85,1.);
}
`,
  { blending: THREE.AdditiveBlending, transparent: true },
);
const passeFinale = passe(
  {
    a: { value: null },
    b: { value: null },
    t: { value: 0 },
    l: { value: 0 },
    p: { value: new THREE.Vector2() },
  },
  `
uniform sampler2D a,b;
uniform float t,l;
uniform vec2 p;
float lu(vec3 c){
  float y=dot(c,vec3(.3,.59,.11));
  return y/(y+.35);
}

/* lissage des contours (FXAA) : remplace le MSAA sur téléphone, deux fois moins coûteux */
vec3 lisse(){
  vec3 m=texture2D(a,v).rgb;
  if(l<.5)return m;
  float M=lu(m),A=lu(texture2D(a,v+vec2(-.5,-.5)*p).rgb),B=lu(texture2D(a,v+vec2(.5,-.5)*p).rgb),C=lu(texture2D(a,v+vec2(-.5,.5)*p).rgb),D=lu(texture2D(a,v+vec2(.5,.5)*p).rgb);
  float mi=min(M,min(min(A,B),min(C,D))),ma=max(M,max(max(A,B),max(C,D)));
  if(ma-mi<max(.02,ma*.1))return m;
  vec2 d=vec2((C+D)-(A+B),(A+C)-(B+D));
  d=clamp(d/(min(abs(d.x),abs(d.y))+max((A+B+C+D)*.03,.004)),-6.,6.)*p;
  vec3 e=.5*(texture2D(a,v-d/6.).rgb+texture2D(a,v+d/6.).rgb),g=e*.5+.25*(texture2D(a,v-d*.5).rgb+texture2D(a,v+d*.5).rgb);
  float G=lu(g);
  return G<mi||G>ma?e:g;
}

vec3 aces(vec3 c){
  c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;
  c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
  return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
}

void main(){
  vec3 c=lisse()+texture2D(b,v).rgb*.20;
  vec2 d=v-.5;
  c*=1.-dot(d,d)*.75;
  c=aces(c*EXPO);
  c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
  float g=fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;
  c+=g*.022;
  gl_FragColor=vec4(c,1.);
}
`.replace('EXPO', '2.1'),
);
if (!HDR) moteur.toneMappingExposure = 1.4;
function creeCibles(largeur, hauteur) {
  echelleReflet = [0.6, 0.42, 0.3][niveau];
  nbRendus = 0;
  cibleReflet.setSize(
    Math.max(2, (largeur * echelleReflet) | 0),
    Math.max(2, (hauteur * echelleReflet) | 0),
  );
  scene.fog.far = [900, 680, 500][niveau];
  if (!HDR) return;
  cibleScene?.dispose();
  niveauxBloom.forEach((n) => n.dispose());
  const options = { type: THREE.HalfFloatType };
  const optionsScene = { ...options, stencilBuffer: true };
  if (niveau) cibleScene = new THREE.WebGLRenderTarget(largeur, hauteur, optionsScene);
  else {
    cibleScene = new THREE.WebGLMultisampleRenderTarget(largeur, hauteur, optionsScene);
    cibleScene.samples = densite > 1.4 ? 2 : 4;
  }
  niveauxBloom = [];
  passeFinale.uniforms.l.value = niveau ? 1 : 0;
  passeFinale.uniforms.p.value.set(1 / largeur, 1 / hauteur);
  for (let i = 1; i <= 6 - niveau; i++)
    niveauxBloom.push(
      new THREE.WebGLRenderTarget(Math.max(2, largeur >> i), Math.max(2, hauteur >> i), {
        ...options,
        depthBuffer: false,
      }),
    );
}
const directionVue = new Vecteur3(),
  positionVue = new Vecteur3(),
  hautVue = new Vecteur3();
/* sur téléphone, le reflet n'est recalculé qu'une image sur deux */
function rendReflet() {
  camera.getWorldDirection(directionVue);
  positionVue.copy(camera.position);
  hautVue.set(0, 1, 0).applyQuaternion(camera.quaternion);
  cameraReflet.position.set(positionVue.x, -positionVue.y, positionVue.z);
  cameraReflet.up.set(hautVue.x, -hautVue.y, hautVue.z);
  cameraReflet.lookAt(
    positionVue.x + directionVue.x,
    -(positionVue.y + directionVue.y),
    positionVue.z + directionVue.z,
  );
  cameraReflet.updateMatrixWorld();
  cameraReflet.projectionMatrix.copy(camera.projectionMatrix);
  cameraReflet.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  matriceReflet
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(cameraReflet.projectionMatrix)
    .multiply(cameraReflet.matrixWorldInverse);
  eau.visible = flocons.visible = false;
  matiereParticules.uniforms.h.value = echellePoints * echelleReflet;
  afficheTroncons([520, 330, 240][niveau], true);
  afficheMonuments([520, 330, 240][niveau]);
  moteur.setRenderTarget(cibleReflet);
  moteur.render(scene, cameraReflet);
  eau.visible = flocons.visible = true;
}
function rendImage() {
  camera.updateMatrixWorld();
  if (!niveau || nbRendus++ % 2 === 0) rendReflet();
  matiereParticules.uniforms.h.value = echellePoints;
  afficheTroncons([930, 700, 520][niveau]);
  afficheMonuments([930, 700, 520][niveau]);
  if (!HDR) {
    moteur.setRenderTarget(null);
    moteur.render(scene, camera);
    return;
  }
  moteur.setRenderTarget(cibleScene);
  moteur.render(scene, camera);
  let src = cibleScene;
  niveauxBloom.forEach((n, i) => {
    passeReduction.uniforms.a.value = src.texture;
    passeReduction.uniforms.p.value.set(1 / src.width, 1 / src.height);
    passeReduction.uniforms.s.value = i ? 0 : 0.9;
    pleinEcran(passeReduction, n);
    src = n;
  });
  moteur.autoClear = false;
  for (let i = niveauxBloom.length - 1; i > 0; i--) {
    passeAgrandissement.uniforms.a.value = niveauxBloom[i].texture;
    passeAgrandissement.uniforms.p.value.set(1 / niveauxBloom[i].width, 1 / niveauxBloom[i].height);
    pleinEcran(passeAgrandissement, niveauxBloom[i - 1]);
  }
  moteur.autoClear = true;
  passeFinale.uniforms.a.value = cibleScene.texture;
  passeFinale.uniforms.b.value = niveauxBloom[0].texture;
  passeFinale.uniforms.t.value = temps;
  pleinEcran(passeFinale, null);
}
