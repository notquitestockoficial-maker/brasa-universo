// Modelo, roupas, Presas Gêmeas e animações do HTML de referência fornecido.
export function createLucas(T, cena, appearance) {
const { sin, cos, PI, abs, max, min, sqrt, hypot, atan2 } = Math;
const lim = (v, a = 0, b = 1) => max(a, min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const suave = k => { k = lim(k); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ---------- materiais: tinta chapada em faixas suaves e traco escuro em volta, como os cenarios da serie ----------
const faixa = new T.DataTexture(new Uint8Array([118, 150, 196, 232, 255]), 5, 1, T.RedFormat); faixa.minFilter = faixa.magFilter = T.LinearFilter; faixa.needsUpdate = true;
const mats = {}, tinta = (c, dupla) => mats[c + (dupla ? 'd' : '')] ??= new T.MeshToonMaterial({ color: c, gradientMap: faixa, side: dupla ? T.DoubleSide : T.FrontSide });
const traco = w => new T.ShaderMaterial({ uniforms: { w: { value: w } }, side: T.BackSide, vertexShader: 'uniform float w; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); p.xyz += n * w; gl_Position = projectionMatrix * p; }', fragmentShader: 'void main(){ gl_FragColor = vec4(.165, .10, .086, 1.); }' });
const TRACO = traco(.024), FINO = traco(.012);
const G = (pai, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); pai.add(g); return g; };
function P(pai, geo, cor, o = {}) {
  const m = new T.Mesh(geo, o.mat || tinta(cor, o.dupla)); m.castShadow = o.sombra !== false; m.receiveShadow = true;
  if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r, o.ordem || 'XYZ'); if (o.s) m.scale.set(...o.s); if (o.q) m.quaternion.copy(o.q);
  pai.add(m); if (o.traco !== false) m.add(new T.Mesh(geo, o.fino ? FINO : TRACO)); return m;
}
const ESF = new T.SphereGeometry(1, 30, 22), ESF_P = new T.SphereGeometry(1, 14, 10);
const cil = (r1, r2, h, n = 20) => { const g = new T.CylinderGeometry(r1, r2, h, n); g.translate(0, -h / 2, 0); return g; };
const tubo = (pts, r, n = 64, fechado = false, lados = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), fechado), n, r, lados, fechado);
// pontinhos de costura ao longo de uma curva
function costura(pai, curva, n, cor, de = 0, ate = 1, r = .011, l = .06) { const g = new T.CylinderGeometry(r, r, l, 6); for (let i = 0; i < n; i++) { const u = mix(de, ate, (i + .5) / n), p = curva.getPointAt(u), t = curva.getTangentAt(u); P(pai, g, cor, { p: [p.x, p.y, p.z], q: new T.Quaternion().setFromUnitVectors(V(0, 1, 0), t), traco: false, sombra: false }); } }

// cores do Lucas no jogo (as mesmas do desenho 2D)
const C = { pele: 0xf8cfac, peleS: 0xe8b08a, nariz: 0xd99572, escuro: 0x2a1a16, cabelo: 0x33334a, cabeloL: 0x4b4b66, capa: 0x8d6544, capaL: 0xa47a54, dobra: 0x4a3020, costura: 0x4f3722, tunica: 0xa67c50, tunicaE: 0x8a6440, calca: 0x5d4d40, pano: 0xd3bd97, panoE: 0x9c8260, corda: 0xd2b27a, cordaE: 0xa88855, couro: 0x8c5a35, couroE: 0x5a3520, bota: 0x6f4d34, botaL: 0x8f6748, sola: 0x2b1c16, ouro: 0xe2b457, ouroE: 0xb07f2c, cabo: 0xa8272f, caboE: 0x6e1a22, acoClaro: 0xdfe7f0, acoNegro: 0x3b3e4c, brasa: 0xff7a2a, sangue: 0xb3202c };

// The profile uses the same rig and costume pieces as the adventure.
if (appearance) Object.assign(C, appearance.colors);
const civilian = appearance?.outfit === 'civilian';
if (civilian) Object.assign(C, {
  tunica: 0x2e3244, tunicaE: 0x252738, calca: 0x747784,
  bota: 0x424354, botaL: 0x626477, sola: 0x92909c,
});
const hairstyle = appearance?.hairstyle ?? (civilian ? 'spiky' : 'hood');
const expression = appearance?.expression ?? 'determined';

// ---------- o corpo: medidas do Lucas 2D divididas por 100 (coxa 1,30, canela 1,30, tronco 2,21, braco 1,08 + 0,86) ----------
const raiz = G(cena), quadril = G(raiz, 0, 2.94, 0), tronco = G(quadril);
quadril.rotation.order = 'YXZ'; tronco.rotation.order = 'YXZ';
// tunica: do quadril ao pescoco
{ const pts = [[.001, -.06], [.38, -.05], [.38, .4], [.41, .9], [.46, 1.4], [.49, 1.78], [.41, 2.0], [.19, 2.16], [.001, 2.19]].map(([r, y]) => new T.Vector2(r, y));
  P(tronco, new T.LatheGeometry(pts, 40), C.tunica, { s: [1, 1, .74] });
  if (!civilian) {
    const frente = new T.CatmullRomCurve3([V(0, 1.75, .37), V(0, 1.0, .31), V(0, .2, .29)]);
    costura(tronco, frente, 14, C.costura);
  }
  // dobras do pano no peito
  for (const [x, y, a] of [[.17, 1.3, .5], [-.19, 1.15, -.45], [.12, .7, .3]]) P(tronco, cil(.012, .012, .32, 6), C.tunicaE, { p: [x, y, .33], r: [.2, 0, a], traco: false, sombra: false }); }
// saia da tunica em quatro abas: a da frente e a de tras acompanham as coxas, para a perna nunca furar o pano
const ABAS = civilian ? [] : [0, 1, 2, 3].map(i => { const pts = [[.41, 0], [.46, -.28], [.52, -.58], [.56, -.74]].map(([r, y]) => new T.Vector2(r, y)), a = i * PI / 2, geo = new T.LatheGeometry(pts, 12, a - PI / 4 + .03, PI / 2 - .06), g = G(quadril, 0, .08, 0); g.scale.z = .78; P(g, geo, i % 2 ? C.tunicaE : C.tunica, { dupla: true }); const bainha = []; for (let k = 0; k <= 12; k++) { const f = a - PI / 4 + .03 + (PI / 2 - .06) * k / 12; bainha.push(V(.53 * sin(f), -.66, .53 * cos(f))); } costura(g, new T.CatmullRomCurve3(bainha), 7, C.costura); return g; });
// cinto de corda com no e pontas soltas
if (!civilian) { const g = G(quadril, 0, .06, 0); g.scale.z = .76; P(g, new T.TorusGeometry(.412, .045, 10, 48), C.corda, { r: [PI / 2, 0, 0] }); P(g, new T.TorusGeometry(.412, .02, 6, 48), C.cordaE, { p: [0, .035, 0], r: [PI / 2, 0, 0], traco: false });
  const no = G(quadril, -.2, .06, .33); P(no, ESF, C.corda, { s: [.075, .06, .06] }); for (const [x, c] of [[-.03, .5], [.04, .62]]) { P(no, cil(.026, .022, c), C.corda, { p: [x, -.02, .02], r: [.15, 0, x * 3] }); P(no, ESF_P, C.cordaE, { p: [x + x * c * .2, -.04 - c, .05], s: [.04, .06, .04], fino: true }); } }
