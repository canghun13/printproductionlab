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
  /* Published starting ranges. Films and foil: lbf per inch of width per mil. Paper: lb/3,000 sq ft -> PLI. Board: points -> PLI. */
  const FILMS = { pet: ['Polyester (PET)', 0.5, 1.5], pp: ['Polypropylene', 0.25, 0.5], pe: ['Polyethylene', 0.1, 0.3], ps: ['Polystyrene', 0.25, 1], vinyl: ['Vinyl', 0.05, 0.2], cello: ['Cellophane', 0.5, 1], nylon: ['Nylon', 0.1, 0.25], foil: ['Aluminium foil', 0.5, 1.5] };
  const PAPER = [[15, 0.5], [20, 0.75], [30, 1], [40, 1.5], [60, 2], [80, 2.5]], BOARD = [[8, 3], [12, 4], [15, 4.5], [20, 5.5], [25, 6.5], [30, 8]];
  const between = (table, x, what) => {
    if (x < table[0][0] - 1e-6 || x > table[table.length - 1][0] + 1e-6) throw Error(`The published table covers ${what}. This value is outside it, so use the material supplier's figure.`);
    const i = Math.max(1, table.findIndex(r => r[0] >= x - 1e-6)), [x0, y0] = table[i - 1], [x1, y1] = table[i];
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  };
  Object.assign(tools, {
    materialtension: () => {
      const mat = pick('mat'), v = need(val('a'), 'Thickness or weight'), u = pick('tu'), wMm = need(val('b'), 'Web width') * { mm: 1, in: IN }[pick('dim')], wIn = wMm / IN;
      const weight = u === 'gsm' || u === 'lb', out = p => `${f(p, 2)} PLI`;
      let lo, hi, why;
      if (mat === 'paper') {
        if (!weight) throw Error('Paper is looked up by weight. Choose gsm or lb per 3,000 sq ft.');
        const lb = u === 'lb' ? v : v / (LB / (3000 * FT * FT));
        lo = hi = between(PAPER, lb, 'paper from 15 to 80 lb per 3,000 sq ft (about 24.4 to 130 gsm)'); why = `Paper at ${f(lb, 1)} lb per 3,000 sq ft (${f(lb * LB / (3000 * FT * FT), 1)} gsm)`;
      } else {
        if (weight) throw Error('This material is looked up by thickness. Choose microns, millimetres or mils.');
        const mil = v * { um: 1 / 25.4, mm: 1000 / 25.4, mil: 1 }[u];
        if (mat === 'board') { lo = hi = between(BOARD, mil, 'board from 8 to 30 points (about 0.2 to 0.76 mm)'); why = `Paperboard at ${f(mil, 1)} points`; }
        else { const [name, a, b] = FILMS[mat]; lo = a * mil; hi = b * mil; why = `${name} at ${f(mil, 3)} mil × ${a} to ${b} PLI per mil`; }
      }
      const N = p => p * wIn * LBF, span = (a, b, dp) => a === b ? f(a, dp) : `${f(a, dp)} to ${f(b, dp)}`, dp = N(hi) < 20 ? 1 : 0;
      return [`${span(N(lo), N(hi), dp)} N total`, `${why} = ${lo === hi ? out(lo) : `${f(lo, 2)} to ${f(hi, 2)} PLI`} (${span(lo * LBF / 0.0254, hi * LBF / 0.0254, 0)} N/m). Across ${f(wMm, 1)} mm that is ${span(lo * wIn, hi * wIn, 1)} lbf.${hi > 3 && mat !== 'board' ? ' The top of this range is above 3 PLI, higher than most lines run. Start at the low end.' : ''} This is a starting point for a trial, not a limit.`];
    },
    windermotor: () => {
      const mode = pick('mode'), v = need(val('a'), 'Known value'), D = need(val('b'), 'Roll diameter') * { mm: 0.001, in: 0.0254 }[pick('dim')], G = need(val('c'), 'Gear ratio');
      const eff = need(val('d'), 'Efficiency') / 100, mpm = need(val('e'), 'Line speed') * { mmin: 1, ftmin: FT }[pick('su')], w = opt(val('f'), 'Web width') * { mm: 0.001, in: 0.0254 }[pick('dim')];
      if (eff > 1) throw Error('Efficiency cannot be more than 100%.');
      const r = D / 2, vs = mpm / 60, motorRad = vs / r * G;
      const kt = mode === 'amp' ? need(val('g'), 'Torque constant') : 0;
      let F;
      if (mode === 'nm') F = v * G * eff / r; else if (mode === 'lbft') F = v * LBF * FT * G * eff / r;
      else if (mode === 'amp') F = v * kt * G * eff / r; else if (mode === 'kw') F = v * 1000 * eff / vs;
      else if (mode === 'hp') F = v * 745.699872 * eff / vs; else if (mode === 'lbf') F = v * LBF; else F = v;
      const Tm = F * r / (G * eff), P = Tm * motorRad, rpm = mpm / (Math.PI * D), find = mode === 'n' || mode === 'lbf';
      const perW = w ? ` Over ${f(w * 1000, 0)} mm of web: ${f(F / w, 1)} N/m = ${f(F / w * 0.0254 / LBF, 2)} PLI.` : '';
      const speeds = `Roll ${f(rpm, 1)} rpm, motor ${f(rpm * G, 0)} rpm at ${f(mpm, 1)} m/min.`;
      return find ? [`${f(Tm, 2)} N·m at the motor`, `${f(Tm / (LBF * FT), 2)} lb·ft and ${f(P / 1000, 3)} kW (${f(P / 745.699872, 2)} hp) to hold ${f(F, 1)} N (${f(F / LBF, 1)} lbf). Roll torque ${f(F * r, 2)} N·m.${perW} ${speeds} Steady running only; acceleration is extra.`]
        : [`${f(F, 1)} N web tension`, `${f(F / LBF, 1)} lbf.${perW} Roll torque ${f(F * r, 2)} N·m, motor torque ${f(Tm, 2)} N·m, motor power ${f(P / 1000, 3)} kW (${f(P / 745.699872, 2)} hp). ${speeds} Steady running only.`];
    },
    labelrun: () => {
      const metric = pick('dim') === 'mm', n = whole(val('a'), 'Labels needed'), across = whole(val('b'), 'Labels across'), L = need(val('c'), 'Label length'), gap = opt(val('d'), 'Gap');
      const speed = need(val('e'), 'Speed'), su = pick('su'), waste = opt(val('f'), 'Waste') / 100, roll = opt(val('g'), 'Roll length'), change = opt(val('h'), 'Roll change time'), setup = opt(val('i'), 'Setup time');
      const pitch = (L + gap) * (metric ? 0.001 : 0.0254), rows = Math.ceil(n / across), good = rows * pitch, total = good * (1 + waste);
      const mpm = { mmin: speed, ftmin: speed * FT, rpm: speed * pitch, lpm: speed / across * pitch }[su], run = total / mpm * 60;
      const rollM = roll * (metric ? 1 : FT), rolls = rollM ? Math.ceil(total / rollM - 1e-9) : 0, stops = rolls ? (rolls - 1) * change * 60 : 0, all = run + stops + setup * 60;
      return [clock(all), `Running ${clock(run)}${setup ? ` + ${clock(setup * 60)} setup` : ''}${stops ? ` + ${clock(stops)} for ${rolls - 1} roll ${rolls === 2 ? 'change' : 'changes'}` : ''}. ${f(total, 1)} m (${f(total / FT, 0)} ft) of web including ${f(total - good, 1)} m waste${rolls ? `, ${rolls} ${rolls === 1 ? 'roll' : 'rolls'}` : ''}. Web speed ${f(mpm, 1)} m/min (${f(mpm / FT, 1)} ft/min); ${f(n / (all / 3600), 0)} labels per hour overall.`];
    },
    stack: () => {
      const raw = ['a', 'b', 'c'].map(id => String(el(id).value).trim() === ''), hu = pick('dim'), tu = pick('tu');
      if (raw.filter(Boolean).length !== 1) throw Error('Fill in two values and leave the one you want to find blank.');
      const H = { mm: 1, cm: 10, in: IN }[hu], T = { mm: 1, um: 0.001, mil: 0.0254 }[tu];
      let h = raw[0] ? 0 : need(val('a'), 'Stack height') * H, n = raw[1] ? 0 : whole(val('b'), 'Sheet count'), t = raw[2] ? 0 : need(val('c'), 'Sheet thickness') * T;
      const each = x => `${f(x, 4)} mm = ${f(x * 1000, 1)} µm = ${f(x / 0.0254, 2)} mil (points)`;
      if (raw[2]) { t = h / n; return [`${fixed(t, 3)} mm per sheet`, `${each(t)}. Average of ${n.toLocaleString('en-US')} sheets in a ${f(h, 2)} mm stack; that is ${f(IN / t, 0)} sheets per inch.`]; }
      if (raw[1]) { n = Math.floor(h / t + 1e-9); return [`${n.toLocaleString('en-US')} sheets`, `${f(h, 1)} mm (${f(h / IN, 2)} in) ÷ ${f(t, 4)} mm per sheet, rounded down. That is ${f(n / 500, 2)} reams of 500. A 2% error in thickness changes the count by about ${f(n * 0.02, 0)} sheets.`]; }
      h = n * t; return [`${f(h, 1)} mm stack`, `${f(h / IN, 2)} in high for ${n.toLocaleString('en-US')} sheets at ${each(t)}. A loose stack stands taller because of trapped air.`];
    }
  });
  window.runTool = type => {
    const result = el('result');
    try { const [head, body] = tools[type](); result.innerHTML = `<strong>${head}</strong><p>${body}</p>`; }
    catch (e) { result.innerHTML = `<p class="error">${e.message}</p>`; }
  };
  /* Paper is looked up by weight, everything else by thickness: switch the unit with the material. */
  if (el('mat') && el('tu')) el('mat').addEventListener?.('change', () => { const m = pick('mat'), u = el('tu'), byWeight = ['gsm', 'lb'].includes(u.value); if (m === 'paper' && !byWeight) u.value = 'gsm'; else if (m === 'board') u.value = 'mil'; else if (m !== 'paper' && byWeight) u.value = 'um'; });
  /* A changed unit makes the old answer wrong, so clear it. */
  document.querySelectorAll('.calculator select').forEach(s => s.addEventListener('change', () => {
    const result = el('result'); if (result?.querySelector('strong')) result.innerHTML = 'Unit changed. Calculate again.';
  }));
})();
