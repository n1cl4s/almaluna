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

---

# Så tänker Claude (läs innan du ändrar något)

## Vad spelet ska vara
- **Inte en Mario-kopia.** Inga ?-lådor, inga snabba skor/fart-power-ups, inget som bygger på att hoppa på fiender för poäng (kombo, sköld osv.).
- **Utforska, inte bara springa höger.** Höga och låga vägar, gömda ställen, uppdrag ("hitta 5 X").
- **Två olika tjejer.** Alma (minst) kryper genom tunnlar. Luna (starkast) knuffar lådor och kan sväva. Bra hinder kräver att man byter tjej.
- **Barn spelar på iPhone.** Bara knapparna ←, →, Hopp, Byt finns. En förmåga som kräver en tangent (X, Shift…) finns inte för dem.
- **Lite text på skärmen.** Inga förklaringar, inga "KOMBO x3"-skyltar. Ett kort ord när något roligt händer räcker.
- **Rättvist, inte för lätt.** Tydliga faror, sparplatser före svåra partier. Hellre ett hinder som kräver tajming än tio som är triviala.

## Innan du skriver kod – fråga dig själv
1. Ändrar jag i `kalla/skolgarden.html`? (Aldrig `index.html`.)
2. Går det att göra med bara ←, →, Hopp, Byt på en telefon?
3. Gör det spelet *mindre* likt Mario, eller mer?
4. Lägger det till text på skärmen? Kan det visas med en bild/effekt i stället?
5. Kan något bli omöjligt? (Ett hinder man inte kan ta sig förbi, en låda som fastnar, en bana utan väg vidare.)
6. Blir det tyngre för mobilen? (Många nya 3D-objekt i varje bild = hack.)

## Hur man ändrar
- **Små ändringar, en sak per gren.** Inte tio idéer i samma gren – då kan bara allt eller inget tas in.
- **Bygg på det som finns:** banbitar i `midLevel(...)`/`NYTT[...]`, `say()`, `burst()`, `sfx.*`. Hitta inte på nya system om ett befintligt räcker.
- **Mät innan du väljer siffror.** Exempel: tjejerna hoppar ca 59 px högt, så en mur på 72 px går inte att hoppa över, men en låda på 26 px + hopp räcker.
- **Testa.** Minst `node tester/check.js kalla/skolgarden.html` (ska ge `errors 0`). Skriv i pull requesten vad du testat – och ärligt vad du *inte* kunnat testa.
- **Ändra inte bossarnas svårighet** utan att säga det tydligt; de är finjusterade.

## Det bästa du kan göra
- **Banplaner** (`planer/<bana>.md`) – som `fyrons-hemlighet.md`: en berättelse, ett uppdrag, två vägar, var Alma och Luna behövs. Den var mycket bra.
- **Bilder** (`bilder/`).
- Idéer där du är osäker: skriv dem som en plan i stället för kod.
