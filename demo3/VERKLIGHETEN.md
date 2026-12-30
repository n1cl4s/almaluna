# Verkligheten bakom

Slutbanan efter **Fallet** och före **Hemresan**. Skuggslottet och Skuggkungen finns kvar i källkoden som en valfri extrabana via direktlänk, men är inte längre med i kartans kedja eller slutet på huvudberättelsen. Ny slutkedja är Fallet → Verkligheten bakom → Hemresan.

Direktlänk till banan när branchen är publicerad:
`https://n1cl4s.github.io/almaluna/demo3/#verkligheten`

## De fem delarna

1. **Rummet som inte kan finnas** (x 0–64): en köpcenterkorridor med butiksfönster och lampor som börjar om två gånger. Första varvet är nästan normalt. Andra varvet har dörrar och hyllor hamnat upp och ner. Tredje varvet spricker glaset och dörren framme går att nå.
2. **Tyngdlösheten** (x 100–168): golvet tar slut vid den höga väggen. Håll åt höger för att klättra uppför den; vänster går ner igen och hoppet kastar ut från väggen. Uppe på taket vänder tyngden tillbaka och vägen fortsätter genom en öppning som inte borde finnas.
3. **Den omöjliga världen** (x 180–312): tre rum efter varandra – skolgården med skolklockan upp och ner och ett köpcentrumgolv, skogen som växer genom butiksfönstren, och Emporias rulltrappa som leder rakt upp i ingenting genom träden. Dörrarna längst fram bär namn på nästa plats.
4. **Två verkligheter** (x 320–407): Alma och Luna har varsin lysande platta. Stå på den som hör till den syster du styr tills ett eko stannar på plattan. Byt syster och väck den andra plattan inom 20 sekunder. När båda lyser samtidigt byggs bron över gapet.
5. **Utgången**: bron leder till ett hål i verkligheten. Hoppa in i ringen; spelet går då vidare till Hemresan.

## Det egna innehållet
- **Fysik:** `legStep` i `src/verkligheten.js` är en liten egen väggfysik. Den används bara i tyngdlöshetsrummet. Standardfysik, hopp och systerbyten används överallt annars.
- **Två verkligheter:** ekona på plattorna är visuella och spelmekaniska. Plattorna hålls öppna i 20 sekunder medan man byter syster och går till den andra. Bron är inte solid innan båda plattorna hålls öppna.
- **Portaler:** dörrarna flyttar spelaren med spelets vanliga `flytta`, vilket snäpper kameran och bevarar kontrollen. Inga nya nätverks- eller lagringsberoenden finns.
- **Tema och ljud:** `TEMAN.verkligheten`, `MUSIK.verkligheten` och `PLATS.verkligheten` ger banan egen färgpalett, eget musikstycke (klocka, flöjt, stråkar) och egna platsljud.
- **Text:** enligt ägarens regel om lite text finns inga nya berättarkort eller pratbubblor. Endast skyltar i miljön visar platsernas namn och de två plattornas systrar (ALMAS VERKLIGHET / LUNAS VERKLIGHET). Inga nya repliker har lagts till.
- **Samling:** egna stjärnor, bokstäverna HEMMA och nya mål i `mal.js`.

## Begränsningar och vad som måste provas
- Bygget och statiska kontroller är gjorda i denna miljö. **Banan är inte spelad i webbläsare eller på telefon här.** Fysik, kameraklipp, portalövergångar, tidtagning på ekona och ljudmix behöver provas med riktiga tangenter och pekskärm.
- Särskilt värda att titta efter:
  - att väggklättringen känns kontrollerad och att hoppet från väggen landar på taket,
  - att kameran inte visar tomrum eller skymmer Alma/Luna i korridoren och tyngdlösheten,
  - att ekot på Alma/Luna-plattorna syns tydligt och att 20 sekunder känns rimligt,
  - att bron blir solid först när båda plattorna lyser,
  - att målringen vid hålet går att träffa med ett vanligt hopp och att övergången till Hemresan startar,
  - att skyltarna syns men inte konkurrerar med figurer och hinder,
  - att musiken inte upplevs för dyster eller för tyst jämfört med Fallet.
- `kartmard.js` har en ny ö-ikon för verkligheten, men övriga kartbilder och berättartexter från gamla slutet kan behöva en språklig genomgång.
- Skuggslottets filer, boss och musik är kvar. Banan är inte längre med i `kartmard.js` eller i kedjan från Fallet, men kan fortfarande öppnas med direktlänken `#skuggslottet` om man vill behålla den som extrabana.

## Kontroll
Kör efter bygget:

```powershell
node demo3/test/verkligheten.mjs
```

Testet kontrollerar berättelsekedjan, de fem delarnas källmarkörer, nya tema-/musik-/samlingsposter och att slutbanan finns i den byggda bundlen. Det ersätter inte ett speltest.
