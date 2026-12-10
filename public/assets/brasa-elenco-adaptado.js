// Rebuilt from the figures and actions visible in the episode references.
export function criarFregueses(T, parent) {
  const {group,part,joint,dispose} = workshop(T,parent);
  const locals = [
    {x:-.65,z:0,yaw:.52,coat:0x6c4c85,skin:0xd89979,hair:0xdabec8},
    {x:.58,z:.18,yaw:-.62,coat:0x3e6a5d,skin:0xaf795b,hair:0x3c3436}
  ];
  const people = locals.map(({x,z,yaw,coat,skin,hair},index) => {
    const body=joint(group,x,0,z);
    body.rotation.y=yaw;
    part(body,'pillar',coat,[0,.82,0],[.34,.73,.26]);
    part(body,'box',0x3a3040,[0,.6,.16],[.49,.085,.2]);
    for (const side of [-1,1]) {
      part(body,'box',0x3e363e,[side*.13,.32,.01],[.19,.55,.24]);
      part(body,'head',0x40313b,[side*.13,.07,.105],[.13,.095,.22]);
    }
    const head=joint(body,0,1.46,0);
    part(head,'head',hair,[0,.055,-.034],[.3,.33,.263]);
    part(head,'head',skin,[0,.015,.06],[.255,.268,.224]);
    if (index===0) part(head,'head',hair,[-.07,.32,-.13],[.106,.1,.11]);
    for (const side of [-1,1]) {
      part(head,'head',0x261d2b,[side*.075,.045,.27],[.018,.027,.012]);
      if (index===0) {
        const rim=new T.Mesh(new T.TorusGeometry(.047,.008,5,12),new T.MeshBasicMaterial({color:0x6c4c85}));
        rim.position.set(side*.074,.044,.277);
        head.add(rim);
      }
    }
    const arm=joint(body,.26,1.1,.02);
    arm.rotation.z=.14;
    part(arm,'pillar',coat,[0,-.17,.04],[.103,.36,.115]);
    part(arm,'head',skin,[0,-.31,.08],[.071,.086,.077]);
    part(body,'pillar',coat,[-.26,.93,.02],[.103,.41,.115]);
    return {head,arm};
  });
  let time=0;
  return {
    group,
    update(dt) {
      time+=dt;
      people.forEach(({head,arm},index) => {
        head.rotation.y=Math.sin(time*1.1+index)*.105;
        arm.rotation.x=-.24+Math.sin(time*1.55+index*1.7)*.12;
      });
    },
    dispose() {
      for (const obj of people[0].head.children.filter(mesh => mesh.geometry.type==='TorusGeometry')) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
      dispose();
    }
  };
}

function workshop(T, parent) {
  const group = new T.Group();
  parent?.add(group);
  const geometry = {
    box: new T.BoxGeometry(1, 1, 1),
    head: new T.SphereGeometry(1, 14, 10),
    armor: new T.IcosahedronGeometry(1, 0),
    pillar: new T.CylinderGeometry(.66, 1, 1, 9),
    feather: new T.BufferGeometry()
  };
  geometry.feather.setAttribute('position', new T.Float32BufferAttribute([
    0, .38, 0, -.13, .06, 0, 0, -.5, 0,
    0, .38, 0, 0, -.5, 0, .16, -.05, 0
  ], 3));
  geometry.feather.computeVertexNormals();
  const materials = new Map();

  function part(owner, shape, color, position, size, light = false) {
    const key = color + ':' + light;
    if (!materials.has(key)) {
      const options = { color, side:T.DoubleSide };
      materials.set(key, light ? new T.MeshBasicMaterial(options) : new T.MeshLambertMaterial(options));
    }
    const mesh = new T.Mesh(geometry[shape],materials.get(key));
    mesh.position.set(...position);
    mesh.scale.set(...size);
    owner.add(mesh);
    return mesh;
  }

  function joint(owner, x, y, z) {
    const pivot = new T.Group();
    pivot.position.set(x,y,z);
    owner.add(pivot);
    return pivot;
  }

  function dispose() {
    group.removeFromParent();
    for (const mesh of Object.values(geometry)) mesh.dispose();
    for (const mat of materials.values()) mat.dispose();
  }

  return { group, part, joint, dispose };
}

