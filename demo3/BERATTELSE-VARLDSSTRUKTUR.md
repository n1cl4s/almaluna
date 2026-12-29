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


## Viktigt tillägg – Godislandet och Mardrömmarna

En kontroll av den faktiska banlistan i `demo3/src/banor.js` visar att Godislandet redan är en stor sammanhängande del av spelet och ligger före Den lysande skogen i den nuvarande progressionen. Mardrömskapitlet finns också redan: Staden upp och ner, Mörkskogen, Nöjesfältet, Fallet och Skuggslottet, följt av den filmiska banan Där är ni ju!. Dessa ska inte tas bort eller behandlas som sidospår.

### Rekommenderad kampanjdramaturgi – bygg vidare på befintlig ordning

1. **Verkligheten – Malmö:** Skolgården → Skateparken → Fotbollsplanen → Emporia → Cykelturen → Extreme Zone.
2. **Godislandet – den lockande drömmen:** Godisbutiken → Lösgodisdalen → Chokladfabriken → Glassberget → Sockervaddsmolnen → Bakverken → Godisorkestern.
3. **Ljusvärlden – själarna vaknar:** Den lysande skogen → Månsjön → Klockgrottan → Molnriket → Svamptrippen → Dimdjungeln → Ljusträdets krona → Konserten.
4. **Mardrömmarna – drömmen vänds:** Staden upp och ner → Mörkskogen → Nöjesfältet → Fallet → Skuggslottet.
5. **Hemkomsten:** Där är ni ju!.

Den här ordningen bygger direkt på nuvarande `vidare`-kedjor i banlistan, så den är en berättelsemässig tolkning av den existerande spelstrukturen – inte ett beslut att flytta banor eller ändra upplåsning.

### Godislandet – varför finns det?

Godislandet ska först kännas som en fantastisk belöning efter Malmö: färgstarkt, lekfullt, musikaliskt och fullt av överraskningar. Men det ska också bära en liten ledtråd om att världen inte är helt verklig.

- Godisbutiken är tröskeln: ett vardagligt skyltfönster blir omöjligt stort och leder in i en sagovärld.
- Lösgodisdalen och Chokladfabriken är lekfulla upptäckarbanor.
- Glassberget och Sockervaddsmolnen skruvar upp skalan och rörelsen.
- Bakverken och Godisorkestern blir den stora färgstarka finalen.
- I bakgrunden kan små fel börja synas: en melodi som går baklänges en sekund, en skugga som inte följer sin ägare, eller en stjärna som slocknar. Inget skräckbetonat ännu.

Berättelsefunktion: Godislandet är en drömlik lockelse och en mjuk övergång från vardagen till det övernaturliga. Det ska inte antydas att godis eller glädje är ont. Det är själva drömvärlden som någon håller på att påverka.

### Övergången från Godislandet till Ljusvärlden

Efter Godisorkesterns final stannar musiken plötsligt. En ton fortsätter ensam och blir till ett pulserande ljus. Scenen går från färgstark konfetti till små svävande ljusfrön. En stig av ljus leder in i Den lysande skogen.

Här sker den första tydliga själsförvandlingen: Alma och Luna ser sina vanliga kroppar som vilande ljusminnen, medan de själva vaknar i sina lysande former. För att undvika motsägelse med att de tidigare rört sig i Godislandet ska spelet visa att Godislandet är en drömvärld de upplever före eller under själva själafärden – inte att de plötsligt lämnar kropparna två gånger. Den enklaste lösningen är att låta portalen vid trädet i Skolgården föra dem genom en kedja av drömvärldar: Godislandet är den första, lekfulla zonen, och Den lysande skogen är platsen där de förstår vad de egentligen är.

### Mardrömmarna – samma värld, men drömmen har blivit korrumperad

Mardrömskapitlet ska kännas som en medveten kontrast till Godislandet och Ljusvärlden, inte som en helt orelaterad nivåsamling.

- **Staden upp och ner:** verklighetens regler vänds. Hus, vägar och gravitation känns fel. Här märker systrarna att någon kan förvränga minnen av deras hem.
- **Mörkskogen:** ljus från Ljusvärlden finns kvar, men är svagt och måste skyddas. Skuggvarelserna kan vara rädda och förvirrade, inte bara onda.
- **Nöjesfältet:** något som borde vara roligt blir kusligt genom tomma karuseller, avlägsen musik och rörelser som upprepas. Behåll äventyrskänslan; undvik ren skräck.
- **Fallet:** en stor surrealistisk sekvens där banans riktning och gravitation skiftar. Låt spelaren känna att de tappar fotfästet i drömmen.
- **Skuggslottet:** konfrontationen med kraften som har förvrängt drömmarna. Det bör knyta ihop tidigare visuella ledtrådar och bossmotiv.

### Mardrömmarnas orsak – förslag

En kraft som kallas **Drömslukaren** har börjat äta upp minnen och ljus från drömvärldarna. Den skapar inte ondska ur tomma intet; den vrider det som redan finns. Därför kan en godisorkestermelodi bli kuslig, en trygg skolgård bli en uppochnedvänd stad och en vänlig skuggvarelse bli skräckslagen.

Detta ger spelaren en tydlig känslomässig resa:
- Godislandet: förundran och glädje.
- Ljusvärlden: upptäckt, samhörighet och hopp.
- Mardrömmarna: osäkerhet, mod och att möta det man inte förstår.
- Hemkomsten: lättnad och en känsla av att ha vuxit.

### Hemkomsten – Där är ni ju!

Efter Skuggslottet ska bossens nederlag inte bara sluta i en segerpose. Ljuset från de återställda världarna samlas och visar vägen tillbaka till trädet i Skolgården. Systrarna vaknar i sina kroppar. Det är fortfarande vårdag. Den lilla lysande knoppen på trädet visar att äventyret var verkligt och att en förbindelse finns kvar.

## Produktionsordning

- Behåll alla nuvarande ban-ID:n och `vidare`-länkar tills kartor, upplåsning och sparlogik har granskats tillsammans.
- Berättelsemässigt knyt ihop Godisorkestern → Den lysande skogen med en tydlig övergång.
- Knyt ihop Konserten → Staden upp och ner med ett första tydligt tecken på att drömmarna korrumperas.
- Först därefter byggs den fulla portalen/introsekvensen och slutliga hemkomsten.
- Godislandet och Mardrömmarna ska ha egna visuella identiteter och musikaliska teman; använd inte samma blågröna ljusfilter över alla drömvärldar.