// bolsinha de couro atras, no cinto
if (!civilian) { const b = G(quadril, .28, -.06, -.31); b.rotation.y = .6; P(b, new T.BoxGeometry(.24, .22, .1), C.couro, { }); P(b, new T.BoxGeometry(.25, .1, .11), C.couroE, { p: [0, .07, .005] }); P(b, ESF_P, C.ouro, { p: [0, .02, .06], s: [.025, .025, .015], fino: true }); }
// faixa de couro atravessada no peito, com fivela
if (!civilian) { const pts = [[.34, 2.02, .27], [.14, 1.55, .37], [-.11, 1.0, .34], [-.34, .45, .29], [-.43, .12, .06], [-.34, .3, -.27], [-.06, 1.05, -.34], [.22, 1.7, -.31], [.41, 2.0, -.09]]; P(tronco, tubo(pts, .045, 90, true, 6), C.couro, { s: [1, 1, 1] });
  P(tronco, new T.BoxGeometry(.13, .12, .04), C.ouro, { p: [.05, 1.37, .37], r: [-.12, 0, .5] }); P(tronco, new T.BoxGeometry(.08, .07, .05), C.couroE, { p: [.05, 1.37, .375], r: [-.12, 0, .5], traco: false }); }
// capinha sobre os ombros com a ponta para a frente
const pontaCapa = (x, z, r) => .30 * max(0, z / r) ** 3;
if (!civilian) { const pts = [[.36, 2.22], [.55, 2.13], [.74, 1.96], [.87, 1.74], [.92, 1.56]].map(([r, y]) => new T.Vector2(r, y)), geo = new T.LatheGeometry(pts, 56), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = hypot(x, z) || 1, h = (2.22 - p.getY(i)) / .66; p.setY(i, p.getY(i) - pontaCapa(x, z, r) * h); } geo.computeVertexNormals();
  const capa = G(tronco); capa.scale.z = .86; P(capa, geo, C.capa, { dupla: true });
  const bainha = []; for (let k = 0; k <= 80; k++) { const f = k / 80 * 2 * PI, x = .9 * sin(f), z = .9 * cos(f); bainha.push(V(x, 1.62 - pontaCapa(x, z, .9) * .91, z)); } const curva = new T.CatmullRomCurve3(bainha, true); costura(capa, curva, 46, C.costura); }

// ---------- cabeca grande, capuz com costura e cabelo escuro saindo na testa ----------
const pescoco = G(tronco, 0, 2.18, 0), cabeca = G(pescoco, 0, .78, 0); cabeca.scale.setScalar(1.28); cabeca.rotation.order = 'YXZ';
P(pescoco, cil(.13, .15, .3), C.peleS, { p: [0, .32, 0] });
const [HA, HB, HC] = [.775, .795, .74], naCara = (x, y) => V(x, y, HC * sqrt(max(0, 1 - (x / HA) ** 2 - (y / HB) ** 2))), normalCara = p => V(p.x / HA ** 2, p.y / HB ** 2, p.z / HC ** 2).normalize();
P(cabeca, ESF, C.pele, { s: [HA, HB, HC] });
// cabelo: touca escura e pontas lisas caindo na testa
P(cabeca, ESF, C.cabelo, { p: [0, .26, -.04], s: hairstyle === 'short' ? [.75,.53,.71] : [.76,.62,.72], traco: false });
if (hairstyle !== 'short') for (const [x, y, l, a, w] of [[-.42, .43, .34, .55, .1], [-.28, .5, .36, .3, .11], [-.13, .54, .4, .12, .12], [.03, .55, .38, -.08, .12], [.18, .52, .37, -.25, .11], [.32, .47, .33, -.42, .1], [.44, .38, .26, -.65, .08]]) {
  const p = naCara(x, y), n = normalCara(p), m = P(cabeca, new T.ConeGeometry(w, l, 5), C.cabelo, { p: [p.x + n.x * .03, p.y - l * .36, p.z + n.z * .03], r: [PI + .25, 0, a], fino: true }); m.scale.z = .45; }
