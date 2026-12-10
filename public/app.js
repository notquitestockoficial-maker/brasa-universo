(() => {
  const city=document.querySelector('#cidade');
  const header=document.querySelector('#cidade-titulo');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sequenceStatus=document.querySelector('#sequence-status');
  const hero=document.querySelector('.hero');
  const portalVideo=document.querySelector('#portal-video');
  const skip=document.querySelector('#skip-sequence');
  let opening=true;
  let recovery;
  function arrive(advance) {
    if (!opening) return;
    opening=false;
    clearTimeout(recovery);
    portalVideo.pause();
    document.querySelector('#sound-toggle')?.setAttribute('hidden','');
    if (advance && !motion.matches) hero.classList.add('arriving');
    setTimeout(() => {
      document.body.classList.remove('intro-pending');
      if (advance && hero.getBoundingClientRect().bottom>48) {
        city.scrollIntoView({behavior:motion.matches?'instant':'smooth'});
        header.focus({preventScroll:true});
        sequenceStatus.textContent='Você chegou ao guia de Brasa.';
      }
      setTimeout(()=>hero.classList.remove('arriving'),450);
    }, advance && !motion.matches ? 240 : 0);
  }
  portalVideo.addEventListener('playing', () => {
    if (opening) hero.classList.add('show-video');
  });
  portalVideo.addEventListener('ended',()=>arrive(true));
  portalVideo.addEventListener('error',()=>arrive(false));
  skip.addEventListener('click',()=>{
    if (opening) return arrive(true);
    city.scrollIntoView();
    header.focus({preventScroll:true});
  });
  document.querySelector('.skip').addEventListener('click',()=>arrive(false));
  const tall=innerHeight>innerWidth;
  const px=innerWidth*Math.min(devicePixelRatio||1,2);
  const pick=tall
    ? (px<=820?'abertura-vertical-720':'abertura-vertical-1080')
    : (px<=1400?'capsula-site-720-v2':'capsula-site-1080-v2');
  hero.classList.add(tall?'tall':'wide');
  portalVideo.src='assets/'+pick+'.mp4';
  const poster=hero.querySelector('.portal-poster');
  if (poster) {
    poster.src=tall?'assets/abertura-vertical.jpg':'assets/capsula-site-v2.webp';
    poster.width=tall?720:1920;
    poster.height=tall?1280:1080;
  }
  const gate=document.querySelector('#intro-gate');
  const sound=document.querySelector('#sound-toggle');
  function start(withSound) {
    gate.classList.add('gone');
    setTimeout(()=>gate.hidden=true,500);
    recovery=setTimeout(()=>arrive(true),tall?46000:19000);
    portalVideo.muted=!withSound;
    portalVideo.currentTime=0;
    portalVideo.play().catch(()=>{
      portalVideo.muted=true;
      if (sound) sound.hidden=false;
      return portalVideo.play();
    }).catch(()=>arrive(false));
  }
  if (sound) sound.addEventListener('click',()=>{ portalVideo.muted=false; sound.hidden=true; portalVideo.play().catch(()=>{}); });
  gate.querySelector('#intro-enter').addEventListener('click',()=>start(true));
  gate.querySelector('#intro-mute').addEventListener('click',()=>start(false));
  gate.querySelector('#intro-skip').addEventListener('click',()=>{ gate.classList.add('gone'); gate.hidden=true; arrive(true); });
  if (location.hash || motion.matches || navigator.connection?.saveData) {
    gate.hidden=true;
    arrive(false);
  } else if (tall) {
    portalVideo.preload='metadata';
  } else {
    gate.hidden=true;
    sound.hidden=false;
    start(false);
  }

  const places={
    'vida-real':['Vida real','Na cafeteria, Lucas trabalha e junta dinheiro para comprar a cápsula.',1],
    floresta:['Floresta','Lucas chega ao jogo no nível 1, com o inventário vazio.',2],
    vila:['Vila','A torre do relógio guia Lucas até a vila. Lá ele encontra o ferreiro.',3]
  };
  const milestones=[
    {
      area:'vida-real', scene:'vida-real', media:'escola', title:'Os dias na escola',
      copy:'Antes de conhecer Brasa, Lucas era alvo de piadas dos colegas.',
      prompt:'Como Lucas reage quando riem dele na escola?',
      options:['Ele nunca revida','Ele parte para cima'], answer:0,
      hint:'Observe Lucas diante dos colegas e do material espalhado.',
      reward:'A paciência de Lucas aparece desde a escola.'
    },
    {
      area:'vida-real', scene:'vida-real', media:'cafeteria', title:'Juntar o dinheiro',
      copy:'Dois anos depois, Lucas trabalha e economiza para realizar o sonho.',
      prompt:'Onde Lucas trabalha enquanto junta dinheiro?',
      options:['Em uma oficina','Em uma cafeteria'], answer:1,
      hint:'Repare no avental, na bandeja e nas mesas.',
      reward:'O trabalho na cafeteria aproxima Lucas do jogo.'
    },
    {
      area:'vida-real', scene:'vida-real', media:'compra', title:'Confirmar a compra',
      copy:'No quarto, Lucas recebe a confirmação da compra no celular.',
      prompt:'O que ele compra para entrar no mundo de Brasa?',
      options:['A cápsula do jogo','Um par de adagas'], answer:0,
      hint:'Olhe o equipamento que aparece na tela do celular.',
      reward:'A cápsula de Brasa agora pertence a Lucas.'
    },
    {
      area:'vida-real', scene:'vida-real', media:'leitura', title:'Passar pela cápsula',
      copy:'A cápsula percorre as lembranças de Lucas antes de revelar sua classe.',
      prompt:'Como a cápsula determina a classe de Lucas?',
      options:['Ele escolhe num menu','Ela lê a vida dele'], answer:1,
      hint:'Lembre o que aparece na tela quando a cápsula começa a leitura.',
      reward:'Classe revelada: Assassino. Traço: Paciente.'
    },
    {
      area:'floresta', scene:'floresta', media:'inventario', title:'Conferir o inventário',
      copy:'Lucas chega à floresta no nível 1 e abre a tela de inventário.',
      prompt:'Quantos itens ele tem quando começa?',
      options:['Uma arma','Nenhum item'], answer:1,
      hint:'Veja os espaços do inventário que aparecem na cena.',
      reward:'Inventário vazio. Hora de procurar algum equipamento.'
    },
    {
      area:'floresta', scene:'floresta', media:'bau', title:'Abrir o baú',
      copy:'No meio da trilha, um baú coberto de musgo guarda o primeiro item.',
      prompt:'Você encontra um baú coberto de musgo. O que está dentro?',
      options:['Uma adaga enferrujada','Uma poção de cura'], answer:0,
      hint:'É a primeira arma de Lucas, mesmo com a lâmina gasta.',
      reward:'Adaga enferrujada adicionada ao inventário.'
    },
    {
      area:'floresta', scene:'floresta', media:'lobo', title:'Sobreviver à floresta',
      copy:'Uma criatura de olhos amarelos e fendas incandescentes surge entre as árvores.',
      prompt:'Qual criatura encurrala Lucas na floresta?',
      options:['O lobo de cinzas','O gigante de pedra'], answer:0,
      hint:'Repare no focinho e nas quatro patas.',
      reward:'Lucas sobrevive e recolhe uma presa do lobo.'
    },
    {
      area:'floresta', scene:'vila', media:'chegada', title:'Avistar a vila',
      copy:'De volta ao jogo, Lucas vê luzes ao longe, sob a lua cheia.',
      prompt:'Que lugar Lucas avista além das árvores?',
      options:['Uma mina abandonada','Uma vila iluminada'], answer:1,
      hint:'Procure telhados, janelas acesas e a torre.',
      reward:'A rota para a vila está aberta.'
    },
    {
      area:'vila', scene:'forja', media:'pedido', title:'Conversar com o ferreiro',
      copy:'Na vila, falar com o ferreiro abre uma missão para conseguir uma arma melhor.',
      prompt:'O que o ferreiro pede para preparar uma nova arma?',
      options:['Uma brasa viva','Madeira da floresta'], answer:0,
      hint:'O ferreiro precisa de algo que ainda está aceso.',
      reward:'Missão aceita: trazer uma brasa viva.'
    },
    {
      area:'vila', scene:'mina', media:'gigante', title:'Entrar na mina',
      copy:'Entre cristais azuis, Lucas encontra o gigante de pedra e o seu núcleo incandescente.',
      prompt:'Onde Lucas encontra a brasa viva?',
      options:['Num baú junto aos trilhos','No coração do gigante de pedra'], answer:1,
      hint:'A luz laranja vem da criatura entre os cristais.',
      reward:'Brasa viva adicionada ao inventário.'
    },
    {
      area:'vila', scene:'forja', media:'presas', title:'Forjar as Presas Gêmeas',
      copy:'O ferreiro aquece a brasa viva e termina o trabalho na bigorna.',
      prompt:'O que sai da forja quando o ferreiro derrete a brasa?',
      options:['Duas adagas','Um escudo'], answer:0,
      hint:'O nome da recompensa está no título do terceiro episódio.',
      reward:'Presas Gêmeas adicionadas ao inventário.'
    },
    {
      area:'vila', scene:'vila', media:'treino', title:'Treinar antes da próxima jornada',
      copy:'Com as novas lâminas, Lucas treina ao pôr do sol com um espantalho de alvo.',
      prompt:'Que nível aparece no fim do treino?',
      options:['Nível 2','Nível 3'], answer:1,
      hint:'Confira o número no painel que surge depois dos golpes.',
      reward:'Nível 3 alcançado. Você concluiu os 12 marcos!'
    }
  ];
  const stage=document.querySelector('.city');
  const placeImage=document.querySelector('#place-image');
  const placeLoop=document.querySelector('#place-loop');
  const pause=document.querySelector('#place-motion');
  let inView=false;
  let paused=false;
  let loadedLoop='';
  function syncPlaceMotion() {
    const media=stage.dataset.media;
    const shouldPlay=inView && !document.hidden && !motion.matches && !paused &&
      !navigator.connection?.saveData && Boolean(media);
    if (!shouldPlay) {
      stage.classList.remove('playing');
      loadedLoop='';
      placeLoop.removeAttribute('src');
      return;
    }
    if (loadedLoop!==media) {
      loadedLoop=media;
      stage.classList.remove('playing');
      placeLoop.src='assets/guia/'+media+'-loop.webp';
    }
  }
  placeLoop.addEventListener('load', () => {
    if (paused || motion.matches || loadedLoop!==stage.dataset.media) return;
    stage.classList.add('playing');
    pause.hidden=false;
  });
  placeLoop.addEventListener('error', () => {
    stage.classList.remove('playing');
    pause.hidden=true;
  });
  pause.addEventListener('click', () => {
    paused=!paused;
    pause.textContent=paused?'Animar cenário':'Pausar cenário';
    if (paused) stage.classList.remove('playing');
    syncPlaceMotion();
  });
  new IntersectionObserver(([entry]) => {
    inView=entry.intersectionRatio>=0.24;
    syncPlaceMotion();
  }, {threshold:0.24}).observe(stage);
  document.addEventListener('visibilitychange',syncPlaceMotion);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      if (opening) arrive(false);
      stage.classList.remove('playing');
      pause.hidden=true;
    }
    syncPlaceMotion();
  });

  function read(key){try{return localStorage.getItem(key);}catch{return null;}}
  function save(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}

  const progressKey='brasa-guia-v2';
  const total=milestones.length;
  const previousProgress=[0,4,6,7,9,10,11];
  const savedProgress=Number(read(progressKey) ?? previousProgress[Number(read('brasa-guia-v1'))] ?? 0);
  let progress=Number.isInteger(savedProgress) && savedProgress>=0 && savedProgress<=total ? savedProgress : 0;
  let area=milestones[progress]?.area || 'missoes';
  const areaButtons=[...document.querySelectorAll('[data-area]')];
  const scenePanel=document.querySelector('#guide-scene');
  const journal=document.querySelector('#guide-journal');
  const prompt=document.querySelector('#guide-prompt');
  const options=document.querySelector('#guide-options');
  const feedback=document.querySelector('#guide-feedback');
  const resume=document.querySelector('#guide-resume');
  const reset=document.querySelector('#guide-reset');

  function addOption(label, action, primary=false) {
    const button=document.createElement('button');
    button.type='button';
    button.className=primary?'primary':'soft';
    button.textContent=label;
    button.addEventListener('click',action);
    options.append(button);
  }

  function changeArea(value) {
    area=value;
    feedback.textContent='';
    renderGuide();
  }

  function renderJournal() {
    const list=document.querySelector('#mission-list');
    list.replaceChildren();
    milestones.forEach((step,index)=>{
      const item=document.createElement('li');
      const state=document.createElement('span');
      state.textContent=index<progress?'Concluído':index===progress?'Atual':'A seguir';
      if (index===progress) item.setAttribute('aria-current','step');
      item.append(step.title,state);
      list.append(item);
    });
    const items=[];
    if (progress>=4) items.push('Classe Assassino · Traço Paciente');
    if (progress>=6 && progress<11) items.push('Adaga enferrujada');
    if (progress===7) items.push('Presa do lobo de cinzas');
    if (progress===10) items.push('Brasa viva');
    if (progress>=11) items.push('Presas Gêmeas');
    if (progress>=12) items.push('Nível 3');
    const inventory=document.querySelector('#guide-inventory');
    inventory.replaceChildren(...(items.length?items:['Inventário vazio']).map(text=>{
      const entry=document.createElement('li');
      entry.textContent=text;
      return entry;
    }));
    resume.hidden=progress===total;
    reset.hidden=progress!==total;
  }

  function renderGuide() {
    window.dispatchEvent(new CustomEvent('brasa-guide-progress',{detail:progress}));
    const step=milestones[progress];
    const journalOpen=area==='missoes';
    const active=step?.area===area;
    const scene=journalOpen?'vila':active?step.scene:area;
    const [name,copy,episode]=places[journalOpen?'vila':area];
    areaButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.area===area)));
    document.querySelector('#guide-count').textContent=progress+' de '+total+' marcos';
    document.querySelector('#guide-meter').value=progress;
    scenePanel.hidden=journalOpen;
    journal.hidden=!journalOpen;
    const media=active?step.media:'';
    pause.hidden=!media || motion.matches || (!paused && !stage.classList.contains('playing'));
    if (scene!==stage.dataset.scene || media!==stage.dataset.media) {
      stage.dataset.scene=scene;
      stage.dataset.media=media;
      stage.classList.remove('playing');
      const still='assets/'+(media?'guia/'+media:scene)+'.webp';
      placeImage.src=still;
      stage.style.setProperty('--scene-art','url("'+still+'")');
    }
    syncPlaceMotion();
    if (journalOpen) return renderJournal();

    document.querySelector('#place-label').textContent='Capítulo 0'+episode;
    document.querySelector('#place-name').textContent=active?step.title:name;
    document.querySelector('#place-copy').textContent=active?step.copy:copy;
    const target=document.querySelector('#place-episode');
    target.href='#ep'+episode;
    target.textContent='Ver episódio '+episode+' ↗';
    document.querySelector('#guide-step').textContent=active
      ? 'Marco '+String(progress+1).padStart(2,'0')+' de '+total
      : 'Jornada de Lucas';
    options.replaceChildren();
    if (!active) {
      prompt.textContent=step?'Próximo marco: '+step.title+'.':'Você completou o guia.';
      addOption(step?'Seguir para '+places[step.area][0]:'Abrir diário de missões',()=>{
        changeArea(step?.area || 'missoes');
        (step?document.querySelector('#place-name'):document.querySelector('#journal-title')).focus({preventScroll:true});
      },true);
      return;
    }
    prompt.textContent=step.prompt;
    step.options.forEach((label,index)=>addOption(label,()=>{
      if (index!==step.answer) {
        feedback.textContent=step.hint;
        return;
      }
      progress++;
      save(progressKey,String(progress));
      area=milestones[progress]?.area || 'missoes';
      renderGuide();
      feedback.textContent=step.reward;
      (progress===total?document.querySelector('#journal-title'):prompt).focus({preventScroll:true});
    }));
  }

  areaButtons.forEach(button=>button.addEventListener('click',()=>changeArea(button.dataset.area)));
  resume.addEventListener('click',()=>{
    changeArea(milestones[progress].area);
    document.querySelector('#place-name').focus({preventScroll:true});
  });
  reset.addEventListener('click',()=>{
    progress=0;
    save(progressKey,'0');
    changeArea('vida-real');
    document.querySelector('#place-name').focus({preventScroll:true});
  });
  renderGuide();

  const episodeVideos=[...document.querySelectorAll('.episode-video')];
  episodeVideos.forEach(video=>video.addEventListener('play',()=>{
    episodeVideos.filter(other=>other!==video).forEach(other=>other.pause());
  }));
  document.querySelector('[data-open=lesson]').addEventListener('click',()=>document.querySelector('#lesson').showModal());
  const exercise=document.querySelector('#exercise');
  exercise.value=read('brasa-aula')||'';
  document.querySelector('#save-exercise').addEventListener('click',()=>{
    const value=exercise.value.trim();
    document.querySelector('#save-status').textContent=!value?'Escreva pelo menos um plano para salvar.':save('brasa-aula',value)?'Seu rascunho foi salvo neste navegador.':'O navegador não permitiu salvar o rascunho.';
  });
})();
