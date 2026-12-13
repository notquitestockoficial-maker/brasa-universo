import * as T from './three/three.module.js';
import { createLucas } from './lucas-model.js?v=capsula-ep1';
import { criarCacadores, criarCorvo, criarFregueses } from './brasa-elenco-adaptado.js';
import { criarFerreiro, criarGuardiao } from './brasa-modelos-serie.js';
import { createBedroom } from './quarto-lucas.js?v=capsula-ep1';

const $ = (id) => document.getElementById(id);

const ui = {
  topbar: $('adventure-topbar'),
  playerName: $('adventure-player-name'),
  level: $('adventure-level'),
  hpText: $('adventure-hp-text'),
  hpBar: $('adventure-hp-bar'),
  enText: $('adventure-en-text'),
  enBar: $('adventure-en-bar'),
  xpText: $('adventure-xp-text'),
  xpBar: $('adventure-xp-bar'),
  invToggle: $('adventure-inv-toggle'),
  audioToggle: $('adventure-audio-toggle'),
  cpBtn: $('adventure-cp-btn'),

  stage: $('adventure-stage'),
  canvas: $('adventure-canvas'),
  hud: $('adventure-hud'),
  chapter: $('adventure-chapter'),
  zone: $('adventure-zone'),
  checkpoint: $('adventure-checkpoint'),
  shot: $('adventure-shot'),
  objective: $('adventure-objective'),
  posLeft: $('adventure-pos-left'),
  posCenter: $('adventure-pos-center'),
  posRight: $('adventure-pos-right'),

  cut: $('adventure-cut'),
  cutImg: $('adventure-cut-img'),
  cutVideo: $('adventure-cut-video'),
  skipCut: $('adventure-skip-cut'),
  cutTag: $('adventure-cut-tag'),
  cutTitle: $('adventure-cut-title'),
  cutCopy: $('adventure-cut-copy'),
  danger: $('adventure-danger'),
  dangerFill: $('adventure-danger-fill'),

  damage: $('adventure-damage'),
  damagePopup: $('adventure-damage-popup'),
  start: $('adventure-start'),
  play: $('adventure-play'),
  death: $('adventure-death'),
  deathReason: $('adventure-death-reason'),
  restartCp: $('adventure-restart-cp'),

  xpOverlay: $('adventure-xp'),
  xpKicker: $('adventure-xp-kicker'),
  xpTitle: $('adventure-xp-title'),
  xpBanner: $('adventure-xp-banner'),
  xpGrid: $('adventure-xp-grid'),
  xpLoot: $('adventure-xp-loot'),
  xpChoice: $('adventure-xp-choice'),
  xpNext: $('adventure-xp-next'),

  invOverlay: $('adventure-inventory'),
  invMeta: $('adventure-inv-meta'),
  invGrid: $('adventure-inv-grid'),
  invDetail: $('adventure-inv-detail'),
  abilities: $('adventure-abilities'),
  invClose: $('adventure-inv-close'),

  finish: $('adventure-finish'),
  finishSummary: $('adventure-finish-summary'),
  replay: $('adventure-replay'),

  controls: $('adventure-controls'),
  deck: $('adventure-action-deck'),
  cmdStory: $('adventure-action'),
  cmdDodge: $('cmd-dodge'),
  cmdJump: $('cmd-jump'),
  cmdAttack: $('cmd-attack'),
  cmdMark: $('cmd-mark'),
  cmdWire: $('cmd-wire'),
  cmdInteract: $('cmd-interact'),

  lootStrip: $('adventure-loot-strip'),
  lootChips: $('adventure-loot-chips'),
  slowmoBtn: $('adventure-slowmo'),
  status: $('adventure-status'),
};

const CMD_BUTTONS = {
  story: ui.cmdStory,
  dodge: ui.cmdDodge,
  jump: ui.cmdJump,
  attack: ui.cmdAttack,
  mark: ui.cmdMark,
  wire: ui.cmdWire,
  interact: ui.cmdInteract,
};

const bedroomDetails = {
  desenho: { title: 'Desenho do Lucas', text: 'Um personagem de capuz desenhado no papel.' },
  avental: { title: 'Avental da padaria', text: 'O avental do trabalho onde Lucas juntou dinheiro para a cápsula.', image: 'apronUrl', alt: 'Avental laranja pendurado num gancho de madeira' },
  formatura: { title: 'Chapéu de formatura', text: 'O capelo com o cordão dourado da formatura do Lucas.', image: 'capUrl', alt: 'Capelo preto de formatura com cordão e borla dourados' },
  celular: { title: 'Celular do Lucas', text: 'A tela de pagamento da Cápsula Brasa: vinte mil no Pix e dez mil no cartão, em 10× de R$ 1.000.', image: 'phoneUrl', alt: 'Tela de pagamento da Cápsula Brasa com Pix de R$ 20.000 e cartão de R$ 10.000 em 10 vezes de R$ 1.000' },
  foguete: { title: 'Foguete de brinquedo', text: 'Fica na prateleira, ao lado dos livros, desde que o Lucas era criança.', image: 'rocketUrl', alt: 'Foguete de brinquedo branco e vermelho com janela azul' },
};
const bedroomControls = document.createElement('div');
bedroomControls.className = 'bedroom-controls';
bedroomControls.setAttribute('role', 'group');
bedroomControls.setAttribute('aria-label', 'Objetos do quarto');
bedroomControls.hidden = true;
ui.stage.append(bedroomControls);
for (const [id, label] of [['desenho','Pôster'],['celular','Celular'],['avental','Avental'],['formatura','Chapéu'],['foguete','Foguete'],['capsula','Entrar na cápsula']]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = id === 'capsula' ? 'primary' : 'soft';
  button.textContent = label;
  button.addEventListener('click', () => inspectBedroom(id));
  bedroomControls.append(button);
}

const bedroomDialog = document.createElement('dialog');
bedroomDialog.className = 'bedroom-dialog';
bedroomDialog.setAttribute('aria-labelledby', 'bedroom-object-title');
bedroomDialog.innerHTML = `<h3 id="bedroom-object-title"></h3>
  <img alt="Desenho em papel de uma figura de capuz, com olhos dourados" hidden>
  <p></p><form method="dialog"><button class="soft">Fechar</button></form>`;
ui.stage.append(bedroomDialog);
bedroomDialog.addEventListener('close', () => ui.canvas.focus({preventScroll:true}));

const weaponNotice = document.createElement('aside');
weaponNotice.className = 'brasa-weapon-notice';
weaponNotice.setAttribute('aria-live', 'polite');
weaponNotice.hidden = true;
ui.stage.append(weaponNotice);
let weaponNoticeTimer = 0;

function hideWeaponNotice() {
  clearTimeout(weaponNoticeTimer);
  weaponNotice.hidden = true;
}

function showWeaponNotice() {
  const item = ITEM_DB.adaga_enferrujada;
  weaponNotice.innerHTML = `<img src="/assets/codice/adaga-enferrujada.webp" alt="">
    <div><strong>${item.name}</strong><dl>${item.attributes.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></div>`;
  weaponNotice.hidden = false;
}

const MOVE_KEYS = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

const CMD_KEYS = {
  Enter: 'story',
  KeyA: 'dodge',
  Space: 'jump',
  KeyJ: 'attack',
  KeyE: 'mark',
  KeyQ: 'wire',
  KeyF: 'interact',
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const MAX_SLOTS = 12;
const FOREST_CHEST = new T.Vector3(-2.72, 0, -6.75);
const FOREST_CHEST_APPROACH = new T.Vector3(-1.56, 0, -5.62);
const FOREST_BRANCH = new T.Vector3(-2.11, 5.09, -14.95);
const FOREST_LANDING = new T.Vector3(.52, 0, -15.8);

// ---------- Audio Synth ----------
let audioCtx = null;
let audioEnabled = true;

function playTone(freq, dur = 0.12, type = 'triangle', gain = 0.09, sweep = null) {
  if (!audioEnabled) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (sweep) osc.frequency.exponentialRampToValueAtTime(sweep, audioCtx.currentTime + dur);
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur + 0.02);
  } catch {
    // Ignore audio context restrictions
  }
}

const sfx = {
  cue: () => playTone(560, 0.14, 'sine', 0.08, 720),
  ok: () => {
    playTone(440, 0.08, 'triangle', 0.08, 660);
    setTimeout(() => playTone(660, 0.12, 'triangle', 0.07, 880), 60);
  },
  slash: () => playTone(240, 0.16, 'sawtooth', 0.1, 80),
  jump: () => playTone(260, 0.18, 'sine', 0.08, 520),
  mark: () => {
    playTone(720, 0.12, 'sine', 0.09, 1080);
    setTimeout(() => playTone(1080, 0.14, 'triangle', 0.07, 420), 80);
  },
  loot: () => {
    playTone(523, 0.1, 'triangle', 0.08);
    setTimeout(() => playTone(659, 0.12, 'triangle', 0.08), 80);
    setTimeout(() => playTone(784, 0.18, 'triangle', 0.09), 160);
  },
  hit: () => playTone(125, 0.28, 'sawtooth', 0.13, 55),
  xp: () => {
    [440, 554, 659, 880].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'triangle', 0.08), i * 85));
  },
};

// ---------- Item Definitions ----------
const ITEM_DB = {
  adaga_enferrujada: {
    id: 'adaga_enferrujada',
    name: 'Adaga Enferrujada',
    tag: 'Arma',
    attributes: [['Classe', 'Básico'], ['Dano', '3'], ['Valor', 'R$ 2']],
    desc: 'Lâmina inicial encontrada no baú da Floresta de Cinzas (Ep 2). Pode receber a Marca de Brasa.',
  },
  presa_cinzas: {
    id: 'presa_cinzas',
    name: 'Presa de Cinzas',
    tag: 'Drop · Lobo',
    desc: 'Presa ardente arrancada do Lobo de Cinzas. Vale R$ 3,00 ou entra na forja com a Brasa Viva.',
  },
  brasa_viva: {
    id: 'brasa_viva',
    name: 'Brasa Viva',
    tag: 'Núcleo · Mina',
    desc: 'Coração incandescente retirado sob o Gigante de Pedra na Mina de Cristal (Ep 3).',
  },
  presas_gemeas: {
    id: 'presas_gemeas',
    name: 'Presas Gêmeas',
    tag: 'Arma Épica',
    desc: 'Forjadas unindo Brasa Viva + Presa de Cinzas. Lâminas duplas de teleporte e Fio de Brasa.',
  },
  pena_corvo: {
    id: 'pena_corvo',
    name: 'Pena do Corvo',
    tag: 'Drop · Ep 4',
    desc: 'Pena negra carregada de aura desconhecida, derrubada após interceptar O Corvo.',
  },
};

