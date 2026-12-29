type Context = CanvasRenderingContext2D;
function randomSource(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function disc(c: Context, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function trees(c: Context, base: number, height: number, count: number, color: string, seed: number) {
  const random = randomSource(seed);
  c.strokeStyle = color;
  c.lineCap = 'round';
  function branch(x: number, y: number, angle: number, length: number, width: number, depth: number) {
    const u = x + Math.sin(angle) * length,
      v = y - Math.cos(angle) * length;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
    if (depth > 0) {
      branch(u, v, angle + random() * 0.54 - 0.27, length * (0.77 + random() * 0.2), width * 0.71, depth - 1);
      branch(
        u,
        v,
        angle + (random() < 0.5 ? 1 : -1) * (0.35 + random() * 0.94),
        length * 0.71,
        width * 0.54,
        depth - 1,
      );
    }
  }
  for (let i = 0; i < count; i++)
    branch(
      ((i + random()) * 1280) / count,
      base,
      random() * 0.44 - 0.22,
      height * (0.14 + random() * 0.18),
      height * (0.014 + random() * 0.036),
      6,
    );
}
function sky(c: Context, menu: boolean) {
  const h = menu ? 720 : 300,
    random = randomSource(791);
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [k, v] of [
    [0, '#100e10'],
    [0.32, '#7c1d16'],
    [0.56, '#da4125'],
    [1, '#0c0909'],
  ] as const)
    g.addColorStop(k, v);
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, h);
  const x = menu ? 898 : 1012,
    y = menu ? 300 : 115,
    r = menu ? 244 : 88;
  c.save();
  c.shadowColor = '#ff4124';
  c.shadowBlur = 65;
  disc(c, x, y, r, '#ffb16b');
  c.restore();
  c.save();
  c.clip();
  for (let i = 0; i < 2000; i++)
    disc(c, x + (random() - 0.5) * r * 2, y + (random() - 0.5) * r * 2, r * random() * 0.08, '#9b13040a');
  c.restore();
  for (let i = 0; i < 80; i++) {
    c.fillStyle = 'rgba(40,8,7,' + random() * 0.17 + ')';
    c.beginPath();
    c.ellipse(random() * 1280, random() * h, random() * 290, random() * h * 0.021, -0.08, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 11; i++) {
    c.save();
    c.translate(x - r * 1.24 + random() * r * 1.4, y - r * 0.35 - r * random() * 0.55);
    c.scale(r / 230, r / 230);
    c.rotate(random() - 0.5);
    c.fillStyle = '#1b1010';
    c.fill(new Path2D('M0 0Q-5 -9 -21 -7Q-8 -5 0 5Q8 -6 21 -10Q8 -11 0 0'));
    c.restore();
  }
  trees(c, h, h * 0.64, 52, '#36100fd4', 44);
  trees(c, h, h * 0.51, 24, '#1d0d0e', 57);
}
function grain(c: Context, h: number) {
  const random = randomSource(842),
    image = c.getImageData(0, 0, 1280, h);
  for (let j = 0; j < image.data.length; j += 4) {
    const d = (random() - 0.5) * 24;
    for (let k = 0; k < 3; k++) image.data[j + k] += d;
  }
  c.putImageData(image, 0, 0);
}
export function cover(c: Context) {
  sky(c, true);
  trees(c, 760, 680, 8, '#0e0909', 15);
  const edge = c.createLinearGradient(0, 0, 785, 0);
  edge.addColorStop(0, '#090809');
  edge.addColorStop(0.52, '#0c090afc');
  edge.addColorStop(1, '#12090800');
  c.fillStyle = edge;
  c.fillRect(0, 0, 1280, 720);
  const path = (p: string, color: string) => {
    c.fillStyle = color;
    c.fill(new Path2D(p));
  };
  // A hare in profile, backlit by the harvest moon.
  const outline =
    'M766 740 Q770 607 854 533 L828 542 844 521 Q767 553 702 506 L685 485 676 465 720 416 Q740 385 757 337 L751 318 766 324 758 300 777 310 Q796 278 833 277 C791 175 753 57 779 22 Q807 5 853 110 L864 134 851 147 874 157 904 252 Q920 134 1068 6 C1116 -9 1052 167 966 281 L1004 258 991 287 1033 276 1014 303 1046 316 1026 322 Q1082 361 1069 422 L1102 404 1086 440 1117 435 1090 467 Q1196 526 1296 688 L1296 740Z';
  c.save();
  c.shadowColor = '#ff7542';
  c.shadowBlur = 22;
  path(outline, '#090708');
  c.restore();
  c.save();
  c.clip();
  path('M831 287Q779 145 786 51L851 215 873 294ZM932 270 Q972 130 1061 37 L969 252Z', '#51140e');
  path('M685 463L772 340 810 308 929 296 821 329 738 437 800 419 749 476 825 452 769 503 693 486Z', '#28151a');
  path('M802 536L950 462 902 529 864 538 822 694 790 654Z', '#2e1717');
  path('M945 603L1083 453 1020 472 1072 341 980 310 1037 373 929 548 1003 502Z', '#190f13');
  const rand = randomSource(69);
  for (let i = 0; i < 9000; i++) {
    const x = 670 + rand() * 550,
      y = rand() * 720;
    c.strokeStyle = rand() < 0.5 ? '#0000006b' : '#f9b0840b';
    c.lineWidth = rand() * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + rand() * 20, y + (y < 280 ? -1 : 1) * rand() * 32);
    c.stroke();
  }
  c.restore();
  path('M682 462L710 472 687 487 672 473Z', '#080708');
  path('M782 380Q810 345 875 355L830 399 800 399Z', '#050404');
  c.save();
  c.shadowBlur = 27;
  c.shadowColor = '#ff1b00';
  disc(c, 818, 375, 18, '#ff230b');
  disc(c, 817, 374, 10, '#ff9b37');
  disc(c, 813, 369, 4, '#fff6df');
  c.restore();
  path(
    'M797 391L811 392 800 442 798 412 783 471Z M815 402L817 425 811 451Z M707 503L753 510 731 512 734 542 726 513 720 554 717 514Z',
    '#9a100d',
  );
  for (let i = 0; i < 86; i++) disc(c, 690 + rand() * 145, 460 + rand() * 95, rand() ** 3 * 3, '#9f160f');
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = '#d57b566e';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(718, 477 + i * 2);
    c.quadraticCurveTo(645, 439 + rand() * 80, 563 + rand() * 100, 431 + rand() * 120);
    c.stroke();
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * 1280;
    c.fillStyle = '#080709';
    c.beginPath();
    c.moveTo(x, 720);
    c.lineTo(x + rand() * 78 - 39, 720 - rand() ** 3 * 148);
    c.lineTo(x + 9, 720);
    c.fill();
  }
  grain(c, 720);
}
export function forest() {
  const backdrop = document.createElement('canvas'),
    layer = document.createElement('canvas');
  backdrop.width = layer.width = 1280;
  backdrop.height = layer.height = 300;
  const c = backdrop.getContext('2d')!,
    l = layer.getContext('2d')!;
  sky(c, false);
  grain(c, 300);
  trees(l, 300, 234, 19, '#110e0ef0', 246);
  const base = document.createElement('canvas');
  base.width = 1280;
  base.height = 720;
  base.id = 'forest';
  const ctx = base.getContext('2d')!;
  document.body.prepend(base);
  return (distance: number) => {
    const x = (distance * 0.32) % 1280;
    ctx.drawImage(backdrop, 0, 0);
    ctx.drawImage(layer, -x, 0);
    ctx.drawImage(layer, 1280 - x, 0);
  };
}
