/* ---------- Ciel ---------- */
const BRUIT_GLSL = `
float h2(vec2 p){
  p=fract(p*vec2(123.34,456.21));
  p+=dot(p,p+45.32);
  return fract(p.x*p.y);
}

float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);
}

float fbm(vec2 p){
  float s=0.,a=.5;
  for(int i=0;i<${MOBILE ? 3 : 5};i++){
    s+=a*n2(p);
    p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;
    a*=.5;
  }
  return s;
}
`;
const matiereCiel = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: { t: { value: 0 }, lune: { value: DIRECTION_LUNE }, ec: { value: eclat } },
  vertexShader:
    'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `
precision highp float;
varying vec3 d;
uniform float t;
uniform vec3 lune,ec;
${BRUIT_GLSL}
void main(){
  vec3 n=normalize(d);
  float y=max(n.y,0.);
  vec3 c=mix(vec3(.018,.026,.044),vec3(.0022,.0045,.012),smoothstep(0.,.6,y));
  float av=pow(max(0.,-n.z),3.);
  c+=vec3(.15,.068,.030)*exp(-y*9.)*(.35+.9*av);
  float m=dot(n,lune);
  vec2 q=n.xz/(y+.16);
  float nu=fbm(q*1.15+vec2(t*.006,0.)),nd=smoothstep(.40,.78,nu)*smoothstep(.02,.2,y);
  vec3 g=normalize(floor(n*330.)+.5);
  float s=fract(sin(dot(g,vec3(127.1,311.7,74.7)))*43758.5);
  vec3 e=fract(n*330.)-.5;
  float st=step(.9975,s)*smoothstep(.42,.0,length(e))*(.3+2.*fract(s*7919.));
  c+=vec3(.75,.85,1.)*st*.7*smoothstep(.05,.35,y)*(1.-nd);
  float disque=smoothstep(.99962,.99972,m);
  float cr=.72+.5*fbm(n.xy*90.);
  c+=vec3(1.,.95,.86)*disque*cr*3.*(1.-nd*.75);
  c+=vec3(.30,.36,.46)*(pow(max(m,0.),900.)*.35+pow(max(m,0.),60.)*.07);
  vec3 nc=vec3(.020,.022,.030)+vec3(.075,.040,.022)*exp(-y*3.5)*(.5+av)+vec3(.20,.24,.30)*pow(max(m,0.),22.)*(1.2-nu);
  c=mix(c,nc*(.55+nu*.9)+ec*.05,nd*.85);
  c+=ec*.018*exp(-y*3.);
  gl_FragColor=vec4(c,1.);
  ${SORTIE_COULEUR}
}
`,
});
const ciel = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 32), matiereCiel);
ciel.renderOrder = -10;
scene.add(ciel);
/* éclairage d'ambiance capté depuis le ciel et les vitrines */
try {
  const es = new THREE.Scene(),
    cm = new THREE.Mesh(ciel.geometry, matiereCiel);
  es.add(cm);
  const bx = (x, y, z, w, h, p, c) => {
    const o = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, p),
      new THREE.MeshBasicMaterial({ color: c }),
    );
    o.position.set(x, y, z);
    es.add(o);
  };
  bx(0, -12, 0, 400, 1, 900, rvb(0.012, 0.014, 0.018));
  for (const s of [-1, 1]) {
    bx(s * 46, 14, 0, 2, 34, 900, rvb(0.035, 0.026, 0.018));
    for (let i = 0; i < 70; i++)
      bx(s * 44, hasard(0, 30), hasard(-160, 160), 1, 3.4, 1.7, rvb(2.6, 1.5, 0.65));
  }
  const pm = new THREE.PMREMGenerator(moteur);
  scene.environment = pm.fromScene(es, 0.015, 0.5, 3000).texture;
  pm.dispose();
} catch (e) {}
