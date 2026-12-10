import { createMannequin, OPTIONS, parse, stringify, normalizeOutfit, portrait } from './mannequin.src.js';

const DESC = [
  'A classe do Lucas na série: rápido, silencioso e com duas adagas.',
  'Espada e escudo para segurar a linha de frente.',
  'Cajado com cristal e poder à distância.',
  'Arco e capa da floresta para acertar de longe.',
  'Maça e luz dourada para proteger o grupo.'
];
const LABEL = { pele: 'Pele', cabelo: 'Cor do cabelo', penteado: 'Cabelo', classe: 'Classe', expressao: 'Expressão' };

const dialog = document.querySelector('#profile-dialog');
const box = document.querySelector('#avatar-maker');
const form = document.querySelector('#profile-form');
const input = form.elements.avatar;
let maker = null;
let config = parse(input.value);
let outfit = 'padrao';
let accountProfile = null;

function redraw() {
  maker?.set(input.value,outfit);
}

function controls() {
  const locked = Boolean(accountProfile?.account);
  const wrap = box.querySelector('.avatar-controls');
  wrap.innerHTML = '';
  for (const key of ['classe', 'penteado', 'pele', 'cabelo', 'expressao']) {
    const group = document.createElement('div');
    group.className = 'avatar-group';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', LABEL[key]);
    group.innerHTML = `<span class="avatar-label">${LABEL[key]}</span>`;
    const row = document.createElement('div');
    row.className = key === 'pele' || key === 'cabelo' ? 'avatar-swatches' : 'avatar-chips';
    OPTIONS[key].forEach((value, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(config[key] === i));
      if (row.className === 'avatar-swatches') { b.style.setProperty('--c', value); b.setAttribute('aria-label', `${LABEL[key]} ${i + 1}`); }
      else b.textContent = value;
      if (key === 'classe' && locked && config.classe !== i) b.disabled = true;
      b.addEventListener('click', () => update({ [key]: i }));
      row.appendChild(b);
    });
    group.appendChild(row);
    if (key === 'classe' && locked) {
      const n = document.createElement('p'); n.className = 'class-lock';
      const rewards = accountProfile.rewards;
      const reason = rewards?.classSpent ? 'A troca única já foi usada.'
        : rewards?.completed || rewards?.supporter ? 'O baú no diário permite escolher outra classe uma vez.'
        : 'Conclua o guia para liberar uma troca no baú do diário.';
      n.innerHTML = '<span aria-hidden="true">🔒</span><span><b>Classe definida pela cápsula</b></span>';
      n.lastElementChild.append(reason);
      group.appendChild(n);
    }
    wrap.appendChild(group);
  }
  box.querySelector('#avatar-class-desc').textContent = `${OPTIONS.classe[config.classe]}: ${DESC[config.classe]}`;
}

function update(change) {
  if (accountProfile?.account && 'classe' in change) return;
  config = { ...config, ...change };
  input.value = stringify(config);
  redraw();
  controls();
}

function sync(value) {
  config = parse(value);
  input.value = stringify(config);
  redraw();
  controls();
}

function start() {
  if (maker) return;
  try {
    maker = createMannequin(box.querySelector('#avatar-stage'));
    outfit = normalizeOutfit(form.elements.outfit?.value);
    redraw();
  } catch {
    box.querySelector('#avatar-stage').textContent = 'Seu navegador não mostrou o 3D, mas dá para escolher as opções.';
  }
}

window.addEventListener('brasa-avatar',e => sync(e.detail));
window.addEventListener('brasa-outfit',e => {
  outfit=normalizeOutfit(e.detail);
  redraw();
});
new MutationObserver(() => { if (dialog.open) start(); }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
form.addEventListener('reset', () => setTimeout(() => {
  outfit=normalizeOutfit(form.elements.outfit?.value);
  sync(input.value);
},0));
controls();
if (dialog.open) start();

// Depois da conta: rosto do personagem no topo e site com as cores da classe
const SLUG = ['assassino', 'guerreiro', 'mago', 'arqueiro', 'clerigo'];
const entry = document.querySelector('#profile-open');
function face(value,outfitValue) {
  const appearance=normalizeOutfit(outfitValue);
  const key='brasa-face-lucas-'+value+'-'+appearance;
  try { const c = localStorage.getItem(key); if (c) return c; } catch {}
  let url = '';
  try { url = portrait(value,appearance); } catch {}
  try { if (url) localStorage.setItem(key, url); } catch {}
  return url;
}
function applyProfile(p) {
  accountProfile=p;
  controls();
  const root = document.documentElement;
  const banner = document.querySelector('#player-banner');
  if (!p) {
    delete root.dataset.classe;
    entry.classList.remove('has-face');
    if (banner) banner.hidden = true;
    return;
  }
  const c = parse(p.avatar), cls = OPTIONS.classe[c.classe];
  root.dataset.classe = SLUG[c.classe];
  const url = face(stringify(c),p.outfit);
  entry.classList.add('has-face');
  entry.replaceChildren();
  if (url) { const img = new Image(); img.src = url; img.alt = ''; img.width = img.height = 34; entry.append(img); }
  const name = document.createElement('span'); name.textContent = p.name; entry.append(name);
  entry.setAttribute('aria-label', `Minha conta: ${p.name}, ${cls}`);
  if (banner) {
    banner.hidden = false;
    banner.querySelector('.pb-face').src = url || '';
    banner.querySelector('.pb-name').textContent = p.name;
    banner.querySelector('.pb-class').textContent = cls;
    banner.querySelector('.pb-desc').textContent = DESC[c.classe];
  }
}
window.addEventListener('brasa-profile', e => applyProfile(e.detail));
if (window.__brasaProfile !== undefined) applyProfile(window.__brasaProfile);
