/* Step-by-step animated explanations, one per topic. Each animation is a list of captioned steps;
   draw(c, k, p, st) renders the whole picture for step k at progress p (0 to 1). */
(function () {
  const W = 960, H = 420, ACC = "#9b1c31", OR = "#b5700b", GR = "#1d6a47", TX = "#17140f", DIM = "#6b645c", GRID = "rgba(23,20,15,.1)", FONT = "Barlow, Helvetica, Arial, sans-serif";
  const E = t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, L = (a, b, t) => a + (b - a) * t, cl = v => Math.max(0, Math.min(1, v)), seg = (p, a, b) => cl((p - a) / (b - a));
  const txt = (c, s, x, y, o = {}) => { c.font = `${o.w || 500} ${o.s || 15}px ${FONT}`; c.fillStyle = o.c || TX; c.textAlign = o.a || "left"; c.textBaseline = o.b || "alphabetic"; c.globalAlpha = o.al ?? 1; c.fillText(s, x, y); c.globalAlpha = 1; };
  const dot = (c, x, y, r, col, al = 1) => { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1; };
  const ring = (c, x, y, r, col, w = 2, al = 1) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); c.globalAlpha = 1; };
  const path = (c, pts, col, w = 2, al = 1, dash) => { if (pts.length < 2) return; c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; };
  const line = (c, x0, y0, x1, y1, col, w = 1.5, al = 1, dash) => path(c, [[x0, y0], [x1, y1]], col, w, al, dash);
  const rect = (c, x, y, w, h, col, al = 1) => { c.globalAlpha = al; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; };
  const sc = (a, b, x0, x1) => v => x0 + (v - a) / (b - a) * (x1 - x0);
  const base = (c, x0, x1, y, ticks, fmt, lab) => { line(c, x0, y, x1, y, "rgba(23,20,15,.3)", 1); (ticks || []).forEach(t => { line(c, t[0], y, t[0], y + 5, "rgba(23,20,15,.3)", 1); txt(c, fmt ? fmt(t[1]) : String(t[1]), t[0], y + 20, { s: 12, c: DIM, a: "center" }); }); if (lab) txt(c, lab, (x0 + x1) / 2, y + 38, { s: 12, c: DIM, a: "center", w: 600 }); };
  const big = (c, s, x, y, col = TX, al = 1, size = 34) => txt(c, s, x, y, { s: size, w: 700, c: col, al });
  const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * 2.5066);
  const rng = s => S.rng(s);

  const A = {};

  A[1] = { steps: [["Each person in the room has one of 365 equally likely birthdays.", 3000], ["What matters is pairs, not people: every pair is a separate chance to match. Watch the pairs pile up as people arrive.", 5500], ["23 people make 253 pairs. Each pair matches with chance 1/365, so together the chance of at least one shared birthday reaches 50.7%.", 4000]],
    draw(c, k, p) { const cx = 250, cy = 210, R = 160, n = 23, pts = Array.from({ length: n }, (_, i) => [cx + R * Math.cos(i / n * 6.283 - 1.57), cy + R * Math.sin(i / n * 6.283 - 1.57)]);
      const shown = k === 0 ? Math.ceil(E(p) * n) : n, upto = k === 0 ? 0 : k === 1 ? Math.floor(E(p) * n) : n; let pairs = 0;
      for (let i = 0; i < upto; i++) for (let j = 0; j < i; j++) { pairs++; line(c, pts[i][0], pts[i][1], pts[j][0], pts[j][1], ACC, 1, 0.22); }
      if (k === 2) { const a = 4, b = 15, al = E(seg(p, 0.2, 0.6)); line(c, pts[a][0], pts[a][1], pts[b][0], pts[b][1], OR, 3, al); }
      pts.slice(0, shown).forEach((q, i) => dot(c, q[0], q[1], 8, k === 2 && (i === 4 || i === 15) ? OR : TX));
      const people = k === 0 ? shown : k === 1 ? Math.max(upto, 1) : n, pr = 1 - Array.from({ length: people }, (_, i) => (365 - i) / 365).reduce((a, b) => a * b, 1);
      txt(c, "People", 520, 110, { s: 14, c: DIM }); big(c, String(people), 520, 150);
      txt(c, "Pairs", 680, 110, { s: 14, c: DIM }); big(c, String(k === 0 ? 0 : people * (people - 1) / 2), 680, 150, ACC);
      txt(c, "Chance of a shared birthday", 520, 230, { s: 14, c: DIM }); big(c, k === 0 ? "–" : (100 * pr).toFixed(1) + "%", 520, 280, k === 2 ? OR : TX, 1, 48);
      if (k >= 1) { rect(c, 520, 305, 380, 10, "rgba(23,20,15,.08)"); rect(c, 520, 305, 380 * pr, 10, k === 2 ? OR : ACC); line(c, 710, 298, 710, 322, DIM, 1); txt(c, "50%", 710, 340, { s: 12, c: DIM, a: "center" }); } } };

  A[2] = { init() { const r = rng(7), idx = Array.from({ length: 1000 }, (_, i) => i).sort(() => r.u() - 0.5), sick = new Set(idx.slice(0, 10)), tp = new Set(idx.slice(0, 9)), fp = new Set(idx.slice(10, 99)); return { sick, tp, fp }; },
    steps: [["Picture 1,000 people.", 2500], ["1% have the condition: 10 people (gold).", 3000], ["The test catches 9 of the 10 sick people: they test positive (ringed).", 3000], ["It also wrongly flags 9% of the 990 healthy people: 89 false alarms.", 3500], ["Keep only the positives: 98 people, of whom just 9 are sick. A positive result means about a 9% chance of having the condition.", 4500]],
    draw(c, k, p, s) { const cols = 50, gap = 13.2, x0 = 40, y0 = 40;
      for (let i = 0; i < 1000; i++) { const x = x0 + (i % cols) * gap, y = y0 + Math.floor(i / cols) * gap, ap = k === 0 ? cl(E(p) * 1.4 - i / 1000 * 0.4) : 1, isS = s.sick.has(i), pos = s.tp.has(i) || s.fp.has(i);
        let al = ap; if (k === 1 && isS) al = E(p);
        if (k >= 4 && !pos) al = L(1, 0.12, E(p)); dot(c, x, y, 4.2, k >= 1 && isS ? OR : "#b9b2a8", al);
        if ((k >= 2 && s.tp.has(i)) || (k >= 3 && s.fp.has(i))) { const g = (k === 2 && s.tp.has(i)) || (k === 3 && s.fp.has(i)) ? E(p) : 1; ring(c, x, y, 6.2, s.tp.has(i) ? OR : ACC, 1.6, g); } }
      const X = 720; txt(c, "Sick", X, 70, { s: 14, c: DIM }); big(c, k >= 1 ? "10" : "–", X, 108, OR);
      txt(c, "Sick and positive", X, 160, { s: 14, c: DIM }); big(c, k >= 2 ? "9" : "–", X, 198, OR);
      txt(c, "Healthy but positive", X, 250, { s: 14, c: DIM }); big(c, k >= 3 ? "89" : "–", X, 288, ACC);
      if (k >= 4) { txt(c, "Sick, given positive", X, 340, { s: 14, c: DIM, al: E(p) }); big(c, "9 / 98 ≈ 9%", X, 380, TX, E(p), 32); } } };

  A[3] = { init() { const r = rng(31), hour = () => { const t = []; let x = -Math.log(1 - r.u()) / 4; while (x < 1) { t.push(x); x += -Math.log(1 - r.u()) / 4; } return t; }; const rows = Array.from({ length: 7 }, hour), many = Array.from({ length: 300 }, () => hour().length); return { rows, many }; },
    steps: [["Arrivals come at random moments. On average 4 people arrive per hour, but never on a schedule.", 4000], ["Count the arrivals in each hour. Some hours get 2, others 7.", 4500], ["Count 300 hours and stack the counts: the Poisson distribution. Its average is 4 and its spread is √4 = 2.", 4500]],
    draw(c, k, p, s) { const x0 = 60, x1 = 520, rows = k === 0 ? 1 : 7;
      for (let j = 0; j < rows; j++) { const y = 70 + j * 46, sweep = k === 0 ? E(p) : k === 1 ? cl(E(p) * 7 - j) : 1; line(c, x0, y, x1, y, "rgba(23,20,15,.18)", 1); const ts = s.rows[j].filter(t => t <= sweep);
        ts.forEach(t => { const xx = L(x0, x1, t); line(c, xx, y - 12, xx, y + 12, ACC, 2.5); }); if (sweep < 1 && sweep > 0) line(c, L(x0, x1, sweep), y - 18, L(x0, x1, sweep), y + 18, TX, 1, 0.5);
        if (sweep >= 1) txt(c, `${s.rows[j].length} arrivals`, x1 + 14, y + 5, { s: 14, c: TX }); }
      txt(c, "one hour →", x0, 40, { s: 12, c: DIM });
      if (k === 2) { const bx = 640, bw = 22, by = 360, n = Math.floor(E(p) * 300), cnt = new Array(13).fill(0); s.many.slice(0, n).forEach(v => { if (v < 13) cnt[v]++; });
        for (let v = 0; v < 13; v++) { rect(c, bx + v * bw, by - cnt[v] * 3.2, bw - 3, cnt[v] * 3.2, ACC); txt(c, String(v), bx + v * bw + bw / 2 - 1.5, by + 18, { s: 11, c: DIM, a: "center" }); }
        const pts = Array.from({ length: 13 }, (_, v) => [bx + v * bw + bw / 2 - 1.5, by - S.poisPmf(v, 4) * 300 * 3.2 * E(seg(p, .6, 1))]); path(c, pts, OR, 2);
        line(c, bx - 4, by, bx + 13 * bw, by, "rgba(23,20,15,.3)", 1); txt(c, "arrivals in an hour", bx + 140, by + 38, { s: 12, c: DIM, a: "center" }); txt(c, `${n} hours counted`, bx, 60, { s: 14, c: DIM }); } } };

  A[4] = { init() { const r = rng(4), f = Array.from({ length: 1000 }, () => r.u() < 0.5 ? 1 : 0); let t = 0; const run = f.map((v, i) => (t += v) / (i + 1)); return { f, run }; },
    steps: [["Flip a fair coin. Heads counts as 1, tails as 0.", 3000], ["Track the running share of heads. Early on it swings wildly.", 4000], ["Keep flipping: by 1,000 flips the average sits close to 0.5. The shaded band, ±2 standard errors, narrows like 1/√n.", 5000]],
    draw(c, k, p, s) { const x0 = 80, x1 = 900, y0 = 90, y1 = 360, X = sc(0, 3, x0, x1), Y = sc(0, 1, y1, y0);
      if (k === 0) { const n = Math.ceil(E(p) * 20); for (let i = 0; i < n; i++) { const h = s.f[i]; dot(c, 110 + i * 38, 200, 15, h ? ACC : "#b9b2a8"); txt(c, h ? "H" : "T", 110 + i * 38, 205, { s: 13, w: 700, a: "center", c: "#ffffff" }); } txt(c, `Heads so far: ${s.f.slice(0, n).reduce((a, b) => a + b, 0)} of ${n}`, 110, 270, { s: 16 }); return; }
      const nmax = k === 1 ? Math.max(2, Math.round(L(2, 50, E(p)))) : Math.round(L(50, 1000, E(p))), band = []; for (let l = 0; l <= Math.log10(nmax); l += 0.02) { const n = 10 ** l, se = 0.5 / Math.sqrt(n); band.push([X(l), Y(Math.min(1, 0.5 + 2 * se)), Y(Math.max(0, 0.5 - 2 * se))]); }
      if (k === 2) { c.globalAlpha = 0.18; c.fillStyle = ACC; c.beginPath(); band.forEach((b, i) => i ? c.lineTo(b[0], b[1]) : c.moveTo(b[0], b[1])); for (let i = band.length - 1; i >= 0; i--) c.lineTo(band[i][0], band[i][2]); c.fill(); c.globalAlpha = 1; }
      line(c, x0, Y(0.5), x1, Y(0.5), OR, 1.5, 1, [6, 5]); txt(c, "0.5", x1 + 6, Y(0.5) + 4, { s: 12, c: OR });
      path(c, s.run.slice(0, nmax).map((v, i) => [X(Math.log10(i + 1)), Y(v)]), TX, 2);
      base(c, x0, x1, y1, [0, 1, 2, 3].map(l => [X(l), 10 ** l]), v => v.toLocaleString(), "number of flips (log scale)"); [0, 0.5, 1].forEach(v => txt(c, String(v), x0 - 10, Y(v) + 4, { s: 12, c: DIM, a: "right" }));
      txt(c, `after ${nmax.toLocaleString()} flips: ${s.run[nmax - 1].toFixed(3)}`, x0, 60, { s: 16, w: 600 }); } };

  A[5] = { init() { const r = rng(55), ex = () => -4 * Math.log(1 - r.u()), samp = Array.from({ length: 30 }, ex), means = Array.from({ length: 400 }, () => { let t = 0; for (let i = 0; i < 30; i++) t += ex(); return t / 30; }); return { samp, means }; },
    steps: [["The population is skewed: most coffee-shop waits are short, a few are long (average 4 minutes).", 3500], ["Pick 30 customers at random and average their waits.", 4000], ["Repeat many times. Each average drops onto a new pile below.", 5000], ["The pile of averages is a bell: centred on 4 minutes, with spread 4/√30 ≈ 0.73. That is the central limit theorem.", 4000]],
    draw(c, k, p, s) { const tx = sc(0, 16, 80, 880), popY = 150;
      for (let i = 0; i < 64; i++) { const v = i * 0.25 + 0.125, h = 4 * 0.25 * Math.exp(-v / 4) / 4 * 420; rect(c, tx(i * 0.25), popY - h, tx(0.25) - tx(0) - 1, h, "#b9b2a8"); } line(c, 80, popY, 880, popY, "rgba(23,20,15,.3)", 1); txt(c, "Population of single waits", 80, 40, { s: 14, c: DIM });
      [0, 4, 8, 12, 16].forEach(v => txt(c, v + " min", tx(v), popY + 16, { s: 11, c: DIM, a: "center" }));
      const my = 230; if (k >= 1) { const n = k === 1 ? Math.ceil(E(seg(p, 0, .7)) * 30) : 30; s.samp.slice(0, n).forEach((v, i) => dot(c, tx(Math.min(v, 16)), L(popY - 20, my, k === 1 ? E(cl(seg(p, 0, .7) * 30 - i)) : 1), 4, ACC));
        const m = S.mean(s.samp); if (k > 1 || p > 0.75) { const al = k > 1 ? 1 : E(seg(p, .75, 1)); line(c, tx(m), my - 16, tx(m), my + 16, OR, 3, al); txt(c, `average ${m.toFixed(2)}`, tx(m) + 8, my - 10, { s: 13, c: OR, al }); } }
      const by = 400, ms = sc(2, 6.5, 80, 880); if (k >= 2) { const n = k === 2 ? Math.floor(E(p) * 400) : 400, cnt = new Array(45).fill(0); s.means.slice(0, n).forEach(v => { const j = Math.floor((v - 2) / 0.1); if (j >= 0 && j < 45) cnt[j]++; });
        cnt.forEach((v, j) => { for (let q = 0; q < v; q++) dot(c, ms(2 + j * 0.1 + 0.05), by - 4 - q * 4.1, 1.9, ACC); }); line(c, 80, by, 880, by, "rgba(23,20,15,.3)", 1); txt(c, "Averages of 30 waits (min)", 80, 290, { s: 14, c: DIM }); [2, 3, 4, 5, 6].forEach(v => txt(c, String(v), ms(v), by + 16, { s: 11, c: DIM, a: "center" }));
        if (k === 3) path(c, Array.from({ length: 120 }, (_, i) => { const v = 2 + i * 4.5 / 119; return [ms(v), by - npdf(v, 4, 0.73) * 400 * 0.1 * 4.1 * E(p)]; }), OR, 2.5); } } };

  A[6] = { steps: [["Two tests on different scales: SAT (mean 1050, SD 210) and ACT (mean 20.8, SD 5.8). Is 1300 better than 28?", 4000], ["Step 1, subtract each test's mean: both now measure points above average.", 4000], ["Step 2, divide by each SD: both curves become the same standard normal. SAT 1300 → z = 1.19; ACT 28 → z = 1.24. The ACT score is (slightly) stronger.", 5000]],
    draw(c, k, p) { const t1 = k === 1 ? E(p) : k === 2 ? 1 : 0, t2 = k === 2 ? E(p) : 0, cx = 480, Z = 110;
      const tests = [{ y: 175, m: 1050, sd: 210, v: 1300, name: "SAT", col: ACC, px: 0.22 }, { y: 370, m: 20.8, sd: 5.8, v: 28, name: "ACT", col: OR, px: 7.2 }];
      tests.forEach((T, i) => { const startCx = i === 0 ? 300 : 650, startW = i === 0 ? 80 : 135, ccx = L(startCx, cx, t1), wpx = L(startW, Z, t2), y = L(T.y, 360, t2), hh = L(110, 120, t2);
        const pts = Array.from({ length: 160 }, (_, j) => { const zz = -3.5 + j * 7 / 159; return [ccx + zz * wpx, y - Math.exp(-zz * zz / 2) * hh]; }); path(c, pts, T.col, 2.5, i === 1 ? 1 : 1);
        const zv = (T.v - T.m) / T.sd, mx = ccx + zv * wpx; line(c, mx, y - hh - 10, mx, y, T.col, 2, 1, [4, 4]);
        const lab = t2 > 0.5 ? `${T.name} ${T.v}: z = ${zv.toFixed(2)}` : t1 > 0.5 ? `${T.name} ${T.v}: +${(T.v - T.m).toFixed(T.name === "SAT" ? 0 : 1)} points` : `${T.name} ${T.v}`; txt(c, lab, mx + 6, y - hh - 14 + (t2 > 0.5 ? i * 22 - 22 : 0), { s: 14, c: T.col, w: 600 });
        if (t2 < 1) { line(c, ccx - 3.5 * wpx, y, ccx + 3.5 * wpx, y, "rgba(23,20,15,.25)", 1, 1 - t2); txt(c, t1 > 0.5 ? "0" : T.name === "SAT" ? "1050" : "20.8", ccx, y + 18, { s: 12, c: DIM, a: "center", al: 1 - t2 }); } });
      if (t2 > 0) { line(c, cx - 3.5 * Z, 360, cx + 3.5 * Z, 360, "rgba(23,20,15,.3)", 1, t2); [-3, -2, -1, 0, 1, 2, 3].forEach(z => txt(c, String(z), cx + z * Z, 378, { s: 12, c: DIM, a: "center", al: t2 })); txt(c, "z = (score − mean) / SD", cx, 405, { s: 13, c: DIM, a: "center", al: t2 }); } } };

  A[7] = { init() { const r = rng(63), n = 400; return { iv: Array.from({ length: 40 }, () => { let h = 0; for (let j = 0; j < n; j++) if (r.u() < 0.5) h++; const ph = h / n, m = 1.96 * Math.sqrt(ph * (1 - ph) / n); return [ph - m, ph, ph + m]; }) }; },
    steps: [["The true support (50%, dashed) is fixed but unknown to the pollsters.", 2500], ["Each poll of 400 voters gives an estimate ± its margin of error: a 95% interval. Gold intervals miss the truth.", 7000], ["About 95% of intervals catch the truth, so about 2 in 40 miss. For any single poll, you cannot tell which kind it is.", 4000]],
    draw(c, k, p, s) { const X = sc(0.39, 0.61, 80, 880), n = k === 0 ? 0 : k === 1 ? Math.ceil(E(p) * 40) : 40; let miss = 0;
      line(c, X(0.5), 40, X(0.5), 370, TX, 1.5, 1, [6, 5]); txt(c, "truth 50%", X(0.5) + 6, 36, { s: 13 });
      for (let i = 0; i < n; i++) { const [lo, m, hi] = s.iv[i], y = 52 + i * 7.9, bad = lo > 0.5 || hi < 0.5; if (bad) miss++; line(c, X(lo), y, X(hi), y, bad ? OR : ACC, 2.2); dot(c, X(m), y, 2.6, bad ? OR : TX); }
      base(c, 80, 880, 385, [0.40, 0.45, 0.5, 0.55, 0.60].map(v => [X(v), v]), v => Math.round(v * 100) + "%");
      if (k >= 1) { txt(c, `${n - miss} of ${n} intervals contain 50%`, 80, 30, { s: 15, w: 600 }); } } };

  A[8] = { init() { const r = rng(93); return { a: Array.from({ length: 30 }, () => r.normal(5.2, 2)), b: Array.from({ length: 30 }, () => r.normal(6.4, 2.4)) }; },
    steps: [["Time on page (minutes) for visitors who saw the old design (A) and the new one (B).", 3000], ["The averages differ by about 1.3 minutes. Is that real, or luck?", 3500], ["The standard error is the size of gap luck alone would produce. If there were no real difference, t would usually land inside the bell.", 4500], ["t = difference ÷ standard error = 2.7. That is out in the tail: the shaded area, the p-value (about 0.01), is small, so luck is an unlikely explanation.", 4500]],
    draw(c, k, p, s) { const Y = sc(0, 13, 380, 50), ma = S.mean(s.a), mb = S.mean(s.b), al0 = k === 0 ? E(p) : 1;
      s.a.forEach((v, i) => dot(c, 120 + ((i * 37) % 13 - 6) * 4, Y(v), 4, "#8a8178", al0)); s.b.forEach((v, i) => dot(c, 260 + ((i * 29) % 13 - 6) * 4, Y(v), 4, ACC, al0)); txt(c, "A (old)", 120, 405, { s: 13, a: "center", c: DIM }); txt(c, "B (new)", 260, 405, { s: 13, a: "center", c: DIM });
      if (k >= 1) { const al = k === 1 ? E(p) : 1; line(c, 85, Y(ma), 155, Y(ma), TX, 3, al); line(c, 225, Y(mb), 295, Y(mb), TX, 3, al); line(c, 320, Y(ma), 320, Y(mb), OR, 2.5, al); txt(c, `difference ${(mb - ma).toFixed(2)} min`, 332, (Y(ma) + Y(mb)) / 2 + 5, { s: 14, c: OR, al }); }
      const se = Math.sqrt(S.variance(s.a) / 30 + S.variance(s.b) / 30), t = (mb - ma) / se, X = sc(-4.5, 4.5, 520, 910), by = 330;
      if (k >= 2) { const al = k === 2 ? E(p) : 1, pts = Array.from({ length: 140 }, (_, i) => { const z = -4.5 + i * 9 / 139; return [X(z), by - npdf(z, 0, 1) * 480 * al]; });
        if (k === 3) { const tt = L(0, t, E(seg(p, 0, .6))); c.globalAlpha = 0.45 * E(seg(p, .5, 1)); c.fillStyle = OR; c.beginPath(); c.moveTo(X(Math.abs(t)), by); pts.filter(q => q[0] >= X(Math.abs(t))).forEach(q => c.lineTo(q[0], q[1])); c.lineTo(X(4.5), by); c.fill(); c.beginPath(); c.moveTo(X(-Math.abs(t)), by); pts.filter(q => q[0] <= X(-Math.abs(t))).reverse().forEach(q => c.lineTo(q[0], q[1])); c.lineTo(X(-4.5), by); c.fill(); c.globalAlpha = 1;
          line(c, X(tt), 90, X(tt), by, OR, 2.5); txt(c, `t = ${tt.toFixed(2)}`, X(tt) + 6, 100, { s: 15, w: 700, c: OR }); }
        path(c, pts, TX, 2); base(c, 520, 910, by, [-4, -2, 0, 2, 4].map(v => [X(v), v]), null, "t if there were no real difference"); txt(c, `standard error ≈ ${se.toFixed(2)} min`, 520, 70, { s: 14, c: DIM, al }); } } };

  A[9] = { init() { const r = rng(9), x = [210, 245, 260, 290, 305, 330, 365, 420, 610], res = Array.from({ length: 300 }, () => { const id = Array.from({ length: 9 }, () => Math.floor(r.u() * 9)); const v = id.map(i => x[i]).sort((a, b) => a - b); return { id, med: v[4] }; }); return { x, res }; },
    steps: [["Our sample: 9 house prices ($ thousands). The median is 305.", 3000], ["Draw 9 times with replacement from these same 9 houses. Some houses appear twice, some not at all.", 5000], ["Take the median of this new sample and drop it on the pile.", 3000], ["Repeat hundreds of times. The spread of these bootstrap medians is the standard error of the median.", 5000]],
    draw(c, k, p, s) { const bx = i => 90 + i * 92, R = s.res[0];
      s.x.forEach((v, i) => { dot(c, bx(i), 80, 26, "#f3efe7"); ring(c, bx(i), 80, 26, "#b9b2a8", 1.5); txt(c, String(v), bx(i), 85, { s: 14, a: "center", w: 600 }); }); txt(c, "original sample", 40, 40, { s: 13, c: DIM });
      if (k >= 1) { txt(c, "bootstrap sample", 40, 150, { s: 13, c: DIM }); const n = k === 1 ? E(p) * 9 : 9; const counts = {}; R.id.forEach(i => counts[i] = (counts[i] || 0) + 1);
        R.id.forEach((src, j) => { const q = cl(n - j); if (q <= 0) return; const x = L(bx(src), bx(j), E(q)), y = L(80, 190, E(q)), dup = counts[src] > 1; dot(c, x, y, 24, dup ? "#fbf0dd" : "#f7e8eb"); ring(c, x, y, 24, dup ? OR : ACC, 1.5); txt(c, String(s.x[src]), x, y + 5, { s: 13, a: "center", w: 600 }); });
        if (k >= 1 && (k > 1 || p > 0.95)) { const left = s.x.map((_, i) => i).filter(i => !R.id.includes(i)); left.forEach(i => line(c, bx(i) - 20, 80, bx(i) + 20, 80, OR, 2, 0.8)); } }
      const X = sc(200, 440, 90, 890), by = 395;
      if (k >= 2) { const al = k === 2 ? E(p) : 1, m = R.med; line(c, X(m), 225, X(m), by, OR, 2, al, [5, 4]); txt(c, `median ${m}`, X(m) + 6, 240, { s: 13, c: OR, al });
        const n = k === 2 ? 1 : Math.max(1, Math.floor(E(p) * 300)), cnt = {}; s.res.slice(0, n).forEach(o => { cnt[o.med] = (cnt[o.med] || 0) + 1; }); Object.keys(cnt).forEach(v => { for (let q = 0; q < cnt[v]; q++) dot(c, X(+v), by - 5 - q * 1.15, 3.2, ACC, 0.9); });
        base(c, 90, 890, by, [200, 250, 300, 350, 400].map(v => [X(v), v]), null); if (k === 3) txt(c, `${n} bootstrap medians · SE ≈ ${Math.round(S.sd(s.res.slice(0, Math.max(2, n)).map(o => o.med)))}`, 890, 262, { s: 14, w: 600, a: "right" }); } } };

  A[10] = { steps: [["We watched 8 free throws: 6 made (✓), 2 missed (✗).", 2500], ["Try every possible success rate p and ask how probable these exact results would be: p⁶(1 − p)². That traces the likelihood curve.", 5000], ["The best guess is the peak, p̂ = 6/8 = 75%: the value that makes the data most probable.", 3000], ["With 80 throws (60 made) the peak is in the same place but far narrower. More data, more precision: SE shrinks like 1/√n.", 4000]],
    draw(c, k, p) { "✓✓✗✓✓✓✗✓".split("").forEach((m, i) => txt(c, m, 90 + i * 30, 60, { s: 24, w: 700, c: m === "✓" ? GR : OR, al: k === 0 ? cl(E(p) * 8 - i) : 1 }));
      const X = sc(0, 1, 90, 880), by = 370, Y = v => by - v * 250, lk = (pp, n, h) => Math.exp(h * Math.log(pp) + (n - h) * Math.log(1 - pp) - (h * Math.log(h / n) + (n - h) * Math.log(1 - h / n)));
      if (k >= 1) { const upto = k === 1 ? E(p) : 1, pts = []; for (let i = 1; i < 200 * upto; i++) { const pp = i / 200; pts.push([X(pp), Y(lk(pp, 8, 6))]); } path(c, pts, ACC, 2.5); if (k === 1 && pts.length) { const q = pts[pts.length - 1]; line(c, q[0], by, q[0], q[1], TX, 1, 0.6); dot(c, q[0], q[1], 5, TX); txt(c, `p = ${(upto * 100).toFixed(0)}%`, q[0] + 8, q[1] - 8, { s: 13 }); } }
      if (k >= 2) { const al = k === 2 ? E(p) : 1; line(c, X(0.75), Y(1) - 10, X(0.75), by, OR, 2, al, [5, 4]); txt(c, "p̂ = 75%", X(0.75) + 8, Y(1) - 14, { s: 15, w: 700, c: OR, al }); }
      if (k === 3) { const al = E(p), pts = []; for (let i = 1; i < 200; i++) { const pp = i / 200; pts.push([X(pp), Y(lk(pp, 80, 60) * al)]); } path(c, pts, GR, 2.5); txt(c, "80 throws", X(0.62), Y(0.7), { s: 14, c: GR, a: "right", al }); txt(c, "8 throws", X(0.45), Y(0.35), { s: 14, c: ACC, a: "right" }); }
      base(c, 90, 880, by, [0, 0.25, 0.5, 0.75, 1].map(v => [X(v), v]), v => Math.round(v * 100) + "%", "possible success rate p"); } };

  A[11] = { init() { const seq = [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1]; return { seq }; },
    steps: [["Before any reviews: a gentle prior belief about the share of happy diners, Beta(2, 2), centred on 50%.", 3500], ["Reviews arrive one by one. Each 👍 adds 1 to the first number, each 👎 to the second, and the curve shifts and sharpens.", 8000], ["After 20 reviews (16 positive): Beta(18, 6). The shaded 95% credible interval says the true share is most likely between about 56% and 89%.", 4500]],
    draw(c, k, p, s) { const X = sc(0, 1, 90, 880), by = 370, n = k === 0 ? 0 : k === 1 ? Math.floor(E(p) * 20.99) : 20, h = s.seq.slice(0, n).reduce((a, b) => a + b, 0), a = 2 + h, b = 2 + n - h;
      s.seq.slice(0, n).forEach((v, i) => txt(c, v ? "👍" : "👎", 90 + i * 40, 50, { s: 22 }));
      const pts = Array.from({ length: 199 }, (_, i) => { const x = (i + 1) / 200; return [X(x), by - S.betaPdf(x, a, b) * 52]; });
      if (k === 2) { const lo = S.betaInv(0.025, a, b), hi = S.betaInv(0.975, a, b), al = E(p); c.globalAlpha = 0.25 * al; c.fillStyle = OR; c.beginPath(); c.moveTo(X(lo), by); pts.filter(q => q[0] >= X(lo) && q[0] <= X(hi)).forEach(q => c.lineTo(q[0], q[1])); c.lineTo(X(hi), by); c.fill(); c.globalAlpha = 1; txt(c, `${Math.round(lo * 100)}% – ${Math.round(hi * 100)}%`, X((lo + hi) / 2), by - 20, { s: 15, w: 700, a: "center", al }); }
      path(c, Array.from({ length: 199 }, (_, i) => { const x = (i + 1) / 200; return [X(x), by - S.betaPdf(x, 2, 2) * 52]; }), DIM, 1.5, 1, [5, 4]); path(c, pts, k === 2 ? OR : ACC, 2.5);
      txt(c, `Beta(${a}, ${b}) · ${h} of ${n} positive`, 90, 95, { s: 15, w: 600 }); base(c, 90, 880, by, [0, 0.25, 0.5, 0.75, 1].map(v => [X(v), v]), v => Math.round(v * 100) + "%", "share of happy diners"); } };

  A[12] = { init() { const P = D().penguins, idx = P.mass.map((_, i) => i).filter(i => i % 8 === 3), x = idx.map(i => P.flipper[i]), y = idx.map(i => P.mass[i]), mx = S.mean(x), my = S.mean(y), b = S.sum(x.map((v, i) => (v - mx) * (y[i] - my))) / S.sum(x.map(v => (v - mx) ** 2)); return { x, y, mx, my, b }; },
    steps: [["Real data: flipper length and body mass for a sample of Palmer penguins.", 2500], ["Any line leaves gaps between the points and the line: the residuals.", 3500], ["Square each residual. Least squares turns the line until the total area of the squares is as small as possible.", 6000], ["The least-squares line: about 50 g more body mass per extra millimetre of flipper.", 3000]],
    draw(c, k, p, s) { const X = sc(170, 235, 80, 620), Y = sc(2500, 6500, 390, 40), slope = k <= 1 ? -5 : k === 2 ? L(-5, s.b, E(p)) : s.b, f = v => s.my + slope * (v - s.mx);
      if (k >= 1) { const al = k === 1 ? E(p) : 1; let tot = 0; s.x.forEach((v, i) => { const r = s.y[i] - f(v), py = Y(s.y[i]), fy = Y(f(v)), side = Math.abs(py - fy); tot += r * r; if (k >= 2) { c.globalAlpha = 0.13; c.fillStyle = OR; c.fillRect(X(v), Math.min(py, fy), side * 0.55, side); c.globalAlpha = 1; } line(c, X(v), py, X(v), fy, OR, 1.3, al); });
        path(c, [[X(170), Y(f(170))], [X(235), Y(f(235))]], TX, 2.5, al);
        if (k >= 2) { const best = S.sum(s.x.map((v, i) => (s.y[i] - (s.my + s.b * (v - s.mx))) ** 2)), worst = S.sum(s.x.map((v, i) => (s.y[i] - (s.my - 5 * (v - s.mx))) ** 2)); txt(c, "Total squared error", 680, 80, { s: 14, c: DIM }); rect(c, 680, 100, 220, 16, "rgba(23,20,15,.08)"); rect(c, 680, 100, 220 * tot / worst, 16, OR); line(c, 680 + 220 * best / worst, 92, 680 + 220 * best / worst, 124, TX, 1.5); txt(c, "minimum", 680 + 220 * best / worst, 140, { s: 12, c: DIM, a: "center" }); txt(c, `slope ${slope.toFixed(1)} g per mm`, 680, 190, { s: 18, w: 700 }); } }
      s.x.forEach((v, i) => dot(c, X(v), Y(s.y[i]), 4, ACC, k === 0 ? cl(E(p) * 1.5 - i / s.x.length * 0.5) : 1));
      base(c, 80, 620, 390, [180, 200, 220].map(v => [X(v), v]), null, "flipper length (mm)"); [3000, 4500, 6000].forEach(v => txt(c, String(v), 72, Y(v) + 4, { s: 11, c: DIM, a: "right" })); } };

  A[13] = { init() { const r = rng(13), x = [], y = []; for (let v = 20; v <= 130; v += 5) { x.push(v); y.push(0.19 * v + 0.0055 * v * v + r.normal(0, 4)); } const f = S.ols(x.map(v => [1, v]), y); return { x, y, b: f.beta }; },
    steps: [["Stopping distance against speed for test runs.", 2500], ["A straight line seems to fit: R² is about 0.96.", 3000], ["Now lay every residual flat: move each point to its distance above or below the line.", 4500], ["The residuals form a U: the line under-predicts at low and high speeds. A speed² term is missing: braking distance grows with the square of speed.", 4500]],
    draw(c, k, p, s) { const X = sc(15, 135, 80, 880), Y = sc(0, 110, 230, 40), R = sc(-14, 14, 400, 290), pr = v => s.b[0] + s.b[1] * v, t = k === 2 ? E(p) : k > 2 ? 1 : 0;
      line(c, 80, 230, 880, 230, "rgba(23,20,15,.25)", 1); txt(c, "distance (m)", 80, 30, { s: 12, c: DIM });
      if (k >= 1) path(c, [[X(15), Y(pr(15))], [X(135), Y(pr(135))]], TX, 2, k === 1 ? E(p) : 1);
      if (t > 0) { line(c, 80, R(0), 880, R(0), DIM, 1.2, t, [5, 4]); txt(c, "residual (m)", 80, 280, { s: 12, c: DIM, al: t }); }
      s.x.forEach((v, i) => { const y0 = Y(s.y[i]), y1 = R(s.y[i] - pr(v)); dot(c, X(v), L(y0, y1, t), 4.5, t > 0 ? (s.y[i] - pr(v) > 0 ? OR : ACC) : ACC, k === 0 ? cl(E(p) * 2 - i / 23) : 1); if (t > 0 && t < 1) line(c, X(v), y0, X(v), L(y0, y1, t), DIM, 1, 0.3); });
      if (k === 3) { const xs = Array.from({ length: 60 }, (_, i) => 20 + i * 110 / 59), q = S.ols(s.x.map(v => [1, v, v * v]), s.x.map((v, i) => s.y[i] - pr(v))).beta; path(c, xs.map(v => [X(v), R(q[0] + q[1] * v + q[2] * v * v)]), GR, 2.5, E(p)); txt(c, "U-shape: missing speed² term", X(75), R(12), { s: 15, w: 700, c: GR, a: "center", al: E(p) }); }
      base(c, 80, 880, 400, [20, 50, 80, 110].map(v => [X(v), v]), null, "speed (km/h)"); } };

  A[14] = { init() { const r = rng(314), xs = Array.from({ length: 12 }, (_, i) => i + 1), tr = m => 19 - 13 * Math.cos(2 * Math.PI * (m - 1) / 12), y1 = xs.map(m => tr(m) + r.normal(0, 1.8)), y2 = xs.map(m => tr(m) + r.normal(0, 1.8)), z = m => (m - 6.5) / 5.5;
      const fits = Array.from({ length: 11 }, (_, d) => { if (!d) return null; const b = S.ols(xs.map(m => Array.from({ length: d + 1 }, (_, q) => z(m) ** q)), y1, 1e-9).beta; const g = m => b.reduce((a, c, q) => a + c * z(m) ** q, 0); const e = ys => Math.sqrt(S.mean(xs.map((m, i) => (ys[i] - g(m)) ** 2))); return { g, tr: e(y1), te: e(y2) }; }); return { xs, y1, y2, fits }; },
    steps: [["Fit last year's monthly highs (red) with a straight line, degree 1: it misses the summer peak. Too simple: underfitting.", 4000], ["Raise the degree to 4: the curve follows the seasons and also predicts this year (gold) well.", 4500], ["Push to degree 10: the curve threads last year's points, noise included, and does worse on this year. Too flexible: overfitting.", 5000]],
    draw(c, k, p, s) { const d = k === 0 ? 1 : k === 1 ? L(1, 4, E(p)) : L(4, 10, E(p)), d0 = Math.floor(d), d1 = Math.min(10, d0 + 1), w = d - d0, g = m => s.fits[d0].g(m) * (1 - w) + s.fits[d1].g(m) * w, X = sc(0.5, 12.5, 80, 600), Y = sc(-2, 38, 380, 40);
      s.xs.forEach((m, i) => { dot(c, X(m), Y(s.y1[i]), 5, ACC); dot(c, X(m) + 6, Y(s.y2[i]), 5, OR, 0.85); });
      path(c, Array.from({ length: 120 }, (_, i) => { const m = 0.6 + i * 11.8 / 119; return [X(m), Y(Math.max(-2, Math.min(38, g(m))))]; }), TX, 2.5);
      base(c, 80, 600, 380, s.xs.map(m => [X(m), "JFMAMJJASOND"[m - 1]]), null); txt(c, `degree ${d.toFixed(0)}`, 80, 30, { s: 18, w: 700 });
      const e = (key) => s.fits[d0][key] * (1 - w) + s.fits[d1][key] * w, bx = 680; txt(c, "Error (°C)", bx, 80, { s: 14, c: DIM });
      [["training (last year)", e("tr"), ACC], ["test (this year)", e("te"), OR]].forEach((q, i) => { const y = 110 + i * 70; txt(c, q[0], bx, y, { s: 13, c: DIM }); rect(c, bx, y + 10, 220, 16, "rgba(23,20,15,.08)"); rect(c, bx, y + 10, Math.min(220, q[1] / 9 * 220), 16, q[2]); txt(c, q[1].toFixed(2), bx + 228, y + 24, { s: 13 }); }); } };

  A[15] = { init() { const r = rng(28), n = 150, X = Array.from({ length: n }, () => Array.from({ length: 8 }, () => r.normal())), y = X.map(x => 3 * x[0] - 1.2 * x[1] - 0.8 * x[2] + r.normal(0, 3)), rss = cols => S.ols(X.map(x => [1, ...cols.map(c => x[c])]), y).rss;
      const R = [rss([])]; let cur = []; for (let k = 0; k < 8; k++) { let best = 0, br = Infinity; for (let c = 0; c < 8; c++) if (!cur.includes(c)) { const v = rss([...cur, c]); if (v < br) { br = v; best = c; } } cur = [...cur, best]; R.push(br); }
      const fit = R.map(v => n * Math.log(v / n)), m = Math.min(...fit); return { fit: fit.map(v => v - m), n }; },
    steps: [["Add predictors one at a time. The fit term (red, lower is better) always drops, quickly at first, then barely.", 4500], ["Each predictor also costs a penalty (gold): 2 per parameter for AIC (BIC charges ln n, more).", 4000], ["Fit + penalty is smallest at 3 predictors: the three real drivers. Adding noise variables buys almost no fit for their cost.", 4000]],
    draw(c, k, p, s) { const bw = 70, x0 = 110, by = 370, sc2 = 5.2, cap = 52; const tot = s.fit.map((f, i) => f + 2 * i), best = tot.indexOf(Math.min(...tot));
      for (let i = 0; i <= 8; i++) { const x = x0 + i * (bw + 16), show = k === 0 ? cl(E(p) * 9 - i) : 1, fh = Math.min(cap, s.fit[i]) * sc2 * show; rect(c, x, by - fh, bw, fh, ACC);
        if (s.fit[i] > cap && show > 0.5) txt(c, "↑ " + s.fit[i].toFixed(0), x + bw / 2, by - fh - 8, { s: 12, a: "center", c: ACC });
        if (k >= 1) { const ph = 2 * i * sc2 * (k === 1 ? E(p) : 1); rect(c, x, by - fh - ph, bw, ph, OR); }
        if (k === 2 && i === best) { ring(c, x + bw / 2, by - Math.min(cap, s.fit[i]) * sc2 - 2 * i * sc2 - 24, 10, GR, 2.5, E(p)); txt(c, "lowest total", x + bw / 2, by - Math.min(cap, s.fit[i]) * sc2 - 2 * i * sc2 - 44, { s: 14, w: 700, c: GR, a: "center", al: E(p) }); }
        txt(c, String(i), x + bw / 2, by + 20, { s: 13, a: "center", c: DIM }); }
      line(c, x0 - 10, by, x0 + 9 * (bw + 16), by, "rgba(23,20,15,.3)", 1); txt(c, "number of predictors in the model", x0 + 4.5 * (bw + 16), by + 42, { s: 12, c: DIM, a: "center" });
      txt(c, "■ fit: n·ln(RSS/n)", 110, 40, { s: 14, c: ACC }); if (k >= 1) txt(c, "■ penalty: 2k", 300, 40, { s: 14, c: OR }); } };

  A[16] = { init() { const bs = [2.2, 0.9], Q = (x, y) => { const dx = x - bs[0], dy = y - bs[1]; return dx * dx - 0.6 * dx * dy + dy * dy; }, t = 1.3, best = shape => { let m = Infinity, at = null; for (let i = 0; i < 4000; i++) { const th = i / 4000 * 6.2832, q = shape(th); const v = Q(q[0], q[1]); if (v < m) { m = v; at = q; } } return { m, at }; };
      return { bs, Q, t, ridge: best(th => [t * Math.cos(th), t * Math.sin(th)]), lasso: best(th => { const c = Math.cos(th), s = Math.sin(th), r = t / (Math.abs(c) + Math.abs(s)); return [r * c, r * s]; }) }; },
    steps: [["Two coefficients, β₁ and β₂. Ordinary least squares would put them at the dot.", 3000], ["Curves of equal squared error are ellipses around the dot; the further out, the worse the fit.", 3500], ["Ridge keeps the coefficients inside a circle. The ellipses grow until they first touch it: both coefficients stay non-zero, just smaller.", 5000], ["Lasso uses a diamond instead. The first touch is often a corner, where β₂ is exactly 0: the lasso drops that predictor.", 5000]],
    draw(c, k, p, s) { const half = (cx, label, shape, sol, act, pp) => { const U = 70, X = v => cx + v * U, Y = v => 220 - v * U; line(c, X(-1.6), Y(0), X(3), Y(0), "rgba(23,20,15,.25)", 1); line(c, X(0), Y(-1.6), X(0), Y(2.3), "rgba(23,20,15,.25)", 1); txt(c, "β₁", X(3) + 6, Y(0) + 4, { s: 13, c: DIM }); txt(c, "β₂", X(0) + 6, Y(2.3), { s: 13, c: DIM });
        if (shape) { c.globalAlpha = 0.18; c.fillStyle = ACC; c.beginPath(); for (let i = 0; i <= 200; i++) { const q = shape(i / 200 * 6.2832); i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])); } c.fill(); c.globalAlpha = 1; path(c, Array.from({ length: 201 }, (_, i) => { const q = shape(i / 200 * 6.2832); return [X(q[0]), Y(q[1])]; }), ACC, 2); }
        const lev = act ? L(0.05, sol.m, E(pp)) : k >= 1 ? 1.6 : 0; if (lev > 0) [0.35, 0.7, 1].forEach(f => { const lv = lev * f; if (lv <= 0) return; const pts = []; for (let i = 0; i <= 120; i++) { const th = i / 120 * 6.2832, dx = Math.cos(th), dy = Math.sin(th), qq = dx * dx - 0.6 * dx * dy + dy * dy, r = Math.sqrt(lv / qq); pts.push([X(s.bs[0] + r * dx), Y(s.bs[1] + r * dy)]); } path(c, pts, OR, f === 1 ? 2 : 1, f === 1 ? 1 : 0.5); });
        dot(c, X(s.bs[0]), Y(s.bs[1]), 5, TX); if (act && pp > 0.9) { dot(c, X(sol.at[0]), Y(sol.at[1]), 7, GR); txt(c, `β₂ = ${Math.abs(sol.at[1]) < 0.02 ? "0" : sol.at[1].toFixed(2)}`, X(sol.at[0]) + 10, Y(sol.at[1]) - 10, { s: 14, w: 700, c: GR }); }
        txt(c, label, cx, 40, { s: 16, w: 700 }); };
      half(140, "Ridge (circle)", k >= 2 ? th => [s.t * Math.cos(th), s.t * Math.sin(th)] : null, s.ridge, k === 2 || k === 3, k === 2 ? p : 1);
      half(600, "Lasso (diamond)", k >= 3 ? th => { const cc = Math.cos(th), ss = Math.sin(th), r = s.t / (Math.abs(cc) + Math.abs(ss)); return [r * cc, r * ss]; } : null, s.lasso, k === 3, p); } };

  A[17] = { init() { const r = rng(22), n = 45, pl = Array.from({ length: 12 }, () => { const t = Math.min(0.36, Math.max(0.18, r.normal(0.265, 0.025))); let h = 0; for (let j = 0; j < n; j++) if (r.u() < t) h++; return { t, raw: h / n, h }; }), m = S.mean(pl.map(q => q.raw)); pl.forEach(q => q.sh = (q.h + 150 * m) / (n + 150)); return { pl, m }; },
    steps: [["Twelve batters after 45 at-bats. Their raw averages are spread out, partly by luck.", 3000], ["Shrink: pull each average part of the way toward the league average. The smaller the sample, the stronger the pull.", 4500], ["Black marks show each player's true ability. The shrunk estimates (gold) sit much closer to the truth than the raw ones did.", 4500]],
    draw(c, k, p, s) { const X = sc(0.1, 0.48, 120, 880), t = k === 0 ? 0 : k === 1 ? E(p) : 1, fmt = v => "." + Math.round(v * 1000).toString().padStart(3, "0");
      line(c, X(s.m), 40, X(s.m), 380, DIM, 1.2, 1, [5, 4]); txt(c, "league average", X(s.m) + 6, 36, { s: 12, c: DIM });
      s.pl.forEach((q, i) => { const y = 60 + i * 26.5, x = L(q.raw, q.sh, t); txt(c, "Player " + (i + 1), 40, y + 4, { s: 12, c: DIM }); if (t > 0) line(c, X(q.raw), y, X(x), y, "rgba(23,20,15,.18)", 1.5); dot(c, X(q.raw), y, 4, ACC, t > 0 ? 0.4 : 1); dot(c, X(x), y, 5.5, t > 0 ? OR : ACC);
        if (k === 2) { dot(c, X(q.t), y, 3.5, TX, E(p)); } });
      base(c, 120, 880, 395, [0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45].map(v => [X(v), v]), fmt);
      if (k === 2) { const er = key => Math.sqrt(S.mean(s.pl.map(q => (q[key] - q.t) ** 2))); txt(c, `typical error: raw ${fmt(er("raw"))} → shrunk ${fmt(er("sh"))}`, 120, 24, { s: 15, w: 700, al: E(p) }); } } };

  A[18] = { init() { const r = rng(18), h = Array.from({ length: 80 }, () => Math.round(r.u() * 100) / 10), y = h.map(v => r.u() < 1 / (1 + Math.exp(-(-4 + 0.9 * v))) ? 1 : 0), lin = S.ols(h.map(v => [1, v]), y).beta, m = ML.logistic(h.map(v => [v]), y); return { h, y, lin, w: m.w }; },
    steps: [["Each dot is a student: hours studied, and whether they passed (top) or failed (bottom).", 3000], ["A straight line through these points predicts 'probabilities' below 0 and above 1, which is impossible.", 3500], ["Logistic regression squashes the straight-line score through the S-shaped sigmoid, so predictions stay between 0 and 1.", 4500], ["Pick a threshold, say 50%: predict 'pass' to the right of where the curve crosses it. Green: predicted correctly; gold: mistakes.", 4500]],
    draw(c, k, p, s) { const X = sc(-1, 11, 80, 880), Y = sc(-0.35, 1.35, 390, 30), lf = v => s.lin[0] + s.lin[1] * v, sg = v => 1 / (1 + Math.exp(-(s.w[0] + s.w[1] * v))), t = k === 2 ? E(p) : k > 2 ? 1 : 0, cut = -s.w[0] / s.w[1];
      [0, 1].forEach(v => { line(c, 80, Y(v), 880, Y(v), GRID, 1); txt(c, String(v), 70, Y(v) + 4, { s: 12, c: DIM, a: "right" }); });
      s.h.forEach((v, i) => { const pass = s.y[i], ok = (v >= cut) === !!pass, col = k === 3 ? (ok ? GR : OR) : ACC; dot(c, X(v), Y(pass) + ((i * 7) % 9 - 4) * 2, 4.2, col, k === 0 ? cl(E(p) * 2 - i / 80) : k === 3 ? L(1, 1, 1) : 0.9); });
      if (k >= 1) { const al = k === 1 ? E(p) : 1, pts = Array.from({ length: 100 }, (_, i) => { const v = -1 + i * 12 / 99; return [X(v), Y(L(lf(v), sg(v), t))]; }); path(c, pts, TX, 2.5, al); if (k === 1) { txt(c, "below 0?", X(0), Y(lf(0)) + 20, { s: 13, c: OR, al }); txt(c, "above 1?", X(10.2), Y(lf(10.5)) - 10, { s: 13, c: OR, al, a: "right" }); } }
      if (k === 3) { const al = E(p); line(c, 80, Y(0.5), 880, Y(0.5), "#6a3577", 1.5, al, [5, 4]); line(c, X(cut), Y(-0.3), X(cut), Y(1.3), "#6a3577", 1.5, al, [5, 4]); txt(c, `threshold 50% → ${cut.toFixed(1)} hours`, X(cut) + 8, Y(1.28), { s: 14, w: 700, al }); }
      base(c, 80, 880, 390, [0, 2, 4, 6, 8, 10].map(v => [X(v), v]), null, "hours studied"); } };


  A[19] = { init() { const r = rng(1919), sg = z => 1 / (1 + Math.exp(-z)); return { pts: Array.from({ length: 80 }, (_, i) => { const y = i < 26 ? 1 : 0; return { y, p: sg(r.normal(y ? 1.1 : -1.3, 1.15)), j: ((i * 37) % 13 - 6) / 6 }; }) }; },
    steps: [["Each patient gets a predicted probability π̂. Top row: really sick. Bottom row: healthy.", 3000], ["Choose a threshold c = 0.5 and flag everyone at or to the right of it. Each patient lands in one box of the confusion matrix.", 4500], ["Lower the threshold to 0.25: more sick patients are caught (sensitivity up), but more healthy ones are flagged too (false alarms up).", 5000], ["For counts, Poisson regression models log μ as a straight line: the expected count grows by the same factor e^β₁ at every step.", 4500], ["One family: linear, logistic and Poisson regression share the linear predictor η and differ only in the link that turns η into a mean.", 4500]],
    draw(c, k, p, s) {
      if (k <= 2) { const X = sc(0, 1, 90, 640), y1 = 140, y0 = 300, thr = k < 1 ? null : k === 1 ? 0.5 : L(0.5, 0.25, E(p)); let tp = 0, fp = 0, fn = 0, tn = 0;
        txt(c, "Sick", 30, y1 + 5, { s: 14, w: 700 }); txt(c, "Healthy", 30, y0 + 5, { s: 14, w: 700 });
        s.pts.forEach((q, i) => { const fl = thr != null && q.p >= thr, ok = fl === !!q.y; if (thr != null) { if (fl && q.y) tp++; else if (fl) fp++; else if (q.y) fn++; else tn++; } dot(c, X(q.p), (q.y ? y1 : y0) + q.j * 16, 6, thr == null ? "#8a8178" : ok ? GR : OR, k === 0 ? cl(E(p) * 2 - i / 80) : 1); });
        base(c, 90, 640, 370, [0, 0.25, 0.5, 0.75, 1].map(v => [X(v), v]), null, "predicted probability π̂");
        if (thr != null) { line(c, X(thr), 70, X(thr), 350, TX, 2.5); txt(c, `c = ${thr.toFixed(2)}`, X(thr) + 8, 80, { s: 15, w: 700 });
          const bx = 700, by = 110, cw = 110, ch = 78; [["TP", tp, GR], ["FP", fp, OR], ["FN", fn, OR], ["TN", tn, GR]].forEach((q, i) => { const x = bx + (i % 2) * cw, y = by + Math.floor(i / 2) * ch; rect(c, x, y, cw - 6, ch - 6, i === 0 || i === 3 ? "#e5f1ea" : "#fbf0dd"); txt(c, q[0], x + 10, y + 22, { s: 13, w: 700, c: q[2] }); big(c, String(q[1]), x + 10, y + 60, TX, 1, 30); });
          txt(c, "really sick   healthy", bx + 8, by - 10, { s: 12, c: DIM }); txt(c, `sensitivity ${Math.round(100 * tp / 26)}%`, bx, by + 2 * ch + 28, { s: 15, w: 700, c: GR }); txt(c, `false alarms ${fp}`, bx, by + 2 * ch + 52, { s: 15, w: 700, c: OR }); } return; }
      if (k === 3) { const X = sc(-0.5, 5.5, 110, 860), Y = sc(0, 7, 370, 60), mu = x => 2 * 1.2 ** x;
        for (let x = 0; x <= 5; x++) { const al = E(cl(p * 6 - x)), h = mu(x); rect(c, X(x) - 24, Y(h * al), 48, Y(0) - Y(h * al), "#f7e8eb"); line(c, X(x) - 24, Y(h * al), X(x) + 24, Y(h * al), ACC, 3); if (al > 0.9) { txt(c, h.toFixed(2), X(x), Y(h) - 10, { s: 14, w: 700, a: "center" }); if (x) txt(c, "×1.2", (X(x) + X(x - 1)) / 2, Y((h + mu(x - 1)) / 2) - 26, { s: 13, c: OR, w: 700, a: "center" }); } }
        base(c, 110, 860, 370, [0, 1, 2, 3, 4, 5].map(v => [X(v), v]), null, "chronic conditions x"); txt(c, "expected doctor visits μ(x) = 2 · 1.2ˣ", 110, 40, { s: 16, w: 700 }); return; }
      const panels = [["Linear: μ = η", z => z / 8 + 0.5, "identity link", ACC], ["Logistic: μ = σ(η)", z => 1 / (1 + Math.exp(-z)), "logit link", GR], ["Poisson: μ = e^η", z => Math.min(1.05, Math.exp(z) / 20), "log link", OR]];
      panels.forEach((q, i) => { const x0 = 40 + i * 310, x1 = x0 + 270, Xp = sc(-4, 4, x0, x1), Yp = sc(0, 1, 340, 110), up = cl(E(p) * 1.6 - i * 0.25); line(c, x0, 340, x1, 340, "rgba(23,20,15,.3)", 1); line(c, Xp(0), 100, Xp(0), 345, "rgba(23,20,15,.15)", 1);
        path(c, Array.from({ length: Math.max(2, Math.round(120 * up)) }, (_, j) => { const z = -4 + j * 8 / 119; return [Xp(z), Yp(Math.max(-0.05, q[1](z)))]; }), q[3], 3); txt(c, q[0], x0, 80, { s: 16, w: 700, c: q[3] }); txt(c, q[2], x0, 372, { s: 13, c: DIM }); txt(c, "η →", x1 - 30, 360, { s: 12, c: DIM }); });
      txt(c, "same linear predictor η = β₀ + xᵀβ, three different links", 480, 410, { s: 15, w: 700, a: "center" }); } };

  A[20] = { steps: [["XNOR: the output is 1 (green) when the two inputs agree and 0 (red) when they differ.", 3000], ["No single straight line separates the classes: wherever the line goes, at least one corner ends up on the wrong side.", 5000], ["Hidden neuron 1 fires only for (1, 1), like AND; hidden neuron 2 fires only for (0, 0), like NOR. Each is still one straight line.", 4500], ["Move every input to its hidden outputs (a₁, a₂). (0, 1) and (1, 0) land on the same spot, and now one line, a₁ + a₂ = 0.5, separates the classes.", 5500], ["Why the activation must be nonlinear: without it, two layers multiply out to one, B₂(B₁x) = (B₂B₁)x, and the boundary is a single straight line again.", 5000]],
    draw(c, k, p) { const P = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [1, 1, 1]], X = sc(-0.3, 1.3, 70, 400), Y = sc(-0.3, 1.3, 370, 50), F = [[0, 1], [0, 0], [0, 0], [1, 0]], X2 = sc(-0.3, 1.3, 560, 890);
      if (k === 4) { const t = E(p), box = (x, y, w, lab, col, al = 1) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 2.5; c.strokeRect(x, y, w, 70); c.globalAlpha = 1; txt(c, lab, x + w / 2, y + 44, { s: 20, w: 700, a: "center", c: col, al }); };
        box(80, 110, 120, "x", TX); box(L(290, 330, t), 110, 150, "B₁, β₀⁽¹⁾", ACC, 1 - t * 0.6); box(L(520, 480, t), 110, 150, "B₂, β₀⁽²⁾", ACC, 1 - t * 0.6); line(c, 200, 145, L(290, 330, t), 145, DIM, 2); line(c, L(440, 480, t), 145, L(520, 480, t), 145, DIM, 2);
        if (t > 0.5) { box(360, 230, 240, "B̃ = B₂B₁", OR, E(seg(p, .5, 1))); txt(c, "a single affine map: β̃₀ + B̃x", 480, 340, { s: 18, w: 700, a: "center", c: OR, al: E(seg(p, .5, 1)) }); }
        txt(c, "with σ(z) = z (no activation)", 480, 70, { s: 16, w: 700, a: "center" }); return; }
      const mt = k === 3 ? E(seg(p, 0, .7)) : 0;
      [0, 1].forEach(v => { txt(c, String(v), X(v), 395, { s: 13, c: DIM, a: "center" }); txt(c, String(v), 52, Y(v) + 5, { s: 13, c: DIM, a: "center" }); }); txt(c, "x₁", 400, 398, { s: 13, c: DIM }); txt(c, "x₂", 60, 46, { s: 13, c: DIM }); txt(c, "input space (x₁, x₂)", 70, 26, { s: 14, w: 700 });
      if (k === 1) { const th = L(-0.6, 2.6, E(p)), cx = 0.5 + 0.25 * Math.sin(p * 9), cy = 0.5 + 0.2 * Math.cos(p * 7), dx = Math.cos(th), dy = Math.sin(th); line(c, X(cx - dx * 2), Y(cy - dy * 2), X(cx + dx * 2), Y(cy + dy * 2), DIM, 2.5); let wrong = Infinity; [1, -1].forEach(sgn => { const e = P.filter(q => ((q[0] - cx) * (-dy) + (q[1] - cy) * dx) * sgn >= 0 ? q[2] !== 1 : q[2] !== 0).length; wrong = Math.min(wrong, e); }); txt(c, `misclassified corners: ${wrong}`, 70, 440 - 20, { s: 15, w: 700, c: OR }); }
      if (k === 2) { const al = E(p); line(c, X(0.2), Y(1.3), X(1.3), Y(0.2), ACC, 2.5, al, [6, 4]); txt(c, "neuron 1 (AND): x₁ + x₂ = 1.5", X(1.25), Y(0.15) + 4, { s: 13, w: 700, c: ACC, a: "right", al }); line(c, X(-0.3), Y(0.8), X(0.8), Y(-0.3), OR, 2.5, al, [6, 4]); txt(c, "neuron 2 (NOR): x₁ + x₂ = 0.5", X(-0.25), Y(0.92), { s: 13, w: 700, c: OR, al }); }
      if (k === 3) { line(c, 480, 50, 480, 380, "rgba(23,20,15,.12)", 1); txt(c, "hidden space (a₁, a₂)", 560, 26, { s: 14, w: 700, al: mt }); [0, 1].forEach(v => { txt(c, String(v), X2(v), 395, { s: 13, c: DIM, a: "center", al: mt }); txt(c, String(v), 542, Y(v) + 5, { s: 13, c: DIM, a: "center", al: mt }); }); txt(c, "a₁ (AND)", 880, 398, { s: 13, c: DIM, a: "right", al: mt }); txt(c, "a₂ (NOR)", 560, 46, { s: 13, c: DIM, al: mt });
        const al = E(seg(p, .7, 1)); line(c, X2(-0.2), Y(0.7), X2(0.7), Y(-0.2), TX, 3, al); txt(c, "a₁ + a₂ = 0.5", X2(0.55), Y(-0.05) - 6, { s: 14, w: 700, al }); }
      P.forEach((q, i) => { const tx = mt > 0 ? L(X(q[0]), X2(F[i][0]) + (i === 2 ? 14 : i === 1 ? -14 : 0) * mt, mt) : X(q[0]), ty = mt > 0 ? L(Y(q[1]), Y(F[i][1]), mt) : Y(q[1]); dot(c, tx, ty, 13, q[2] ? GR : ACC, k === 0 ? cl(E(p) * 4 - i) : 1); txt(c, `(${q[0]},${q[1]})`, tx, ty - 20, { s: 12, w: 700, a: "center", c: DIM, al: k === 0 ? cl(E(p) * 4 - i) : 1 }); }); } };

  const D = () => window.DATA;

  /* ---------- player ---------- */
  function mount(box, n) {
    const a = A[n]; if (!a) { box.remove(); return; } const st = a.init ? a.init() : {}, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, N = a.steps.length;
    box.innerHTML = `<canvas width="${W}" height="${H}" aria-label="Animated explanation"></canvas><div class="acap"><span class="astep"></span><p aria-live="polite"></p></div>
      <div class="actl"><button type="button" data-a="prev" aria-label="Previous step">‹</button><button type="button" data-a="play" class="aplay">Pause</button><button type="button" data-a="next" aria-label="Next step">›</button><button type="button" data-a="replay">Replay</button><div class="adots">${a.steps.map((_, i) => `<button type="button" data-k="${i}" aria-label="Step ${i + 1}"></button>`).join("")}</div><div class="abar"><i></i></div></div>`;
    const cv = box.querySelector("canvas"), c = cv.getContext("2d"), cap = box.querySelector(".acap p"), stp = box.querySelector(".astep"), playB = box.querySelector(".aplay"), dots = [...box.querySelectorAll(".adots button")], bar = box.querySelector(".abar i");
    let k = 0, el = 0, playing = !reduce, visible = false, last = 0, raf = 0, done = false; const HOLD = 1800;
    const setup = () => { const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || W; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr); };
    const label = () => { stp.textContent = `Step ${k + 1} of ${N}`; cap.textContent = a.steps[k][0]; dots.forEach((d, i) => d.classList.toggle("on", i <= k)); playB.textContent = done ? "Replay" : playing ? "Pause" : "Play"; };
    function render() { const s = cv.width / W; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, W, H); const dur = a.steps[k][1], p = reduce ? 1 : Math.min(1, el / dur); try { a.draw(c, k, p, st); } catch (e) { console.error(e); } bar.style.width = (100 * Math.min(1, el / (dur + HOLD))) + "%"; }
    function tick(t) { raf = 0; if (!document.body.contains(cv)) return; const dt = last ? Math.min(64, t - last) : 16; last = t; if (playing && visible && !done) { el += dt; const dur = a.steps[k][1]; if (el >= dur + HOLD) { if (k < N - 1) { k++; el = 0; label(); } else { done = true; playing = false; el = dur; label(); } } } render(); if (playing && visible) raf = requestAnimationFrame(tick); }
    const go = () => { last = 0; if (!raf) raf = requestAnimationFrame(tick); };
    const jump = i => { k = Math.max(0, Math.min(N - 1, i)); el = reduce ? a.steps[k][1] : 0; done = false; label(); render(); go(); };
    box.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k) { jump(+b.dataset.k); return; }
      const act = b.dataset.a; if (act === "prev") jump(k - (el < 600 ? 1 : 0)); else if (act === "next") jump(k + 1); else if (act === "replay") { playing = true; jump(0); } else if (act === "play") { if (done) { playing = true; jump(0); } else { playing = !playing; label(); go(); } } });
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) go(); }, { threshold: 0.35 }); io.observe(cv); } else visible = true;
    window.addEventListener("resize", () => { if (document.body.contains(cv)) { setup(); render(); } });
    setup(); label(); if (reduce) el = a.steps[0][1]; render(); go();
  }
  window.ANIM = { mount, has: n => !!A[n], steps: A };
})();
