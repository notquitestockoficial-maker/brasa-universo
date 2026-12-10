// Logotipo do Brasa: letras proprias, cortadas como lamina e em metal quente, e o simbolo da chama com a pedra de brasa dentro.
// Logo.desenha(g, cx, cy, larg, { t, letras: [0..1 x5], simbolo: 0..1, brilho: posicao da luz que passa }) desenha centrado em cx, cy.
window.Logo = (() => {
const { sin, cos, PI, min, max } = Math, lim = (v, a = 0, b = 1) => max(a, min(b, v)), suave = u => { u = lim(u); return u * u * (3 - 2 * u); };
// cada letra: contorno e buracos, em quadro de 100 de altura
const LETRAS = [
  { x: 0, f: [[[-6, -4], [50, 0], [67, 15], [67, 36], [57, 48], [73, 61], [73, 84], [54, 101], [-12, 106], [5, 88], [5, 12]], [[26, 19], [43, 19], [47, 24], [47, 35], [42, 40], [26, 40]], [[26, 58], [46, 58], [52, 64], [52, 76], [46, 82], [26, 82]]] },
  { x: 82, f: [[[-5, 0], [51, 0], [68, 16], [68, 42], [54, 57], [76, 92], [92, 124], [56, 104], [33, 62], [26, 62], [26, 92], [33, 101], [-5, 101], [4, 90], [4, 11]], [[26, 19], [44, 19], [48, 24], [48, 38], [43, 44], [26, 44]]] },
  { x: 160, f: [[[-4, 101], [29, 6], [42, -14], [57, 6], [90, 101], [61, 101], [67, 92], [43, 30], [20, 92], [27, 101]]] },
  { x: 254, f: [[[76, -6], [62, 20], [24, 19], [21, 23], [21, 35], [25, 40], [54, 40], [70, 55], [70, 85], [54, 101], [-8, 106], [8, 81], [45, 82], [49, 78], [49, 64], [45, 60], [14, 59], [0, 45], [0, 15], [15, 0]]] },
  { x: 328, f: [[[-4, 101], [29, 6], [42, -14], [57, 6], [86, 86], [112, 108], [64, 104], [67, 92], [43, 30], [20, 92], [27, 101]]] }];
const LARG = 430, trajeto = F => { const p = new Path2D(); for (const L of F) { L.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); } return p; }; for (const l of LETRAS) l.p = trajeto(l.f);
// rachaduras de brasa na parte de baixo
const RACHA = [[[8, 70], [16, 78], [12, 88], [22, 98]], [[60, 60], [66, 72], [58, 84], [64, 98]], [[36, 88], [44, 94], [52, 90]], [[70, 70], [76, 82], [70, 96]], [[14, 46], [22, 52], [16, 62]], [[80, 84], [88, 96]], [[2, 84], [10, 94]]];
const chama = (g, e = 1) => { g.beginPath(); g.moveTo(0, 62 * e); g.bezierCurveTo(-58 * e, 58 * e, -70 * e, 4 * e, -40 * e, -34 * e); g.bezierCurveTo(-37 * e, -14 * e, -28 * e, -8 * e, -20 * e, -10 * e); g.bezierCurveTo(-34 * e, -52 * e, -4 * e, -76 * e, 6 * e, -112 * e); g.bezierCurveTo(14 * e, -82 * e, 40 * e, -66 * e, 38 * e, -30 * e); g.bezierCurveTo(46 * e, -34 * e, 49 * e, -42 * e, 49 * e, -52 * e); g.bezierCurveTo(72 * e, -18 * e, 66 * e, 56 * e, 0, 62 * e); g.closePath(); };
function metal(g, pinta, y0, y1) { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, '#fff6cf'); d.addColorStop(.28, '#ffcf5c'); d.addColorStop(.52, '#ff9130'); d.addColorStop(.56, '#f4601f'); d.addColorStop(1, '#a81c18'); g.fillStyle = d; pinta(); }

