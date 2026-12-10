import * as THREE from '../../public/assets/three/three.module.js';
import { createLucas } from '../../public/assets/lucas-model.js';

export const OPTIONS = {
  pele: ['#f8cfac', '#e8b48c', '#c98d63', '#9c6644', '#6e4630'],
  cabelo: ['#33334a', '#4a2f22', '#9a4a24', '#d8a24a', '#2b3a63'],
  penteado: ['Espetado', 'Curto', 'Capuz'],
  classe: ['Assassino', 'Guerreiro', 'Mago', 'Arqueiro', 'Clérigo'],
  expressao: ['Determinado', 'Neutro', 'Sorriso']
};

const LEGACY = { lucas: 'm00000', viajante: 'm10230', ferreiro: 'm21110' };
export function parse(value) {
  const match = /^m([0-4])([0-4])([0-2])([0-4])([0-2])$/.exec(LEGACY[value] || value || '');
  const [pele,cabelo,penteado,classe,expressao] = match ? match.slice(1).map(Number) : [0,0,0,0,0];
  return {pele,cabelo,penteado,classe,expressao};
}
export const stringify = c => 'm' + [c.pele,c.cabelo,c.penteado,c.classe,c.expressao].join('');

const HAIRSTYLES = ['spiked','short','hood'];
const EXPRESSIONS = ['determined','neutral','smile'];
const ROLES = ['assassin','warrior','mage','archer','cleric'];
const CLASS_COLORS = [
  {},
  {capa:0x75372a,capaL:0x995540,tunica:0x777582,tunicaE:0x565460,ouro:0xd3a668},
  {capa:0x324778,capaL:0x516997,tunica:0x485789,tunicaE:0x333b65,ouro:0xa7c5de},
  {capa:0x445d39,capaL:0x688059,tunica:0x687a49,tunicaE:0x4f6138,ouro:0xc9a05d},
  {capa:0xb39158,capaL:0xc8ac7a,tunica:0xb8ac93,tunicaE:0x918571,ouro:0xe5bb68}
];
const OUTFIT_COLORS = {
  padrao:{},
  guardiao:{capa:0x274f50,capaL:0x438482,dobra:0x1a3d3d,costura:0x9e7c4a,tunica:0x3d6763,tunicaE:0x2b4b48,calca:0x2f3c39,pano:0x9a9881,panoE:0x5a6e64,couro:0x776347,couroE:0x40362a,bota:0x433d32,botaL:0x645749,ouro:0xe1b775},
  crepusculo:{capa:0x382844,capaL:0x8868a5,dobra:0x211932,costura:0x63557e,tunica:0x49415a,tunicaE:0x342d48,calca:0x282333,couro:0x514364,couroE:0x2d2638,pano:0x9b87a3,panoE:0x60566e,bota:0x332838,botaL:0x4d3d5b,ouro:0xbfb0cb}
};
export const normalizeOutfit = value => Object.hasOwn(OUTFIT_COLORS,value) ? value : 'padrao';

function createAppearance(config,outfit) {
  const skin = new THREE.Color(OPTIONS.pele[config.pele]);
  const hair = new THREE.Color(OPTIONS.cabelo[config.cabelo]);
  const originalSkin = config.pele === 0 ? {} : {
    pele:skin.getHex(),
    peleS:skin.clone().multiplyScalar(.78).getHex(),
    nariz:skin.clone().multiplyScalar(.65).getHex()
  };
  return {
    colors:{...CLASS_COLORS[config.classe],...originalSkin,cabelo:hair.getHex(),...OUTFIT_COLORS[outfit]},
    hairstyle:HAIRSTYLES[config.penteado],
    expression:EXPRESSIONS[config.expressao],
    role:ROLES[config.classe],
    outfit
  };
}

function disposeModel(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse(object => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      if (material.gradientMap) textures.add(material.gradientMap);
    }
  });
  for (const resources of [geometries,materials,textures]) for (const resource of resources) resource.dispose();
  root.removeFromParent();
}

