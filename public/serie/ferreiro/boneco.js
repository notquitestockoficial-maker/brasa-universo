// O ferreiro da vila do Brasa: mesmo corpo do Lucas, cabelo preto arrepiado, camisa clara de cordao, calca larga, botas com dobra e avental de couro.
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
  rosto: ['#f8cfac', '#eebb94'], rostoSombra: ['#ecb68e', '#dca078'], nariz: '#c27a55', escuro: '#2a1a16', cabelo: ['#3a3a4c', '#17171f'], fioSombra: '#0e0d16', fioLuz: '#6c6e8c',
  tunica: ['#f3ead8', '#d3c5ae'], costura: '#9c8a70', calca: ['#5b463d', '#41312b'], calcaEsc: '#2c1f1b', avental: ['#93603c', '#653e27'], aventalLuz: '#cf9a68', dobra: ['#dcc8a4', '#b59b74'], dobraEsc: '#80694a',
  couro: ['#a0673d', '#784727'], couroEsc: '#472717', couroLuz: '#c78a58', luva: ['#f4c8a3', '#dfa57d'], luvaDobra: '#b3714f', bota: ['#4f5368', '#333646'], sola: '#1d1c26', ouro: '#e2b457', ouroEsc: '#a87929', aco: ['#f2f6fa', '#a9b6c8'],
};
const AVENTAL = { mostra: true };                                         // botao do palco: com ou sem avental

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
function tubo(g, P, R, par, es, risco = COR.costura) {
  const a = P[0], c = P[2], b = P[1], dx = c.x - a.x, dy = c.y - a.y, l = hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx < -.02 || (abs(nx) <= .02 && ny < 0)) { nx = -nx; ny = -ny; }
  const fora = (b.x - a.x) * nx + (b.y - a.y) * ny, w = R[1] * a.k, m0 = min(0, fora) - w, m1 = max(0, fora) + w, d = g.createLinearGradient(a.x + nx * m0, a.y + ny * m0, a.x + nx * m1, a.y + ny * m1); d.addColorStop(0, tom(par[0], es)); d.addColorStop(1, tom(par[1], es)); g.fillStyle = d;
  const p = new Path2D(); for (const i of [0, 1]) { const q = P[i], s = P[i + 1], t = atan2(s.y - q.y, s.x - q.x), r0 = R[i] * q.k, r1 = R[i + 1] * s.k; p.moveTo(q.x + cos(t + PI / 2) * r0, q.y + sin(t + PI / 2) * r0); p.arc(q.x, q.y, r0, t + PI / 2, t + PI * 1.5); p.arc(s.x, s.y, r1, t - PI / 2, t + PI / 2); p.closePath(); } g.strokeStyle = tom(risco, es); g.lineWidth = 2.6 * a.k; g.globalAlpha = .7; g.stroke(p); g.globalAlpha = 1; g.fill(p);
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

// ---------- ferramentas: eixo y da mao para a ponta, mao em y = 0 ----------
// encurta o desenho quando a ferramenta aponta para a camera
const ferramenta = (g, c, t, fn) => { const l = hypot(t.x - c.x, t.y - c.y); g.save(); g.translate(c.x, c.y); g.rotate(atan2(t.y - c.y, t.x - c.x) - PI / 2); g.scale(c.k, c.k * lim(l / (LAMINA * GRANDE * c.k), .16, 1.15)); g.lineJoin = g.lineCap = 'round'; fn(); g.restore(); };
const martelo = (g, c, t, es) => ferramenta(g, c, t, () => {
  g.fillStyle = tom('#9a6a42', es); g.strokeStyle = tom('#4f301c', es); g.lineWidth = 1.6; g.beginPath(); g.roundRect(-5.5, -34, 11, 148, 5); g.fill(); g.stroke(); g.fillStyle = tom('#5d3a26', es); g.fillRect(-6.5, -22, 13, 44); g.strokeStyle = tom('#c08a5a', es); g.lineWidth = 2; g.beginPath(); for (let y = -17; y < 20; y += 8) { g.moveTo(-6, y + 3); g.lineTo(6, y - 2); } g.stroke();
  const d = g.createLinearGradient(0, 92, 0, 136); d.addColorStop(0, tom('#9aa0b4', es)); d.addColorStop(1, tom('#5b6076', es)); g.fillStyle = d; g.strokeStyle = tom('#2d2f3d', es); g.lineWidth = 2; g.beginPath(); g.moveTo(-38, 93); g.lineTo(-22, 96); g.lineTo(22, 96); g.lineTo(38, 93); g.lineTo(38, 135); g.lineTo(22, 131); g.lineTo(-22, 131); g.lineTo(-38, 135); g.closePath(); g.fill(); g.stroke(); g.fillStyle = tom('#e2a94a', es); g.fillRect(-9, 95, 18, 37); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-31, 101); g.lineTo(-14, 102); g.stroke(); });
const tenaz = (g, c, t, es, calor = 1) => ferramenta(g, c, t, () => {
  // lamina quente presa na ponta
  const q = new Path2D('M-8 92 L8 92 L9 170 L0 206 L-9 170 Z'); const d = g.createLinearGradient(0, 88, 0, 206); d.addColorStop(0, '#d9481f'); d.addColorStop(.35, '#ff8a2e'); d.addColorStop(1, '#ffe08a'); g.save(); g.shadowColor = `rgba(255,120,30,${.9 * calor})`; g.shadowBlur = 26 * c.k; g.fillStyle = d; g.fill(q); g.restore(); g.strokeStyle = '#a8321a'; g.lineWidth = 1.4; g.stroke(q);
  for (const s of [-1, 1]) { g.strokeStyle = tom('#3b3c4b', es); g.lineWidth = 7; g.beginPath(); g.moveTo(s * 7, -52); g.quadraticCurveTo(s * 5, 20, s * -1, 58); g.quadraticCurveTo(s * -15, 80, s * -7, 104); g.stroke(); g.strokeStyle = tom('#7b7f95', es); g.lineWidth = 3; g.stroke(); } g.fillStyle = tom('#8c90a6', es); g.beginPath(); g.arc(0, 58, 5.5, 0, 7); g.fill(); });
