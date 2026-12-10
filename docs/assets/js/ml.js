/* Lectures 14 to 18 in code: standardisation, K-fold splits, ridge, lasso by coordinate descent,
   logistic regression by Newton's method (IRLS) and a one-hidden-layer network for XOR.
   Objectives follow the scikit-learn conventions used in the course notebooks:
     ridge  min ||y - b0 - Xb||^2 + lam ||b||_2^2
     lasso  min (1/2n) ||y - b0 - Xb||^2 + lam ||b||_1
   The intercept is never penalised; predictors are standardised with the population SD (Lecture 17). */
(function () {
  const ML = {};

  /* Column means and SDs (divide by n, as in Lecture 17) from the rows in idx. */
  ML.scaler = (X, idx) => { const p = X[0].length, n = idx.length, mu = new Array(p).fill(0), sd = new Array(p).fill(0);
    for (const i of idx) for (let j = 0; j < p; j++) mu[j] += X[i][j] / n;
    for (const i of idx) for (let j = 0; j < p; j++) sd[j] += (X[i][j] - mu[j]) ** 2 / n;
    for (let j = 0; j < p; j++) sd[j] = Math.sqrt(sd[j]) || 1; return { mu, sd, apply: r => r.map((v, j) => (v - mu[j]) / sd[j]) }; };

  /* Deterministic shuffled K-fold labels. */
  ML.folds = (n, K, seed = 1) => { const r = S.rng(seed), idx = S.range(0, n - 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r.u() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } const f = new Array(n); idx.forEach((v, k) => f[v] = k % K); return f; };

  /* Ridge on standardised Z (rows) with centred y: (Z'Z + lam I)^-1 Z'y. */
  ML.ridge = (Z, y, lam) => { const p = Z[0].length, n = Z.length, ybar = S.mean(y), A = Array.from({ length: p }, () => new Array(p).fill(0)), b = new Array(p).fill(0);
    for (let i = 0; i < n; i++) { const z = Z[i], e = y[i] - ybar; for (let j = 0; j < p; j++) { b[j] += z[j] * e; for (let k = j; k < p; k++) A[j][k] += z[j] * z[k]; } }
    for (let j = 0; j < p; j++) { A[j][j] += lam; for (let k = 0; k < j; k++) A[j][k] = A[k][j]; }
    return { b0: ybar, beta: S.matVec(S.inv(A), b) }; };

  /* Lasso by cyclic coordinate descent with soft thresholding. warm: starting beta. */
  ML.lasso = (Z, y, lam, warm, iters = 400) => { const n = Z.length, p = Z[0].length, ybar = S.mean(y), beta = warm ? warm.slice() : new Array(p).fill(0), r = y.map(v => v - ybar), col2 = new Array(p).fill(0);
    for (let i = 0; i < n; i++) { let f = 0; for (let j = 0; j < p; j++) { f += Z[i][j] * beta[j]; col2[j] += Z[i][j] ** 2; } r[i] -= f; }
    for (let it = 0; it < iters; it++) { let dmax = 0;
      for (let j = 0; j < p; j++) { if (!col2[j]) continue; let rho = 0; for (let i = 0; i < n; i++) rho += Z[i][j] * r[i]; rho = rho / n + beta[j] * col2[j] / n;
        const nb = Math.sign(rho) * Math.max(Math.abs(rho) - lam, 0) / (col2[j] / n), d = nb - beta[j]; if (d) { for (let i = 0; i < n; i++) r[i] -= d * Z[i][j]; beta[j] = nb; dmax = Math.max(dmax, Math.abs(d)); } }
      if (dmax < 1e-7) break; }
    return { b0: ybar, beta }; };

  ML.predict = (m, Z) => Z.map(z => z.reduce((a, v, j) => a + v * m.beta[j], m.b0));

  /* Fit (ols | ridge | lasso) on the rows in tr, scaling inside the training rows only. */
  ML.fitReg = (X, y, tr, kind, lam, warm) => { const sc = ML.scaler(X, tr), Z = tr.map(i => sc.apply(X[i])), yy = tr.map(i => y[i]);
    const m = kind === "lasso" ? ML.lasso(Z, yy, lam, warm) : ML.ridge(Z, yy, kind === "ridge" ? lam : 1e-9); m.sc = sc; m.pred = rows => ML.predict(m, rows.map(sc.apply)); return m; };

  /* K-fold CV mean squared error for a list of lambdas (one regularisation path per fold, warm-started). */
  ML.cvPath = (X, y, kind, lams, K = 5, seed = 1, rows) => { rows = rows || S.range(0, X.length - 1); const fo = ML.folds(rows.length, K, seed), sse = lams.map(() => 0), sse2 = lams.map(() => new Array(K).fill(0));
    for (let k = 0; k < K; k++) { const tr = rows.filter((_, i) => fo[i] !== k), te = rows.filter((_, i) => fo[i] === k); let warm = null;
      lams.forEach((l, li) => { const m = ML.fitReg(X, y, tr, kind, l, warm); warm = m.beta; const p = m.pred(te.map(i => X[i])); te.forEach((i, t) => { const e = (y[i] - p[t]) ** 2; sse[li] += e; sse2[li][k] += e / te.length; }); }); }
    return lams.map((l, li) => { const m = sse[li] / rows.length, fm = sse2[li], se = S.sd(fm) / Math.sqrt(K); return { lam: l, mse: m, se }; }); };

  ML.rmse = (a, b) => Math.sqrt(S.mean(a.map((v, i) => (v - b[i]) ** 2)));
  ML.r2 = (y, p) => { const m = S.mean(y); return 1 - S.sum(y.map((v, i) => (v - p[i]) ** 2)) / S.sum(y.map(v => (v - m) ** 2)); };

  ML.sigmoid = z => z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));

  /* Logistic regression by Newton-Raphson (IRLS). Z: rows of predictors (no intercept column). lam: L2 penalty on slopes. */
  ML.logistic = (Z, y, lam = 0, iters = 30, wt) => { const n = Z.length, p = Z[0].length + 1, w = new Array(p).fill(0); let ll = 0;
    for (let it = 0; it < iters; it++) { const g = new Array(p).fill(0), H = Array.from({ length: p }, () => new Array(p).fill(0)); ll = 0;
      for (let i = 0; i < n; i++) { const x = [1, ...Z[i]]; let eta = 0; for (let j = 0; j < p; j++) eta += w[j] * x[j]; const pi = ML.sigmoid(eta), q = wt ? wt[i] : 1, v = q * Math.max(pi * (1 - pi), 1e-10), yi = y[i];
        ll += q * (yi * Math.log(Math.max(pi, 1e-300)) + (1 - yi) * Math.log(Math.max(1 - pi, 1e-300)));
        for (let j = 0; j < p; j++) { g[j] += q * (yi - pi) * x[j]; for (let k = j; k < p; k++) H[j][k] += v * x[j] * x[k]; } }
      for (let j = 1; j < p; j++) { g[j] -= lam * w[j]; H[j][j] += lam; } for (let j = 0; j < p; j++) for (let k = 0; k < j; k++) H[j][k] = H[k][j];
      for (let j = 0; j < p; j++) H[j][j] += 1e-9; const step = S.matVec(S.inv(H), g); let mx = 0; for (let j = 0; j < p; j++) { w[j] += step[j]; mx = Math.max(mx, Math.abs(step[j])); } if (mx < 1e-8) break; }
    const se = (() => { try { const H = Array.from({ length: p }, () => new Array(p).fill(0)); for (let i = 0; i < n; i++) { const x = [1, ...Z[i]], pi = ML.sigmoid(x.reduce((a, v, j) => a + v * w[j], 0)), v = (wt ? wt[i] : 1) * pi * (1 - pi); for (let j = 0; j < p; j++) for (let k = 0; k < p; k++) H[j][k] += v * x[j] * x[k]; } for (let j = 1; j < p; j++) H[j][j] += lam; const I = S.inv(H); return I.map((r, j) => Math.sqrt(Math.max(r[j], 0))); } catch (e) { return w.map(() => NaN); } })();
    return { w, se, ll, prob: z => ML.sigmoid(w[0] + z.reduce((a, v, j) => a + v * w[j + 1], 0)) }; };

  /* Confusion counts and accuracy at threshold c. */
  ML.confusion = (y, p, c = 0.5) => { let tp = 0, fp = 0, tn = 0, fn = 0; y.forEach((v, i) => { const h = p[i] >= c; if (h && v) tp++; else if (h) fp++; else if (v) fn++; else tn++; }); return { tp, fp, tn, fn, acc: (tp + tn) / y.length, tpr: tp / Math.max(1, tp + fn), fpr: fp / Math.max(1, fp + tn), prec: tp / Math.max(1, tp + fp) }; };

  /* Area under the ROC curve via the rank (Mann-Whitney) formula. */
  ML.auc = (y, p) => { const idx = p.map((v, i) => i).sort((a, b) => p[a] - p[b]); let rank = 0, sumPos = 0, nPos = 0; const ranks = new Array(p.length);
    for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && p[idx[j + 1]] === p[idx[i]]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) ranks[idx[k]] = rk; i = j + 1; }
    y.forEach((v, i) => { if (v) { sumPos += ranks[i]; nPos++; } }); const nNeg = y.length - nPos; return (sumPos - nPos * (nPos + 1) / 2) / (nPos * nNeg); };

  ML.roc = (y, p) => { const ts = S.linspace(1, 0, 101); return ts.map(t => { const c = ML.confusion(y, p, t); return { x: c.fpr, y: c.tpr, t }; }); };

  /* A one-hidden-layer network (tanh hidden units, sigmoid output) trained by full-batch gradient descent with momentum. */
  ML.mlp = (X, y, m, seed = 1, epochs = 3000, lr = 0.5) => { const r = S.rng(seed), d = X[0].length, A = Array.from({ length: m }, () => S.range(0, d).map(() => r.normal(0, 1))), c = S.range(1, m).map(() => r.normal(0, 1)); let c0 = 0;
    const vA = A.map(a => a.map(() => 0)), vc = c.map(() => 0); let vc0 = 0; const n = X.length, mom = 0.9;
    const fwd = x => { const h = A.map(a => Math.tanh(a[0] + x.reduce((s, v, j) => s + v * a[j + 1], 0))); return { h, p: ML.sigmoid(c0 + h.reduce((s, v, k) => s + v * c[k], 0)) }; };
    for (let ep = 0; ep < epochs; ep++) { const gA = A.map(a => a.map(() => 0)), gc = c.map(() => 0); let gc0 = 0;
      for (let i = 0; i < n; i++) { const { h, p } = fwd(X[i]), e = p - y[i]; gc0 += e; for (let k = 0; k < m; k++) { gc[k] += e * h[k]; const dh = e * c[k] * (1 - h[k] * h[k]); gA[k][0] += dh; for (let j = 0; j < d; j++) gA[k][j + 1] += dh * X[i][j]; } }
      vc0 = mom * vc0 - lr * gc0 / n; c0 += vc0; for (let k = 0; k < m; k++) { vc[k] = mom * vc[k] - lr * gc[k] / n; c[k] += vc[k]; for (let j = 0; j <= d; j++) { vA[k][j] = mom * vA[k][j] - lr * gA[k][j] / n; A[k][j] += vA[k][j]; } } }
    let ll = 0; X.forEach((x, i) => { const p = fwd(x).p; ll += y[i] ? Math.log(Math.max(p, 1e-12)) : Math.log(Math.max(1 - p, 1e-12)); });
    return { A, c, c0, ll, prob: x => fwd(x).p }; };

  /* Lazy JSON loader with cache. */
  const cache = {};
  ML.load = name => cache[name] || (cache[name] = fetch(`assets/data/${name}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));

  window.ML = ML;
})();
