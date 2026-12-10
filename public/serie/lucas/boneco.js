// Lucas com a roupa de iniciante do Brasa: mesmo corpo e rosto do assassino, capuz marrom curto, tunica de pano cru, corda na cintura e botas simples. Sempre serio.
// O esqueleto vive em 3D (x = lado, y = altura, z = para onde ele olha) e cada osso e desenhado chapado em 2D;
// assim um unico ciclo de passos serve de frente, de lado e de costas.
// desenhar(ctx, pose, cx, chao, escala) pinta uma pose; as poses vem de movimentos.js.
(() => {
const PI = Math.PI, RAD = PI / 180, { sin, cos, abs, min, max, hypot, sqrt, atan2 } = Math;
const mix = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => max(a, min(b, v));

// medidas em unidades do desenho original, com o chao em y = 0
const COXA = 130, CANELA = 130, BRACO = 108, ANTE = 86, QUADRIL_X = 30, OMBRO_X = 52, TRONCO = 221, OMBRO_Y = 194, TORNOZELO = 34, CABECA = 81, RX = 77.5, RY = 79.5, LAMINA = 96, GRANDE = 1.28, CAPA = 395;
const DIST = 1100, OLHO = 300;                                            // camera: distancia e altura

const COR = {
  rosto: ['#f8cfac', '#eebb94'], rostoSombra: ['#ecb68e', '#dca078'], nariz: '#c27a55', escuro: '#2a1a16', cabelo: ['#33334a', '#191924'], fioSombra: '#0e0d16',
  capa: ['#8d6544', '#5e3f29'], dobraCapa: '#432b1b', capaLuz: '#b48a60', forro: ['#a33247', '#6f1d31'], tunica: ['#a67c50', '#7b5635'], costura: '#5c4229', calca: ['#5d4d40', '#41352c'], pano: ['#d3bd97', '#ab9069'], panoEsc: '#82694a', corda: ['#d2b27a', '#8c6a3c'],
  couro: ['#a0673d', '#784727'], couroEsc: '#55301a', couroLuz: '#c78a58', luva: ['#f4c8a3', '#dfa57d'], luvaDobra: '#b3714f', bota: ['#6f4d34', '#4b3222'], sola: '#2b1c16', ouro: '#e2b457', ouroEsc: '#a87929', aco: ['#f2f6fa', '#a9b6c8'], acoEsc: '#75839a', gema: '#e0394f',
};

// ---------- conta de vetor ----------
const norm = v => { const l = hypot(...v) || 1; return v.map(q => q / l); }, soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const giraX = ([x, y, z], a) => [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)], giraY = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)], giraZ = ([x, y, z], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
// poligono que abraca todos os pontos
function contorno(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const meio = L => { const r = []; for (const p of L) { while (r.length > 1 && (r.at(-1)[0] - r.at(-2)[0]) * (p[1] - r.at(-2)[1]) - (r.at(-1)[1] - r.at(-2)[1]) * (p[0] - r.at(-2)[0]) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...meio(P), ...meio(P.slice().reverse())];
}

// ---------- pecas ----------
const cacheS = {}, sombreia = c => cacheS[c] ??= '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(c.slice(i, i + 2), 16) * [.74, .72, .78][k]).toString(16).padStart(2, '0')).join(''), tom = (c, es) => es ? sombreia(c) : c;
const tinta = (g, par, w, luz, es) => { const d = g.createLinearGradient(-w * luz, 0, w * luz, 0); d.addColorStop(0, tom(par[0], es)); d.addColorStop(1, tom(par[1], es)); return d; };
// entra no sistema do osso: origem em a, eixo y apontando para b
function noOsso(g, a, b, fn) { const t = atan2(b.y - a.y, b.x - a.x) - PI / 2; g.save(); g.translate(a.x, a.y); g.rotate(t); fn(hypot(b.x - a.x, b.y - a.y), cos(t) >= 0 ? 1 : -1); g.restore(); }
const risca = (g, cor, w, P, a = 1) => { g.strokeStyle = cor; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); g.globalAlpha = 1; };
const forma = (g, cor, P) => { g.fillStyle = cor; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };

// manga e calca: os dois ossos viram uma peca so, com a mesma tinta, para a junta dobrar sem emenda
function tubo(g, P, R, par, es) {
  const a = P[0], c = P[2], b = P[1], dx = c.x - a.x, dy = c.y - a.y, l = hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx < -.02 || (abs(nx) <= .02 && ny < 0)) { nx = -nx; ny = -ny; }
  const fora = (b.x - a.x) * nx + (b.y - a.y) * ny, w = R[1] * a.k, m0 = min(0, fora) - w, m1 = max(0, fora) + w, d = g.createLinearGradient(a.x + nx * m0, a.y + ny * m0, a.x + nx * m1, a.y + ny * m1); d.addColorStop(0, tom(par[0], es)); d.addColorStop(1, tom(par[1], es)); g.fillStyle = d;
  const p = new Path2D(); for (const i of [0, 1]) { const q = P[i], s = P[i + 1], t = atan2(s.y - q.y, s.x - q.x), r0 = R[i] * q.k, r1 = R[i + 1] * s.k; p.moveTo(q.x + cos(t + PI / 2) * r0, q.y + sin(t + PI / 2) * r0); p.arc(q.x, q.y, r0, t + PI / 2, t + PI * 1.5); p.arc(s.x, s.y, r1, t - PI / 2, t + PI / 2); p.closePath(); } g.strokeStyle = tom(COR.costura, es); g.lineWidth = 2.6 * a.k; g.globalAlpha = .7; g.stroke(p); g.globalAlpha = 1; g.fill(p);
}

function mao(g, p, dir, tipo, espelho, esc, abre = 0, curto = 1) {
  g.save(); g.translate(p.x, p.y); g.rotate(dir - PI / 2); g.scale(p.k * espelho * 1.04, p.k * lim(curto, .62, 1) * 1.04);
  const luz = cos(dir - PI / 2) * espelho >= 0 ? 1 : -1, pele = tinta(g, COR.luva, 15, luz, esc), dobra = g => { g.strokeStyle = COR.luvaDobra; g.lineWidth = 1.1; g.lineCap = 'round'; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1; };
  const dedo = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = pele; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  g.fillStyle = pele;
  if (tipo === 'aponta' && curto < .62) {                                  // apontando para a camera: punho de frente e a ponta do dedo
    g.restore(); g.save(); g.translate(p.x, p.y); g.scale(p.k * 1.15, p.k * 1.15); g.fillStyle = COR.luva[0]; g.beginPath(); g.ellipse(0, 3, 17, 16, 0, 0, 7); g.fill(); g.strokeStyle = COR.luvaDobra; g.lineWidth = 1.2; g.globalAlpha = .7; g.stroke(); g.beginPath(); for (const y of [2, 8, 14]) { g.moveTo(2, y); g.lineTo(12, y - 1); } g.stroke(); g.globalAlpha = 1; dedo(-12, 8, 1, 5, 8); g.beginPath(); g.arc(-3, -6, 8.4, 0, 7); g.fillStyle = COR.couroLuz; g.fill(); g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1;
  } else if (tipo === 'solta') {                                                  // dedos juntos e polegar, como no desenho parado
    g.beginPath(); g.moveTo(-10, -3); g.bezierCurveTo(-14, 4, -19, 11, -20.500, 19); g.bezierCurveTo(-20.500, 23, -16, 24, -14, 20.500); g.lineTo(-11, 16); g.bezierCurveTo(-12, 24, -11.500, 32, -10.500, 39); g.bezierCurveTo(-9.500, 43, -5.500, 43, -4.600, 40.500); g.bezierCurveTo(-3, 45.500, 1.500, 45, 2, 41.500); g.bezierCurveTo(4, 45, 8, 43.500, 7.800, 39.500); g.bezierCurveTo(11, 41, 13, 38, 12.600, 34.500); g.lineTo(13, 15); g.bezierCurveTo(13, 8, 11.500, 2, 10, -3); g.closePath(); g.fill();
    g.beginPath(); for (const [x, y] of [[-4.800, 39], [1.800, 40], [7.600, 38]]) { g.moveTo(x, y); g.lineTo(x + .200, y - 12); } dobra(g);
  } else if (tipo === 'aberta') {                                          // dedos espalhados
    for (const [a, l, x] of [[-.320, 26, -7.500], [-.100, 29, -2.500], [.110, 28, 3], [.330, 23, 8]]) dedo(x, 16, x + sin(a * (1 + abre)) * l, 16 + cos(a) * l, 7.600); dedo(-8, 9, -22, 19, 7.800);
    g.beginPath(); g.moveTo(-9.500, -3); g.bezierCurveTo(-15, 6, -14, 18, -11, 22); g.quadraticCurveTo(0, 27, 11.500, 21); g.bezierCurveTo(14, 12, 12, 4, 9.500, -3); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-6, 12); g.quadraticCurveTo(0, 17, 7, 13); dobra(g);
  } else {                                                                 // punho, com ou sem o indicador esticado
    if (tipo === 'aponta') { dedo(-6, 17, -7, 43, 8.200); }
    g.beginPath(); g.moveTo(-9.500, -3); g.bezierCurveTo(-15, 3, -15.500, 14, -12.500, 22); g.bezierCurveTo(-9, 29, 8, 29.500, 12.500, 22); g.bezierCurveTo(15.500, 14, 13, 4, 9.500, -3); g.closePath(); g.fill();
    g.beginPath(); for (const x of tipo === 'aponta' ? [-1, 5] : [-5.500, .500, 6.500]) { g.moveTo(x, 26); g.lineTo(x, 18); } g.moveTo(-12.500, 8); g.quadraticCurveTo(-4, 8, 1, 14.500); g.quadraticCurveTo(0, 18, -5, 16.500); dobra(g);
  }
  g.restore();
}
function bota(g, p, yaw, inclina, es) {                                    // p = tornozelo; inclina > 0 = ponta para cima
  const s = sin(yaw), c = cos(yaw), lado = s < 0 ? -1 : 1, perfil = abs(s), k = p.k, sola = sin(inclina) * c;      // sola > 0: a camera ve a sola
  g.save(); g.translate(p.x, p.y); g.scale(k, k); g.rotate(-inclina * s); const tras = mix(23, 20, perfil), frente = mix(23, 47, perfil), alt = 34 * mix(1, 1 - .25 * abs(sin(inclina)), 1 - perfil), y0 = -8, yb = alt - 7; g.scale(lado, 1);
  if (sola > .34) { const h = 20 + 22 * sola, y = 6, e = (cor, rx, ry, yy) => { g.fillStyle = tom(cor, es); g.beginPath(); g.ellipse(0, yy, rx, ry, 0, 0, 7); g.fill(); }; e(COR.bota[1], 22.5, h * .78, y + h * .34); e('#3d2a21', 19, h * .67, y + h * .42); g.strokeStyle = tom('#5c4335', es); g.lineWidth = 2; g.beginPath(); for (const q of [.1, .35, .6]) { g.moveTo(-11, y + h * q); g.lineTo(11, y + h * q); } g.stroke(); g.restore(); return; }
  g.beginPath(); g.moveTo(-17, y0); g.bezierCurveTo(-tras + 1, y0 + 8, -tras, y0 + 18, -tras, yb + .5); g.lineTo(frente, yb + .5); g.bezierCurveTo(frente + 1, y0 + 19, mix(frente - 1, frente - 14, perfil), mix(y0 + 10, y0 + 16, perfil), 17, y0); g.closePath(); g.fillStyle = tinta(g, COR.bota, 26, lado, es); g.fill();
  if (perfil > .5 || c > 0) { const x = mix(0, 27, perfil); g.strokeStyle = tom(COR.couroEsc, es); g.lineWidth = 1.8; g.beginPath(); if (perfil > .5) { g.moveTo(x - 1, yb); g.quadraticCurveTo(x - 6, yb - 8, x + 1, yb - 15); } else { g.moveTo(-17, yb); g.quadraticCurveTo(0, yb - 15, 17, yb); } g.stroke(); }      // biqueira
  g.beginPath(); g.moveTo(-tras - .5, yb); g.lineTo(frente + .5, yb); g.lineTo(frente + .5, yb + 4); g.quadraticCurveTo(frente, yb + 7, frente - 3, yb + 7); g.lineTo(-tras + 3, yb + 7); g.quadraticCurveTo(-tras - .5, yb + 7, -tras - .5, yb + 4); g.closePath(); g.fillStyle = tom(COR.sola, es); g.fill(); g.restore();
}

