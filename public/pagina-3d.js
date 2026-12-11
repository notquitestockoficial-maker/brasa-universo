// Pagina 3D: logotipo da serie (o mesmo do comercial do Brasa) no topo e no rodape, e a dica certa para mouse ou dedo.
(() => {
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logos = [...document.querySelectorAll('canvas[data-logo]')];
  if (!window.Logo || !logos.length) return;
  document.body.classList.add('com-logo');

  // cada canvas desenha no tamanho real da tela; no topo so as letras, no rodape com o simbolo da chama
  const estado = logos.map(c => ({ c, g: c.getContext('2d'), grande: c.dataset.logo === 'rodape', visivel: true }));
  const medir = () => estado.forEach(e => { const r = e.c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); e.c.width = Math.max(1, Math.round(r.width * k)); e.c.height = Math.max(1, Math.round(r.height * k)); });
  const io = new IntersectionObserver(es => es.forEach(x => { const e = estado.find(s => s.c === x.target); if (e) e.visivel = x.isIntersecting; }));
  estado.forEach(e => io.observe(e.c));

  function desenhar(t) {
    for (const e of estado) {
      if (!e.visivel) continue;
      const { c, g } = e, W = c.width, H = c.height;
      // zera o pincel inteiro (o simbolo deixa transformacoes guardadas) e limpa
      if (g.reset) g.reset(); else c.width = W;
      // passa uma luz pelas letras a cada 6 s
      const ciclo = (t / 6) % 1, brilho = ciclo < .35 ? ciclo / .35 : undefined;
      if (e.grande) { const larg = Math.min(W * .62, H * 1.25), es = larg / 430; Logo.desenha(g, W / 2, H / 2 + 38 * es, larg, { t, brilho, clarao: .8 }); }
      else { const larg = Math.min(W * .94, H * 2.9), es = larg / 430; Logo.desenha(g, W / 2, H / 2 - 55 * es, larg, { t, brilho, simbolo: 0, clarao: 0 }); }
    }
  }
  medir(); addEventListener('resize', () => { medir(); if (reduz) desenhar(0); });
  if (reduz) { desenhar(0); return; }
  const inicio = performance.now(); let antes = 0; const loop = n => { requestAnimationFrame(loop); if (n - antes < 31) return; antes = n; desenhar((n - inicio) / 1000); }; requestAnimationFrame(loop);
})();

// ---------- personagens 2D da serie (Lucas, Ferreiro) e a adaga: cada um numa pagina propria ----------
// so carregam quando chegam perto da tela, pausam fora dela, e os olhos seguem o mouse
(() => {
  const quadros = [...document.querySelectorAll('iframe.boneco[data-src]')];
  const lucas = document.querySelector('.lucas-arte');
  const cenaLucas = lucas?.querySelector('.boneco');
  const manda = (f, d) => { if (f.contentWindow) f.contentWindow.postMessage(d, location.origin); };
  const deveRodar = f => f.visivel && !document.hidden && (f !== cenaLucas || lucas.dataset.cena === '2');
  const sincroniza = f => {
    const rodar = deveRodar(f);
    if (rodar && !f.hasAttribute('src')) {
      f.src = f.dataset.src;
      f.addEventListener('load', () => manda(f, { rodar: deveRodar(f) }), { once: true });
    } else if (f.hasAttribute('src')) manda(f, { rodar });
  };
  const io = new IntersectionObserver(es => es.forEach(x => {
    x.target.visivel = x.isIntersecting;
    sincroniza(x.target);
  }), { rootMargin: '300px' });
  quadros.forEach(f => io.observe(f));
  // no maximo um aviso por quadro, mesmo com o mouse correndo
  let ultimo = null, marcado = false;
  const avisar = () => { marcado = false; const e = ultimo; quadros.forEach(f => { if (!deveRodar(f)) return; const r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .25; manda(f, { olhar: [(e.clientX - cx) / (innerWidth * .5), (e.clientY - cy) / (innerHeight * .5)] }); }); };
  addEventListener('pointermove', e => { ultimo = e; if (!marcado) { marcado = true; requestAnimationFrame(avisar); } }, { passive: true });
  document.addEventListener('visibilitychange', () => quadros.forEach(sincroniza));

  if (!cenaLucas) return;
  const secao = lucas.closest('.s-lucas');
  const passos = [...secao.querySelectorAll('.lucas-passo')];
  const narra = matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 761px) and (min-height: 580px), (prefers-reduced-motion: no-preference) and (max-width: 760px) and (min-height: 640px)');
  let pendente = false;
  function atualizarCena() {
    pendente = false;
    secao.classList.toggle('narra', narra.matches);
    const indice = narra.matches ? passos.findLastIndex(passo => passo.getBoundingClientRect().top < innerHeight * .63) : 0;
    const cena = String(Math.max(indice, 0));
    if (lucas.dataset.cena === cena) return;
    lucas.dataset.cena = cena;
    sincroniza(cenaLucas);
  }
  function pedirCena() {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(atualizarCena);
  }
  addEventListener('scroll', pedirCena, { passive: true });
  addEventListener('resize', pedirCena);
  narra.addEventListener('change', pedirCena);
  pedirCena();
})();

