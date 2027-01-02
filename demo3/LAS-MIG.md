# Skolgården – Rayman-känsla i Alma & Lunas stil

En fristående bana. `index.html` är spelets kod och `del/` dess stora data (figurer, kläder, syskon, hejarop). Båda byggs av `verktyg/bygg.js` och ändras aldrig för hand. Spelet fungerar utan nät, se "Laddningen".

| Fil | Vad |
|---|---|
| `verktyg/forma.js` | Skulpterar figurerna och katten → `src/figurer.bin` (mått överst i `figur()`) |
| `src/poser.js` | Alla rörelser: vila, spring, hopp, landning, broms, sväv, kryp, jubel |
| `src/flicka.js` | Skelett, hår och tyg som fjädrar, ansikte |
| `src/miner.js` | När systrarna blir rädda, glada, förvånade eller får ont, och vart de tittar |
| `src/spelare.js` | Styrning: fart, hopp, hoppbuffert (`BUFFERT`), hopp efter kanten (`KANTTID`) |
| `src/bana.js` | Mark, hinder, stjärnor och alla lager |
| `src/fran_demo.js` | Skolhus, klätternät, lådor, däckgunga, flagga, boll och bokstäver från `demo/` |
| `src/resa.js` | Emporiabanan: ut från skolan, stationen, tåget, torget och köpcentret i en och samma värld |
| `src/taget.js` | Stationerna, landskapet, tåget och själva åkturen (`resan`) |
| `src/arena.js` | Arenan på andra sidan torget (till höger, Emporia ligger till vänster). Man springer inte in i den |
| `src/klader.js` | Garderoben: vilka plagg som finns, färger, priser och vad som är köpt (`alma3d-klader`), plus mössor och kepsar |
| `src/kladform.js` | Sätter ihop plaggens former (`src/klader.bin`) med figurens kropp |
| `mocka` i `verktyg/forma.js` | Mockasneakern (rosa, svart, mörkbrun, vit, blå): låg och smal med rak sula. Sömmar och märke (stjärna för Alma, måne för Luna) målas i `src/figurmaterial.js`. Inga ränder eller märken från riktiga skomärken |
| `src/butiker.js` | Stadium och New Yorker på Emporia: rummen, provningen och köpet |
| `verktyg/plagg.js` | Skulpterar plaggen och skriver `src/klader.bin`. Rör inte kroppen i `figurer.bin` |
| `src/emporia.js` | Torget, fasaden, våningarna, Stadium, Normal, hindren och taket |
| `src/emporiabilder.js` | Butiksfronter, golv och hyllor som målas i koden, hämtade från `demo/emporia` |
| `src/main.js` | Ljus, kamera, startbild, systern som följer efter, Lo |

```
npm install
npm run form      # bara om figurernas form ändrats
npm run build
node test/foto.mjs index.html test/robot.mjs   # går alla vägar att klara?
node test/foto.mjs index.html test/rok.mjs     # spelar på riktigt med tangenterna
```
Testerna behöver Windows, Edge och playwright. Ändra aldrig `index.html` för hand.

Efter Skolgården går spelet vidare till Emporia utan omladdning: `vidare` i `src/banor.js` säger vilken bana som följer, `forbered()` bygger den under resultatrutan i klassrummet och `kapitel()` i `src/main.js` byter in den.

Pengar: banor med `pengar: true` har mynt i stället för stjärnor. De går till plånboken (`alma3d-kassa`) och räcker till tågbiljetten (20 kr, `src/taget.js`) och kläderna på Stadium och New Yorker (40 till 100 mynt, `PLAGG` i `src/klader.js`).

Hopp och kombo: på banor med `rytm: true` är hoppen svävande (`G` och `tyngd` i `src/studsvag.js`), och `PERFEKT`, `MAGNET` och `VILA` överst i `src/spelare.js` bestämmer hur lätt det är att binda ihop dem. Nivåerna står i `KOMBON` i `src/main.js` och låter via `kombo`, `inkassera` och `tappad` i `src/ljud.js`.

Kartan: `src/karta.js` ritar marken och styrningen, `src/kartstad.js` husen i de tre områdena (skolan, Hyllie, Värnhem). `NASTA` och `TAND` i `karta.js` avgör vilken bana som går att starta och vilka områden som är upplysta.

Drömvärlden: `src/skog.js` är första banan (`#lysskog`) med sju delar: gläntan, lila träsket, inne i jätteträdet, rotrutschen, mossjätten, skuggvågen och Nattmalen. `src/skogsliv.js` har fienderna, taggportarna, ljusknopparna, jätten, vågen, slemmet och malen. `DEL` i `skog.js` ger varje del sin färgton. Allt lila slem är farligt; man kommer tillbaka dit man senast stod stadigt.

**Skogen vaknar** (`src/skogsfard.js`) är skogens höjdpunkt, efter Nattmalen (x 784–892). Hon har slukat ljuset, så när hon är fri blir det mörkt. För varje steg framåt tänds skogen (`A.fr` är hur långt ljuset har nått) och nästa ton i melodin spelas: stannar man, väntar både ljuset och musiken. Vid x 851 slår jätteknoppen ut och eldflugorna flyger. Mörkret är en enda platta framför allt, växterna en ritning, eldflugorna en. På `latt` är det 260 eldflugor i stället för 620 och 70 växter i stället för 120. Prov: `node test/kor.mjs skogsfard lysskog`.

Extreme Zone slutar vid dörren och går över i godisbutiken, där de kliver rakt ner i ett hål i golvet och svävar ner till Lösgodisdalen med Lunas paraply. Andra banor slutar med ett hål (`halSteg` i `src/main.js`) och `kapitel()` byter in drömvärlden utan omladdning, med ny himmel och nytt ljus (`bytTema`). Drömmens musik är `dromTakt` i `src/ljud.js`.

> **Läs inte hela filen.** Sök fram rubriken du behöver (`grep -n '^## ' LAS-MIG.md`) och läs bara den. Stämmer något inte med koden gäller koden: rätta raden här.

## Drömvärlden, bana 2: Månsjön

`src/mansjo.js` är banan, `src/mansjoliv.js` är det som lever i den. Den kommer direkt efter Den lysande skogen (`vidare: 'mansjo'`) eller från kartan.

1. Näckrosorna: bladen sjunker om man står still
2. Första dyket
3. Sjunkna staden: murar med öppningar, strömmar och en luftficka
4. Manetlyftet: från manet till manet och ett högt dyk
5. Djupet: Lykta lyser upp vägen
6. Ålens jakt
7. Lillmånen: lossa tre skuggknutar

**Jättemaneten** (`src/manetfard.js`) är banans höjdpunkt och skjutsen till Klockgrottan. Den sover på botten vid x 285 och glimmar till när man simmar förbi. När Lillmånen sitter på himlen reser den sig ur sjön bakom stranden (x 650, z -9), tjejerna svävar upp och sätter sig, och resultatet visas medan den hänger i månljuset. Sedan bär den dem bort (`skjuts`, `skjutsSteg` i `src/main.js`), och i Klockgrottan sänker `manetin` ner dem. Månsjön har alltså ingen port och går inte tillbaka till kartan. Startar man Klockgrottan från kartan faller man ner som vanligt. Prov: `node test/kor.mjs manetfard mansjo`.

**Färderna** (`src/farder.js`): ingen drömbana har en port. Något bär tjejerna direkt till nästa bana, utan kartan emellan, och resultatet visas under färden. Skogen: Nattmalen. Månsjön: jättemaneten (`manetfard.js`). Klockgrottan: jätteklockan slungar dem genom taket. Molnriket: molnet lossnar. Svamptrippen: en fjäril som de väcker (se Fjärilsfärden). Dimdjungeln: en liangunga. Ljusträdet: ett guldlöv. `fard(scen, bana, id)` läggs runt banan i `banor.js`, `UT` är färden ut och `IN` ankomsten. Bygg slutet med `v.slutmal(x, y)` i stället för `v.port`. **Bytet är sömlöst** (`skjutsSteg` i `src/main.js`): den gamla bilden löses upp ovanpå den nya (`tonaOver`), och `SKJUTS.off` ser till att tjejerna och det som bär dem står på samma ställe i bild i båda banorna. Därför måste det som bär dem se likadant ut i `UT` och `IN` just då. Farten följer också med: `SKJUTS.fart` är hastigheten i sista ögonblicket, och `svang` låter ankomsten börja med den och böja av mjukt, så att rörelsen aldrig vänder tvärt mitt i bytet. Bara Klockgrottan till Molnriket går genom ett vitt moln. Ringen "Kartan" finns inte i Drömlandet (`DROM_`): till kartan kommer man när hjärtana är slut, eller från pausen. **Resan stannar aldrig**: resultatet kommer upp på sidan en sekund efter att de har lyft, medan de åker (`A.R` är resans egen tid). Nästa bana byggs samtidigt, och då glider en kopia av bilden vidare av sig själv (`glidSteg` i `src/main.js`). Vägen från Konserten till mardrömsvärlden är inte bestämd. Prov: `node test/kor.mjs farder lysskog` (`BARA=molnriket` för en).

**Fjärilsfärden** (`src/djungelfard.js`, `UT.svamptrippen` och `IN.dimdjungel`): från Svamptrippen till Dimdjungeln i en enda tagning, utan toning, kopia av bilden eller stopp. Fjärilen sover på stigen (`X0`), de hoppar upp, ljuset rinner ut i vingarna och den lyfter. Alma sitter alltid längst fram med en antenn i varje hand (antennerna ritas om varje bild så att de slutar i händerna, `antenner`), Luna håller om henne med armar och ben, vem man än styr.
- **Djungeln är den riktiga banan** på sin riktiga plats, `FLYTT` meter bort. Banan byts när kameran tittar rakt ner i svampskogen (`BYT`). Då flyttas allt lika långt: den gamla banan ligger kvar bredvid (`behall`, `bytUtanAttSynas` i `main.js`), ljus, dimma och sol glider över på 5,5 s, och `uFlytt` i `tripp.js` håller svamparnas mönster stilla. Den gamla banan släpps när fjärilen har flugit sin väg (`SKJUTS.slapp`).
- **Landet emellan** (`landet`): dimhavet, svampar som blir till djungel (`varld2`), kronor och himmel. Det finns bara under resan.
- **Kulisserna** (`bakgrund` på båda banorna) göms och tänds bara när de är utanför bilden (`visaBak`). Ändras kameran (`LUTA`, `VRID`, `LANGD`) eller höjden (`HOJD`) måste det kollas igen.
- **Dimdjungeln byggs i förväg** (`FORUT` och `reserv` i `main.js`): under laddningen från kartan, eller när molnet bär dem till Svamptrippen. Annars stannar bilden nästan en sekund mitt i flygturen.
- Prov: `BARA=svamptrippen node test/kor.mjs farder svamptrippen`.

**Himlaljuset** (`UT.orkester`, `IN.lysskog`): efter Godisorkestern tystnar allt, dagen mörknar (`HIM.k` i `src/orkester.js`) och en pelare av ljus kommer ner, omsluter dem och lyfter dem till Lysande skogen. Ljuset stannar hos dem: det är därför de lyser i skogen (`aura`). Musiken `ljud.himmelssang` är orgel, stråkar, brass, pukor och klockor, utan röster, och fortsätter genom banbytet (`KVAR` i `src/ljud.js`). Prov: `BARA=orkester node test/kor.mjs farder orkester` och `node test/kor.mjs godisbutik xzone`.

**Hålfallet** (`halfall`, `UT.konsert`, `UT.godisbutik` och `landar` i `src/farder.js`): golvet öppnar sig, det blir svart, och **banbytet sker i mörkret** (`svart` = när det är helt mörkt). Hela fallet är sedan en enda tagning i den nya banan, med kameran rakt ovanför dem (`ovan`). Tjejerna är på riktigt högt upp (`kvar` = meter kvar till marken). Medaljen från Konserten ligger kvar under fallet som en kopia (`panelK` i `main.js`). Prov: `BARA=konsert node test/kor.mjs farder konsert`.

**Staden runt gatan** (`storstad`): trottoaren de slår i är banans egen, och syns hela vägen ner. Runt om fortsätter staden med gator, hus och bilar. Ingenting tonas eller byts, och det är kameran som vrider sig, aldrig staden. Banans målade kulisser göms under fallet (de står upp som väggar och skulle stå mitt i kvarteren). När tjejerna ligger på marken syns bara trottoaren, och då byts staden mot kulisserna utan att det syns (`RESER`).

**Magplasket i Staden upp och ner** (`landar`): 3,0 s fall (`FALLT`). De tappar taget om varandra, slår runt (`volt`), rullar över på mage (`rulla` i `flicka.js`) och vevar i panik (`panik`). De slår i med magen före (`mage`), det skakar, och mobilen vibrerar hårt (`kann('small')` i `hand.js`, bara Android). De ligger kvar med stjärnor kring huvudet, och **kameran rör sig inte förrän de reser sig** (`RESER`). Då svänger den ner till banans vanliga vy, och sedan får man styrningen (`UPPE`). När kameran tittar rakt ner måste `cam.userData.fok` vara avståndet till tjejerna, annars tror filmen att allt är långt borta och bleker bilden.

**Svävningen till Godislandet** (`svavar`): de faller 2,1 s i panik (`SLAR`), Lunas paraply slår upp, Alma håller sig fast på hennes rygg (`rygg`), och farten bromsas in till ungefär 4 m/s tills de står på tegelvägen (`NERE`). Ingen smäll. Kameran lutar sig ner mot landskapet när paraplyet slår upp och följer med ända ner till banans vanliga vy. `A.sv` tänder paraplyet i `main.js`. Prov: `node test/kor.mjs godisbutik xzone`.

**Ett enda Godisland** (`godisland` i `src/farder.js`): landet de faller mot är byggt runt den riktiga banan, på dess riktiga plats. Banan syns uppifrån från början, vägen och gräset fortsätter åt vänster och bakåt, och framför tårtkanten ligger mer land 6 m längre ner. Ingenting tonas eller byts. Det är kameran som vrider sig, aldrig landet. Gräset är uppmätt mot banans gräs, så ändras det ena måste det andra ändras. Det som ligger bakom banan göms först när det är ur bild (`dold`), och det som ligger framför syns aldrig från banans vanliga vy. `cam.userData.hojd` flyttar diset och dimman så att de börjar först vid marken.

**De stora ögonblicken ska aldrig kännas likadana.** Molnfärden är *fart* (framåt, dagsljus, låg kamera). Jättemaneten är *stillhet* (en lång, nästan tyst färd till nästa bana). Skogen är *lek* (de springer själva, tonerna följer stegen, en svärm eldflugor följer med). Klocksången är *spela själv* (fri flygning), och bara den har full orkester och vid kamera. Andra gången man spelar Klockgrottan är Klocksången kortare (`src/sedda.js`, `alma3d-sedda`).
- **Ljuset**: `TAND` (ringens radie och styrka) delas med vattenytan (`TANDKOD`), norrskenet (`uN` i `sjohimmel`) och lyktorna, 54 små maneter i en enda ritning (30 på `latt`). Allt är turkos och mint, för rött och orange är fara här.
- **Hoppet** under färden ger en puls: en ljusring över vattnet och en ton på harpan.
- **Musiken** (`ljud.manetsang`): dova stråkar som växer under vattnet, och hela sången när ytan bryts. `ljud.resa(null)` lämnar tillbaka banans musik.
- Prov: `node test/kor.mjs manetfard mansjo`.
- **Lillmånen** (`lillmane` i `src/mansjoliv.js`): gyllene med rosiga kinder, blundande glada ögon och guldstjärnor runt om. Ytan målas en gång på en duk (`manduk`) och ansiktet i skuggaren (`k` = färg, `g` = glad). Himlen är tom tills hon är räddad, för hon är månen som har fallit i sjön. **Färden** (`F.lage` i `src/mansjo.js`): `stiger` = hon bär båda ur sjön och bort till stranden (systern har en egen plats, `akt`), `himlen` = de har hoppat av, målet är en kort bit bort och hon flyger upp och förvandlas på vägen till den vanliga vita månen (`manFlyg`, `vit` i skuggaren, `VITMANE` är samma kod på båda). När hon är framme tar den målade månen i `sjohimmel` vid, på platsen `MANPLATS`. `MANE.uMane` tänder månen, skenet och ljusgatan. På den frusna sjön (`mansjois`) sitter månen redan där. Prov: `node test/kor.mjs manen mansjo`.

