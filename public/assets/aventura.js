
import * as T from './three/three.module.js';
import {createLucas} from './lucas-model.js';

const ui = Object.fromEntries(['canvas','stage','hud','chapter','zone','objective','start','finish','play','replay','controls','action','status'].map(name=>[name,document.querySelector('#adventure-'+name)]));
const levels = [
  {id:'floresta', name:'Floresta', sky:0x344b39, ground:0x3a5833, path:0x775a37, glow:0xffbe64, goal:'Encontre o baú coberto de musgo', targets:[[0,-7],[0,-17]]},
  {id:'vila', name:'Vila', sky:0x28304f, ground:0x53464a, path:0x857270, glow:0xffa255, goal:'Chegue à forja e toque o sino', targets:[[0,-16]]},
  {id:'mina', name:'Mina', sky:0x202339, ground:0x34334b, path:0x57506a, glow:0x71e8ec, goal:'Quebre três cristais para libertar a brasa', targets:[[0,-3],[2,-10],[-2,-17]]}
];
const keys = {KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const pressed = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let renderer, scene, camera, pivot, lucas, world, targets;
let level = 0, running = false, visible = false, request = 0, lastTime = 0, elapsed = 0, attack = 0, hit = null;
let yaw = 0, jumping = 0, usedBranch = false;
const cameraAim = new T.Vector3();
const look = new T.Vector3();

function say(text) {
  ui.status.textContent = text;
}

function buildWorld(zone) {
  const group = new T.Group();
  const materials = new Map();
  const geometries = {
    box:new T.BoxGeometry(1,1,1), cone:new T.ConeGeometry(1,1,5),
    rock:new T.DodecahedronGeometry(1), sphere:new T.SphereGeometry(1,16,10),
    crystal:new T.OctahedronGeometry(1), trunk:new T.CylinderGeometry(.73,1,1,7),
    ring:new T.TorusGeometry(1,.07,8,26)
  };
  function mesh(kind,color,position,size,lit=false) {
    const key = color+':'+lit;
    if (!materials.has(key)) materials.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));
    const item = new T.Mesh(geometries[kind],materials.get(key));
    item.position.set(...position);
    item.scale.set(...size);
    group.add(item);
    return item;
  }
  let seed = 85;
  const random = () => {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  mesh('box',zone.ground,[0,-.33,-9],[70,.62,70]);
  mesh('box',zone.path,[0,-.075,-9],[7,.14,45]);
  if (zone.id==='vila') {
    const stone=[0x807076,0x8c7d7f,0x74646f];
    for(let row=0;row<43;row++) for(let column=0;column<8;column++) {
      const offset=row%2?.39:0;
      mesh('box',stone[(row*3+column)%3],[-3.05+column*.84+offset,.012,9.5-row*.83],[.78,.028,.77]);
    }
  }
  for (let i=0;i<46;i++) {
    const x=(random()-.5)*7, z=8-random()*37;
    const pebble=mesh('rock',zone.id==='floresta'?0x5e533e:0x655969,[x,.006,z],[.18+random()*.23,.023,.14+random()*.24]);
    pebble.rotation.y=random()*6;
  }
  if (zone.id==='floresta') {
    for (let i=0;i<47;i++) {
      const x=-(4+random()*19), z=14-random()*60, h=8+random()*14;
      const thickness=.55+random()*.72;
      mesh('trunk',i%3?0x514634:0x76644a,[x,h*.45,z],[thickness,h,thickness]);
      mesh('trunk',0x887655,[x+thickness*.65,h*.45,z+.13],[.12,h*.85,.18]);
      mesh('sphere',i%3?0x315739:0x527445,[x,h*.86,z],[3.3,3.3,2.5]);
    }
    for(let i=0;i<80;i++) {
      const x=(i%2?1:-1)*(3.55+random()*4),z=9-random()*42;
      mesh('cone',i%4?0x5e8642:0x97a65a,[x,.20,z],[.2,.4+random()*.5,.2]).rotation.z=(random()-.5)*.5;
      if(i%6===0) mesh('sphere',0xe6cd81,[x,.4+random()*4,z],[.036,.036,.036],true);
    }
    for(let i=0;i<9;i++) {
      const ray=mesh('box',0x71875e,[-20,7,11-i*6],[.035,13,.6],true);
      ray.rotation.x=.32;
    }
    mesh('trunk',0x6d5942,[-4.2,4,-15.5],[.72,9,.76]);
    mesh('trunk',0x796245,[-2.2,3.4,-15.5],[.28,4.7,.28]).rotation.z=-1.28;
  } else if (zone.id==='vila') {
    for (let i=0;i<10;i++) {
      const side=i%2?1:-1,z=4-Math.floor(i/2)*6,x=side*(6.1+random()*.65),h=4+random()*1.5;
      mesh('box',i%3?0xb98c66:0xd1ac7e,[x,h*.5,z],[3.6,h,4.2]);
      mesh('cone',i%2?0x773f47:0x524359,[x,h+.8,z],[3.35,2.4,3.35]).rotation.y=Math.PI/4;
      for(const dz of [-1.25,1.25]) {
        mesh('box',0x422e38,[x-side*1.83,h*.52,z+dz],[.13,h, .18]);
        mesh('box',0xffbf63,[x-side*1.94,2.55,z+dz*.67],[.11,.65,.65],true);
        mesh('box',0x664132,[x-side*2,2.55,z+dz*.67],[.12,.7,.075]);
      }
      mesh('box',0x513840,[x-side*1.86,.85,z],[.12,1.7,.76]);
      mesh('box',0xe9984d,[x-side*2.6,2,z],[.19,.24,.19],true);
    }
    mesh('box',0x736276,[0,4,-25],[3,8,3]);
    mesh('cone',0x563950,[0,9.2,-25],[2.5,2.6,2.5]).rotation.y=Math.PI/4;
    mesh('sphere',0xffdc94,[0,6,-23.42],[.67,.67,.08],true);
    mesh('box',0x553b40,[0,6.12,-23.32],[.075,.31,.06]);
    mesh('box',0x553b40,[.10,6,-23.31],[.24,.07,.06]);
    mesh('sphere',0xffe5b2,[-14,16,-28],[2.2,2.2,2.2],true);
  } else {
    for(let i=0;i<46;i++) {
      const x=(i%2?1:-1)*(5+random()*12), z=10-random()*49, h=2+random()*7;
      mesh('rock',i%3?0x45435c:0x56576e,[x,h*.39,z],[1.4+random()*2,h*.7,1.6+random()*2]).rotation.y=random()*6;
      if(i%3===0) {
        const point=mesh('crystal',i%2?0x6ce0ed:0x759ae4,[x*.85,1.1,z],[.45,1.2+random(),.52],true);
        point.rotation.z=(random()-.5)*.42;
      }
    }
    mesh('rock',0x514963,[0,1.5,-29],[7,4.5,3.5]);
    mesh('sphere',0xff8b4f,[0,3,-25.8],[.64,.64,.22],true);
  }
  const batches=new Map();
  for (const item of group.children) {
    const key=item.geometry.id+':'+item.material.id;
    if (!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(item);
  }
  for (const items of batches.values()) {
    if (items.length<2) continue;
    const batch=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);
    items.forEach((item,index)=>{
      item.updateMatrix();
      batch.setMatrixAt(index,item.matrix);
      group.remove(item);
    });
    group.add(batch);
  }
  const markers = zone.targets.map(([x,z],index)=>{
    const ring=mesh('ring',zone.glow,[x,.06,z],[.88,.88,1],true);
    ring.rotation.x=-Math.PI/2;
    if(zone.id==='floresta') {
      const shape=new T.Group();
      group.add(shape);
      shape.position.set(x,0,z);
      function part(kind,color,position,size,lit=false) {
        const piece=mesh(kind,color,position,size,lit);
        shape.add(piece);
        return piece;
      }
      if(index===0) {
        part('box',0x775035,[0,.46,0],[1.3,.85,1.04]);
        part('box',0x946744,[0,.9,0],[1.37,.28,1.10]);
        part('box',0x617447,[0,.99,0],[1.12,.11,.83]);
        part('box',0xdfac58,[.66,.57,0],[.09,.24,.22],true);
        part('box',0x422d2b,[0,.63,-.34],[1.35,.14,.13]);
        part('box',0x422d2b,[0,.63,.34],[1.35,.14,.13]);
      } else {
        part('rock',0x667078,[0,1.42,.12],[.70,.66,1.53]);
        part('rock',0x899091,[0,1.64,.94],[.77,.84,.63]);
        part('rock',0x747d80,[0,1.96,1.47],[.52,.51,.61]);
        part('box',0xa0a39c,[0,1.76,1.98],[.54,.27,.55]);
        part('box',0x292d38,[0,1.91,2.23],[.45,.19,.13]);
        for(const side of [-1,1]) {
          part('cone',0x70747d,[side*.37,2.57,1.28],[.27,.78,.24]).rotation.z=-side*.15;
          part('sphere',0xffc641,[side*.42,2.04,1.76],[.12,.067,.13],true);
          for(const zLeg of [-.77,.69]) {
            part('trunk',0x666571,[side*.39,.73,zLeg],[.17,1.34,.23]);
            part('rock',0x40434e,[side*.39,.18,zLeg+.13],[.25,.22,.34]);
          }
          for(const k of [0,1,2]) {
            const fissure=part('box',0xff8a45,[side*(.66-k*.036),1.50+k*.15,-.34+k*.27],[.06,.035,.29],true);
            fissure.rotation.x=k%2?-.48:.46;
          }
        }
        part('cone',0x565c69,[0,1.39,-1.64],[.40,1.42,.42]).rotation.x=-1.05;
        ring.visible=false;
        shape.visible=false;
      }
      return {x,z,ring,shape,done:false,life:index===0?1:3,locked:index!==0};
    }
    const shape=mesh(zone.id==='vila'?'sphere':'crystal',zone.glow,[x,1.3,z],zone.id==='mina'?[.7,1.18,.7]:[.43,.63,.43],true);
    return {x,z,ring,shape,done:false};
  });
  return {group,markers,dispose(){
    for(const item of group.children) if (item.isInstancedMesh) item.dispose();
    for(const item of Object.values(geometries)) item.dispose();
    for(const material of materials.values()) material.dispose();
  }};
}

