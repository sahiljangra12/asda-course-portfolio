/* Motion layer: background, scroll progress, reveal on scroll,
   number counters, slider fills, page transitions and confetti. Everything respects reduced motion. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("fx");
  const add = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; document.body.prepend(e); return e; };
  add("div", "aurora", "<i></i><i></i><i></i><i></i>"); const bar = add("div", "progress");
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="brandgrad" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#818cf8"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs></svg>');

  /* scroll progress + header state */
  const onScroll = () => { const h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.setProperty("--sp", max > 0 ? (h.scrollTop / max).toFixed(4) : 0); document.body.classList.toggle("scrolled", h.scrollTop > 30); };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* reveal on scroll */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -4% 0px", threshold: 0 }) : null;
  const REVEAL = ".basics li, .terms > div, .fcard, .mistakes li, .tcard, .story, .tmod header, .page-head > *, .dsh, .rq, .dsdata .dgrid > div, .predict, .xtra, .analysis > .alead, .concepts, .abox, .igrid > div, .repro, .ccard, .dscard, .module, .band .copy, .band .visual, .steps4 a, .stories h2, .stories .rows a, .howto h2, .report, .credits > div, .step, .pager, .marquee";
  function reveal(root) { if (!io || reduce) return; root.querySelectorAll(REVEAL).forEach(el => { if (el.classList.contains("rv")) return; el.classList.add("rv");
      const sib = el.parentElement ? [...el.parentElement.children].filter(x => x.matches(REVEAL)) : [], k = Math.min(sib.indexOf(el), 8); el.style.setProperty("--rd", (k > 0 ? k * 70 : 0) + "ms"); io.observe(el); }); }

  /* surfaces */
  function surfaces() { }

  /* slider fill */
  const fill = el => { const p = (el.value - el.min) / ((el.max - el.min) || 1) * 100; el.style.setProperty("--p", p + "%"); };
  document.addEventListener("input", e => { if (e.target.type === "range") fill(e.target); });
  const ranges = root => root.querySelectorAll('input[type="range"]').forEach(fill);

  /* number counters on tiles: the first number in a tile's value tweens to its new value */
  const NUM = /[−-]?\d[\d,]*(?:\.\d+)?/g;
  const parse = s => +s.replace(/,/g, "").replace("−", "-");
  function textNode(v) { const w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT); let hit = null, n = 0; while (w.nextNode()) { const m = w.currentNode.nodeValue.match(NUM); if (m) { n += m.length; if (!hit) hit = w.currentNode; } } return n === 1 ? hit : null; }
  function tween(node, from, to, str, ms) { const m = str.match(NUM)[0], dec = (m.split(".")[1] || "").length, comma = m.includes(","), minus = m.includes("−") ? "−" : "-", pre = str.slice(0, str.indexOf(m)), post = str.slice(str.indexOf(m) + m.length), t0 = performance.now();
    const fmt = v => { let s = Math.abs(v).toFixed(dec); if (comma) s = (+s).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); return (v < 0 && +s !== 0 ? minus : "") + s; };
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); node.nodeValue = pre + fmt(from + (to - from) * e) + post; if (k < 1) requestAnimationFrame(step); else node.nodeValue = str; }; requestAnimationFrame(step); }
  function count(box, first, sel = ".tile") { if (reduce || !box) return; const prev = box._prev || (box._prev = new Map());
    box.querySelectorAll(sel).forEach(t => { const k = (t.querySelector(".k, span") || {}).textContent, v = t.querySelector(".v, b"); if (!v) return; const node = textNode(v); if (!node) { prev.delete(k); return; }
      const str = node.nodeValue, val = parse(str.match(NUM)[0]), old = prev.get(k); prev.set(k, val); if (!isFinite(val)) return;
      if (old == null) { if (first) { const go = () => tween(node, 0, val, str, 1100); if (io) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); go(); } }); o.observe(t); } else go(); } }
      else if (old !== val) { tween(node, old, val, str, 420); t.classList.remove("bump"); void t.offsetWidth; t.classList.add("bump"); } }); }

  /* confetti burst */
  function confetti(x, y) { if (reduce) return; const cv = document.createElement("canvas"); cv.className = "confetti"; document.body.appendChild(cv); const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; const c = cv.getContext("2d"); c.scale(dpr, dpr);
    const cols = ["#22d3ee", "#818cf8", "#e879f9", "#fb923c", "#34d399", "#facc15"], P = Array.from({ length: 140 }, () => { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9; return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 3 + Math.random() * 4, c: cols[Math.floor(Math.random() * cols.length)], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0 }; });
    const tick = () => { c.clearRect(0, 0, innerWidth, innerHeight); let alive = 0; P.forEach(p => { p.life++; p.vy += 0.28; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; if (p.y < innerHeight + 20 && p.life < 160) { alive++; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = Math.max(0, 1 - p.life / 160); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); } }); if (alive) requestAnimationFrame(tick); else cv.remove(); }; tick(); }

  function accent() { }

  /* ---------- projector mode ---------- */
  const proj = on => { document.documentElement.classList.toggle("proj", on); document.querySelectorAll(".projbtn").forEach(b => b.setAttribute("aria-pressed", on ? "true" : "false")); try { localStorage.setItem("asda-proj", on ? "1" : "0"); } catch (e) { } window.dispatchEvent(new Event("resize")); };
  try { if (localStorage.getItem("asda-proj") === "1") document.documentElement.classList.add("proj"); } catch (e) { }
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".projbtn")) proj(!document.documentElement.classList.contains("proj")); });
  document.addEventListener("keydown", e => { const tag = (e.target.tagName || "").toLowerCase(); if ((e.key === "p" || e.key === "P") && !e.metaKey && !e.ctrlKey && !e.altKey && !["input", "textarea", "select"].includes(tag) && !e.target.isContentEditable) proj(!document.documentElement.classList.contains("proj")); });
  setTimeout(() => document.querySelectorAll(".projbtn").forEach(b => b.setAttribute("aria-pressed", document.documentElement.classList.contains("proj") ? "true" : "false")), 0);

  /* ---------- back to top ---------- */
  const top = document.createElement("button"); top.className = "totop"; top.type = "button"; top.setAttribute("aria-label", "Back to top"); top.textContent = "↑"; document.body.appendChild(top);
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
  window.addEventListener("scroll", () => top.classList.toggle("show", window.scrollY > 900), { passive: true });

  /* ---------- sticky "on this page" bar with the current section highlighted ---------- */
  let spy = null, watchScroll;
  function sticky(root) { if (root.id !== "main") return; if (spy) { spy.disconnect(); spy = null; } if(watchScroll) window.removeEventListener("scroll",watchScroll); const bar = root.querySelector(".jump"); if (!bar) return; bar.classList.add("sticky"); const ph = bar.closest(".page-head"); if (ph) ph.after(bar);
    const links = [...bar.querySelectorAll("a[data-j]")], targets = links.map(a => document.getElementById(a.dataset.j)).filter(Boolean); if (!targets.length || !("IntersectionObserver" in window)) return;
    let active;
    watchScroll=()=>{
      let cur;
      for(const t of targets)if(t.getBoundingClientRect().top<Math.max(155,innerHeight*.35))cur=t.id;
      if(active!==cur){
        active=cur;
        links.forEach(a=>{
          const on=a.dataset.j===cur;a.classList.toggle("cur",on);
          if(on){
            a.setAttribute("aria-current","location");
            if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:a.offsetLeft-(bar.clientWidth-a.offsetWidth)/2,behavior:reduce?"instant":"smooth"});
          }else a.removeAttribute("aria-current");
        });
      }
      bar.classList.toggle("stuck",bar.getBoundingClientRect().top<=parseFloat(getComputedStyle(bar).top)+1);
    };
    spy=new IntersectionObserver(watchScroll); targets.forEach(t=>spy.observe(t));
    window.addEventListener("scroll",watchScroll,{passive:true}); watchScroll();
  }

  /* ---------- site search (press / or Ctrl+K) ---------- */
  let index = null; const sk = document.createElement("div"); sk.className = "sk"; sk.setAttribute("role", "dialog"); sk.setAttribute("aria-label", "Search the site");
  sk.innerHTML = '<div class="skbox"><input type="search" placeholder="Search topics, labs, datasets, concepts…" aria-label="Search"><div class="skres" role="listbox"></div><div class="skfoot"><span><span class="kbd">↑↓</span> move</span><span><span class="kbd">Enter</span> open</span><span><span class="kbd">Esc</span> close</span></div></div>'; document.body.appendChild(sk);
  const inp = sk.querySelector("input"), res = sk.querySelector(".skres"); let sel = 0, hits = [];
  function build() { const I = [], strip = h => String(h || "").replace(/<[^>]+>/g, "");
    const C = window.COURSE, T = window.TOPICS || {}; if (C) C.modules.forEach(m => m.items.forEach(it => I.push({ k: "Topic " + it.n, t: it.title, d: strip((T[it.n] || {}).lede || it.summary), h: "#topics/" + it.n, x: ((T[it.n] && T[it.n].example ? T[it.n].example.title : "") + " " + ((T[it.n] && T[it.n].terms) || []).map(z => z[0]).join(" ")) })));
    (window.LABS || []).forEach((l, i) => I.push({ k: "Lab " + String(i + 1).padStart(2, "0"), t: l.title, d: strip(l.intro), h: "#labs/" + l.id, x: l.group }));
    (window.DATASETS || []).forEach(d => I.push({ k: "Dataset " + d.code, t: d.title, d: strip(d.q), h: "#datasets/" + d.id, x: (d.methods || []).map(m => m[1]).join(" ") }));
    const CO = window.CONCEPTS || {}; Object.keys(CO).forEach(id => I.push({ k: "Concept", t: CO[id].name, d: strip(CO[id].words), h: "#concepts/" + id, x: CO[id].lec }));
    try { (window.REPORTS ? window.REPORTS() : []).forEach(r => I.push({ k: "Story", t: r.title, d: strip(r.q), h: "#reports/" + r.id, x: "" })); } catch (e) { }
    (window.EXAMS ? EXAMS.list : []).forEach(e => { I.push({ k: "Exam", t: e.title, d: e.sub, h: "#exams/" + e.id, x: e.blurb }); e.questions.forEach(q => I.push({ k: e.title.replace("Practice Sheet", "Sheet") + " Q" + q.n, t: q.title, d: e.title + " · exam practice on Topic " + q.topic, h: `#exams/${e.id}/q${q.n}`, x: "exam practice question " + q.parts.map(p => strip(p.q)).join(" ") })); });
    if (window.EXAMKIT) { I.push({ k: "Exam guide", t: "Reading plots and tables", d: "How to read each plot and table type and what to write", h: "#exams/reading", x: "graph figure interpret sketch table" }); EXAMKIT.plots.forEach(p => I.push({ k: "Plot", t: p.title, d: "How to read it · exam guide", h: "#exams/reading/r-" + p.id, x: strip(p.read) })); EXAMKIT.tables.forEach(p => I.push({ k: "Table", t: p.title, d: "How to read it · exam guide", h: "#exams/reading/r-" + p.id, x: strip(p.read) })); }
    [["Start here: statistics from zero", "#start"], ["Code space (Python)", "#code"], ["Practice sheets & mock final", "#exams"], ["Formula notebook", "#notebook"], ["Daily practice", "#practice/daily"], ["Review mistakes", "#practice/review"], ["Topics", "#topics"], ["Labs", "#labs"], ["Datasets", "#datasets"], ["Concepts", "#concepts"], ["Data stories", "#reports"], ["About and sources", "#about"]].forEach(p => I.push({ k: "Page", t: p[0], d: "", h: p[1], x: "" }));
    I.forEach(o => { o.s = (o.t + " " + o.d + " " + o.x + " " + o.k).toLowerCase(); o.tl = o.t.toLowerCase(); }); return I; }
  function search(q) { q = q.trim().toLowerCase(); const words = q.split(/\s+/).filter(Boolean);
    hits = !words.length ? index.filter(o => o.k.startsWith("Topic") || o.k === "Page").slice(0, 12) : index.map(o => { if (!words.every(w => o.s.includes(w))) return null; let sc = 0; words.forEach(w => { if (o.tl.startsWith(w)) sc += 6; else if (o.tl.includes(w)) sc += 4; else sc += 1; }); if (o.k.startsWith("Topic")) sc += 0.5; return { o, sc }; }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 14).map(z => z.o);
    sel = 0; render(); }
  const esc = t => t.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  function render() { res.innerHTML = hits.length ? hits.map((o, i) => `<a href="${o.h}" class="${i === sel ? "sel" : ""}" role="option"><small>${esc(o.k)}</small><span>${esc(o.t)}${o.d ? `<em>${esc(o.d)}</em>` : ""}</span></a>`).join("") : '<div class="sknone">No matches. Try a word like "bootstrap", "poll" or "regression".</div>'; const a = res.querySelector(".sel"); if (a) a.scrollIntoView({ block: "nearest" }); }
  function open() { if (!index) index = build(); sk.classList.add("open"); inp.value = ""; search(""); setTimeout(() => inp.focus(), 10); }
  function close() { sk.classList.remove("open"); }
  inp.addEventListener("input", () => search(inp.value));
  inp.addEventListener("keydown", e => { if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(hits.length - 1, sel + 1); render(); } else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); render(); } else if (e.key === "Enter" && hits[sel]) { e.preventDefault(); location.hash = hits[sel].h; close(); } else if (e.key === "Escape") close(); });
  res.addEventListener("click", () => close()); sk.addEventListener("click", e => { if (e.target === sk) close(); });
  document.addEventListener("keydown", e => { const tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); open(); } else if (e.key === "Escape" && sk.classList.contains("open")) close(); });
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-search]")) { e.preventDefault(); open(); } });
  function page(main) { if (reduce) return; main.classList.remove("pg"); void main.offsetWidth; main.classList.add("pg"); }
  function enhance(root) { surfaces(root); reveal(root); ranges(root); sticky(root); onScroll(); }

  window.FX = { enhance, count, confetti, accent, page, reduce, fill, textNode, search: open };
})();