// ---------- Episode Script & Phases ----------
const PHASES = [
  {
    id: 'ep2',
    chapterLabel: 'Fase 1 de 3 · Episódio 02',
    zoneTitle: 'Floresta de Cinzas',
    startCheckpoint: 'Quarto do Lucas',
    startWorld: 'quarto',
    startPos: { x: -1.74, z: 3.48, yaw: Math.PI },
    steps: [
      {
        id: 'ep2_explore_bedroom',
        type: 'walk',
        world: 'quarto',
        bedroom: true,
        objective: 'Explore o quarto do Lucas. Use a cápsula quando quiser entrar no Brasa.',
      },
      {
        id: 'ep2_intro_classe',
        type: 'sequence',
        world: 'quarto',
        cmd: 'story',
        freezeGray: true,
        cut: 'c00-classe',
        cutTag: 'Episódio 02 · Despertar',
        cutTitle: 'Classe Assassino (Nível 1)',
        cutCopy: 'A cápsula lê a vida de Lucas. Ele desperta em Brasa como Assassino, nível 1. Inventário inicial: 0/12 espaços.',
        shot: 'Plano Médio · Dentro da Cápsula',
        objective: 'Acompanhe Lucas enquanto a cápsula é ativada.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas (Nv 1)' },
          { role: 'info', text: 'Inventário: 0/12' },
        ],
        choreography: {
          duration: 10.6,
          kind: 'capsula',
          pose: 'olhar',
        },
      },
      {
        id: 'ep2_status',
        type: 'sequence',
        world: 'floresta',
        startPos: {x:0,z:3.4,yaw:Math.PI},
        cmd: 'story',
        freezeGray: true,
        cut: 'c02-status',
        cutTag: 'Episódio 02 · HUD Inicial',
        cutTitle: 'Trilha ao Entardecer',
        cutCopy: 'Estrada de pedras entre a mata dourada. Siga passo a passo até o baú coberto de musgo adiante.',
        shot: 'Plano Aberto · Estrada de Pedras',
        objective: 'Lucas desperta na Floresta de Cinzas.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'info', text: 'Frente: Baú de Musgo' },
        ],
        choreography: {
          duration: 0.5,
          pose: 'parado',
        },
        checkpointAfter: 'Entrada na Floresta',
      },
      {
        id: 'ep2_walk_chest',
        type: 'walk',
        world: 'floresta',
        targetPos: FOREST_CHEST_APPROACH,
        reach: 1.85,
        commandLabel: 'Abrir baú',
        cut: 'c03-bau',
        cutTag: 'Exploração · Ep 2',
        cutTitle: 'O Baú Coberto de Musgo',
        cutCopy: 'Guie Lucas pela estrada de pedra com WASD ou setas até o brilho dourado do baú.',
        shot: 'Plano Sequência · Caminhada',
        objective: 'Caminhe até o baú coberto de musgo junto às raízes da árvore.',
        pos: [
          { role: 'lucas', text: 'Trilha: Lucas' },
          { role: 'info', text: 'Meta: Baú junto às raízes' },
        ],
      },
      {
        id: 'ep2_open_chest',
        type: 'sequence',
        world: 'floresta',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 0,
        cut: 'c03-bau',
        cutTag: 'Plano Detalhe · Baú',
        cutTitle: 'Pegar a Adaga Enferrujada',
        cutCopy: 'Cena congelada! Pressione Interagir [F] para abrir o baú e sacar a Adaga Enferrujada.',
        shot: 'Plano Detalhe · Abertura do Baú',
        objective: 'Pressione Interagir [F] para coletar a adaga.',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'dagger', text: 'Centro: Baú (Adaga)' },
        ],
        choreography: {
          duration: 3.35,
          kind: 'chestReveal',
          pose: 'sacar',
          camOffset: [3.2, 2.3, 4.4],
          lookOffset: [0, 1.5, -0.8],
          onStart(ctx) {
            ctx.openChest();
          },
          onEnd(ctx) {
            ctx.hideProp('chestReveal');
            world.props.chestLight.intensity = 0;
            ctx.addInventory('adaga_enferrujada', 1);
            ctx.addAbility('Golpe com Adaga');
            ctx.setEquipment('rusty');
            sfx.loot();
            weaponNoticeTimer = setTimeout(hideWeaponNotice, 3200);
          },
        },
        checkpointAfter: 'Baú · Adaga Enferrujada',
      },
      {
        id: 'ep2_walk_wolf',
        type: 'walk',
        world: 'floresta',
        targetPos: { x: 0, z: -13.0 },
        reach: 2.5,
        cut: 'c04-lobo-surge',
        cutTag: 'Ameaça · Ep 2',
        cutTitle: 'Algo espreita sob o galho',
        cutCopy: 'Avance pela trilha até a árvore de galho alto. O Lobo de Cinzas bloqueia o caminho.',
        shot: 'Plano Aberto · Clareira',
        objective: 'Avance até a sombra do galho diante do Lobo.',
        pos: [
          { role: 'lucas', text: 'Sul: Lucas (Adaga)' },
          { role: 'enemy', text: 'Frente: Lobo de Cinzas' },
        ],
      },
      {
        id: 'ep2_wolf_dodge',
        automatic: true,
        type: 'sequence',
        world: 'floresta',
        cmd: 'dodge',
        freezeGray: true,
        dangerTime: 6.5,
        damage: 35,
        cut: 'c04-lobo-surge',
        cutTag: 'Corte · Investida!',
        cutTitle: 'O Lobo de Cinzas avança!',
        cutCopy: 'O lobo cospe magma e Lucas sai da trajetória.',
        shot: 'Contra-Plano · Investida Frontal',
        objective: 'Lucas desvia da bola de fogo.',
        pos: [
          { role: 'enemy', danger: true, text: 'Centro: Lobo (Ataque!)' },
          { role: 'lucas', text: 'Frente: Lucas' },
          { role: 'info', text: 'Esquerda: Galho Alto' },
        ],
        choreography: {
          duration: 1.9,
          kind: 'wolfFire',
          pose: 'ninja',
          successCut: 'c05-esquiva',
          camOffset: [-7.2, 2.2, 3.6],
          lookOffset: [-0.8, 1.8, -1.5],
          moveLucas: { from: [0, 0, -13.0], to: [-1.8, 0, -14.1], yaw: Math.PI * 0.85 },
          wolfLunge: { fromZ: -17.2, toZ: -13.6 },
          onStart() {
            sfx.jump();
          },
        },
      },
      {
        id: 'ep2_wolf_throw',
        type: 'sequence',
        world: 'floresta',
        cmd: 'attack',
        commandLabel: 'Arremessar adaga',
        freezeGray: true,
        dangerTime: 6.5,
        damage: 35,
        cut: 'c06-marca-pulo',
        cutTag: 'Plano Sequência · Galho',
        cutTitle: 'A adaga marca o galho',
        cutCopy: 'Lucas mira no galho acima da trilha e arremessa a adaga.',
        shot: 'Contraplano · Da trilha ao galho',
        objective: 'Pressione J para arremessar a adaga no galho.',
        pos: [
          { role: 'lucas', text: 'Trilha: Lucas' },
          { role: 'dagger', text: 'Alto: galho marcado' },
        ],
        choreography: {
          duration: 1.7,
          kind: 'branchThrow',
          onStart() { pivot.position.y = 0; },
        },
        checkpointAfter: 'Adaga cravada no galho',
      },
      {
        id: 'ep2_wolf_mark',
        type: 'sequence',
        world: 'floresta',
        cmd: 'mark',
        freezeGray: true,
        dangerTime: 6.0,
        damage: 35,
        cut: 'c07-dano-sem-adaga',
        cutTag: 'Descoberta · Marca de Brasa',
        cutTitle: 'Marca de Brasa',
        cutCopy: 'A Marca de Brasa leva Lucas ao ponto onde a adaga ficou cravada.',
        shot: 'Plano Detalhe · Brilho no galho',
        objective: 'Pressione E para se teleportar até a adaga.',
        pos: [
          { role: 'lucas', text: 'Trilha: Lucas sem a arma' },
          { role: 'dagger', text: 'Galho: adaga cravada' },
        ],
        choreography: {
          duration: 1.25,
          kind: 'branchTeleport',
          onStart(ctx) {
            ctx.spawnBurst(ctx.lucasPos(), 0xc58cff);
            ctx.addAbility('Marca de Brasa (Ir p/ Adaga)');
            sfx.mark();
          },
          onMid(ctx) {
            const landing = world.thrownDagger.position;
            ctx.nudgeLucas(landing.x, FOREST_BRANCH.y + .12, landing.z, Math.PI * .62);
            updateCamera(0);
            ctx.hideEmbeddedDagger();
            ctx.setEquipment('rusty');
            ctx.spawnBurst(ctx.lucasPos(), 0xff9a44);
          },
        },
      },
      {
        id: 'ep2_wolf_finish',
        type: 'sequence',
        world: 'floresta',
        cmd: 'jump',
        commandLabel: 'Pular e atacar',
        freezeGray: true,
        dangerTime: 5.5,
        damage: 40,
        cut: 'c08-teleporte-adaga',
        cutTag: 'Clímax · Episódio 02',
        cutTitle: 'Salto sobre o Lobo de Cinzas',
        cutCopy: 'Do alto do galho, Lucas salta e desce com a adaga em direção ao lobo.',
        shot: 'Plano sequência · Salto e golpe',
        objective: 'Pressione Espaço para saltar do galho e golpear o lobo.',
        pos: [
          { role: 'lucas', text: 'Alto: Lucas no galho' },
          { role: 'enemy', danger: true, text: 'Clareira: Lobo de Cinzas' },
        ],
        choreography: {
          duration: 1.8,
          kind: 'branchStrike',
          onStart() {
            sfx.jump();
          },
          onEnd(ctx) {
            ctx.spawnBurst({ x: 0, y: 1.2, z: -17.2 }, 0xf7a152);
            ctx.hideProp('wolf');
            ctx.showProp('wolfLoot');
          },
        },
      },
      {
        id: 'ep2_collect_wolf_loot',
        type: 'sequence',
        world: 'floresta',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 0,
        cut: 'c09-lobo-morte',
        cutTag: 'Espólio · Inventário',
        cutTitle: 'Recolher Presas de Cinzas',
        cutCopy: 'O Lobo virou cinzas! Pressione Interagir [F] para guardar 2x Presa de Cinzas no inventário.',
        shot: 'Plano Detalhe · Loot no Chão',
        objective: 'Pressione Interagir [F] para guardar o loot.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'dagger', text: 'Chão: 2x Presa de Cinzas' },
        ],
        choreography: {
          duration: 0.9,
          pose: 'olhar',
          camOffset: [2.8, 1.9, 3.6],
          onStart(ctx) {
            ctx.hideProp('wolfLoot');
            ctx.addInventory('presa_cinzas', 2);
            ctx.gainXp(140);
            sfx.loot();
          },
        },
      },
    ],
    xpSummary: {
      kicker: 'Fase 1 Concluída · Episódio 02',
      title: 'Lobo de Cinzas derrotado!',
      newLevel: 2,
      hpGain: 20,
      enGain: 15,
      xpBonus: 140,
      lootText: 'Itens adquiridos na fase: Adaga Enferrujada + 2x Presa de Cinzas no inventário.',
      hasWolfSellChoice: true,
    },
  },
  {
    id: 'ep3',
    chapterLabel: 'Fase 2 de 3 · Episódio 03',
    zoneTitle: 'Vila, Mina e Forja',
    startCheckpoint: 'Vila de Brasa (Noite)',
    startWorld: 'vila',
    startPos: { x: 0, z: 3.6, yaw: Math.PI },
    steps: [
      {
        id: 'ep3_vila_intro',
        type: 'sequence',
        world: 'vila',
        cmd: 'story',
        freezeGray: true,
        cut: 'c10-vila-chegada',
        cutTag: 'Episódio 03 · Vila Noturna',
        cutTitle: 'Chegada à Vila de Brasa',
        cutCopy: 'Na taverna, veteranos riem da Adaga Enferrujada de Lucas. Ele vai direto falar com o Ferreiro.',
        shot: 'Plano Geral · Rua das Lanternas',
        objective: 'Avance [Enter] para caminhar pela vila até a Forja.',
        pos: [
          { role: 'lucas', text: 'Entrada: Lucas' },
          { role: 'info', text: 'Frente: Taverna & Forja' },
        ],
        choreography: {
          duration: 2.9,
          kind: 'villageGate',
          pose: 'andando',
          camOffset: [3.2, 3.8, 9.6],
        },
        checkpointAfter: 'Vila de Brasa (Noite)',
      },
      {
        id: 'ep3_walk_smith',
        type: 'walk',
        world: 'vila',
        targetPos: { x: 0, z: -12.5 },
        reach: 2.5,
        cut: 'c11-taverna-risos',
        cutTag: 'Vila · Ep 3',
        cutTitle: 'Rumo à Forja do Ferreiro',
        cutCopy: 'Caminhe pela rua de paralelepípedos iluminada até a entrada quente da forja.',
        shot: 'Plano Médio · Rua da Vila',
        objective: 'Caminhe até a Forja do Ferreiro (-12.5m).',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'info', text: 'Frente: Forja' },
        ],
      },
      {
        id: 'ep3_talk_smith',
        type: 'sequence',
        world: 'vila',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 0,
        cut: 'c12-ferreiro',
        cutTag: 'Diálogo · O Ferreiro',
        cutTitle: 'Encomenda: Uma Brasa Viva',
        cutCopy: '"Traga uma Brasa Viva da Mina dos Gigantes." Pressione Interagir [F] para ir até a mina.',
        shot: 'Contra-Plano · Balcão da Forja',
        objective: 'Pressione Interagir [F] para descer à Mina de Cristal.',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'info', text: 'Direita: Ferreiro' },
        ],
        choreography: {
          duration: 0.9,
          pose: 'parado',
          camOffset: [.35, 1.6, 8],
          lookOffset: [1.1, 2.1, -.25],
          portraitReach: 2.1,
          onStart() {
            sfx.ok();
          },
        },
      },
      {
        id: 'ep3_walk_mine',
        type: 'walk',
        world: 'mina',
        startPos: { x: 0, z: 3.8, yaw: Math.PI },
        targetPos: { x: 0, z: -10.4 },
        reach: 2.4,
        cut: 'c13-mina-gigante',
        cutTag: 'Mina de Cristal · Ep 3',
        cutTitle: 'O Gigante de Pedra Adormecido',
        cutCopy: 'Caminhe em silêncio entre os cristais luminosos até o núcleo incandescente aos pés do Gigante.',
        shot: 'Plano Geral · Caverna de Cristal',
        objective: 'Aproxime-se da Brasa Viva sem fazer barulho.',
        pos: [
          { role: 'lucas', text: 'Sul: Lucas (Furtivo)' },
          { role: 'enemy', text: 'Fundo: Gigante Adormecido' },
        ],
        checkpointAfter: 'Mina · Gigante de Pedra',
      },
      {
        id: 'ep3_grab_ember',
        type: 'sequence',
        world: 'mina',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 6.0,
        damage: 35,
        cut: 'c14-pegar-brasa',
        cutTag: 'Plano Detalhe · Brasa Viva',
        cutTitle: 'Pegar o Coração do Gigante',
        cutCopy: 'Pressione Interagir [F] rápido para arrancar a Brasa Viva antes que os olhos do Gigante acendam!',
        shot: 'Plano Detalhe · Núcleo em Chamas',
        objective: 'Pressione Interagir [F] para coletar a Brasa Viva!',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'dagger', text: 'Pedestal: Brasa Viva' },
        ],
        choreography: {
          duration: 2.15,
          pose: 'furtivo',
          camOffset: [.15, 2.2, 9.4],
          lookOffset: [1.3, 2.6, -1.7],
          portraitReach: 2.1,
          onStart(ctx) {
            ctx.hideProp('brasaCore');
            ctx.addInventory('brasa_viva', 1);
            ctx.spawnBurst({ x: 0, y: 1.4, z: -10.5 }, 0xff7b38);
            sfx.loot();
          },
        },
      },
      {
        id: 'ep3_jump_chasm',
        type: 'sequence',
        world: 'mina',
        cmd: 'jump',
        freezeGray: true,
        dangerTime: 5.5,
        damage: 40,
        cut: 'c15-mina-fuga',
        cutTag: 'Fuga · Desmoronamento!',
        cutTitle: 'Salto sobre o Abismo!',
        cutCopy: 'O Gigante acordou atrás de Lucas! Pressione Pular [Espaço] para saltar sobre o abismo à frente!',
        shot: 'Câmera Lateral · Fuga na Mina',
        objective: 'Pressione Pular [Espaço] sobre o abismo!',
        pos: [
          { role: 'enemy', danger: true, text: 'Trás: Gigante Rugindo' },
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'info', text: 'Frente: Abismo' },
        ],
        choreography: {
          duration: 1.45,
          pose: 'pular',
          jumpHeight: 1.8,
          camOffset: [9.5, 2.9, 1.8],
          moveLucas: { from: [0, 0, -10.4], to: [0, 0, -14.8], yaw: Math.PI },
          onStart() {
            sfx.jump();
          },
        },
      },
      {
        id: 'ep3_wire_escape',
        type: 'sequence',
        world: 'mina',
        cmd: 'wire',
        freezeGray: true,
        dangerTime: 5.5,
        damage: 40,
        cut: 'c16-fio-brasa',
        cutTag: 'Habilidade Desbloqueada!',
        cutTitle: 'Fio de Brasa [Q]',
        cutCopy: 'A fenda é funda demais! Dispare Fio de Brasa [Q] no teto da mina para puxar Lucas à saída!',
        shot: 'Câmera Alta · Linha Incandescente',
        objective: 'Dispare Fio de Brasa [Q] para escapar da mina!',
        pos: [
          { role: 'lucas', text: 'Beira: Lucas' },
          { role: 'dagger', text: 'Teto: Ancoragem do Fio' },
        ],
        choreography: {
          duration: 1.45,
          pose: 'arremesso',
          camOffset: [6.0, 2.2, 5.2],
          lookOffset: [0, 2.8, -2.0],
          wireTarget: [0, 3.8, -18.0],
          moveLucas: { from: [0, 0, -14.8], to: [0, 0, -18.4], yaw: Math.PI },
          onStart(ctx) {
            ctx.addAbility('Fio de Brasa');
            sfx.mark();
          },
        },
      },
      {
        id: 'ep3_walk_anvil',
        type: 'walk',
        world: 'forja',
        startPos: { x: 0, z: 3.2, yaw: Math.PI },
        targetPos: { x: 0, z: -10.8 },
        reach: 2.5,
        cut: 'c17-forja-presas',
        cutTag: 'Forja · Ep 3',
        cutTitle: 'De volta à Bigorna',
        cutCopy: 'Caminhe até a bigorna acesa para fundir a Brasa Viva com a Presa de Cinzas.',
        shot: 'Plano Médio · Pátio da Forja',
        objective: 'Aproxime-se da Bigorna em brasa (-10.8m).',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'dagger', text: 'Frente: Bigorna' },
        ],
        checkpointAfter: 'Forja · Presas Gêmeas',
      },
      {
        id: 'ep3_forge_twins',
        type: 'sequence',
        world: 'forja',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 0,
        cut: 'c17-forja-presas',
        cutTag: 'Forja Épica · Ep 3',
        cutTitle: 'Forjar as Presas Gêmeas',
        cutCopy: 'Pressione Interagir [F] para fundir seus materiais e empunhar as Presas Gêmeas!',
        shot: 'Plano Detalhe · Faiscando na Bigorna',
        objective: 'Pressione Interagir [F] para forjar as Presas Gêmeas.',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'dagger', text: 'Bigorna: Presas Gêmeas' },
        ],
        choreography: {
          duration: 1.55,
          pose: 'sacar',
          camOffset: [.4, 1.65, 8],
          lookOffset: [1.15, 2.1, -.4],
          portraitReach: 2.1,
          onStart(ctx) {
            ctx.consumeItem('adaga_enferrujada', 1);
            ctx.consumeItem('brasa_viva', 1);
            ctx.consumeItem('presa_cinzas', 1);
            ctx.addInventory('presas_gemeas', 1, true);
            ctx.setEquipment('twins');
            ctx.spawnBurst({ x: 0, y: 1.5, z: -11.0 }, 0xffaa44);
            sfx.loot();
          },
        },
      },
      {
        id: 'ep3_walk_dummies',
        type: 'walk',
        world: 'forja',
        targetPos: { x: 0, z: -15.6 },
        reach: 2.5,
        cut: 'c18-treino-ep3',
        cutTag: 'Treino · Ep 3',
        cutTitle: 'Testar as Presas Gêmeas',
        cutCopy: 'Avance até os espantalhos de treino atrás da forja para estrear as lâminas duplas.',
        shot: 'Plano Aberto · Bonecos de Madeira',
        objective: 'Caminhe até os bonecos de treino.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas (Presas Gêmeas)' },
          { role: 'enemy', text: 'Fundo: Bonecos' },
        ],
      },
      {
        id: 'ep3_test_twins',
        type: 'sequence',
        world: 'forja',
        cmd: 'attack',
        freezeGray: true,
        dangerTime: 5.2,
        damage: 25,
        cut: 'c18-treino-ep3',
        cutTag: 'Combate · Corte Duplo',
        cutTitle: 'Corte Cruzado com Presas Gêmeas',
        cutCopy: 'Pressione Atacar [J] para executar o golpe duplo contra os bonecos de treino!',
        shot: 'Plano Sequência · Golpe Duplo',
        objective: 'Pressione Atacar [J] para testar as Presas Gêmeas!',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'enemy', text: 'Frente: Bonecos' },
        ],
        choreography: {
          duration: 1.4,
          pose: 'golpe',
          camOffset: [3.6, 2.0, 4.2],
          onStart() {
            sfx.slash();
          },
          onMid(ctx) {
            ctx.spawnBurst({ x: 0, y: 1.6, z: -16.0 }, 0xffb85c);
            ctx.hideProp('dummies');
            ctx.gainXp(220);
          },
        },
      },
    ],
    xpSummary: {
      kicker: 'Fase 2 Concluída · Episódio 03',
      title: 'Presas Gêmeas Forjadas!',
      newLevel: 3,
      hpGain: 30,
      enGain: 25,
      xpBonus: 220,
      lootText: 'Nova arma equipada: Presas Gêmeas · Habilidade desbloqueada: Fio de Brasa [Q].',
      hasWolfSellChoice: false,
    },
  },
  {
    id: 'ep4',
    chapterLabel: 'Fase 3 de 3 · Episódio 04',
    zoneTitle: 'O Corvo e Três Guildas',
    startCheckpoint: 'Clareira · O Corvo',
    startWorld: 'corvo',
    startPos: { x: 0, z: 3.6, yaw: Math.PI },
    steps: [
      {
        id: 'ep4_walk_corvo',
        type: 'walk',
        world: 'corvo',
        targetPos: { x: 0, z: -8.6 },
        reach: 2.5,
        cut: 'c19-corvo-dedos',
        cutTag: 'Episódio 04 · Clareira',
        cutTitle: 'Presença de Nível Desconhecido',
        cutCopy: 'Penas negras descem na estrada ao pôr do sol. Aproxime-se da silhueta encapuzada.',
        shot: 'Plano Geral · Névoa Roxa',
        objective: 'Aproxime-se do jogador misterioso (-8.6m).',
        pos: [
          { role: 'lucas', text: 'Sul: Lucas' },
          { role: 'enemy', text: 'Centro: ??? (O Corvo)' },
        ],
        checkpointAfter: 'Clareira · O Corvo',
      },
      {
        id: 'ep4_corvo_dedos',
        type: 'sequence',
        world: 'corvo',
        cmd: 'story',
        freezeGray: true,
        cut: 'c19-corvo-dedos',
        cutTag: 'Episódio 04 · O Corvo',
        cutTitle: 'Parada com Dois Dedos (Nível ???)',
        cutCopy: 'O Corvo detém a lâmina de Lucas com dois dedos. O visor dele marca Nível "???".',
        shot: 'Plano Detalhe · Dois Dedos na Lâmina',
        objective: 'Observe e pressione Avançar [Enter].',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'enemy', danger: true, text: 'Direita: O Corvo (Nv ???)' },
        ],
        choreography: {
          duration: 1.1,
          pose: 'sacar',
          successCut: 'c20-corvo-nivel',
          camOffset: [-3.8, 2.0, 3.8],
        },
      },
      {
        id: 'ep4_corvo_dodge',
        type: 'sequence',
        world: 'corvo',
        cmd: 'dodge',
        freezeGray: true,
        dangerTime: 4.8,
        damage: 45,
        cut: 'c21-corvo-estocada',
        cutTag: 'Perigo Crítico · Estocada',
        cutTitle: 'Estocada Relâmpago do Corvo!',
        cutCopy: 'Ele avança num piscar de olhos! Pressione Esquivar [A] antes da lâmina atingir!',
        shot: 'Contra-Plano · Estocada',
        objective: 'Esquive da estocada do Corvo ([A])!',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'enemy', danger: true, text: 'Direita: O Corvo (Estocada!)' },
        ],
        choreography: {
          duration: 1.1,
          pose: 'ninja',
          camOffset: [6.2, 2.1, 3.2],
          moveLucas: { from: [0, 0, -8.6], to: [-1.85, 0, -9.0], yaw: Math.PI * 0.78 },
          onStart() {
            sfx.jump();
          },
        },
      },
      {
        id: 'ep4_corvo_mark',
        type: 'sequence',
        world: 'corvo',
        cmd: 'mark',
        freezeGray: true,
        dangerTime: 4.8,
        damage: 45,
        cut: 'c22-corvo-teleporte',
        cutTag: 'Contra-Ataque · Marca de Brasa',
        cutTitle: 'Arremesso e Teleporte na Adaga',
        cutCopy: 'Use Ir p/ Adaga [E] para arremessar e reaparecer atrás das penas do Corvo!',
        shot: 'Plano Sequência · Teleporte Sombrio',
        objective: 'Use Ir p/ Adaga [E] atrás do Corvo!',
        pos: [
          { role: 'dagger', text: 'Centro: Adaga em Voo' },
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'enemy', text: 'Direita: Penas Negras' },
        ],
        choreography: {
          duration: 1.85,
          kind: 'corvoThrowMark',
          camOffset: [4.8, 2.4, 4.4],
          onStart() {
            sfx.slash();
          },
          onMid(ctx) {
            ctx.spawnBurst(ctx.lucasPos(), 0xc58cff);
            ctx.nudgeLucas(0.4, 0, -9.2, Math.PI);
            ctx.spawnBurst(ctx.lucasPos(), 0xff9a44);
            sfx.mark();
          },
        },
      },
      {
        id: 'ep4_corvo_wire',
        type: 'sequence',
        world: 'corvo',
        cmd: 'wire',
        freezeGray: true,
        dangerTime: 4.6,
        damage: 45,
        cut: 'c23-corvo-penas',
        cutTag: 'Sequência Final · Fio de Brasa',
        cutTitle: 'Prender o Voo das Penas',
        cutCopy: 'Dispare Fio de Brasa [Q] para ancorar e avançar dentro do redemoinho de penas!',
        shot: 'Plano Sequência · Fio Cruzado',
        objective: 'Dispare Fio de Brasa [Q]!',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'enemy', danger: true, text: 'Frente: O Corvo (Voo)' },
        ],
        choreography: {
          duration: 1.25,
          pose: 'correndo',
          camOffset: [-5.2, 2.3, 4.5],
          wireTarget: [0, 2.5, -10.5],
          onStart() {
            sfx.mark();
          },
        },
      },
      {
        id: 'ep4_corvo_strike',
        type: 'sequence',
        world: 'corvo',
        cmd: 'attack',
        freezeGray: true,
        dangerTime: 4.4,
        damage: 45,
        cut: 'c23-corvo-penas',
        cutTag: 'Impacto · Presas Gêmeas',
        cutTitle: 'Cortar entre as Penas!',
        cutCopy: 'Pressione Atacar [J] para desferir o corte duplo antes que O Corvo desapareça!',
        shot: 'Contra-Plano · Impacto de Brasa',
        objective: 'Pressione Atacar [J] para atingir O Corvo!',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'enemy', text: 'Frente: Sombra do Corvo' },
        ],
        choreography: {
          duration: 1.35,
          pose: 'golpe',
          camOffset: [3.4, 2.0, 4.0],
          onStart() {
            sfx.slash();
          },
          onMid(ctx) {
            ctx.spawnBurst({ x: 0, y: 1.8, z: -9.8 }, 0xc58cff);
          },
          onEnd(ctx) {
            ctx.hideProp('corvo');
            ctx.showProp('corvoLoot');
          },
        },
      },
      {
        id: 'ep4_collect_feather',
        type: 'sequence',
        world: 'corvo',
        cmd: 'interact',
        freezeGray: true,
        dangerTime: 0,
        cut: 'c23-corvo-penas',
        cutTag: 'Drop Raro · Inventário',
        cutTitle: 'Guardar Pena do Corvo',
        cutCopy: 'Sobrou uma pena negra intacta no chão. Pressione Interagir [F] para guardá-la.',
        shot: 'Plano Detalhe · Pena no Chão',
        objective: 'Pressione Interagir [F] para pegar a Pena do Corvo.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'dagger', text: 'Chão: Pena do Corvo' },
        ],
        choreography: {
          duration: 0.9,
          pose: 'olhar',
          onStart(ctx) {
            ctx.hideProp('corvoLoot');
            ctx.addInventory('pena_corvo', 1);
            sfx.loot();
          },
        },
        checkpointAfter: 'Vila · Mural R$ 1.000',
      },
      {
        id: 'ep4_walk_board',
        type: 'walk',
        world: 'perseguicao',
        startPos: {x:0,z:3.4,yaw:Math.PI},
        targetPos: { x: 0, z: -16.8 },
        reach: 2.5,
        cut: 'c24-procurado',
        cutTag: 'Desfecho · Ep 4',
        cutTitle: 'O Mural da Vila',
        cutCopy: 'Siga até o mural iluminado no limite da clareira para descobrir a recompensa.',
        shot: 'Plano Aberto · Portão da Vila',
        objective: 'Caminhe até o Mural de Procurado (-16.8m).',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas' },
          { role: 'info', text: 'Fundo: Mural & Guildas' },
        ],
      },
      {
        id: 'ep4_wanted_poster',
        type: 'sequence',
        world: 'perseguicao',
        cmd: 'story',
        freezeGray: true,
        cut: 'c24-procurado',
        cutTag: 'Revelação · Procurado',
        cutTitle: 'O Rosto de Lucas vale R$ 1.000',
        cutCopy: 'Cartaz de recompensa pelo jogador das Presas Gêmeas: R$ 1.000 vivos ou mortos.',
        shot: 'Plano Detalhe · Cartaz R$ 1.000',
        objective: 'Avance [Enter] para ver quem está caçando Lucas.',
        pos: [
          { role: 'lucas', text: 'Esquerda: Lucas' },
          { role: 'enemy', danger: true, text: 'Mural: Recompensa R$ 1.000' },
        ],
        choreography: {
          duration: 0.75,
          pose: 'olhar',
          camOffset: [2.2, 2.3, 4.6],
        },
      },
      {
        id: 'ep4_three_guilds',
        type: 'sequence',
        world: 'perseguicao',
        cmd: 'story',
        freezeGray: true,
        cut: 'c25-tres-guildas',
        cutTag: 'Gancho · Episódio 04',
        cutTitle: 'Três Guildas atrás de Lucas',
        cutCopy: 'Os estandartes de três grandes guildas avançam na noite. Para onde Lucas deve correr agora?',
        shot: 'Plano Geral · Três Estandartes',
        objective: 'Avance [Enter] para concluir os episódios 2–4.',
        pos: [
          { role: 'lucas', text: 'Centro: Lucas (Nv 3)' },
          { role: 'enemy', danger: true, text: 'Cerco: 3 Guildas' },
        ],
        choreography: {
          duration: 2.0,
          pose: 'olhar',
          camOffset: [1.1, 2.25, 10.5],
          lookOffset: [2.0, 2.0, -2.0],
          portraitReach: 2.5,
          onStart(ctx) {
            ctx.nudgeLucas(-2.6, 0, -15.1, Math.PI * .8);
            ctx.showProp('hunters');
            sfx.xp();
          },
        },
      },
    ],
    xpSummary: {
      kicker: 'Fase 3 Concluída · Episódio 04',
      title: 'Cerco das Três Guildas',
      newLevel: 3,
      hpGain: 0,
      enGain: 0,
      lootText: 'Relíquia coletada: Pena do Corvo · Recompensa na vila: R$ 1.000 · Cerco das Três Guildas.',
      hasWolfSellChoice: false,
      isFinal: true,
    },
  },
];

