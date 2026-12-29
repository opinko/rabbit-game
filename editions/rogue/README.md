# Rabbit Rogue

Samostatná verzia Zajka Utekajka pre starších hráčov. Pôvodný projekt je opinko/rabbit-game v revízii 0d419c1. Táto hra vychádza z 3D verzie 35ba67d. Vlastný kľúč rabbit-rogue-save-v1 oddeľuje uložené výsledky od pôvodných hier.

## Hranie

Otvor súbor Rabbit-Rogue.html v prehliadači s WebGL 2. Stlač Enter alebo Štart. Bežíš automaticky. Pruhy meníš šípkami hore a dole alebo W a S. Na telefóne otoč obrazovku na šírku a ťukni nad alebo pod postavu alebo potiahni prstom. Hru pozastavíš klávesom P alebo Esc.

Zbieraj mrkvy a červené tenisky. Kombajn zrýchľuje. Betón, olej, debny aj drony ťa spomalia. V cieli každého sektora si vyber trvalé vylepšenie. Keď ťa kombajn dobehne, môžeš sektor zopakovať.

Pri otvorení súboru z disku závisí dostupnosť miestneho úložiska od nastavení prehliadača.

## Vývoj

Použi Node.js 24 a npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Three.js vykresľuje modely, trať a mesto. Phaser spravuje pravidlá, vstupy, efekty, ikony a rozhranie. Ilustrácia menu je v src/cover.svg. Písma Anton a Barlow Condensed sú súčasťou balíka.

Build vytvorí statickú stránku v dist/ a samostatný súbor dist/Rabbit-Rogue.html s vloženým kódom a písmami. Pri spustení s ?debug je dostupný objekt window.game.