function sizeRenderer() {
  const {clientWidth:width,clientHeight:height}=ui.stage;
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4,1000/width,860/height));
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  camera.fov=width<600?57:45;
  camera.updateProjectionMatrix();
}

function loadLevel(index) {
  level=index;
  const zone=levels[level];
  if (world) {
    scene.remove(world.group);
    world.dispose();
  }
  world=buildWorld(zone);
  targets=world.markers;
  scene.add(world.group);
  scene.background=new T.Color(zone.sky);
  scene.fog=new T.FogExp2(zone.sky,.028);
  pivot.position.set(0,0,3.2);
  pivot.rotation.y=0;
  yaw=index===0?Math.PI:0;
  pivot.rotation.y=yaw;
  lucas.showEquipment(index===0?'none':index===1?'rusty':'twins');
  attack=0;
  hit=null;
  jumping=0;
  usedBranch=false;
  pressed.clear();
  ui.stage.dataset.zone=zone.id;
  ui.chapter.textContent='Área '+(level+1)+' de '+levels.length;
  ui.zone.textContent=zone.name;
  ui.action.disabled=false;
  ui.action.textContent=index===2?'Golpear':'Interagir';
  showProgress();
  cameraAim.set(0,2.5,1);
  draw(0);
}

function showProgress() {
  const remaining=targets.filter(target=>!target.done).length;
  if(level===0) {
    ui.objective.textContent=targets[0].done
      ? usedBranch?'Lobo de cinzas · '+targets[1].life+'/3 · Adaga enferrujada':'Use o galho para escapar da investida'
      : 'Encontre o baú · Inventário 0/12';
    return;
  }
  ui.objective.textContent=levels[level].goal+(targets.length>1?' · '+(targets.length-remaining)+'/'+targets.length:'');
}

