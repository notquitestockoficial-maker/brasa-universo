import * as T from './three/three.module.js';
import {createLucas} from './lucas-model.js';
import {buildWorld} from './aventura-cenarios.js';
import {chapters,lessons} from './aventura-roteiro.js';

const ui = Object.fromEntries([
  'canvas','stage','hud','chapter','zone','objective','step','start','play','controls','action','status',
  'summary','summary-title','summary-copy','episode','xp','level','inventory','next','summary-replay',
  'score','score-row','health','health-label','countdown','transition','transition-title','transition-copy',
  'transition-next','defeat','retry','bag','bag-open','bag-close','bag-title','bag-level','bag-equipped','bag-slots',
  'lesson','lesson-title','lesson-copy','lesson-done','lesson-video'
].map(name=>[name,document.querySelector('#adventure-'+name)]));
const keys = {KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pressed = new Map();
const cameraAim = new T.Vector3();
const look = new T.Vector3();
let renderer, scene, camera, pivot, lucas, world, dagger, magma;
let chapterIndex=0, sceneIndex=0, stepIndex=0, played=0, equipment='none', yaw=0, elapsed=0, playing=false;
let visible=false, request=0, lastTime=0, transition=0, moveAction=null, health=100, fangs=0, feathers=0;
let checkpoint, reaction=0, reactionCooldown=0, marked=false, nextScene;
const seen = new Set();
const chapter = () => chapters[chapterIndex];
const zone = () => chapter().scenes[sceneIndex];
const target = () => world?.markers[stepIndex];
const currentStep = () => zone().targets[stepIndex];
const actionPoses = {jump:'pular',dodge:'furtivo',throw:'sacar',blink:'ninja',attack:'golpe'};
const inReach = () => {
  const marker=target();
  return marker && Math.hypot(marker.x-pivot.position.x,marker.z-pivot.position.z)<2.35;
};
const lessonReady = () => !currentStep()?.tutorial || seen.has(currentStep().tutorial);
const say = text => { ui.status.textContent=text; };

function updateHealth() {
  ui.health.value=health;
  ui['health-label'].textContent='Vida '+health+'/100';
}

function clearCue() {
  reaction=0;
  ui.countdown.hidden=true;
  ui.stage.dataset.cue='';
}

function saveCheckpoint() {
  checkpoint={sceneIndex,stepIndex,played,equipment,fangs,feathers,x:pivot.position.x,z:pivot.position.z};
}

function pauseInput() {
  playing=false;
  pressed.clear();
  ui.controls.hidden=true;
}

function returnToPlay() {
  playing=true;
  ui.controls.hidden=false;
  ui.canvas.focus({preventScroll:true});
  resume();
}

function openLesson(id) {
  const lesson=lessons[id];
  seen.add(id);
  pauseInput();
  ui['lesson-title'].textContent=lesson.title;
  ui['lesson-copy'].textContent=lesson.text;
  ui['lesson-video'].src='assets/aventura/tutorial-'+id+'.mp4';
  ui.lesson.hidden=false;
  ui['lesson-title'].focus({preventScroll:true});
  ui['lesson-video'].play().catch(()=>{});
}

function openBag() {
  if (!playing || moveAction || transition || reaction) return;
  pauseInput();
  const level=chapter().number===2?(fangs?2:1):chapter().number===3?2:3;
  const items=[];
  if (fangs) items.push({name:'Presa de Cinzas',amount:fangs});
  if (feathers) items.push({name:'Pena do Corvo',amount:feathers});
  ui['bag-level'].textContent='Assassino · Nível '+level+' · '+items.length+'/12 espaços';
  ui['bag-equipped'].textContent='Equipado · '+({none:'Nenhuma arma',rusty:'Adaga enferrujada',twins:'Presas Gêmeas'}[equipment]);
  ui['bag-slots'].replaceChildren(...Array.from({length:12},(_,index)=>{
    const item=document.createElement('li');
    item.textContent=items[index]?items[index].name+' × '+items[index].amount:'Vazio';
    item.dataset.filled=String(Boolean(items[index]));
    return item;
  }));
  ui.bag.hidden=false;
  ui['bag-title'].focus({preventScroll:true});
}

function sizeRenderer() {
  const {clientWidth:width,clientHeight:height}=ui.stage;
  if (!width || !height || ui.canvas.hidden) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4,1000/width,860/height));
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  camera.fov=width<600?55:45;
  camera.updateProjectionMatrix();
  if (world && !playing) paint(0);
}

