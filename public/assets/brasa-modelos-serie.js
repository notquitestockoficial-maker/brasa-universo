// Arte e movimento dos modelos de referência do Guardião e do Ferreiro.
// Somente os desenhos e as poses são incorporados ao jogo.

// Guardiao de pedra, 2D chapado no mesmo sistema do lobo: o esqueleto vive em x = lado, y = altura, z = para onde ele olha,
// e cada pedra e pintada chapada, entao o mesmo movimento serve de frente, de lado e de costas.
// Guardiao.desenhar(ctx, pose, cx, chao, escala, t). Em cena, pose.vista poe cada ponto no lugar certo da camera.
const Guardiao = (() => {
const { PI, sin, cos, abs, min, max, hypot, sqrt, sign } = Math, RAD = PI / 180, mix = (a, b, k) => a + (b - a) * k, lim = (v, a = 0, b = 1) => max(a, min(b, v)), DIST = 1500, OLHO = 330;
const COR = { linha: '#231f2c', junta: '#2a2431', musgo: ['#5f7f3a', '#8bab4b', '#3d5a2e'], brasa: '#ff8a2e', brasaLuz: '#ffd98a', brasaEsc: '#c9401a', TONS: [['#a7a1af', '#847e90', '#5a5568'], ['#9d98ab', '#7a7589', '#524e62'], ['#b0a7ab', '#8c8389', '#625a64'], ['#989aa9', '#757688', '#4f5063']] };
const norm = v => { const l = hypot(...v) || 1; return v.map(q => q / l); }, soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const giraX = ([x, y, z], a) => [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)], giraY = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)], giraZ = ([x, y, z], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
const casco = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const m = L => { const r = []; for (const p of L) { while (r.length > 1 && (r.at(-1)[0] - r.at(-2)[0]) * (p[1] - r.at(-2)[1]) - (r.at(-1)[1] - r.at(-2)[1]) * (p[0] - r.at(-2)[0]) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...m(P), ...m(P.slice().reverse())]; };
const sorte = n => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
function dobra(a, b, l1, l2, polo) { let d = soma(b, a, -1), D = hypot(...d); const m = l1 + l2 - .5, n = abs(l1 - l2) + 1; if (D > m) { d = d.map(v => v * m / D); b = soma(a, d); D = m; } D = max(D, n); const e = norm(d), q = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - q * q)), p = norm(soma(polo, e, -dot(polo, e))); return { j: soma(soma(a, e, q), p, h), b }; }

// pontos de uma pedra: caixa de cantos gastos, torta do seu jeito
const FORMA = {}, forma = (s, p = 3.6) => FORMA[s + '|' + p] ??= Array.from({ length: 44 }, (_, i) => { const y = 1 - 2 * (i + .5) / 44, r = sqrt(1 - y * y), a = i * 2.39996 + s, d = [r * cos(a), y, r * sin(a)], q = (abs(d[0]) ** p + abs(d[1]) ** p + abs(d[2]) ** p) ** (-1 / p) * (.93 + .13 * sorte(i * 3.1 + s * 17)); return d.map(v => v * q); });
// ponto na casca: face f (frente), t (tras), d, e (lados), c (cima); u, v de -1 a 1
const CASCA = { f: (u, v, w) => [u, v, w], t: (u, v, w) => [-u, v, -w], d: (u, v, w) => [w, v, -u], e: (u, v, w) => [-w, v, u], c: (u, v, w) => [u, w, -v] }, NOR = { f: [0, 0, 1], t: [0, 0, -1], d: [1, 0, 0], e: [-1, 0, 0], c: [0, 1, 0] };

// Brasa Viva: pedra de fogo, com o calor andando por dentro. r em pontos da tela
function brasa(g, x, y, r, t, f = 1) {
  const pul = 1 + .05 * sin(t * 2.6) + .025 * sin(t * 7.3); g.save(); g.translate(x, y);
  const h = g.createRadialGradient(0, 0, r * .5, 0, 0, r * 3.4 * pul); h.addColorStop(0, `rgba(255,150,50,${.62 * f})`); h.addColorStop(.4, `rgba(255,96,24,${.22 * f})`); h.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = h; g.globalCompositeOperation = 'source-atop'; g.beginPath(); g.arc(0, 0, r * 3.4 * pul, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  const L = [[-.50, -.86], [.28, -1.02], [.92, -.36], [.80, .52], [.10, 1.05], [-.72, .66], [-1.0, -.12]].map(p => p.map(v => v * r)), c = [.04 * r, -.08 * r], M = [[-.30, -.46], [.22, -.50], [.50, -.06], [.36, .38], [-.02, .50], [-.44, .26], [-.50, -.14]].map(p => p.map(v => v * r)), fc = ['#ffb347', '#ff9a35', '#f4701f', '#d94a17', '#c93d15', '#e65a1b', '#ff8a2e'];
  g.lineJoin = 'round'; for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; g.fillStyle = g.strokeStyle = fc[i]; g.lineWidth = r * .03; g.beginPath(); for (const p of [L[i], L[j], M[j], M[i]]) g.lineTo(...p); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); M.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = '#ffc14f'; g.fill(); g.save(); g.clip(); for (const [cor, e, v] of [['#ffe08a', .46, 1.7], ['#fff6cf', .27, 2.3]]) { g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 2 * PI, q = r * e * (1 + .20 * sin(a * 3 + t * v) + .14 * sin(a * 2 - t * v * 1.6)); g.lineTo(c[0] + cos(a) * q + r * .06 * sin(t * v), c[1] + sin(a) * q * 1.1); } g.fill(); } g.restore();
  g.strokeStyle = '#7c1f0e'; g.lineWidth = r * .07; g.beginPath(); L.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); g.strokeStyle = 'rgba(255,246,214,.9)'; g.lineWidth = r * .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.50 * r, -.66 * r); g.lineTo(-.02 * r, -.78 * r); g.stroke(); g.restore();
}

const BR = [176, 178], PE = [124, 122];
function montar(P, cx, chao, esc) {
  const yaw = P.yaw, alto = P.vista ? P.vista.alto || 0 : 0, tela = v => { const [x, y, z] = giraY(v, yaw); if (P.vista) return P.vista.poe(x, y, z); const k = DIST / (DIST - z); return { x: cx + x * k * esc, y: chao - (OLHO + (y - OLHO) * k) * esc, k: k * esc, d: z }; }, ver = n => { const q = giraY(n, yaw); return q[2] * cos(alto) + q[1] * sin(alto); };
  const raiz = [P.x, P.alt, P.z], r1 = v => giraZ(giraX(v, P.inc * .45), P.rola * .5), r2 = v => giraZ(giraX(giraY(v, P.gira), P.inc), P.rola), bacia = v => soma(raiz, r1(v)), N = soma(raiz, r1([0, 52, 4])), tr = v => soma(N, r2(v)), C0 = tr([0, 306, 100]), cab = v => soma(C0, giraY(giraX(giraZ(v, P.cab.tilt), P.cab.nod + P.inc * .25), P.cab.yaw + P.gira)), rc = v => soma(cab(v), C0, -1);
  const bracos = [0, 1].map(i => { const s = i ? 1 : -1, b = P.bracos[i], O = tr([s * 206, 238 + (b.sobe || 0), 4]), D = dobra(O, [b.x, b.y, b.z], BR[0], BR[1], [s * .9, -.12, -.75]); return { i, s, O, J: D.j, M: D.b, ab: b.ab, gi: b.gi, dobra: b.dobra }; }), pernas = [0, 1].map(i => { const s = i ? 1 : -1, b = P.pernas[i], O = bacia([s * 84, -22, 0]), D = dobra(O, [b.x, b.y + 58, b.z], PE[0], PE[1], [s * .34, .18, 1]); return { i, s, O, J: D.j, T: D.b, pe: b.pe, vira: b.vira }; });
  return { tela, ver, raiz, bacia, r1, tr, r2, cab, rc, C0, N, bracos, pernas, PEITO: tr([0, 168, 138]), olhoZ: v => giraY(v, yaw)[2] };
}

