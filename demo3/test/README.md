# demo3 – webbläsartester

Tester körs isolerat från spelets egna beroenden och påverkar inte byggberoendena i `demo3/package.json`.

## Installera

```sh
cd demo3/test
npm install
npx playwright install chromium
```

## Kör tester

```sh
npm run test:controls   # riktiga tangenttryck i Chromium
npm run test:robot      # befintligt slumpmässigt banprov
npm run test:mobile     # befintligt mobil-/DEV-prov
npm run test:startup    # befintligt start-, grafik- och ljudprov
```

För att köra fler av de befintliga robotproven kan du ange `BANA=skolgard,cykel` före kommandot. Testerna öppnar `demo3/index.html` lokalt och kräver därför inte en publicerad webbplats.
