// Movimentos do assassino. O andar e o correr usam os tempos medidos no video de referencia
// (volta de 0,92 s andando e 0,32 s correndo); pulo, ataques e pegar item sao poses-chave ligadas com antecipacao e impacto.
// Cada movimento e uma funcao do tempo: MOV[nome].pose(t, lado) devolve a pose, MOV[nome].vel a velocidade no chao.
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

const misturaBraco = (a, b, k) => { const v = (n, p) => (a[n] || p).map((q, i) => mix(q, (b[n] || p)[i], k)); return { u: v('u'), f: v('f'), lam: v('lam', [0, -1, -.2]), polegar: v('polegar', [.25, 0, 1]), mao: k > .5 ? b.mao : a.mao, adaga: k > .5 ? b.adaga : a.adaga, item: k > .5 ? b.item : a.item, brilho: b.brilho || a.brilho, itemY: mix(a.itemY ?? b.itemY ?? 0, b.itemY ?? a.itemY ?? 0, k), abre: mix(a.abre || 0, b.abre || 0, k), sobe: mix(a.sobe || 0, b.sobe || 0, k) }; };
// passa de uma pose para outra sem corte (k pode passar um pouco de 1: e o "coice" do golpe)
function misturar(a, b, k) {
  if (k === 1) return b; if (k <= 0) return a; const n = (o, p) => { const r = {}; for (const q in p) r[q] = typeof p[q] === 'number' ? mix(o[q] ?? p[q], p[q], k) : k > .5 ? p[q] : o[q] ?? p[q]; return r; }, r = n(a, b); r.pernas = a.pernas.map((p, i) => n(p, b.pernas[i])); r.bracos = a.bracos.map((q, i) => misturaBraco(q, b.bracos[i], k)); r.cabeca = n(a.cabeca, b.cabeca); return r;
}
const semVolta = a => b => ({ ...a, yaw: a.yaw - Math.round((a.yaw - b.yaw) / TAU) * TAU });
// roteiro de poses: [quando, pose, duracao, curva]
const reta = u => lim(u, 0, 1), bate = u => 1 - (1 - lim(u, 0, 1)) ** 3, coice = u => pula(u, 1);
function cena(L, t) { let r = L[0][1]; for (const [q, p, d = .25, c = suave] of L.slice(1)) if (t > q) r = misturar(r, p, c((t - q) / d)); return r; }
const com = (P, o) => ({ ...P, ...o, cabeca: { ...P.cabeca, ...o.cabeca } });
const troca2 = ([a, b]) => [b, a], espelha = P => ({ ...P, yaw: -P.yaw, hipX: -P.hipX, roll: -P.roll, twist: -P.twist, pernas: troca2(P.pernas), bracos: troca2(P.bracos), cabeca: { ...P.cabeca, yaw: -P.cabeca.yaw, tilt: -P.cabeca.tilt, olharX: -(P.cabeca.olharX || 0), sobrE: P.cabeca.sobrD, sobrD: P.cabeca.sobrE } });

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
    cabeca: { yaw: .07 * sin(t * TAU / 5.2 - .5), tilt: .028 * sin(t * TAU / 5.2 + .8), desce: -1.3 * sin(t * TAU / 2.6 - .5), nod: .8 * r, frente: 0, olho: pisca(t), olharX: 0, olharY: 0, boca: 'sorriso', abertura: 0, sobrE: 0, sobrD: 0, sobrInc: .35, balanco: r * .6 } };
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
    bracos: [b(f - PI / 2 - .25), b(f + PI / 2 - .25)], cabeca: { yaw: vira + .03 * sin(f), tilt: .022 * sin(f - .5), desce: 2.2 * cos(2 * f - .9), nod: 1.2 * sin(2 * f), frente: 3, olho: pisca(t), olharX: 0, olharY: 0, boca: 'sorriso', abertura: 0, sobrE: 0, sobrD: 0, sobrInc: .35, balanco: 2.6 * sin(2 * f - .6) } };
}
// furtivo: passo lento, joelhos dobrados, adagas prontas e o olhar vigiando em volta
const T_FURTIVO = 1.5;
function furtivo(t) {
  const P = anda(t / T_FURTIVO * T_ANDA, LADO, -35 * RAD), f = t / T_FURTIVO * TAU, c = t % 4.5, olha = janela(c, 2.4, 3.6, .35), s = sin(f);
  return com(P, { hipY: EM_PE - 62 - 5 * cos(2 * f), lean: .5, twist: -.08 * cos(f), ...vento(.2, .06, t, 4), pernas: P.pernas.map(p => ({ ...p, pitch: p.pitch * .75, y: TORNOZELO + (p.y - TORNOZELO) * .9 })),
    bracos: [arma([.34, -.8, .2 + .16 * s], [.1, .1 + .08 * s, 1], [0, -1, -.2], .1), arma([.3, -.7, .45 - .16 * s], [-.1, .3 - .08 * s, 1], [0, -1, -.2], .1)], cabeca: { yaw: -35 * RAD - .75 * olha, desce: 8 + 2 * cos(2 * f), frente: 10, olharX: 1 - 2.2 * olha, boca: 'reta', sobrInc: .8, olho: pisca(t, .85), sobrE: olha * .6 } });
}

