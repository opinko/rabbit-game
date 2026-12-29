import { cover } from '../night';
import Phaser from 'phaser';
import { GAME_H, GAME_W, UPGRADES } from '../config';
import { sfx } from '../audio';

import { load, newRun, save } from '../storage';
import { drawPanel, makeButton, makeRoundButton, textStyle } from '../ui';

export class MenuScene extends Phaser.Scene {
  private overlay: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('Menu');
  }

  create(): void {
    this.overlay = null;
    const data = load();
    const bx = 263;
    if (!this.textures.exists('harvest')) {
      const poster = this.textures.createCanvas('harvest', 1280, 720)!;
      const ctx = poster.getContext();
      cover(ctx);
      ctx.font = '162px Anton';
      let seed = 5;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (const [text, y, color, width] of [
        ['BLOOD', 237, '#efe5cf', 424],
        ['HARVEST', 394, '#df3022', 523],
      ] as const) {
        ctx.fillStyle = color;
        ctx.fillText(text, 78, y, width);
        ctx.fillStyle = '#0c090a';
        for (let i = 0; i < 5300; i++)
          ctx.fillRect(78 + rand() * width, y - rand() * 142, rand() * 2.2, rand() ** 6 * 7);
        for (let i = 0; i < 120; i++) ctx.fillRect(78 + rand() * width, y - rand() * 142, rand() * 16, 0.6);
      }
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = '#ba1b13';
        const x = 85 + rand() * 480;
        ctx.fillRect(x, 392, rand() * 3, rand() ** 3 * 31);
      }
      poster.refresh();
    }
    this.add.image(0, 0, 'harvest').setOrigin(0);
    this.add.text(82, 52, '18+   /   KRVAVÁ ŽATVA', textStyle(24, '#edc0a3')).setLetterSpacing(5);
    const embers = this.add.particles(0, 710, 'spark', {
      x: { min: 500, max: 1280 },
      speedY: { min: -86, max: -35 },
      speedX: { min: -31, max: 15 },
      lifespan: 6500,
      frequency: 135,
      tint: [0xf46829, 0xffac55],
      scale: { start: 0.18, end: 0 },
      alpha: { start: 0.78, end: 0 },
    });
    embers.fastForward(3800);
    let by = 484;
    if (data.run && (data.run.level > 1 || data.run.score > 0)) {
      makeButton(this, bx, by, `Pokračovať – Úsek ${data.run.level}`, () => this.startGame(false), {
        w: 364,
        fontSize: 32,
        color: 0xff9b1f,
        shade: 0xb35f00,
      }).setDepth(200);
      by += 81;
      makeButton(this, bx, by, 'Nová hra', () => this.confirmNewGame(), { w: 364, fontSize: 32 }).setDepth(200);
    } else {
      makeButton(this, bx, by, 'ZAČAŤ ÚTEK', () => this.startGame(true), {
        w: 364,
        h: 78,
        fontSize: 39,
        color: 0xff8616,
        shade: 0xcc480d,
      }).setDepth(200);
      by += 14;
    }
    by += 81;
    makeButton(this, bx - 85, by, 'Ako hrať', () => this.showHelp(), {
      w: 194,
      h: 55,
      fontSize: 29,
      color: 0x34aef2,
      shade: 0x1571b5,
    }).setDepth(200);

    makeButton(
      this,
      bx + 105,
      by,
      'Skóre',
      () => {
        if (this.overlay) return;
        const c = (this.overlay = this.add.container(0, 0).setDepth(1000));
        c.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0, 0.54).setOrigin(0).setInteractive());
        c.add(drawPanel(this, 640, 360, 600, 490));
        c.add(this.add.text(640, 180, 'Tvoje skóre', textStyle(48, '#fce5cc')).setOrigin(0.5));
        const stats = [
          'Rekord: ' + data.highScore,
          'Najlepší úsek: ' + data.bestLevel,
          'Mrkvy spolu: ' + data.totalCarrots,
        ];
        stats.forEach((v, i) =>
          c.add(this.add.text(640, 253 + i * 52, v, textStyle(32, '#eddad1', '#ffffff', 0)).setOrigin(0.5)),
        );
        if (data.run)
          UPGRADES.forEach((u, i) => {
            c.add(this.add.image(435 + i * 79, 444, u.icon).setScale(0.5));
            c.add(this.add.text(458 + i * 79, 463, String(data.run!.upgrades[u.id]), textStyle(21)).setOrigin(0.5));
          });
        c.add(
          makeButton(
            this,
            640,
            533,
            'Späť',
            () => {
              c.destroy();
              this.overlay = null;
            },
            { w: 220, h: 60 },
          ),
        );
      },
      { w: 154, h: 55, fontSize: 29, color: 0x34aef2, shade: 0xcf6900 },
    );
    const mute = makeRoundButton(this, GAME_W - 54, 54, data.muted ? '×' : '◖))', () => {
      const m = sfx.toggleMute();
      (mute.getData('label') as Phaser.GameObjects.Text).setText(m ? '×' : '◖))');
    });
    mute.setDepth(200);
    const pulse = makeRoundButton(this, GAME_W - 120, 54, '♥', () => {
      const on = sfx.togglePulse();
      pulse.setAlpha(on ? 1 : 0.45);
    });
    pulse.setDepth(200).setAlpha(data.pulse ? 1 : 0.45);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.overlay) this.startGame(!(data.run && (data.run.level > 1 || data.run.score > 0)));
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.overlay) this.startGame(!(data.run && (data.run.level > 1 || data.run.score > 0)));
    });
  }

  private startGame(fresh: boolean): void {
    sfx.unlock();
    const data = load();
    const checkpoint = fresh || !data.run ? newRun() : data.run;
    if (fresh) save({ run: checkpoint });
    this.cameras.main.fadeOut(250, 255, 255, 255);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('Game', { checkpoint });
    });
  }

  private confirmNewGame(): void {
    if (this.overlay) return;
    const c = this.add.container(0, 0).setDepth(1000);
    const dim = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.5).setOrigin(0).setInteractive();
    c.add(dim);
    c.add(drawPanel(this, GAME_W / 2, GAME_H / 2, 640, 340));
    c.add(this.add.text(GAME_W / 2, GAME_H / 2 - 90, 'Začať odznova?', textStyle(44, '#ffbc8f')).setOrigin(0.5));
    c.add(
      this.add
        .text(GAME_W / 2, GAME_H / 2 - 25, 'Rozohratá hra a jej vylepšenia sa stratia.\nRekord ostane uložený.', {
          ...textStyle(24, '#eddad1', '#ffffff', 0),
        })
        .setOrigin(0.5),
    );
    c.add(makeButton(this, GAME_W / 2 - 150, GAME_H / 2 + 90, 'Áno', () => this.startGame(true), { w: 240 }));
    c.add(
      makeButton(
        this,
        GAME_W / 2 + 150,
        GAME_H / 2 + 90,
        'Nie',
        () => {
          c.destroy();
          this.overlay = null;
        },
        { w: 240, color: 0xd9534f, shade: 0x8a2a27 },
      ),
    );
    this.overlay = c;
  }

  private showHelp(): void {
    if (this.overlay) return;
    const c = this.add.container(0, 0).setDepth(1000);
    const dim = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.5).setOrigin(0).setInteractive();
    c.add(dim);
    c.add(drawPanel(this, GAME_W / 2, GAME_H / 2, 1060, 640));
    c.add(this.add.text(GAME_W / 2, 80, 'Ako sa hrá?', textStyle(48, '#ffbc8f')).setOrigin(0.5));
    const lines: [string, string][] = [
      [
        'rabbit_1',
        'Bežíš automaticky. Meň pruhy hore a dole.\nPouži ↑ ↓ alebo W a S. Na mobile ťukni nad postavu či pod ňu alebo potiahni prstom.',
      ],
      ['carrot', 'Zbieraj mrkvy – sú to body! Veľa mrkiev za sebou = KOMBO a viac bodov.'],
      ['carrot_gold', 'Zlatá mrkva má hodnotu 10 mrkiev!'],
      ['pu_sneaker', 'Červené tenisky trvalo zvýšia rýchlosť. Kombajn stále zrýchľuje, tak ich zbieraj!'],
      ['pu_turbo', 'Turbo: chvíľu letíš a prerazíš prekážky.   Magnet: priťahuje mrkvy.'],
      ['pu_shield', 'Štít ťa ochráni pred jednou prekážkou.   Kľúč pokazí kombajn!'],
      ['rock', 'Kamene, kaluže krvi, debny a pasce ťa spomalia. Vyhni sa im!'],
    ];
    lines.forEach(([icon, text], i) => {
      const y = 160 + i * 68;
      const img = this.add.image(170, y, icon);
      img.setScale(Math.min(60 / img.width, 60 / img.height));
      c.add(img);
      c.add(
        this.add
          .text(220, y, text, { ...textStyle(21, '#eddad1', '#ffffff', 0), align: 'left', wordWrap: { width: 840 } })
          .setOrigin(0, 0.5),
      );
    });
    c.add(
      makeButton(
        this,
        GAME_W / 2,
        GAME_H - 70,
        'Rozumiem!',
        () => {
          c.destroy();
          this.overlay = null;
        },
        { w: 300 },
      ),
    );
    this.overlay = c;
  }
}