const espada = (g, c, t, es, brilho = 0) => ferramenta(g, c, t, () => {
  const F = new Path2D('M0 24 L13 26 L11 60 L14 150 L11 196 L0 236 L-11 196 L-14 150 L-11 60 L-13 26 Z'); if (brilho > 0) { g.save(); g.shadowColor = `rgba(255,120,40,${brilho})`; g.shadowBlur = 34 * c.k; g.fillStyle = '#ff9a4a'; g.fill(F); g.restore(); } g.fillStyle = tom(COR.aco[0], es); g.fill(F); g.save(); g.clip(F); g.fillStyle = tom(COR.aco[1], es); g.fillRect(0, 10, 30, 240); g.restore(); g.strokeStyle = '#e2571f'; g.lineWidth = 1.8; g.stroke(F);
  // veio de brasa no meio da lamina
  g.save(); g.shadowColor = '#ff7a24'; g.shadowBlur = 12 * c.k; g.strokeStyle = '#ff8a2e'; g.lineWidth = 4; const veio = new Path2D('M0 34 L-3 70 L3 104 L-3 140 L2 172 L0 206'); g.stroke(veio); g.restore(); g.strokeStyle = '#ffe3a0'; g.lineWidth = 1.6; g.stroke(veio);
  g.fillStyle = tom('#5d2a24', es); g.fillRect(-5.5, -30, 11, 50); g.strokeStyle = tom('#a5583a', es); g.lineWidth = 2.2; g.beginPath(); for (let y = -26; y < 16; y += 7) { g.moveTo(-5, y + 4); g.lineTo(5, y); } g.stroke(); g.fillStyle = tom(COR.ouro, es); g.strokeStyle = tom(COR.ouroEsc, es); g.lineWidth = 1.4; const G = new Path2D('M0 12 C12 10 22 16 36 34 C26 31 15 29 0 31 C-15 29 -26 31 -36 34 C-22 16 -12 10 0 12 Z'); g.fill(G); g.stroke(G); g.beginPath(); g.arc(0, -35, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff6a24'; g.beginPath(); g.arc(0, 22, 4.6, 0, 7); g.arc(0, -35, 3.4, 0, 7); g.fill(); });

// ---------- cabeca: rosto, orelhas e cabelo arrepiado presos numa esfera, para poder virar ----------
const raio = y => RX * sqrt(max(.02, 1 - (y / RY) ** 2));
// linha do cabelo em volta da cabeca: [direcao em graus, altura]; a franja cai em pontas sobre a testa
const FRANJA = [[-78, 22], [-71, 26], [-64, -8], [-57, 4], [-49, -34], [-39, -13], [-30, -42], [-20, -15], [-11, -44], [1, -10], [9, -40], [20, -20], [28, -46], [39, -15], [48, -36], [57, 2], [64, -10], [71, 26], [78, 22]];
const NUCA = [[84, -3], [98, -3], [106, 34], [114, 26], [124, 52], [134, 40], [146, 60], [158, 46], [170, 64], [180, 50]], LINHA = [...NUCA.map(([a, y]) => [-a, y]).reverse(), ...FRANJA, ...NUCA];
const linhaCabelo = a => { a = ((a + 180) % 360 + 360) % 360 - 180; for (let i = 1; i < LINHA.length; i++) if (a <= LINHA[i][0]) return mix(LINHA[i - 1][1], LINHA[i][1], (a - LINHA[i - 1][0]) / (LINHA[i][0] - LINHA[i - 1][0])); return 50; };
// mechas que saem da cabeca: [direcao, altura em graus, comprimento, largura, quanto sobe (-) ou cai (+)]
const MECHAS = [[-96, 14, 25, 17, .5], [96, 12, 23, 17, .5], [-122, 4, 26, 18, .7], [124, 2, 27, 18, .7], [-152, -8, 24, 18, .8], [150, -10, 25, 18, .8], [180, -14, 24, 18, .8],
  [-84, 40, 27, 19, .15], [82, 38, 29, 20, .2], [-118, 34, 30, 21, .1], [120, 32, 31, 21, .2], [-156, 26, 31, 21, .2], [158, 28, 32, 22, .1], [-58, 60, 23, 19, -.1], [52, 58, 25, 20, 0], [-104, 64, 27, 21, -.2], [108, 62, 28, 21, -.1], [170, 58, 31, 22, 0], [-170, 72, 26, 20, -.3], [20, 74, 18, 18, -.2], [-30, 78, 17, 18, -.3]];
function mechas(g, hy, frente, cor, bal) {
  const S = sin(hy), C = cos(hy), L = []; for (const [lo, la, l, w, cai] of MECHAS) { const cl = cos(la * RAD), d = [cl * sin(lo * RAD), -sin(la * RAD), cl * cos(lo * RAD)], z = d[2] * C - d[0] * S; if ((z > .12) !== frente) continue; const e = norm([d[0], d[1] + cai, d[2]]), p = (r, q) => [(d[0] * r + e[0] * q) * C + (d[2] * r + e[2] * q) * S, d[1] * r - 5 + e[1] * q + (q > 0 ? bal * .7 : 0)]; L.push([z, p(66, 0), p(80, l), w]); }
  L.sort((a, b) => a[0] - b[0]); for (const [z, a, b, w] of L) { const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy); if (l < 17 || frente && hypot(b[0], b[1] + 5) < 88) continue; const nx = -dy / l * w, ny = dx / l * w, m = [a[0] + dx * .55, a[1] + dy * .55], s = b[0] > 0 ? 1 : -1; g.beginPath(); g.moveTo(a[0] + nx, a[1] + ny); g.quadraticCurveTo(m[0] + nx * .62, m[1] + ny * .62 - 3, b[0], b[1]); g.quadraticCurveTo(m[0] - nx * .62 - s * 2, m[1] - ny * .62, a[0] - nx, a[1] - ny); g.closePath(); g.fillStyle = cor; g.fill(); }
  // fio rebelde no alto da cabeca, como uma virgula
  if (frente) { const p = (x, y, z) => [x * C + z * S, y]; const [ax, ay] = p(-4, -84, -6), [bx, by] = p(20, -122 + bal, 14), [cx, cy] = p(46, -108 + bal * 1.6, 22); g.fillStyle = cor; g.beginPath(); const q = lim((cx - ax) / 18, -1, 1); g.moveTo(ax - 10, ay + 8); g.quadraticCurveTo(bx - 14 * q - (1 - abs(q)) * 8, by - 2, cx, cy); g.quadraticCurveTo(bx + q + (1 - abs(q)) * 8, by + 12, ax + 11, ay + 6); g.closePath(); g.fill(); }
}
// ---------- mascara de caveira, grudada de lado na cabeca, sem fita ----------
// cada ponto [u, v, h] (lado, altura, quanto salta) e enrolado na esfera da cabeca em volta de um ponto fixo, entao ela vira junto
const MASCARA = { mostra: true, pelos: true, lon: -55, lat: 27, inclina: -.20, R: 88, tam: 1.1 };
const osso3 = (() => { const a = MASCARA.lon * RAD, b = MASCARA.lat * RAD, n = [cos(b) * sin(a), sin(b), cos(b) * cos(a)], r0 = [cos(a), 0, -sin(a)], w0 = [-sin(b) * sin(a), cos(b), -sin(b) * cos(a)], c = cos(MASCARA.inclina), s = sin(MASCARA.inclina), r = r0.map((v, i) => v * c + w0[i] * s), w = w0.map((v, i) => v * c - r0[i] * s); return { n, r, w }; })();
// pelos: [onde nasce u, v, para onde aponta u, v, largura]; ficam atras do osso, quase todos para o lado da nuca
const PELOS = [[38, 22, 58, 24, 8], [-6, 38, -20, 66, 10], [-36, -10, -62, -34, 9], [-40, 2, -78, -14, 11], [-24, 46, -54, 74, 11], [-41, 14, -86, 10, 12], [-36, 32, -76, 46, 13]];
const CONTORNO = [[-34, 30, 1], [-34, 45, 3], [-31, 61, 6], [-25, 59, 7], [-21, 64, 7], [-15, 57, 7], [-11, 47, 6], [-3, 41, 6], [5, 43, 6], [14, 46, 5], [30, 42, 2], [38, 30, 0], [42, 16, 0], [44, 3, 0], [47, -6, 1], [40, -13, 3], [32, -16, 6], [31, -25, 7], [32, -34, 7], [26, -31, 9], [20, -36, 11], [13, -31, 12], [6.5, -35, 13], [0, -31, 14], [-6.5, -35, 13], [-13, -31, 12], [-20, -36, 11], [-26, -31, 9], [-32, -34, 7], [-31, -25, 7], [-32, -16, 6], [-40, -13, 3], [-47, -6, 1], [-44, 3, 0], [-42, 16, 0]];
function mascara(g, hy, frente) {
  if (!MASCARA.mostra) return; const S = sin(hy), C = cos(hy), { n, r, w } = osso3, T = MASCARA.tam, prof = v => v[2] * C - v[0] * S, virada = prof(n); if ((virada > 0) !== frente) return;
  const TR = '#2b2328', SO = '#978b87', ponto = ([u, v, h = 0]) => { const d = hypot(u, v) || 1e-6, a = d * T / 104, k = MASCARA.R + 3 + h * T; return n.map((q, i) => (q * cos(a) + (r[i] * u + w[i] * v) / d * sin(a)) * k); }, tela = v => [v[0] * C + v[2] * S, -v[1] - 5, prof(v)], p = q => tela(ponto(q));
  const caminho = (L, fecha = true) => { const c = new Path2D(); L.forEach((q, i) => { const [x, y] = p(q); i ? c.lineTo(x, y) : c.moveTo(x, y); }); if (fecha) c.closePath(); return c; };
  const some = q => lim((p(q)[2] - 8) / 22, 0, 1), centro = L => [0, 1].map(i => L.reduce((s, q) => s + q[i], 0) / L.length), pinta = (L, cor, al = 1) => { g.globalAlpha = al * some(centro(L)); g.fillStyle = cor; g.fill(caminho(L)); g.globalAlpha = 1; };
  // linha que comeca e termina fina, como traco de pena
  const fio = (L, l = 2, cor = '#5d5054') => { const m = L.length * 5 - 4, Q = Array.from({ length: m }, (_, i) => { const x = i / 5, k = min(L.length - 2, Math.floor(x)), f = x - k; return [0, 1, 2].map(j => mix(L[k][j] || 0, L[k + 1][j] || 0, f)); }).map(p); g.globalAlpha = some(L[0]); g.strokeStyle = cor; for (let i = 1; i < m; i++) { g.lineWidth = l * (.3 + .7 * sin(i / m * PI)); g.beginPath(); g.moveTo(Q[i - 1][0], Q[i - 1][1]); g.lineTo(Q[i][0], Q[i][1]); g.stroke(); } g.globalAlpha = 1; };
  const roda = (cu, cv, ru, rv, h = 5, corta = 9) => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2, u = ru * cos(a), v = rv * sin(a); return [cu + u, cv + min(v, corta + u * .34 * Math.sign(cu)), h]; });
  g.save(); g.lineJoin = g.lineCap = 'round';
  const fino = lim(abs(virada) * 2.4, .3, 1);
  if (MASCARA.pelos) for (const [u, v, a, b, l] of PELOS) { const d = hypot(a - u, b - v), x = -(b - v) / d * l, y = (a - u) / d * l, q = (e, f) => p([mix(u, a, f) + x * e, mix(v, b, f) + y * e, 2 + 5 * f]), tufo = (e0, e1) => { const A = q(e0, -.25), B = q(e0 * 1.25 + .15, .5), P2 = q(-.25, 1), D = q(e1 * .7 + .15, .5), E = q(e1, -.25), c = new Path2D(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(B[0], B[1], P2[0], P2[1]); c.quadraticCurveTo(D[0], D[1], E[0], E[1]); c.closePath(); return c; }, c = tufo(1, -1); g.fillStyle = '#9ba6bf'; g.fill(c); g.save(); g.clip(c); g.fillStyle = '#7985a3'; g.fill(tufo(-.1, -1.2)); g.restore(); g.strokeStyle = '#3a4058'; g.lineWidth = 1.5 * fino; g.stroke(c); }
  // chifre grosso que nasce da testa, sem linha na base, com veios compridos
  const chifre = () => { const B = ponto([23, 31, 3]), quina = virada < .45, M = [quina ? [-10, -24, -12] : [0, -3, 0], quina ? [0, 4, -3] : [4, 10, 3], [9, 22, 6], [12, 35, 8], [10, 48, 8], [4, 60, 6], [-3, 69, 4]].map(([x, y, h]) => tela(B.map((q, i) => q + (r[i] * x + w[i] * y + n[i] * h) * T))), base = lim(abs(virada) / .6, 0, 1), larg = [mix(5, 14.5, base), mix(8, 13, base), mix(9, 11, base), 8.8, 6.4, 3.5, .5], E = [], D = []; M.forEach(([x, y], i) => { const s = M[max(0, i - 1)], t = M[min(M.length - 1, i + 1)], l = hypot(t[0] - s[0], t[1] - s[1]) || 1, nx = -(t[1] - s[1]) / l * larg[i] * T, ny = (t[0] - s[0]) / l * larg[i] * T; E.push([x + nx, y + ny]); D.push([x - nx, y - ny]); });
    const curva = (c, L) => { for (let i = 1; i < L.length; i++) { const q = L[i], s = L[i + 1]; s ? c.quadraticCurveTo(q[0], q[1], (q[0] + s[0]) / 2, (q[1] + s[1]) / 2) : c.lineTo(...q); } }, c = new Path2D(), Dv = D.slice().reverse(), lado = new Path2D(); c.moveTo(...E[0]); curva(c, E); c.lineTo(...Dv[0]); curva(c, Dv); c.closePath(); lado.moveTo(...E[0]); curva(lado, E); lado.lineTo(...Dv[0]); curva(lado, Dv);
    const gr = g.createLinearGradient(M[0][0], M[0][1], M.at(-1)[0], M.at(-1)[1]); gr.addColorStop(0, '#cfc4b8'); gr.addColorStop(.5, '#d9cfc2'); gr.addColorStop(1, '#f0e8da'); g.fillStyle = gr; g.fill(c); g.save(); g.clip(c); const entre = (i, f) => [mix(E[i][0], D[i][0], f), mix(E[i][1], D[i][1], f)], veio = (f, i0, i1, l) => { g.strokeStyle = '#5d5054'; g.lineWidth = l; const v = new Path2D(); v.moveTo(...entre(i0, f)); for (let i = i0 + 1; i <= i1; i++) v.lineTo(...entre(i, f + (i % 2 ? .05 : -.04))); g.stroke(v); }; const so = D[2][0] > E[2][0] ? .64 : .36; g.fillStyle = SO; g.globalAlpha = .65; g.beginPath(); for (let i = 0; i < M.length; i++) g.lineTo(...entre(i, so)); for (let i = M.length - 1; i >= 0; i--) g.lineTo(...entre(i, so > .5 ? 1.1 : -.1)); g.fill(); g.globalAlpha = 1; veio(.3, 0, 4, 1.7); veio(.52, 1, 5, 1.8); veio(.74, 0, 3, 1.6); g.restore(); g.strokeStyle = TR; g.lineWidth = 2.8; g.stroke(lado); };
  if (virada < .45) chifre();
  // dentes: presas grandes dos lados e os menores no meio
  for (const [u, l, c] of [[-28, 3.8, 9], [28, 3.8, 9], [-10, 4.2, 10], [10, 4.2, 10], [-3.2, 3.6, 8], [3.2, 3.6, 8], [-19.5, 5.6, 22], [19.5, 5.6, 22]]) { const s = Math.sign(u), q = caminho([[u - l, -28, 10], [u + l, -28, 10], [u + l * .8, -34 - c * .3, 10], [u - s * 1.5, -33 - c, 8], [u - l * .8, -34 - c * .3, 10]]); g.fillStyle = '#f3ecdf'; g.fill(q); g.strokeStyle = TR; g.lineWidth = 1.9 * fino; g.stroke(q); }
  // osso; de quina usa o contorno que abraca tudo, para nao dobrar por cima de si
  const F = abs(virada) < .34 ? (() => { const c = new Path2D(); contorno(CONTORNO.map(p)).forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); return c; })() : caminho(CONTORNO), a = p([-30, 50]), b = p([34, -34]), d = g.createLinearGradient(a[0], a[1], b[0], b[1]); d.addColorStop(0, '#e2d9cd'); d.addColorStop(.5, '#cdc2b6'); d.addColorStop(1, '#b3a79d'); g.fillStyle = d; g.fill(F); g.save(); g.clip(F);
  const LU = '#f1eae0';
  for (const s of [-1, 1]) { pinta([[s * 48, -5, 1], [s * 36, -8, 4], [s * 24, -13, 8], [s * 21, -22, 10], [s * 24, -40, 9], [s * 48, -40, 1]], SO, .8); pinta([[s * 2, 12, 12], [s * 10, 18, 9], [s * 26, 27, 4], [s * 41, 25, 0], [s * 41, 18, 0], [s * 26, 18, 4], [s * 8, 4, 10]], SO, .85); pinta([[s * 5, 20, 10], [s * 14, 26, 8], [s * 28, 33, 4], [s * 24, 35, 4], [s * 10, 30, 8]], LU, .75); pinta([[s * 33, -9, 4], [s * 44, -4, 1], [s * 43, 1, 1], [s * 35, -5, 3]], LU, .7); }
  pinta([[-31, 62, 6], [-24, 60, 7], [-25, 44, 6], [-29, 34, 4], [-34, 30, 2]], LU, .6); pinta([[-15, 58, 7], [-20, 62, 7], [-18, 46, 7], [-13, 36, 7], [-8, 42, 6]], SO, .7); pinta([[-4, 14, 13], [4, 14, 13], [5, 2, 15], [0, 5, 15], [-5, 2, 15]], LU, .7);
  // buracos dos olhos, pretos
  for (const s of [-1, 1]) { pinta(roda(s * 21.5, 3, 16, 16, 5, 13), '#5a4a4b'); pinta(roda(s * 21.5, 2.4, 13.8, 14, 4, 11.5), '#0d0a10'); }
  // nariz em dois furos que se juntam em cima
  pinta([[0, -1, 15], [4.5, -7, 15], [7.5, -16, 14], [5, -18.5, 14], [1.4, -14, 15], [0, -10, 15], [-1.4, -14, 15], [-5, -18.5, 14], [-7.5, -16, 14], [-4.5, -7, 15]], '#0d0a10');
  // sobrancelha de osso e rachaduras
  for (const s of [-1, 1]) { fio([[s * 2, 9, 13], [s * 9, 14, 10], [s * 22, 21, 5], [s * 40, 22, 0]], 4.2, TR); fio([[s * 4, 16, 11], [s * 13, 23, 8], [s * 27, 29, 4]]); fio([[s * 6, -4, 13], [s * 11, -14, 12], [s * 13, -27, 12]]); fio([[s * 22, -14, 8], [s * 25, -20, 8], [s * 24, -29, 9]]); fio([[s * 44, -1, 1], [s * 37, -8, 3], [s * 30, -12, 6]], 2.4); fio([[s * 17, -17, 11], [s * 19, -26, 11]], 1.6); }
  for (const L of [[[-28, 60, 6], [-27, 48, 6], [-23, 38, 6], [-24, 29, 5]], [[-20, 60, 7], [-20, 48, 7], [-15, 38, 7], [-13, 28, 8]], [[-33, 42, 3], [-30, 34, 3], [-33, 26, 2]], [[-8, 42, 6], [-6, 34, 8], [-9, 27, 9], [-5, 20, 11]], [[1, 41, 6], [1, 32, 9], [-1, 24, 11], [1, 16, 12]], [[8, 36, 7], [6, 28, 9], [8, 22, 10]], [[0, -21, 14], [0, -31, 14]]]) fio(L);
  g.restore(); g.strokeStyle = TR; g.lineWidth = 2.8; g.stroke(F);
  if (virada >= .45) chifre();
  g.restore();
}
function cabeca(g, p, o) {
  const { giro, tilt = 0, nod = 0, olho = 1, olharX = 0, olharY = 0, boca = 'confiante', abertura = 0, sobrE = 0, sobrD = 0, sobrInc = 0, balanco = 0 } = o, hy = giro - 3 * RAD, graus = hy / RAD, S = sin(hy), C = cos(hy);
  g.save(); g.translate(p.x, p.y); g.rotate(tilt); g.scale(p.k, p.k); g.lineCap = g.lineJoin = 'round';
  const lon = (a, y) => [raio(y) * sin(a * RAD + hy), cos(a * RAD + hy)], corC = g.createLinearGradient(-60, -100, 70, 30); corC.addColorStop(0, COR.cabelo[0]); corC.addColorStop(1, COR.cabelo[1]);
  const casco = () => { g.beginPath(); g.ellipse(-5 * S, -8, 82.5, 83, 0, 0, 7); };
  mascara(g, hy, false); mechas(g, hy, false, corC, balanco); g.save(); g.beginPath(); { const yb = max(linhaCabelo(90 - graus), linhaCabelo(-90 - graus)); g.rect(-130, -140, 260, 140 + max(6, min(30, yb))); } g.clip(); casco(); g.fillStyle = corC; g.fill(); g.restore();
  const orelhas = frente => {for (const s of [-1, 1]) { const [x, f] = lon(s * 91, 9); if (f < -.5 || (f > .14) !== frente) continue; const r = 12 * (.62 + .38 * abs(sin(s * 91 * RAD + hy))), q = x > 0 ? 1 : -1; g.fillStyle = COR.luva[x > 0 ? 1 : 0]; g.beginPath(); g.ellipse(x * .985, 9, r, 17.5, 0, 0, 7); g.fill(); g.strokeStyle = COR.luvaDobra; g.globalAlpha = .55; g.lineWidth = 1.5; g.stroke(); g.globalAlpha = .7; g.beginPath(); g.moveTo(x * .985 + q * 4, -1); g.quadraticCurveTo(x * .985 + q * 7, 10, x * .985 + q * 1.5, 20); g.stroke(); g.globalAlpha = 1; } };
  orelhas(false);
  // pele com a sombra em angulo
  g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, 7); g.clip(); let d = g.createLinearGradient(-60, -60, 60, 60); d.addColorStop(0, COR.rosto[0]); d.addColorStop(1, COR.rosto[1]); g.fillStyle = d; g.fillRect(-90, -90, 180, 180);
  const sx = lim(S * 22, -22, 16); d = g.createLinearGradient(-30, -40, 70, 60); d.addColorStop(0, COR.rostoSombra[0]); d.addColorStop(1, COR.rostoSombra[1]); g.fillStyle = d; g.beginPath(); if (C > -.2) { g.moveTo(16 + sx, -60); g.lineTo(-2.5 + sx, -4); g.lineTo(40.5 + sx * .6, 36.6); } else { g.moveTo(52, -60); g.quadraticCurveTo(58, 10, 40, 36); } g.quadraticCurveTo(16, 64, -16, 64); g.quadraticCurveTo(-40, 64, -68, 46); g.lineTo(-70, 90); g.lineTo(90, 90); g.lineTo(90, -60); g.fill(); g.restore();
  orelhas(true);
  const fy = nod, marca = (a, y) => { const [x, f] = lon(a, y + fy); return { x, y: y + fy, f }; }, escuro = COR.escuro;
  // sombra da franja na testa e fuligem na bochecha
  g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, 7); g.clip(); g.fillStyle = 'rgba(120,52,40,.20)'; g.beginPath(); g.moveTo(-110, -110); for (let i = -90; i <= 90; i += 2) { const a = ((i - graus + 180) % 360 + 360) % 360 - 180, y = abs(a) < 76 ? linhaCabelo(i - graus) + 8 : -60; g.lineTo(raio(min(y, 60)) * sin(i * RAD) * 1.02 + 2, y); } g.lineTo(110, -110); g.fill(); g.restore();
  if (C > -.25) { { const q = marca(-30, 23); if (q.f > .25) { g.fillStyle = 'rgba(58,44,52,.30)'; g.save(); g.translate(q.x, q.y); g.scale(q.f, 1); g.rotate(-.25); g.beginPath(); for (const [x, y, a, b] of [[0, 0, 11, 4.6], [5, -4, 6, 3.4], [-8, 4, 5, 2.8]]) { g.moveTo(x + a, y); g.ellipse(x, y, a, b, 0, 0, 7); } g.fill(); g.restore(); } }
    for (const s of [-1, 1]) { const e = marca(s * 10.6 + olharX * 2.5, -1 + olharY); if (e.f > .12) { const w = 5.4 * (.45 + .55 * e.f) / .98; if (olho < .2) { g.strokeStyle = escuro; g.lineWidth = 3; g.beginPath(); g.moveTo(e.x - w * 1.25, e.y + 1); g.quadraticCurveTo(e.x, e.y + 5, e.x + w * 1.25, e.y + 1); g.stroke(); } else { const h = 8 * olho; g.save(); g.beginPath(); g.ellipse(e.x, e.y, w, h, 0, 0, 7); g.fillStyle = '#2d1014'; g.fill(); g.clip(); g.fillStyle = '#a5382f'; g.beginPath(); g.ellipse(e.x, e.y + h * .62, w * .82, h * .62, 0, 0, 7); g.fill(); g.fillStyle = '#2d1014'; g.beginPath(); g.ellipse(e.x, e.y + h * .1, w * .42, h * .45, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff3e4'; g.beginPath(); g.arc(e.x - w * .32, e.y - h * .42, 1.7, 0, 7); g.fill(); } } }
    const n = marca(0, 12), q = hy > .12 ? 1 : -1; if (n.f > .05) { const nx = n.x * 1.04 + 1; g.strokeStyle = COR.nariz; g.lineWidth = 3.4; g.beginPath(); g.moveTo(nx - q * 1.5, n.y - 5); g.quadraticCurveTo(nx + q * 4.5, n.y + 1, nx - q, n.y + 4.8); g.stroke(); }
    const b = marca(0, 31), f = max(.35, b.f); if (b.f > .05) {
      if (boca === 'fala') { const h = 2.4 + 7.5 * abertura, w = (8.5 - abertura * 1.5) * f; g.save(); g.beginPath(); g.ellipse(b.x, b.y + h * .3, w, h, 0, 0, 7); g.fillStyle = '#4a1518'; g.fill(); g.clip(); g.fillStyle = '#d9606a'; g.beginPath(); g.ellipse(b.x, b.y + h * 1.25, w * .9, h * .6, 0, 0, 7); g.fill(); g.restore(); }
      else if (boca === 'riso') { const w = 15 * f, h = 15; g.save(); g.beginPath(); g.moveTo(b.x - w, b.y - 5); g.quadraticCurveTo(b.x, b.y - 2, b.x + w, b.y - 6); g.bezierCurveTo(b.x + w * .9, b.y + h * .8, b.x + w * .5, b.y + h, b.x, b.y + h); g.bezierCurveTo(b.x - w * .5, b.y + h, b.x - w * .9, b.y + h * .8, b.x - w, b.y - 5); g.fillStyle = '#4a1518'; g.fill(); g.clip(); g.fillStyle = '#fff8ec'; g.fillRect(b.x - 20, b.y - 8, 40, 8.5); g.fillStyle = '#d9606a'; g.beginPath(); g.ellipse(b.x, b.y + h, w * .62, h * .4, 0, 0, 7); g.fill(); g.restore(); }
      else if (boca === 'confiante') { g.strokeStyle = escuro; g.lineWidth = 4.4; g.beginPath(); g.moveTo(b.x - 9 * f, b.y + 1); g.quadraticCurveTo(b.x + 3 * f, b.y + 6.5, b.x + 13 * f, b.y - 5 * f); g.stroke(); if (f > .6) g.lineWidth = 2.6 * lim((f - .6) * 5, .2, 1); else g.globalAlpha = 0; g.beginPath(); g.moveTo(b.x + 11 * f, b.y - 8); g.quadraticCurveTo(b.x + 15 * f, b.y - 6, b.x + 15.5 * f, b.y - 2); g.stroke(); g.globalAlpha = 1; }
      else { const c = boca === 'reta' ? 0 : boca === 'seria' ? -3 : 6; g.strokeStyle = escuro; g.lineWidth = 4.6; g.beginPath(); g.moveTo(b.x - 9 * f, b.y - c * .25); g.quadraticCurveTo(b.x, b.y + c, b.x + 9 * f, b.y - c * .25); g.stroke(); }
    } }
  // cabelo de cima, ate a linha daquela direcao, com as mechas e os riscos
  const traca = dy => { for (let i = -90; i <= 90; i++) { const y = linhaCabelo(i - graus) + balanco * .4 + dy; g.lineTo((raio(lim(y, -70, 70)) + 3) * sin(i * RAD) * (abs(i) === 90 ? 1.5 : 1), y); } };
  g.save(); casco(); g.clip(); g.beginPath(); g.moveTo(-130, -130); traca(0); g.lineTo(130, -130); g.closePath(); g.fillStyle = corC; g.fill(); g.clip();
  g.strokeStyle = COR.fioSombra; for (let i = 1; i < LINHA.length - 1; i++) { const [a, y] = LINHA[i]; if (y > LINHA[i - 1][1] || y > LINHA[i + 1][1]) continue; const c = cos(a * RAD + hy); if (c < .05) continue; const x0 = raio(y) * sin(a * RAD + hy), x1 = -5 * S + 24 * sin(a * RAD + hy); g.globalAlpha = .6 * lim(c * 3, 0, 1); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y + 2); g.quadraticCurveTo(mix(x0, x1, .35) * 1.12, mix(y, -78, .5), x1, -70); g.stroke(); } g.globalAlpha = 1;
  // brilho: faixa clara quebrada em pontas
  g.fillStyle = COR.fioLuz; g.globalAlpha = .42; for (const [a0, a1, e] of [[-58, -36, 6], [-31, -4, 10], [2, 22, 8], [30, 46, 5]]) { const X = a => -5 * S + 72 * sin(a * RAD), Y = a => -6 - 58 * cos(a * RAD), n = 8; g.beginPath(); for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); g.lineTo(X(a), Y(a) - e * .5 * sin(i / n * PI)); } for (let i = n; i >= 0; i--) { const a = mix(a0, a1, i / n); g.lineTo(X(a), Y(a) + (i % 2 ? e : e * .2) * sin(i / n * PI)); } g.closePath(); g.fill(); } g.globalAlpha = 1; g.restore(); mechas(g, hy, true, corC, balanco);
  // sobrancelhas por cima da franja, como em desenho japones
  if (C > -.25) for (const s of [-1, 1]) { const sb = s < 0 ? sobrE : sobrD, P = [4.5, 11, 17].map((a, i) => marca(s * a, [-17.5 + sobrInc * 4, -21, -18.5 - sobrInc * 3][i] - sb * 6)); if (P[1].f > .1) { g.strokeStyle = COR.fioSombra; g.lineWidth = 5; g.beginPath(); g.moveTo(P[0].x, P[0].y); g.quadraticCurveTo(P[1].x, P[1].y, P[2].x, P[2].y); g.stroke(); } }
  mascara(g, hy, true);
  g.restore();
}

