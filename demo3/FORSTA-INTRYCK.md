# Första intrycket – vad som lades till

Det här passet ändrar inte fysik, kamera, tempo, musik eller banornas hinder. Det hjälper nya spelare att förstå och hitta in, och gör spelet lättare att upptäcka och lita på.

## 1. Rastkortet på Skolgården
- En liten, skippbar guide visas **en gång** när man börjar spela Skolgården första gången. Den pausar spelet medan kortet är öppet och återupptar samma stund när man stänger det.
- Kortet förklarar fyra saker: springa/hoppa, byta syster, samla samt målet med skolklockan.
- En hjälpknapp med **?** finns kvar under spel och öppnar kortet igen. Tangenten **H** fungerar också.
- `?guide=0` stänger av den automatiska visningen. `?guide=1` visar kortet nästa gång även om det redan setts.
- Allt är lokalt i webbläsaren (`alma3d-rastkort-v1`); inget skickas över nätet.
- Tangentbordet fångas medan kortet är öppet så att spelet inte styrs bakom det. Fokusringar och `aria-modal` finns för skärmläsare och tangentbordsnavigering.

## 2. Landningssida och trailer
- `valkommen/index.html` är en responsiv landningssida för spelet med nyckelkonst, 18-sekunderstrailern, funktioner, kontroller och tydliga spela-knappar.
- Sidan har riktig titel, beskrivning, canonical, Open Graph, Twitter-kort och JSON-LD för sök- och delningstjänster. Till skillnad från spelsidan är den inte `noindex`.
- Trailern och affischen ligger i `media/`. Landningssidan länkar till spelet på `../`.
- Installationsknappen visas bara när webbläsaren erbjuder installation av PWA:n.
- `prefers-reduced-motion` respekteras och alla interaktiva element har synliga fokusmarkeringar.

## 3. Fältprov på riktig telefon
- `playtest/forsta-fem-minuterna.md` är ett färdigt femminutersprotokoll med öppna uppgifter, mått och tolkningsguide.
- `playtest/protokoll.html` är ett offlineformulär med timer, tidtagning för milstolpar, skattningsskalor, teknikkontroller, lokal automatisk sparning och export till JSON eller PDF/utskrift.
- **Provet är ännu inte genomfört.** Det måste göras av en människa med en riktig telefon och en ny spelare. Formuläret hjälper till att samla in rätt observationer.

## 4. Automatiska kontroller
- `test/smoke.mjs` kontrollerar bygget, den inbäddade startbilden, Rastkortet, landningssidans metadata och alla lokala resurser, PWA-filerna, trailern samt fältprovet.
- `.github/workflows/demo3.yml` installerar, bygger och kör smoke-testet på GitHub Actions för ändringar i `demo3/` och på pull requests.
- Kör lokalt: `npm test --prefix demo3` (förutsätter att `index.html` är byggd).
- De befintliga tunga Edge/Playwright-testerna är kvar och kräver fortfarande Windows, Edge och Playwright. Det här smoke-testet ersätter dem inte; det ger en snabb, plattformsoberoende grind.