function desenhar(g, P, cx, chao, esc, t = 0) {
  const es = P.noite || 0, noite = c => es ? '#' + [1, 3, 5].map((i, k) => Math.round(mix(parseInt(c.slice(i, i + 2), 16), [16, 14, 44][k], es)).toString(16).padStart(2, '0')).join('') : c, E = montar(P, cx, chao, esc), { tela, ver } = E, B = [], fogo = P.fogo, nucleo = tela(E.PEITO), vivo = P.brasa, poe = (d, fn) => B.push([d, fn]), eixos = r => [r([1, 0, 0]), r([0, 1, 0]), r([0, 0, 1])];
  const nos = (o, A, v) => soma(soma(soma(o, A[0], v[0]), A[1], v[1]), A[2], v[2]);
  // osso: Y acompanha o membro e X fica para o lado
  const osso = (a, b) => { const Y = norm(soma(a, b, -1)), X = norm(soma([1, 0, 0], Y, -Y[0])); return [X, Y, cruz(X, Y)]; };
  const traco = (L, w, f) => { g.lineCap = g.lineJoin = 'round'; const li = (c, e, a) => { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w * e; g.beginPath(); L.forEach(p => g.lineTo(p.x, p.y)); g.stroke(); }; li(COR.linha, 1.5, .85); if (f > .02) { li(COR.brasaEsc, 3.4, .30 * min(1, f)); li(COR.brasa, 1.5, min(1, f)); li(COR.brasaLuz, .62, min(1, f)); } g.globalAlpha = 1; };
  // pedra: o centro, eixos, meias medidas, numero que define o formato. x: { racha, musgo, quente, p }
  // bola: cada pedra do corpo voa para o seu lugar numa esfera, que depois rola. Na coleta as pedras so entram na fila, para pintar da mais longe para a mais perto
  const bola = P.bola || 0, BO = [P.x, 232, P.z]; let fila = null, conta = 0;
  function junto(o, A, m) { const n = conta++, y = 1 - 2 * ((n * 37 % 61) + .5) / 61, r = sqrt(1 - y * y), a = n * 2.39996, d0 = [r * cos(a), y, r * sin(a)], gi = v => giraX(v, P.roda || 0), d = gi(d0), R = max(16, 232 - max(...m) * 1.12), X0 = norm(cruz([.3, 1, .2], d0)), Y0 = cruz(d0, X0), k = lim(bola * 1.5 - .5 * sorte(n + 3)), e = k * k * (3 - 2 * k), o2 = soma(BO, d, R), alto = 60 * sin(PI * e) * (1 - bola * .5), F = [gi(X0), gi(Y0), d]; return [soma(mix3(o, o2, e), [0, alto * sorte(n), 0]), e > .999 ? F : (() => { const X = norm(mix3(A[0], F[0], e)), Yq = mix3(A[1], F[1], e), Y = norm(soma(Yq, X, -dot(Yq, X))); return [X, Y, cruz(X, Y)]; })()]; }
  function pedra(o, A, m, s, x = {}) { if (fila) { const [o2, A2] = junto(o, A, m); fila.push([dz(o2), () => pintaPedra(o2, A2, m, s, x)]); } else pintaPedra(o, A, m, s, x); }
  function pintaPedra(o, A, m, s, x = {}) {
    const na = (u, v, f, k = 1) => { const p = x.p || 3.6, w = max(0, 1 - abs(u) ** p - abs(v) ** p) ** (1 / p) * k, q = CASCA[f](u, v, w); return nos(o, A, [q[0] * m[0], q[1] * m[1], q[2] * m[2]]); }, nor = f => nos([0, 0, 0], A, NOR[f]);
    const Q = forma(s, x.p).map(d => tela(nos(o, A, [d[0] * m[0], d[1] * m[1], d[2] * m[2]]))), L = casco(Q.map(p => [p.x, p.y])), k = tela(o).k, xs = L.map(p => p[0]), ys = L.map(p => p[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), w = x1 - x0, h = y1 - y0, T = COR.TONS[s % 4].map(noite), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const c = new Path2D(); L.forEach(p => c.lineTo(...p)); c.closePath(); const copia = (e, dx, dy) => { g.beginPath(); L.forEach(([a, b]) => g.lineTo(mx + (a - mx) * e + dx * w, my + (b - my) * e + dy * h)); g.closePath(); g.fill(); };
    g.fillStyle = T[2]; g.fill(c); g.save(); g.clip(c); g.fillStyle = T[1]; copia(1, -.07, -.15); g.fillStyle = T[0]; copia(.90, -.09, -.40);
    // pintas e lascas
    for (let i = 0; i < 7; i++) { const f = 'ftdec'[(i + s) % 5]; if (ver(nor(f)) < .3) continue; const p = tela(na(mix(-.7, .7, sorte(i + s * 9)), mix(-.7, .7, sorte(i * 5 + s)), f)); g.fillStyle = i % 2 ? 'rgba(40,34,52,.24)' : 'rgba(255,250,255,.14)'; g.beginPath(); g.ellipse(p.x, p.y, (5 + 9 * sorte(i + s * 3)) * k, (4 + 5 * sorte(i + s * 7)) * k, .4, 0, 7); g.fill(); }
    if (fogo > .01 && vivo > .01) { const R = 430 * nucleo.k, d = g.createRadialGradient(nucleo.x, nucleo.y, 0, nucleo.x, nucleo.y, R), fr = (x.quente ?? 1) * lim(.35 + ver(E.r2([0, 0, 1]))) * min(1, fogo) * vivo; d.addColorStop(0, `rgba(255,132,46,${.66 * fr})`); d.addColorStop(.45, `rgba(255,96,34,${.24 * fr})`); d.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = d; g.fillRect(x0, y0, w, h); }
    if (x.dentro) x.dentro(na, nor, k);
    for (const [f, ...R] of x.racha || []) if (ver(nor(f)) > .26) traco(R.map(([u, v]) => tela(na(u, v, f))), 4.6 * k, fogo * (.82 + .18 * sin(t * 2.6 - s)));
    g.restore(); g.strokeStyle = COR.linha; g.lineWidth = 5 * k; g.lineJoin = 'round'; g.stroke(c);
    if (x.musgo) musgo(na, k, s, x.musgo);
    if (x.fora) x.fora(na, nor, k);
  }
  // musgo: capa na parte de cima com a beirada em gomos que escorrem
  function musgo(na, k, s, tam) { const N = 20, borda = [], R = []; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, e = tam * (.82 + .30 * sorte(i * 2 + s)); borda.push(tela(na(cos(a) * e * .95, sin(a) * e * .95, 'c', 1.05))); R.push((10 + 12 * sorte(i + s * 4)) * k); } const C = casco(borda.map(p => [p.x, p.y])), pinta = (cor, dy, e) => { g.fillStyle = cor; g.beginPath(); C.forEach(([x, y]) => g.lineTo(x, y + dy)); g.closePath(); borda.forEach((p, i) => { g.moveTo(p.x + R[i] * e, p.y + dy); g.ellipse(p.x, p.y + dy, R[i] * e, R[i] * e * .9, 0, 0, 7); }); g.fill(); }; pinta(COR.linha, 3 * k, 1.28); pinta(noite(COR.musgo[2]), 2 * k, 1.06); pinta(noite(COR.musgo[0]), -2 * k, .96); g.save(); g.beginPath(); C.forEach(([x, y]) => g.lineTo(x, y)); g.clip(); for (let i = 0; i < 9; i++) { const p = tela(na(mix(-.6, .6, sorte(i + s)) * tam, mix(-.6, .6, sorte(i * 3 + s)) * tam, 'c', 1.05)); g.fillStyle = noite(COR.musgo[1]); g.beginPath(); g.ellipse(p.x, p.y, (9 + 9 * sorte(i)) * k, 5 * k, 0, 0, 7); g.fill(); } g.restore(); }
  // junta escura entre duas pedras, com calor por dentro
  const junta = (a, b, r) => { const p = tela(a), q = tela(b), L = []; for (const c of [p, q]) for (let i = 0; i < 14; i++) L.push([c.x + cos(i * PI / 7) * r * c.k, c.y + sin(i * PI / 7) * r * c.k]); g.fillStyle = COR.junta; g.beginPath(); casco(L).forEach(c => g.lineTo(...c)); g.closePath(); g.fill(); if (fogo > .05) { g.globalAlpha = .55 * min(1, fogo); g.strokeStyle = COR.brasaEsc; g.lineWidth = r * .5 * p.k; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); g.globalAlpha = 1; } };

  if (!P.semSombra) { const p = tela([E.raiz[0], 0, E.raiz[2] + 30]); g.fillStyle = 'rgba(14,10,26,.42)'; g.beginPath(); g.ellipse(p.x, p.y, 300 * p.k, 62 * p.k, 0, 0, 7); g.fill(); }
  const dz = v => E.olhoZ(v), liga = []; // juntas: pintadas antes, atras de todas as pedras

  // ---------- pernas ----------
  for (const q of E.pernas) { const A = osso(q.O, q.J), C = osso(q.J, q.T), cv = v => giraY(giraX(v, q.pe), q.vira), PA = eixos(cv), pe = soma(q.T, cv([0, -30, 26]));
    liga.push([q.O, q.J, 44], [q.J, q.T, 40]); poe(dz(mix3(q.O, q.J, .5)) - 8, () => { pedra(mix3(q.O, q.J, .52), A, [58, 74, 62], 3 + q.i); });
    poe(dz(mix3(q.J, q.T, .5)), () => { pedra(mix3(q.J, q.T, .60), C, [60, 66, 60], 8 + q.i, { racha: [['f', [-.3, .8], [.05, .4], [-.2, .05], [.15, -.4]], [q.i ? 'd' : 'e', [.2, .7], [-.1, .2], [.2, -.3]]] }); });
    poe(dz(q.J) + 22, () => pedra(soma(q.J, A[2], 14), A, [46, 42, 44], 12 + q.i));
    poe(dz(pe) + 6, () => { const planta = () => pedra(pe, PA, [70, 33, 92], 16 + q.i, { p: 4.5 }), fr = ver(PA[2]) > -.1, lad = ver(PA[0]) > 0 ? 1 : -1; if (fr) planta(); for (const x of [-44 * lad, 0, 44 * lad]) pedra(soma(pe, cv([x, -10, 88 - abs(x) * .22])), PA, [25, 23, 26], 20 + (x + 44) / 44, { p: 3 }); if (!fr) planta(); }); }

  if (P.degrau) poe(dz([0, 38, 175]), () => pedra([0, 38, 178], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [86, 39, 62], 85, { p: 6, racha: [] }));
  // ---------- tronco ----------
  const A1 = eixos(E.r1), A2 = eixos(E.r2), ce = dz(E.tr([0, 160, 0]));
  liga.push([E.raiz, E.tr([0, 120, 0]), 74], [E.tr([0, 200, 0]), E.cab([0, 30, -10]), 50]); poe(dz(E.raiz) - 30, () => { pedra(E.raiz, A1, [112, 56, 82], 24); pedra(E.tr([0, 30, 6]), A2, [116, 50, 88], 27, { racha: [['f', [-.7, .3], [-.35, -.1], [-.1, .3], [.3, 0], [.65, .4]]] }); });
  poe(ce, () => pedra(E.tr([0, 168, 0]), A2, [206, 118, 124], 30, { p: 4.2,
    racha: [['f', [-.22, .34], [-.42, .52], [-.50, .78], [-.72, .86]], ['f', [.24, .30], [.48, .36], [.60, .66], [.84, .70]], ['f', [-.22, -.36], [-.48, -.40], [-.60, -.74]], ['f', [.20, -.40], [.36, -.66], [.62, -.70]], ['f', [-.34, 0], [-.66, .06], [-.86, -.14]], ['f', [.34, -.02], [.62, -.12], [.88, .04]], ['t', [-.6, .7], [-.3, .3], [-.36, -.1], [0, -.4], [.1, -.8]], ['t', [-.3, .3], [.2, .4], [.5, .1]], ['d', [-.5, .4], [0, .1], [.4, .3]], ['e', [-.4, .3], [0, .1], [.5, .4]]],
    dentro: (na, nor, k) => { if (ver(nor('f')) < .05) return; // nicho da brasa, com aro talhado
      const aro = (r, cor, n = 8, gi = .39) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + gi, p = tela(na(cos(a) * r * .58, sin(a) * r, 'f')); g.lineTo(p.x, p.y); } g.closePath(); g.fill(); g.strokeStyle = COR.linha; g.lineWidth = 4 * k; g.stroke(); };
      aro(.66, noite('#6a6376')); if (ver(nor('f')) > .4) for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, L = [.50, .62].map(r => tela(na(cos(a) * r * .58, sin(a) * r, 'f'))); traco(L, 4 * k, fogo * vivo * .9); } aro(.46, '#33202a'); },
    fora: (na, nor, k) => { if (bola < .3 && vivo > .02 && ver(nor('f')) > -.25) { const p = tela(soma(E.PEITO, E.r2(P.sai || [0, 0, 0]))); brasa(g, p.x, p.y, 43 * p.k * vivo, t, .5 + .5 * min(1, fogo)); } } }));
  // picareta velha cravada nas costas: de quem tentou antes
  { const a = E.tr([112, 246, -78]), b = E.tr([186, 372, -186]), n = norm(soma(b, a, -1)), l = E.r2([-.75, .1, -.45]); poe(ce + (ver(E.r2([0, 0, -1])) > 0 ? 14 : -14), () => { if (bola > .22) return; const p = tela(a), q = tela(b), k = p.k; g.lineCap = 'round'; for (const [c, w] of [[COR.linha, 20], [noite('#8a5c3a'), 12]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } const F = [[-92, -26, 0], [-40, 8, 10], [0, 12, 12], [40, 8, 10], [92, -26, 0], [40, -10, 10], [0, -8, 12], [-40, -10, 10]].map(([u, v]) => tela(soma(soma(a, n, 22 + v), l, u))); g.fillStyle = noite('#6b6f80'); g.strokeStyle = COR.linha; g.lineWidth = 5 * k; g.lineJoin = 'round'; g.beginPath(); F.forEach(c => g.lineTo(c.x, c.y)); g.closePath(); g.fill(); g.stroke(); }); }

  // ---------- cabeca ----------
  const AC = eixos(E.rc), dc = dz(E.C0) + 34, vf = ver(AC[2]);
  const mandibula = () => { const a = P.boca, cv = v => E.rc(giraX(v, .50 * a)), o = soma(E.cab([0, 6, -8]), cv([0, -30 - 16 * a, 24])); pedra(o, eixos(cv), [66, 31, 62], 33, { p: 4.4, quente: 1.2, fora: () => {} }); };
  const cranio = () => { if (P.boca > .04 && vf > -.1) { const L = [[-50, -16, 60], [50, -16, 60], [50, -44 - 42 * P.boca, 56], [-50, -44 - 42 * P.boca, 56]].map(v => tela(E.cab(v))), d = g.createLinearGradient(0, L[0].y, 0, L[2].y); d.addColorStop(0, '#5a160c'); d.addColorStop(1, fogo > .2 ? '#ff8a2e' : '#33202a'); g.fillStyle = d; g.beginPath(); L.forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fill(); }
    pedra(E.cab([0, 40, 0]), AC, [80, 60, 78], 37, { p: 4, musgo: .72, racha: [['f', [.5, .7], [.36, .3], [.6, 0]], ['d', [0, .5], [.2, 0], [-.1, -.5]], ['t', [-.3, .6], [0, .1], [-.2, -.5]]] }); if (vf < -.15) return;
    const pf = lim((abs(ver(AC[0])) - .45) / .5), lx = mix(33, 60, pf), lz = mix(76, 64, pf);   // de lado o rosto da a volta na pedra
    // olhos: dois ovais acesos dentro do buraco da pedra
    for (const s of [-1, 1]) { const n = norm([s * .30, 0, 1]); if (fila || ver(E.rc(n)) < mix(.08, .3, pf)) continue; const p = tela(E.cab([s * lx, 24, lz])), q = tela(E.cab([s * lx + 18, 24, lz - s * 5])), k = p.k, wx = max(mix(.30, .74, pf), hypot(q.x - p.x, q.y - p.y) / (18 * k)), o = P.olho; g.save(); g.translate(p.x, p.y); g.scale(wx, 1); g.fillStyle = o > .06 ? '#1c1620' : noite('#8f8593'); g.beginPath(); g.ellipse(0, 0, 24 * k, 21 * k, 0, 0, 7); if (o > .06) g.fill();
      if (o > .06) { const h = g.createRadialGradient(0, 0, 0, 0, 0, 46 * k); h.addColorStop(0, `rgba(255,140,40,${.7 * o})`); h.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 46 * k, 0, 7); g.fill(); const ox = P.cab.olhar * 6 * k; for (const [c, e] of [[COR.brasa, 1], [COR.brasaLuz, .66], ['#fff8dc', .34]]) { g.fillStyle = c; g.beginPath(); g.ellipse(ox, 2 * k, 13 * e * k, max(1.5 * k, 17 * e * o * k), 0, 0, 7); g.fill(); } } else { g.strokeStyle = COR.linha; g.lineWidth = 5.5 * k; g.lineCap = 'round'; g.beginPath(); g.arc(0, -10 * k, 21 * k, .45, PI - .45); g.stroke(); } g.restore(); }
    // testa pesada: desce quando fica bravo
    for (const s of [-1, 1]) if (ver(E.rc(norm([s * .4, 0, 1]))) > mix(-.1, .1, pf)) { const cv = v => E.rc(giraZ(v, s * (.05 + .30 * P.bravo))), o = E.cab([s * mix(38, 48, pf), 55 - 10 * P.bravo, mix(66, 52, pf)]); pedra(o, eixos(cv), [45, 16, mix(24, 44, pf)], 41 + (s > 0), { p: 3.2 }); }
    { const o = E.cab([0, 2, 82]); pedra(o, AC, [16, 22, 15], 46, { p: 3 }); } };
  poe(dc, () => { if (vf > 0) { mandibula(); cranio(); } else { cranio(); mandibula(); } });

  // ---------- bracos ----------
  for (const q of E.bracos) { const A = osso(q.O, q.J), C = osso(q.J, q.M), lado = q.i ? 'd' : 'e', fr = norm(soma(q.M, q.J, -1)), mv = [C[0], C[1], C[2]], MO = soma(q.M, fr, 30);
    liga.push([E.tr([q.s * 120, 200, 0]), q.O, 56], [q.O, q.J, 42], [q.J, q.M, 46]); poe(dz(mix3(q.O, q.J, .6)) - 4, () => { pedra(mix3(q.O, q.J, .62), A, [57, 70, 58], 50 + q.i); });
    poe(dz(q.O) + 18, () => { const cv = v => E.r2(giraZ(v, -q.s * .22)); pedra(soma(q.O, E.r2([q.s * 4, 22, 0])), eixos(cv), [94, 82, 98], 54 + q.i * 3, { musgo: q.i ? .62 : .9, racha: [['f', [-.5, .2], [-.1, 0], [0, -.4], [.4, -.5]], [lado, [-.5, .3], [0, .1], [.1, -.4], [.5, -.5]], ['t', [-.4, .2], [0, -.1], [.4, 0]]], fora: q.i ? null : (na, nor, k) => cristais(na, k) }); });
    poe(dz(mix3(q.J, q.M, .5)) + 10, () => { pedra(soma(q.J, fr, 6), C, [50, 46, 50], 61 + q.i); pedra(mix3(q.J, q.M, .58), C, [80, 84, 78], 64 + q.i, { p: 4, racha: [['f', [-.5, .7], [-.2, .3], [-.35, -.1], [0, -.5], [-.1, -.8]], [lado, [.3, .8], [0, .4], [.2, 0], [-.2, -.5]], ['t', [0, .7], [.2, .2], [-.1, -.5]]] }); });
    poe(dz(MO) + 26, () => mao(q, MO, mv, fr)); }
  // mao: palma e quatro dedos grossos; ab 0 = punho fechado, 1 = aberta
  function mao(q, o, A, fr) { const ab = q.ab, cv = v => nos([0, 0, 0], A, giraY(v, q.gi * q.s)), dir = (a, v) => cv(giraX(v, a)), D = []; D.push([o, () => pedra(o, eixos(cv), [66, 44, 52], 68 + q.i, { p: 4 })]);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 44, c0 = -mix(.95, .05, ab), c1 = -mix(2.35, .40, ab), a = soma(o, cv([x, -36, 20])), b = soma(a, dir(c0, [0, -1, 0]), 44), c = soma(b, dir(c1, [0, -1, 0]), 34), e1 = eixos(v => dir(c0, v)), e2 = eixos(v => dir(c1, v)); D.push([mix3(a, b, .5), () => pedra(mix3(a, b, .5), e1, [22, 31, 25], 71 + i, { p: 3.2 })], [c, () => pedra(mix3(b, c, .6), e2, [20, 26, 22], 75 + i, { p: 3 })]); }
    { const a = soma(o, cv([-q.s * 60, -2, 22])), u = norm([-q.s * mix(-.1, .8, ab), -1, mix(.5, .25, ab)]), b = soma(a, cv(u), 34), Y = cv(u.map(v => -v)), X = norm(cruz(Y, cv([0, 0, 1]))), Z = cruz(X, Y); D.push([b, () => pedra(b, [X, Y, Z], [23, 37, 25], 79, { p: 3 })]); }
    D.sort((a, b) => dz(a[0]) - dz(b[0])).forEach(d => d[1]()); }
  // cristais da mina que cresceram no ombro
  function cristais(na, k) { for (const [u, v, l, w, a] of [[-.30, .20, 78, 15, -.34], [.05, .34, 104, 18, -.05], [.34, .10, 62, 14, .30]]) { const p = tela(na(u, v, 'c', .95)), e = l * k, b = w * k; g.save(); g.translate(p.x, p.y); g.rotate(a); g.lineJoin = 'round'; g.fillStyle = '#4fb3c9'; g.strokeStyle = '#1d3a4c'; g.lineWidth = 4 * k; g.beginPath(); for (const c of [[-b, 6 * k], [-b * 1.1, -e * .66], [0, -e], [b * 1.1, -e * .60], [b, 6 * k]]) g.lineTo(...c); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#9be6ec'; g.beginPath(); for (const c of [[-b, 4 * k], [-b * 1.1, -e * .66], [0, -e], [-b * .1, -e * .56], [-b * .1, 4 * k]]) g.lineTo(...c); g.closePath(); g.fill(); g.restore(); } }

  if (P.rocha) { const q = P.rocha, gi = v => giraX(giraZ(v, q.g * .4), q.g), o = [q.x, q.y, q.z], r = q.r; if (r > 4) poe(dz(o) + (q.solta ? 60 : 4), () => pedra(o, eixos(gi), [r, r * .82, r * .9], 90, { p: 3, racha: [['f', [-.5, .3], [-.1, .1], [.1, -.4], [.5, -.5]], ['t', [-.4, .4], [0, 0], [.3, -.5]]] })); }
  if (bola > .001) { fila = []; B.forEach(b => b[1]()); const L = fila; fila = null; const c = tela(BO); g.fillStyle = COR.junta; g.beginPath(); g.arc(c.x, c.y, 196 * lim(bola * 1.6 - .5) * c.k, 0, 7); g.fill(); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); return; }
  liga.sort((a, b) => dz(a[0]) - dz(b[0])).forEach(l => junta(...l));
  B.sort((a, b) => a[0] - b[0]).forEach(b => b[1]());
}
return { desenhar, montar, brasa, COR, DIST, OLHO, RAD, mix, lim };
})();