Simningen ligger i `simstyr`. Under vattnet blir pilarna en spak åt alla håll (på dator piltangenterna eller WASD). Hopp är ett snabbt simtag med snurr. Nära ytan blir det ett språng ur vattnet, och en hopkrupen blåsfisk pyser i väg. Kroppen ritas av `dyk` i `src/poser.js`.

## Systrarna, gömda rum och giftigt vatten

- **Systerkast** (`kast()` i `src/spelare.js`): Byt i luften slungar upp systern. En gång per lufttur, och en levande kombo fortsätter. Tillsammans med ett hopp når man drygt fem meter.
- **Studs på faror** (`parad` i `src/main.js`): trycker man Hopp i luften strax före en träff studsar man på faran. `S.bash` talar om det för den som träffade. Nattmalens frön och spottarnas kulor går i retur.
- **Livet mellan systrarna** (`src/systrar.js`): Alma jonglerar och Luna sjunger när de stannar, hand i hand i lugna partier (`bana.lugn`), pekar på gömda rum, vinglar vid kanter, miner och slutdans.
- **Gömda rum** (`src/gomda.js`): fyra nattglim per drömbana. De man hittat sparas i `alma3d-gomda` och bor vid banans början.
- **Vatten**: allt djupt vatten går att simma i. Är det djupare än 1,9 m dyker hon och simmar under ytan (`dyksteg` i `src/spelare.js`), med samma rörelser som i Månsjön. Hopp nära ytan tar henne ut igen. Slemmet i Den lysande skogen och Klockgrottan är genomskinligt (`slemMaterial` i `src/bygge.js`, `slem: [ljus, mörk]` till `Varld`). Har vattnet `gift` tappar man tio procent i sekunden (`energi.GIFT`).

## Figurernas utseende och rörelser

`verktyg/forma.js` skulpterar kropp, ansikte, hår och kläder (`npm run form`). Färgerna står i `UTSEENDE` i `src/figurmaterial.js` och de lösa hårslingorna byggs i `byggHar` i `src/flicka.js`. Danserna är nyckelposer (`DANSA`, `DANSL`) och gesterna när de står stilla ligger i `GEST`, allt i `src/poser.js`. Alla fotbollar kommer ur `src/fotboll.js`.

Materialet (`src/figurmaterial.js`) har två nivåer. Telefonen får mjukt ljus i huden, våta ögon där reflexen följer solen, strån i håret och kantljus på skuggsidan. På `full` tillkommer vävda tyger, lyster i tyget, ljus genom näsa och fingrar och djup i ögat (`#ifdef FULL`). Rösterna Wee och Mums ligger i `src/wee.bin` och `src/mums.bin` och spelas av `ljud.rost`.

- Ansiktena målas i `ansikte` i `src/figurmaterial.js`, direkt på huvudets form, så att ögon, fransar, bryn och mun är skarpa på alla avstånd. Måtten står i `ANS`. Den lugna minen är ett leende med stängd mun. Blicken flyttar sig i små ögonkast och är inte låst mot kameran, så att de inte stirrar. Blick, blinkning, bryn och leende styrs av `uOga` och `uMun` från `flicka.js`.
- Andningen räknas ut i `andas` i `flicka.js`. `puls` stiger när de springer och hoppar och sjunker på några sekunder, och styr hur fort och djupt de andas och om munnen är öppen. `and` (0 tomma lungor, 1 fulla) lyfter axlar, bröst och huvud, och `uAnd` vidgar bröstkorgen i `figurmaterial.js`. De börjar inte leka förrän de har hämtat andan (`systrar.js`).
- Förebilden är `src/start.png`. Håret (`byggHar` och `harForm` i `flicka.js`) är nio styrkedjor bak och en på varje sida om ansiktet (`locks`) som svänger ihop som en massa. 28 breda lockar (`lockar`) följer kedjorna, med våg (`vag`), svängd topp (`flip`) och fyra stora toppar (`KL`). Slingorna fram (`fram`) hålls bredvid ansiktet. Alma är nästan svart i håret, Luna brun med ljusare toppar.
- Ögonens storlek och plats står i `ANS`: `W`, `up`, `ner` och `iris` är storleken, `ox` avståndet från mitten, `b0` och `bl` brynet. Ägaren tyckte att de var för stora och satt för brett isär, så de är 15 % mindre och sitter 1 cm närmare näsan var (`ox: .0510`). 2 cm provades och såg inte bra ut. Gör dem inte större igen. De andra figurerna har de gamla måtten (`GLES`). Prov: `node test/kor.mjs ansikte skolgard`, bilder i `/tmp/w/ansikte`.
- Näsan och munnen följer Luna i startbilden (`src/start.webp`): smal näsrygg, liten näsa långt ner nära munnen och mjuka, ljust rosa läppar med ett litet leende. Ägaren valde den här bland flera (`lapp`, `lo`, `lu`, `lin`): ändra den inte utan att han ber om det. Höjden på näsan och munnen står på två ställen som måste vara lika: `NY`/`MY` i `verktyg/forma.js` och `nas`/`mun` i `ANS`. Bara Alma och Luna har den, de andra har kvar sin.
- **Almas egna drag**, önskade av ägaren: när hon är riktigt glad (`le` i `flicka.js`) ler hon stort med tänderna, och håret går till axlarna och är vågigt och lite rufsigt (`AL`, `VG` och `krus` i `byggHar`). Luna har rakare, längre hår och ler med stängd mun.
- Ögonspringans mått står på två ställen som måste vara lika: `oU`/`oN` i `verktyg/forma.js` och `OGA` i `figurmaterial.js`. Irisens storlek är `IRIS`.
- Kläder: Alma har fotbollströja och korta svarta strumpor. Luna har svart hoodie **utan tryck** och svarta, vida mjukisbyxor med mudd. Skorna de börjar med är som på startbilden, **utan märke och utan sömmar**: Alma har svarta sportskor med vit sula och svarta snören, Luna svarta tygskor med vit tåhätta, vita snören och vit sula. Formen är `mocka` i `verktyg/forma.js`, mönstret `tygsko` i `src/figurmaterial.js` och färgerna `EGNA_SKOR` i `src/klader.js`. De gamla skorna finns i butiken. Formen ligger i `verktyg/forma.js`, färg och mönster i `src/figurmaterial.js`. Bilder i spelet: `node test/kor.mjs klader skolgard`.
- **Ingen ljus kant på hårtopparna**: `hTopp` i `src/figurmaterial.js` släcker kantljus och spegling i topparna och längs slingornas kanter. Lägger du till nytt ljus på håret ska det gångras med `hTopp`.
- **Duken får aldrig ha hål**: på bildnivån `av` ritas banan rakt på duken, och halvgenomskinliga strån och löv släpper då igenom sidans ljusblå bakgrund. `tat()` i `main.js` fyller igen den, och `uHelt` tar bort halva strån när kantutjämning saknas.
- Almas hår är svart med bruna toppar. Lösa strån (`stra` i `flicka.js`) tonar bort på håll så att de inte flimrar.
- Jämför med förebilden i fotostudion: `node verktyg/bygg.js studio` och `window.STUDIO`.
- Kör `node verktyg/forma.js` och sedan `node verktyg/bygg.js` efter ändringar i formen.

## Rörelsekänsla och prov

- **Fart i kroppen** (`stil`, `avstamp`, `hejda` och `KLIV` i `src/poser.js`, läggs på i löpningen i `src/flicka.js`): i full fart lutar de sig framåt. Alma är låg och studsig, Luna har längre kliv och armarna fria. De trycker ifrån när de sätter av och efter en vändning, och tar emot med kroppen när de stannar. Landar de i farten fortsätter de rakt in i nästa steg. `KLIV` används både i steget och i fasens fart, annars glider fötterna. Det är bara utseende: styrningen i `spelare.js` rörs aldrig härifrån.
- **Underlaget** (`ytan` i `src/main.js`, `terrang` i `src/poser.js`): `is` (banans `halt(x, p)`), `mjuk`, `djup` (vatten) och `smal`, och backar genom `lut`.
- **Systrarna tillsammans och händerna** (`src/systrar.js`): high five efter tre studsar i rad (`KOMBO_FIVE`, ägarens val) eller en flagga (`five`), hjälpande hand efter ett fall (`hjalp`), en knuff ungefär vart tredje stopp, `skjuter` mot väggar, och handen genom växterna på mossa och gräs.
- **När de står still**: Luna sjunger och Alma trixar med bollen. Efter tio sekunder dansar båda en vers (`paus` i `src/systrar.js`).
- **Paraplyet**: när Luna svävar hänger Alma på hennes rygg (`paRygg` i `src/main.js`), på alla banor och vem man än styr, tills de landar eller studsar. Armarna styrs av `omRygg`, så att de alltid ligger runt Luna, även i ringar och i fallet till Godislandet.
- **Glada i farten**: ett litet leende efter en stund i full fart (`gladF`), och efter tre sekunders löpning utan fara tittar de på varandra (`lop` i `src/miner.js`).
- **Banor som är vakna**: har man klarat en drömbana eller mardrömsbana (`VAKNA` i `src/main.js`) är den ljusare och klarare nästa gång, och blommorna lyser från början. Den lysande skogen och Staden upp och ner behåller sitt mörker. Prov: `node test/kor.mjs vaken mansjo`.
- Fart: efter en rutschkana, studs eller gunga behålls extra fart i `FART` sekunder (`src/spelare.js`), och ett hopp i hög fart går lite högre.
- Ny kombonivå: `milstolpe()` i `src/main.js` saktar tiden 0,35 s, knuffar kameran och tänder kanten. Den gör inget under en vaken boss eller ett fall.
- Farofärg: allt som gör ont är lila och magenta i Den lysande skogen, och rött och orange i Månsjön. Inget ofarligt ska ha de färgerna.
- Hopplogiken (`src/spelare.js`): mellan två studsar får man hoppa en gång från marken. Hoppar man två gånger i rad från marken räknas kombon in och tar slut (`frånMarken`), och det gör den också när man missar ett tryck (`miss`). Ett tryck som är nästan i tid är **bra** (`BRA`): kombon lever vidare men växer inte, högst `BRARAD` gånger i rad. Sedan är det en miss.
- Tröttheten, som i Tony Hawk 2: varje perfekt studs tar `ORK` av krafterna hos den som hoppar (`S.slit`, `S.trott`). `trotta` gör studsen lägre och upp till `KORT` meter kortare, men farten framåt är alltid densamma så att det flyter. På musikbanor (`takt`) krymper bara längden, så att studsarna landar på slaget. Tajmingen (`fonster`) krymper från `PERFEKT` mot `SMAL`. Systern vilar, så ett systerkast ger nya krafter. Svetten, flåset och den pulserande bytknappen visar det utan ord. Prov: `node test/kor.mjs kombosvar sockervadd` spelar som nybörjare, vanlig, duktig och perfekt.
- Inget får stoppa flytet i en kombo: ingen slow motion och inget stopp vid perfekta studsar. Hjälpen att landa (`hjalp`) styr mjukt och får aldrig bromsa in ett hopp. En perfekt studs landar där den siktar, och ligger nästa studs för nära siktar den på den efter.
- Kameran står 1,17 gånger längre bort än förut på alla banor, så att mer av världen syns. `langt` på en bana (i `src/banor.js`) ger ett eget tal, eller en funktion av x där en kant annars syns (Månsjöns sista strand).
- Kameran håller alltid flickorna i bild (`iBild` i `src/main.js`), även när Luna svävar högt. Prov: `node test/kor.mjs ibild skolgard`.
- **Skumgroparna i Extreme Zone**: man simmar fritt åt alla håll som i Månsjön (`skumsteg` i `src/spelare.js`), och hopp tar en alltid upp. Kuberna guppar där flickorna är (`HAL` i `src/xzone.js`). Test: `skumsim xzone`.
- **Extreme Zone är fem olika rum** (`ritning` i `src/hall.js`, `nytt()` börjar ett rum) och ska ta ungefär **tre minuter** när man gör allt rätt (ägarens mål). Varje rum har egna leksaker och slutar med en händelse: 1 armgång, ninjaväggar (`ninja`), wall jump (`schakt`) och linbanan från taket. 2 ringar, tumbling line (`tumbling`, varje studs i rad blir högre) och tre jätteringar. 3 kanon, säckar, kubparkour (`kuber`), halfpipe (`pipe`) och jättebollen (`JB`). 4 kombohallen. 5 mörkret med pallar som faller och `skjutblock`. **Upprepa inte samma hinder rum efter rum**: ägaren tyckte att det blev samma bana fem gånger. Hindren är hämtade från en riktig trampolinhall och går i **rött, svart och vitt**. Rummens väggar behåller sina färger.
- **Ninjabanan ses framifrån** (`ninja` i `src/hall.js`): `vrid` går runt med kameran, väggarna står växelvis till höger och vänster, och `djupAv(x)` ger sidan för båda systrarna (används i `rita` i `src/main.js` i stället för `S.z`). Väggen på andra sidan är enkelsidig och syns bara framifrån. Varje vägg spelar en ton i det örat (`sidoton`), och under ligger två svaga toner, 200 och 210 Hz (`lugnton`, tonar ut av sig själv). Inga påståenden om hälsa i spelet. Prov: `SPEL.ljud.provhall()` mäter vänster och höger.
- **Inga hjärtmynt** i Extreme Zone (ägarens önskan).
- **Allt går i takt** (ägarens önskan). Musiken går i 146 slag i minuten. I kombohallen och ringrummet (`E.zoner`) är `L.takt` på, så att varje språng landar på ett slag. Ringarna hänger stilla tills man tar dem, svingar fram på två slag och bär till nästa (`ring` i `src/hall.js`). Ett tryck under svingen räcker. En nod med `exakt` hoppas aldrig över, även om den ligger nära.
- **Tic tac-väggen och tornet** (`tic`, `ttSteg`): en vägg per slag. Hopp ska tryckas när hon landar (`TIDIGT` före, `SENT` efter), annars faller hon. Systern är ett slag efter och står därför på väggen snett bakom (`medspelare`). Tornet har bara två väggar, ingen stege. Prov: `node test/kor.mjs tictac xzone`.
- **Tumbling line** är en enda lång studsmatta: den som springer in på den börjar studsa, och trycker man i takt bär varje studs till nästa kryss.
- **Kombohallen** (`FLODE` i `src/hall.js`) följer ägarens ordning: fyra studsmattor, upp i riggen, studsmatta, över hinder, studsmatta, över hinder, jättestudsmattan, fem ringar och ner igen. Andra halvan: upp till en linbana, jättestudsmattan, tre gungor, två stänger uppför och en jättering. Stången och ringarna räknas i kombon när man tar tag, och språnget från dem siktar på nästa sak (`b.nod`). `exakt` på en nod: trötthet får inte korta hoppet dit. `L.latt` gör tajmingen lite snällare här. Golvet går hela vägen under. Kombosystemet (`rytm`) är bara på mellan `L.flyt.x0` och `x1`. Prov: `node test/kor.mjs kombohall xzone` (en perfekt spelare ska få 25 till 27).
- **En egen rörlig platta (`typ: 'gunga'`) måste ha `cx` och `cy`**: systern bakom räknar sin plats från dem. Saknas de blir kameran ogiltig och skärmen tom.
- **Skumgroparna** är som ett bollhav: kuberna täcker kroppen och bara armarna sticker upp (`skumma` i `src/poser.js`, `skumK` i `src/main.js`).
- Landningar (`src/landning.js`): varje bana har sitt underlag (trä, mossa, sten, vatten, socker, vadd, plåt) med eget ljud (`land` och `steg` i `src/ljud.js`) och eget stänk.
- Fiender går i bitar (`src/bitar.js`, `krossa` i `src/main.js`). Bollar är inga fiender och studsar bara iväg.
- Ljuset: `starkare` i `src/teman.js` höjer kontrasten lika mycket på alla banor. `src/prickar.js` har eldflugorna, pollenet och ljuskäglorna, med färg per bana.
- Suddig förgrund (`src/forgrund.js`) är på prov på Skolgården. Fler banor läggs till i `F`. Den tonar undan framför flickorna, och löven blir mindre när kameran går nära så att de aldrig täcker bilden.
- **Flickorna ska synas mot bakgrunden** (`BAK` i `src/teman.js`, `uBakF` i `src/film.js`): bakom dem drar sig bakgrunden mjukt mot en mellanton, så att både Lunas svarta tröja och de vita byxorna syns. Inget sken läggs på dem själva. Tredje talet är ljuskanten på kläderna, och är det negativt blir vita kläder mörkare mot kanten i stället.
- **Bana och bakgrund ska skiljas åt på ljusa banor** (`LUFT` i `src/teman.js`, `uLuftS` och `uMarkS` i `src/film.js`): det långt bort blir ljusare och blekare, det man springer på mörkare och mer mättat. Flickorna undantas. Prov: `UT=mapp node test/kor.mjs kontrast sockervadd`, sedan `python3 verktyg/kontrast.py mapp`.
- **Platsens egna ljud** (`src/plats.js`): ett svagt underlag och små händelser per bana i `PLATS`. En bana kan byta plats på vägen med `ljudplats: x => 'namn'`.
- **Ljud från rätt håll**: skriv `ljud.vid(x).pang()` i stället för `ljud.pang()` när ljudet hör till något på banan. Fiender på väg hit hörs med `ljud.narmar`. `ljud.sank(v, l)` sänker musiken en stund vid stora ögonblick. Prov: `node test/kor.mjs plats skolgard`.
- **Fotspår** (`src/fotspar.js`): på Bakverken, Glassberget, Sockervaddsmolnen och Molnriket, med färg per bana i `F`. De försvinner efter `KVAR` sekunder.
- Zoomen (`src/zoom.js`): Safari på iPhone kan zooma hela sidan med två tummar. Det stoppas, och har det ändå hänt läggs sidan tillbaka.
- Vardagen är lugn och topparna stora: vanliga hopp och landningar skakar inte, men höga fall, perfekta studsar, systerkast och träffar gör det. Håll isär dem när nya effekter läggs till.
- Kameran (`narbild` i `src/main.js`) går nära när man står lugnt utan fara, och backar direkt när man springer. Figurerna ritas 1,2 gånger större än sin kropp i spelet, utom när de hänger eller cyklar (`kam.stor`).
- Systrarnas egna konster (`egen` i `src/spelare.js`): bytknappen en andra gång i luften. Alma dyker rakt ner och studsar högre på det hon träffar, Luna får en vindpuff uppåt. En gång per lufttur.
- Det stora ögonblicket (`src/stund.js`): en knapp nära målet, och sedan växer något stort upp, en bit per taktslag. `stund(scen, bana, id)` läggs runt banan i `src/banor.js`, och bitarna för varje bana ligger i `SCENER`. Åtta banor har ett: Skolgården, Emporia (luftballonger), Lösgodisdalen, Chokladfabriken, Glassberget, Staden upp och ner, Nöjesfältet (styrkeprovet) och Nattemporia (neonbron mot slottet). De andra har en boss eller ett eget slut. Prov: `node test/kor.mjs stund glass`.
- Tummen: `src/tumme.js`. Pilen man trycker på gäller alltid, och att tummen rullar vänder aldrig: det krävs ett snabbt drag eller att man kommer över till den andra pilen. Ett nytt tryck gäller även om telefonen glömde säga att det förra släpptes. Vibrationer: `src/hand.js` (bara Android). Prov: `node test/kor.mjs kansla skolgard`.
- Proven körs med `node test/kor.mjs robot` och `node test/kor.mjs rok` (kräver playwright).