// ---------- adaga: eixo y do cabo para a ponta, mao em y = 0 ----------
function cabo(g, es) {
  g.fillStyle = tom('#7c2236', es); g.fillRect(-3.8, -14, 7.6, 27); g.strokeStyle = tom('#4d1220', es); g.lineWidth = 1.5; g.beginPath(); for (let y = -11; y < 11; y += 5) { g.moveTo(-3.8, y + 3); g.lineTo(3.8, y); } g.stroke();
  g.fillStyle = tom(COR.ouro, es); g.beginPath(); g.arc(0, -17, 5.6, 0, 7); g.fill(); g.fillStyle = tom(COR.gema, es); g.beginPath(); g.arc(0, -17, 2.8, 0, 7); g.fill();
  g.fillStyle = tom(COR.ouro, es); g.beginPath(); g.moveTo(-16, 20); g.quadraticCurveTo(-14, 10, 0, 10.5); g.quadraticCurveTo(14, 10, 16, 20); g.quadraticCurveTo(9, 16.5, 0, 18.5); g.quadraticCurveTo(-9, 16.5, -16, 20); g.fill(); g.strokeStyle = tom(COR.ouroEsc, es); g.lineWidth = 1; g.stroke(); g.fillStyle = tom(COR.gema, es); g.beginPath(); g.arc(0, 14.6, 2.4, 0, 7); g.fill();
}
function adaga(g, c, t, es) {
  const l = hypot(t.x - c.x, t.y - c.y), k = c.k; g.save(); g.translate(c.x, c.y); g.rotate(atan2(t.y - c.y, t.x - c.x) - PI / 2); g.scale(k * GRANDE, k * GRANDE * lim(l / (LAMINA * GRANDE * k), .16, 1.15));
  const lado = (s, cor) => { g.fillStyle = tom(cor, es); g.beginPath(); g.moveTo(0, 16); g.lineTo(s * 6, 17); g.bezierCurveTo(s * 6, 34, s * 11.5, 44, s * 9, 60); g.bezierCurveTo(s * 8, 74, s * 4, 86, 0, LAMINA); g.closePath(); g.fill(); }; lado(-1, COR.aco[0]); lado(1, COR.aco[1]);
  g.strokeStyle = tom(COR.acoEsc, es); g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 22); g.lineTo(0, 66); g.stroke(); g.lineWidth = .9; g.globalAlpha = .8; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 6, 17); g.bezierCurveTo(s * 6, 34, s * 11.5, 44, s * 9, 60); g.bezierCurveTo(s * 8, 74, s * 4, 86, 0, LAMINA); } g.stroke(); g.globalAlpha = 1; cabo(g, es); g.restore();
}
function bainha(g, a, b, cheia, es) {
  const k = a.k, l = hypot(b.x - a.x, b.y - a.y); g.save(); g.translate(a.x, a.y); g.rotate(atan2(b.y - a.y, b.x - a.x) - PI / 2); g.scale(k * 1.12, k * 1.12 * lim(l / (92 * k), .3, 1.1));
  g.beginPath(); g.moveTo(-8.5, 0); g.lineTo(8.5, 0); g.bezierCurveTo(12, 30, 10, 62, 0, 90); g.bezierCurveTo(-10, 62, -12, 30, -8.5, 0); g.fillStyle = tinta(g, COR.couro, 10, 1, es); g.fill(); g.strokeStyle = tom(COR.couroEsc, es); g.lineWidth = 1.3; g.stroke(); g.beginPath(); g.moveTo(0, 16); g.lineTo(0, 66); g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
  g.fillStyle = tom(COR.ouro, es); g.fillRect(-10, -2, 20, 9); g.beginPath(); g.moveTo(-7.2, 71); g.lineTo(7.2, 71); g.quadraticCurveTo(4, 84, 0, 95); g.quadraticCurveTo(-4, 84, -7.2, 71); g.fill(); g.fillStyle = tom(COR.ouroEsc, es); g.fillRect(-10, 4.5, 20, 1.8); if (cheia) { g.translate(0, -20); cabo(g, es); } g.restore();
}
function pocao(g, x, y, k, brilho = 0) {                                    // x, y = fundo do frasco
  g.save(); g.translate(x, y); g.scale(k, k); if (brilho > 0) { const d = g.createRadialGradient(0, -20, 4, 0, -20, 62); d.addColorStop(0, 'rgba(255,214,120,.75)'); d.addColorStop(1, 'rgba(255,214,120,0)'); g.globalAlpha = brilho; g.fillStyle = d; g.fillRect(-64, -84, 128, 128); g.globalAlpha = 1; }
  g.fillStyle = '#9c6a3e'; g.fillRect(-5.5, -52, 11, 10); g.fillStyle = '#d7ecf2'; g.fillRect(-6.5, -44, 13, 12); g.beginPath(); g.arc(0, -19, 19, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(0, -19, 16, 0, 7); g.clip(); g.fillStyle = '#d92f4b'; g.fillRect(-20, -23, 40, 30); g.fillStyle = '#f2657a'; g.fillRect(-20, -25, 40, 4); g.fillStyle = '#ff9fab'; for (const [a, b, r] of [[-5, -12, 2.2], [4, -8, 1.6], [6, -16, 1.8]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.restore(); g.fillStyle = COR.ouro; g.fillRect(-8, -38, 16, 4.5); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, -19, 13, PI * 1.02, PI * 1.35); g.stroke(); g.restore();
}

// ---------- cabeca: rosto, franja e capuz presos numa esfera, para poder virar ----------
const raio = y => RX * sqrt(max(.02, 1 - (y / RY) ** 2));
const LINHA = [[-69, 18], [-61, -18], [-54, -9], [-47, -36], [-41, -27], [-32, -46], [-24, -54], [-15, -46], [0, -32], [3, -41], [19, -27], [22, -37], [38, -20], [41, -32], [55, -6], [58, -22], [69, 18]];
const linhaCabelo = a => { if (a <= -69 || a >= 69) return 18; for (let i = 1; i < LINHA.length; i++) if (a <= LINHA[i][0]) return mix(LINHA[i - 1][1], LINHA[i][1], (a - LINHA[i - 1][0]) / (LINHA[i][0] - LINHA[i - 1][0])); };
// contorno da abertura do capuz visto de um angulo; o que passa para tras encosta na borda da cabeca
function abertura(hy, larg, topo, base, R, limbo) {
  const P = []; for (let i = 0; i < 72; i++) { const f = i / 72 * PI * 2, s = sin(f), y = s > 0 ? mix(8, topo, s) - 6 * s ** 8 : mix(8, base, -s), a = larg * RAD * Math.sign(cos(f)) * abs(cos(f)) ** .86 + hy, r = raio(lim(y, -76, 76)), z = cos(a); if (z > 0) { const q = mix(limbo, R, lim(z * 5, 0, 1)); P.push([r * sin(a) * q, y * mix(1, q, .6)]); } else P.push([r * (sin(hy) < 0 ? -1 : 1) * limbo, y * limbo]); } return cos(hy) > -.25 ? P : null;
}
function capuz(g, hy, balanco) {                                           // volume do capuz, com a ponta caindo para tras
  const S = sin(hy), C = cos(hy), pr = (x, y, z) => [x * C + z * S, y], P = [], X = -25 * S; for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; P.push([X + 89 * cos(a), -11 + 92 * sin(a)]); }
  P.push(pr(0, -66 + balanco * .9, -134), pr(-58, 88, -6), pr(58, 88, -6), pr(0, 92, -46)); const H = contorno(P), d = g.createLinearGradient(-80, -100, 80, 80); d.addColorStop(0, COR.capa[0]); d.addColorStop(1, COR.capa[1]); g.beginPath(); H.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = d; g.lineWidth = 8; g.stroke(); g.fill();
  g.save(); g.clip(); const fio = (L, cor, w, al) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], z = min(a[2] * C - a[0] * S, b[2] * C - b[0] * S) + 22; if (z <= 0) continue; g.globalAlpha = al * lim(z / 26, 0, 1); g.beginPath(); g.moveTo(...pr(...a)); g.lineTo(...pr(...b)); g.stroke(); } g.globalAlpha = 1; };
  const arco = (lon, y0, y1, curva) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, y = mix(y0, y1, u), r = 91 * sqrt(max(.05, 1 - ((y + 11) / 96) ** 2)), a = (lon + curva * sin(u * PI)) * RAD; return [r * sin(a), y, r * cos(a) - 25]; });
  fio(arco(180, -100, 84, 0), COR.dobraCapa, 2.6, .9); for (const s of [-1, 1]) { fio(arco(s * 150, -62, 70, s * 8), COR.dobraCapa, 2, .65); fio(arco(s * 118, -34, 76, s * -10), COR.dobraCapa, 2.2, .7); fio(arco(s * 90, 8, 80, s * 8), COR.dobraCapa, 2, .6); fio(arco(s * 134, -70, 40, s * 6), COR.capaLuz, 2.4, .45); } g.restore();
  g.strokeStyle = COR.capaLuz; g.lineWidth = 3.4; g.lineCap = 'round'; g.globalAlpha = .6; g.beginPath(); g.ellipse(X, -11, 82, 85, 0, PI * 1.1, PI * 1.4); g.stroke(); g.globalAlpha = 1;
}
function cabeca(g, p, o, soFundo) {
  if (o.boca === 'sorriso' || o.boca === 'feliz') o = { ...o, boca: 'reta' }; o = { ...o, sobrInc: max(.6, o.sobrInc || 0) };
  const { giro, tilt = 0, nod = 0, olho = 1, olharX = 0, olharY = 0, boca = 'sorriso', abertura: abertura2 = 0, sobrE = 0, sobrD = 0, sobrInc = 0, balanco = 0 } = o, hy = giro - 3 * RAD, graus = hy / RAD;
  g.save(); g.translate(p.x, p.y); g.rotate(tilt); g.scale(p.k, p.k); if (soFundo) { capuz(g, hy, balanco); g.restore(); return; }
  const lon = (a, y) => [raio(y) * sin(a * RAD + hy), cos(a * RAD + hy)], traco = P => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }, nd = nod * .5, aba = abertura(hy, 76, -63 + nd, 78, 1.07, .97), dentro = abertura(hy, 67, -51 + nd, 75, 1.01, 1);
  if (!aba || !dentro) { g.restore(); return; }
  g.lineJoin = 'round'; traco(aba); g.fillStyle = '#a27a53'; g.fill(); g.strokeStyle = COR.dobraCapa; g.lineWidth = 1.6; g.globalAlpha = .7; g.stroke(); g.globalAlpha = 1;
  const borda = abertura(hy, 70, -55 + nd, 76.5, 1.04, .98); traco(borda); g.strokeStyle = COR.dobraCapa; g.lineWidth = 1.6; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]); g.save(); traco(dentro); g.clip();
  // pele com a sombra em angulo
  g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, 7); g.clip(); let d = g.createLinearGradient(-60, -60, 60, 60); d.addColorStop(0, COR.rosto[0]); d.addColorStop(1, COR.rosto[1]); g.fillStyle = d; g.fillRect(-90, -90, 180, 180);
  const sx = lim(sin(hy) * 22, -22, 16); d = g.createLinearGradient(-30, -40, 70, 60); d.addColorStop(0, COR.rostoSombra[0]); d.addColorStop(1, COR.rostoSombra[1]); g.fillStyle = d; g.beginPath(); if (cos(hy) > -.2) { g.moveTo(16 + sx, -60); g.lineTo(-2.500 + sx, -4); g.lineTo(40.500 + sx * .6, 36.600); } else { g.moveTo(52, -60); g.quadraticCurveTo(58, 10, 40, 36); } g.quadraticCurveTo(16, 64, -16, 64); g.quadraticCurveTo(-40, 64, -68, 46); g.lineTo(-70, 90); g.lineTo(90, 90); g.lineTo(90, -60); g.fill(); g.restore();
  // rosto
  const fy = nod * 1, marca = (a, y) => { const [x, f] = lon(a, y + fy); return { x, y: y + fy, f }; }, escuro = COR.escuro; g.lineCap = g.lineJoin = 'round';
  if (cos(hy) > -.25) {
    for (const s of [-1, 1]) { const e = marca(s * 10.600 + olharX * 2.5, -1 + olharY); if (e.f > .12) { const w = 5 * (.45 + .55 * e.f) / .98; g.fillStyle = escuro; if (olho < .2) { g.strokeStyle = escuro; g.lineWidth = 3; g.beginPath(); g.moveTo(e.x - w * 1.25, e.y + 1); g.quadraticCurveTo(e.x, e.y + 5, e.x + w * 1.25, e.y + 1); g.stroke(); } else { g.beginPath(); g.ellipse(e.x, e.y, w, 7.600 * olho, 0, 0, 7); g.fill(); } }
      const sb = s < 0 ? sobrE : sobrD, P = [5, 11, 16.300].map((a, i) => marca(s * a, [-19.500 + sobrInc * 3, -22.500, -17.500 - sobrInc * 3][i] - sb * 6)); if (P[1].f > .1) { g.strokeStyle = COR.cabelo[1]; g.lineWidth = 4.800; g.beginPath(); g.moveTo(P[0].x, P[0].y); g.quadraticCurveTo(P[1].x, P[1].y, P[2].x, P[2].y); g.stroke(); } }
    const n = marca(0, 12), q = hy > .12 ? 1 : -1; if (n.f > .05) { const nx = n.x * 1.04 + 1; g.strokeStyle = COR.nariz; g.lineWidth = 3.400; g.beginPath(); g.moveTo(nx - q * 1.5, n.y - 5); g.quadraticCurveTo(nx + q * 4.500, n.y + 1, nx - q * 1, n.y + 4.800); g.stroke(); }
    const b = marca(0, 31), f = max(.35, b.f); if (b.f > .05) {
      if (boca === 'fala' || boca === 'bocejo') { const h = boca === 'bocejo' ? 4 + 14 * abertura2 : 2.4 + 7.5 * abertura2, w = (boca === 'bocejo' ? 9.500 : 8.500 - abertura2 * 1.5) * f; g.save(); g.beginPath(); g.ellipse(b.x, b.y + h * .3, w, h, 0, 0, 7); g.fillStyle = '#4a1518'; g.fill(); g.clip(); g.fillStyle = '#d9606a'; g.beginPath(); g.ellipse(b.x, b.y + h * 1.25, w * .9, h * .6, 0, 0, 7); g.fill(); g.restore(); }
      else if (boca === 'feliz') { g.beginPath(); g.moveTo(b.x - 13 * f, b.y - 3); g.quadraticCurveTo(b.x, b.y - 1, b.x + 13 * f, b.y - 3); g.quadraticCurveTo(b.x + 10 * f, b.y + 14, b.x, b.y + 14); g.quadraticCurveTo(b.x - 10 * f, b.y + 14, b.x - 13 * f, b.y - 3); g.fillStyle = '#4a1518'; g.fill(); g.save(); g.clip(); g.fillStyle = '#fff8ec'; g.fillRect(b.x - 14, b.y - 4, 28, 5); g.fillStyle = '#d9606a'; g.beginPath(); g.ellipse(b.x, b.y + 14, 8 * f, 5, 0, 0, 7); g.fill(); g.restore(); }
      else { const c = boca === 'reta' ? 0 : boca === 'seria' ? -3 : 6; g.strokeStyle = escuro; g.lineWidth = 4.600; g.beginPath(); g.moveTo(b.x - 9 * f, b.y - c * .25); g.quadraticCurveTo(b.x, b.y + c, b.x + 9 * f, b.y - c * .25); g.stroke(); }
    }
  }
  // franja lisa por baixo do capuz
  const corC = g.createLinearGradient(-60, -100, 70, 0); corC.addColorStop(0, COR.cabelo[0]); corC.addColorStop(1, COR.cabelo[1]); g.fillStyle = corC; g.beginPath(); g.moveTo(-110, -110); for (let i = -90; i <= 90; i++) { const a = i - graus, y = linhaCabelo(((a + 180) % 360 + 360) % 360 - 180) + balanco * .4; g.lineTo((raio(y) + 1) * sin(i * RAD) * (abs(i) === 90 ? 1.3 : 1), y); } g.lineTo(110, -110); g.closePath(); g.fill();
  // sombra do capuz caindo no rosto
  let s = g.createLinearGradient(0, -56, 0, 6); s.addColorStop(0, 'rgba(26,14,40,.5)'); s.addColorStop(1, 'rgba(26,14,40,0)'); g.fillStyle = s; g.fillRect(-100, -100, 200, 106); traco(dentro); g.strokeStyle = 'rgba(58,20,40,.11)'; for (const w of [24, 17, 10, 5]) { g.lineWidth = w; g.stroke(); } g.restore(); g.restore();
}

