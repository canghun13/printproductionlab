/* Multi-unit calculators. Every branch converts to one internal unit, then reports metric and imperial. */
(() => {
  const el = id => document.getElementById(id);
  const val = id => { const e = el(id); return e && String(e.value).trim() !== '' ? Number(e.value) : NaN; };
  const pick = id => el(id)?.value;
  const need = (v, label) => { if (!Number.isFinite(v) || v <= 0) throw Error(`${label} must be greater than zero.`); return v; };
  const opt = (v, label) => { if (Number.isNaN(v)) return 0; if (!Number.isFinite(v) || v < 0) throw Error(`${label} must be zero or a positive number.`); return v; };
  const whole = (v, label) => { need(v, label); if (!Number.isInteger(v)) throw Error(`${label} must be a whole number.`); return v; };
  const f = (v, dp = 2) => {
    if (!Number.isFinite(v)) throw Error('These values are outside the supported range.');
    if (v !== 0 && (Math.abs(v) >= 1e12 || Math.abs(v) < 10 ** -dp / 2)) return v.toExponential(2);
    return v.toLocaleString('en-US', { maximumFractionDigits: dp });
  };
  const fixed = (v, dp) => Math.abs(v) >= 1e9 || Math.abs(v) < 10 ** -dp / 2 ? f(v, dp) : v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const clock = seconds => {
    if (!Number.isFinite(seconds)) throw Error('These values are outside the supported range.');
    if (seconds < 59.95) return `${f(seconds, 1)} s`;
    const s = seconds >= 3600 ? Math.round(seconds / 60) * 60 : Math.round(seconds), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    return h ? `${h.toLocaleString('en-US')} h ${m} min` : `${m} min${r ? ` ${r} s` : ''}`;
  };
  const LB = 453.59237, IN = 25.4, FT = 0.3048, KGF = 9.80665, LBF = 4.4482216152605;
  const basis = { text: [25, 38, 'text/book'], bond: [17, 22, 'bond'], cover: [20, 26, 'cover'], index: [25.5, 30.5, 'index'], tag: [24, 36, 'tag/news'] };
  const toGsm = (w, type) => { if (type === 'gsm') return w; const b = basis[type]; return w * LB / (500 * b[0] * b[1] * IN * IN / 1e6); };

  const mass = sheetsFixed => {
    const k = pick('unit') === 'in' ? IN / 1000 : 0.001, type = pick('wt') || 'gsm';
    const w = need(val('a'), 'Width') * k, h = need(val('b'), 'Height') * k, c = need(val('c'), 'Paper weight');
    const n = sheetsFixed || whole(val('d'), 'Quantity'), gsm = toGsm(c, type), g = w * h * gsm, kg = g * n / 1000;
    if (!(kg > 0)) throw Error('These values do not produce a usable paper mass.');
    const metric = type === 'gsm', lb = kg * 1000 / LB;
    return [metric ? kg < 1 ? `${f(g * n, 2)} g` : `${fixed(kg, 2)} kg` : `${fixed(lb, lb < 1 ? 3 : 2)} lb`,
      `Estimated paper mass for ${n.toLocaleString('en-US')} ${n === 1 ? 'sheet' : 'sheets'} = ${metric ? `${fixed(lb, 2)} lb` : `${fixed(kg, 2)} kg`}. One sheet weighs ${f(g, 2)} g (${f(g / 28.349523125, 3)} oz)${metric ? '' : `; ${f(c, 2)} lb ${basis[type][2]} = ${f(gsm, 1)} gsm`}. Packaging is not included.`];
  };

  const COILS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 45, 50];
  const clearance = d => d <= 6 ? 2 : d <= 16 ? 3 : d <= 22 ? 4 : 5;

  const tools = {
    sheet: () => mass(0),
    ream: () => mass(500),
    mweight: () => mass(1000),
    rolllength: () => {
      const k = pick('dim') === 'in' ? IN : 1, D = need(val('a'), 'Outside diameter') * k, d = need(val('b'), 'Core outside diameter') * k;
      const t = need(val('c'), 'Material thickness') * { um: 0.001, mm: 1, mil: 0.0254 }[pick('tu')], w = opt(val('d'), 'Roll width') * k;
      if (D <= d) throw Error('The outside diameter must be larger than the core.');
      const m = Math.PI * (D * D - d * d) / (4 * t) / 1000, turns = (D - d) / (2 * t);
      return [`${f(m, 1)} m on the roll`, `${f(m / FT, 1)} ft. About ${f(turns, 0)} turns of ${f(t, 4)} mm material between a ${f(d, 1)} mm core and ${f(D, 1)} mm outside diameter.${w ? ` At ${f(w, 1)} mm wide that is ${f(m * w / 1000, 2)} m² (${f(m * w / 1000 / FT / FT, 1)} sq ft).` : ''}`];
    },
    coil: () => {
      const n = need(val('a'), 'Count'), sheets = pick('ct') === 'pages' ? Math.ceil(n / 2) : Math.ceil(n);
      const t = need(val('b'), 'Sheet thickness') * { mm: 1, mil: 0.0254 }[pick('tu')], cover = opt(val('c'), 'Cover thickness'), stack = sheets * t + cover;
      const size = COILS.find(s => s - clearance(s) >= stack - 1e-9);
      const detail = `${sheets.toLocaleString('en-US')} sheets × ${f(t, 4)} mm + ${f(cover, 2)} mm covers = ${f(stack, 2)} mm (${f(stack / IN, 3)} in) of material.`;
      if (!size) return ['Too thick for a 50 mm coil', `${detail} The largest common coil leaves about 45 mm for material. Split the document or use another binding.`];
      return [`${size} mm coil`, `${detail} A ${size} mm (${f(size / IN, 2)} in) coil leaves ${size - clearance(size)} mm for material after ${clearance(size)} mm turning clearance. Check the supplier's own chart before ordering.`];
    },
    bookweight: () => {
      const k = pick('unit') === 'in' ? IN / 1000 : 0.001, w = need(val('a'), 'Trim width') * k, h = need(val('b'), 'Trim height') * k;
      const pages = whole(val('c'), 'Inside page count'), text = need(val('d'), 'Inside paper weight'), cover = opt(val('e'), 'Cover weight'), n = whole(val('f'), 'Copies');
      const leaves = Math.ceil(pages / 2), tg = leaves * w * h * text, cg = 2 * w * h * cover, g = tg + cg;
      return [`${f(g, 0)} g per copy`, `${f(g / 28.349523125, 1)} oz. Inside: ${leaves} leaves, ${f(tg, 1)} g; cover: ${f(cg, 1)} g. ${n.toLocaleString('en-US')} ${n === 1 ? 'copy weighs' : 'copies weigh'} ${f(g * n / 1000, 2)} kg (${f(g * n / LB, 1)} lb) before spine paper, glue, staples and packaging.`];
    },
    wideformat: () => {
      const m = pick('dim') === 'ft' ? FT : 1, w = need(val('a'), 'Print width') * m, len = need(val('b'), 'Print length') * m;
      const n = whole(val('c'), 'Copies'), speed = need(val('d'), 'Print speed'), unit = pick('su'), passes = whole(val('e'), 'Print passes'), stop = opt(val('f'), 'Setup and stops') * 60;
      const area = w * len * n, total = len * n;
      const mPerH = { sqm: speed / w, sqft: speed * FT * FT / w, mh: speed, mmin: speed * 60, ftmin: speed * 60 * FT }[unit] / passes;
      const run = total / mPerH * 3600;
      return [clock(run + stop), `Printing ${clock(run)}${stop ? ` + ${clock(stop)} setup and stops` : ''}. ${f(total, 2)} m (${f(total / FT, 1)} ft) of media, ${f(area, 2)} m² (${f(area / FT / FT, 1)} sq ft). Output: ${f(mPerH, 2)} linear m/h (${f(mPerH / FT, 1)} ft/h) at this width.`];
    },
    pagetime: () => {
      const pages = whole(val('a'), 'Pages'), copies = whole(val('b'), 'Copies'), v = need(val('c'), 'Speed'), n = whole(val('d'), 'Printers'), first = opt(val('e'), 'Start-up time'), limit = opt(val('f'), 'Time available');
      const perSec = { ppm: v / 60, spp: 1 / v, pph: v / 3600 }[pick('su')], total = pages * copies, sec = first + total / (perSec * n);
      let more = '';
      if (limit) {
        const usable = limit * 60 - first;
        more = usable <= 0 ? ' The start-up time uses all of the time available.' : ` In ${f(limit, 2)} min you can print ${Math.floor(usable * perSec * n + 1e-9).toLocaleString('en-US')} pages; finishing ${total.toLocaleString('en-US')} pages in that time needs ${f(total / (usable / 60) / n, 1)} ppm per printer.`;
      }
      return [clock(sec), `${total.toLocaleString('en-US')} pages at ${f(perSec * 60, 2)} pages per minute${n > 1 ? ` on each of ${n} printers` : ''}${first ? `, plus ${f(first, 1)} s start-up` : ''} = ${f(sec / 60, 2)} minutes.${more}`];
    },
    tensionunits: () => {
      const v = need(val('a'), 'Tension value'), wMm = need(val('b'), 'Web width') * { mm: 1, in: IN }[pick('dim')], w = wMm / 1000, u = pick('tu');
      const nm = { pli: v * LBF / 0.0254, nm: v, ncm: v * 100, nmm: v * 1000, kgcm: v * KGF * 100, kgm: v * KGF, n: v / w, lbf: v * LBF / w, kgf: v * KGF / w }[u];
      const total = nm * w;
      return [`${f(nm * 0.0254 / LBF, 4)} PLI = ${f(nm, 2)} N/m`, `${f(nm / 100, 4)} N/cm · ${f(nm / 1000, 5)} N/mm (kN/m) · ${f(nm / KGF / 100, 5)} kgf/cm · ${f(nm / KGF, 3)} kgf/m. Total across ${f(wMm, 1)} mm (${f(wMm / IN, 3)} in): ${f(total, 2)} N = ${f(total / LBF, 2)} lbf = ${f(total / KGF, 2)} kgf.`];
    }
  };
  window.runTool = type => {
    const result = el('result');
    try { const [head, body] = tools[type](); result.innerHTML = `<strong>${head}</strong><p>${body}</p>`; }
    catch (e) { result.innerHTML = `<p class="error">${e.message}</p>`; }
  };
  /* A changed unit makes the old answer wrong, so clear it. */
  document.querySelectorAll('.calculator select').forEach(s => s.addEventListener('change', () => {
    const result = el('result'); if (result?.querySelector('strong')) result.innerHTML = 'Unit changed. Calculate again.';
  }));
})();
