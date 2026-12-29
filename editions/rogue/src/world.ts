import { night } from './night';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const renderer = new T.WebGLRenderer({ antialias: navigator.hardwareConcurrency > 2, alpha: true });
const gl = renderer.getContext();
const info = gl.getExtension('WEBGL_debug_renderer_info');
const software = info && /SwiftShader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
renderer.setPixelRatio(software ? 0.625 : 1);
renderer.setSize(1280, 720, false);
renderer.domElement.id = 'world';
document.body.prepend(renderer.domElement);
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(0, 1280, 360, -360, 1, 10000);
scene.add(camera);
const updateNight = night(camera);
const sun = new T.DirectionalLight(0xdae1ff, 2.1);
sun.position.set(-4, 8, 4);
scene.add(sun, new T.HemisphereLight(0xd9ceff, 0xaa90ec, 1.81));
const detail = new T.SphereGeometry(1, 8, 6),
  sphere = new T.SphereGeometry(1, 18, 14),
  cube = new T.BoxGeometry(),
  rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
const cone = new T.CylinderGeometry(0.5, 0.07, 1, 16),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 24);
const materials = new Map<number, T.MeshLambertMaterial>();
function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function shape(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  geo: T.BufferGeometry = sphere,
) {
  if (!materials.has(c)) materials.set(c, new T.MeshLambertMaterial({ color: c }));
  const m = new T.Mesh(geo, materials.get(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d).multiplyScalar(geo === sphere ? 0.5 : 1);
  p.add(m);
  return m;
}
function shadow(p: T.Object3D, x: number, z: number, w: number, d: number) {
  const m = shape(p, 0, x, 1, z, w, 1, d);
  (m as T.Mesh).material = shade;
}
const shade = new T.MeshBasicMaterial({ color: 0x030312, transparent: true, opacity: 0.64, depthWrite: false });
const white = 0xfffaf4,
  pink = 0x6445ca,
  ink = 0x111023;
function carrot(p: T.Object3D, gold = false) {
  const g = group(p);
  shape(g, gold ? 0xffc000 : 0xff6804, 0, 0, 0, 34, 60, 34, cone);
  shape(g, gold ? 0xffce10 : 0xff7905, 0, 29, 0, 34, 16, 34);
  for (const i of [-1, 0, 1]) {
    shape(g, i ? 0x96ed00 : 0xcaff18, i * 8, 44, 0, 11, i ? 25 : 32, 10).rotation.z = -i * 0.58;
    shape(g, gold ? 0xff9600 : 0xe54600, i === 0 ? 6 : -5, 13 * i + 6, 10 + 3 * i, 10, 2, 3);
  }
  g.rotation.z = -0.49;
  return g;
}
function bunny() {
  const root = group(scene),
    b = group(root),
    head = group(b, 0, 232, 0);

  const lime = 0xcaff18,
    red = 0xff291c;
  const facet = new T.DodecahedronGeometry(0.54);
  shape(b, ink, 0, 120, 0, 160, 202, 144, facet);
  shape(b, white, 0, 84, -80, 64, 61, 66, facet);
  shape(head, white, 0, 0, 0, 241, 208, 210, facet);
  shape(head, ink, 0, 0, 76, 237, 76, 87, rounded);
  shape(head, ink, 0, -49, 88, 151, 92, 101, facet);
  for (let j = 0; j < 3; j++) shape(head, 0x8065c8, 0, -45 - j * 11, 137 - j * 2, 53 - j * 6, 5, 6, cube);
  const feet = [],
    ears = [];
  for (const i of [-1, 1]) {
    const ear = group(head, 48 * i, 64, 0);
    ears.push(ear);
    shape(ear, white, 0, 77, 0, 61, 211, 54, facet);
    shape(ear, pink, 0, 81, 18, 33, 155, 25, facet);
    shape(ear, ink, 0, 105, 0, 64, 17, 57, cube);
    shape(head, lime, 53 * i, 0, 122, 70, 19, 10, cube).rotation.z = i * 0.32;
    shape(head, ink, i * 116, 1, 16, 63, 106, 108, facet);
    shape(head, lime, i * 145, 2, 16, 8, 47, 19, cube).rotation.x = 0.45;
    const foot = group(b, i * 52, 37, 8);
    feet.push(foot);
    shape(foot, ink, 0, 0, 0, 69, 67, 133, rounded);
    shape(foot, lime, 0, -26, 0, 72, 17, 139, rounded);
    shape(b, 0x453596, i * 68, 117, 43, 51, 110, 66, facet).rotation.z = i * 0.54;
    shape(b, ink, i * 60, 84, 82, 61, 62, 54, facet);
  }
  shape(b, red, 0, 156, 0, 201, 60, 182, facet);
  const scarf = group(b, 0, 155, -58);
  shape(scarf, red, 0, 0, -98, 33, 51, 214, cube).rotation.x = 0.11;
  shape(scarf, 0xff5532, 0, 0, -122, 23, 20, 255, cube).rotation.x = -0.14;
  return { root, b, feet, ears, head, scarf };
}
const rabbit = bunny();
const field = group(scene),
  grass = group(scene);
for (let i = 0; i < 5; i++) {
  const z = (340 + 78 * i - 360) / 0.6;
  shape(field, i % 2 ? 0x343451 : 0x42435e, 640, -6, z, 1600, 12, 130, cube);
  shape(field, 0x79748a, 640, 0, z - 64, 1600, 1, 2, cube);
  for (let x = 0; x < 360; x += 90) {
    shape(grass, 0x9898ae, x + 22, 1, z - 64, 44, 2, 4, cube);
    shape(grass, 0x282b49, x, 0, z, 2, 1, 128, cube);
  }
  for (let j = 0; j < 2; j++)
    shape(grass, 0x686688, 165, 1, z + (j ? 10 : -10), 6, 1, 27, cube).rotation.y = j ? -0.83 : 0.83;
}
for (const z of [-147, 644]) {
  shape(field, 0x16152c, 640, 0, z, 1600, 22, 93, cube);
  shape(field, 0x13ffe3, 640, 12, z, 1600, 3, 6, cube);
  for (let x = 0; x < 360; x += 20) shape(grass, 0x886adc, x, 13, z + 16, 10, 2, 17, cube).rotation.y = 0.52;
}
for (let x = 0; x < 360; x += 90) {
  shape(grass, ink, x, 30, -165, 8, 87, 9, cube);
  shape(grass, 0xff354b, x, 74, -165, 9, 10, 10, cube);
}
shape(field, 0x272443, 640, 64, -165, 1600, 10, 11, cube);
shape(field, 0x7851ff, 640, 66, -158, 1600, 4, 3, cube);
for (let j = 0; j < 3; j++) shape(grass, 0xcaff18, 135 + 20 * j, 40, -160, 11, 30, 7, cube).rotation.z = -0.42;
// Batch repeating static details by geometry and material.
function batch(p: T.Group) {
  p.updateMatrixWorld(true);
  const sets = new Map<string, T.Mesh[]>();
  p.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const key = o.geometry.uuid + o.material.uuid;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key)!.push(o);
  });
  p.clear();
  for (const a of sets.values()) {
    const mesh = new T.InstancedMesh(a[0].geometry === sphere ? detail : a[0].geometry, a[0].material, a.length);
    a.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
    p.add(mesh);
  }
}
for (const p of [field, grass]) batch(p);
for (const color of [0xcaff18, 0xff291c, 0x13ffe3, 0xff354b, 0x7851ff]) {
  const mat = materials.get(color)!;
  mat.emissive.setHex(color);
  mat.emissiveIntensity = 0.58;
}
const strip = group(scene);
for (let i = -1; i <= 4; i++) {
  const tile = grass.clone();
  tile.position.x = i * 360;
  strip.add(tile);
}
scene.remove(grass);
const machine = group(scene),
  reel = group(machine, -54, 49);
