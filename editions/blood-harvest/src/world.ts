import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Camera } from '@babylonjs/core/Cameras/camera';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { forest } from './night';

const canvas = document.createElement('canvas');
canvas.id = 'world';
canvas.width = 1280;
canvas.height = 720;
document.body.prepend(canvas);
const updateNight = forest();
const engine = new Engine(canvas, navigator.hardwareConcurrency > 2, {
  alpha: true,
  stencil: true,
  preserveDrawingBuffer: true,
  doNotHandleContextLost: false,
});
const software = /swiftshader|llvmpipe/i.test(engine.getGlInfo().renderer);
engine.setSize(software ? 800 : 1280, software ? 450 : 720);
const scene = new Scene(engine);
scene.useRightHandedSystem = true;
scene.clearColor = new Color4(0, 0, 0, 0);
const camera = new FreeCamera('chase', new Vector3(640, 2400, 3200), scene);
camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
camera.orthoLeft = -640;
camera.orthoRight = 640;
camera.orthoTop = 360;
camera.orthoBottom = -360;
camera.maxZ = 9000;
camera.setTarget(new Vector3(640, 0, 0));
scene.activeCamera = camera;
const sky = new HemisphericLight('ash', new Vector3(0, 1, 0), scene);
sky.diffuse = new Color3(0.81, 0.83, 0.94);
sky.groundColor = new Color3(0.38, 0.21, 0.19);
sky.intensity = 0.87;
const rim = new DirectionalLight('moon', new Vector3(-0.5, -0.6, 0.7), scene);
rim.diffuse = new Color3(1, 0.43, 0.28);
rim.intensity = 0.74;
const frontal = new DirectionalLight('headlights', new Vector3(0.65, -0.4, -0.7), scene);
frontal.intensity = 0.56;
const rootNode = new TransformNode('root', scene);
const cube = 'box',
  rounded = 'box',
  cylinder = 'cylinder',
  cone = 'cone';
function group(parent: TransformNode, x = 0, y = 0, z = 0) {
  const g = new TransformNode('part', scene);
  g.parent = parent;
  g.position.set(x, y, z);
  return g;
}
const templates = new Map<string, Mesh>();
const materials = new Map<number, StandardMaterial>();
function shape(
  parent: TransformNode,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  geo = 'sphere',
) {
  let mat = materials.get(color);
  if (!mat) {
    mat = new StandardMaterial('paint', scene);
    mat.diffuseColor = Color3.FromInts(color >> 16, (color >> 8) & 255, color & 255);
    mat.specularColor = new Color3(0.035, 0.035, 0.035);
    if ([0xff291c, 0xff354b, 0xffbd62, 0xff6804, 0xffc000].includes(color))
      mat.emissiveColor = mat.diffuseColor.scale(0.65);
    materials.set(color, mat);
  }
  let base = templates.get(geo);
  if (!base) {
    base =
      geo === cube
        ? CreateBox('box', { size: 1 }, scene)
        : geo === cylinder || geo === cone
          ? CreateCylinder(
              geo,
              { height: 1, diameterTop: 1, diameterBottom: geo === cone ? 0.04 : 1, tessellation: 12 },
              scene,
            )
          : CreateSphere('oval', { segments: geo === 'stone' ? 2 : 8, diameter: 1 }, scene);
    base.setEnabled(false);
    templates.set(geo, base);
  }
  const mesh = base.clone('part', parent);
  mesh.setEnabled(true);
  mesh.material = mat;
  mesh.position.set(x, y, z);
  mesh.scaling.set(w, h, d);
  return mesh;
}
function shadow(p: TransformNode, x: number, z: number, w: number, d: number) {
  shape(p, 0x151214, x, 1, z, w, 1.4, d);
}
const white = 0xe6d6be,
  ink = 0x130e0e;
