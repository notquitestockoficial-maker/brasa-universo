const palettes = {
  floresta: [0x3a594c, 0x385932, 0x775a37, 0xffc46a],
  vila: [0x322c4c, 0x4d4052, 0x706576, 0xffc36d],
  mina: [0x2b2d4b, 0x353246, 0x605066, 0x92eeff],
  forja: [0x422331, 0x624238, 0x925947, 0xffa443],
  treino: [0x9b6779, 0x40543d, 0x815c43, 0xffb967],
  corvo: [0x916975, 0x49553a, 0x785442, 0xffb77f],
  perseguicao: [0x252a43, 0x37415a, 0x5c657f, 0xffcc7d],
};

const sceneFile = name => new URL('./aventura/' + name + '.webp', import.meta.url).href;

function addFrame(T, group, source, preserveCenter) {
  if (typeof document === 'undefined') return () => {};
  const geometry = new T.PlaneGeometry(56, 14.5);
  const uniforms = { frame: { value: null }, preserveCenter: { value: Number(preserveCenter) } };
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec2 frameUv;
      void main() {
        frameUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D frame;
      uniform float preserveCenter;
      varying vec2 frameUv;
      void main() {
        float edge = smoothstep(0., .09, frameUv.x) * (1. - smoothstep(.91, 1., frameUv.x));
        float height = smoothstep(.04, .38, frameUv.y) * (1. - smoothstep(.88, 1., frameUv.y));
        float u = frameUv.x;
        if (preserveCenter > .5) {
          if (u < .435) u *= .24 / .435;
          else if (u > .565) u = .76 + (u - .565) * (.24 / .435);
          else u = .24 + (u - .435) * 4.;
        }
        vec3 photo = texture2D(frame, vec2(u, frameUv.y)).rgb;
        gl_FragColor = vec4(photo * .84, edge * height * .90);
        #include <colorspace_fragment>
      }`,
  });
  const plane = new T.Mesh(geometry, material);
  plane.position.set(-10.5, 5.9, -11);
  plane.rotation.y = Math.PI / 2;
  plane.renderOrder = -1;
  plane.visible = false;
  group.add(plane);
  let disposed = false;
  const texture = new T.TextureLoader().load(source, loaded => {
    if (disposed) {
      loaded.dispose();
      return;
    }
    uniforms.frame.value = loaded;
    plane.visible = true;
  }, undefined, () => {});
  texture.colorSpace = T.SRGBColorSpace;
  return () => {
    disposed = true;
    texture.dispose();
    geometry.dispose();
    material.dispose();
  };
}

function woodland({ part, random }, variant) {
  const sunset = variant === 'corvo' || variant === 'treino';
  const bark = sunset ? [0x6b473f, 0x95634c] : [0x4e4833, 0x6c6845];
  const leaves = [0x30633d, 0x49754b, 0x6b9958];
  for (let i=0; i<22; i++) {
    const z = 10 - random() * 47;
    const x = -4.7 - random() * 4.6;
    const size = .42 + random() * .62;
    const height = 8 + random() * 7;
    if (variant === 'treino' && i % 4) continue;
    part('trunk', bark[i % 2], [x,height*.48,z], [size,height,size]);
    part('box', bark[1], [x + size*.53,height*.45,z + .14], [.055,height*.87,.08]);
    part('sphere', leaves[i%3], [x,height*.87,z], [2.48,1.5,1.95]);
    part('rock', leaves[i%3], [x,.33,z], [1.15,.46,.86]);
    if (i % 2 === 0) for (let k=0; k<4; k++) part('sphere', leaves[(i + k)%3], [x+.57, .7+k*.36, z+k*.10], [.22,.13,.24]);
  }
  for (let i=0; i<92; i++) {
    const x = (i%3===0 ? 1 : -1)*(3.15+random()*2.45);
    const z = 9 - random()*41;
    for (let leaf=0; leaf<2; leaf++) {
      const blade=part('cone', leaves[(i+leaf)%3], [x+leaf*.10,.17,z], [.068,.19+random()*.49,.077]);
      blade.rotation.z = (random() - .5) * .67;
    }
    if (i%8===0) part('sphere', 0xedab70, [x,.18,z], [.07,.10,.07]);
    if (i%6===0) part('sphere', 0xf8de9b, [x,.7+random()*3,z], [.028,.028,.028], true);
  }
  if (variant === 'floresta') {
    for (let i=0; i<48; i++) {
      const x = (random()-.5)*7.1, z=8-random()*39;
      part('rock', i%2?0x544733:0x735f43, [x,.015,z], [.13+random()*.16,.041,.23+random()*.11]).rotation.y=random()*6.2;
    }
    part('trunk', bark[0], [-4.8,3.85,-11], [.65,8.1,.65]);
    part('trunk', bark[1], [-2.55,2.4,-11], [.27,4.35,.29]).rotation.z = -1.39;
  }
}

function street({ part, random }, chase) {
  const tile = [0x827180, 0x655d73, 0x7a6879, 0x655d75];
  for (let row=0; row<40; row++) for (let col=-4; col<=4; col++) {
    part('box', tile[(row+col+4)%tile.length], [col*.72+(row%2)*.30,.012,8-row*.97], [.69,.043,.94]);
  }
  for (let i=0; i<9; i++) {
    const z=7-i*4.05, x=chase?-4.35:-5.65, h=4.2+random()*1.0;
    part('box', i%2 ? 0xab8161 : 0x9b715d, [x,h*.5,z], [3.0,h,3.96]);
    part('cone', i%2 ? 0x564457 : 0x723b4c, [x,h+.82,z], [2.65,2.05,3.08]).rotation.y = Math.PI/4;
    const face=x+1.53;
    for (const edge of [-1.92,1.92]) part('box', 0x4e3740, [face,h*.51,z+edge], [.13,h,.19]);
    part('box', 0x5d3c46, [face,2.38,z], [.12,.15,3.85]);
    for (const d of [-.83,.83]) {
      part('box', 0xffbd64, [face+.045,3.36,z+d], [.095,.68,.69], true);
      part('box', 0x66463b, [face+.11,3.36,z+d], [.04,.71,.055]);
      part('box', 0x66463b, [face+.12,3.36,z+d], [.045,.048,.72]);
    }
    part('box', 0x53404a, [face, .82, z], [.14,1.65,.80]);
    part('box', 0xe89e59, [face+.28, 1.95, z-.70], [.18,.36,.18], true);
    if (!chase || i < 3) for (let j=0; j<8; j++) {
      part('box', j%2 ? 0xf2c096 : i%2 ? 0x844d77 : 0x57755e, [face+.60, 2.19, z-1.23+j*.34], [1.21,.09,.34]).rotation.z=-.22;
    }
  }
  if (!chase) {
    part('box', 0x775761, [-7.5,4.12,-21], [2.3,8.2,2.5]);
    part('cone', 0x683c50, [-7.5,9.03,-21], [2.02,2.4,2.02]).rotation.y=Math.PI/4;
    part('sphere', 0xffda92, [-6.32,6.36,-21], [.075,.67,.67], true);
    part('box', 0x5e4044, [-6.21,6.49,-21], [.075,.35,.075]);
    part('box', 0x5e4044, [-6.20,6.40,-20.88], [.074,.075,.28]);
  }
  part('sphere',0xffe4b4,[-8.9,8.8,-30],[.94,.94,.94],true);
}

function cave({ part, random }) {
  for (let i=0;i<17;i++) {
    const z=8-i*2.28;
    part('rock', i%3 ? 0x4f4b66 : 0x655e77, [-5.65,1.4,z], [1.5,2.55,1.56]);
    part('rock', 0x424259, [-5.25,4.8,z], [1.72,2.3,1.56]);
    if (i%3===0) for (const j of [-1,0,1]) {
      const shard=part('crystal',j%2?0x60ccd9:0x9cf5ef,[-4.56+j*.2,.61+random()*.50,z+j*.23],[.21,.48+random()*.45,.23],true);
      shard.rotation.x=j*.35;
    }
    part('box', 0x66484c, [.12,.026,z], [3.98,.043,.17]);
    if(i%4===0) {
      part('box',0x755456,[-4.12,2.23,z],[.24,4.42,.30]);
      part('box',0x755456,[-2.4,4.43,z],[3.33,.32,.29]);
      part('box',0xee984c,[-3.92,3.52,z+.20],[.22,.39,.25],true);
    }
  }
  for (const x of [-1.16,1.32]) part('box', 0x777184, [x,.059,-10], [.11,.095,43]);
  part('box',0x42393b,[-2.45,.73,-20],[1.33,1.1,2.0]);
  for (const z of [-19.26,-20.74]) part('sphere',0x282536,[-1.78,.33,z],[.09,.33,.33]);
}

function forge({ part }) {
  for (const z of [3, -7.5, -20]) {
    for (const side of [-1,1]) part('box', 0xa45e51, [-5.2,1.1,z+side*1.36], [.65,2.18,.47]);
    for (let i=0;i<10;i++) {
      const s=(i+.5)*Math.PI/10;
      const brick=part('box', i%2 ? 0xc58366 : 0xaa6952,[-5.2,2.02+1.32*Math.sin(s),z+1.42*Math.cos(s)],[.66,.56,.46]);
      brick.rotation.x=s-Math.PI/2;
    }
    part('box',0x7d3b32,[-5.54,1.23,z],[.08,2.33,2.52]);
    for (const d of [-.51,0,.46]) {
      const fire=part('cone',d===0?0xffec7f:0xff9d3e,[-4.85,.65+Math.abs(d)*.12,z+d],[.27,.67+Math.abs(d)*.83,.37],true);
      fire.rotation.x=d*.35;
    }
    part('cylinder',0x875744,[-3.55,.46,z+1.8],[.36,.87,.36]);
  }
}

function putMarker(T, stage, data, color) {
  let { x, z, kind='spark', life=1, locked=false }=data;
  const { part, group }=stage;
  const ring=part('ring',color,[x,.075,z],[.71,.71,.71],true);
  ring.rotation.x=-Math.PI/2;
  const shape=new T.Group();
  shape.position.set(x,.035,z);
  group.add(shape);
  const add=(primitive,tone,location,size,bright=false)=>part(primitive,tone,location,size,bright,shape);
  const ash=0x636978, ember=0xff913e;
  if (kind==='chest') {
    add('box',0x775035,[0,.39,0],[1.22,.74,1.04]);
    add('box',0x946744,[0,.85,0],[1.3,.32,1.10]);
    add('box',0x5e784a,[0,1.03,0],[1.06,.075,.82]);
    for(const offset of [-.33,.33]) add('box',0x3b3938,[0,.63,offset],[1.33,.16,.10]);
    add('box',0xe5b75d,[.66,.52,0],[.08,.24,.20],true);
  } else if (kind==='wolf') {
    shape.scale.setScalar(1.31);
    add('rock',ash,[0,1.36,.12],[.76,.67,1.52]);
    add('rock',0x879094,[0,1.65,1.03],[.79,.89,.64]);
    add('rock',0x7d8689,[0,1.74,1.83],[.55,.32,.53]);
    add('box',0x342e37,[0,1.81,2.21],[.4,.22,.14]);
    for (const side of [-1,1]) {
      add('cone',ash,[side*.38,2.50,1.29],[.26,.60,.24]).rotation.z=-side*.19;
      add('sphere',0xffc540,[side*.42,2.01,1.69],[.12,.08,.13],true);
      for (const leg of [-.79,.69]) {
        add('trunk',ash,[side*.43,.71,leg],[.19,1.31,.24]);
        add('rock',0x474853,[side*.43,.14,leg+.14],[.25,.20,.35]);
      }
      for (let i=0; i<3; i++) add('box',ember,[side*.67,1.40+i*.14,-.61+i*.49],[.05,.05,.38],true).rotation.x=i%2?-.50:.50;
      for (let i=0; i<3; i++) add('cone', side===1?0x9ca6a8:ash,[side*(.53+i*.036),1.54+i*.13,.87-i*.54],[.20,.42,.23]).rotation.x=-.75;
    }
    add('cone',0x555969,[0,1.35,-1.61],[.41,1.41,.41]).rotation.x=-1.05;
  } else if (kind==='giant' || kind==='heart') {
    add('rock',0x646173,[0,1.48,0],[1.11,1.13,.77]);
    add('rock',0x777388,[0,2.52,.05],[.69,.51,.59]);
    add('rock',0x627b49,[0,2.96,.01],[.6,.22,.48]);
    add('crystal',ember,[.89,1.65,.13],[.30,.31,.35],true);
    for (const d of [-1,1]) {
      add('rock',0x77738a,[0,1.60,d*.91],[.56,.56,.47]);
      add('rock',0x696479,[0,.96,d*1.14],[.45,.59,.42]);
      add('rock',0x626074,[0,.38,d*.52],[.46,.35,.46]);
    }
  } else if (kind==='forge' || kind==='anvil' || kind==='ferreiro') {
    add('box',0x4b4358,[0,.56,0],[.56,.60,.46]);
    add('box',0x625674,[0,.93,0],[.57,.21,1.26]);
    add('cone',0xad7a4c,[0,.9,.76],[.27,.48,.27]).rotation.x=Math.PI/2;
    add('box',0xdca566,[0,1.056,0],[.62,.032,1.18],true);
  } else if (kind==='dummy' || kind==='train') {
    add('trunk',0x8b633f,[0,.87,0],[.10,1.6,.10]);
    add('box',0xb3905b,[0,1.34,0],[.40,.7,.50]);
    add('box',0x96734b,[0,1.5,0],[.18,.12,1.28]);
    add('sphere',0xd2a559,[0,1.92,0],[.29,.27,.29]);
    add('sphere',0xb75e45,[.23,1.4,0],[.05,.18,.18]);
    add('sphere',0xf5c78d,[.28,1.4,0],[.045,.082,.082]);
  } else if (kind==='raven' || kind==='corvo') {
    add('cone',0x2d283c,[0,.76,0],[.46,1.48,.56]);
    add('sphere',0x3e3549,[0,1.74,0],[.38,.46,.4]);
    add('sphere',0x201d2b,[.25,1.79,.03],[.19,.24,.28]);
    add('sphere',0xe85466,[.431,1.87,.115],[.04,.048,.063],true);
    add('sphere',0xe85466,[.431,1.87,-.084],[.04,.048,.063],true);
    for(const d of [-1,1]) add('cone',0x302a42,[0,1.27,d*.38],[.14,.46,.17]).rotation.x=d*.67;
  } else if (['bounty','notice','book','phone','inventory','rune'].includes(kind)) {
    const isPhone=kind==='phone';
    add('box',0x443445,[0,.57,0],[.10,1.08,.10]);
    add('box',0x634646,[0,1.11,0],[.15,.73,isPhone?.36:.78]);
    add('box',kind==='bounty'?0xd9ae72:isPhone?0x83c4ac:0x8e6d5b,[.087,1.11,0],[.032,.63,isPhone?.24:.65],true);
    for (const y of [.96,1.06,1.19]) add('box',0x513b42,[.108,y,0],[.023,.034,isPhone?.19:.40]);
  } else if (kind==='fang') {
    for (const offset of [-.22,.22]) {
      const tooth=add('cone',0xe5d4aa,[0,.26,offset],[.10,.35,.12],true);
      tooth.rotation.x=offset*1.7;
    }
  } else if (kind==='coin') {
    add('cylinder',0xc49254,[0,.50,0],[.28,.08,.28]).rotation.z=Math.PI/2;
    add('sphere',0xe8b774,[.061,.50,0],[.031,.22,.22],true);
  } else if (kind==='feather' || kind==='trophy') {
    const vane = add('sphere', 0x2e293d,[0,.73,0],[.08,.54,.19]);
    vane.rotation.x = -.47;
    add('box',0x9c5c60,[.07,.65,0],[.015,.73,.035]).rotation.x=-.47;
  } else if (kind==='branch' || kind==='gate' || kind==='village') {
    for (const side of [-1,1]) add('trunk',0x7e543e,[side*.55,.83,0],[.16,1.65,.17]);
    add('trunk',0x9a714b,[0,1.65,0],[.12,1.45,.15]).rotation.z=Math.PI/2;
  } else {
    add('crystal',color,[0,.69,0],[.21,.40,.22],true);
  }
  ring.visible = shape.visible = !locked;
  return {...data, x,z,kind,life,locked,ring,shape,done:false};
}

export function buildWorld(T, zone) {
  const group=new T.Group();
  const [sky,ground,path,glow]=palettes[zone.id] ?? palettes.floresta;
  const colors={sky:zone.sky??sky,ground:zone.ground??ground,path:zone.path??path,glow:zone.glow??glow};
  const geometries={
    box:new T.BoxGeometry(1,1,1),
    sphere:new T.SphereGeometry(1,12,8),
    cone:new T.ConeGeometry(1,1,6),
    rock:new T.DodecahedronGeometry(1),
    trunk:new T.CylinderGeometry(.68,1,1,8),
    cylinder:new T.CylinderGeometry(1,1,1,12),
    crystal:new T.OctahedronGeometry(1),
    ring:new T.TorusGeometry(1,.055,6,23)
  };
  const materials=new Map();
  let seed=251;
  const random=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  function part(kind,color,position,size,lit=false,parent=group) {
    const key=color+':'+lit;
    if (!materials.has(key)) materials.set(key, lit ? new T.MeshBasicMaterial({color}) : new T.MeshLambertMaterial({color,flatShading:true}));
    const mesh=new T.Mesh(geometries[kind],materials.get(key));
    mesh.position.set(...position);
    mesh.scale.set(...size);
    parent.add(mesh);
    return mesh;
  }
  const stage={part,group,random};
  part('box',colors.ground,[0,-.329,-11],[34,.65,61]);
  part('box',colors.path,[0,-.04,-11],[7.1,.078,46]);
  if (zone.id==='vila' || zone.id==='perseguicao') street(stage,zone.id==='perseguicao');
  else if (zone.id==='mina') cave(stage);
  else if (zone.id==='forja') forge(stage);
  else woodland(stage,zone.id);

  const batches = new Map();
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

  const defaultFrame = sceneFile(zone.id in palettes ? zone.id : 'floresta');
  const disposeFrame=addFrame(T,group,zone.backdrop || defaultFrame,zone.id==='treino');
  const markers=(zone.targets ?? []).map((target,index)=>{
    const data=Array.isArray(target)?{x:target[0],z:target[1],kind:target[2]}:target;
    if (!data.kind && zone.id==='floresta') {
      return putMarker(T,stage,{...data,kind:index===0?'chest':'wolf',life:index===0?1:3,locked:index>0},colors.glow);
    }
    return putMarker(T,stage,data,colors.glow);
  });
  return { group, markers, colors, dispose() {
    disposeFrame();
    for (const item of group.children) if (item.isInstancedMesh) item.dispose();
    for (const geometry of Object.values(geometries)) geometry.dispose();
    for (const material of materials.values()) material.dispose();
  }};
}