## Hjärtan och kraft

- `src/energi.js`: varje tjej har egen kraft och egna hjärtan. Båda syns hela tiden, den man spelar är störst. Man börjar varje bana med två hjärtan (`HSTART`) och kan ha högst tre (`HMAX`).
- **Fyra hjärtan att hämta per bana** läggs ut av `byggHj` i `src/main.js`, på platser där det annars ligger en stjärna, så att de alltid går att nå. En bana kan bestämma själv med `bana.hjartan = [[x, y], …]`. Den man spelar just då får hjärtat.
- **Hundra samlade ger ett nytt liv**: räknaren uppe till vänster visar det man samlar (stjärnor, mynt, ljus), aldrig hoppoängen, och hjärtat bredvid kommer fram när man når hundra. Vid 100 (`LIV` i `src/main.js`) blir det ett hjärta till, eller så kommer systern tillbaka om hon är borta. Räknaren följer med mellan banorna (`alma3d-samlat`), men börjar man om en bana gäller det man hade när den började. Prov: `node test/kor.mjs liv lysskog`.
- **Mynt ger inget liv** (banor med `pengar: true`): de sparas bara i plånboken, och räknaren visar vad som finns där.
- **Bokstäverna på Skolgården**: första och sista ligger på vägen. Den andra ligger på en gren över lyktan vid x 316, den tredje i ett tomt klassrum: stanna framför den öppna dörren vid biblioteket (x 500). Prov: `node test/kor.mjs skolan skolgard`.
- **Lika mycket att samla överallt** (`src/samla.js`): banorna lägger ut stjärnor som vanligt, och sedan glesas de ut eller fylls på till antalet i `MAL`, 110 till 200 per bana. Lägger man till en bana skriver man in den där. Där det är pengar blir färre mynt värda mer (`bana.kr`), så att tröjorna och biljetterna fortfarande går att köpa.
- **Två glaslådor per bana** (`LADOR`): missar man den första står den andra en bra bit längre fram. Är båda slut visar systerns ruta en stjärna, och då är det bara ett nytt liv som hämtar henne.
- **Glaslådan står alltid på marken** (`stallLada` i `main.js`), aldrig i luften, på något som rör sig eller mitt i en åktur. Åkturer anges med `ladfri: [[från, till]]` på banan, och då ställs lådan efteråt. Finns ingen mark ställs ingen låda. Molnriket är undantaget: där står den på stora moln som ligger still, uppräknade i `lador` i `moln.js`. I Månsjön står den på botten. Prov: `node test/kor.mjs lador skolgard` går igenom alla banor.
- **Svimma**: när kraften är slut vinglar hon och lägger sig ner (`svimma` i `src/poser.js`). Med hjärtan kvar vaknar hon med full kraft. Annars tar systern över tills glaslådan är krossad, och då kommer hon tillbaka med ett hjärta. Är båda slut åker man till kartan och får börja om banan från början (`snabbtHem` i `main.js`). Sparplatserna (`fortsatt`) används därför inte längre.

## Hinder och vem man är

Inget hinder får kräva en viss tjej eller att man står still och väntar. Ringarna i Klockgrottan och Molnriket går igång när man springer över dem, vem man än är: gongen öppnar porten, kristallerna växer till en väg och snurran startar vinden. Tunna moln löses upp under båda, och vinden bär båda så länge man håller in hopp. Undantaget är Svamptrippen, där bytet är själva spelidén. Vid taggportarna i Den lysande skogen kommer de skuggdjur man sprungit förbi fram till porten (`kalla` i `src/skogsliv.js`), så att man aldrig behöver leta sig tillbaka.

På kartan flyttas tjejerna till närmaste fria ruta om de hamnar där det inte går att gå (`friPlats` och `losgor` i `src/karta.js`).

## Vägen mellan banorna

- Banorna i Malmö hänger ihop utan avbrott. Hålen leder till nästa världs karta.
- I de andra världarna kommer man till kartan efter varje bana, och där byggs bron till nästa (`VIDARE` i `src/main.js`, `NYBRO` i `src/karta.js`).
- Startbilden är en stillbild (`src/start.webp`) som fyller hela skärmen, med loggan (`src/logga.webp`) och vit text ovanpå. Loggan ritas med `verktyg/logga/logga.py` (lutande seriebokstäver, färgerna i `FARG`), och bilden är Alma, Luna och bollen utklippta framför en riktig bild av Skolgården i kvällssol. Den visas bara när man startar spelet. Mellan kartan och en bana visas `#ladd`: världens färg, en boll och ett paraply som studsar.

## Mål, luckor och bildkvalitet

- **Mål** (`src/mal.js`): fyra per bana, i tabellen `MAL`: ordet, en kombo, tre luckor och en poäng. De sparas i webbläsaren (`alma3d-mal`) och visas bara på kartan.
- **Luckor**: `[x0, x1, namn]`. Hela sträckan ska klaras utan att röra mark, studs eller lian. Prova att den går innan du lägger till en ny.
- **Poäng** (`src/poang.js`): samma logik som i Tony Hawk's Pro Skater 2 men med en tiondel så stora tal, så en kombo värd en miljon där är värd 100 000 här. Varje trick har en baspoäng (en studs 10 till 50, mer ju längre och högre hoppet är), baspoängen läggs ihop och varje trick höjer multiplikatorn ett steg. Samma trick igen är värt 100, 75, 50, 25 och sedan 10 procent, och byter man syster räknas det som ett nytt trick. När kombon landar blir det summan gånger antalet trick. Blir man träffad är allt borta. I banorna: `q.poang(n, 'namn')` är ett trick, `q.poang(n)` under hundra läggs bara på summan. Prov: `SPEL.PO`.
- **Kartan**: banor man klarat ligger kvar som portaler (`PORT` i `src/karta.js`).
- **Bildkvaliteten** (`src/kvalitet.js`) väljs av spelet, aldrig av spelaren. Datorn får `full` och telefonen `mellan`, som ser nästan likadan ut men bara är 4 till 13 % tyngre än `latt`: kontaktskuggor med hälften så många prov, och bakgrunden suddas i en fjärdedels storlek (`mBl` i `src/film.js`). Hackar det i `mellan` går spelet direkt ner till `latt` och minns det i ett dygn (`alma3d-orkar`). Telefoner som säger att de har 4 GB minne eller mindre börjar på `latt`. Räcker inte bildtakten där sänks först skärpan, sedan ritas skuggorna varannan bild, och sist går `sank()` ner ett steg. Från `latt` byts inget mitt i en bana: `av` sparas i `alma3d-sankt2` och används nästa gång en bana laddas under besöket. `?film=av|latt|mellan|full` finns bara för prov.
- **Skärpan**: banan ritas i färre punkter än skärmen har (`pr`), och filmens sista steg räknar fram skärmens egna punkter (`skarp` i `src/film.js`). Varje kant följs i sin riktning och det som är nära vässas en aning. `SPEL.pr = 1.4` provar en lägre upplösning. Jämna ytor hoppar över den dyra uträkningen. Vad enheten orkar sparas under besöket (`alma3d-takt`), så att nästa bana börjar där den förra slutade.
- **Grafiken görs klar i förväg** (`src/forvarm.js`): hela banan ritas en gång bakom startbilden, även det dolda, så att shaders och bilder inte skapas mitt i spelet. Nästa bana görs klar lite i taget medan resultatet visas. Shaders måste göras klara mot filmens yta (`kompilera` i `src/film.js`), annars görs de om.
- **Inga ryck av grafiken** (`src/forvarm.js`): `skuggSmulor` gör klart alla varianter av skuggornas shader innan banan börjar, och `enOmgang` ser till att genomskinliga nät och tyg ritas i en omgång. Annars bygger three.js om materialet varje bild. Byts ett material mitt i spelet måste det ha `forceSinglePass: true` själv.
- **Godislandets utseende** (`src/godismaterial.js`): himmel, sockervaddsmoln och kulisser målas en gång på en duk när banan byggs (`himmel`, `kuliss`, formerna i `FORM`), så att de är billiga att rita. `HIMMEL` har färgerna per bana, `solRikt` i `teman.js` säger varifrån solen lyser. Mörkt blåbär med rött (`BLABAR`, `LROD`) är fara och används bara på det som gör ont. Lakrits finns inte i spelet. Inget strössel i luften: ägaren vill inte ha någon konfetti någonstans. Firandet är jubel, ljud, ringar och gnistor.
- **Ren bild**: högst upp syns båda tjejernas hjärtan och kraft (alltid, ägarens önskan), det man samlar, klockan och paus. Bokstäverna syns en stund när man tar en, och hjärtat vid stjärnorna när man når 100 (`glimt` i `src/main.js`). Stor text (`visaKombo`) är bara för det stora: mål, bossar och kombonivåer, aldrig poäng, mynt eller namn på hopp. Dagsbanorna (`DAGSBANOR` i `src/teman.js`) har inga mörka hörn och inget damm i luften. Pausen har bara knapparna, och slutet bara medaljen och det man samlat. Mål och rekord står på kartan. Inget fyrverkeri och inget eget ljud när banan är klar (ägarens önskan).
- **Kartan**: trycker man Spela utan att stå i en ring går de själva till nästa banas ring (`gaTillNasta` i `src/karta.js`), och stjärnan hoppar. Ingen text.
- **Tappad grafik**: tar telefonen tillbaka grafiken pausas spelet och fortsätter när den är åter. Kommer den inte inom 2,5 sekunder laddas samma bana om, högst en gång per 20 sekunder.
- **Tjejernas skuggor** ritas från en enklare form (`src/skugglod.js`). Själva figurerna är oförändrade.
- **Filmens färger** står i varje temas `film`-block sist i `src/teman.js`. Det som saknas tas ur `STANDARD`. `foljDimma: 1` låter diset följa banans dimma och ljus. En bana kan skicka med `film` i det som `ljus()` ger, till exempel `{ lov: { pa: 0 } }` inomhus. `film.over` är temafärger som läggs ovanpå temat.
- **FX-lagret**: genomskinliga saker i spelplanet ritas efter oskärpan. `delaLager` i `src/film.js` sorterar dem av sig själv, och `userData.lager` på ett föremål bestämmer över den.
- **Prov**: `NIVA=latt node test/kor.mjs robot` (eller `rok`) kör på en viss nivå. `node test/kor.mjs nivaer` tar bilder av alla teman i alla nivåer, `node test/kor.mjs drom lysskog` provar drömskogen. Sätt `SKARM=480x270` för `rok` på datorer utan grafikkort.
- **Inbäddat** (`src/adress.js`): spelet fungerar även där adress och lagring är låsta.

## Klockgrottan

`src/grotta.js` är banan, `src/grottliv.js` det som låter och lever i den, `src/skuggande.js` är Tystnaden. Den kommer efter Månsjön eller från kartan.