function carrot(p: TransformNode, gold = false) {
  const g = group(p);
  shape(g, gold ? 0xffc000 : 0xff6804, 0, 0, 0, 34, 60, 34, cone);
  shape(g, gold ? 0xffce10 : 0xff7905, 0, 29, 0, 34, 16, 34);
  for (const i of [-1, 0, 1]) {
    shape(g, i ? 0x9dab48 : 0x8ba137, i * 8, 44, 0, 11, i ? 25 : 32, 10).rotation.z = -i * 0.58;
    shape(g, gold ? 0xff9600 : 0xe54600, i === 0 ? 6 : -5, 13 * i + 6, 10 + 3 * i, 10, 2, 3);
  }
  g.rotation.z = -0.49;
  return g;
}
function bunny() {
  const root = group(rootNode),
    b = group(root),
    head = group(b, 0, 232, 0);

  shape(b, white, 0, 112, 0, 159, 184, 158);
  shape(b, white, 0, 93, -85, 63, 61, 64);
  shape(head, white, 0, 0, 0, 208, 186, 213);
  shape(head, white, 0, -38, 75, 136, 87, 143);
  shape(head, ink, 0, -30, 143, 39, 22, 17);
  const feet = [],
    ears = [];
  for (const i of [-1, 1]) {
    const ear = group(head, 42 * i, 59, 0);
    ears.push(ear);
    shape(ear, white, 0, 83, 0, 58, 214, 56);
    shape(ear, 0x70231d, 0, 91, 16, 36, 163, 32);
    shape(head, ink, 75 * i, 9, 65, 41, 53, 54);
    shape(head, 0xff291c, 89 * i, 11, 81, 18, 24, 17);
    shape(head, 0xffbd62, 93 * i, 16, 85, 6, 9, 7);
    shape(head, 0x680c06, 79 * i, -13, 70, 7, 44, 9);
    const foot = group(b, i * 50, 35, 8);
    feet.push(foot);
    shape(foot, white, 0, 0, 0, 64, 62, 143);
    shape(foot, 0x775049, 0, -17, 27, 46, 36, 90);
    shape(b, white, i * 69, 110, 43, 51, 110, 66).rotation.z = i * 0.55;
    shape(b, white, i * 59, 78, 87, 52, 55, 78);
  }
  shape(b, 0x981410, 0, 156, 0, 193, 51, 180);
  const scarf = group(b, 0, 155, -58);
  shape(scarf, 0x941610, 0, 0, -92, 26, 38, 190, cube).rotation.x = 0.1;
  shape(scarf, 0x67100c, 0, 0, -83, 18, 21, 179, cube).rotation.x = -0.14;
  return { root, b, feet, ears, head, scarf };
}
const rabbit = bunny();
const field = group(rootNode),
  strip = group(rootNode);
for (let i = 0; i < 5; i++) {
  const z = (340 + 78 * i - 360) / 0.6;
  shape(field, i % 2 ? 0x382f2b : 0x493a31, 640, -6, z, 1500, 12, 130, cube);
  shape(field, 0x261d1e, 640, 0, z - 64, 1500, 1, 3, cube);
}
for (const z of [-163, 648]) shape(field, 0x2a2020, 640, -3, z, 1500, 5, 131, cube);
for (let i = -1; i < 5; i++) {
  const tile = group(strip, i * 360, 0, 0);
  for (let j = 0; j < 5; j++) {
    const z = (340 + j * 78 - 360) / 0.6;
    for (let k = 0; k < 6; k++) {
      const x = 60 * k + j * 3;
      shape(tile, 0x312626, x, 0, z, 2, 1.2, 127, cube);
      shape(tile, 0x5d493b, x + 22, 0, z + ((j * 37 + k * 47) % 110) - 52, 31, 1.3, 2, cube);
    }
  }
  for (const z of [-163, 648]) {
    for (let k = 0; k < 4; k++) {
      const post = shape(tile, 0x291e1a, k * 90, 27, z, 15, z < 0 ? 89 : 48, 16, cube);
      post.rotation.z = Math.sin(k * 4) * 0.12;
    }
    for (const y of [16, 45]) shape(tile, 0x715242, 180, y, z, 360, 10, 7, cube);
  }
  shape(tile, ink, 55, 97, -188, 8, 189, 8, cube);
  shape(tile, ink, 55, 119, -188, 90, 9, 10, cube).rotation.z = -0.1;
  shape(tile, 0xffbd62, 89, 99, -185, 15, 23, 12, cylinder);
  shape(tile, ink, 89, 113, -185, 22, 6, 21, cube);
}

