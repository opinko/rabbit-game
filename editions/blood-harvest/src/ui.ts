import Phaser from 'phaser';
import { FONT } from './config';
import { sfx } from './audio';

export function textStyle(
  size: number,
  color = '#ffffff',
  stroke = '#090a14',
  strokeThickness = 0,
): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: FONT,
    fontSize: `${size}px`,
    fontStyle: 'bold',
    color,
    stroke: stroke === '#ffffff' ? stroke : '#090a14',
    strokeThickness: Math.min(3, strokeThickness),
    align: 'center',
  };
}

export interface ButtonOpts {
  w?: number;
  h?: number;
  color?: number;
  shade?: number;
  fontSize?: number;
  icon?: string;
}

export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  opts: ButtonOpts = {},
): Phaser.GameObjects.Container {
  const w = opts.w ?? 320;
  const h = opts.h ?? 76;
  const secondary = [0x3fa9ff, 0x34aef2].includes(opts.color ?? 0);
  const color = secondary ? 0x150e0d : opts.color === 0xd9534f ? 0xff5946 : 0xbb2117;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const vertices = [
    [-w / 2 + 12, -h / 2],
    [w / 2, -h / 2],
    [w / 2 - 12, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]) => new Phaser.Math.Vector2(x, y));
  g.fillStyle(color).fillPoints(vertices, true);
  if (secondary) g.lineStyle(2, 0x98685a).strokePoints(vertices, true);
  c.add(g);
  let tx = 0;
  if (opts.icon) {
    const icon = scene.add.image(-w / 2 + h / 2 + 4, 0, opts.icon).setDisplaySize(h * 0.75, h * 0.75);
    c.add(icon);
    tx = h / 4;
  }
  const t = scene.add
    .text(tx, 0, label.toUpperCase(), textStyle(opts.fontSize ?? 34, secondary ? '#ffffff' : '#fff4e0'))
    .setOrigin(0.5);
  c.add(t);
  c.setSize(w, h + 6);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => scene.tweens.add({ targets: c, scale: 1.06, duration: 120, ease: 'Back.out' }));
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 120 }));
  c.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e?.stopPropagation();
    sfx.unlock();
    sfx.click();
    scene.tweens.add({ targets: c, scale: 0.94, duration: 70, yoyo: true, onComplete: onClick });
  });
  return c;
}

export function makeRoundButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  size = 64,
): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x130b09, 0.94).fillRect(-size * 0.42, -size * 0.42, size * 0.84, size * 0.84);
  g.lineStyle(1.5, 0x754940).strokeRect(-size * 0.42, -size * 0.42, size * 0.84, size * 0.84);
  const t = scene.add
    .text(0, 1, label, {
      fontFamily: FONT,
      fontSize: `${Math.round(size * 0.5)}px`,
      color: '#fff0cd',
      fontStyle: 'bold',
    })
    .setOrigin(0.5);
  c.add([g, t]);
  c.setSize(size, size);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e?.stopPropagation();
    sfx.unlock();
    sfx.click();
    onClick();
  });
  c.setData('label', t);
  return c;
}

export function drawPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  color = 0xfff6dc,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(color === 0xf6ecff ? 0x1b0c0b : 0x170e0e, 0.99).fillRect(-w / 2, -h / 2, w, h);
  g.lineStyle(2, 0x844539).strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle(0xb61d13).fillRect(-w / 2, -h / 2, w * 0.23, 6);
  return g;
}
