(() => {
  const stage = document.querySelector('#adventure-stage');
  const button = document.querySelector('#adventure-fullscreen');
  let expanded = false;
  let switching = false;

  function update() {
    const active = expanded || document.fullscreenElement === stage;
    const label = active ? 'Sair da tela cheia' : 'Abrir em tela cheia';
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',label);
    button.title = label;
    button.firstElementChild.textContent = active ? '×' : '⛶';
  }

  function setExpanded(value) {
    expanded = value;
    stage.classList.toggle('adventure-expanded',value);
    document.documentElement.classList.toggle('adventure-expanded-page',value);
    update();
  }

  button.addEventListener('click',async ()=>{
    if (switching) return;
    switching = true;
    try {
      if (expanded) setExpanded(false);
      else if (document.fullscreenElement === stage) await document.exitFullscreen();
      else if (stage.requestFullscreen) {
        try { await stage.requestFullscreen(); }
        catch { setExpanded(true); }
      } else setExpanded(true);
    } finally {
      switching = false;
      update();
    }
  });

  document.addEventListener('fullscreenchange',update);
  window.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || !expanded) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setExpanded(false);
    button.focus({preventScroll:true});
  },true);
})();