// olhos, sobrancelhas grossas de cara seria, nariz e boca
const OLHOS = [-1, 1].map(s => { const p = naCara(s * .22, .02), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), normalCara(p)); return P(cabeca, ESF_P, C.escuro, { p: [p.x, p.y, p.z - .012], q, s: [.058, .088, .03], traco: false }); });
for (const s of [-1, 1]) { const p = naCara(s * .23, .19), m = P(cabeca, new T.BoxGeometry(.2, .042, .03), C.escuro, { p: [p.x, p.y, p.z], q: new T.Quaternion().setFromUnitVectors(V(0, 0, 1), normalCara(p)), traco: false }); m.rotateZ(s * (expression === 'determined' ? .32 : .04)); }
{ const p = naCara(0, -.12); P(cabeca, ESF_P, C.nariz, { p: [p.x, p.y, p.z - .01], s: [.045, .055, .04], traco: false }); }
{
  const p = naCara(0, -.36);
  const q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), normalCara(p));
  if (expression === 'neutral') {
    P(cabeca, ESF_P, C.escuro, { p: [p.x,p.y,p.z+.009], q, s: [.073,.017,.012], traco: false });
  } else {
    const smile = expression === 'smile';
    const mouth = P(cabeca, new T.TorusGeometry(smile ? .107 : .085,.019,6,18,PI*(smile ? .9 : .72)), C.escuro, { p: [p.x,p.y+(smile ? .021 : -.085),p.z+.005], q, traco: false });
    mouth.rotateZ(PI * (smile ? 1.05 : .14));
  }
}
if (appearance && hairstyle !== 'hood') {
  for (const side of [-1,1]) P(cabeca, ESF_P, C.peleS, {p: [side*.74,-.075,.09], s: [.095,.135,.102], fino:true});
}
for (const s of [-1, 1]) { const p = naCara(s * .4, -.2); P(cabeca, ESF_P, 0xf3a993, { p: [p.x, p.y, p.z - .03], s: [.1, .05, .03], traco: false, mat: new T.MeshBasicMaterial({ color: 0xf2a48c, transparent: true, opacity: .35 }) }); }
cabeca.children.forEach(m => { if (m.isMesh) m.receiveShadow = false; });
// capuz: casca aberta na frente, ponta caindo atras, forro escuro por dentro
if (hairstyle === 'hood') {
  const sphere = new T.SphereGeometry(1,56,40);
  const base = sphere.toNonIndexed();
  sphere.dispose();
  const p = base.attributes.position, nn = base.attributes.normal, P2 = [], N2 = [], a = V(), b = V(), c = V(), m = V();
  const abre = v => v.z > -.05 && (v.x / .70) ** 2 + ((v.y + .08) / .78) ** 2 < 1;
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); m.copy(a).add(b).add(c).normalize(); if (abre(m) || m.y < -.64) continue; for (let k = 0; k < 3; k++) { const v = V().fromBufferAttribute(p, i + k), f = suave((-v.z - .35) / .6) * suave((v.y - .05) / .6); v.add(V(0, .16 * f, -.26 * f)); P2.push(v.x, v.y, v.z); N2.push(nn.getX(i + k), nn.getY(i + k), nn.getZ(i + k)); } }
  base.dispose();
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N2, 3));
  const capuz = G(cabeca, 0, .05, -.05); capuz.scale.set(.94, .96, .93); P(capuz, geo, C.capa); P(capuz, geo, C.dobra, { mat: new T.MeshToonMaterial({ color: C.dobra, gradientMap: faixa, side: T.BackSide }), traco: false, s: [.985, .985, .985] });
  const borda = []; for (let k = 0; k <= 72; k++) { const f = k / 72 * 2 * PI; let x = .70 * cos(f), y = max(-.63, -.08 + .78 * sin(f)); const z = sqrt(max(0, 1 - x * x - y * y)); borda.push(V(x, y, z)); } P(capuz, new T.TubeGeometry(new T.CatmullRomCurve3(borda, true), 120, .075, 10, true), C.capaL);
  const fora = []; for (let k = 0; k <= 60; k++) { const f = -.62 + k / 60 * (PI + 1.24), x = .80 * cos(f), y = -.08 + .88 * sin(f), z = sqrt(max(0, 1 - x * x - y * y)) * 1.02 + .005; fora.push(V(x, y, z)); } costura(capuz, new T.CatmullRomCurve3(fora), 30, C.costura, 0, 1, .013, .07);
  const meio = []; for (let k = 0; k <= 20; k++) { const f = k / 20, y = mix(.86, -.2, f), z = -sqrt(max(0, 1 - y * y)) * 1.015; meio.push(V(0, y + .16 * suave((-z - .35) / .6) * suave((y - .05) / .6), z - .26 * suave((-z - .35) / .6) * suave((y - .05) / .6))); } costura(capuz, new T.CatmullRomCurve3(meio), 14, C.costura, 0, 1, .013, .07); }

// ---------- bracos: manga da tunica, faixas de pano no antebraco, maos de pele. A manga esquerda tem os tres rasgos da garra ----------
const BR = [1, -1].map((s, i) => {
  const omb = G(tronco, s * .55, 1.86, 0); omb.rotation.order = 'ZXY'; P(omb, ESF, C.tunica, { s: [.2, .2, .2] });
  P(omb, cil(.17, .145, civilian ? .53 : 1.08), C.tunica);
  if (civilian) P(omb, cil(.142, .14, .57), C.pele, { p: [0, -.51, 0] });
  if (!civilian && i === 0) for (const [y, a] of [[-.32, .5], [-.5, .45], [-.68, .55]]) { const g = G(omb, s * .125, y, .08); g.rotation.set(0, s * .9, s * a); P(g, ESF_P, 0x3d2616, { s: [.1, .036, .02], traco: false, sombra: false }); P(g, ESF_P, C.pele, { s: [.085, .025, .022], traco: false, sombra: false }); P(g, ESF_P, C.sangue, { s: [.075, .009, .026], traco: false, sombra: false }); }
  const cot = G(omb, 0, -1.08, 0); P(cot, ESF, civilian ? C.pele : C.tunica, { s: [.15, .15, .15] });
  P(cot, cil(.14, .115, .86), civilian ? C.pele : C.pano);
  if (!civilian) {
    for (let k = 0; k < 6; k++) P(cot, new T.TorusGeometry(.135 - k * .004, .014, 5, 20), C.panoE, { p: [0, -.12 - k * .12, 0], r: [PI / 2 + .25, 0, 0], traco: false, sombra: false });
    P(cot, new T.TorusGeometry(.12, .03, 6, 20), C.tunicaE, { p: [0, -.8, 0], r: [PI / 2, 0, 0], fino: true });
  }
  const pun = G(cot, 0, -.86, 0); P(pun, ESF, C.pele, { p: [0, -.13, .01], s: [.145, .165, .12] }); P(pun, ESF_P, C.pele, { p: [-s * .12, -.08, .08], s: [.055, .08, .055], r: [.4, 0, s * .5], fino: true });
  for (let k = 0; k < 3; k++) P(pun, cil(.006, .006, .1, 4), C.peleS, { p: [(k - 1) * .05, -.2, .115], traco: false, sombra: false });
  return { omb, cot, pun, s };
});

// ---------- pernas: calca, botas de cano com dobra e fivela ----------
const PE = [1, -1].map(s => {
  const coxa = G(quadril, s * .3, -.04, 0); coxa.rotation.order = 'ZXY'; P(coxa, ESF, C.calca, { s: [.22, .22, .22] }); P(coxa, cil(.21, .17, 1.3), C.calca);
  const joelho = G(coxa, 0, -1.3, 0); P(joelho, ESF, C.calca, { s: [.17, .17, .17] }); P(joelho, cil(.165, .145, .7), C.calca);
  if (civilian) {
    P(joelho, cil(.154, .131, .65), C.calca, { p: [0, -.67, 0] });
  } else {
    P(joelho, cil(.185, .165, .78), C.bota, { p: [0, -.55, 0] }); P(joelho, new T.TorusGeometry(.19, .05, 8, 24), C.botaL, { p: [0, -.56, 0], r: [PI / 2, 0, 0] });
    P(joelho, new T.TorusGeometry(.172, .018, 6, 24), C.couroE, { p: [0, -.95, 0], r: [PI / 2 + .1, 0, 0], fino: true }); P(joelho, new T.BoxGeometry(.06, .05, .03), C.ouro, { p: [s * .09, -.95, .15], r: [0, s * .5, 0], fino: true });
  }
  const tornozelo = G(joelho, 0, -1.3, 0); P(tornozelo, ESF, C.bota, { s: [.175, .175, .175] }); P(tornozelo, ESF, C.bota, { p: [0, -.18, .14], s: [.19, .16, .32] }); P(tornozelo, ESF, C.botaL, { p: [0, -.16, .35], s: [.14, .1, .13], traco: false });
  P(tornozelo, ESF, C.sola, { p: [0, -.305, .13], s: [.195, .045, .34] });
  return { coxa, joelho, tornozelo, s, sola: [V(0, -.345, -.17), V(0, -.345, .43)] };
});