export function criarCorvo(T, parent) {
  const {group,part,joint,dispose} = workshop(T,parent);
  const body = joint(group,0,0,0);
  const cloak = part(body,'pillar',0x2e2736,[0,1.03,-.1],[.72,1.85,.46]);
  cloak.rotation.y=.2;
  part(body,'pillar',0x3d3547,[0,1.82,.04],[.49,1.14,.34]);
  part(body,'box',0x6a2b37,[0,.91,.24],[.81,.15,.42]);
  part(body,'box',0x342737,[0,.46,.11],[.5,.9,.33]);
  for (const side of [-1,1]) {
    part(body,'head',0x211a26,[side*.16,.12,.19],[.15,.13,.23]);
  }

  const hood = joint(body,0,2.55,.03);
  part(hood,'head',0x332a3c,[0,.17,-.08],[.54,.66,.5]);
  const point = part(hood,'armor',0x362c40,[0,.61,-.19],[.46,.38,.39]);
  point.rotation.y=Math.PI/8;
  part(hood,'head',0x514359,[0,.1,.16],[.446,.56,.33]);
  part(hood,'head',0x110d16,[0,.11,.235],[.373,.463,.3]);
  for (const side of [-1,1]) {
    const eye = part(hood,'head',0xb92350,[side*.127,.125,.494],[.094,.024,.043],true);
    eye.rotation.z=side*.36;
    const core = part(hood,'head',0xff958c,[side*.127,.126,.53],[.045,.009,.011],true);
    core.rotation.z=side*.36;
  }

  for(let i=0;i<10;i++) {
    const angle=i*Math.PI/5;
    const feather=part(body,'feather',i%2===0?0x55475f:0x3c3249,[
      Math.sin(angle)*.5,2.07,Math.cos(angle)*.3
    ],[1,.76,1]);
    feather.rotation.y=angle;
    feather.rotation.z=-Math.sin(angle)*.58;
    feather.rotation.x=Math.cos(angle)*.62;
    const seam=part(body,'box',0x665373,[Math.sin(angle)*.53,2.06,Math.cos(angle)*.32],[.018,.43,.016]);
    seam.rotation.z=-Math.sin(angle)*.56;
    seam.rotation.x=Math.cos(angle)*.57;
  }

  const arms=[];
  for (const side of [-1,1]) {
    const shoulder=joint(body,side*.48,2.15,.02);
    part(shoulder,'head',0x3e3548,[0,-.07,0],[.166,.19,.17]);
    part(shoulder,'pillar',0x42364c,[0,-.35,0],[.119,.47,.123]);
    const elbow=joint(shoulder,0,-.61,0);
    part(elbow,'box',0x2a2531,[0,-.17,0],[.193,.36,.16]);
    for(let i=0;i<2;i++) part(elbow,'box',0x766382,[0,-.10-i*.15,.006],[.195,.042,.164]);
    part(elbow,'head',0x302637,[0,-.42,.007],[.111,.123,.1]);
    for(let i=0;i<2;i++) part(elbow,'head',0x382d40,[-.04+i*.061,-.5,.025],[.023,.075,.031]);
    arms.push({shoulder,elbow,side});
  }

  const particles=[];
  for(let i=0;i<18;i++) {
    const feather=part(group,'feather',i%2?0x655173:0x352637,[0,0,0],[.56,.57,.56]);
    feather.visible=false;
    particles.push(feather);
  }
  let time=0;
  let cueTime=0;
  let lastAction='idle';
  function update(dt, action='idle') {
    if (action!==lastAction) { cueTime=0; lastAction=action; }
    cueTime+=dt;
    time+=dt;
    const gesture=Math.sin(Math.PI*Math.min(1,cueTime/.75));
    const drift=Math.sin(time*2.1)*.025;
    body.position.x=action==='dodge'?gesture*.61:0;
    body.position.z=action==='strike'?gesture*.64:0;
    body.rotation.z=action==='dodge'?-gesture*.21:0;
    body.position.y=drift;
    hood.rotation.y=Math.sin(time*.85)*.18;
    body.visible=action!=='vanish' || cueTime<.16;
    for(const {shoulder,elbow,side} of arms) {
      const reach=side===1 && (action==='catch'||action==='strike');
      shoulder.rotation.x=reach?-.36-gesture*(action==='strike'?1.4:.8):-.25;
      shoulder.rotation.z=reach?side*-.22:side*-.53;
      elbow.rotation.x=reach?-1.05:side===1?-.93:-.76;
      elbow.rotation.z=reach?.17:side*-.29;
    }
    particles.forEach((feather,i)=>{
      feather.visible=action==='vanish';
      if (feather.visible) {
        const angle=i*2.4+cueTime*2;
        const distance=Math.min(2.2,cueTime*2.45)*(.5+i%5*.13);
        feather.position.set(Math.cos(angle)*distance,1.01+i%7*.31+Math.sin(cueTime)*.76,Math.sin(angle)*distance);
        feather.rotation.set(time*2+i,angle,angle*.9);
      }
    });
  }
  update(0);
  return { group,update,dispose };
}

const guilds = [
  { name:'Serpente', cloth:0x213d43, mantle:0x254a4a, trim:0x5f9b77, metal:0x72636a, weapon:'bow' },
  { name:'Lobo de Ferro', cloth:0x323b55, mantle:0x3a4766, trim:0xadb4ce, metal:0x7d89a5, weapon:'sword' },
  { name:'Sol Rubro', cloth:0x742b39, mantle:0x883646, trim:0xdbaf61, metal:0x9b5149, weapon:'fire' },
];