// ---------- corrida com as duas adagas ----------
// coxa e joelho em graus ao longo da volta (0 = pe toca o chao na frente)
const perCorre = ciclo([[0, 36, 30], [.11, 22, 44], [.23, 0, 32], [.36, -29, 12], [.47, -27, 62], [.59, 4, 112], [.72, 47, 112], [.86, 62, 74]]), T_CORRE = .32;
function corre(t, yaw, vira = 0) {
  const p = t / T_CORRE, f = p * TAU, perna = q => { const [c, j] = perCorre(q), a = c * RAD, b = (c - j) * RAD, q1 = ((q % 1) + 1) % 1, noChao = q1 < .3 ? 1 : q1 < .4 ? (0.4 - q1) / .1 : q1 > .92 ? (q1 - .92) / .08 : 0, pitch = mix(b * .85 + 4 * RAD, q1 > .9 ? 12 * RAD : 0, noChao); return { z: COXA * sin(a) + CANELA * sin(b), h: COXA * cos(a) + CANELA * cos(b), pitch, x: -10 }; }, A = perna(p), B = perna(p + .5), precisa = q => q.h + TORNOZELO * cos(q.pitch) + 30 * max(0, -sin(q.pitch)), ar = 13 * max(0, cos(2 * f - 1.7 * PI + .2)) ** 1.5;
  const hip = max(precisa(A), precisa(B)) * .55 + (EM_PE - 24) * .45 + ar, pe = q => ({ z: q.z, y: max(TORNOZELO * cos(q.pitch) + 26 * max(0, -sin(q.pitch)), hip - q.h), pitch: q.pitch, x: q.x }), b = f2 => { const s = sin(f2), B = balancar((-8 + 50 * s) * RAD, (84 + 20 * s) * RAD, .24), w = (76 + 70 * s) * RAD; return arma(B.u, B.f, [.25, -sin(w), -cos(w)], -.12); };
  return { yaw, hipX: 5 * sin(f), hipY: hip, hipZ: 0, lean: .27, roll: -.035 * sin(f), twist: -.26 * cos(f - .3), ar, pernas: [pe(A), pe(B)], bracos: [b(f - PI / 2 + .1), b(f + PI / 2 + .1)], ...vento(1.12, .2, t, TAU / T_CORRE),
    cabeca: { yaw: vira, tilt: .035 * sin(f - .4) + .05 * sin(yaw + vira), desce: 4 + 3 * cos(2 * f - .4), nod: 1.5 * sin(2 * f), frente: 4, olho: pisca(t, .92), olharX: 0, olharY: 0, boca: 'reta', abertura: 0, sobrE: 0, sobrD: 0, sobrInc: .9, balanco: 5 * sin(2 * f - .9) } };
}

