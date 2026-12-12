/* Simulations for Topics 8–14. */
(function () {
  const { SIM, U } = window.SIMS, { G, fly, runQ, sc, cl, L, E, EIO, fmt, pct, npdf, C } = U, { ACC, OR, GR, PL, TX, DIM, FAINT } = C;
  const binsOf = (vals, lo, hi, k) => { const b = new Array(k).fill(0); vals.forEach(v => { const j = Math.floor((v - lo) / (hi - lo) * k); if (j >= 0 && j < k) b[j]++; }); return b; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = r.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 8. Permutation test: shuffle the labels, see what luck alone can do ---------- */
  SIM[8] = { title: "Is the new page design really better? Shuffle the labels", h: 420,
    init() { const r = S.rng(93), v = [...Array.from({ length: 20 }, () => Math.max(.4, r.normal(5.1, 2.4))), ...Array.from({ length: 20 }, () => Math.max(.4, r.normal(6.4, 2.4)))], g = v.map((_, i) => i < 20 ? 0 : 1), jit = v.map(() => r.u());
      const gap = gg => S.mean(v.filter((_, i) => gg[i])) - S.mean(v.filter((_, i) => !gg[i])), obs = gap(g); return { v, g, real: g.slice(), y: g.map(k => k), jit, gaps: [], obs, gap, q: 0, last: null }; },
    btns: [["Shuffle once", s => { s.q++; }, true], ["Shuffle 100", s => { s.q += 100; }], ["Shuffle 2,000", s => { s.q += 2000; s.fast = 1; }], ["Back to the real groups", s => { s.g = s.real.slice(); s.last = null; }], ["Clear", s => { s.gaps = []; s.g = s.real.slice(); s.last = null; }]],
    tick(s, dt, r) { runQ(s, dt, bulk => { const g = shuffle(s.real.slice(), r), d = s.gap(g); if (bulk) s.gaps.push(d); else { s.g = g; s.last = d; fly(s, X8(d < 0 ? Math.max(d, -2.5) : Math.min(d, 2.5)), 222, H8(d), 380, { col: Math.abs(d) >= Math.abs(s.obs) ? OR : "#8a8178", r: 4, d: .45, delay: .55, arc: 0, land: () => s.gaps.push(d) }); } }, 1.1);
      s.y = s.y.map((y, i) => y + (s.g[i] - y) * Math.min(1, dt * 6)); },
    draw(c, s) { const X = sc(0, 12, 120, 900);
      ["A: old design", "B: new design"].forEach((lab, k) => { const yy = 70 + k * 80; G.cap(c, lab, 40, yy - 24, { c: k ? ACC : "#6b645c" }); G.line(c, 120, yy + 14, 900, yy + 14, "rgba(23,20,15,.12)", 1); const m = S.mean(s.v.filter((_, i) => s.g[i] === k)); G.line(c, X(m), yy - 22, X(m), yy + 22, k ? ACC : TX, 3); G.txt(c, `mean ${m.toFixed(2)} min`, X(m) + 6, yy - 14, { s: 11, w: 700, c: k ? ACC : TX }); });
      s.v.forEach((v, i) => { const yy = 70 + s.y[i] * 80 + (s.jit[i] - .5) * 18; G.dot(c, X(v), yy, 5, s.real[i] ? ACC : "#8a8178", .85); });
      G.axis(c, 120, 900, 196, [0, 2, 4, 6, 8, 10, 12].map(v => [X(v), v + " min"]));
      G.cap(c, "Gap B − A produced by shuffling (luck alone)", 40, 258); const b = binsOf(s.gaps, -2.5, 2.5, 50), mx = Math.max(4, ...b); b.forEach((v, j) => { const x = X8(-2.5 + j * .1), h = v / mx * 110, far = Math.abs(-2.5 + j * .1 + .05) >= Math.abs(s.obs); if (h) G.rr(c, x + .5, 380 - h, 13, h, 1.5, far ? OR : "#b9b2a8"); });
      G.line(c, X8(s.obs), 262, X8(s.obs), 380, ACC, 2.5); G.txt(c, `real gap +${s.obs.toFixed(2)}`, X8(s.obs) - 6, 276, { s: 12, w: 700, c: ACC, a: "right" }); G.line(c, X8(-s.obs), 300, X8(-s.obs), 380, ACC, 1.2, .6, [4, 4]);
      if (s.last != null) G.txt(c, `this shuffle: ${s.last >= 0 ? "+" : ""}${s.last.toFixed(2)}`, 40, 300, { s: 13, w: 600, c: DIM });
      G.axis(c, X8(-2.5), X8(2.5), 380, [-2, -1, 0, 1, 2].map(v => [X8(v), (v > 0 ? "+" : "") + v])); },
    read: s => { const n = s.gaps.length, k = s.gaps.filter(d => Math.abs(d) >= Math.abs(s.obs)).length; return [["+" + s.obs.toFixed(2) + " min", "Real gap, B − A", ACC], [n.toLocaleString(), "Shuffles"], [k.toLocaleString(), "As large as ours", OR], [n ? (k ? fmt(k / n, 3) : "< " + fmt(1 / n, 3)) : "–", "Two-sided p-value"]]; },
    cap: "If the design made no difference, the A and B labels are arbitrary, so shuffle them and recompute the gap. The grey pile shows the gaps luck alone produces. Our real gap sits out in the tail: only a small share of shuffles match it. That share is the p-value.",
    why: ["How does this relate to the t-test?", String.raw`The Welch statistic \(T=\frac{\bar X_B-\bar X_A}{\sqrt{S_A^2/n_A+S_B^2/n_B}}\) measures the same gap in standard errors and gives a similar p-value from the t distribution. The shuffle test needs no normality: it builds the null distribution by brute force.`] };
  const X8 = sc(-2.5, 2.5, 220, 920), H8 = d => X8(Math.max(-2.5, Math.min(2.45, d)));

  /* ---------- 9. Bootstrap: resample houses with replacement ---------- */
  const HOUSES = [215, 248, 262, 289, 305, 318, 340, 395, 520];
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  SIM[9] = { title: "Resample nine house prices to measure the median's uncertainty", h: 420,
    init: () => ({ meds: [], tray: [], q: 0 }),
    btns: [["One resample", s => { s.q++; }, true], ["100 resamples", s => { s.q += 100; }], ["2,000 resamples", s => { s.q += 2000; s.fast = 1; }], ["Reset", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, bulk => { const idx = Array.from({ length: 9 }, () => r.int(9)), vals = idx.map(i => HOUSES[i]), m = med(vals); if (bulk) { s.meds.push(m); return; }
      s.tray = []; idx.forEach((i, k) => fly(s, 90 + i * 92, 86, 90 + k * 92, 196, { col: k === 4 ? OR : ACC, r: 15, d: .45, delay: k * .09, arc: 30, lbl: String(HOUSES[i]), land: () => { s.tray.push(vals[k]); if (s.tray.length === 9) { s.tray.sort((a, b) => a - b); fly(s, 90 + 4 * 92, 196, X9(m), 380, { col: OR, r: 5, d: .5, delay: .2, arc: 0, land: () => s.meds.push(m) }); } } })); }, 1.9); },
    draw(c, s) { G.cap(c, "The original sample: 9 sold houses ($ thousands)", 40, 42); HOUSES.forEach((v, i) => { G.dot(c, 90 + i * 92, 86, 17, i === 4 ? "#f1e3c8" : "#efe9df"); G.ring(c, 90 + i * 92, 86, 17, i === 4 ? OR : "#b9b2a8", 1.5); G.txt(c, String(v), 90 + i * 92, 90, { s: 11, w: 700, a: "center" }); });
      G.txt(c, "median 305", 90 + 4 * 92, 122, { s: 11, w: 700, c: OR, a: "center" });
      G.cap(c, "A resample: draw 9 with replacement, sorted", 40, 160); for (let k = 0; k < 9; k++) G.ring(c, 90 + k * 92, 196, 15, "rgba(23,20,15,.15)", 1, 1);
      s.tray.forEach((v, k) => { G.dot(c, 90 + k * 92, 196, 15, s.tray.length === 9 && k === 4 ? OR : ACC); G.txt(c, String(v), 90 + k * 92, 200, { s: 10, w: 700, c: "#fff", a: "center" }); });
      if (s.tray.length === 9) G.txt(c, `median of this resample: ${s.tray[4]}`, 90 + 4 * 92, 232, { s: 12, w: 700, c: OR, a: "center" });
      G.cap(c, "Medians of all resamples", 40, 262); const b = binsOf(s.meds, 200, 420, 44), mx = Math.max(3, ...b); b.forEach((v, j) => { const h = v / mx * 100; if (h) G.rr(c, X9(200 + j * 5) + 1, 380 - h, X9(205) - X9(200) - 2, h, 1.5, ACC, null, .85); });
      if (s.meds.length > 40) { const lo = S.quantile(s.meds, .025), hi = S.quantile(s.meds, .975); G.line(c, X9(lo), 284, X9(lo), 380, GR, 2, 1, [4, 3]); G.line(c, X9(hi), 284, X9(hi), 380, GR, 2, 1, [4, 3]); G.txt(c, "95% interval", (X9(lo) + X9(hi)) / 2, 296, { s: 11, w: 700, c: GR, a: "center" }); }
      G.axis(c, X9(200), X9(420), 380, [200, 250, 300, 350, 400].map(v => [X9(v), "$" + v + "k"])); },
    read: s => { const n = s.meds.length; return [["$305k", "Median of the data"], [n.toLocaleString(), "Resamples"], [n > 1 ? "$" + fmt(S.sd(s.meds), 1) + "k" : "–", "Bootstrap SE of the median", ACC], [n > 40 ? `$${Math.round(S.quantile(s.meds, .025))}k – $${Math.round(S.quantile(s.meds, .975))}k` : "–", "95% percentile interval", GR]]; },
    cap: "We have one sample and no formula for the median's standard error. So treat the sample as the population: draw 9 houses with replacement (some repeat, some drop out), take the median, repeat. The spread of those medians estimates the uncertainty.",
    why: ["Why with replacement?", String.raw`Without replacement every resample is the same 9 houses in a new order, so the median never changes and the spread is zero. With replacement each resample is a fresh sample of size \(n\) from the empirical distribution \(\hat F_n\), which mimics drawing new samples from the real population.`] };
  const X9 = sc(200, 420, 120, 900);

  /* ---------- 10. Maximum likelihood: take more shots, watch the likelihood sharpen ---------- */
  const SHOTS0 = [1, 1, 0, 1, 1, 1, 0, 1];
  SIM[10] = { title: "Estimate a player's free-throw rate by maximum likelihood", h: 400,
    init: () => ({ shots: SHOTS0.slice(), q: 0, disp: null }),
    btns: [["Take one shot", s => { s.q++; }, true], ["Take 10", s => { s.q += 10; }], ["Take 100", s => { s.q += 100; }], ["Back to 8 shots", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, () => { s.shots.push(r.u() < .72 ? 1 : 0); }, .18); const n = s.shots.length, k = s.shots.reduce((a, b) => a + b, 0), tgt = Array.from({ length: 201 }, (_, i) => { const p = i / 200; return p <= 0 || p >= 1 ? 0 : Math.exp(k * Math.log(p) + (n - k) * Math.log(1 - p) - (k * Math.log(k / n || 1e-9) + (n - k) * Math.log(1 - k / n || 1e-9))); });
      s.disp = s.disp ? s.disp.map((v, i) => v + (tgt[i] - v) * Math.min(1, dt * 5)) : tgt; },
    draw(c, s) { const n = s.shots.length, k = s.shots.reduce((a, b) => a + b, 0), ph = k / n, se = Math.sqrt(ph * (1 - ph) / n);
      G.cap(c, `Shots so far: ${k} made of ${n}`, 40, 36); s.shots.slice(-44).forEach((v, i) => { G.dot(c, 50 + i * 20, 62, 8, v ? GR : "#d9d2c7"); G.txt(c, v ? "✓" : "✗", 50 + i * 20, 66, { s: 10, w: 700, c: v ? "#fff" : DIM, a: "center" }); });
      const x0 = 80, x1 = 900, y0 = 110, y1 = 340, X = sc(0, 1, x0, x1), Y = sc(0, 1.05, y1, y0); G.cap(c, "Likelihood of the shots for every possible rate p (scaled so the peak is 1)", x0, 100); G.hgrid(c, x0, x1, [Y(.25), Y(.5), Y(.75), Y(1)]);
      G.rect(c, X(Math.max(0, ph - 1.96 * se)), y0, X(Math.min(1, ph + 1.96 * se)) - X(Math.max(0, ph - 1.96 * se)), y1 - y0, GR, .1);
      const pts = s.disp.map((v, i) => [X(i / 200), Y(v)]); G.area(c, pts, y1, ACC, .12); G.path(c, pts, ACC, 2.5);
      G.line(c, X(ph), y0, X(ph), y1, OR, 2); G.dot(c, X(ph), Y(1), 6, OR); G.txt(c, `p̂ = ${k}/${n} = ${ph.toFixed(3)}`, X(ph) + (ph > .75 ? -10 : 10), y0 + 16, { s: 13, w: 700, c: OR, a: ph > .75 ? "right" : "left" });
      G.axis(c, x0, x1, y1, [0, .2, .4, .6, .8, 1].map(v => [X(v), String(v)]), "free-throw rate p"); G.txt(c, "green band: p̂ ± 1.96·SE", x1, 395, { s: 12, c: GR, a: "right" }); },
    read: s => { const n = s.shots.length, k = s.shots.reduce((a, b) => a + b, 0), ph = k / n, se = Math.sqrt(ph * (1 - ph) / n); return [[`${k} / ${n}`, "Made / taken"], [fmt(ph, 3), "MLE p̂ = k/n", OR], [fmt(se, 3), "SE = √(p̂(1−p̂)/n)"], [`${fmt(Math.max(0, ph - 1.96 * se), 2)} – ${fmt(Math.min(1, ph + 1.96 * se), 2)}`, "95% interval", GR]]; },
    cap: "The curve asks: for each rate p, how likely were exactly these shots? Its peak is the maximum-likelihood estimate, k/n. Take more shots and the curve gets narrower and taller around the truth: more data, more curvature, smaller standard error.",
    why: ["Why does the curve narrow?", String.raw`The Fisher information per shot is \(I(p)=\frac1{p(1-p)}\); for \(n\) shots it is \(nI(p)\), so \(\text{SE}(\hat p)\approx\frac1{\sqrt{nI(p)}}=\sqrt{\frac{p(1-p)}{n}}\). In words: the sharper the peak of the log-likelihood, the more precisely the data pin down p.`] };

  /* ---------- 11. Bayesian updating: read reviews, watch the posterior move ---------- */
  const PRIORS = [["Gentle prior Beta(2, 2)", 2, 2], ["Sceptical prior Beta(2, 8)", 2, 8], ["Flat prior Beta(1, 1)", 1, 1]];
  SIM[11] = { title: "Read restaurant reviews and update your belief", h: 400,
    init: () => ({ pi: 0, rev: [], q: 0, disp: null, ab: [2, 2] }),
    btns: [["Read one review", s => { s.q++; }, true], ["Read 10", s => { s.q += 10; }], ["Read 100", s => { s.q += 100; }], [s => "Prior: " + ["gentle", "sceptical", "flat"][s.pi], s => { s.pi = (s.pi + 1) % 3; }], ["Start over", s => { s.rev = []; s.q = 0; }]],
    tick(s, dt, r) { runQ(s, dt, () => s.rev.push(r.u() < .8 ? 1 : 0), .2); const [, a0, b0] = PRIORS[s.pi], h = s.rev.reduce((a, b) => a + b, 0), a = a0 + h, b = b0 + s.rev.length - h, tgt = Array.from({ length: 201 }, (_, i) => S.betaPdf(Math.min(.9995, Math.max(.0005, i / 200)), a, b));
      s.disp = s.disp ? s.disp.map((v, i) => v + (tgt[i] - v) * Math.min(1, dt * 5)) : tgt; s.ab = [a, b]; },
    draw(c, s) { const [lab, a0, b0] = PRIORS[s.pi], [a, b] = s.ab, n = s.rev.length, h = a - a0;
      G.cap(c, `Reviews read: ${n}  ·  happy ${h}  ·  unhappy ${n - h}`, 40, 36); s.rev.slice(-44).forEach((v, i) => { G.dot(c, 50 + i * 20, 62, 8, v ? GR : ACC, .9); G.txt(c, v ? "☺" : "☹", 50 + i * 20, 66, { s: 11, c: "#fff", a: "center" }); });
      const x0 = 80, x1 = 900, y0 = 110, y1 = 340, X = sc(0, 1, x0, x1), mx = Math.max(3, ...s.disp) * 1.08, Y = v => y1 - v / mx * (y1 - y0);
      G.cap(c, "Belief about the share of happy diners", x0, 100); const pr = Array.from({ length: 201 }, (_, i) => [X(i / 200), Y(S.betaPdf(Math.min(.9995, Math.max(.0005, i / 200)), a0, b0))]); G.path(c, pr, DIM, 1.8, .8, [6, 5]); G.txt(c, "prior", X(a0 / (a0 + b0)), Y(S.betaPdf(a0 / (a0 + b0), a0, b0)) - 8, { s: 11, c: DIM, a: "center" });
      const lo = S.betaInv(.025, a, b), hi = S.betaInv(.975, a, b), post = s.disp.map((v, i) => [X(i / 200), Y(v)]), band = post.filter((_, i) => i / 200 >= lo && i / 200 <= hi); G.area(c, band, y1, PL, .18); G.path(c, post, PL, 2.8);
      const pm = a / (a + b); G.line(c, X(pm), y0, X(pm), y1, PL, 1.5, .8, [3, 3]); G.txt(c, `posterior mean ${pct(pm)}`, X(pm) + 8, y0 + 14, { s: 12, w: 700, c: PL });
      G.line(c, X(.8), y1 - 6, X(.8), y1 + 6, GR, 3); G.txt(c, "truth 80%", X(.8), y1 - 12, { s: 11, w: 700, c: GR, a: "center" });
      G.axis(c, x0, x1, y1, [0, .2, .4, .6, .8, 1].map(v => [X(v), (v * 100) + "%"]), "share of happy diners θ"); G.txt(c, lab + ` → posterior Beta(${a}, ${b})`, x1, 395, { s: 12, w: 700, c: PL, a: "right" }); },
    read: s => { const [a, b] = s.ab, n = s.rev.length; return [[n.toLocaleString(), "Reviews read"], [`Beta(${a}, ${b})`, "Posterior"], [pct(a / (a + b)), "Posterior mean", PL], [a > 1 && b > 1 ? pct((a - 1) / (a + b - 2)) : "–", "MAP (posterior mode)"], [`${pct(S.betaInv(.025, a, b), 0)} – ${pct(S.betaInv(.975, a, b), 0)}`, "95% credible interval"]]; },
    cap: "Start with a belief (dashed). Each happy review adds 1 to the first Beta number, each unhappy one to the second. Early on the prior matters; after 100 reviews every prior ends up in the same place, near the true 80%.",
    why: ["Why is the update so simple?", String.raw`Beta is conjugate to Bernoulli: \(p(\theta\mid x)\propto\theta^{h}(1-\theta)^{n-h}\cdot\theta^{a-1}(1-\theta)^{b-1}=\theta^{a+h-1}(1-\theta)^{b+n-h-1}\), which is \(\text{Beta}(a+h,\,b+n-h)\). In words: the posterior adds the counts of successes and failures to the prior's counts.`] };

  /* ---------- 12. Least squares: fit a line (penguins by default, or a dataset's own columns) ---------- */
  const nice = (lo, hi, k = 6) => { const st = Math.pow(10, Math.floor(Math.log10((hi - lo) / k))), m = [1, 2, 5, 10].find(f => (hi - lo) / (st * f) <= k) * st; const out = []; for (let v = Math.ceil(lo / m) * m; v <= hi + 1e-9; v += m) out.push(+v.toFixed(10)); return out; };
  const gfmt = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-US") : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2);
  SIM[12] = { title: "Fit a line to 342 Palmer penguins by least squares", h: 420,
    init(r, U, o = {}) { const P = window.DATA.penguins, x = o.x || P.flipper, y = o.y || P.mass, xb = S.mean(x), yb = S.mean(y), b = S.cov(x, y) / S.variance(x), xl = Math.min(...x), xh = Math.max(...x), yl = Math.min(...y), yh = Math.max(...y), px = (xh - xl) * .04, py = (yh - yl) * .06;
      const hi = Array.from({ length: 14 }, (_, k) => Math.floor(k * x.length / 14 + 7) % x.length);
      return { x, y, xb, yb, A: yb, B: b, a: yb, bb: 0, ta: yb, tb: 0, hi, xd: [xl - px, xh + px], yd: [yl - py, yh + py], xn: o.xn || "flipper", yn: o.yn || "mass", xlab: o.xlab || "flipper length (mm)", yu: o.yu || " g", step: 0 }; },
    btns: [["One gradient step", s => { s.ta += .45 * (s.A - s.ta); s.tb += .45 * (s.B - s.tb); s.step++; }, true], ["Fit by least squares", s => { s.ta = s.A; s.tb = s.B; }], ["Throw a random line", (s, r) => { s.ta = s.yb + r.normal(0, (s.yd[1] - s.yd[0]) * .18); s.tb = s.B * (1 + r.normal(0, 1.2)); }]],
    tick(s, dt) { s.a += (s.ta - s.a) * Math.min(1, dt * 5); s.bb += (s.tb - s.bb) * Math.min(1, dt * 5); },
    draw(c, s) { const X = sc(s.xd[0], s.xd[1], 90, 640), Y = sc(s.yd[0], s.yd[1], 380, 30), f = x => s.a + s.bb * (x - s.xb), yt = nice(s.yd[0], s.yd[1], 5), xt = nice(s.xd[0], s.xd[1], 7);
      G.hgrid(c, 90, 640, yt.map(Y)); yt.forEach(v => G.txt(c, gfmt(v) + s.yu, 82, Y(v) + 4, { s: 11, c: DIM, a: "right" }));
      c.save(); c.beginPath(); c.rect(90, 20, 550, 360); c.clip();
      s.hi.forEach(i => { const xi = s.x[i], yi = s.y[i], side = Math.abs(Y(yi) - Y(f(xi))); G.rr(c, X(xi), Math.min(Y(yi), Y(f(xi))), side, side, 0, OR, null, .1); G.line(c, X(xi), Y(yi), X(xi), Y(f(xi)), OR, 1.2, .8); });
      const step = Math.max(1, Math.floor(s.x.length / 1200)); for (let i = 0; i < s.x.length; i += step) G.dot(c, X(s.x[i]), Y(s.y[i]), 2.6, ACC, .5); G.line(c, X(s.xd[0]), Y(f(s.xd[0])), X(s.xd[1]), Y(f(s.xd[1])), TX, 3); c.restore();
      G.axis(c, 90, 640, 380, xt.map(v => [X(v), gfmt(v)]), s.xlab);
      const rssOf = (a, b) => s.x.reduce((t, xi, i) => t + (s.y[i] - a - b * (xi - s.xb)) ** 2, 0), rss = rssOf(s.a, s.bb), rmin = rssOf(s.A, s.B), q = rss ? rmin / rss : 1;
      G.cap(c, "Total squared error (RSS)", 690, 60); G.big(c, rss.toPrecision(3), 690, 98, q > .99 ? GR : TX, 30); G.txt(c, `minimum possible: ${rmin.toPrecision(3)}`, 690, 120, { s: 12, c: DIM });
      G.rr(c, 690, 136, 230, 10, 5, "#ece6dc"); G.rr(c, 690, 136, 230 * cl(q), 10, 5, GR); G.txt(c, "how close to the best line", 690, 162, { s: 11, c: DIM });
      G.cap(c, "Current line", 690, 210); G.txt(c, `${s.yn} = ${gfmt(s.a - s.bb * s.xb)} + ${gfmt(s.bb)} × ${s.xn}`, 690, 236, { s: 14, w: 700 });
      G.cap(c, "Least-squares line", 690, 280); G.txt(c, `${s.yn} = ${gfmt(s.A - s.B * s.xb)} + ${gfmt(s.B)} × ${s.xn}`, 690, 306, { s: 14, w: 700, c: GR }); G.txt(c, "Gold squares: squared gaps for a few points", 690, 350, { s: 12, c: OR }); },
    read: s => { const f = x => s.a + s.bb * (x - s.xb), rss = s.x.reduce((t, xi, i) => t + (s.y[i] - f(xi)) ** 2, 0), r2 = 1 - rss / s.y.reduce((t, v) => t + (v - s.yb) ** 2, 0); return [[gfmt(s.bb), "Slope"], [gfmt(s.a - s.bb * s.xb), "Intercept"], [rss.toPrecision(3), "RSS"], [fmt(Math.max(r2, -9), 3), "R²", GR]]; },
    cap: "Every line leaves gaps between the points and the line. Least squares picks the line that makes the total of the squared gaps (the gold squares) as small as possible. Throw a random line, then step downhill or jump straight to the best fit: 49.7 g of mass per mm of flipper.",
    why: ["Where does the formula come from?", String.raw`Minimising \(\text{RSS}(\beta_0,\beta_1)=\sum(y_i-\beta_0-\beta_1x_i)^2\) by setting both derivatives to zero gives \(\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}\) and \(\hat\beta_0=\bar y-\hat\beta_1\bar x\). In words: slope = covariance over variance, and the line passes through the point of means.`] };

  /* ---------- 13. Leverage and influence: add an unusual point, watch the line react ---------- */
  const fit2 = (x, y) => { const xb = S.mean(x), yb = S.mean(y), sxx = x.reduce((t, v) => t + (v - xb) ** 2, 0), b = x.reduce((t, v, i) => t + (v - xb) * (y[i] - yb), 0) / sxx; return { a: yb - b * xb, b, xb, sxx }; };
  SIM[13] = { title: "Add one unusual point and see how much the line moves", h: 400,
    init() { const r = S.rng(13), x = Array.from({ length: 24 }, () => r.u() * 10), y = x.map(v => 2 + .8 * v + r.normal(0, 1)); const f = fit2(x, y); return { x, y, base: f, cur: { a: f.a, b: f.b }, tgt: { a: f.a, b: f.b }, extra: null }; },
    btns: [["Outlier in the middle", s => put(s, 5, null, 9), true], ["Far point on the trend", s => put(s, 22, "on")], ["Far point off the trend", s => put(s, 22, null, 4)], ["Remove it", s => { s.extra = null; s.tgt = { a: s.base.a, b: s.base.b }; }]],
    tick(s, dt) { s.cur.a += (s.tgt.a - s.cur.a) * Math.min(1, dt * 4); s.cur.b += (s.tgt.b - s.cur.b) * Math.min(1, dt * 4); if (s.extra) s.extra.t = Math.min(1, s.extra.t + dt * 2.5); },
    draw(c, s) { const X = sc(0, 24, 80, 640), Y = sc(-2, 26, 370, 30); G.hgrid(c, 80, 640, [0, 5, 10, 15, 20, 25].map(Y)); [0, 10, 20].forEach(v => G.txt(c, String(v), 72, Y(v) + 4, { s: 11, c: DIM, a: "right" }));
      G.line(c, X(0), Y(s.base.a), X(24), Y(s.base.a + s.base.b * 24), DIM, 1.5, .8, [6, 5]); s.x.forEach((v, i) => G.dot(c, X(v), Y(s.y[i]), 4.5, "#8a8178"));
      G.line(c, X(0), Y(s.cur.a), X(24), Y(s.cur.a + s.cur.b * 24), ACC, 3);
      if (s.extra) { const e = s.extra, yy = L(Y(26), Y(e.y), E(e.t)); G.dot(c, X(e.x), yy, 8, OR); G.ring(c, X(e.x), yy, 14, OR, 1.5, .5); }
      G.axis(c, 80, 640, 370, [0, 4, 8, 12, 16, 20, 24].map(v => [X(v), v]));
      const m = s.extra && s.extra.m; G.cap(c, "Slope", 690, 60); G.big(c, fmt(s.cur.b, 2), 690, 96, ACC, 30); G.txt(c, `without the point: ${fmt(s.base.b, 2)}`, 690, 118, { s: 12, c: DIM });
      G.cap(c, "Leverage h of the new point", 690, 170); G.big(c, m ? fmt(m.h, 2) : "–", 690, 204, TX, 26); G.txt(c, "how far its x is from the rest", 690, 224, { s: 12, c: DIM });
      G.cap(c, "Cook's distance", 690, 270); G.big(c, m ? fmt(m.D, 2) : "–", 690, 304, m && m.D > 1 ? OR : TX, 26); G.txt(c, m ? (m.D > 1 ? "influential: it drags the line" : "not influential") : "add a point to measure it", 690, 324, { s: 12, w: 600, c: m && m.D > 1 ? OR : DIM }); },
    read: s => { const m = s.extra && s.extra.m; return [[fmt(s.cur.b, 2), "Slope now", ACC], [fmt(s.cur.b - s.base.b, 2), "Change in slope"], [m ? fmt(m.h, 2) : "–", "Leverage h"], [m ? fmt(m.D, 2) : "–", "Cook's distance", OR]]; },
    cap: "A point far out in x has high leverage: it could pull the line. Whether it does depends on its y. A far point on the trend barely moves anything; a far point off the trend swings the slope. A middle outlier shifts the line up a little but can't tilt it much.",
    why: ["How are these measured?", String.raw`Leverage \(h_i=\frac1n+\frac{(x_i-\bar x)^2}{\sum_j(x_j-\bar x)^2}\) depends only on x. Cook's distance \(D_i=\frac{e_i^2}{p\,s^2}\cdot\frac{h_i}{(1-h_i)^2}\) combines the residual with the leverage. In words: influence = surprise in y times power from x.`] };
  function put(s, x, mode, y) { const yy = mode === "on" ? s.base.a + s.base.b * x : y, X = [...s.x, x], Y = [...s.y, yy], f = fit2(X, Y), n = X.length, h = 1 / n + (x - f.xb) ** 2 / f.sxx, res = Y.map((v, i) => v - f.a - f.b * X[i]), s2 = res.reduce((t, e) => t + e * e, 0) / (n - 2), D = res[n - 1] ** 2 / (2 * s2) * h / (1 - h) ** 2;
    s.extra = { x, y: yy, t: 0, m: { h, D } }; s.tgt = { a: f.a, b: f.b }; }

  /* ---------- 14. Bias and variance: refit on fresh samples ---------- */
  const truef = x => Math.sin(2 * Math.PI * x) * 1.1 + .5 * x, GRID = Array.from({ length: 81 }, (_, i) => i / 80);
  const polyfit = (x, y, d) => { const X = x.map(v => Array.from({ length: d + 1 }, (_, j) => (2 * v - 1) ** j)), b = S.ols(X, y, 1e-6).beta; return t => b.reduce((s, c2, j) => s + c2 * (2 * t - 1) ** j, 0); };
  SIM[14] = { title: "Draw new samples and refit: too simple, about right, too flexible", h: 420,
    init: () => ({ d: 3, fits: [], pts: null, q: 0 }),
    btns: [["New sample", s => { s.q++; }, true], ["20 more samples", s => { s.q += 20; }], [s => `Degree: ${s.d}`, s => { s.d = s.d === 3 ? 9 : s.d === 9 ? 1 : 3; s.fits = []; s.pts = null; s.q = 0; }], ["Clear", s => { s.fits = []; s.pts = null; }]],
    tick(s, dt, r) { runQ(s, dt, () => { const x = Array.from({ length: 15 }, () => r.u()), y = x.map(v => truef(v) + r.normal(0, .35)), f = polyfit(x, y, s.d); s.pts = { x, y, t: 0 }; s.fits.push(GRID.map(f)); if (s.fits.length > 200) s.fits.shift(); }, .45); if (s.pts) s.pts.t = Math.min(1, s.pts.t + dt * 3); },
    draw(c, s) { const X = sc(0, 1, 70, 640), Y = sc(-2.6, 3, 380, 30), clip = v => Math.max(-2.6, Math.min(3, v));
      G.hgrid(c, 70, 640, [-2, -1, 0, 1, 2].map(Y)); s.fits.slice(-40).forEach((f, k, a) => G.path(c, f.map((v, i) => [X(GRID[i]), Y(clip(v))]), ACC, 1.2, k === a.length - 1 ? .9 : .13));
      if (s.fits.length) { const avg = GRID.map((_, i) => S.mean(s.fits.map(f => f[i]))); G.path(c, avg.map((v, i) => [X(GRID[i]), Y(clip(v))]), OR, 3); }
      G.path(c, GRID.map(t => [X(t), Y(truef(t))]), GR, 2.5, 1, [7, 5]);
      if (s.pts) s.pts.x.forEach((v, i) => G.dot(c, X(v), Y(clip(s.pts.y[i])), 4.5, TX, s.pts.t));
      G.axis(c, 70, 640, 380, [0, .25, .5, .75, 1].map(v => [X(v), String(v)]));
      const st = stats14(s); G.cap(c, `Polynomial degree ${s.d}`, 690, 50); G.txt(c, s.d === 1 ? "too simple: underfits" : s.d === 9 ? "too flexible: overfits" : "about right", 690, 74, { s: 15, w: 700, c: s.d === 3 ? GR : OR });
      const bar = (lab, v, y, col) => { G.txt(c, lab, 690, y, { s: 12, w: 600, c: DIM }); G.rr(c, 690, y + 8, 230, 10, 5, "#ece6dc"); G.rr(c, 690, y + 8, 230 * cl(v / 1.2), 10, 5, col); G.txt(c, fmt(v, 3), 920, y, { s: 12, w: 700, a: "right" }); };
      bar("Bias² (gold vs green gap)", st.b2, 120, OR); bar("Variance (spread of red fits)", st.v, 170, ACC); bar("Noise σ²", .1225, 220, "#8a8178"); bar("Expected test error", st.b2 + st.v + .1225, 280, TX);
      G.txt(c, "green dashed: the truth   gold: average fit   red: each fit", 690, 340, { s: 11, c: DIM }); },
    read: s => { const st = stats14(s); return [[`degree ${s.d}`, "Model"], [s.fits.length.toLocaleString(), "Samples fitted"], [fmt(st.b2, 3), "Bias²", OR], [fmt(st.v, 3), "Variance", ACC], [fmt(st.b2 + st.v + .1225, 3), "Expected test error"]]; },
    cap: "Each sample has 15 noisy points from the green curve. A straight line misses the wave every time (high bias). A degree-9 polynomial chases the noise, so each fit looks different (high variance). Degree 3 balances the two, giving the smallest expected error.",
    why: ["What is the decomposition?", String.raw`At a point \(x_0\): \(E[(Y-\hat f(x_0))^2]=\underbrace{(E\hat f(x_0)-f(x_0))^2}_{\text{bias}^2}+\underbrace{\operatorname{Var}(\hat f(x_0))}_{\text{variance}}+\sigma^2\). In words: expected error = systematic miss squared + wobble from sample to sample + noise nobody can remove.`] };
  function stats14(s) { if (s.fits.length < 2) return { b2: NaN, v: NaN }; let b2 = 0, v = 0; GRID.forEach((t, i) => { const col = s.fits.map(f => f[i]), m = S.mean(col); b2 += (m - truef(t)) ** 2; v += S.variance(col); }); return { b2: b2 / GRID.length, v: v / GRID.length }; }
})();