// Movimentos do guardiao de pedra. Cada um devolve a pose no instante t; medidas no mesmo sistema de guardiao.js.
const GuardiaoMov = (() => {
const { PI, sin, cos, abs, max, min, floor } = Math, mix = (a, b, k) => a + (b - a) * k, lim = (v, a = 0, b = 1) => max(a, min(b, v)), suave = k => { k = lim(k); return k * k * (3 - 2 * k); }, puxa = k => lim(k) ** 3, solta = k => 1 - (1 - lim(k)) ** 3, reta = k => lim(k);
const misturar = (a, b, k) => { if (typeof a === 'number') return mix(a, b ?? a, k); if (Array.isArray(a)) return a.map((v, i) => misturar(v, b[i], k)); const r = {}; for (const c in a) r[c] = c === 'rocha' ? (k < .5 ? a[c] : b[c]) : misturar(a[c], b[c], k); return r; };
const com = (P, o) => { const r = { ...P }; for (const c in o) r[c] = Array.isArray(o[c]) ? P[c].map((v, i) => o[c][i] ? { ...v, ...o[c][i] } : v) : typeof o[c] === 'object' ? { ...P[c], ...o[c] } : o[c]; return r; };
// cena: lista de [comeca, pose, duracao, jeito]
const cena = (L, a) => { let P = L[0][1]; for (const [t, Q, d, j = suave] of L.slice(1)) if (a > t) P = misturar(P, Q, j(lim((a - t) / d))); return P; };
const mao = (x, y, z, o = {}) => ({ x, y, z, ab: .25, gi: 0, sobe: 0, ...o }), pe = (x, y, z, o = {}) => ({ x, y, z, pe: 0, vira: 0, ...o });
const B = { yaw: 0, x: 0, z: 0, alt: 290, inc: .16, gira: 0, rola: 0, fogo: .85, brasa: 1, olho: 1, bravo: .45, boca: 0, some: 0, cab: { yaw: 0, nod: .02, tilt: 0, olhar: 0 }, bracos: [mao(-306, 158, 74), mao(306, 158, 74)], pernas: [pe(-112, 0, 0, { vira: -.22 }), pe(112, 0, 0, { vira: .22 })] };
// dorme sentado, com as costas na parede, as maos largadas no chao e a brasa batendo devagar
const DORME = com(B, { alt: 66, z: -70, inc: .13, fogo: .42, olho: 0, bravo: 0, cab: { nod: .50, tilt: .10, yaw: .10 }, bracos: [mao(-318, 122, 92, { ab: .75 }), mao(318, 122, 70, { ab: .75 })], pernas: [pe(-158, 0, 150, { vira: -.42, pe: -.12 }), pe(158, 0, 176, { vira: .42, pe: -.18 })] });
const GUARDA = com(B, { alt: 264, inc: .30, bravo: 1, fogo: 1.1, cab: { nod: -.12 }, bracos: [mao(-300, 176, 150, { ab: .1 }), mao(300, 176, 120, { ab: .1 })], pernas: [pe(-140, 0, 50, { vira: -.3 }), pe(140, 0, -46, { vira: .3 })] });
const sopro = (P, t, f = 1, v = 1.5) => { const s = sin(t * v) * f; return { ...P, alt: P.alt + 1.5 * s, inc: P.inc - .012 * s, fogo: P.fogo * (1 + .07 * sin(t * v * 2)), cab: { ...P.cab, nod: P.cab.nod + .02 * s }, bracos: P.bracos.map(b => ({ ...b, sobe: b.sobe + 5 * s })) }; };
const pisca = t => 1 - .95 * max(0, 1 - abs(((t + 1) % 3.9) - 1.5) / .13);
const treme = (t, t0, f, d = .45) => { const a = t - t0; return a < 0 || a > d ? 0 : f * (1 - a / d) ** 2; };

const dormindo = t => { const s = sin(t * 1.1); return { ...DORME, inc: DORME.inc - .022 * s, fogo: .40 + .16 * s, cab: { ...DORME.cab, nod: DORME.cab.nod - .035 * s }, bracos: DORME.bracos.map(b => ({ ...b, sobe: 7 * s })) }; };
const parado = t => sopro({ ...B, olho: pisca(t), cab: { ...B.cab, yaw: .10 * sin(t * .6) } }, t);
const girar = t => ({ ...parado(t), yaw: t * 2 * PI / 6 });
const procurar = t => { const a = t % 6, P = cena([[0, B], [.3, com(B, { gira: -.28, inc: .24, cab: { yaw: -.50, nod: .08, olhar: -1 } }), 1.1], [2.5, com(B, { gira: .28, inc: .26, cab: { yaw: .52, nod: .10, olhar: 1 } }), 1.5], [5, B, 1]], a); return sopro({ ...P, olho: pisca(t) }, t); };
function passos(t, T, S, ap, alto, base, o) { const f = (t / T) % 1, p = [0, 1].map(i => { const q = (f + i * .5) % 1, e = q < ap, k = e ? q / ap : (q - ap) / (1 - ap); return { z: e ? mix(S, -S, k) : mix(-S, S, suave(k)), y: e ? 0 : alto * sin(PI * k) ** .9, pe: e ? 0 : .38 * sin(PI * 2 * k) }; }), w = sin(2 * PI * f), v = cos(2 * PI * f), q = cos(4 * PI * f); return com(base, { alt: base.alt - o.peso * q, rola: o.rola * w, x: 14 * w, gira: -o.gira * v, cab: { yaw: o.gira * .75 * v, tilt: -o.rola * .7 * w, nod: base.cab.nod + .03 * q }, pernas: p.map((r, i) => ({ ...r, x: base.pernas[i].x * .86, vira: base.pernas[i].vira * .6 })), bracos: base.bracos.map((b, i) => ({ ...b, z: b.z + (i ? 1 : -1) * o.braco * v, y: b.y + o.sobe * max(0, (i ? 1 : -1) * v) })) }); }
const TA = 2.1, SA = 92, VA = 2 * SA / (.62 * TA), TC = 1.12, SC = 150, VC = 2 * SC / (.50 * TC);
const andar = t => ({ ...passos(t, TA, SA, .62, 46, B, { peso: 9, rola: .055, gira: .13, braco: 74, sobe: 16 }), olho: pisca(t) });
const perseguir = t => passos(t, TC, SC, .50, 84, com(GUARDA, { alt: 256, inc: .42, boca: .35, cab: { nod: -.30 }, pernas: [pe(-120, 0, 0, { vira: -.2 }), pe(120, 0, 0, { vira: .2 })], bracos: [mao(-290, 190, 190, { ab: .3 }), mao(290, 190, 190, { ab: .3 })] }), { peso: 17, rola: .07, gira: .20, braco: 130, sobe: 46 });
// acorda: um olho treme, os dois acendem, levanta a cabeca, apoia as maos e fica em pe
const acordar = t => { const a = t % 7.4, olha = com(DORME, { olho: 1, bravo: .2, fogo: .8, cab: { nod: .20, tilt: .02, yaw: 0 } }), bravo = com(olha, { bravo: 1, fogo: 1.1, inc: .10, cab: { nod: -.06 } }), apoia = com(bravo, { alt: 112, z: -40, inc: .62, cab: { nod: -.36 }, bracos: [mao(-262, 112, 196, { ab: .5 }), mao(262, 112, 196, { ab: .5 })], pernas: [pe(-146, 0, 62, { vira: -.36 }), pe(146, 0, 62, { vira: .36 })] }), sobe = com(apoia, { alt: 226, z: 0, inc: .58, cab: { nod: -.34 }, pernas: [pe(-136, 0, 20, { vira: -.3 }), pe(136, 0, 20, { vira: .3 })] });
  const P = cena([[0, DORME], [.9, com(DORME, { olho: .28, fogo: .6 }), .12], [1.15, DORME, .2], [1.6, olha, .7], [2.5, bravo, .5], [3.1, apoia, .9], [4.05, sobe, .85], [4.85, com(GUARDA, { inc: .06, cab: { nod: -.18 } }), .7], [5.6, GUARDA, .6]], a); return { ...sopro(P, t, .7), rola: P.rola + .012 * sin(a * 31) * suave((a - 3.2) / .3) * (1 - suave((a - 4.9) / .4)) }; };
const rugir = t => { const a = t % 4.4, enche = com(GUARDA, { alt: 246, inc: .50, boca: 0, cab: { nod: .34 }, fogo: .7, bracos: [mao(-250, 190, 190, { ab: 0 }), mao(250, 190, 190, { ab: 0 })] }), ab = com(GUARDA, { alt: 284, inc: -.12, boca: 1, fogo: 1.6, cab: { nod: -.26 }, bracos: [mao(-400, 300, 60, { ab: 1, sobe: 22 }), mao(400, 300, 60, { ab: 1, sobe: 22 })] }), P = cena([[0, GUARDA], [.15, enche, .85], [1.1, ab, .26, solta], [3, GUARDA, .9]], a), f = suave((a - 1.2) / .15) * (1 - suave((a - 2.8) / .4)); return { ...P, cab: { ...P.cab, tilt: .035 * f * sin(a * 43), yaw: .04 * f * sin(a * 29) } }; };
// soco no chao: ergue o punho direito acima da cabeca, segura e desaba
const HIT = 1.34, soco = t => { const a = t % 3.8, arma = com(GUARDA, { alt: 286, inc: -.14, gira: -.42, rola: -.06, cab: { yaw: .36, nod: .12 }, bracos: [mao(-330, 800, 10, { ab: 0, sobe: 40 }), mao(270, 200, 160, { ab: .1 })] }), topo = com(arma, { alt: 296, inc: -.20, gira: -.50, bracos: [{ x: -310, y: 850, z: -50 }, 0] }), bate = com(GUARDA, { alt: 206, z: 46, inc: .80, gira: .26, cab: { nod: -.56, yaw: -.18 }, fogo: 1.4, boca: .5, bracos: [mao(-120, 96, 384, { ab: 0 }), mao(300, 230, 70, { ab: .3 })], pernas: [pe(-146, 0, -70, { vira: -.3 }), pe(146, 0, 96, { vira: .3 })] }); return sopro(cena([[0, GUARDA], [.1, arma, .62], [.78, topo, .38], [1.18, bate, .16, puxa], [2.3, GUARDA, 1]], a), t, .4); };
const varrer = t => { const a = t % 3.6, arma = com(GUARDA, { alt: 244, gira: .66, inc: .30, cab: { yaw: -.56, nod: -.06 }, bracos: [mao(-270, 190, 130), mao(420, 250, -110, { ab: 1, gi: .5 })] }), meio = com(GUARDA, { alt: 226, gira: .05, inc: .52, cab: { nod: -.28 }, boca: .4, bracos: [mao(-300, 200, 40), mao(210, 150, 372, { ab: 1, gi: 1.1 })] }), fim = com(GUARDA, { alt: 236, gira: -.62, inc: .46, cab: { yaw: .46, nod: -.20 }, boca: .3, bracos: [mao(-350, 230, -40), mao(-170, 200, 350, { ab: .9, gi: 1.1 })] }); return sopro(cena([[0, GUARDA], [.1, arma, .75], [1.0, meio, .20, puxa], [1.2, fim, .26, solta], [2.2, GUARDA, .9]], a), t, .4); };
// sem a brasa: ele leva a mao ao peito vazio, as rachaduras apagam e as pernas cedem
const CAI = 3.5, apagar = t => { const a = t % 6.4, vazio = com(GUARDA, { brasa: 0, fogo: .7 }), toca = com(vazio, { inc: .22, bravo: .1, fogo: .55, cab: { nod: .42 }, bracos: [mao(-290, 190, 110), mao(128, 372, 236, { ab: .8 })] }), tonto = com(vazio, { alt: 232, inc: .36, rola: .12, fogo: .26, olho: .5, bravo: 0, cab: { nod: .30, tilt: .16 }, bracos: [mao(-320, 176, 130, { ab: .8 }), mao(290, 200, 150, { ab: .8 })] }), cai = com(DORME, { brasa: 0, fogo: 0, olho: 0, inc: .34, cab: { nod: .66, tilt: .16 } }); return cena([[0, com(GUARDA, {})], [.5, vazio, .16], [.9, toca, .8], [2.2, tonto, .8], [3.05, cai, CAI - 3.05, puxa]], a); };
// arremessar: enfia as maos no chao, arranca um bloco, ergue acima da cabeca e joga
const JOGA = 2.12, arremessar = t => { const a = t % 4.4, fr = mao => com(GUARDA, mao), pega = com(GUARDA, { alt: 190, inc: .92, cab: { nod: -.50 }, bracos: [mao(-104, 108, 300, { ab: .7 }), mao(104, 108, 300, { ab: .7 })] }), forca = com(pega, { alt: 178, inc: .86, fogo: 1.3 }), ergue = com(GUARDA, { alt: 286, inc: -.16, fogo: 1.4, boca: .3, cab: { nod: .06 }, bracos: [mao(-150, 806, 40, { ab: .9, sobe: 40 }), mao(150, 806, 40, { ab: .9, sobe: 40 })] }), tras = com(ergue, { alt: 280, inc: -.30, bracos: [{ z: -70, y: 780 }, { z: -70, y: 780 }] }), joga = com(GUARDA, { alt: 232, z: 40, inc: .62, boca: .7, cab: { nod: -.46 }, bracos: [mao(-130, 420, 420, { ab: 1 }), mao(130, 420, 420, { ab: 1 })], pernas: [pe(-140, 0, 110, { vira: -.3 }), pe(140, 0, -70, { vira: .3 })] });
  const P = cena([[0, GUARDA], [.1, pega, .55], [.68, forca, .22], [.92, ergue, .62], [1.58, tras, .34], [1.94, joga, .20, puxa], [3.0, GUARDA, .9]], a), m = P.bracos, meio = [(m[0].x + m[1].x) / 2, (m[0].y + m[1].y) / 2, (m[0].z + m[1].z) / 2]; let rocha = null; if (a > .60 && a <= JOGA) { const s = suave((a - .66) / .4), c = suave((a - .95) / .4); rocha = { x: 0, y: mix(-60 + 110 * s, meio[1] + 100, c), z: mix(330, meio[2] + 10, c), r: 112, g: .3 * c, solta: 0 }; } else if (a > JOGA && a < JOGA + 1.0) { const q = a - JOGA, P1 = [0, 560, 400]; rocha = { x: 0, y: P1[1] + 160 * q - 1050 * q * q, z: P1[2] + 1500 * q, r: 112, g: .3 + 7 * q, solta: 1 }; if (rocha.y < 60) rocha = null; } return { ...sopro(P, t, .3), rocha }; };
// rolar: se encolhe, as pedras do corpo se juntam numa bola e ela sai rolando. andou acompanha o giro para nao escorregar
const RB = 232, R0 = 1.15, rolou = a => a < R0 ? 0 : (a < R0 + .9 ? 420 * (a - R0) ** 2 / .9 * .9 : 420 * .81 + 756 * (a - R0 - .9)), rolar = t => { const a = t % 5.2, enc = com(GUARDA, { alt: 150, inc: .95, bravo: 1, cab: { nod: .5 }, bracos: [mao(-120, 150, 190, { ab: 0 }), mao(120, 150, 190, { ab: 0 })], pernas: [pe(-100, 0, 40), pe(100, 0, 40)] }), P = cena([[0, GUARDA], [.1, enc, .6], [4.3, GUARDA, .1]], a), F = 3.95; return { ...P, fogo: 1.3, bola: suave((a - .55) / .55) * (1 - suave((a - F) / .6)), roda: rolou(min(a, F)) / RB, alt: P.alt + (a > R0 && a < F ? 0 : 0) }; };
const tamanho = t => { const a = t % 6, P = cena([[0, B], [.8, com(B, { inc: .40, cab: { nod: .22 }, bravo: .7 }), 1.2], [4.4, B, 1.1]], a); return sopro({ ...P, olho: pisca(t) }, t); };

const MOV = { dormindo: { pose: dormindo, dura: 5.7 }, acordar: { pose: acordar, dura: 7.4, bate: [[3.95, 9]] }, parado: { pose: parado, dura: 5 }, procurar: { pose: procurar, dura: 6 }, girar: { pose: girar, dura: 6 }, tamanho: { pose: tamanho, dura: 6, lucas: 1 }, medida: { pose: dormindo, dura: 5.7, lucas: 1 },
  andar: { pose: andar, andou: t => VA * t, dura: 2 * TA, bate: [[0, 5], [TA / 2, 5], [TA, 5], [TA * 1.5, 5]] }, perseguir: { pose: perseguir, andou: t => VC * t, dura: 4 * TC, bate: Array.from({ length: 8 }, (_, i) => [i * TC / 2, 9]) },
  arremessar: { zoom: .56, recua: 330, pose: arremessar, dura: 4.4, bate: [[.95, 9]], po: [.92, 0, 320] }, rolar: { pose: rolar, andou: t => { const n = floor(t / 5.2); return n * rolou(3.95) + rolou(min(t - n * 5.2, 3.95)); }, dura: 5.2, bate: Array.from({ length: 9 }, (_, i) => [1.4 + i * .28, 7, .3]) },
  rugir: { zoom: .82, recua: 40, pose: rugir, dura: 4.4, bate: [[1.2, 8, 1.5]] }, soco: { zoom: .74, recua: 120, pose: soco, dura: 3.8, bate: [[HIT, 26]], po: [HIT, -130, 420] }, varrer: { pose: varrer, dura: 3.6 }, apagar: { pose: apagar, dura: 6.4, bate: [[CAI, 22]], po: [CAI, 0, 120] } };
for (const m of Object.values(MOV)) m.andou ??= () => 0;
const LADO = .30, VISTA = { frente: 0, costas: PI, lado: PI / 2 - LADO, outro: -PI / 2 + LADO }, rumo = v => v === 'lado' ? PI / 2 : v === 'outro' ? -PI / 2 : typeof v === 'number' ? v : VISTA[v];
function pose(nome, t, v = 'lado') { const P = MOV[nome].pose(t % (nome === 'girar' || nome === 'parado' || nome === 'dormindo' || nome === 'medida' ? 1e9 : MOV[nome].dura)); return { ...P, yaw: P.yaw + (typeof v === 'number' ? v : VISTA[v]) }; }
const tremor = (nome, a) => { let s = 0; for (const [t0, f, d] of MOV[nome].bate || []) s = max(s, treme(a, t0, f, d)); return [s * .5 * sin(a * 71), s * sin(a * 57)]; };
// poeira e lascas quando o punho ou o corpo batem no chao
function poeira(g, tela, a, X, Z) { if (a < 0 || a > 1.5) return; const k = a / 1.5, s = n => { const q = sin(n * 91.7 + 4.1) * 4375.85; return q - floor(q); }; g.save(); for (let i = 0; i < 16; i++) { const an = i / 16 * 2 * PI, r = 60 + 270 * solta(k) * (.6 + .6 * s(i)), p = tela([X + cos(an) * r, 18 + 70 * k * s(i + 9), Z + sin(an) * r * .7]); g.globalAlpha = .55 * (1 - k) ** 1.2; g.fillStyle = i % 2 ? '#8d8494' : '#a89fa9'; g.beginPath(); g.arc(p.x, p.y, (26 + 48 * k) * (.6 + .6 * s(i + 3)) * p.k, 0, 7); g.fill(); }
  g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const an = s(i + 20) * 2 * PI, v = 150 + 330 * s(i + 5), y = (420 + 260 * s(i + 7)) * a - 900 * a * a; if (y < 0) continue; const p = tela([X + cos(an) * v * a, y, Z + sin(an) * v * a]), r = (7 + 12 * s(i)) * p.k; g.save(); g.translate(p.x, p.y); g.rotate(a * 6 + i); g.fillStyle = '#7a7589'; g.strokeStyle = '#231f2c'; g.lineWidth = 3 * p.k; g.beginPath(); for (const [x, y] of [[-1, -.5], [.1, -1], [1, -.1], [.4, .9], [-.7, .7]]) g.lineTo(x * r, y * r); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); }
// 1 unidade do guardiao = LUCAS unidades do Lucas: em pe ele passa de 4,7 m
const LUCAS = 2.75;
const misturaGiro = (a, b, k) => { const P = misturar(a, b, lim(k)), d = Math.atan2(sin(b.yaw - a.yaw), cos(b.yaw - a.yaw)); P.yaw = b.yaw - d * (1 - lim(k)); return P; };
return { MOV, VISTA, LUCAS, B, DORME, GUARDA, HIT, pose, rumo, misturar: misturaGiro, cena, com, mao, pe, sopro, pisca, suave, puxa, solta, reta, tremor, poeira };
})();