// ---------- em guarda (virado 3/4 para a direita; braco 0 = o de perto) ----------
const pe = (z, y = TORNOZELO, pitch = 0, x = 0) => ({ z, y, pitch: pitch * RAD, x }), VIRA = 42 * RAD;
const GUARDA = [arma([.42, -.85, -.3], [.1, .12, 1], [0, 1, .1], .75), arma([.25, -.62, .75], [-.28, .62, .7], [-.5, -.7, .5], .1)];
function guarda(t) {
  const b = sin(t * TAU / .9), P = emPe(t); return com(P, { yaw: VIRA, hipX: 0, hipY: EM_PE - 44 + 5 * b, lean: .2 + .015 * b, roll: 0, twist: -.2, pernas: [pe(-62, 44, -16, 6), pe(62, 34, 0, 6)], ...vento(.22, .09, t, 4.2), bracos: GUARDA.map((q, i) => flutua({ ...q, sobe: 2 * b }, t * 2, i * 2, .02)),
    cabeca: { yaw: -.22, tilt: .02 * sin(t * 2), desce: 5 - 2 * b, frente: 6, olho: pisca(t, .88), boca: 'seria', sobrInc: 1.1, balanco: b } });
}
// sacar: as maos cruzam ate a cintura, puxam as adagas, giram as duas nos dedos e depois guardam
function sacar(t) {
  t %= 5; const P = emPe(t), bainhaDe = (i, dz = 0) => alcanca([-4 + dz, -186, 26], [.9, .1, -.6], { mao: 'punho', lam: [.2, -1, -.42], polegar: [0, 1, .4] }), pega = [bainhaDe(0), bainhaDe(1)], puxa = pega.map(q => ({ ...q, adaga: 1 })), alto = arma([.75, -.45, .2], [.4, 1, .2], [.9, 0, .3], 1.5), x = [arma([.2, -.95, .42], [-.72, .34, .62], [.1, 1, 0], .25), arma([.2, -.98, .34], [-.72, .24, .72], [.1, 1, 0], .25)], largo = arma([.72, -.66, .2], [.78, .1, .62], [.3, .6, .7], .55);
  const seq = i => { const L = [[0, P.bracos[i]], [.35, pega[i], .28], [.68, puxa[i], .04, reta], [.74, alto, .2, coice], [1.25, x[i], .2, coice], [2, largo, .16, coice], [3.45, puxa[i], .32], [3.85, pega[i], .04, reta], [4, P.bracos[i], .4]]; let r = L[0][1]; for (const [q, b, d, c = suave] of L.slice(1)) if (t > q) r = misturaBraco(r, b, c((t - q) / d)); if (t > 2.35 && t < 3.1) { const a = suave((t - 2.35) / .75) * TAU * 2, [l0, l1, l2] = norm(r.lam); r = { ...r, lam: [l0 * .4, l1 * cos(a) - l2 * sin(a), l1 * sin(a) + l2 * cos(a)] }; } return r; }, on = janela(t, .7, 3.5, .2), gol = janela(t, 2, 2.3, .12), ab = janela(t, .35, .7, .2) + janela(t, 3.45, 3.95, .25);
  return com(P, { hipY: P.hipY - 12 * on - 5 * ab, lean: .05 * on + .05 * ab, pernas: [pe(-8 * on, 34, 0, 2 + 10 * on), pe(8 * on, 34, 0, 2 + 10 * on)], ...vento(.05 + .1 * on + .25 * gol, .06 + .05 * on, t, 3, .1 * gol), bracos: [seq(0), seq(1)], cabeca: { nod: 5 * ab, olharY: 3 * ab, olho: pisca(t, 1 - .1 * on), sobrInc: .35 + .8 * on, boca: t > 2.1 && t < 3.4 ? 'sorriso' : on > .5 ? 'reta' : 'sorriso', balanco: 4 * gol } });
}