// Foto do topo: um único trecho curto, parado quando sai da tela.
(() => {
  const video = document.querySelector('.hero-midia video[data-src]');
  if (!video || navigator.connection?.saveData) return;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  let visivel = false;
  function atualizar() {
    if (reduz.matches || !visivel || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    if (!video.ended) video.play().catch(() => {});
  }
  video.addEventListener('playing', () => video.classList.add('tocando'), { once: true });
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    atualizar();
  }, { threshold: .18 }).observe(video);
  reduz.addEventListener('change', atualizar);
  document.addEventListener('visibilitychange', atualizar);
})();

// O texto continua visível mesmo se o efeito não puder rodar.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const revelar = new IntersectionObserver((entradas, observador) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.add('revelando');
      observador.unobserve(entrada.target);
    }
  }, { threshold: .2 });
  document.querySelectorAll('main h2, .lucas-passo h3').forEach(titulo => revelar.observe(titulo));
})();

// ---------- apoio com Pix: escolher o valor e copiar a chave ----------
(() => {
  const botoes = [...document.querySelectorAll('.niveis button')], status = document.getElementById('apoio-status'), chave = document.getElementById('chave-pix'), copiar = document.getElementById('copiar-pix');
  if (!copiar) return;
  botoes.forEach(b => b.addEventListener('click', () => { botoes.forEach(o => o.setAttribute('aria-checked', o === b)); status.classList.remove('ok'); status.textContent = `${b.querySelector('b').textContent}: ${b.querySelector('span').textContent}. Copie a chave e digite esse valor no app do seu banco.`; }));
  copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(chave.textContent.trim()); status.textContent = 'Chave copiada! Agora é só colar no app do banco. Valeu por acender mais uma brasa.'; status.classList.add('ok'); copiar.classList.remove('copiado'); void copiar.offsetWidth; copiar.classList.add('copiado'); }
    catch { const r = document.createRange(); r.selectNodeContents(chave); const s = getSelection(); s.removeAllRanges(); s.addRange(r); status.textContent = 'Não deu para copiar sozinho: a chave ficou selecionada, é só copiar.'; }
  });
})();

// ---------- conta abre por cima da página ----------
(() => {
  let aberta = null;
  function fechar() {
    if (!aberta) return;
    aberta.remove(); aberta = null; document.documentElement.classList.remove('com-sobreposicao'); window.pausar3d = false;
  }
  function abrirConta() {
    fechar();
    const caixa = document.createElement('div'), quadro = document.createElement('iframe');
    caixa.className = 'sobreposicao'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true');
    caixa.setAttribute('aria-label', 'Conta do Brasa');
    quadro.src = '/conta.html'; quadro.title = 'Conta do Brasa'; quadro.allow = 'autoplay';
    caixa.append(quadro);
    document.body.append(caixa); aberta = caixa; document.documentElement.classList.add('com-sobreposicao');
    window.pausar3d = true; // a capsula para de desenhar enquanto a tela esta coberta
    quadro.addEventListener('load', () => { try { quadro.contentWindow.focus(); } catch {} });
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-abrir="conta"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); abrirConta(); });
  addEventListener('message', e => { if (e.origin === location.origin && e.data === 'conta-fechou') fechar(); });
  // links antigos: /3d.html#conta abre a conta
  if (location.hash === '#conta') abrirConta();
})();
