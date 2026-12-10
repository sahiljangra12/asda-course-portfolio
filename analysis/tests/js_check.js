/* Browser code vs Python: run `node analysis/tests/js_check.js` from the repository root.
   Loads the site's stats.js and ml.js and checks them against numbers written by the Python analysis scripts. */
global.window = global; const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../.."), J = f => fs.readFileSync(path.join(ROOT, "docs/assets/js", f), "utf8"), DATA = f => JSON.parse(fs.readFileSync(path.join(ROOT, "docs/assets/data", f)));
eval(J("stats.js")); global.S = window.S; eval(J("ml.js")); const ML = window.ML;
let fails = 0; const check = (name, ok, detail) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const close = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. Lasso: coordinate descent reproduces scikit-learn on the Office data (alpha = 0.0811131, standardised X)
{ const d = DATA("office.json"), X = d.cols.imdb_rating.map((_, i) => d.names.map(k => d.cols[k][i])), y = d.cols.imdb_rating;
  const m = ML.fitReg(X, y, S.range(0, y.length - 1), "lasso", 0.0811131), nz = m.beta.filter(b => Math.abs(b) > 1e-10).length, mi = m.beta[d.names.indexOf("character: Michael")];
  check("lasso keeps the same 9 predictors as scikit-learn", nz === 9, `${nz} nonzero`);
  check("lasso coefficient for Michael matches scikit-learn (0.09585)", close(mi, 0.09585, 2e-5), mi.toFixed(5)); }

// 2. OLS: the browser's least squares equals the Python fit of Abrams' law (P01)
{ const d = DATA("p01.json"), R = DATA("p01_results.json"), c = d.cols, tr = R.train;
  const X = tr.map(i => { const b = c.cement[i] + c.blast_furnace_slag[i] + c.fly_ash[i], l = Math.log(c.age[i] / 28); return [1, c.water[i] / b, l, l * l, c.blast_furnace_slag[i] / b, c.fly_ash[i] / b]; });
  const f = S.ols(X, tr.map(i => Math.log(c.compressive_strength[i])));
  check("OLS coefficients match Python (P01)", f.beta.every((b, j) => close(b, R.abrams.beta[j], 2e-3)), f.beta.map(v => v.toFixed(3)).join(", "));
  check("OLS standard errors match Python (P01)", f.se.every((s, j) => close(s, R.abrams.se[j], 2e-3))); }

// 3. Two-proportion comparison and Beta posterior inputs (P04)
{ const d = DATA("p04.json"), R = DATA("p04_results.json"), c = d.cells, sum = (arm, k) => c[k].reduce((a, v, i) => a + (c.arm[i] === arm ? v : 0), 0);
  const p1 = sum("mens", "conv") / sum("mens", "n"), p0 = sum("none", "conv") / sum("none", "n");
  check("purchase-rate difference matches Python (P04)", close(100 * (p1 - p0), +R.numbers.CMDiff, 0.006), (100 * (p1 - p0)).toFixed(3)); }

// 4. Welch interval from raw scores (P06, kindergarten)
{ const d = DATA("p06.json"), R = DATA("p06_results.json"), g = d.grades.k, sc = g.read.map((v, i) => (v + g.math[i]) / 2), a = sc.filter((_, i) => g.cls[i] === 0), b = sc.filter((_, i) => g.cls[i] === 1);
  const diff = S.mean(a) - S.mean(b); check("small-class difference matches Python (P06)", close(diff, R.grades.k.small.diff, 1e-6), diff.toFixed(3)); }

// 5. Logistic regression by IRLS recovers known coefficients on simulated data
{ const r = S.rng(1), X = [], y = []; for (let i = 0; i < 4000; i++) { const x = [r.normal(), r.normal()]; X.push(x); y.push(r.u() < ML.sigmoid(0.5 + 1.5 * x[0] - x[1]) ? 1 : 0); }
  const m = ML.logistic(X, y); check("logistic MLE recovers (0.5, 1.5, -1)", close(m.w[0], 0.5, 0.12) && close(m.w[1], 1.5, 0.15) && close(m.w[2], -1, 0.12), m.w.map(v => v.toFixed(2)).join(", ")); }

// 6. AUC equals the Mann-Whitney probability on a small example
{ const auc = ML.auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]); check("AUC of a worked example is 0.75", close(auc, 0.75, 1e-12)); }

console.log(fails ? `${fails} check(s) failed` : "all browser checks passed"); process.exit(fails ? 1 : 0);
