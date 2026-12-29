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
const shade = new T.MeshBasicMaterial({ color: 0x344816, transparent: true, opacity: 0.27, depthWrite: false });
const white = 0xfffaf4,
  pink = 0xff8493,
  ink = 0x291722;
function carrot(p: T.Object3D, gold = false) {
  const g = group(p);
  shape(g, gold ? 0xffc000 : 0xff6804, 0, 0, 0, 34, 60, 34, cone);
  shape(g, gold ? 0xffce10 : 0xff7905, 0, 29, 0, 34, 16, 34);
  for (const i of [-1, 0, 1]) {
    shape(g, i ? 0x4ab524 : 0x83dc14, i * 8, 44, 0, 11, i ? 25 : 32, 10).rotation.z = -i * 0.58;
    shape(g, gold ? 0xff9600 : 0xe54600, i === 0 ? 6 : -5, 13 * i + 6, 10 + 3 * i, 10, 2, 3);
  }
  g.rotation.z = -0.49;
  return g;
}
function bunny() {
  const root = group(scene),
    b = group(root),
    head = group(b, 0, 232, 0);
  shape(b, white, 0, 112, 0, 175, 190, 154);
  shape(b, white, 0, 86, -87, 76, 74, 78);
  shape(head, white, 0, 0, 0, 264, 224, 220);
  const feet = [],
    ears = [];
  for (const i of [-1, 1]) {
    const ear = group(head, 52 * i, 73, 0);
    ears.push(ear);
    shape(ear, white, 0, 81, 0, 74, 210, 61);
    shape(ear, pink, 0, 89, 18, 47, 158, 30);
    shape(head, ink, 54 * i, 4, 99, 33, 48, 21);
    shape(head, 0xffffff, 54 * i - 5, 13, 109, 11, 13, 6);
    shape(head, 0xffffff, 54 * i + 5, -6, 109, 5, 5, 4);
    shape(head, 0xff98a1, i * 82, -25, 81, 40, 20, 14).rotation.y = i * 0.55;
    const foot = group(b, i * 57, 42, 18);
    feet.push(foot);
    shape(foot, white, 0, 0, 0, 78, 79, 121);
    shape(foot, 0xffb5ba, 0, -12, 51, 43, 41, 20);
    shape(b, white, i * 69, 122, 57, 62, 107, 65).rotation.z = i * 0.6;
  }
  shape(head, ink, 0, -38, 106, 38, 38, 10);
  shape(head, 0xff636e, 0, -46, 110, 24, 16, 6);
  for (const i of [-1, 1]) shape(head, white, i * 16, -24, 105, 46, 34, 26);
  shape(head, 0xf26775, 0, -13, 120, 23, 15, 12);
  const snack = carrot(b);
  snack.scale.setScalar(2.36);
  snack.position.set(6, 84, 101);
  snack.rotation.z = -1.05;
  for (const i of [-1, 1]) shape(b, white, i * 61, 107 + i * 22, 122, 50, 53, 48);
  return { root, b, head, feet, ears, snack };
}
const rabbit = bunny();
function barn(p: T.Object3D, x: number, z: number) {
  const b = group(p, x, 0, z);
  shape(b, 0xe73225, 0, 57, 0, 180, 114, 132, cube);
  for (let i = -4; i <= 4; i++) shape(b, 0xc22320, i * 20, 53, 67, 3, 106, 3, cube);
  shape(b, 0x542523, 0, 42, 69, 82, 84, 5, cube);
  for (const i of [-1, 1]) {
    shape(b, white, 87 * i, 56, 68, 8, 112, 8, cube);
    shape(b, white, 44 * i, 42, 73, 7, 90, 7, cube);
    for (let k = 0; k < 8; k++) shape(b, 0xe73225, i * (5 + 10 * k), 111, 0, 11, 94 - 12 * k, 132, cube);
    shape(b, 0x354765, 50 * i, 134, 0, 126, 14, 160, cube).rotation.z = -i * 0.53;
    shape(b, white, 50 * i, 134, 80, 126, 9, 6, cube).rotation.z = -i * 0.53;
  }
  shape(b, white, 0, 87, 74, 103, 8, 6, cube);
  shape(b, white, 0, 121, 68, 35, 34, 7, cube);
  shape(b, 0xffb05a, 0, 121, 72, 25, 24, 3, cube);
  return b;
}
const landscape = group(scene),
  field = group(scene),
  garden = group(scene);
