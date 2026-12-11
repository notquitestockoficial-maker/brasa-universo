// Capsula 3D do Brasa em dois lugares da pagina:
//  - no topo ('topo'): no fundo preto, abre quando a pessoa mexe o mouse para o lado, arrasta o dedo ou usa o controle;
//  - no fim ('vitrine'): sozinha no fundo preto, girando devagar e abrindo e fechando sozinha.
// Fora da tela, o desenho para.
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { criarMotor } from '../../public/assets/capsula-motor.js';
import { criarCapsula } from '../../public/assets/capsula-model.js';

const $ = s => document.querySelector(s);
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = u => { u = lim(u); return u * u * (3 - 2 * u); };
const reduz = matchMedia('(prefers-reduced-motion: reduce)'), celular = matchMedia('(max-width: 760px), (pointer: coarse)').matches,
  // aparelho fraco (pouca memoria, poucos nucleos ou economia de dados): menos pixels, sem MSAA, menos particulas
  fraco = (celular && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4)) || !!(navigator.connection && navigator.connection.saveData);
function iniciar(canvas, palco, modo) {
  const mata = modo === 'topo', controle = mata ? $('#abrir-capsula') : null;
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.outputColorSpace = T.SRGBColorSpace;
  const cena = new T.Scene(); cena.background = new T.Color(0x0b0809);
  const camera = new T.PerspectiveCamera(30, 1, .1, 60);

  // reflexos: sala escura com paineis quentes e faixas finas de luz (dao o brilho "de carro" no casco)
  const pmrem = new T.PMREMGenerator(R), sala = new T.Scene(); sala.add(new T.Mesh(new T.BoxGeometry(24, 12, 24), new T.MeshBasicMaterial({ color: 0x4a3a3e, side: T.BackSide })));
  const painel = (w, h, cor, f, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, .6, 0); sala.add(m); };
  painel(9, 4, 0x7fd29a, 1.1, 0, 3, -10); painel(6, 3, 0xbfe6a0, 1.2, 9, 4, -4); painel(7, 2.4, 0xff7a3a, 2.2, -6, 2.2, 6); painel(6, 2, 0xff3d72, 1.8, 7, 1.6, -5); painel(5, 1.4, 0x6f8cff, 1, -2, 2, -9); painel(3, 6, 0xffa24a, 1.2, 9, 2.5, 4);
  painel(14, .35, 0xfff3e6, 5, 0, 5.4, 1.5); painel(14, .22, 0xfff3e6, 4, 0, 4.6, -2.5); painel(.3, 7, 0xffe8d6, 3, -9, 2.5, -1);
  cena.environment = pmrem.fromScene(sala, .02).texture;

  cena.add(new T.HemisphereLight(0xf4ead2, 0x2a2a18, 2.2));
  const lua = new T.DirectionalLight(0xbfe8b8, 2.2); lua.position.set(-3, 4, -4); cena.add(lua);
  const chave = new T.DirectionalLight(0xffb08a, 3.4); chave.position.set(2.5, 3, 4); cena.add(chave);

  const pivo = new T.Group(); cena.add(pivo);
  { lua.color.set(0x9fb0ff); lua.intensity = 1.4; cena.children.find(o => o.isHemisphereLight).color.set(0xffe2d2); }
  const Motor = criarMotor(pivo, T), cap = criarCapsula(Motor), { U } = Motor;

  // ---------- sombra de contato no chao da trilha ----------
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const s = new T.Mesh(new T.PlaneGeometry(4.6, 2.3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .001; pivo.add(s); }

  // ---------- vapor quando a trava solta ----------
  const fumaca = (() => {
    let sem = 7; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd();
    const VAPOR = [], NEVOA = fraco ? 24 : 50, JATO = fraco ? 50 : celular ? 90 : 150, total = NEVOA + JATO;
    for (let i = 0; i < JATO; i++) VAPOR.push({ s: (i + rnd()) / JATO, t0: 1.15 + 1.9 * rnd() ** 1.5, dura: entre(.9, 1.7), v: entre(.2, .75), r: entre(.08, .17), g: rnd() * 7 });
    for (let i = 0; i < NEVOA; i++) VAPOR.push({ s: mix(.02, .48, rnd()), t0: rnd(), dura: entre(3.4, 5), v: entre(.25, .75), r: entre(.16, .34), g: rnd() * 7, nevoa: 1 });
    const quad = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2); quad.setIndex(q.index); quad.setAttribute('position', q.attributes.position);
    const aP = new T.InstancedBufferAttribute(new Float32Array(total * 4), 4), aC = new T.InstancedBufferAttribute(new Float32Array(total * 4), 4); quad.setAttribute('lugar', aP); quad.setAttribute('tinta', aC); quad.setAttribute('jeito', new T.InstancedBufferAttribute(new Float32Array(VAPOR.map(o => o.g)), 1)); quad.instanceCount = total;
    const m = new T.Mesh(quad, new T.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 lugar, tinta; attribute float jeito; varying float vJ; varying vec2 vU; varying vec4 vC; void main(){ vU = position.xy; vJ = jeito; vC = tinta; vec4 p = modelViewMatrix*vec4(lugar.xyz,1.); p.xy += position.xy*lugar.w; gl_Position = projectionMatrix*p; }',
      fragmentShader: 'varying vec2 vU; varying vec4 vC; varying float vJ; void main(){ float g = atan(vU.y,vU.x), r = length(vU)*(1.1+.12*sin(g*3.+vJ*5.)+.07*sin(g*5.-vJ*9.)); if (r > 1.) discard; float a = smoothstep(1.,.05,r); a *= a; gl_FragColor = vec4(vC.rgb, vC.a*a); }' }));
    m.frustumCulled = false; m.renderOrder = 2; pivo.add(m);
    const b = new T.Vector3();
    return (p, t, forca) => {
      VAPOR.forEach((o, i) => { let a = 0, r = .01; b.copy(cap.cont(o.s, -.03, .72)); const n = cap.normal(o.s);
        if (!o.nevoa) { const u = (p - o.t0) / o.dura; if (u > 0 && u < 1) { const k = 1 - (1 - u) ** 2.2; b.x += n[0] * k * o.v; b.z += n[1] * k * o.v; b.y += .16 * k * Math.sin(o.g) + .05 - .2 * u * u; r = o.r * (.35 + 1.5 * k); a = .32 * Math.min(1, u * 9) * (1 - u) ** 1.2 * forca; } }
        else { const u = (t / o.dura + o.t0) % 1, on = suave((p - 1.5) / 1.2) * mix(1, .42, suave((p - 5) / 3)), cai = suave(u * 2.1), fora = .02 + .16 * suave(u * 2) + o.v * Math.max(0, u - .35) * 1.35; b.x += n[0] * fora + .04 * Math.sin(u * 5 + o.g); b.z += n[1] * fora; b.y = mix(b.y + .02, .08, cai); r = o.r * (.5 + 1.1 * u); a = .1 * on * Math.min(1, u * 6) * (1 - u) ** .9; }
        const c = Motor.quente(b.x * .18 + .4 - t * .1), k = lim(1.15 - b.y) * .7; aP.setXYZW(i, b.x, b.y, b.z, r); aC.setXYZW(i, mix(.55, c[0] * .9, k), mix(.5, c[1] * .55 + .08, k), mix(.56, c[2] * .5 + .1, k), a); });
      aP.needsUpdate = aC.needsUpdate = true;
    };
  })();

  // ---------- brasas subindo devagar ----------
  const brasas = (() => { const N = fraco ? 40 : celular ? 80 : 150, P = new Float32Array(N * 3), S = new Float32Array(N * 2), g = new T.BufferGeometry(); for (let i = 0; i < N; i++) { S[i * 2] = Math.random(); S[i * 2 + 1] = .4 + Math.random() * .8; } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('semente', new T.BufferAttribute(S, 2));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { tempo: U.tempo, escala: { value: 1 } },
      vertexShader: 'attribute vec2 semente; uniform float tempo, escala; varying float vA; void main(){ float s = semente.x*91.7, v = semente.y, u = fract(tempo*.035*v + semente.x); vec3 p = vec3(sin(s)*3.6 + .25*sin(tempo*.4+s), u*3.2, cos(s*1.7)*2.4 + .2*cos(tempo*.3+s)); vA = smoothstep(0.,.12,u)*smoothstep(1.,.6,u); vec4 q = modelViewMatrix*vec4(p,1.); gl_PointSize = escala*(5.+6.*fract(s))/(-q.z); gl_Position = projectionMatrix*q; }',
      fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord-.5); gl_FragColor = vec4(1.4,.55,.18, smoothstep(.5,0.,r)*vA); }' }));
    m.frustumCulled = false; m.visible = mata; cena.add(m); return m; })();

  // ---------- pos-processamento: antisserrilhado, frisos entre placas e brilho dos LEDs ----------
  const alvoCor = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: fraco ? 0 : 4 });
  const composer = new EffectComposer(R, alvoCor), alvoId = new T.WebGLRenderTarget(2, 2, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  const frisos = new ShaderPass({ uniforms: { tDiffuse: { value: null }, ids: { value: alvoId.texture }, px: { value: new T.Vector2() }, forca: { value: .62 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse, ids; uniform vec2 px; uniform float forca; varying vec2 vU;
      float corte(vec4 a, vec4 b){ if (a.r < .5 || b.r < .5) return 0.; if (abs(a.r-b.r) < .5 && abs(a.g-b.g)/a.g < .02) return 0.; return abs(a.g-b.g)/a.g < .06 ? 1. : .45; }
      void main(){ vec4 c = texture2D(tDiffuse,vU), o = texture2D(ids,vU); float e = 0.;
        e += corte(o, texture2D(ids,vU+vec2(px.x,0.))); e += corte(o, texture2D(ids,vU-vec2(px.x,0.))); e += corte(o, texture2D(ids,vU+vec2(0.,px.y))); e += corte(o, texture2D(ids,vU-vec2(0.,px.y)));
        float l = max(c.r,max(c.g,c.b)); e = min(1.,e*.5)*(1.-smoothstep(1.2,3.,l)); gl_FragColor = vec4(c.rgb*(1.-forca*e), c.a); }` });
  const bloom = new UnrealBloomPass(new T.Vector2(256, 256), .42, .45, .95);
  composer.addPass(new RenderPass(cena, camera)); composer.addPass(frisos); composer.addPass(bloom); composer.addPass(new OutputPass());

  // ---------- tamanho e qualidade ----------
  let qualidade = Math.min(devicePixelRatio || 1, fraco ? (mata ? 1 : .85) : mata ? (celular ? 1.5 : 2) : (celular ? 1 : 1.25)), piso = fraco ? .6 : celular ? .75 : 1, meio = false, pula = false, redesenhar = true;
  function tamanho() {
    const w = palco.clientWidth, h = palco.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(qualidade, Math.sqrt(2400000 / (w * h)));
    R.setPixelRatio(dpr); R.setSize(w, h, false);
    composer.setPixelRatio(dpr); composer.setSize(w, h);
    alvoId.setSize(Math.round(w * dpr), Math.round(h * dpr));
    frisos.uniforms.px.value.set(1 / (w * dpr), 1 / (h * dpr)).multiplyScalar(Math.max(1, dpr * .7));
    camera.aspect = w / h;
    camera.fov = mata ? 32 : w < 760 ? 40 : 28;
    camera.updateProjectionMatrix();
    brasas.material.uniforms.escala.value = h * dpr / 260;
    redesenhar = true;
  }
  addEventListener('resize', tamanho); tamanho();
  reduz.addEventListener('change', () => { redesenhar = true; });

  // ---------- quanto a capsula abre: mouse para o lado, dedo arrastando ou teclado ----------
  const DUR = cap.DUR; let alvo = 0, p = 0, mx = .5, my = .5, smx = .5, smy = .5, mexeu = false;
  const definir = (k, deControle) => { alvo = lim(k) * DUR; mexeu = true; if (!deControle && controle) controle.value = Math.round(lim(k) * 100); };
  if (mata) palco.addEventListener('pointermove', e => { if (reduz.matches) return; const r = palco.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; mx = x; my = (e.clientY - r.top) / r.height; if (e.pointerType === 'mouse' || e.pressure > 0 || e.buttons) definir(suave((x - .22) / .6)); }, { passive: true });
  if (controle) controle.addEventListener('input', () => definir(controle.value / 100, true));

  // ---------- so desenha quando o topo esta visivel ----------
  let visivel = true; new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(palco);

  const foco = new T.Vector3(); let tempo = 0, ultimo = performance.now(), conta = 0, soma = 0, pAntes = 0;
  function quadro() {
    if (meio && (pula = !pula)) return;
    const n = performance.now(), dt = Math.min(.1, (n - ultimo) / 1000); ultimo = n;
    if (!visivel || document.hidden || window.pausar3d) return;
    const quieto = reduz.matches;
    if (quieto && !redesenhar && p === (mata ? alvo : 0)) return;
    redesenhar = false;
    if (!quieto) tempo += dt;
    conta++; soma += dt; if (conta >= 60) { if (soma / conta > .028) { if (qualidade <= piso) meio = true; /* ja no minimo e ainda lento: desenha 30 vezes por segundo */ else if (qualidade > piso) qualidade = Math.max(piso, qualidade - .25); tamanho(); } conta = soma = 0; }
    // no topo: se ninguem mexer, a capsula entreabre sozinha uma vez e volta. Na vitrine: abre e fecha sozinha, sem parar
    const convite = !mexeu && tempo > 1.2 && tempo < 5.5 ? Math.sin(lim((tempo - 1.2) / 4.3) * Math.PI) * 2.4 : 0, ciclo = (tempo % 14) / 14, sozinha = DUR * suave(lim(ciclo < .5 ? (ciclo - .08) / .3 : (.92 - ciclo) / .3));
    const quer = quieto ? (mata ? alvo : 0) : !mata ? sozinha : mexeu ? alvo : convite;
    p = quieto ? quer : mix(p, quer, 1 - Math.exp(-dt * 2.6)); if (Math.abs(p - quer) < .002) p = quer;
    const abrindo = p >= pAntes - 1e-5; pAntes = p;
    cap.pose(p, tempo, abrindo, 0); fumaca(p, tempo, abrindo ? 1 : .2);
    U.led.value = 2.4; Motor.forcaLuz = .45; Motor.sincronizarLuzes(fraco ? 4 : celular ? 6 : 12);
    smx = mix(smx, mx, 1 - Math.exp(-dt * 3)); smy = mix(smy, my, 1 - Math.exp(-dt * 3));
    const cel = innerWidth < 760;
    if (mata) {
      // topo: a camera gira um pouco em volta da capsula seguindo o mouse
      const a = .42 + (quieto ? 0 : (smx - .5) * .3), el = .14 + (quieto ? 0 : (smy - .5) * -.06) + p / DUR * .06, d = (cel ? 6 : 6.7) + p / DUR * .6, ty = .95 + p / DUR * .1;
      foco.set(0, ty, 0); camera.position.set(Math.sin(a) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(a) * Math.cos(el) * d); camera.lookAt(foco); camera.updateMatrixWorld();
    } else {
      // vitrine: gira devagar em volta da capsula
      const a = .42 + Math.sin(tempo * .22) * .5, el = .1 + p / DUR * .05, d = (cel ? 10.4 : 8.6) + p / DUR * .5, ty = (cel ? 1.2 : .95) + p / DUR * .1;
      foco.set(cel ? 0 : -1.5, ty, 0); camera.position.set(Math.sin(a) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(a) * Math.cos(el) * d); camera.lookAt(foco); camera.updateMatrixWorld();
    }
    // passe dos ids: so as pecas da capsula
    const fundo = cena.background; cena.background = null; cena.overrideMaterial = Motor.matId; camera.layers.set(2); R.setRenderTarget(alvoId); R.setClearColor(0, 0); R.clear(); R.render(cena, camera); cena.overrideMaterial = null; camera.layers.set(0); cena.background = fundo; R.setRenderTarget(null);
    composer.render(dt);
  }
  R.setAnimationLoop(quadro);
  return { cena, camera, cap, Motor, frisos, bloom, pivo, qualidade: () => qualidade };
}

try { window.palco3d = iniciar($('#palco'), $('.hero-capsula-palco'), 'topo'); document.body.classList.add('com-3d'); } catch (erro) { console.error(erro); document.body.classList.add('sem-3d'); }
// a vitrine so nasce quando a pessoa chega perto do fim da pagina
const vitrine = $('#vitrine');
if (vitrine) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); try { window.vitrine3d = iniciar(vitrine, vitrine.parentElement, 'vitrine'); } catch (erro) { console.error(erro); } }, { rootMargin: '600px' }).observe(vitrine);