// ---------- pulo ----------
const ABAIXA = P => com(P, { hipY: EM_PE - 112, lean: .55, twist: 0, ...vento(.1, .05, 0, 1), bracos: [arma([.35, -.6, -.85], [.2, -.5, -.6], [0, -.4, 1], .4), arma([.35, -.6, -.8], [.2, -.5, -.5], [0, -.4, 1], .4)], cabeca: { desce: 12, frente: 12, nod: -3, olharY: -2 } });
const SOBE = P => com(P, { hipY: EM_PE - 2, lean: .1, twist: .1, pernas: [pe(-46, 58, -58), pe(-8, 44, -48)], ...vento(.1, .05, 0, 1), bracos: [arma([.5, .5, .6], [.1, 1, .5], [0, .2, -1], .2), arma([.5, .6, .5], [.1, 1, .4], [0, .2, -1], .2)], cabeca: { desce: -4, frente: 0, nod: -5, olharY: -2 } });
const VOA = P => com(P, { hipY: EM_PE - 18, lean: .3, twist: -.25, pernas: [pe(-96, 136, -70), pe(72, 158, -8)], ...vento(.75, .18, 0, 1), bracos: [arma([.8, .25, -.6], [.5, .5, -.5], [0, .5, 1], .3), arma([.6, -.1, .8], [-.1, .45, 1], [0, -1, .1], .2)], cabeca: { desce: 2, frente: 6, nod: 0, sobrInc: 1 } });
const CAI = P => com(P, { hipY: EM_PE - 22, lean: .22, twist: .1, pernas: [pe(-44, 62, -30), pe(46, 50, -14)], ...vento(1.95, .14, 0, 1), bracos: [arma([1, .45, -.2], [.6, .7, .1], [.4, .6, .4], .4), arma([1, .35, .2], [.6, .6, .3], [.4, .6, .4], .4)], cabeca: { desce: 0, frente: 6, nod: 4, olharY: 3 } });
const POUSA = P => com(P, { hipY: EM_PE - 138, lean: .72, twist: -.15, pernas: [pe(-84, 56, -38, 10), pe(58, 34, 0, 12)], ...vento(1.2, .1, 0, 1), bracos: [arma([.75, .15, -.8], [.5, .3, -.8], [.1, 1, -.2], .5), arma([.3, -.8, .5], [-.1, -1, .25], [.3, .1, 1], .1)], cabeca: { desce: 12, frente: 16, nod: -2, olharY: -1, sobrInc: 1.2 } });
const sopra = (P, t, w) => ({ ...P, capaS: sin(t * w), capaC: cos(t * w) }), arco = (t, a, b, h) => { const u = (t - a) / (b - a); return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; }, ergue = (P, ar) => ({ ...P, ar, hipY: P.hipY + ar, pernas: P.pernas.map(p => ({ ...p, y: p.y + ar })) });
function pular(t) { t %= 2.3; const G = guarda(t), P = cena([[0, G], [.12, ABAIXA(G), .26], [.42, SOBE(G), .12, bate], [.56, VOA(G), .24], [.86, CAI(G), .2], [1.1, POUSA(G), .1, bate], [1.4, G, .42]], t); return ergue(sopra(P, t, 9), arco(t, .49, 1.12, 170)); }
// corre, salta de perna aberta e cai correndo
function correPula(t) { t %= 2.24; const R = corre(t, LADO, -35 * RAD), V = com(VOA(R), { yaw: LADO, lean: .26, pernas: [pe(-150, 120, -72, -8), pe(128, 128, 4, -8)], capaV: 1.3, capaA: .2, cabeca: { yaw: -35 * RAD } }), k = suave((t - 1.2) / .14) * (1 - suave((t - 1.8) / .16)); return ergue(sopra(misturar(R, V, min(k, .9999)), t, 12), arco(t, 1.22, 1.94, 150)); }