- **Mörkret** ligger som ett filter över bilden. `lampa(x, y, R, färg, styrka)` lyser upp, högst 16 åt gången. Det som ska synas i mörkret byggs med `G.e(x)` eller `sken()`.
- **Klockorna** spelar nästa ton i `MELODI` för varje studs. `nar` på en klocka säger vad mer som ska hända.
- **Lunas kör** (`kor`) och **Almas gong** (`gong`): stå still på ringen med rätt syster. Är hon borta får den andra göra det.
- **Gruvvagnen** (`vagn`): `RALS`, `HAL` (glapp), `BOM` (hoppa) och `HANG` (hoppa inte) i `grotta.js`.
- **Lysmaskarna** (`MASK` i `grotta.js`): vaknar när tjejerna är nära, och ljuset vandrar sedan från mask till mask mot ett gömt rum. Fyra stråk, ett per rum.
- **Klocksången** (`src/klocksang.js`) är banans höjdpunkt, efter Tystnaden (x 832–902). Jätteklockan kastar upp dem i luften och där flyger man fritt: vänster och höger styr, hopp stiger. Varje klocka man rör vid spelar nästa ton och tänder klockorna runt sig. När alla 12 (`NARA`) har ringt, eller tiden är ute, sjunger hela berget. Rör man ingenting driver de själva mot klockorna. Alla klockor är en ritning, `ti` säger när var och en tänds och ringer. `G.dampa(k)` släcker grottan igen fast bossen är klar. Prov: `node test/kor.mjs klocksang klockgrotta`.
- **Farofärgen** är giftgrön.
- **Ståposen** heter `HJALTE` i `src/poser.js`, och vinden i håret (`vi`) sitter i `src/flicka.js`. Efter `VANTA` sekunder (`src/systrar.js`) börjar de med boll och sång.

## Utvecklarläget

**Tillfälligt syns DEV-knappen alltid på kartan** (`KNAPP` i `src/dev.js`, sätt den till `DEV` när spelet är klart). Listan startar vilken bana som helst och framstegen sparas som vanligt. Knappen "Öppna alla på kartan" slår på det riktiga utvecklarläget, som inte sparar något:

`#dev` sist i adressen, eller fem snabba tryck på tassräknaren på kartan, slår av och på det (`src/dev.js`). Alla banor är öppna, och knappen DEV på kartan visar en lista där man startar vilken bana som helst eller byter karta. Framsteg, mål, mynt, gömda nattglim och spöken sparas inte så länge det är på.

## Laddningen

Starten hämtar 1,9 MB i stället för 4,2 MB, och hela spelet 3,1 MB. Inget är förenklat: figurerna är samma tal, byte för byte.

- **Packningen** (`verktyg/packa.js`, `src/packning.js`): talen sparas som skillnaden mot grannen, en riktning i taget, med stora och små byten var för sig. Bygget packar upp varje del igen och stannar om en enda byte skiljer. Verktygen som skulpterar skriver `src/*.bin` precis som förut.
- **Delarna** (`src/del.js`): `tjejer` hämtas samtidigt som sidan. `gaster` (målvakten och mamma), `klader`, `syskon` och `heja` hämtas i bakgrunden på kartan. En bana byggs aldrig innan de fyra första är på plats. Bryts nätet görs nya försök.
- **Versionerna** står i `window.DELV` i sidan. En del som inte har ändrats hämtas aldrig om, så en uppdatering av koden kostar 1,3 MB.
- **Utan nät** (`sw.js`): alla delar sparas i telefonen. Nya sparas innan gamla tas bort.
- **Felkontrollen av effekterna** (`checkShaderErrors`) är bara på i proven.

- **Övningen** (`ova` i `src/main.js`): från kartan övas banan bakom laddbilden, högst 12 sekunder räknat från att allt är färdigbyggt. Först rör sig tjejerna i alla lägen (`ovKropp`), så att webbläsaren har gjort uträkningen av håret snabb före det första hoppet. Sedan visar kameran tio platser längs banan (`ovBild`) och varje bild tidtas på riktigt med `readPixels` (`ovMat`). Skärmens takt räcker inte som mått, för den visar inte hur nära gränsen telefonen är. En bild får ta högst `KLARAR` millisekunder, annars väljs lägre nivå eller skärpa (`ovDom`). Efter det är bilden fryst: behövs en ändring väntar den till ett fall eller målet (`stegNer`, `gomt`).
- **De lättare bilderna** görs klara i förväg (`varmLattare` i `src/forvarm.js`). Sänker spelet nivån mitt i en bana byggs inga nya shaders. Filmen för varje nivå sparas i `FILMER`: släng den aldrig med `dispose`, använd `vila()`. `av` görs inte klar i förväg, så dit byts det bara när en bana laddas.
- **Färre shaders**: skriv aldrig in färger och tal som skiljer mellan kopior i själva programmet (`${farg}` i `fragmentShader`). Då bygger varje kopia ett eget, och laddningen blir längre. Lägg dem i `uniforms`, och ge material med `onBeforeCompile` samma `customProgramCacheKey`. Månsjön hade 40 program bara för maneterna.
- **Färre ritanrop**: `slaIhop` i `src/bygge.js` gör ett nät av många. Bara för små saker som ligger i nolläge, aldrig rör sig och aldrig släcks. Allt ritas då även när bara en bit syns, så stora saker som moln och träd tjänar inte på det.
- **Banbytet**: `forbered` gör också klart nästa banas himmel, himmelsljus, ljusstrålar och förgrund (`varmTema`) och skuggorna av löv och nät (`varmSkuggor`). Byggs något nytt per tema i `kapitel` ska det in där. Räkna anrop till `gl.linkProgram`, inte `programs.length`, som kan sjunka fast nya byggs.
- **Musiken** läggs ut innan banan byggs (`ljud.forbered` i `src/start.js`), så att den spelar under hela laddningen. En takt planeras i kön `KO` och byggs några toner per bild (`lat` och `kor` i `src/ljud.js`). Bygg aldrig en hel takt på en gång, det rycker. Nya instrument ska gå genom `lat`. Toner som blivit försenade kastas i `kor`, annars knastrar det när banan börjar. Under laddningen spelas varken slagverk eller platsens brus (`laddar` i `src/ljud.js`), de kommer in med `ljud.framme()` när banan börjar.
- **Musiken räknas fram i förväg** (`bestall`, `byggBit` och `bitTakt` i `src/ljud.js`): fyra takter i taget blir en färdig bit i bakgrunden, så att musiken inte hackar eller tar slut när telefonen eller datorn har mycket att göra. På prov på Skolgården: lägg till fler banor i `BITBANOR`. Är biten inte klar, eller byter musiken tonhöjd eller läge, spelas takten på det gamla sättet. Banor med inspelad musik behöver det inte.
- **Tappat ljud**: `vaktaLjud` märker om ljudets klocka står stilla, och `omstart` bygger om ljudet vid nästa tryck. `matUt` lyssnar på det som går ut och bygger om om det är tyst i tre sekunder. På iPhone får varje bana ett helt nytt ljud vid första trycket (`pulsa`).
- **Mätvärden**: längst ner i DEV-listan på kartan står senaste banans bildtid, hack och ljudläge (`MATT` i `src/main.js`).
- **Delarna packas upp** först när en bana byggs, inte när de kommer, annars hackar kartan. Kartans skärpa minns under besöket (`alma3d-kartskarpa`).

Prov: `start` (från kartan till banan som stark och svag telefon), `laddning` (första besöket, brutet nät, utan nät, uppdatering, länk rakt till en bana) och `ritlast` (ritanrop, trianglar och räknetid per bana). Ändras något här måste båda gå igenom.

## Fart och skimmer

Springer Alma åt samma håll i mer än 2 sekunder ökar hon mjukt till 24 % högre fart (`loptakt` i `src/spelare.js`, bara på riktig mark: på små och rörliga plattformar och efter studsar är farten den vanliga) och får ett ljusband efter sig (`src/skimmer.js`). Bandet börjar bakom ryggen och ligger aldrig över henne. Hoppen räknas på medelfarten i varje steg, så att de blir lika höga i 60, 90 och 120 Hz.

## Dimdjungeln

`src/dimdjungel.js` ligger mellan Svamptrippen och Ljusträdets krona: trumstubbar, lianblad som pendlar, nafsblommor som slår upp på vartannat slag, Urdjuret som vaknar och lyfter tjejerna, kronblommor och templets stenar. Prov: `node test/kor.mjs dimdjungel dimdjungel`.

## Ljusträdets krona

`src/ljustrad.js` ligger mellan Dimdjungeln och Konserten: en klättring uppför ett sovande jätteträd som tänds i takt med att man når högre och sedan förblir tänt.

- **En enda höjd styr allt ljus**: `uTand`. `tandbar(material, ...)` lägger tändningen på stammens ådror, kronorna, hyllornas knoppar, kvisthålen och svamparna. Därför kostar det lika lite hur mycket som än lyser. `uFin` är finalen, när man når översta hyllan (norrskenet, molnen, kameran).
- Banan byggs på `epik.js`: frökapslar som skjuter iväg en (`kanon`), kastblommor, löv som faller, en lian och flygande guldbaggar att studsa på. Lila baggar gör ont, guld hjälper. `E.tyst` stänger av texterna.
- `torn: true` behövs på allt som är högre än 30 m, annars låser kameran i sidled.
- Skenen (`sken`) ligger alltid bakom hyllorna, aldrig framför tjejerna.
- På kartan är trädet mörkt tills `alma3d-framsteg` har `ljustrad`. En ny bana mitt i en värld stänger aldrig öar man redan varit på (`OPPNA` i `karta.js`).
- Prov: `node test/kor.mjs ljustrad2 ljustrad` klättrar hela vägen upp. `ljustrad` provar varje etapp med en slumpspelare.

## Berättelsen

Berättas nästan helt utan ord. Det enda som sägs är de tre replikerna sist (`REPLIKER` i `src/hemresa.js`).

1. **En riktigt bra dag i Malmö.** Lo springer före på Skolgården och följer med till stationen. Han stannar på perrongen när tjejerna tar tåget (`SCENER` i `src/lo.js`). Emporia, cykelturen och Extreme Zone, som stänger.
2. **Godisbutiken** (`src/godisbutik.js`, `#godisbutik`): nedervåningen på Entré är släckt utom lösgodiset. Det är helt mörkt och bara skylten lyser (`mork` i `butiken`). Precis innanför ingången är ett hål i golvet som man inte ser. De trillar rakt ner i steget (`UT.godisbutik`) och är genast högt över Godislandet, sett rakt uppifrån. Bytet göms i mörkret, ungefär en tiondels sekund. Fallet börjar med samma panik som ner till staden, och sedan bär Lunas paraply dem sista biten (`svavar`, `IN.godis` i `src/farder.js`). Ingen karta och inget resultat emellan (`tyst`).
3. **Godislandet**: halvt verklighet och halvt dröm, en dröm man inte vill vakna ur.
4. **Drömlandet**: mystiskt och vackert. **Mardrömslandet**: deras största rädslor. Mammas vissling (`mamma` i `src/ljud.js`) hörs när kungen är besegrad.
5. **Skuggslottet**: Skuggkungen vaktar vägen hem. När han är besegrad blir han liten, tjejerna är snälla mot honom och gallret framför hålet i taket öppnas (`utvagen`).
6. **Slutet** (`src/hemresa.js`, `#hemresan`): upp i samma godisbutik, ut genom Entrés dörrar, och där är mamma. Först en tyst närbild på mamma (`mimik`: oro, förvåning, leende), sedan springer alla tre och musiken släpper loss (`mote` i `src/ljud.js`). Mamma går ner på knä och de kramas, en dotter på var sida, medan solen går upp. Replikerna sägs mitt i kramen, och sedan öppnas Malmös karta. Kramen står i `src/kram.js`: händerna styrs mot punkter på den andras kropp (`hander` i `src/flicka.js`), så att de ligger rätt hur någon än rör sig. Prova den i fotostudion med `KRAM(k, slapp, kamera)` (`node verktyg/bygg.js studio`).

**Mamma** skulpteras i `verktyg/forma.js` (`mamma`), målas i `figurmaterial.js` och har sina poser i `src/mamma.js`. Hon har en lång vinröd kappa utan knappar, ljus stickad tröja och svarta byxor. Hon packas upp först i slutet. Prov: `godisbutik xzone`, `lo skolgard`, `hemresa skuggslottet`.

## Klockorna i första världen

Första världen har ingen boss, den går på tid. Tiderna står i `TIDER` i `src/klockan.js`.

- **Skolgården**: hinna till skolan (`skoltid`). 155 sekunder: att springa hela vägen utan att stanna tar ungefär 135. Under taken rullar däck och tunnor på marken, så att det lönar sig att studsa uppe på taken.
- **Skateparken, Fotbollsplanen och perrongen**: hinna till tåget. Samma klocka följer med mellan banorna. Är tiden ute står tåget inne och går mitt framför dem, och nästa kommer strax (`miss` i `src/taget.js`).
- **Cykelturen**: hinna till Entré innan det stänger. Jalusin sänks sista halvminuten men släpper alltid in dem.
- **Extreme Zone**: mitt i banan ropar de ut att det stänger om en minut (`stangning` i `src/xzone.js`). Klockan går fortare ju längre man kommer, så ingen hinner. Lamporna släcks i tre steg, de sista metrarna är mörka och sedan öppnar sig hålet.

Hinner man får man 10 poäng per sekund som är kvar. Ett utrop visas med `q.utrop(text)`. Prov: `node test/kor.mjs tider xzone`.

## Kläderna

På Emporia går man in på Stadium (Alma) och New Yorker (Luna). Knappen kommer när man står vid den lysande mattan, och spelet pausar så länge man är inne. Man trycker på ett plagg för att prova och betalar med mynten man samlat. Allt har fasta priser, inget slumpas, och det köpta är kvar för alltid.

- **Garderoben på kartan** (galgen, `kgard`): samma provrum som butikerna men i tjejernas rum (`hemma` i `src/butiker.js`). Den visar bara det de äger, kostar inget, och man byter tjej med knappen uppe till vänster. Knappen finns så fort de har köpt något. Prov: `node test/kor.mjs garderob karta`.
- Vill man lägga till ett plagg skriver man en rad i `PLAGG`. Behöver det en ny form läggs den i `verktyg/plagg.js`, och sedan kör man `node verktyg/plagg.js` och `node verktyg/bygg.js`.
- Mönstren målas i `src/figurmaterial.js` (`nyTopp`, `nyByx`, `nySko`). Matchtröjorna har lagens färger men inga märken, sponsorer eller tillverkares ränder.
- Färgerna är mätta mot bakgrunden på alla banor. Beige, ljusgrått, lila och mellanblå jeans togs bort för att flickorna försvann. Brunt är rödbrunt av samma skäl. Vanligt blå (`blajeans`) och mörkblå (`morkjeans`, `morkbla`) mättes om i december och är med igen: på 26 banor syns de ungefär lika bra som svart, ljusblå och grå. Svagast är mörkblått i Skuggstaden. Vitt är svagast på Molnriket, Svamptrippen och Glassberget.
- Kepsarna med L, A och L A (`marke` i `PLAGG`) har egna platta, geometriska bokstäver utan punkter, inga lagmärken. De finns i båda butikerna. Färgen `svart` betyder svart med vit skärm, `helsvart` är helt svart.
- Den ribbade mössan sitter tajt: huvudet och håret kläms ihop 13 % under den (`KLAM` i `src/figurmaterial.js`, samma mått i `hatt`), och kanten viks in mot håret så att det inte blir en glipa. `HT` är höjden. Mössan med öron använder den gamla formen.
- Hoodien, tröjan utan luva (`sweat`) och de baggy mjukisbyxorna delar färglistan `SET`, så att allt går att matcha. Läggs en färg till där finns den på alla tre.
- Nya byxor: `hal` är hålet nertill och `fram` flyttar benets slut framåt. Är benet trängre än skorna sticker de igenom.
- Prov: `node test/kor.mjs butik emporia`.

## Lunas luva och löpningen