// Bake the repeating timber bridge into a handful of meshes instead of
// issuing a draw call for every nail, post and plank.
function bake(parent: TransformNode) {
  const buckets = new Map<unknown, Mesh[]>();
  for (const piece of parent.getChildMeshes()) {
    if (!(piece instanceof Mesh)) continue;
    if (!buckets.has(piece.material)) buckets.set(piece.material, []);
    buckets.get(piece.material)!.push(piece);
  }
  for (const parts of buckets.values()) {
    if (parts.length < 2) continue;
    const merged = Mesh.MergeMeshes(parts, true, true);
    if (merged) merged.parent = parent;
  }
}
bake(strip);
bake(field);
const machine = group(rootNode),
  reel = group(machine, -54, 49);
shape(machine, 0x852814, -176, 90, 0, 209, 111, 294, rounded);
shape(machine, 0x0b0c1a, -135, 181, 0, 114, 103, 156, rounded);
shape(machine, 0x52150d, -131, 187, 0, 115, 75, 161, rounded);
shape(machine, 0x953517, -135, 238, 0, 135, 18, 184, rounded);
shape(machine, 0xffac00, -151, 254, 0, 24, 24, 24, cylinder);
for (const i of [-1, 1]) {
  shape(machine, ink, -161, 55, i * 150, 120, 58, 120, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0x703022, -161, 55, i * 180, 73, 10, 73, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0x732119, -60, 48, i * 336, 106, 16, 94, rounded);
  shape(machine, 0xffbd62, -76, 126, i * 123, 30, 26, 34, rounded);
}
shape(machine, 0x362f27, -52, 32, 0, 68, 34, 672, cube);
for (let z = -330; z <= 330; z += 30) shape(machine, 0xb6aba0, -20, 15, z, 19, 53, 18, cone).rotation.z = Math.PI / 2;
for (let i = 0; i < 8; i++)
  shape(reel, i % 2 ? 0x170e0a : 0xa2291c, 33 * Math.sin(i * 0.785), 33 * Math.cos(i * 0.785), 0, 17, 17, 680, cube);

for (let j = -5; j <= 5; j++) {
  shape(machine, ink, -112, 171, j * 13, 91, 16, 7, cube);
  shape(machine, 0x7d1008, -35, 16, j * 60, 11, 22, 48, cube);
}
for (let k = 0; k < 8; k++) {
  shape(machine, 0x331618, -137, 247, -63 + k * 18, 78, 2, 6, cube);
  shape(machine, 0x451718, -95, 53, 45 * k - 156, 7, 67, 13, cube);
}
for (let k = -4; k <= 4; k++) {
  shape(reel, 0x342327, 0, 0, k * 72, 88, 9, 88, cylinder).rotation.x = Math.PI / 2;
}
bake(reel);
const goal = group(rootNode, 0, 0, -145);
shape(goal, ink, 0, 95, 0, 213, 204, 120, cube);
for (const i of [-1, 1]) shape(goal, 0xffbd62, i * 85, 88, 64, 9, 174, 10, cube);
shape(goal, 0xffbd62, 0, 175, 64, 180, 9, 10, cube);
for (let j = -4; j <= 4; j++) shape(goal, 0xffbd62, j * 16, 136, 68, 8, 28, 8, cube).rotation.z = -0.45;

