/* Extra interactivity for the dataset pages: predict-before-you-look challenges,
   a draw-a-digit pad (P08) and a 3-D point-cloud viewer for the bunny (P10). */
(function () {
  const N = R => new Proxy({}, { get: (_, k) => { const v = R && R.numbers && R.numbers[k]; return v == null ? NaN : +String(v).replace(/,/g, "").replace(/[^0-9.\-eE]/g, ""); } });
  const f = (v, d) => (+v).toFixed(d), tex = s => `\\(${s}\\)`;

  /* ---------- predict first ---------- */
  const PREDICT = {
    p01: { q: "Add 0.1 to a mix's water-binder ratio. By how much does its predicted strength fall?", min: 0, max: 60, step: 1, start: 10, unit: "%", d: 0, ans: R => N(R).PctTenth,
      why: R => `Abrams' law fits ${tex("\\log f = \\beta_0 + \\beta_1\\,(w/b) + \\dots")} with ${tex("\\hat\\beta_1 = " + N(R).BWB)}. In words: log strength falls in a straight line as the ratio rises. Adding 0.1 multiplies strength by ${tex(`e^{0.1\\hat\\beta_1} = e^{${f(0.1 * N(R).BWB, 3)}} \\approx ${f(1 - N(R).PctTenth / 100, 2)}`)}, so about a quarter of the strength is lost.` },
    p02: { q: "Fitting airfoil noise against the Strouhal number: how many polynomial degrees does cross-validation choose?", min: 1, max: 10, step: 1, start: 3, unit: "", d: 0, ans: R => N(R).SDegCV,
      why: R => `Cross-validation picks the degree with the lowest held-out error, ${tex("\\mathrm{CV}(d)=\\tfrac1K\\sum_{k}\\mathrm{MSE}_k(d)")}: in words, the average error on the folds the model never saw. AIC (${N(R).SDegAIC}) and BIC (${N(R).SDegBIC}) agree on the same degree here, so the Strouhal curve really needs that much bend.` },
    p03: { q: "A random train/test split predicts carbon monoxide with an error of 0.47 mg/m³. Predicting later months instead, what error do you expect?", min: 0.2, max: 1.5, step: 0.01, start: 0.5, unit: " mg/m³", d: 2, ans: R => N(R).AllTime,
      why: R => `The error is ${tex("\\mathrm{RMSE}=\\sqrt{\\tfrac1n\\sum_i (y_i-\\hat y_i)^2}")}, the typical size of a miss. A random split lets the model see hours on both sides of every test hour; a time split only looks forward. The sensors drift, so the honest error is ${N(R).AllTime}, about ${f(N(R).AllTime / N(R).AllRand, 1)} times larger.` },
    p04: { q: "With no email, 0.57% of customers bought something. What share bought after the men's email?", min: 0.3, max: 3, step: 0.01, start: 0.8, unit: "%", d: 2, ans: R => N(R).ConvM,
      why: R => `The lift is ${tex("\\hat p_{\\text{email}}-\\hat p_{\\text{none}}")} = ${N(R).ConvM}% − ${N(R).ConvC}% = ${N(R).CMDiff} points, and the test statistic ${tex("z = (\\hat p_1-\\hat p_0)/\\mathrm{SE}")} = ${N(R).CMZ}: in words, the difference divided by the size of difference luck alone would make. Small in points, but it doubles the rate.` },
    p05: { q: "What share of all revenue comes from the biggest 1% of orders?", min: 1, max: 60, step: 0.5, start: 5, unit: "%", d: 1, ans: R => N(R).TopOne,
      why: R => `The share is ${tex("\\sum_{\\text{top }1\\%} x_i \\big/ \\sum_i x_i")}: the money in the biggest hundredth of orders divided by all the money. Order totals are very skewed (skewness ${N(R).Skew}), so the mean (£${N(R).Mean}) sits far above the median (£${N(R).Median}).` },
    p06: { q: "Kindergarten: how many standard deviations higher do pupils in small classes score than in regular classes?", min: 0, max: 1, step: 0.01, start: 0.5, unit: " SD", d: 2, ans: R => N(R).ESK,
      why: R => `The effect size is ${tex("d=(\\bar x_{\\text{small}}-\\bar x_{\\text{reg}})/s")}: the gap between the two averages measured in standard deviations. ${N(R).ESK} SD in kindergarten (${N(R).ESOne} in grade 1) is modest but real, and because classes were assigned at random it is causal.` },
    p07: { q: "Measured as gallons per 100 miles, how much of the variation in fuel use does car weight alone explain?", min: 0, max: 100, step: 1, start: 40, unit: "%", d: 0, ans: R => 100 * N(R).GRsqOne,
      why: R => `${tex("R^2 = 1-\\mathrm{RSS}/\\mathrm{TSS}")}: one minus the leftover spread divided by the total spread, i.e. the share of the variation the line accounts for. On the gallons scale weight alone gives ${N(R).GRsqOne}, because fuel used per mile grows in a straight line with the mass being moved.` },
    p08: { q: "Of the 45 pairs of digits, how many can a single logistic neuron separate with no mistakes on unseen images?", min: 0, max: 45, step: 1, start: 15, unit: " pairs", d: 0, ans: R => N(R).NPerfect,
      why: R => `One neuron draws a flat boundary ${tex("\\beta_0+\\boldsymbol\\beta^\\top\\mathbf x=0")} through 64-dimensional pixel space: in words, add up ink times weight and compare with zero. That alone is perfect for ${N(R).NPerfect} pairs; the hardest is ${R.numbers.WorstOne} (${N(R).WorstAccOne}%).` },
    p09: { q: "Ranking Kepler signals by the model's planet probability: guess the AUC (0.5 = coin flip, 1 = perfect).", min: 0.5, max: 1, step: 0.005, start: 0.65, unit: "", d: 3, ans: R => N(R).AUC,
      why: R => `${tex("\\mathrm{AUC}=P(\\hat p_{\\text{planet}}>\\hat p_{\\text{false positive}})")}: the chance that a randomly chosen real planet gets a higher score than a randomly chosen false positive. ${N(R).AUC} is good but far from perfect, from transit shape alone.` },
    p10: { q: "A Gaussian puts 39.3% of its points inside the 1-SD ellipse. What share of the bunny's points fall inside?", min: 0, max: 80, step: 0.5, start: 39, unit: "%", d: 1, ans: R => N(R).CovFrontOne,
      why: R => `Inside means ${tex("(\\mathbf x-\\bar{\\mathbf x})^\\top S^{-1}(\\mathbf x-\\bar{\\mathbf x})\\le 1")}: the distance from the centre, measured in standard deviations along each direction, is at most one. Only ${N(R).CovFrontOne}% qualify because the scan records a surface: the bunny is hollow, and its points pile up away from the centre.` }
  };
  const store = { get() { try { return JSON.parse(localStorage.getItem("asda-predict") || "{}"); } catch (e) { return {}; } }, set(o) { try { localStorage.setItem("asda-predict", JSON.stringify(o)); } catch (e) { } } };
  function predict(box, id, R, math) {
    const P = PREDICT[id]; if (!P) { box.remove(); return; } const ans = P.ans(R), fmt = v => f(v, P.d) + P.unit, pos = v => ((v - P.min) / (P.max - P.min) * 100).toFixed(2) + "%";
    const tally = () => { const s = store.get(), k = Object.keys(s).filter(x => PREDICT[x]); return k.length ? `Your predictions: ${k.filter(x => s[x] < 2).length} close of ${k.length} tried` : "Guess, then reveal"; };
    box.innerHTML = `<div class="ph"><h3>Before you look: make a prediction</h3><span class="score">${tally()}</span></div><p class="pq">${P.q}</p>
      <div class="prow"><div class="ctl"><label>Your guess<output>${fmt(P.start)}</output></label><input type="range" min="${P.min}" max="${P.max}" step="${P.step}" value="${P.start}"></div><button class="btn solid small" type="button">Reveal the answer</button></div><div class="res"></div>`;
    const inp = box.querySelector("input"), out = box.querySelector("output"), btn = box.querySelector("button"), res = box.querySelector(".res"); FX.fill(inp);
    inp.addEventListener("input", () => { out.textContent = fmt(+inp.value); });
    btn.addEventListener("click", () => { const g = +inp.value, err = Math.abs(g - ans) / (P.max - P.min), lvl = err < 0.05 ? 0 : err < 0.15 ? 1 : 2, s = store.get(); s[id] = Math.min(s[id] ?? 9, lvl); store.set(s);
      const head = ["Spot on.", "Close.", "Surprising, isn't it?"][lvl];
      res.innerHTML = `<div class="pline"><div class="axis"></div><div class="gap" style="left:${pos(g)};width:0"></div><div class="mk you" style="left:${pos(g)}">You ${fmt(g)}<i></i></div><div class="mk truth" style="left:${pos(g)}">Data ${fmt(ans)}<i></i></div><div class="ends"><span>${fmt(P.min)}</span><span>${fmt(P.max)}</span></div></div>
        <div class="verdict"><p><b>${head}</b>The data say <b>${fmt(ans)}</b>; you were ${lvl === 0 ? "within a whisker" : "off by " + fmt(Math.abs(g - ans)).replace(/^-/, "")}.</p><p>${P.why(R)}</p></div>`;
      math(res); requestAnimationFrame(() => requestAnimationFrame(() => { const a = Math.min(g, ans), b = Math.max(g, ans), gp = res.querySelector(".gap"); res.querySelector(".truth").style.left = pos(ans); gp.style.left = pos(a); gp.style.width = ((b - a) / (P.max - P.min) * 100) + "%"; }));
      box.querySelector(".score").textContent = tally(); btn.textContent = "Try again"; if (lvl === 0) { const r = btn.getBoundingClientRect(); FX.confetti(r.left + r.width / 2, r.top); } });
  }

  /* ---------- P08: draw a digit ---------- */
  function digits(box, d) {
    const X = d.y.map((_, i) => Array.from({ length: 64 }, (_, j) => parseInt(d.X[i * 64 + j], 32) / 16));
    box.innerHTML = `<div class="xgrid"><div><canvas class="pad" width="320" height="320" aria-label="Drawing pad"></canvas><div class="btnrow" style="margin-top:14px"><button class="btn small" data-a="clear" type="button">Clear</button><button class="btn small" data-a="real" type="button">Draw a real digit for me</button></div></div>
      <div><div class="row"><div><p class="clabel">The model sees</p><canvas class="mini" width="8" height="8"></canvas></div><div><p class="clabel">It reads</p><div class="guess">?</div></div></div><p class="clabel">Probability for each digit</p><div class="bars">${Array.from({ length: 10 }, (_, k) => `<div><b>${k}</b><span><i></i></span><em>–</em></div>`).join("")}</div><p class="st clabel" style="margin-top:14px">Draw a digit with your mouse or finger.</p></div></div>`;
    const cv = box.querySelector(".pad"), c = cv.getContext("2d"), mini = box.querySelector(".mini"), mc = mini.getContext("2d"), st = box.querySelector(".st"), bars = [...box.querySelectorAll(".bars div")], guess = box.querySelector(".guess");
    const clear = () => { c.fillStyle = "#04050b"; c.fillRect(0, 0, 320, 320); mc.clearRect(0, 0, 8, 8); guess.textContent = "?"; bars.forEach(b => { b.className = ""; b.querySelector("i").style.width = "0"; b.querySelector("em").textContent = "–"; }); }; clear();
    let models = null, training = null;
    const train = () => training || (training = new Promise(res => { const ms = []; st.textContent = "Training ten logistic neurons on 1,797 images…"; const step = k => { ms.push(ML.logistic(X, d.y.map(v => v === k ? 1 : 0), 1, 12)); st.textContent = `Training neuron ${k + 1} of 10…`; if (k < 9) setTimeout(() => step(k + 1), 0); else { models = ms; st.textContent = "Ten one-versus-rest neurons, ridge penalty λ = 1, trained in your browser."; res(); } }; setTimeout(() => step(0), 30); }));
    function features() { const img = c.getImageData(0, 0, 320, 320).data; let x0 = 320, y0 = 320, x1 = -1, y1 = -1; for (let y = 0; y < 320; y += 2) for (let x = 0; x < 320; x += 2) if (img[(y * 320 + x) * 4] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return null;
      const w = x1 - x0 + 2, h = y1 - y0 + 2, sc = Math.min(28 / h, 24 / w), t = document.createElement("canvas"); t.width = t.height = 32; const tc = t.getContext("2d"); tc.fillStyle = "#000"; tc.fillRect(0, 0, 32, 32); tc.imageSmoothingQuality = "high";
      tc.drawImage(cv, x0, y0, w, h, 16 - w * sc / 2, 16 - h * sc / 2, w * sc, h * sc); const b = tc.getImageData(0, 0, 32, 32).data, v = new Array(64).fill(0);
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (b[(y * 32 + x) * 4] > 90) v[Math.floor(y / 4) * 8 + Math.floor(x / 4)] += 1 / 16; return v; }
    async function classify() { const v = features(); if (!v) return; const id = mc.createImageData(8, 8); v.forEach((p, j) => { const g = Math.round(p * 255); id.data.set([g * 0.6, g * 0.75, g, 255], j * 4); }); mc.putImageData(id, 0, 0);
      await train(); const s = models.map(m => m.prob(v)), tot = s.reduce((a, b) => a + b, 0) || 1, pr = s.map(p => p / tot), best = pr.indexOf(Math.max(...pr));
      guess.textContent = best; bars.forEach((b, k) => { b.className = k === best ? "best" : ""; b.querySelector("i").style.width = (pr[k] * 100).toFixed(1) + "%"; b.querySelector("em").textContent = (pr[k] * 100).toFixed(0) + "%"; }); }
    let drawing = false, last = null, t = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * 320 / r.height]; };
    cv.addEventListener("pointerdown", e => { drawing = true; last = at(e); cv.setPointerCapture(e.pointerId); train(); });
    cv.addEventListener("pointermove", e => { if (!drawing) return; const p = at(e); c.strokeStyle = "#fff"; c.lineWidth = 24; c.lineCap = c.lineJoin = "round"; c.shadowColor = "#a5b4fc"; c.shadowBlur = 8; c.beginPath(); c.moveTo(...last); c.lineTo(...p); c.stroke(); c.shadowBlur = 0; last = p; clearTimeout(t); t = setTimeout(classify, 120); });
    const up = () => { if (drawing) { drawing = false; classify(); } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    box.querySelector('[data-a="clear"]').addEventListener("click", clear);
    box.querySelector('[data-a="real"]').addEventListener("click", () => { clear(); const i = Math.floor(Math.random() * X.length), r = X[i]; c.fillStyle = "#fff"; c.filter = "blur(10px)"; r.forEach((p, j) => { if (p > 0) { c.globalAlpha = Math.min(1, p * 1.6); c.fillRect(40 + (j % 8) * 30, 40 + Math.floor(j / 8) * 30, 30, 30); } }); c.globalAlpha = 1; c.filter = "none"; st.textContent = `A real ${d.y[i]} from the data (image ${i + 1}).`; classify(); });
  }

  /* ---------- P10: 3-D bunny ---------- */
  function jacobi(A) { const a = A.map(r => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let s = 0; s < 50; s++) { let p = 0, q = 1; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(a[i][j]) > Math.abs(a[p][q])) { p = i; q = j; } if (Math.abs(a[p][q]) < 1e-10) break;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), sn = Math.sin(th); for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - sn * y; a[k][q] = sn * x + c * y; } for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - sn * y; a[q][k] = sn * x + c * y; } for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - sn * y; V[k][q] = sn * x + c * y; } }
    return [0, 1, 2].map(i => ({ val: a[i][i], vec: [V[0][i], V[1][i], V[2][i]] })).sort((x, y) => y.val - x.val); }
  function bunny(box, d) {
    const V = d.V, n = V.length / 3, mu = [0, 1, 2].map(k => { let s = 0; for (let i = 0; i < n; i++) s += V[i * 3 + k]; return s / n; }), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < n; i++) { const x = [V[i * 3] - mu[0], V[i * 3 + 1] - mu[1], V[i * 3 + 2] - mu[2]]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += x[a] * x[b] / n; }
    const E = jacobi(C), P = new Float32Array(V.length); for (let i = 0; i < V.length; i++) P[i] = V[i] - mu[i % 3];
    box.innerHTML = `<div class="xgrid"><div><canvas class="cube" aria-label="Rotating 3-D scan of the Stanford bunny"></canvas><p class="legend3"><span>Drag to turn it; pinch or Ctrl + scroll to zoom.</span></p></div>
      <div><div class="controls" style="padding:16px 18px"><div class="ctl"><label>Colour by</label><select data-k="col"><option value="depth">Depth (near = bright)</option><option value="height">Height</option><option value="dist">Distance from centre in SDs</option></select></div>
      <div class="ctl checks"><div><label><input type="checkbox" data-k="axes" checked> Principal axes (±2 SD)</label><label><input type="checkbox" data-k="ell"> 1-SD ellipsoid</label><label><input type="checkbox" data-k="spin" checked> Spin</label></div></div></div>
      <div class="tiles" style="margin-top:12px">${E.map((e, k) => `<div class="tile"><div class="k">Axis ${k + 1} SD</div><div class="v">${Math.sqrt(e.val).toFixed(1)} mm</div><div class="s">${(100 * e.val / (E[0].val + E[1].val + E[2].val)).toFixed(0)}% of the variance</div></div>`).join("")}</div>
      <p class="note3">The axes are the eigenvectors of the 3 × 3 covariance matrix ${"\\(S\\)"}, each drawn two standard deviations long: ${"\\(S\\mathbf v_k=\\lambda_k\\mathbf v_k\\)"}, in words the directions in which the cloud spreads most, second most and least, with spread ${"\\(\\sqrt{\\lambda_k}\\)"}.</p></div></div>`;
    const cv = box.querySelector("canvas"), c = cv.getContext("2d"), st = { col: "depth", axes: true, ell: false, spin: true }; let yaw = 0.6, pitch = -0.25, zoom = 1, vy = 0, vp = 0, drag = null, raf, W, H, dead = false, dpr = Math.min(2, devicePixelRatio || 1);
    const Sinv = (() => { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; E.forEach(e => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a][b] += e.vec[a] * e.vec[b] / e.val; }); return M; })();
    const dist = new Float32Array(n); for (let i = 0; i < n; i++) { const x = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; let q = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) q += x[a] * Sinv[a][b] * x[b]; dist[i] = Math.sqrt(q); }
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }; size();
    const ramp = t => { t = Math.max(0, Math.min(1, t)); const s = [[34, 211, 238], [129, 140, 248], [232, 121, 249], [251, 146, 60]], u = t * 3, k = Math.min(2, Math.floor(u)), f2 = u - k; return s[k].map((v, j) => Math.round(v + (s[k + 1][j] - v) * f2)); };
    const LUT = Array.from({ length: 64 }, (_, i) => { const [r, g, b] = ramp(i / 63); return `rgb(${r},${g},${b})`; });
    function frame() { if (dead) return; if (!document.body.contains(cv)) { dead = true; return; }
      if (!drag) { yaw += vy; pitch += vp; vy *= 0.94; vp *= 0.94; if (st.spin && Math.abs(vy) < 0.002) yaw += 0.0045; }
      pitch = Math.max(-1.3, Math.min(1.3, pitch)); c.clearRect(0, 0, W, H); const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), sc = Math.min(W, H) / 190 * zoom, ox = W / 2, oy = H / 2 + 8, cam = 420;
      const proj = (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = cam / (cam - z2 * 0.9); return [ox + x1 * sc * k, oy - y1 * sc * k, z2, k]; };
      c.globalCompositeOperation = "lighter"; const buckets = Array.from({ length: 64 }, () => []);
      for (let i = 0; i < n; i++) { const [sx, sy2, z, k] = proj(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); const t = st.col === "depth" ? (z + 80) / 160 : st.col === "height" ? (P[i * 3 + 1] + 70) / 140 : dist[i] / 2.4; buckets[Math.max(0, Math.min(63, Math.floor(t * 63)))].push(sx, sy2, k); }
      buckets.forEach((b, j) => { if (!b.length) return; c.fillStyle = LUT[j]; c.globalAlpha = st.col === "depth" ? 0.25 + 0.55 * j / 63 : 0.55; for (let q = 0; q < b.length; q += 3) { const r = 1.15 * b[q + 2]; c.fillRect(b[q] - r / 2, b[q + 1] - r / 2, r, r); } });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      if (st.ell) { E.forEach((e, a) => { const u = E[(a + 1) % 3], w = E[(a + 2) % 3]; c.beginPath(); for (let t = 0; t <= 64; t++) { const th = t / 64 * 2 * Math.PI, ru = Math.sqrt(u.val) * Math.cos(th), rw = Math.sqrt(w.val) * Math.sin(th), p = proj(u.vec[0] * ru + w.vec[0] * rw, u.vec[1] * ru + w.vec[1] * rw, u.vec[2] * ru + w.vec[2] * rw); t ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.2; c.stroke(); }); }
      if (st.axes) { const cols = ["#22d3ee", "#e879f9", "#facc15"]; E.forEach((e, k) => { const L = 2 * Math.sqrt(e.val), a = proj(-e.vec[0] * L, -e.vec[1] * L, -e.vec[2] * L), b = proj(e.vec[0] * L, e.vec[1] * L, e.vec[2] * L); c.strokeStyle = cols[k]; c.lineWidth = 2.5; c.shadowColor = cols[k]; c.shadowBlur = 12; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.shadowBlur = 0; c.fillStyle = cols[k]; c.font = "600 12px Barlow, sans-serif"; c.fillText(`axis ${k + 1}`, b[0] + 6, b[1] - 6); }); }
      raf = requestAnimationFrame(frame); }
    cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); vy = vp = 0; });
    cv.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; yaw += dx * 0.008; pitch += dy * 0.008; vy = dx * 0.008; vp = dy * 0.008; drag = [e.clientX, e.clientY]; });
    const up = () => { drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = Math.max(0.5, Math.min(3, zoom * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });
    box.addEventListener("change", e => { const k = e.target.dataset.k; if (!k) return; st[k] = e.target.type === "checkbox" ? e.target.checked : e.target.value; });
    window.addEventListener("resize", () => { if (!dead) size(); }); frame();
  }

  window.PLAY = { PREDICT, predict, extras: {
    p08: { title: "Draw a digit: ten neurons read it", intro: "Draw any digit 0–9. Your drawing is shrunk to the same 8 × 8 grid of ink counts as the data, then ten one-versus-rest logistic neurons, trained on all 1,797 images right here in your browser, each score it.", concepts: [["logistic", "each neuron outputs the probability that the image is its digit"], ["prior", "a ridge penalty keeps the weights finite when digits separate perfectly"]], run: digits },
    p10: { title: "Turn the bunny in 3-D", intro: "All 35,947 scanned points. Its mean vector and covariance matrix are computed here, and the eigenvectors of the covariance are the bunny's principal axes.", concepts: [["mvn", "the covariance matrix and its eigenvectors describe the cloud's spread in every direction"], ["standardize", "colour by distance in SDs shows why so few points sit inside the 1-SD ellipsoid"]], run: bunny } } };
})();
