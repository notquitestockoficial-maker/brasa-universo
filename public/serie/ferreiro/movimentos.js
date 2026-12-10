// Movimentos do ferreiro. A base do parado e do andar e a mesma dos outros personagens.
// Cada movimento e uma funcao do tempo: MOV[nome].pose(t, lado) devolve a pose.
(() => {
const { COXA, CANELA, BRACO, ANTE, TORNOZELO, OMBRO_X, OMBRO_Y, RAD, mix, lim, norm, giraX, giraZ } = Boneco, { sin, cos, PI, abs, max, min, hypot } = Math, TAU = PI * 2, EM_PE = COXA + CANELA + TORNOZELO;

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
  const yaw = YAW_B * lado, p = ([x, y, z]) => { const X = x * cos(yaw) + z * sin(yaw), Z = z * cos(yaw) - x * sin(yaw), k = Boneco.DIST / (Boneco.DIST - Z); return { x: cx + X * k * esc, y: chao - (Boneco.OLHO + (y - Boneco.OLHO) * k) * esc, k: k * esc }; }, b = p([0, 0, ALVO[2]]); g.save(); g.translate(b.x, b.y); g.scale(b.k * lado, b.k * 1.085); g.lineJoin = 'round';
  g.fillStyle = 'rgba(40,32,52,.30)'; g.beginPath(); g.ellipse(0, 2, 84, 15, 0, 0, 7); g.fill(); let d = g.createLinearGradient(-60, 0, 60, 0); d.addColorStop(0, '#9a6a44'); d.addColorStop(1, '#5d3c28'); g.fillStyle = d; g.strokeStyle = '#3a2418'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-58, -104); g.lineTo(58, -104); g.lineTo(64, -4); g.quadraticCurveTo(0, 14, -64, -4); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = .55; g.beginPath(); for (const x of [-38, -14, 12, 36]) { g.moveTo(x, -94); g.lineTo(x * 1.08, -8); } g.stroke(); g.globalAlpha = 1; g.fillStyle = '#4b4656'; g.fillRect(-60, -84, 120, 11); g.fillStyle = '#c99a66'; g.beginPath(); g.ellipse(0, -104, 58, 11, 0, 0, 7); g.fill(); g.stroke();
  d = g.createLinearGradient(0, -216, 0, -104); d.addColorStop(0, '#8d93aa'); d.addColorStop(1, '#464a5e'); g.fillStyle = d; g.strokeStyle = '#242633'; g.beginPath(); g.moveTo(-64, -214); g.lineTo(62, -214); g.quadraticCurveTo(104, -210, 122, -198); g.quadraticCurveTo(92, -180, 48, -178); g.quadraticCurveTo(28, -160, 30, -138); g.lineTo(50, -108); g.lineTo(-50, -108); g.lineTo(-30, -138); g.quadraticCurveTo(-28, -164, -64, -180); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b9bfd2'; g.beginPath(); g.ellipse(0, -214, 64, 6, 0, 0, 7); g.fill(); g.restore(); return p(ALVO);
}
function faiscas(g, t, c, lado) { const n = Math.floor(t / BATE - QUANDO), q = t - (n + QUANDO) * BATE; if (n < 0) return; g.save(); g.lineCap = 'round'; const L = Math.exp(-q * 9); if (L > .02) { const d = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, 190 * c.k); d.addColorStop(0, `rgba(255,190,90,${.75 * L})`); d.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = d; g.fillRect(c.x - 200 * c.k, c.y - 200 * c.k, 400 * c.k, 400 * c.k); } for (let i = 0; i < 30; i++) { const s = i + n * 40, vida = .28 + .42 * acaso(s), u = q / vida; if (u > 1) continue; const a = -PI * (.04 + .92 * acaso(s + 7)), v = 260 + 420 * acaso(s + 13), P = w => [c.x + cos(a) * v * w * c.k, c.y + (sin(a) * v * w + 900 * w * w) * c.k], A = P(q), B = P(max(0, q - .028)); g.globalAlpha = 1 - u * u; g.strokeStyle = i % 3 ? '#ff9a3c' : '#ffe39a'; g.lineWidth = (4.4 - 2.6 * u) * c.k; g.beginPath(); g.moveTo(...B); g.lineTo(...A); g.stroke(); } g.restore(); }
// a bigorna entra depois das pernas e antes dos bracos; as faiscas vem por cima
function quadro(g, nome, t, lado, pose, cx, chao, esc) { const m = MOV[nome]; if (!m.bigorna) { Boneco.desenhar(g, pose, cx, chao, esc); return; } let c; Boneco.desenhar(g, { ...pose, antesDosBracos: () => { c = bigorna(g, lado, cx, chao, esc); } }, cx, chao, esc); faiscas(g, t, c, lado); }