// copia de boneco.js
// O ferreiro da vila do Brasa: mesmo corpo do Lucas, cabelo preto arrepiado, camisa clara de cordao, calca larga, botas com dobra e avental de couro.
// O esqueleto vive em 3D (x = lado, y = altura, z = para onde ele olha) e cada osso e desenhado chapado em 2D;
// assim um unico ciclo de passos serve de frente, de lado e de costas.
// desenhar(ctx, pose, cx, chao, escala) pinta uma pose; as poses vem de movimentos.js.
const Ferreiro = (() => {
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
return { desenhar, montar, AVENTAL, MASCARA, braco: (P, cx, chao, esc) => montar(P, cx, chao, esc).bracos, COR, giraX, giraY, giraZ, COXA, CANELA, BRACO, ANTE, TORNOZELO, OMBRO_X, OMBRO_Y, TRONCO, CABECA, LAMINA: LAMINA * GRANDE, DIST, OLHO, RAD, mix, lim, norm };
})();

// copia de movimentos.js
// Movimentos do ferreiro. A base do parado e do andar e a mesma dos outros personagens.
// Cada movimento e uma funcao do tempo: MOV[nome].pose(t, lado) devolve a pose.
const FerreiroMov = (() => {
const { COXA, CANELA, BRACO, ANTE, TORNOZELO, OMBRO_X, OMBRO_Y, RAD, mix, lim, norm, giraX, giraZ } = Ferreiro, { sin, cos, PI, abs, max, min, hypot } = Math, TAU = PI * 2, EM_PE = COXA + CANELA + TORNOZELO;

// curva suave e ciclica que passa pelas chaves [fase, v1, v2, ...]
function ciclo(K) {
  const n = K.length; return p => { p = ((p % 1) + 1) % 1; let i = n - 1; while (i && K[i][0] > p) i--; const pega = j => { const q = Math.floor(j / n), k = K[((j % n) + n) % n]; return [k[0] + q, ...k.slice(1)]; }, a = pega(i - 1), b = pega(i), c = pega(i + 1), d = pega(i + 2), h = c[0] - b[0], u = (p - b[0]) / h, u2 = u * u, u3 = u2 * u; return b.slice(1).map((y, j) => { const m0 = (c[j + 1] - a[j + 1]) / (c[0] - a[0]) * h, m1 = (d[j + 1] - b[j + 1]) / (d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * y + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j + 1] + (u3 - u2) * m1; }); };
}
const pula = (t, d = .24) => { const u = lim(t / d, 0, 1) - 1; return u * u * (2.3 * u + 1.3) + 1; };        // chega rapido e passa um pouco
const suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const pisca = (t, base = 1) => { const q = (t + .6) % 2.7, r = (t + 3.1) % 7.3, f = a => a < .16 ? abs(a - .08) / .08 : 1; return base * max(.1, min(f(q), f(r))); };
const janela = (t, a, b, d = .22) => pula(t - a, d) * (t < a ? 0 : 1) * (1 - suave((t - b) / .25));

const misturaBraco = (a, b, k) => { const v = (n, p) => (a[n] || p).map((q, i) => mix(q, (b[n] || p)[i], k)); return { u: v('u'), f: v('f'), lam: v('lam', [0, -1, -.2]), polegar: v('polegar', [.25, 0, 1]), mao: k > .5 ? b.mao : a.mao, adaga: k > .5 ? b.adaga : a.adaga, martelo: k > .5 ? b.martelo : a.martelo, tenaz: k > .5 ? b.tenaz : a.tenaz, espada: k > .5 ? b.espada : a.espada, brilho: b.brilho || a.brilho, itemY: mix(a.itemY ?? b.itemY ?? 0, b.itemY ?? a.itemY ?? 0, k), abre: mix(a.abre || 0, b.abre || 0, k), sobe: mix(a.sobe || 0, b.sobe || 0, k) }; };
// passa de uma pose para outra sem corte (k pode passar um pouco de 1: e o "coice" do golpe)
function misturar(a, b, k) {
  if (k === 1) return b; if (k <= 0) return a; const n = (o, p) => { const r = {}; for (const q in p) r[q] = typeof p[q] === 'number' ? mix(o[q] ?? p[q], p[q], k) : k > .5 ? p[q] : o[q] ?? p[q]; return r; }, r = n(a, b); r.pernas = a.pernas.map((p, i) => n(p, b.pernas[i])); r.bracos = a.bracos.map((q, i) => misturaBraco(q, b.bracos[i], k)); r.cabeca = n(a.cabeca, b.cabeca); return r;
}
const semVolta = a => b => ({ ...a, yaw: a.yaw - Math.round((a.yaw - b.yaw) / TAU) * TAU });
// roteiro de poses: [quando, pose, duracao, curva]
const reta = u => lim(u, 0, 1), bate = u => 1 - (1 - lim(u, 0, 1)) ** 3, coice = u => pula(u, 1);
function cena(L, t) { let r = L[0][1]; for (const [q, p, d = .25, c = suave] of L.slice(1)) if (t > q) r = misturar(r, p, c((t - q) / d)); return r; }
const com = (P, o) => ({ ...P, ...o, cabeca: { ...P.cabeca, ...o.cabeca } });
const troca2 = ([a, b]) => [b, a], espelha = P => ({ ...P, yaw: -P.yaw, hipX: -P.hipX, roll: -P.roll, twist: -P.twist, pernas: troca2(P.pernas), bracos: troca2(P.bracos), ordem: P.ordem && troca2(P.ordem), cabeca: { ...P.cabeca, yaw: -P.cabeca.yaw, tilt: -P.cabeca.tilt, olharX: -(P.cabeca.olharX || 0), sobrE: P.cabeca.sobrD, sobrD: P.cabeca.sobrE } });

// ---------- bracos: u = direcao do braco, f = do antebraco; [para fora, para cima, para frente] ----------
const SOLTO = { u: [.2, -1, .02], f: [.4, -1, .2], mao: 'solta' };
// braco com a adaga na mao: h = para onde a lamina aponta (ajustada para cruzar o punho), inc = quanto ela tomba na direcao do antebraco
function arma(u, f, h, inc = 0) { u = norm(u); f = norm(f); const d = h[0] * f[0] + h[1] * f[1] + h[2] * f[2], p = norm(h.map((v, i) => v - f[i] * d)); return { u, f, mao: 'punho', adaga: 1, lam: p.map((v, i) => v + f[i] * inc), polegar: p }; }
function alcanca(alvo, polo, mais = {}) {                                   // a mao vai ate o ponto [para fora, altura, frente], medido do ombro
  const D = min(hypot(...alvo), BRACO + ANTE - 1), e = norm(alvo), a = (BRACO ** 2 - ANTE ** 2 + D * D) / (2 * D), h = Math.sqrt(max(0, BRACO ** 2 - a * a)), pr = polo[0] * e[0] + polo[1] * e[1] + polo[2] * e[2], q = norm(polo.map((v, i) => v - e[i] * pr)), cot = e.map((v, i) => v * a + q[i] * h); return { u: cot.map(v => v / BRACO), f: e.map((v, i) => (v * D - cot[i]) / ANTE), mao: 'solta', ...mais };
}
// ponto do mundo visto do ombro i, para a mao encostar mesmo com o corpo inclinado
function doOmbro(P, i, alvo) { const s = i ? 1 : -1, v = giraX(giraZ([alvo[0] - (P.hipX || 0), alvo[1] - P.hipY - 7, alvo[2] - (P.hipZ || 0)], -P.roll), -P.lean); return [s * v[0] - OMBRO_X, v[1] - OMBRO_Y, v[2]]; }
const flutua = (b, t, f, k = .03) => ({ ...b, u: b.u.map((v, i) => v + k * sin(t * 2.1 + f + i * 2)), f: b.f.map((v, i) => v + k * 1.6 * sin(t * 2.1 + f - .7 + i * 2)) });
const vento = (V, A, t, w, L = 0) => ({ capaV: V, capaA: A, capaL: L, capaS: sin(t * w), capaC: cos(t * w) });

// ---------- parado: respira, troca o peso, inclina a cabeca, pisca, e a capa respira junto ----------
function emPe(t, yaw = 0) {
  const r = sin(t * TAU / 2.6), p = sin(t * TAU / 5.2), pe = { z: 0, y: TORNOZELO, pitch: 0, x: 2 };
  return { yaw, hipX: p * 5, hipY: EM_PE - .3, hipZ: 0, lean: .006 * r, roll: -p * .016, twist: .03 * sin(t * TAU / 5.2 + 1), ar: 0, pernas: [{ ...pe }, { ...pe }], ...vento(.05, .05, t, 2.4),
    bracos: [0, 1].map(i => ({ ...SOLTO, u: [.2 + .012 * r, -1, .03 + .03 * sin(t * TAU / 2.6 - 1 + i)], f: [.4 + .03 * r, -1, .2 + .05 * sin(t * TAU / 2.6 - 1.6 + i)], sobe: 1.6 * r })),
    cabeca: { yaw: .07 * sin(t * TAU / 5.2 - .5), tilt: .028 * sin(t * TAU / 5.2 + .8), desce: -1.3 * sin(t * TAU / 2.6 - .5), nod: .8 * r, frente: 0, olho: pisca(t), olharX: 0, olharY: 0, boca: 'confiante', abertura: 0, sobrE: 0, sobrD: 0, sobrInc: .35, balanco: r * .6 } };
}
const parado = t => { const P = emPe(t), c = t % 10.4, olha = janela(c, 2, 3.4, .3), outro = janela(c, 5.8, 7.2, .3); return com(P, { cabeca: { yaw: P.cabeca.yaw + .5 * olha - .5 * outro, olharX: olha - outro, sobrE: outro * .8, sobrD: olha * .8, tilt: P.cabeca.tilt + .05 * outro - .04 * olha } }); };
function girar(t) { const u = t % 4.8, E = [0, -LADO, -PI, LADO - TAU, -TAU], n = Math.floor(u / 1.2), k = suave((u % 1.2) / .45), V = [0, 35 * RAD, 0, -35 * RAD, 0], yaw = mix(E[n], E[n + 1], k), P = emPe(t), m = sin(lim((u % 1.2) / .45, 0, 1) * PI), q = Math.floor(u / .225) % 2; return com(P, { yaw, ...vento(.05 + .22 * m, .05, t, 2.4, .12 * m), hipY: P.hipY - 2 * m, pernas: P.pernas.map((p, i) => ({ ...p, y: p.y + (i === q ? 15 : 0) * m })), cabeca: { yaw: mix(V[n], V[n + 1], k) - .3 * m } }); }

// ---------- caminhada ----------
// tornozelo numa volta: posicao para frente, altura e inclinacao do pe (graus, ponta para cima = +). De 0 a .56 o pe esta no chao e anda reto para tras
const LADO = 70 * RAD, PASSO = 82, APOIO = .56, peAnda = ciclo([[0, 40, 16], [.08, 34, 0], [.3, 34, 0], [.42, 36, -6], [.56, 56, -34], [.68, 92, -58], [.8, 74, -34], [.91, 45, 6]]);
function zAnda(p) { if (p <= APOIO) return mix(PASSO, -PASSO, p / APOIO); const u = (p - APOIO) / (1 - APOIO), m = -2 * PASSO / APOIO * (1 - APOIO), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * -PASSO + (u3 - 2 * u2 + u) * m * .55 + (3 * u2 - 2 * u3) * PASSO + (u3 - u2) * m * .55; }
const T_ANDA = .92;
const balancar = (a, dobra, fora) => ({ u: [fora, -cos(a), sin(a)], f: [fora * .9, -cos(a + dobra), sin(a + dobra)] });
function anda(t, yaw, vira = 0) {
  const p = t / T_ANDA, f = p * TAU, perna = q => { q = ((q % 1) + 1) % 1; const [y, a] = peAnda(q); return { z: zAnda(q), y, pitch: a * RAD, x: -7 }; }, b = f2 => { const s = sin(f2); return { ...balancar((2 + 25 * s) * RAD, (17 + 11 * max(0, s)) * RAD, .2), mao: 'solta' }; }, r = cos(2 * f);
  return { yaw, hipX: 5 * sin(f + .3), hipY: EM_PE - 8 - 6 * r, hipZ: 0, lean: .035, roll: -.022 * sin(f + .3), twist: -.13 * cos(f), ar: 0, pernas: [perna(p), perna(p + .5)], ...vento(.26, .1, t, TAU / T_ANDA * 2),
    bracos: [b(f - PI / 2 - .25), b(f + PI / 2 - .25)], cabeca: { yaw: vira + .03 * sin(f), tilt: .022 * sin(f - .5), desce: 2.2 * cos(2 * f - .9), nod: 1.2 * sin(2 * f), frente: 3, olho: pisca(t), olharX: 0, olharY: 0, boca: 'confiante', abertura: 0, sobrE: 0, sobrD: 0, sobrInc: .35, balanco: 2.6 * sin(2 * f - .6) } };
}
const pe = (z, y = TORNOZELO, pitch = 0, x = 0) => ({ z, y, pitch: pitch * RAD, x }), vLento = 2 * PASSO / APOIO / T_ANDA, vira = f => (t, l) => l < 0 ? espelha(f(t)) : f(t);
// fala sem voz: a boca abre e fecha em silabas
const fala = (t, on = 1) => { const a = max(0, sin(t * 13) * .6 + sin(t * 8.3 + 1) * .5); return on > .5 && a > .12 ? { boca: 'fala', abertura: a } : {}; };

// ---------- bracos cruzados, conversando e mandando embora ----------
const cruzado = (P, t) => [alcanca([-70, -84, 64], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] }), alcanca([-72, -70, 50], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] })].map((b, i) => flutua({ ...b, sobe: P.bracos[i].sobe }, t, i, .008));
const cruzar = t => { const P = emPe(t, 14 * RAD); return com({ ...P, bracos: cruzado(P, t) }, { cabeca: { yaw: P.cabeca.yaw - .22, sobrInc: .8, boca: 'confiante' } }); };
function falar(t) { t %= 5.2; const P = emPe(t, 26 * RAD), g = sin(t * 3.1), on = t < 4.3 ? 1 : 0, A = alcanca([34 + 10 * g, -96 + 14 * sin(t * 4.2), 92], [.8, -1, -.1], { mao: 'aberta', polegar: [0, 1, 0] }), B = alcanca([-12, -142, 24], [1, .05, -.5], { mao: 'punho', polegar: [0, 0, 1] }); return cena([[0, P], [.2, com({ ...P, bracos: [A, B] }, { cabeca: { yaw: -.2 + .08 * sin(t * 1.7), nod: 1.6 * sin(t * 5), sobrE: .5 + .5 * g, sobrD: .3, sobrInc: .5, ...fala(t, on) } }), .4], [4.5, P, .5]], t); }
function dispensar(t) { t %= 4.2; const P = emPe(t, 30 * RAD), s = sin((t - .7) * 9) * (t > .7 && t < 2.6 ? 1 : 0), B = alcanca([-12, -142, 24], [1, .05, -.5], { mao: 'punho', polegar: [0, 0, 1] }), M = { ...alcanca([46, -84 + 8 * s, 128], [.8, -1, -.1], { mao: 'solta', polegar: [0, 1, .2] }) }; M.f = norm([M.f[0] + .1, M.f[1] + .4 * s, M.f[2]]); return cena([[0, P], [.25, com({ ...P, bracos: [M, B] }, { lean: -.03, cabeca: { yaw: -.55, tilt: -.06, nod: -2, olho: .62, olharX: 1, boca: 'seria', sobrInc: 1.1, sobrE: -.2, sobrD: -.2, ...fala(t, t > .6 && t < 2.4 ? 1 : 0) } }), .4], [3.2, P, .55]], t); }

