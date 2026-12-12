/* Code space: real Python (Pyodide + NumPy, served from this site) running in the browser.
   CODE.mount(box, { code, title }) puts an editor, a Run button, printed output and charts on the page.
   Python helpers available in every cell: hist(), line(), scatter(), bar(), load("p07"). */
(function () {
  const BASE = "assets/vendor/pyodide/"; let py = null, loading = null, target = null;
  const PRELUDE = `
import numpy as np, json, js
rng = np.random.default_rng(0)
def _a(v): return [float(q) for q in np.asarray(v, dtype=float).ravel()]
def hist(data, bins=30, title="", xlabel="value"):
    """Histogram of a list or array."""
    js._asda_plot(json.dumps({"kind": "hist", "data": _a(data), "bins": int(bins), "title": title, "xlabel": xlabel}))
def line(x, y=None, title="", xlabel="x", ylabel="y"):
    """Line chart. line(y) uses 0, 1, 2, ... for x."""
    if y is None: x, y = np.arange(len(x)), x
    js._asda_plot(json.dumps({"kind": "line", "x": _a(x), "y": _a(y), "title": title, "xlabel": xlabel, "ylabel": ylabel}))
def scatter(x, y, fit=False, title="", xlabel="x", ylabel="y"):
    """Scatter plot; fit=True adds the least-squares line."""
    js._asda_plot(json.dumps({"kind": "scatter", "x": _a(x), "y": _a(y), "fit": bool(fit), "title": title, "xlabel": xlabel, "ylabel": ylabel}))
def bar(labels, values, title="", ylabel="value"):
    """Bar chart of values with text labels."""
    js._asda_plot(json.dumps({"kind": "bar", "labels": [str(l) for l in labels], "values": _a(values), "title": title, "ylabel": ylabel}))
def load(name):
    """Load one of the site's datasets (for example load("p07")) as a dict of NumPy arrays."""
    d = json.loads(js._asda_data(name))
    cols = d.get("cols", d)
    return {k: np.array(v) for k, v in cols.items() if isinstance(v, list)}
`;
  const C = () => window.Chart && Chart.C, esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  window._asda_plot = json => { if (!target) return; const o = JSON.parse(json), el = document.createElement("div"); el.className = "codeplot"; target.appendChild(el); const c = C(); let spec;
    if (o.kind === "hist") { const lo = Math.min(...o.data), hi = Math.max(...o.data), k = Math.max(1, o.bins), w = (hi - lo) / k || 1, cnt = new Array(k).fill(0); o.data.forEach(v => { cnt[Math.min(k - 1, Math.floor((v - lo) / w))]++; }); spec = { h: 280, x: { label: o.xlabel }, y: { label: "count", zero: true }, layers: [{ type: "bars", data: cnt.map((y, i) => ({ x: lo + (i + .5) * w, y })), width: w, color: c.blue }] }; }
    else if (o.kind === "line") spec = { h: 280, x: { label: o.xlabel }, y: { label: o.ylabel }, layers: [{ type: "line", data: o.x.map((x, i) => ({ x, y: o.y[i] })), color: c.blue }] };
    else if (o.kind === "scatter") { const L = [{ type: "dots", data: o.x.map((x, i) => ({ x, y: o.y[i] })), color: c.blue, r: 3, opacity: .55, ring: false }]; if (o.fit && o.x.length > 1) { const n = o.x.length, mx = o.x.reduce((a, b) => a + b, 0) / n, my = o.y.reduce((a, b) => a + b, 0) / n, b = o.x.reduce((t, x, i) => t + (x - mx) * (o.y[i] - my), 0) / o.x.reduce((t, x) => t + (x - mx) ** 2, 0), x0 = Math.min(...o.x), x1 = Math.max(...o.x); L.push({ type: "line", data: [{ x: x0, y: my + b * (x0 - mx) }, { x: x1, y: my + b * (x1 - mx) }], color: c.ink }); } spec = { h: 300, x: { label: o.xlabel }, y: { label: o.ylabel }, layers: L }; }
    else { spec = { h: 280, x: { label: "", domain: [.3, o.values.length + .7], ticks: o.values.map((_, i) => i + 1), format: v => o.labels[Math.round(v) - 1] || "" }, y: { label: o.ylabel, zero: true }, layers: [{ type: "bars", data: o.values.map((y, i) => ({ x: i + 1, y })), width: .7, color: c.blue }] }; }
    try { Chart.draw(el, { ...spec, title: o.title || undefined }); } catch (e) { el.textContent = "Could not draw the chart: " + e.message; } };
  const DS = {}; window._asda_data = name => { if (!DS[name]) throw new Error(`Dataset "${name}" is not loaded. Use a name like "p07".`); return DS[name]; };
  function ensure(status) { if (py) return Promise.resolve(py); if (loading) return loading;
    loading = new Promise((res, rej) => { status("Loading Python… (about 10 seconds the first time)"); const s = document.createElement("script"); s.src = BASE + "pyodide.js"; s.onload = async () => { try { const p = await loadPyodide({ indexURL: BASE }); status("Loading NumPy…"); await p.loadPackage("numpy"); await p.runPythonAsync(PRELUDE); py = p; res(p); } catch (e) { loading = null; rej(e); } }; s.onerror = () => { loading = null; rej(new Error("Python could not be downloaded.")); }; document.head.appendChild(s); });
    return loading; }
  async function run(code, out, status) { out.innerHTML = ""; const pre = document.createElement("pre"); pre.className = "codeout"; out.appendChild(pre); const t0 = performance.now();
    try { const p = await ensure(status); for (const m of code.matchAll(/load\(\s*["']([a-z0-9_]+)["']\s*\)/g)) if (!DS[m[1]]) { status(`Loading dataset ${m[1]}…`); const r = await fetch(`assets/data/${m[1]}.json`); if (r.ok) DS[m[1]] = await r.text(); }
      status("Running…"); target = out; let buf = ""; p.setStdout({ batched: s => { buf += s + "\n"; } }); p.setStderr({ batched: s => { buf += s + "\n"; } });
      await new Promise(r => setTimeout(r, 20)); await p.runPythonAsync("rng = np.random.default_rng(0)\n" + code); pre.textContent = buf; if (!buf.trim() && !out.querySelector(".codeplot")) pre.textContent = "(no output: use print(...) to show a value)"; if (!buf.trim() && out.querySelector(".codeplot")) pre.remove();
      status(`Done in ${((performance.now() - t0) / 1000).toFixed(1)} s`, "ok"); }
    catch (e) { const msg = String(e.message || e), lines = msg.trim().split("\n"), i = lines.findIndex(l => /File "<exec>"/.test(l)); pre.textContent = (i >= 0 ? lines.slice(i).join("\n") : lines.slice(-4).join("\n")).replace(/File "<exec>", /g, ""); pre.classList.add("err"); status("There is an error in the code. Read the last line of the message.", "err"); }
    finally { target = null; } }
  function mount(box, opt) { const code0 = opt.code.trim() + "\n";
    box.innerHTML = `<div class="codecell"><div class="codebar"><span class="tag">Python</span><b>${opt.title || "Try it in code"}</b><span class="codestat" role="status"></span><button type="button" class="btn sm" data-reset>Reset</button><button type="button" class="btn sm solid" data-run>▶ Run<small>⌘/Ctrl + Enter</small></button></div>
      <div class="codeedit"><pre class="codenum" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Python code"></textarea></div><div class="coderes"><p class="codehint">${opt.hint || "Press Run. Then change a number and run it again."}</p></div></div>`;
    const ta = box.querySelector("textarea"), num = box.querySelector(".codenum"), out = box.querySelector(".coderes"), st = box.querySelector(".codestat"), runB = box.querySelector("[data-run]");
    const fit = () => { const n = ta.value.split("\n").length; num.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n"); ta.style.height = "auto"; ta.style.height = Math.max(120, ta.scrollHeight + 2) + "px"; };
    const status = (t, cls) => { st.textContent = t; st.className = "codestat" + (cls ? " " + cls : ""); };
    const go = async () => { if (runB.disabled) return; runB.disabled = true; await run(ta.value, out, status); runB.disabled = false; };
    ta.value = code0; fit(); ta.addEventListener("input", fit); runB.addEventListener("click", go); box.querySelector("[data-reset]").addEventListener("click", () => { ta.value = code0; fit(); out.innerHTML = `<p class="codehint">Code reset.</p>`; status(""); });
    ta.addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); } else if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); fit(); } });
    window.addEventListener("resize", () => box.isConnected && fit()); return { run: go }; }

  /* one short, runnable program per topic */
  const T = {
    1: ["Simulate the birthday problem", `people = 23
rooms = 10000
shared = 0
for _ in range(rooms):
    birthdays = rng.integers(0, 365, size=people)
    if len(set(birthdays)) < people:      # a repeat means two people share a day
        shared += 1
print("Share of rooms with a shared birthday:", shared / rooms)`],
    2: ["Bayes' rule by counting people", `n = 100000
sick = rng.random(n) < 0.01                 # 1% have the condition
positive = np.where(sick, rng.random(n) < 0.90, rng.random(n) < 0.09)
print("People who test positive:", positive.sum())
print("Of those, really sick:   ", (sick & positive).sum())
print("P(sick | positive) =", round((sick & positive).sum() / positive.sum(), 3))`],
    3: ["Binomial counts and their CDF", `k = rng.binomial(n=12, p=0.5, size=5000)     # successes in 12 tries, 5,000 times
print("mean:", k.mean(), " (theory n*p = 6)")
print("variance:", k.var().round(2), " (theory n*p*(1-p) = 3)")
print("P(X <= 4) =", (k <= 4).mean())
hist(k, bins=13, title="Successes in 12 tries", xlabel="k")`],
    4: ["The law of large numbers", `flips = rng.random(5000) < 0.5              # True = heads
running_share = np.cumsum(flips) / np.arange(1, 5001)
print("after 10 flips:  ", running_share[9])
print("after 100 flips: ", running_share[99])
print("after 5000 flips:", running_share[-1])
line(running_share, title="Running share of heads", xlabel="number of flips", ylabel="share of heads")`],
    5: ["The central limit theorem", `n = 30                                      # try 2, then 100
waits = rng.exponential(scale=4, size=(3000, n))   # skewed: mean 4 minutes
means = waits.mean(axis=1)                  # one average per sample
print("mean of the averages:", means.mean().round(2))
print("SD of the averages:  ", means.std().round(2), " (theory 4/sqrt(n) =", round(4 / n**0.5, 2), ")")
hist(means, bins=40, title="Averages of n waits", xlabel="minutes")`],
    6: ["Standardising scores", `sat, act = 1300, 28
z_sat = (sat - 1050) / 210
z_act = (act - 20.8) / 5.8
print("SAT 1300 is", round(z_sat, 2), "SDs above average")
print("ACT 28   is", round(z_act, 2), "SDs above average")
x = rng.normal(1050, 210, 2000)
z = (x - x.mean()) / x.std()
print("after standardising: mean", z.mean().round(3), " SD", z.std().round(3))`],
    7: ["How often does a 95% interval catch the truth?", `truth, n, polls = 0.50, 400, 2000
caught = 0
for _ in range(polls):
    p_hat = (rng.random(n) < truth).mean()
    se = (p_hat * (1 - p_hat) / n) ** 0.5
    if p_hat - 1.96 * se <= truth <= p_hat + 1.96 * se:
        caught += 1
print("Intervals that caught the truth:", caught / polls)`],
    8: ["A permutation test", `a = rng.normal(5.1, 2.4, 20)                # old design
b = rng.normal(6.4, 2.4, 20)                # new design
real_gap = b.mean() - a.mean()
both = np.concatenate([a, b])
gaps = []
for _ in range(5000):
    rng.shuffle(both)                       # shuffle the labels
    gaps.append(both[20:].mean() - both[:20].mean())
gaps = np.array(gaps)
print("real gap:", real_gap.round(2))
print("p-value: ", (np.abs(gaps) >= abs(real_gap)).mean())
hist(gaps, bins=40, title="Gaps made by luck alone", xlabel="gap")`],
    9: ["Bootstrap a median", `prices = np.array([215, 248, 262, 289, 305, 318, 340, 395, 520])
medians = [np.median(rng.choice(prices, size=len(prices), replace=True)) for _ in range(5000)]
print("median of the data:", np.median(prices))
print("bootstrap SE:      ", np.std(medians).round(1))
print("95% interval:      ", np.percentile(medians, [2.5, 97.5]))
hist(medians, bins=30, title="Medians of 5,000 resamples", xlabel="$ thousand")`],
    10: ["Maximum likelihood on a grid", `made, shots = 6, 8
p = np.linspace(0.01, 0.99, 99)
log_lik = made * np.log(p) + (shots - made) * np.log(1 - p)
print("The best p on the grid:", p[np.argmax(log_lik)].round(2), " (formula: made/shots =", made / shots, ")")
line(p, log_lik, title="Log-likelihood of 6 made out of 8", xlabel="p", ylabel="log-likelihood")`],
    11: ["Bayesian updating with a Beta prior", `a, b = 2, 2                                 # prior: Beta(2, 2)
reviews = rng.random(40) < 0.8              # True = happy diner
a_post = a + reviews.sum()
b_post = b + (~reviews).sum()
print("posterior: Beta(", a_post, ",", b_post, ")")
print("posterior mean:", round(a_post / (a_post + b_post), 3))
draws = rng.beta(a_post, b_post, 5000)
print("95% credible interval:", np.percentile(draws, [2.5, 97.5]).round(3))
hist(draws, bins=40, title="Posterior for the share of happy diners", xlabel="share")`],
    12: ["Least squares by hand", `x = rng.uniform(170, 235, 200)               # flipper length (mm)
y = -5781 + 49.7 * x + rng.normal(0, 390, 200)   # body mass (g)
slope = np.sum((x - x.mean()) * (y - y.mean())) / np.sum((x - x.mean())**2)
intercept = y.mean() - slope * x.mean()
print("slope:    ", slope.round(2), "g per mm")
print("intercept:", intercept.round(0))
resid = y - (intercept + slope * x)
print("R squared:", (1 - resid.var() / y.var()).round(3))
scatter(x, y, fit=True, xlabel="flipper (mm)", ylabel="mass (g)")`],
    13: ["One point can move a line", `x = rng.uniform(0, 10, 24); y = 2 + 0.8 * x + rng.normal(0, 1, 24)
slope = lambda x, y: np.polyfit(x, y, 1)[0]
print("slope without the extra point:", slope(x, y).round(3))
x2, y2 = np.append(x, 22), np.append(y, 4)   # far out in x, far from the trend
print("slope with it:                ", slope(x2, y2).round(3))
scatter(x2, y2, fit=True, title="One high-leverage point")`],
    14: ["Training error against test error", `f = lambda x: np.sin(2 * np.pi * x)
x_tr, x_te = rng.random(15), rng.random(200)
y_tr, y_te = f(x_tr) + rng.normal(0, .35, 15), f(x_te) + rng.normal(0, .35, 200)
degrees = range(1, 10)
train, test = [], []
for d in degrees:
    c = np.polyfit(x_tr, y_tr, d)
    train.append(np.mean((np.polyval(c, x_tr) - y_tr)**2))
    test.append(np.mean((np.polyval(c, x_te) - y_te)**2))
    print("degree", d, " train", round(train[-1], 3), " test", round(test[-1], 3))
bar(list(degrees), test, title="Test error by polynomial degree", ylabel="test error")`],
    15: ["AIC and BIC", `n = 100
X = rng.normal(size=(n, 8))
y = 3 * X[:, 0] + 2 * X[:, 1] + 1.5 * X[:, 2] + rng.normal(0, 3, n)   # only 3 matter
for k in range(0, 9):
    A = np.column_stack([np.ones(n), X[:, :k]])
    rss = np.sum((y - A @ np.linalg.lstsq(A, y, rcond=None)[0])**2)
    params = k + 2                           # coefficients + the variance
    aic = n * np.log(rss / n) + 2 * params
    bic = n * np.log(rss / n) + params * np.log(n)
    print("predictors", k, " AIC", aic.round(1), " BIC", bic.round(1))`],
    16: ["Ridge shrinks coefficients", `n = 60
X = rng.normal(size=(n, 2)); X[:, 1] = X[:, 0] + 0.1 * rng.normal(size=n)   # two near-copies
y = X[:, 0] + X[:, 1] + rng.normal(0, 1, n)
for lam in [0, 1, 10, 100]:
    beta = np.linalg.solve(X.T @ X + lam * np.eye(2), X.T @ y)
    print("lambda", lam, " coefficients", beta.round(2))`],
    17: ["Shrinking batting averages", `true = rng.normal(0.265, 0.028, 12)          # 12 players' real ability
raw = rng.binomial(45, true) / 45            # averages after 45 at-bats
shrunk = raw.mean() + 0.3 * (raw - raw.mean())   # pull 70% of the way to the mean
err = lambda est: np.sqrt(np.mean((est - true)**2))
print("error of raw averages:   ", err(raw).round(4))
print("error of shrunk averages:", err(shrunk).round(4))`],
    18: ["Logistic regression by gradient ascent", `hours = rng.uniform(0, 10, 200)
passed = rng.random(200) < 1 / (1 + np.exp(-(-4 + 0.8 * hours)))
b0, b1 = 0.0, 0.0
for step in range(20000):
    p = 1 / (1 + np.exp(-(b0 + b1 * hours)))
    b0 += 0.05 * np.mean(passed - p)
    b1 += 0.05 * np.mean((passed - p) * hours)
print("b0:", round(b0, 2), " b1:", round(b1, 2), " (truth: -4 and 0.8)")
print("each extra hour multiplies the odds by", round(float(np.exp(b1)), 2))`],
    19: ["Sensitivity, specificity and the threshold", `sick = np.arange(200) < 60
score = 1 / (1 + np.exp(-np.where(sick, rng.normal(1.4, 1.2, 200), rng.normal(-1.4, 1.2, 200))))
for c in [0.25, 0.5, 0.75]:
    flag = score >= c
    tp, fp = (flag & sick).sum(), (flag & ~sick).sum()
    fn, tn = (~flag & sick).sum(), (~flag & ~sick).sum()
    print("threshold", c, " sensitivity", round(tp / (tp + fn), 2), " specificity", round(tn / (tn + fp), 2), " precision", round(tp / (tp + fp), 2))`],
    20: ["A tiny neural network for XOR-like data", `X = rng.uniform(-1, 1, (200, 2)); y = (X[:, 0] * X[:, 1] > 0).astype(float)   # same sign -> 1
W1 = rng.normal(0, 1, (2, 4)); b1 = np.zeros(4); W2 = rng.normal(0, 1, 4); b2 = 0.0
for step in range(4000):
    h = np.tanh(X @ W1 + b1)                 # hidden layer
    p = 1 / (1 + np.exp(-(h @ W2 + b2)))     # output
    e = p - y
    gh = np.outer(e, W2) * (1 - h**2)
    W2 -= 0.5 * h.T @ e / 200; b2 -= 0.5 * e.mean()
    W1 -= 0.5 * X.T @ gh / 200; b1 -= 0.5 * gh.mean(axis=0)
print("accuracy with 4 hidden neurons:", ((p > 0.5) == y).mean())`]
  };
  const EXTRA = [["Explore a real dataset", `cars = load("p07")                          # the Auto MPG data
print(list(cars.keys()))
weight = cars["weight"] / 1000              # thousand pounds
gallons = 100 / cars["mpg"]                 # gallons per 100 miles
slope, intercept = np.polyfit(weight, gallons, 1)
print("each extra 1,000 lb costs", slope.round(2), "gallons per 100 miles")
scatter(weight, gallons, fit=True, xlabel="weight (1,000 lb)", ylabel="gallons per 100 miles")`], ["A blank page", `# Write any Python here. NumPy is available as np.
x = rng.normal(0, 1, 1000)
print("mean:", x.mean().round(3), " SD:", x.std().round(3))
hist(x, title="1,000 draws from a normal distribution")`]];
  window.CODE = { mount, T, EXTRA };
})();