// ---------- para o site do Brasa: acenar, bracos cruzados e olhar so com os olhos ----------
function acenarSite(t) {
  t %= 4; const P = emPe(t), on = janela(t, .25, 3.2), o = sin((t - .35) * TAU * 2.1) * on, A = { u: [.8, -.42 + .04 * o, .22], f: [.2 + .42 * o, 1, .2], mao: 'aberta', polegar: [-1, .1, .1], abre: .3 };
  return com(P, { roll: P.roll + .035 * on, hipX: P.hipX - 5 * on, bracos: [P.bracos[0], misturaBraco(P.bracos[1], A, on)], cabeca: { tilt: P.cabeca.tilt + .08 * on + .015 * o, yaw: .1 * on, sobrE: on, sobrD: on, boca: 'riso' } });
}
const cruzadoSite = (P, t) => [alcanca([-70, -84, 64], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] }), alcanca([-72, -70, 50], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] })].map((b, i) => flutua({ ...b, sobe: P.bracos[i].sobe }, t, i, .008));
const cruzarSite = t => { const P = emPe(t, 10 * RAD); return com({ ...P, bracos: cruzadoSite(P, t) }, { cabeca: { yaw: P.cabeca.yaw - .12, sobrInc: .8, boca: 'confiante' } }); };
// em pe, cabeca quase parada: quem mexe e o olhar (a pagina manda olharX / olharY)
const olharSite = t => emPe(t);

// olha o dinheiro caindo no canto, ri de canto e esfrega as maos ("seu louco, dinheiro!")
function dinheiroSite(t) {
  const P = emPe(t, -18 * RAD), ve = suave((t - .2) / .5), r = t > 1.1 ? 1 : 0, esf = sin(t * 14) * r, maos = [alcanca([-38 + 8 * esf, -100, 70], [1, -.8, -.1], { mao: 'aberta', polegar: [0, 1, 0] }), alcanca([-34 - 8 * esf, -96, 66], [1, -.8, -.1], { mao: 'aberta', polegar: [0, 1, 0] })];
  const Q = com(P, { cabeca: { yaw: P.cabeca.yaw - .28 * ve, nod: 5 * ve + 1.2 * sin(t * 9) * r, tilt: P.cabeca.tilt - .06 * ve, olharX: -1.1 * ve, olharY: 3 * ve, sobrE: ve, sobrD: ve * .3, boca: r ? 'riso' : 'confiante', abertura: r ? .35 + .3 * abs(sin(t * 9)) : 0 }, hipY: P.hipY - 1.5 * abs(sin(t * 9)) * r });
  return r ? { ...Q, bracos: maos.map((b, i) => misturaBraco(P.bracos[i], b, suave((t - 1.1) / .35))) } : Q;
}
Object.assign(MOV, { 'acenar-site': { pose: acenarSite, vel: 0, dura: 4 }, 'cruzar-site': { pose: cruzarSite, vel: 0, dura: 5 }, 'olhar-site': { pose: olharSite, vel: 0, dura: 6 }, 'dinheiro-site': { pose: dinheiroSite, vel: 0, dura: 5 } });
window.Movimentos = { MOV, misturar: (a, b, k) => misturar(semVolta(a)(b), b, lim(k, 0, 1)), suave, quadro };
})();