let seed = 39;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function tree(p: T.Object3D, x: number, z: number, s: number) {
  const g = group(p, x, 0, z);
  g.scale.setScalar(s);
  shape(g, 0x975338, 0, 47, 0, 19, 94, 19, cylinder);
  shape(g, 0x182143, 0, 111, 0, 97, 145, 92);
  shape(g, 0x183158, -28, 103, 12, 76, 99, 76);
  shape(g, 0x274665, 20, 139, 8, 84, 107, 94);
}
for (let i = 0; i < 14; i++) {
  const x = i * 122 - 130;
  shape(landscape, i % 2 ? 0x473879 : 0x514089, x, -12, -50, 440, 140 + rand() * 152, 100);
  for (let j = 0; j < 4; j++) shape(landscape, 0x121738, x + j * 34, 5, 32, 89, 40 + rand() * 65, 54);
}
for (let i = 0; i < 6; i++) {
  const g = group(landscape, i * 292 - 70, 136 + rand() * 65, -130);
  for (let j = -2; j <= 2; j++) shape(g, 0x59488a, j * 37, 0, 0, 103, 20 + (2 - Math.abs(j)) * 12, 60);
}
for (const x of [18, 96, 562, 616, 1055, 1250, 1312]) tree(landscape, x, 78, 0.53 + rand() * 0.45);
const farm = barn(landscape, 1146, 110);
farm.scale.setScalar(0.68);
farm.rotation.y = -0.37;
function fence(p: T.Object3D, z: number) {
  for (const y of [20, 45]) shape(p, 0x906494, 850, y, z, 2000, 11, 6, cube);
  for (let x = -90; x < 1800; x += 90) shape(p, 0x604265, x, 33, z + 4, 15, 66, 13, rounded);
}
fence(field, -164);
fence(garden, 270);
shape(garden, 0x255261, 640, -6, 1000, 1500, 10, 2500, cube);
for (let i = 0; i < 5; i++) {
  shape(field, i % 2 ? 0x448278 : 0x36756f, 640, -5, (340 + i * 78 - 360) / 0.6, 1500, 10, 130, cube);
}
shape(field, 0x264956, 640, -12, 270, 1500, 20, 1000, cube);
const grass = group(scene);
for (let i = 0; i < 112; i++) {
  const x = rand() * 360;
  shape(grass, rand() < 0.5 ? 0x528e84 : 0x305f63, x, 0.25, rand() * 770 - 146, 5 + rand() * 24, 0.4, 5);
}
for (let i = 0; i < 220; i++) {
  const x = rand() * 1320,
    z = rand() * 1940 + 290,
    h = 10 + rand() * 40;
  const g = group(garden, x, 0, z);
  for (let j = -1; j <= 1; j++)
    shape(g, j ? 0x407478 : 0x478985, j * h * 0.25, h * 0.36, 0, h * 0.23, h, 9).rotation.z = -j * 0.55;
  if (i % 6 === 0) {
    const f = group(g, 0, h, 0);
    f.scale.setScalar(z / 1750 + 0.25);
    const c = i % 18 ? white : 0xffbc00;
    for (let j = 0; j < 6; j++) shape(f, c, Math.sin(j * 1.047) * 13, Math.cos(j * 1.047) * 13, 0, 15, 15, 10);
    shape(f, 0xff9900, 0, 0, 6, 16, 16, 9);
  }
}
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
for (const p of [landscape, garden, field, grass]) batch(p);
for (const color of [0xffb05a, 0xff6804, 0xff7905]) {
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
shape(machine, 0xd53514, -176, 90, 0, 209, 111, 294, rounded);
shape(machine, 0x35485a, -135, 181, 0, 114, 103, 156, rounded);
shape(machine, 0x5f365b, -131, 187, 0, 115, 75, 161, rounded);
shape(machine, 0xf34021, -135, 238, 0, 135, 18, 184, rounded);
shape(machine, 0xffac00, -151, 254, 0, 24, 24, 24, cylinder);
for (const i of [-1, 1]) {
  shape(machine, ink, -161, 55, i * 150, 120, 58, 120, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0xffbe15, -161, 55, i * 180, 73, 10, 73, cylinder).rotation.x = Math.PI / 2;
  shape(machine, 0xfb3d20, -60, 48, i * 336, 106, 16, 94, rounded);
  shape(machine, 0xffe491, -76, 126, i * 123, 30, 26, 34, rounded);
}
shape(machine, 0x3c3341, -52, 32, 0, 68, 34, 672, cube);
for (let z = -330; z <= 330; z += 30) shape(machine, 0xffbc00, -20, 15, z, 19, 53, 18, cone).rotation.z = Math.PI / 2;
for (let i = 0; i < 8; i++)
  shape(reel, i % 2 ? 0xd9230c : 0xff6a00, 33 * Math.sin(i * 0.785), 33 * Math.cos(i * 0.785), 0, 17, 17, 680, cube);
materials.get(0xffe491)!.emissive.setHex(0xffbb33);
const goal = barn(scene, 0, -135);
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
    shape(g, 0xffb21e, 0, 29, 0, 68, 58, 59, rounded);
    for (const i of [-1, 1]) shape(g, 0xa45722, i * 18, 29, 0, 7, 60, 61, rounded);
  } else if (kind === 'mud') {
    shape(g, 0x733b21, 0, 1, 0, 95, 5, 72);
    shape(g, 0xb56130, 14, 4, 0, 32, 2, 11);
  } else {
    shape(g, 0x673b2e, 0, 19, 0, 60, 45, 52);
    for (let i = -2; i <= 2; i++) shape(g, ink, 10 * i, 38, 0, 15, 28, 21, cone).rotation.z = Math.PI - i * 0.27;
    shape(g, 0xffba76, -20, 21, 15, 42, 33, 29);
    shape(g, ink, -39, 21, 19, 13, 12, 12);
    shape(g, ink, -23, 27, 28, 8, 9, 8);
  }
  return g;
}
export const models = ['carrot', 'gold', 'rock', 'mud', 'hay', 'hedgehog'];
const spot = group(scene);
shadow(spot, 0, 0, 284, 138);
const props = group(scene);
for (const [x, z, s] of [
  [692, 1610, 1.58],
  [1154, 1870, 2.1],
  [1220, 1190, 1.1],
]) {
  const c = carrot(props);
  c.position.set(x, 14, z);
  c.scale.setScalar(s);
  c.rotation.z = x === 692 ? 0.65 : -0.62;
}
type Frame = {
  distance: number;
  front: number;
  spin: number;
  goal: number;
  items: { kind: string; y: number; sprite: { x: number; y: number; alpha: number } }[];
  rabbit: { x: number; y: number; visible: boolean; scaleY: number; alpha: number; rotation: number };
};
export function render(t: number, frame?: Frame) {
  const menu = !frame,
    tilt = menu ? 0.18 : 0.6;
  camera.position.set(0, 4000 * tilt, 4000 * Math.sqrt(1 - tilt * tilt));
  camera.rotation.x = -Math.asin(tilt);
  landscape.position.z = menu ? -170 : -260;
  garden.visible = props.visible = menu;
  strip.visible = field.visible = machine.visible = goal.visible = !menu;
  for (const list of pool.values()) for (const g of list) g.visible = false;
  if (frame) {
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
  const { root, b, feet, ears, head, snack } = rabbit,
    r = frame?.rabbit;
  const step = t * (menu ? 2 : 16),
    scale = menu ? 1.08 : 0.239;
  spot.visible = root.visible = !r || (r.visible && r.alpha > 0.5);
  root.position.set(r?.x ?? 901, 0, ((r?.y ?? 601) - 360) / tilt);
  spot.position.copy(root.position);
  spot.scale.setScalar(scale);
  root.scale.set(scale, r ? (scale * r.scaleY) / 0.82 : scale, scale);
  root.rotation.y = menu ? -0.29 : 1.15;
  b.rotation.z = r ? -r.rotation : 0;
  b.position.y = menu ? 6 * Math.sin(step) + 10 : Math.abs(Math.sin(step)) * 44;
  head.rotation.x = menu ? 0.115 : 0.26;
  head.rotation.z = menu ? -0.095 + 0.035 * Math.sin(step) : 0;
  snack.visible = menu;
  feet.forEach((f, i) => {
    const sign = i ? 1 : -1;
    f.position.z = menu ? 27 : 18 + sign * 80 * Math.cos(step);
    f.rotation.x = menu ? -0.26 : sign * 0.75 * Math.sin(step);
    ears[i].rotation.z = -sign * (0.26 + 0.057 * Math.sin(step)) + (menu ? 0.11 : 0.04);
    ears[i].rotation.x = menu ? -0.12 : -0.9 + 0.18 * Math.cos(step);
  });
  updateNight(t, menu);
  renderer.render(scene, camera);
}
