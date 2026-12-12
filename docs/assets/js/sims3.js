/* Simulations for Topics 15–20. */
(function () {
  const { SIM, U } = window.SIMS, { G, fly, runQ, sc, cl, L, E, EIO, fmt, pct, npdf, C } = U, { ACC, OR, GR, PL, TX, DIM, FAINT } = C;
  const sig = z => 1 / (1 + Math.exp(-z));

  /* ---------- 15. Model selection: add predictors, watch fit vs AIC/BIC/CV ---------- */
  function msData(seed) { const r = S.rng(seed), n = 100, p = 15, X = Array.from({ length: n }, () => Array.from({ length: p }, () => r.normal())), beta = [3, 2, 1.5, ...new Array(p - 3).fill(0)], y = X.map(row => row.reduce((t, v, j) => t + v * beta[j], 0) + r.normal(0, 3));
    const tss = y.reduce((t, v) => t + (v - S.mean(y)) ** 2, 0), out = [];
    for (let k = 0; k <= p; k++) { const D = X.map(row => [1, ...row.slice(0, k)]), f = S.ols(D, y), rss = f.rss, kk = k + 2;
      const folds = 5; let cv = 0; for (let fo = 0; fo < folds; fo++) { const tr = [], te = []; D.forEach((d, i) => (i % folds === fo ? te : tr).push(i)); const g = S.ols(tr.map(i => D[i]), tr.map(i => y[i])); te.forEach(i => { const e = y[i] - D[i].reduce((t, v, j) => t + v * g.beta[j], 0); cv += e * e; }); }
      out.push({ k, r2: 1 - rss / tss, adj: 1 - (rss / (n - k - 1)) / (tss / (n - 1)), aic: n * Math.log(rss / n) + 2 * kk, bic: n * Math.log(rss / n) + kk * Math.log(n), cv: cv / n }); }
    return out; }
  SIM[15] = { title: "Add predictors one at a time: training fit always improves, honest scores don't", h: 420,
    init: () => ({ M: msData(15), k: 0, seed: 15, shown: 0 }),
    btns: [["Add a predictor", s => { s.k = Math.min(15, s.k + 1); }, true], ["Remove one", s => { s.k = Math.max(0, s.k - 1); }], ["Add all 15", s => { s.k = 15; }], ["New dataset", s => { s.seed++; s.M = msData(s.seed); s.k = 0; s.shown = 0; }]],
    tick(s, dt) { s.shown += cl(s.k - s.shown, -dt * 6, dt * 6); },
    draw(c, s) { const M = s.M, kk = s.shown, X = sc(0, 15, 90, 900);
      G.cap(c, "Training R² (always rises)", 40, 34); const Yr = sc(0, 1, 170, 50); M.forEach((m, k) => { if (k <= kk + 1e-6) { const h = 170 - Yr(m.r2); G.rr(c, X(k) - 14, Yr(m.r2), 28, h, 3, k <= 3 ? ACC : "#c9a4ab"); } }); G.line(c, 90, 170, 900, 170, "rgba(23,20,15,.3)", 1);
      M.forEach((m, k) => G.txt(c, k <= 3 ? (k ? "real " + k : "none") : "noise", X(k), 186, { s: 10, c: k && k <= 3 ? ACC : DIM, a: "center" }));
      const lines = [["aic", "AIC", OR], ["bic", "BIC", ACC], ["cv", "5-fold CV error", GR]], y0 = 228, y1 = 370;
      G.cap(c, "Honest scores (lower is better)", 40, 220);
      lines.forEach(([key, lab, col], li) => { const vals = M.map(m => m[key]), lo = Math.min(...vals), hi = Math.max(...vals), Y = v => y1 - (v - lo) / (hi - lo || 1) * (y1 - y0) * .9 - li * 0; const upto = M.filter(m => m.k <= kk + 1e-6);
        G.path(c, upto.map(m => [X(m.k), Y(m[key])]), col, 2.5); upto.forEach(m => G.dot(c, X(m.k), Y(m[key]), 3.4, col));
        if (kk >= 14.9) { const best = M.reduce((b, m) => m[key] < b[key] ? m : b); G.ring(c, X(best.k), Y(best[key]), 9, col, 2); G.txt(c, `${lab}: best k = ${best.k}`, 690, 252 + li * 22, { s: 13, w: 700, c: col }); } });
      G.axis(c, 90, 900, y1 + 8, Array.from({ length: 16 }, (_, k) => [X(k), String(k)]), "number of predictors in the model");
      if (kk < 14.9) G.txt(c, "Add all 15 to see where each score bottoms out", 690, 252, { s: 13, c: DIM }); },
    read: s => { const m = s.M[s.k]; return [[s.k, "Predictors used"], [fmt(m.r2, 3), "Training R²", ACC], [fmt(m.adj, 3), "Adjusted R²"], [fmt(m.aic, 1), "AIC", OR], [fmt(m.bic, 1), "BIC"], [fmt(m.cv, 2), "CV error", GR]]; },
    cap: "Only the first three predictors really matter; the other twelve are pure noise. Training R² keeps creeping up as noise is added, so it can't choose. AIC, BIC and cross-validation charge for complexity, and all bottom out near three predictors. BIC charges the most and picks the smallest model.",
    why: ["What do AIC and BIC charge?", String.raw`\(\text{AIC}=n\log(\text{RSS}/n)+2k\) and \(\text{BIC}=n\log(\text{RSS}/n)+k\log n\), where k counts every parameter including \(\sigma^2\). In words: fit term plus a fee per parameter; BIC's fee is \(\log n\approx4.6\) here instead of 2.`] };

  /* ---------- 16. Ridge vs lasso geometry: tighten the budget ---------- */
  const BS = [2.2, .9], Q = (b0, b1) => { const dx = b0 - BS[0], dy = b1 - BS[1]; return dx * dx - .6 * dx * dy + dy * dy; };
  const solve = (t, lasso) => { if ((lasso ? Math.abs(BS[0]) + Math.abs(BS[1]) : Math.hypot(BS[0], BS[1])) <= t) return BS.slice(); let best = null, bq = Infinity; for (let i = 0; i < 1440; i++) { const th = i / 1440 * 2 * Math.PI; let b; if (lasso) { const u = Math.cos(th), v = Math.sin(th), d = Math.abs(u) + Math.abs(v); b = [t * u / d, t * v / d]; } else b = [t * Math.cos(th), t * Math.sin(th)]; const q = Q(b[0], b[1]); if (q < bq) { bq = q; best = b; } } return best; };
  SIM[16] = { title: "Shrink the coefficient budget: circle (ridge) or diamond (lasso)", h: 420,
    init: () => ({ lasso: true, t: 3.4, tt: 3.4, trail: [] }),
    btns: [["Tighten the budget", s => { s.tt = 0; }, true], ["Loosen it", s => { s.tt = 3.4; }], [s => s.lasso ? "Switch to ridge" : "Switch to lasso", s => { s.lasso = !s.lasso; s.trail = []; }], ["Stop", s => { s.tt = s.t; }]],
    tick(s, dt) { const d = s.tt - s.t; s.t += cl(d, -dt * .7, dt * .7); const b = solve(s.t, s.lasso); s.b = b; if (Math.abs(d) > 1e-4) { s.trail.push([s.t, b[0], b[1]]); if (s.trail.length > 600) s.trail.shift(); } },
    draw(c, s) { const cx = 230, cy = 230, k = 70, P = (a, b) => [cx + a * k, cy - b * k];
      G.line(c, cx - 190, cy, cx + 230, cy, "rgba(23,20,15,.25)", 1); G.line(c, cx, cy + 170, cx, cy - 200, "rgba(23,20,15,.25)", 1); G.txt(c, "β₁", cx + 232, cy + 4, { s: 13, w: 700 }); G.txt(c, "β₂", cx + 6, cy - 196, { s: 13, w: 700 });
      for (const lev of [.15, .5, 1.1, 2, 3.2, 4.6]) { const pts = []; for (let i = 0; i <= 120; i++) { const th = i / 120 * 2 * Math.PI, u = Math.cos(th), v = Math.sin(th), q = u * u - .6 * u * v + v * v, r = Math.sqrt(lev / q); pts.push(P(BS[0] + r * u, BS[1] + r * v)); } G.path(c, pts, "#8a8178", 1.1, .55); }
      G.dot(c, ...P(BS[0], BS[1]), 5, TX); G.txt(c, "least squares", P(BS[0], BS[1])[0] + 8, P(BS[0], BS[1])[1] - 8, { s: 11, w: 600, c: DIM });
      c.globalAlpha = .16; c.fillStyle = s.lasso ? OR : PL; c.beginPath(); if (s.lasso) { c.moveTo(...P(s.t, 0)); c.lineTo(...P(0, s.t)); c.lineTo(...P(-s.t, 0)); c.lineTo(...P(0, -s.t)); c.closePath(); } else c.arc(cx, cy, s.t * k, 0, 6.2832); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = s.lasso ? OR : PL; c.lineWidth = 2; c.beginPath(); if (s.lasso) { c.moveTo(...P(s.t, 0)); c.lineTo(...P(0, s.t)); c.lineTo(...P(-s.t, 0)); c.lineTo(...P(0, -s.t)); c.closePath(); } else c.arc(cx, cy, s.t * k, 0, 6.2832); c.stroke();
      const b = s.b || BS; G.dot(c, ...P(b[0], b[1]), 7, ACC); G.ring(c, ...P(b[0], b[1]), 12, ACC, 1.5, .5);
      if (s.lasso && Math.abs(b[1]) < 1e-3 && b[0] > 0) G.txt(c, "corner: β₂ = 0 exactly", P(b[0], 0)[0] + 10, cy + 22, { s: 12, w: 700, c: OR });
      const x0 = 520, x1 = 920, X = sc(0, 3.4, x1, x0), Y = sc(-.3, 2.4, 360, 70); G.cap(c, "Coefficients as the budget shrinks", x0, 46); G.hgrid(c, x0, x1, [0, 1, 2].map(Y)); [0, 1, 2].forEach(v => G.txt(c, String(v), x0 - 8, Y(v) + 4, { s: 11, c: DIM, a: "right" }));
      const tr = s.trail.slice().sort((a, b2) => b2[0] - a[0]); G.path(c, tr.map(q => [X(q[0]), Y(q[1])]), ACC, 2.5); G.path(c, tr.map(q => [X(q[0]), Y(q[2])]), PL, 2.5); G.line(c, X(s.t), 70, X(s.t), 360, TX, 1, .5, [3, 3]);
      G.txt(c, "β₁", x0 + 6, 88, { s: 12, w: 700, c: ACC }); G.txt(c, "β₂", x0 + 30, 88, { s: 12, w: 700, c: PL }); G.axis(c, x0, x1, 360, [3, 2, 1, 0].map(v => [X(v), String(v)]), "budget t (shrinks to the right)"); },
    read: s => { const b = s.b || BS; return [[s.lasso ? "Lasso" : "Ridge", "Penalty"], [fmt(s.t, 2), "Budget t"], [fmt(b[0], 2), "β₁", ACC], [fmt(b[1], 2), "β₂", PL], [String((Math.abs(b[0]) > .02) + (Math.abs(b[1]) > .02)), "Non-zero coefficients"]]; },
    cap: "The ellipses are equal-error contours around the least-squares answer. The solution is where the smallest contour touches the budget region. The lasso's diamond has corners on the axes, so as the budget shrinks β₂ hits exactly zero. Ridge's circle has no corners: both coefficients shrink but stay non-zero.",
    why: ["Why corners give exact zeros", String.raw`Lasso solves \(\min\|y-X\beta\|^2\) subject to \(|\beta_1|+|\beta_2|\le t\); ridge uses \(\beta_1^2+\beta_2^2\le t^2\). The diamond's corners stick out toward the contours, so the first touch is often at a corner, where one coefficient is 0. In words: L1 selects variables, L2 only shrinks them.`] };

  /* ---------- 17. Shrinkage: batting averages ---------- */
  SIM[17] = { title: "Twelve batters after 45 at-bats: shrink toward the league average", h: 420,
    init: () => newSeason(S.rng(17)), seedN: 17,
    btns: [[s => "Shrink: " + ["none", "half way", "optimal"][s.mode], s => { s.mode = (s.mode + 1) % 3; s.tw = [0, .5, s.opt][s.mode]; }, true], ["Reveal true ability", s => { s.rev = !s.rev; }], ["New season", (s, r) => { Object.assign(s, newSeason(r)); }]],
    tick(s, dt) { s.w += (s.tw - s.w) * Math.min(1, dt * 4); s.ra += ((s.rev ? 1 : 0) - s.ra) * Math.min(1, dt * 4); },
    draw(c, s) { const X = sc(.12, .42, 160, 860), m = s.mean; G.line(c, X(m), 30, X(m), 372, DIM, 1.2, .7, [5, 4]); G.txt(c, `league average ${m.toFixed(3)}`, X(m), 22, { s: 11, w: 700, c: DIM, a: "center" });
      s.raw.forEach((v, i) => { const y = 50 + i * 26, sh = L(v, m, s.w); G.txt(c, `Player ${i + 1}`, 40, y + 4, { s: 12, c: DIM }); G.line(c, X(v), y, X(sh), y, ACC, 1.5, .5); G.dot(c, X(v), y, 4.5, "#c9c2b8"); G.dot(c, X(sh), y, 6.5, ACC);
        if (s.ra > .02) { G.line(c, X(s.true[i]), y - 9, X(s.true[i]), y + 9, GR, 3, s.ra); } });
      G.axis(c, 160, 860, 372, [.15, .2, .25, .3, .35, .4].map(v => [X(v), v.toFixed(2).slice(1)]), "batting average");
      G.txt(c, "grey: raw average   red: estimate   green: true ability (after reveal)", 880, 400, { s: 11, c: DIM, a: "right" }); },
    read: s => { const est = s.raw.map(v => L(v, s.mean, s.w)), er = a => Math.sqrt(S.mean(a.map((v, i) => (v - s.true[i]) ** 2))); return [[["None", "Half way", "Optimal"][s.mode] + ` (${pct(s.w, 0)})`, "Shrinkage"], [fmt(er(s.raw), 3), "Error of raw averages"], [fmt(er(est), 3), "Error of estimates", ACC], [er(est) < er(s.raw) ? pct(1 - er(est) / er(s.raw), 0) + " better" : "–", "Improvement", GR]]; },
    cap: "After 45 at-bats, raw averages are spread out partly by luck. Pulling every estimate toward the league average trades a little bias for a lot less variance. Reveal the true abilities: the shrunk estimates are closer, on average, for almost every season. That is regularisation.",
    why: ["How much should we shrink?", String.raw`With luck variance \(\sigma^2\approx\frac{p(1-p)}{45}\) and true-ability spread \(\tau^2\), the best weight on the league mean is \(B=\frac{\sigma^2}{\sigma^2+\tau^2}\). This is the same trade as ridge: \(\lambda=\sigma^2/\tau^2\) from a Gaussian prior on the coefficients.`] };
  function newSeason(r) { const tr = Array.from({ length: 12 }, () => r.normal(.265, .028)), raw = tr.map(p => { let h = 0; for (let i = 0; i < 45; i++) if (r.u() < p) h++; return h / 45; }), mean = S.mean(raw), s2 = .265 * .735 / 45, tau2 = Math.max(.0002, S.variance(raw) - s2); const opt = s2 / (s2 + tau2);
    return { true: tr, raw, mean, opt, w: 0, tw: 0, mode: 0, rev: false, ra: 0 }; }

  /* ---------- 18. Logistic regression by Newton's method ---------- */
  function classData(r) { const x = Array.from({ length: 60 }, () => r.u() * 10), y = x.map(v => r.u() < sig(-4 + .8 * v) ? 1 : 0); return { x, y, jit: x.map(() => r.u()) }; }
  const newton = (x, y, b) => { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0; x.forEach((v, i) => { const p = sig(b[0] + b[1] * v), w = p * (1 - p); g0 += y[i] - p; g1 += (y[i] - p) * v; h00 += w; h01 += w * v; h11 += w * v * v; }); const det = h00 * h11 - h01 * h01; return [b[0] + (h11 * g0 - h01 * g1) / det, b[1] + (-h01 * g0 + h00 * g1) / det]; };
  const ll = (x, y, b) => x.reduce((t, v, i) => { const p = Math.min(1 - 1e-12, Math.max(1e-12, sig(b[0] + b[1] * v))); return t + (y[i] ? Math.log(p) : Math.log(1 - p)); }, 0);
  SIM[18] = { title: "Fit pass/fail against hours studied with Newton's method", h: 400,
    init: r => { const d = classData(S.rng(18)); return { ...d, b: [0, 0], tb: [0, 0], it: 0 }; },
    btns: [["One Newton step", s => { s.tb = newton(s.x, s.y, s.tb); s.it++; }, true], ["Fit to convergence", s => { for (let i = 0; i < 25; i++) s.tb = newton(s.x, s.y, s.tb); s.it += 25; }], ["Start from flat", s => { s.tb = [0, 0]; s.it = 0; }], ["New class", (s, r) => { Object.assign(s, classData(r), { tb: [0, 0], it: 0 }); }]],
    tick(s, dt) { s.b = s.b.map((v, i) => v + (s.tb[i] - v) * Math.min(1, dt * 4)); },
    draw(c, s) { const X = sc(0, 10, 80, 640), Y = sc(-.08, 1.08, 360, 40); G.hgrid(c, 80, 640, [0, .5, 1].map(Y)); [0, .5, 1].forEach(v => G.txt(c, String(v), 72, Y(v) + 4, { s: 11, c: DIM, a: "right" }));
      s.x.forEach((v, i) => G.dot(c, X(v), Y(s.y[i]) + (s.jit[i] - .5) * 14 * (s.y[i] ? 1 : -1), 4.6, s.y[i] ? GR : ACC, .8));
      G.path(c, Array.from({ length: 121 }, (_, i) => { const v = i / 12; return [X(v), Y(sig(s.b[0] + s.b[1] * v))]; }), TX, 3);
      if (Math.abs(s.b[1]) > .05) { const h = -s.b[0] / s.b[1]; if (h > 0 && h < 10) { G.line(c, X(h), Y(0), X(h), Y(1), OR, 1.5, 1, [4, 4]); G.txt(c, `50% at ${h.toFixed(1)} h`, X(h) + 6, Y(.5) - 6, { s: 12, w: 700, c: OR }); } }
      G.axis(c, 80, 640, 360, [0, 2, 4, 6, 8, 10].map(v => [X(v), v + " h"]), "hours studied"); G.txt(c, "passed", 650, Y(1) + 4, { s: 12, c: GR, w: 700 }); G.txt(c, "failed", 650, Y(0) + 4, { s: 12, c: ACC, w: 700 });
      const l = ll(s.x, s.y, s.b); G.cap(c, "Newton steps taken", 720, 70); G.big(c, String(s.it), 720, 104); G.cap(c, "Log-likelihood", 720, 160); G.big(c, fmt(l, 2), 720, 194, OR, 28); G.txt(c, "higher is better; it climbs each step", 720, 214, { s: 12, c: DIM });
      G.cap(c, "Fitted model", 720, 262); G.txt(c, `log-odds = ${fmt(s.b[0], 2)} + ${fmt(s.b[1], 2)}·hours`, 720, 288, { s: 14, w: 700 }); },
    read: s => { const acc = s.x.filter((v, i) => (sig(s.b[0] + s.b[1] * v) >= .5 ? 1 : 0) === s.y[i]).length / s.x.length; return [[s.it, "Newton steps"], [fmt(s.b[0], 2), "β₀"], [fmt(s.b[1], 2), "β₁ (per hour)"], [fmt(Math.exp(s.b[1]), 2) + "×", "Odds multiplier per hour", GR], [pct(acc, 0), "Accuracy at 0.5"]]; },
    cap: "Each dot is a student. The curve is the fitted probability of passing. There is no closed-form answer, so Newton's method improves the coefficients step by step: watch the log-likelihood climb and the curve snap into place within four or five steps.",
    why: ["What does a Newton step do?", String.raw`\(\beta^{(t+1)}=\beta^{(t)}+(X^\top WX)^{-1}X^\top(y-\hat\pi)\) with \(W=\operatorname{diag}(\hat\pi_i(1-\hat\pi_i))\). In words: move in the direction of the score, scaled by the curvature, like fitting a weighted least-squares problem again and again.`] };

  /* ---------- 19. Threshold: sweep it, watch the confusion matrix and ROC ---------- */
  SIM[19] = { title: "Slide the screening threshold and watch the errors trade off", h: 420,
    init(r0, U, o = {}) { const r = S.rng(1919), N = o.n || 200, NP = o.np || 60, sep = o.sep || 1.4, pts = []; for (let i = 0; i < N; i++) { const sick = i < NP; pts.push({ sick, p: sig(sick ? r.normal(sep, 1.2) : r.normal(-sep, 1.2)), j: r.u() }); } const roc = []; for (let t = 1.0001; t >= -.0001; t -= .005) roc.push(cm(pts, t)); return { pts, c: .5, tc: .5, roc, sweep: false, L: { pos: o.pos || "Really sick", neg: o.neg || "Healthy", ps: o.ps || "sick", ns: o.ns || "healthy", ax: o.ax || "predicted probability of being sick" } }; },
    btns: [["Sweep 1 → 0", s => { s.c = 1; s.tc = 0; s.sweep = true; }, true], ["Threshold 0.25", s => { s.tc = .25; }], ["0.5", s => { s.tc = .5; }], ["0.75", s => { s.tc = .75; }]],
    tick(s, dt) { if (s.sweep) { s.c = Math.max(0, s.c - dt * .22); if (s.c <= 0) s.sweep = false; } else s.c += (s.tc - s.c) * Math.min(1, dt * 4); },
    draw(c, s) { const X = sc(0, 1, 80, 560), m = cm(s.pts, s.c);
      [s.L.pos, s.L.neg].forEach((lab, k) => { G.cap(c, lab, 40, 48 + k * 110, { c: k ? "#6b645c" : ACC }); G.line(c, 80, 110 + k * 110, 560, 110 + k * 110, "rgba(23,20,15,.12)", 1); });
      s.pts.forEach(q => { const y = (q.sick ? 70 : 180) + q.j * 36, flag = q.p >= s.c, right = flag === q.sick; G.dot(c, X(q.p), y, 4.2, right ? GR : OR, .85); });
      G.line(c, X(s.c), 50, X(s.c), 232, TX, 2.5); G.txt(c, `threshold ${s.c.toFixed(2)}`, Math.max(X(s.c), 200), 30, { s: 12, w: 700, a: "center" }); G.txt(c, "flagged →", X(s.c) + 8, 246, { s: 11, c: DIM });
      G.axis(c, 80, 560, 236, [0, .25, .5, .75, 1].map(v => [X(v), String(v)]), s.L.ax);
      const bx = 80, by = 300, cw = 120, ch = 46; [["True positive", m.tp, GR, 0, 0], ["False negative", m.fn, OR, 1, 0], ["False positive", m.fp, OR, 0, 1], ["True negative", m.tn, GR, 1, 1]].forEach(([lab, v, col, cx2, cy2]) => { const x = bx + cx2 * (cw + 8) + 60, y = by + cy2 * (ch + 6); G.rr(c, x, y, cw, ch, 6, col, null, .1 + .5 * v / 140); G.txt(c, lab, x + 8, y + 16, { s: 10, w: 600, c: DIM }); G.txt(c, String(v), x + cw - 8, y + 36, { s: 20, w: 700, c: col, a: "right" }); });
      G.txt(c, "flagged", bx + 60 + cw / 2, by - 8, { s: 11, c: DIM, a: "center" }); G.txt(c, "cleared", bx + 60 + cw * 1.5 + 8, by - 8, { s: 11, c: DIM, a: "center" }); G.txt(c, s.L.ps, bx + 52, by + 28, { s: 11, c: DIM, a: "right" }); G.txt(c, s.L.ns, bx + 52, by + ch + 34, { s: 11, c: DIM, a: "right" });
      const rx0 = 640, rx1 = 900, ry0 = 60, ry1 = 320, RX = sc(0, 1, rx0, rx1), RY = sc(0, 1, ry1, ry0); G.cap(c, "ROC curve", rx0, 46); G.rr(c, rx0, ry0, rx1 - rx0, ry1 - ry0, 0, null, "rgba(23,20,15,.15)"); G.line(c, rx0, ry1, rx1, ry0, DIM, 1, .5, [4, 4]);
      G.path(c, s.roc.map(q => [RX(1 - q.spec), RY(q.sens)]), ACC, 2.5); G.dot(c, RX(1 - m.spec), RY(m.sens), 7, OR); G.ring(c, RX(1 - m.spec), RY(m.sens), 12, OR, 1.5, .5);
      G.txt(c, "false-positive rate", (rx0 + rx1) / 2, ry1 + 20, { s: 11, c: DIM, a: "center" }); G.txt(c, "sensitivity", rx0 - 8, ry0 + 10, { s: 11, c: DIM, a: "right" }); },
    read: s => { const m = cm(s.pts, s.c); return [[fmt(s.c, 2), "Threshold"], [pct(m.sens, 0), "Sensitivity", GR], [pct(m.spec, 0), "Specificity"], [m.tp + m.fp ? pct(m.tp / (m.tp + m.fp), 0) : "–", "Precision"], [pct((m.tp + m.tn) / s.pts.length, 0), "Accuracy"]]; },
    cap: "Green dots are correct decisions, gold ones are mistakes. Lowering the threshold catches more sick patients (sensitivity up) but flags more healthy ones (specificity down). The ROC curve shows every possible trade-off; the gold dot is the one you've chosen.",
    why: ["Which threshold is right?", String.raw`It depends on costs. If a missed case costs much more than a false alarm, choose a low threshold. Sensitivity \(=\frac{TP}{TP+FN}\), specificity \(=\frac{TN}{TN+FP}\), precision \(=\frac{TP}{TP+FP}\). In words: the share of sick caught, the share of healthy cleared, and the share of flags that are real.`] };
  function cm(pts, t) { let tp = 0, fp = 0, fn = 0, tn = 0; pts.forEach(q => { const f = q.p >= t; if (q.sick) f ? tp++ : fn++; else f ? fp++ : tn++; }); return { tp, fp, fn, tn, sens: tp / (tp + fn), spec: tn / (tn + fp) }; }

  /* ---------- 20. Neural network: train live and watch the boundary bend ---------- */
  function ring(r) { const X = [], y = []; for (let i = 0; i < 180; i++) { const inner = i % 2 === 0, rad = inner ? Math.abs(r.normal(.45, .22)) : r.normal(1.35, .2), th = r.u() * 6.2832; X.push([rad * Math.cos(th), rad * Math.sin(th)]); y.push(inner ? 1 : 0); } return { X, y }; }
  function net(H, r) { const w1 = Array.from({ length: Math.max(H, 1) }, () => [r.normal(0, 1), r.normal(0, 1)]), b1 = new Array(Math.max(H, 1)).fill(0).map(() => r.normal(0, .5)), w2 = new Array(Math.max(H, 1)).fill(0).map(() => r.normal(0, 1)); return { H, w1, b1, w2, b2: 0, m: null, v: null, t: 0 }; }
  const fwd = (N, x) => { if (!N.H) { const z = N.w1[0][0] * x[0] + N.w1[0][1] * x[1] + N.b1[0]; return { p: sig(z), a: null }; } const a = N.w1.map((w, j) => Math.tanh(w[0] * x[0] + w[1] * x[1] + N.b1[j])); return { p: sig(a.reduce((t, v, j) => t + v * N.w2[j], N.b2)), a }; };
  function step(N, D, lr = .05) { const P = N.w1.length, g = { w1: N.w1.map(() => [0, 0]), b1: new Array(P).fill(0), w2: new Array(P).fill(0), b2: 0 }; let loss = 0;
    D.X.forEach((x, i) => { const { p, a } = fwd(N, x), e = p - D.y[i]; loss -= D.y[i] ? Math.log(p + 1e-12) : Math.log(1 - p + 1e-12);
      if (!N.H) { g.w1[0][0] += e * x[0]; g.w1[0][1] += e * x[1]; g.b1[0] += e; return; } g.b2 += e; a.forEach((av, j) => { g.w2[j] += e * av; const d = e * N.w2[j] * (1 - av * av); g.w1[j][0] += d * x[0]; g.w1[j][1] += d * x[1]; g.b1[j] += d; }); });
    const n = D.X.length, flat = [...g.w1.flat(), ...g.b1, ...g.w2, g.b2].map(v => v / n); if (!N.m) { N.m = flat.map(() => 0); N.v = flat.map(() => 0); } N.t++;
    const upd = flat.map((gv, k) => { N.m[k] = .9 * N.m[k] + .1 * gv; N.v[k] = .999 * N.v[k] + .001 * gv * gv; const mh = N.m[k] / (1 - .9 ** N.t), vh = N.v[k] / (1 - .999 ** N.t); return lr * mh / (Math.sqrt(vh) + 1e-8); });
    let k = 0; N.w1.forEach(w => { w[0] -= upd[k++]; w[1] -= upd[k++]; }); for (let j = 0; j < P; j++) N.b1[j] -= upd[k++]; if (N.H) { for (let j = 0; j < P; j++) N.w2[j] -= upd[k++]; N.b2 -= upd[k++]; } return loss / n; }
  SIM[20] = { title: "Train a small neural network live and watch the boundary bend", h: 420,
    init: () => { const r = S.rng(2020); return { D: ring(r), N: net(4, r), H: 4, run: false, ep: 0, loss: [], r }; },
    btns: [["Train", s => { s.run = true; }, true], ["Pause", s => { s.run = false; }], [s => `Hidden neurons: ${s.H}`, s => { s.H = { 0: 2, 2: 4, 4: 8, 8: 0 }[s.H]; s.N = net(s.H, s.r); s.ep = 0; s.loss = []; s.run = false; }], ["New weights", s => { s.N = net(s.H, s.r); s.ep = 0; s.loss = []; s.run = false; }]],
    tick(s) { if (!s.run) return; for (let i = 0; i < 4; i++) { s.loss.push(step(s.N, s.D)); s.ep++; } if (s.ep >= 1600) s.run = false; },
    draw(c, s) { const x0 = 60, y0 = 30, sz = 360, X = v => x0 + (v + 2) / 4 * sz, Y = v => y0 + (2 - v) / 4 * sz, cells = 40, cw = sz / cells;
      const oc = s.oc || (s.oc = document.createElement("canvas")); oc.width = cells; oc.height = cells; const ox = oc.getContext("2d"), im = ox.createImageData(cells, cells);
      for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) { const x = -2 + (i + .5) / cells * 4, y = 2 - (j + .5) / cells * 4, p = fwd(s.N, [x, y]).p, k = 4 * (j * cells + i), a = Math.abs(p - .5) * 1.5, col = p > .5 ? [29, 106, 71] : [155, 28, 49]; im.data[k] = Math.round(255 + (col[0] - 255) * a); im.data[k + 1] = Math.round(253 + (col[1] - 253) * a); im.data[k + 2] = Math.round(249 + (col[2] - 249) * a); im.data[k + 3] = 255; }
      ox.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(oc, x0, y0, sz, sz);
      G.rr(c, x0, y0, sz, sz, 0, null, "rgba(23,20,15,.25)"); s.D.X.forEach((x, i) => { G.dot(c, X(x[0]), Y(x[1]), 3.6, s.D.y[i] ? GR : ACC); G.ring(c, X(x[0]), Y(x[1]), 3.6, "#fff", 1, .9); });
      const lx0 = 500, lx1 = 920, ly0 = 60, ly1 = 300; G.cap(c, "Training loss (cross-entropy)", lx0, 44); G.hgrid(c, lx0, lx1, [ly0, (ly0 + ly1) / 2, ly1]);
      if (s.loss.length > 1) { const mx = Math.max(.75, ...s.loss.slice(0, 5)), Xl = sc(0, Math.max(400, s.loss.length), lx0, lx1), Yl = v => ly1 - v / mx * (ly1 - ly0), step2 = Math.max(1, Math.floor(s.loss.length / 400)); const pts = []; for (let i = 0; i < s.loss.length; i += step2) pts.push([Xl(i), Yl(s.loss[i])]); G.path(c, pts, ACC, 2.2); }
      G.axis(c, lx0, lx1, ly1, [], "training steps"); G.txt(c, s.H ? `2 inputs → ${s.H} hidden tanh neurons → 1 output` : "no hidden layer: plain logistic regression", lx0, 352, { s: 14, w: 700, c: s.H ? TX : OR });
      G.txt(c, s.H ? "Each hidden neuron draws one line; the output combines them into a curve." : "One neuron can only draw one straight line, so the ring can't be separated.", lx0, 376, { s: 12, c: DIM }); },
    read: s => { const acc = s.D.X.filter((x, i) => (fwd(s.N, x).p >= .5 ? 1 : 0) === s.D.y[i]).length / s.D.X.length, P = s.H ? 4 * s.H + 1 : 3; return [[s.ep.toLocaleString(), "Training steps"], [s.loss.length ? fmt(s.loss[s.loss.length - 1], 3) : "–", "Loss"], [pct(acc, 0), "Accuracy", GR], [s.H, "Hidden neurons"], [P, "Parameters"]]; },
    cap: "Inner points (green) are one class, the outer ring (red) the other. Press Train: the background shows the network's prediction everywhere, and the boundary bends from a line into a closed curve as the hidden neurons learn useful features. Try 0 hidden neurons to see why a single neuron fails.",
    why: ["Why does the hidden layer help?", String.raw`Each hidden unit computes \(a_j=\tanh(w_j^\top x+b_j)\), a soft step across one line. The output \(\sigma(\sum_j v_ja_j+c)\) combines several such steps, so the boundary can be a polygon-like closed curve. Without the nonlinearity the layers collapse into one linear map.`] };

  /* ---------- Randomisation: a coin drops each person into a group, and the groups end up alike ---------- */
  SIM.rand = { title: "Chance decides, then each customer goes into a box", h: 420,
    init(r, U, o = {}) { return { arms: o.arms || [["No email", "#8a8178"], ["Men's email", ACC], ["Women's email", OR]], N: o.N || 64000, p1: o.p1 ?? .5, f1: o.f1 || "new customers", f2: o.f2 || "average past spend", draw2: o.draw2 || (rr => Math.exp(rr.normal(5.2, .9))), fmt2: o.fmt2 || (v => "$" + Math.round(v)), n: [0, 0, 0], a: [0, 0, 0], b: [0, 0, 0], q: 0, face: -1, spin: 0, queue: Array.from({ length: 6 }, () => ({ f: r.u() < (o.p1 ?? .5) })) }; },
    btns: [["Flip one coin", s => { s.q++; }, true], ["Flip five", s => { s.q += 5; }], [s => `Flip all ${s.N.toLocaleString()}`, s => { s.q += s.N - s.n.reduce((a, b) => a + b, 0) - s.q; s.fast = 1; }], ["Start again", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, bulk => { const tot = s.n.reduce((a, b) => a + b, 0); if (tot >= s.N) { s.q = 0; return; } const p = s.queue.shift() || { f: r.u() < s.p1 }; s.queue.push({ f: r.u() < s.p1 }); const v = s.draw2(r), k = r.int(3);
      const add = () => { s.n[k]++; s.a[k] += p.f ? 1 : 0; s.b[k] += v; }; if (bulk) add(); else { s.face = k; s.spin = 1; const g = geoR(k); fly(s, 230, 200, g.x + g.w / 2, 300, { col: s.arms[k][1], r: 6, d: .55, delay: .35, arc: 70, land: add }); } }, .6); if (s.spin > 0) s.spin -= dt * 2.5; },
    draw(c, s) { G.cap(c, "Next customers", 40, 60); s.queue.forEach((p, i) => { G.dot(c, 70, 90 + i * 36, 9, "#b9b2a8"); if (p.f) G.ring(c, 70, 90 + i * 36, 13, TX, 1.5); });
      G.txt(c, "ring = " + s.f1.replace(/s$/, ""), 40, 330, { s: 11, c: DIM });
      const sq = Math.abs(Math.cos(s.spin * Math.PI * 3)); c.save(); c.translate(230, 200 - Math.sin(Math.max(0, s.spin) * Math.PI) * 50); c.scale(1, s.spin > 0 ? Math.max(.1, sq) : 1); G.dot(c, 0, 0, 34, s.face >= 0 ? s.arms[s.face][1] : "#e6e0d6"); G.ring(c, 0, 0, 28, "#fff", 2, .6); c.restore();
      G.cap(c, "Chance decides", 230, 262, { a: "center" }); G.txt(c, "one in three each", 230, 280, { s: 11, c: DIM, a: "center" });
      s.arms.forEach((A, k) => { const g = geoR(k); G.rr(c, g.x, 46, g.w, 284, 8, "#fffdf9", A[1], 1, 1.6); G.cap(c, A[0], g.x + g.w / 2, 36, { c: A[1], a: "center" });
        const cols = Math.floor((g.w - 12) / 7), rows = Math.floor(270 / 7), cap = cols * rows, per = Math.max(1, Math.ceil(s.n[k] / cap)), shown = Math.floor(s.n[k] / per); for (let i = 0; i < shown; i++) G.dot(c, g.x + 8 + (i % cols) * 7, 322 - Math.floor(i / cols) * 7, 2.4, A[1]);
        G.big(c, s.n[k].toLocaleString(), g.x + g.w / 2, 364, TX, 24, "center"); G.txt(c, s.n[k] ? `${s.f1}: ${pct(s.a[k] / s.n[k])}` : "–", g.x + g.w / 2, 384, { s: 11, c: DIM, a: "center" }); G.txt(c, s.n[k] ? `${s.f2.replace(/^average /, "")}: ${s.fmt2(s.b[k] / s.n[k])}` : "", g.x + g.w / 2, 400, { s: 11, c: DIM, a: "center" }); if (per > 1) G.txt(c, `1 dot = ${per}`, g.x + g.w - 6, 60, { s: 10, c: DIM, a: "right" }); }); },
    read: s => { const ok = s.n.every(v => v > 0), sh = s.n.map((v, k) => s.a[k] / v), mb = s.n.map((v, k) => s.b[k] / v), tot = s.n.reduce((a, b) => a + b, 0);
      return [[tot.toLocaleString(), "Assigned"], [ok ? (100 * (Math.max(...sh) - Math.min(...sh))).toFixed(1) + " pts" : "–", `Largest gap: ${s.f1}`, ACC], [ok ? s.fmt2(Math.max(...mb) - Math.min(...mb)) : "–", `Largest gap: ${s.f2}`, OR]]; },
    cap: "Each person arrives with their own history. The coin knows none of it. Flip a few and the boxes differ; flip them all and both gaps shrink toward zero: the groups end up with the same mix of people, so any later difference must come from the treatment.",
    why: ["Why do the boxes become equal?", String.raw`Each box's share is a sample mean, so its standard error shrinks like \(1/\sqrt{n}\). With \(n\approx21{,}000\) per box, a share of 0.5 has SE \(\sqrt{0.25/21000}\approx0.003\): gaps of a fraction of a point are all chance can make.`] };
  function geoR(k) { const x0 = 330, w = (930 - x0) / 3 - 12; return { x: x0 + k * (w + 12), w }; }
})();
