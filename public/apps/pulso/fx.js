// Partículas, ondas, haces y el vórtice del Silencio.
import * as THREE from 'three';
import { reloj } from './modelos.js';
const R = Math.random, C = c => c instanceof THREE.Color ? c : new THREE.Color(c);
export class Particulas {
  constructor(max, escena) {
    this.max = max; this.p = []; const g = this.g = new THREE.BufferGeometry(); this.a = {};
    for (const [k, n] of [['position', 3], ['col', 4], ['dat', 4]]) { this.a[k] = new THREE.BufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, this.a[k]); }
    this.u = { uE: { value: 600 } };
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 col,dat;varying vec4 c;varying vec4 d;uniform float uE;void main(){c=col;d=dat;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(dat.x*uE/-m.z,1.,420.);}',
      // dat: tamaño, tipo, giro, aditivo. Tipos: 0 brillo, 1 chispa, 2 humo, 3 esquirla, 4 llama, 5 rombo
      fragmentShader: `varying vec4 c;varying vec4 d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=gl_PointCoord*2.-1.;float s=sin(d.z),k=cos(d.z);vec2 q=mat2(k,-s,s,k)*p;float r=length(p),a=0.,b=0.;
      if(d.y<.5){a=pow(max(0.,1.-r),2.2);b=pow(max(0.,1.-r),9.);}
      else if(d.y<1.5){a=pow(max(0.,1.-abs(q.y)*7.),1.5)*pow(max(0.,1.-abs(q.x)),1.4);b=a*.9;}
      else if(d.y<2.5){a=smoothstep(1.,.2,r+(n(q*2.2+d.z*3.)-.5)*.9)*.75*(.55+.6*n(q*4.+d.z));}
      else if(d.y<3.5){float t=max(abs(q.x)*1.7+q.y*.6,-q.y);a=smoothstep(.62,.5,t);b=.3*step(q.x,0.)*a;}
      else if(d.y<4.5){vec2 f=p;f.y+=.25;f.x*=1.5+f.y*.5;a=smoothstep(.85,.1,length(f)+(n(p*3.+vec2(d.z,d.z*4.))-.5)*.8);b=a*a*.55;}
      else{float m=abs(q.x)+abs(q.y);a=smoothstep(1.,.9,m)*(.35+smoothstep(.55,.95,m));b=.2*a;}
      a*=c.a;if(a<.004)discard;gl_FragColor=vec4((c.rgb+b*c.a*vec3(1.,.95,.85))*a,a*(1.-d.w));}` }));
    this.o.frustumCulled = false; this.o.renderOrder = 20; escena.add(this.o);
  }
  emite(o) { if (this.p.length >= this.max) this.p.splice(0, 20); this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, d: 1, s: 0.2, s1: 0, c: C('#fff'), c1: null, al: 1, k: 0, g: 0, fr: 0.98, r: R() * 6.28, vr: 0, ad: 1, rem: 0, ...o }); }
  tick(dt) {
    const P = this.p, A = this.a.position.array, K = this.a.col.array, D = this.a.dat.array; let n = 0;
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.d) { P[i] = P[P.length - 1]; P.pop(); } }
    for (const p of P) {
      if (p.t < 0) continue; const u = p.t / p.d, f = Math.pow(p.fr, dt * 60); p.vy -= p.g * dt; p.vx *= f; p.vy *= f; p.vz *= f;
      if (p.rem) { const e = p.t * 3 + p.r; p.vx += Math.sin(p.z * 2.1 + e) * p.rem * dt; p.vy += Math.sin(p.x * 1.7 + e * 1.3) * p.rem * dt * 0.6; p.vz += Math.cos(p.x * 2.3 - e) * p.rem * dt; }
      if (p.at) { const q = p.at, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l = Math.hypot(dx, dy, dz) + 0.05, w = p.af * (0.3 + u * 2) * dt; p.vx += dx / l * w - dz / l * w * (p.gi || 0); p.vz += dz / l * w + dx / l * w * (p.gi || 0); p.vy += dy / l * w; if (l < 0.25) p.t = p.d; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; if (p.suelo != null && p.y < p.suelo) { p.y = p.suelo; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
      const a = p.al * Math.min(1, u * 8) * (1 - u * u), c = p.c, e = p.c1 || c; A[n * 3] = p.x; A[n * 3 + 1] = p.y; A[n * 3 + 2] = p.z; K[n * 4] = c.r + (e.r - c.r) * u; K[n * 4 + 1] = c.g + (e.g - c.g) * u; K[n * 4 + 2] = c.b + (e.b - c.b) * u; K[n * 4 + 3] = a; D[n * 4] = p.s + (p.s1 - p.s) * u; D[n * 4 + 1] = p.k; D[n * 4 + 2] = p.r; D[n * 4 + 3] = p.ad; n++;
    }
    this.g.setDrawRange(0, n); for (const k in this.a) this.a[k].needsUpdate = true;
  }
}
const VS = 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const NO = 'float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const FR = {
  onda: 'float r=length(u);float w=smoothstep(.16,0.,abs(r-t*.95))*(1.-t);float i=smoothstep(.95*t,0.,r)*.16*(1.-t);gl_FragColor=vec4(c*(w*1.+i*.4),w);',
  sello: `float r=length(u),a=atan(u.y,u.x);float e=smoothstep(0.,.18,t)*(1.-smoothstep(.7,1.,t));float l=smoothstep(.02,0.,abs(r-.92))+smoothstep(.012,0.,abs(r-.74))+smoothstep(.01,0.,abs(r-.4));
   float g=floor((a+T*.35)/6.2832*24.),b=fract((a+T*.35)/6.2832*24.);float ru=step(.77,r)*step(r,.89)*step(.2,b)*step(b,.8)*step(.45,h(vec2(g,floor(r*30.))));float ra=smoothstep(.03,0.,abs(sin((a-T*.2)*4.))*r)*step(.4,r)*step(r,.74);gl_FragColor=vec4(c*(l+ru*.8+ra*.7+.03*smoothstep(1.,.2,r))*e,1.);`,
  vacio: `float r=length(u),a=atan(u.y,u.x);float e=smoothstep(0.,.25,t)*(1.-smoothstep(.78,1.,t));float R=.34*e;float s=n(vec2(a*2.5+9./(r+.25)+T*3.,r*5.-T*1.6))*.6+n(vec2(a*6.+14./(r+.2)+T*5.,r*11.))*.4;float d=smoothstep(1.,.3,r)*s*e;float ho=smoothstep(R+.03,R-.02,r);float ri=smoothstep(.03,0.,abs(r-R-.01))*e*.75;vec3 q=c*pow(d,1.8)*.62+vec3(.9,.85,1.)*ri*(.6+.4*s);gl_FragColor=vec4(q*(1.-ho),clamp(ho*e+d*.75,0.,1.));`,
  haz: 'float w=pow(max(0.,1.-abs(u.x)*(1.6+.8*n(vec2(u.y*4.-T*9.,2.)))),2.2);float k=smoothstep(t*4.,t*4.-.6,u.y*.5+.5);float e=k*(1.-smoothstep(.55,1.,t));gl_FragColor=vec4((c*w*1.6+vec3(1.)*pow(w,5.))*e*(.7+.5*n(vec2(u.y*9.-T*14.,u.x*3.))),1.);',
};
export class Efectos {
  constructor(escena, camara, max) { this.e = escena; this.c = camara; this.p = new Particulas(max, escena); this.l = []; this.geo = new THREE.PlaneGeometry(2, 2); this.shock = []; }
  plano(tipo, pos, col, tam, dur, op = {}) {
    const m = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: op.prof !== false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: tipo === 'vacio' ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor, uniforms: { t: { value: 0 }, T: reloj, c: { value: C(col).clone() } }, vertexShader: VS, fragmentShader: `varying vec2 u;uniform float t,T;uniform vec3 c;${NO}void main(){${FR[tipo]}}` }));
    m.position.copy(pos); m.scale.setScalar(tam); if (op.cara) m.quaternion.copy(this.c.quaternion); else m.rotation.x = -Math.PI / 2; m.userData.noAO = true; m.renderOrder = op.orden || 10; this.e.add(m); this.l.push({ m, t: -(op.espera || 0), d: dur, sigue: op.sigue }); m.visible = !op.espera; return m;
  }
  haz(a, b, col, dur = 0.6, ancho = 0.22) { const m = this.plano('haz', a.clone().lerp(b, 0.5), col, 1, dur), d = b.clone().sub(a), l = d.length(), y = d.clone().normalize(), v = this.c.position.clone().sub(m.position).normalize(), x = y.clone().cross(v).normalize(), z = x.clone().cross(y); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.scale.set(ancho, l / 2, 1); return m; }
  tick(dt) { this.p.tick(dt); for (let i = this.l.length - 1; i >= 0; i--) { const f = this.l[i]; f.t += dt; if (f.t >= f.d) { this.e.remove(f.m); f.m.material.dispose(); this.l.splice(i, 1); } else if (f.t >= 0) { f.m.visible = true; f.m.material.uniforms.t.value = f.t / f.d; if (f.sigue) f.sigue(f.m, f.t / f.d); } } }
  // --- recetas
  chispas(pos, col, n = 24, v = 4, o = {}) { const c = C(col), b = C('#fff6dc'); for (let i = 0; i < n; i++) { const a = R() * 6.28, e = R() * 1.2 + 0.1, w = v * (0.35 + R()); this.p.emite({ x: pos.x, y: pos.y + 0.1, z: pos.z, vx: Math.cos(a) * Math.cos(e) * w, vy: Math.sin(e) * w, vz: Math.sin(a) * Math.cos(e) * w, g: 7, d: 0.4 + R() * 0.6, s: 0.22 + R() * 0.2, s1: 0.04, k: R() < 0.55 ? 1 : 0, c: b, c1: c, r: a, fr: 0.95, suelo: 0.05, ...o }); } }
  polvo(pos, n = 16, tam = 1, col = '#b79f7a') { const c = C(col); for (let i = 0; i < n; i++) { const a = R() * 6.28, w = 1.2 + R() * 2; this.p.emite({ x: pos.x + Math.cos(a) * tam, y: pos.y + 0.05, z: pos.z + Math.sin(a) * tam, vx: Math.cos(a) * w, vy: 0.3 + R() * 0.6, vz: Math.sin(a) * w, d: 0.7 + R() * 0.7, s: 0.5, s1: 1.5, k: 2, c, al: 0.34, ad: 0.1, fr: 0.92, vr: R() - 0.5 }); } }
  fuego(pos, n = 40, tam = 0.9) { for (let i = 0; i < n; i++) { this.p.emite({ x: pos.x + (R() - 0.5) * 2 * tam, y: pos.y + R() * 0.15, z: pos.z + (R() - 0.5) * 2 * tam, vx: (R() - 0.5) * 0.5, vy: 1.2 + R() * 2.2, vz: (R() - 0.5) * 0.5, d: 0.45 + R() * 0.55, s: 0.75, s1: 0.12, k: 4, c: C('#ff8420'), c1: C('#a01502'), al: 0.34, rem: 3, t: -R() * 0.3 }); if (i % 2) this.p.emite({ x: pos.x + (R() - 0.5) * 2 * tam, y: pos.y, z: pos.z + (R() - 0.5) * 2 * tam, vy: 1.6 + R() * 3, vx: (R() - 0.5), vz: (R() - 0.5), d: 0.9 + R() * 1.1, s: 0.13, s1: 0.03, k: 0, c: C('#ffd27a'), c1: C('#ff3a08'), rem: 7, t: -R() * 0.4 }); if (i % 4 === 0) this.p.emite({ x: pos.x, y: pos.y + 0.6, z: pos.z, vy: 1.3 + R(), vx: (R() - 0.5), vz: (R() - 0.5), d: 1.4, s: 0.7, s1: 2, k: 2, c: C('#2a211d'), al: 0.4, ad: 0, t: -R() * 0.5 }); } }
  resonar(pos, col, n = 34) { this.plano('sello', pos.clone().setY(0.32), col, 2.5, 1.7); for (let i = 0; i < 3; i++) this.plano('onda', pos.clone().setY(0.3 + i * 0.02), col, 3.4, 0.9, { espera: i * 0.2 }); const c = C(col); for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 0.9 + R() * 0.7; this.p.emite({ x: pos.x + Math.cos(a) * r, y: 0.1, z: pos.z + Math.sin(a) * r, vx: -Math.sin(a) * 1.3, vz: Math.cos(a) * 1.3, vy: 0.9 + R() * 1.8, d: 0.9 + R() * 0.9, s: 0.2 + R() * 0.16, s1: 0.03, k: R() < 0.4 ? 5 : 0, c, vr: 3, rem: 2, t: -R() * 0.6 }); } }
  sorber(pos, n = 200, dur = 1.7) { const c = C('#b9a4ff'), c1 = C('#2b1a66'); for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 2.4 + R() * 4; this.p.emite({ x: pos.x + Math.cos(a) * r, y: 0.1 + R() * 2.6, z: pos.z + Math.sin(a) * r, vx: -Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4, at: pos, af: 11, gi: 0.7, d: 0.9 + R() * dur, s: 0.13 + R() * 0.2, s1: 0.05, k: [0, 0, 3, 1][i & 3], c, c1, vr: 5, fr: 0.97, t: -R() * dur * 0.6 }); } }
  esquirlas(pos, col, n = 30, at) { const c = C(col); for (let i = 0; i < n; i++) this.p.emite({ x: pos.x + (R() - 0.5) * 1.6, y: pos.y, z: pos.z + (R() - 0.5) * 1.6, vx: (R() - 0.5) * 3, vy: 1 + R() * 2, vz: (R() - 0.5) * 3, d: 0.8 + R() * 0.8, s: 0.22 + R() * 0.2, s1: 0.03, k: 3, c, ad: 0.3, vr: R() * 10 - 5, at, af: at ? 15 : 0, gi: 0.6, g: at ? 0 : 6 }); }
  estela(pos, col) { for (let i = 0; i < 2; i++) this.p.emite({ x: pos.x + (R() - 0.5) * 0.5, y: pos.y + (R() - 0.5) * 0.2, z: pos.z + (R() - 0.5) * 0.5, vy: 0.3, d: 0.5 + R() * 0.4, s: 0.24, s1: 0.02, k: 0, c: C(col), al: 0.8, rem: 2 }); }
  confeti(pos, n = 120) { const cs = ['#ffd98a', '#ffb23e', '#fff6d6', '#8fe6d8'].map(C); for (let i = 0; i < n; i++) { const a = R() * 6.28, w = R() * 3.2; this.p.emite({ x: pos.x, y: pos.y, z: pos.z, vx: Math.cos(a) * w, vz: Math.sin(a) * w, vy: 4 + R() * 5, g: 5, d: 1.6 + R() * 1.6, s: 0.2 + R() * 0.16, s1: 0.05, k: [5, 0, 1, 0][i & 3], c: cs[i & 3], vr: R() * 8, rem: 3, fr: 0.975 }); } }
}