// ---------- Runtime Game State ----------
const state = {
  running: false,
  visible: true,
  mode: 'IDLE', // 'IDLE' | 'WALK' | 'SEQUENCE' | 'PLAY_ACTION' | 'DEAD' | 'XP' | 'FINISH'
  phaseIndex: 0,
  stepIndex: 0,
  currentWorld: null,
  hp: 100,
  maxHp: 100,
  en: 50,
  maxEn: 50,
  xp: 0,
  xpNeed: 100,
  playerLevel: 1,
  money: 0,
  equipment: 'none',
  inventory: [],
  selectedInvId: null,
  abilities: [],
  checkpoint: null,
  checkpointName: 'Entrada na Floresta',
  dangerLeft: 0,
  dangerTotal: 0,
  freezeGray: false,
  cameraMode: 'auto',
  slowMo: false,
  wolfSoldInXp: false,
  didJump: false,
  hitsTakenTotal: 0,
  choreo: null,
};

// ---------- Three.js State ----------
let renderer = null;
let scene = null;
let camera = null;
let pivot = null;
let lucas = null;
let civilianLucas = null;
let world = null;
let yaw = Math.PI;
let requestId = 0;
let lastTime = 0;
let elapsed = 0;
let isSoftwareGl = false;
let fieldAction = null;
let fieldMark = 0;
const fieldDuration = {jump:.66,attack:.46,mark:.38,wire:.63};

const pressedMoves = new Map();
const cameraAim = new T.Vector3(0, 2.3, -1);
const cameraPosSmooth = new T.Vector3(0, 4.5, 8);
const look = new T.Vector3();

function say(text) {
  ui.status.textContent = text;
}

function getProfileName() {
  if (window.__brasaProfile?.name) return String(window.__brasaProfile.name).trim().toUpperCase();
  const bannerName = document.querySelector('#player-banner .pb-name')?.textContent?.trim();
  if (bannerName) return bannerName.toUpperCase();
  try {
    const saved = JSON.parse(localStorage.getItem('brasa_profile') || 'null');
    if (saved?.name) return String(saved.name).trim().toUpperCase();
  } catch {
    // Ignore storage parse error
  }
  return 'LUCAS';
}

window.addEventListener('brasa-profile', () => {
  if (ui.playerName) ui.playerName.textContent = getProfileName();
});

// ---------- Inventory & Stats Helpers ----------
function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function addInventory(itemId, qty = 1, embedded = false) {
  const existing = state.inventory.find((entry) => entry.id === itemId);
  if (existing) {
    existing.qty += qty;
    if (embedded) existing.embedded = true;
  } else if (state.inventory.length < MAX_SLOTS) {
    state.inventory.push({ id: itemId, qty, embedded });
  }
  if (!state.selectedInvId) state.selectedInvId = itemId;
  renderTopbar();
  renderLootStrip();
  if (!ui.invOverlay.hidden) renderInventoryModal();
}

function consumeItem(itemId, qty = 1) {
  const idx = state.inventory.findIndex((entry) => entry.id === itemId);
  if (idx < 0) return;
  state.inventory[idx].qty -= qty;
  if (state.inventory[idx].qty <= 0) state.inventory.splice(idx, 1);
  if (state.selectedInvId === itemId) state.selectedInvId = state.inventory[0]?.id || null;
  renderTopbar();
  renderLootStrip();
}

function addAbility(label) {
  if (!state.abilities.includes(label)) state.abilities.push(label);
  if (!ui.invOverlay.hidden) renderInventoryModal();
}

function setEquipment(eq) {
  state.equipment = eq;
  if (lucas) lucas.showEquipment(eq);
}

function gainXp(amount) {
  state.xp += amount;
  while (state.xp >= state.xpNeed) {
    state.xp -= state.xpNeed;
    state.xpNeed = Math.round(state.xpNeed * 1.45);
  }
  renderTopbar();
}

// ---------- CanvasTexture Builders (matching index_32f93846.html) ----------
function makeSkyTexture(stops) {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  for (const [offset, color] of stops) grad.addColorStop(offset, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 512);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeTrailTextures(palette) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const g = c.getContext('2d');
  const W = 512;
  const H = 1024;
  const u = W / 16;
  let sem = 7;
  const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);

  g.fillStyle = palette.grassBase;
  g.fillRect(0, 0, W, H);

  if (palette.grassBlades) {
    for (let i = 0; i < 4200; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      g.strokeStyle = palette.grassBlades[i % palette.grassBlades.length];
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 4, y - 5 - rnd() * 6);
      g.stroke();
    }
  }

  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 256;
  grassCanvas.height = 256;
  grassCanvas.getContext('2d').drawImage(c, 0, 0, 256, 256, 0, 0, 256, 256);
  const grassTex = new T.CanvasTexture(grassCanvas);
  grassTex.wrapS = grassTex.wrapT = T.RepeatWrapping;
  grassTex.repeat.set(38, 38);
  grassTex.colorSpace = T.SRGBColorSpace;

  const x0 = W / 2 - 2.1 * u;
  const x1 = W / 2 + 2.1 * u;
  g.fillStyle = palette.dirtBed;
  if (!palette.forestTrail) g.fillRect(x0 - 8, 0, x1 - x0 + 16, H);

  if (palette.forestTrail) {
    const edge = x => Math.sin(x / H * Math.PI * 2) * 7 + Math.sin(x / H * Math.PI * 6) * 4;
    for (let y=0;y<H;y++) {
      const center = W*.5 + edge(y);
      const tint = g.createLinearGradient(center-83,0,center+83,0);
      tint.addColorStop(0,'#49342100');
      tint.addColorStop(.15,'#563921');
      tint.addColorStop(.36,palette.dirtBed);
      tint.addColorStop(.72,'#775536');
      tint.addColorStop(.88,'#543e29');
      tint.addColorStop(1,'#49342100');
      g.fillStyle=tint;
      g.fillRect(center-83,y,166,1);
    }
    for (let i=0;i<3900;i++) {
      const row=rnd()*H;
      const x=W*.5+edge(row)+(rnd()-.5)*151;
      g.fillStyle=i%3===0?'#34281b60':i%5===0?'#c7a57160':'#9c795548';
      g.fillRect(x,row,1+rnd()*5,1+rnd()*3);
    }
  } else for (let y = -28; y < H + 28; y += 26) {
    let x = x0 + (Math.floor(y / 26) % 2) * 16;
    while (x < x1 - 6) {
      const w = 22 + rnd() * 16;
      const h = 21 + rnd() * 5;
      const cc = palette.stones[Math.floor(rnd() * palette.stones.length)];
      for (const dy of [0, H, -H]) {
        g.fillStyle = palette.mortar;
        g.beginPath();
        g.roundRect(x, y + dy, Math.min(w, x1 - x), h, 6);
        g.fill();
        g.fillStyle = cc;
        g.beginPath();
        g.roundRect(x + 1, y + dy + 1, Math.min(w, x1 - x) - 3, h - 3, 5);
        g.fill();
        g.fillStyle = 'rgba(255,240,220,.16)';
        g.beginPath();
        g.roundRect(x + 3, y + dy + 2, Math.min(w, x1 - x) * 0.45, 3, 2);
        g.fill();
      }
      x += w + 3;
    }
  }

  const roadTex = new T.CanvasTexture(c);
  roadTex.wrapT = T.RepeatWrapping;
  roadTex.repeat.set(1, 5);
  if (palette.forestTrail) {
    roadTex.repeat.x = .4;
    roadTex.offset.x = .3;
  }
  roadTex.colorSpace = T.SRGBColorSpace;
  return { grassTex, roadTex };
}

