# Alma & Luna – berättelse, världar och övergångar

Status: designförslag för demo3. Detta dokument ändrar inte befintlig spelkod, banordning eller sparfiler.

## Vad som redan finns

- Malmö-världen börjar med Skolgården och fortsätter via Skateparken, Fotbollsplanen, Emporia/Cykelturen och Extreme Zone.
- Drömvärlden har en egen ö-karta. Dess åtta banor ligger redan i ordningen: Den lysande skogen, Månsjön, Klockgrottan, Molnriket, Svamptrippen, Dimdjungeln, Ljusträdets krona och Konserten.
- Drömvärldens karta bygger broar mellan öarna när banorna klaras.
- Spelet har redan banövergång, världsladdning, filmiska slutögonblick och två exempel på världsförvandlingar (Frusna Månsjön och Glassberget smälter).
- Den lysande skogen är redan en stor, sammanhängande bana med sju tydliga delar: gläntan, lila träsket, jätteträdet, rotrutschen, mossjätten, skuggvågen och Nattmalen.

## Rekommenderad berättelseordning

### Prolog – Skolgården: från vintermorgon till vår

Behåll Skolgården som första spelbara bana. Dela den visuellt i fem sammanhängande faser, utan att skapa fem separata nivåer:

1. Gryning: kallt blått mörker, frost, snörester, tända fönster och gatlyktor.
2. Första ljuset: himlen ljusnar, snön droppar från tak och grenar, fåglar hörs.
3. Morgon: mer dagsljus, vattenpölar, grus och blöt asfalt.
4. Vår: gräset blir grönare, knoppar och små blommor syns.
5. Målet: klar vårdag med varmt solljus – samma årstid och känsla som dagens Skolgård.

Förändringen ska följa spelarens framåtrörelse. Använd mjuka överlappande övergångar i himmel, ljus, markmaterial, vegetation, ljud och partiklar. Undvik en plötslig färgväxling mitt i banan.

### Ögonblicket vid det gamla trädet

Vid slutet av Skolgården hittar systrarna ett gammalt träd med en liten ljuspunkt i stammen. När de kommer nära svarar trädet på deras närvaro:

- Ljudbilden dämpas och vardagsljuden försvinner gradvis.
- Små ljuspartiklar börjar följa dem.
- Rötterna lyser under marken och en ring av ljus öppnas mellan rötterna.
- Kameran går närmare och visar deras förvånade reaktioner.
- Ljuset omsluter dem. Deras kroppar blir kvar sovande i en skyddad glänta vid trädet; de har inte dött.
- Deras medvetande/själsljus förs genom portalen till Ljusvärlden.

Det ska vara tydligt att de är levande och kan komma hem igen. En kort bild av deras kroppar som vilar tryggt vid trädet räcker för att förklara detta.

### Kapitel 1 – Den lysande skogen: själarna vaknar

Den lysande skogen blir första stora spelvärlden efter prologen. Behåll banans befintliga sju delar och bygg berättelsen runt dem:

1. Gläntan – Alma och Luna vaknar i sina ljusformer och ser sina kroppar/siluetter som ljusminnen.
2. Lila träsket – de upptäcker att skogens ljus håller på att försvinna.
3. Jätteträdet – de lär sig att skogen är en passage mellan världarna.
4. Rotrutschen – första stora fartsekvensen och en tydlig färd djupare in.
5. Mossjätten – ett möte som visar att alla skuggvarelser inte är onda.
6. Skuggvågen – skogens mörker blir ett aktivt hot.
7. Nattmalen – boss och klimax; skogens hjärta tänds igen.

Behåll den egna grafiska stilen och de befintliga fienderna. Ori-känslan ska komma från ljus, siluetter, rörelse, djup och musik – inte genom att kopiera Ori-figurer.

### Kapitel 2 och framåt – den befintliga Drömvärlden

Behåll den etablerade ö-kartan och banordningen:
Den lysande skogen → Månsjön → Klockgrottan → Molnriket → Svamptrippen → Dimdjungeln → Ljusträdets krona → Konserten.

Varje bana ska ge en ny ledtråd om varför Ljusvärlden håller på att slockna och hur systrarna kan hitta tillbaka. Broarna som byggs på kartan blir en synlig symbol för att de återställer förbindelsen mellan världarna.

Malmö-världen och dess befintliga banor ska finnas kvar. Den bör fungera som verklighetens hemvärld och återkomstpunkt, inte raderas eller byggas om i detta steg. Den exakta placeringen av Malmö-kapitlet i den fullständiga kampanjen bör bestämmas innan progression eller sparlogik ändras.

## Övergångar – fem återkommande typer

1. Bana till bana i samma värld: behåll snabb och responsiv övergång. Låt miljöljud och färgton förvarna om nästa bana.
2. Bana till världskarta: gör slutögonblicket till en kort spelbar/filmisk händelse. Visa den nya ön eller bron som öppnas.
3. Verklighet till Ljusvärlden: en unik, längre portalövergång vid trädet. Ingen vanlig laddningsskärm ska bära hela berättelsen.
4. Inträde i själsform: låt figurerna gradvis bli genomskinliga och lysande under själva sekvensen. Spelkontrollerna ska återkomma först när förvandlingen är klar.
5. Återkomst: visa ljuset färdas tillbaka genom trädrötterna och systrarna vakna i sina kroppar. Vårdagen på Skolgården ska kännas igen, men med en liten bestående förändring – exempelvis en ny lysande knopp på trädet.

## Viktiga spelregler för genomförandet

- Gör inte en stor omordning av BANOR, DROMBANOR, kartornas upplåsning eller sparnycklar i första implementationen.
- Lägg först till en isolerad berättelsesekvens och miljöförändringen i Skolgården på en egen branch.
- Återanvänd existerande kamera, partiklar, ljud, filmövergång och laddningsflöde där det passar.
- Testa mobilprestanda och återstart/laddning. Övergången får inte skapa dubbla animationer, fastna i svart bild eller förlora spelarens sparade progression.
- Bygg först en tydlig vertikal slice: Skolgårdens sista 20–30 sekunder → portal → första spelbara minuten i Den lysande skogen.
- När den fungerar kan hela berättelseordningen och kartkopplingen beslutas och implementeras separat.

## Föreslagen första leverans

En ny, avgränsad gren som innehåller:
1. Skolgårdens visuella gryning-till-vår-förändring.
2. En portalhändelse vid skolans gamla träd.
3. En kort sekvens som visar kropparna vila tryggt och själsljuset färdas iväg.
4. En mjuk landning i första delen av Den lysande skogen.
5. Tester för att kontrollera att vanlig banstart, omstart, mobil och befintlig världskarta fortfarande fungerar.

Avgränsning: endast demo3. Ingen ändring av main, produktion eller andra mappar.
