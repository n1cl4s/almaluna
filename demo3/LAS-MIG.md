# Skolgården – Rayman-känsla i Alma & Lunas stil

En fristående bana. `index.html` är hela spelet i en fil och fungerar utan nät.

| Fil | Vad |
|---|---|
| `verktyg/forma.js` | Skulpterar figurerna och katten → `src/figurer.bin` (mått överst i `figur()`) |
| `src/poser.js` | Alla rörelser: vila, spring, hopp, landning, broms, sväv, kryp, jubel |
| `src/flicka.js` | Skelett, hår och tyg som fjädrar, ansikte |
| `src/spelare.js` | Styrning: fart, hopp, hoppbuffert (`BUFFERT`), hopp efter kanten (`KANTTID`) |
| `src/bana.js` | Mark, hinder, stjärnor och alla lager |
| `src/fran_demo.js` | Skolhus, klätternät, lådor, däckgunga, flagga, boll och bokstäver från `demo/` |
| `src/main.js` | Ljus, kamera, startbild, systern som följer efter, Lo |

```
npm install
npm run form      # bara om figurernas form ändrats
npm run build
node test/foto.mjs index.html test/robot.mjs   # går alla vägar att klara?
node test/foto.mjs index.html test/rok.mjs     # spelar på riktigt med tangenterna
```
Testerna behöver Windows, Edge och playwright. Ändra aldrig `index.html` för hand.

## Byggvarianter och startoptimering

- `npm run build` skapar `index.html`: hela spelet i en enda fil, inklusive komprimerad figurdata och startbild. Fungerar offline och via `file://`.
- `npm run build:web` skapar `web/index.html` + `web/assets/`: samma spel, men JavaScript, figurdata och startbild är separata filer. Figurdata och startbild har innehållshash i namnet så att de kan cachas länge och återanvändas mellan versioner. HTML:en är liten och innehåller bara skal, stil och laddindikator.
- `npm run build:all` bygger båda varianterna. `npm run test:build` kontrollerar filerna och storlekarna utan webbläsare.
- Den gamla oanvända `src/start.png` är borttagen. Bygget har länge använt `src/start.webp`.

Webbversionen ska serveras över HTTP(S), till exempel GitHub Pages eller `python -m http.server` i `demo3/web`. Den kan inte öppnas direkt via `file://` eftersom webbläsaren då blockerar moduler och `fetch`.

### Prestandamätning (A)

Öppna spelet med `?prestanda` i adressen för att automatiskt logga en mätrapport i konsolen vid start och därefter var tionde sekund. Mätningen kan också göras manuellt:

```js
SPEL.prestanda.rapport()     // starttider, bildrutor, draw calls, geometrier, texturer, ljudnoder och minne
SPEL.prestanda.nollstallBilder()
```

Märken i `uppstart` är relativa till modulstart. `bilder` visar medel, median, p95, p99, max och antal bildrutor över 20/33 ms. `senasteRender` samlar siffror från alla renderpasser, även filmens. `ljud` räknar skapade toner, brus och bufferter så att man kan jämföra före/efter en ljudoptimering.

### Brotli för figurdata (B)

`figurer.bin` är redan deflate-komprimerad och kan därför inte bli mycket mindre av ännu en gzip-omgång. Webbbygget skapar därför även `assets/figurer-<hash>.br` med Brotli kvalitet 11: cirka 865 kB i stället för 1 266 kB. Webbläsaren provar först att `new DecompressionStream('brotli')` accepteras och hämtar därefter Brotli-filen. Saknas stödet hämtas aldrig Brotli-filen, utan bara den hashade deflate-filen. Endast om en webbläsare accepterar formatet men själva avkodningen ändå misslyckas kan deflate-filen behöva hämtas som reserv. Inline- och offlinebygget är oförändrat med sin inbäddade deflate-data.

### Filmkvalitet (C)

- `?film` eller `?film=auto` – hög kvalitet, nedgraderas automatiskt vid ihållande bildtider över 20,5 ms.
- `?film=balanserad` – låst nivå med 8 AO-samplingar, 16 solstrålar, ingen djuposkärpa.
- `?film=prestanda` – låst nivå med 4 AO-samplingar, ingen djuposkärpa, inga solstrålar och ingen blomning.
- utan `film` eller `?film=av` – vanlig snabb rendering utan filmkedjan.

Kör `SPEL.film?.status()` i konsolen för aktuell nivå. `SPEL.film.satt('balanserad', false)` byter manuellt och `SPEL.film.anpassa(ms)` är den automatiska nedgraderingen. `npm test` kör bygg- och prestandatesterna.