// ---------- Procedural 2.5D Scenarios (matching index_32f93846.html look) ----------
function buildWorld(worldId) {
  const palettes = {
    quarto: {
      sky: [[0,'#120b22'],[.55,'#302141'],[1,'#42304b']],
      fogColor:0x281a37,fogNear:24,fogFar:62,grassBase:'#433042',
      dirtBed:'#493849',mortar:'#322739',stones:['#4b394e'],glow:0xffa65e,
    },
    floresta: {
      sky: [[0,'#101e1b'],[.36,'#294b43'],[.67,'#73836a'],[1,'#293c34']],
      fogColor: 0x466354,
      forestTrail:true,
      fogNear: 15,
      fogFar: 59,
      grassBase: '#344e30',
      grassBlades: ['#688843', '#47673a', '#738c4d', '#385632'],
      dirtBed: '#6f5335',
      mortar: '#4e4038',
      stones: ['#a1958b', '#8e837b', '#b2a69a', '#968a80'],
      glow: 0xffbe64,
    },
    vila: {
      sky: [[0, '#0f1328'], [0.35, '#1d2547'], [0.7, '#34365b'], [1, '#4c3e55']],
      fogColor: 0x2a2b46,
      fogNear: 18,
      fogFar: 58,
      grassBase: '#3f3640',
      grassBlades: ['#4b414c', '#352e37'],
      dirtBed: '#534549',
      mortar: '#2b2229',
      stones: ['#78696f', '#6b5e66', '#847478'],
      glow: 0xffa255,
    },
    mina: {
      sky: [[0, '#0b0c19'], [0.45, '#16182c'], [1, '#262540']],
      fogColor: 0x1b1c32,
      fogNear: 14,
      fogFar: 52,
      grassBase: '#252336',
      grassBlades: ['#2e2c42', '#1f1d2e'],
      dirtBed: '#353147',
      mortar: '#181624',
      stones: ['#56506c', '#4a455e', '#625c7a'],
      glow: 0x71e8ec,
    },
    forja: {
      sky: [[0, '#1f121b'], [0.35, '#472126'], [0.75, '#7c392d'], [1, '#9e5339']],
      fogColor: 0x5c302b,
      fogNear: 16,
      fogFar: 56,
      grassBase: '#3b2c2f',
      grassBlades: ['#4a373a', '#312527'],
      dirtBed: '#59423c',
      mortar: '#2a1d1c',
      stones: ['#78615c', '#69534f', '#887169'],
      glow: 0xff8f44,
    },
    corvo: {
      sky: [[0, '#1d1532'], [0.24, '#412854'], [0.45, '#894b66'], [0.7, '#b56a6f'], [1, '#684461']],
      fogColor: 0x523654,
      fogNear: 16,
      fogFar: 58,
      grassBase: '#45523b',
      grassBlades: ['#526146', '#3a4632', '#5f6f51'],
      dirtBed: '#5c4b47',
      mortar: '#332829',
      stones: ['#827574', '#716566', '#8f8280'],
      glow: 0xc58cff,
    },
  };

  const pal = palettes[worldId === 'perseguicao' ? 'vila' : worldId] || palettes.floresta;
  const skyTex = makeSkyTexture(pal.sky);
  const { grassTex, roadTex } = makeTrailTextures(pal);

  const group = new T.Group();
  const materials = new Map();
  const forestTextures = [];
  const occluders = [];
  let bedroom = null;
  const geometries = {
    box: new T.BoxGeometry(1, 1, 1),
    cone: new T.ConeGeometry(1, 1, 5),
    rock: new T.DodecahedronGeometry(1),
    sphere: new T.SphereGeometry(1, 16, 12),
    crystal: new T.OctahedronGeometry(1),
    trunk: new T.CylinderGeometry(0.73, 1, 1, 7),
    ring: new T.TorusGeometry(1, 0.07, 8, 26),
    blade: new T.ConeGeometry(0.08, 0.52, 4),
    daggerBlade: new T.ConeGeometry(0.11, 0.65, 4),
    chestTop: new T.CylinderGeometry(.53, .53, 1.45, 12, 1, false, 0, Math.PI),
  };

  function makeMat(color, lit = false) {
    const key = color + ':' + lit;
    if (!materials.has(key)) {
      materials.set(
        key,
        lit ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color, flatShading: true })
      );
    }
    return materials.get(key);
  }

  function addStatic(kind, color, position, size, lit = false) {
    const item = new T.Mesh(geometries[kind], makeMat(color, lit));
    item.position.set(...position);
    item.scale.set(...size);
    group.add(item);
    return item;
  }

  let seed = 85 + worldId.length * 17;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Ground + Textured Cobblestone Road (matching index_32f93846.html!)
  const fieldMat = new T.MeshLambertMaterial({ map: grassTex });
  const roadMat = new T.MeshLambertMaterial({ map: roadTex });
  const fieldMesh = new T.Mesh(new T.PlaneGeometry(160, 160), fieldMat);
  fieldMesh.rotation.x = -Math.PI / 2;
  fieldMesh.position.set(0, -0.01, -10);
  group.add(fieldMesh);

  const roadMesh = new T.Mesh(new T.PlaneGeometry(4.4, 96), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.004, -10);
  group.add(roadMesh);

  const props = {};
  const animated = [];
  const cast = {};

  // Stylized tufts & ember buds along the cobblestone road edge (like index_32f93846.html)
  if (worldId === 'floresta' || worldId === 'corvo') {
    const tuftColors = worldId === 'floresta' ? [0x6f9b48, 0x557c3a, 0x86b25a] : [0x506144, 0x3d4a35, 0x677a56];
    const stemColor = worldId === 'floresta' ? 0x4f7a34 : 0x3b4d32;
    const emberColor = worldId === 'floresta' ? 0xff8a3a : 0xd68fff;
    for (let i = 0; i < 66; i++) {
      const side = random() < 0.5 ? -1 : 1;
      const gx = side * (2.35 + random() * 5.2);
      const gz = 10 - random() * 44;
      const t = random();
      if (t < 0.58) {
        for (let k = 0; k < 5; k++) {
          const b = addStatic('blade', tuftColors[k % 3], [gx + (random() - 0.5) * 0.35, 0.22, gz + (random() - 0.5) * 0.35], [1, 0.8 + random() * 0.5, 1]);
          b.rotation.set((random() - 0.5) * 0.5, 0, (random() - 0.5) * 0.5);
        }
      } else if (t < 0.82) {
        const pebble = addStatic('rock', 0x9a8f88, [gx, 0.08, gz], [0.22 + random() * 0.2, 0.14, 0.2 + random() * 0.2]);
        pebble.rotation.set(random(), random(), 0);
      } else {
        for (let k = 0; k < 2; k++) {
          const ox = gx + (random() - 0.5) * 0.35;
          const oz = gz + (random() - 0.5) * 0.35;
          addStatic('trunk', stemColor, [ox, 0.28, oz], [0.02, 0.55, 0.02]);
          addStatic('sphere', emberColor, [ox, 0.58, oz], [0.06, 0.045, 0.06], true);
        }
      }
    }
  }

  if (worldId === 'floresta') {
    const bark = document.createElement('canvas');
    bark.width = 128;
    bark.height = 256;
    const grain = bark.getContext('2d');
    grain.fillStyle = '#d0c7ad';
    grain.fillRect(0,0,128,256);
    for (let i=0;i<55;i++) {
      grain.fillStyle=i%3===0?'#5e554160':'#f6ead33c';
      grain.fillRect(random()*128,0,1+random()*3,256);
    }
    const barkTex = new T.CanvasTexture(bark);
    barkTex.colorSpace=T.SRGBColorSpace;
    forestTextures.push(barkTex);
    for (let i = 0; i < 64; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (5.8 + random() * 18);
      const z = 7 - random() * 59;
      const h = 9 + random() * 15;
      const thick = .37 + random() * .48;
      const trunk=addStatic('trunk',i%3?0x554a38:0x66583f,[x,h*.49,z],[thick,h,thick]);
      trunk.material.map=barkTex;
      occluders.push(trunk,addStatic('sphere',i%3?0x253c2a:0x3b5135,[x,h*.87,z],[3.2,3.1,2.5]));
      if (i % 4 === 0) addStatic('sphere', 0xffcd78, [x * 0.7, 0.9 + random() * 3.5, z], [0.045, 0.045, 0.045], true);
    }
    for (let i=0;i<22;i++) {
      const x=(i%2?1:-1)*(2.75+random()*1.9);
      const z=3-random()*29;
      const color=i%3===0?0x697c3d:0x385531;
      for (let j=0;j<6;j++) {
        const angle=j/6*2*Math.PI;
        const leaf=addStatic('blade',color,[x+Math.cos(angle)*.22,.29,z+Math.sin(angle)*.22],[1.55,1.14,.65]);
        leaf.rotation.set(.52*Math.sin(angle),angle,.66*Math.cos(angle));
      }
    }
    // Iconic Branch Tree on the left edge of trail at z = -15.0 for jump+throw!
    const branchTree=addStatic('trunk',0x6b4e38,[-4.3,4.4,-15],[.85,9.2,.85]);
    branchTree.material.map=barkTex;
    occluders.push(branchTree);
    const branchStart = new T.Vector3(-4.61, 4.5, -15.19);
    const branchEnd = new T.Vector3(-.43, 5.09, -14.81);
    const branchDirection = branchEnd.clone().sub(branchStart);
    const branch = addStatic('trunk', 0x7d5d42, branchStart.clone().lerp(branchEnd,.5).toArray(), [.34, branchDirection.length(), .34]);
    branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), branchDirection.normalize());
    branch.material.map = barkTex;
    occluders.push(addStatic('sphere', 0x456e3f, [-4.3,10.1,-15], [2.7,2.2,2.5]));
    occluders.push(addStatic('sphere', 0x58854b, [-4,4.8,-15.5], [.83,.48,.68]));
    const chestTree = addStatic('trunk', 0x67523c, [-4.15, 4.45, -7.42], [.84, 9.1, .83]);
    chestTree.material.map = barkTex;
    occluders.push(chestTree);
    for (const z of [-8.23, -7.39, -6.61]) {
      const root = addStatic('trunk', 0x554332, [-3.86,.19,z], [.22,1.12,.24]);
      root.rotation.z = -1.34;
      root.rotation.x = z + 7.39;
    }
  } else if (['vila','forja','perseguicao'].includes(worldId)) {
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const z = 4 - Math.floor(i / 2) * 6;
      const x = side * (6.1 + random() * 0.65);
      const h = 4 + random() * 1.5;
      addStatic('box', i % 3 ? 0xb98c66 : 0xd1ac7e, [x, h * 0.5, z], [3.6, h, 4.2]);
      addStatic('cone', i % 2 ? 0x773f47 : 0x524359, [x, h + 0.8, z], [3.35, 2.4, 3.35]).rotation.y = Math.PI / 4;
      for (const dz of [-1.25, 1.25]) {
        addStatic('box', 0x422e38, [x - side * 1.83, h * 0.52, z + dz], [0.13, h, 0.18]);
        addStatic('box', 0xffbf63, [x - side * 1.94, 2.55, z + dz * 0.67], [0.11, 0.65, 0.65], true);
        addStatic('box', 0x664132, [x - side * 2, 2.55, z + dz * 0.67], [0.12, 0.7, 0.075]);
      }
      addStatic('box', 0x513840, [x - side * 1.86, 0.85, z], [0.12, 1.7, 0.76]);
      addStatic('box', 0xe9984d, [x - side * 2.6, 2, z], [0.19, 0.24, 0.19], true);
    }
    addStatic('box', 0x736276, [0, 4, -25], [3, 8, 3]);
    addStatic('cone', 0x563950, [0, 9.2, -25], [2.5, 2.6, 2.5]).rotation.y = Math.PI / 4;
    addStatic('sphere', 0xffdc94, [0, 6, -23.42], [0.67, 0.67, 0.08], true);
    addStatic('sphere', 0xffe5b2, [-14, 16, -28], [2.2, 2.2, 2.2], true);
  } else if (worldId === 'mina') {
    for (let i = 0; i < 42; i++) {
      const x = (i % 2 ? 1 : -1) * (5 + random() * 12);
      const z = 10 - random() * 48;
      const h = 2 + random() * 7;
      addStatic('rock', i % 3 ? 0x45435c : 0x56576e, [x, h * 0.39, z], [1.4 + random() * 2, h * 0.7, 1.6 + random() * 2]).rotation.y =
        random() * 6;
      if (i % 3 === 0) {
        const pt = addStatic('crystal', i % 2 ? 0x6ce0ed : 0x759ae4, [x * 0.85, 1.1, z], [0.45, 1.2 + random(), 0.52], true);
        pt.rotation.z = (random() - 0.5) * 0.42;
      }
    }
    addStatic('box', 0x090810, [0, 0.02, -13.2], [7.2, 0.2, 2.4], true); // Chasm
    addStatic('box', 0x58e0f5, [0, 3.8, -18.0], [0.18, 0.18, 4.6], true); // Anchor
  } else if (worldId === 'corvo') {
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (4.6 + random() * 15);
      const z = 12 - random() * 52;
      const h = 7 + random() * 12;
      addStatic('trunk', 0x382d42, [x, h * 0.45, z], [0.55, h, 0.55]);
      addStatic('sphere', 0x2c203b, [x, h * 0.85, z], [3.1, 3.0, 2.4]);
      if (i % 4 === 0) addStatic('box', 0x16121b, [(random() - 0.5) * 8, 1.4 + random() * 3, z], [0.06, 0.25, 0.14], true);
    }
    addStatic('sphere', 0xc8a4ff, [12, 15, -28], [2.4, 2.4, 2.4], true);
  }

  // Batch static scene geometry with InstancedMesh
  const batches = new Map();
  for (const item of group.children) {
    if (item === fieldMesh || item === roadMesh) continue;
    const key = item.geometry.id + ':' + item.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(item);
  }
  for (const items of batches.values()) {
    if (items.length < 2) continue;
    const batch = new T.InstancedMesh(items[0].geometry, items[0].material, items.length);
    items.forEach((item, idx) => {
      item.updateMatrix();
      batch.setMatrixAt(idx, item.matrix);
      group.remove(item);
    });
    group.add(batch);
  }

  // Dynamic Props Helper
  function makePropGroup(name, x, z, visible = true) {
    const pg = new T.Group();
    pg.position.set(x, 0, z);
    pg.visible = visible;
    group.add(pg);
    props[name] = pg;
    return {
      group: pg,
      part(kind, color, pos, size, lit = false) {
        const m = new T.Mesh(geometries[kind], makeMat(color, lit));
        m.position.set(...pos);
        m.scale.set(...size);
        pg.add(m);
        return m;
      },
    };
  }

  const ring = new T.Mesh(geometries.ring, makeMat(pal.glow, true));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.06, -6.5);
  ring.scale.set(0.95, 0.95, 1);
  ring.visible = false;
  group.add(ring);

  // Thrown & Embedded 3D Dagger + Wire Filament + Particle Pool
  const thrownDagger = new T.Group();
  const tdHandle = new T.Mesh(geometries.box, makeMat(0x5c3728));
  tdHandle.scale.set(0.08, 0.3, 0.08);
  const tdBlade = new T.Mesh(geometries.daggerBlade, makeMat(0xdce6f0, true));
  tdBlade.position.y = 0.44;
  const tdEmber = new T.Mesh(geometries.sphere, makeMat(0xff9b44, true));
  tdEmber.position.y = 0.35;
  tdEmber.scale.set(0.11, 0.25, 0.11);
  thrownDagger.add(tdHandle, tdBlade, tdEmber);
  thrownDagger.visible = false;
  group.add(thrownDagger);

  const wireBeam = new T.Mesh(geometries.trunk, makeMat(0xff9e44, true));
  wireBeam.visible = false;
  group.add(wireBeam);

  const bursts = [];
  for (let i = 0; i < 20; i++) {
    const bm = new T.Mesh(geometries.sphere, makeMat(0xffa048, true));
    bm.visible = false;
    bm.scale.setScalar(0.09);
    group.add(bm);
    bursts.push({ mesh: bm, vel: new T.Vector3(), life: 0 });
  }

  if (worldId === 'quarto') {
    roadMesh.visible = false;
    bedroom = createBedroom(T, group, addStatic, makePropGroup);
  } else if (worldId === 'floresta') {
    const chest = makePropGroup('chest', FOREST_CHEST.x, FOREST_CHEST.z);
    chest.part('box', 0x553a2a, [0,.35,0], [1.44,.69,1.04]);
    for (const y of [.13,.34,.55]) {
      chest.part('box', y === .34 ? 0x754a2d : 0x8a603a, [0,y,.529], [1.43,.185,.075]);
    }
    const lid = new T.Group();
    lid.position.set(0,.7,-.53);
    const curvedLid = chest.part('chestTop', 0x825433, [0,0,.53], [.84,1,1.05]);
    curvedLid.rotation.z = Math.PI / 2;
    lid.add(curvedLid);
    for (const x of [-.51,.51]) {
      chest.part('box', 0x47443e, [x,.35,.581], [.128,.67,.035]);
      for (const y of [.13,.35,.56]) chest.part('sphere', 0x9f9579, [x,y,.605], [.027,.026,.018]);
      for (let segment = 0; segment < 9; segment++) {
        const angle = (segment + .5) / 9 * Math.PI;
        const strap = chest.part('box', 0x49453d, [x,.451*Math.sin(angle),.53+.566*Math.cos(angle)], [.14,.034,.21]);
        strap.rotation.x = -Math.PI / 2 - angle;
        lid.add(strap);
      }
    }
    for (const [x,y,z,w] of [[-.29,.44,.54,.23],[.12,.43,.64,.29],[.35,.36,.85,.17],[-.66,.39,.75,.149]]) {
      lid.add(chest.part('rock', 0x697841, [x,y,z], [w,.037,.14]));
    }
    chest.group.add(lid);
    const reveal = makePropGroup('chestReveal',FOREST_CHEST.x,FOREST_CHEST.z,false);
    reveal.part('daggerBlade',0xa38262,[0,.38,0],[1.54,1.48,.5]);
    reveal.part('daggerBlade',0xb6aba0,[.055,.38,.008],[.69,1.47,.44]);
    for (const [x,y,z] of [[-.038,.29,.064],[.03,.43,.056],[-.02,.55,.038]]) {
      reveal.part('rock',0x894927,[x,y,z],[.038,.073,.019]);
    }
    reveal.part('box',0x91633e,[0,-.08,0],[.43,.075,.12]);
    reveal.part('box',0x593328,[0,-.25,0],[.1,.31,.092]);
    for (let i=0;i<4;i++) reveal.part('box',0x9a734d,[0,-.17-i*.058,0],[.108,.018,.1]);
    const chestLight = new T.PointLight(0xffa448,0,4);
    chestLight.position.set(0,1,0);
    chest.group.add(chestLight);
    props.chestLight = chestLight;
    const fire = makePropGroup('wolfFire',0,0,false);
    fire.part('sphere',0xff7929,[0,0,0],[.29,.29,.5],true);
    fire.part('sphere',0xffd16e,[0,0,.2],[.19,.19,.24],true);
    fire.group.add(new T.PointLight(0xff7729,7,4));
    chest.part('box', 0xc19656, [0,.52,.596], [.24,.24,.06]);
    chest.part('box', 0x322920, [0,.5,.634], [.047,.102,.023]);
    props.chestLid = lid;

    const wolf = makePropGroup('wolf', 0, -17.2, false);
    wolf.part('rock', 0x667078, [0, 1.42, 0.12], [0.7, 0.66, 1.53]);
    wolf.part('rock', 0x899091, [0, 1.64, 0.94], [0.77, 0.84, 0.63]);
    wolf.part('rock', 0x747d80, [0, 1.96, 1.47], [0.52, 0.51, 0.61]);
    wolf.part('box', 0xa0a39c, [0, 1.76, 1.98], [0.54, 0.27, 0.55]);
    for (const side of [-1, 1]) {
      wolf.part('cone', 0x70747d, [side * 0.37, 2.57, 1.28], [0.27, 0.78, 0.24]).rotation.z = -side * 0.15;
      wolf.part('sphere', 0xffc641, [side * 0.42, 2.04, 1.76], [0.12, 0.067, 0.13], true);
      for (const zLeg of [-0.77, 0.69]) {
        wolf.part('trunk', 0x666571, [side * 0.39, 0.73, zLeg], [0.17, 1.34, 0.23]);
        wolf.part('rock', 0x40434e, [side * 0.39, 0.18, zLeg + 0.13], [0.25, 0.22, 0.34]);
      }
      for (let k = 0; k < 3; k++) {
        const fis = wolf.part('box', 0xff8a45, [side * (0.66 - k * 0.036), 1.5 + k * 0.15, -0.34 + k * 0.27], [0.06, 0.035, 0.29], true);
        fis.rotation.x = k % 2 ? -0.48 : 0.46;
      }
    }
    wolf.part('cone', 0x565c69, [0, 1.39, -1.64], [0.4, 1.42, 0.4]).rotation.x = -1.05;

    for (const side of [-1,1]) {
      for (let stripe=0;stripe<5;stripe++) {
        const mane = wolf.part('cone',stripe%2?0x707980:0x4d555f,
          [side*(.47+stripe*.055),1.75-stripe*.09,1.01-stripe*.12],[.22,.59,.25]);
        mane.rotation.z=side*(.33+stripe*.07);
        mane.rotation.x=.8;
      }
    }
    const loot = makePropGroup('wolfLoot', 0, -15.5, false);
    for (const side of [-1,1]) {
      const fang = loot.part('cone',0xffe7b8,[side*.25,.77,0],[.11,.43,.13],true);
      fang.rotation.z=side*.3;
      animated.push(fang);
    }
  } else if (worldId === 'vila') {
    const gate = makePropGroup('gate', 0, .6);
    for (const side of [-1, 1]) {
      gate.part('box', 0x504758, [side*3.5,2.35,0], [1.15,4.7,1.3]);
      const hinge = new T.Group();
      hinge.position.set(side*2.8,0,0);
      const panel = gate.part('box', 0x57372d, [-side*1.39,1.66,0], [2.78,3.32,.27]);
      hinge.add(panel);
      for (const y of [.72,2.65]) {
        const brace = gate.part('box', 0x322733, [-side*1.39,y,.16], [2.78,.2,.12]);
        hinge.add(brace);
      }
      gate.group.add(hinge);
    }
    gate.part('box', 0x5e5463, [0,4.2,0], [7.4,.8,1.4]);
    const guests = makePropGroup('tavernGuests', -3.8, -6.4);
    guests.group.rotation.y = .65;
    cast.guests = criarFregueses(T, guests.group);
    const smith = makePropGroup('smith', 2.3, -12.8);
    cast.smith = criarFerreiro(T, smith.group);
  } else if (worldId === 'mina') {
    const giant = makePropGroup('giant', 2.2, -13.4);
    cast.guardian = criarGuardiao(T, giant.group);

    const brasa = makePropGroup('brasaCore', 0, -10.5, true);
    brasa.part('rock', 0x3f3952, [0, 0.45, 0], [0.9, 0.9, 0.9]);
    const core = brasa.part('crystal', 0xff7b38, [0, 1.35, 0], [0.48, 0.65, 0.48], true);
    animated.push(core);
  } else if (worldId === 'forja') {
    const anvil = makePropGroup('anvil', 0, -11.0, true);
    anvil.part('box', 0x3f2d2c, [0, 0.45, 0], [1.2, 0.9, 0.9]);
    anvil.part('box', 0x2e2932, [0, 1.05, 0], [1.1, 0.35, 0.6]);
    const gem = anvil.part('crystal', 0xff9f45, [0, 1.65, 0], [0.35, 0.5, 0.35], true);
    animated.push(gem);
    const smith = makePropGroup('smith', 2.35, -11.65);
    cast.smith = criarFerreiro(T, smith.group);

    const dummies = makePropGroup('dummies', 0, -16.0, true);
    for (const sx of [-1.45, 1.45]) {
      dummies.part('trunk', 0x6b4e38, [sx, 0.95, 0], [0.16, 1.9, 0.16]);
      dummies.part('box', 0x9e7a52, [sx, 1.35, 0], [1.2, 0.22, 0.22]);
      dummies.part('sphere', 0xc7a372, [sx, 1.95, 0], [0.32, 0.36, 0.32]);
    }
  } else if (worldId === 'corvo') {
    const corvo = makePropGroup('corvo', 0, -9.8, true);
    cast.corvo = criarCorvo(T, corvo.group);

    const cLoot = makePropGroup('corvoLoot', 0, -10.2, false);
    const feather = cLoot.part('box', 0xd69cff, [0, 1.0, 0], [0.14, 0.65, 0.06], true);
    animated.push(feather);

  } else if (worldId === 'perseguicao') {
    const board = makePropGroup('board', -2.8, -18.1, true);
    board.part('trunk', 0x5c3e2c, [-1.2, 1.1, 0], [0.16, 2.2, 0.16]);
    board.part('trunk', 0x5c3e2c, [1.2, 1.1, 0], [0.16, 2.2, 0.16]);
    board.part('box', 0x875f44, [0, 1.55, 0], [2.7, 1.35, 0.14]);
    board.part('box', 0xf3dfc1, [0, 1.55, 0.11], [1.15, 1.05, 0.05], true);
    board.part('box', 0xd94343, [-2.7, 2.2, -1.8], [0.75, 2.4, 0.12], true);
    board.part('box', 0x45b8e8, [0, 2.4, -2.2], [0.85, 2.6, 0.12], true);
    board.part('box', 0xf2ad5c, [2.7, 2.2, -1.8], [0.75, 2.4, 0.12], true);
    const hunters = makePropGroup('hunters', 1.0, -19.5, false);
    cast.hunters = criarCacadores(T, hunters.group);
  }

  // The frame sits beyond the walkable geometry and moves with the game camera.
  const frameName = {floresta:'floresta',vila:'vila',mina:'mina',forja:'forja',corvo:'corvo',perseguicao:'perseguicao'}[worldId];
  let backdrop;
  function addBackdrop() {
    const texture = new T.TextureLoader().load(`assets/aventura/${frameName}.webp`);
    texture.colorSpace = T.SRGBColorSpace;
    const forest=worldId==='floresta';
    const geometry = new T.PlaneGeometry(forest?54:60,forest?35:23);
    const material = new T.MeshBasicMaterial({map:texture,color:forest?0xd4debd:0xaaa09a,fog:false,transparent:true,opacity:forest?.86:.55,depthWrite:false});
    const mesh = new T.Mesh(geometry,material);
    mesh.position.set(forest?-10:-8,forest?12:8,forest?-32:-29.5);
    mesh.rotation.y = forest?.34:.19;
    mesh.renderOrder = -1;
    group.add(mesh);
    return {texture,geometry,material};
  }
  if (frameName) backdrop = addBackdrop();
  group.updateMatrixWorld(true);

  return {
    group,
    ring,
    props,
    bedroom,
    cast,
    animated,
    occluders,
    thrownDagger,
    wireBeam,
    bursts,
    skyTex,
    fogColor: pal.fogColor,
    fogNear: pal.fogNear,
    fogFar: pal.fogFar,
    dispose() {
      bedroom?.dispose();
      for (const actor of Object.values(cast)) actor.dispose();
      if (backdrop) for (const resource of Object.values(backdrop)) resource.dispose();
      for (const texture of forestTextures) texture.dispose();
      skyTex.dispose();
      grassTex.dispose();
      roadTex.dispose();
      fieldMat.dispose();
      roadMat.dispose();
      fieldMesh.geometry.dispose();
      roadMesh.geometry.dispose();
      for (const item of group.children) {
        if (item.isInstancedMesh) item.dispose();
      }
      for (const geo of Object.values(geometries)) geo.dispose();
      for (const mat of materials.values()) mat.dispose();
    },
  };
}

