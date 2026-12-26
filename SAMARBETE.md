# Alma & Luna – så jobbar vi

**Läs det här först, i varje ny session.** Spelet är 3D-spelet i `demo3/`. Hur koden hänger ihop står i `demo3/LAS-MIG.md`: läs filtabellen och avsnittet om det du ska ändra, inte allt.

## Ägarens regler

**Så jobbar Claude**
1. Claude ändrar, testar och lägger upp själv i det här projektet. Ägaren ska inte behöva klippa och klistra kod.
2. Allt går direkt till `main`. Ägaren kan inte öppna filer eller grenar, så svara med en länk: `https://n1cl4s.github.io/almaluna/demo3/#<bana>`.
3. Flera sessioner jobbar samtidigt. Hämta `main` när du börjar **och** precis innan du lägger upp. Vid krock behålls bådas arbete. Tvinga aldrig en push.
4. Svara på svenska, kort och med svaret först. Han läser på telefonen. Säg ärligt vad som inte är testat (ljud, känsla, riktig telefon).
5. Inga personuppgifter i filer eller commits. Inga foton på barnen och inga av hans förebildsbilder i repot. Inga riktiga namn på skolan eller platserna.

**Så ska spelet vara**
1. Lite text på skärmen. Texterna och pratbubblorna som finns är utvalda av ägaren. Lägg inte till nya utan att fråga.
2. Tjejernas ansikten, hår och lugna min är godkända. Ändra inte formen på dem utan att han ber om det.
3. Starka, tydliga godisfärger med kontrast. Inget sken som ligger på tjejerna.
4. Rättvist men inte för lätt. Inget hinder får kräva en viss syster (utom i Svamptrippen).
5. Inget som blinkar snabbt. Inga knep som gör barn beroende, till exempel slumpade belöningar.
6. Inga fler skolbanor. Inget lakrits.
7. Inga kopierade figurer, loggor eller klubbmärken. Matchtröjorna har lagens färger och mönster men inga märken, sponsorer eller tillverkares ränder.
8. Nya klädfärger mäts mot bakgrunden på alla banor. Försvinner tjejen mot någon bana tas färgen bort.

## Tänk som Unity

Det här är vad Unitys granskningar har lärt oss. Gå igenom det innan du bygger, inte efteråt.

**Bilden**
- **Vad ska man titta på?** Tjejerna först, sedan vägen, sedan faran, sist bakgrunden. Bakgrunden är lugnare, disigare och har mindre kontrast än det man springer på.
- **En färg betyder fara på varje bana**, och inget ofarligt får ha den. En annan färg betyder "använd mig". Se "Färg och ljus på alla banor" i `LAS-MIG.md`.
- **Ta bort innan du lägger till.** Färre korn i luften, färre ansikten och färre effekter samtidigt gör nästan alltid bilden bättre.
- **Ljuset visar vägen**: en varm ljuspöl på marken där man går, kallare runt om. Kantljus skiljer tjejerna från bakgrunden, på sidan bort från ljuset.
- **Djup i lager**: mörk förgrund i kanten, skarp spelplan, dis bakom.
- **Ytor ska kännas olika**: hud, tyg, hår och ögon har olika glans. Ögonvitan är inte helt vit, för då ser de ut som dockor.

**Arbetssättet**
- Börja med ett mål i en mening och en målbild. Jämför sida vid sida.
- Skriv exakta värden och ställ in dem mot bilden. "Lite mjukare" går inte att testa.
- Skriv ner vad som ska vara sant när det är klart, och kolla just det.
- Säg vad som gäller på telefonen (`latt`, `mellan`) och vad som bara finns i `full`. Mät tiden per bild före och efter. En förbättring av utseendet får kosta högst ungefär en halv millisekund på telefonen.
- Prova i tre ljus: dag, starkt motljus och under vatten. Prova också när kameran är som längst bort, för där flimrar fina mönster.
- Skapa inga nya objekt i varje bild (det ger ryck). Räkna ut sådant som brus en gång och läs det ur en textur.

**När ägaren klistrar in tips från Unity**
1. Kolla varje punkt mot koden. Mycket kan redan vara gjort, och Unity ser mest bilder och text.
2. Sortera i: redan gjort, värt att göra, passar inte (för tungt på telefonen eller mot reglerna ovan). Säg varför.
3. Föreslå högst fem, de som märks mest när man spelar.
4. Bygg dem han väljer, visa före och efter, och skriv in det som ska gälla framöver här eller i `LAS-MIG.md`.

## Bygga, testa och lägga upp
1. `git fetch && git merge origin/main`
2. Ändra i `demo3/src/` och bygg: `cd demo3 && node verktyg/bygg.js`. Ändra aldrig `demo3/index.html` för hand. Krockar den: lös källfilerna och bygg om.
3. `node test/kor.mjs <prov> <bana>`, till exempel `butik emporia`. Titta på bilder av det du ändrat.
4. Ändras tjejernas form i `verktyg/forma.js`: kör sedan också `node verktyg/plagg.js`, annars passar inte kläderna.
5. `git push origin HEAD:main`, och vänta tills GitHub Pages är klar innan du skickar länken.

---

# Gamla 2D-spelet, och samarbetet med ChatGPT

Resten gäller `kalla/skolgarden.html` och ChatGPT:s grenar. Säger det emot reglerna ovan gäller reglerna ovan.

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
1. **ChatGPT jobbar aldrig direkt i `main`.** Gör en egen gren (t.ex. `chatgpt/<vad>`) och en pull request. Claude läser och för in den.
2. **En ändring i taget**, liten och tydlig. Skriv i pull requesten vad som ändrats och hur det testats.
3. **Läs inte hela `skolgarden.html` på en gång** – den har jättelånga base64-rader (bilder). Sök med grep.
4. Inga hjälptexter i spelet. Inga snabba skor/dash. Tjejerna får inte se arga ut på startbilden.
5. Inga personuppgifter i filer eller commits.
6. ChatGPT publicerar inget själv. Claude lägger upp på `main` direkt.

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