// ---------- na bigorna: levanta o martelo, bate, quica e bate de novo ----------
const BATE = .98, QUANDO = .60, YAW_B = 64 * RAD, ALVO = [0, 228, 174];                                         // ALVO = onde o martelo encontra a lamina
function martelar(t) {
  const u = (t % BATE) / BATE, alto = u < .46 ? suave(u / .46) : u < QUANDO ? 1 - ((u - .46) / (QUANDO - .46)) ** 2.2 : .13 * sin(lim((u - QUANDO) / .26, 0, 1) * PI) * 1, B = emPe(t, YAW_B), imp = u > QUANDO ? Math.exp(-(u - QUANDO) * 16) : 0;
  const P = com(B, { hipX: 0, hipY: EM_PE - 38 - 7 * (1 - alto) - 5 * imp, lean: mix(.30, .05, alto), roll: 0, twist: mix(-.16, .26, alto), pernas: [pe(-56, 40, -10, 8), pe(46, 34, 0, 8)], ...vento(.1, .06, t, 3), cabeca: { yaw: -.14, nod: mix(9, 4, alto), olharY: 3.4, frente: 8, desce: 5 + 2 * imp, boca: 'reta', sobrInc: 1, olho: imp > .4 ? .5 : pisca(t, .92), balanco: 5 * imp - 2 * alto } });
  const an = mix(-.10, 2.15, alto), mao = [mix(-34, -64, alto), mix(ALVO[1] + 52, 590, alto), mix(ALVO[2] - 84, -74, alto) + 96 * sin(alto * PI)], lam = giraX([.14, sin(an), cos(an)], -P.lean), tz = giraX([-.12, -.05, 1], -P.lean);
  P.bracos = [alcanca(doOmbro(P, 0, mao), [1, mix(-.5, .2, alto), mix(-.6, 1, alto)], { mao: 'punho', martelo: 1, lam, polegar: [0, 1, .3] }), alcanca(doOmbro(P, 1, [34, 226 - 2 * imp, 56]), [1, -.3, -.5], { mao: 'punho', tenaz: 1, lam: tz, polegar: [0, 1, .2] })]; P.ordem = [1, -1]; return P;
}
// ---------- mostra a arma pronta, deitada na frente do peito ----------
function mostrar(t) {
  t %= 6; const P = emPe(t, 8 * RAD), r = sin(t * 2.2), pega = { mao: 'punho', espada: 1, polegar: [-1, 0, 0] }, baixo = { ...alcanca([46, -150, 46], [1, -.2, -.6], pega), lam: [.25, -1, .5] }, frente = { ...alcanca([14, -84 + 2 * r, 132], [1, -.7, 0], pega), lam: [-1, .03 + .01 * r, .10], brilho: .55 + .3 * sin(t * 3) }, palma = alcanca([58, -66 + 3 * r, 84], [.6, -1, -.3], { mao: 'aberta', polegar: [0, 1, .2], abre: .3 });
  const A = com({ ...P, bracos: [P.bracos[0], baixo] }, {}), M = com({ ...P, bracos: [palma, frente] }, { lean: -.02, ordem: 0, cabeca: { yaw: -.10, tilt: .05, nod: 1, boca: 'confiante', sobrInc: 1.05, sobrD: .5 } }); return cena([[0, A], [.3, M, .55, coice], [5, A, .6]], t);
}
// ---------- enxuga o suor da testa e ri ----------
function enxugar(t) { t %= 4.4; const P = emPe(t, 13 * RAD), x = mix(-44, 14, suave((t - .75) / .7)), E = alcanca([x - 14, 116, 90], [1, -.1, .4], { mao: 'punho', polegar: [0, 1, 0] }), M = { ...P.bracos[0], mao: 'punho', martelo: 1, lam: [.15, -1, .35], polegar: [0, 0, 1] }, B = com({ ...P, bracos: [M, P.bracos[1]] }, {}); return cena([[0, B], [.3, com({ ...B, bracos: [M, E] }, { cabeca: { yaw: -.15, tilt: -.07, olho: .1, boca: 'reta', sobrE: .6, sobrD: .6 } }), .4], [1.6, com(B, { lean: -.03, cabeca: { yaw: -.2, nod: -2, boca: 'riso', sobrE: .8, sobrD: .8, tilt: .04 } }), .45], [3.5, B, .4]], t); }