// ---------- ataques ----------
function atacar(t) {
  t %= 2.6; const G = guarda(t), passo = (a, b) => [pe(a, 46, -22, 6), pe(b, 34, 0, 6)], golpe = (o, c) => com(G, { ...o, cabeca: { boca: 'fala', abertura: .55, sobrInc: 1.4, ...c } });
  const arma1 = com(G, { twist: .5, lean: .12, hipY: EM_PE - 52, bracos: [arma([.9, .3, -.6], [.2, .9, -.3], [0, .5, -1], .4), G.bracos[1]], cabeca: { yaw: -.3 } }), corta1 = golpe({ twist: -.55, lean: .34, hipY: EM_PE - 62, pernas: passo(-76, 78), bracos: [arma([-.1, -.35, 1], [-.75, -.5, .7], [-.5, -.4, 1], 1), arma([.6, -.6, -.5], [.2, -.2, .8], [0, 1, .2], .4)], capaV: .5 });
  const corta2 = golpe({ twist: .55, lean: .2, hipY: EM_PE - 48, pernas: passo(-70, 84), bracos: [arma([.6, -.8, -.3], [.1, -.1, 1], [0, 1, .2], .5), arma([.55, .35, .9], [.4, .75, .6], [.2, 1, .5], 1)], capaV: .6 }), armaX = com(G, { twist: 0, lean: -.02, hipY: EM_PE - 30, bracos: [arma([.6, .75, -.1], [-.1, 1, -.4], [0, .4, -1], .5), arma([.6, .75, -.1], [-.1, 1, -.4], [0, .4, -1], .5)], capaV: .2, cabeca: { desce: -2, boca: 'seria' } });
  const cortaX = golpe({ twist: 0, lean: .52, hipY: EM_PE - 92, hipZ: 14, pernas: passo(-104, 92), bracos: [arma([-.05, -.6, .9], [-.35, -.75, .6], [-.2, -.5, 1], 1.1), arma([-.05, -.5, .95], [-.35, -.6, .75], [-.2, -.5, 1], 1.1)], capaV: 1 }, { abertura: .9, frente: 12, desce: 8 });
  // no meio de cada golpe o braco passa esticado, para a lamina desenhar um arco
  const meio1 = golpe({ twist: 0, lean: .24, hipY: EM_PE - 58, pernas: passo(-70, 72), bracos: [arma([.75, .1, .8], [.45, .12, 1], [-.2, .2, .4], 2), G.bracos[1]] }), meio2 = golpe({ twist: 0, lean: .28, hipY: EM_PE - 56, pernas: passo(-74, 80), bracos: [corta1.bracos[0], arma([.5, -.65, .75], [.55, -.2, 1], [.3, .3, .6], 2)] }), meioX = golpe({ twist: 0, lean: .26, hipY: EM_PE - 58, pernas: passo(-84, 84), bracos: [arma([.45, .3, 1], [.12, .4, 1], [0, .6, .5], 2), arma([.45, .3, 1], [.12, .4, 1], [0, .6, .5], 2)] });
  return sopra(cena([[0, G], [.2, arma1, .24], [.5, meio1, .07, reta], [.57, corta1, .1, bate], [.8, meio2, .07, reta], [.87, corta2, .1, bate], [1.1, armaX, .24], [1.42, meioX, .07, reta], [1.49, cortaX, .1, bate], [1.95, G, .4]], t), t, 8);
}
function girarAtaque(t) {
  t %= 2.5; const G = guarda(t), prepara = com(G, { twist: .5, hipY: EM_PE - 78, lean: .28, bracos: [arma([.5, -.5, -.8], [.1, -.1, -1], [.3, 0, -1], .6), arma([-.2, -.4, .9], [-.95, .1, .3], [-1, 0, .2], .8)], cabeca: { yaw: -.1, desce: 8 } }), roda = com(G, { twist: 0, hipX: 0, hipY: EM_PE - 34, lean: .05, pernas: [pe(-26, 46, -30, 2), pe(30, 40, -20, 2)], ...vento(.5, .05, 0, 1, .95), bracos: [arma([1, -.05, .05], [1, .06, .1], [.4, 0, 1], 1.3), arma([1, -.05, .05], [1, .06, .1], [.4, 0, 1], 1.3)], cabeca: { yaw: 0, boca: 'fala', abertura: .7, sobrInc: 1.3 } });
  const P = cena([[0, G], [.2, prepara, .28], [.55, roda, .14, bate], [1.3, com(G, { hipY: EM_PE - 84, lean: .36, capaV: .9, capaL: .25 }), .16, bate], [1.65, G, .4]], t), u = lim((t - .55) / .85, 0, 1); return { ...sopra(P, t, 10), yaw: P.yaw - TAU * 2 * (1 - (1 - u) ** 1.7) };
}

