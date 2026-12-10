// Manequim 3D no traço da série BRASA (cabeça grande e redonda, rosto chapado,
// contorno escuro, sombra em dois tons). Configuração salva como "m" + 5 dígitos:
// pele, cor do cabelo, penteado, classe, expressão.
import * as THREE from 'three';

export const OPTIONS = {
  pele: ['#f2c7a5', '#e8b48c', '#c98d63', '#9c6644', '#6e4630'],
  cabelo: ['#1d1a24', '#4a2f22', '#9a4a24', '#d8a24a', '#2b3a63'],
  penteado: ['Espetado', 'Curto', 'Capuz'],
  classe: ['Assassino', 'Guerreiro', 'Mago', 'Arqueiro', 'Clérigo'],
  expressao: ['Determinado', 'Neutro', 'Sorriso']
};
const LEGACY = { lucas: 'm00000', viajante: 'm10230', ferreiro: 'm21110' };
export function parse(v) {
  if (LEGACY[v]) v = LEGACY[v];
  const m = /^m([0-4])([0-4])([0-2])([0-4])([0-2])$/.exec(v || '');
  const d = m ? m.slice(1).map(Number) : [0, 0, 0, 0, 0];
  return { pele: d[0], cabelo: d[1], penteado: d[2], classe: d[3], expressao: d[4] };
}
export const stringify = c => 'm' + [c.pele, c.cabelo, c.penteado, c.classe, c.expressao].join('');

// Cores de cada classe: roupa, detalhe, calça, bota, arma
const CLASS = [
  { roupa: '#3b2a5c', capa: '#5b3f8f', detalhe: '#f2b33d', calca: '#2a2233', bota: '#3a2a22', arma: 'adagas' },
  { roupa: '#8a8f9c', capa: '#9a2f24', detalhe: '#e0b450', calca: '#4a3a30', bota: '#3a2a22', arma: 'espada' },
  { roupa: '#2f3f8a', capa: '#24306e', detalhe: '#7fe3ff', calca: '#2a2a44', bota: '#3a2a22', arma: 'cajado' },
  { roupa: '#3f6b35', capa: '#2f5228', detalhe: '#c99a52', calca: '#5a4330', bota: '#4a3426', arma: 'arco' },
  { roupa: '#e9e2cf', capa: '#c9a64a', detalhe: '#f2c94c', calca: '#7a6a55', bota: '#5a4430', arma: 'maca' }
];

