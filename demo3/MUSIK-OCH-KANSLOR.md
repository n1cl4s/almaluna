# Musik, ljud och känslomässig spelrytm – Alma & Luna

## Vision
Musiken ska inte försöka manipulera fram en viss signalsubstans med en påstådd magisk frekvens. Den ska skapa förutsättningar för starka, positiva spelkänslor genom melodi, harmonik, rytm, dynamik, ljudrespons, förväntan, överraskning, lättnad och systerskap.

Målet är en egen identitet:
- Ori: emotionell orkestrering, organiska klanger, röst/kor som färg, teman som utvecklas med berättelsen.
- Rayman Legends: lekfull rytm, tydlig musikalisk personlighet per värld och musik som kan samspela med spelmoment.
- Donkey Kong Country / Tropical Freeze: minnesvärda melodier, stark groove, tydliga bas- och slagverksmotiv, stora dynamiska skiften och miljöljud som känns fysiska.

Detta är stilreferenser, inte melodier eller arrangemang att kopiera. All musik ska vara originalkomposition.

## Viktig vetenskaplig princip
Det finns ingen validerad frekvens (till exempel 432 Hz, 528 Hz eller en viss binaural frekvens) som pålitligt får hjärnan att frisätta dopamin, serotonin eller oxytocin. Använd inte sådana påståenden i design eller marknadsföring.

Musik kan däremot påverka känslor, fysiologisk aktivering, förväntan och belöningsupplevelse. Musikaliska belöningsreaktioner har bland annat kopplats till dopaminerga system, men effekten beror på individ, sammanhang och musikens uppbyggnad. Sociala och gemensamma musikupplevelser kan bidra till samhörighet, men oxytocin är inte en enkel knapp som ett soundtrack kan trycka på.

## Det befintliga systemet – bygg vidare
Demo3 har redan:
- egen musik per bana i src/musik.js
- Web Audio-baserad ljudmotor i src/ljud.js
- musik uppdelad i matta, bas, slagverk och melodi
- dynamiska lägen normal, lugn, jakt och befriad
- inspelade lager i demo3/musik/
- tester för musikrendering och drömmusik

Detta är en bra grund. Byt inte ut systemet eller lägg till ett parallellt ljudsystem. Nästa steg är att lyssna på och kvalitetssäkra det som finns, sedan förbättra det selektivt.

## Ljuddramaturgi – spelaren ska känna en resa

### 1. Upptäckt
- Få instrument, luft och tydlig melodisk signatur.
- Små ljudmotiv svarar på ljus, växter, hemliga vägar och nya miljöer.
- Låt tystnad och naturljud få utrymme.

### 2. Rörelse och flow
- En tydlig puls som stödjer rörelsen, inte tvingar spelaren till exakt timing.
- Bas och slagverk växer när spelaren får fart eller kedjar lyckade rörelser.
- Lägg till rytmiska accenter vid perfekta studsningar, systerbyten och landningar – men håll effekterna korta och musikaliskt tonala.
- Undvik att spela en hög belöningssignal för varje liten handling; spara de starkaste accenterna till verkliga höjdpunkter.

### 3. Förväntan
- Ta bort eller filtrera bort vissa lager inför en stor händelse.
- Använd stigande harmonik, ostinato, crescendo och fraser som inte riktigt landar förrän spelaren når målet.
- Bygg spänning utan att bara höja volym eller tempo.

### 4. Triumf
- Låt harmoniken öppna upp, melodin stiga och instrumenteringen breddas.
- En belöningsfras ska vara kort nog att kännas direkt, men utvecklas till ett minnesvärt musikaliskt ögonblick.
- Ge spelaren en tydlig känsla av att ha lyckats utan att avbryta kontrollen.

### 5. Trygghet och samhörighet
- Återkom till Alma och Lunas gemensamma musikaliska tema.
- När systrarna är tillsammans kan deras melodier mötas i terser/sexter eller call-and-response.
- När de är åtskilda kan temat delas upp mellan instrument och återförenas när de hittar varandra.
- Använd mänskliga röster/kor sparsamt och med känsla; inte som konstant bakgrund.

## Världarnas ljudidentitet

