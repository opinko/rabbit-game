# Zajko Utekajko 3D – Nočná naháňačka

Samostatná 3D verzia hry opinko/rabbit-game vychádza z revízie 0d419c1.
Three.js vykresľuje modely, krajinu a animácie. Phaser spravuje pravidlá, vstupy, efekty, ikony bonusov a menu.

## Hranie

Otvor Zajko-3D-Noc.html (pri vlastnom zostavení dist/Zajko-3D.html) v modernom prehliadači s WebGL 2. Hra funguje aj bez internetu.
V menu stlač Enter alebo Hrať. Zajko beží sám. Šípkami hore a dole alebo W a S meň pruh.
Na mobile otoč obrazovku na šírku a ťukni nad alebo pod zajka, prípadne potiahni prstom.

Zbieraj mrkvy a červené topánky. Vyhni sa kameňom, senu, bahnu a ježkom.
Pri stodole si vyber trvalé vylepšenie. Keď ťa kombajn dobehne, môžeš level zopakovať.
Rekordy a postup sa ukladajú v prehliadači pod samostatným kľúčom pre 3D verziu.
Pri otvorení súboru z disku závisí dostupnosť úložiska od nastavení prehliadača.

## Vývoj

Použi Node.js 24 a npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Build vytvorí statickú stránku v dist/ a samostatný súbor dist/Zajko-3D.html s vloženým kódom a písmami.
Pri spustení s ?debug je dostupný objekt window.game.