- Luna har mörkbrun hoodie, byxor och band, och svarta skor. Färgen är mätt på alla banor med `test/syns.mjs` och syns lika bra som svart.
- `src/luva.js` är den uppfällda luvan, i samma tyg som hoodien. **Den är avstängd: luvan är nere överallt.** `LUVBANOR` (tom) fäller upp den på vissa banor och `LUV.fart` när hon springer fort. Inte med mössa, keps eller t-shirt. Håret bak stoppas in och slingorna fram hänger ut.
- `fotbollslop` i `poser.js` är löpningen i full fart, som en fotbollsspelare: låg tyngdpunkt, få och långa steg med sväv emellan (högst runt fem i sekunden, fler ser stelt ut), armbågar som öppnas och stängs och mjuk överkropp där varje del kommer lite efter benen. Rör den inte tillbaka till raka, höga knän: det blev för stelt. `VARV` är fotens väg genom ett varv. Lugnare fart använder `steget` som förut. Fotens fart mot marken stämmer med steglängden i `flicka.js`, så ändra dem ihop.
- Prov: `node test/kor.mjs luva skolgard`.

## Pratbubblor

Bubblor (`saga`) används bara för instruktioner, till exempel "Vinden! Fram med paraplyet!". Inget småprat och inga kommentarer om det man redan ser. Användaren har valt vilka som är kvar: Vart tog Lo vägen, Vinden, Göm dig bakom en vindsnurra, Byt i luften, I min värld finns inte väggen, Där är hennes färger, och på Cykelturen Titta, där är våra syskon och Hej Alma och Luna, vad duktiga ni är (`syskon.js`). Lägg inte till fler utan att fråga.

Stora ord mitt på skärmen: bara kombonivåer, Perfekt, räknare som "2 / 3", "Det ringer in!", "Tåget gick!", MÅL och Stolpe. Aldrig poäng, mynt eller namn på glapp. Bossar, liv, dagens utmaning och banans slut visas med ljud och rörelse, utan text.

## De riktiga platserna

`src/verklig.js` bygger det som känns igen från ägarens foton: idrottshallen, baracken, pingisborden, korgarna, hagen och markiserna på Skolgården, huset med mörkblå gavlar och cykelställen vid Skateparken och Fotbollsplanen, och parkeringen, dammen, bygget, det vita huset och stationshuset på vägen till tåget (`resa.js`, `taget.js`). Allt är bakgrund utan krockar och läggs i banans egna bitar (`b(x)`), så det kostar inga nya ritanrop eller shaders. Inga foton, ortsnamn, skolnamn eller företagsnamn får läggas in. På vägen till tåget är spåret mellan z −2,75 och −6,4: ställ saker bakom −7.

## Skateparken

`src/skatepark.js`. Den kommer efter Skolgården och är byggd efter foton av den riktiga parken: en plan yta av ljus betong, låga pyramider, räcken med röda stolpar, lådor med röd kant och kvartsramper längs bortre sidan. Inga målningar, ingen publik på läktare. Betongen byter färg med `BET`.

- **Åkspåret** är listan `BIT`: `[x0, y0, x1, y1, form]`. `s` är en mjuk kulle, `u` en ramp som blir brantare, `n` en nerfart och `l` rakt. Slutar en bit högre än nästa börjar blir det en kant att flyga från.
- **`hojd(x, z)`** är hela ytans form: kullarna i spåret sluttar av åt båda hållen, och `VALL` är kvartsramperna längst bak.
- **`LADOR` och `RACKEN`**: lådor och räcken att glida på.
- **`akning`** är åkningen: fart ur backarna, luft över kanter, trick, räcken och finalen (`FI`) mellan två kvartsramper, där man far rakt upp och ner igen.
- **Poserna** `skata` och `sparka` finns i `poser.js`. `S.skate` säger hur brädan lutar och snurrar.

## Fotbollsplanen

`src/fotbollsplan.js` (`#planen`) ligger direkt efter Skateparken. `planBygge` bygger planen och allt runt den, och Skateparken bygger samma sak i sin bortre ände (`PLANX`). De rullar fram till grinden, hoppar av och går in: bilden av den ena banan tonas över den andra (`tonaOver` i `src/main.js`), så att bytet inte syns.

Det är straffar mot en målvakt, och ingen annan är på planen. Tjejerna får två skott var och måste göra ett mål var. Missar någon båda tappar hon ett hjärta och de börjar om. Så här går en straff till:

1. **Sikta** med pilarna. En linje på gräset visar vart (`straffsikte`). Det finns inget sikte i målet, så blicken är på målvakten.
2. **Ringen** runt bollen krymper och växer (`RINGT`). Trycker man när den är liten och grön går skottet hårdare: bollen är framme på `TBRA` i stället för `TSEN` sekunder.
3. **Kraften** stiger medan man håller in, och är samma sak som höjden. Över det vita strecket går det över ribban.
4. **Ansatsen** (`ANSATS`) börjar när man släpper. Under den går det att byta hörn.

Målvakten följer siktet men ser det lite för sent (`MVSEN`), och når olika långt beroende på höjd (`nar`). Byter man hörn i sista stund hinner han inte med. Riktmärken: rakt på honom räddas alltid, hörnet med dåligt tryck går in ungefär varannan gång, med bra tryck nästan alltid. Målets bredd och höjd är `MAL` i `src/bollplan.js`. Ändras den ska `MVHAST` följa med, annars blir det för lätt eller för svårt. Siffrorna står överst i filen. Prov som visar hur ofta olika skott går in: `NIVA=av node test/kor.mjs planen planen`.

Målningarna i Extreme Zone ritas i `src/graffiti.js`, och rummens färger ligger i `RUM` i `src/xzone.js`.

## Sömlösa byten

Skolgården, Skateparken, Fotbollsplanen och Emporia hänger ihop utan toning. Det gör även Cykelturen och Extreme Zone, genom köpcentrets gång (`galleri`). `src/gang.js` bygger skolkorridoren, och samma passage finns i slutet av en bana och i början av nästa. När passagen fyller bilden byter `somlost` i `main.js` bana. Kamera, fart, hår, avstånd och ljus följer med.

- Mönstret upprepas var sjätte meter, så flytten mellan banorna måste vara en jämn multipel av sex.
- Passagens färger är målade i förväg och påverkas inte av banans ljus.
- En bana som man kommer in i har `inifran()`. En bana som man rullar ut ur har `rullar: true`.

## Molnriket

Ljuset följer resan (`ljus` i `src/moln.js`): stjärnklar natt, norrsken som växer (`dag`), åska (`st`) och soluppgång när åskan är över (`gry`). Håll den blå och mörk, så att den inte liknar Sockervaddsmolnen, som går från rosa kvällssol till tivolinatt med fyrverkeri (`uKv`).

`src/moln.js` är banan, `src/molnliv.js` det som blåser och lever i den. Den kommer efter Klockgrottan eller från kartan. Det finns ingen mark: allt står på moln, och faller man kommer man tillbaka till det senaste fasta molnet.

- **Moln**: `B(x0, x1, y, {tunn, dx, dy})`. Tunna moln bär bara Alma (eller den som är ensam kvar).
- **Uppvindar**: `G.vind(x0, x1, y0, y1)`. Luna stiger när hopp hålls in. `G.vack(...)` är en vind som sover tills Alma sparkat igång snurran.
- **Tvättlinan**: `G.lina([[x, y], ...])`, varje punkt är en studs.
- **Draken** (`G.drake`): håll in hopp för att stiga. `ringar` ger fart, `puffar` och `pelare` gör ont.
- **Blixtar**: `G.blixt(x, y, höjd, takt, förskjutning)`. De varnar alltid en sekund innan.
- **Stormkungen** (`G.kung`): står man bakom en hel vindsnurra när han blåser vänds vinden mot honom.
- **Farofärgen** är mörkgrått med gult.

**Molnfärden** (`src/molnfard.js`) är banans höjdpunkt: regnbågen efter åskan, x 806–930.
- **Ett tal styr allt**, hur långt ner man åkt: farten (`topp`, från 7,5 till 19 m/s), färgen, kameran och musiken. Lugnet först är det som gör farten stor.
- **Färgens framkant** (`fr`): regnbågen är blek framför tjejerna och rullar ut under dem (`uFr`), molnen vaknar i rosa, guld och turkos (`uS`, framkanten på skärmen), och soluppgången tänds (`ljus()`). Turkos, rosa och guld är aldrig fara här, den är lila.
- **Musiken**: `ljud.resa(u)` drar upp matta, bas och slag. Melodin sparas till hoppet (`ljud.svav()`): en takt med hela orkestern, sedan bara flöjt och klocka. `ljud.resa(null)` lämnar tillbaka banans vanliga musik.
- **Svävningen** är fem sekunder och går inte att missa. Man landar mitt på molnet före Stormkungen, vem man än är. Drömlandets vanliga utsikt (`VYER`) är av under färden (`egenVy`).
- Prov: `node test/kor.mjs molnfard molnriket`.

## Svamptrippen

`src/svamp.js` är banan, `src/svampliv.js` det som lever i den och `src/tripp.js` färgerna och materialen. Den kommer efter Molnriket eller från kartan.

- **Två världar**: Alma ser månnatten, Luna skymningen. Allt med `vem` 0 finns bara för Alma, 1 bara för Luna och -1 för båda. Är en syster borta finns alla svampar och inga väggar.
- **Färger**: `SKALA` i `tripp.js` har fyra färgskalor per värld. Mönstren i `MONSTER` räknar bara fram ljushet (`l`) och ton (`TON`), aldrig en färg direkt.
- **Att stå på**: `hylla(x0, x1, y, vem)`, `studs(x, y, vem, kraft)`, `andas(x, bredd, lågt, högt, takt, fas, vem)` och `vagg(x, vem)`.
- **Sporregnet**: `G.sporzon(x0, x1)`. Där inne är man nästan viktlös.
- **Snigelritten** (`G.snigel`): hopp hoppar, Byt öppnar stammarna i vägen. `loopar` är `[x, radie]` och banan måste vara platt där.
- **Svampdrottningen** (`G.drottning`): samla färgdropparna med rätt syster. `uGra` gör världen grå.
- **Farofärgen** är svart med vitt.
- Små figurer slås ihop med `syns(grupp, x)`, så att telefonen slipper rita dem var för sig.

Kedjan i värld 1 är skola, skateboard, fotboll, springa till tåget, åka tåg. **Efter fotbollen** står brädorna kvar vid planen och de springer längs gatan medan resultatet visas (`rullar: { v, in }` i `src/fotbollsplan.js`). Bilden tonas över till samma sorts gata i `src/resa.js` (`tonaOver`), utan tunnel.

**In på Emporia**: framme vid dörrarna (`PORT` i `src/resa.js`) springer båda in av sig själva, bort från kameran (`GA`, `akt`), och bilden tonas till hallen innanför (`INNANFOR`). Skylten sitter i samma plan som väggen, så den glider inte när kameran åker förbi.

**Taket** (`src/emporia.js`): plattor i trianglar, sedumtak, den blå glaskupolen, träväggen, paviljongen och staden bakom. Längst ut syns Emporias guldkant, och där hoppar de. Från Emporias tak hoppar systrarna med paraplyet. `hoppar` på banan säger var kanten är, `flygSteg` i `main.js` flyger dem in i ett moln och nästa bana börjar när de svävar ner.

## Cykelturen

Värld 1, bana 4 (`src/cykel.js`), från Hyllie till Värnhem: först till fots över bilar, bänkar och träd, sedan på cykel förbi stadion och genom parken till köpcentret. Där går man in i entréhallen (`entrehall` i `src/gang.js`) och åker rulltrappan till andra våningen, där Extreme Zone ligger. Hoppknappen hoppar och gör en volt i luften, bakåt bromsar.

**Syskonen vid cyklarna** (`src/syskon.js`, x 101 till 104): två tvillingar och en lillebror väntar och vinkar. När Alma och Luna kommer fram stannar de till ett par sekunder (`mote`, ett hopp avslutar det) medan syskonen hoppar av glädje och säger hej. Sedan vinkar de hejdå. De skulpteras av `verktyg/syskon.js` med samma former som Alma och Luna (`barn` i `verktyg/forma.js`) och packas i `src/syskon.bin`, som packas upp när banan laddas. Kläderna ritas i `src/figurmaterial.js`. Inga namn i spelet eller koden, bara `tvilling1`, `tvilling2` och `lillebror`, och inga foton i repot. Tvillingarna har samma ansikte och samma långa hår som Luna (`byggHar`, kortare). `tvilling2` har rött hårband med rosett och håller i nyckelpigeballongen (`ballong` i `syskon.js`), som följer handen med en fjäder.

**Bygget vid stadion** (x 200 till 302): stadion byggs om och cykelvägen går rakt igenom. `STALL` är ställningen man cyklar på (den ingår i `golv`), `STOR` det stora man ska hoppa över (grushögen, containern, skopan). Det står kvar när man kör in i det: en smäll, och sedan studsar man över, så ingen kan fastna. `GRAV` är grävmaskinen, `topp` skopans överkant, som går upp och ner på fyra sekunder. Rampen räcker alltid om man trycker i kanten. Skylten på stadion säger bara STADION, och maskinerna har inga märken. Prov: `node test/kor.mjs bygget cykel`.

## Konserten

Värld 2, bana 6 (`src/konsert.js`). Varje studs landar på ett taktslag i låten `konsert` (inspelad, se Inspelad musik). `takt()` på banan ger spelaren musikens klocka, så att hoppen håller takten även om bilden hackar.

## Drömlandets karta

Kartan finns i två delar i `src/karta.js`: Malmö och drömlandet (`src/kartdrom.js`, åtta svävande öar). `alma3d-varld` i webbläsarens lagring säger vilken som visas, och `#dromkarta` öppnar drömlandet direkt. Hålet efter Godislandet leder dit. En ö låses upp när banan före är klar, och då växer bron dit fram.

## Fallet

`src/fallet.js` (`#fallet`), bana 4 i mardrömsvärlden, på den plats där Nattemporia låg. Golvet i ett sovrum brister och tjejerna faller 400 meter (`H`) ner i en jättesäng.

- **Styrningen** (`falla`): höger och vänster. Håller man hopp svävar Luna (`SVAV`) och Alma dyker (`DYK`). Inget kräver en viss syster. Medan de faller är `S.vagn` satt, så systerkastet är av och Byt bara byter.
- **Banan** står i listorna överst i meter från toppen: `RADER` (täta taggrader med en öppning), `SKUGGOR`, `KUDDAR`, `HJ` och `BOK`. Avstånden i sidled krymps med `smal`.
- **Farofärgen är lila, guld är det man studsar på.** Drömbitarna (`BITAR`) och ögonen i djupet är bara bakgrund.
- En kudde håller för en studs och blir sedan fjädrar, annars kan man stå och samla poäng för evigt.
- `kamera().y`, `fritt`, `ladfri`, `startY` och `medspelare` är banans krokar i `main.js`: egen kamerahöjd, ingen automatisk inramning, var ingen glaslåda får stå, hur högt banan börjar, och att systern faller bredvid.
- Prov: `node test/kor.mjs fallet fallet` (fyra spelare, den som bara håller åt höger ska inte komma ner). `BILD=/tmp/x_` sparar bilder på vägen.

## Mardrömsvärlden

Nöjesfältet, Fallet och Skuggslottet delar `src/mardkit.js` (himmel, golv, studsnoder, takt, återstarter). `src/skuggkung.js` är kungen.

- **Nöjesfältet** (`src/nojesfalt.js`): karusellhästar i takt, åktur i berg- och dalbana (`SP` är spåret, `GLAPP` och `BOM` hindren). Det är **alltid en enda vagn** där båda sitter (`sits`), och är en syster borta är hennes plats tom. Påstigningen (`kliv`) och avstigningen får aldrig ändra farten i ett hugg, och en smäll kastar aldrig vagnen bakåt. Prov: `node test/kor.mjs dalbana nojesfaltet`. Sedan kommer ett pariserhjul som bär en över toppen.
- **Skuggslottets utseende**: mörkblå slottssal med färgade glasfönster och röd matta. `FONSTER` är fönstrens form och glas, och används både i väggen och i golvets spegling. Speglingen räknas ut i golvets shader (`golv`), så inget ritas två gånger. `uKung` säger var kungen är, så att golvet lyser rött runt honom. Han är röd när han är arg (`rod` i `src/skuggkung.js`) och svalnar när Lo är fri.
- **Skuggslottet** (`src/skuggslott.js`): böcker som blir en trappa, pendlar, och bossen. Kungen faller i takt och skickar vågor man hoppar över. När han är yr och platt studsar man på honom, tre gånger. Runda två glider han som en pöl, runda tre faller kristaller. Dör man behåller man träffarna.

