// Palco de um personagem 2D da serie dentro do site: o boneco chapado fazendo os gestos do roteiro (window.ROTEIRO)
// e os olhos sempre seguindo o mouse da pessoa.
// A pagina de fora manda: { olhar: [x, y] } (de -1 a 1, onde esta o mouse em relacao ao boneco) e { rodar: true|false }.
// ROTEIRO: { x, chao, altura, luz, topo, passos: [{ m, dura, de, olhos, perto, moedas, skin }], moedas: { x }, armadura }
//  - topo: parte de cima do quadro que fica FORA do cartao (transparente): o boneco pode passar por ela quando chega perto
//  - perto: 0 = no lugar, 1 = colado na tela (maior e mais baixo, a cabeca sai do cartao); [de, para] = vai mudando no passo
//  - skin: 'veste' / 'tira' = um anel de luz passa de cima para baixo trocando a roupa (ROTEIRO.armadura = cores novas)
(() => {
  const { MOV, misturar, suave, quadro } = Movimentos, tela = document.getElementById('palco'), g = tela.getContext('2d');
  const { sin, cos, min, max, abs, random, PI } = Math, mix = (a, b, k) => a + (b - a) * k, lim = (v, a = 0, b = 1) => max(a, min(b, v));
  const CFG = window.ROTEIRO, TOPO = CFG.topo || 0;
  let W = 0, H = 0, dpr = 1;
  const camadas = [document.createElement('canvas'), document.createElement('canvas')];
  function medir() { dpr = min(1.5, devicePixelRatio || 1); W = tela.clientWidth; H = tela.clientHeight; for (const c of [tela, ...camadas]) { c.width = W * dpr; c.height = H * dpr; } }
  addEventListener('resize', medir); medir();

  // ---------- roupa: cores normais e a armadura ----------
  const ORIG = JSON.parse(JSON.stringify(Boneco.COR)), mascara = Boneco.MASCARA && Boneco.MASCARA.mostra;
  const vestir = arm => { if (!CFG.armadura) return; Object.assign(Boneco.COR, arm ? CFG.armadura : ORIG); if (Boneco.MASCARA) Boneco.MASCARA.mostra = arm ? false : mascara; if (Boneco.AVENTAL) Boneco.AVENTAL.mostra = !arm; };

  // ---------- olhar: segue o mouse; sem mouse, passeia pelos cantos ----------
  let olharFora = null, quando = -1e9, rodar = true;
  addEventListener('message', e => { if (e.origin !== location.origin) return; const d = e.data || {}; if (d.olhar) { olharFora = d.olhar; quando = performance.now(); } if ('rodar' in d) rodar = d.rodar; });
  const CANTOS = [[-1, -2.2], [1, -2.2], [1, 2.6], [-1, 2.6], [0, 0]];
  let ox = 0, oy = 0, cab = 0;

  // ---------- roteiro ----------
  let passo = 0, t = 0, antes = null, troca = 1, ultima = null, perto = 0, armado = false;
  const atual = () => CFG.passos[passo];
  function seguir() { const P = atual(); if (P.skin) armado = P.skin === 'veste'; antes = ultima; troca = 0; t = 0; passo = (passo + 1) % CFG.passos.length; }

  // ---------- moedas ----------
  const moedas = [];
  function soltarMoedas(chao, esc) {
    for (let i = 0; i < 26; i++) moedas.push({ x: W * CFG.moedas.x + (random() - .5) * W * .16, y: -40 - random() * H * .5, vy: random() * 60, vx: (random() - .5) * 40, r: (10 + random() * 6) * esc / .55, gira: random() * 7, vg: 4 + random() * 8, chao: chao - random() * 10 * esc, nota: i % 7 === 0, viva: 1 });
  }
  function desenharMoedas(dt) {
    for (const m of moedas) {
      m.vy += 1600 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.gira += m.vg * dt;
      if (m.y > m.chao) { m.y = m.chao; m.vy *= -.32; m.vx *= .6; m.vg *= .5; if (abs(m.vy) < 40) m.vy = 0; }
      const largura = abs(cos(m.gira)) * .85 + .15;
      g.save(); g.globalAlpha = max(0, m.viva); g.translate(m.x, m.y);
      if (m.nota) { g.rotate(sin(m.gira) * .5); g.fillStyle = '#7fc28a'; g.strokeStyle = '#1d2b1a'; g.lineWidth = 2.5; g.beginPath(); g.rect(-m.r * 1.5, -m.r * .7, m.r * 3, m.r * 1.4); g.fill(); g.stroke(); g.fillStyle = '#1d2b1a'; g.font = `700 ${m.r * .8}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R$', 0, 1); }
      else { g.scale(largura, 1); g.fillStyle = '#f2b638'; g.strokeStyle = '#3a2208'; g.lineWidth = 3 / largura; g.beginPath(); g.arc(0, 0, m.r, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#ffe08a'; g.lineWidth = 2 / largura; g.beginPath(); g.arc(0, 0, m.r * .62, 0, 7); g.stroke(); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(-m.r * .35, -m.r * .35, m.r * .18, 0, 7); g.fill(); }
      g.restore();
    }
  }

  // ---------- anel da troca de roupa ----------
  const faiscas = [];
  function anel(y, cx, esc, frente, forca) {
    const rx = 135 * esc, ry = 26 * esc, k = esc / .55;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[16, .12], [8, .3], [3, .95]]) { g.strokeStyle = `rgba(255,${frente ? 214 : 170},${frente ? 120 : 70},${a * forca})`; g.lineWidth = w * k; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, frente ? 0 : PI, frente ? PI : 2 * PI); g.stroke(); }
    if (frente) { const v = g.createLinearGradient(0, y - 80 * esc, 0, y); v.addColorStop(0, 'rgba(255,190,90,0)'); v.addColorStop(1, `rgba(255,190,90,${.2 * forca})`); g.fillStyle = v; g.fillRect(cx - rx, y - 80 * esc, rx * 2, 80 * esc); }
    g.restore();
  }
  function pintarBoneco(c, nome, tt, pose, cx, chao, esc, arm) {
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); vestir(arm); quadro(x, nome, tt, 1, pose, cx, chao, esc); vestir(false);
  }

  let u = performance.now();
  function laco(n) {
    requestAnimationFrame(laco); if (!rodar || n - u < 31) { if (!rodar) u = n; return; } const dt = min(.05, (n - u) / 1000); u = n;
    t += dt; troca += dt / .45; if (troca >= 1) antes = null;
    let P = atual(); if (t > P.dura) { seguir(); P = atual(); }
    // chegar perto: o cartao comeca em TOPO; perto = maior e mais baixo
    if (Array.isArray(P.perto)) perto = mix(P.perto[0], P.perto[1], suave(lim(t / P.dura))); else perto = mix(perto, P.perto || 0, 1 - Math.exp(-dt * 3));
    const cardY = H * TOPO, cardH = H - cardY, esc = cardH * CFG.altura / 1000 * (1 + 1.25 * perto), chao = cardY + cardH * mix(CFG.chao, 1.25, perto), cx = W * CFG.x;
    const tt = t + (P.de || 0);
    let pose = MOV[P.m].pose(tt, 1); if (antes) pose = misturar(antes, pose, suave(troca)); ultima = pose;
    // olhos: seguem o mouse sempre que ele anda por perto (de costas, nada)
    const recente = olharFora && performance.now() - quando < 4000;
    if (P.olhos !== 'nao') {
      let ax, ay, cabAlvo = 0;
      if (recente && P.olhos !== 'fixo') { ax = lim(olharFora[0], -1.2, 1.2); ay = lim(olharFora[1], -1, 1) * 2.6; cabAlvo = P.olhos === 'gesto' ? 0 : lim(olharFora[0], -1, 1) * .16; }
      else if (P.olhos === 'gesto' || P.olhos === 'fixo') { ax = pose.cabeca.olharX || 0; ay = pose.cabeca.olharY || 0; }
      else { const c = CANTOS[Math.floor(n / 1400) % CANTOS.length]; ax = c[0]; ay = c[1]; }
      ox = mix(ox, ax, 1 - Math.exp(-dt * 12)); oy = mix(oy, ay, 1 - Math.exp(-dt * 12)); cab = mix(cab, cabAlvo, 1 - Math.exp(-dt * 5));
      pose = { ...pose, cabeca: { ...pose.cabeca, olharX: ox, olharY: oy, yaw: (pose.cabeca.yaw || 0) + cab, tilt: (pose.cabeca.tilt || 0) - cab * .15 } };
    }
    if (P.moedas && t < dt * 1.5) soltarMoedas(chao, esc);
    if (!P.moedas) for (const m of moedas) m.viva -= dt * 1.5; for (let i = moedas.length - 1; i >= 0; i--) if (moedas[i].viva <= 0) moedas.splice(i, 1);

    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!TOPO) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    // luz quente atras e sombra no chao, so dentro do cartao
    g.save(); g.beginPath(); g.rect(0, cardY, W, cardH); g.clip();
    const lz = chao - 420 * esc, luz = g.createRadialGradient(cx, lz, 10, cx, lz, 520 * esc); luz.addColorStop(0, CFG.luz); luz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = luz; g.fillRect(0, cardY, W, cardH);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(cx, chao + 4 * esc, 150 * esc, 22 * esc, 0, 0, 7); g.fill(); g.restore();

    if (P.skin) {
      // o anel desce da cabeca ate os pes: acima dele ja e a roupa nova
      const s = suave(lim((t - .2) / (P.dura - .5))), y = mix(chao - 790 * esc, chao + 12 * esc, s), novo = P.skin === 'veste', forca = lim(min(t / .25, (P.dura - t) / .3));
      pintarBoneco(camadas[0], P.m, tt, pose, cx, chao, esc, !novo); pintarBoneco(camadas[1], P.m, tt, pose, cx, chao, esc, novo);
      anel(y, cx, esc, false, forca);
      g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip(); g.drawImage(camadas[0], 0, 0, W, H); g.restore();
      g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.drawImage(camadas[1], 0, 0, W, H); g.restore();
      anel(y, cx, esc, true, forca);
      if (random() < .8) faiscas.push({ x: cx + (random() - .5) * 270 * esc, y, vy: -30 - random() * 80, v: 0, d: .5 + random() * .6 });
    } else { vestir(armado); quadro(g, P.m, tt, 1, pose, cx, chao, esc); vestir(false); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = faiscas.length - 1; i >= 0; i--) { const f = faiscas[i]; f.v += dt; if (f.v > f.d) { faiscas.splice(i, 1); continue; } f.y += f.vy * dt; const a = 1 - f.v / f.d; g.fillStyle = `rgba(255,200,110,${a})`; g.beginPath(); g.arc(f.x, f.y, 2 * esc / .55 * a + .5, 0, 7); g.fill(); }
    g.restore();
    if (CFG.moedas) desenharMoedas(dt);
  }
  requestAnimationFrame(laco);
})();