// lado: +1 vai para a direita, -1 para a esquerda
const MOV = {
  parado: { pose: parado, vel: 0, dura: 4.4 }, girar: { pose: girar, vel: 0, dura: 4.8 }, cruzar: { pose: vira(cruzar), vel: 0, dura: 3.2, vira: 1 },
  'andar-frente': { pose: t => anda(t, 0), vel: vLento, dir: 0 }, 'andar-lado': { pose: (t, l) => anda(t, LADO * l, -35 * RAD * l), vel: vLento, dir: 90, vira: 1 }, 'andar-costas': { pose: t => anda(t, PI), vel: vLento, dir: 180 },
  falar: { pose: vira(falar), vel: 0, dura: 5.2, vira: 1 }, dispensar: { pose: vira(dispensar), vel: 0, dura: 4.2, vira: 1 },
  martelar: { pose: vira(martelar), vel: 0, dura: 5.88, vira: 1, forja: 1, bigorna: 1 }, mostrar: { pose: vira(mostrar), vel: 0, dura: 6, vira: 1, forja: 1 }, enxugar: { pose: vira(enxugar), vel: 0, dura: 4.4, vira: 1, forja: 1 },
};
// bigorna em cima do toco, na frente dele, e as faiscas de cada batida. Usa a mesma projecao do boneco
const acaso = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function bigorna(g, lado, cx, chao, esc) {
  const yaw = YAW_B * lado, p = ([x, y, z]) => { const X = x * cos(yaw) + z * sin(yaw), Z = z * cos(yaw) - x * sin(yaw), k = Ferreiro.DIST / (Ferreiro.DIST - Z); return { x: cx + X * k * esc, y: chao - (Ferreiro.OLHO + (y - Ferreiro.OLHO) * k) * esc, k: k * esc }; }, b = p([0, 0, ALVO[2]]); g.save(); g.translate(b.x, b.y); g.scale(b.k * lado, b.k * 1.085); g.lineJoin = 'round';
  g.fillStyle = 'rgba(40,32,52,.30)'; g.beginPath(); g.ellipse(0, 2, 84, 15, 0, 0, 7); g.fill(); let d = g.createLinearGradient(-60, 0, 60, 0); d.addColorStop(0, '#9a6a44'); d.addColorStop(1, '#5d3c28'); g.fillStyle = d; g.strokeStyle = '#3a2418'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-58, -104); g.lineTo(58, -104); g.lineTo(64, -4); g.quadraticCurveTo(0, 14, -64, -4); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .55; g.beginPath(); for (const x of [-38, -14, 12, 36]) { g.moveTo(x, -94); g.lineTo(x * 1.08, -8); } g.stroke(); g.globalAlpha = 1; g.fillStyle = '#4b4656'; g.fillRect(-60, -84, 120, 11); g.fillStyle = '#c99a66'; g.beginPath(); g.ellipse(0, -104, 58, 11, 0, 0, 7); g.fill(); g.stroke();
  d = g.createLinearGradient(0, -216, 0, -104); d.addColorStop(0, '#8d93aa'); d.addColorStop(1, '#464a5e'); g.fillStyle = d; g.strokeStyle = '#242633'; g.beginPath(); g.moveTo(-64, -214); g.lineTo(62, -214); g.quadraticCurveTo(104, -210, 122, -198); g.quadraticCurveTo(92, -180, 48, -178); g.quadraticCurveTo(28, -160, 30, -138); g.lineTo(50, -108); g.lineTo(-50, -108); g.lineTo(-30, -138); g.quadraticCurveTo(-28, -164, -64, -180); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b9bfd2'; g.beginPath(); g.ellipse(0, -214, 64, 6, 0, 0, 7); g.fill(); g.restore(); return p(ALVO);
}
function faiscas(g, t, c, lado) { const n = Math.floor(t / BATE - QUANDO), q = t - (n + QUANDO) * BATE; if (n < 0) return; g.save(); g.lineCap = 'round'; const L = Math.exp(-q * 9); if (L > .02) { const d = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, 190 * c.k); d.addColorStop(0, `rgba(255,190,90,${.75 * L})`); d.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = d; g.fillRect(c.x - 200 * c.k, c.y - 200 * c.k, 400 * c.k, 400 * c.k); } for (let i = 0; i < 30; i++) { const s = i + n * 40, vida = .28 + .42 * acaso(s), u = q / vida; if (u > 1) continue; const a = -PI * (.04 + .92 * acaso(s + 7)), v = 260 + 420 * acaso(s + 13), P = w => [c.x + cos(a) * v * w * c.k, c.y + (sin(a) * v * w + 900 * w * w) * c.k], A = P(q), B = P(max(0, q - .028)); g.globalAlpha = 1 - u * u; g.strokeStyle = i % 3 ? '#ff9a3c' : '#ffe39a'; g.lineWidth = (4.4 - 2.6 * u) * c.k; g.beginPath(); g.moveTo(...B); g.lineTo(...A); g.stroke(); } g.restore(); }
// a bigorna entra depois das pernas e antes dos bracos; as faiscas vem por cima
function quadro(g, nome, t, lado, pose, cx, chao, esc) { const m = MOV[nome]; if (!m.bigorna) { Ferreiro.desenhar(g, pose, cx, chao, esc); return; } let c; Ferreiro.desenhar(g, { ...pose, antesDosBracos: () => { c = bigorna(g, lado, cx, chao, esc); } }, cx, chao, esc); faiscas(g, t, c, lado); }
return { MOV, misturar: (a, b, k) => misturar(semVolta(a)(b), b, lim(k, 0, 1)), suave, quadro };
})();

