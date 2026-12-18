/* Router, page templates and the lab engine. */
(function () {
  const main = document.getElementById("main"), DSETS = window.DATASETS, LABS = window.LABS, LEARN = window.LEARN, M = window.COURSE.modules, labById = Object.fromEntries(LABS.map(l => [l.id, l]));
  const num = i => String(i + 1).padStart(2, "0");
  const math = el => window.renderMathInElement && renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\(", right: "\\)", display: false }], throwOnError: false });
  const tilesHtml = t => t.length ? `<div class="tiles">${t.map(x => `<div class="tile"><div class="k">${x.k}</div><div class="v">${x.v}</div>${x.s ? `<div class="s">${x.s}</div>` : ""}</div>`).join("")}</div>` : "";
  let redraw = null, stopHero = null;
  const BANDS = { m1: { labs: ["binomial", "nhanes", "quakes"], show: ["binomial", 0] }, m2: { labs: ["clt"], show: ["clt", 1] }, m3: { labs: ["test"], show: ["test", 0] }, m4: { labs: ["horse", "sp500", "bootstrap", "bayes", "gauss2d"], show: ["bayes", 0] }, m5: { labs: ["penguins", "diabetes"], show: ["penguins", 0] }, m6: { labs: ["polycv", "lasso"], show: ["lasso", 0] }, m7: { labs: ["logistic"], show: ["logistic", 0] }, m8: { labs: ["logistic"], show: ["logistic", 1] } };

  /* ---------- Home ---------- */
  const ACC = { p01: ["#fb923c", "#f43f5e"], p02: ["#22d3ee", "#3b82f6"], p03: ["#34d399", "#22d3ee"], p04: ["#e879f9", "#8b5cf6"], p05: ["#fbbf24", "#fb923c"], p06: ["#818cf8", "#22d3ee"], p07: ["#f87171", "#fb923c"], p08: ["#a78bfa", "#e879f9"], p09: ["#38bdf8", "#818cf8"], p10: ["#f472b6", "#fb923c"], office: ["#facc15", "#34d399"] };
  const MACC = { m1: ["#22d3ee", "#3b82f6"], m2: ["#34d399", "#22d3ee"], m3: ["#f472b6", "#e879f9"], m4: ["#fbbf24", "#fb923c"], m5: ["#818cf8", "#22d3ee"], m6: ["#e879f9", "#818cf8"], m7: ["#fb923c", "#f43f5e"], m8: ["#9b1c31", "#1d6a47"] };
  const acc = () => "";
  function home() {
    const R = window.REPORTS(), C2 = window.CONCEPTS || {}, words = "Learn statistics by running it".split(" ");
    const steps = [["#topics", "01", "Learn", "Each topic in plain words with its key formula.", ["#22d3ee", "#3b82f6"]], ["#labs", "02", "Play", "Fifteen labs: move a slider and watch the mathematics respond.", ["#34d399", "#22d3ee"]], ["#datasets", "03", "Apply", "Ten real datasets: predict, explore, analyse, read the report.", ["#e879f9", "#818cf8"]], ["#concepts", "04", "Review", "Every concept with its formula, plain words and a self-test.", ["#fb923c", "#f43f5e"]]];
    
    main.innerHTML = `<section class="hero"><canvas id="hero" aria-hidden="true"></canvas>
        <div class="inner"><p class="kicker">Applied statistics, hands on</p><h1>${words.map((w, i) => `<span class="w${i >= 3 ? " em" : ""}" style="--i:${i}">${w}</span>`).join(" ")}</h1>
          <p class="lede">Twenty topics, each with a simulation you run yourself, fifteen labs you can steer, all ten of the course's project datasets worked through, and exam practice with worked solutions. Move a slider and see the mathematics respond, on real data.</p>
          <div class="btnrow"><a class="btn solid" href="#start">Start from zero</a><a class="btn" href="#topics">All 20 topics</a><a class="btn" href="#code">Code space</a></div>
          <button class="hsearch" type="button" data-search><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>Search topics, labs, datasets, concepts</span><kbd class="kbd">/</kbd></button>
          <div class="hctl"><b>Each dot averages</b>${[1, 2, 5, 30].map(n => `<button class="chip${n === 30 ? " on" : ""}" type="button" data-n="${n}">${n} draw${n > 1 ? "s" : ""}</button>`).join("")}</div><p class="hnote">Each falling dot is the average of random draws from a lopsided, two-humped population. With more draws per dot, the pile turns into a bell: the central limit theorem.</p></div>
</section>
      <div class="stats"><div><b>${LABS.length}</b><span>Interactive labs</span></div><div><b>20</b><span>Topics covered</span></div><div><b>${DSETS.length + 8}</b><span>Real datasets</span></div><div><b>${Object.keys(C2).length}</b><span>Concepts explained</span></div></div>
      <section class="hsec hfilm"><button class="filmposter" type="button" data-film="home" aria-label="Play the ASDA Lab film"><img src="assets/film/home.jpg" alt="" loading="lazy"><span class="fp-shade"></span><span class="fp-play"><svg width="30" height="30" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></span><span class="fp-c"><span class="kicker">Watch first · ${FILMS.home || "45 seconds"}</span><b>ASDA Lab in under a minute</b><span>A narrated tour of the topics, the experiments and the eleven dataset stories.</span></span></button></section>
      <section class="hsec"><div class="hsec-head"><p class="kicker">The course, topic by topic</p><h2>Twenty topics, each with an experiment you run</h2><p>Every topic opens with the idea in plain words, then a simulation you drive with buttons, a real-life example, the formulas read aloud and a check question.</p></div>
        <div class="tgrid">${allItems().map(it => `<a class="ttile" href="#topics/${it.n}"><span class="tn">${String(it.n).padStart(2, "0")}</span><span class="tm">Module ${it.mi + 1}</span><b>${it.title}</b><span class="ts">${window.SIMS && SIMS.SIM[it.n] ? SIMS.SIM[it.n].title : ""}</span></a>`).join("")}</div></section>
      <section class="hsec"><div class="hsec-head"><p class="kicker">Ten real datasets</p><h2>Where the data comes from</h2><p>Each dataset is told as a step-by-step story with a short narrated film, live analyses and a typeset report.</p></div>
        <div class="sgrid">${DSETS.filter(x => window.BACK && BACK.B[x.id]).map(x => `<a class="pcard" href="#datasets/${x.id}"><span class="pc-bg" data-back="${x.id}" data-still="1" data-hover="1" data-focus=".72"></span><span class="pc-shade"></span><span class="pc-c"><span class="code">${x.code}${FILMS[x.id] ? ` · film ${FILMS[x.id]}` : ""}</span><b>${window.STORIES && STORIES[x.id] ? STORIES[x.id].title : x.title}</b><span class="pc-go">Open the story →</span></span></a>`).join("")}</div>
        <div class="btnrow" style="margin-top:22px"><a class="btn" href="#datasets">All datasets, plus the Office data</a></div></section>
      <section class="hsec examstrip"><div class="hsec-head"><p class="kicker">Final exam preparation</p><h2>Practice with worked solutions</h2></div><div class="exgrid">${(window.EXAMS ? EXAMS.list : []).map(e => `<a class="excard ${e.kind}" href="#exams/${e.id}"><span class="k">${e.topics}</span><h3>${e.title}</h3><p>${e.sub}</p><span class="meta">${e.questions.length} questions · ${e.questions.reduce((a, q) => a + q.parts.length, 0)} parts</span></a>`).join("")}</div></section>
      <section class="hsec"><div class="hsec-head"><p class="kicker">More to explore</p><h2>Labs, concepts and data stories</h2></div>
        <div class="doors"><a href="#labs"><b>${LABS.length} labs</b><span>Longer experiments on real data: earthquakes, S&amp;P 500 returns, penguins, clinical data.</span><i>Open the labs →</i></a><a href="#concepts"><b>${Object.keys(C2).length} concepts</b><span>Every key idea with its formula in LaTeX and in plain words.</span><i>Browse concepts →</i></a><a href="#reports"><b>${R.length} data stories</b><span>Short investigations, from Michelson's speed of light to the iris data.</span><i>Read the stories →</i></a></div></section>`;
    const cv = document.getElementById("hero"); stopHero = hero(cv, 30);
    main.querySelector(".hctl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; main.querySelectorAll(".hctl .chip").forEach(x => x.classList.toggle("on", x === b)); if (stopHero) stopHero(); stopHero = hero(cv, +b.dataset.n); });
    FX.count(main.querySelector(".stats"), true, ".stats > div");
  }

  function hero(cv, nDraw = 30) {
    const ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1); let W, H; const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }; size();
    const r = S.rng(30 + nDraw), draw1 = () => r.u() < 0.5 ? r.normal(-2, 1) : r.normal(3, 0.5), mu = 0.5, sd = Math.sqrt(0.5 * 5 + 0.5 * 9.25 - 0.25), se = sd / Math.sqrt(nDraw);
    const span = nDraw === 1 ? [-5.5, 5] : [mu - 3.8 * se, mu + 3.8 * se], BINS = 45, lo = span[0], hi = span[1], counts = new Array(BINS).fill(0), falling = [], TOTAL = 1500, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; let made = 0, raf, dead = false;
    const stops = [[196, 138, 40], [181, 112, 11], [155, 28, 49], [104, 18, 33]], col = t => { const u = Math.max(0, Math.min(0.999, t)) * 3, k = Math.floor(u), f2 = u - k; return `rgb(${stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * f2)).join(",")})`; }, COLS = Array.from({ length: BINS }, (_, k) => col(k / (BINS - 1)));
    const dens = v => nDraw === 1 ? 0.5 * S.normPdf(v, -2, 1) + 0.5 * S.normPdf(v, 3, 0.5) : S.normPdf(v, mu, se);
    const next = () => { let t = 0; for (let j = 0; j < nDraw; j++) t += draw1(); made++; return Math.floor((t / nDraw - lo) / (hi - lo) * BINS); };
    function frame() {
      if (dead) return; ctx.clearRect(0, 0, W, H); const narrow = W < 700, gx = narrow ? W * 0.04 : W * 0.4, gw = narrow ? W * 0.92 : W * 0.56, base = H * (narrow ? 0.5 : 0.8), dot = Math.max(1.6, Math.min(3.4, gw / BINS / 2.5)), step = dot * 2 + 0.8, cap = Math.floor((base - H * 0.14) / step), scale = Math.max(1, Math.max(...counts) / cap);
      counts.forEach((c, k) => { const n = Math.round(c / scale), x = gx + (k + 0.5) * gw / BINS; ctx.fillStyle = COLS[k]; for (let j = 0; j < n; j++) { ctx.beginPath(); ctx.arc(x, base - dot - j * step, dot, 0, 6.3); ctx.fill(); } }); ctx.shadowBlur = 0;
      if (made > 80) { ctx.strokeStyle = "#17140f"; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 160; i++) { const v = lo + (hi - lo) * i / 160, e = made * dens(v) * (hi - lo) / BINS / scale, x = gx + (v - lo) / (hi - lo) * gw, y = base - e * step; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.shadowBlur = 0; }
      ctx.strokeStyle = "rgba(23,20,15,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, base + 0.5); ctx.lineTo(gx + gw, base + 0.5); ctx.stroke();
      for (let i = falling.length - 1; i >= 0; i--) { const d = falling[i]; d.y += d.v; d.v += 0.45; const ty = base - dot - Math.round(counts[d.k] / scale) * step; if (d.y >= ty) { counts[d.k]++; falling.splice(i, 1); continue; } ctx.fillStyle = COLS[d.k]; ctx.beginPath(); ctx.arc(gx + (d.k + 0.5) * gw / BINS, d.y, dot * 1.15, 0, 6.3); ctx.fill(); }
      let add = made < 50 ? (Math.random() < 0.4 ? 1 : 0) : 5; while (add-- > 0 && made < TOTAL) { const k = next(); if (k >= 0 && k < BINS) falling.push({ k, y: -6, v: 3 + Math.random() * 3 }); }
      if (made < TOTAL || falling.length) raf = requestAnimationFrame(frame);
    }
    if (reduce) while (made < TOTAL) { const k = next(); if (k >= 0 && k < BINS) counts[k]++; }
    frame(); const onR = () => { size(); if (made >= TOTAL && !falling.length) frame(); }; window.addEventListener("resize", onR);
    return () => { dead = true; cancelAnimationFrame(raf); window.removeEventListener("resize", onR); };
  }

  /* ---------- Topics ---------- */
  const TOP = () => window.TOPICS || {}, allItems = () => M.flatMap((m, mi) => m.items.map(it => ({ ...it, m, mi })));
  function course(target) {
    if (target && /^\d+$/.test(target) && TOP()[+target]) return topic(+target);
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Twenty topics, eight modules</p><h1>Topics</h1><p>Start here if a word on this site is unfamiliar. Each topic explains the basics in plain words, defines the key terms, works through a real-life example you can change, reads every formula aloud, lists the common mistakes and ends with a check question.</p></div>
      ${M.map((m, mi) => `<section class="tmod" id="${m.id}" style="${acc(MACC[m.id])}"><header><span class="mnum">Module ${num(mi)}</span><h2>${m.title}</h2><p>${m.blurb}</p></header>
        <div class="tgrid">${m.items.map(it => { const t = TOP()[it.n] || {}; return `<a class="tcard" href="#topics/${it.n}"><span class="tn">${String(it.n).padStart(2, "0")}</span><h3>${it.title}</h3><p>${t.lede || it.summary}</p><span class="tex">${t.example ? "Example: " + t.example.title : ""}</span><span class="go">Open topic</span></a>`; }).join("")}</div></section>`).join("")}</div>`;
    if (target) { const e = document.getElementById(target); if (e) e.scrollIntoView(); }
  }
  function topic(n) {
    const items = allItems(), it = items.find(x => x.n === n), t = TOP()[n], m = it.m, i = items.indexOf(it), prev = items[i - 1], next = items[i + 1], ex = t.example;
    FX.accent(MACC[m.id][1], MACC[m.id][0]);
    const sec = (id, k, title) => `<h2 class="dsh" id="${id}"><span>${k}</span>${title}</h2>`;
    main.innerHTML = `<div class="wrap tp"><div class="page-head"><p class="kicker">Topic ${String(n).padStart(2, "0")} · Module ${num(it.mi)} · ${m.title}</p><h1>${it.title}</h1><p class="tlede">${t.lede}</p>
        <div class="toc" style="margin-top:24px">${items.map(x => `<a class="chip${x.n === n ? " on" : ""}" href="#topics/${x.n}" title="${x.title.replace(/"/g, "")}">T${x.n}</a>`).join("")}</div>
        <nav class="jump" aria-label="On this page"><a href="#" data-j="basics">Basics</a><a href="#" data-j="watch">Simulation</a><a href="#" data-j="terms">Key terms</a><a href="#" data-j="example">Example</a><a href="#" data-j="maths">The maths</a><a href="#" data-j="code">Code</a><a href="#" data-j="mistakes">Mistakes</a><a href="#" data-j="check">Check yourself</a></nav></div>
      ${sec("basics", "01", "The basics")}<ol class="basics">${t.basics.map(b => `<li>${b}</li>`).join("")}</ol>
      ${sec("watch", "02", "Run the experiment")}<div class="simtabs" role="tablist"><button type="button" class="on" data-v="sim">Simulate it</button><button type="button" data-v="anim">Explain it step by step</button></div><div class="simbox"></div><div class="anim" hidden></div>
      ${sec("terms", "03", "Key terms")}<dl class="terms">${t.terms.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl>
      ${sec("example", "04", "Real-life example")}<section class="analysis"><div class="story"><h3>${ex.title}</h3><p>${ex.story}</p></div><div class="abox"></div></section>${t.example2 ? `<section class="analysis" style="margin-top:28px"><div class="story"><h3>${t.example2.title}</h3><p>${t.example2.story}</p></div><div class="abox abox2"></div></section>` : ""}
      ${sec("maths", "05", "The maths, in plain words")}<div class="fgrid">${t.formulas.map(x => `<div class="fcard"><div class="formula">$$${x[0]}$$</div><p><b>In words.</b> ${x[1]}</p></div>`).join("")}</div>
      ${window.CODE && CODE.T[n] ? `${sec("code", "", "Try it in code")}<p class="codelede">The same idea in a few lines of Python. It runs here in your browser: press Run, then change a number and run again.</p><div class="codebox" data-code="${n}"></div>` : ""}
      ${sec("mistakes", "06", "Common mistakes")}<ul class="mistakes">${t.mistakes.map(x => `<li>${x}</li>`).join("")}</ul>
      ${sec("check", "07", "Check yourself")}<div class="quiz"><p class="q">${t.quiz.q}</p><div class="opts">${t.quiz.options.map((o, k) => `<button type="button" data-i="${k}">${o}</button>`).join("")}</div><p class="why" hidden></p></div>
      ${sec("more", "", "Keep practising")}<div class="more">${it.labs.map(id => labById[id] ? `<a class="chip" href="#labs/${id}">Lab: ${labById[id].title}</a>` : "").join("")}<a class="chip" href="#concepts">All concepts</a><a class="chip" href="#datasets">Apply it to a dataset</a>${(window.EXAMS ? EXAMS.list.flatMap(e => e.questions.filter(q => q.topic === n).map(q => `<a class="chip" href="#exams/${e.id}/q${q.n}">Exam practice: ${e.title}, Q${q.n}</a>`)) : []).join("")}</div>
      <nav class="pager" aria-label="Previous and next topic">${prev ? `<a class="prev" href="#topics/${prev.n}"><small>Previous topic</small><span>${prev.title}</span></a>` : `<a class="prev" href="#topics"><small>All topics</small><span>Overview</span></a>`}${next ? `<a class="next" href="#topics/${next.n}"><small>Next topic</small><span>${next.title}</span></a>` : `<a class="next" href="#labs"><small>Finished all 20</small><span>Try the labs</span></a>`}</nav></div>`;
    math(main); fixHats(main);
    main.querySelectorAll(".jump a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const x = document.getElementById(a.dataset.j); if (x) x.scrollIntoView({ behavior: "smooth" }); }));
    const quiz = main.querySelector(".quiz"); quiz.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === t.quiz.answer;
      quiz.querySelectorAll("button").forEach(x => { x.disabled = true; if (+x.dataset.i === t.quiz.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
      const w = quiz.querySelector(".why"); w.hidden = false; w.innerHTML = `<b>${ok ? "Correct." : "Not quite."}</b> ${t.quiz.why}`; fixHats(w); });
    main.querySelectorAll(".codebox[data-code]").forEach(b => { const c = CODE.T[+b.dataset.code]; CODE.mount(b, { code: c[1], title: c[0] }); });
    const sb = main.querySelector(".simbox"), ab = main.querySelector(".anim"), hasSim = window.SIMS && SIMS.mount(sb, n); if (hasSim) math(sb); let animOn = false;
    const tabs = main.querySelector(".simtabs"); if (!hasSim) { tabs.hidden = true; ab.hidden = false; if (window.ANIM) ANIM.mount(ab, n); animOn = true; }
    tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); const v = b.dataset.v; sb.hidden = v !== "sim"; ab.hidden = v !== "anim"; if (v === "anim" && !animOn && window.ANIM) { ANIM.mount(ab, n); animOn = true; } if (v === "sim") window.dispatchEvent(new Event("resize")); });
    const r = mount(main.querySelector(".abox"), ex), r2 = t.example2 ? mount(main.querySelector(".abox2"), t.example2) : null; redraw = () => { r(); if (r2) r2(); };
  }

  /* ---------- Labs ---------- */
  function labs(id) {
    const lab = labById[id] || LABS[0], idx = LABS.indexOf(lab), L = LEARN[lab.id], groups = [...new Set(LABS.map(l => l.group))], prev = LABS[idx - 1], next = LABS[idx + 1];
    const GA = Object.values(MACC), ga = GA[groups.indexOf(lab.group) % GA.length]; FX.accent(ga[1], ga[0]);
    main.innerHTML = `<div class="labs"><aside class="labnav" aria-label="Labs">
        <select class="labpick" aria-label="Choose a lab">${LABS.map((l, i) => `<option value="${l.id}" ${l === lab ? "selected" : ""}>${num(i)}  ${l.title}</option>`).join("")}</select>
        <div class="list">${groups.map(g => `<h4>${g}</h4>${LABS.filter(l => l.group === g).map(l => `<a href="#labs/${l.id}" ${l === lab ? 'aria-current="true"' : ""}><i>${num(LABS.indexOf(l))}</i>${l.title}</a>`).join("")}`).join("")}</div></aside>
      <article class="lab"><header><div class="meta"><b>Lab ${num(idx)} / ${LABS.length}</b><span>${lab.group}</span><span>${lab.from}</span></div><h2>${lab.title}</h2><p>${lab.intro}</p></header>
        <section class="step"><h3>The idea</h3><div class="idea"><p>${L.idea}</p><div class="formula">$$${L.tex}$$</div></div></section>
        <section class="step"><h3>Play</h3><div class="controls"></div><div class="out"></div></section>
        <section class="step"><h3>Try this</h3><ol class="missions">${L.tries.map((t, i) => `<li><b>Mission ${i + 1}</b>${t}</li>`).join("")}</ol></section>
        <section class="step"><h3>Check yourself</h3><div class="quiz"><p class="q">${L.quiz.q}</p><div class="opts">${L.quiz.options.map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join("")}</div><p class="why" hidden></p></div></section>
        <nav class="pager" aria-label="Previous and next lab">${prev ? `<a class="prev" href="#labs/${prev.id}"><small>Previous lab</small><span>${prev.title}</span></a>` : ""}${next ? `<a class="next" href="#labs/${next.id}"><small>Next lab</small><span>${next.title}</span></a>` : `<a class="next" href="#reports"><small>Finished all ${LABS.length}</small><span>Read the data stories</span></a>`}</nav>
      </article></div>`;
    math(main.querySelector(".idea"));
    main.querySelector(".labpick").addEventListener("change", e => location.hash = "#labs/" + e.target.value);
    const quiz = main.querySelector(".quiz"); quiz.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === L.quiz.answer;
      quiz.querySelectorAll("button").forEach(x => { x.disabled = true; if (+x.dataset.i === L.quiz.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
      const w = quiz.querySelector(".why"); w.hidden = false; w.innerHTML = `<b>${ok ? "Correct." : "Not quite."}</b> ${L.quiz.why}`; fixHats(w); });
    const s = lab._state || (lab._state = JSON.parse(JSON.stringify(lab.state))), cbox = main.querySelector(".controls"), out = main.querySelector(".out");
    function render() {
      if (!document.body.contains(out)) return; const v = lab.view(s, render);
      out.innerHTML = (v.status ? `<div class="status" role="status">${v.status}</div>` : "") + tilesHtml(v.tiles) + `<div class="charts ${v.charts.length === 1 ? "one" : ""}">${v.charts.map((c, i) => `<div class="chartcard ${c.wide ? "wide" : ""}"><h4>${c.title}</h4><p class="sub">${c.sub || ""}</p><div class="plot" data-i="${i}"></div></div>`).join("")}</div>` + (v.notice ? `<div class="notice"><p>${v.notice}</p></div>` : "");
      out.querySelectorAll(".plot").forEach(p => Chart.draw(p, { ...v.charts[+p.dataset.i].spec, title: v.charts[+p.dataset.i].title })); fixHats(out);
      FX.count(out, !out._done); out._done = 1; FX.enhance(out);
    }
    function controls() {
      cbox.innerHTML = ""; lab.controls.forEach((c, i) => { const d = document.createElement("div"); d.className = "ctl" + (c.type === "checks" ? " checks" : ""); const cid = `c-${lab.id}-${i}`;
        if (c.type === "range") { const fm = c.fmt || (v => v); d.innerHTML = `<label for="${cid}">${c.label}<output>${fm(s[c.key])}</output></label><input id="${cid}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${s[c.key]}">`;
          d.querySelector("input").addEventListener("input", e => { s[c.key] = +e.target.value; d.querySelector("output").textContent = fm(s[c.key]); out.classList.add("noanim"); render(); }); }
        else if (c.type === "select") { d.innerHTML = `<label for="${cid}">${c.label}</label><select id="${cid}">${c.options.map(o => `<option value="${o[0]}" ${String(s[c.key]) === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`; d.querySelector("select").addEventListener("change", e => { s[c.key] = e.target.value; out.classList.remove("noanim"); render(); }); }
        else if (c.type === "button") { d.innerHTML = `<button class="btn small" type="button">${c.label}</button>`; d.querySelector("button").addEventListener("click", () => { c.act(s); controls(); out.classList.remove("noanim"); render(); }); }
        else if (c.type === "checks") { d.innerHTML = `<label>${c.label}</label><div>${c.options.map(o => `<label><input type="checkbox" value="${o[0]}" ${s[c.key].includes(o[0]) ? "checked" : ""}> ${o[1]}</label>`).join("")}</div>`; d.addEventListener("change", () => { s[c.key] = [...d.querySelectorAll("input:checked")].map(x => x.value); out.classList.add("noanim"); render(); }); }
        cbox.appendChild(d); });
      const reset = document.createElement("div"); reset.className = "ctl"; reset.style.flex = "0 0 auto"; reset.style.minWidth = "0"; reset.innerHTML = `<button class="btn small" type="button">Reset</button>`; reset.querySelector("button").addEventListener("click", () => { Object.keys(s).forEach(k => delete s[k]); Object.assign(s, JSON.parse(JSON.stringify(lab.state))); controls(); out.classList.remove("noanim"); render(); }); cbox.appendChild(reset); fixHats(cbox); FX.enhance(cbox);
    }
    controls(); render(); redraw = render;
  }

  /* ---------- Data stories ---------- */
  function reports(target) {
    const R = window.REPORTS();
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Six short investigations</p><h1>Data stories</h1><p>One question per dataset: the numbers, a chart, and what the evidence does and does not support. Every figure is recomputed from the raw data when this page loads.</p>
        <div class="toc" style="margin-top:26px">${R.map((r, i) => `<a class="chip" href="#reports/${r.id}">${num(i)} ${r.title}</a>`).join("")}</div></div>
      ${R.map((r, i) => `<article class="report" id="${r.id}"><header><p class="kicker">Story ${num(i)} / ${r.source}</p><h2>${r.title}</h2></header><p class="q">${r.q}</p>${tilesHtml(r.tiles)}
        <div class="body"><div>${r.html}<p style="margin-top:22px"><a class="btn small" href="#labs/${r.lab}">Play with it in the lab</a></p></div><div class="chartcard"><h4>${r.chart.title}</h4><p class="sub">${r.chart.sub}</p><div class="plot" data-i="${i}"></div></div></div></article>`).join("")}</div>`;
    const draw = () => main.querySelectorAll(".report .plot").forEach(p => Chart.draw(p, { ...R[+p.dataset.i].chart.spec, title: R[+p.dataset.i].chart.title }));
    draw(); redraw = () => { main.querySelectorAll(".report .plot").forEach(p => p.classList.add("noanim")); draw(); }; if (target) { const e = document.getElementById(target); if (e) e.scrollIntoView(); }
  }


  /* ---------- Datasets ---------- */
  const CONC = window.CONCEPTS || {}, GH = "https://github.com/sahiljangra12/asda-course-portfolio/blob/main/";
  const val = (x, R) => typeof x === "function" ? x(R) : x;
  function mount(box, A) {
    const s = A._state || (A._state = JSON.parse(JSON.stringify(A.state)));
    box.innerHTML = `<div class="controls"${A.controls.length ? "" : " hidden"}></div><div class="out"></div>`; const cbox = box.querySelector(".controls"), out = box.querySelector(".out");
    function render() {
      if (!document.body.contains(out)) return; let v; try { v = A.view(s); } catch (e) { console.error(e); out.innerHTML = `<div class="status">This analysis could not run: ${e.message}</div>`; return; }
      out.innerHTML = (v.status ? `<div class="status" role="status">${v.status}</div>` : "") + tilesHtml(v.tiles || []) + `<div class="charts ${v.charts.length === 1 ? "one" : ""}">${v.charts.map((c, i) => `<div class="chartcard ${c.wide ? "wide" : ""}"><h4>${c.title}</h4><p class="sub">${c.sub || ""}</p><div class="plot" data-i="${i}"></div></div>`).join("")}</div>` + (v.notice ? `<div class="notice"><p><b>What this shows.</b> ${v.notice}</p></div>` : "");
      out.querySelectorAll(".plot").forEach(p => Chart.draw(p, { ...v.charts[+p.dataset.i].spec, title: v.charts[+p.dataset.i].title })); fixHats(out);
      FX.count(out, !out._done); out._done = 1; FX.enhance(out);
    }
    render();
    A.controls.forEach((c, i) => { const d = document.createElement("div"); d.className = "ctl" + (c.type === "checks" ? " checks" : ""); const cid = `a-${Math.random().toString(36).slice(2, 8)}-${i}`;
      if (c.type === "range") { const fm = c.fmt || (v => v); d.innerHTML = `<label for="${cid}">${c.label}<output>${fm(s[c.key])}</output></label><input id="${cid}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${s[c.key]}">`; let t; d.querySelector("input").addEventListener("input", e => { s[c.key] = +e.target.value; d.querySelector("output").textContent = fm(s[c.key]); out.classList.add("noanim"); clearTimeout(t); t = setTimeout(render, 60); }); }
      else if (c.type === "select") { d.innerHTML = `<label for="${cid}">${c.label}</label><select id="${cid}">${c.options.map(o => `<option value="${o[0]}" ${String(s[c.key]) === String(o[0]) ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`; d.querySelector("select").addEventListener("change", e => { s[c.key] = e.target.value; out.classList.remove("noanim"); render(); }); }
      else if (c.type === "button") { d.innerHTML = `<button class="btn small" type="button">${c.label}</button>`; d.querySelector("button").addEventListener("click", () => { c.act(s); out.classList.remove("noanim"); render(); }); }
      else if (c.type === "checks") { d.innerHTML = `<label>${c.label}</label><div>${c.options.map(o => `<label><input type="checkbox" value="${o[0]}" ${s[c.key].includes(o[0]) ? "checked" : ""}> ${o[1]}</label>`).join("")}</div>`; d.addEventListener("change", () => { s[c.key] = [...d.querySelectorAll("input:checked")].map(x => x.value); out.classList.add("noanim"); render(); }); }
      cbox.appendChild(d); });
    if (A.controls.length) { const r = document.createElement("div"); r.className = "ctl"; r.style.flex = "0 0 auto"; r.style.minWidth = "0"; r.innerHTML = `<button class="btn small" type="button">Reset</button>`; r.querySelector("button").addEventListener("click", () => { Object.keys(s).forEach(k => delete s[k]); Object.assign(s, JSON.parse(JSON.stringify(A.state))); mount(box, A); }); cbox.appendChild(r); }
    fixHats(cbox); FX.enhance(cbox); return () => { out.classList.add("noanim"); render(); };
  }
  const conceptCard = (id, why) => { const c = CONC[id]; if (!c) return ""; return `<details class="concept"><summary><span class="lec">${c.lec}</span><b>${c.name}</b><span class="why">${why || ""}</span></summary><div class="cbody"><div class="formula">$$${c.tex}$$</div><p><b>In words.</b> ${c.words}</p>${c.lab && labById[c.lab] ? `<p><a class="chip" href="#labs/${c.lab}">Practise it: ${labById[c.lab].title}</a> <a class="chip" href="#concepts/${id}">All about ${c.name.toLowerCase()}</a></p>` : ""}</div></details>`; };
  const ORDER = ["T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T12", "T13", "T14", "T15", "T16", "T17", "T18"], okey = c => ORDER.findIndex(o => c.lec.startsWith(o));
  const conceptIds = () => Object.keys(CONC).sort((a, b) => okey(CONC[a]) - okey(CONC[b]));
  const grp = c => { const n = +((c.lec.match(/\d+/) || [0])[0]); return n <= 6 ? "Probability" : n <= 8 ? "Inference" : n <= 11 ? "Estimation" : n <= 14 ? "Regression" : n <= 17 ? "Model selection" : "Classification"; };
  const usedIn = id => DSETS.filter(ds => { const src = ds.analyses.toString(); return src.includes(`["${id}",`) || (["ols", "cv", "lasso"].includes(id) && src.includes("regAnalysis(")) || (["logistic", "prior", "roc"].includes(id) && src.includes("logAnalysis(")); });
  function datasets(id) {
    const ds = DSETS.find(x => x.id === id);
    if (!ds) {
      const tags = Object.fromEntries(DSETS.map(x => [x.id, [...new Set(conceptIds().filter(c => usedIn(c).includes(x)).map(c => grp(CONC[c])))]])), G = ["Probability", "Inference", "Estimation", "Regression", "Model selection", "Classification"];
      main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">From the course page, worked with Topics 1–20</p><h1>Datasets</h1><p>The instructor offered ten datasets for the final project. Each page asks a focused research question, challenges you to predict the answer, explains the data and every cleaning choice, lets you play with the raw rows, works two or three analyses with the concepts explained and justified, and ends with interpretation, limitations and a typeset PDF report. The last entry is the Office data from the Topic 16 notebook.</p>
          <div class="filters"><input class="fsearch" type="search" placeholder="Search datasets" aria-label="Search datasets"><button class="chip on" type="button" data-g="">All</button>${G.map(g => `<button class="chip" type="button" data-g="${g}">${g}</button>`).join("")}</div></div>
        <section class="block dsgrid">${DSETS.map(x => `<a class="dscard" href="#datasets/${x.id}" style="${acc(ACC[x.id])}" data-t="${tags[x.id].join("|")}" data-s="${(x.title + " " + x.q + " " + x.code).toLowerCase().replace(/"/g, "")}">${window.BACK && BACK.B[x.id] ? `<span class="thumb ph" data-back="${x.id}" data-still="1" data-hover="1"></span>` : ""}<span class="big" aria-hidden="true">${x.code.slice(1)}</span><span class="code">${x.code}${x.extra ? " · topic example" : ""}</span><h3>${x.title}</h3><p>${x.q}</p><span class="m">${tags[x.id].join(" · ")}</span><span class="go">Explore</span></a>`).join("")}</section><p class="empty" hidden>No dataset matches.</p></div>`;
      const q = main.querySelector(".fsearch"); let g = ""; const apply = () => { const t = q.value.trim().toLowerCase(); let k = 0; main.querySelectorAll(".dscard").forEach(c => { const on = (!g || c.dataset.t.split("|").includes(g)) && (!t || c.dataset.s.includes(t)); c.classList.toggle("hide", !on); if (on) k++; }); main.querySelector(".empty").hidden = k > 0; };
      q.addEventListener("input", apply); main.querySelector(".filters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; g = b.dataset.g; main.querySelectorAll(".filters .chip").forEach(x => x.classList.toggle("on", x === b)); apply(); });
      return;
    }
    if (window.STORIES && STORIES[ds.id]) { storyPage(ds, STORIES[ds.id]); return; }
    const i = DSETS.indexOf(ds), prev = DSETS[i - 1], next = DSETS[i + 1], rq = ds.rq, dt = ds.data, X = window.PLAY && PLAY.extras[ds.id]; FX.accent(...(ACC[ds.id] || []).slice().reverse());
    const sec = (id2, n, t) => `<h2 class="dsh" id="${id2}"><span>${n}</span>${t}</h2>`;
    main.innerHTML = `<div class="wrap ds"><div class="page-head"><p class="kicker">Dataset ${ds.code}${ds.extra ? " · topic example" : " · final-project dataset"}</p><h1>${ds.title}</h1>
        <div class="btnrow" style="margin-top:22px">${ds.extra ? "" : `<a class="btn solid" href="reports/${ds.id}.pdf" target="_blank" rel="noopener">Read the report (PDF)</a>`}<a class="btn" href="${GH}analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}" target="_blank" rel="noopener">See the code</a></div>
        <div class="toc" style="margin-top:22px">${DSETS.map(x => `<a class="chip${x === ds ? " on" : ""}" href="#datasets/${x.id}">${x.code}</a>`).join("")}</div>
        <nav class="jump" aria-label="On this page"><a href="#" data-j="rq">Question</a><a href="#" data-j="data">Data</a><a href="#" data-j="play">Play</a><a href="#" data-j="an">Analyses</a><a href="#" data-j="int">Interpretation</a><a href="#" data-j="repro">Report and code</a></nav></div>
      ${window.PHOTOS && PHOTOS[ds.id] ? (ph => `<div class="dshero"><figure class="scene" data-scene="${ds.id}"></figure><div><p class="kicker">Where the data comes from</p><p class="dscap">${ph.cap}</p></div></div>`)(PHOTOS[ds.id]) : ""}
      ${sec("rq", "01", "Research question")}
      <section class="rq"><p class="bigq">${ds.q}</p><div class="rqgrid"><div><h3>Why it matters</h3><p>${rq.why}</p><h3>Questions</h3><ul class="qs">${rq.sub.map(q => `<li>${q}</li>`).join("")}</ul></div>
        <div class="canbox"><div class="can"><h4>What these variables can establish</h4><p>${rq.can}</p></div><div class="cannot"><h4>What they cannot</h4><p>${rq.cannot}</p></div></div></div>${ds.extra ? "" : `<div class="predict"></div>`}</section>
      ${sec("data", "02", "Data understanding")}
      <section class="dsdata"><div class="dsbody-facts"><div class="status" role="status">Loading the data…</div></div>
        <div class="dgrid"><div><h3>Unit of observation</h3><p>${dt.unit}</p><h3>Variables</h3><table class="data vars"><thead><tr><th>Variable</th><th>Meaning</th><th>Unit</th></tr></thead><tbody>${dt.vars.map(v => `<tr><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td></tr>`).join("")}</tbody></table></div>
        <div><h3>Missing and unusual data: our choices</h3><ul class="choices">${dt.choices.map(c => `<li>${c}</li>`).join("")}</ul><h3>Source</h3><p><a href="${ds.source.url}" rel="noopener">${ds.source.name}</a></p><h3>Course methods used</h3><ul class="mlist">${ds.methods.map(m => `<li><b>${m[0]}</b>${m[1]}</li>`).join("")}</ul></div></div></section>
      ${sec("play", "03", "Play with the data")}<section class="analysis"><div class="abox" data-k="play"></div></section>
      ${X ? `${sec("live", "04", X.title)}<section class="analysis"><p class="alead"><span>Try it live</span>${X.intro}</p><div class="concepts"><p class="clabel">Concepts used here, and why (click to open)</p>${X.concepts.map(c => conceptCard(c[0], c[1])).join("")}</div><div class="xtra"></div></section>` : ""}
      <div id="an"></div><div class="dsan"></div>
      ${sec("int", "", "Interpretation and limitations")}<section class="interp"><div class="status">Loading…</div></section>
      ${sec("repro", "", "Report and reproducibility")}
      <section class="repro"><div><p>${ds.extra ? "This topic example has no separate report; its numbers are checked against the Topic 16 notebook." : `The <a href="reports/${ds.id}.pdf" target="_blank" rel="noopener">PDF report</a> (LaTeX) states the research question, data, concepts and assumptions, results with figures, interpretation, limitations and references. Every number in it is a macro written by the same script that wrote this page's numbers, so the two always agree.`}</p>
        <ul class="choices"><li>Analysis script: <a href="${GH}analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}" rel="noopener"><code>analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}</code></a></li><li>Hand-written estimators: <a href="${GH}analysis/asda/stats_tools.py" rel="noopener"><code>analysis/asda/stats_tools.py</code></a>; in the browser, <a href="${GH}docs/assets/js/ml.js" rel="noopener"><code>ml.js</code></a> and <a href="${GH}docs/assets/js/stats.js" rel="noopener"><code>stats.js</code></a></li><li>Tests: 55 unit and data sanity tests (<code>python -m pytest analysis</code>) and browser checks against Python (<code>node analysis/tests/js_check.js</code>)</li><li>Rebuild everything: <code>python analysis/datasets/run_all.py</code> after downloading the files listed in <a href="${GH}analysis/SOURCES.md" rel="noopener"><code>SOURCES.md</code></a></li></ul></div></section>
      <nav class="pager" aria-label="Previous and next dataset">${prev ? `<a class="prev" href="#datasets/${prev.id}"><small>Previous dataset</small><span>${prev.title}</span></a>` : `<a class="prev" href="#datasets"><small>All datasets</small><span>Overview</span></a>`}${next ? `<a class="next" href="#datasets/${next.id}"><small>Next dataset</small><span>${next.title}</span></a>` : `<a class="next" href="#concepts"><small>Review</small><span>All concepts</span></a>`}</nav></div>`;
    main.querySelectorAll(".jump a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const t = document.getElementById(a.dataset.j); if (t) t.scrollIntoView({ behavior: "smooth" }); }));
    const facts = main.querySelector(".dsbody-facts"), anBox = main.querySelector(".dsan"), intBox = main.querySelector(".interp");
    Promise.all([ML.load(ds.id), ds.extra ? Promise.resolve({}) : ML.load(ds.id + "_results")]).then(([d, R]) => {
      if (!document.body.contains(facts)) return;
      const As = ds._an || (ds._an = ds.analyses(d, R)), PG = ds._pg || (ds._pg = window.PLAYGROUND(ds.play(d))), renders = [];
      facts.innerHTML = tilesHtml(ds.facts(d, R)).replace('class="tiles"', 'class="tiles facts"');
      anBox.innerHTML = As.map((A, k) => `${sec("a" + k, String(k + (X ? 5 : 4)).padStart(2, "0"), A.title)}<section class="analysis"><p class="alead"><span>${A.topics}</span>${A.intro}</p>${A.concepts && A.concepts.length ? `<div class="concepts"><p class="clabel">Concepts used here, and why (click to open)</p>${A.concepts.map(c => conceptCard(c[0], c[1])).join("")}</div>` : ""}<div class="abox" data-k="${k}"></div></section>`).join("");
      const ip = ds.interp; intBox.innerHTML = `<div class="igrid"><div class="ires"><h3>Results</h3><p>${val(ip.results, R)}</p></div><div><h3>Uncertainty</h3><p>${val(ip.uncertainty, R)}</p></div><div><h3>Validation</h3><p>${val(ip.validation, R)}</p></div><div><h3>Limits of inference</h3><p>${val(ip.limits, R)}</p></div></div>`;
      fixHats(main); math(anBox);
      main.querySelectorAll(".abox").forEach(b => renders.push(mount(b, b.dataset.k === "play" ? PG : As[+b.dataset.k])));
      redraw = () => renders.forEach(r => r());
      main.querySelectorAll(".concept").forEach(dd => dd.addEventListener("toggle", () => math(dd)));
      const pb = main.querySelector(".predict"); if (pb) PLAY.predict(pb, ds.id, R, math);
      if (X) { const xb = main.querySelector(".xtra"); X.run(xb, d, R); math(xb); }
      FX.enhance(main); FX.count(facts, true);
    }).catch(e => { console.error(e); facts.innerHTML = `<div class="status">The data for ${ds.code} could not be loaded (${e.message}).</div>`; });
  }

  /* ---------- Dataset story page (Hillstrom layout) ---------- */
  function storyPage(ds, ST) {
    const i = DSETS.indexOf(ds), prev = DSETS[i - 1], next = DSETS[i + 1], rq = ds.rq, dt = ds.data, X = window.PLAY && PLAY.extras[ds.id];
    const strip = q => q.replace(/^Q\d+\.\s*/, ""), CON = window.CONCEPTS || {};
    let n = 0; const step = (id, label, title, h, lines, body) => { n++; return `<section class="sstep" id="${id}" data-title="${title}"><p class="kicker"><b>${String(n).padStart(2, "0")}</b> Step ${n} · ${label}</p><h2>${h}</h2>${lines ? `<div class="slines">${lines.map(l => `<p>${l}</p>`).join("")}</div>` : ""}${body}</section>`; };
    const found = (t, careful, lab = "What we found") => `<p class="sfound"><b>${lab}</b>${t}${careful ? `<span class="careful"><i>Careful:</i> ${careful}</span>` : ""}</p>`;
    const panel = (tag, title, body, cls = "") => `<div class="spanel ${cls}"><h3><span class="tag">${tag}</span>${title}</h3>${body}</div>`;
    const more = (lab, body) => `<details class="smore"><summary><span>More detail: ${lab}</span></summary><div class="smore-b">${body}</div></details>`;
    const hook = ST.hook.map(q => `<h2>${q}</h2>`).join("");
    const steps = [];
    steps.push(step("s-data", "The data", "Data", ST.data.h, ST.data.lines, `<div class="dsbody-facts"><div class="status" role="status">Loading the data…</div></div>${panel("Raw data", "The first rows of the file, exactly as stored", `<div class="rawrows"><div class="status">Loading…</div></div>`)}${found(ST.data.found)}
      ${more("every column, its unit, and our cleaning choices", `<div class="dgrid"><div><h3>Unit of observation</h3><p>${dt.unit}</p><h3>Variables</h3><table class="data vars"><thead><tr><th>Variable</th><th>Meaning</th><th>Unit</th></tr></thead><tbody>${dt.vars.map(v => `<tr><td>${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td></tr>`).join("")}</tbody></table></div><div><h3>Missing and unusual data: our choices</h3><ul class="choices">${dt.choices.map(c => `<li>${c}</li>`).join("")}</ul><h3>Source</h3><p><a href="${ds.source.url}" rel="noopener">${ds.source.name}</a></p></div></div>`)}`));
    steps.push(step("s-explore", "Explore", "Explore", "Look at the data yourself", ["Pick any two columns and see how they relate.", "This is how every analysis below started."], panel("Try it", "Explore the raw data", `<div class="abox" data-k="play"></div>`)));
    steps.push(step("s-qs", "The questions", "Questions", ST.qs.length === 2 ? "Two questions" : ST.qs.length === 3 ? "Three questions" : "The question", [rq.why.split(". ")[0] + "."], `<div class="qtable">${ST.qs.map((q, k) => `<div class="qrow"><span class="qn">${k + 1}</span><b>${q[0]}</b><span class="qd">${strip(rq.sub[k] || "")}</span><span class="qm">${q[1]}</span></div>`).join("")}</div>
      ${ds.extra ? "" : panel("Before you look", "Make a prediction", `<div class="predict"></div>`, "predict-wrap")}${more("what these variables can and cannot establish", `<div class="canbox"><div class="can"><h4>What they can establish</h4><p>${rq.can}</p></div><div class="cannot"><h4>What they cannot</h4><p>${rq.cannot}</p></div></div>`)}`));
    if (ST.idea && window.SIMS && SIMS.SIM[ST.idea.sim]) steps.push(step("s-idea", "The idea", "The idea", ST.idea.h, ST.idea.lines, `<div class="simbox" data-sim="${ST.idea.sim}"></div>${found(ST.idea.found)}`));
    const anIds = []; ST.steps.forEach((sp, k) => { anIds.push(k); steps.push(step("s-q" + (k + 1), "Question " + (k + 1), ST.qs[k] ? ST.qs[k][0].replace(/\?$/, "") : "Question " + (k + 1), sp.h, sp.lines, `<div class="formal" data-k="${k}"></div><div class="sresult"><div class="sres-head"><span class="tag">Result · try it</span><span class="sres-t"></span></div><p class="alead sres-intro"></p><div class="abox" data-k="${k}"></div></div>${found(sp.found, sp.careful, "Conclusion · Question " + (k + 1))}`)); });
    if (X) steps.push(step("s-live", "Try it live", "Live", X.title, null, `<p class="alead">${X.intro}</p><div class="xtra"></div>`));
    steps.push(step("s-trust", "A check on ourselves", "Trust", ST.trust.h, null, `<div class="tgrid3">${ST.trust.items.map(t => `<div class="tcard"><b>${t[0]}</b><p>${t[1]}</p></div>`).join("")}</div><div class="interp-src"></div>`));
    steps.push(step("s-limits", "Limits", "Limits", "What we cannot say, and what we would do next", ["Every study has limits. These are ours."], `<div class="lgrid">${panel("Limitations", "Found during the analysis", `<dl class="ldl">${ST.limits.map(l => `<dt>${l[0]}</dt><dd>${l[1]}</dd>`).join("")}</dl>`)}${panel("Suggestions", "If we could do it again", `<dl class="ldl">${ST.next.map(l => `<dt>${l[0]}</dt><dd>${l[1]}</dd>`).join("")}</dl>`)}</div>`));
    main.innerHTML = `<div class="dstory">
      <section class="sopen hasph" id="s-open" data-title="Opening"><div class="sopen-bg" data-back="${ds.id}" data-focus="1"></div>
        <div class="sopen-in"><div class="sopen-copy"><p class="kicker">Before we start, a question for you</p>${hook}<p class="sopen-sub">${ST.lede}</p><div class="btnrow"><a class="btn solid" href="#" data-go="s-title">Begin the story</a><button class="btn filmbtn" type="button" data-film="${ds.id}"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>Watch the film<small>${FILMS[ds.id] || ""}</small></button></div></div></div>
        <a class="scrollcue" href="#" data-go="s-title" aria-label="Scroll to the story"><span></span></a></section>
      <section class="stitle" id="s-title" data-title="Start"><p class="kicker">Dataset ${ds.code} · EN.553.413/613 Applied Statistics and Data Science I</p><h1>${ST.title}</h1><p class="slede">${ds.q}</p>
        <div class="btnrow"><a class="btn solid" href="#" data-go="s-data">Start</a><a class="btn" href="#" data-go="s-answer">Jump to the answer</a>${ds.extra ? "" : `<a class="btn" href="reports/${ds.id}.pdf" target="_blank" rel="noopener">Report (PDF)</a>`}<a class="btn" href="${GH}analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}" target="_blank" rel="noopener">Code</a><button class="btn" type="button" data-present>Present</button></div>
        <div class="skeys">${ST.keys.map(k => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join("")}</div>
        <div class="toc">${DSETS.map(x => `<a class="chip${x === ds ? " on" : ""}" href="#datasets/${x.id}">${x.code}</a>`).join("")}</div></section>
      ${steps.join("")}
      <section class="sanswer hasph" id="s-answer" data-title="Conclusion"><div class="sans-bg" data-back="${ds.id}" data-still="1"></div><p class="kicker">✓ The answer</p><h2>${ST.verdict.h}</h2><p class="slede">${ST.lede}</p>
        <div class="btnrow" style="margin-top:8px"><button class="btn filmbtn" type="button" data-film="${ds.id}"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>Watch the film</button></div><div class="acols"><div><h3>${ST.steps.length === 1 ? "The answer" : ST.steps.length + " answers"}</h3><ul>${ST.steps.map((sp, k) => `<li><b>Q${k + 1}.</b> ${sp.found}</li>`).join("")}</ul></div><div><h3>Why we believe it</h3><ul>${ST.verdict.why.map(w => `<li>${w}</li>`).join("")}</ul></div><div><h3>How far it goes</h3><ul>${ST.verdict.far.map(w => `<li>${w}</li>`).join("")}</ul></div></div></section>
      <section class="srepro" id="s-code" data-title="Reproduce"><p class="kicker">→ Run it yourself</p><h2>Every number on this page can be re-run</h2>
        <div class="rgrid"><pre class="code"><span class="cm"># Python 3.11+</span>
pip install -r requirements.txt
python analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}   <span class="cm"># results + report numbers</span>
python -m pytest analysis              <span class="cm"># 55 unit and data tests</span>
node analysis/tests/js_check.js        <span class="cm"># browser vs Python</span></pre>
        <div class="rside"><p>${ds.extra ? "This topic example has no separate report; its numbers are checked against the Topic 16 notebook." : "The LaTeX report and this page read the same results file, so every number agrees."}</p><div class="btnrow">${ds.extra ? "" : `<a class="btn solid" href="reports/${ds.id}.pdf" target="_blank" rel="noopener">Report (PDF)</a>`}<a class="btn" href="${GH}analysis/datasets/${ds.extra ? "../build_datasets.py" : ds.id + ".py"}" target="_blank" rel="noopener">Source on GitHub</a></div><p class="src">Data: <a href="${ds.source.url}" rel="noopener">${ds.source.name}</a></p></div></div></section>
      <nav class="pager" aria-label="Previous and next dataset">${prev ? `<a class="prev" href="#datasets/${prev.id}"><small>Previous dataset</small><span>${prev.title}</span></a>` : `<a class="prev" href="#datasets"><small>All datasets</small><span>Overview</span></a>`}${next ? `<a class="next" href="#datasets/${next.id}"><small>Next dataset</small><span>${next.title}</span></a>` : `<a class="next" href="#concepts"><small>Review</small><span>All concepts</span></a>`}</nav>
      <nav class="sdots" aria-label="Steps"></nav></div>`;
    const secs = [...main.querySelectorAll(".sopen,.stitle,.sstep,.sanswer,.srepro")], dots = main.querySelector(".sdots");
    dots.innerHTML = secs.map(s => `<a href="#" data-go="${s.id}" title="${s.dataset.title}"><span>${s.dataset.title}</span></a>`).join("");
    countKeys(main.querySelector(".skeys"));
    main.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); const t = document.getElementById(g.dataset.go); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" }); } if (e.target.closest("[data-present]")) present(true); });
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) dots.querySelectorAll("a").forEach(a => a.classList.toggle("on", a.dataset.go === en.target.id)); }), { rootMargin: "-45% 0px -50% 0px" }); secs.forEach(s => io.observe(s)); }
    if ("IntersectionObserver" in window) { const io2 = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("seen"); io2.unobserve(en.target); } }), { rootMargin: "0px 0px -12% 0px" }); secs.forEach(s => io2.observe(s)); } else secs.forEach(s => s.classList.add("seen"));
    const present = on => { document.documentElement.classList.toggle("present", on); if (on) { const k = e => { if (!document.documentElement.classList.contains("present")) return document.removeEventListener("keydown", k); if (e.key === "Escape") { present(false); return; } if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key) || ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); const dir = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) ? -1 : 1, cur = secs.findIndex(s => s.getBoundingClientRect().top > -60), idx = Math.max(0, Math.min(secs.length - 1, (cur < 0 ? secs.length - 1 : cur) + (dir > 0 ? (secs[cur] && secs[cur].getBoundingClientRect().top < 80 ? 1 : 0) : -1))); window.scrollTo({ top: secs[idx].getBoundingClientRect().top + scrollY - 64, behavior: "smooth" }); } }; document.addEventListener("keydown", k); } };
    const sim = main.querySelector(".simbox[data-sim]"), simKey = ST.idea && ST.idea.sim, mountIdea = d => { if (sim && !sim.dataset.m) { sim.dataset.m = 1; if (SIMS.mount(sim, simKey, typeof ST.idea.opts === "function" ? ST.idea.opts(d) : ST.idea.opts)) math(sim); } };
    if (sim && typeof ST.idea.opts !== "function") mountIdea();
    const facts = main.querySelector(".dsbody-facts"), raw = main.querySelector(".rawrows");
    Promise.all([ML.load(ds.id), ds.extra ? Promise.resolve({}) : ML.load(ds.id + "_results")]).then(([d, R]) => {
      if (!document.body.contains(facts)) return;
      const As = ds._an || (ds._an = ds.analyses(d, R)), PG = ds._pg || (ds._pg = window.PLAYGROUND(ds.play(d))), renders = [];
      facts.innerHTML = tilesHtml(ds.facts(d, R)).replace('class="tiles"', 'class="tiles facts"');
      raw.innerHTML = rawTable(ds, d); try { mountIdea(d); } catch (e) { console.error(e); }
      main.querySelectorAll(".formal").forEach(fb => { const k = +fb.dataset.k, A = As[k], sp = ST.steps[k]; if (!A) { fb.remove(); return; }
        const cs = (A.concepts || []).filter(c => CON[c[0]]);
        fb.innerHTML = panel(`Question ${k + 1} · in order`, "The question, the method, the reasons, the solution", `<div class="fgrid4"><div class="fcol"><div class="fblk"><span class="fn">1</span><h4>The question</h4><p>${strip(rq.sub[k] || ST.qs[k][0])}</p></div>
          <div class="fblk"><span class="fn">3</span><h4>Why these methods here</h4><ul>${cs.map(c => `<li><b>${CON[c[0]].name}:</b> ${c[1]}.</li>`).join("")}</ul></div>
          <div class="fblk sol"><span class="fn">4</span><h4>The solution, with our numbers</h4><p>${sp.sol}</p></div></div>
          <div class="fcol"><div class="fblk"><span class="fn">2</span><h4>How we tested it</h4>${cs.map(c => `<div class="fcon"><b>${CON[c[0]].name}</b><span class="lec">${CON[c[0]].lec}</span><div class="fx">$$${CON[c[0]].tex}$$</div><p><i>In words:</i> ${CON[c[0]].words}</p></div>`).join("")}</div></div></div>`, "formalp");
        const box = fb.parentNode; box.querySelector(".sres-t").textContent = A.title; box.querySelector(".sres-intro").innerHTML = `<span>${A.topics}</span>${A.intro}`; });
      As.forEach((A, k) => { if (!ST.steps[k]) { const extra = document.createElement("div"); extra.className = "sresult"; extra.innerHTML = `<div class="sres-head"><span class="tag">Result · try it</span><span class="sres-t">${A.title}</span></div><p class="alead"><span>${A.topics}</span>${A.intro}</p><div class="abox" data-k="${k}"></div>`; main.querySelector(`#s-q${ST.steps.length}`).appendChild(extra); } });
      const ip = ds.interp; main.querySelector(".interp-src").innerHTML = `<p class="sfound"><b>What we found</b>${val(ip.uncertainty, R)} ${val(ip.validation, R)}</p>`;
      fixHats(main); math(main);
      main.querySelectorAll(".abox").forEach(b => renders.push(mount(b, b.dataset.k === "play" ? PG : As[+b.dataset.k])));
      redraw = () => renders.forEach(r => r());
      const pb = main.querySelector(".predict"); if (pb) PLAY.predict(pb, ds.id, R, math);
      if (X) { const xb = main.querySelector(".xtra"); X.run(xb, d, R); math(xb); }
      FX.enhance(main); FX.count(facts, true);
    }).catch(e => { console.error(e); facts.innerHTML = `<div class="status">The data for ${ds.code} could not be loaded (${e.message}).</div>`; });
  }
  const FILMS = window.FILMS || {};
  function openFilm(id) { let dlg = document.getElementById("filmdlg"); if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "filmdlg"; dlg.innerHTML = `<div class="filmwrap"><button class="filmx" type="button" aria-label="Close the film">×</button><video controls playsinline preload="metadata"></video></div>`; document.body.appendChild(dlg);
      const close = () => { dlg.querySelector("video").pause(); dlg.close(); }; dlg.querySelector(".filmx").addEventListener("click", close); dlg.addEventListener("click", e => { if (e.target === dlg) close(); }); dlg.addEventListener("close", () => dlg.querySelector("video").pause()); }
    const v = dlg.querySelector("video"); v.poster = `assets/film/${id}.jpg`; v.src = `assets/film/${id}.mp4`; dlg.showModal(); v.play().catch(() => { }); }
  document.addEventListener("click", e => { const b = e.target.closest("[data-film]"); if (b) { e.preventDefault(); openFilm(b.dataset.film); } });
  function countKeys(box) { if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = [...box.querySelectorAll("b")].map(b => { const m = b.textContent.match(/^([^\d]*)(\d[\d,]*\.?\d*)(.*)$/); return m && !/→/.test(b.textContent) ? { b, pre: m[1], num: +m[2].replace(/,/g, ""), dec: (m[2].split(".")[1] || "").length, comma: /,/.test(m[2]), post: m[3], full: b.textContent } : null; }).filter(Boolean);
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const t0 = performance.now(), tick = now => { const p = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - p, 3); els.forEach(o => { const v = o.num * e, tx = o.comma ? Math.round(v).toLocaleString("en-US") : v.toFixed(o.dec); o.b.textContent = p < 1 ? o.pre + tx + o.post : o.full; }); if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, { threshold: .4 }); io.observe(box); }
  function rawTable(ds, d) {
    let head = [], rows = [];
    if (d.cols) { head = Object.keys(d.cols).slice(0, 9); rows = Array.from({ length: Math.min(8, d.n || d.cols[head[0]].length) }, (_, i) => head.map(k => d.cols[k][i])); if (d.title) { head = ["title", ...head.slice(0, 8)]; rows = rows.map((r, i) => [d.title[i], ...r.slice(0, 8)]); } }
    else if (d.X && d.y && typeof d.X === "string") { head = ["label", ...Array.from({ length: 10 }, (_, j) => "px" + j), "…"]; rows = Array.from({ length: 8 }, (_, i) => [d.y[i], ...Array.from(d.X.slice(i * 64, i * 64 + 10), h => parseInt(h, 16)), "…"]); }
    else if (d.V) { head = ["vertex", "x (mm)", "y (mm)", "z (mm)"]; rows = Array.from({ length: 8 }, (_, i) => [i + 1, d.V[3 * i], d.V[3 * i + 1], d.V[3 * i + 2]]); }
    if (!head.length) return `<p class="rawnote">This dataset is stored as compact summary cells so the page stays fast. Every analysis below runs on them; the explorer in the next step shows them.</p>`;
    const fm = v => typeof v === "number" ? (Number.isInteger(v) ? v.toLocaleString("en-US") : (+v.toFixed(3)).toString()) : String(v).slice(0, 28);
    return `<div class="rawscroll"><table class="data raw"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${fm(v)}</td>`).join("")}</tr>`).join("")}<tr class="more">${head.map(() => "<td>…</td>").join("")}</tr></tbody></table></div><p class="rawnote">The first 8 of ${(d.n || (d.V ? d.V.length / 3 : 0)).toLocaleString("en-US")} rows${d.cols && Object.keys(d.cols).length > 9 ? `, first 9 of ${Object.keys(d.cols).length} columns` : ""}.</p>`;
  }

  /* ---------- Concepts ---------- */
  function concepts(target) {
    const ids = conceptIds(), groups = [...new Set(ids.map(id => grp(CONC[id])))];
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Every idea used on the dataset pages</p><h1>Concepts</h1><p>Each concept with its formula, what it says in plain words, a lab where you can play with it, and the datasets where it does real work. Filter by theme, search, or switch on self-test mode to hide the formulas and recall them first.</p>
        <div class="filters"><input class="fsearch" type="search" placeholder="Search concepts, e.g. bootstrap" aria-label="Search concepts"><button class="chip on" type="button" data-g="">All</button>${groups.map(g => `<button class="chip" type="button" data-g="${g}">${g}</button>`).join("")}<button class="chip" type="button" data-self>Self-test mode</button></div></div>
      <section class="block cgrid">${ids.map(id => { const c = CONC[id], u = usedIn(id); return `<article class="ccard" id="c-${id}" data-g="${grp(c)}" data-s="${(c.name + " " + c.words + " " + c.lec).toLowerCase().replace(/"/g, "")}"><header><span class="lec">${c.lec}</span><h3>${c.name}</h3></header><div class="formula">$$${c.tex}$$</div><p>${c.words}</p><div class="links">${c.lab && labById[c.lab] ? `<a class="chip" href="#labs/${c.lab}">Lab: ${labById[c.lab].title}</a>` : ""}${u.map(ds => `<a class="chip" href="#datasets/${ds.id}">${ds.code} ${ds.title}</a>`).join("")}</div></article>`; }).join("")}</section><p class="empty" hidden>No concept matches.</p></div>`;
    math(main); const grid = main.querySelector(".cgrid"), q = main.querySelector(".fsearch"); let g = "";
    const apply = () => { const t = q.value.trim().toLowerCase(); let k = 0; grid.querySelectorAll(".ccard").forEach(c => { const on = (!g || c.dataset.g === g) && (!t || c.dataset.s.includes(t)); c.classList.toggle("hide", !on); if (on) k++; }); main.querySelector(".empty").hidden = k > 0; };
    q.addEventListener("input", apply);
    main.querySelector(".filters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-self")) { b.classList.toggle("on"); grid.classList.toggle("selftest"); grid.querySelectorAll(".ccard").forEach(c => c.classList.remove("shown")); return; } g = b.dataset.g; main.querySelectorAll(".filters [data-g]").forEach(x => x.classList.toggle("on", x === b)); apply(); });
    grid.addEventListener("click", e => { const f = e.target.closest(".formula"); if (f && grid.classList.contains("selftest")) f.closest(".ccard").classList.add("shown"); });
    if (target) { const e = document.getElementById("c-" + target); if (e) { setTimeout(() => e.scrollIntoView({ behavior: "smooth", block: "center" }), 80); e.classList.add("hl"); } }
  }

  /* ---------- Exams ---------- */
  const EXST = { get() { try { return JSON.parse(localStorage.getItem("asda-exams") || "{}"); } catch (e) { return {}; } }, set(o) { try { localStorage.setItem("asda-exams", JSON.stringify(o)); } catch (e) { } } };
  const exProg = ex => { const st = EXST.get()[ex.id] || {}, parts = ex.questions.flatMap(q => q.parts.map(p => q.n + p.l)), done = parts.filter(k => st[k] && (st[k].pick != null || st[k].shown)).length, tf = ex.questions.flatMap(q => q.parts.filter(p => p.t === "tf").map(p => ({ k: q.n + p.l, a: p.a }))), tried = tf.filter(x => st[x.k] && st[x.k].pick != null), right = tried.filter(x => st[x.k].pick === x.a); return { total: parts.length, done, tfTotal: tf.length, tried: tried.length, right: right.length }; };
  const EXKIND = { prac: "Final practice", mid: "Midterm", final: "Mock final" };
  function readingGuide(sub) {
    const K = window.EXAMKIT, stAll = EXST.get(), st = stAll.reading || (stAll.reading = {});
    const chips = ts => ts.map(n => `<a class="chip" href="#topics/${n}">Topic ${String(n).padStart(2, "0")}</a>`).join("");
    const strip = h => String(h).replace(/<[^>]+>/g, "").replace(/\\\(|\\\)/g, "");
    const asks = (it, pre) => it.asks.map((a, i) => { const k = pre + it.id + i; return `<div class="part" data-k="${k}"><div class="ph"><span class="pl">(${"abcdef"[i]})</span><span class="ptype">True / False</span><p class="pq">${a.q}</p></div><div class="act"><button type="button" data-pick="1">True</button><button type="button" data-pick="0">False</button><button type="button" class="reveal" data-show>Show the reasoning</button></div><div class="solbox"></div></div>`; }).join("");
    const table = t => `<div class="rktable"><table class="data rk"><thead><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>${t.note ? `<p class="rknote">${t.note}</p>` : ""}</div>`;
    const total = K.plots.concat(K.tables).reduce((a, it) => a + it.asks.length, 0);
    const score = () => { const ks = Object.keys(st), tried = ks.filter(k => st[k].pick != null), right = tried.filter(k => st[k].pick === A[k].a); return `<div><b>${ks.length}/${total}</b><span>Statements done</span></div><div><b>${right.length}/${tried.length}</b><span>Verdicts right</span></div>`; };
    const A = {}; K.plots.forEach(it => it.asks.forEach((a, i) => A["p" + it.id + i] = a)); K.tables.forEach(it => it.asks.forEach((a, i) => A["t" + it.id + i] = a));
    Object.keys(st).forEach(k => { if (!A[k]) delete st[k]; });
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Final exam preparation · Topics 1–20</p><h1>Reading plots and tables</h1><p class="tlede">${K.plots.length} kinds of plot and ${K.tables.length} kinds of table that an exam question can be built on. Each one shows how to read it, the reasoning to write down, and statements to judge before you reveal the answer.</p>
        <div class="exhead"><div class="exscore">${score()}</div><div class="filters" style="margin:18px 0 0"><button class="chip" type="button" data-reset>Reset my answers</button></div></div>
        <nav class="jump" aria-label="On this page"><a href="#" data-j="rk-steps">Five steps</a><a href="#" data-j="rk-plots">Plots</a><a href="#" data-j="rk-tables">Tables</a></nav></div>
      <section class="block" id="rk-steps" style="padding-bottom:36px"><p class="kicker">The same routine every time</p><h2>Five steps for any plot or table</h2><ol class="recipe" style="margin-top:20px">${K.steps.map(x => `<li><b>${x[0]}</b>${x[1]}</li>`).join("")}</ol><p class="honest" style="margin-top:16px">A conclusion with no numbers read from the plot, or no column computed from the table, earns little. Do the reading first and the verdict last.</p></section>
      <section class="block" id="rk-plots" style="padding:12px 0 36px"><p class="kicker">Part one</p><h2>Plots</h2><div style="margin-top:22px">
        ${K.plots.map((it, i) => `<article class="exq rk" id="r-${it.id}"><header><span class="qn">P${String(i + 1).padStart(2, "0")}</span><h3>${it.title}</h3>${chips(it.topics)}</header><div class="rkbody${it.wide ? " wd" : ""}"><figure class="rkfig"><img src="assets/exam/${it.fig}.svg" alt="${strip(it.title)}: example figure" loading="lazy"></figure><div class="rktext"><p><b>Read.</b> ${it.read}</p><p><b>Reason.</b> ${it.reason}</p></div></div>${asks(it, "p")}</article>`).join("")}</div></section>
      <section class="block" id="rk-tables" style="padding:12px 0 60px"><p class="kicker">Part two</p><h2>Tables</h2><div style="margin-top:22px">
        ${K.tables.map((it, i) => `<article class="exq rk" id="r-${it.id}"><header><span class="qn">T${String(i + 1).padStart(2, "0")}</span><h3>${it.title}</h3>${chips(it.topics)}</header><div class="rkbody tb">${table(it)}<div class="rktext"><p><b>Read.</b> ${it.read}</p><p><b>Reason.</b> ${it.reason}</p></div></div>${asks(it, "t")}</article>`).join("")}</div></section>
      <nav class="pager" aria-label="More exam practice"><a class="prev" href="#exams"><small>All exams</small><span>Overview</span></a><a class="next" href="#exams/mock"><small>Next</small><span>Mock final</span></a></nav></div>`;
    const paint = el => { const k = el.dataset.k, a = A[k], s = st[k], box = el.querySelector(".solbox");
      el.querySelectorAll("[data-pick]").forEach(b => { b.classList.remove("pick-ok", "pick-bad"); if (s && s.pick != null && +b.dataset.pick === (s.pick ? 1 : 0)) b.classList.add(s.pick === a.a ? "pick-ok" : "pick-bad"); });
      if (!s) { box.innerHTML = ""; el.classList.remove("done"); return; }
      box.innerHTML = `<div class="sol${a.a ? "" : " f"}">${s.pick != null ? `<p><b>${s.pick === a.a ? "Correct verdict." : "Not quite."}</b></p>` : ""}<div class="vd">${a.a ? "TRUE" : "FALSE"}</div><p>${a.why}</p></div>`; math(box); fixHats(box); el.classList.add("done"); };
    main.querySelectorAll(".part").forEach(paint);
    main.addEventListener("click", e => { const j = e.target.closest(".jump a"); if (j) { e.preventDefault(); const x = document.getElementById(j.dataset.j); if (x) x.scrollIntoView({ behavior: "smooth" }); return; }
      const b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-reset")) { stAll.reading = {}; EXST.set(stAll); readingGuide(); return; }
      const el = b.closest(".part"); if (!el) return; const s = st[el.dataset.k] || (st[el.dataset.k] = {});
      if (b.dataset.pick != null) s.pick = b.dataset.pick === "1"; else s.shown = true;
      EXST.set(stAll); paint(el); const sc = main.querySelector(".exscore"); if (sc) sc.innerHTML = score(); });
    math(main); fixHats(main);
    if (sub) { const t = document.getElementById(sub); if (t) setTimeout(() => { const h = document.documentElement, bh = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 130); h.style.scrollBehavior = bh; }, 60); }
  }
  function exams(id, sub) {
    if (id === "reading" && window.EXAMKIT) return readingGuide(sub);
    const EX = (window.EXAMS || { list: [], traps: [] }), list = EX.list, ex = list.find(e => e.id === id);
    if (!ex) {
      main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Final exam preparation · Topics 1–20</p><h1>Exams</h1><p>The final is cumulative over Topics 1–20 and open book. The Fall 2026 paper was mostly written response, with only a few True/False parts, and exam questions are often built on a plot or a table. So this section has three things: practice sheets with worked solutions, a written-heavy mock final, and a guide to reading plots and tables. Commit to an answer first, then compare your reasoning. Your progress is saved in this browser.</p></div>
        <section class="block"><p class="kicker">How to write a full-credit answer</p><h2>Verdict, rule, apply, connect</h2>
          <ol class="recipe" style="margin-top:20px"><li><b>Verdict</b>TRUE or FALSE, in one word, first.</li><li><b>Rule</b>The exact formula, definition or assumption from the topic.</li><li><b>Apply</b>Plug in the question's numbers or read the plot. If you can calculate something, calculate it.</li><li><b>Connect</b>One sentence tying the result to the exact claim, ending "Hence TRUE/FALSE".</li></ol>
          <p class="honest" style="margin-top:16px">A correct True/False with no justification earns nothing. Strong words in a statement (must, always, exactly, guaranteed, regardless) usually decide the verdict.</p>
          <h2 style="margin-top:44px">Written parts: formula, numbers, meaning</h2>
          <ol class="recipe" style="margin-top:20px"><li><b>Formula</b>Write the rule or formula first. It earns credit even if the arithmetic slips.</li><li><b>Compute</b>Substitute the question's numbers and show each step.</li><li><b>Estimates</b>For an estimate, say which unknown quantity it estimates.</li><li><b>Meaning</b>One sentence in the context of the question, with the standard error where one applies.</li></ol></section>
        <section class="block"><p class="kicker">Practice sets</p><h2>Work through a sheet</h2>
          <div class="exgrid" style="margin-top:20px">${list.map(e => { const pr = exProg(e); return `<a class="excard ${e.kind}" href="#exams/${e.id}"><span class="k">${EXKIND[e.kind] || ""} · ${e.topics}</span><h3>${e.title}</h3><p><b>${e.sub}.</b> ${e.blurb}</p><div class="meta"><span>${e.questions.length} questions</span><span>${pr.total} parts</span><span>${pr.tfTotal} True/False</span></div><div class="exbar" title="${pr.done} of ${pr.total} parts done"><i style="width:${(100 * pr.done / pr.total).toFixed(0)}%"></i></div><span class="meta">${pr.done ? `${pr.done} of ${pr.total} done · ${pr.right} of ${pr.tried} True/False right` : "Not started"}</span></a>`; }).join("")}</div></section>
        <section class="block"><p class="kicker">Questions built on a figure</p><h2>Read any plot or table</h2>
          <div class="exgrid" style="margin-top:20px">${window.EXAMKIT ? `<a class="excard kit" href="#exams/reading"><span class="k">Guide · Topics 1–20</span><h3>Reading plots and tables</h3><p><b>How to read it, what to write.</b> Residual plots, coefficient paths, cross-validation curves, posterior plots, confusion matrices, AIC and BIC tables, network evaluation tables and more.</p><div class="meta"><span>${EXAMKIT.plots.length} plots</span><span>${EXAMKIT.tables.length} tables</span><span>${EXAMKIT.plots.concat(EXAMKIT.tables).reduce((a, it) => a + it.asks.length, 0)} statements to judge</span></div></a>` : ""}
          <a class="excard kit" href="sheets/asda-formulas-and-tables.pdf" target="_blank" rel="noopener"><span class="k">Printable · 6 pages</span><h3>Formulas and tables</h3><p><b>One sheet for an open-book exam.</b> Every formula from Topics 1–20, then the standard normal, t and chi-square tables, common values of the sigmoid and logarithm, and Poisson probabilities.</p><div class="meta"><span>PDF</span><span>LaTeX-typeset</span></div></a></div></section>
        <section class="block"><p class="kicker">Learn from the patterns</p><h2>Recurring traps</h2><ul class="traps" style="margin-top:20px">${EX.traps.map(t => `<li>${t}</li>`).join("")}</ul></section></div>`;
      math(main); return;
    }
    const i = list.indexOf(ex), prev = list[i - 1], next = list[i + 1], stAll = EXST.get(), st = stAll[ex.id] || (stAll[ex.id] = {});
    const save = () => { EXST.set(stAll); const pr = exProg(ex); const sc = main.querySelector(".exscore"); if (sc) sc.innerHTML = scoreHtml(pr); };
    const scoreHtml = pr => `<div><b>${pr.done}/${pr.total}</b><span>Parts done</span></div><div><b>${pr.right}/${pr.tried}</b><span>True/False right</span></div><div><b>${pr.tried ? Math.round(100 * pr.right / pr.tried) + "%" : "–"}</b><span>Hit rate</span></div>`;
    const solHtml = (p, n) => { const steps = p.s.slice(0, n == null ? p.s.length : n); return `${p.t === "tf" ? `<div class="vd">${p.a ? "TRUE" : "FALSE"}</div>` : ""}${steps.map(x => `<p><b>${x[0]}.</b> ${x[1]}</p>`).join("")}${(n == null || n >= p.s.length) && p.k ? `<p class="key">Key idea: ${p.k}</p>` : ""}`; };
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">${EXKIND[ex.kind] || ""} · ${ex.topics}</p><h1>${ex.title}</h1><p class="tlede">${ex.sub}. ${ex.blurb}</p>
        <div class="exhead"><div class="exscore">${scoreHtml(exProg(ex))}</div><div class="filters" style="margin:18px 0 0"><button class="chip on" type="button" data-f="all">All parts</button><button class="chip" type="button" data-f="tf">True/False</button><button class="chip" type="button" data-f="w">Written</button><button class="chip" type="button" data-f="todo">Not done yet</button><button class="chip" type="button" data-reset>Reset this sheet</button></div></div>
        <nav class="jump" aria-label="Questions">${ex.questions.map(q => `<a href="#" data-j="q${q.n}">Q${q.n}</a>`).join("")}</nav></div>
      ${ex.questions.map(q => `<article class="exq" id="q${q.n}"><header><span class="qn">Q${q.n}</span><h3>${q.title}</h3><a class="chip" href="#topics/${q.topic}">Review Topic ${String(q.topic).padStart(2, "0")} →</a></header>${q.setup ? `<div class="setup"><p>${q.setup}</p></div>` : ""}
        ${q.parts.map(p => { const k = q.n + p.l, s = st[k] || {}; const done = s.pick != null || s.shown; return `<div class="part${done ? " done" : ""}" data-k="${k}" data-t="${p.t}"><div class="ph"><span class="pl">(${p.l})</span><span class="ptype${p.t === "w" ? " w" : ""}">${p.t === "tf" ? "True / False" : "Written"}</span><p class="pq">${p.q}</p></div>
          <div class="act">${p.t === "tf" ? `<button type="button" data-pick="1">True</button><button type="button" data-pick="0">False</button><button type="button" class="reveal" data-show>Show the justification</button>` : `<button type="button" data-step>Show the next step</button><button type="button" class="reveal" data-show>Show the full solution</button>`}</div><div class="solbox"></div></div>`; }).join("")}</article>`).join("")}
      <nav class="pager" aria-label="Previous and next sheet">${prev ? `<a class="prev" href="#exams/${prev.id}"><small>Previous</small><span>${prev.title}</span></a>` : `<a class="prev" href="#exams"><small>All exams</small><span>Overview</span></a>`}${next ? `<a class="next" href="#exams/${next.id}"><small>Next</small><span>${next.title}</span></a>` : `<a class="next" href="#exams"><small>All exams</small><span>Overview and traps</span></a>`}</nav></div>`;
    const P = {}; ex.questions.forEach(q => q.parts.forEach(p => P[q.n + p.l] = p));
    const paint = el => { const k = el.dataset.k, p = P[k], s = st[k] || {}, box = el.querySelector(".solbox"), btns = el.querySelectorAll("[data-pick]");
      btns.forEach(b => { b.classList.remove("pick-ok", "pick-bad"); if (s.pick != null && +b.dataset.pick === (s.pick ? 1 : 0)) b.classList.add(s.pick === p.a ? "pick-ok" : "pick-bad"); });
      const n = s.pick != null || s.shown === "all" ? null : s.shown || 0; if (n === 0) { box.innerHTML = ""; el.classList.remove("done"); return; }
      box.innerHTML = `<div class="sol${p.t === "tf" && !p.a ? " f" : ""}">${s.pick != null ? `<p><b>${s.pick === p.a ? "Correct verdict." : "Not quite."}</b> ${s.pick === p.a ? "Now check your justification against the steps below." : "Read the rule and the calculation carefully."}</p>` : ""}${solHtml(p, n)}</div>`; math(box); fixHats(box); el.classList.add("done");
      const stepB = el.querySelector("[data-step]"); if (stepB) stepB.disabled = n == null || n >= p.s.length; };
    main.querySelectorAll(".part").forEach(paint);
    main.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const el = b.closest(".part");
      if (b.dataset.f) { main.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("on", x === b)); const f = b.dataset.f; main.querySelectorAll(".part").forEach(pe => { const s = st[pe.dataset.k] || {}, d = s.pick != null || s.shown; pe.hidden = f === "tf" ? pe.dataset.t !== "tf" : f === "w" ? pe.dataset.t !== "w" : f === "todo" ? !!d : false; }); main.querySelectorAll(".exq").forEach(q => q.hidden = ![...q.querySelectorAll(".part")].some(pe => !pe.hidden)); return; }
      if (b.hasAttribute("data-reset")) { stAll[ex.id] = {}; EXST.set(stAll); exams(id); return; }
      if (!el) return; const k = el.dataset.k, p = P[k], s = st[k] || (st[k] = {});
      if (b.dataset.pick != null) s.pick = b.dataset.pick === "1"; else if (b.hasAttribute("data-show")) s.shown = "all"; else if (b.hasAttribute("data-step")) s.shown = Math.min(p.s.length, (typeof s.shown === "number" ? s.shown : 0) + 1);
      save(); paint(el); });
    math(main); fixHats(main);
    if (sub) { const t = document.getElementById(sub); if (t) setTimeout(() => { const h = document.documentElement, bh = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 130); h.style.scrollBehavior = bh; }, 60); }
  }

  /* ---------- Start here: statistics from zero ---------- */
  function start() {
    const CH = window.START || [], parts = [...new Set(CH.map(c => c.part))];
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Start here · no background needed</p><h1>Statistics from zero</h1><p>Thirteen short chapters, in order. Each one asks a question, lets you run an experiment that answers it, and leaves you with one sentence to keep. About 40 minutes from “what is a probability?” to “how does a neural network learn?”.</p>
        <div class="btnrow" style="margin-top:22px"><a class="btn solid" href="#" data-ch="0">Begin with chapter 1</a><a class="btn" href="#code">Open the code space</a></div></div>
      <div class="flow"><nav class="flowrail" aria-label="Chapters">${parts.map(p => `<div class="fr-part"><span>${p}</span>${CH.map((c, i) => c.part === p ? `<a href="#" data-ch="${i}" title="${c.q}"><b>${i + 1}</b><i>${c.q}</i></a>` : "").join("")}</div>`).join("")}<div class="fr-prog"><i></i></div></nav>
        <div class="flowmain">${CH.map((c, i) => `<section class="chap" id="ch${i}"><p class="kicker"><b>${String(i + 1).padStart(2, "0")}</b> ${c.part} · chapter ${i + 1} of ${CH.length}</p><h2>${c.q}</h2><div class="chsay">${c.say.map(x => `<p>${x}</p>`).join("")}</div>
            <p class="chdo"><b>Your turn</b>${c.doit}</p><div class="simbox" data-sim="${c.sim}"></div>
            <p class="sfound"><b>The one sentence to keep</b>${c.keep}</p>
            <div class="chwords">${c.words.map(w => `<div><b>${w[0]}</b><span>${w[1]}</span></div>`).join("")}</div>
            <details class="chcode"><summary><span>See it in Python</span><small>optional · runs in your browser</small></summary><div class="codebox" data-code="${c.sim}" data-lazy="1"></div></details>
            <div class="chnav"><a class="chip" href="#topics/${c.topic}">Go deeper: Topic ${String(c.topic).padStart(2, "0")}</a>${i < CH.length - 1 ? `<a class="btn solid" href="#" data-ch="${i + 1}">Next: ${CH[i + 1].q} →</a>` : `<a class="btn solid" href="#datasets">You are ready: open a dataset story →</a>`}</div></section>`).join("")}</div></div></div>`;
    const go = i => { const t = document.getElementById("ch" + i); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 84, behavior: "smooth" }); };
    main.addEventListener("click", e => { const a = e.target.closest("[data-ch]"); if (a) { e.preventDefault(); go(+a.dataset.ch); } });
    main.querySelectorAll(".flowmain .simbox").forEach(b => { if (SIMS.mount(b, +b.dataset.sim)) math(b); });
    main.querySelectorAll(".chcode").forEach(d => d.addEventListener("toggle", () => { const b = d.querySelector(".codebox"); if (d.open && !b.dataset.m) { b.dataset.m = 1; const c = CODE.T[+b.dataset.code]; CODE.mount(b, { code: c[1], title: c[0] }); } }));
    const links = [...main.querySelectorAll(".flowrail a")], prog = main.querySelector(".fr-prog i"), secs = [...main.querySelectorAll(".chap")];
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const i = secs.indexOf(en.target); links.forEach((l, k) => { l.classList.toggle("on", k === i); l.classList.toggle("done", k < i); }); prog.style.height = (100 * (i + 1) / secs.length) + "%"; en.target.classList.add("seen"); } }), { rootMargin: "-40% 0px -55% 0px" }); secs.forEach(x => io.observe(x)); }
  }
  /* ---------- Code space ---------- */
  function codeSpace() {
    const T = window.CODE ? CODE.T : {}, items = allItems();
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Real Python, in your browser</p><h1>Code space</h1><p>Every idea on this site as a short program you can run and change. Nothing to install: Python and NumPy load from this site the first time you press Run. Use <code>print()</code> for numbers and <code>hist()</code>, <code>line()</code>, <code>scatter()</code> or <code>bar()</code> for pictures; <code>load("p07")</code> opens one of the datasets.</p></div>
      <div class="codepage"><aside class="codemenu"><p class="kicker">Pick a program</p>${CODE.EXTRA.map((x, i) => `<button type="button" data-x="${i}">${x[0]}</button>`).join("")}<p class="kicker" style="margin-top:18px">By topic</p>${items.filter(it => T[it.n]).map(it => `<button type="button" data-t="${it.n}"><b>${String(it.n).padStart(2, "0")}</b>${T[it.n][0]}</button>`).join("")}</aside>
        <div class="codemain"><div class="codebox"></div><div class="codehelp"><h3>What you can call</h3><table class="data"><tbody><tr><td><code>print(x)</code></td><td>Show a value under the code.</td></tr><tr><td><code>hist(data, bins=30)</code></td><td>Histogram of a list or array.</td></tr><tr><td><code>line(x, y)</code> or <code>line(y)</code></td><td>Line chart.</td></tr><tr><td><code>scatter(x, y, fit=True)</code></td><td>Scatter plot, with the least-squares line if <code>fit=True</code>.</td></tr><tr><td><code>bar(labels, values)</code></td><td>Bar chart.</td></tr><tr><td><code>load("p07")</code></td><td>A dataset as a dictionary of NumPy arrays (p01 to p09, office).</td></tr><tr><td><code>rng</code></td><td>A NumPy random generator, reset before every run so results repeat.</td></tr></tbody></table></div></div></div></div>`;
    const box = main.querySelector(".codebox"), btns = [...main.querySelectorAll(".codemenu button")];
    const show = b => { btns.forEach(x => x.classList.toggle("on", x === b)); const c = b.dataset.t ? T[+b.dataset.t] : CODE.EXTRA[+b.dataset.x]; CODE.mount(box, { code: c[1], title: c[0] + (b.dataset.t ? ` · Topic ${String(b.dataset.t).padStart(2, "0")}` : "") }); };
    main.querySelector(".codemenu").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(b); if (innerWidth < 900) box.scrollIntoView({ behavior: "smooth", block: "start" }); } });
    show(btns[0]);
  }

  /* ---------- About ---------- */
  function about() {
    main.innerHTML = `<div class="wrap"><div class="page-head"><p class="kicker">Who, what, and where the data come from</p><h1>About</h1><p>ASDA Lab is a place to learn statistics by changing things and watching what happens.</p></div>
      <section class="block credits">
        <div><h3>What this is</h3>
          <p>I built this while taking 413/613 Applied Statistics &amp; Data Science I at Johns Hopkins University in Fall 2026, taught by Prof. Suryanarayana Maddu in the Department of Applied Mathematics and Statistics and the Data Science and AI Institute.</p>
          <p>The Topics section is the place to start: each of the twenty topics has a guide with the basics in plain words, key terms, a real-life example you can change, the formulas read aloud and a check question. Each lab has four parts: the idea in plain words with its formula, a live experiment you control, three missions to try, and one question to check yourself. The labs run in order from a coin toss to logistic regression, and each one links to the next. The Datasets section works through all ten of the course’s final-project datasets with the same methods: each page states a research question and what the data can and cannot establish, lets you chart any variable, runs two or three live analyses that name the topic concepts they use, and ends with interpretation, limitations and a LaTeX report. Each project page also starts with a challenge to predict a key result before you see it, and two pages have live extras: a pad where you draw a digit for ten logistic neurons to read (P08) and a 3-D bunny you can turn (P10). The <a href="#concepts">Concepts</a> page collects every idea with its formula, a plain-words reading and where it is used.</p>
          <h3>How it works</h3>
          <p>The course notebooks are in Python. I re-implemented their analyses in plain JavaScript so everything runs in your browser with nothing to install: distributions, the bootstrap, least squares, ridge, cross-validation and Student t quantiles are written from scratch in one small file.</p>
          <p>Topics 16 to 18 added a small machine-learning file: lasso by coordinate descent, ridge, K-fold cross-validation, logistic regression by Newton’s method and a one-hidden-layer network. The lasso reproduces scikit-learn’s coefficients on the Office data to the fifth decimal. Large datasets are pre-summarised by a Python script in the repository; everything you can change on a page is recomputed in your browser.</p>
          <p>The results were checked against the notebook outputs. The penguin regression gives an intercept of −5780.83 g and a slope of 49.69 g/mm, and the ten-predictor diabetes model reproduces every coefficient and standard error to the printed precision. For the project datasets, one Python script per dataset writes both the numbers on the page and the numbers in its report, with unit tests for the estimators and a browser check (<code>node analysis/tests/js_check.js</code>) that the JavaScript matches Python. Simulations use a seeded random number generator, so results change only when you ask for a new sample.</p>
          <h3>What is not here</h3>
          <p>The course notes, assignments, solutions and exam papers belong to the course and are not posted. The Exams section rewrites the final-exam practice questions in my own words with my own worked solutions. The mock final and the guide to reading plots and tables are my own questions, numbers and figures; they are not the real paper. The ideas, the examples and the choice of datasets are Prof. Maddu's; any mistakes in this re-implementation are mine.</p>
          <h3>Projector mode</h3><p>The site is light by default so it stays readable on a projector in a lit room. The Projector button in the header, or the P key, makes text larger and lines heavier for presenting.</p>
          <h3>Pictures, animations and films</h3><p>Everything you see was made for this site: every backdrop, animation and simulation is drawn in code (the digits and the bunny come from the datasets themselves), and the films were rendered from those same animations. The narration is a synthetic voice (Piper, "Ryan") and the music was generated in code. There are no stock photographs.</p></div>
        <div><h3>Data sources</h3>
          <ul>
            <li><b>NHANES 2017–2018.</b> US Centers for Disease Control and Prevention, National Center for Health Statistics; adults with complete records. Used unweighted, so results describe the sample and not the US population.</li>
            <li><b>Earthquakes.</b> US Geological Survey earthquake catalogue, magnitude 6.85 and above, 1900 to 2025; 2,117 events, downloaded 21 November 2026.</li>
            <li><b>S&amp;P 500.</b> Daily closing values, 2 January 2024 to 5 October 2026, from FRED, Federal Reserve Bank of St. Louis; 692 values.</li>
            <li><b>Prussian horse-kick deaths.</b> Bortkiewicz's cavalry data, 280 corps-years.</li>
            <li><b>Speed of light.</b> A. A. Michelson's 1879 measurements, 100 runs.</li>
            <li><b>Palmer penguins.</b> Gorman, Williams and Fraser (2014), Palmer Station, Antarctica.</li>
            <li><b>Diabetes progression.</b> Efron, Hastie, Johnstone and Tibshirani (2004), as distributed with scikit-learn; predictors are standardised.</li>
            <li><b>Iris.</b> Fisher (1936), measurements by Edgar Anderson.</li>
          </ul>
          <h3>Project datasets</h3>
          <p>The ten datasets the course offered for the final project, downloaded from the original sources the starter notebooks use: Concrete, Airfoil, Air Quality, Online Retail and Auto MPG from the UCI Machine Learning Repository; Hillstrom’s MineThatData email experiment; Project STAR via the R package AER; handwritten digits via scikit-learn; the Kepler cumulative table from the NASA Exoplanet Archive; and the bunny from the Stanford 3D Scanning Repository. The Office data (Topic 16) combine the schrute transcripts with TidyTuesday’s IMDb ratings. Each dataset page names and links its source.</p>
          <h3>Built with</h3>
          <p>Hand-written HTML, CSS and JavaScript. Charts are drawn as SVG without a charting library. Formulas are set with KaTeX; the typeface is Barlow.</p>
          <p><a class="btn small" href="https://github.com/sahiljangra12/asda-course-portfolio">Source on GitHub</a></p></div>
      </section></div>`;
  }

  /* ---------- Router ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const toTop = () => { const h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, 0); h.style.scrollBehavior = b; };
  const keepScroll = (v, arg, sub) => (v === "exams" && !!sub) || (!!arg && ((v === "reports") || (v === "concepts") || (v === "topics" && !/^\d+$/.test(arg))));
  function route() {
    if (stopHero) { stopHero(); stopHero = null; } redraw = null;
    const views = { home, start, code: codeSpace, topics: course, labs, datasets, concepts, exams, reports, about }, [view0, arg, sub] = (location.hash.replace(/^#\/?/, "") || "home").split("/"), view = view0 === "course" ? "topics" : view0, v = views[view] ? view : "home";
    document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    main.classList.remove("pg-in"); void main.offsetWidth; main.classList.add("pg-in");
    FX.accent(); toTop(); views[v](arg, sub); if (window.BACK) main.querySelectorAll("[data-back]").forEach(b => { if (!b.dataset.m) { b.dataset.m = 1; BACK.mount(b, b.dataset.back, { still: !!b.dataset.still, hover: !!b.dataset.hover, t: 6.2, focus: b.dataset.focus ? +b.dataset.focus : undefined }); } }); fixHats(main); FX.page(main); FX.enhance(main); if (!keepScroll(v, arg, sub)) { toTop(); requestAnimationFrame(toTop); }
    document.title = ({ home: "ASDA Lab: learn statistics by running it", topics: arg && window.TOPICS && TOPICS[+arg] ? allItems().find(x => x.n === +arg).title : "Topics", labs: (labById[arg] || LABS[0]).title, datasets: (DSETS.find(x => x.id === arg) || { title: "Datasets" }).title, concepts: "Concepts", start: "Statistics from zero", code: "Code space", exams: arg && window.EXAMS && EXAMS.list.find(e => e.id === arg) ? EXAMS.list.find(e => e.id === arg).title : "Exams", reports: "Data stories", about: "About" })[v] + (v === "home" ? "" : " | ASDA Lab");
  }
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => redraw && redraw(), 150); });
  window.addEventListener("hashchange", route);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(route); else route();
})();
