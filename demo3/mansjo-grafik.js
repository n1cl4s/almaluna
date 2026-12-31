// Månsjön – ändra bara STANDARD nedan. 100 = originalstyrka, vit = originalfärg.
(() => {
  const STANDARD = {
    figurUpp: { ljus: 85, farg: "#ffffff" },
    figurNer: { ljus: 85, farg: "#ffffff" },
    himmel: { ljus: 100, farg: "#ffffff" },
    vattenYta: { ljus: 100, farg: "#ffffff" },
    vattenDjup: { ljus: 100, farg: "#ffffff" },
    vattenFram: { ljus: 100, farg: "#ffffff" },
    miljoljusUpp: 100,
    miljoljusNer: 100,
    kantljusVatten: 100,
    materialkant: 0,
    skarpkant: 0
  };
  const grupper = [
    ["figurUpp", "Figurer över vatten", "uGrafikFigurUpp"],
    ["figurNer", "Figurer under vatten", "uGrafikFigurNer"],
    ["himmel", "Himmel", "uGrafikHimmel"],
    ["vattenYta", "Vattenyta och reflektioner", "uGrafikVattenYta"],
    ["vattenDjup", "Djupbakgrund", "uGrafikVattenDjup"],
    ["vattenFram", "Vatten framför figurerna", "uGrafikVattenFram"]
  ];
  const ljus = [
    ["miljoljusUpp", "Miljöljus över vatten"],
    ["miljoljusNer", "Miljöljus under vatten"],
    ["kantljusVatten", "Kantljus på figurer under vatten"]
  ];
  const kopia = x => JSON.parse(JSON.stringify(x));
  let config = kopia(STANDARD), aktiv = false, host, uppdateraUI;
  const uniforms = Object.fromEntries(grupper.map(([, , uniform]) => [uniform, { value: { x: 1, y: 1, z: 1 } }]));
  uniforms.uGrafikMaterialkant = {value:1};
  uniforms.uGrafikSkarpkant = {value:1};
  function synka() {
    uniforms.uGrafikMaterialkant.value = aktiv ? Math.max(0, Math.min(1, (config.materialkant ?? 0)/100)) : 1;
    uniforms.uGrafikSkarpkant.value = aktiv ? Math.max(0, Math.min(1, (config.skarpkant ?? 0)/100)) : 1;
    for (const [key, , u] of grupper) {
      const { ljus, farg } = config[key];
      const hex = /^#[0-9a-f]{6}$/i.test(farg) ? farg : "#ffffff";
      const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
      const styrka = aktiv ? Math.max(0, Math.min(200, Number(ljus) || 0)) / 100 : 1;
      const v = uniforms[u].value;
      [v.x, v.y, v.z] = rgb.map(x => aktiv ? x * styrka : 1);
    }
    if (host) host.hidden = !aktiv;
  }
  function exportera() { return "const STANDARD = " + JSON.stringify(config, null, 2) + ";"; }
  function set(key, value) { config[key] = value; synka(); }
  function reset() { config = kopia(STANDARD); synka(); uppdateraUI?.(); }
  const api = window.MANSJO_GRAFIK = {
    uniforms, set, reset, exportera,
    setActive(id) { aktiv = id === "mansjo"; synka(); },
    miljoljus(d) { return aktiv ? (config.miljoljusUpp * (1-d) + config.miljoljusNer * d) / 100 : 1; },
    kantljus() { return aktiv ? config.kantljusVatten / 100 : 1; }
  };
  if (new URLSearchParams(location.search).get("grafik") !== "1") return;
  function byggPanel() {
    host = document.createElement("div");
    host.style.cssText = "position:fixed;z-index:2147483647;right:12px;top:66px;width:min(330px,calc(100vw - 24px));max-height:calc(100dvh - 78px);";
    const root = host.attachShadow({mode:"open"});
    root.innerHTML = `<style>
      :host{font:13px/1.45 system-ui,sans-serif;color:#e8f4ff;box-sizing:border-box;touch-action:pan-y}
      :host([hidden]){display:none!important}
      *{box-sizing:border-box} .panel{background:#102638f5;border:1px solid #44627a;border-radius:12px;box-shadow:0 12px 40px #0007;max-height:calc(100dvh - 78px);display:flex;flex-direction:column;overflow:hidden}
      header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #34516a}
      strong{font-size:15px} button{font:inherit;color:inherit;background:#234357;border:1px solid #52758b;border-radius:6px;padding:7px 10px;cursor:pointer}
      button:hover{background:#315c73} .body{overflow:auto;padding:2px 14px 13px;overscroll-behavior:contain}
      details{border-bottom:1px solid #2d475b;padding:9px 0} summary{cursor:pointer;font-weight:600;list-style-position:inside}
      label{display:flex;align-items:center;gap:8px;margin:6px 0;justify-content:space-between} output{color:#8edff5;font-variant-numeric:tabular-nums;min-width:40px;text-align:right}
      input[type=range]{width:100%;accent-color:#66d5ed;cursor:pointer;min-width:0} input[type=color]{height:28px;width:62px;background:transparent;border:0;cursor:pointer}
      .actions{display:flex;gap:8px;margin:12px 0}.primary{background:#14697e;border-color:#51b8ce;flex:1}
      textarea{width:100%;min-height:110px;background:#071b29;color:#e8f4ff;border:1px solid #52758b;border-radius:6px;padding:8px;font:11px monospace}
      small{color:#a7c7d8;display:block;margin:7px 0}.hidden{display:none!important}
    </style><section class="panel"><header><strong>Månsjön · grafik</strong><button id="toggle" type="button" aria-expanded="true">Dölj</button></header><div class="body" id="body"><small>Ändra medan du spelar. Färg tonar originalet; vit behåller originalfärgen.</small><div id="controls"></div><div class="actions"><button id="reset" type="button">Återställ</button><button class="primary" id="copy" type="button">Kopiera kod</button></div><small id="status" role="status"></small><textarea id="code" class="hidden" readonly aria-label="Exporterad konfiguration"></textarea></div></section>`;
    const q = id => root.getElementById(id);
    const updates = [];
    function range(parent, title, get, change, max = 200) {
      const label = document.createElement("label"), name = document.createElement("span"), out = document.createElement("output");
      name.textContent = title; label.append(name, out);
      const input = document.createElement("input"); input.type = "range"; input.min = "0"; input.max = String(max); input.step = "1"; input.setAttribute("aria-label", title);
      const update = () => { input.value = get(); out.textContent = input.value + "%"; };
      input.addEventListener("input", () => { change(Number(input.value)); update(); });
      parent.append(label, input); updates.push(update); update();
    }
    const kontur = document.createElement('details'), konturRubrik = document.createElement('summary');
    konturRubrik.textContent = 'Kontur runt tjejerna'; kontur.append(konturRubrik); kontur.open = true;
    range(kontur, 'Materialkontur', () => config.materialkant ?? 0, v => set('materialkant',v), 100);
    range(kontur, 'Skärpehalo nära spelplanet', () => config.skarpkant ?? 0, v => set('skarpkant',v), 100);
    q('controls').append(kontur);
    for (const [key, title] of grupper) {
      const group = document.createElement("details"), summary = document.createElement("summary");
      summary.textContent = title; group.append(summary); group.open = key.startsWith("figur");
      range(group, "Ljusstyrka", () => config[key].ljus, v => set(key, {...config[key], ljus:v}));
      const label = document.createElement("label"), color = document.createElement("input"); color.type = "color"; color.setAttribute("aria-label", title + " färg");
      label.append("Färgton", color); group.append(label);
      const update = () => color.value = config[key].farg; updates.push(update); update();
      color.addEventListener("input", () => set(key, {...config[key], farg:color.value}));
      q("controls").append(group);
    }
    const group = document.createElement("details"), summary = document.createElement("summary");
    summary.textContent = "Miljöljus och kantljus"; group.append(summary);
    for (const [key,title] of ljus) range(group, title, () => config[key], v => set(key,v));
    q("controls").append(group);
    uppdateraUI = () => updates.forEach(fn => fn());
    q("toggle").onclick = () => { const dold=q("body").classList.toggle("hidden"); q("toggle").textContent=dold?"Visa":"Dölj"; q("toggle").setAttribute("aria-expanded",String(!dold)); };
    q("reset").onclick = () => { reset(); q("status").textContent="Återställd till filens standardvärden."; q("code").classList.add("hidden"); };
    q("copy").onclick = async () => {
      const value=exportera(); q("code").value=value; q("code").classList.remove("hidden");
      try { await navigator.clipboard.writeText(value); q("status").textContent="Kopierat! Ersätt STANDARD i demo3/mansjo-grafik.js."; }
      catch { q("code").focus(); q("code").select(); q("status").textContent="Markera och kopiera koden manuellt."; }
    };
    for (const event of ["pointerdown","pointerup","pointermove","click","touchstart","touchmove","touchend","keydown","keyup","wheel"]) host.addEventListener(event,e=>e.stopPropagation());
    document.body.append(host); synka();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", byggPanel, {once:true}); else byggPanel();
})();
