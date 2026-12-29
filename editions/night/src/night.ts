import * as T from 'three';

// Camera-space layers keep the moon round at both camera elevations.
export function night(camera: T.OrthographicCamera) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, '#110e3d');
  sky.addColorStop(0.58, '#593991');
  sky.addColorStop(1, '#e28a96');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  function circle(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  for (let i = 0; i < 150; i++) {
    const x = (i * 139.1) % 1280,
      y = (i * i * 31.7) % 265;
    circle(x, y, i % 7 ? 1 : 2, '#faf1ffcc');
    if (i % 13 === 0) {
      ctx.fillRect(x - 5, y - 0.5, 10, 1);
      ctx.fillRect(x - 0.5, y - 5, 1, 10);
    }
  }
  const halo = ctx.createRadialGradient(690, 91, 62, 690, 91, 172);
  halo.addColorStop(0, '#ffdea386');
  halo.addColorStop(1, '#ffdea300');
  ctx.fillStyle = halo;
  ctx.fillRect(500, 0, 380, 280);
  circle(690, 91, 64, '#fff6ca');
  for (const [x, y, r] of [
    [661, 62, 12],
    [647, 85, 6],
    [715, 120, 14],
    [698, 134, 5],
    [722, 54, 8],
  ])
    circle(x, y, r, '#f5dfac');
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  const backdrop = new T.Mesh(new T.PlaneGeometry(1280, 720), new T.MeshBasicMaterial({ map: texture }));
  backdrop.position.set(640, 0, -5400);
  camera.add(backdrop);
  const dark = new T.MeshBasicMaterial({ color: 0x100c27, side: T.DoubleSide });
  const wing = new T.Shape();
  wing.moveTo(0, 0);
  wing.quadraticCurveTo(13, 21, 34, 13);
  wing.quadraticCurveTo(23, 9, 24, -3);
  wing.quadraticCurveTo(14, 3, 12, -9);
  wing.quadraticCurveTo(6, -5, 0, -13);
  const wingGeo = new T.ShapeGeometry(wing);
  const bats = [0, 1, 2].map(() => {
    const bat = new T.Group();
    camera.add(bat);
    for (const dir of [-1, 1]) {
      const w = new T.Mesh(wingGeo, dark);
      w.scale.x = dir;
      bat.add(w);
      const ear = new T.Mesh(new T.ConeGeometry(3, 10, 5), dark);
      ear.position.set(dir * 3, 3, 0);
      bat.add(ear);
    }
    const body = new T.Mesh(new T.SphereGeometry(5, 10, 8), dark);
    body.scale.y = 1.6;
    body.position.y = -5;
    bat.add(body);
    return bat;
  });
  const haze = document.createElement('canvas');
  haze.width = haze.height = 128;
  const h = haze.getContext('2d')!,
    gradient = h.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'white');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  h.fillStyle = gradient;
  h.fillRect(0, 0, 128, 128);
  const glow = new T.CanvasTexture(haze);
  function mist(width: number, height: number, color: number, opacity: number) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({ map: glow, color, opacity, depthWrite: false, blending: T.AdditiveBlending }),
    );
    sprite.scale.set(width, height, 1);
    camera.add(sprite);
    return sprite;
  }
  const fog = Array.from({ length: 8 }, () => mist(590, 75, 0xccaaff, 0.19));
  const eyes = [55, 606, 1025, 1228].map((x) => {
    const pair = new T.Group();
    camera.add(pair);
    pair.position.x = x;
    for (const dir of [-1, 1]) {
      const eye = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: 0xffe34e }));
      eye.scale.set(7, 4, 1);
      eye.rotation.z = 0.38 * dir;
      eye.position.x = dir * 10;
      pair.add(eye);
      const light = mist(46, 27, 0xff7900, 0.68);
      light.position.x = dir * 10;
      pair.add(light);
    }
    return pair;
  });
  return (time: number, menu: boolean) => {
    texture.offset.x = menu ? 0 : 330 / 1280;
    backdrop.position.y = menu ? 0 : 24;
    bats.forEach((bat, i) => {
      bat.visible = menu || i !== 1;
      bat.position.set(
        [625, 722, 1070][i] + 55 * Math.sin(time * 0.58 + i),
        (menu ? 223 : 286) + i * 17 + 10 * Math.sin(time * 2 + i),
        -4600,
      );
      bat.scale.setScalar([0.78, 0.49, 0.65][i]);
      bat.rotation.z = 0.19 * Math.cos(time + i);
      bat.children[0].rotation.x = bat.children[2].rotation.x = 1.25 * Math.sin(time * 6 + i);
    });
    fog.forEach((s, i) =>
      s.position.set(
        i * 200 - 55 + 90 * Math.sin(time * 0.19 + i),
        (menu ? 11 : 120) + 15 * Math.sin(i * 3 + time * 0.4),
        -3870,
      ),
    );
    eyes.forEach((pair, i) => {
      pair.position.setX([55, 606, 1025, 1228][i] + 2 * Math.sin(time + i));
      pair.position.setY((menu ? 56 : 149) + (i % 2) * 6);
      pair.position.z = -3950;
      pair.scale.y = (time + i * 1.3) % 5 < 0.14 ? 0.05 : 1;
    });
  };
}