shape(machine, 0x221f3d, -176, 90, 0, 209, 111, 294, rounded);
shape(machine, 0x0b0c1a, -135, 181, 0, 114, 103, 156, rounded);
shape(machine, 0xff354b, -131, 187, 0, 115, 75, 161, rounded);
shape(machine, 0x544979, -135, 238, 0, 135, 18, 184, rounded);
shape(machine, 0xffac00, -151, 254, 0, 24, 24, 24, cylinder);
for (const i of [-1, 1]) {
  shape(machine, ink, -161, 55, i * 150, 120, 58, 120, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0xff354b, -161, 55, i * 180, 73, 10, 73, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0x231736, -60, 48, i * 336, 106, 16, 94, rounded);
  shape(machine, 0xff354b, -76, 126, i * 123, 30, 26, 34, rounded);
}
shape(machine, 0x3c3341, -52, 32, 0, 68, 34, 672, cube);
for (let z = -330; z <= 330; z += 30) shape(machine, 0xe0edf8, -20, 15, z, 19, 53, 18, cone).rotation.z = Math.PI / 2;
for (let i = 0; i < 8; i++)
  shape(reel, i % 2 ? 0x141522 : 0xff354b, 33 * Math.sin(i * 0.785), 33 * Math.cos(i * 0.785), 0, 17, 17, 680, cube);
