// All game graphics are vector drawings generated here as SVG strings and
// rasterized into Phaser textures at boot. No external image files needed.

export interface ArtAsset {
  key: string;
  w: number;
  h: number;
  svg: string;
}

function svg(w: number, h: number, body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}
const spark = svg(32, 32, `<path d="M16 0 L20 12 L32 16 L20 20 L16 32 L12 20 L0 16 L12 12 Z" fill="#fff"/>`);
const dot = svg(24, 24, `<circle cx="12" cy="12" r="11" fill="#fff"/>`);
const softDot = svg(
  64,
  64,
  `<circle cx="32" cy="32" r="32" fill="url(#r)"/>`,
  `<radialGradient id="r"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
);
const drop = svg(24, 30, `<path d="M12 2 Q22 16 20 22 Q16 30 12 30 Q8 30 4 22 Q2 16 12 2 Z" fill="#fff"/>`);
const straw = svg(
  22,
  8,
  `<rect x="1" y="2" width="20" height="4" rx="2" fill="#f0cf6a" stroke="#a87a1a" stroke-width="1"/>`,
);
const confetti = svg(12, 18, `<rect width="12" height="18" rx="2" fill="#fff"/>`);
const shadow = svg(120, 30, `<ellipse cx="60" cy="15" rx="58" ry="13" fill="#000" opacity="0.25"/>`);
const speedLine = svg(120, 6, `<rect width="120" height="6" rx="3" fill="#fff"/>`);
const shieldBubble = svg(
  170,
  170,
  `<circle cx="85" cy="85" r="80" fill="url(#sb)" stroke="#7fd4ff" stroke-width="5"/>
   <ellipse cx="55" cy="45" rx="22" ry="11" fill="#fff" opacity="0.75" transform="rotate(-35 55 45)"/>`,
  `<radialGradient id="sb" cx="0.5" cy="0.5" r="0.5"><stop offset="0.6" stop-color="#7fd4ff" stop-opacity="0.08"/><stop offset="1" stop-color="#3fa9ff" stop-opacity="0.45"/></radialGradient>`,
);
const smoke = svg(
  64,
  64,
  `<circle cx="32" cy="32" r="30" fill="url(#sm)"/>`,
  `<radialGradient id="sm"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
);
const vignette = svg(
  128,
  72,
  `<rect width="128" height="72" fill="url(#v)"/>`,
  `<radialGradient id="v" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#ff0000" stop-opacity="0"/><stop offset="1" stop-color="#ff0000" stop-opacity="0.75"/></radialGradient>`,
);

// ------------------------------------------------------------------ list ---

export function buildArt(): ArtAsset[] {
  const list: ArtAsset[] = [];
  const add = (key: string, w: number, h: number, s: string) => list.push({ key, w, h, svg: s });

  const mask = svg(
    150,
    132,
    '<path fill="#e9d8bd" stroke="#140c0a" stroke-width="5" d="M37 68L23 3 48 15 69 60H81L102 15 127 3 113 68 127 82 96 125H54L23 82Z"/><path fill="#100f23" d="M35 77L75 88 115 77 94 103H56Z"/><path fill="#fff" d="M50 86L70 93H57ZM100 86L80 93H93Z"/>',
  );
  for (const name of [
    'rabbit_hurt',
    'rabbit_happy',
    ...Array.from({ length: 4 }, (_, i) => 'rabbit_' + i),
    ...Array.from({ length: 4 }, (_, i) => 'rabbit_scared_' + i),
  ])
    add(name, 150, 132, mask);
  for (const gold of [false, true])
    add(
      gold ? 'carrot_gold' : 'carrot',
      64,
      80,
      svg(
        64,
        80,
        '<path fill="#caff22" d="M31 34L21 6 36 18 42 0 46 21 63 13 46 37Z"/><path fill="' +
          (gold ? '#ffeb33' : '#ff6523') +
          '" stroke="#120e21" stroke-width="3" d="M5 77L20 27 33 21 51 34 48 47Z"/><path fill="#fff" d="M14 61L26 30 35 30Z"/>',
      ),
    );
  const glyphs: Record<string, [string, string]> = {
    pu_sneaker: ['#ff4a35', 'M15 49L22 23 32 29 40 24 48 38 64 45V53H15ZM15 57H64V61H15Z'],
    pu_turbo: ['#fff22a', 'M37 13H57L43 34H60L24 68 33 45H18Z'],
    pu_shield: ['#48ffff', 'M40 14L62 22 58 47 40 65 22 47 18 22ZM40 23L28 29 30 44 40 54Z'],
    pu_wrench: ['#ff9061', 'M64 24Q68 46 48 43L27 65 15 53 37 32Q35 13 56 15L45 25 54 34Z'],
    pu_magnet: ['#ff4cb4', 'M17 18H31V43Q40 60 49 43V18H63V45Q40 84 17 45Z'],
    icon_luck: ['#cdff27', 'M40 12L64 40 40 68 16 40ZM40 25L30 40 40 55 50 40Z'],
    icon_combo: ['#fc9644', 'M13 25L23 16 40 32 57 16 67 25 49 42 64 57 55 66 40 51 25 66 16 57 31 42Z'],
    rock: ['#adb2da', 'M12 58L20 32 46 16 64 39 68 58Z'],
  };
  glyphs.icon_speed = glyphs.pu_sneaker;
  for (const [key, [color, path]] of Object.entries(glyphs)) {
    add(
      key,
      80,
      80,
      svg(
        80,
        80,
        '<path fill="#100e20" stroke="' +
          color +
          '" stroke-width="4" d="M18 4H76V62L62 76H4V18Z"/><path fill-rule="evenodd" fill="' +
          color +
          '" d="' +
          path +
          '"/>',
      ),
    );
  }
  // Non-rendered simulation objects use light placeholder textures.
  for (const key of ['combine', 'reel', 'reel_shade', 'wheel_big', 'wheel_small', 'hedgehog', 'mud', 'hay'])
    add(key, 8, 8, svg(8, 8, '<rect width="8" height="8"/>'));
  const finish = '<path fill="#edc198" d="M0 0H80V80H0Z"/><path fill="#121324" d="M0 0H40V40H0ZM40 40H80V80H40Z"/>';
  add('barn', 330, 330, svg(330, 330, '<g transform="scale(4)">' + finish + '</g>'));
  add('flag', 80, 200, svg(80, 200, finish + '<path stroke="#edc198" stroke-width="7" d="M4 0V200"/>'));
  let blood = '<ellipse fill="#570503" cx="150" cy="112" rx="74" ry="27"/>';
  for (let i = 1; i <= 88; i++) {
    const a = 2.4 * i,
      r = Math.sqrt(i) * 14;
    blood +=
      '<ellipse cx="' +
      (150 + r * Math.cos(a)) +
      '" cy="' +
      (110 + 0.54 * r * Math.sin(a)) +
      '" rx="' +
      (13 - r * 0.093) +
      '" ry="' +
      (7 - r * 0.048) +
      '" fill="' +
      (i % 5 ? '#740403' : '#990909') +
      '"/>';
  }
  add('splat', 300, 200, svg(300, 200, blood));
  add('spark', 32, 32, spark);
  add('dot', 24, 24, dot);
  add('soft', 64, 64, softDot);
  add('drop', 24, 30, drop);
  add('straw', 22, 8, straw);
  add('confetti', 12, 18, confetti);
  add('shadow', 120, 30, shadow);
  add('speedline', 120, 6, speedLine);
  add('shield_bubble', 170, 170, shieldBubble);
  add('smoke', 64, 64, smoke);
  add('vignette', 128, 72, vignette);
  return list;
}