function collect(target) {
  if (level===0 && target===targets[1]) {
    target.life--;
    target.shape.rotation.y=target.life%2?.18:-.12;
    showProgress();
    if (target.life>0) {
      say('O lobo recua. Encontre outra abertura para golpear.');
      return;
    }
  }
  target.done=true;
  target.shape.visible=false;
  target.ring.visible=false;
  ui.action.classList.remove('in-reach');
  showProgress();
  if(level===0 && target===targets[0]) {
    lucas.showEquipment('rusty');
    targets[1].locked=false;
    targets[1].shape.visible=true;
    targets[1].ring.visible=true;
    say('Adaga enferrujada encontrada. O lobo de cinzas espreita adiante.');
    return;
  }
  if (targets.every(item=>item.done)) {
    if (level+1<levels.length) {
      loadLevel(level+1);
      say(level===1?'Lobo de cinzas derrotado. Lucas encontrou o caminho para a vila.':'Você chegou à mina.');
    } else {
      running=false;
      pressed.clear();
      ui.controls.hidden=true;
      ui.finish.hidden=false;
      ui.replay.focus({preventScroll:true});
      say('Aventura concluída.');
    }
    return;
  }
  say(level===2?'Cristal quebrado.':'Fagulha recolhida.');
}

function interact() {
  if (!running || attack>0 || jumping>0) return;
  const nearby=targetInReach();
  if (level===0 && targets[0].done && !usedBranch) {
    if (!nearby) return say('Aproxime Lucas do galho marcado pelo círculo.');
    jumping=.9;
    ui.action.disabled=true;
    say('Lucas sobe no galho e escapa da investida.');
    return;
  }
  if (level===2 || (level===0 && targets[0].done)) {
    attack=1.08;
    ui.action.disabled=true;
    hit=nearby || null;
    if (nearby) yaw=Math.atan2(nearby.x-pivot.position.x,nearby.z-pivot.position.z);
  } else if (nearby) {
    collect(nearby);
  } else {
    say('Aproxime Lucas do círculo luminoso.');
  }
}