function refreshObjective() {
  const next=currentStep();
  ui.step.textContent='Cena '+(sceneIndex+1)+' de '+chapter().scenes.length;
  ui.objective.textContent=next.prompt;
  ui.action.textContent=marked?'Ativar Marca de Brasa':next.action;
  ui.action.disabled=false;
  ui.action.classList.toggle('in-reach',inReach() && lessonReady());
}

function loadScene(index, restore) {
  sceneIndex=index;
  stepIndex=restore?.stepIndex ?? 0;
  transition=0;
  moveAction=null;
  elapsed=0;
  marked=false;
  reactionCooldown=0;
  dagger.visible=false;
  magma.visible=false;
  clearCue();
  pressed.clear();
  if (world) {
    scene.remove(world.group);
    world.dispose();
  }
  const currentZone=zone();
  const targets=currentZone.targets.map((step,index)=>({...step,locked:index!==stepIndex}));
  world=buildWorld(T,{...currentZone,targets});
  world.markers.forEach((marker,index)=>{
    marker.done=index<stepIndex;
    if (marker.done) {
      marker.ring.visible=false;
      marker.shape.visible=currentZone.targets[index].kind==='chest';
    }
  });
  scene.add(world.group);
  const sky=world.colors.sky;
  scene.background=new T.Color(sky);
  scene.fog=new T.FogExp2(sky,.029);
  pivot.position.set(restore?.x ?? 0,0,restore?.z ?? 2.8);
  yaw=Math.PI;
  pivot.rotation.y=yaw;
  lucas.showEquipment(equipment);
  ui.stage.dataset.zone=currentZone.id;
  ui.chapter.textContent='Episódio '+chapter().number;
  ui.zone.textContent=currentZone.name;
  refreshObjective();
  updateHealth();
  if (!restore) saveCheckpoint();
  paint(0);
}

function finishChapter() {
  const done=chapter();
  const final=chapterIndex===chapters.length-1;
  playing=false;
  pressed.clear();
  ui.hud.hidden=true;
  ui.controls.hidden=true;
  ui.summary.hidden=false;
  ui.summary.style.setProperty('--summary-art','url("'+done.poster+'")');
  ui.episode.textContent='Episódio '+String(done.number).padStart(2,'0')+' concluído';
  ui['summary-title'].textContent=done.title;
  ui['summary-copy'].textContent=done.ending;
  ui.xp.textContent=done.xp;
  ui.level.textContent=done.level;
  ui.score.textContent=String(played);
  ui['score-row'].hidden=false;
  ui.inventory.replaceChildren(...done.inventory.map(name=>{
    const item=document.createElement('li');
    item.textContent=name;
    return item;
  }));
  ui.next.hidden=final;
  if (!final) ui.next.textContent='Ir para o episódio '+chapters[chapterIndex+1].number;
  ui['summary-replay'].hidden=!final;
  ui['summary-title'].focus({preventScroll:true});
  say(final?'Aventura concluída.':'Episódio concluído.');
}

function cueNextScene() {
  pauseInput();
  nextScene=sceneIndex+1;
  ui.stage.dataset.cue='next';
  ui['transition-title'].textContent=chapter().scenes[nextScene].name;
  ui['transition-copy'].textContent=chapter().scenes[nextScene].intro || 'A jornada de Lucas continua.';
  ui.transition.hidden=false;
  ui['transition-next'].focus({preventScroll:true});
}

function startReaction(seconds) {
  reaction=seconds;
  ui.countdown.textContent='Aja em '+seconds+' s';
  ui.countdown.hidden=false;
  ui.stage.dataset.cue='danger';
}

