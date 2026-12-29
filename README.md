# Štyri 3D verzie hry

Stiahni si HTML súbor a otvor ho v prehliadači s WebGL 2. Každá verzia obsahuje celú hru vrátane grafiky a zvukov. Na hranie nepotrebuješ inštaláciu ani internet.

| Hra | Stiahnuť hru | Zdrojový kód | Ukážka |
| --- | --- | --- | --- |
| Zajko Utekajko 3D • deň | [HTML](https://raw.githubusercontent.com/opinko/rabbit-game/3d-editions/editions/downloads/Zajko-3D.html) | [Projekt](editions/day) · [ZIP](editions/downloads/rabbit-game-3d.zip) | [Menu](editions/previews/Zajko-3D.jpg) |
| Zajko Utekajko 3D • noc | [HTML](https://raw.githubusercontent.com/opinko/rabbit-game/3d-editions/editions/downloads/Zajko-3D-Noc.html) | [Projekt](editions/night) · [ZIP](editions/downloads/rabbit-game-3d-noc.zip) | [Menu](editions/previews/Zajko-3D-Noc.jpg) |
| Rabbit Rogue | [HTML](https://raw.githubusercontent.com/opinko/rabbit-game/3d-editions/editions/downloads/Rabbit-Rogue.html) | [Projekt](editions/rogue) · [ZIP](editions/downloads/rabbit-rogue.zip) | [Menu](editions/previews/Rabbit-Rogue.jpg) · [Trať](editions/previews/Rabbit-Rogue-Run.jpg) |
| Blood Harvest • Krvavá žatva (18+) | [HTML](https://github.com/opinko/rabbit-game/raw/refs/heads/3d-editions/editions/downloads/Blood-Harvest.html) | [Projekt](editions/blood-harvest) · [ZIP](editions/downloads/blood-harvest.zip) | [Menu](editions/previews/Blood-Harvest.jpg) · [Trať](editions/previews/Blood-Harvest-Run.jpg) |

Blood Harvest je hororová verzia pre dospelých. Obsahuje štylizovanú krv a zvuky tlkotu srdca.

Ak prehliadač zobrazí zdrojový text, ulož odkaz ako súbor s príponou `.html`. Na vývoj otvor priečinok príslušnej verzie a postupuj podľa jeho README.

![Rabbit Rogue](editions/previews/Rabbit-Rogue.jpg)

---

Pôvodná 2D hra je v koreňovom priečinku repozitára.

# 🐰 Zajko Utekajko

Hra pre deti (cca 10 rokov): zajko beží po poli, zbiera mrkvičky a uteká pred kombajnom.

**Hrať:** https://opinko.github.io/rabbit-game/

## Ako sa hrá

- Zajko beží sám dopredu. Ovládaš ho **len hore a dole** – šípky ↑ ↓ (alebo W / S),
  na mobile ťukni nad / pod zajka alebo potiahni prstom.
- 🥕 **Mrkvy sú body.** Veľa mrkiev za sebou bez nárazu = **KOMBO** (násobič bodov).
- Za zajkom celý čas ide **kombajn**. Na začiatku ide rovnako rýchlo ako zajko,
  ale postupne zrýchľuje – a každý ďalší level je rýchlejší.
- 👟 **Rýchle topánky** (3 v každom leveli) zrýchlia zajka natrvalo. Bez nich kombajn zajka dobehne.
- ⚡ Turbo (prerazí prekážky), 🧲 magnet na mrkvy, 🫧 ochranná bublina, 🔧 kľúč, ktorý pokazí kombajn.
- Kamene, bahno, balíky sena a ježkovia zajka spomalia.
- Na konci levelu zajko dobehne do stodoly a vyberie si **trvalé vylepšenie** (rýchlosť, magnet, bublina, turbo, šťastie, kombo).
- Keď kombajn zajka dobehne – **ŠPLECH!** fialový fľak a koniec hry. Level sa dá skúsiť znova.

Postup (rozohraná hra, vylepšenia, rekord, nastavenia zvuku) sa ukladá do `localStorage` prehliadača.

## Technológie

- [Phaser 4](https://phaser.io/) + TypeScript + [Vite](https://vite.dev/)
- Celá grafika je vektorová (SVG generované v kóde), zvuky a hudba sú syntetizované cez Web Audio API – žiadne externé súbory.
- Čisto statická (serverless) aplikácia, nasadzovaná cez GitHub Actions na GitHub Pages.

## Vývoj

```bash
npm install
npm run dev      # lokálny server
npm run build    # produkčný build do dist/
```

Otvorením s `?debug` sa objekt hry sprístupní ako `window.game` (na automatické testy).

## Nasadenie

Workflow `.github/workflows/deploy.yml` pri každom pushi zbuildí hru a nasadí ju na GitHub Pages.
V nastaveniach repozitára musí byť **Settings → Pages → Source: GitHub Actions**.
