import { criarCapsula } from './capsula-model.js';
import { criarMotor } from './capsula-motor.js';

function drawSketch() {
  const paper = document.createElement('canvas');
  paper.width = 360;
  paper.height = 480;
  const pen = paper.getContext('2d');
  pen.fillStyle = '#eed9b4';
  pen.fillRect(0, 0, 360, 480);
  pen.strokeStyle = '#84684b55';
  for (let y = 32; y < 480; y += 29) {
    pen.beginPath();
    pen.moveTo(0, y);
    pen.lineTo(360, y + 2);
    pen.stroke();
  }
  pen.fillStyle = '#d99555';
  pen.beginPath();
  pen.arc(178, 179, 97, 0, Math.PI * 2);
  pen.fill();
  pen.beginPath();
  pen.moveTo(61, 400);
  pen.quadraticCurveTo(67, 310, 115, 269);
  pen.quadraticCurveTo(91, 179, 174, 99);
  pen.quadraticCurveTo(250, 141, 249, 249);
  pen.quadraticCurveTo(295, 295, 299, 401);
  pen.closePath();
  pen.lineWidth = 5;
  pen.strokeStyle = '#4b3132';
  pen.fillStyle = '#423440';
  pen.fill();
  pen.stroke();
  pen.fillStyle = '#28242e';
  pen.beginPath();
  pen.ellipse(182, 216, 47, 60, -.11, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = '#f0bb63';
  pen.fillRect(159, 216, 13, 4);
  pen.fillRect(190, 216, 13, 4);
  pen.strokeStyle = '#bd8e63';
  pen.lineWidth = 3;
  pen.beginPath();
  pen.moveTo(117, 271);
  pen.quadraticCurveTo(169, 320, 249, 253);
  pen.stroke();
  return paper;
}

export function createBedroom(T, group, addStatic, makePropGroup) {
  const box = (color, pos, size, lit) => addStatic('box', color, pos, size, lit);
  box(0x36304f, [0, 2.9, -4.5], [13.3, 5.8, .25]);
  box(0x39304a, [-6.6, 2.9, .5], [.25, 5.8, 10]);
  box(0x27253b, [6.6, 2.9, .5], [.25, 5.8, 10]);
  for (const y of [.25, 5.63]) box(0x665570, [0, y, -4.32], [13, .15, .15]);
  for (let i = -10; i <= 10; i++) {
    box(i % 3 === 0 ? 0x514050 : 0x493a4b, [i * .64, .014, .45], [.62, .028, 9.7]);
  }
  addStatic('sphere', 0x84605b, [1.05, .036, .4], [3.1, .025, 2.15]);
  addStatic('sphere', 0x61334e, [1.05, .047, .4], [2.98, .025, 2.03]);

  const windowX = .9;
  box(0x788cdd, [windowX, 3.36, -4.326], [4.54, 2.72, .09], true);
  box(0x334371, [windowX, 3.39, -4.255], [4.36, 2.55, .07], true);
  addStatic('sphere', 0xffeec1, [2.33, 2.95, -4.19], [.33, .33, .03], true);
  for (const [x, y] of [[-.9, 4.3], [-.3, 3.74], [.4, 4.25], [1.49, 4.05], [2.84, 4.18]]) {
    addStatic('sphere', 0xd2dcf6, [x, y, -4.19], [.033, .033, .018], true);
  }
  box(0x665678, [windowX, 3.42, -4.13], [.095, 2.61, .1]);
  box(0x665678, [windowX, 3.42, -4.13], [4.4, .095, .1]);
  box(0x8e6552, [windowX, 4.95, -3.96], [5.9, .08, .12]);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    box(i % 2 ? 0x6c2e42 : 0x8a3c4e, [windowX + side * (2.29 + i * .15), 3.15, -3.97], [.16, 3.55, .23]);
  }
  for (let i = 0; i < 16; i++) {
    const x = -6.1 + i * .305;
    const y = 4.94 - Math.sin(i / 15 * Math.PI) * .38;
    addStatic('sphere', 0xffcd83, [x, y, -4.22], [.05, .06, .05], true);
  }

  box(0x5d3e43, [-4.47, .52, -2.45], [2.25, 1.04, 3.37]);
  box(0x624145, [-4.47, 1.03, -4.02], [2.29, 2.06, .17]);
  box(0x68769c, [-4.47, 1.13, -2.45], [2.24, .29, 3.3]);
  box(0x344893, [-4.47, 1.27, -2.01], [2.27, .2, 2.4]);
  box(0x5069b7, [-4.47, 1.34, -2.88], [2.28, .12, .49]);
  box(0xbaa6b8, [-4.47, 1.36, -3.46], [1.57, .28, .72]);

  box(0x755047, [4.5, 1.22, -2.85], [2.55, .2, 1.35]);
  for (const x of [3.45, 5.55]) for (const z of [-3.39, -2.28]) {
    box(0x543b3e, [x, .61, z], [.14, 1.22, .14]);
  }
  box(0x684b49, [4.49, 1.02, -2.22], [2.04, .23, .08]);
  for (let i = 0; i < 3; i++) {
    box([0xa16b52, 0x67799c, 0xa38094][i], [5.29, 1.36 + i * .082, -3], [.59, .08, .45]).rotation.y = i * .15;
  }
  box(0x2a222c, [5.44, 1.68, -3.3], [.07, .76, .07]);
  addStatic('cone', 0xbe823f, [5.44, 2.09, -3.3], [.53, .38, .53]);
  addStatic('sphere', 0xffc983, [5.44, 1.94, -3.3], [.15, .12, .15], true);
  const lamp = new T.PointLight(0xffbd73, 7, 5);
  lamp.position.set(5.34, 1.94, -3.18);
  group.add(lamp);

  const drawing = makePropGroup('desenho', -2.83, -4.15);
  drawing.part('box', 0x5c4346, [0, 3.08, -.04], [.85, 1.13, .09]);
  const paper = drawSketch();
  const paperTexture = new T.CanvasTexture(paper);
  paperTexture.colorSpace = T.SRGBColorSpace;
  const paperMesh = new T.Mesh(new T.PlaneGeometry(.74, .99), new T.MeshBasicMaterial({ map: paperTexture }));
  paperMesh.position.set(0, 3.08, .014);
  paperMesh.rotation.z = -.05;
  drawing.group.add(paperMesh);

  const apron = makePropGroup('avental', -5.67, -4.08);
  apron.part('box', 0x9d714e, [0, 3.71, -.11], [.88, .09, .16]);
  apron.part('box', 0xa64a32, [0, 2.71, 0], [.71, 1.17, .105]);
  apron.part('box', 0xb65835, [0, 3.24, .006], [.5, .52, .111]);
  apron.part('box', 0x773b2d, [0, 2.62, .065], [.41, .28, .05]);
  apron.part('box', 0xc46a43, [0, 3.56, .009], [.12, .28, .08]);
  apron.part('box', 0xe6bb90, [0, 3.19, .07], [.18, .13, .026]);

  const cap = makePropGroup('formatura', 3.72, -2.8);
  cap.part('trunk', 0x212336, [0, 1.48, 0], [.28, .29, .28]);
  cap.part('box', 0x2c2d44, [0, 1.65, 0], [.72, .067, .72]).rotation.y = Math.PI / 4;
  cap.part('box', 0xeda94d, [.28, 1.49, .18], [.038, .29, .037]).rotation.z = -.33;

  const pod = makePropGroup('capsula', 1.08, .32);
  pod.group.scale.setScalar(1.42);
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

  return {
    capsule: pod.group,
    poseCapsule,
    drawingUrl: paper.toDataURL(),
    points: [
      { id: 'desenho', mesh: drawing.group },
      { id: 'avental', mesh: apron.group },
      { id: 'formatura', mesh: cap.group },
      { id: 'capsula', mesh: pod.group },
    ],
    blocks(x, z) {
      return (x < -3.2 && x > -5.75 && z < -.68) ||
        (x > 3.04 && x < 5.94 && z > -3.74 && z < -2.04) ||
        (Math.abs(x - pod.group.position.x) < 2.43 && Math.abs(z - pod.group.position.z) < 1.07);
    },
    dispose() {
      const resources = new Set([paperTexture, paperMesh.material, paperMesh.geometry, motor.matId]);
      pod.group.traverse(obj => {
        if (obj.geometry) resources.add(obj.geometry);
        if (obj.material) {
          resources.add(obj.material);
          if (obj.material.map) resources.add(obj.material.map);
        }
      });
      resources.forEach(resource => resource.dispose());
    },
  };
}
