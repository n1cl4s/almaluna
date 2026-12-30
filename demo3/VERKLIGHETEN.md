# Verkligheten bakom – spelbar slutbana

Grenen utgår från `feat/verkligheten-bakom-20261229`. Bara `demo3/` har ändrats. Fallet → Verkligheten bakom → Hemresan. Lo är inte med; Skuggslottet är fortfarande utanför huvudkedjan.

## Fem delar
1. **Rummet som inte kan finnas.** Tre korridorvarv, förändrade dörrar och skyltfönster, rörlig utgång och en frivillig felaktig dörr till ett gömt minne. Hoppa in i den lila ringen på andra varvet för avstickaren.
2. **Tyngdlösheten.** Håll åt höger för att springa längs rummets fyra riktningar. På vägg och tak arbetar rörelse och hopp i den lokala tangent- och normalriktningen. Kameran och figurerna vrids tillsammans. Efter rummets sista hörn kommer man tillbaka till vanlig fysik på takplattformen.
3. **Den omöjliga världen.** Skolgården övergår i skogen och Emporia genom dörrar. Nya fysiska plattformar leder till alternativa höjdvägar och nattglim.
4. **Två verkligheter.** Väck Almas och Lunas plattor inom 20 sekunder (byt syster i enspelarläge eller använd varsitt reglage i tvåspelarläge). Sedan flyttar sig plattorna. Efter andra steget reser sig bron. Båda måste korsa sömmen inom 4,5 sekunder från den förstas passage. Om tiden går ut får de försöka igen från bron.
5. **Hålet hem.** Hoppa in i den ljusa öppningen. Kort filmisk övergång utan resultatruta, med bevarad resultatsparning och fortsättning till Hemresan.

Fyra nattglim, HEMMA-bokstäverna, fyra hjärtan, två glaslådor via den befintliga spelmekaniken. Ingen global ändring av spring- eller hoppfysiken: endast gravitationsrummet har egen styrning. Scenen bygger på det befintliga spelets geometri och musik. Den nya tyngdlösheten består av tre lokala omvända ytor plus den vanliga golvfysiken, inte en omskrivning av hela fysikmotorn.

## Kontroller
- `npm run build && npm test`: byggd bundle och kontraktkontroll.
- `CHROME=/path/to/chrome node test/kor.mjs verklighet verkligheten`: automatiserat inputprov i riktig Chromium. Start, båda figurer synliga, tre korridorvarv, hopp i alla tre specialtyngdzoner, samtliga tre pusselsteg, mål och övergång till Hemresan. Ingen teleport eller teständring av fysiken.
- `CHROME=/path/to/chrome node test/kor.mjs verklighet-mobil verkligheten`: separat kontroll av mobil touchstart och tvåspelarläge.

Proven använder Chromium, inte fysisk iPhone. Visuell känsla, ljudmix och svårighetsgrad behöver fortsatt ägarens speltest.