export function criarCacadores(T, parent) {
  const {group,part,joint,dispose} = workshop(T,parent);
  const figures=guilds.map((guild,i)=>{
    const actor=joint(group,(i-1)*2.05,0,i===1?-.48:0);
    actor.name=guild.name;
    const coat=part(actor,'pillar',guild.cloth,[0,1.2,-.075],[.57,1.75,.34]);
    coat.rotation.y=.28;
    part(actor,'pillar',guild.mantle,[0,1.83,.025],[.51,.93,.39]);
    part(actor,'box',guild.metal,[0,1.07,.21],[.85,.13,.34]);
    part(actor,'head',guild.mantle,[0,2.48,0],[.45,.49,.42]);
    part(actor,'head',0x211a29,[0,2.46,.248],[.33,.37,.24]);
    part(actor,'box',guild.trim,[0,2.48,.457],[.35,.045,.02],true);
    const chest=part(actor,'head',0x20212b,[0,1.68,.363],[.23,.229,.063]);
    chest.rotation.z=.09;
    if (guild.weapon==='fire') {
      for(let ray=0;ray<8;ray++) {
        const angle=ray*Math.PI/4;
        const tip=part(actor,'feather',guild.trim,[Math.sin(angle)*.124,1.68+Math.cos(angle)*.124,.415],[.33,.27,1],true);
        tip.rotation.z=-angle;
      }
      part(actor,'head',guild.trim,[0,1.68,.42],[.092,.092,.025],true);
    } else if(guild.weapon==='sword') {
      part(actor,'armor',guild.trim,[0,1.68,.419],[.129,.135,.022],true);
      for(const side of [-1,1]) {
        const ear=part(actor,'feather',guild.trim,[side*.082,1.757,.427],[.27,.19,1],true);
        ear.rotation.z=side*.29;
      }
    } else {
      for(let j=0;j<7;j++) {
        part(actor,'head',guild.trim,[Math.sin(j*.75)*.066,1.59+j*.03,.421],[.036,.034,.016],true);
      }
    }

    for(const side of [-1,1]) {
      part(actor,'armor',guild.metal,[side*.47,2.036,.01],[.22,.25,.278]);
      const sleeve=part(actor,'pillar',guild.cloth,[side*.479,1.617,.034],[.127,.74,.143]);
      sleeve.rotation.z=side*.17;
      part(actor,'head',guild.metal,[side*.56,1.28,.084],[.102,.135,.093]);
      part(actor,'box',guild.metal,[side*.19,.56,.1],[.24,.93,.28]);
      part(actor,'head',0x262330,[side*.193,.126,.183],[.158,.144,.24]);
    }

    const handheld=joint(actor,i===0?-.64:.60,1.25,.2);
    if(guild.weapon==='bow') {
      const curve=[[.05,-.67,0],[-.1,-.47,0],[-.215,-.2,0],[-.25,0,0],[-.215,.25,0],[-.09,.49,0],[.05,.67,0]];
      for(let j=1;j<curve.length;j++) {
        const [ax,ay]=curve[j-1], [bx,by]=curve[j];
        const segment=part(handheld,'box',0x876342,[(ax+bx)/2,(ay+by)/2,0],[.062,Math.hypot(bx-ax,by-ay)+.031,.057]);
        segment.rotation.z=Math.atan2(ax-bx,by-ay);
      }
      part(handheld,'box',0xdad2a0,[.046,0,0],[.019,1.32,.017],true);
    } else if(guild.weapon==='sword') {
      part(handheld,'box',0x8b6856,[0,.11,0],[.093,.37,.088]);
      part(handheld,'box',0xb9b1a2,[0,.3,0],[.46,.088,.106]);
      part(handheld,'box',0xa3adbf,[0,.89,.007],[.254,1.104,.078]);
      part(handheld,'box',0xc6d5e9,[.099,.89,.015],[.046,1.102,.082]);
      const point=part(handheld,'feather',0xa3adbf,[0,1.41,.011],[.9,.57,1]);
      point.rotation.z=Math.PI;
    } else {
      part(handheld,'head',0xffbf66,[0,.24,.014],[.108,.145,.105],true);
      for(let ray=0;ray<4;ray++) {
        part(handheld,'feather',0xe7693d,[(ray-1.5)*.061,.28,.03],[.35,.27,1],true).rotation.z=(ray-1.5)*.47;
      }
    }
    return {actor,handheld,index:i};
  });
  let time=0;
  let progress=0;
  function update(dt, action='idle') {
    time+=dt;
    if (action==='approach') progress=Math.min(1,progress+dt*.92);
    for(const {actor,handheld,index} of figures) {
      actor.position.z=(index===1?-.48:0)+progress*1.22;
      actor.position.y=Math.sin(time*(action==='approach'?9:2)+index*.7)*(action==='approach'?.055:.016);
      actor.rotation.y=(index-1)*-.2+Math.sin(time*1.4+index)*.06;
      handheld.rotation.z=index===1?-.57+progress*.32:index===0?.13:-.26;
      if(index===2) handheld.scale.setScalar(1+Math.sin(time*7)*.12);
    }
  }

  update(0);
  return { group,update,dispose };
}