function targetInReach() {
  return targets.find(target=>!target.done && !target.locked && Math.hypot(target.x-pivot.position.x,target.z-pivot.position.z)<2.65);
}

function draw(dt) {
  const directions=new Set(pressed.values());
  const horizontal=Number(directions.has('right'))-Number(directions.has('left'));
  const vertical=Number(directions.has('down'))-Number(directions.has('up'));
  const dx=level===0?vertical:horizontal;
  const dz=level===0?-horizontal:vertical;
  const moving=Boolean(dx||dz) && attack<=0 && jumping<=0;
  if (moving) {
    const speed=5.9*dt/Math.hypot(dx,dz);
    pivot.position.x=T.MathUtils.clamp(pivot.position.x+dx*speed,-4.4,4.4);
    pivot.position.z=T.MathUtils.clamp(pivot.position.z+dz*speed,-20.4,5.8);
    yaw=Math.atan2(dx,dz);
  }
  const turn=Math.atan2(Math.sin(yaw-pivot.rotation.y),Math.cos(yaw-pivot.rotation.y));
  pivot.rotation.y+=turn*(dt?Math.min(1,dt*16):0);
  lucas.update(dt,jumping>0?'pular':attack>0?'golpe':moving?'andando':'parado');
  if (jumping>0) {
    jumping-=dt;
    if (!reducedMotion.matches) pivot.position.y=1.5*Math.sin(Math.PI*Math.max(0,jumping)/.9);
    if (jumping<=0) {
      pivot.position.y=0;
      usedBranch=true;
      ui.action.disabled=false;
      showProgress();
      say('Lucas volta à trilha com espaço para contra-atacar.');
    }
  }
  if (attack>0) {
    attack-=dt;
    if (attack<=0) ui.action.disabled=false;
    if (hit && attack<.44) {
      const target=hit;
      hit=null;
      collect(target);
      if (!running) return;
    }
  }
  elapsed+=dt;
  const nearby=targetInReach();
  const actionLabel=level===2?'Golpear':level===0 && targets[0].done
    ? usedBranch?'Golpear':'Subir no galho'
    : nearby?(level===0?'Abrir baú':'Tocar o sino'):'Interagir';
  if (ui.action.textContent!==actionLabel) ui.action.textContent=actionLabel;
  ui.action.classList.toggle('in-reach',Boolean(nearby));
  if (level!==0 && !reducedMotion.matches) for (const {shape,done} of targets) {
    if (done) continue;
    shape.rotation.y=elapsed*1.3;
    shape.position.y=1.3+Math.sin(elapsed*3)*.2;
  }
  look.set(pivot.position.x*.64,level===0?2.45:2.15,pivot.position.z-2.3);
  cameraAim.lerp(look,dt?Math.min(1,dt*8):1);
  if (level===0) camera.position.set(cameraAim.x+13.2,cameraAim.y+2.1,cameraAim.z+1.7);
  else camera.position.set(cameraAim.x+1.1,cameraAim.y+8.4,cameraAim.z+12.7);
  camera.lookAt(cameraAim);
  renderer.render(scene,camera);
}

