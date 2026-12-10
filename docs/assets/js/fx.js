/* Motion layer: background, cursor glow, scroll progress, reveal on scroll, tilt and spotlight,
   number counters, slider fills, page transitions and confetti. Everything respects reduced motion. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  document.documentElement.classList.add("fx");
  const add = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; document.body.prepend(e); return e; };
  add("div", "aurora", "<i></i><i></i><i></i><i></i>"); const glow = fine && !reduce ? add("div", "glow") : null, bar = add("div", "progress");
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="brandgrad" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#818cf8"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs></svg>');

  /* cursor glow and spotlight / tilt cards */
  let raf = 0, lastEv = null;
  window.addEventListener("pointermove", ev => { lastEv = ev; if (!raf) raf = requestAnimationFrame(() => { raf = 0; const e = lastEv;
    if (glow) { glow.style.setProperty("--gx", e.clientX + "px"); glow.style.setProperty("--gy", e.clientY + "px"); }
    const card = e.target.closest && e.target.closest(".spot, .tilt"); if (!card) return; const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    if (card.classList.contains("tilt") && !reduce) card.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - 0.5) * 9).toFixed(2)}deg) translateY(-4px)`; }); }, { passive: true });
  document.addEventListener("pointerout", e => { const c = e.target.closest && e.target.closest(".tilt"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });

  /* scroll progress + header state */
  const onScroll = () => { const h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.setProperty("--sp", max > 0 ? (h.scrollTop / max).toFixed(4) : 0); document.body.classList.toggle("scrolled", h.scrollTop > 30); };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* reveal on scroll */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -4% 0px", threshold: 0 }) : null;
  const REVEAL = ".page-head > *, .dsh, .rq, .dsdata .dgrid > div, .predict, .xtra, .analysis > .alead, .concepts, .abox, .igrid > div, .repro, .ccard, .dscard, .module, .band .copy, .band .visual, .steps4 a, .stories h2, .stories .rows a, .howto h2, .report, .credits > div, .step, .pager, .marquee";
  function reveal(root) { if (!io || reduce) return; root.querySelectorAll(REVEAL).forEach(el => { if (el.classList.contains("rv")) return; el.classList.add("rv");
      const sib = el.parentElement ? [...el.parentElement.children].filter(x => x.matches(REVEAL)) : [], k = Math.min(sib.indexOf(el), 8); el.style.setProperty("--rd", (k > 0 ? k * 70 : 0) + "ms"); io.observe(el); }); }

  /* surfaces */
  function surfaces(root) { root.querySelectorAll(".chartcard, .controls, .tile, .canbox > div, .igrid > div, .quiz, .predict, .xtra, .band .visual, details.concept").forEach(e => e.classList.add("spot"));
    if (fine) root.querySelectorAll(".dscard, .ccard, .steps4 a").forEach(e => e.classList.add("spot", "tilt")); }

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

  function accent(a1, a2) { const r = document.documentElement.style; if (a1) { r.setProperty("--acc", a1); r.setProperty("--acc2", a2 || a1); } else { r.removeProperty("--acc"); r.removeProperty("--acc2"); } }
  function page(main) { if (reduce) return; main.classList.remove("pg"); void main.offsetWidth; main.classList.add("pg"); }
  function enhance(root) { surfaces(root); reveal(root); ranges(root); onScroll(); }

  window.FX = { enhance, count, confetti, accent, page, reduce, fill, textNode };
})();
