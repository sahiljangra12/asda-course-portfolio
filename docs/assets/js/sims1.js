/* Simulations for Topics 1–7. */
(function () {
  const { SIM, U } = window.SIMS, { G, fly, runQ, sc, cl, L, E, fmt, pct, npdf, C } = U, { ACC, OR, GR, PL, TX, DIM, FAINT } = C;

  /* ---------- 1. Birthday problem: people walk in and land on their birthday ---------- */
  const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MN = "JFMAMJJASOND", MS = ML.reduce((a, v, i) => (a.push(i ? a[i - 1] + ML[i - 1] : 0), a), []);
  const dayXY = d => { let m = 11; while (MS[m] > d) m--; return [92 + (d - MS[m]) * 15.2, 74 + m * 24]; };
  const theory = n => 1 - Array.from({ length: n }, (_, i) => (365 - i) / 365).reduce((a, b) => a * b, 1);
  SIM[1] = { title: "Walk people into a room and mark their birthdays", h: 400,
    init: () => ({ days: [], cnt: new Array(365).fill(0), rooms: 0, matched: 0, q: 0, pend: 0 }),
    btns: [["Add one person", s => add(s, 1), true], ["Fill the room to 23", s => add(s, Math.max(0, 23 - s.days.length - s.pend))], ["Run 1,000 rooms of 23", (s, r) => { for (let k = 0; k < 1000; k++) { const seen = new Set(); let hit = false; for (let i = 0; i < 23; i++) { const d = r.int(365); if (seen.has(d)) hit = true; seen.add(d); } s.rooms++; if (hit) s.matched++; } s.flash = 1; }], ["Empty the room", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, () => { const d = r.int(365), [x, y] = dayXY(d); s.pend++; fly(s, 640, 330, x, y, { col: TX, r: 4.5, d: .55, arc: 90, land: () => { s.pend--; s.days.push(d); s.cnt[d]++; if (s.cnt[d] > 1) s.last = d; } }); }, .22); if (s.flash > 0) s.flash -= dt; },
    draw(c, s, t) {
      G.cap(c, "Birthday calendar", 40, 40); for (let m = 0; m < 12; m++) { G.txt(c, MN[m], 70, 78 + m * 24, { s: 11, c: DIM, w: 700, a: "center" }); for (let d = 0; d < ML[m]; d++) { const x = 92 + d * 15.2, y = 74 + m * 24, n = s.cnt[MS[m] + d]; G.rr(c, x - 6, y - 8, 12, 16, 3, n > 1 ? OR : n ? "#e9e3d8" : "#f4f0e8", null); if (n) G.dot(c, x, y, 3.6, n > 1 ? "#fff" : TX); } }
      if (s.last != null && s.cnt[s.last] > 1) { const [x, y] = dayXY(s.last); G.ring(c, x, y, 13 + 3 * Math.sin(t * 5), OR, 2); }
      G.cap(c, "Door", 618, 362); G.rr(c, 610, 300, 60, 46, 6, null, FAINT, 1, 1.5);
      const n = s.days.length, pr = theory(Math.max(n, 1)), dup = s.cnt.some(v => v > 1);
      G.cap(c, "In the room", 712, 50); G.big(c, String(n), 712, 86); G.cap(c, "Pairs", 832, 50); G.big(c, (n * (n - 1) / 2).toLocaleString(), 832, 86, ACC);
      G.cap(c, "Chance of a shared birthday", 712, 132); G.big(c, n ? pct(pr) : "–", 712, 172, TX, 36);
      G.rr(c, 712, 186, 216, 8, 4, "#ece6dc"); G.rr(c, 712, 186, 216 * (n ? pr : 0), 8, 4, dup ? OR : ACC); G.line(c, 820, 180, 820, 200, DIM, 1); G.txt(c, "50%", 820, 214, { s: 10, c: DIM, a: "center" });
      G.txt(c, dup ? "Two people share a birthday!" : n ? "No shared birthday yet" : "Press Add one person", 712, 240, { s: 14, w: 600, c: dup ? OR : DIM });
      G.cap(c, "Simulated rooms of 23", 712, 290); const sh = s.rooms ? s.matched / s.rooms : 0; G.big(c, s.rooms ? pct(sh) : "–", 712, 326, s.flash > 0 ? OR : TX, 30);
      G.txt(c, s.rooms ? `${s.matched.toLocaleString()} of ${s.rooms.toLocaleString()} rooms had a match` : "Theory for 23 people: 50.7%", 712, 348, { s: 12, c: DIM });
      G.rr(c, 712, 360, 216, 8, 4, "#ece6dc"); G.rr(c, 712, 360, 216 * sh, 8, 4, GR); G.line(c, 712 + 216 * .507, 354, 712 + 216 * .507, 374, TX, 1.5); },
    read: s => { const n = s.days.length; return [[n, "People"], [(n * (n - 1) / 2).toLocaleString(), "Pairs"], [n ? pct(theory(n)) : "–", "Theory: P(shared)"], [s.rooms ? pct(s.matched / s.rooms) : "–", "Rooms of 23 with a match", GR]]; },
    cap: "Each person lands on their birthday. With 23 people there are 253 pairs, and each pair is a chance to match, so a shared birthday happens about half the time. Run 1,000 rooms to check the 50.7% by simulation.",
    why: ["Why is it so likely?", String.raw`Count the complement: everyone different. \(P(\text{all different})=\frac{365}{365}\cdot\frac{364}{365}\cdots\frac{343}{365}\approx0.493\) for 23 people, so \(P(\text{shared})\approx0.507\). In words: one minus the chance that every new person avoids all earlier birthdays.`] };
  function add(s, k) { s.q = (s.q || 0) + k; }

  /* ---------- 2. Screening test: people pass through the test and into four boxes ---------- */
  const BOX = [["Sick, positive", OR, 600, 30], ["Healthy, positive", ACC, 780, 30], ["Sick, negative", "#8a5a10", 600, 220], ["Healthy, negative", "#9c958b", 780, 220]];
  SIM[2] = { title: "Screen 1,000 people for a rare condition", h: 400,
    init: () => ({ n: [0, 0, 0, 0], q: 0, done: 0 }),
    btns: [["Test one person", s => { s.q++; }, true], ["Test 100", s => { s.q += 100; }], ["Test all 1,000", s => { s.q += Math.max(0, 1000 - s.done - s.q); s.fast = 1; }], ["Start again", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, bulk => { if (s.done >= 1000) { s.q = 0; return; } s.done++; const sick = r.u() < .01, pos = sick ? r.u() < .9 : r.u() < .09, k = sick ? (pos ? 0 : 2) : (pos ? 1 : 3);
      if (bulk) s.n[k]++; else { s.cur = { sick, pos, t: 0 }; fly(s, 120, 200, 330, 200, { col: sick ? OR : "#9c958b", r: 7, d: .35, arc: 0, land: () => { const b = BOX[k]; fly(s, 410, 200, b[2] + 75, b[3] + 90, { col: sick ? OR : "#9c958b", r: 6, d: .5, arc: 50, land: () => s.n[k]++ }); } }); } }, .5); },
    draw(c, s, t) {
      G.cap(c, "Waiting", 40, 40); const left = 1000 - s.done; for (let i = 0; i < Math.min(60, left); i++) G.dot(c, 50 + (i % 6) * 13, 70 + Math.floor(i / 6) * 22, 5, "#b9b2a8");
      G.txt(c, `${left.toLocaleString()} left`, 40, 300, { s: 12, c: DIM });
      G.rr(c, 300, 150, 110, 100, 10, "#fff", TX, 1, 1.5); G.cap(c, "Test", 355, 178, { a: "center" }); G.txt(c, "catches 90% of sick", 355, 204, { s: 11, c: DIM, a: "center" }); G.txt(c, "flags 9% of healthy", 355, 222, { s: 11, c: DIM, a: "center" });
      const glow = (Math.sin(t * 6) + 1) / 2; G.rr(c, 300, 150, 110, 100, 10, null, ACC, s.q ? .3 + .5 * glow : 0, 2);
      BOX.forEach((b, k) => { const [lab, col, x, y] = b, w = 150, h = 150; G.rr(c, x, y + 10, w, h, 8, "#fffdf9", col, 1, 1.4); G.cap(c, lab, x, y + 2, { c: col });
        const per = Math.max(1, Math.ceil(s.n[k] / 300)), shown = Math.floor(s.n[k] / per); for (let i = 0; i < shown; i++) G.dot(c, x + 8 + (i % 20) * 7, y + h + 2 - Math.floor(i / 20) * 7, 2.6, col);
        G.big(c, s.n[k].toLocaleString(), x + w - 8, y + 44, col, 26, "right"); if (per > 1) G.txt(c, `1 dot = ${per}`, x + 8, y + 32, { s: 10, c: DIM }); });
      const pos = s.n[0] + s.n[1]; G.cap(c, "Sick, among the positives", 300, 300); G.big(c, pos ? pct(s.n[0] / pos) : "–", 300, 338, OR, 30); G.txt(c, pos ? `${s.n[0]} of ${pos} positive tests` : "no positives yet", 300, 360, { s: 12, c: DIM }); },
    read: s => { const pos = s.n[0] + s.n[1]; return [[s.done.toLocaleString(), "People tested"], [pos.toLocaleString(), "Positive tests"], [pos ? pct(s.n[0] / pos) : "–", "Sick, given positive", OR], ["9.2%", "Bayes' rule says"]]; },
    cap: "One person in a hundred has the condition. Even a good test flags many healthy people, because there are 99 healthy people for every sick one. Test all 1,000 and watch the share of real cases among the positives settle near 9%.",
    why: ["Where does 9.2% come from?", String.raw`\(P(\text{sick}\mid +)=\frac{P(+\mid\text{sick})P(\text{sick})}{P(+)}=\frac{0.9\times0.01}{0.9\times0.01+0.09\times0.99}\approx0.092\). In words: the true positives divided by all positives, true and false.`] };

  /* ---------- 3. Galton board: binomial from bounces, and its CDF ---------- */
  const ROWS = 12, PX = 300, PY = 40, SP = 30, RS = 22;
  const binom = (k, n, p) => S.binomPmf(k, n, p);
  SIM[3] = { title: "Drop balls through a board of pegs", h: 420,
    init: () => ({ bins: new Array(ROWS + 1).fill(0), balls: [], q: 0, p: .5, n: 0 }),
    btns: [["Drop one ball", s => { s.q++; }, true], ["Drop 100", s => { s.q += 100; }], ["Drop 1,000", s => { s.q += 1000; s.fast = 1; }], [s => s.p === .5 ? "Tilt the board" : `Tilted: p = ${s.p}`, s => { const p = s.p === .5 ? .7 : s.p === .7 ? .3 : .5; Object.assign(s, { bins: new Array(ROWS + 1).fill(0), balls: [], q: 0, n: 0, p, fast: 0 }); }], ["Reset", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, bulk => { let k = 0; const path = []; for (let i = 0; i < ROWS; i++) { const rt = r.u() < s.p; path.push(rt); if (rt) k++; } if (bulk || s.balls.length > 30) { s.bins[k]++; s.n++; } else s.balls.push({ path, t: 0, k }); }, .25);
      s.balls.forEach(b => { b.t += dt * 7; if (b.t >= ROWS + 2 && !b.done) { b.done = 1; s.bins[b.k]++; s.n++; } }); s.balls = s.balls.filter(b => !b.done); },
    draw(c, s) {
      for (let i = 0; i < ROWS; i++) for (let j = 0; j <= i; j++) G.dot(c, PX + (j - i / 2) * SP, PY + 20 + i * RS, 2.6, "#8a8178");
      const by = PY + 20 + ROWS * RS + 4, bot = 404, mx = Math.max(1, ...s.bins), ex = Array.from({ length: ROWS + 1 }, (_, k) => binom(k, ROWS, s.p));
      for (let k = 0; k <= ROWS; k++) { const x = PX + (k - ROWS / 2) * SP; G.line(c, x - SP / 2, by, x - SP / 2, bot, "rgba(23,20,15,.15)", 1); const sc2 = (bot - by - 6) / Math.max(mx, s.n * Math.max(...ex)), h = s.bins[k] * sc2; G.rr(c, x - SP / 2 + 2, bot - h, SP - 4, h, 3, ACC, null, .85); }
      if (s.n) { const sc2 = (bot - by - 6) / Math.max(mx, s.n * Math.max(...ex)); G.path(c, ex.map((v, k) => [PX + (k - ROWS / 2) * SP, bot - v * s.n * sc2]), OR, 2.5); }
      G.line(c, PX - (ROWS / 2 + .5) * SP, bot, PX + (ROWS / 2 + .5) * SP, bot, "rgba(23,20,15,.35)", 1);
      s.balls.forEach(b => { const i = Math.floor(b.t), f = b.t - i; let x = PX, y = PY; const pos = m => { let k = 0; for (let q = 0; q < Math.min(m, ROWS); q++) if (b.path[q]) k++; return [PX + (k - Math.min(m, ROWS) / 2) * SP, PY + 20 + Math.min(m, ROWS) * RS - 10]; };
        const a = pos(i), bb = pos(i + 1); x = L(a[0], bb[0], f); y = L(a[1], bb[1], f) - Math.sin(Math.PI * f) * 8; if (i >= ROWS) { x = a[0]; y = L(a[1], bot - 8, cl(f + (i - ROWS))); } G.dot(c, x, y, 5, PL); });
      const x0 = 640, x1 = 920, y0 = 70, y1 = 330, X = sc(0, ROWS, x0, x1), Y = sc(0, 1, y1, y0);
      G.cap(c, "Cumulative share: F(k) = P(X ≤ k)", x0, 40); G.hgrid(c, x0, x1, [Y(.25), Y(.5), Y(.75), Y(1)]); [0, .5, 1].forEach(v => G.txt(c, String(v), x0 - 8, Y(v) + 4, { s: 11, c: DIM, a: "right" }));
      let cu = 0, ct = 0; const emp = [], th = []; for (let k = 0; k <= ROWS; k++) { cu += s.n ? s.bins[k] / s.n : 0; ct += ex[k]; emp.push([X(k), Y(cu)], [X(k + 1), Y(cu)]); th.push([X(k), Y(ct)], [X(k + 1), Y(ct)]); }
      G.path(c, th.slice(0, -1), OR, 2, .9, [5, 4]); if (s.n) G.path(c, emp.slice(0, -1), ACC, 2.5); G.axis(c, x0, x1, y1, [0, 3, 6, 9, 12].map(k => [X(k), String(k)]), "balls that went right, k");
      G.txt(c, `p = ${s.p} (chance of bouncing right)`, x0, 395, { s: 13, w: 600, c: s.p === .5 ? TX : PL }); },
    read: s => { const m = s.n ? s.bins.reduce((a, v, k) => a + v * k, 0) / s.n : NaN, v = s.n ? s.bins.reduce((a, c2, k) => a + c2 * (k - m) ** 2, 0) / s.n : NaN, le4 = s.n ? s.bins.slice(0, 5).reduce((a, b) => a + b, 0) / s.n : NaN;
      return [[s.n.toLocaleString(), "Balls dropped"], [`${fmt(m, 2)} vs ${fmt(ROWS * s.p, 1)}`, "Average k vs np"], [`${fmt(v, 2)} vs ${fmt(ROWS * s.p * (1 - s.p), 2)}`, "Variance vs np(1−p)"], [`${pct(le4)}`, "F(4) = P(X ≤ 4)", ACC]]; },
    cap: "Each ball meets 12 pegs and goes right with chance p, so the bin it lands in counts successes in 12 trials: a Binomial(12, p). The gold curve is the binomial formula; the right panel is the CDF, the running total of the bars. Tilt the board to change p.",
    why: ["Why a bell shape?", String.raw`There are \(\binom{12}{k}\) paths to bin \(k\), each with probability \(p^k(1-p)^{12-k}\): many paths lead to the middle, one path to each edge. With many rows the binomial looks Gaussian with mean \(np\) and variance \(np(1-p)\).`] };

  /* ---------- 4. Law of large numbers: flip a coin, track the running share ---------- */
  SIM[4] = { title: "Flip a fair coin and watch the share of heads settle", h: 400,
    init: () => ({ f: [], h: 0, q: 0, spin: 0, face: -1 }),
    btns: [["Flip once", s => { s.q++; }, true], ["Flip 10", s => { s.q += 10; }], ["Flip 1,000", s => { s.q += 1000; s.fast = 1; }], ["Flip 10,000", s => { s.q += 10000; s.fast = 1; }], ["Reset", () => ({ reset: true })]],
    tick(s, dt, r) { runQ(s, dt, bulk => { const h = r.u() < .5 ? 1 : 0; s.h += h; s.f.push(s.h / (s.f.length + 1)); s.face = h; if (!bulk) s.spin = 1; }, .32); if (s.spin > 0) s.spin -= dt * 3; },
    draw(c, s) {
      const cx = 130, cy = 180, sq = Math.abs(Math.cos(s.spin * Math.PI * 3)); c.save(); c.translate(cx, cy - Math.sin(s.spin * Math.PI) * 60); c.scale(1, s.spin > 0 ? Math.max(.08, sq) : 1);
      G.dot(c, 0, 0, 58, s.face === 1 ? ACC : s.face === 0 ? "#cfc7bb" : "#ece6dc"); G.ring(c, 0, 0, 50, "#fff", 2, .6); G.txt(c, s.face === 1 ? "H" : s.face === 0 ? "T" : "?", 0, 12, { s: 38, w: 700, c: s.face === 1 ? "#fff" : TX, a: "center", f: `"Source Serif 4", Georgia, serif` }); c.restore();
      G.txt(c, s.f.length ? (s.face ? "Heads" : "Tails") : "Ready", cx, 280, { s: 14, w: 600, a: "center", c: DIM });
      const n = s.f.length, x0 = 290, x1 = 920, y0 = 50, y1 = 330, N = Math.max(10, n), X = v => x0 + Math.log10(v) / Math.log10(N) * (x1 - x0), Y = sc(0, 1, y1, y0);
      G.cap(c, "Running share of heads", x0, 34); G.hgrid(c, x0, x1, [Y(0), Y(.25), Y(.75), Y(1)]);
      const band = []; for (let l = 0; l <= Math.log10(N); l += .02) { const m = 10 ** l, h = Math.min(.5, 1 / Math.sqrt(m) * .5 * 2); band.push([X(m), Y(.5 + h), Y(.5 - h)]); }
      c.globalAlpha = .12; c.fillStyle = GR; c.beginPath(); band.forEach((b, i) => i ? c.lineTo(b[0], b[1]) : c.moveTo(b[0], b[1])); for (let i = band.length - 1; i >= 0; i--) c.lineTo(band[i][0], band[i][2]); c.fill(); c.globalAlpha = 1;
      G.line(c, x0, Y(.5), x1, Y(.5), OR, 1.5, 1, [6, 5]); G.txt(c, "0.5", x1 + 4, Y(.5) + 4, { s: 11, c: OR });
      if (n) { const step = Math.max(1, Math.floor(n / 1500)), pts = []; for (let i = 0; i < n; i += step) pts.push([X(i + 1), Y(s.f[i])]); pts.push([X(n), Y(s.f[n - 1])]); G.path(c, pts, TX, 2); G.dot(c, X(n), Y(s.f[n - 1]), 5, ACC); }
      [0, .5, 1].forEach(v => G.txt(c, String(v), x0 - 8, Y(v) + 4, { s: 11, c: DIM, a: "right" })); const tk = [1, 10, 100, 1000, 10000, 100000].filter(v => v <= N).map(v => [X(v), v.toLocaleString()]); G.axis(c, x0, x1, y1, tk, "number of flips (log scale)");
      G.txt(c, "green band: ±2 standard errors, 2·√(0.25/n)", x0, 390, { s: 12, c: GR }); },
    read: s => { const n = s.f.length, sh = n ? s.f[n - 1] : NaN; return [[n.toLocaleString(), "Flips"], [s.h.toLocaleString(), "Heads"], [fmt(sh, 3), "Share of heads", ACC], [n ? fmt(Math.abs(sh - .5), 3) : "–", "Distance from 0.5"], [n ? (n >= 100 ? "≤ " + fmt(Math.min(1, .25 / (n * .0025)), 3) : "≤ 1") : "–", "Chebyshev: P(gap ≥ 0.05)"]]; },
    cap: "Early on, a few flips swing the share wildly. As flips pile up, the share hugs 0.5 and the band of usual wobble narrows like 1/√n. That narrowing is the law of large numbers.",
    why: ["Why does the wobble shrink?", String.raw`The share is a sample mean \(\bar X_n\) with \(\operatorname{Var}(\bar X_n)=\frac{p(1-p)}{n}=\frac{0.25}{n}\). Chebyshev: \(P(|\bar X_n-0.5|\ge\varepsilon)\le\frac{0.25}{n\varepsilon^2}\to0\). In words: the chance of a big miss is at most the variance over the squared miss, and the variance falls like one over n.`] };

  /* ---------- 5. Central limit theorem: sample from a skewed population, drop the mean (population can come from a dataset) ---------- */
  function popOf(o, r) { const draw = o.draw || (rr => -4 * Math.log(1 - rr.u())), max = o.max || 12, xs = Array.from({ length: 20000 }, () => draw(r)), mu = o.mu ?? S.mean(xs), sd = o.sd ?? S.sd(xs), hb = new Array(48).fill(0); xs.forEach(v => { const k = Math.floor(v / max * 48); if (k >= 0 && k < 48) hb[k]++; });
    return { draw, max, mu, sd, hb, pop: o.pop || "Population: single waits (skewed, mean 4 min)", unit: o.unit || (v => v.toFixed(v < 10 ? 1 : 0) + " min"), item: o.item || "waits", lo: o.lo || 0 }; }
  SIM[5] = { title: "Average a sample of coffee-shop waits, again and again", h: 420,
    init: (r, U, o = {}) => ({ n: o.n || 30, means: [], bins: new Array(60).fill(0), q: 0, cur: null, P: popOf(o, r) }),
    btns: [["Take one sample", s => { s.q++; }, true], ["Take 100", s => { s.q += 100; }], ["Take 2,000", s => { s.q += 2000; s.fast = 1; }], [s => `Sample size: n = ${s.n}`, (s) => { const n = s.n === 30 ? 2 : s.n === 2 ? 5 : 30; Object.assign(s, { n, means: [], bins: new Array(60).fill(0), q: 0, cur: null, fast: 0 }); }], ["Reset", s => { Object.assign(s, { means: [], bins: new Array(60).fill(0), q: 0, cur: null, fast: 0 }); }]],
    tick(s, dt, r) { const P = s.P, sx = v => 60 + Math.min(v, P.max) / P.max * 840; runQ(s, dt, bulk => { const xs = Array.from({ length: s.n }, () => P.draw(r)), m = xs.reduce((a, b) => a + b, 0) / s.n;
      const put = () => { s.means.push(m); const j = Math.floor(m / P.max * 60); if (j >= 0 && j < 60) s.bins[j]++; };
      if (bulk) put(); else { s.cur = { xs, m, t: 0 }; fly(s, sx(m), 222, sx(m), 380, { col: OR, r: 6, d: .5, delay: .6, arc: 0, land: put }); } }, 1.1); if (s.cur) s.cur.t += dt; },
    draw(c, s) { const P = s.P, sx = v => 60 + Math.min(Math.max(v, 0), P.max) / P.max * 840, hm = Math.max(...P.hb);
      G.cap(c, P.pop, 60, 34); P.hb.forEach((v, i) => { const h = v / hm * 70; if (h > .5) G.rr(c, sx(i * P.max / 48) + 1, 120 - h, 840 / 48 - 2, h, 2, "#d6cfc3"); }); G.line(c, 60, 120, 900, 120, "rgba(23,20,15,.3)", 1);
      if (s.cur) { const n = s.cur.xs.length; s.cur.xs.forEach((v, i) => { const p = E(cl(s.cur.t * 3 - i / n)); G.dot(c, sx(v), L(116, 200, p), 4, ACC, .9); }); if (s.cur.t > .5) { G.line(c, sx(s.cur.m), 186, sx(s.cur.m), 214, OR, 3); G.txt(c, `average ${P.unit(s.cur.m)}`, sx(s.cur.m) + 8, 196, { s: 12, w: 600, c: OR }); } }
      G.cap(c, `One sample of n = ${s.n} ${P.item}`, 60, 166);
      G.cap(c, "Averages so far", 60, 246); const yb = 400, mx = Math.max(1, ...s.bins); s.bins.forEach((v, j) => { const h = v / mx * 130; if (h) G.rr(c, sx(j * P.max / 60) + .5, yb - h, 840 / 60 - 1, h, 1.5, ACC, null, .85); });
      if (s.means.length > 20) { const sd = P.sd / Math.sqrt(s.n), tot = s.means.length, k = 130 / mx * tot * P.max / 60; G.path(c, Array.from({ length: 160 }, (_, i) => { const v = i * P.max / 159; return [sx(v), yb - npdf(v, P.mu, sd) * k]; }), OR, 2.5); }
      G.axis(c, 60, 900, yb, [0, .2, .4, .6, .8, 1].map(f => [sx(f * P.max), P.unit(f * P.max)])); },
    read: s => { const m = s.means.length ? S.mean(s.means) : NaN, sd = s.means.length > 1 ? S.sd(s.means) : NaN, u = s.P.unit; return [[s.means.length.toLocaleString(), "Samples averaged"], [`n = ${s.n}`, "Items in each sample"], [Number.isFinite(m) ? u(m) : "–", "Mean of the averages"], [Number.isFinite(sd) ? u(sd) : "–", "SD of the averages", ACC], [u(s.P.sd / Math.sqrt(s.n)), "σ/√n predicts"]]; },
    cap: "Single waits are far from bell-shaped. Average 30 of them and the averages pile into a bell around 4 minutes (gold curve), with spread σ/√n. Switch to n = 2 and the pile stays skewed: the CLT needs enough data in each average.",
    why: ["What exactly does the CLT promise?", String.raw`For i.i.d. data with mean \(\mu\) and variance \(\sigma^2\): \(\frac{\bar X_n-\mu}{\sigma/\sqrt n}\xrightarrow{d}\mathcal N(0,1)\). In words: the average, measured in standard errors from the true mean, behaves like a standard normal when n is large. It says nothing about single observations.`] };

  /* ---------- 6. Standardisation: slide and squeeze two tests onto one scale ---------- */
  SIM[6] = { title: "Put SAT and ACT scores on one scale", h: 380,
    init(r) { const sat = Array.from({ length: 160 }, () => r.normal(1050, 210)), act = Array.from({ length: 160 }, () => r.normal(20.8, 5.8)); return { sat, act, tm: 0, ts: 0, gm: 0, gs: 0 }; },
    btns: [["1 · Subtract each mean", s => { s.gm = 1; }, true], ["2 · Divide by each SD", s => { s.gm = 1; s.gs = 1; }], ["Back to raw scores", s => { s.gm = 0; s.gs = 0; }]],
    tick(s, dt) { s.tm += cl(s.gm - s.tm, -dt * 1.2, dt * 1.2); s.ts += cl((s.gs && s.tm > .98 ? 1 : s.gs ? s.ts : 0) - s.ts, -dt * 1.2, dt * 1.2); },
    draw(c, s) { const cx = 480, Z = 110, rows = [{ y: 120, d: s.sat, m: 1050, sd: 210, lo: 200, hi: 1600, v: 1300, name: "SAT", col: ACC, u: v => String(Math.round(v)) }, { y: 280, d: s.act, m: 20.8, sd: 5.8, lo: 1, hi: 36, v: 28, name: "ACT", col: OR, u: v => v.toFixed(1) }];
      const tm = U.EIO(s.tm), ts = U.EIO(s.ts);
      rows.forEach(R => { const raw = v => 60 + (v - R.lo) / (R.hi - R.lo) * 840, cen = v => raw(v) - raw(R.m) + cx, X = v => L(L(raw(v), cen(v), tm), cx + (v - R.m) / R.sd * Z, ts);
        G.cap(c, R.name + (ts > .5 ? " — z-scores" : tm > .5 ? " — points above the mean" : " — raw scores"), 60, R.y - 62, { c: R.col });
        G.line(c, 60, R.y + 26, 900, R.y + 26, "rgba(23,20,15,.25)", 1);
        const ticks = ts > .5 ? [-2, -1, 0, 1, 2].map(z => [X(R.m + z * R.sd), (z > 0 ? "+" : "") + z]) : (tm > .5 ? [-2, -1, 0, 1, 2].map(z => [X(R.m + z * R.sd), (z > 0 ? "+" : "") + R.u(z * R.sd)]) : [0, .25, .5, .75, 1].map(f => { const v = R.lo + f * (R.hi - R.lo); return [X(v), R.u(v)]; }));
        ticks.forEach(t => { G.line(c, t[0], R.y + 26, t[0], R.y + 31, "rgba(23,20,15,.3)", 1); G.txt(c, t[1], t[0], R.y + 44, { s: 11, c: DIM, a: "center" }); });
        R.d.forEach((v, i) => G.dot(c, X(v), R.y + 16 - (i % 9) * 6.4, 2.8, R.col, .45));
        const xs = X(R.v); G.line(c, xs, R.y - 44, xs, R.y + 26, TX, 2); G.dot(c, xs, R.y - 44, 6, TX); G.txt(c, `${R.name} ${R.v}` + (ts > .5 ? `  →  z = ${((R.v - R.m) / R.sd).toFixed(2)}` : ""), xs + 10, R.y - 40, { s: 13, w: 700 }); });
      if (ts > .9) G.txt(c, "On one scale, the ACT 28 (z = 1.24) edges out the SAT 1300 (z = 1.19).", 480, 368, { s: 14, w: 600, c: GR, a: "center" }); },
    read: s => { const step = s.ts > .5 ? "z = (x − μ)/σ" : s.tm > .5 ? "x − μ" : "raw x"; return [[step, "What is plotted"], [s.ts > .5 ? "1.19" : "–", "SAT 1300 in SDs"], [s.ts > .5 ? "1.24" : "–", "ACT 28 in SDs", OR], [s.ts > .5 ? "ACT 28" : "?", "Better score"]]; },
    cap: "Subtracting the mean slides each cloud so 0 means average; dividing by the SD squeezes both onto the same ruler. Shapes don't change: standardising moves and rescales, it never makes data normal.",
    why: ["What happens to mean and variance?", String.raw`For \(Z=(X-\mu)/\sigma\): \(E[Z]=0\) and \(\operatorname{Var}(Z)=1\), because \(\operatorname{Var}(aX+b)=a^2\operatorname{Var}(X)\) with \(a=1/\sigma\). In words: shifting changes the centre only, and scaling by a changes the variance by a squared.`] };

  /* ---------- 7. Confidence intervals: run polls, count how often the interval catches the truth ---------- */
  SIM[7] = { title: "Run polls of 400 voters and see which intervals catch the truth", h: 420,
    init: () => ({ polls: [], cov: 0, q: 0, z: 1.96, lev: "95%" }),
    btns: [["Run one poll", s => { s.q++; }, true], ["Run 20 polls", s => { s.q += 20; }], ["Run 1,000", s => { s.q += 1000; s.fast = 1; }], [s => `Confidence: ${s.lev}`, s => { const m = { "95%": ["80%", 1.2816], "80%": ["99%", 2.5758], "99%": ["95%", 1.96] }[s.lev]; Object.assign(s, { lev: m[0], z: m[1], polls: [], cov: 0, q: 0, fast: 0 }); }], ["Reset", s => { Object.assign(s, { polls: [], cov: 0, q: 0, fast: 0 }); }]],
    tick(s, dt, r) { runQ(s, dt, bulk => { let k = 0; for (let i = 0; i < 400; i++) if (r.u() < .5) k++; const p = k / 400, se = Math.sqrt(p * (1 - p) / 400), lo = p - s.z * se, hi = p + s.z * se, hit = lo <= .5 && .5 <= hi; s.polls.push({ p, lo, hi, hit, t: bulk ? 1 : 0 }); if (hit) s.cov++; }, .3); s.polls.slice(-30).forEach(q => q.t = Math.min(1, q.t + dt * 3)); },
    draw(c, s) { const x0 = 80, x1 = 760, X = sc(.4, .6, x0, x1), shown = s.polls.slice(-30).reverse();
      G.cap(c, "Latest polls (newest on top)", 40, 30); G.line(c, X(.5), 40, X(.5), 360, GR, 2, 1, [6, 4]); G.txt(c, "true support 50%", X(.5), 378, { s: 12, w: 600, c: GR, a: "center" });
      shown.forEach((q, i) => { const y = 52 + i * 10.4, a = E(q.t), col = q.hit ? "#6b645c" : OR; G.line(c, X(q.lo), y, L(X(q.p), X(q.hi), a), y, col, q.hit ? 2 : 3, a); G.line(c, L(X(q.p), X(q.lo), a), y, X(q.p), y, col, q.hit ? 2 : 3, a); G.dot(c, X(q.p), y, 2.8, q.hit ? TX : OR); });
      G.axis(c, x0, x1, 362 + 30, [.4, .45, .5, .55, .6].map(v => [X(v), (v * 100).toFixed(0) + "%"]));
      const n = s.polls.length; G.cap(c, "Caught the truth", 800, 60); G.big(c, n ? pct(s.cov / n) : "–", 800, 98, GR, 32); G.txt(c, `target ${s.lev}`, 800, 118, { s: 12, c: DIM }); G.cap(c, "Missed", 800, 170); G.big(c, String(n - s.cov), 800, 206, OR, 32); G.rr(c, 800, 240, 130, 8, 4, "#ece6dc"); if (n) G.rr(c, 800, 240, 130 * s.cov / n, 8, 4, GR); },
    read: s => { const n = s.polls.length; return [[n.toLocaleString(), "Polls run"], [n ? pct(s.cov / n) : "–", "Intervals that caught 50%", GR], [(n - s.cov).toLocaleString(), "Misses (gold)", OR], [s.lev, "Confidence level"], [n ? "±" + pct(s.z * .025, 1) : "–", "Typical margin"]]; },
    cap: "Each line is one poll's interval: estimate ± z·SE. The truth (green) never moves; the intervals do. In the long run about 95% of them catch it. Any single interval either contains 50% or it doesn't, so \"95%\" describes the method, not one interval.",
    why: ["Why does a higher confidence level make intervals wider?", String.raw`The interval is \(\hat p\pm z_{\alpha/2}\sqrt{\hat p(1-\hat p)/n}\). To catch the truth 99% of the time instead of 95%, z grows from 1.96 to 2.58, so every interval is about a third wider. In words: more certainty costs precision.`] };
})();
