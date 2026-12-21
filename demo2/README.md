# Alma & Luna – demo 2

Första steget i spelplanen ("Alma & Luna – spelplan"). Spelet är ett sidoscrollande 2,5D-spel med samma upplägg som
Donkey Kong Country: Tropical Freeze, Rayman Legends och Yooka-Laylee and the Impossible Lair.

Öppna `index.html` i webbläsaren (fungerar utan nät).

## Vad som finns
- **Nya figurer:** stiliserade tjejer med stora huvuden och ungefär 1,5 gånger större i bild än i demo/ihop.
  - Alma: orange halsduk som fladdrar.
  - Luna: rosa paraply.
- **Lagspel (Donkey Kong):** systern springer bakom och är ett extra liv. Blir man träffad flyger hon iväg i en bubbla.
  Hon kommer tillbaka vid nästa lykta eller vänbubbla.
- **Byt:** Alma kryper genom tunnlar, Luna knuffar lådor och svävar med paraplyet. Hindren kräver rätt syster, och det
  finns alltid en lykta eller en vänbubbla före dem, så man kan aldrig fastna.
- **Skolgården som nav (Yooka-Laylee):** man går in genom dörrarna. Det finns inga menyer.
- **Tre banor:** Godisskogen, Molnöarna och Nattslottet.
- **Samlarsaker:** stjärnor, bokstäver som stavar banans namn och tre kattungar att rädda per bana.
- **Nattslottet:** slutbanan, öppen från början. Varje räddad kattunge ger ett extra skydd där. Den har inga sparplatser,
  så man börjar om från början.
- **Kontroller:** bara ←, →, Hopp och Byt. På datorn: piltangenter, mellanslag och X.
- **Sparning:** framstegen sparas i webbläsaren.

## Inte gjort än
Följande saknas: bossar, rytmbanor, katten som följeslagare, musik, fler banor per värld, spegelbanor och test på riktig iPhone.

## Bygga
```
npm install
node verktyg/bygg.js        # src/ -> index.html
```
- `src/banor.js`: banorna som textrutnät. Teckenförklaringen och måtten står överst i filen.
- `src/figurer.js`: tjejerna, fiender och saker.
- `src/main.js`: rörelse, kamera och spelregler.
- `src/ljud.js`: ljud.