function takeHit() {
  clearCue();
  marked=false;
  dagger.visible=false;
  lucas.showEquipment(equipment);
  reactionCooldown=1.2;
  health=Math.max(0,health-25);
  updateHealth();
  if (health>0) {
    refreshObjective();
    say('Lucas sofreu dano. Prepare o próximo comando.');
    return;
  }
  pauseInput();
  ui.stage.dataset.cue='defeat';
  ui.defeat.hidden=false;
  ui.retry.focus({preventScroll:true});
  say('Lucas caiu. Retome do último checkpoint.');
}

function completeStep() {
  const marker=target();
  const step=currentStep();
  if (--marker.life>0) {
    marker.shape.rotation.y+=.22;
    say('O alvo recua. Aproxime-se e repita o golpe.');
    return;
  }
  played++;
  marker.done=true;
  marker.ring.visible=false;
  if (!step.keep && ['wolf','giant','raven','coin','rune','fang','feather'].includes(step.kind)) marker.shape.visible=false;
  if (step.equipment) {
    equipment=step.equipment;
    lucas.showEquipment(equipment);
  }
  if (step.fangs!==undefined) fangs=step.fangs;
  if (step.feathers!==undefined) feathers=step.feathers;
  say(step.result);
  stepIndex++;
  const next=target();
  if (next) {
    next.locked=false;
    next.shape.visible=true;
    next.ring.visible=true;
    if (step.checkpoint) saveCheckpoint();
    if (moveAction) {
      ui.objective.textContent=currentStep().prompt;
    } else {
      refreshObjective();
    }
  } else {
    pressed.clear();
    ui.action.disabled=true;
    transition=motion.matches?.15:1.05;
    ui.objective.textContent=step.result;
  }
}

function interact() {
  if (!playing || transition || moveAction) return;
  if (!inReach()) return say('Aproxime Lucas do círculo luminoso.');
  const {mode,tutorial}=currentStep();
  if (tutorial && !seen.has(tutorial)) return openLesson(tutorial);
  if (!mode) return completeStep();
  if (['dodge','jump','mark'].includes(mode) && !reaction) return say('Aguarde o sinal para agir.');
  const {x,z}=target();
  yaw=Math.atan2(x-pivot.position.x,z-pivot.position.z);
  const action=mode==='mark'?(marked?'blink':'throw'):mode;
  const duration={dodge:.48,jump:.82,throw:.55,blink:.46,attack:.9}[action];
  moveAction={mode:action,duration,left:duration,applied:false,x:pivot.position.x,z:pivot.position.z};
  ui.action.disabled=true;
}

function updateAction(dt) {
  const action=moveAction;
  action.left-=dt;
  const done=1-Math.max(0,action.left)/action.duration;
  if (action.mode==='jump' && !motion.matches) pivot.position.y=1.15*Math.sin(Math.PI*done);
  if (action.mode==='dodge') pivot.position.x=action.x+1.35*done;
  if (action.mode==='throw') {
    dagger.visible=true;
    const mark=target();
    dagger.position.set(T.MathUtils.lerp(action.x,mark.x,done),1.35+Math.sin(done*Math.PI)*.85,T.MathUtils.lerp(action.z,mark.z,done));
    dagger.rotation.x=done*Math.PI*3;
  }
  if (!action.applied && done>=.7 && !['throw','blink'].includes(action.mode)) {
    action.applied=true;
    clearCue();
    completeStep();
  }
  if (action.left>0) return;
  pivot.position.y=0;
  moveAction=null;
  if (action.mode==='throw') {
    marked=true;
    lucas.showEquipment('none');
    startReaction(3);
    say('Marca acesa. Volte para a adaga em até 3 segundos.');
  }
  if (action.mode==='blink') {
    const mark=target();
    pivot.position.set(mark.x-.85,0,mark.z+.6);
    marked=false;
    dagger.visible=false;
    clearCue();
    lucas.showEquipment(equipment);
    completeStep();
  }
  if (!transition) refreshObjective();
}

