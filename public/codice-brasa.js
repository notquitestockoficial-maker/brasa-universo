(() => {
  const categories = ['Personagens','Habilidades','Inventário','NPCs e comércio','Guildas','Mundo e missões'];
  // The episode references describe the series. Game-only controls and stats are omitted.
  const entries = [
    [0,'Lucas',1,'Classe Assassino · Traço Paciente','A cápsula lê a vida de Lucas e revela sua classe. Ele chega à floresta no nível 1 e termina o treino das Presas Gêmeas no nível 3. Técnicas mostradas: Marca de Brasa e Fio de Brasa.','guia/leitura.webp'],
    [0,'O Corvo',4,'Nível exibido como ???','Intercepta uma adaga com dois dedos, desfere uma estocada e desaparece entre penas. O episódio deixa nome, classe e nível em aberto.','jogo/c20-corvo-nivel.webp'],
    [0,'Lobo de Cinzas',2,'Criatura da floresta','Os olhos amarelos e as fendas incandescentes denunciam a criatura. Ela lança magma e investe contra Lucas. Ao virar cinzas, deixa duas presas.','guia/lobo.webp'],
    [0,'Gigante de Pedra',3,'Guardião encontrado na mina','Lucas retira a Brasa Viva do coração do gigante. A criatura desperta e a fuga segue os trilhos da mina.','guia/gigante.webp'],
    [1,'Marca de Brasa',2,'Lucas · Assassino','Apresentada no fim do episódio 1. Lucas marca o ponto onde a adaga crava e pode reaparecer junto dela enquanto a marca está ativa por três segundos. Usa a técnica no confronto com o lobo.','jogo/c08-teleporte-adaga.webp'],
    [1,'Fio de Brasa',3,'Lucas','Desbloqueado durante a fuga na mina. O fio se ancora e permite que Lucas se desloque pela fenda.','jogo/c16-fio-brasa.webp'],
    [1,'Estocada e desaparecimento',4,'O Corvo · Técnicas observadas','O Corvo avança com uma estocada rápida e desaparece em penas. A série ainda não revela os nomes dessas técnicas.','jogo/c21-corvo-estocada.webp'],
    [1,'Investida de magma',2,'Lobo de Cinzas · Ataque observado','O lobo lança magma na trilha. Lucas se esquiva e usa o ambiente e a adaga para virar o confronto.','jogo/c05-esquiva.webp'],
    [2,'Adaga Enferrujada',2,'Básico · Dano 3','Primeira arma de Lucas, encontrada no baú coberto de musgo. É usada contra o lobo e se quebra durante a fuga da mina no episódio 3.','guia/bau.webp'],
    [2,'Presa de Cinzas',2,'Básico · R$ 3 cada','O lobo deixa duas presas. Lucas vende uma e guarda a outra, usada pelo ferreiro na criação das Presas Gêmeas.','jogo/c09-lobo-morte.webp'],
    [2,'Brasa Viva',3,'Material de forja','Retirada do coração do Gigante de Pedra. O ferreiro usa a Brasa Viva para fundir a Presa de Cinzas.','jogo/c14-pegar-brasa.webp'],
    [2,'Presas Gêmeas',3,'Épica · Dano 30 cada · R$ 400 o par','Duas adagas criadas na forja. Lucas testa as lâminas no treino que o leva ao nível 3.','guia/presas.webp'],
    [2,'Pena do Corvo',4,'Classe e valor exibidos como ???','Lucas recolhe uma pena após o encontro. A tela do item deixa sua classe e seu valor em aberto.','jogo/c23-corvo-penas.webp'],
    [3,'Ferreiro',3,'NPC · Forja da Vila','Pede uma Brasa Viva e cria as Presas Gêmeas quando Lucas volta da mina com os materiais.','guia/pedido.webp'],
    [3,'Veteranos da taverna',3,'Vila · Personagens sem nome revelado','A taverna mostra veteranos reagindo à Adaga Enferrujada antes de Lucas procurar o ferreiro.','jogo/c11-taverna-risos.webp'],
    [3,'Mercado e venda de itens',2,'Comércio · Presa de Cinzas','A interface mostra que uma presa vale R$ 3. Lucas vende uma das duas. A série ainda não apresenta um catálogo completo do mercado.','jogo/c09-lobo-morte.webp'],
    [4,'Guilda da Serpente',4,'Estandarte verde','Aparece atrás de Lucas no cerco. Liderança, requisitos de entrada e habilidades da guilda ainda não foram revelados.','jogo/c25-tres-guildas.webp'],
    [4,'Lobo de Ferro',4,'Estandarte azul-acinzentado','É uma das guildas que aparecem à frente de Lucas. O episódio termina com a rota de fuga em aberto.','jogo/c25-tres-guildas.webp'],
    [4,'Sol Rubro',4,'Estandarte vermelho e dourado','Também aparece à frente de Lucas. O episódio 4 não resolve o confronto entre as três guildas.','jogo/c25-tres-guildas.webp'],
    [5,'A cápsula',1,'Vida real · Entrada em Brasa','Lucas economiza trabalhando na cafeteria. A cápsula usa suas lembranças para definir a classe e o traço.','guia/leitura.webp'],
    [5,'Floresta de Cinzas',2,'Baú · Lobo · Caminho para a vila','Lucas começa com nível 1, 0/100 de experiência, 100/100 de vida, 50/50 de energia e inventário com 12 espaços vazios. Avança ao nível 2 após o lobo.','guia/inventario.webp'],
    [5,'Vila, taverna e forja',3,'Exploração · Missão do ferreiro','A torre iluminada indica a chegada à vila. A missão da forja liga a vila à mina e termina com a criação das Presas Gêmeas.','guia/chegada.webp'],
    [5,'Mina de cristais',3,'Missão · Recuperar a Brasa Viva','Os trilhos levam ao gigante. Lucas retira seu núcleo, desperta o guardião e usa o Fio de Brasa para escapar.','guia/gigante.webp'],
    [5,'Cartaz de procurado',4,'Recompensa de R$ 1.000','O rosto de Lucas aparece num cartaz na vila. O cerco das três guildas encerra o episódio.','jogo/c24-procurado.webp']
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

  function render() {
    const query = normalize(search.value);
    buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(!query && index===category)));
    const results = entries.filter(([group,title,episode,meta,text])=>query
      ? query.split(/\s+/).every(word=>normalize([categories[group],title,'episodio '+episode,meta,text].join(' ')).includes(word))
      : group===category);
    grid.replaceChildren(...results.map(([,title,episode,meta,text,image])=>{
      const card = document.createElement('article');
      const picture = document.createElement('img');
      picture.src='assets/'+image;
      picture.alt='';
      picture.loading='lazy';
      const body=document.createElement('div');
      const detail=document.createElement('p');
      const heading=document.createElement('h4');
      const copy=document.createElement('p');
      const source=document.createElement('a');
      detail.className='chapter';
      detail.textContent=meta;
      heading.textContent=title;
      copy.textContent=text;
      source.href='#ep'+episode;
      source.className='inline';
      source.textContent='Ver episódio '+episode+' ↗';
      body.append(detail,heading,copy,source);
      card.append(picture,body);
      return card;
    }));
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