function loadWorld(worldId, force = false) {
  if (!force && state.currentWorld === worldId && world) return;
  if (world) {
    scene.remove(world.group);
    world.dispose();
  }
  world = buildWorld(worldId);
  scene.add(world.group);
  const inBedroom = worldId === 'quarto';
  if (inBedroom && !civilianLucas) civilianLucas = createLucas(T, pivot, { outfit: 'civilian' });
  lucas.group.visible = !inBedroom;
  if (civilianLucas) civilianLucas.group.visible = inBedroom;
  scene.background = world.skyTex;
  scene.fog = new T.Fog(world.fogColor, world.fogNear, world.fogFar);
  state.currentWorld = worldId;
  ui.stage.dataset.zone = worldId === 'forja' ? 'vila' : worldId === 'corvo' ? 'mina' : worldId;
}

function inspectBedroom(id) {
  if (!currentStep()?.bedroom || paused || bedroomDialog.open || !ui.invOverlay.hidden) return;
  pressedMoves.clear();
  if (id === 'capsula') {
    enterStep(state.stepIndex + 1);
    ui.canvas.focus({preventScroll:true});
    return;
  }
  const detail = bedroomDetails[id];
  if (!detail) return;
  bedroomDialog.querySelector('h3').textContent = detail.title;
  bedroomDialog.querySelector('p').textContent = detail.text;
  const drawing = bedroomDialog.querySelector('img');
  const picture = id === 'desenho' ? 'drawingUrl' : detail.image;
  drawing.hidden = !picture;
  if (picture) {
    drawing.src = world.bedroom[picture];
    drawing.alt = detail.alt || 'Desenho em papel de uma figura de capuz, com olhos dourados';
  }
  bedroomDialog.showModal();
}

const bedroomRay = new T.Raycaster();
const bedroomPointer = new T.Vector2();
ui.canvas.addEventListener('click', event => {
  if (!currentStep()?.bedroom || paused || !world?.bedroom) return;
  const bounds = ui.canvas.getBoundingClientRect();
  bedroomPointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
    1 - (event.clientY - bounds.top) / bounds.height * 2);
  bedroomRay.setFromCamera(bedroomPointer, camera);
  const points = world.bedroom.points;
  const hit = bedroomRay.intersectObjects(points.map(point => point.mesh), true)[0];
  for (let part = hit?.object; part; part = part.parent) {
    const point = points.find(entry => entry.mesh === part);
    if (point) {
      inspectBedroom(point.id);
      return;
    }
  }
});

// ---------- UI Rendering ----------
function renderTopbar() {
  ui.playerName.textContent = getProfileName();
  ui.level.textContent = 'NÍVEL ' + state.playerLevel;
  ui.hpText.textContent = `${Math.max(0, state.hp)} / ${state.maxHp}`;
  ui.hpBar.style.width = `${Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100))}%`;
  ui.enText.textContent = `${Math.max(0, state.en)} / ${state.maxEn}`;
  ui.enBar.style.width = `${Math.max(0, Math.min(100, (state.en / state.maxEn) * 100))}%`;
  ui.xpText.textContent = `${state.xp} / ${state.xpNeed}`;
  ui.xpBar.style.width = `${Math.max(0, Math.min(100, (state.xp / state.xpNeed) * 100))}%`;
  ui.invToggle.setAttribute('aria-label', `Inventário (${state.inventory.length}/${MAX_SLOTS})`);
  ui.checkpoint.textContent = 'Checkpoint: ' + state.checkpointName;
}

function renderLootStrip() {
  const chips = [];
  if (state.money > 0) chips.push(`Moedas: R$ ${state.money.toFixed(2).replace('.', ',')}`);
  for (const item of state.inventory) {
    const def = ITEM_DB[item.id];
    const name = def ? def.name : item.id;
    chips.push(item.qty > 1 ? `${item.qty}x ${name}` : name);
  }
  if (chips.length === 0) chips.push('Inventário vazio (0/12)');
  ui.lootChips.replaceChildren(
    ...chips.map((label) => {
      const span = document.createElement('span');
      span.className = 'adv-loot-chip';
      span.textContent = label;
      return span;
    })
  );
}

function renderPosPills(items = []) {
  const els = [ui.posLeft, ui.posCenter, ui.posRight];
  els.forEach((el, i) => {
    const entry = items[i];
    el.className = 'adv-pos-pill';
    if (!entry) {
      el.textContent = '';
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.textContent = entry.text;
    if (entry.role === 'lucas') el.classList.add('token-lucas');
    else if (entry.role === 'enemy') el.classList.add('token-enemy');
    else if (entry.role === 'dagger') el.classList.add('token-dagger');
    if (entry.danger) el.classList.add('danger');
  });
}

function setCutMedia(cutSlug) {
  if (!cutSlug) {
    ui.cut.hidden = true;
    return;
  }
  ui.cut.hidden = true;
  ui.cutVideo.pause();
  ui.cutVideo.dataset.slug = cutSlug;
  ui.cutImg.src = `assets/jogo/${cutSlug}.webp`;
}

ui.cutVideo.addEventListener('ended', () => {
  if (state.freezeGray) ui.cutVideo.pause();
});

ui.cut.querySelector('.adv-cut-media')?.addEventListener('click', () => {
  const slug = ui.cutVideo.dataset.slug;
  if (slug) setCutMedia(slug, true);
});

function setFreezeGray(active) {
  state.freezeGray = Boolean(active);
  ui.stage.classList.toggle('is-frozen-gray', state.freezeGray);
  ui.cut.classList.toggle('is-danger-beat', state.freezeGray && state.dangerTotal > 0);
  ui.cut.classList.toggle('is-acting', state.mode === 'PLAY_ACTION');
}

function clearBlinkingButtons() {
  for (const btn of Object.values(CMD_BUTTONS)) {
    btn.classList.remove('is-blinking', 'in-reach');
  }
}

function nearWalkTarget(step) {
  return Boolean(step?.targetPos && Math.hypot(
    pivot.position.x - step.targetPos.x, pivot.position.z - step.targetPos.z
  ) <= (step.reach || 2.5));
}

const skillSymbols = { jump: '↑', attack: '⚔', mark: '✦', wire: '◇' };
let walkTargetInReach = false;
function renderActionDeck(activeCmd = null) {
  clearBlinkingButtons();
  const step = currentStep();
  const walking = state.mode === 'WALK' && !step?.bedroom;
  walkTargetInReach = walking && nearWalkTarget(step);
  const teachingJump = walking && world && !state.didJump && state.equipment === 'none' && !fieldAction;
  const skillHud = walking && !walkTargetInReach && !teachingJump;
  const prompt = activeCmd || (walkTargetInReach ? 'interact' : teachingJump ? 'jump' : null);
  const labels = {
    story: 'Avançar',
    dodge: 'Esquivar',
    jump: 'Pular',
    attack: 'Atacar',
    mark: walking && !fieldMark ? 'Marca de Brasa' : 'Ir até a adaga',
    wire: 'Fio de Brasa',
    interact: step?.id === 'ep2_open_chest' ? 'Abrir baú' : step?.commandLabel || 'Interagir',
  };
  if (activeCmd && step?.commandLabel) labels[activeCmd] = step.commandLabel;
  let shown = false;
  for (const [command, button] of Object.entries(CMD_BUTTONS)) {
    const skill = skillHud && skillSymbols[command] && canUseFieldSkill(command);
    button.hidden = command !== prompt && !skill;
    button.disabled = false;
    button.firstChild.textContent = (skill ? skillSymbols[command] : labels[command]) + ' ';
    button.setAttribute('aria-label', labels[command]);
    button.title = labels[command];
    shown ||= !button.hidden;
  }
  ui.deck.hidden = !shown;
  ui.deck.classList.toggle('skill-hud', skillHud);
  ui.deck.classList.add('adventure-deck-context');
  if (activeCmd) CMD_BUTTONS[activeCmd]?.classList.add('is-blinking');
}

function renderInventoryModal() {
  ui.invMeta.textContent = `${state.inventory.length} / ${MAX_SLOTS} · R$ ${state.money.toFixed(2).replace('.', ',')}`;
  const cards = [];
  for (let i = 0; i < MAX_SLOTS; i++) {
    const entry = state.inventory[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'listitem');
    if (!entry) {
      btn.className = 'inv-slot empty';
      btn.innerHTML = `<span class="inv-slot-tag">Slot ${String(i + 1).padStart(2, '0')}</span><span class="inv-slot-name">Vazio</span>`;
      btn.disabled = true;
    } else {
      const def = ITEM_DB[entry.id] || { name: entry.id, tag: 'Item', desc: '' };
      const isSelected = state.selectedInvId === entry.id;
      btn.className = 'inv-slot filled' + (isSelected ? ' selected' : '') + (entry.embedded ? ' embedded' : '');
      btn.innerHTML = `<span class="inv-slot-tag">${def.tag}</span><span class="inv-slot-name">${entry.qty > 1 ? `${entry.qty}x ` : ''}${def.name}</span>`;
      btn.addEventListener('click', () => {
        state.selectedInvId = entry.id;
        renderInventoryModal();
      });
    }
    cards.push(btn);
  }
  ui.invGrid.replaceChildren(...cards);

  const sel = state.inventory.find((e) => e.id === state.selectedInvId) || state.inventory[0];
  if (sel) {
    const def = ITEM_DB[sel.id];
    const attributes = def?.attributes?.map(([name, value]) => `${name}: ${value}`).join(' · ');
    ui.invDetail.textContent = def ? [def.name, attributes, def.desc].filter(Boolean).join(' · ') : sel.id;
  } else {
    ui.invDetail.textContent = 'Inventário vazio (0/12).';
  }

  const abils = state.abilities.length ? state.abilities : ['Nenhuma habilidade desbloqueada ainda'];
  ui.abilities.replaceChildren(
    ...abils.map((label) => {
      const span = document.createElement('span');
      span.textContent = label;
      return span;
    })
  );
}

// ---------- VFX & Choreography Helpers ----------
function spawnBurst(origin, hexColor = 0xffa048) {
  if (!world) return;
  for (const b of world.bursts) {
    b.mesh.material.color.setHex(hexColor);
    b.mesh.position.set(origin.x, origin.y + 0.6, origin.z);
    b.vel.set((Math.random() - 0.5) * 6, 1.5 + Math.random() * 4.5, (Math.random() - 0.5) * 6);
    b.life = 0.55 + Math.random() * 0.35;
    b.mesh.visible = true;
  }
}

function updateWireBeam(fromVec, toVec, active) {
  if (!world?.wireBeam) return;
  if (!active) {
    world.wireBeam.visible = false;
    return;
  }
  const dist = fromVec.distanceTo(toVec);
  const mid = fromVec.clone().add(toVec).multiplyScalar(0.5);
  world.wireBeam.position.copy(mid);
  world.wireBeam.scale.set(0.055, dist, 0.055);
  world.wireBeam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), toVec.clone().sub(fromVec).normalize());
  world.wireBeam.visible = true;
}