// ---------- agachar para pegar o item, olhar e guardar na bolsinha ----------
function pegar(t) {
  t %= 5.4; const yaw = 50 * RAD, B = emPe(t, yaw), Z = 128, X = -30, ve = com(B, { lean: .1, cabeca: { yaw: -.25, nod: 8, olharY: 4, frente: 8, desce: 3, sobrE: .9, sobrD: .9 } });
  const baixo = com(B, { hipX: 0, hipY: 128, lean: .86, roll: 0, twist: 0, pernas: [pe(-34, 62, -44, 8), pe(34, 34, 0, 10)], ...vento(.1, .03, t, 2.4), cabeca: { yaw: -.3, nod: 13, olharY: 4, frente: 8, desce: 2, boca: 'reta' } }), alvo = doOmbro(baixo, 0, [X, 72, Z]), apoio = doOmbro(baixo, 1, [46, 128, 74]), estica = alcanca(alvo, [.8, .3, -.5], { mao: 'aberta', polegar: [0, 0, 1] }), joelho = alcanca(apoio, [1, .2, 0], { polegar: [-1, 0, 0] });
  baixo.bracos = [estica, joelho]; const pegou = { ...baixo, bracos: [{ ...estica, mao: 'punho', item: 1, brilho: .6, itemY: 58 }, joelho] }, mostra = { ...alcanca([20, -34, 150], [.6, -1, 0], { mao: 'punho', item: 1, brilho: .9, itemY: -8, polegar: [0, 1, 0] }) }, olha = com(B, { lean: -.02, bracos: [flutua(mostra, t, 0, .015), B.bracos[1]], cabeca: { yaw: -.3, tilt: -.07, nod: 1, olharX: .6, olharY: 0, sobrE: 1, sobrD: 1, boca: 'feliz' } }), bolsa = alcanca([-14, -176, 46], [1, .1, -.4], { mao: 'punho', item: 1, itemY: 20, polegar: [0, 1, 0] }), guardaI = com(B, { bracos: [bolsa, B.bracos[1]], cabeca: { yaw: -.3, nod: 7, olharY: 4 } });
  const solta = { ...guardaI, bracos: [{ ...bolsa, item: 0 }, B.bracos[1]] }, P = cena([[0, B], [.3, ve, .25], [.85, baixo, .48], [1.62, pegou, .06, reta], [1.95, olha, .55], [3.5, guardaI, .35], [3.95, solta, .05, reta], [4.1, B, .4]], t); return { ...P, itemX: X, itemZ: Z, itemA: t < 1.65 ? 1 : suave((t - 4.9) / .4), itemB: .55 + .35 * sin(t * 5) };
}

const vLento = 2 * PASSO / APOIO / T_ANDA, vFurtivo = 2 * PASSO / APOIO / T_FURTIVO, vRapido = 620 / T_CORRE, vira = f => (t, l) => l < 0 ? espelha(f(t)) : f(t);
// lado: +1 vai para a direita, -1 para a esquerda
const MOV = {
  parado: { pose: parado, vel: 0, dura: 4.4 }, girar: { pose: girar, vel: 0, dura: 4.8 },
  'andar-frente': { pose: t => anda(t, 0), vel: vLento, dir: 0 }, 'andar-lado': { pose: (t, l) => anda(t, LADO * l, -35 * RAD * l), vel: vLento, dir: 90, vira: 1 }, 'andar-costas': { pose: t => anda(t, PI), vel: vLento, dir: 180 }, furtivo: { pose: vira(furtivo), vel: vFurtivo, dir: 90, dura: 4.5, vira: 1 },
  'correr-frente': { pose: t => corre(t, 0), vel: vRapido, dir: 0 }, 'correr-lado': { pose: (t, l) => corre(t, LADO * l, -35 * RAD * l), vel: vRapido, dir: 90, vira: 1 }, 'correr-costas': { pose: t => corre(t, PI), vel: vRapido, dir: 180 },
  pular: { pose: vira(pular), vel: 0, dura: 2.3, vira: 1 }, 'correr-pular': { pose: vira(correPula), vel: vRapido, dir: 90, dura: 4.48, vira: 1 },
  sacar: { pose: sacar, vel: 0, dura: 5 }, guarda: { pose: vira(guarda), vel: 0, dura: 2.6, vira: 1 }, atacar: { pose: vira(atacar), vel: 0, dura: 2.6, rastro: 1, vira: 1 }, 'girar-ataque': { pose: vira(girarAtaque), vel: 0, dura: 2.5, rastro: 1, vira: 1 }, pegar: { pose: vira(pegar), vel: 0, dura: 5.4, vira: 1 },
};

// rastro branco das laminas: olha onde as pontas estavam nos instantes anteriores
function rastro(g, nome, t, lado, cx, chao, esc) {
  const m = MOV[nome]; if (!m.rastro) return; const N = 32, dt = .0048, T = t % m.dura, H = []; for (let i = 0; i <= N && T - i * dt > 0; i++) H.push(Boneco.pontas(m.pose(T - i * dt, lado), cx, chao, esc));
  g.save(); for (const b of [0, 1]) for (let i = 1; i < H.length; i++) { const a = H[i - 1][b], c = H[i][b]; if (!a || !c) break; const v = hypot(a[1].x - c[1].x, a[1].y - c[1].y) / esc, al = lim((v - 4) / 13, 0, 1) * (1 - i / (N + 1)) * .8; if (al < .02) continue; g.globalAlpha = al; const q = k => ({ x: mix(a[0].x, a[1].x, k), y: mix(a[0].y, a[1].y, k) }), r = k => ({ x: mix(c[0].x, c[1].x, k), y: mix(c[0].y, c[1].y, k) }), k0 = .15 + .75 * i / N, P = [q(.15 + .75 * (i - 1) / N), q(1), r(1), r(k0)]; g.fillStyle = '#fff'; g.beginPath(); P.forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fill(); } g.restore();
}
const quadro = (g, nome, t, lado, pose, cx, chao, esc) => { Boneco.desenhar(g, pose, cx, chao, esc); rastro(g, nome, t, lado, cx, chao, esc); };