Prov: `node test/kor.mjs mardslut nojesfaltet|skuggslottet` spelar banan från början till slut.

Tredje kartan (`src/kartmard.js`, direkt med `#mardkarta`). Man kommer dit när hjärtana är slut eller från pausen, och genom en ring bredvid Konserten på drömkartan. `BYGGDA` säger hur många av banorna som finns, resten av öarna är låsta.

Bana 2 är Mörkskogen (`src/morkskog.js`): en jakt genom en djungel. `vrid(x)` på en bana svänger kameran runt tjejerna, så att de springer mot den. Djuret (`SK`) håller sig nära men tar bara den som stannar. Lampan vid `LAMPA` avslöjar vad det var. Prov: `node test/kor.mjs morkskog morkskogen`.

Bana 1 är Staden upp och ner (`src/skuggstad.js`). Portalerna vänder världen genom att spegla bilden i höjdled, så golvet i de delarna är byggt som ett tak. Serietidningsstilen (raster, bubblor och konturer) ligger i `SERIE` och `kontur`. Tar energin slut fortsätter man från senaste portalen.

## Godislandet

Ordningen på världarna är Malmö, Godislandet, Drömlandet, Mardrömsvärlden. Godislandets karta (`src/kartgodis.js`, direkt med `#godiskarta`) har fem öar, och `BYGGDA` säger hur många banor som finns. Den sista byggda banan leder vidare till Drömlandet. När nästa bana är klar: ge den förra `vidare` till den nya i `banor.js`, öka `BYGGDA` och flytta `NATT_HAL`.

Bana 1 är Lösgodisdalen (`src/godis.js`): studsa på godis och gelébjörnar (`nalle`) och åk polkagriskana. Missar man klättringen skjuter en matta av knallgodis upp dem till kanan.

Bana 1, Lösgodisdalen (`src/godis.js`), är en rytmbana: `takt()` ger spelaren musikens klocka, så att perfekta studsar landar på ett taktslag. Missar man takten studsar man som vanligt. `studston` i `src/ljud.js` spelar en ton ur ackordet för varje studs, och `HISS` är de två bitarna i trappan som stiger och sjunker med musiken. Prov: `node test/kor.mjs godistakt godis`.

Håret (`harSteg` i `src/flicka.js`) räknas med rena tal i stället för vektorer. Det ser krångligare ut men lämnar nästan inget minnesskräp, och det ska det fortsätta göra: skräp ger små ryck på mobilen.

Bana 2 är Chokladfabriken (`src/choklad.js`): praliner över chokladfloden, rullband och stämplar som slår i takt (`BAND`, takten är `TAKT`), strålar att klättra på (`STRAL`) och en våg man surfar på (`yta` är vågens höjd, `surfa` styr). Pralinerna på banden ligger alltid under stämpeln när den slår, för fasen räknas ut från avståndet. Tar energin slut efter fabriken fortsätter man vid fontänen. Färgerna är bara mörk, ljus och vit choklad med lite guld.

Bana 3 är Glassberget (`src/glass.js`): studsa på glass, hal is med rullande kulor, mjukglass som växer när man står på den (`VAX`) och utför i backen. Backens form är punkterna i `PKT`, där `'g'` är ett gupp som skjuter iväg dem. `ak` styr farten (höger gasar, vänster bromsar). I isgrottan skakar istapparna (`TAPP`) innan de faller. Jättekulan (`JATTE`) växer på vägen och landar i struten vid målet. Tar energin slut fortsätter man från toppen eller från grottans ingång.

Bana 5 är Bakverken (`src/bakverk.js`): en klättring runt en jättetårta. Banan går åt höger, men väggen är en cylinder som vrids med kameran (`KAKA`), så det känns som ett torn. `torn: true` på banan låter den vara högre än 30 m. Vägen upp byggs av listorna `NODER`, `HYLLOR` och `HISS` högst upp i filen. Grädden (`C`) är både skyddsnät och jägare. Prov: `node test/kor.mjs bakverk bakverk`.

Bana 4 är Sockervaddsmolnen (`src/sockervadd.js`): ett tivoli i molnen, också på takt. Studsarna ligger 7 m isär, för det är så långt en perfekt studs bär. Karusellhästarna (`HAST`) går upp och ner på fyra slag, vaddmaskinen (`spinn`) kastar iväg dem längst om man trycker vid pilen, och som vaddboll (`rulla`) studsar de av sig själva. Sockerstormen (`STORM`) håller lagom avstånd efter dem och blir en sockervadd på pinnen vid målet. Faller man tar ett stort moln emot. Prov: `node test/kor.mjs sockervadd sockervadd`. 

- **Inget sken på tjejerna** (utom på banor med aura, se "Ljusauran"): ljusbandet efter dem i långa kombos är borttaget, och ringar (`P.ring`) ritas bakom dem. Lägg inte tillbaka något som lyser över figurerna.
- **Spöket** (`src/spoke.js`): det snabbaste varvet på varje bana sparas och springer bredvid nästa gång som en flicka av ljus. Närmare än ett par meter från någon av tjejerna syns det inte. Tiden visas i mål. Cykelturen och Emporia är undantagna. Prov: `node test/kor.mjs spoke sockervadd`.
- **Sparningen**: världen och banan sparas när en bana börjar (`sparaPlats`), och banan räknas som klarad redan i mål (`sparaMal`), så att man kan stänga av när som helst.

## Ruset

`src/rus.js`. Sätt `rus: true` på en bana i `src/banor.js` för att slå på det. Världen bestämmer utseendet (`ART` i `rus.js`), eller banan själv med `rus: 'choklad'`. Perfekta studsar fyller `e`, och stegen är fokus, musiken växer, världen andas och ruset (`TOPP` sekunder). En träff tar ett steg, aldrig allt. Bilden görs i sista steget i `film.js` (`RUSKOD`) och rör bara det som ligger bakom spelplanet. `ljud.rus(n)` lägger klanger i låtens ackord. Knappen "Lugnt" i pausen tar bort vågor och gung och dämpar mönstren, och den är på från början om telefonen är inställd på mindre rörelse. Inget får blinka: mät ljusändringarna om du ändrar färgerna.

## Ljud på mobil

Spelets ljud går genom Web Audio, som iPhone tystar när telefonen står på ljudlöst, fast en film ändå hörs. Därför sätts `navigator.audioSession.type = 'playback'` i `ljud.start`. Ljudet väcks vid varje tryck så länge det inte spelar (`vack` i `src/ljud.js`). **Ljudvakten** (`spelaUt`): en helt tyst ljudfil spelar hela tiden på iPhone, så att telefonen behandlar spelet som musik och inte tystar det på ljudlöst. Den pausas när man lämnar spelet, pausar eller stänger av ljudet med knappen. Stannar ljudmotorn startas den direkt igen (`vakaOver`). Den gamla ljudmotorn stängs 3 s efter bytet på varje bana. Prov: `node test/kor.mjs ljudvakt skolgard`. `intro.mp4` ska ligga runt −21 LUFS, som spelets musik: volymen på en film kan inte ändras från koden på iPhone.

## Krav

Ingen bana ska gå att klara genom att bara hålla åt höger. `KRAV` i `src/banor.js`: `nat` är vad det kostar att missa. Skyddsnätet (en bred studsyta under banan) slungar tillbaka dem till det de senast stod på (`fanga` och `aterkast` i `src/spelare.js`). Finns inget `nat` fungerar nätet som en trampolin.

- Det ska vara skicklighet som avgör, aldrig vilken syster man råkar vara. Portar som bara släppte igenom den ena systern fanns ett kort tag och togs bort igen.
- En studs i rätt tid når alltid nästa hylla (`hylla`), och tajmingen är snällare precis efter ett återkast (`snall`). Därför går det inte att köra fast.
- Nätet får aldrig kasta tillbaka någon till ett ställe som ligger i nätet (`narmastMark`). Annars fastnar man, som i grädden i Bakverken. Prov: `node test/kor.mjs gradde bakverk`.
- Plattor som försvinner: sätt `flyktig` om ingen ska kastas tillbaka dit, eller använd `vantar` så att den väntar in dem.
- Banor utan mark under sig (Molnriket): `U.mark` måste vara startmolnets höjd vid starten, annars börjar man under banan när man kommer från kartan.
- Prov: `node test/kor.mjs krav <bana>` spelar först som någon som bara håller åt höger (får inte klara banan) och sedan som en ovan spelare (ska klara den). `FRO=2` ger en annan ovan spelare.

## Spänst

`SPANST` i `src/studsvag.js` ger hopp som på riktigt fast väldigt spänstiga: hårt avstamp, en ren kastbåge utan häng i toppen, och `kontakt` sekunder då det man landar på trycks ihop innan det skjuter iväg en (`tryckNer` och `fjadra` i `src/spelare.js`). Hopp räknas hela vägen tills det släpper. En bana slår på det med `spanst: SPANST` och ska då skicka med `SPANST` till `flykt`, så att stjärnorna ligger längs den nya bågen. Sätt `p.mjuk` på en studs för att den ska ge efter mer. Än så länge bara i Lösgodisdalen.

## Medaljer och bollar

`src/pris.js`. Guld kräver tre saker: tre fjärdedelar av stjärnorna, hela ordet, och tempo (en kombo på 60 % av banans kombomål, eller en bra tid). Två av tre ger silver. I slutet visas bara medaljen och det man samlat. Antalet guldmedaljer låser upp fotbollar och matchande paraplyer (`SET`), alltid i samma ordning och aldrig på slump. Man väljer på kartan med medaljknappen. Rutornas färg delas av alla bollar (`fargaBoll` i `src/fotboll.js`).

## Konsertens extranummer

`src/konsert.js` har två låtar. Efter `EXTRA` byter musiken till `konsert2` (samma tempo, annars tappar studsarna takten), färgerna blir varma (`uV`) och banan fortsätter med hjärtgitarren, plektrumen, mikrofonerna som guppar (`ly`) och trappan till stjärnan (`FINAL`). De tre publikhaven står i `GROP`. Lo väntar vid slutet (`SCENER` i `src/lo.js`).

## Dela, tävla och spela ihop

- **Delning:** `delning.jpg` och og-taggarna i `src/sida.html` styr hur länken ser ut i en chatt. Adressen står utskriven där, så flyttas spelet måste den ändras.
- **Hemskärmen:** `manifest.webmanifest`, `ikon-*.png` och `sw.js`. Finns det nät hämtas alltid den nya sidan, annars används den sparade. Körs bara på github.io och localhost. Test: `/demo3/` över http, stäng av nätet, ladda om.
- **Utmana en kompis** (`utmaning.js`): spöket packas i länken (`?u=bana.data`, ett till två tusen tecken). Knappen sitter på kartans kort. Test: `node test/kor.mjs lank godis`.
- **Dagens utmaning** (`dagens.js`): en bana man klarat och ett mål, lika hela dagen. 40 till 100 mynt beroende på dagar i rad. Test: `karta5 skolgard`.
- **Två spelare** (`duo.js`): i pausen. Den som är längst fram är spelets `S`, den andra har en egen `Spelare`. I vagnar, vatten, svingar och på cykeln följer hon med som vanligt. Bara ledaren tar skada och träffar bossar. Test: `duo glass`.
- **TV-läget** (`kontroll.js`): rör man en handkontroll göms knapparna på skärmen (`body.tv`), så att spelet går att spegla till en TV. Den första kontrollen styr Alma, den andra Luna och startar två spelare. Ingen inställning. Prov: `kontroll skolgard`, `kontrollkarta karta`. Riktiga kontroller på iPhone måste provas för hand.
- **Vispen** (`vispen.js`): bossen på Bakverken. Test: `vispen bakverk`.

## Tajmingen syns på kroppen

Missade tryck visas inte med text: `Flicka.fel()` och `ljud.tock()` säger om det var för tidigt eller för sent. Kombon får inte lägga till nya saker på banorna.

`flicka.js` lånar sina tillfälliga vektorer med `L_()`. De gäller bara till nästa `uppdatera`. Det som ska sparas måste vara en egen `V()`.

## Kanter och låg dimma

`src/natur.js`, inspirerat av Ori. `kanter()` hänger mossa och rötter över hyllornas och markens framkant (kort framtill, så att huvudena syns under en hylla). `lagdimma()` lägger ett band av dis längs marken. Används i Den lysande skogen, där de närmaste träden också ligger i ljusare dis så att spelplanen är tydligast. I skogen är **bara det farliga lila**: träsket, himlen och bildkanterna går i blått och mint. `ram()` ger mörka ormbunkar längs nederkanten, och `golvljus()` en varm ljuspöl på marken där tjejerna går (aldrig runt kropparna, styrkan är sista värdet). Bilder: `X=70,266 node test/kor.mjs designbild lysskog`.

## Färg och ljus på alla banor

- **Lila betyder fara.** Bakgrunder, dis och hus hålls i banans grundfärg. `basf` i `bygge.js` drar lila i en skuggare till grundfärgen (`bas` i `kit` i `mardkit.js`), och används på Nöjesfältet och Månsjön. Skuggslottet är målat i mörkblått direkt i `skuggslott.js`.
- `ACCENT` i `teman.js` är banans accentfärg: de få löven och kornen i luften. Fyll inte på med fler partiklar.
- På de mörka banorna (`MORKA` i `main.js`) bär tjejerna ett varmt ljus på marken (`golvljus`), aldrig runt kropparna. Kantljuset på dem går aldrig under .35.
- Konsertens ljus pulserar vartannat slag, så att inget blinkar oftare än två gånger i sekunden.
- Bilder från alla banor: `UT=/tmp/fore node test/kor.mjs banfoto skolgard`. Hur stora tjejerna är i bild: `node test/kor.mjs kamera bakverk`.

**Mystisk lysande skog:** inga hjältestrålar, solar eller gemensamma ljuskäglor (`prickar.js`). De fem bakre trädlagren har egen djuppalett och `lasbar` för att undvika dubbel mörkning, utan nya strålar eller ljus. Svampar, gungsitsar och de gyllene detaljerna behåller sina egna färger; `sakMaterial` lyfter bara färgstarka detaljer svagt i skogen. `mystiskaLjus.js` samlar växter, eldflugor och otagna samlarobjekt; som mest 16 lokala ljus i aurans befintliga världsmaterial. Mjuk puls 0,2–0,5 Hz och blågrön mossa visar vägen; flickornas egna färger syns i auran. Prov: `node test/mystljus-enhet.mjs`.

## Drömlandet och vattnet

- **En farofärg per bana, och inget annat får ha den.** Lila på alla drömbanor utom Månsjön, där faran är röd och orange. Fiendernas färger står i standardpaletten i `skogsliv.js` eller i anropet `liv(...)`.
- Luften är tom på drömbanorna (`tom` i `teman.js`, `tom` i `prickar.js`). Tjejerna har egen kantfärg (`rim` i `teman.js`, `uKantFig`), så att kanten kan vara guld utan att marken gulnar.
- **Allt vatten delar samma våg**: `VAG`/`vagY`, `YTLINJE`, `LJUSNAT` och `KAUSTIK` i `bygge.js`. Rent vatten är blått, gift är lila (`slemMaterial`). Ljusnätet är en liten textur (`tid.uNat`) som räknas ut en gång. På `latt` finns inget ljusnät på botten.
- Kristallerna i Klockgrottan ritas i ett svep per 50 meter (`kristaller` i `grotta.js`).
- Bilder under vattnet: `IDS=mansjo@30:-5 node test/kor.mjs banfoto skolgard`. Tid per bild: `IDS=mansjo@30:-5 node test/kor.mjs fartbild skolgard`.

