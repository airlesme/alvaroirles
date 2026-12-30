// Render, luz, cámara y postproceso (GTAO + bloom + gradación propia).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const V3 = THREE.Vector3;
class AO extends GTAOPass {
  _overrideVisibility() { super._overrideVisibility(); this.scene.traverse(o => { if (o.userData.noAO && o.visible) { o.visible = false; this._visibilityCache.push(o); } }); }
  setSize(w, h) { super.setSize(Math.ceil(w * this.k), Math.ceil(h * this.k)); }
}
AO.prototype.k = 1;
export function crearEscena(lienzo) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
  const e = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, 0.5, 260);
  // entorno para los reflejos: atardecer, lámparas y la franja fría de la red
  { const s = new THREE.Scene(), g = new THREE.SphereGeometry(30, 32, 16), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){float y=d.y;vec3 c=mix(vec3(1.3,.62,.3),vec3(.24,.26,.46),smoothstep(-.05,.6,y));c=mix(vec3(.16,.09,.05),c,smoothstep(-.25,.02,y));c+=vec3(3.,1.6,.7)*pow(max(0.,dot(d,normalize(vec3(-.9,.35,-.3)))),18.);gl_FragColor=vec4(c,1.);}' }); s.add(new THREE.Mesh(g, m));
    const k = (col, x, y, z, sx, sy, sz, i) => { const q = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i) })); q.position.set(x, y, z); s.add(q); }; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; k('#ffcf88', Math.cos(a) * 14, 7, Math.sin(a) * 14, 1.6, 2.4, 1.6, 9); } k('#bfeee4', 14, 10, -7, 1.2, 1, 9, 5); k('#fff0d8', -8, 8, 14, 7, 2, 0.4, 4);
    const p = new THREE.PMREMGenerator(r); e.environment = p.fromScene(s, 0.02).texture; e.environmentIntensity = 0.62; p.dispose(); }
  const sol = new THREE.DirectionalLight('#ffcfa2', 2.6); sol.position.set(-17, 24, -9); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 2, far: 70 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  const alto = new THREE.DirectionalLight('#ffe8c9', 0.85); alto.position.set(20, 22, 10); const hemi = new THREE.HemisphereLight('#8290c8', '#4a2c18', 0.65), l1 = new THREE.PointLight('#ffc27a', 26, 16, 1.7), lf = new THREE.PointLight('#fff', 0, 18, 1.6), l3 = new THREE.PointLight('#ff6a2a', 12, 12, 1.8); lf.position.set(0, 3, 0);
  e.add(sol, alto, hemi, l1, lf, l3);
  const M = { r, e, c, luz: { sol, alto, hemi, l1, lf, l3 }, escala: 1, sil: 0, temblor: 0, flash: 0 };
  let comp, ao, bloom, fin, q = -1; const base = { sol: 2.7, alto: 0.85, hemi: 0.65, env: 0.62 };
  const FIN = { uniforms: { tDiffuse: { value: null }, uSil: { value: 0 }, uS: { value: new THREE.Vector4(0.5, 0.5, 9, 0) }, uA: { value: 1 }, uT: { value: 0 }, uF: { value: 0 }, uP: { value: new THREE.Vector2(1e-3, 1e-3) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float uSil,uA,uT,uF;uniform vec4 uS;uniform vec2 uP;
    void main(){vec2 u=v,d=u-uS.xy;d.x*=uA;float l=length(d),w=exp(-pow((l-uS.z)*13.,2.))*uS.w;u-=normalize(d+1e-5)*w*.03;vec2 q=(v-.5);float ca=uSil*.003+abs(w)*.006;vec3 c=vec3(texture2D(tDiffuse,u+q*ca).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-q*ca).b);
    vec3 n1=texture2D(tDiffuse,u+vec2(uP.x,0.)).rgb,n2=texture2D(tDiffuse,u-vec2(uP.x,0.)).rgb,n3=texture2D(tDiffuse,u+vec2(0.,uP.y)).rgb,n4=texture2D(tDiffuse,u-vec2(0.,uP.y)).rgb;vec3 lo=min(c,min(min(n1,n2),min(n3,n4))),hi=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c*4.-n1-n2-n3-n4)*.22,lo-.03,hi+.03);
    float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(.72,.7,.98),uSil*.8);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(1.),vec3(1.03,1.,.95),1.-uSil);float vg=1.-smoothstep(.35,1.05,length(q*vec2(1.,.95))*1.25)*(.34+uSil*.5);c*=vg;c+=uF*vec3(1.,.9,.7);c+=(fract(sin(dot(v*913.+uT,vec2(12.9,78.2)))*43758.5)-.5)*.004;gl_FragColor=vec4(c,1.);}` };
  M.calidad = n => {
    q = n; const s = [1024, 2048, 2048][n]; sol.shadow.mapSize.set(s, s); sol.shadow.map?.dispose(); sol.shadow.map = null; r.shadowMap.needsUpdate = true; M.escala = 1; comp?.dispose(); comp = null;
    if (n > 0) { const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); comp = new EffectComposer(r, t); comp.renderTarget1.samples = 0; comp.addPass(new RenderPass(e, c)); AO.prototype.k = n > 1 ? 1 : 0.5; ao = new AO(e, c, 4, 4); ao.blendIntensity = 1; ao.updateGtaoMaterial({ radius: 0.85, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: n > 1 ? 16 : 8, distanceFallOff: 1, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: n > 1 ? 16 : 8 }); comp.addPass(ao); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.35, 1.05); comp.addPass(bloom); comp.addPass(new OutputPass()); fin = new ShaderPass(FIN); comp.addPass(fin); }
    M.medir();
  };
  M.medir = () => { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, [1.25, 2.25, 2.75][q]) * M.escala; r.setPixelRatio(d); r.setSize(w, h, false); if (comp) { comp.setPixelRatio(d); comp.setSize(w, h); fin.uniforms.uA.value = w / h; fin.uniforms.uP.value.set(1 / (w * d), 1 / (h * d)); } c.aspect = w / h; c.updateProjectionMatrix(); };
  const ondas = []; M.onda = (pos, a = 1, dur = 0.8) => { ondas[0] = { p: pos.clone(), a, d: dur, t: 0 }; };
  // Encuadre: busca la distancia mínima que mete los puntos en un recuadro de la pantalla.
  M.encuadre = (incl, pts, rect) => {
    const cam = new THREE.PerspectiveCamera(c.fov, c.aspect, 0.5, 260), dir = new V3(0, Math.sin(incl), Math.cos(incl)), t = new V3(), v = new V3(); let a = 8, b = 110;
    const prueba = d => { let y0, y1, x1; for (let i = 0; i < 9; i++) { cam.position.copy(t).addScaledVector(dir, d); cam.lookAt(t); cam.updateMatrixWorld(); y0 = 9; y1 = -9; x1 = 0; for (const p of pts) { v.copy(p).project(cam); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); x1 = Math.max(x1, Math.abs(v.x)); } t.z += ((rect.a + rect.b) / 2 - (y0 + y1) / 2) * d * Math.tan(c.fov * Math.PI / 360) / Math.sin(incl); } return y1 - y0 <= rect.b - rect.a && x1 <= rect.x; };
    for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (prueba(m)) b = m; else a = m; } prueba(b); return { p: cam.position.clone(), q: cam.quaternion.clone(), t: t.clone(), d: b };
  };
  M.pinta = (dt, T) => {
    const k = 1 - M.sil * 0.78; sol.intensity = base.sol * k; alto.intensity = base.alto * k; hemi.intensity = base.hemi * k; e.environmentIntensity = base.env * k; M.flash *= Math.exp(-dt * 7);
    const o = ondas[0]; if (o) { o.t += dt; if (o.t > o.d) ondas.length = 0; }
    if (comp) { const u = fin.uniforms; u.uSil.value = M.sil; u.uT.value = T % 10; u.uF.value = M.flash * 0.25; bloom.strength = 0.2 + M.sil * 0.06; if (o) { const v = o.p.clone().project(c), s = o.t / o.d; u.uS.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, s * 0.75, o.a * (1 - s)); } else u.uS.value.w = 0; comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; comp.render(dt); }
    else { r.render(e, c); lienzo.style.filter = M.sil > 0.02 ? `saturate(${1 - M.sil * 0.8}) brightness(${1 - M.sil * 0.2})` : ''; }
  };
  M.sombras = () => { r.shadowMap.needsUpdate = true; };
  // Si el equipo no llega: primero sin GTAO (queda la oclusión horneada), luego menos resolución.
  M.aligera = () => { if (ao?.enabled) { ao.enabled = false; return true; } if (M.escala > 0.62) { M.escala *= 0.85; M.medir(); return true; } return false; };
  M.nivel = () => q; return M;
}
