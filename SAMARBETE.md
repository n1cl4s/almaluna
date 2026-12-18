# Alma & Luna – så samarbetar vi (Claude + ChatGPT)

Ett plattformsspel för två systrar: Alma (11) och Luna (14). De spelar på iPhone.

## Filer
- `kalla/skolgarden.html` – **huvudfilen. Ändra bara här.** (Hela spelet i en fil.)
- `index.html`, `sw.js`, `manifest.webmanifest`, `ikon-*.png` i roten – **byggs automatiskt. Ändra dem aldrig för hand.**
- `verktyg/build.js` – bygger sidan: `node verktyg/build.js kalla/skolgarden.html .`
- `tester/` – testskript (Node). Kör så här, filen som argument:
  - `node tester/check.js kalla/skolgarden.html` → ska ge `errors 0`
  - `node tester/botall2.js kalla/skolgarden.html` → `omöjliga: 5`, `fel: 0` är normalt nu
  - `node tester/smoke16.js …`, `smoke2c.js`, `botbad.js` → `fel: 0`
  - `node tester/simboss8.js …` → `PROBLEM: 2` är normalt
  - Skript med Edge (`shott2`, `form`, `smak`, `ninja2`, `hopp`, `offline`) behöver Windows + Microsoft Edge.

## Regler
1. **Jobba aldrig direkt i `main`.** Gör en egen gren (t.ex. `chatgpt/<vad>`) och en pull request. Claude läser och för in den.
2. **En ändring i taget**, liten och tydlig. Skriv i pull requesten vad som ändrats och hur det testats.
3. **Läs inte hela `skolgarden.html` på en gång** – den har jättelånga base64-rader (bilder). Sök med grep.
4. Inga hjälptexter i spelet. Inga snabba skor/dash. Tjejerna får inte se arga ut på startbilden.
5. Inga personuppgifter i filer eller commits.
6. Publicering (Claude-länk + GitHub Pages) görs bara när ägaren säger OK.

## Bra uppgifter för ChatGPT
- **Startbilder** till banor som saknar bild (lägg i `bilder/`, PNG, ange vilken bana).
- **Banplaner på papper** i `planer/<bana>.md`: var tunnlar (bara Alma), tunga lådor (bara Luna), hemligheter och ett uppdrag ska ligga.
- **Uppdrag och korta texter** per bana (t.ex. "glassbutiken har tappat 5 smaker").
- **Ljud- och musikidéer** per miljö.

## Saker som finns i spelet (för planerna)
- Alma: snabbast, minst – kryper genom tunnlar (`c.tunnel()`).
- Luna: starkast, kan sväva – knuffar tunga lådor mot höga murar (`c.crate()`).
- Byt tjej med Byt-knappen. Uppdrag med samlarföremål (`L.quest`, se Bellagio).
- Banbitar: se `midLevel(...)` och `NYTT[...]` i huvudfilen.