const FRAME_INTERVAL = 1 / 24;
const ACOES_GUARDIAO = { sleep: 'dormindo', wake: 'acordar', attack: 'perseguir', strike: 'soco', roar: 'rugir' };
const ACOES_FERREIRO = { talk: 'falar', forge: 'martelar', offer: 'mostrar' };

function criarFigura(T, parent, dimensoes, pintar, actionInicial) {
  const { largura, altura, alturaMundo, chao, sombra, resolucao = 1 } = dimensoes;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(largura * resolucao);
  canvas.height = Math.round(altura * resolucao);
  const context = canvas.getContext('2d');
  context?.setTransform(canvas.width / largura, 0, 0, canvas.height / altura, 0, 0);
  const group = new T.Group();
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  texture.magFilter = T.LinearFilter;

  const material = new T.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, alphaTest: .025 });
  const sprite = new T.Sprite(material);
  sprite.center.set(.5, 0);
  sprite.scale.set(alturaMundo * largura / altura, alturaMundo, 1);
  sprite.position.y = (chao / altura - 1) * alturaMundo;
  group.add(sprite);

  const sombraMesh = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({ color: 0x130e1c, transparent: true, opacity: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  sombraMesh.rotation.x = -Math.PI / 2;
  sombraMesh.scale.set(sombra[0], sombra[1], 1);
  sombraMesh.position.y = .025;
  group.add(sombraMesh);
  parent?.add(group);

  const origem = new T.Vector3();
  const pontoCamera = new T.Vector3();
  let anterior;
  let tempo = 0;
  let espera = 0;
  let angulo = 0;

  function update(dt, action = actionInicial, camera) {
    if (action !== anterior) {
      anterior = action;
      tempo = 0;
      espera = 0;
    }
    tempo += dt;
    espera -= dt;
    if (espera > 0 || !context) return;
    espera = FRAME_INTERVAL + Math.max(espera, -FRAME_INTERVAL);
    if (camera) {
      group.getWorldPosition(origem);
      camera.getWorldPosition(pontoCamera);
      const yaw = Math.atan2(pontoCamera.x - origem.x, Math.abs(pontoCamera.z - origem.z) + .1);
      angulo += (yaw - angulo) * .28;
    }
    context.clearRect(0, 0, largura, altura);
    pintar(context, tempo, action, largura / 2, chao, angulo);
    texture.needsUpdate = true;
  }

  function dispose() {
    group.removeFromParent();
    texture.dispose();
    material.dispose();
    sombraMesh.geometry.dispose();
    sombraMesh.material.dispose();
  }

  update(0);
  return { group, update, dispose };
}

export function criarGuardiao(T, parent) {
  const dimensoes = { largura: 1360, altura: 1090, alturaMundo: 6.95, chao: 948, sombra: [1.85, .95], resolucao: .78 };
  function pintar(context, tempo, action, x, chao, angulo) {
    const movimento = ACOES_GUARDIAO[action] ?? 'parado';
    const instante = action === 'wake' ? Math.min(7.38, tempo * 3.5) : tempo;
    const pose = GuardiaoMov.pose(movimento, instante, angulo * .55);
    Guardiao.desenhar(context, pose, x, chao, .87, instante);
  }
  return criarFigura(T, parent, dimensoes, pintar, 'sleep');
}

export function criarFerreiro(T, parent) {
  const dimensoes = { largura: 870, altura: 830, alturaMundo: 4.15, chao: 752, sombra: [.65, .46] };
  function pintar(context, tempo, action, x, chao, angulo) {
    const movimento = ACOES_FERREIRO[action] ?? 'parado';
    const lado = angulo < -.16 ? -1 : 1;
    const pose = FerreiroMov.MOV[movimento].pose(tempo, lado);
    pose.yaw += angulo * .35;
    FerreiroMov.quadro(context, movimento, tempo, lado, pose, x, chao, .94);
  }
  return criarFigura(T, parent, dimensoes, pintar, 'idle');
}