function toonGradient() {
  const d = new Uint8Array([90, 90, 90, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}

export function createMannequin(container, opts = {}) {
  const W = () => container.clientWidth || 320, H = () => container.clientHeight || 360;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.portrait });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 50);
  camera.position.set(0, 1.35, 6.9); camera.lookAt(0, 1.18, 0);
  scene.add(new THREE.HemisphereLight('#ffe7c4', '#3a1f2a', 1.2));
  const key = new THREE.DirectionalLight('#fff1dc', 2.2); key.position.set(-2.5, 4, 3.5); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff8a3a', 1.6); rim.position.set(3, 2, -3); scene.add(rim);
  // chão: círculo de brasa
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0.18 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.08, 1.15, 64), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.7 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; scene.add(ring);

  const grad = toonGradient();
  const mats = new Map();
  const toon = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: grad })); return mats.get(c); };
  const flat = c => new THREE.MeshBasicMaterial({ color: c });
  const outlineMat = new THREE.MeshBasicMaterial({ color: '#1a1014', side: THREE.BackSide });

  let root = new THREE.Group(); scene.add(root);
  let parts = {};
  function add(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], outline = 0.035) {
    const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale); parent.add(m);
    if (outline) { const o = new THREE.Mesh(geo, outlineMat); o.scale.setScalar(1 + outline); m.add(o); }
    return m;
  }
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);

  function build(c) {
    scene.remove(root); root = new THREE.Group(); scene.add(root); parts = {};
    const K = CLASS[c.classe], skin = toon(OPTIONS.pele[c.pele]), hairM = toon(OPTIONS.cabelo[c.cabelo]);
    const roupa = toon(K.roupa), capa = toon(K.capa), det = toon(K.detalhe), calca = toon(K.calca), bota = toon(K.bota);
    const body = new THREE.Group(); root.add(body); parts.body = body;
    // pernas e botas
    for (const s of [-1, 1]) {
      add(body, cap(0.13, 0.42), calca, [s * 0.16, 0.48, 0]);
      add(body, new THREE.SphereGeometry(0.17, 16, 12), bota, [s * 0.16, 0.13, 0.05], [0, 0, 0], [1, 0.75, 1.35]);
    }
    // tronco (túnica)
    const torso = add(body, new THREE.CylinderGeometry(0.3, 0.42, 0.78, 20), roupa, [0, 1.02, 0]);
    add(body, new THREE.TorusGeometry(0.36, 0.04, 8, 28), det, [0, 0.76, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 0); // cinto
    add(body, new THREE.BoxGeometry(0.1, 0.1, 0.05), det, [0, 0.76, 0.37], [0, 0, 0], [1, 1, 1], 0.08);
    // braços
    parts.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 0.37, 1.32, 0); body.add(sh);
      add(sh, cap(0.1, 0.42), roupa, [0, -0.27, 0]);
      add(sh, new THREE.SphereGeometry(0.11, 14, 10), skin, [0, -0.6, 0.02]);
      sh.rotation.z = s * 0.12; parts.arms.push(sh);
    }
    // pescoço e cabeça grande
    add(body, new THREE.CylinderGeometry(0.1, 0.12, 0.14, 12), skin, [0, 1.46, 0], [0, 0, 0], [1, 1, 1], 0);
    const head = new THREE.Group(); head.position.set(0, 1.95, 0); body.add(head); parts.head = head;
    add(head, new THREE.SphereGeometry(0.55, 32, 24), skin, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.95], 0.025);
    for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(0.1, 12, 10), skin, [s * 0.53, 0, 0], [0, 0, 0], [0.6, 1, 0.8], 0.06); // orelhas
    // rosto: olhos, sobrancelhas, nariz e boca
    const face = new THREE.Group(); head.add(face); parts.face = face;
    const dark = flat('#1b1416');
    parts.eyes = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), dark);
      e.position.set(s * 0.17, 0.02, 0.5); e.scale.set(0.85, 1.25, 0.4); face.add(e); parts.eyes.push(e);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.03), dark);
      const ang = c.expressao === 0 ? -s * 0.35 : c.expressao === 2 ? s * 0.12 : 0;
      b.position.set(s * 0.17, 0.17, 0.5); b.rotation.set(-0.2, s * 0.25, ang); face.add(b);
    }
    const nose = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 10, Math.PI), flat('#a5664a'));
    nose.position.set(0.03, -0.07, 0.535); nose.rotation.set(0, 0, -Math.PI / 2); face.add(nose);
    const mouth = c.expressao === 2
      ? new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 14, Math.PI), dark)
      : new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.02), dark);
    mouth.position.set(0, -0.2, 0.505); if (c.expressao === 2) mouth.rotation.set(-0.2, 0, Math.PI);
    face.add(mouth);
    // cabelo
    if (c.penteado === 0) { // espetado como o Lucas
      add(head, new THREE.SphereGeometry(0.57, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), hairM, [0, 0.03, -0.02], [-0.25, 0, 0]);
      const spikes = [[0, 0.62, 0.05, 0], [0.22, 0.55, 0.12, -0.5], [-0.22, 0.56, 0.1, 0.5], [0.38, 0.4, 0.05, -0.9], [-0.38, 0.42, 0.05, 0.9], [0.12, 0.55, -0.25, -0.3], [-0.14, 0.55, -0.28, 0.3], [0, 0.45, -0.42, 0], [0.12, 0.38, 0.42, -0.2], [-0.12, 0.4, 0.42, 0.25]];
      for (const [x, y, z, r] of spikes) add(head, new THREE.ConeGeometry(0.11, 0.32, 8), hairM, [x, y, z], [z > 0.3 ? 0.9 : z < -0.2 ? -0.6 : 0.1, 0, r]);
    } else if (c.penteado === 1) { // curto
      add(head, new THREE.SphereGeometry(0.575, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, [0, 0.02, -0.03], [-0.3, 0, 0]);
    } else { // capuz do viajante na cor da classe
      add(head, new THREE.SphereGeometry(0.66, 28, 18, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.8), capa, [0, 0.04, -0.03]);
      add(head, new THREE.TorusGeometry(0.5, 0.06, 8, 30, Math.PI * 1.6), capa, [0, 0.0, 0.33], [0, 0, Math.PI * 1.3], [1, 1.15, 1], 0.04);
      add(head, new THREE.SphereGeometry(0.57, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.3), hairM, [0, 0.04, 0.02], [-0.35, 0, 0], [1, 1, 1], 0);
    }
    // capa / manto da classe
    add(body, new THREE.CylinderGeometry(0.42, 0.62, 0.95, 24, 1, true, Math.PI * 0.35, Math.PI * 1.3), capa, [0, 0.98, -0.02], [0, 0, 0], [1, 1, 1], 0.02);
    add(body, new THREE.TorusGeometry(0.33, 0.07, 8, 24), capa, [0, 1.38, 0], [Math.PI / 2, 0, 0]); // gola
    // arma da classe
    const hand = parts.arms[1], hand2 = parts.arms[0];
    if (K.arma === 'adagas') {
      for (const h of [hand, hand2]) {
        const g = new THREE.Group(); g.position.set(0, -0.62, 0.08); g.rotation.x = 1.3; h.add(g);
        add(g, new THREE.ConeGeometry(0.05, 0.42, 4), toon('#d7dce6'), [0, 0.28, 0], [0, 0, 0], [1, 1, 0.35]);
        add(g, new THREE.BoxGeometry(0.16, 0.04, 0.05), det, [0, 0.06, 0]);
        add(g, cap(0.03, 0.08), toon('#5a2a1a'), [0, -0.04, 0]);
      }
    } else if (K.arma === 'espada') {
      const g = new THREE.Group(); g.position.set(0, -0.64, 0.06); g.rotation.x = 1.2; hand.add(g);
      add(g, new THREE.BoxGeometry(0.08, 0.85, 0.025), toon('#dfe4ee'), [0, 0.52, 0]);
      add(g, new THREE.BoxGeometry(0.28, 0.05, 0.06), det, [0, 0.08, 0]);
      add(g, cap(0.03, 0.12), toon('#5a2a1a'), [0, -0.05, 0]);
      add(hand2, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), toon('#9a2f24'), [0.05, -0.55, 0.12], [Math.PI / 2, 0, 0.2]); // escudo
    } else if (K.arma === 'cajado') {
      const g = new THREE.Group(); g.position.set(0, -0.62, 0.05); hand.add(g);
      add(g, new THREE.CylinderGeometry(0.03, 0.035, 1.5, 8), toon('#6a4a2a'), [0, 0.15, 0]);
      add(g, new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: K.detalhe }), [0, 0.98, 0]);
      parts.gem = g.children[g.children.length - 1];
    } else if (K.arma === 'arco') {
      const g = new THREE.Group(); g.position.set(0.02, -0.6, 0.08); hand2.add(g);
      add(g, new THREE.TorusGeometry(0.45, 0.025, 6, 24, Math.PI), toon('#7a5230'), [0, 0, 0], [0, Math.PI / 2, Math.PI / 2]);
    } else {
      const g = new THREE.Group(); g.position.set(0, -0.62, 0.06); g.rotation.x = 1.25; hand.add(g);
      add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), toon('#6a4a2a'), [0, 0.15, 0]);
      add(g, new THREE.DodecahedronGeometry(0.11), det, [0, 0.45, 0]);
    }
    if (K.arma === 'espada') add(body, new THREE.SphereGeometry(0.17, 14, 10), det, [0.37, 1.36, 0], [0, 0, 0], [1, 0.7, 1]); // ombreira
  }

  let config = parse('m00000'); build(config);
  if (opts.portrait) {
    floor.visible = ring.visible = false;
    camera.fov = 22; camera.position.set(0.9, 2.05, 4.6); camera.lookAt(0, 1.95, 0); camera.updateProjectionMatrix();
    return {
      shot(v) { config = parse(v); build(config); root.rotation.y = 0.18; renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
      destroy() { renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
    };
  }
  // girar arrastando
  let rotY = -0.35, vel = 0, dragging = false, lastX = 0;
  const el = renderer.domElement; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', e => { if (!dragging) return; vel = (e.clientX - lastX) * 0.01; rotY += vel; lastX = e.clientX; });
  const up = () => { dragging = false; el.style.cursor = 'grab'; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock(); let raf = 0, visible = true;
  function frame() {
    raf = requestAnimationFrame(frame); if (!visible) return;
    const t = clock.getElapsedTime();
    if (!dragging) { vel *= 0.92; rotY += vel; if (!reduce && Math.abs(vel) < 0.002) rotY += 0.003; }
    root.rotation.y = rotY;
    if (!reduce && parts.body) {
      parts.body.position.y = Math.sin(t * 2) * 0.015;
      parts.head.rotation.z = Math.sin(t * 1.3) * 0.03;
      parts.arms.forEach((a, i) => a.rotation.x = Math.sin(t * 2 + i * Math.PI) * 0.06);
      const blink = (t % 3.6) < 0.12 ? 0.15 : 1; parts.eyes.forEach(e => e.scale.y = 1.25 * blink);
      if (parts.gem) parts.gem.rotation.y = t * 1.5;
      ring.material.opacity = 0.5 + 0.25 * Math.sin(t * 2.4);
    }
    renderer.render(scene, camera);
  }
  frame();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(container);
  new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }).observe(container);
  return {
    get: () => ({ ...config }),
    set(v) { config = typeof v === 'string' ? parse(v) : { ...config, ...v }; build(config); return stringify(config); },
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); el.remove(); }
  };
}

export function portrait(value, size = 192) {
  const box = document.createElement('div');
  box.style.cssText = `position:fixed;left:-9999px;top:0;width:${size}px;height:${size}px`;
  document.body.appendChild(box);
  try { const p = createMannequin(box, { portrait: true }); const url = p.shot(value); p.destroy(); return url; }
  finally { box.remove(); }
}