// ---------- esqueleto: pontos 3D da pose levados para a tela ----------
// pose: { yaw, hipX, hipY, lean, roll, twist, pernas: [{x, z, y, pitch}] x2, bracos: [{u, f, mao, adaga, lam, item}] x2, cabeca: {...}, capaV/A/L/S/C }
// indice 0 = lado esquerdo da tela quando ele esta de frente
function montar(P, cx, chao, esc) {
  const { yaw } = P, tela = v => { const [x, y, z] = giraY(v, yaw); if (P.vista) return P.vista.poe(x, y, z); const k = DIST / (DIST - z); return { x: cx + x * k * esc, y: chao - (OLHO + (y - OLHO) * k) * esc, k: k * esc, d: z }; };
  const raiz = [P.hipX || 0, P.hipY + 7, P.hipZ || 0], tronco = v => soma(raiz, giraZ(giraX(v, P.lean), P.roll)), centro = tela(tronco([0, OMBRO_Y - 60, 0])).d;
  const bracos = [0, 1].map(i => {
    const s = i ? 1 : -1, b = P.bracos[i], O0 = giraY([s * OMBRO_X, 0, 0], P.twist || 0), Ol = [O0[0], OMBRO_Y + (b.sobe || 0), O0[2]], vira = v => giraY([v[0] * s, v[1], v[2]], (P.twist || 0) * .6), u = vira(norm(b.u)), f = vira(norm(b.f)), El = soma(Ol, u, BRACO), Pl = soma(El, f, ANTE), Ml = soma(Pl, f, 30), Cl = soma(Pl, f, 15), [o, e, p, m, c, t, meio, pol] = [Ol, El, Pl, Ml, Cl, soma(Cl, vira(norm(b.lam || [0, -1, 0])), LAMINA * GRANDE), soma(Cl, vira(norm(b.lam || [0, -1, 0])), 34), soma(Pl, vira(b.polegar || [.25, 0, 1]), 20)].map(v => tela(tronco(v)));
    const cruz = (m.x - p.x) * (pol.y - p.y) - (m.y - p.y) * (pol.x - p.x), curto = hypot(m.x - p.x, m.y - p.y) / (30 * p.k); return { i, o, e, p, m, c, t, meio, b, curto, espelho: cruz > 0 ? 1 : -1, d: e.d * .4 + p.d * .6 - centro, longe: o.d < centro - 12 };
  });
  return { tela, raiz, tronco, bracos };
}
// ---------- corpo inteiro ----------
function desenhar(g, P, cx, chao, esc) {
  const { yaw } = P, S = sin(yaw), C = cos(yaw), perfil = abs(S), E = montar(P, cx, chao, esc), { tela, raiz, tronco } = E, quadril = tela(raiz), topo = tela(tronco([0, TRONCO, 0])), deCostas = C < 0;
  // cheio: com o corpo deitado para a frente, a largura do tronco acompanha a inclinacao (senao ele achata e vira palito)
  const reto = -P.roll * C, deitado = atan2(topo.x - quadril.x, quadril.y - topo.y), giroT = mix(reto, deitado, P.cheio || 0);
  // sombra
  if (!P.semSombra) { g.save(); g.fillStyle = 'rgba(20,20,22,.40)'; g.beginPath(); { const p = tela([raiz[0], 0, raiz[2]]), alto = lim((P.ar || 0) / 260, 0, .5); g.ellipse(p.x, p.y, (92 + 16 * perfil) * esc * (1 - alto), (18 + 70 * sin(P.vista ? max(0, P.vista.alto) : 0)) * esc * (1 - alto), 0, 0, 7); } g.fill(); g.restore(); }
  // pernas: joelho por dois ossos
  const pernas = [0, 1].map(i => {
    const s = i ? 1 : -1, q = P.pernas[i], H = [raiz[0] + s * QUADRIL_X, P.hipY, raiz[2]], A = [raiz[0] * .35 + s * (QUADRIL_X + (q.x || 0)), q.y, q.z + (P.hipZ || 0)]; let dz = A[2] - H[2], dy = A[1] - H[1], D = hypot(dz, dy); const m = COXA + CANELA - .4; if (D > m) { dz *= m / D; dy *= m / D; D = m; A[2] = H[2] + dz; A[1] = H[1] + dy; }
    const a = atan2(dz, -dy), b = Math.acos(lim(D / 2 / COXA, -1, 1)), J = [mix(H[0], A[0], .5) + s * (q.abre || 0), H[1] - COXA * cos(a + b), H[2] + COXA * sin(a + b)]; return { i, H3: H, J3: J, h: tela(H), j: tela(J), a: tela(A), pitch: q.pitch || 0, d: tela(J).d + tela(A).d + tela(H).d * 1.5 };
  }).sort((a, b) => a.d - b.d);
  const cin = (x, y) => { const k = quadril.k, r = giroT; return [quadril.x + (x * cos(r) - y * sin(r)) * k, quadril.y + (x * sin(r) + y * cos(r)) * k]; };
  const desenhaPerna = (q, longe) => {
    const es = longe && perfil > .3, canelaAtras = q.a.d < q.j.d - 25, canela = () => {
      bota(g, q.a, yaw, q.pitch, es);
      noOsso(g, q.j, q.a, (l, luz) => {                                    // cano da bota, com a dobra e duas fivelas
        const k = q.a.k, L0 = l * .4, r0 = 19.5 * k, r1 = 17 * k; g.beginPath(); g.moveTo(-r0, L0); g.lineTo(r0, L0); g.lineTo(r1, l); g.arc(0, l, r1, 0, PI); g.closePath(); g.fillStyle = tinta(g, COR.bota, 19 * k, luz, es); g.fill(); if (l < 45 * k) return;
        g.lineCap = 'butt'; for (const [v, w] of [[.62, .70], [.78, .70], [.86, .78]]) risca(g, tom('#8287a0', es), 2.2 * k, [[-17.6 * k, l * v], [17.6 * k, l * w]], .6);
        const c = 24.5 * k; g.beginPath(); g.moveTo(-c, L0 - 7 * k); g.quadraticCurveTo(0, L0 - 2 * k, c, L0 - 7 * k); g.lineTo(c - 2 * k, L0 + 13 * k); g.lineTo(0, L0 + 20 * k); g.lineTo(-c + 2 * k, L0 + 13 * k); g.closePath(); g.fillStyle = tinta(g, COR.dobra, c, luz, es); g.fill(); g.strokeStyle = tom(COR.dobraEsc, es); g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(-c + 2 * k, L0 + 13 * k); g.lineTo(0, L0 + 20 * k); g.lineTo(c - 2 * k, L0 + 13 * k); g.stroke();
      });
    }, coxa = () => {
      // aba da tunica, da cintura ate o meio da coxa
      const k = quadril.k, kj = q.j.k, lado = (q.i ? 1 : -1) * (C < 0 ? -1 : 1), hw = mix(53, 40, perfil), v = lim((perfil - .15) / .7, 0, 1), vv = v * v * (3 - 2 * v), xd = mix(0, -lado * hw, vv), dx = q.j.x - q.h.x, dy = q.j.y - q.h.y, l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, L = l * .36 + (l < 90 * k ? (90 * k - l) * .2 : 0), rb = mix(29, 33, perfil) * kj;
      const barra = (m, sobe) => { const c = L - sobe + m * lado * -7 * (1 - perfil) * k; return [q.h.x + ux * c - uy * rb * m, q.h.y + uy * c + ux * rb * m]; }, casco = contorno([cin(lado * (hw - 1), -1), cin(xd * .97, -1), cin(lado * hw * 1.02, 16), cin(xd, 16), barra(-1, 0), barra(1, 0)]);
      g.beginPath(); casco.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); const [x0, y0] = cin(-52, 0), [x1, y1] = cin(52, 90), d = g.createLinearGradient(x0, y0, x1, y1); COR.tunica.forEach((c, i) => d.addColorStop(i, tom(c, es))); g.fillStyle = d; g.fill(); g.lineJoin = 'round'; g.strokeStyle = COR.costura; g.globalAlpha = .7; g.lineWidth = 1.2 * k; g.stroke(); g.globalAlpha = 1; g.lineCap = 'butt'; g.setLineDash([6 * k, 4 * k]); risca(g, tom(COR.costura, es), 1.6 * k, [barra(-.95, 8 * k), barra(.95, 8 * k)], .8); g.setLineDash([]);
    }, pano = () => tubo(g, [q.h, q.j, { x: mix(q.j.x, q.a.x, .5), y: mix(q.j.y, q.a.y, .5), k: q.j.k }], [26, 25, 22], COR.calca, es, COR.calcaEsc);
    if (canelaAtras) { canela(); tubo(g, [q.h, q.j, { x: mix(q.j.x, q.a.x, .42), y: mix(q.j.y, q.a.y, .42), k: q.j.k }], [26, 25, 22], COR.calca, es, COR.calcaEsc); coxa(); } else { pano(); coxa(); canela(); }
  };

  // bracos de fora: manga curta de pano cru, braco nu e uma munhequeira de couro
  const bracos = E.bracos.slice().sort((a, b) => (a.b.espada || 0) - (b.b.espada || 0) || a.d - b.d), desenhaBraco = q => {
    const es = !P.ordem && q.longe && perfil > .3, dir = atan2(q.p.y - q.e.y, q.p.x - q.e.x), tras = q.p.d < q.e.d - 8;
    const punho = () => { if (q.b.martelo) martelo(g, q.c, q.t, es); if (q.b.tenaz) tenaz(g, q.c, q.t, es); if (q.b.espada) espada(g, q.c, q.t, es, q.b.brilho || 0); mao(g, q.p, dir, q.b.mao || 'solta', q.espelho, es, q.b.abre, q.curto); };
    const munheca = () => { if (q.i) return; noOsso(g, q.e, q.p, (l, luz) => { const k = q.p.k, a = l * .66, b = l + 1 * k, r0 = 13.6 * k, r1 = 12.6 * k; g.beginPath(); g.moveTo(-r0, a); g.lineTo(r0, a); g.lineTo(r1, b); g.quadraticCurveTo(0, b + 6 * k, -r1, b); g.closePath(); g.fillStyle = tinta(g, COR.couro, 13 * k, luz, es); g.fill(); g.strokeStyle = tom(COR.couroEsc, es); g.lineWidth = 1.4 * k; g.stroke(); if (l > 30 * k) { g.lineCap = 'butt'; risca(g, tom(COR.couroEsc, es), 3 * k, [[-13 * k, l * .84], [13 * k, l * .84]], .8); g.fillStyle = tom(COR.ouro, es); g.fillRect(-4 * k, l * .84 - 4 * k, 8 * k, 8 * k); } }); };
    const braco = () => { tubo(g, [q.o, q.e, q.p], [17.5, 14.8, 11.6], COR.luva, es, COR.luvaDobra); munheca(); }, manga = () => noOsso(g, q.o, q.e, (l, luz) => { const k = q.o.k, a = max(l * .40, 12 * k), r = 21.5 * k, b = 21 * k; g.beginPath(); g.arc(0, 0, r, PI, 0); g.lineTo(b, a); g.quadraticCurveTo(0, a + 8 * k * min(1, l / (60 * k)), -b, a); g.closePath(); g.fillStyle = tinta(g, COR.tunica, 21 * k, luz, es); g.fill(); g.strokeStyle = tom(COR.costura, es); g.globalAlpha = .75; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(-r, 0); g.lineTo(-b, a); g.quadraticCurveTo(0, a + 8 * k * min(1, l / (60 * k)), b, a); g.lineTo(r, 0); g.stroke(); g.globalAlpha = .5; g.beginPath(); g.moveTo(-b, a - 6 * k); g.quadraticCurveTo(0, a + 2 * k, b, a - 6 * k); g.stroke(); g.globalAlpha = 1; });
    if (tras) { punho(); braco(); manga(); } else { braco(); manga(); punho(); }
  };

  // tronco
  const noTronco = fn => { const k = (quadril.k + topo.k) / 2; g.save(); g.transform(cos(giroT) * k, sin(giroT) * k, (quadril.x - topo.x) / TRONCO, (quadril.y - topo.y) / TRONCO, quadril.x, quadril.y); fn(); g.restore(); };
  const volta = (a, r = 1) => { const x = 52 * sin(a * RAD), z = 38 * cos(a * RAD); return { x: (x * C + z * S) * r, f: (z * C - x * S) / 38 }; };
  const fita = (a0, y0, a1, y1, w, cor, al = 1) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.globalAlpha = al; g.beginPath(); let on = false; for (let i = 0; i <= 24; i++) { const q = volta(mix(a0, a1, i / 24)), y = mix(y0, y1, i / 24); if (q.f < -.06) { on = false; continue; } on ? g.lineTo(q.x, y) : g.moveTo(q.x, y); on = true; } g.stroke(); g.globalAlpha = 1; };
  // pedaco de pano preso em volta do corpo: borda de cima e de baixo, cada uma [meia abertura em graus, altura]
  const pano = (cima, baixo, centro = 0) => { const P2 = [], lado = ([m, y], s) => { for (let i = 0; i <= 16; i++) { const q = volta(centro + mix(-m, m, s > 0 ? i / 16 : 1 - i / 16)); if (q.f > -.04) P2.push([q.x, y]); } }; lado(cima, 1); lado(baixo, -1); return P2; };
  const AV = AVENTAL.mostra, corAv = (a, b) => { const d = g.createLinearGradient(-55, a, 60, b); d.addColorStop(0, COR.avental[0]); d.addColorStop(1, COR.avental[1]); return d; };
  const desenhaTronco = () => noTronco(() => {
    const hw = mix(53, 41, perfil), sh = mix(55, 36, perfil), cv = mix(-8, 8, perfil), F = new Path2D(); F.moveTo(-hw, 2); F.lineTo(-sh + 3, -70); F.lineTo(-sh, -128); F.lineTo(-sh - 1, -188); F.bezierCurveTo(-sh - 1, -208, -sh + cv, -216.5, -sh + cv + 14, -218); F.lineTo(-19, -221); F.lineTo(19, -221); F.lineTo(sh - cv - 14, -218); F.bezierCurveTo(sh - cv, -216.5, sh + 1, -208, sh + 1, -188); F.lineTo(sh, -128); F.lineTo(sh - 3, -70); F.lineTo(hw, 2); F.closePath();
    const d = g.createLinearGradient(-50, -220, 60, 0); d.addColorStop(0, COR.tunica[0]); d.addColorStop(1, COR.tunica[1]); g.fillStyle = d; g.fill(F); g.save(); g.clip(F);
    for (const s of [-1, 1]) { fita(s * 90, -186, s * 90, 0, 1.8, COR.costura, .55); fita(s * 34, -60, s * 26, 2, 2, COR.costura, .45); fita(s * 60, -150, s * 44, -116, 2, COR.costura, .4); fita(180 + s * 34, -186, 180 + s * 24, -30, 1.8, COR.costura, .4); }
    // decote em V com a pele aparecendo e o cordao cruzado
    { const L = []; for (const [a, y] of [[-30, -224], [-21, -206], [-11, -184], [0, -163], [11, -184], [21, -206], [30, -224]]) { const q = volta(a); if (q.f > 0) L.push([q.x, y]); } if (L.length > 2) { forma(g, COR.luva[1], L); g.strokeStyle = COR.costura; g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath(); L.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); const pt = (a, y) => { const q = volta(a); return q.f > .05 ? [q.x, y] : null; }, cord = (a, b) => { if (!a || !b) return; g.strokeStyle = '#8f4a34'; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }; for (const [y, a] of [[-203, 22], [-187, 15]]) { cord(pt(-a, y), pt(a - 5, y + 14)); cord(pt(a, y), pt(-a + 5, y + 14)); } const q = pt(0, -166); if (q) { g.lineWidth = 2.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...q); g.quadraticCurveTo(q[0] + s * 9, q[1] + 6, q[0] + s * 7, q[1] + 24); g.stroke(); } } } }
    if (AV) {
      for (const s of [-1, 1]) { fita(s * 36, -132, s * 58, -222, 10.5, COR.couroEsc); fita(s * 36, -132, s * 58, -222, 7.6, COR.couro[0]); fita(180 + s * 58, -222, 180 - s * 46, -12, 10.5, COR.couroEsc); fita(180 + s * 58, -222, 180 - s * 46, -12, 7.6, COR.couro[1]); }
      const B = pano([42, -138], [72, 2]); if (B.length > 3) { forma(g, corAv(-140, 0), B); g.strokeStyle = COR.couroEsc; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); B.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.stroke(); g.setLineDash([6, 4]); fita(-38, -130, 38, -130, 1.8, COR.aventalLuz, .9); for (const s of [-1, 1]) fita(s * 38, -130, s * 66, -18, 1.8, COR.aventalLuz, .8); g.setLineDash([]); for (const s of [-1, 1]) { const q = volta(s * 37); if (q.f > .1) { g.fillStyle = COR.ouro; g.beginPath(); g.ellipse(q.x, -130, 4.6 * max(.4, q.f), 4.6, 0, 0, 7); g.fill(); } }
        // simbolo da brasa gravado no couro
        const q = volta(0); if (q.f > .2) { g.save(); g.translate(q.x, -84); g.scale(q.f * .17, .17); for (const [k, c] of [[1, '#e2702c'], [.5, '#ffc766']]) { g.save(); g.translate(0, 90 * (1 - k)); g.scale(k, k); g.fillStyle = c; g.fill(new Path2D('M0 -180 C25 -95 120 -60 108 45 C98 130 40 160 0 160 C-50 160 -108 120 -108 40 C-106 -15 -70 -40 -58 -95 C-30 -70 -25 -50 -22 -25 C5 -70 12 -120 0 -180 Z')); g.restore(); } g.restore(); } } }
    g.restore(); g.strokeStyle = COR.costura; g.globalAlpha = .6; g.lineWidth = 1.4; g.stroke(F); g.globalAlpha = 1;
    { const bx = mix(55, 43, perfil); g.lineCap = 'butt'; for (const [c, w] of [[COR.couroEsc, 15], [COR.couro[1], 11.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-bx, -12); g.quadraticCurveTo(0, -6, bx, -12); g.stroke(); } const q = volta(180); if (q.f > .2) { g.strokeStyle = COR.couroEsc; g.lineCap = 'round'; for (const [c, w] of [[COR.couroEsc, 8], [COR.couro[0], 5.2]]) { g.strokeStyle = c; g.lineWidth = w; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(q.x, -9); g.bezierCurveTo(q.x + s * 14, -26, q.x + s * 30, -14, q.x + s * 2, -8); g.stroke(); g.beginPath(); g.moveTo(q.x, -8); g.quadraticCurveTo(q.x + s * 8, 12, q.x + s * 11, 34); g.stroke(); } } } const f = volta(74, 1.05); if (f.f > .12) { const w = 13 * (.5 + .5 * f.f); g.fillStyle = COR.couroEsc; g.beginPath(); g.roundRect(f.x - w - 1.5, -10, w * 2 + 3, 35, 7); g.fill(); g.fillStyle = COR.couro[0]; g.beginPath(); g.roundRect(f.x - w, -9, w * 2, 32, 6); g.fill(); g.fillStyle = COR.couroEsc; g.fillRect(f.x - w, 1, w * 2, 2); } }
  });
  // saia do avental: acompanha as duas coxas
  const saia = () => {
    if (!AV) return; const cima = [], baixo = [], K = pernas.slice().sort((a, b) => a.i - b.i).map(q => q.H3.map((v, i) => mix(v, q.J3[i], .86))); for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, a = u * 70 * RAD, s = lim((u + 1) / 2 * 1.6 - .3, 0, 1), w = s * s * (3 - 2 * s), z = mix(K[0][2], K[1][2], w) - raiz[2], y = mix(K[0][1], K[1][1], w); cima.push(tela(tronco([54 * sin(a), 6, 40 * cos(a)]))); baixo.push(tela([raiz[0] + 66 * sin(a), y, raiz[2] + max(z * .92, -14) + 46 * cos(a)])); }
    const k = quadril.k, H = contorno([...cima, ...baixo].map(q => [q.x, q.y])); g.beginPath(); H.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); const [x0, y0] = cin(-55, 0), [x1, y1] = cin(60, 120), d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, COR.avental[0]); d.addColorStop(1, COR.avental[1]); g.fillStyle = deCostas ? COR.avental[1] : d; g.lineJoin = 'round'; g.fill(); g.strokeStyle = COR.couroEsc; g.lineWidth = 2.6 * k; g.stroke(); if (deCostas) return; g.save(); g.clip();
    const linha = (P2, cor, w, al, tr) => { g.strokeStyle = cor; g.lineWidth = w * k; g.globalAlpha = al; if (tr) g.setLineDash([6 * k, 4 * k]); g.beginPath(); P2.forEach(q => g.lineTo(q.x, q.y)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }, meio = (i, v) => ({ x: mix(cima[i].x, baixo[i].x, v), y: mix(cima[i].y, baixo[i].y, v) });
    const frente = i => cima[i].d > quadril.d - 2 * k, cols = [...Array(15).keys()].filter(frente); if (cols.length > 2) { linha(cols.map(i => meio(i, .92)), COR.aventalLuz, 1.8, .9, 1); for (const i of [4, 10]) if (frente(i)) linha([meio(i, .30), meio(i, 1)], COR.couroEsc, 2, .5); const b = cols.filter(i => i >= 4 && i <= 10); if (b.length > 3) { const bol = [...b.map(i => meio(i, .18)), ...b.slice().reverse().map(i => meio(i, .52))]; g.fillStyle = COR.couro[1]; g.beginPath(); bol.forEach(q => g.lineTo(q.x, q.y)); g.closePath(); g.fill(); g.strokeStyle = COR.couroEsc; g.lineWidth = 2 * k; g.stroke(); linha(b.map(i => meio(i, .23)), COR.aventalLuz, 1.6, .9, 1); if (frente(7)) linha([meio(7, .18), meio(7, .52)], COR.couroEsc, 1.8, .8); } } g.restore();
  };
  const cab = tela(soma(tronco([0, TRONCO, 0]), [P.cabeca.dx || 0, CABECA - (P.cabeca.desce || 0) + 4, (P.cabeca.frente || 0) + P.lean * 14])), rosto = { ...P.cabeca, giro: yaw + (P.cabeca.yaw || 0) };
  const pescoco = () => noOsso(g, { x: mix(cab.x, topo.x, .3), y: cab.y + 40 * cab.k }, { x: topo.x, y: topo.y + 8 * esc }, l => { const w = 21 * topo.k; g.fillStyle = COR.rostoSombra[1]; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.lineTo(w * 1.2, l); g.quadraticCurveTo(0, l + 9 * topo.k, -w * 1.2, l); g.fill(); });
  // gola da camisa: por tras sobe no pescoco, na frente abre para o decote
  const gola = () => noTronco(() => { const m = mix(1, .84, perfil), y = deCostas ? -212 : mix(-222, -214, perfil); g.lineCap = 'round'; for (const [c, w] of [[COR.costura, 9], [COR.tunica[0], 6]]) { g.strokeStyle = c; g.lineWidth = w; if (deCostas || perfil > .55) { g.beginPath(); g.moveTo(-31 * m, -221); g.quadraticCurveTo(S * 6, y + 6, 31 * m, -221); g.stroke(); } else for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 33 * m, -221); g.lineTo(s * 27 * m + S * 8, -217); g.stroke(); } } });

    const tras = q => P.ordem ? P.ordem[q.i] < 0 : q.d < 0, atras = bracos.filter(tras), naFrente = bracos.filter(q => !tras(q)), sobreRosto = q => q.p.y < cab.y + 110 * esc; 
  if (deCostas) saia(); desenhaPerna(pernas[0], true); if (P.antesDosBracos) P.antesDosBracos(); atras.forEach(desenhaBraco); desenhaPerna(pernas[1], false); desenhaTronco();
  if (deCostas) { naFrente.forEach(desenhaBraco); pescoco(); gola(); cabeca(g, cab, rosto); }
  else { saia(); pescoco(); gola(); naFrente.filter(q => !sobreRosto(q)).forEach(desenhaBraco); cabeca(g, cab, rosto); naFrente.filter(sobreRosto).forEach(desenhaBraco); }
}
window.Boneco = { desenhar, montar, AVENTAL, MASCARA, braco: (P, cx, chao, esc) => montar(P, cx, chao, esc).bracos, COR, giraX, giraY, giraZ, COXA, CANELA, BRACO, ANTE, TORNOZELO, OMBRO_X, OMBRO_Y, TRONCO, CABECA, LAMINA: LAMINA * GRANDE, DIST, OLHO, RAD, mix, lim, norm };
})();