function paint(dt) {
  const side = !['forja','mina'].includes(zone().id);
  const narrow=camera.aspect<1;
  const focused=Boolean(reaction || moveAction);
  const focusZ=focused && target()?(pivot.position.z+target().z)/2:pivot.position.z-(narrow?.15:1.8);
  look.set(pivot.position.x*.6,narrow?2.35:2.25,focusZ);
  if (dt) cameraAim.lerp(look,Math.min(1,dt*8));
  else cameraAim.copy(look);
  if (side) {
    camera.position.set(cameraAim.x+(narrow?13.6:13.8),cameraAim.y+(narrow?1.8:2.2),cameraAim.z+1.8);
  } else {
    camera.position.set(cameraAim.x+5.8,cameraAim.y+4.1,cameraAim.z+(narrow?13.1:10.4));
  }
  if (zone().id==='floresta') {
    const wolf=world.markers.find(marker=>marker.kind==='wolf');
    const threat=['dodge','jump','mark'].includes(currentStep()?.mode);
    if (wolf && !wolf.done && threat) {
      const distance=currentStep().mode==='mark'?0:2.8;
      wolf.shape.visible=true;
      wolf.shape.position.z=target().z-distance;
    }
    const crossing=moveAction?.mode==='dodge';
    magma.visible=Boolean(crossing || currentStep()?.mode==='dodge' && reaction>0);
    if (magma.visible) {
      const progress=crossing?1-Math.max(0,moveAction.left)/moveAction.duration:1-reaction/4;
      const z=crossing?moveAction.z:target().z;
      magma.position.set(0,1.7,z-3+progress*4);
    }
  }
  camera.lookAt(cameraAim);
  world.update?.(elapsed);
  renderer.render(scene,camera);
}

function frame(stamp) {
  request=0;
  if (!playing || !visible || document.hidden) return;
  const wall=lastTime?Math.min(1,(stamp-lastTime)/1000):0;
  const dt=Math.min(.09,wall);
  lastTime=stamp;
  elapsed+=dt;
  const directions=new Set(pressed.values());
  const horizontal=Number(directions.has('right'))-Number(directions.has('left'));
  const vertical=Number(directions.has('down'))-Number(directions.has('up'));
  const moving=(horizontal || vertical) && !transition && !moveAction && !reaction;
  if (moving) {
    const speed=(zone().id==='perseguicao'?8.4:6.4)*dt/Math.hypot(horizontal,vertical);
    pivot.position.x=T.MathUtils.clamp(pivot.position.x+vertical*speed,-3.4,3.4);
    pivot.position.z=T.MathUtils.clamp(pivot.position.z-horizontal*speed,-21,5.3);
    yaw=Math.atan2(vertical,-horizontal);
  }
  const turn=Math.atan2(Math.sin(yaw-pivot.rotation.y),Math.cos(yaw-pivot.rotation.y));
  pivot.rotation.y+=turn*Math.min(1,dt*16);
  const pose=actionPoses[moveAction?.mode];
  lucas.update(dt,pose || (moving?zone().id==='perseguicao'?'correndo':'andando':'parado'));
  if (transition>0) {
    transition=Math.max(0,transition-wall);
    // Let the action complete before showing the next scene or XP panel.
    if (!transition && moveAction) transition=.001;
    if (!transition) {
      if (sceneIndex+1===chapter().scenes.length) {
        finishChapter();
        return;
      }
      cueNextScene();
      return;
    }
  }
  if (moveAction) updateAction(wall);
  else if (!transition && inReach()) {
    const {tutorial,mode}=currentStep();
    if (tutorial && !seen.has(tutorial)) {
      openLesson(tutorial);
      return;
    }
    if (reactionCooldown>0) reactionCooldown=Math.max(0,reactionCooldown-wall);
    else if (reaction>0) {
      reaction-=wall;
      if (reaction<=0) takeHit();
      else ui.countdown.textContent='Aja em '+Math.ceil(reaction)+' s';
    } else if (['dodge','jump','mark'].includes(mode)) startReaction(4);
  }
  ui.action.classList.toggle('in-reach',!transition && !moveAction && inReach() && lessonReady());
  paint(dt);
  if (playing) request=requestAnimationFrame(frame);
}