if (appearance?.outfit === 'guardiao') {
  for (const side of [-1,1]) {
    P(tronco, ESF_P, C.ouro, {p:[side*.69,1.92,.015],s:[.31,.16,.46],fino:true});
    P(tronco, ESF_P, C.capa, {p:[side*.69,1.99,.025],s:[.265,.13,.39],fino:true});
    P(BR[side===1 ? 0 : 1].cot, cil(.148,.128,.36), C.ouro, {p:[0,-.45,0],fino:true});
  }
  P(tronco, new T.OctahedronGeometry(.17), C.ouro, {p:[0,1.77,.53],fino:true});
  P(tronco, new T.OctahedronGeometry(.105), 0x52a99a, {p:[0,1.77,.66],fino:true});
}
if (appearance?.outfit === 'crepusculo') {
  const hem = [[-.67,1.68,-.24],[-.54,-.4,-.43],[-.24,-.7,-.51],[.3,-.56,-.51],[.64,-.33,-.38],[.67,1.68,-.24]];
  const cloth = new T.BufferGeometry();
  cloth.setAttribute('position',new T.Float32BufferAttribute(hem.flat(),3));
  cloth.setIndex([0,1,2,0,2,5,2,3,5,3,4,5]);
  cloth.computeVertexNormals();
  P(tronco, cloth, C.capa, {dupla:true,traco:false});
  P(tronco, tubo(hem,.028,48,true), C.capaL, {fino:true});
  P(tronco, new T.OctahedronGeometry(.175), C.ouro, {p:[0,1.73,.53],s:[.75,1.15,.42],fino:true});
  P(tronco, new T.OctahedronGeometry(.112), 0x9e70de, {p:[0,1.73,.61],s:[.72,1.14,.42],fino:true});
  for (const arm of BR) P(arm.cot, new T.TorusGeometry(.149,.036,8,24), C.capaL, {p:[0,-.72,0],r:[PI/2,0,0],fino:true});
}

if (appearance?.role && appearance.role !== 'assassin') {
  const hand = G(BR[0].pun, .02, -.11, .09);
  if (appearance.role === 'warrior') {
    hand.rotation.z = -.84;
    P(hand, new T.BoxGeometry(.095,.41,.09), C.couroE);
    P(hand, new T.BoxGeometry(.38,.085,.13), C.ouro, {p:[0,.22,0]});
    P(hand, new T.CylinderGeometry(0,.12,1.36,4), C.acoClaro, {p:[0,.94,0],s:[1,1,.32],fino:true});
    P(BR[1].cot, new T.CylinderGeometry(.5,.46,.11,8), C.ouro, {p:[0,-.32,.21],r:[PI/2,0,0],fino:true});
    P(BR[1].cot, new T.CylinderGeometry(.44,.43,.13,8), C.capa, {p:[0,-.32,.22],r:[PI/2,0,0],fino:true});
  } else if (appearance.role === 'archer') {
    const bow=[[-.01,-.94,0],[-.29,-.51,.05],[-.4,0,.1],[-.29,.51,.05],[-.01,.94,0]];
    P(hand, tubo(bow,.042,36), C.couro);
    P(hand, new T.CylinderGeometry(.012,.012,1.89,8), C.corda, {p:[-.01,0,0],traco:false});
  } else {
    const isMage=appearance.role === 'mage';
    const top=isMage ? 1.3 : .62;
    P(hand, new T.CylinderGeometry(.055,.065,top+.76,10), C.couroE, {p:[0,top/2-.38,0]});
    P(hand, new T.TorusGeometry(.17,.045,8,22), C.ouro, {p:[0,top,0],r:[PI/2,0,0],fino:true});
    P(hand, new T.OctahedronGeometry(isMage ? .24 : .19), isMage ? 0x8ec9ed : C.ouro, {p:[0,top+.19,0],fino:true});
  }
}