// ---------- esqueleto: pontos 3D da pose levados para a tela ----------
// pose: { yaw, hipX, hipY, lean, roll, twist, pernas: [{x, z, y, pitch}] x2, bracos: [{u, f, mao, adaga, lam, item}] x2, cabeca: {...}, capaV/A/L/S/C }
// indice 0 = lado esquerdo da tela quando ele esta de frente
function montar(P, cx, chao, esc) {
  const { yaw } = P, tela = v => { const [x, y, z] = giraY(v, yaw), k = DIST / (DIST - z); return { x: cx + x * k * esc, y: chao - (OLHO + (y - OLHO) * k) * esc, k: k * esc, d: z }; };
  const raiz = [P.hipX || 0, P.hipY + 7, P.hipZ || 0], tronco = v => soma(raiz, giraZ(giraX(v, P.lean), P.roll)), centro = tela(tronco([0, OMBRO_Y - 60, 0])).d;
  const bracos = [0, 1].map(i => {
    const s = i ? 1 : -1, b = P.bracos[i], O0 = giraY([s * OMBRO_X, 0, 0], P.twist || 0), Ol = [O0[0], OMBRO_Y + (b.sobe || 0), O0[2]], vira = v => giraY([v[0] * s, v[1], v[2]], (P.twist || 0) * .6), u = vira(norm(b.u)), f = vira(norm(b.f)), El = soma(Ol, u, BRACO), Pl = soma(El, f, ANTE), Ml = soma(Pl, f, 30), Cl = soma(Pl, f, 15), [o, e, p, m, c, t, meio, pol] = [Ol, El, Pl, Ml, Cl, soma(Cl, vira(norm(b.lam || [0, -1, 0])), LAMINA * GRANDE), soma(Cl, vira(norm(b.lam || [0, -1, 0])), 34), soma(Pl, vira(b.polegar || [.25, 0, 1]), 20)].map(v => tela(tronco(v)));
    const cruz = (m.x - p.x) * (pol.y - p.y) - (m.y - p.y) * (pol.x - p.x), curto = hypot(m.x - p.x, m.y - p.y) / (30 * p.k); return { i, o, e, p, m, c, t, meio, b, curto, espelho: cruz > 0 ? 1 : -1, d: e.d * .4 + p.d * .6 - centro, longe: o.d < centro - 12 };
  });
  return { tela, raiz, tronco, bracos };
}
const pontas = (P, cx, chao, esc) => montar(P, cx, chao, esc).bracos.map(q => q.b.adaga ? [q.meio, q.t] : null);

