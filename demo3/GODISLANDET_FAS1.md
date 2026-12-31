# Godislandet — fas 1
Bas: `a48a18d625f2f97a2c41bb57f4061b74294d5da6`. GDD v1.1. Endast demo3; ingen motorflytt.

## Inventering och plan (ingen kart- eller berättelseändring i fas 1)
Ordinarie kartordning enligt src/kartgodis.js och src/banor.js. Sex öar, plus en spelbar förvandling av Glassberget. X-mått är koordinater i koden, inte uppmätt speltid. Åtta föreslagna spelbara upplevelser om varianten räknas separat. Sockerkungen är en ny, ännu ej byggd bossbana; kräver uttryckligt godkännande av kartplacering och övergång till drömvärlden. Behåll Vispen i Bakverken och Godisorkesterns befintliga musikfinal.

| Roll | Befintlig bana / ID | Befintligt innehåll | Föreslagen förädling | Längd/intensitet |
|---|---|---|---|---|
| 1 | Lösgodisdalen / godis | 414 x; tre läsksjöar, rytmstudsar, gelébjörnar, polkagriskana, LUNA-bokstäver | Fas 1: förädla material och lekfullt momentum; senare frivilliga kedjor | Medel, lätt–medel |
| 2 | Chokladfabriken / choklad | 418 x; praliner över flod, stämplar, band, strålar, glidsektion | Förädla befintlig glidning och alternativa maskinvägar | Längre, varierande |
| 3 | Glassberget / glass | 392 x; is, brunn, utförsbacke, jagande glasskula | Fart och alternativa islinjer | Kortare intensiv |
| 4 | Glassberget smälter / glassmalt | 388 x; smält variant med floder och krympande kulor; öppnas via kartans förvandling | Bevara som frivillig variant; utforskning och alternativa vägar | Medel, varierande |
| 5 | Sockervaddsmolnen / sockervadd | 424 x; molnnät, karusell, vaddboll, sockerstorm | Luftakrobatik och systersamarbete | Varierande |
| 6 | Bakverken / bakverk | Vertikal bakverkshylla, stigande grädde, Vispen-boss | Utveckla befintlig dramatik och säkra frivilliga sidovägar | Längre, teknisk |
| 7 | Godisorkestern / orkester | 442 x; spelaren skapar melodin via studs, instrument och final | Bevara musikalisk klimax, alternativa musikaliska kedjor | Medel, rytmisk |
| 8 | Sockerkungens rike / förslag, ej ID registrerat | Nytt, fyra faser enligt GDD | Separat finalboss efter orkestern om godkänt; bevara befintlig drömövergång | Varierande faser |

## Första prototypen: Lösgodisdalen
- Choklad, x 5–13: synlig blank brun yta på befintlig fast mark; lokal bromsfaktor 0,32 när riktningen släpps. Ingen ökning av global löphastighet eller styrning. Aktiv motstyrning oförändrad.
- Gelé, x 16: befintligt geléhallon får kontaktmjukhet 1,45 och långsammare visuell fjädring; behåller studshöjd, rytm och plats.
- Tuggummi, x 390: valfri upphöjd katapult. Vanlig mark under den är kvar. Spänst normal; sidofart minst 9 i aktuell färdriktning vid avstamp; ingen låst styrning och inget överskrivande av perfekt riktat comboavstamp. Utesluts från ordinarie studsväg. Befintliga finalknappen vid x 381 och porten vid x 404 ligger kvar.
- A/B: query `godis=original` stänger av alla tre lokala förändringar. Endast `godis` skapar materialtaggarna. Kapitelbyte rensar gamla banegenskaper.
- Originalmusik, övriga banor, komboregler, berättelse, global acceleration/gravitationskonstanter och befintliga modeller lämnas intakta.

## Referenser
- Unity 6 Physics Material: https://docs.unity3d.com/6000.0/Documentation/Manual/class-PhysicsMaterial.html — friktion och återstuds som lokala kollisionsprofiler, inte motorbyte.
- Three.js MeshStandardMaterial: https://threejs.org/docs/pages/MeshStandardMaterial.html — materialets roughness och utseende, ingen fysiksimulering. Installerad Three.js r187 och esbuild 0.28.2.
- Ingen ny musik eller ny spelmotor.

## Test
`node test/godisfas1.mjs`: faktisk Spelare-controller med isolerat ljud. Verifierar båda karaktärer, lokal friktion, motstyrning, bibehållen studsfart, katapult i båda riktningar, perfekt combo prioriteras och gångväg fri.
`node test/kombohighfive.mjs`, `node test/originalluft.mjs`, `node test/flow-controller.mjs`: regressionskontroller.
`npm run build`: bygg om index.html.
`node test/kor.mjs godisfas1-browser godis` och `node test/kor.mjs godistakt godis`: webbläsarkontroll av den faktiska banan, kräver fungerande Chromium och Playwright. Testa också mobil och FPS mot samma baseline; faktisk status redovisas vid leverans.
