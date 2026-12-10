// Motor 3D realista da capsula: mesma montagem por grupos da versao 2.5D (cor e "dado" por ponto),
// mas com material fisico, LED que emite luz de verdade, vidro com reflexo e luzes pontuais quentes.
import * as T from 'three';

export function criarMotor(pivo) {
  const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), NL = 12;
  let semente = 11;
  const rnd = () => (semente = semente * 16807 % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd(), mix = (a, b, k) => a + (b - a) * k, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = u => { u = lim(u); return u * u * (3 - 2 * u); };

  // canal: 1 base, 2 casco, 3 interior, 4 situacao (trava), 5 abajur
  const U = { LP: { value: Array.from({ length: NL }, () => new T.Vector4(0, -99, 0, .01)) }, LC: { value: Array.from({ length: NL }, () => V()) }, dentro: { value: new Float32Array(NL) }, canal: { value: new Float32Array(8) }, corS: { value: V(1, .2, .1) }, tempo: { value: 0 }, onda: { value: 0 }, led: { value: 3.2 } };
  const CORES = `vec3 quente(float f){ f = fract(f)*4.; vec3 a=vec3(1.,.15,.09), b=vec3(1.,.42,.07), c=vec3(1.,.63,.16), d=vec3(1.,.17,.40);
  return f<1. ? mix(a,b,f) : f<2. ? mix(b,c,f-1.) : f<3. ? mix(c,d,f-2.) : mix(d,a,f-3.); }`;
  const quente = f => { const L = [[1, .15, .09], [1, .42, .07], [1, .63, .16], [1, .17, .40]]; f = ((f % 1) + 1) % 1 * 4; const i = Math.floor(f), a = L[i % 4], b = L[(i + 1) % 4]; return a.map((v, k) => mix(v, b[k], f - i)); };

  function pintar(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t; }

  // ---------- material unico das pecas: fisico, com acabamento por tipo e LED por canal ----------
  const relevo = { value: .9 };
  const matPeca = new T.MeshPhysicalMaterial({ roughness: .5, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, side: T.DoubleSide, envMapIntensity: 1, sheen: .4, sheenRoughness: .6, sheenColor: new T.Color(0x3a2a30) });
  matPeca.onBeforeCompile = s => {
    Object.assign(s.uniforms, { canal: U.canal, corS: U.corS, tempo: U.tempo, onda: U.onda, led: U.led, relevo });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 cor; attribute vec4 dado; attribute float tipo; varying vec3 vCor; varying vec4 vDado; varying vec3 vObj; varying float vTipo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCor = cor; vDado = dado; vObj = position; vTipo = tipo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCor; varying vec4 vDado; varying vec3 vObj; varying float vTipo; uniform float canal[8], tempo, onda, led, relevo; uniform vec3 corS; ${CORES}
float hash3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
int tp = int(vTipo+.5); diffuseColor.rgb = vCor;
if (tp == 5) diffuseColor.rgb *= .86+.22*vnoise(vObj*95.);
if (tp == 4) diffuseColor.rgb *= .92+.12*vnoise(vObj*240.);
if (tp == 6) diffuseColor.rgb *= .8+.35*vnoise(vObj*vec3(3.,900.,900.));
int cc = int(vDado.y+.5); float acende = 0.; vec3 corLed = vec3(0.);
if (cc > 0) { float f = cc==1 ? canal[1] : cc==2 ? canal[2] : cc==3 ? canal[3]*smoothstep(0.,.14,onda*1.2-abs(vObj.x+1.5)/3.) + canal[6] : cc==4 ? canal[4] : canal[5];
  vec3 q = cc==4 ? corS : cc==5 ? vec3(1.,.70,.42) : quente(vDado.z-tempo*.1); if (cc==2) f *= .72+.28*sin((vDado.z*6.-tempo*.55)*6.283);
  acende = clamp(f,0.,1.3); corLed = q*q*acende*led; diffuseColor.rgb = mix(diffuseColor.rgb*.25, q*q*.35, clamp(acende,0.,1.)); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = tp==1 ? .26 : tp==2 ? .34 : tp==3 ? .3 : tp==4 ? .78 : tp==5 ? .58 : tp==6 ? .3+.12*vnoise(vObj*vec3(2.,700.,700.)) : tp==7 ? .14 : .45; if (cc > 0) roughnessFactor = .2;`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = tp==1 ? 1. : tp==6 ? .92 : 0.;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (tp == 5 || tp == 4) { float h = tp == 5 ? vnoise(vObj*110.)*.7+vnoise(vObj*260.)*.3 : vnoise(vObj*420.); vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 gr = sign(det)*(hx*r1+hy*r2)*(tp==5 ? .006 : .002)*relevo; normal = normalize(abs(det)*normal - gr); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += corLed;')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat = tp==2 ? .55 : tp==3 ? .4 : tp==1 ? .15 : tp==7 ? .9 : tp==6 ? .25 : 0.;
#endif
#ifdef USE_SHEEN
material.sheenColor *= tp==5 ? 1. : 0.;
#endif`);
  };
  // id de cada peca e profundidade: alimenta os frisos entre placas
  const matId = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec4 dado; varying float vI, vZ; void main(){ vI = dado.x; vec4 p = modelViewMatrix*vec4(position,1.); vZ = -p.z; gl_Position = projectionMatrix*p; }', fragmentShader: 'varying float vI, vZ; void main(){ gl_FragColor = vec4(floor(vI+.5), vZ, 0., 1.); }' });

  // vidro fume de verdade: deixa ver o interior e reflete o ambiente
  const vidroFisico = forca => new T.MeshPhysicalMaterial({ color: 0xd9c2cc, roughness: .04, metalness: 0, transmission: 1, thickness: .02, ior: 1.45, attenuationColor: new T.Color(0x5a2c3a), attenuationDistance: .18 / (forca + .05), specularIntensity: 1, clearcoat: 1, clearcoatRoughness: .03, side: T.DoubleSide, transparent: true, envMapIntensity: .9 });

  // ---------- montagem ----------
  // tipo de acabamento pela cor da peca: 1 metal, 2 pintura com verniz, 3 plastico preto, 4 fosco escuro, 5 couro
  const TIPO = new Map([[0xa39ca9, 1], [0xd9d2dc, 1], [0x7a6f80, 1], [0xf2ebe8, 2], [0xd8cfd0, 2], [0xe9e2ec, 2], [0xf0592a, 2], [0x37313d, 3], [0x4a434f, 3], [0x2d2833, 4], [0x211d26, 4], [0x33262e, 4], [0x1b0d11, 4], [0x544c58, 5], [0x463f4a, 5], [0x5a3038, 5], [0x4c2a33, 5], [0x3a2028, 5], [0x2b2730, 6], [0x3d3842, 6], [0x8c8296, 7], [0x5a5264, 7]]);
  let M = new T.Matrix4(), B = null, peca = 1; const aux = new T.Color(), grupos = [];
  function grupo(pai, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); (pai || pivo).add(g); g.b = { p: [], n: [], c: [], d: [], t: [] }; grupos.push(g); return g; }
  const dentro = (g, fn) => { const b = B, m = M; B = g.b; M = new T.Matrix4(); fn(g); B = b; M = m; }, em = (x, y, z, fn, rx = 0, ry = 0, rz = 0) => { const m = M; M = m.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z)); fn(); M = m; };
  function ponto(p, n, o, id, cor, fase) { const q = p.clone().applyMatrix4(M), m = n.clone().transformDirection(M); B.p.push(q.x, q.y, q.z); B.n.push(m.x, m.y, m.z); aux.set(cor); B.c.push(aux.r, aux.g, aux.b); B.d.push(id, o.canal || 0, fase ?? o.fase ?? 0, o.lustro || 0); B.t.push(o.canal ? 0 : TIPO.get(cor) ?? 3); }
  function geo(g, cor, o = {}) { const id = o.id ?? peca++, h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, n = h.attributes.normal, a = V(), b = V(); for (let i = 0; i < p.count; i++) ponto(a.fromBufferAttribute(p, i), b.fromBufferAttribute(n, i), o, id, cor, o.faseX ? a.x * o.faseX + (o.fase || 0) : undefined); }
  function superficie(f, [u0, u1, nu], [v0, v1, nv], cor, o = {}) {
    const base = peca; let maior = 0; const e = 1e-3, nor = (u, v) => { const ua = lim(u - e, Math.min(u0, u1), Math.max(u0, u1)), ub = lim(u + e, Math.min(u0, u1), Math.max(u0, u1)), va = lim(v - e, Math.min(v0, v1), Math.max(v0, v1)), vb = lim(v + e, Math.min(v0, v1), Math.max(v0, v1)), n = f(ub, v).sub(f(ua, v)).cross(f(u, vb).sub(f(u, va))); return n.lengthSq() < 1e-20 ? V(0, 1, 0) : n.normalize().multiplyScalar(o.vira ? -1 : 1); };
    const G = []; for (let i = 0; i <= nu; i++) { G.push([]); for (let j = 0; j <= nv; j++) { const u = mix(u0, u1, i / nu), v = mix(v0, v1, j / nv); G[i].push({ p: f(u, v), n: nor(u, v), u, v }); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = (i + .5) / nu, v = (j + .5) / nv, k = o.painel ? o.painel(u, v) : 0, c = typeof cor === 'function' ? cor(u, v, k) : cor, q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]; maior = Math.max(maior, k); for (const t of [0, 1, 2, 0, 2, 3]) ponto(q[t].p, q[t].n, o, base + k, c, o.faseU ? (q[t].u - u0) / (u1 - u0) * o.faseU + (o.fase || 0) : undefined); } peca = base + maior + 1;
  }
  function macia(w, h, d, r, s = 3) { const n = 2 * s + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, m = g.attributes.normal, t = [w, h, d], o = V(); r = Math.min(r, w / 2, h / 2, d / 2); for (let i = 0; i < p.count; i++) { const c = [], q = []; [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { const j = Math.round((v + .5) * n); q.push(j <= s ? j / s - 1 : (j - s - 1) / s); c.push((j <= s ? -1 : 1) * (t[k] / 2 - r)); }); o.set(...q).normalize(); p.setXYZ(i, c[0] + o.x * r, c[1] + o.y * r, c[2] + o.z * r); m.setXYZ(i, o.x, o.y, o.z); } return g; }
  // na versao realista as quinas ficam sempre um pouco arredondadas, para pegar brilho
  const caixa = (x, y, z, w, h, d, cor, o = {}) => em(x, y, z, () => geo(macia(w, h, d, o.r || Math.min(.006, w / 4, h / 4, d / 4), o.s || 2), cor, o), o.rx, o.ry, o.rz);
  const cilindro = (x, y, z, r, h, cor, o = {}) => em(x, y, z, () => geo(new T.CylinderGeometry(o.r2 ?? r, r, h, o.n || 32), cor, o), o.eixo === 'z' ? PI / 2 : o.rx, o.ry, o.eixo === 'x' ? PI / 2 : o.rz);
  const bola = (x, y, z, r, cor, o = {}) => em(x, y, z, () => geo(new T.SphereGeometry(r, Math.max(o.n || 16, 24), 16), cor, o));
  const cabo = (pts, r, cor, o = {}) => geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), o.n || pts.length * 8, r, 10), cor, o);
  function adesivo(pai, tex, w, h, x, y, z, rx = 0, ry = 0, rz = 0) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); (pai || pivo).add(m); return m; }
  function tela(pai, tex, w, h, x, y, z, { rx = 0, ry = 0, rz = 0 } = {}) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, color: new T.Color(2.2, 2.2, 2.2), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); (pai || pivo).add(m); return m; }
  function fechar() { for (const g of grupos) { const b = g.b; if (!b.p.length) continue; const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); h.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); h.setAttribute('cor', new T.Float32BufferAttribute(b.c, 3)); h.setAttribute('dado', new T.Float32BufferAttribute(b.d, 4)); h.setAttribute('tipo', new T.Float32BufferAttribute(b.t, 1)); const m = new T.Mesh(h, matPeca); m.layers.enable(2); g.add(m); g.b = { p: [], n: [], c: [], d: [], t: [] }; } }

  // ---------- luzes pontuais: espelham U.LP / U.LC que a capsula atualiza a cada quadro ----------
  const luzes = Array.from({ length: NL }, () => { const l = new T.PointLight(0xffffff, 0, 1, 2); pivo.add(l); return l; });
  let forcaLuz = 4.2;
  function sincronizarLuzes(max = NL) { for (let i = 0; i < NL; i++) { const l = luzes[i], p = U.LP.value[i], c = U.LC.value[i], f = Math.max(c.x, c.y, c.z); l.visible = i < max && p.y > -50 && f > .002; if (!l.visible) continue; l.position.set(p.x, p.y, p.z); l.color.setRGB(c.x / f, c.y / f, c.z / f); l.intensity = f * forcaLuz * (U.dentro.value[i] > .5 ? .7 : 1); l.distance = p.w * 1.7; } }

  return { T, PI, V, U, FX: {}, CORES, cena: pivo, cenaFx: pivo, rnd, entre, mix, lim, suave, quente, pintar, grupo, dentro, em, geo, superficie, caixa, cilindro, bola, cabo, macia, adesivo, tela, fechar, vidroFisico, matId, relevo, sincronizarLuzes, luzes, set forcaLuz(v) { forcaLuz = v; }, NL };
}