// ---------- corpo inteiro ----------
function desenhar(g, P, cx, chao, esc) {
  const { yaw } = P, S = sin(yaw), C = cos(yaw), perfil = abs(S), E = montar(P, cx, chao, esc), { tela, raiz, tronco } = E, quadril = tela(raiz), topo = tela(tronco([0, TRONCO, 0])), deCostas = C < 0;
  // sombra
  g.save(); g.fillStyle = 'rgba(40,32,52,.28)'; g.beginPath(); { const p = tela([raiz[0], 0, raiz[2]]), alto = lim((P.ar || 0) / 260, 0, .5); g.ellipse(p.x, p.y, (92 + 16 * perfil) * esc * (1 - alto), 18 * esc * (1 - alto), 0, 0, 7); } g.fill(); g.restore();
  const item = () => { if (P.itemA > .01) { const p = tela([P.itemX || 0, 0, P.itemZ]); g.save(); g.globalAlpha = P.itemA; g.fillStyle = 'rgba(40,32,52,.28)'; g.beginPath(); g.ellipse(p.x, p.y, 30 * esc, 7 * esc, 0, 0, 7); g.fill(); g.restore(); if (P.itemA > .5) pocao(g, p.x, p.y + 2 * esc, p.k * 1.35 * mix(.6, 1, P.itemA), (P.itemB || 0) * P.itemA); } };
  if (deCostas) item();

  // pernas: joelho por dois ossos
  const pernas = [0, 1].map(i => {
    const s = i ? 1 : -1, q = P.pernas[i], H = [raiz[0] + s * QUADRIL_X, P.hipY, raiz[2]], A = [raiz[0] * .35 + s * (QUADRIL_X + (q.x || 0)), q.y, q.z + (P.hipZ || 0)]; let dz = A[2] - H[2], dy = A[1] - H[1], D = hypot(dz, dy); const m = COXA + CANELA - .4; if (D > m) { dz *= m / D; dy *= m / D; D = m; A[2] = H[2] + dz; A[1] = H[1] + dy; }
    const a = atan2(dz, -dy), b = Math.acos(lim(D / 2 / COXA, -1, 1)), J = [mix(H[0], A[0], .5) + s * (q.abre || 0), H[1] - COXA * cos(a + b), H[2] + COXA * sin(a + b)]; return { i, h: tela(H), j: tela(J), a: tela(A), pitch: q.pitch || 0, d: tela(J).d + tela(A).d + tela(H).d * 1.5 };
  }).sort((a, b) => a.d - b.d);
  const cin = (x, y) => { const k = quadril.k, r = -P.roll * C; return [quadril.x + (x * cos(r) - y * sin(r)) * k, quadril.y + (x * sin(r) + y * cos(r)) * k]; };
  const desenhaPerna = (q, longe) => {
    const es = longe && perfil > .3, canelaAtras = q.a.d < q.j.d - 25, canela = () => {
      bota(g, q.a, yaw, q.pitch, es);
      noOsso(g, q.j, q.a, (l, luz) => {                                    // cano da bota, com a dobra e duas fivelas
        const k = q.a.k, L0 = l * .4, r0 = 19.5 * k, r1 = 17 * k; g.beginPath(); g.moveTo(-r0, L0); g.lineTo(r0, L0); g.lineTo(r1, l); g.arc(0, l, r1, 0, PI); g.closePath(); g.fillStyle = tinta(g, COR.bota, 19 * k, luz, es); g.fill(); if (l < 45 * k) return;
        g.lineCap = 'butt'; for (const [v, w] of [[.62, .70], [.78, .70], [.86, .78]]) risca(g, tom(COR.couroEsc, es), 2.2 * k, [[-18.4 * k, l * v], [18.4 * k, l * w]], .7);
        const c = 23 * k; g.beginPath(); g.moveTo(-c, L0 - 7 * k); g.quadraticCurveTo(0, L0 - 2 * k, c, L0 - 7 * k); g.lineTo(c - 2 * k, L0 + 13 * k); g.lineTo(0, L0 + 20 * k); g.lineTo(-c + 2 * k, L0 + 13 * k); g.closePath(); g.fillStyle = tinta(g, [COR.couroLuz, COR.couro[1]].map((x, i) => i ? '#6d4a30' : '#8b6244'), c, luz, es); g.fill(); g.strokeStyle = tom(COR.couroEsc, es); g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(-c + 2 * k, L0 + 13 * k); g.lineTo(0, L0 + 20 * k); g.lineTo(c - 2 * k, L0 + 13 * k); g.stroke();
      });
    }, coxa = () => {
      // aba da tunica, da cintura ate o meio da coxa
      const k = quadril.k, kj = q.j.k, lado = (q.i ? 1 : -1) * (C < 0 ? -1 : 1), hw = mix(53, 40, perfil), v = lim((perfil - .15) / .7, 0, 1), vv = v * v * (3 - 2 * v), xd = mix(0, -lado * hw, vv), dx = q.j.x - q.h.x, dy = q.j.y - q.h.y, l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, L = l * .56 + (l < 90 * k ? (90 * k - l) * .3 : 0), rb = mix(29, 33, perfil) * kj;
      const barra = (m, sobe) => { const c = L - sobe + m * lado * -7 * (1 - perfil) * k; return [q.h.x + ux * c - uy * rb * m, q.h.y + uy * c + ux * rb * m]; }, casco = contorno([cin(lado * (hw - 1), -1), cin(xd * .97, -1), cin(lado * hw * 1.02, 16), cin(xd, 16), barra(-1, 0), barra(1, 0)]);
      g.beginPath(); casco.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); const [x0, y0] = cin(-52, 0), [x1, y1] = cin(52, 90), d = g.createLinearGradient(x0, y0, x1, y1); COR.tunica.forEach((c, i) => d.addColorStop(i, tom(c, es))); g.fillStyle = d; g.fill(); g.lineJoin = 'round'; g.strokeStyle = COR.costura; g.globalAlpha = .7; g.lineWidth = 1.2 * k; g.stroke(); g.globalAlpha = 1; g.lineCap = 'butt'; g.setLineDash([6 * k, 4 * k]); risca(g, tom(COR.costura, es), 1.6 * k, [barra(-.95, 8 * k), barra(.95, 8 * k)], .8); g.setLineDash([]);
    }, pano = () => tubo(g, [q.h, q.j, q.a], [21, 19.5, 15], COR.calca, es);
    if (canelaAtras) { canela(); tubo(g, [q.h, q.j, { x: mix(q.j.x, q.a.x, .42), y: mix(q.j.y, q.a.y, .42), k: q.j.k }], [21, 19.5, 17], COR.calca, es); coxa(); } else { pano(); coxa(); canela(); }
  };

  // bracos: manga comprida inteirica, ombreira, bracadeira de couro, luva e adaga
  const bracos = E.bracos.slice().sort((a, b) => a.d - b.d), desenhaBraco = q => {
    const es = q.longe && perfil > .3, dir = atan2(q.p.y - q.e.y, q.p.x - q.e.x), tras = q.p.d < q.e.d - 8;
    const punho = () => { if (q.b.adaga) adaga(g, q.c, q.t, es); if (q.b.item) pocao(g, q.c.x, q.c.y + (q.b.itemY || 0) * q.c.k, q.c.k * 1.35, q.b.brilho || 0); mao(g, q.p, dir, q.b.mao || 'solta', q.espelho, es, q.b.abre, q.curto); }, bracadeira = () => noOsso(g, q.e, q.p, (l, luz) => {
      const k = q.p.k, a = l * .42, b = l + 3 * k, r0 = 14.6 * k, r1 = 12.4 * k; g.beginPath(); g.moveTo(-r0, a); g.quadraticCurveTo(0, a - 5 * k * min(1, l / 60), r0, a); g.lineTo(r1, b); g.quadraticCurveTo(0, b + 14 * k, -r1, b); g.closePath(); g.fillStyle = tinta(g, COR.pano, 14 * k, luz, es); g.fill(); g.strokeStyle = tom(COR.panoEsc, es); g.lineWidth = 1.1 * k; g.stroke(); if (l < 30 * k) return;
      g.lineCap = 'butt'; for (const v of [.56, .70, .84]) risca(g, tom(COR.panoEsc, es), 1.5 * k, [[-13 * k, l * (v + .04)], [13 * k, l * (v - .04)]], .8);
    });
    if (tras) { punho(); tubo(g, [q.o, q.e, q.p], [19, 14.5, 11.5], COR.tunica, es); bracadeira(); } else { tubo(g, [q.o, q.e, q.p], [19, 14.5, 11.5], COR.tunica, es); bracadeira(); punho(); }
  };

  // tronco
  const noTronco = fn => { const k = (quadril.k + topo.k) / 2; g.save(); g.transform(cos(P.roll * C) * k, -sin(P.roll * C) * k, (quadril.x - topo.x) / TRONCO, (quadril.y - topo.y) / TRONCO, quadril.x, quadril.y); fn(); g.restore(); };
  const volta = (a, r = 1) => { const x = 52 * sin(a * RAD), z = 38 * cos(a * RAD); return { x: (x * C + z * S) * r, f: (z * C - x * S) / 38 }; };
  const fita = (a0, y0, a1, y1, w, cor, al = 1) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.globalAlpha = al; g.beginPath(); let on = false; for (let i = 0; i <= 24; i++) { const q = volta(mix(a0, a1, i / 24)), y = mix(y0, y1, i / 24); if (q.f < -.06) { on = false; continue; } on ? g.lineTo(q.x, y) : g.moveTo(q.x, y); on = true; } g.stroke(); g.globalAlpha = 1; };
  const desenhaTronco = () => noTronco(() => {
    const hw = mix(52, 39, perfil), sh = mix(54, 35, perfil), cv = mix(-8, 8, perfil), F = new Path2D(); F.moveTo(-hw, 2); F.lineTo(-sh + 3, -70); F.lineTo(-sh, -128); F.lineTo(-sh - 1, -188); F.bezierCurveTo(-sh - 1, -208, -sh + cv, -216.5, -sh + cv + 14, -218); F.lineTo(-19, -221); F.lineTo(19, -221); F.lineTo(sh - cv - 14, -218); F.bezierCurveTo(sh - cv, -216.5, sh + 1, -208, sh + 1, -188); F.lineTo(sh, -128); F.lineTo(sh - 3, -70); F.lineTo(hw, 2); F.closePath();
    const d = g.createLinearGradient(-50, -220, 60, 0); d.addColorStop(0, COR.tunica[0]); d.addColorStop(1, COR.tunica[1]); g.fillStyle = d; g.fill(F); g.save(); g.clip(F);
    // costuras, cordao na gola e uma tira simples atravessada
    fita(0, -221, 0, -96, 2, COR.costura, .9); for (const s of [-1, 1]) { fita(s * 90, -190, s * 90, -30, 1.8, COR.costura, .6); fita(s * 40, -74, s * 30, -34, 1.6, COR.costura, .5); fita(180 + s * 30, -190, 180 + s * 20, -40, 1.6, COR.costura, .45); }
    { const q = volta(0); if (q.f > .2) { g.strokeStyle = COR.pano[0]; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); for (const y of [-156, -140, -124]) { g.moveTo(q.x - 7 * q.f, y); g.lineTo(q.x + 7 * q.f, y + 10); g.moveTo(q.x + 7 * q.f, y); g.lineTo(q.x - 7 * q.f, y + 10); } g.stroke(); } }
    fita(-62, -212, 64, -34, 11, COR.couroEsc); fita(-62, -212, 64, -34, 8.4, COR.couro[1]); fita(242, -212, 116, -34, 11, COR.couroEsc); fita(242, -212, 116, -34, 8.4, COR.couro[1]);
    g.restore(); const bx = mix(54, 41, perfil), corda = y => { const c = g.createLinearGradient(-bx, 0, bx, 0); c.addColorStop(0, COR.corda[0]); c.addColorStop(1, COR.corda[1]); g.lineCap = 'round'; const p = new Path2D(); p.moveTo(-bx, y); p.quadraticCurveTo(0, y + 6, bx, y); g.strokeStyle = COR.couroEsc; g.lineWidth = 10; g.stroke(p); g.strokeStyle = c; g.lineWidth = 7.4; g.stroke(p); g.strokeStyle = COR.couroEsc; g.lineWidth = 1.2; g.globalAlpha = .65; g.beginPath(); for (let x = -bx + 4; x < bx - 2; x += 7) { const v = y + 3 * (1 - (x / bx) ** 2); g.moveTo(x - 2, v + 3.4); g.lineTo(x + 3, v - 3.4); } g.stroke(); g.globalAlpha = 1; }; corda(-20); corda(-11);
    // uma bolsinha so
    for (const a of [66]) { const q = volta(a, 1.04); if (q.f < .12) continue; const w = 14 * (.5 + .5 * q.f); g.fillStyle = COR.couroEsc; g.beginPath(); g.roundRect(q.x - w - 1, -15, w * 2 + 2, 33, 7); g.fill(); g.fillStyle = COR.couro[1]; g.beginPath(); g.roundRect(q.x - w, -14, w * 2, 31, 6); g.fill(); g.fillStyle = COR.couro[0]; g.beginPath(); g.moveTo(q.x - w - .5, -15); g.lineTo(q.x + w + .5, -15); g.lineTo(q.x + w, -2); g.quadraticCurveTo(q.x, 7, q.x - w, -2); g.closePath(); g.fill(); }
  });
  // ponta da faixa pendurada na frente
  const tira = () => { const q = volta(-14); if (q.f < .15) return; const on = (P.capaA || 0) * (P.capaC || 0), [x, y] = cin(q.x, -10), V = lim((P.capaV || 0) * .4, 0, .6) * S; g.save(); g.translate(x, y); g.scale(quadril.k, quadril.k); g.rotate(V * .6 + on * .4); for (const [l, r] of [[44, .16], [54, -.07]]) { g.save(); g.rotate(r); g.lineCap = 'round'; for (const [c, w] of [[COR.couroEsc, 7], [COR.corda[0], 4.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(on * 12, l * .5, on * 20, l); g.stroke(); } g.restore(); } g.fillStyle = COR.couroEsc; g.beginPath(); g.arc(0, 0, 8.4, 0, 7); g.fill(); g.fillStyle = COR.corda[0]; g.beginPath(); g.arc(0, 0, 6.8, 0, 7); g.fill(); g.restore(); };
  // gola do capuz em volta do pescoco, com o broche
  const gola = () => noTronco(() => {
    const m = mix(1.1, .86, perfil), fr = lim(C, 0, 1), gx = S * 16, bico = deCostas ? -148 : mix(-158, -146, fr), d = g.createLinearGradient(-60, -230, 60, -170); d.addColorStop(0, '#96704c'); d.addColorStop(1, '#64452d'); g.fillStyle = d; g.beginPath(); g.moveTo(-34 * m, -236); g.bezierCurveTo(-58 * m, -228, -74 * m, -212, -73 * m, -196); g.bezierCurveTo(-52 * m, -186, -24 * m + gx, bico + 4, gx, bico); g.bezierCurveTo(24 * m + gx, bico + 4, 52 * m, -186, 73 * m, -196); g.bezierCurveTo(74 * m, -212, 58 * m, -228, 34 * m, -236); g.closePath(); g.fill();
    g.lineCap = 'round'; g.strokeStyle = COR.dobraCapa; g.globalAlpha = .8; g.lineWidth = 1.6; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(-70 * m, -199.5); g.bezierCurveTo(-50 * m, -190, -24 * m + gx, bico - 1, gx, bico - 5); g.bezierCurveTo(24 * m + gx, bico - 1, 50 * m, -190, 70 * m, -199.5); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.strokeStyle = COR.dobraCapa; g.lineWidth = 2; g.globalAlpha = .75; g.beginPath(); for (const [a, b] of [[-52, 0], [-40, 8]]) { g.moveTo(a * m, -221 + b); g.quadraticCurveTo(gx, -190 + b * .6, -a * m, -221 + b); } g.stroke(); g.globalAlpha = 1;
  });
  const cab = tela(soma(tronco([0, TRONCO, 0]), [P.cabeca.dx || 0, CABECA - (P.cabeca.desce || 0), (P.cabeca.frente || 0) + P.lean * 14])), rosto = { ...P.cabeca, giro: yaw + (P.cabeca.yaw || 0) };
  const pescoco = () => noOsso(g, { x: mix(cab.x, topo.x, .3), y: cab.y + 40 * cab.k }, { x: topo.x, y: topo.y + 10 * esc }, l => { const w = 38 * topo.k; g.fillStyle = '#5a3d28'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.lineTo(w, l); g.lineTo(-w, l); g.fill(); });

  desenhaPerna(pernas[0], true); desenhaPerna(pernas[1], false);
  const atras = bracos.filter(q => q.d < 0), naFrente = bracos.filter(q => q.d >= 0), sobreRosto = q => q.p.y < cab.y + 110 * esc; atras.forEach(desenhaBraco); desenhaTronco(); if (!deCostas) tira();
  if (deCostas) { naFrente.forEach(desenhaBraco); pescoco(); gola(); cabeca(g, cab, rosto, true); cabeca(g, cab, rosto); }
  else { pescoco(); cabeca(g, cab, rosto, true); naFrente.filter(q => !sobreRosto(q)).forEach(desenhaBraco); gola(); cabeca(g, cab, rosto); item(); naFrente.filter(sobreRosto).forEach(desenhaBraco); }
}
window.Boneco = { desenhar, COR, pontas, giraX, giraY, giraZ, COXA, CANELA, BRACO, ANTE, TORNOZELO, OMBRO_X, OMBRO_Y, TRONCO, CABECA, DIST, OLHO, RAD, mix, lim, norm };
})();
