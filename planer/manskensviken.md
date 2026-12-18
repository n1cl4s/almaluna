# Månskensviken – banplan

## Kärnidén
En liten kustvik i skymningen där tidvattnet har dragit sig undan. Alma och Luna hjälper en gammal fyrvaktare att hitta fem självlysande snäckor som behövs för att tända fyrens ljus igen.

**Känsla:** varm upptäckarglädje, saltstänk, våta klippor, lyktor och ett stilla magiskt sken. Inte mörk eller skrämmande.

**Uppdrag:** hitta 5 mån-snäckor och nå fyren.

## Banans rytm
Lär ut en idé i taget: visa först hindret i en trygg miljö, låt spelaren prova, och kombinera sedan idéerna i en kortare utmaning. Lägg en checkpoint före den sista kombinationen.

1. **Stranden – upptäck**
   - Bred, säker startyta med tydlig vy mot fyren.
   - En snäcka syns nära huvudvägen så spelaren förstår samlaruppdraget utan instruktionstext.
   - Låg klippavsats och en kort alternativ väg ovanför stranden.

2. **Tånggrottan – Alma**
   - En låg tunnel leder till en undangömd ficka med snäcka nummer två.
   - Tunnelns ingång ska synas från huvudvägen; belöningen syns svagt där inne.
   - Utgången återansluter till huvudvägen. Ingen återvändsgränd som kräver omstart.

3. **Vrakstranden – Luna**
   - En tung trälåda står nära en låg mur. Luna kan flytta den så den blir ett steg till en avsats med snäcka nummer tre.
   - Lådan ska stå på plan mark, ha fri yta att skjuta på och aldrig kunna kilas fast mot tak eller vägg.
   - Alma kan fortfarande gå vidare längs den lägre huvudvägen; lådan ger en belönande genväg/hemlighet, inte ett obligatoriskt stopp.

4. **Tidvattenrännan – växla**
   - En grund ränna delar vägen i en övre och en undre passage.
   - Den undre passagen har en Alma-tunnel och snäcka nummer fyra.
   - Den övre passagen nås via Lunas låda och leder till en utsiktsplats. Båda vägarna möts före checkpointen.
   - Inga nya knappar eller specialförmågor.

5. **Fyrklippan – kombinera**
   - Checkpoint på säker mark före utmaningen.
   - En sista snäcka ligger bakom en låg tunnel, medan vägen vidare kräver att Luna flyttar en låda till en avsats.
   - Bytet mellan tjejerna ska kunna göras på stabil mark, inte mitt i ett hopp.
   - Fyren tänds när alla fem snäckor är hittade och spelaren når fram. Om någon snäcka saknas ska den gå att backa och hämta utan att fastna.

## Samlarföremål och visuella ledtrådar
- Fem mån-snäckor med tydlig silhuett och mjukt pulserande ljus.
- Låt snäckorna synas mot bakgrunden; undvik att gömma dem bakom samma färg eller dekor.
- När en snäcka plockas upp: kort ljusglimt och befintlig ljud-/partikeleffekt (burst()/sfx.* om lämpligt). Ingen poängräknare eller lång text.
- Fyren i bakgrunden blir gradvis ljusare som en naturlig påminnelse om uppdraget.

## Rättvisa och mobilspel
- Alla obligatoriska hopp ska rymmas inom spelets uppmätta normala hopphöjd.
- Visa faror innan de blir ett hot; undvik osynliga fall och blindlandningar.
- Håll kritiska byten mellan Alma och Luna på plana ytor.
- Knapparna ska fortsatt vara endast ←, →, Hopp och Byt.
- En tydlig huvudväg ska alltid finnas. Hemligheterna får kräva utforskning, men inte pixelperfekt precision.
- Håll antalet samtidiga partiklar och animerade detaljer lågt för iPhone.

## Testchecklista när banan byggs
- Alma kan passera varje avsedd tunnel; Luna fastnar inte i tunnelöppningar.
- Luna kan flytta lådan från båda håll; lådan kan inte kilas fast.
- Båda vägarna återansluter och ingen samlarsnäcka blir oåtkomlig.
- Spelaren kan nå checkpointen även om en valfri hemlighet missas.
- Testa med endast touchknappar på en iPhone i både stående och liggande läge.
- Kör minst node tester/check.js kalla/skolgarden.html och relevanta bot-/smoketester. Redovisa resultat innan merge.

## Byggordning
1. Skapa först strand, tunnel och låda med enkla befintliga banbitar.
2. Testa framkomlighet och lådans fysik innan dekor läggs till.
3. Lägg in snäckorna och fyrens visuella progression.
4. Lägg till miljödetaljer sist, med mobilprestanda i åtanke.

**Designregel:** varje del ska belöna nyfikenhet. Spelaren ska känna att hen upptäckte en väg, inte att spelet gav en instruktion.