// ---------- para o site do Brasa: acenar, bracos cruzados e olhar so com os olhos ----------
function acenarSite(t) {
  t %= 4; const P = emPe(t), on = janela(t, .25, 3.2), o = sin((t - .35) * TAU * 2.1) * on, A = { u: [.8, -.42 + .04 * o, .22], f: [.2 + .42 * o, 1, .2], mao: 'aberta', polegar: [-1, .1, .1], abre: .3 };
  return com(P, { roll: P.roll + .035 * on, hipX: P.hipX - 5 * on, bracos: [P.bracos[0], misturaBraco(P.bracos[1], A, on)], cabeca: { tilt: P.cabeca.tilt + .08 * on + .015 * o, yaw: .1 * on, sobrE: on, sobrD: on, boca: 'reta' } });
}
const cruzadoSite = (P, t) => [alcanca([-70, -84, 64], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] }), alcanca([-72, -70, 50], [1, -.8, -.1], { mao: 'punho', polegar: [0, 1, 0] })].map((b, i) => flutua({ ...b, sobe: P.bracos[i].sobe }, t, i, .008));
const cruzarSite = t => { const P = emPe(t, 10 * RAD); return com({ ...P, bracos: cruzadoSite(P, t) }, { cabeca: { yaw: P.cabeca.yaw - .12, sobrInc: .8, boca: 'seria' } }); };
// em pe, cabeca quase parada: quem mexe e o olhar (a pagina manda olharX / olharY)
const olharSite = t => emPe(t);
// virada limpa (como nas notas da serie): o corpo vira devagar, os pes trocam de apoio em passinhos
// e a cabeca chega um pouco antes do corpo, saindo do valor que ja tinha
const virarSite = (de, para, dura) => t => {
  const k = suave(lim(t / dura, 0, 1)), kc = suave(lim(t / (dura * .72), 0, 1)), P = emPe(t, mix(de, para, k)), m = sin(lim(t / dura, 0, 1) * PI), q = Math.floor(t / .34) % 2, d = sin((t % .34) / .34 * PI);
  return com({ ...P, pernas: P.pernas.map((p, i) => ({ ...p, y: p.y + (i === q ? 11 * d : 0) * m })) }, { hipY: P.hipY - 2.5 * m, lean: P.lean + .012 * m, cabeca: { yaw: P.cabeca.yaw + lim((kc - k) * (para - de), -.55, .55) } });
};
// chegou perto da tela: estica o pescoco, olha para um lado, para o outro, e volta
const espiarSite = t => { const P = emPe(t), on = janela(t, .2, 3.4, .4), l = sin(lim((t - .5) / 2.6, 0, 1) * TAU); return com(P, { hipY: P.hipY - 42 * on, cabeca: { yaw: .55 * l * on, tilt: P.cabeca.tilt - .06 * on, nod: -4 * on, olharX: 1.1 * l * on, sobrE: on * .6, sobrD: on * .6, boca: 'reta' } }); };
Object.assign(MOV, { 'acenar-site': { pose: acenarSite, vel: 0, dura: 4 }, 'cruzar-site': { pose: cruzarSite, vel: 0, dura: 5 }, 'olhar-site': { pose: olharSite, vel: 0, dura: 6 }, 'espiar-site': { pose: espiarSite, vel: 0, dura: 3.6 }, 'virar-tras': { pose: virarSite(0, -PI, 2.8), vel: 0, dura: 2.8 }, 'virar-frente': { pose: virarSite(-PI, -TAU, 2.8), vel: 0, dura: 2.8 } });
window.Movimentos = { MOV, misturar: (a, b, k) => misturar(semVolta(a)(b), b, lim(k, 0, 1)), suave, quadro };
})();