## Översta raden

Tjejernas kraft ligger till vänster, och det man samlat, klockan och paus till höger. Bokstäverna i mitten syns en stund när man tar en, och hjärtat bredvid stjärnorna när man når 100. Allt ligger i `#hud` i `sida.html`. `node test/kor.mjs hud skolgard` kollar tre skärmbredder och säger till om något krockar eller hamnar utanför.

## Kraften, ansatsen och nära ögat

- `energi.hojd()` säger hur högt hon hoppar: 2 % högre med full kraft, och 1 % lägre för varje tiondel som saknas. `ben()` i `spelare.js` lägger på det. Farten rörs aldrig, och studsar på musikbanorna följer takten som förut. Kombotrötthet och låg kraft tar tillsammans högst 14 % av höjden (`LAGST`).
- `orka` i `flicka.js` (`hallning`) gör ryggen rak eller hängig efter kraften.
- Ansatsen (`ansats` i `flicka.js`) syns bara: hoppet startar på samma bild som förut, men fötterna ritas kvar på marken i en tiondel.
- `src/naraogat.js`: den som snuddar förbi en fara får 8 kraft. Gäller allt i `bana.hot` och `bana.farliga`.
- Prov: `node test/kor.mjs kraft skolgard`, och `KRAFT=.92 node test/kor.mjs krav <bana>` för låga hopp hela vägen. `krav` säger "inga fel" även när spelaren inte hinner i mål, så läs raden om den ovana spelaren.

## Målvakten

`src/malvakt.js` har poserna och `malvakt` i `verktyg/forma.js` formen: en 15-åring, längre och smalare än tjejerna, med kort hår och handskar. Han räddar enligt `nar()` i `fotbollsplan.js`, så utseendet ändrar inte hur svårt det är. Bilder: `node test/kor.mjs malvakt planen`. Hur ofta det blir mål: `node test/kor.mjs planen planen`.

## Svamptrippen är lugn

Allt målas med `skala()` i `src/tripp.js`. Skogen håller sig i de två första, svala skalorna. Den varma (`ACC = 1`, `acc: 1` i `trippM`) finns **bara på det man studsar på, står på eller följer**. `lugn` säger hur mycket av mönstret som är kvar. Högst ett ansikte i bild, och det sover tills tjejerna är nära (`sovande` i `svampliv.js`). Inga ansikten på blommor eller i bakgrunden, och inga ögon bakom flickornas huvuden. Bilder: `X=10,142:2.1,826 node test/kor.mjs designbild svamptrippen`, `BYT=1` för Lunas värld. På snigeln sitter de grensle (`grensla` i `poser.js`), test: `snigel svamptrippen`.

## Almas segergest

När banan är klar gör Alma två peace-tecken i knappt tre sekunder (`FRED` i `src/systrar.js`) och dansar sedan med Luna. Posen är `fred` i `src/poser.js`. Pek- och långfingret är en egen liten del i `verktyg/forma.js` på benet `lid`, som inte används till något annat. De ligger gömda i huvudet och skjuts fram ur den knutna handen (`fredsHand` i `flicka.js`). Leder Luna kliver Alma fram framför stolpen (`malFram` i `main.js`). Prov: `node test/kor.mjs fred lysskog`.

## Minerna

`src/miner.js` bestämmer vad systrarna visar i ansiktet, och körs efter `systrar.js`. Båda reagerar, också den man inte styr. Ordning, högst först: träffad (`ont`, sedan `radd`; systern tittar på henne), hittat ett nattglim (`oj`, sedan `glad`), fara framför (`radd`, huvudet vrids mot faran), jagad (`fokus`, med en blick bakåt då och då), systrarna tittar på varandra (systerkast och ny kombonivå).

- Hur varje min ser ut står i `MINER` i `flicka.js`. Den lugna minen är godkänd och ändras inte där.
- Faror hittas i `bana.fi` och `bana.hot`, bara framför dem (`NARA`, `SLAPP`). Jagar något dem ska banan ha `jagare(S, J)`, som skriver platsen i `J` och svarar sant.
- `blick` är [åt sidan, neråt]. Den vrider både ögonen och huvudet, och huvudet är det som syns på telefonen.
- Prov: `node test/kor.mjs miner lysskog` och `mansjo`. Bilder: `/tmp/w/min-<namn>.png`.

## Fall och kanthäng

- **Alltid i bild** (Sockervaddsmolnen, krokar på banan): `alltidSyns` låter kameran följa med ner i fallet, håller systern i bild och ritar dem framför molnkanten, `mjuktNat` låter molnet bromsa så att hon syns hela vägen, och `overKnappar` håller fötterna ovanför pilarna på telefonen (`knappHojd` i `main.js` mäter knapparna). Prov: `W=844 H=390 node test/kor.mjs kameravag sockervadd`.
- **Fall** (alla andra banor): faller man ner i ett stup står kameran kvar (`overStup` i `main.js`), hon försvinner ut ur bild (`NER` i `spelare.js`), tappar **ett helt hjärta** (`tappaLiv`) och slungas upp dit hon senast stod. Man ska aldrig se var hon landar, som i Donkey Kong. Det gäller både banor med nät (`fanga`, `aterkast`) och banor som ropar `q.fall()` (Svamptrippen, Molnriket: `S.faller`, `kastUpp`). `nat` i `KRAV` säger bara att banan har ett nät; talet kostar inget längre. På sista hjärtat svimmar hon när hon är tillbaka, och systern tar över.
- **Kanthäng**: når händerna precis kanten hänger hon kvar (`kantNara`, `grip`, `hangSteg` i `spelare.js`) med systern på ryggen. Framåt eller hopp klättrar upp, bakåt släpper. `GREPP` säger hur nära man måste vara. **Bara på klippkanter (banans mark) vid stup man dör av**, aldrig på svampar, moln eller andra plattor och aldrig över vatten. Aldrig heller mitt i en perfekt studs och inte med två spelare i olika lägen. Posen heter `kanthang` i `poser.js`. **Händerna ska ligga på kanten**: `greppYta` i `main.js` mäter den synliga ytan en gång när hon får tag, och `s.kant` i `flicka.js` låser händerna där tills benen är uppe. Prov: `node test/kor.mjs kanthand svamptrippen` (skriver avståndet i meter).
- Långt ner i ett stup är kanten en vägg: man lyfts inte längre upp av att hålla framåt.
- Prov: `node test/kor.mjs fallkant svamptrippen` och `node test/kor.mjs hjartan godis`.

## Fokus i Svamptrippen

`src/fokus.js`. När man landar gungar, vrids och glider hela bilden lite, och efter knappt sju sekunder ligger banan still (`HALL`, `LAGG`). Bilden ska alltid vara **skarp och ha banans egna färger**: en tidigare version med speglade ringar var för kladdig. Man kan springa hela tiden, och runt flickan är det nästan stilla. Sedan kommer korta, svagare inslag (`INSLAG`), en gång var per genomspelning: listan `[x, sekunder]` i `fokus([...])` i `svamp.js`, och ett när Svampdrottningen blir glad. Lugna effekter och bildnivån `av` stänger av det. Det flyttar bara var bilden hämtas, så lägg inte till fler läsningar per punkt. Prov: `NIVA=mellan node test/kor.mjs fokus svamptrippen`.

Bruset i `tripp.js` (`n1`) läses ur en färdig bild (`uBrus`) i stället för att räknas ut i varje punkt. Det gör bakgrundslagren lättare på telefonen.

## Leta lösa trådar

`node test/kor.mjs leta <bana>` springer, hoppar och svävar igenom en bana och skriver var något hackar, hoppar eller hamnar utanför bilden, med plats och vad figuren gjorde. Kör den på alla banor efter ändringar i styrning, kamera eller `folj`. Vagnar, dörrar och straffsparkar på Fotbollsplanen flyttar figurerna med flit och syns också i listan.

Provet `medsyster skolgard|skatepark|cykel` och `lagetfotboll planen` kollar att systern följer med mellan banorna. `spara` måste alltid få en tid (`dt`), annars står hon stilla för gott.

Systern följer ledarens väg med `cur`, som får stå mellan två lägen. Flytta den aldrig i hela steg per bild: då hackar hon.

## Syskonens hejarop

Syskonen på Cykelturen ropar "heja heja" när de möts och en gång till när tjejerna cyklar iväg (`ljud.hejarop`, `ropa` i `src/syskon.js`). Munnarna följer ropet (`ROP`). Rösterna är gjorda i datorn av en öppen talröst (NST, CC0), inte inspelade barn: `src/heja.bin` byggs av `verktyg/heja.py`. Prov: `node test/kor.mjs hejarop cykel`.

## Inspelad musik

Målet är Oris känsla: riktiga instrument, en ensam melodi, mycket sal och en topp som växer. Låtarna är egna. Kopiera aldrig hans melodier.

- `verktyg/musik/orkester.py` spelar noter med inspelade instrument ur VSCO 2 CE och VCSL (båda CC0). Sången räknas fram. `verktyg/musik/lysskog.py` är låten: `python3 lysskog.py <mapp> ../../musik/lysskog` skriver fyra hela spår i mappen och bitarna som spelet hämtar.
- Ljuden ligger inte i repot. Klona `sgossner/VSCO-2-CE` till `$PROV/vsco` och `sgossner/VCSL` till `$PROV/vcsl`. Kräver `numpy`, `scipy` och `soundfile`.
- **I spelet:** `src/inspelad.js` spelar två spår (`g` = matta, bas och slag, `m` = melodin) i bitar om fyra takter ur `musik/<bana>/`. Bara två bitar ligger uppackade åt gången, för telefonens minne. Raden `insp` i `src/musik.js` säger mapp, version (`v`, höj den när ljudet ändras), styrka och taktens ackord, så att mynt och kombor spelar rätt toner. Lugn, jakt och befriad tonar spåren (`LAGEN_I` i `src/ljud.js`).
- `verktyg/musik/mansjo.py` är Månsjöns låt (76 slag i minuten, F-dur): ytan, under ytan, upp genom ytan, lugnt vatten. Den börjar med samma steg uppåt som skogens låt. Den går i halva banans tempo, så en takt i låten är två i spelet (`bit: 8`). Under ytan blir melodin dov och får mer sal (`vatten` i `src/ljud.js`). Efter jättemaneten fortsätter låten i den lugna delen (`efter`).
- `verktyg/musik/klockgrotta.py` är Klockgrottans låt (76 slag i minuten, a-moll som banans klockor): ensamma klockor och piano, och en kör när grottan lyser upp. Klockorna och kören räknas fram.
- `verktyg/musik/lat.py` är det som låtarna från Molnriket och framåt har gemensamt: ackord med namn (`'G D/F# Em'`), melodier som text (`'D5:1 G5:1 A5:2 | ...'`), kraft per del och slagverk. En ny låt är en lista med delar, melodierna och en slinga som lägger ut kompet. `kolla()` varnar för långa toner utanför ackordet, och raden `ch:` som skrivs ut klistras in i `insp` (med `bit: 8` står varje ackord två gånger).

| Låt | Tonart och tempo | Idé |
|---|---|---|
| `molnriket.py` | G-dur, 104 | Harpan är vinden, flöjten är flickorna. Efter molnfärden fortsätter den i den lugna delen (`efter`) |
| `svamptrippen.py` | e-moll, 92 | Gungar i trioler: kalimba, fagott på tå, klarinett. Mjuk och lite tokig, aldrig läskig |
| `dimdjungel.py` | e-moll, 58 (`bit: 8`) | Handtrummor och trä, flöjten ropar och okarinan svarar långt bort |
| `ljustrad.py` | F-dur, 65 (`bit: 8`) | Klättrar uppåt i varje takt, kör i kronan |
| `mansjois.py` | g-moll, 92 | Månsjöns egen melodi i moll, som vals på speldosa och vinglas |
| `konsert.py` | G-dur, 140 | Hela orkestern som ett band. Bastrumman ligger på varje slag, för studsarna landar där |
| `konsert.py 2` | C-dur, 140 | Extranumret, blåset tar över. `ljud.varm('konsert2')` packar upp början i förväg så att bytet inte får någon paus |

- Alla börjar med samma steg uppåt (kvint, grundton, nia), så att drömvärlden hör ihop.
- Banans tempo (`bpm`) får inte ändras på Konserten, för hoppen räknas efter det.
- Ägaren vill inte behöva lyssna igenom varje låt i förväg: mät, prova och lägg upp.
- **Aldrig synt ovanpå en inspelad låt** (ägarens önskan). Jakten får bara trummor (`jaktLager`), och kombo, rus och befriad lägger inga egna toner.
- Har låten aldrig börjat efter tolv sekunder (inget nät, eller spelet öppnat som fil) spelas banans gamla musik. Har den börjat en gång byts den aldrig ut: kommer en bit sent är det tyst tills den är framme (`spelat` i `src/inspelad.js`).
- Prov: `node test/kor.mjs inspelad <bana>` (också `konsert2`) mäter styrka, skarvar, att låten startar i spelet och att den kommer tillbaka efter ljudbytet på iPhone.

## Drömbanornas känsla

`src/dromkansla.js` håller ihop allt och körs från `main.js` på lysskog, mansjo, klockgrotta, molnriket, svamptrippen, ljustrad och dimdjungel.

- **Musiken**: låten spelas i fyra grupper (matta, bas, slag, mel) i `src/ljud.js`. `ljud.lage_('normal' | 'lugn' | 'jakt' | 'befriad')` tonar grupperna, tempot är alltid detsamma. Lugn: `bana.lugn` eller båda stilla i 2 s. Jakt: `bana.jagare` eller `bana.strid`. Befriad: när en jakt på minst 3 s tar slut, eller när en kedja på minst 10 landar.
- **Vyerna** (`VYER`): kameran backar bara utan kombo, utan jakt och utan fara inom tio meter. Hela vyn första gången, sedan 70 %.
- **Ingen följeslagare**: ägaren vill inte ha något litet ljus som flyger efter tjejerna.
- **Det lilla livet** (`src/smaliv.js`): fjärilar, fiskar och eldflugor. Luften är fortfarande tom när man springer. Gräset böjer sig med `tid.uFot`.
- **Ekot**: `EKON` i `src/ljud.js`. `ljud.rymd(id)` byter mjukt.
- **Förgrunden**: former per bana i `FORMER` i `src/forgrund.js`.
- **Återkomsten**: man slungas fortfarande upp (se Fall). På drömbanorna samlas ljusprickar där hon landar.
- **Långa kedjor**: länkar med `ny` binder ihop studssträckorna på lysskog, mansjo, klockgrotta och molnriket. De har inga stjärnor.
- Prov: `node test/kor.mjs orikansla <bana>`, `langkedja <bana>`, `drommusik lysskog`.

## Godisorkestern

`src/orkester.js` (`#orkester`), Godislandets musikfinal efter Bakverken och den sjätte ön på kartan. Banans enda idé: orkestern spelar allt utom melodin, för den spelar Alma och Luna.

- Låten `orkester` i `src/musik.js` har `spelare: 1`, och då spelar `takt()` ingen melodi. Varje studs ropar på `ljud.fras(instrument)`, som spelar de två taktslag av melodin som låten är på just då. Därför passar tonerna alltid ackorden. Varje halv takt måste ha minst en ton.
- `ljud.orkester(n)` låter en grupp till spela för varje del av banan (`DEL`).
- Delarna: xylofonen i golvet (visa), trummorna över grädden (bygg ut), orgelpiporna som rör sig och notlinjerna man glider på (vänd på det), hela orkestern (slutprovet).
- Björnarna är en enda ritning, och bara de som syns ritas.
- Prov: `node test/kor.mjs orkester orkester` spelar hela banan i takt och räknar fram ljudet (`UT=mapp` sparar det).

