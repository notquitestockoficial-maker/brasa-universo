const step = (kind, z, action, prompt, result, extra = {}) => ({kind, x:0, z, action, prompt, result, ...extra});

export const chapters = [
  {
    number:2,
    title:'A primeira marca',
    ending:'Depois de enfrentar o lobo de cinzas, Lucas retoma a jornada e avista a vila.',
    poster:'assets/guia/lobo.webp',
    xp:'0/100 na chegada · subida de nível após o lobo',
    level:'Nível 1 → Nível 2',
    inventory:['Adaga enferrujada · Básico · Dano 3', 'Presa de Cinzas (1/12)', '+R$ 3 pela outra presa'],
    scenes:[
      {id:'floresta', name:'Floresta de Brasa', targets:[
        step('rune', -1, 'Conferir o status', 'Antes de seguir, confira seu status.', 'Nível 1 · XP 0/100 · Vida 100/100 · Energia 50/50 · Itens 0/12.'),
        step('chest', -5, 'Abrir o baú', 'Siga pela trilha até o baú coberto de musgo.', 'Adaga enferrujada adicionada e equipada.', {equipment:'rusty',checkpoint:true}),
        step('rune', -9, 'Esquivar', 'O lobo cospe magma. Chegue à área marcada e esquive para o lado.', 'Lucas escapa do ataque de magma.', {mode:'dodge',tutorial:'esquiva'}),
        step('branch', -12, 'Saltar para o galho', 'Aproxime-se do galho baixo e execute o salto.', 'Lucas sobe no galho e sai do alcance do lobo.', {mode:'jump',tutorial:'salto'}),
        step('wolf', -17, 'Arremessar adaga', 'Acerte a marca e use a habilidade para reaparecer junto à adaga.', 'Lucas reaparece ao lado da adaga. O lobo vira cinzas e deixa duas presas.', {mode:'mark',tutorial:'marca'}),
        step('fang', -17, 'Recolher as presas', 'Recolha as duas Presas de Cinzas deixadas pelo lobo.', 'Duas presas no inventário. Lucas sobe ao nível 2.', {tutorial:'presa',fangs:2}),
        step('coin', -20, 'Vender uma presa', 'Abra a troca marcada e venda uma das presas.', 'Lucas recebe R$ 3 e guarda a outra presa.', {fangs:1})
      ]},
      {id:'vila', name:'A vila ao longe', intro:'A torre do relógio se destaca além das árvores.', targets:[
        step('village', -3, 'Avistar a vila', 'Busque o caminho iluminado pela torre.', 'As janelas acesas e a torre marcam a chegada à vila.')
      ]}
    ]
  },
  {
    number:3,
    title:'As duas adagas',
    ending:'A brasa viva vira as Presas Gêmeas. O treino de Lucas com as lâminas termina no nível 3.',
    poster:'assets/guia/presas.webp',
    xp:'Subiu de nível após o treino. O saldo seguinte não aparece.',
    level:'Nível 2 → Nível 3',
    inventory:['Presas Gêmeas · Épica · Dano 30 cada', 'Valor mostrado · R$ 400 o par'],
    scenes:[
      {id:'forja', name:'Forja da vila', targets:[
        step('forge', -3, 'Falar com o ferreiro', 'Encontre o ferreiro na oficina.', 'O ferreiro pede uma brasa viva para forjar uma arma melhor.')
      ]},
      {id:'mina', name:'Mina de cristais', intro:'Os trilhos levam ao gigante adormecido entre os cristais.', targets:[
        step('giant', -7, 'Retirar o coração', 'Siga os trilhos e retire o núcleo do gigante adormecido.', 'Lucas recolhe a brasa viva. O gigante desperta.', {keep:true}),
        step('rune', -11, 'Ativar o Fio de Brasa', 'Use a habilidade para escapar do gigante.', 'Fio de Brasa desbloqueado.', {mode:'jump'}),
        step('portal', -17, 'Correr pelos trilhos', 'Ganhe distância até o gigante parar.', 'O gigante perde a força. A adaga enferrujada se quebra.', {equipment:'none'})
      ]},
      {id:'forja', name:'De volta à forja', intro:'O ferreiro espera a brasa viva e a Presa de Cinzas.', targets:[
        step('forge', -5, 'Entregar a brasa', 'Leve a brasa viva e a última presa à forja.', 'O ferreiro derrete a presa com a brasa viva. Assim nascem as Presas Gêmeas.', {equipment:'twins',fangs:0})
      ]},
      {id:'treino', name:'Treino ao pôr do sol', intro:'Longe das casas, um espantalho serve de alvo para as novas lâminas.', targets:[
        step('dummy', -7, 'Treinar com as adagas', 'Pratique com as novas lâminas no espantalho.', 'Lucas conclui o treino no nível 3.', {mode:'attack',life:2})
      ]}
    ]
  },
  {
    number:4,
    title:'O Corvo',
    ending:'Três guildas caçam Lucas. O episódio termina com a decisão de para onde correr.',
    poster:'assets/episodio-4.webp',
    xp:'Sem ganho de XP exibido no desfecho.',
    level:'Nível 3 é o último nível confirmado',
    inventory:['Presas Gêmeas', '1 Pena do Corvo · Classe e valor desconhecidos'],
    scenes:[
      {id:'corvo', name:'Bosque ao pôr do sol', targets:[
        step('raven', -7, 'Enfrentar o Corvo', 'Aproxime-se do jogador de nível desconhecido com as Presas Gêmeas.', 'Ele segura a adaga com dois dedos e desaparece em penas de corvo.', {mode:'attack'}),
        step('feather', -11, 'Recolher a pena', 'Recolha a pena deixada pelo Corvo.', 'Pena do Corvo adicionada ao inventário.', {feathers:1})
      ]},
      {id:'perseguicao', name:'Praça da vila', intro:'Na volta à vila, há um cartaz com o rosto de Lucas.', targets:[
        step('bounty', -2, 'Ler o cartaz', 'Descubra por que o seu rosto está no cartaz.', 'A recompensa por Lucas é de R$ 1.000.'),
        step('village', -12, 'Correr pelas ruas', 'Atravesse a rua antes que as guildas fechem a passagem.', 'A Serpente vem por trás. Lobo de Ferro e Sol Rubro estão à frente.')
      ]}
    ]
  }
];

export const lessons = {
  esquiva:{title:'Esquiva', text:'Quando o lobo ataca, use Espaço ou o botão Esquivar para escapar de lado.'},
  salto:{title:'Salto', text:'Aproxime-se do galho e use Espaço ou o botão Saltar para alcançar um ponto alto.'},
  marca:{title:'Marca de Brasa', text:'Use Espaço ou o botão de ação para arremessar. Use de novo em até 3 segundos para reaparecer junto à adaga.'},
  presa:{title:'Saque e inventário', text:'Depois que o lobo vira cinzas, aproxime-se das presas para recolhê-las. Abra Itens ou pressione I para conferir.'}
};