const pool = new Map<string, TransformNode[]>();
function object(kind: string) {
  const g = group(rootNode);
  shadow(g, 0, 0, 67, 44);
  if (kind === 'carrot' || kind === 'gold') {
    const c = carrot(g, kind === 'gold');
    c.scaling.setAll(0.78);
    c.position.y = 33;
  } else if (kind === 'rock') {
    shape(g, 0xab9f92, 0, 20, 0, 69, 53, 65, 'stone').rotation.z = 0.22;
  } else if (kind === 'hay') {
    shape(g, 0xb06e2e, 0, 29, 0, 68, 58, 59, rounded);
    for (const i of [-1, 1]) shape(g, 0x171526, i * 18, 29, 0, 7, 60, 61, rounded);
  } else if (kind === 'mud') {
    shape(g, 0x250406, 0, 1, 0, 95, 5, 72);
    shape(g, 0x913326, 14, 4, 0, 32, 2, 11);
  } else {
    shape(g, 0x443938, 0, 10, 0, 80, 14, 66, cylinder);
    shape(g, 0xff354b, 0, 18, 0, 34, 6, 34, cylinder);
    for (let j = 0; j < 10; j++) {
      const angle = (Math.PI * j) / 5;
      shape(g, 0xcebaa0, 32 * Math.cos(angle), 31, 24 * Math.sin(angle), 14, 33, 12, cone).rotation.z =
        Math.PI + 0.23 * Math.cos(angle);
    }
  }
  return g;
}
export const models = ['carrot', 'gold', 'rock', 'mud', 'hay', 'hedgehog'];
const spot = group(rootNode);
shadow(spot, 0, 0, 284, 138);
type Frame = {
  distance: number;
  front: number;
  spin: number;
  goal: number;
  items: { kind: string; y: number; sprite: { x: number; y: number; alpha: number } }[];
  rabbit: { x: number; y: number; visible: boolean; scaleY: number; alpha: number; rotation: number };
};
export function render(t: number, frame: Frame) {
  const tilt = 0.6;

  for (const list of pool.values()) for (const g of list) g.setEnabled(false);
  strip.position.x = -(frame.distance % 360);
  machine.position.set(frame.front, 0, 226);
  reel.rotation.z = -frame.spin;
  goal.position.x = frame.goal;
  for (const { kind, sprite, y } of frame.items) {
    if (sprite.x > 1340 || sprite.alpha < 0.5 || !models.includes(kind)) continue;
    if (!pool.has(kind)) pool.set(kind, []);
    const list = pool.get(kind)!;
    let g = list.find((o) => !o.isEnabled());
    if (!g) {
      g = object(kind);
      list.push(g);
    }
    g.setEnabled(true);
    g.position.set(sprite.x, 0, (y - 360) / tilt);
    if (kind === 'carrot' || kind === 'gold') g.getChildTransformNodes(true)[1].position.y = 34 + y - sprite.y;
  }
  const { root, b, feet, ears, head, scarf } = rabbit,
    r = frame.rabbit;
  const step = frame.distance * 0.052 + t * 1.6,
    scale = 0.258;
  root.setEnabled(r.visible && r.alpha > 0.5);
  spot.setEnabled(root.isEnabled());
  root.position.set(r.x, 0, (r.y - 360) / tilt);
  spot.position.copyFrom(root.position);
  spot.scaling.setAll(scale);
  root.scaling.set(scale, (scale * r.scaleY) / 0.82, scale);
  root.rotation.y = 1.1;
  b.rotation.z = -r.rotation;
  b.position.y = Math.abs(Math.sin(step)) * 39;
  head.rotation.x = 0.25;
  scarf.rotation.x = 0.17 * Math.cos(step);
  feet.forEach((f, i) => {
    const sign = i ? 1 : -1;
    f.position.z = 18 + sign * 84 * Math.cos(step);
    f.rotation.x = sign * 0.76 * Math.sin(step);
    ears[i].rotation.z = -sign * 0.31;
    ears[i].rotation.x = -1 + 0.16 * Math.cos(step);
  });
  updateNight(frame.distance);
  scene.render();
}