## Mynten

- **Varje mynt går att ta en gång** (`src/myntbok.js`, `alma3d-mynt`). Spelar man om banan är de tagna mynten av genomskinligt silver: de visar vägen men är inte värda något.
- **Första gången man når ett mål på en bana** ger 10 mynt (`MALMYNT`, `src/mal.js`). I utvecklarläget sparas inget.
- Prov: `node test/kor.mjs myntbok skolgard`.

## Mjukt på och av i åkturerna

- `GLID` i `src/main.js` för flickan i en båge på en halv sekund mellan marken och sätet, och `kam.ekU/ekD/ekK` lämnar över kameran under 0,8 sekunder. En ny åktur ska börja i flickans fart och lämna farten med ut (`fartT`), aldrig flytta henne i ett ryck.
- Prov: `node test/kor.mjs akflyt karta` skriver fart och största språng när man kliver på och av. Roboten kommer inte av cykeln, så den får man känna på själv.

## Banor som förvandlas

Två banor har en andra version. Samma plats, men något har hänt med den, och hela banan bygger på det. De öppnas på kartan, utan texter (`src/forvandla.js`, `FORVANDLAD`).

- **Drömlandet:** när Månsjön är klar och Molnriket är öppet har ett litet snömoln kommit vilse där. Går man fram följer det med och lutar åt det håll det vill. Över Månsjön snöar det tills sjön fryser. Då kan man gå ut på isen, och där ligger ringen till **Frusna Månsjön** (`mansjois`).
- **Godislandet:** när Glassberget är klart och Sockervaddsmolnen är öppna träffar solen en spegel av guldpapper. Vrids alla tre rätt når strålen fram, den stora struten smälter och i pölen ligger ringen till **Glassberget smälter** (`glassmalt`).
- Det som är gjort sparas i `alma3d-karta` (`frus`, `smalt`, `folie`). Den första versionen finns alltid kvar i sin egen ring. Länkarna `#mansjois` och `#glassmalt` går direkt till banorna.

**Frusna Månsjön** (`src/mansjois.js`). Idén: *farten bär.* Den tunna isen håller i `HALL` sekunder, så den som åker klarar sig och den som står går igenom. Tryggt först, sedan längre stråk, sedan omvänt (vid den frusna vågen måste man stå still med flit, vägen går under isen), till sist jakten där skuggålen bryter upp isen (`uB`) och fryser i språnget. `TUNN`, `VAK` och `VAG` säger var allt ligger. Himlen, djupet och maneterna kommer från `mansjo.js` (`sjohimmel`, `sjolager`, `sjosnitt`, `sjomanet`). Rött och orange är fortfarande bara ålen. Skridskostegen är `skrida` i `poser.js`, och banan sätter `FL.alma.skridskor`.

**Glassberget smälter** (`src/glassmalt.js`). Idén: *kulan smälter under fötterna.* Man springer på kulor som flyter i smält glass. Vägen och solen (`SOL`) gör dem mindre, kranen (`KRAN`) gör dem stora. Över bommarna (`BOM`) hoppar man, och under portarna (`PORT`) kommer man bara när kulan är liten. Till sist en jättekula utför hela berget. På Glassberget växte kulan och jagade dem, här krymper den och bär dem. Material och strutar delas med `glass.js` (`glasverkstad`).

`node test/kor.mjs forvandla` gör båda gåtorna på kartan, `mansjois mansjois` och `glassmalt glassmalt` spelar banorna med en van och en ovan robot.

## Runt saker på marken

Studssaker som står på marken (trummor, sköldar, muffins) springer tjejerna och Lo runt, på framsidan, i stället för rakt igenom (`src/runtom.js`). Det ändrar bara var de ritas i djupled, aldrig banan eller hoppen: hoppar man landar man på saken som vanligt. Det gäller automatiskt nya banor. En sak som man ska springa rakt på, till exempel en knapp, får `runt: false`. Prov: `node test/kor.mjs runtom`.

## Ljusauran

Önskad av ägaren 2026-12-27, inspirerad av Ori: på banor med en rad i `AURA` (`src/aura.js`) lyser flickorna. **Provas bara i Den lysande skogen än så länge.** På alla andra banor gäller fortfarande inget sken på dem. Tänkt sedan: drömbanorna och de mörka mardrömsbanorna, en rad per bana.

- **Skenet** (`skal`) är figurens egen form, lite större, bara baksidan, så att det följer konturen. Det ritas av samma enkla form som skuggan. Djupet räknas som om det stod bakom, annars lyser det över armar och ansikte.
- **Kanten** ligger i `figurmaterial.js` (`uAuKant`): svagare på ljusa kläder, halva i ansiktet, mer upptill i håret.
- **Glorian** är rund och mjuk, med ansiktet fritt. Också den räknas som bakom, annars skär den genom benen.
- **Ljuset inifrån** (`uAuIn`): hud, hår och kläder lyser i sin egen färg med aurans ton, så att flickorna själva blir ljuskällan. Mindre än hälften i ansiktet, så att ögon och mun syns.
- **Slingorna** (`SP`): fem tunna ljusband (tre på `latt`) genom platserna där hon var den senaste sekunden (`TB`). De börjar samlade vid kroppen, breder ut sig och böljar. Ägarens förebild är en bild med flödande silkesslingor, inte raka streck och inte ett brett band.
- **Flytet**: slingornas våg hör till stunden då ljuset lossnade (`fodd`), så den ligger kvar i luften och driver. Räknas den från flickan i stället ser spåret ryckigt ut.
- **Kall eld** (`uAuSk` = 1): flickorna är själva ljuset. Hela figuren är en enda form utan linjer, veck, ränder, bryn eller mun: vit upptill, blå ner mot fötterna, med lågor som vandrar uppåt (`uAuT`). Det enda som syns inuti är ögonen (`eldO`, `eldG`): runda, helt mörka med en ljusglimt, och en mjuk båge när de blundar. Skenet runt dem stiger lite uppåt när de står still och dras bakåt när de rör sig. Mössor och kepsar är lika vita (`hattMaterial` i `src/klader.js`). Nya saker som flickorna bär måste kopplas på samma sätt. På banor utan aura är det alltid 0.
- **Vanliga färger** (`uAuSk` = 0) fungerar också: egna färger med skenet runt. Ansikte och armar får då lika mycket ljus, annars ser ansiktet brunare ut, och ögonvitan får inget eget ljus, annars ser ögonen ut som glasögon.
- **Dis på figurerna** (`uAuD`, två sista talen): över 0 blir de gråblå skuggor. Avstängt nu.
- **Färgen** byts i banans rad: ljuset på världen, skenet, och sist den ljusaste färgen (`uAuV`). Figurerna tar sin ton från skenets färg (`uAuC`). Ljuset täcker en del av bakgrunden (`lj` i `src/aura.js`), annars blir varma färger grå mot det blå. I Den lysande skogen är skenet vitt närmast kroppen och svalt ljusblått längst ut, som hos Ori. Vitt behöver täcka mindre (.5) än guld (.72), annars ser slingorna grå ut.
- **Ett enda ljus**: flicka, kant och slingor ska läsas som samma ljus. Skalet runt kroppen dras ut bakåt i mjuka tungor när hon rör sig (`sl`, från `drag`), och slingorna börjar inne i kroppen, är bredast där och smalnar av till en spets. Tonas slingorna in en bit bakom henne blir det tre lösa delar igen. Kanten är mjuk, aldrig en hård linje.
- **Mörkret**: `uMork` i `src/skog.js` mörkar bara kulisserna, `uAuM` världen utanför ljuset. Ljuset på flickorna och filmens exponering rörs aldrig, så ansiktena blir inte mörkare.
- *Avstängt sedan skenet dras ut ur kroppen, två efterljus blir dimma:* **Svansen** (`SVANS` i `src/film.js`, nivåerna `mellan` och `full`): skenet ritas i en fjärdedels storlek och minns de senaste 0,3 sekunderna. Kameran följer flickorna, så minnet flyttas med kamerans rörelse, annars släpar inget. På `latt` står fem allt svagare glorior i stället.
- **Marken minns** (`uAuS`): de 8 senaste fotstegen (4 på `latt`) lyser kvar och tonar på 1,5 sekunder. En ring vid landning.
- **Gula sken** (lyktväxten och gula blommor) är 0,6 gånger så stora på aurabanor, så att flickorna är ljusast.
- **Världen** lyses upp i sina egna material (`lagg`), och är 15 % mörkare utanför. Ingen riktig lampa.
- Allt andas ±6 % med henne, växer med kombon (kedja 20) och dämpas mjukt vid träff. Inget får ändras i ett hugg.
- På lättare bildnivåer ritas ett skal i stället för två. Prov: `node test/kor.mjs aura` på både `NIVA=latt` och `full`.

## Djup i världen

Det man ser långt borta är platsen eller den man möter sedan, med samma former som på riktigt (`src/djup.js`). Det får aldrig skada, aldrig stå framför det man kan landa på, och ligger alltid i dis.

- **Nöjesfältet**: pariserhjulet (`FJ` i `src/nojesfalt.js`) syns från första steget och växer tills det riktiga tar över. Hörnen räknas om från kamerans plats i `fjarrMaterial`, så det skakar aldrig. Spökvagnen åker i kulissens berg- och dalbana. Ändras kurvan i kulissen (`bk`) måste `bk` i `FJ` ändras likadant.
- **Skuggslottet**: kungen skymtar tre gånger bakom pelarna (`SKYMT`), närmare varje gång. Det är samma kung som i striden, så inget extra ligger i minnet.
- **Glassberget**: jättekulan rullar förbi bakom bergen två gånger (`BORTA`) innan den jagar dem.

`passager` startar en sådan stund när man kommer till en plats, en gång per försök. Prov: `node test/kor.mjs djup`.

## En idé per bana

Varje bana lär ut en enda sak, i fyra steg: den **visas** där inget kan hända, **byggs ut**, **vänds**, och **prövas** på riktigt. Stegen och idén står i `src/ide.js`, och `visas(id, x)` gör att ett fall i den trygga början inte kostar något hjärta. `node test/kor.mjs ide` kontrollerar varje bana: stegen ligger i ordning, inget farligt i början, mark under det första man studsar på, och att idén verkligen syns där.

Genomgången visade samma fel på åtta banor: de första sextio metrarna var samma rad av tio studsmattor i ny färg, ofta rakt ut över ett stup, och banans egen idé kom först långt senare. Nu bär öppningen idén:

| Bana | Idén | Vad som ändrades |
|---|---|---|
| Chokladfabriken | Chokladen rinner, och allt följer med | Pralinerna glider på en bäck på marken, driver åt samma håll på floden och till sist mot varandra |
| Glassberget | Glassen växer | Det man studsar på växer för varje studs (tre steg, ger högre stjärnor). Kulorna på isen växer när de rullar och går i tu när de vänder |
| Sockervaddsmolnen | På tivolit går allt runt | Vaddpinnarna går i ringar, först små över fasta moln, sedan större och åt olika håll |
| Bakverken | Grädden stiger för den som väntar | Den andas långt under i början. Senare kryper den närmare den som står kvar och sjunker när man klättrar vidare |
| Staden upp och ner | Världen vänds | En första liten vändning (`PROVA`) mitt på gatan, på platt mark, före de stora portalerna |
| Mörkskogen | Det man lyser upp är inte farligt | En liten groda med jätteskugga först av allt. Knopparna lyser kvar, och ögonen bredvid somnar när det blir ljust |
| Nöjesfältet | Allt sätter igång när man kommer | Stilla och släckt tills man är nära, sedan tänds det och börjar gå |
| Skuggslottet | Slottet räcker fram det man behöver, om man vågar | Det man studsar på reser sig ur golvet och mörkret. De tre sista kommer först när man hoppat |

Dimdjungeln, Mörkskogen, Nöjesfältet, Skuggslottet och Sockervaddsmolnen fick också mark under de tre första studsarna. Lösgodisdalen (allt är en studsmatta) och Konserten (varje studs är ett slag) hade redan rätt ordning.

De sju drömbanorna och Malmö är inte ändrade. Drömbanorna är byggda som sju kapitel med var sin idé under ett gemensamt tema (ljus, vatten, ljud, vind, två världar), och det går inte att göra om till en enda idé utan att bygga om dem.

## Svårighetskurvan

- `node test/kor.mjs svarighet karta` låter samma ovana spelare köra banorna flera gånger och skriver tid, fall, träffar, omstarter och var det händer (`IDS=choklad,glass ANTAL=3 TID=260`).
- Står det bara fall på ett ställe: kolla först att spelaren där verkligen försöker hoppa. Två gånger var det provet som hade fel och inte banan.
- Den kan inte bossar, simning eller pussel. Den fastnar i Bakverkens topp, Skuggslottets slut, Den lysande skogen, Månsjön, Klockgrottan, Molnriket (x 150), Svamptrippen och Ljusträdet. Där säger siffrorna bara något om vägen dit.
- **Efter ett fall landar man en bit in** (`enBitIn`, `ANSATS` 2,8 m i `src/spelare.js`). På själva kanten gled den som höll åt höger rakt ut igen innan hon hann trycka.

## Katten Lo

- Formen ligger i `verktyg/forma.js` (en kropp och ett huvud). Lederna (`LEDER`, `SIDA`) i `src/katt.js` måste ligga mitt i benen, så ändra dem ihop. `vikter` räknar ut vilka leder varje punkt följer när spelet startar.
- Tassarna bestämmer: `ben` räknar ut knän och armbågar från var foten står. Takten följer farten (`kliv`), så att tassarna inte glider. Upp till ungefär 1,5 går han, från 3,4 galopperar han (`G`).
- **Inga morrhår, och inga streck på kinderna som ser ut som morrhår.** Användaren ville det.
- Se på honom i studion: `LO({ fart, still, luft, vy, vrid }, [[kamera], [blick]], 1)`.
- Han springer `NARA` framför tjejerna och stannar på en ledig plats intill (`ledig`) när de stannar. Avståndet står i `src/lo.js`.
- Prov: `node test/kor.mjs lo skolgard`, `node test/kor.mjs hemresa skuggslottet`.

## Alltid liggande på telefon

iPhone låter inte en webbsida låsa skärmen. `index.html` skickar därför telefoner och plattor (pekskärm utan mus) till `ligg.html`, som visar spelet i en ram. Hålls telefonen stående vrids ramen ett kvarts varv, och spelet ser alltid en liggande skärm. Webbläsaren räknar om trycken själv.

- **Låst i telefonen:** spelets överkant sitter vid samma sida av telefonen hur man än vrider den (`varv` i `ligg.html`). När iPhone vrider sidan vrids ramen lika mycket tillbaka. Öppnas spelet liggande åt andra hållet gäller den sidan. Prov: `node test/kor.mjs las skolgard`.
- **Hela skärmen i appen på hemskärmen:** iPhone läser `black-translucent` bara när ikonen läggs till. En gammal ikon kan därför ha en remsa vid klockan tills den tas bort och läggs till igen. `min-height` och `full` i `ligg.html` rättar att iPhone räknar skärmen för kort.
- Spelet laddas inte om när telefonen vrids. Adressen ser ut som vanligt och följer med banan.
- Kamerahålet och hemstrecket: ramen räknar ut kanterna och ger dem till spelet som `--stop`, `--sright`, `--sbottom` och `--sleft`. Skriv `var(--stop,env(safe-area-inset-top))` i stilarna, aldrig bara `env(...)`, för den är alltid 0 inne i ramen.
- Avbryt aldrig sidan med `stop()` och bygg vidare på den: då slutar webbläsaren rita. Därför finns `ligg.html`.
- Från en fil (`file://`) används ingen ram. Provet `node test/kor.mjs liggande` startar därför en egen liten server.