materials.get(0xff354b)!.emissive.setHex(0xff142e);
for (let j = -5; j <= 5; j++) {
  shape(machine, ink, -112, 171, j * 13, 91, 16, 7, cube);
  shape(machine, 0xff354b, -35, 16, j * 60, 11, 22, 48, cube);
}
const goal = group(scene, 0, 0, -145);
shape(goal, ink, 0, 95, 0, 213, 204, 120, cube);
for (const i of [-1, 1]) shape(goal, 0xcaff18, i * 85, 88, 64, 9, 174, 10, cube);
shape(goal, 0xcaff18, 0, 175, 64, 180, 9, 10, cube);
for (let j = -4; j <= 4; j++) shape(goal, 0x13ffe3, j * 16, 136, 68, 8, 28, 8, cube).rotation.z = -0.45;

const pool = new Map<string, T.Group[]>();
function object(kind: string) {
  const g = group(scene);
  shadow(g, 0, 0, 67, 44);
  if (kind === 'carrot' || kind === 'gold') {
    const c = carrot(g, kind === 'gold');
    c.scale.setScalar(0.78);
    c.position.y = 33;
  } else if (kind === 'rock') {
    shape(g, 0xa890ad, 0, 20, 0, 69, 53, 65, new T.DodecahedronGeometry(0.5)).rotation.z = 0.22;
  } else if (kind === 'hay') {
    shape(g, 0xe8560a, 0, 29, 0, 68, 58, 59, rounded);
    for (const i of [-1, 1]) shape(g, 0x171526, i * 18, 29, 0, 7, 60, 61, rounded);
  } else if (kind === 'mud') {
    shape(g, 0x08061c, 0, 1, 0, 95, 5, 72);
    shape(g, 0x654a9e, 14, 4, 0, 32, 2, 11);
  } else {
    shape(g, ink, 0, 28, 0, 70, 46, 54, rounded);
    shape(g, 0xff354b, 0, 34, 26, 52, 10, 8, cube);
    for (const i of [-1, 1]) shape(g, 0xd1d7ec, i * 35, 34, 0, 18, 18, 58, cube);
  }
  return g;
}
export const models = ['carrot', 'gold', 'rock', 'mud', 'hay', 'hedgehog'];
const spot = group(scene);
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
  camera.position.set(0, 2400, 3200);
  camera.rotation.x = -Math.asin(tilt);
  for (const list of pool.values()) for (const g of list) g.visible = false;
  {
    field.position.x = -(frame.distance % 90);
    strip.position.x = -(frame.distance % 360);
    machine.position.set(frame.front, 0, 226);
    reel.rotation.z = -frame.spin;
    goal.position.x = frame.goal;
    for (const { kind, sprite, y } of frame.items) {
      if (sprite.x > 1340 || sprite.alpha < 0.5 || !models.includes(kind)) continue;
      if (!pool.has(kind)) pool.set(kind, []);
      const list = pool.get(kind)!;
      let g = list.find((o) => !o.visible);
      if (!g) {
        g = object(kind);
        list.push(g);
      }
      g.visible = true;
      g.position.set(sprite.x, 0, (y - 360) / tilt);
      if (kind === 'carrot' || kind === 'gold') g.children[1].position.y = 34 + y - sprite.y;
    }
  }
  const { root, b, feet, ears, head, scarf } = rabbit,
    r = frame.rabbit;
  const step = frame.distance * 0.052 + t * 1.6,
    scale = 0.258;
  spot.visible = root.visible = r.visible && r.alpha > 0.5;
  root.position.set(r.x, 0, (r.y - 360) / tilt);
  spot.position.copy(root.position);
  spot.scale.setScalar(scale);
  root.scale.set(scale, (scale * r.scaleY) / 0.82, scale);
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
  renderer.render(scene, camera);
}