function resume() {
  if (!playing || !visible || document.hidden || request) return;
  lastTime=0;
  request=requestAnimationFrame(frame);
}

new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if (!visible) pressed.clear();
  resume();
}).observe(ui.stage);
document.addEventListener('visibilitychange',()=>{
  pressed.clear();
  resume();
});

function begin(index) {
  chapterIndex=index;
  ui.canvas.hidden=false;
  ui.start.hidden=true;
  ui.summary.hidden=true;
  ui.controls.hidden=false;
  ui.hud.hidden=false;
  playing=true;
  sizeRenderer();
  lastTime=0;
  loadScene(0);
  ui.canvas.focus({preventScroll:true});
  resume();
}

function start() {
  if (!renderer) {
    try {
      renderer=new T.WebGLRenderer({canvas:ui.canvas,antialias:true});
    } catch {
      say('Este navegador não abriu o jogo 3D. Você pode acompanhar a história no Guia.');
      return;
    }
    scene=new T.Scene();
    camera=new T.PerspectiveCamera(45,1,.12,105);
    scene.add(new T.HemisphereLight(0xffe1bc,0x8a88aa,1.65));
    const sun=new T.DirectionalLight(0xffdca7,1.95);
    sun.position.set(3,14,7);
    scene.add(sun);
    pivot=new T.Group();
    pivot.scale.setScalar(.63);
    scene.add(pivot);
    const shadow=new T.Mesh(new T.CircleGeometry(.65,24),new T.MeshBasicMaterial({color:0x1a1120,transparent:true,opacity:.35}));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.y=.026;
    pivot.add(shadow);
    lucas=createLucas(T,pivot);
    dagger=new T.Group();
    const blade=new T.Mesh(new T.ConeGeometry(.13,.72,4),new T.MeshBasicMaterial({color:0xffb356}));
    const guard=new T.Mesh(new T.BoxGeometry(.34,.08,.12),new T.MeshBasicMaterial({color:0xa35d35}));
    guard.position.y=-.32;
    dagger.add(blade,guard,new T.PointLight(0xff7a28,8,4));
    magma=new T.Mesh(new T.SphereGeometry(.26,10,8),new T.MeshBasicMaterial({color:0xff9b3c}));
    magma.scale.z=1.8;
    scene.add(dagger,magma);
    new ResizeObserver(sizeRenderer).observe(ui.stage);
  }
  played=0;
  health=100;
  fangs=0;
  feathers=0;
  seen.clear();
  equipment='none';
  begin(0);
  say('Siga os círculos luminosos.');
}

ui.play.addEventListener('click',start);
ui.next.addEventListener('click',()=>begin(chapterIndex+1));
ui['summary-replay'].addEventListener('click',start);
ui.action.addEventListener('click',()=>{
  interact();
  if (playing) ui.canvas.focus({preventScroll:true});
});
ui['transition-next'].addEventListener('click',()=>{
  ui.transition.hidden=true;
  loadScene(nextScene);
  returnToPlay();
});
ui.retry.addEventListener('click',()=>{
  ui.defeat.hidden=true;
  const saved=checkpoint;
  played=saved.played;
  equipment=saved.equipment;
  fangs=saved.fangs;
  feathers=saved.feathers;
  health=100;
  loadScene(saved.sceneIndex,saved);
  returnToPlay();
  say('Checkpoint retomado.');
});
ui['bag-open'].addEventListener('click',openBag);
ui['bag-close'].addEventListener('click',()=>{
  ui.bag.hidden=true;
  returnToPlay();
});
ui['lesson-done'].addEventListener('click',()=>{
  ui['lesson-video'].pause();
  ui.lesson.hidden=true;
  returnToPlay();
});
ui.stage.addEventListener('keydown',event=>{
  if (!playing || event.target!==ui.canvas) return;
  if (keys[event.code]) {
    event.preventDefault();
    pressed.set(event.code,keys[event.code]);
  }
  if (event.code==='Space') {
    event.preventDefault();
    if (!event.repeat) interact();
  }
  if (event.code==='KeyI' && !event.repeat) openBag();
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
