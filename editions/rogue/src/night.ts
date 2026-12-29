import * as T from 'three';

// Three parallax layers at constant screen depth behind the elevated track.
export function night(camera: T.OrthographicCamera) {
  function layer(paint: (c: CanvasRenderingContext2D) => void, z: number) {
    const sheet = document.createElement('canvas');
    sheet.width = 1280;
    sheet.height = 360;
    paint(sheet.getContext('2d')!);
    const map = new T.CanvasTexture(sheet);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = T.RepeatWrapping;
    const skyline = new T.Mesh(
      new T.PlaneGeometry(1280, 360),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    skyline.position.set(640, 180, -z);
    camera.add(skyline);
    return map;
  }
  layer((c) => {
    const g = c.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0, '#0b0925');
    g.addColorStop(0.58, '#6a40b6');
    g.addColorStop(0.87, '#ff6165');
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 360);
    c.fillStyle = '#ff956a';
    c.beginPath();
    c.arc(985, 118, 78, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#763582';
    for (let i = 0; i < 9; i++) c.fillRect(905, 102 + i * 11, 160, 1 + i * 0.7);
    for (let i = 0; i < 230; i++) {
      c.fillStyle = '#ded9ff';
      c.fillRect((i * 67) % 1280, (i * i * 13) % 180, 1.4, 1.4);
    }
  }, 5500);
  let seed = 31;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const city = [0, 1].map((n) =>
    layer(
      (c) => {
        for (let x = 0; x < 1280;) {
          const w = 19 + Math.floor(random() * 49),
            y = 85 + random() * 91 + n * 52;
          c.fillStyle = n ? '#15132c' : '#352360';
          c.fillRect(x, y, w, 300);
          c.fillRect(x + 5, y - 9, w * 0.55, 10);
          c.fillRect(x + 8, y - 38, 2, 34);
          c.fillStyle = '#ff405e';
          c.fillRect(x + 7, y - 40, 4, 4);
          for (let j = 6; j < w - 6; j += 9)
            for (let k = y + 8; k < 256; k += 9) {
              if (random() < 0.54) continue;
              c.fillStyle = random() < 0.15 ? '#ff8b67' : n ? '#5e51bb' : '#9374ef';
              c.fillRect(x + j, k, 5, 2);
            }
          if (random() < 0.3) {
            c.fillStyle = n ? '#08fcd7' : '#f9378c';
            c.fillRect(x, y + 3, 3, 44);
          }
          x += w;
        }
      },
      5300 - n * 100,
    ),
  );
  return (distance: number) => city.forEach((tex, i) => (tex.offset.x = (distance * (i ? 0.27 : 0.1)) / 1280));
}