function buildContextHelpers() {
  return {
    setCut(slug, replay = true) {
      setCutMedia(slug, replay);
    },
    setEquipment,
    addInventory,
    consumeItem,
    addAbility,
    gainXp,
    lucasPos() {
      return { x: pivot.position.x, y: pivot.position.y, z: pivot.position.z };
    },
    nudgeLucas(x, y, z, nextYaw) {
      pivot.position.set(x, y, z);
      if (typeof nextYaw === 'number') {
        yaw = nextYaw;
        pivot.rotation.y = yaw;
      }
    },
    openChest() {
      if (world?.props.chestLid) world.props.chestLid.rotation.x = 0;
    },
    hideProp(name) {
      if (world?.props[name]) world.props[name].visible = false;
    },
    showProp(name) {
      if (world?.props[name]) world.props[name].visible = true;
    },
    hideEmbeddedDagger() {
      if (world?.thrownDagger) world.thrownDagger.visible = false;
    },
    spawnBurst,
  };
}

// ---------- Checkpoints & Damage ----------
function saveCheckpoint(name) {
  state.checkpointName = name;
  state.checkpoint = {
    phaseIndex: state.phaseIndex,
    stepIndex: state.stepIndex,
    world: state.currentWorld,
    x: pivot.position.x,
    y: pivot.position.y,
    z: pivot.position.z,
    yaw,
    hp: state.maxHp,
    maxHp: state.maxHp,
    en: state.maxEn,
    maxEn: state.maxEn,
    xp: state.xp,
    xpNeed: state.xpNeed,
    playerLevel: state.playerLevel,
    money: state.money,
    equipment: state.equipment,
    inventory: cloneDeep(state.inventory),
    abilities: [...state.abilities],
    didJump: state.didJump,
    checkpointName: name,
    propsVisible: world
      ? Object.fromEntries(Object.entries(world.props).filter(([, v]) => v instanceof T.Object3D).map(([k, v]) => [k, v.visible]))
      : {},
  };
  renderTopbar();
}

function restoreCheckpoint() {
  if (!state.checkpoint) return;
  const cp = state.checkpoint;
  state.phaseIndex = cp.phaseIndex;
  state.stepIndex = cp.stepIndex;
  state.hp = cp.hp;
  state.maxHp = cp.maxHp;
  state.en = cp.en;
  state.maxEn = cp.maxEn;
  state.xp = cp.xp;
  state.xpNeed = cp.xpNeed;
  state.playerLevel = cp.playerLevel;
  state.money = cp.money;
  state.inventory = cloneDeep(cp.inventory);
  state.abilities = [...cp.abilities];
  state.didJump ||= cp.didJump;
  state.checkpointName = cp.checkpointName;
  state.choreo = null;
  setEquipment(cp.equipment);

  loadWorld(cp.world, true);
  if (world && cp.propsVisible) {
    for (const [k, vis] of Object.entries(cp.propsVisible)) {
      if (world.props[k] instanceof T.Object3D) world.props[k].visible = vis;
    }
  }
  if (world.props.chestLid && state.inventory.some(item=>item.id==='adaga_enferrujada')) world.props.chestLid.rotation.x=-1.68;
  if (cp.equipment==='embedded' && world.thrownDagger) {
    world.thrownDagger.visible=true;
    world.thrownDagger.position.copy(FOREST_BRANCH);
    world.thrownDagger.rotation.set(Math.PI * .74, .2, .4);
  }
  pivot.position.set(cp.x, cp.y || 0, cp.z);
  yaw = cp.yaw;
  pivot.rotation.y = yaw;

  ui.death.hidden = true;
  ui.controls.hidden = false;
  state.running = true;
  renderTopbar();
  renderLootStrip();
  enterStep(state.stepIndex);
  ui.canvas.focus({ preventScroll: true });
  say('Checkpoint restaurado: ' + state.checkpointName + '.');
  resumeFrames();
}

let damageTimer = 0;
function applyDamage(amount, reason) {
  state.hp = Math.max(0, state.hp - amount);
  state.hitsTakenTotal++;
  sfx.hit();

  ui.damagePopup.textContent = `-${amount} VIDA`;
  ui.damage.classList.add('is-active');
  ui.stage.classList.remove('is-hit');
  void ui.stage.offsetWidth;
  ui.stage.classList.add('is-hit');
  clearTimeout(damageTimer);
  damageTimer = setTimeout(() => {
    ui.damage.classList.remove('is-active');
    ui.stage.classList.remove('is-hit');
  }, 520);

  renderTopbar();

  if (state.hp <= 0) {
    state.mode = 'DEAD';
    state.dangerLeft = 0;
    ui.danger.hidden = true;
    ui.deathReason.textContent = reason + ' Recomece exatamente do último checkpoint.';
    ui.death.hidden = false;
    setFreezeGray(true);
    clearBlinkingButtons();
    ui.restartCp.focus({ preventScroll: true });
    say('Lucas morreu! Recomece do último checkpoint.');
    return true;
  }

  if (state.dangerTotal > 0) state.dangerLeft = state.dangerTotal;
  say(`${reason} (-${amount} Vida) · Siga o botão piscando!`);
  return false;
}

// ---------- Step & Phase Flow ----------
function currentPhase() {
  return PHASES[state.phaseIndex];
}

function currentStep() {
  return currentPhase()?.steps[state.stepIndex] || null;
}

function enterPhase(index) {
  clearFieldSkills();
  state.phaseIndex = index;
  const phase = PHASES[index];
  ui.chapter.textContent = phase.chapterLabel;
  ui.zone.textContent = phase.zoneTitle;
  loadWorld(phase.startWorld);
  pivot.position.set(phase.startPos.x, 0, phase.startPos.z);
  yaw = phase.startPos.yaw;
  pivot.rotation.y = yaw;
  state.stepIndex = 0;
  state.choreo = null;
  saveCheckpoint(phase.startCheckpoint);
  cameraAim.set(0, 2.3, pivot.position.z - 2);
  enterStep(0);
}

function enterStep(idx) {
  clearFieldSkills();
  pivot.rotation.z = 0;
  const phase = currentPhase();
  if (!phase || idx >= phase.steps.length) {
    openXpScreen(phase);
    return;
  }
  state.stepIndex = idx;
  state.choreo = null;
  const step = phase.steps[idx];
  bedroomControls.hidden = !step.bedroom;
  if (!['ep2_open_chest','ep2_walk_wolf'].includes(step.id)) hideWeaponNotice();

  if (step.world && step.world !== state.currentWorld) {
    loadWorld(step.world);
    if (step.startPos) {
      pivot.position.set(step.startPos.x, 0, step.startPos.z);
      yaw = step.startPos.yaw;
      pivot.rotation.y = yaw;
    }
  }

  if (step.checkpointAfter && step.type === 'walk') {
    saveCheckpoint(step.checkpointAfter);
  }

  ui.chapter.textContent = phase.chapterLabel;
  ui.zone.textContent = phase.zoneTitle;
  ui.shot.textContent = step.shot || 'Plano Sequência';
  ui.objective.textContent = step.objective || '';
  renderPosPills(step.pos || []);

  setCutMedia(step.cut);
  ui.cutTag.textContent = step.cutTag || 'Corte · Brasa';
  ui.cutTitle.textContent = step.cutTitle || '';
  ui.cutCopy.textContent = step.cutCopy || '';

  if (step.type === 'walk') {
    state.mode = 'WALK';
    state.dangerLeft = 0;
    state.dangerTotal = 0;
    ui.danger.hidden = true;
    ui.skipCut.hidden = true;
    setFreezeGray(false);
    ui.cut.classList.remove('is-acting', 'is-danger-beat');
    renderActionDeck(null);
    if (world?.ring) {
      world.ring.visible = Boolean(step.targetPos);
      if (step.targetPos) world.ring.position.set(step.targetPos.x, 0.06, step.targetPos.z);
    }
    say(step.objective);
  } else {
    state.mode = 'SEQUENCE';
    pressedMoves.clear();
    if (world?.ring) world.ring.visible = false;
    state.dangerTotal = step.automatic ? 0 : step.dangerTime || 0;
    state.dangerLeft = state.dangerTotal;
    ui.danger.hidden = !(state.dangerTotal > 0);
    ui.dangerFill.style.transform = 'scaleX(1)';
    ui.skipCut.hidden = step.cmd !== 'story';
    setFreezeGray(false);
    renderActionDeck(step.cmd === 'story' || step.automatic ? null : step.cmd);
    sfx.cue();
    say(step.automatic || step.cmd === 'story' ? step.objective : step.cutTitle + ' — siga o comando piscando!');
  }

  renderTopbar();
}

function finishStepAndAdvance() {
  const step = currentStep();
  state.choreo = null;
  updateWireBeam(null, null, false);
  ui.cut.classList.remove('is-acting');
  if (!step) return;
  if (step.cmd === 'jump') state.didJump = true;
  if (step.type === 'sequence' && step.checkpointAfter) {
    state.stepIndex += 1;
    saveCheckpoint(step.checkpointAfter);
    enterStep(state.stepIndex);
    return;
  }
  enterStep(state.stepIndex + 1);
}

function startChoreography(step) {
  const ch = step.choreography;
  if (!ch) {
    finishStepAndAdvance();
    return;
  }

  state.mode = 'PLAY_ACTION';
  setFreezeGray(false);
  ui.cut.classList.add('is-acting');
  ui.cut.classList.remove('is-danger-beat');
  renderActionDeck();

  if (ch.successCut) {
    setCutMedia(ch.successCut, true);
  }

  const ctx = buildContextHelpers();
  if (typeof ch.onStart === 'function') ch.onStart(ctx);

  state.choreo = {
    step,
    ch,
    startPosition: pivot.position.clone(),
    elapsed: 0,
    duration: ch.duration || 1.2,
    midFired: false,
    endFired: false,
    throwFired: false,
    daggerImpactFired: false,
  };
}

function canUseFieldSkill(cmd) {
  const armed = state.equipment === 'rusty' || state.equipment === 'twins';
  return cmd==='jump' || cmd==='attack' && armed ||
    cmd==='mark' && armed && state.abilities.some(ability=>ability.startsWith('Marca de Brasa')) ||
    cmd==='wire' && state.abilities.includes('Fio de Brasa');
}

function clearFieldSkills() {
  if (!fieldAction && !fieldMark) return;
  pivot.position.y=0;
  world.thrownDagger.visible=false;
  updateWireBeam(null,null,false);
  fieldAction=null;
  fieldMark=0;
}

function startFieldSkill(cmd) {
  if (fieldAction) return;
  const origin=pivot.position.clone();
  const range=cmd==='wire'?4.8:3.8;
  const target=origin.clone();
  target.x=T.MathUtils.clamp(origin.x+Math.sin(yaw)*range,-4.3,4.3);
  target.z=T.MathUtils.clamp(origin.z+Math.cos(yaw)*range,-19.5,5.4);

  if (cmd==='mark' && fieldMark>0) {
    spawnBurst(origin,0xff9a44);
    pivot.position.copy(world.thrownDagger.position);
    pivot.position.y=0;
    spawnBurst(pivot.position,0xffa948);
    clearFieldSkills();
    updateCamera(0);
    sfx.mark();
    say('Marca de Brasa: Lucas reapareceu junto à adaga.');
    renderActionDeck();
    return;
  }

  fieldAction={cmd,origin,target,elapsed:0};
  renderActionDeck();
  if (cmd==='mark') {
    world.thrownDagger.visible=true;
    world.thrownDagger.rotation.set(0,0,Math.PI*.32);
    say('Adaga arremessada. Ative a Marca de Brasa para voltar até ela.');
  }
  if (cmd==='jump') sfx.jump();
  if (cmd==='attack') sfx.slash();
  if (cmd==='wire') sfx.mark();
}

function advanceFieldSkill(dt) {
  if (fieldMark>0) {
    fieldMark=Math.max(0,fieldMark-dt);
    if (!fieldMark) {
      world.thrownDagger.visible=false;
      renderActionDeck();
      say('A Marca de Brasa expirou.');
    }
  }
  const action = fieldAction;
  if (!action) return null;
  const {cmd,origin,target}=action;
  action.elapsed+=dt;
  const t=Math.min(1,action.elapsed/fieldDuration[cmd]);
  if (cmd==='jump') pivot.position.y=Math.sin(Math.PI*t)*1.35;
  if (cmd==='mark') {
    world.thrownDagger.position.lerpVectors(origin,target,t);
    world.thrownDagger.position.y=(1-t)*1.6+Math.sin(Math.PI*t)*.65+.16;
    world.thrownDagger.rotation.x=t*10;
  }
  if (cmd==='wire') {
    pivot.position.lerpVectors(origin,target,T.MathUtils.smoothstep(t,0,1));
    pivot.position.y=Math.sin(Math.PI*t)*.62;
    const hand=pivot.position.clone().add(new T.Vector3(0,1.6,0));
    const anchor=target.clone().add(new T.Vector3(0,3.6,0));
    updateWireBeam(hand,anchor,t<1);
  }
  if (t===1) {
    if (cmd==='mark') fieldMark=3;
    if (cmd==='jump') state.didJump=true;
    if (cmd==='jump' || cmd==='wire') pivot.position.y=0;
    fieldAction=null;
    renderActionDeck();
  }
  return {jump:'pular',attack:'golpe',mark:'arremesso',wire:'arremesso'}[cmd];
}

function triggerCommand(cmd) {
  if (paused || !state.running || bedroomDialog.open) return;
  if (!ui.invOverlay.hidden) return;
  if (state.mode === 'PLAY_ACTION' || state.mode === 'DEAD' || state.mode === 'XP' || state.mode === 'FINISH') return;

  const step = currentStep();
  if (!step) return;

  if (state.mode === 'WALK') {
    if (step.bedroom) {
      if (cmd !== 'interact' && cmd !== 'story') return;
      let nearest = null;
      let distance = 2.45;
      for (const point of world.bedroom.points) {
        const d = Math.hypot(pivot.position.x - point.mesh.position.x, pivot.position.z - point.mesh.position.z);
        if (d < distance) {
          distance = d;
          nearest = point.id;
        }
      }
      if (nearest) inspectBedroom(nearest);
      else say('Aproxime Lucas de um objeto ou use os botões do quarto.');
      return;
    }
    if (cmd === 'interact' || cmd === 'story') {
      if (nearWalkTarget(step)) {
        sfx.ok();
        enterStep(state.stepIndex + 1);
        const next = currentStep();
        if (next?.id === 'ep2_open_chest') startChoreography(next);
      } else {
        say('Aproxime Lucas do círculo luminoso no caminho.');
      }
    } else if (canUseFieldSkill(cmd)) {
      startFieldSkill(cmd);
    }
    return;
  }

  if (state.mode !== 'SEQUENCE') return;

  if (cmd === step.cmd) {
    state.dangerLeft = 0;
    ui.danger.hidden = true;
    sfx.ok();
    startChoreography(step);
  } else {
    if (step.cmd === 'story' && cmd !== 'story') {
      say('Pressione Avançar [Enter] para continuar a cena.');
      return;
    }
    if (state.dangerTotal > 0) applyDamage(step.damage || 30, 'Comando errado na sequência!');
  }
}

