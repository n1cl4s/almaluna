// Resultat, medaljregler och formatering. Ren logik som kan köras i både webbläsaren och Node.
export const MEDALJREGLER = Object.freeze({
  guld: 'Guld: minst 85 % av stjärnorna, två tredjedelar av äpplena och alla bokstäver.',
  silver: 'Silver: minst 60 % av stjärnorna och antingen en tredjedel av äpplena eller 60 % av bokstäverna.',
  brons: 'Brons: klara banan.',
});

export function beraknaMedalj({ stjarnor = 0, totalaStjarnor = 0, applen = 0, totalaApplen = 0, bokstaver = 0, totalaBokstaver = 0 } = {}) {
  if (!totalaStjarnor) return 'brons';
  const sK = stjarnor / totalaStjarnor, aK = totalaApplen ? applen / totalaApplen : 1, bK = totalaBokstaver ? bokstaver / totalaBokstaver : 1;
  if (sK >= .85 && aK >= 2 / 3 && bK >= 1) return 'guld';
  if (sK >= .6 && (aK >= 1 / 3 || bK >= .6)) return 'silver';
  return 'brons';
}

export function tidsbonus(sek, par = 180) { return Math.max(0, Math.round((par - Math.max(0, Number(sek) || 0)) * 20)); }
export function formateraTid(sek) { const s = Math.max(0, Math.floor(Number(sek) || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
export function arNyttRekord(poang, tidigare) { return poang > 0 && poang > (Number(tidigare) || 0); }
export function medaljNamn(medalj) { return { guld: 'GULD', silver: 'SILVER', brons: 'BRONS' }[medalj] || 'BRONS'; }
export function sammanstallResultat({ stjarnor, totalaStjarnor, stjarnpoang = 0, applen, totalaApplen, appelpoang = 0, bokstaver, totalaBokstaver, bokstavspoang = 0, tid = 0, tidsPoang = 0, ovrigPoang = 0, tidigarePoang = 0 }) {
  const medalj = beraknaMedalj({ stjarnor, totalaStjarnor, applen, totalaApplen, bokstaver, totalaBokstaver });
  const poang = stjarnpoang + appelpoang + bokstavspoang + tidsPoang + ovrigPoang;
  return { medalj, medaljtext: medaljNamn(medalj), poang, tid, tidText: formateraTid(tid), nyttRekord: arNyttRekord(poang, tidigarePoang), tidigarePoang: Number(tidigarePoang) || 0, rader: { stjarnor: [stjarnor, totalaStjarnor, stjarnpoang], applen: [applen, totalaApplen, appelpoang], bokstaver: [bokstaver, totalaBokstaver, bokstavspoang], tid: [tid, tidsPoang], ovrigt: ovrigPoang } };
}
