import Phaser from 'phaser';
import { GAME_H, GAME_W, UPGRADES } from '../config';
import { sfx } from '../audio';
import { render } from '../world';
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
    const bx = 355;
    for (const [label, y, size, color] of [
      ['Zajko', 130, 124, '#fffdf2'],
      ['Utekajko', 236, 128, '#ffdf39'],
    ] as const) {
      const title = this.add
        .text(bx, y, label, textStyle(size, color, '#552912', 17))
        .setOrigin(0.5)
        .setAngle(-4);
      title.setShadow(0, 9, '#552912', 0, true, true);
    }
    const badge = this.add
      .text(563, 127, ' 3D ', {
        ...textStyle(39, '#fffdf2', '#b63d12', 4),
        backgroundColor: '#ff6d23',
        padding: { y: 2 },
      })
      .setOrigin(0.5)
      .setAngle(9);
    this.tweens.add({ targets: badge, angle: 5, yoyo: true, repeat: -1, duration: 1300 });
    this.add.text(bx, 347, 'Zbieraj mrkvičky a uteč kombajnu!', textStyle(29, '#fffde6', '#563416', 6)).setOrigin(0.5);
    let by = 434;
    if (data.run && (data.run.level > 1 || data.run.score > 0)) {
      makeButton(this, bx, by, `Pokračovať – Level ${data.run.level}`, () => this.startGame(false), {
        w: 440,
        fontSize: 32,
        color: 0xff9b1f,
        shade: 0xb35f00,
      }).setDepth(200);
      by += 96;
      makeButton(this, bx, by, 'Nová hra', () => this.confirmNewGame(), { w: 440, fontSize: 32 }).setDepth(200);
    } else {
      makeButton(this, bx, by, 'HRAŤ', () => this.startGame(true), {
        w: 354,
        h: 90,
        fontSize: 50,
        color: 0xff8616,
        shade: 0xcc480d,
      }).setDepth(200);
      by += 10;
    }
    by += 96;
    makeButton(this, bx, by, 'Ako sa hrá?', () => this.showHelp(), {
      w: 304,
      h: 63,
      fontSize: 29,
      color: 0x34aef2,
      shade: 0x1571b5,
    }).setDepth(200);

    makeButton(
      this,
      77,
      658,
      'Skóre',
      () => {
        if (this.overlay) return;
        const c = (this.overlay = this.add.container(0, 0).setDepth(1000));
        c.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0, 0.54).setOrigin(0).setInteractive());
        c.add(drawPanel(this, 640, 360, 600, 490));
        c.add(this.add.text(640, 180, 'Tvoje skóre', textStyle(48, '#ffac23')).setOrigin(0.5));
        const stats = [
          'Rekord: ' + data.highScore,
          'Najlepší level: ' + data.bestLevel,
          'Mrkvy spolu: ' + data.totalCarrots,
        ];
        stats.forEach((v, i) =>
          c.add(this.add.text(640, 253 + i * 52, v, textStyle(32, '#563416', '#ffffff', 0)).setOrigin(0.5)),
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
      { w: 116, h: 48, fontSize: 23, color: 0xffba24, shade: 0xcf6900 },
    );
    const mute = makeRoundButton(this, GAME_W - 54, 54, data.muted ? '🔇' : '🔊', () => {
      const m = sfx.toggleMute();
      (mute.getData('label') as Phaser.GameObjects.Text).setText(m ? '🔇' : '🔊');
    });
    mute.setDepth(200);
    const music = makeRoundButton(this, GAME_W - 120, 54, '🎵', () => {
      const on = sfx.toggleMusic();
      music.setAlpha(on ? 1 : 0.45);
    });
    music.setDepth(200).setAlpha(data.music ? 1 : 0.45);

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.overlay) this.startGame(!(data.run && (data.run.level > 1 || data.run.score > 0)));
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.overlay) this.startGame(!(data.run && (data.run.level > 1 || data.run.score > 0)));
    });
  }

  update(time: number): void {
    render(time / 1000);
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
    c.add(this.add.text(GAME_W / 2, GAME_H / 2 - 90, 'Začať odznova?', textStyle(44, '#ff8c1a')).setOrigin(0.5));
    c.add(
      this.add
        .text(GAME_W / 2, GAME_H / 2 - 25, 'Rozohratá hra a jej vylepšenia sa stratia.\nRekord ostane uložený.', {
          ...textStyle(24, '#3b2412', '#ffffff', 0),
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
    c.add(this.add.text(GAME_W / 2, 80, 'Ako sa hrá?', textStyle(48, '#ff8c1a')).setOrigin(0.5));
    const lines: [string, string][] = [
      [
        'rabbit_1',
        'Zajko beží sám. Ty ho ovládaš len HORE a DOLE:\nšípky ↑ ↓ (alebo W / S), alebo ťukni nad / pod zajka, alebo potiahni prstom.',
      ],
      ['carrot', 'Zbieraj mrkvičky – sú to body! Veľa mrkiev za sebou = KOMBO a viac bodov.'],
      ['carrot_gold', 'Zlatá mrkva má hodnotu 10 mrkiev!'],
      ['pu_sneaker', 'Rýchle topánky = zajko je navždy rýchlejší. Kombajn stále zrýchľuje, tak ich zbieraj!'],
      ['pu_turbo', 'Turbo: chvíľu letíš a prerazíš prekážky.   Magnet: priťahuje mrkvy.'],
      ['pu_shield', 'Bublina ťa ochráni pred jednou prekážkou.   Kľúč pokazí kombajn!'],
      ['rock', 'Kamene, bahno, balíky sena a ježkovia ťa spomalia. Vyhni sa im!'],
    ];
    lines.forEach(([icon, text], i) => {
      const y = 160 + i * 68;
      const img = this.add.image(170, y, icon);
      img.setScale(Math.min(60 / img.width, 60 / img.height));
      c.add(img);
      c.add(
        this.add
          .text(220, y, text, { ...textStyle(21, '#3b2412', '#ffffff', 0), align: 'left', wordWrap: { width: 840 } })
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
