import { criarCapsula } from './capsula-model.js';
import { criarMotor } from './capsula-motor.js';

// Quarto do Lucas, montado a partir das cenas do quarto nos EP 1 e EP 4.
// Escala: o Lucas de roupa de casa mede 4,46 de altura no jogo, então 1 m ≈ 2,7 unidades.
// Parede de trás (z = BACK): janela larga com cortinas vermelhas, lua e cidade; prateleira com livros e foguete.
// Lado esquerdo: cama azul encostada na parede, pôster do encapuzado, avental no gancho, varal de luzinhas, chinelos.
// Lado direito: criado-mudo com abajur amarelo. Centro: a cápsula sobre o tapete redondo vermelho.
const W = 8.2, BACK = -5.6, FRONT = 6, H = 8.6;
const CAPSULE_SCALE = 1.95;

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}

// Pôster do quarto: figura de capuz preta, olhos laranja e a adaga laranja (o emblema do Assassino).
function drawSketch() {
  return canvas(360, 480, (g, w, h) => {
    g.fillStyle = '#efe4d2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9b89c'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#17131a';
    g.beginPath();
    g.moveTo(70, 440); g.quadraticCurveTo(70, 300, 118, 250);
    g.quadraticCurveTo(100, 120, 180, 70); g.quadraticCurveTo(262, 120, 244, 250);
    g.quadraticCurveTo(292, 300, 292, 440); g.closePath(); g.fill();
    g.fillStyle = '#2a2430';
    g.beginPath(); g.ellipse(181, 196, 46, 58, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f08a2e';
    g.fillRect(156, 192, 16, 5); g.fillRect(190, 192, 16, 5);
    g.save(); g.translate(250, 300); g.rotate(-0.75);
    g.fillRect(-6, -78, 12, 96); g.fillStyle = '#b4552a'; g.fillRect(-16, 18, 32, 8); g.fillRect(-5, 26, 10, 26);
    g.restore();
  });
}

// Céu da janela: noite azul, estrelas, nuvens, lua cheia grande e a cidade com a antena embaixo.
function drawNight() {
  return canvas(512, 300, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1c2350'); sky.addColorStop(.7, '#3a3f78'); sky.addColorStop(1, '#5a4f86');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    g.fillStyle = '#e8ecff';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h * .65, z = r() * 1.6 + .4; g.fillRect(x, y, z, z); }
    g.fillStyle = '#4b5596';
    for (const [x, y, k] of [[90, 120, 1], [400, 60, .8], [300, 150, .7]]) {
      g.beginPath();
      g.ellipse(x, y, 60 * k, 16 * k, 0, 0, Math.PI * 2); g.ellipse(x - 30 * k, y - 10 * k, 26 * k, 18 * k, 0, 0, Math.PI * 2);
      g.ellipse(x + 22 * k, y - 14 * k, 30 * k, 22 * k, 0, 0, Math.PI * 2); g.fill();
    }
    const halo = g.createRadialGradient(360, 120, 30, 360, 120, 110);
    halo.addColorStop(0, '#fff3c466'); halo.addColorStop(1, '#fff3c400');
    g.fillStyle = halo; g.fillRect(240, 0, 240, 260);
    g.fillStyle = '#fbefb6'; g.beginPath(); g.arc(360, 120, 52, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8d690';
    for (const [x, y, rr] of [[342, 104, 9], [378, 134, 12], [366, 96, 5]]) { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#26224a';
    let x = 0;
    while (x < w) { const bw = 26 + r() * 46, bh = 18 + r() * 46; g.fillRect(x, h - bh, bw, bh); x += bw + 4; }
    g.fillRect(150, h - 92, 3, 50); g.fillRect(146, h - 70, 11, 3);
    g.fillStyle = '#f3c97a';
    for (let i = 0; i < 40; i++) g.fillRect(r() * w, h - 8 - r() * 40, 3, 4);
  });
}

// Tela do celular do EP 1: as duas formas de pagamento da Cápsula Brasa.
function drawPhone() {
  return canvas(300, 560, (g, w, h) => {
    g.fillStyle = '#16111c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d9cfe6'; g.font = '600 16px system-ui'; g.fillText('22:35', 22, 34);
    g.font = '700 26px system-ui'; g.fillStyle = '#ffffff'; g.fillText('Pagamento', 22, 86);
    g.font = '15px system-ui'; g.fillStyle = '#a89fb4'; g.fillText('Cápsula Brasa', 22, 110);
    const card = (y, t, v, d) => {
      g.strokeStyle = '#e8913f'; g.lineWidth = 2; g.fillStyle = '#241a24';
      g.beginPath(); g.roundRect(18, y, w - 36, 108, 12); g.fill(); g.stroke();
      g.fillStyle = '#e8d7c8'; g.font = '600 16px system-ui'; g.fillText(t, 34, y + 30);
      g.fillStyle = '#ffffff'; g.font = '800 30px system-ui'; g.fillText(v, 34, y + 68);
      g.fillStyle = '#a89fb4'; g.font = '14px system-ui'; g.fillText(d, 34, y + 92);
      g.fillStyle = '#e8913f'; g.beginPath(); g.arc(w - 44, y + 26, 11, 0, Math.PI * 2); g.fill();
    };
    card(140, 'Pix', 'R$ 20.000', 'à vista');
    card(268, 'Cartão de crédito', 'R$ 10.000', '10x de R$ 1.000');
    g.fillStyle = '#e8792f'; g.beginPath(); g.roundRect(30, 470, w - 60, 48, 12); g.fill();
    g.fillStyle = '#1a1010'; g.font = '700 18px system-ui'; g.fillText('Continuar', w / 2 - 44, 500);
  });
}


// Cartões dos objetos do quarto, no mesmo formato do pôster e do celular.
function card(draw) {
  return canvas(360, 480, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2b2547'); bg.addColorStop(1, '#3b2a3a');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w / 2, h * .48, 20, w / 2, h * .48, 200);
    glow.addColorStop(0, '#ffc87344'); glow.addColorStop(1, '#ffc87300');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8913f'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    g.lineJoin = g.lineCap = 'round';
    draw(g, w, h);
  });
}

// Capelo preto da formatura com o cordão e a borla dourados.
function drawCap() {
  return card((g, w) => {
    const cx = w / 2;
    g.fillStyle = '#1c1d2e';
    g.beginPath(); g.moveTo(cx - 88, 250); g.quadraticCurveTo(cx, 300, cx + 88, 250); g.lineTo(cx + 80, 320);
    g.quadraticCurveTo(cx, 352, cx - 80, 320); g.closePath(); g.fill();
    g.fillStyle = '#2c2d44';
    g.beginPath(); g.moveTo(cx, 150); g.lineTo(cx + 150, 225); g.lineTo(cx, 300); g.lineTo(cx - 150, 225); g.closePath(); g.fill();
    g.strokeStyle = '#11121d'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#eda94d'; g.beginPath(); g.arc(cx, 225, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#eda94d'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(cx, 225); g.quadraticCurveTo(cx + 70, 228, cx + 112, 246); g.lineTo(cx + 112, 318); g.stroke();
    g.fillStyle = '#eda94d';
    for (let i = -3; i <= 3; i++) g.fillRect(cx + 106 + i * 2.2, 316, 3, 46 - Math.abs(i) * 3);
    g.fillStyle = '#c8873a'; g.fillRect(cx + 102, 312, 20, 9);
  });
}

// Foguete de brinquedo branco e vermelho da prateleira.
function drawRocket() {
  return card((g, w) => {
    const cx = w / 2;
    g.fillStyle = '#ffd27a';
    for (const [x, y] of [[70, 90], [290, 120], [80, 380], [280, 360], [130, 60]]) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#f08a2e';
    g.beginPath(); g.moveTo(cx - 26, 360); g.quadraticCurveTo(cx, 440, cx + 26, 360); g.closePath(); g.fill();
    g.fillStyle = '#ffd36a';
    g.beginPath(); g.moveTo(cx - 14, 360); g.quadraticCurveTo(cx, 410, cx + 14, 360); g.closePath(); g.fill();
    g.fillStyle = '#d8453c';
    for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(cx + sgn * 40, 280); g.lineTo(cx + sgn * 82, 352); g.lineTo(cx + sgn * 40, 345); g.closePath(); g.fill(); }
    g.fillStyle = '#f2ece6';
    g.beginPath(); g.moveTo(cx - 42, 350); g.lineTo(cx - 42, 190); g.quadraticCurveTo(cx - 40, 120, cx, 70);
    g.quadraticCurveTo(cx + 40, 120, cx + 42, 190); g.lineTo(cx + 42, 350); g.closePath(); g.fill();
    g.strokeStyle = '#2a2430'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#d8453c';
    g.beginPath(); g.moveTo(cx - 30, 140); g.quadraticCurveTo(cx, 60, cx + 30, 140); g.quadraticCurveTo(cx, 150, cx - 30, 140); g.fill();
    g.fillRect(cx - 42, 318, 84, 18);
    g.fillStyle = '#2a2430'; g.beginPath(); g.arc(cx, 220, 27, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7fb6e8'; g.beginPath(); g.arc(cx, 220, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d6ecff'; g.beginPath(); g.arc(cx - 7, 213, 6, 0, Math.PI * 2); g.fill();
  });
}

// Avental laranja do trabalho, pendurado no gancho.
function drawApron() {
  return card((g, w) => {
    const cx = w / 2;
    g.fillStyle = '#6b4532'; g.fillRect(cx - 110, 70, 220, 16);
    g.fillStyle = '#b8892f'; g.beginPath(); g.arc(cx, 92, 10, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d8723a'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(cx - 52, 150); g.quadraticCurveTo(cx - 10, 80, cx, 96); g.quadraticCurveTo(cx + 10, 80, cx + 52, 150); g.stroke();
    g.fillStyle = '#c8602e';
    g.beginPath(); g.moveTo(cx - 55, 150); g.lineTo(cx + 55, 150); g.lineTo(cx + 62, 230); g.lineTo(cx + 96, 250);
    g.lineTo(cx + 92, 420); g.quadraticCurveTo(cx, 436, cx - 92, 420); g.lineTo(cx - 96, 250); g.lineTo(cx - 62, 230); g.closePath(); g.fill();
    g.strokeStyle = '#7d3a1e'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#d8723a'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(cx - 96, 252); g.quadraticCurveTo(cx - 130, 300, cx - 118, 330); g.stroke();
    g.beginPath(); g.moveTo(cx + 96, 252); g.quadraticCurveTo(cx + 130, 300, cx + 118, 330); g.stroke();
    g.fillStyle = '#8e3f24'; g.fillRect(cx - 60, 320, 120, 60);
    g.strokeStyle = '#6e2f1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 320); g.lineTo(cx, 380); g.stroke();
  });
}

export function createBedroom(T, group, addStatic, makePropGroup) {
  const resources = new Set();
  const box = (color, pos, size, lit) => addStatic('box', color, pos, size, lit);
  const keep = r => { resources.add(r); return r; };
  const texture = c => { const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; return t; };
  const lambert = c => keep(new T.MeshLambertMaterial({ color: c }));
  const basic = c => keep(new T.MeshBasicMaterial({ color: c }));
  const unitBox = keep(new T.BoxGeometry(1, 1, 1));
  const unitSphere = keep(new T.SphereGeometry(1, 12, 8));
  // Muitas peças iguais viram uma só chamada de desenho.
  function many(geo, mat, list) {
    const mesh = new T.InstancedMesh(geo, mat, list.length);
    const o = new T.Object3D();
    list.forEach(([p, s, r = [0, 0, 0]], i) => { o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    group.add(mesh);
    return mesh;
  }

  // ---------- Paredes, rodapé, sanca e piso de tábuas escuras ----------
  box(0x3b3566, [0, H / 2, BACK], [W * 2 + .5, H, .3]);
  box(0x332f5c, [-W, H / 2, (BACK + FRONT) / 2], [.3, H, FRONT - BACK]);
  box(0x2c2850, [W, H / 2, (BACK + FRONT) / 2], [.3, H, FRONT - BACK]);
  box(0x6a62a3, [0, H - .18, BACK + .2], [W * 2, .3, .16]);
  box(0x5e5794, [-W + .2, H - .18, .2], [.16, .3, FRONT - BACK]);
  box(0x241f36, [0, .2, BACK + .2], [W * 2, .4, .12]);
  box(0x241f36, [-W + .2, .2, .2], [.12, .4, FRONT - BACK]);
  const planks = [];
  for (let i = 0; i < 26; i++) {
    const z = BACK + .25 + i * .45;
    planks.push([[0, .012, z], [W * 2, .024, .43]]);
  }
  many(unitBox, lambert(0x4e3127), planks.filter((_, i) => i % 2));
  many(unitBox, lambert(0x5b3a2d), planks.filter((_, i) => !(i % 2)));
  many(unitBox, lambert(0x3a241e), Array.from({ length: 25 }, (_, i) => [[0, .026, BACK + .48 + i * .45], [W * 2, .006, .03]]));

  // ---------- Janela larga com lua, cidade, caixilho e cortinas vermelhas ----------
  const winX = 1.9, winW = 7.4, winY = 5.15, winH = 4.2;
  const night = new T.Mesh(keep(new T.PlaneGeometry(winW, winH)), keep(new T.MeshBasicMaterial({ map: texture(drawNight()), fog: false })));
  night.position.set(winX, winY, BACK + .17);
  group.add(night);
  const frame = 0x5c537f;
  box(frame, [winX, winY + winH / 2, BACK + .24], [winW + .3, .18, .14]);
  box(frame, [winX, winY - winH / 2, BACK + .24], [winW + .3, .18, .14]);
  for (const k of [-.5, -1 / 6, 1 / 6, .5]) box(frame, [winX + k * winW, winY, BACK + .24], [.16, winH, .14]);
  box(frame, [winX, winY + winH * .18, BACK + .24], [winW, .1, .12]);
  box(0x6d6491, [winX, winY - winH / 2 - .14, BACK + .45], [winW + .7, .14, .5]); // peitoril
  const moonLight = new T.PointLight(0xaebfff, 9, 14);
  moonLight.position.set(winX + 1.5, winY + .6, BACK + 1.8);
  group.add(moonLight);
  box(0xc99a4a, [winX, winY + winH / 2 + .55, BACK + .55], [winW + 3.2, .09, .09]);
  for (const s of [-1, 1]) addStatic('sphere', 0xd9ab5a, [winX + s * (winW / 2 + 1.65), winY + winH / 2 + .55, BACK + .55], [.16, .16, .16]);
  const folds = [[], []];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const x = winX + s * (winW / 2 - .15 + i * .2);
    folds[i % 2].push([[x, (winY + winH / 2 + .55 + 1.7) / 2, BACK + .62 - (i % 2) * .06], [.22, winY + winH / 2 + .55 - 1.7, .2]]);
  }
  many(unitBox, lambert(0x8e1f2c), folds[0]);
  many(unitBox, lambert(0xa52c36), folds[1]);

  // ---------- Prateleira na parede de trás com livros e o foguete de brinquedo ----------
  const shelfX = 6.55, shelfY = 5.5;
  box(0x6b4532, [shelfX, shelfY, BACK + .45], [2.6, .12, .6]);
  for (const s of [-1, 1]) box(0x4a2e24, [shelfX + s * 1.05, shelfY - .22, BACK + .3], [.08, .36, .3]);
  const bookColors = [0x7e2f3a, 0x2f5b8a, 0xc79a4a, 0x3d6b4a, 0x6b3f7a, 0xb85a33];
  bookColors.forEach((c, i) => box(c, [shelfX - 1.1 + i * .2, shelfY + .38, BACK + .45], [.17, .64 - (i % 3) * .08, .46]).rotation.z = i === 5 ? -.25 : 0);
  const rocket = makePropGroup('foguete', shelfX + .62, BACK + .45);
  rocket.part('trunk', 0xf2ece6, [0, shelfY + .5, 0], [.14, .62, .14]);
  rocket.part('cone', 0xd8453c, [0, shelfY + .95, 0], [.15, .32, .15]);
  for (const a of [0, 2.1, 4.2]) rocket.part('box', 0xd8453c, [Math.cos(a) * .14, shelfY + .26, Math.sin(a) * .14], [.05, .2, .14]).rotation.y = -a;
  rocket.part('sphere', 0x7fb6e8, [0, shelfY + .62, .13], [.06, .06, .02], true);

  // ---------- Criado-mudo com duas gavetas e abajur amarelo ----------
  const standX = 6.85, standZ = BACK + 1.3;
  box(0x6a4234, [standX, .95, standZ], [1.7, 1.9, 1.35]);
  for (const y of [.62, 1.32]) {
    box(0x7d5040, [standX, y, standZ + .69], [1.5, .56, .04]);
    box(0xd9ab5a, [standX, y, standZ + .73], [.22, .06, .05]);
  }
  box(0x2c2430, [standX - .2, 2.0, standZ], [.34, .14, .34]);
  box(0x2c2430, [standX - .2, 2.5, standZ], [.07, .9, .07]);
  addStatic('cone', 0xf2cf6a, [standX - .2, 3.18, standZ], [.62, .62, .62], true);
  const lamp = new T.PointLight(0xffc873, 16, 9);
  lamp.position.set(standX - .25, 2.9, standZ + .2);
  group.add(lamp);
  const cap = makePropGroup('formatura', standX + .35, standZ + .1);
  cap.part('trunk', 0x212336, [0, 2.06, 0], [.3, .2, .3]);
  cap.part('box', 0x2c2d44, [0, 2.17, 0], [.8, .06, .8]).rotation.y = Math.PI / 4;
  cap.part('box', 0xeda94d, [.3, 2.02, .2], [.04, .3, .04]).rotation.z = -.33;

  // ---------- Cama encostada na parede esquerda: lençol azul, travesseiro lilás ----------
  const bedX = -6.6, bedZ0 = BACK + .15, bedLen = 5.7, bedW = 2.8;
  const bedZ = bedZ0 + bedLen / 2;
  box(0x5a3326, [bedX, .45, bedZ], [bedW, .9, bedLen]);
  box(0x4b2a20, [bedX, 1.45, bedZ0 + .1], [bedW + .1, 2.9, .22]);
  box(0xe6ddf0, [bedX, 1.05, bedZ], [bedW - .1, .32, bedLen - .2]);
  box(0x3146a6, [bedX, 1.26, bedZ + .7], [bedW, .2, bedLen - 1.6]);
  box(0x4d66c4, [bedX, 1.38, bedZ - .9], [bedW + .02, .1, .5]);
  addStatic('sphere', 0xc3bae0, [bedX, 1.42, bedZ0 + .8], [1.05, .26, .45]);
  for (const dz of [0, .42]) addStatic('sphere', 0xf3f0f6, [bedX + 1.9, .08, bedZ0 + bedLen + .3 + dz], [.12, .07, .22]);

  // Pôster do encapuzado acima da cama e o avental do trabalho pendurado no gancho.
  const poster = makePropGroup('desenho', -5.0, -2.6);
  poster.part('box', 0x2a2230, [-3.0, 4.95, 0], [.06, 2.0, 1.52]);
  const posterCanvas = drawSketch();
  const posterMesh = new T.Mesh(keep(new T.PlaneGeometry(1.4, 1.87)), keep(new T.MeshBasicMaterial({ map: texture(posterCanvas) })));
  posterMesh.position.set(-2.96, 4.95, 0);
  posterMesh.rotation.y = Math.PI / 2;
  poster.group.add(posterMesh);
  const apron = makePropGroup('avental', -5.0, .9);
  apron.part('box', 0x6b4532, [-2.98, 5.0, 0], [.12, .14, 1.3]);
  apron.part('box', 0xb8892f, [-2.88, 5.0, 0], [.12, .14, .12]);
  apron.part('box', 0xc8602e, [-2.92, 3.95, 0], [.08, 1.75, 1.0]);
  apron.part('box', 0xd8723a, [-2.88, 4.45, 0], [.08, .7, .66]);
  apron.part('box', 0x8e3f24, [-2.87, 3.55, 0], [.06, .36, .62]);
  apron.part('box', 0xd8723a, [-2.9, 4.95, 0], [.06, .7, .1]);

  // Celular em cima da cama com a tela de pagamento da cápsula.
  const phoneCanvas = drawPhone();
  const phone = makePropGroup('celular', -5.1, -1.2);
  phone.part('box', 0x15121a, [-.6, 1.42, 0], [.42, .05, .78]);
  const screen = new T.Mesh(keep(new T.PlaneGeometry(.36, .7)), keep(new T.MeshBasicMaterial({ map: texture(phoneCanvas) })));
  screen.rotation.x = -Math.PI / 2;
  screen.position.set(-.6, 1.452, 0);
  phone.group.add(screen);

  // Varal de luzinhas no alto da parede esquerda e no canto da parede de trás.
  const bulbs = [];
  for (let i = 0; i <= 28; i++) {
    const z = BACK + .4 + i * .34;
    bulbs.push([[-W + .22, H - .9 - Math.abs(Math.sin(i / 4 * Math.PI)) * .45, z], [.07, .09, .07]]);
  }
  for (let i = 0; i <= 14; i++) {
    const x = -W + .4 + i * .33;
    bulbs.push([[x, H - .9 - Math.abs(Math.sin(i / 4 * Math.PI)) * .42, BACK + .22], [.07, .09, .07]]);
  }
  many(unitSphere, basic(0xffd27a), bulbs);
  const wire = keep(new T.LineBasicMaterial({ color: 0x1d1a24 }));
  group.add(new T.Line(keep(new T.BufferGeometry().setFromPoints(bulbs.map(([p]) => new T.Vector3(p[0], p[1] + .08, p[2])))), wire));
  const fairy = new T.PointLight(0xffc06a, 6, 10);
  fairy.position.set(-W + 1.5, H - 1.4, -.6);
  group.add(fairy);

  // ---------- Tapete redondo vermelho e a cápsula em cima ----------
  const podX = 1.3, podZ = .7;
  const ringMat = c => keep(new T.MeshLambertMaterial({ color: c }));
  for (const [r, y, c] of [[4.5, .03, 0x5e1a26], [4.25, .036, 0xa1323c], [3.85, .042, 0x7a2230], [3.6, .048, 0xc25a3c], [3.48, .054, 0x6d1f2b]]) {
    const disc = new T.Mesh(keep(new T.CircleGeometry(r, 56)), ringMat(c));
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(podX, y, podZ);
    disc.scale.set(1.28, 1, 1);
    group.add(disc);
  }
  const pod = makePropGroup('capsula', podX, podZ);
  pod.group.scale.setScalar(CAPSULE_SCALE);
  const motor = criarMotor(pod.group, T);
  const capsule = criarCapsula(motor);
  capsule.partes.tampa.traverse(obj => {
    if (obj.material?.transmission !== 1) return;
    obj.material.transmission = .7;
    obj.material.attenuationDistance = 1.3;
    obj.material.roughness = .16;
    obj.material.color.set(0x93869d);
  });
  function poseCapsule(open, time, opening) {
    capsule.pose(open * capsule.DUR, time, opening);
    motor.sincronizarLuzes(8);
  }
  poseCapsule(0, 0, true);

  const k = CAPSULE_SCALE / 1.42;
  return {
    capsule: pod.group,
    poseCapsule,
    drawingUrl: posterCanvas.toDataURL(),
    phoneUrl: phoneCanvas.toDataURL(),
    capUrl: drawCap().toDataURL(),
    rocketUrl: drawRocket().toDataURL(),
    apronUrl: drawApron().toDataURL(),
    // Área onde o Lucas anda e enquadramento da câmera, na escala deste quarto.
    bounds: { minX: -W + .9, maxX: W - .9, minZ: BACK + .9, maxZ: FRONT - .8 },
    camera: { aimY: 2.35, height: 7.2, heightPortrait: 8.2, dist: 12.6, distPortrait: 15.2 },
    // Pontos da entrada na cápsula, medidos com a cápsula nesta escala e o Lucas de 4,46 de altura.
    lie: {
      buttonDX: 1.13, buttonDZ: 2.08, hipDX: -.15, frontDZ: 1.95, edgeDZ: .78,
      edgeY: -.27, seatY: -.45, lieY: -.45,
      aimY: 1.73 * k, camX: 3.6 * k, camY: 4.9 * k, camZ: 7.4 * k, camZPortrait: 9.8 * k,
      closeAimDX: 1.9, closeAimY: 2.0, closeCamX: 3.4, closeCamY: 4.7, closeCamZ: 5.6, closeCamZPortrait: 7.8,
    },
    points: [
      { id: 'desenho', mesh: poster.group },
      { id: 'avental', mesh: apron.group },
      { id: 'celular', mesh: phone.group },
      { id: 'formatura', mesh: cap.group },
      { id: 'foguete', mesh: rocket.group },
      { id: 'capsula', mesh: pod.group },
    ],
    blocks(x, z) {
      return (x < bedX + bedW / 2 + .55 && z < bedZ0 + bedLen + .35) ||
        (x > standX - 1.4 && z < standZ + 1.1) ||
        (Math.abs(x - podX) < 3.35 && Math.abs(z - podZ) < 1.55);
    },
    dispose() {
      pod.group.traverse(obj => {
        if (obj.geometry) resources.add(obj.geometry);
        if (obj.material) {
          resources.add(obj.material);
          if (obj.material.map) resources.add(obj.material.map);
        }
      });
      resources.add(motor.matId);
      group.children.forEach(obj => { if (obj.isInstancedMesh) resources.add(obj); });
      resources.forEach(resource => resource?.dispose?.());
    },
  };
}