// ---------- Presas Gemeas: lamina com o mesmo desenho do 2D (barriga cortante, dois ganchos nas costas), saindo da boca de um lobo de ouro ----------
function caminho(d) { const s = new T.Shape(), n = d.match(/[MCLZ]|-?[\d.]+/g); let i = 0, cmd; const num = () => +n[i++]; while (i < n.length) { if (/[MCLZ]/.test(n[i])) cmd = n[i++]; if (cmd === 'M') s.moveTo(num(), num()); else if (cmd === 'L') s.lineTo(num(), num()); else if (cmd === 'C') s.bezierCurveTo(num(), num(), num(), num(), num(), num()); else if (cmd === 'Z') { s.closePath(); } } return s; }
const LAM = caminho('M-9 34 C-13 40 -20 45 -24 43 C-22 50 -21 56 -20.5 64 C-21 84 -17 102 -8 118 C0 133 11 146 27 158 C22 143 18 131 16 120 L26 117 C18 111 14.5 104 13.5 96 L23 91 C15.5 86 12.5 78 12 68 C12 56 13 44 9 34 Z');
const geoLam = new T.ExtrudeGeometry(LAM, { depth: 3.2, bevelEnabled: true, bevelThickness: 1.1, bevelSize: 1.1, bevelSegments: 2, curveSegments: 14 }); geoLam.translate(0, -34, -1.6); geoLam.scale(.0058, .0058, .0058); geoLam.translate(0, .1, 0);
function adaga(clara) {
  const g = new T.Group();
  P(g, cil(.046, .05, .34, 10), C.cabo, { p: [0, .02, 0] }); for (let k = 0; k < 5; k++) P(g, new T.TorusGeometry(.05, .012, 5, 12), C.caboE, { p: [0, -.03 - k * .06, 0], r: [PI / 2 + .3, 0, 0], traco: false, sombra: false });
  P(g, ESF, C.ouro, { p: [0, -.35, 0], s: [.068, .068, .068] }); P(g, ESF_P, C.ouroE, { p: [0, -.41, 0], s: [.03, .03, .03], traco: false });
  const lobo = G(g, 0, .07, 0); P(lobo, ESF, C.ouro, { s: [.12, .085, .09] }); P(lobo, new T.ConeGeometry(.07, .12, 5), C.ouro, { p: [0, .07, 0] }); for (const s of [-1, 1]) { P(lobo, new T.ConeGeometry(.04, .13, 4), C.ouroE, { p: [s * .1, .0, -.02], r: [0, 0, s * 2.1], fino: true }); P(lobo, ESF_P, 0x5c2417, { p: [s * .045, .03, .075], s: [.018, .012, .01], traco: false }); }
  P(g, geoLam, clara ? C.acoClaro : C.acoNegro, { fino: true });
  // fio de brasa na alma da lamina
  const alma = []; for (let k = 0; k <= 10; k++) { const u = k / 10; alma.push(V(mix(-.01, .07, u * u), mix(.16, .76, u), 0)); } const fio = new T.TubeGeometry(new T.CatmullRomCurve3(alma), 20, .008, 5); for (const z of [-.013, .013]) { const m = new T.Mesh(fio, new T.MeshBasicMaterial({ color: clara ? 0xff9a4a : C.brasa })); m.position.z = z * 1.5; g.add(m); }
  return g;
}
// bainhas no cinto, uma de cada lado, com as adagas dentro
const BAINHA = [1, -1].map(s => { const b = G(quadril, s * .55, .22, -.02); if (civilian) return b; b.rotation.set(PI + .35, 0, s * .3); P(b, cil(.1, .055, .78, 14), C.couroE, { p: [.015, .1, 0], r: [PI, 0, 0], s: [1.75, 1, .55] }); for (const y of [.3, .62]) P(b, new T.TorusGeometry(.1, .014, 5, 16), C.couroL || C.couro, { p: [.015, y, 0], r: [PI / 2, 0, 0], s: [1.75, .55, 1], fino: true }); P(b, new T.TorusGeometry(.075, .02, 5, 14), C.ouro, { p: [0, .13, 0], r: [PI / 2, 0, 0], fino: true }); return b; });
const ADAGA = [adaga(false), adaga(true)]; ADAGA.forEach((a, i) => BAINHA[i].add(a));
const originalBlade=ADAGA[0].children.slice();
const rusty=G(ADAGA[0]);
P(rusty,new T.BoxGeometry(.09,.36,.085),0x5e3f2d,{p:[0,.16,0]});
P(rusty,new T.BoxGeometry(.25,.08,.08),0x785540,{p:[0,.36,0]});
P(rusty,new T.ConeGeometry(.13,.62,3),0x998373,{p:[0,.68,0],s:[1,1,.45]});
rusty.visible=false;
let equipment='none';
function showEquipment(value) {
  equipment=value;
  rusty.visible=equipment==='rusty';
  for(const mesh of originalBlade) mesh.visible=equipment!=='rusty';
  ADAGA[0].visible=equipment!=='none';
  ADAGA[1].visible=equipment==='twins';
}
const PEGADA = [new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, PI / 2, 0)), new T.Quaternion().setFromEuler(new T.Euler(PI / 2, PI / 2, 0))], POS_MAO = V(0, -.14, .03);
const leva = ADAGA.map(() => ({ k: 1, de: V(), deQ: new T.Quaternion(), para: V(), paraQ: new T.Quaternion(), na: 'bainha', voa: null }));
function moverAdaga(i, onde) { const a = ADAGA[i], L = leva[i]; if (L.na === onde) return; L.voa = null; a.visible = true; a.scale.setScalar(1); (onde === 'mao' ? BR[i].pun : BAINHA[i]).attach(a); L.de.copy(a.position); L.deQ.copy(a.quaternion); L.para.copy(onde === 'mao' ? POS_MAO : V()); L.paraQ.copy(onde === 'mao' ? PEGADA[i] : new T.Quaternion()); L.k = 0; L.na = onde; }
function joga(i) { const a = ADAGA[i], L = leva[i]; cena.attach(a); L.na = 'voando'; L.voa = { v: V(0, .4, 17).applyQuaternion(raiz.quaternion), t: 0 }; }
function volta(i) { const a = ADAGA[i], L = leva[i]; BR[i].pun.add(a); a.position.copy(POS_MAO); a.quaternion.copy(PEGADA[i]); a.scale.setScalar(.001); a.visible = true; L.na = 'mao'; L.k = 1; L.voa = null; L.surge = 0; }