// ---------- Choreography Update Engine (per-frame fluid animation & camera) ----------
function stepChoreography(dt) {
  const c = state.choreo;
  if (!c) return null;
  c.elapsed += dt;
  const t = Math.min(1, c.elapsed / c.duration);
  const { ch } = c;
  const ctx = buildContextHelpers();

  if (!c.midFired && t >= 0.45) {
    c.midFired = true;
    if (typeof ch.onMid === 'function') ch.onMid(ctx);
  }

  if (ch.kind === 'capsula') {
    // Igual ao EP 1: anda até o painel, aperta o botão, a tampa abre, ele vira para a frente,
    // senta na beirada, gira as pernas para dentro, deita, o capacete desce e a tampa fecha.
    const pod = world.bedroom.capsule.position;
    const L = world.bedroom.lie;
    const s = c.elapsed;
    const ss = (a, b) => T.MathUtils.smoothstep(s, a, b);
    const btn = { x: pod.x + L.buttonDX, z: pod.z + L.buttonDZ };
    const front = { x: pod.x + L.hipDX, z: pod.z + L.frontDZ };
    const opening = ss(2.25, 5.2), closing = ss(7.6, 10.0);
    world.bedroom.poseCapsule(opening - closing, elapsed, s < 7.6);
    civilianLucas?.setCapsulePhase?.(ss(4.5, 5.4) + ss(5.4, 6.5) + ss(6.5, 7.5));
    pivot.rotation.z = 0;
    if (s < 1.5) {
      const k = ss(0, 1.5);
      pivot.position.set(T.MathUtils.lerp(c.startPosition.x, btn.x, k), 0, T.MathUtils.lerp(c.startPosition.z, btn.z, k));
      if (Math.hypot(btn.x - pivot.position.x, btn.z - pivot.position.z) > .05) yaw = Math.atan2(btn.x - pivot.position.x, btn.z - pivot.position.z);
      return 'andando';
    }
    if (s < 2.6) {
      pivot.position.set(btn.x, 0, btn.z);
      yaw = Math.PI;
      return 'apertar';
    }
    if (s < 3.7) {
      const k = ss(2.6, 3.7);
      pivot.position.set(T.MathUtils.lerp(btn.x, front.x, k), 0, T.MathUtils.lerp(btn.z, front.z, k));
      yaw = Math.atan2(front.x - btn.x, front.z - btn.z);
      return 'andando';
    }
    if (s < 4.5) {
      pivot.position.set(front.x, 0, front.z);
      yaw = 0;
      return 'parado';
    }
    // sentar na beirada (hip vai para trás e para cima), girar para dentro e deitar
    const sit = ss(4.5, 5.4), swing = ss(5.4, 6.5), down = ss(6.5, 7.5);
    const edgeZ = pod.z + L.edgeDZ;
    let z = T.MathUtils.lerp(front.z, edgeZ, sit);
    z = T.MathUtils.lerp(z, pod.z, swing);
    let y = T.MathUtils.lerp(0, L.edgeY, sit) + .12 * Math.sin(Math.PI * sit);
    y = T.MathUtils.lerp(y, L.seatY, swing);
    y = T.MathUtils.lerp(y, L.lieY, down);
    pivot.position.set(pod.x + L.hipDX, y, z);
    yaw = -Math.PI / 2 * swing;
    pivot.rotation.y = yaw;
    if (s > 10.05 && !c.throwFired) {
      c.throwFired = true;
      spawnBurst({ x: pod.x, y: L.aimY, z: pod.z }, 0xff9a64);
    }
    return 'capsula';
  }
  if (ch.kind === 'chestReveal') {
    const walkIn = T.MathUtils.smoothstep(t,0,.25);
    const walkOut = T.MathUtils.smoothstep(t,.84,1);
    pivot.position.lerpVectors(c.startPosition,FOREST_CHEST_APPROACH,walkIn);
    pivot.position.x += walkOut * 1.22;
    pivot.position.z -= walkOut * .68;
    yaw = t < .84 ? Math.atan2(FOREST_CHEST.x-pivot.position.x,FOREST_CHEST.z-pivot.position.z) : Math.PI * .68;
    world.props.chestLid.rotation.x = -1.68 * T.MathUtils.smoothstep(t,.20,.52);
    const dagger = world.props.chestReveal;
    dagger.visible = t>.32 && t<.87;
    dagger.position.y = .68 + 1.02*T.MathUtils.smoothstep(t,.32,.63);
    dagger.rotation.y = .3 + t*1.17;
    world.props.chestLight.intensity = 12 * T.MathUtils.smoothstep(t,.28,.56) * (1-walkOut);
    if (!c.throwFired && t >= .52) {
      c.throwFired = true;
      spawnBurst(dagger.position,0xffcf6b);
      showWeaponNotice();
    }
    if (t < .25 || t > .86) return 'andando';
    return t > .69 ? 'sacar' : 'olhar';
  }
  if (ch.kind === 'wolfFire') {
    const wolf = world.props.wolf;
    wolf.visible = true;
    wolf.position.z = T.MathUtils.lerp(-21,-17.2,T.MathUtils.smoothstep(t,0,.3));
    const fire = world.props.wolfFire;
    fire.visible = t>.32 && t<.9;
    fire.position.set(0,1.6,T.MathUtils.lerp(-15.4,-9.4,T.MathUtils.smoothstep(t,.32,.9)));
    const dodge = T.MathUtils.smoothstep(t,.45,.84);
    pivot.position.x = T.MathUtils.lerp(c.startPosition.x,-1.8,dodge);
    pivot.position.z = T.MathUtils.lerp(c.startPosition.z,-13.8,dodge);
    yaw = Math.atan2(wolf.position.x-pivot.position.x,wolf.position.z-pivot.position.z);
    return t>.45?'ninja':'olhar';
  }
  if (ch.kind === 'villageGate') {
    const hinges = world.props.gate.children.filter(part=>part.isGroup);
    hinges.forEach((hinge,index)=>{hinge.rotation.y=(index?1:-1)*T.MathUtils.smoothstep(t,.06,.56)*1.62;});
    pivot.position.z = T.MathUtils.lerp(3.6,-3.7,T.MathUtils.smoothstep(t,.41,1));
    return t>.41?'andando':'olhar';
  }

  if (ch.kind === 'branchThrow') {
    yaw = Math.atan2(FOREST_BRANCH.x-pivot.position.x,FOREST_BRANCH.z-pivot.position.z);
    if (c.elapsed >= .82) {
      if (!c.throwFired) {
        c.throwFired = true;
        setEquipment('embedded');
        sfx.slash();
      }
      const flight = Math.min(1,(c.elapsed-.82)/.44);
      const dagger = world.thrownDagger;
      dagger.visible = true;
      dagger.position.copy(c.startPosition).add(new T.Vector3(.26,1.9,0)).lerp(FOREST_BRANCH,flight);
      dagger.position.y += Math.sin(flight*Math.PI)*.34;
      dagger.rotation.set(flight<1 ? flight*12 : Math.PI*.74,.2,.4);
      if (flight===1 && !c.daggerImpactFired) {
        c.daggerImpactFired = true;
        spawnBurst(FOREST_BRANCH,0xff9a44);
      }
    }
    return 'arremesso';
  }

  if (ch.kind === 'branchTeleport') return t < .45 ? 'olhar' : 'sacar';

  if (ch.kind === 'branchStrike') {
    const travel = T.MathUtils.smoothstep(t,.02,.87);
    pivot.position.lerpVectors(c.startPosition,FOREST_LANDING,travel);
    pivot.position.y += Math.sin(travel*Math.PI)*2;
    yaw = Math.atan2(-pivot.position.x,-17.2-pivot.position.z);
    if (t >= .63 && !c.throwFired) {
      c.throwFired=true;
      sfx.slash();
      spawnBurst({x:0,y:1.65,z:-17.2},0xffa14a);
    }
    return t<.47 ? 'pular' : 'golpe';
  }

  // Special choreography: Ep 4 Throw & Mark behind Corvo
  if (ch.kind === 'corvoThrowMark') {
    if (c.elapsed < 1.25) {
      yaw = Math.atan2(0 - pivot.position.x, -9.8 - pivot.position.z);
      if (world?.thrownDagger && c.elapsed >= 0.8) {
        const flight = Math.min(1, (c.elapsed - 0.8) / 0.42);
        world.thrownDagger.visible = true;
        world.thrownDagger.position.lerpVectors(
          new T.Vector3(pivot.position.x, 1.8, pivot.position.z),
          new T.Vector3(0, 1.8, -9.8),
          flight
        );
        world.thrownDagger.rotation.x = flight * 12;
      }
      return 'arremesso';
    } else {
      if (world?.thrownDagger) world.thrownDagger.visible = false;
      return 'sacar';
    }
  }

  // Generic smooth linear move + jump arc
  if (ch.moveLucas) {
    const [fx, fy, fz] = ch.moveLucas.from;
    const [tx, ty, tz] = ch.moveLucas.to;
    pivot.position.x = fx + (tx - fx) * t;
    pivot.position.z = fz + (tz - fz) * t;
    const baseY = fy + (ty - fy) * t;
    const arc = ch.jumpHeight ? ch.jumpHeight * Math.sin(Math.PI * t) : 0;
    pivot.position.y = baseY + arc;
    if (typeof ch.moveLucas.yaw === 'number') yaw = ch.moveLucas.yaw;
  }

  if (ch.wolfLunge && world?.props.wolf) {
    world.props.wolf.position.z = ch.wolfLunge.fromZ + (ch.wolfLunge.toZ - ch.wolfLunge.fromZ) * t;
  }

  if (ch.wireTarget) {
    const hand = new T.Vector3(pivot.position.x, pivot.position.y + 1.5, pivot.position.z);
    const anchor = new T.Vector3(...ch.wireTarget);
    updateWireBeam(hand, anchor, t > 0.1 && t < 0.92);
  }

  if (t >= 1 && !c.endFired) {
    c.endFired = true;
    if (typeof ch.onEnd === 'function') ch.onEnd(ctx);
    finishStepAndAdvance();
  }

  return ch.pose || 'parado';
}

// ---------- XP Screen & End Screen ----------
function openXpScreen(phase) {
  state.mode = 'XP';
  pressedMoves.clear();
  setFreezeGray(false);
  clearBlinkingButtons();
  ui.danger.hidden = true;
  ui.cut.hidden = true;
  ui.controls.hidden = true;

  const sum = phase.xpSummary;
  state.playerLevel = sum.newLevel;
  state.maxHp += sum.hpGain;
  state.hp = state.maxHp;
  state.maxEn += sum.enGain;
  state.en = state.maxEn;
  state.wolfSoldInXp = false;
  renderTopbar();

  ui.xpKicker.textContent = sum.kicker;
  ui.xpTitle.textContent = sum.title;
  ui.xpBanner.textContent = sum.isFinal ? "ÚLTIMO NÍVEL CONFIRMADO · 3" : `NÍVEL ${sum.newLevel - 1} → NÍVEL ${sum.newLevel}`;
  ui.xpGrid.innerHTML = `
    <div class="adv-xp-stat"><span>XP da Fase</span><strong class="tabular">${sum.isFinal ? "Sem XP exibido" : "Subiu de nível"}</strong></div>
    <div class="adv-xp-stat"><span>Vida Máxima</span><strong class="tabular">${state.maxHp} (+${sum.hpGain})</strong></div>
    <div class="adv-xp-stat"><span>Energia Máxima</span><strong class="tabular">${state.maxEn} (+${sum.enGain})</strong></div>
    <div class="adv-xp-stat"><span>Itens no Inventário</span><strong class="tabular">${state.inventory.length} / ${MAX_SLOTS}</strong></div>
  `;
  ui.xpLoot.textContent = sum.lootText;

  if (sum.hasWolfSellChoice && state.inventory.some((i) => i.id === 'presa_cinzas')) {
    ui.xpChoice.hidden = false;
    ui.xpChoice.innerHTML = `
      <p>Mercador da Vila: vender <b>1x Presa de Cinzas</b> por <b>R$ 3,00</b> (mantém 1 para a forja)?</p>
      <button type="button" class="soft adv-small-btn" id="adv-sell-fang">Vender por R$ 3,00</button>
    `;
    $('adv-sell-fang').addEventListener('click', (e) => {
      if (state.wolfSoldInXp) return;
      state.wolfSoldInXp = true;
      consumeItem('presa_cinzas', 1);
      state.money += 3;
      renderTopbar();
      renderLootStrip();
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = 'Vendido (+R$ 3,00)';
      sfx.loot();
    });
  } else {
    ui.xpChoice.hidden = true;
    ui.xpChoice.innerHTML = '';
  }

  ui.xpNext.textContent = sum.isFinal ? 'Concluir Episódios 2–4' : 'Avançar para a próxima fase';
  ui.xpOverlay.hidden = false;
  sfx.xp();
  ui.xpNext.focus({ preventScroll: true });
}

function proceedFromXp() {
  ui.xpOverlay.hidden = true;
  if (state.phaseIndex + 1 < PHASES.length) {
    ui.controls.hidden = false;
    enterPhase(state.phaseIndex + 1);
    ui.canvas.focus({ preventScroll: true });
  } else {
    state.mode = 'FINISH';
    state.running = false;
    releaseOutside();
    pauseButton.hidden=true;
    const itemCount = state.inventory.reduce((acc, i) => acc + i.qty, 0);
    ui.finishSummary.textContent = `Nível ${state.playerLevel} alcançado com ${itemCount} item(ns), R$ ${state.money
      .toFixed(2)
      .replace('.', ',')} e ${state.hitsTakenTotal} erro(s) na sequência.`;
    ui.finish.hidden = false;
    ui.replay.focus({ preventScroll: true });
    say('Campanha dos Episódios 2 a 4 concluída!');
  }
}

// ---------- Renderer Loop & Dynamic Camera ----------
function sizeRenderer() {
  if (!renderer) return;
  const { clientWidth: w, clientHeight: h } = ui.stage;
  if (!w || !h) return;
  const ratio = isSoftwareGl ? 1 : Math.min(devicePixelRatio || 1, 1.4, 1000 / w, 860 / h);
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 600 ? 55 : 42;
  camera.updateProjectionMatrix();
}

const cameraDestination = new T.Vector3();
const forestFocus = new T.Vector3();

function frameForest(aim, position, portrait) {
  const step = currentStep();
  const action = state.choreo?.ch.kind;
  let spacing = portrait ? 9.8 : 7.7;
  let elevation = portrait ? 3.4 : 2.4;
  let side = portrait ? .26 : .67;
  aim.set(pivot.position.x,pivot.position.y+2.13,pivot.position.z-.32);

  if (step?.id === 'ep2_open_chest') {
    forestFocus.set(FOREST_CHEST.x,1.43,FOREST_CHEST.z + .26);
    aim.lerp(forestFocus,action==='chestReveal' ? .78 : .49);
    spacing = portrait ? 7.1 : 5.55;
    elevation = 1.7;
  } else if (action==='branchThrow' || action==='branchTeleport') {
    forestFocus.copy(FOREST_BRANCH);
    forestFocus.y += .3;
    aim.lerp(forestFocus,.44);
    spacing += .73;
  } else if (action==='wolfFire' || action==='branchStrike' || world.props.wolf.visible && step?.type==='sequence') {
    forestFocus.copy(world.props.wolf.position);
    forestFocus.y += 1.55;
    aim.lerp(forestFocus,.37);
    spacing += .65;
    elevation += .5;
  }

  if (action==='branchStrike') side=portrait?.26:.82;
  if (pivot.position.y>1.3 && (action==='branchTeleport' || action==='branchStrike' || step?.id==='ep2_wolf_finish')) {
    const altitude=T.MathUtils.smoothstep(pivot.position.y,1.3,FOREST_BRANCH.y);
    aim.y = T.MathUtils.lerp(aim.y,pivot.position.y+1.25,altitude);
    spacing += 3.3*altitude;
    elevation = T.MathUtils.lerp(elevation,2.45,altitude);
  }
  position.set(aim.x+spacing*side,aim.y+elevation,aim.z+spacing*Math.sqrt(1-side*side));
}

function updateCamera(dt) {
  const c = state.choreo;
  const portrait = camera.aspect < 1;
  const desiredAim = look.set(pivot.position.x, pivot.position.y + 2.05, pivot.position.z - (portrait ? .65 : 2.1));
  const desiredPos = cameraDestination;

  if (world?.bedroom) {
    const pod = world.bedroom.capsule.position;
    const { lie, camera: view } = world.bedroom;
    if (c?.ch.kind === 'capsula') {
      // plano aberto na chegada, fecha no rosto quando ele deita e o capacete desce, abre de novo quando a tampa fecha
      const e = c.elapsed, near = T.MathUtils.smoothstep(e, 5.6, 7.2) * (1 - T.MathUtils.smoothstep(e, 9.0, 10.3));
      desiredAim.set(pod.x + near * lie.closeAimDX, T.MathUtils.lerp(lie.aimY, lie.closeAimY, near), pod.z + .18);
      desiredPos.set(pod.x + T.MathUtils.lerp(lie.camX, lie.closeCamX, near), T.MathUtils.lerp(lie.camY, lie.closeCamY, near),
        pod.z + T.MathUtils.lerp(portrait ? lie.camZPortrait : lie.camZ, portrait ? lie.closeCamZPortrait : lie.closeCamZ, near));
    } else {
      desiredAim.set(pivot.position.x * (portrait ? .72 : .34),view.aimY,Math.min(.1,pivot.position.z - 1.55));
      desiredPos.set(desiredAim.x + .11,portrait ? view.heightPortrait : view.height,desiredAim.z + (portrait ? view.distPortrait : view.dist));
    }
  } else if (state.currentWorld==='floresta') {
    frameForest(desiredAim,desiredPos,portrait);
  } else if (c && c.ch.camOffset) {
    const [ox, oy, oz] = c.ch.camOffset;
    if (c.ch.lookOffset) {
      desiredAim.set(
        pivot.position.x + c.ch.lookOffset[0],
        pivot.position.y + c.ch.lookOffset[1],
        pivot.position.z + c.ch.lookOffset[2]
      );
    }
    const portraitReach = portrait ? c.ch.portraitReach ?? 0 : 0;
    desiredPos.set(desiredAim.x + ox, desiredAim.y + oy, desiredAim.z + oz + portraitReach);
  } else {
    let ox = 1.0,
      oy = 6.2,
      oz = 10.6;
    if (state.cameraMode === 'frente') {
      ox = 0.2;
      oy = 2.2;
      oz = 6.8;
    } else if (state.cameraMode === 'lado') {
      ox = 10.6;
      oy = 2.4;
      oz = 1.2;
    } else if (state.cameraMode === 'diagonal') {
      ox = 7.8;
      oy = 4.6;
      oz = 8.2;
    }
    desiredPos.set(desiredAim.x + ox, desiredAim.y + oy, desiredAim.z + oz);
  }

  const smooth = dt ? Math.min(1, dt * 6.5) : 1;
  cameraAim.lerp(desiredAim, smooth);
  cameraPosSmooth.lerp(desiredPos, smooth);
  camera.position.copy(cameraPosSmooth);
  camera.lookAt(cameraAim);
}

