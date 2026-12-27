/* ---------- Eau : vrai reflet déformé par les vagues ---------- */
const cibleReflet = new THREE.WebGLRenderTarget(4, 4, {
    type: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType,
    stencilBuffer: true,
  }),
  cameraReflet = new THREE.PerspectiveCamera(),
  matriceReflet = new THREE.Matrix4();
const matiereEau = new THREE.ShaderMaterial({
  uniforms: {
    t: { value: 0 },
    r: { value: cibleReflet.texture },
    m: { value: matriceReflet },
    br: { value: BRUME },
    ec: { value: eclat },
  },
  vertexShader:
    'uniform mat4 m;varying vec3 w;varying vec4 q;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=m*p;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader: `
precision highp float;
varying vec3 w;
varying vec4 q;
uniform float t;
uniform sampler2D r;
uniform vec3 br,ec;
${BRUIT_GLSL}
float H(vec2 p){
  return n2(p*.32+vec2(t*.22,t*.35))*1.2+n2(p*vec2(.95,.7)-vec2(t*.5,-t*.3))*.55${MOBILE ? '' : '+n2(p*2.3+vec2(-t*.6,t*.9))*.22'};
}

void main(){
  vec3 v=cameraPosition-w;
  float l=length(v);
  v/=l;
  float e=.12+l*.004;
  float h0=H(w.xz);
  vec2 g=vec2(H(w.xz+vec2(e,0.))-h0,H(w.xz+vec2(0.,e))-h0)/e;
  float at=1./(1.+l*.016);
  g*=at;
  vec3 n=normalize(vec3(-g.x*.16,1.,-g.y*.16));
  float F=.035+.965*pow(1.-max(dot(n,v),0.),4.);
  vec2 uv=q.xy/q.w,o=vec2(g.x*.013,g.y*.034);
  vec3 c=vec3(0.);
  for(int i=0;i<${MOBILE ? 3 : 5};i++){
    float k=(float(i)-${MOBILE ? '1.' : '2.'})*${MOBILE ? '1.7' : '1.'};
    c+=texture2D(r,clamp(uv+o*(1.+k*.22)+vec2(0.,k*.0045),.002,.998)).rgb;
  }
  c/=${MOBILE ? '3.' : '5.'};
  vec3 fond=vec3(.0035,.0075,.0095)+ec*.004;
  c=fond+c*mix(F,1.,.22);
  c=mix(c,br,smoothstep(250.,950.,l)*.75);
  gl_FragColor=vec4(c,1.);
  ${SORTIE_COULEUR}
}
`,
});
const eau = new THREE.Mesh(
  new THREE.PlaneGeometry(DEMI_FLEUVE * 2 + 2, LONGUEUR + 1500),
  matiereEau,
);
eau.rotation.x = -Math.PI / 2;
eau.position.z = -LONGUEUR / 2;
scene.add(eau);