// rastro claro da lamina nos golpes
const RASTRO = appearance ? [] : ADAGA.map(() => { const N = 16, geo = new T.BufferGeometry(), pos = new Float32Array(N * 6), cor = new Float32Array(N * 6), idx = []; for (let k = 0; k < N - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(cor, 3)); const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; cena.add(m); return { m, N, hist: [], forca: 0 }; });
// fagulhas de brasa quando a adaga volta para a mao
const FAG = appearance ? [] : Array.from({ length: 26 }, () => { const m = new T.Mesh(ESF_P, new T.MeshBasicMaterial({ color: 0xffa04a, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; cena.add(m); return { m, de: V(), t: 9 }; });

// ---------- poses ----------
// coxa/omb: + para a frente; joelho/cot: + dobra; abre: + para fora; lean: + inclina para a frente; giro: + ombro direito vai para a frente
const ZERO = { lift: 0, avanca: 0, lean: 0, giro: 0, roll: 0, qGiro: 0, qLean: 0, hp: 0, hy: 0, hr: 0 }; for (const k of ['coxa', 'cabre', 'joelho', 'pe', 'omb', 'oabre', 'ogira', 'cot', 'pun']) for (const l of 'ED') ZERO[k + l] = 0;
const pose = o => ({ ...ZERO, ...o });
const NEUTRA = pose({ cabreE: .06, cabreD: .06, oabreE: .1, oabreD: .1, cotE: .18, cotD: .18, joelhoE: .06, joelhoD: .06 });
const GUARDA = pose({ cabreE: .2, cabreD: .2, coxaE: .25, coxaD: -.18, joelhoE: .45, joelhoD: .35, lean: .18, giro: -.15, ombE: .95, ombD: .75, oabreE: .25, oabreD: .3, cotE: 1.75, cotD: 1.6, punE: -.2, punD: .2, hp: -.12, hy: .15 });
const lerp = (a, b, k) => { const o = {}; for (const n in a) o[n] = mix(a[n], b[n], k); return o; };
const chaves = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const [ta, a] = L[i - 1], [tb, b] = L[i]; return lerp(a, b, suave((t - ta) / (tb - ta))); } return L.at(-1)[1]; };
const passo = (w, amp, base, kn, kb) => ({ coxa: base + amp * sin(w), joelho: kb + kn * max(0, cos(w)) ** 1.4 });

const ACOES = {
  parado: { f: t => { const r = sin(t * 1.75); return pose({ ...NEUTRA, lean: .02 + .012 * r, roll: .025 * sin(t * .55), oabreE: .1 + .02 * r, oabreD: .1 + .02 * r, cotE: .2 + .03 * r, cotD: .2 + .03 * r, hy: .32 * sin(t * .42) * suave((t - .5) / 2), hp: .04 + .03 * sin(t * .33), qGiro: .03 * sin(t * .55), joelhoE: .06 + .05 * max(0, sin(t * .55)), joelhoD: .06 + .05 * max(0, -sin(t * .55)) }); } },
  andando: { per: 1.15, chao: true, f: (t, w) => { const E = passo(w, .42, 0, .8, .1), D = passo(w + PI, .42, 0, .8, .1); return pose({ coxaE: E.coxa, joelhoE: E.joelho, coxaD: D.coxa, joelhoD: D.joelho, ombE: -.38 * sin(w), ombD: .38 * sin(w), cotE: .25 + .2 * max(0, -sin(w)), cotD: .25 + .2 * max(0, sin(w)), oabreE: .09, oabreD: .09, lean: .06, giro: .11 * sin(w), qGiro: -.08 * sin(w), hy: -.08 * sin(w), hp: .03, cabreE: .03, cabreD: .03 }); } },
  correndo: { per: .66, chao: true, voo: .2, f: (t, w) => { const E = passo(w, .85, .12, 1.55, .3), D = passo(w + PI, .85, .12, 1.55, .3); return pose({ coxaE: E.coxa, joelhoE: E.joelho, coxaD: D.coxa, joelhoD: D.joelho, peE: .25 * max(0, -sin(w)), peD: .25 * max(0, sin(w)), ombE: .1 - .8 * sin(w), ombD: .1 + .8 * sin(w), cotE: 1.35, cotD: 1.35, oabreE: .13, oabreD: .13, lean: .3, giro: .17 * sin(w), qGiro: -.1 * sin(w), hy: -.15 * sin(w), hp: -.16, cabreE: .04, cabreD: .04 }); } },
  ninja: { per: .52, chao: true, voo: .22, f: (t, w) => { const E = passo(w, .95, .2, 1.7, .35), D = passo(w + PI, .95, .2, 1.7, .35); return pose({ coxaE: E.coxa, joelhoE: E.joelho, coxaD: D.coxa, joelhoD: D.joelho, peE: .3 * max(0, -sin(w)), peD: .3 * max(0, sin(w)), ombE: -1.15 + .06 * sin(w), ombD: -1.15 - .06 * sin(w), oabreE: .28, oabreD: .28, cotE: .15, cotD: .15, punE: .5, punD: .5, lean: .62, giro: .06 * sin(w), hp: -.5, cabreE: .05, cabreD: .05 }); } },
  furtivo: { per: 1.8, chao: true, f: (t, w) => { const E = passo(w, .48, .2, .85, .75), D = passo(w + PI, .48, .2, .85, .75); return pose({ coxaE: E.coxa, joelhoE: E.joelho, coxaD: D.coxa, joelhoD: D.joelho, ombE: .45 - .12 * sin(w), ombD: .3 + .12 * sin(w), oabreE: .22, oabreD: .2, cotE: 1.25, cotD: 1.05, lean: .42, giro: .06 * sin(w), hp: -.36, hy: .3 * sin(t * .7), cabreE: .1, cabreD: .1 }); } },
  pular: { per: 2.3, f: t => chaves([[0, NEUTRA], [.45, pose({ coxaE: .75, coxaD: .75, joelhoE: 1.45, joelhoD: 1.45, peE: -.05, peD: -.05, lean: .48, ombE: -.75, ombD: -.75, cotE: .35, cotD: .35, oabreE: .15, oabreD: .15, hp: -.2 })], [.62, pose({ coxaE: .05, coxaD: -.02, joelhoE: .05, joelhoD: .08, peE: .55, peD: .6, lean: .05, ombE: 2.5, ombD: 2.4, cotE: .3, cotD: .3, oabreE: .2, oabreD: .2, hp: -.15 })], [.95, pose({ coxaE: .95, coxaD: .7, joelhoE: 1.6, joelhoD: 1.45, peE: .3, peD: .3, lean: .15, ombE: 1.3, ombD: 1.2, cotE: .7, cotD: .7, oabreE: .45, oabreD: .45 })], [1.28, pose({ coxaE: .4, coxaD: .3, joelhoE: .35, joelhoD: .3, peE: .15, peD: .15, lean: .12, ombE: .9, ombD: .9, oabreE: .7, oabreD: .7, cotE: .4, cotD: .4, hp: .1 })], [1.42, pose({ coxaE: .3, coxaD: .25, joelhoE: .35, joelhoD: .35, lean: .15, ombE: .7, ombD: .7, oabreE: .7, oabreD: .7, cotE: .4, cotD: .4, hp: .12 })], [1.62, pose({ coxaE: .75, coxaD: .7, joelhoE: 1.35, joelhoD: 1.3, lean: .45, ombE: .35, ombD: .35, oabreE: .55, oabreD: .55, cotE: .5, cotD: .5, hp: .05 })], [2.15, NEUTRA]], t), lift: t => t > .62 && t < 1.4 ? 1.35 * (1 - ((t - .62) / .78 * 2 - 1) ** 2) * (t < 1.3 ? 1 : 1 - (t - 1.3) / .1) : 0 },
  sacar: { per: 3.6, mao: [[.78, 'mao'], [3.0, 'bainha']], f: t => { const g = sin(t * 3) * .02; return chaves([[0, NEUTRA], [.55, pose({ ...NEUTRA, ombE: -.15, ombD: -.15, oabreE: .32, oabreD: .32, ogiraE: .3, ogiraD: .3, cotE: 1.0, cotD: 1.0, lean: .1, hp: .3, hy: 0 })], [.8, pose({ ...NEUTRA, ombE: -.12, ombD: -.12, oabreE: .3, oabreD: .3, ogiraE: .3, ogiraD: .3, cotE: 1.05, cotD: 1.05, lean: .12, hp: .32 })], [1.15, pose({ ombE: 1.1, ombD: 1.1, oabreE: .9, oabreD: .9, cotE: .6, cotD: .6, cabreE: .15, cabreD: .15, joelhoE: .3, joelhoD: .3, lean: .05, hp: -.05 })], [1.45, GUARDA], [2.55, pose({ ...GUARDA, lean: GUARDA.lean + g })], [2.85, pose({ ...NEUTRA, ombE: -.12, ombD: -.12, oabreE: .3, oabreD: .3, ogiraE: .3, ogiraD: .3, cotE: 1.05, cotD: 1.05, lean: .1, hp: .3 })], [3.05, pose({ ...NEUTRA, ombE: -.12, ombD: -.12, oabreE: .3, oabreD: .3, ogiraE: .3, ogiraD: .3, cotE: 1.0, cotD: 1.0, lean: .08, hp: .25 })], [3.5, NEUTRA]], t); } },
  golpe: { per: 2.9, mao: [[0, 'mao']], f: t => chaves([[0, GUARDA], [.45, pose({ ...GUARDA, giro: .55, qGiro: .15, lean: .1, coxaE: .15, coxaD: -.25, joelhoE: .5, joelhoD: .4, ombD: 1.7, oabreD: 1.05, cotD: 1.3, ogiraD: -.4, ombE: .8, oabreE: .05, cotE: 1.7, hy: -.3, hp: -.1 })], [.62, pose({ ...GUARDA, avanca: .55, giro: -.55, qGiro: -.15, lean: .38, coxaE: .65, coxaD: -.45, joelhoE: .7, joelhoD: .25, ombD: .9, oabreD: -.55, cotD: .15, ogiraD: .2, ombE: .9, oabreE: .3, cotE: 1.6, hy: .3, hp: -.15 })], [.8, pose({ ...GUARDA, avanca: .6, giro: .5, qGiro: .1, lean: .38, coxaE: .65, coxaD: -.45, joelhoE: .7, joelhoD: .25, ombE: .95, oabreE: -.55, cotE: .15, ogiraE: -.2, ombD: .95, oabreD: .35, cotD: 1.45, hy: -.3, hp: -.15 })], [1.25, pose({ ...GUARDA, avanca: .6, giro: .3, lean: .32, coxaE: .65, coxaD: -.45, joelhoE: .75, joelhoD: .3, ombE: .8, oabreE: -.3, cotE: .4, ombD: .85, oabreD: .3, cotD: 1.5, hp: -.15 })], [2.0, GUARDA]], t) },
  arremesso: { per: 3.2, mao: [[0, 'mao']], ev: [[.86, () => joga(1)], [2.05, () => volta(1)]], f: t => chaves([[0, GUARDA], [.55, pose({ ...GUARDA, giro: .7, qGiro: .25, lean: -.08, coxaE: .35, coxaD: -.2, joelhoE: .3, joelhoD: .55, ombD: 2.5, oabreD: .45, cotD: 1.8, ogiraD: -.3, ombE: 1.2, oabreE: .35, cotE: .6, hy: -.55, hp: -.1 })], [.85, pose({ ...GUARDA, avanca: .35, giro: -.65, qGiro: -.2, lean: .45, coxaE: .6, coxaD: -.5, joelhoE: .6, joelhoD: .2, ombD: .85, oabreD: .05, cotD: .05, punD: .4, ombE: .3, oabreE: .45, cotE: 1.2, hy: .45, hp: -.25 })], [1.4, pose({ ...GUARDA, avanca: .35, giro: -.45, lean: .4, coxaE: .6, coxaD: -.5, joelhoE: .6, joelhoD: .25, ombD: .7, oabreD: .1, cotD: .2, ombE: .4, oabreE: .4, cotE: 1.3, hy: .35, hp: -.25 })], [1.85, pose({ ...GUARDA, avanca: .2, ombD: .9, oabreD: .3, cotD: 1.4, hp: .1, hy: .25 })], [2.15, pose({ ...GUARDA, ombD: .85, cotD: 1.6, hp: .15, hy: .3 })], [2.7, GUARDA]], t) },
  olhar: { per: 2.3, chao: true, f: (t, w, T0) => { const E = passo(w, .42, 0, .8, .1), D = passo(w + PI, .42, 0, .8, .1), l = (T0 % 7) / 7 * 7, o = suave((l - 1.2) / 1.1) - suave((l - 3.9) / 1.2); return pose({ coxaE: E.coxa, joelhoE: E.joelho, coxaD: D.coxa, joelhoD: D.joelho, ombE: -.36 * sin(w), ombD: .36 * sin(w), cotE: .25 + .2 * max(0, -sin(w)), cotD: .25 + .2 * max(0, sin(w)), oabreE: .09, oabreD: .09, lean: .06, giro: .11 * sin(w) + .12 * o, qGiro: -.08 * sin(w), hy: -.08 * sin(w) + .85 * o, hp: .03 - .05 * o }); } },
};
ACOES.andando.per = ACOES.olhar.per = 1.15;
// ---------- entrada na capsula (EP 1): aperta o botao, senta na beirada, gira as pernas para dentro e deita ----------
// fase 0 = em pe, 1 = sentado na beirada, 2 = sentado com as pernas esticadas no banco, 3 = deitado de costas
const BEIRA = pose({ coxaE: 1.42, coxaD: 1.48, joelhoE: 1.38, joelhoD: 1.5, cabreE: .1, cabreD: .1, lean: .12, ombE: -.25, ombD: -.25, oabreE: .42, oabreD: .42, cotE: .35, cotD: .35, hp: .06 });
const LONGO = pose({ coxaE: 1.5, coxaD: 1.5, joelhoE: .08, joelhoD: .05, peE: -1.42, peD: -1.45, cabreE: .06, cabreD: .06, lean: .1, ombE: -.35, ombD: -.35, oabreE: .38, oabreD: .38, cotE: .3, cotD: .3, hp: .1 });
const DEITADO = pose({ qLean: -1.3, coxaE: .27, coxaD: .27, joelhoE: .06, joelhoD: .04, peE: -1.5, peD: -1.52, cabreE: .05, cabreD: .05, ombE: -.02, ombD: -.02, oabreE: .14, oabreD: .14, cotE: .12, cotD: .12, hp: .22 });
let faseCapsula = 0;
ACOES.capsula = { solto: true, f: () => chaves([[0, NEUTRA], [1, BEIRA], [2, LONGO], [3, DEITADO]], faseCapsula) };
ACOES.apertar = { per: 1e9, f: t => chaves([[0, NEUTRA], [.45, pose({ ...NEUTRA, lean: .6, hp: .12, coxaE: .4, coxaD: .3, joelhoE: .6, joelhoD: .55, ombD: .95, oabreD: .12, cotD: .3, punD: -.2, ombE: -.1, oabreE: .2 })], [.7, pose({ ...NEUTRA, lean: .85, hp: .05, coxaE: .55, coxaD: .45, joelhoE: .85, joelhoD: .8, ombD: .7, oabreD: .1, cotD: .05, punD: -.35, ombE: -.1, oabreE: .2 })], [.95, pose({ ...NEUTRA, lean: .85, hp: .05, coxaE: .55, coxaD: .45, joelhoE: .85, joelhoD: .8, ombD: .7, oabreD: .1, cotD: .05, punD: -.35, ombE: -.1, oabreE: .2 })], [1.5, pose({ ...NEUTRA, lean: .05, hp: -.1 })]], t) };

let acao = 'parado', tA = 0, antes = NEUTRA, ultima = NEUTRA, troca = 1;
function poeAcao(n) { if (n === acao) { tA = 0; return; } antes = ultima; troca = 0; acao = n; tA = 0; ultEv = -1; const A = ACOES[n]; if (!A.mao) leva.forEach((L, i) => { if (L.na === 'mao') moverAdaga(i, 'bainha'); }); }
// ---------- aplica a pose nos ossos e assenta o pe mais baixo no chao ----------
const pontoPe = V(), espacoDoModelo = new T.Matrix4(); let ultEv = -1, piscar = 2;
function aplica(p) {
  quadril.rotation.set(p.qLean, p.qGiro, 0); tronco.rotation.set(p.lean, p.giro, p.roll); cabeca.rotation.set(p.hp, p.hy - p.giro * .4, p.hr);
  PE.forEach((L, i) => { const k = i ? 'D' : 'E'; L.coxa.rotation.set(-p['coxa' + k], 0, L.s * p['cabre' + k]); L.joelho.rotation.x = p['joelho' + k]; L.tornozelo.rotation.x = p['coxa' + k] - p['joelho' + k] - p.qLean + p['pe' + k]; });
  BR.forEach((B, i) => { const k = i ? 'D' : 'E'; B.omb.rotation.set(-p['omb' + k], B.s * p['ogira' + k], B.s * p['oabre' + k]); B.cot.rotation.x = -p['cot' + k]; B.pun.rotation.x = p['pun' + k]; });
  // as abas da saia seguem a coxa que vai mais longe
  if (!civilian) {
    const fr = max(p.coxaE, p.coxaD, 0), tr = max(-p.coxaE, -p.coxaD, 0);
    ABAS[0].rotation.x = -fr * .85 - p.qLean; ABAS[2].rotation.x = tr * .8;
    ABAS[1].rotation.z = p.cabreE * .8; ABAS[3].rotation.z = -p.cabreD * .8;
  }
  cena.updateWorldMatrix(true, false);
  espacoDoModelo.copy(cena.matrixWorld).invert();
  raiz.position.set(0, 0, p.avanca); raiz.updateMatrixWorld(true);
  let baixo = Infinity;
  for (const L of PE) for (const s of L.sola) {
    pontoPe.copy(s).applyMatrix4(L.tornozelo.matrixWorld).applyMatrix4(espacoDoModelo);
    baixo = min(baixo, pontoPe.y);
  }
  raiz.position.y = (soltoAgora ? raizBase : -baixo) + p.lift; raiz.updateMatrixWorld(true);
}
let soltoAgora = false, raizBase = 0;


function update(dt, nextAction) {
  if (nextAction !== acao) poeAcao(nextAction);
  if (dt <= 0) return;
  tA += dt;
  troca = min(1, troca + dt / .2);
  const A = ACOES[acao], per = A.per || 1e9, loc = tA % per, w = 2 * PI * (tA / per);
  // eventos da acao (pegar, guardar, jogar a adaga)
  const evs = [...(A.mao || []).map(([t, onde]) => [t, () => leva.forEach((L, i) => L.na !== 'voando' && moverAdaga(i, onde))]), ...(A.ev || [])];
  for (const [t, fn] of evs) { const passou = ultEv < 0 ? loc >= t && t === 0 : (ultEv <= loc ? ultEv < t && t <= loc : ultEv < t || t <= loc); if (passou || (ultEv < 0 && t === 0)) fn(); } ultEv = loc;
  let p = A.f(loc, w, tA); if (A.lift) p = { ...p, lift: A.lift(loc) };
  if (A.voo) p = { ...p, lift: A.voo * suave((abs(sin(w)) - .55) / .4) };
  const pf = troca < 1 ? lerp(antes, p, suave(troca)) : p; ultima = pf;
  soltoAgora = !!A.solto;
  aplica(pf);
  // adagas: indo para a mao/bainha, voando ou surgindo de brasa
  leva.forEach((L, i) => { const a = ADAGA[i]; if (L.k < 1) { L.k = min(1, L.k + dt / .22); const k = suave(L.k); a.position.lerpVectors(L.de, L.para, k); a.quaternion.copy(L.deQ).slerp(L.paraQ, k); }
    if (L.voa) { L.voa.t += dt; a.position.addScaledVector(L.voa.v, dt); a.rotateX(-dt * 26); a.visible = L.voa.t < .55; }
    if (L.surge !== undefined) { L.surge += dt; a.scale.setScalar(max(.001, suave(L.surge / .3))); if (L.surge > .3) L.surge = undefined; } });
  if (equipment!=='twins') {
    const throwingRusty = equipment==='rusty' && acao==='arremesso';
    ADAGA[0].visible=equipment==='rusty' && !throwingRusty;
    ADAGA[1].visible=throwingRusty;
  }
  if (acao === 'arremesso' && loc > 1.72 && loc < 2.05) FAG.forEach((f, i) => { if (f.t > 1) { f.t = 0; f.de.set((Math.random() - .5) * 1.6, Math.random() * 1.4 - .3, (Math.random() - .5) * 1.6); } });
  { const alvo = BR[1].pun.localToWorld(V().copy(POS_MAO)).applyMatrix4(espacoDoModelo); FAG.forEach(f => { if (f.t > 1) { f.m.visible = false; return; } f.t += dt / .33; const k = suave(f.t); f.m.visible = true; f.m.position.copy(alvo).addScaledVector(f.de, 1 - k); f.m.scale.setScalar(.06 * (1 - k * .6)); f.m.material.opacity = .9 * sin(PI * min(1, f.t)); }); }
  // rastro da lamina
  RASTRO.forEach((r, i) => { const a = ADAGA[i], pt = a.localToWorld(V(.05, .85, 0)), pb = a.localToWorld(V(0, .3, 0)), h = r.hist; const vel = h.length ? pt.distanceTo(h[0][0]) / max(dt, 1e-4) : 0; h.unshift([pt, pb]); if (h.length > r.N) h.pop(); r.forca = mix(r.forca, lim((vel - 7) / 10) * (a.visible && leva[i].na !== 'bainha' ? 1 : 0), .35);
    const pos = r.m.geometry.attributes.position, cor = r.m.geometry.attributes.color;
    for (let k = 0; k < r.N; k++) {
      const [x, y] = h[min(k, h.length - 1)], f = (1 - k / r.N) ** 1.5 * r.forca;
      pontoPe.copy(x).applyMatrix4(espacoDoModelo);
      pos.setXYZ(k * 2, pontoPe.x, pontoPe.y, pontoPe.z);
      pontoPe.copy(y).applyMatrix4(espacoDoModelo);
      pos.setXYZ(k * 2 + 1, pontoPe.x, pontoPe.y, pontoPe.z);
      cor.setXYZ(k * 2, f, f * .85, f * .6);
      cor.setXYZ(k * 2 + 1, f * .3, f * .2, f * .1);
    }
    pos.needsUpdate = cor.needsUpdate = true;
  });
  // piscar
  piscar -= dt; const fecha = piscar < .12 ? 1 - abs(piscar - .06) / .06 : 0; OLHOS.forEach(o => o.scale.y = .088 * (1 - .92 * lim(fecha))); if (piscar < 0) piscar = 2.2 + Math.random() * 2.5;
}
aplica(NEUTRA);
raizBase = raiz.position.y;
if (civilian) showEquipment('none');
return {group: raiz, update, showEquipment, setCapsulePhase: v => { faseCapsula = lim(v, 0, 3); }};
}
