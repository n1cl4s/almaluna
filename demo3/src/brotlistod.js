// Avgör om webbläsaren verkligen stöder Brotli innan någon Brotli-fil hämtas. Ren logik med injicerbar dekoder för tester.
export function kanBrotli(DS = globalThis.DecompressionStream) {
  if (typeof DS !== 'function') return false;
  try { const prov = new DS('brotli'); try { prov.abort?.(); } catch {} return true; } catch { return false; }
}

export async function väljFigurdata({ br, bin, hamta = globalThis.fetch, brotliStöds = kanBrotli(), dekomprimera } = {}) {
  let u8 = null;
  if (br && brotliStöds) {
    try {
      const svar = await hamta(br); if (!svar.ok || !svar.body) throw new Error('Brotli kunde inte hämtas');
      u8 = dekomprimera ? await dekomprimera(svar) : new Uint8Array(await new Response(svar.body.pipeThrough(new DecompressionStream('brotli'))).arrayBuffer());
      if (!u8?.length) throw new Error('Tom Brotli-data');
    } catch { u8 = null; }
  }
  if (u8) return { u8, metod: 'brotli' };
  const svar = await hamta(bin); if (!svar.ok) throw new Error('Kunde inte hämta figurdata (' + svar.status + ')');
  return { u8: new Uint8Array(await svar.arrayBuffer()), metod: 'deflate' };
}
