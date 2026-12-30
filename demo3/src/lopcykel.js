// En sammanhängande gång/löpcykel. Fas 0 är alltid fotisättning, nästa
// fotisättning är .5. Båda fötterna använder exakt samma tidskurva.
// Alla sträckor är i benlängder. Inget här ändrar spelarfysiken.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t);};
const fas = x => ((x % 1) + 1) % 1;
const hermite = (a, b, da, db, u, span) => {
  const u2 = u * u, u3 = u2 * u;
  return (2*u3 - 3*u2 + 1)*a + (u3 - 2*u2 + u)*span*da + (3*u2 - 2*u3)*b + (u3-u2)*span*db;
};

export function lopprofil(A, g, sprint = 0) {
  const k = clamp(g), x = clamp(sprint);
  // Lugn takt har dubbel markkontakt. Vid full fart finns ett tydligt men
  // kort sväv mellan stegen. Luna får något längre, lättare steg.
  const stod = mix(.55, A ? .235 : .245, k);
  const fram = mix(.23, A ? .43 : .44, k) + .012*x;
  const bak = mix(.22, A ? .52 : .53, k) + .012*x;
  return {stod, fram, bak, langd: (fram + bak) / stod,
    lyft: mix(.105, A ? .365 : .315, k), k};
}

export function lopfot(P, f) {
  const p = fas(f), {stod, fram, bak, langd, lyft, k} = P;
  if (p < stod) {
    const u = p / stod, tryck = ss(.54, 1, u), heel = ss(0, .30, u);
    // Foten rör sig bakåt exakt lika fort som kroppen framåt.
    return {z: fram - langd*p, y: .035*tryck, vinkel: -.15*(1-heel) + .58*tryck,
      ta: -.43*tryck, stod: true};
  }
  const span = 1-stod, u = (p-stod)/span, kant = .045, d = -langd*span;
  // Hermite ger samma bakåthastighet på båda sidor om isättning/frånskjut,
  // till skillnad från att byta mellan två olika löpsteg eller tvärvända.
  const bakre = -bak + d*kant*.40, framre = fram - d*kant*.40;
  const z = u < kant ? hermite(-bak, bakre, d, 0, u/kant, kant)
    : u > 1-kant ? hermite(framre, fram, 0, d, (u-(1-kant))/kant, kant)
    : hermite(bakre, framre, 0, 0, (u-kant)/(1-2*kant), 1-2*kant);
  const y = .035*(1-ss(0,.19,u)) + lyft*Math.sin(Math.PI*u)**1.35*(1.15-.25*u);
  const vinkel = mix(.58, mix(.74 + .20*k, -.15, ss(.30,.95,u)), ss(0,.21,u));
  return {z, y, vinkel, ta: -.43*(1-ss(0,.20,u)), stod:false};
}

// Löpcykeln drivs av sträckan, inte av ett fast bildantal. Storleken
// och projicerad benlängd är viktiga: renderade tjejer har annan skala
// än grundskelettet. Begränsa projektionen när de vänder sig mot kameran.
export function lopfas(fart, dt, leg, skala, yaw, profil) {
  const visad = Math.max(.72, Math.abs(Math.sin(yaw))) * leg * skala;
  return Math.abs(fart)*dt/(visad*profil.langd);
}