function frame(stamp) {
  request=0;
  if (!running || !visible || document.hidden) return;
  const dt=lastTime?Math.min(.09,(stamp-lastTime)/1000):0;
  lastTime=stamp;
  draw(dt);
  if (running) request=requestAnimationFrame(frame);
}

function resumeFrames() {
  if (!running || !visible || document.hidden || request) return;
  lastTime=0;
  request=requestAnimationFrame(frame);
}

new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if (!visible) pressed.clear();
  resumeFrames();
}).observe(ui.stage);
document.addEventListener('visibilitychange',()=>{
  pressed.clear();
  resumeFrames();
});

function start() {
  if (!renderer) {
    try {
      renderer=new T.WebGLRenderer({canvas:ui.canvas,antialias:true});
    } catch {
      say('O navegador não conseguiu abrir o jogo 3D. Você ainda pode explorar as cenas no Guia.');
      return;
    }
    scene=new T.Scene();
    camera=new T.PerspectiveCamera(45,1,.12,105);
    scene.add(new T.HemisphereLight(0xffe1bc,0x8a88aa,1.9));
    const light=new T.DirectionalLight(0xffdca7,2.2);
    light.position.set(1,14,4);
    scene.add(light);
    pivot=new T.Group();
    pivot.scale.setScalar(.63);
    scene.add(pivot);
    const shadow=new T.Mesh(new T.CircleGeometry(.66,24),new T.MeshBasicMaterial({color:0x1a1120,transparent:true,opacity:.36}));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.y=.026;
    pivot.add(shadow);
    lucas=createLucas(T,pivot);
    new ResizeObserver(sizeRenderer).observe(ui.stage);
  }
  ui.canvas.hidden=false;
  ui.start.hidden=true;
  ui.finish.hidden=true;
  ui.controls.hidden=false;
  ui.hud.hidden=false;
  running=true;
  sizeRenderer();
  loadLevel(0);
  ui.canvas.focus({preventScroll:true});
  say('Siga os círculos luminosos.');
  resumeFrames();
}

ui.play.addEventListener('click',start);
ui.replay.addEventListener('click',start);
ui.action.addEventListener('click',interact);
ui.stage.addEventListener('keydown',event=>{
  if (!running || event.target!==ui.canvas) return;
  if (keys[event.code]) {
    event.preventDefault();
    pressed.set(event.code,keys[event.code]);
  }
  if (event.code==='Space') {
    event.preventDefault();
    if (!event.repeat) interact();
  }
});
window.addEventListener('keyup',event=>pressed.delete(event.code));
window.addEventListener('blur',()=>pressed.clear());
ui.stage.addEventListener('focusout',event=>{
  if (!ui.stage.contains(event.relatedTarget)) pressed.clear();
});
for (const button of ui.controls.querySelectorAll('[data-move]')) {
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pressed.set(event.pointerId,button.dataset.move);
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    button.addEventListener(type,event=>pressed.delete(event.pointerId));
  }
  button.addEventListener('keydown',event=>{
    if (event.code==='Space' || event.code==='Enter') pressed.set(button,button.dataset.move);
  });
  button.addEventListener('keyup',()=>pressed.delete(button));
  button.addEventListener('blur',()=>pressed.delete(button));
}
