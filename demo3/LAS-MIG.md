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
