(() => {
  const stage = document.querySelector('#adventure-stage');
  const button = document.querySelector('#adventure-fullscreen');
  if (!stage || !button) return;
  const gamePage = button.closest('[data-fullscreen-root]');
  const fullscreenRoot = gamePage || stage;
  const status = document.querySelector('#game-fullscreen-status');
  const canvas = stage.querySelector('canvas');
  let expanded = false;
  let switching = false;

  function update() {
    const active = expanded || document.fullscreenElement === fullscreenRoot;
    let label = gamePage ? 'Tela cheia' : 'Abrir em tela cheia';
    if (expanded && gamePage) label = 'Sair do modo ampliado';
    else if (active) label = 'Sair da tela cheia';
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',label);
    button.title = label;
    button.firstElementChild.textContent = gamePage ? label : (active ? '×' : '⛶');
  }

  function setExpanded(value) {
    expanded = value;
    if (gamePage) {
      gamePage.classList.toggle('game-expanded', value);
      status.textContent = value ? 'A tela cheia do navegador está indisponível. Jogo ampliado na janela.' : '';
    } else {
      stage.classList.toggle('adventure-expanded', value);
      document.documentElement.classList.toggle('adventure-expanded-page', value);
    }
    update();
  }

  function focusGame() {
    if (gamePage && canvas && !canvas.hidden && !stage.querySelector('.adventure-start:not([hidden])')) {
      canvas.focus({preventScroll:true});
    }
  }

  button.addEventListener('click',async ()=>{
    if (switching) return;
    switching = true;
    try {
      if (status) status.textContent = '';
      if (expanded) setExpanded(false);
      else if (document.fullscreenElement === fullscreenRoot) await document.exitFullscreen();
      else await fullscreenRoot.requestFullscreen();
    } catch {
      if (document.fullscreenElement === fullscreenRoot) {
        if (status) status.textContent = 'Não foi possível sair pelo botão. Pressione Esc para sair da tela cheia.';
      } else {
        setExpanded(true);
      }
    } finally {
      switching = false;
      update();
      focusGame();
    }
  });

  button.hidden = false;
  update();
  document.addEventListener('fullscreenchange',update);
  window.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || !expanded) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setExpanded(false);
    if (gamePage && document.activeElement !== button) focusGame();
    else button.focus({preventScroll:true});
  },true);
})();
