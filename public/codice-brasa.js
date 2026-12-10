(() => {
  const categories = ['Personagens','Habilidades','Inventário','NPCs e comércio','Guildas','Mundo e missões'];
  // The episode references describe the series. Game-only controls and stats are omitted.
  const entries = [
    [0,'Lucas',1,'Classe Assassino · Traço Paciente','A cápsula lê a vida de Lucas e revela sua classe. Ele chega à floresta no nível 1 e termina o treino das Presas Gêmeas no nível 3. Técnicas mostradas: Marca de Brasa e Fio de Brasa.'],
    [0,'O Corvo',4,'Nível exibido como ???','Intercepta uma adaga com dois dedos, desfere uma estocada e desaparece entre penas. O episódio deixa nome, classe e nível em aberto.'],
    [0,'Lobo de Cinzas',2,'Criatura da floresta','Os olhos amarelos e as fendas incandescentes denunciam a criatura. Ela lança magma e investe contra Lucas. Ao virar cinzas, deixa duas presas.'],
    [0,'Gigante de Pedra',3,'Guardião encontrado na mina','Lucas retira a Brasa Viva do coração do gigante. A criatura desperta e a fuga segue os trilhos da mina.'],
    [1,'Marca de Brasa',2,'Lucas · Assassino','Apresentada no fim do episódio 1. Lucas marca o ponto onde a adaga crava e pode reaparecer junto dela enquanto a marca está ativa por três segundos. Usa a técnica no confronto com o lobo.'],
    [1,'Fio de Brasa',3,'Lucas','Desbloqueado durante a fuga na mina. O fio se ancora e permite que Lucas se desloque pela fenda.'],
    [1,'Estocada e desaparecimento',4,'O Corvo · Técnicas observadas','O Corvo avança com uma estocada rápida e desaparece em penas. A série ainda não revela os nomes dessas técnicas.'],
    [1,'Investida de magma',2,'Lobo de Cinzas · Ataque observado','O lobo lança magma na trilha. Lucas se esquiva e usa o ambiente e a adaga para virar o confronto.'],
    [2,'Adaga Enferrujada',2,'Básico · Dano 3','Primeira arma de Lucas, encontrada no baú coberto de musgo. É usada contra o lobo e se quebra durante a fuga da mina no episódio 3.'],
    [2,'Presa de Cinzas',2,'Básico · R$ 3 cada','O lobo deixa duas presas. Lucas vende uma e guarda a outra, usada pelo ferreiro na criação das Presas Gêmeas.'],
    [2,'Brasa Viva',3,'Material de forja','Retirada do coração do Gigante de Pedra. O ferreiro usa a Brasa Viva para fundir a Presa de Cinzas.'],
    [2,'Presas Gêmeas',3,'Épica · Dano 30 cada · R$ 400 o par','Duas adagas criadas na forja. Lucas testa as lâminas no treino que o leva ao nível 3.'],
    [2,'Pena do Corvo',4,'Classe e valor exibidos como ???','Lucas recolhe uma pena após o encontro. A tela do item deixa sua classe e seu valor em aberto.'],
    [3,'Ferreiro',3,'NPC · Forja da Vila','Pede uma Brasa Viva e cria as Presas Gêmeas quando Lucas volta da mina com os materiais.'],
    [3,'Veteranos da taverna',3,'Vila · Personagens sem nome revelado','A taverna mostra veteranos reagindo à Adaga Enferrujada antes de Lucas procurar o ferreiro.'],
    [3,'Mercado e venda de itens',2,'Comércio · Presa de Cinzas','A interface mostra que uma presa vale R$ 3. Lucas vende uma das duas. A série ainda não apresenta um catálogo completo do mercado.'],
    [4,'Guilda da Serpente',4,'Estandarte verde','Aparece atrás de Lucas no cerco. Liderança, requisitos de entrada e habilidades da guilda ainda não foram revelados.'],
    [4,'Lobo de Ferro',4,'Estandarte azul-acinzentado','É uma das guildas que aparecem à frente de Lucas. O episódio termina com a rota de fuga em aberto.'],
    [4,'Sol Rubro',4,'Estandarte vermelho e dourado','Também aparece à frente de Lucas. O episódio 4 não resolve o confronto entre as três guildas.'],
    [5,'A cápsula',1,'Vida real · Entrada em Brasa','Lucas economiza trabalhando na cafeteria. A cápsula usa suas lembranças para definir a classe e o traço.'],
    [5,'Floresta de Cinzas',2,'Baú · Lobo · Caminho para a vila','Lucas começa com nível 1, 0/100 de experiência, 100/100 de vida, 50/50 de energia e inventário com 12 espaços vazios. Avança ao nível 2 após o lobo.'],
    [5,'Vila, taverna e forja',3,'Exploração · Missão do ferreiro','A torre iluminada indica a chegada à vila. A missão da forja liga a vila à mina e termina com a criação das Presas Gêmeas.'],
    [5,'Mina de cristais',3,'Missão · Recuperar a Brasa Viva','Os trilhos levam ao gigante. Lucas retira seu núcleo, desperta o guardião e usa o Fio de Brasa para escapar.'],
    [5,'Cartaz de procurado',4,'Recompensa de R$ 1.000','O rosto de Lucas aparece num cartaz na vila. O cerco das três guildas encerra o episódio.']
  ];

  const open = document.querySelector('#codice-open');
  const panel = document.querySelector('#codice-brasa');
  const city = document.querySelector('.guide-shell .city');
  const areaButtons = [...document.querySelectorAll('.guide-shell [data-area]')];
  const filters = document.querySelector('#codice-categories');
  const search = document.querySelector('#codice-search');
  const grid = document.querySelector('#codice-grid');
  const count = document.querySelector('#codice-count');
  let category = 0;
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
  const buttons = categories.map((label,index)=>{
    const button = document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.addEventListener('click',()=>{
      category=index;
      search.value='';
      render();
    });
    return button;
  });
  filters.append(...buttons);

  function createCard([group,title,episode,meta,text]) {
    const key = normalize(title).replace(/[^a-z0-9]+/g,'-');
    const card = document.createElement('article');
    card.className = 'codice-card';
    const turn = document.createElement('div');
    turn.className = 'codice-card-turn';

    const front = document.createElement('button');
    front.type = 'button';
    front.className = 'codice-card-front';
    front.setAttribute('aria-label', 'Virar carta de '+title);
    front.setAttribute('aria-controls', 'codice-ficha-'+key);
    front.setAttribute('aria-expanded', 'false');
    const illustration = document.createElement('img');
    illustration.src = 'assets/codice/'+key+'.webp';
    illustration.alt = '';
    illustration.width = 540;
    illustration.height = 810;
    illustration.loading = 'lazy';
    illustration.decoding = 'async';
    const caption = document.createElement('span');
    caption.className = 'codice-card-caption';
    const episodeLabel = document.createElement('span');
    episodeLabel.className = 'codice-card-episode';
    episodeLabel.textContent = 'Episódio '+episode;
    const name = document.createElement('span');
    name.className = 'codice-card-name';
    name.textContent = title;
    const hint = document.createElement('span');
    hint.className = 'codice-card-hint';
    hint.textContent = '↻ Ver ficha';
    caption.append(episodeLabel,name,hint);
    front.append(illustration,caption);

    const back = document.createElement('div');
    back.className = 'codice-card-back';
    back.id = 'codice-ficha-'+key;
    back.inert = true;
    back.setAttribute('aria-hidden','true');
    const category = document.createElement('span');
    category.className = 'codice-card-episode';
    category.textContent = categories[group];
    const heading = document.createElement('h4');
    heading.textContent = title;
    const detail = document.createElement('p');
    detail.className = 'chapter';
    detail.textContent = meta;
    const copy = document.createElement('p');
    copy.textContent = text;
    const actions = document.createElement('div');
    actions.className = 'codice-card-actions';
    const source = document.createElement('a');
    source.href = '#ep'+episode;
    source.className = 'inline';
    source.textContent = 'Ver episódio '+episode;
    const returnToArt = document.createElement('button');
    returnToArt.type = 'button';
    returnToArt.textContent = '↻ Ver imagem';
    returnToArt.setAttribute('aria-label','Virar carta de '+title+' para a imagem');
    actions.append(source,returnToArt);
    back.append(category,heading,detail,copy,actions);
    turn.append(front,back);
    card.append(turn);

    function flip(showDetails) {
      card.classList.toggle('is-flipped',showDetails);
      front.setAttribute('aria-expanded',String(showDetails));
      front.inert = showDetails;
      back.inert = !showDetails;
      back.setAttribute('aria-hidden',String(!showDetails));
      (showDetails ? returnToArt : front).focus({preventScroll:true});
    }
    front.addEventListener('click',()=>flip(true));
    returnToArt.addEventListener('click',()=>flip(false));
    back.addEventListener('click',event=>{
      if (!event.target.closest('a,button') && !window.getSelection()?.toString()) flip(false);
    });
    card.addEventListener('keydown',event=>{
      if (event.key==='Escape' && card.classList.contains('is-flipped')) {
        event.preventDefault();
        flip(false);
      }
    });
    return card;
  }

  function render() {
    const query = normalize(search.value);
    buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(!query && index===category)));
    const results = entries.filter(([group,title,episode,meta,text])=>query
      ? query.split(/\s+/).every(word=>normalize([categories[group],title,'episodio '+episode,meta,text].join(' ')).includes(word))
      : group===category);
    grid.replaceChildren(...results.map(createCard));
    count.textContent=results.length ? results.length+(results.length===1?' ficha':' fichas') : 'Nenhuma ficha corresponde à busca.';
  }
  open.addEventListener('click',()=>{
    areaButtons.forEach(button=>button.setAttribute('aria-pressed','false'));
    open.setAttribute('aria-pressed','true');
    city.hidden=true;
    panel.hidden=false;
    render();
  });
  areaButtons.forEach(button=>button.addEventListener('click',()=>{
    panel.hidden=true;
    city.hidden=false;
    open.setAttribute('aria-pressed','false');
  }));
  search.addEventListener('input',render);
})();