| Värld | Musikaliskt språk |
|---|---|
| Skolgården | varm, vardaglig, nyfiken; trä, piano, mjuk gitarr, lätta stråkar |
| Godislandet | lekfullt, studsigt, färgstarkt; marimba, pizzicato, vissling, handklapp och ovanliga rytmiska svar |
| Rotgången | musiken från Godislandet tunnas ut; organiska pulser, mjuka stråkar och ett nytt frö till systrarnas tema |
| Den lysande skogen | bred emotionell orkestrering, flöjt, harpa, stråkar och försiktigt körlager; förundran snarare än konstant epik |
| Månsjön | långsammare flöde, mjuka övertoner, klockor och vattennära texturer |
| Klockgrottan | nästan tyst, resonans, enstaka toner och spelvärldens egna ljud |
| Molnriket | luftigt, expansivt och hoppfullt; melodin får mer utrymme |
| Mardrömmarna | bekanta teman förvrängs harmoniskt och rytmiskt; undvik generisk skräckmusik |
| Hemresan | samma ursprungliga familjetema återkommer i en varm, enkel och fullbordad version |

## Dynamisk musik kopplad till spelet
Använd befintliga musiklägen och lager som grund. Lägg till försiktiga övergångar:
- Normal: full grundkomposition.
- Lugn: färre rytmlager, mer rymd.
- Jakt: tydligare puls och bas, men ingen onödig volymökning.
- Befriad: harmoniskt och melodiskt lyft, mer bredd snarare än bara högre ljudnivå.

Möjliga spelhändelser:
- hög fart/flow: ett extra rytmlager kan smyga in efter en kort tröskel
- perfekt studsserie: små tonala accenter som följer låtens tonart
- systerbyte: ett kort musikaliskt svar mellan två instrument
- hemlighet hittad: en unik två- till fyratakters fras
- bossfas: förändra bas/ostinato och harmonik utan hårda avbrott
- återförening: systrarnas två motiv spelas tillsammans

Allt ska fungera även om spelaren står stilla, missar tajming eller spelar på låg volym. Musik får aldrig göra spelet svårare att läsa.

## Frekvenser, tonhöjd och mix
- Arbeta med tonart, register, klangfärg, rytm och dynamik – inte pseudovetenskapliga Hz-recept.
- Håll subbasen kontrollerad så att mobilhögtalare inte tappar viktiga delar av musiken.
- Undvik vassa, långvariga högfrekventa ljud och överdriven kompression.
- Låt spelaren styra musik- och effektvolym separat.
- Ge möjlighet att stänga av musik och behålla viktiga spel-ljud.
- Testa med hörlurar, mobilhögtalare och låg volym.
- Normalisera ljudnivåerna mellan banor så att ingen bana plötsligt upplevs mycket starkare.

## Första musikaliska vertikala slice
Välj Den lysande skogen eller Rotgången:
1. Börja med en lågmäld miljötextur och ett enkelt motiv.
2. När spelaren börjar röra sig växer en mjuk puls in.
3. En lyckad kedja lägger till ett diskret rytmlager.
4. En hemlighet ger en kort melodisk variation.
5. Vid banans stora utsikt öppnas harmoniken och ett tunt körlager kommer in.
6. När Alma och Luna möts hörs deras motiv tillsammans.

## Produktionsordning
1. Rendera befintliga låtar till ljudfiler och lyssna på dem; granska särskilt nivåer, melodier, loopar och övergångar.
2. Skapa en kort spellista med nuvarande teman för Skolgården, Godislandet, Ljusvärlden och Mardrömmarna.
3. Välj en bana som musikaliskt pilotprojekt.
4. Förbättra dynamiska övergångar och respons på spelhändelser.
5. Testa på mobil och hörlurar med separat musik-/effektvolym.
6. Först därefter utöka fler banor.

## Godkännandekriterier
- Musiken är minnesvärd och tydligt skild mellan världar.
- Loopar och övergångar märks inte som tekniska skarvar.
- Dynamiska lager följer spelets energi utan att störa kontroll eller läsbarhet.
- Viktiga spelhändelser får musikalisk respons som känns belönande men inte tjatig.
- Ljudmixen fungerar på mobil, hörlurar och låg volym.
- Alla musikförbättringar använder originalmaterial och spelets befintliga ljudarkitektur.