const sightLine=new T.Raycaster();
const sightTarget=new T.Vector3();
const sightDirection=new T.Vector3();
const silhouette=[[-.36,.45],[.36,.45],[0,1.5],[-.41,2.6],[.41,2.6],[0,3.5]];
function clearCameraPath() {
  if (state.currentWorld!=='floresta') return;
  const trees=world.occluders;
  for (const tree of trees) tree.visible=true;
  for (const [x,height] of silhouette) {
    sightTarget.copy(pivot.position);
    sightTarget.x+=x;
    sightTarget.y+=height;
    sightDirection.subVectors(sightTarget,camera.position);
    sightLine.far=sightDirection.length()+.18;
    sightLine.set(camera.position,sightDirection.normalize());
    for (const hit of sightLine.intersectObjects(trees,false)) hit.object.visible=false;
  }
}
const corvoActions = {
  ep4_corvo_dedos: 'catch',
  ep4_corvo_dodge: 'strike',
  ep4_corvo_mark: 'dodge',
  ep4_corvo_strike: 'vanish',
};

function updateCast(dt) {
  const step = currentStep()?.id;
  const acting = state.mode === 'PLAY_ACTION';
  const { cast, props } = world;
  const idleTime = reducedMotion.matches ? 0 : dt;

  cast.guests?.update(idleTime);
  if (cast.smith) {
    let action = 'idle';
    if (acting && step === 'ep3_talk_smith') action = 'talk';
    if (acting && step === 'ep3_forge_twins') action = 'forge';
    if (props.anvil) props.anvil.visible = action !== 'forge';
    cast.smith.update(action === 'idle' ? idleTime : dt, action, camera);
  }
  if (cast.guardian) {
    const action = props.brasaCore.visible ? 'sleep' :
      step === 'ep3_grab_ember' ? 'wake' : acting ? 'attack' : 'idle';
    cast.guardian.update(action === 'sleep' || action === 'idle' ? idleTime : dt, action, camera);
  }
  if (cast.corvo && props.corvo.visible) {
    const action = acting ? corvoActions[step] || 'idle' : 'idle';
    cast.corvo.update(action === 'idle' ? idleTime : dt, action);
  }
  if (cast.hunters && props.hunters.visible) cast.hunters.update(dt, 'approach');
}

function tick(rawDt) {
  const dt = state.slowMo ? rawDt * 0.32 : rawDt;
  elapsed += dt;

  // Animate crystals/orbs/ring & particle bursts
  if (world) {
    if (!reducedMotion.matches) {
      if (world.ring.visible) {
        const pulse = 0.92 + Math.sin(elapsed * 4.5) * 0.1;
        world.ring.scale.set(pulse, pulse, 1);
      }
      for (const mesh of world.animated) {
        mesh.rotation.y = elapsed * 1.6;
        mesh.position.y += Math.sin(elapsed * 3.2) * 0.004;
      }
    }
    for (const b of world.bursts) {
      if (b.life > 0) {
        b.life -= dt;
        b.mesh.position.addScaledVector(b.vel, dt);
        b.vel.y -= 9.5 * dt;
        if (b.life <= 0) b.mesh.visible = false;
      }
    }
  }

  if (paused || !ui.invOverlay.hidden || bedroomDialog.open) return;
  const nextStep=currentStep();
  if (state.mode === 'SEQUENCE' && (nextStep?.cmd === 'story' || nextStep?.automatic)) startChoreography(nextStep);

  // Danger Timer countdown
  if (state.mode === 'SEQUENCE' && state.dangerTotal > 0) {
    state.dangerLeft = Math.max(0, state.dangerLeft - rawDt);
    ui.dangerFill.style.transform = `scaleX(${state.dangerLeft / state.dangerTotal})`;
    if (state.dangerLeft <= 0) {
      const step = currentStep();
      const died = applyDamage(step?.damage || 35, 'Tempo esgotado na sequência!');
      if (died) return;
    }
  }

  // Check choreography completion before reading pose
  let pose = 'parado';
  let moving = false;

  if (state.mode === 'PLAY_ACTION' && state.choreo) {
    pose = stepChoreography(dt) || 'parado';
    if (state.choreo && state.choreo.elapsed >= state.choreo.duration) {
      if (!state.choreo.endFired && typeof state.choreo.ch.onEnd === 'function') {
        state.choreo.endFired = true;
        state.choreo.ch.onEnd(buildContextHelpers());
      }
      finishStepAndAdvance();
    }
  } else if (state.mode === 'WALK') {
    const dirs = new Set(pressedMoves.values());
    const horiz = Number(dirs.has('right')) - Number(dirs.has('left'));
    const vert = Number(dirs.has('down')) - Number(dirs.has('up'));
    const sideCam = state.cameraMode === 'lado';
    const dx = sideCam ? vert : horiz;
    const dz = sideCam ? -horiz : vert;
    if ((dx || dz) && (!fieldAction || fieldAction.cmd==='jump')) {
      const room = world.bedroom;
      const spd = ((room ? 4.4 : 5.8) * dt) / Math.hypot(dx, dz);
      const x = T.MathUtils.clamp(pivot.position.x + dx * spd, room ? room.bounds.minX : -4.3, room ? room.bounds.maxX : 4.3);
      const z = T.MathUtils.clamp(pivot.position.z + dz * spd, room ? room.bounds.minZ : -19.5, room ? room.bounds.maxZ : 5.4);
      if (!room?.blocks(x,pivot.position.z)) {
        moving ||= x !== pivot.position.x;
        pivot.position.x = x;
      }
      if (!room?.blocks(pivot.position.x,z)) {
        moving ||= z !== pivot.position.z;
        pivot.position.z = z;
      }
      yaw = Math.atan2(dx, dz);

    }
    const step = currentStep();
    const nearby = nearWalkTarget(step);
    if (nearby !== walkTargetInReach) renderActionDeck();
    const walkingPose=state.currentWorld==='mina' && currentStep()?.id==='ep3_walk_mine'?'furtivo':'andando';
    pose = advanceFieldSkill(dt) || (moving ? walkingPose : 'parado');
  }

  const turn = Math.atan2(Math.sin(yaw - pivot.rotation.y), Math.cos(yaw - pivot.rotation.y));
  pivot.rotation.y += turn * (dt ? Math.min(1, dt * 15) : 1);

  const visibleLucas = state.currentWorld === 'quarto' ? civilianLucas : lucas;
  visibleLucas.update(state.freezeGray ? 0 : dt, pose);
  updateCamera(rawDt);
  if (world) updateCast(dt);
  clearCameraPath();
  renderer.render(scene, camera);
}

function frame(stamp) {
  requestId = 0;
  if (!state.running || !state.visible || document.hidden) return;
  const rawDt = lastTime ? Math.min(0.08, (stamp - lastTime) / 1000) : 0;
  lastTime = stamp;
  tick(rawDt);
  if (state.running) requestId = requestAnimationFrame(frame);
}

function resumeFrames() {
  if (!state.running || !state.visible || document.hidden || requestId) return;
  lastTime = 0;
  requestId = requestAnimationFrame(frame);
}

// ---------- Lifecycle Start / Reset ----------
function startGame() {
  clearFieldSkills();
  if (!renderer) {
    try {
      renderer = new T.WebGLRenderer({ canvas: ui.canvas, antialias: true });
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rName = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
      isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(String(rName));
    } catch {
      say('WebGL indisponível neste navegador. Explore o Guia acima.');
      return;
    }
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(42, 1, 0.12, 120);
    // 3-point sunset anime lighting matching index_32f93846.html
    scene.add(new T.HemisphereLight(0xffe6d0, 0x5a4660, 1.35));
    const sun = new T.DirectionalLight(0xffd9aa, 1.45);
    sun.position.set(5, 11, 7);
    scene.add(sun);
    const rim = new T.DirectionalLight(0xa9b8ff, 0.72);
    rim.position.set(-4, 6, -8);
    scene.add(rim);

    pivot = new T.Group();
    pivot.scale.setScalar(0.63);
    scene.add(pivot);

    const shadow = new T.Mesh(
      new T.CircleGeometry(0.66, 24),
      new T.MeshBasicMaterial({ color: 0x1a1120, transparent: true, opacity: 0.36 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.026;
    pivot.add(shadow);

    lucas = createLucas(T, pivot);
    new ResizeObserver(sizeRenderer).observe(ui.stage);
  }

  state.hp = 100;
  state.maxHp = 100;
  state.en = 50;
  state.maxEn = 50;
  state.xp = 0;
  state.xpNeed = 100;
  state.playerLevel = 1;
  state.money = 0;
  state.inventory = [];
  state.selectedInvId = null;
  state.abilities = [];
  state.hitsTakenTotal = 0;
  state.didJump = false;
  state.equipment = 'none';
  state.choreo = null;
  setEquipment('none');

  ui.canvas.hidden = false;
  ui.invToggle.hidden = false;
  ui.topbar.hidden = false;
  ui.hud.hidden = false;
  ui.controls.hidden = false;
  ui.lootStrip.hidden = false;
  ui.start.hidden = true;
  ui.death.hidden = true;
  ui.xpOverlay.hidden = true;
  ui.invOverlay.hidden = true;
  ui.finish.hidden = true;

  state.running = true;
  setPaused(false);
  pauseButton.hidden=false;
  sizeRenderer();
  renderLootStrip();
  enterPhase(0);
  ui.canvas.focus({ preventScroll: true });
  resumeFrames();
}

// ---------- Event Listeners ----------
new IntersectionObserver(([entry]) => {
  state.visible = entry.isIntersecting;
  if (!state.visible) pressedMoves.clear();
  resumeFrames();
}).observe(ui.stage);

document.addEventListener('visibilitychange', () => {
  pressedMoves.clear();
  resumeFrames();
});

ui.play.addEventListener('click', startGame);
ui.replay.addEventListener('click', startGame);
ui.restartCp.addEventListener('click', restoreCheckpoint);
ui.cpBtn.addEventListener('click', restoreCheckpoint);
ui.xpNext.addEventListener('click', proceedFromXp);

ui.skipCut.addEventListener('click', () => {
  const step = currentStep();
  if (step?.cmd === 'story') triggerCommand('story');
});

ui.audioToggle.addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  ui.audioToggle.setAttribute('aria-pressed', String(audioEnabled));
  ui.audioToggle.textContent = audioEnabled ? 'Som: Ligado' : 'Som: Mudo';
});

ui.invToggle.addEventListener('click', () => {
  const willOpen = ui.invOverlay.hidden;
  ui.invOverlay.hidden = !willOpen;
  ui.invToggle.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) {
    renderInventoryModal();
    ui.invClose.focus({ preventScroll: true });
  } else {
    ui.canvas.focus({ preventScroll: true });
  }
});

ui.invClose.addEventListener('click', () => {
  ui.invOverlay.hidden = true;
  ui.invToggle.setAttribute('aria-expanded', 'false');
  ui.canvas.focus({ preventScroll: true });
});

for (const [cmd, btn] of Object.entries(CMD_BUTTONS)) {
  btn.addEventListener('click', () => triggerCommand(cmd));
}

for (const btn of document.querySelectorAll('[data-cam]')) {
  btn.addEventListener('click', () => {
    state.cameraMode = btn.dataset.cam;
    for (const b of document.querySelectorAll('[data-cam]')) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
    ui.canvas.focus({ preventScroll: true });
  });
}

ui.slowmoBtn.addEventListener('click', () => {
  state.slowMo = !state.slowMo;
  ui.slowmoBtn.setAttribute('aria-pressed', String(state.slowMo));
  say(state.slowMo ? 'Câmera lenta ativada (0.3x).' : 'Velocidade normal (1.0x).');
  ui.canvas.focus({ preventScroll: true });
});

let paused=false;
const pauseButton=$('adventure-pause');
const pausePanel=$('adventure-pause-panel');
const resumeButton=$('adventure-resume');
const standaloneGame=ui.stage.closest('[data-fullscreen-root]');
const lockedOutside=new Set();
function releaseOutside() {
  for (const node of lockedOutside) node.inert=false;
  lockedOutside.clear();
}
function setPaused(value) {
  paused=value;
  pressedMoves.clear();
  pausePanel.hidden=!value;
  bedroomControls.inert=value;
  pauseButton.setAttribute('aria-pressed',String(value));
  if (value) {
    releaseOutside();
    resumeButton.focus({preventScroll:true});
  } else {
    for (let node=ui.stage; !standaloneGame && node.parentElement && node!==document.body; node=node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling===node || sibling.inert || sibling.matches('script,style')) continue;
        sibling.inert=true;
        lockedOutside.add(sibling);
      }
    }
    ui.canvas.focus({preventScroll:true});
  }
}
pauseButton.addEventListener('click',()=>setPaused(!paused));
resumeButton.addEventListener('click',()=>setPaused(false));
window.addEventListener('wheel',event=>{
  if (state.running && !paused && ui.invOverlay.hidden) event.preventDefault();
},{passive:false});
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && state.running && !paused) setPaused(true);
});
window.addEventListener('keydown', (e) => {
  if (!state.running || bedroomDialog.open) return;
  if (e.code==='Escape' && ui.invOverlay.hidden) {
    e.preventDefault();
    if (!e.repeat) setPaused(!paused);
    return;
  }
  if (paused) return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space')) return;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
  if (document.querySelector('dialog[open]')) return;

  if (!ui.invOverlay.hidden) {
    if (e.code === 'Escape') {
      e.preventDefault();
      ui.invClose.click();
    }
    return;
  }

  if (state.mode === 'DEAD' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    restoreCheckpoint();
    return;
  }

  if (state.mode === 'XP' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    proceedFromXp();
    return;
  }

  const insideAdventure = ui.stage.contains(document.activeElement) || document.activeElement === document.body;
  if (!insideAdventure) return;

  if (state.mode === 'WALK' && MOVE_KEYS[e.code]) {
    e.preventDefault();
    pressedMoves.set(e.code, MOVE_KEYS[e.code]);
    return;
  }

  if (CMD_KEYS[e.code] && !e.repeat) {
    e.preventDefault();
    triggerCommand(CMD_KEYS[e.code]);
  }
});

window.addEventListener('keyup', (e) => {
  pressedMoves.delete(e.code);
});

window.addEventListener('blur', () => {
  pressedMoves.clear();
});

ui.stage.addEventListener('focusout', (e) => {
  if (!ui.stage.contains(e.relatedTarget)) pressedMoves.clear();
});

for (const btn of ui.controls.querySelectorAll('[data-move]')) {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    pressedMoves.set(e.pointerId, btn.dataset.move);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    btn.addEventListener(type, (e) => pressedMoves.delete(e.pointerId));
  }
}

const stick = $('adventure-joystick');
const knob = stick.firstElementChild;
let stickPointer = null;
function steer(event) {
  const bounds = stick.getBoundingClientRect();
  const x = (event.clientX-bounds.left-bounds.width/2)/(bounds.width/2);
  const y = (event.clientY-bounds.top-bounds.height/2)/(bounds.height/2);
  const scale = Math.max(1,Math.hypot(x,y));
  knob.style.transform = `translate(${x/scale*28}px,${y/scale*28}px)`;
  for (const [axis,value] of [['x',x],['y',y]]) {
    const key = 'stick-'+axis;
    if (Math.abs(value)<.22) pressedMoves.delete(key);
    else pressedMoves.set(key,axis==='x'?(value<0?'left':'right'):(value<0?'up':'down'));
  }
}
stick.addEventListener('pointerdown',event=>{
  if (stickPointer!==null) return;
  event.preventDefault();
  stickPointer=event.pointerId;
  stick.setPointerCapture(stickPointer);
  steer(event);
});
stick.addEventListener('pointermove',event=>{if (event.pointerId===stickPointer) steer(event);});
for (const type of ['pointerup','pointercancel','lostpointercapture']) stick.addEventListener(type,event=>{
  if (event.pointerId!==stickPointer) return;
  stickPointer=null;
  pressedMoves.delete('stick-x');
  pressedMoves.delete('stick-y');
  knob.style.transform='';
});
