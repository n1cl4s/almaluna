// Glittret som följer tjejerna när de springer. Köps med mynt på kartan.
export const SPAR = [['', 'Inget', 0, []], ['bla', 'Himmel', 10, ['#7ad8ff', '#d8f6ff']], ['eld', 'Eldflugor', 20, ['#ffe27a', '#ffb43a']], ['regn', 'Regnbåge', 35, ['#ff5a6e', '#ffb43a', '#ffe84a', '#6ce04a', '#5ac8fa', '#b48cff']]];
export const butik = (el, K, spara, ljud) => {
  const rita = () => { el.innerHTML = SPAR.map(([id, n, pris, f]) => `<button data-id="${id}" class="${K.val === id ? 'vald' : ''}" ${!K.har.includes(id) && K.mynt < pris ? 'disabled' : ''} style="background:${f.length ? `linear-gradient(90deg,${f.join()})` : '#5a6a8a'}">${n}${K.har.includes(id) ? '' : ` <i class="slant"></i>${pris}`}</button>`).join(''); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = SPAR.find(s => s[0] === b.dataset.id); if (!K.har.includes(q[0])) { if (K.mynt < q[2]) return; K.mynt -= q[2]; K.har.push(q[0]); ljud.apple(); } K.val = q[0]; spara(); rita(); }; el.onpointerdown = e => e.stopPropagation(); return rita;
};
