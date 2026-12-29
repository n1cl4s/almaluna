# Kvalitetslyft för Alma & Luna
## Designriktning: Ori + Rayman Legends + Donkey Kong Country

Det här dokumentet är en produktionsriktning för demo3. Målet är inte att göra en kopia av referensspelen, utan att kombinera deras starkaste kvaliteter med Alma och Lunas egen identitet.

## Övergripande mål

Spelet ska kännas som ett riktigt, handgjort plattformäventyr:
- Rörelsen ska vara så rolig att spelaren vill springa, hoppa och kedja rörelser även när inget samlas in.
- Varje bana ska ha en tydlig egen idé, inte bara ett nytt tema ovanpå samma hinder.
- Världen ska se ut som en sammanhängande plats där plattformar, grenar, rep, rötter och maskiner hör hemma.
- Banorna ska belöna både ett tryggt förstaspel och ett snabbt, skickligt omspel.
- Alma och Luna ska kännas olika men lika roliga; systerbyten ska skapa möjligheter, inte avbrott.
- Berättelsen ska förmedlas genom miljö, animation, musik och små spelbara ögonblick – inte långa textstycken.

## De fem kvaliteterna vi ska bygga

### 1. Ori: rörelse med flöde och närvaro
- Behåll den befintliga rörelsemodellen och dess system (hoppbuffert, kanthäng, glid, studsrytm, systerväxling) som grund.
- Ändra inte rörelsevärden isolerat. En ändring räknas bara som förbättring om den känns tydligt i spel och fungerar med animation, kamera, ljud och landningseffekt.
- Ge varje rörelse en tydlig visuell och ljudmässig respons: avstamp, luftfas, landning, perfekt studs, vägg-/kanthäng och systerbyte.
- Lägg in små säkra rörelseytor där spelaren kan experimentera utan straff.
- Låt miljön reagera på spelaren: grenar svajar, löv virvlar, svampar fjädrar, ljusfrön följer efter och vatten/rötter reagerar.

### 2. Rayman Legends: rytm och tydlig bana
Varje ny huvudsektion ska följa en läsbar fyrastegsrytm:
1. Introducera en ny idé i en säker situation.
2. Låt spelaren öva idén med en liten variation.
3. Kombinera idén med tidigare hinder.
4. Avsluta med en intensiv men rättvis sekvens som känns som en final.

- Använd tydlig silhuett, färg och timing för att visa vad som är farligt, studsande, rörligt eller säkert.
- Skapa några få minnesvärda sekvenser med musik/ljud i takt med hinder, inte rytmkrav i varje bana.
- Variera tempot: korta intensiva partier följda av lugna utsiktsplatser och utforskning.

### 3. Donkey Kong Country: Tropical Freeze: materialitet och momentum
- Bygg banor kring stora, tydliga miljöidéer: vind, vatten, is, rullande föremål, kollapsande underlag, rep, räls och rörliga plattformar.
- Låt hinder introduceras innan de blir farliga. Spelaren ska kunna läsa rörelsen och tajma den.
- Skapa flödeslinjer där en skicklig spelare kan springa igenom flera hinder utan att stanna, men där en ny spelare har säkra alternativ.
- Använd förgrund, bakgrund och kamerakomposition för att skapa djup och stora ögonblick utan att dölja spelvägen.
- Lägg in hemligheter som syns i miljön: en spricka, en avvikande ljuspunkt, ett rep som leder bort från huvudvägen.

### 4. Egen identitet: Alma och Luna
- Låt Alma vara den rappare och mer markbundna karaktären; Luna får vara den mer luftburna och svävande. Skillnaden ska synas i animation och bana, inte bara i siffror.
- Systerbytet ska ha en snabb, belönande visuell signatur och kunna användas i flödet.
- Använd deras relation i banorna: samarbete, små retliga ögonblick, oro när de skiljs åt och tydlig glädje när de hittar varandra.
- Katt-/leksaksmotivet ska ge banorna en känslomässig riktning och återkomma visuellt.

### 5. Värld och berättelse
- Skolgården ska vara igenkännbar och jordnära; ljuset går från tidig vintermorgon mot vårdag under äventyret.
- Godislandet ska först kännas lekfullt och generöst, sedan få små subtila feltoner.
- Den lysande skogen ska vara den stora visuella och emotionella förvandlingen – systrarnas själar/medvetande, medan kropparna tryggt vilar kvar.
- Mardrömmarna ska vrida bekanta motiv, färger och melodier i stället för att kännas som en separat slumpmässig skräckvärld.
- Hemkomsten ska knyta ihop visuella detaljer från början av spelet.

## Prioriterad produktionsordning

### P0 – Spelkänslan som allt annat bygger på
1. Spela igenom den aktuella demo3-versionen på mobil och dator.
2. Dokumentera konkreta problem i hopp, landning, kamera, touchkontroller, systerbyte och prestanda.
3. Välj högst tre problem som tydligt märks i spel.
4. Gör en avgränsad förbättringsgren per problem och verifiera i den byggda demo3-versionen.
5. Undvik kosmetiska sifferjusteringar som inte kan kännas eller ses.

### P1 – En referenssekvens som visar spelets potential
Bygg en polerad vertikal slice i en befintlig bana innan en ny värld eller ett stort antal nya banor skapas:
- lugn introduktion med tydlig visuell riktning
- en ny miljömekanik som spelaren förstår utan text
- en säker övning
- en kombination med rörelse och momentum
- en hemlig avstickare
- en kort, spektakulär final
- en belönande landning/utsikt och tydlig övergång

Välj den befintliga skogssektionen eller Skolgården efter kod- och speltest, inte efter enbart tema.

### P2 – Banorna får starkare egna mekaniker
- Skolgården: cykel-/skateflöde, bänkar, räcken, lekredskap, snöslask och vårens förändring.
- Godislandet: studsande gelé, karamellpendlar, chokladflöde och sockervadd som påverkas av vind. Introducera en mekanik åt gången.
- Ljusvärlden: levande rötter, svampar, vindströmmar, ljusfrön och organiska plattformar.
- Mardrömmarna: omvänd gravitation, skuggkopior, falska säkra ytor och förvrängda versioner av tidigare mekaniker. Läsbarhet går före överraskning.

### P3 – Hemligheter och omspel
- Placera hemligheter bakom visuella ledtrådar, inte osynliga väggar.
- Belöna skicklighet med genvägar, alternativa linjer och tydliga tids-/komboutmaningar.
- Ge bonusbanor egen mekanisk idé och låt dem vara frivilliga.
- Lägg inte till nya samlarobjekt om de inte ger spelaren en meningsfull belöning.

## Vad vi inte ska göra
- Inte lägga till många banor innan befintliga banor har tydliga, minnesvärda mekaniker.
- Inte göra alla banor till samma springa-höger-och-hoppa-sekvens.
- Inte göra spelet svårare genom att bara minska tidsfönster eller öka hastighet.
- Inte lägga till stora mängder partiklar, ljus eller dekor som försämrar läsbarhet eller mobilprestanda.
- Inte byta motor eller bygga om Three.js-arkitekturen.
- Inte ändra sparlogik, progression eller befintliga nivå-ID:n utan separat granskning.

## Godkännandekriterier för varje förbättring
En förbättring ska:
1. synas eller kännas tydligt i spelet,
2. fungera på touchskärm,
3. inte förstöra befintliga banor eller progression,
4. ha en tydlig före/efter-verifiering,
5. hålla sig inom demo3 och sin egen avgränsade gren.

Om den bara ändrar kod men spelaren inte märker skillnaden ska den inte räknas som ett kvalitetslyft.
