/* Interactive simulations, one per topic: press a button, watch the experiment run, read the live numbers underneath.
   Each sim: { title, h, btns: [[label, fn(s), primary?]], init(r) -> state, tick(s, dt, r), draw(c, s, t), read(s) -> [[value, label, colour?]], cap, why }.
   Drawing uses a fixed 960-wide logical canvas that scales to the panel. */
(function () {
  const W = 960, ACC = "#9b1c31", OR = "#b5700b", GR = "#1d6a47", PL = "#6a3577", TX = "#17140f", DIM = "#6b645c", FAINT = "#c9c2b8", GRID = "rgba(23,20,15,.09)", F = "Barlow, Helvetica, Arial, sans-serif";
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), L = (a, b, t) => a + (b - a) * t, E = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3), EIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const sc = (a, b, x0, x1) => v => x0 + (v - a) / (b - a) * (x1 - x0);
  const fmt = (v, d = 2) => Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–";
  const pct = (v, d = 1) => Number.isFinite(v) ? (100 * v).toFixed(d) + "%" : "–";
  const G = {
    txt(c, s, x, y, o = {}) { c.font = `${o.w || 500} ${o.s || 14}px ${o.f || F}`; c.fillStyle = o.c || TX; c.textAlign = o.a || "left"; c.textBaseline = o.b || "alphabetic"; c.globalAlpha = o.al ?? 1; c.fillText(s, x, y); c.globalAlpha = 1; },
    cap(c, s, x, y, o = {}) { c.save(); c.font = `600 11px ${F}`; c.fillStyle = o.c || DIM; c.textAlign = o.a || "left"; if ("letterSpacing" in c) c.letterSpacing = "1.6px"; c.fillText(s.toUpperCase(), x, y); c.restore(); },
    dot(c, x, y, r, col, al = 1) { c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1; },
    ring(c, x, y, r, col, w = 1.5, al = 1) { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); c.globalAlpha = 1; },
    line(c, x0, y0, x1, y1, col, w = 1.5, al = 1, dash) { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; },
    path(c, pts, col, w = 2, al = 1, dash) { if (pts.length < 2) return; c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.setLineDash(dash || []); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; },
    area(c, pts, y0, col, al = .15) { if (pts.length < 2) return; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], y0); pts.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(pts[pts.length - 1][0], y0); c.closePath(); c.fill(); c.globalAlpha = 1; },
    rect(c, x, y, w, h, col, al = 1) { c.globalAlpha = al; c.fillStyle = col; c.fillRect(x, y, w, h); c.globalAlpha = 1; },
    rr(c, x, y, w, h, r, fill, stroke, al = 1, lw = 1.2) { c.globalAlpha = al; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } c.globalAlpha = 1; },
    axis(c, x0, x1, y, ticks, lab) { G.line(c, x0, y, x1, y, "rgba(23,20,15,.32)", 1); (ticks || []).forEach(t => { G.line(c, t[0], y, t[0], y + 4, "rgba(23,20,15,.32)", 1); G.txt(c, t[1], t[0], y + 17, { s: 11, c: DIM, a: "center" }); }); if (lab) G.txt(c, lab, (x0 + x1) / 2, y + 34, { s: 11, c: DIM, a: "center", w: 600 }); },
    hgrid(c, x0, x1, ys) { ys.forEach(y => G.line(c, x0, y, x1, y, GRID, 1)); },
    big(c, s, x, y, col = TX, size = 30, a = "left") { G.txt(c, s, x, y, { s: size, w: 700, c: col, a, f: `"Source Serif 4", Georgia, serif` }); },
    hist(c, counts, x0, x1, yb, hmax, col, o = {}) { const n = counts.length, bw = (x1 - x0) / n, mx = o.max || Math.max(1, ...counts); counts.forEach((v, i) => { const h = v / mx * hmax; if (h > 0) G.rr(c, x0 + i * bw + 1, yb - h, Math.max(1, bw - 2), h, 2, i === o.hi ? OR : col, null, o.al ?? 1); }); return mx; }
  };
  const npdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * 2.50663);
  /* flyers: dots that travel along an arc and call land() when they arrive */
  const fly = (s, x0, y0, x1, y1, o = {}) => { (s.fly || (s.fly = [])).push({ x0, y0, x1, y1, t: -(o.delay || 0), d: o.d || .6, col: o.col || ACC, r: o.r || 5, arc: o.arc ?? 60, land: o.land, lbl: o.lbl }); };
  const tickFly = (s, dt) => { if (!s.fly) return; for (const f of s.fly) { f.t += dt; if (f.t >= f.d && !f.done) { f.done = true; f.land && f.land(); } } s.fly = s.fly.filter(f => !f.done); };
  const drawFly = (c, s) => (s.fly || []).forEach(f => { if (f.t < 0) return; const p = E(f.t / f.d), x = L(f.x0, f.x1, p), y = L(f.y0, f.y1, p) - Math.sin(Math.PI * p) * f.arc; G.dot(c, x, y, f.r, f.col); if (f.lbl) G.txt(c, f.lbl, x, y + 4, { s: 10, w: 700, c: "#fff", a: "center" }); });
  /* queue: n jobs; animated one by one at first, then in bulk */
  const runQ = (s, dt, one, slow = .16) => { if (!s.q) return; s.qt = (s.qt || 0) + dt; if (s.q > 40 || s.fast) { const k = Math.min(s.q, Math.max(1, Math.ceil(s.q / 24))); for (let i = 0; i < k; i++) one(true); s.q -= k; } else if (s.qt >= slow) { s.qt = 0; one(false); s.q--; } };
  const SIM = {};
  const U = { G, fly, tickFly, drawFly, runQ, sc, cl, L, E, EIO, fmt, pct, npdf, C: { ACC, OR, GR, PL, TX, DIM, FAINT, GRID } };

  function mount(box, n, opts) {
    const def = SIM[n]; if (!box || !def) return false; const O = opts || {}, title = O.title || def.title, capT = O.cap || def.cap, why = O.why === undefined ? def.why : O.why;
    const H = def.h || 400;
    box.innerHTML = `<div class="sim"><div class="simhead"><span class="tag">Simulation</span><h3>${title}</h3></div>
      <div class="simctl">${def.btns.map((b, i) => `<button type="button" class="btn sm${b[2] ? " solid" : ""}" data-b="${i}"></button>`).join("")}</div>
      <div class="simstage"><canvas role="img" aria-label="${title.replace(/"/g, "")}"></canvas></div>
      <div class="readout"></div><p class="cap">${capT}</p>${why ? `<details class="why"><summary>${why[0]}</summary><p>${why[1]}</p></details>` : ""}</div>`;
    const cv = box.querySelector("canvas"), c = cv.getContext("2d"), ro = box.querySelector(".readout"), r = S.rng(1000 + n);
    const btnEls = [...box.querySelectorAll(".simctl button")], labels = () => def.btns.forEach((b, i) => { const t = typeof b[0] === "function" ? b[0](s) : b[0]; if (btnEls[i].textContent !== t) btnEls[i].textContent = t; });
    const init = () => { const st = def.init(r, U, O); st.o = O; return st; };
    let s = init(), last = 0, vis = true, raf = 0, k = 1, lastRead = "", acc = 0;
    const size = () => { const d = Math.min(2, window.devicePixelRatio || 1), w = Math.max(cv.clientWidth || 960, 300); k = w / W; cv.style.height = H * k + "px"; cv.width = Math.round(w * d); cv.height = Math.round(H * k * d); c.setTransform(d * k, 0, 0, d * k, 0, 0); };
    const read = () => { const html = def.read(s, U).map(v => `<div><b${v[2] ? ` style="color:${v[2]}"` : ""}>${v[0]}</b><span>${v[1]}</span></div>`).join(""); if (html !== lastRead) { ro.innerHTML = html; lastRead = html; } };
    const frame = now => { raf = 0; if (!box.isConnected) return; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; def.tick && def.tick(s, dt, r, U); tickFly(s, dt);
      c.clearRect(0, 0, W, H); def.draw(c, s, now / 1000, U); drawFly(c, s); acc += dt; if (acc > .08) { acc = 0; read(); } if (vis) raf = requestAnimationFrame(frame); };
    const go = () => { if (!raf && vis) { last = 0; raf = requestAnimationFrame(frame); } };
    box.querySelector(".simctl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const f = def.btns[+b.dataset.b][1]; const out = f(s, r, U); if (out && out.reset) { s = init(); } labels(); read(); go(); });
    size(); labels(); read();
    let autoDone = def.auto === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const autoRun = () => { if (autoDone || !box.isConnected) return; autoDone = true; setTimeout(() => { if (!box.isConnected) return; def.btns[0][1](s, r, U); labels(); read(); go(); }, 500); };
    if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(en => { vis = en.isIntersecting; if (vis) { go(); if (en.intersectionRatio > .35) autoRun(); } }), { rootMargin: "120px", threshold: [0, .4] }).observe(cv); else autoRun();
    go(); window.addEventListener("resize", () => { if (box.isConnected) { size(); go(); } });
    return true;
  }
  window.SIMS = { SIM, U, mount };
})();