function letra(g, l, n, t, k) {
  const p = l.p; g.lineJoin = 'miter'; g.miterLimit = 4;
  // corpo grosso para baixo
  for (let i = 12; i >= 0; i--) { g.save(); g.translate(0, i * .95); g.fillStyle = g.strokeStyle = i > 9 ? '#1a070c' : `rgb(${92 - i * 5},${26 - i},${24 - i})`; g.lineWidth = 7; g.stroke(p); g.fill(p, 'evenodd'); g.restore(); }
  g.strokeStyle = '#2a0a0e'; g.lineWidth = 8; g.stroke(p); g.strokeStyle = '#ffb04a'; g.lineWidth = 3.4; g.stroke(p); metal(g, () => g.fill(p, 'evenodd'), -8, 106);
  g.save(); g.clip(p, 'evenodd');
  // quina lapidada: claro em cima, escuro embaixo
  g.lineWidth = 9; g.strokeStyle = 'rgba(120,16,14,.55)'; g.save(); g.translate(-1.6, -2.6); g.stroke(p); g.restore(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,240,190,.85)'; g.save(); g.translate(1.3, 2.3); g.stroke(p); g.restore();
  // brasas acesas pulsando nas rachaduras
  const pu = .65 + .35 * sin(t * 4 + n * 1.7); for (const r of RACHA) { for (const [c, w] of [['#5a0c10', 4.4], [`rgba(255,${Math.round(170 + 60 * pu)},90,${.55 + .45 * pu})`, 1.7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); } }
  // calor: a letra nasce branca e esfria
  if (k < 1) { g.fillStyle = `rgba(255,250,225,${1 - k})`; g.fillRect(-30, -40, 170, 190); } g.restore();
}
function simbolo(g, t, k) {
  // aro partido com pontas de lamina
  g.save(); g.rotate(.06 * sin(t * .9)); for (const [r, w, c] of [[92, 22, '#1a070c'], [92, 15, '#ffb04a'], [92, 11, '#d8431f']]) { g.strokeStyle = c; g.lineWidth = w; for (const [a, b] of [[-.36 * PI, .46 * PI], [.54 * PI, 1.36 * PI]]) { g.beginPath(); g.arc(0, 0, r, a, a + (b - a) * k); g.stroke(); } } g.restore();
  g.save(); g.translate(0, 18); const b = 1 + .025 * sin(t * 7); g.scale(1.02, b * lim(k * 1.2)); g.translate(0, 7); g.fillStyle = '#1a070c'; chama(g, 1.14); g.fill(); g.translate(0, -7); g.lineWidth = 5; g.strokeStyle = '#ffb04a'; chama(g, 1.03); g.stroke(); metal(g, () => { chama(g, 1.03); g.fill(); }, -112, 64);
  g.save(); g.translate(2, 24 + sin(t * 9) * 1.5); g.scale(.62, .62 + .03 * sin(t * 11)); const d = g.createLinearGradient(0, -110, 0, 60); d.addColorStop(0, '#ffe07a'); d.addColorStop(1, '#fff8dc'); g.fillStyle = d; chama(g, 1); g.fill(); g.restore();
  // pedra de brasa lapidada no meio da chama
  g.translate(0, 22); g.scale(1.06, 1.06); const faces = [['#3a0d12', [[0, -35], [25, 0], [0, 35], [-25, 0]]], ['#ffb347', [[0, -28], [0, -5], [-9, 0], [-19, 0]]], ['#f26a24', [[0, -28], [19, 0], [9, 0], [0, -5]]], ['#d23c1c', [[-19, 0], [-9, 0], [0, 6], [0, 28]]], ['#8e1a18', [[19, 0], [0, 28], [0, 6], [9, 0]]], [`rgba(255,246,214,${.75 + .25 * sin(t * 5)})`, [[0, -5], [9, 0], [0, 6], [-9, 0]]]]; for (const [c, F] of faces) { g.fillStyle = c; g.beginPath(); for (const [x, y] of F) g.lineTo(x, y); g.closePath(); g.fill(); } g.restore();
}
function desenha(g, cx, cy, larg, o = {}) {
  const t = o.t || 0, e = larg / LARG, L = o.letras || [1, 1, 1, 1, 1], s = o.simbolo ?? 1; g.save(); g.translate(cx, cy); g.scale(e, e);
  // clarao atras de tudo
  const f = o.clarao ?? 1; if (f > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.scale(1, .62); const d = g.createRadialGradient(0, 0, 10, 0, 0, 330); d.addColorStop(0, `rgba(255,110,40,${.55 * f})`); d.addColorStop(.5, `rgba(200,50,25,${.22 * f})`); d.addColorStop(1, 'rgba(120,20,20,0)'); g.fillStyle = d; g.fillRect(-340, -340, 680, 680); g.restore(); }
  if (s > 0) { g.save(); g.translate(0, -118); const q = .78 * (1 + .5 * (1 - suave(s)) ** 2); g.scale(q, q); g.globalAlpha = lim(s * 3); simbolo(g, t, suave(s)); g.restore(); }
  LETRAS.forEach((l, i) => { const k = L[i]; if (k <= 0) return; const v = lim(k * 2.2), q = 1 + 1.5 * (1 - v) ** 3; g.save(); g.globalAlpha = lim(k * 6); g.translate(-LARG / 2 + l.x + 40 + 6, 50); g.scale(q, q); g.translate(-40, -50); g.translate(0, 18); letra(g, l, i, t, lim((k - .4) / .6)); g.restore(); });
  // luz que passa pelas letras
  if (o.brilho !== undefined && o.brilho > 0 && o.brilho < 1) { const x = -260 + 560 * o.brilho; LETRAS.forEach((l, i) => { if (L[i] < .9) return; g.save(); g.translate(-LARG / 2 + l.x + 6, 18); g.clip(l.p, 'evenodd'); g.translate(LARG / 2 - l.x - 6, -18); g.globalCompositeOperation = 'lighter'; const d = g.createLinearGradient(x - 46, 0, x + 46, 26); d.addColorStop(0, 'rgba(255,240,200,0)'); d.addColorStop(.5, 'rgba(255,245,215,.9)'); d.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = d; g.fillRect(x - 60, -60, 120, 260); g.restore(); }); }
  g.restore();
}
return { desenha, chama };
})();
