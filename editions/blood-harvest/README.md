# Blood Harvest – Krvavá žatva

Samostatná hororová hra pre dospelých. Obsahuje štylizovanú krv pri nárazoch a pri dolapení kombajnom, otrasy obrazu a zvuky tlkotu srdca. Vychádza z Rabbit Rogue (db11f1f).

## Hranie

Otvor súbor Blood-Harvest.html v prehliadači s WebGL 2. Súbor obsahuje aj grafiku, zvuky a písma. Na hranie nepotrebuješ internet.

Stlač Enter alebo Začať útek. Bežíš automaticky. Šípkami hore a dole alebo W a S meň pruh. Na telefóne otoč obrazovku na šírku a ťukni nad postavu či pod ňu alebo potiahni prstom. Hru pozastavíš klávesom P alebo Esc.

Zbieraj mrkvy a červené tenisky. Kombajn zrýchľuje. Kamene, kaluže krvi, debny aj pohyblivé pasce ťa spomalia. V cieli každého úseku si vyber trvalé vylepšenie. Keď ťa kombajn dobehne, môžeš úsek zopakovať.

Srdce v hlavnom menu vypína pulz, reproduktor ovláda všetky zvuky. Postup sa ukladá samostatne pod kľúčom blood-harvest-save-v1. Pri otvorení z disku závisí dostupnosť miestneho úložiska od nastavení prehliadača.

## Vývoj

Použi Node.js 24 a npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Babylon.js vykresľuje 3D modely postavy, kombajnu, prekážok a trate. Les a úvodnú ilustráciu kreslí Canvas 2D. Phaser spravuje pravidlá, vstupy, častice a rozhranie. Zvuky vytvára Web Audio API.

Build vytvorí statickú stránku v dist/ a samostatný súbor dist/Blood-Harvest.html. Pri spustení s ?debug je dostupný objekt window.game.