export function createMannequin(container,{headshot=false}={}) {
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:headshot});
  renderer.setPixelRatio(headshot ? 1 : Math.min(devicePixelRatio || 1,1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  container.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(headshot ? 23 : 32,1,.15,80);
  const hemi = new THREE.HemisphereLight('#ffe8d8','#6a5b7a',1.7);
  const key = new THREE.DirectionalLight('#fff1df',2.45);
  const rim = new THREE.DirectionalLight('#cfb1ff',1.45);
  key.position.set(-4,8,7);
  rim.position.set(5,5,-4);
  scene.add(hemi,key,rim);

  let floor;
  if (!headshot) {
    floor = new THREE.Group();
    for (const [geometry,color,opacity,y] of [
      [new THREE.CircleGeometry(2.35,64),0xff7835,.12,0],
      [new THREE.RingGeometry(2.26,2.35,64),0xf6b879,.72,.003],
      [new THREE.RingGeometry(1.93,1.95,64),0xd0a983,.21,.006]
    ]) {
      const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
      mesh.rotation.x = -Math.PI/2;
      mesh.position.y = y;
      floor.add(mesh);
    }
    scene.add(floor);
  }

  let root, actor, modelKey, rotation = headshot ? .18 : -.29;
  function resize() {
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 360;
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    if (headshot) {
      camera.position.set(.3,6.1,6.75);
      camera.lookAt(0,5.95,0);
    } else {
      const distance = Math.max(15.9,13.4/camera.aspect);
      camera.position.set(.25,5.35,distance);
      camera.lookAt(0,3.45,0);
    }
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }

  function set(value,selectedOutfit) {
    const config = parse(value);
    const outfit = normalizeOutfit(selectedOutfit);
    const nextKey = stringify(config)+':'+outfit;
    if (nextKey === modelKey) return;
    if (root) disposeModel(root);
    modelKey = nextKey;
    root = new THREE.Group();
    root.rotation.y = rotation;
    scene.add(root);
    actor = createLucas(THREE,root,createAppearance(config,outfit));
    actor.showEquipment(config.classe === 0 ? 'twins' : 'none');
    if (!headshot) renderer.render(scene,camera);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastX = 0, dragging = false, velocity = 0, frameId = 0, lastTime = 0, visible = true;
  let observer, resizer;
  if (!headshot) {
    canvas.style.touchAction = 'pan-y';
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown',event => {
      dragging=true;
      lastX=event.clientX;
      velocity=0;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove',event => {
      if (!dragging) return;
      velocity=(event.clientX-lastX)*.012;
      rotation+=velocity;
      lastX=event.clientX;
    });
    const stop = () => {dragging=false; canvas.style.cursor='grab';};
    for (const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,stop);
    function frame(time) {
      if (!visible || document.hidden) {frameId=0; lastTime=0; return;}
      const dt=lastTime ? Math.min(.05,(time-lastTime)/1000) : 0;
      lastTime=time;
      if (root) {
        if (!dragging && !reduce) {
          velocity*=Math.pow(.88,dt*60);
          rotation+=velocity*dt*60 + dt*.13;
        }
        root.rotation.y=rotation;
        if (!reduce) actor.update(dt,'parado');
      }
      renderer.render(scene,camera);
      frameId=requestAnimationFrame(frame);
    }
    function schedule() { if (!frameId && visible && !document.hidden) frameId=requestAnimationFrame(frame); }
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; schedule();});
    observer.observe(container);
    resizer=new ResizeObserver(resize);
    resizer.observe(container);
    document.addEventListener('visibilitychange',schedule);
    canvas.addEventListener('brasa-dispose',()=>document.removeEventListener('visibilitychange',schedule),{once:true});
    schedule();
  }

  resize();
  return {
    set,
    shot(value,outfit) {
      set(value,outfit);
      renderer.render(scene,camera);
      return canvas.toDataURL('image/png');
    },
    destroy() {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      resizer?.disconnect();
      canvas.dispatchEvent(new Event('brasa-dispose'));
      if (root) disposeModel(root);
      if (floor) disposeModel(floor);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}

export function portrait(value,outfit,size=128) {
  const box=document.createElement('div');
  box.style.cssText=`position:fixed;left:-9999px;top:0;width:${size}px;height:${size}px`;
  document.body.append(box);
  let preview;
  try {
    preview=createMannequin(box,{headshot:true});
    return preview.shot(value,outfit);
  } finally {
    preview?.destroy();
    box.remove();
  }
}
