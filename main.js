/* Muhammad Zahoor — portfolio interactions. No dependencies. */
(() => {
  "use strict";

  const doc = document.documentElement;
  doc.classList.add("js");

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // small seeded PRNG so generative bits are stable per project
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ───────── 1. Hero name: denoising from noise, like a diffusion sampler ───────── */
  const hero = $(".hero");
  const stepEl = $("[data-step]");
  const NOISE = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/\\~?";
  const lines = $$("[data-denoise]");

  const cells = [];
  lines.forEach((line, li) => {
    const word = line.dataset.denoise;
    line.setAttribute("aria-hidden", "true");
    [...word].forEach((ch, ci) => {
      const g = document.createElement("span");
      g.className = "g";
      g.textContent = ch;
      g.dataset.final = ch;
      line.appendChild(g);
      cells.push({ el: g, final: ch, order: li * 0.18 + ci / word.length });
    });
  });

  const settleAll = () => {
    cells.forEach((c) => {
      c.el.textContent = c.final;
      c.el.classList.remove("is-noise");
      c.el.classList.add("is-set");
    });
    if (stepEl) stepEl.textContent = "050";
    hero && hero.classList.add("is-settled");
  };

  const runDenoise = () => {
    // lock every cell to the width of its final glyph so noise never shifts layout
    cells.forEach((c) => {
      c.el.style.width = "";
      c.el.style.width = c.el.getBoundingClientRect().width + "px";
    });
    if (reduce) return settleAll();

    const r = rng(7);
    const DURATION = 1900;
    const STEPS = 50;
    cells.forEach((c) => {
      // later letters resolve later, with jitter (a rough noise schedule)
      c.at = DURATION * clamp(0.18 + c.order * 0.5 + r() * 0.35, 0, 0.98);
      c.el.classList.add("is-noise");
      c.next = 0;
    });

    const t0 = performance.now();
    const tick = (now) => {
      const t = now - t0;
      let pending = 0;
      for (const c of cells) {
        if (c.done) continue;
        if (t >= c.at) {
          c.done = true;
          c.el.textContent = c.final;
          c.el.classList.remove("is-noise");
          c.el.classList.add("is-set");
        } else {
          pending++;
          if (t >= c.next) {
            c.el.textContent = NOISE[(Math.random() * NOISE.length) | 0];
            c.next = t + 45 + Math.random() * 70;
          }
        }
      }
      if (stepEl) stepEl.textContent = String(Math.min(STEPS, Math.round((t / DURATION) * STEPS))).padStart(3, "0");
      if (pending) requestAnimationFrame(tick);
      else settleAll();
    };
    requestAnimationFrame(tick);
  };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(runDenoise);
  window.addEventListener("resize", () => {
    cells.forEach((c) => {
      c.el.style.width = "";
      if (c.done || c.el.classList.contains("is-set")) c.el.style.width = c.el.getBoundingClientRect().width + "px";
    });
  });

  /* ───────── 2. Latent field: a grid of noisy points that snaps into order near the cursor ───────── */
  const field = $("[data-field]");
  if (field) {
    const ctx = field.getContext("2d");
    const GAP = 24;
    let w = 0, h = 0, dpr = 1, cols = 0, rows = 0;
    let mx = -9999, my = -9999, tx = -9999, ty = -9999;
    let running = false, raf = 0, color = "#fff";

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const b = field.getBoundingClientRect();
      w = b.width; h = b.height;
      field.width = w * dpr; field.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP) + 1;
      rows = Math.ceil(h / GAP) + 1;
      color = getComputedStyle(hero).color || "#fff";
    };

    const draw = (time) => {
      const t = time * 0.00035;
      mx += (tx - mx) * 0.12;
      my += (ty - my) * 0.12;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const R = Math.min(220, w * 0.28);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * GAP + (y % 2 ? GAP / 2 : 0);
          const py = y * GAP;
          const n1 = Math.sin(x * 0.31 + t * 2.1) * Math.cos(y * 0.23 - t * 1.4);
          const n2 = Math.sin((x + y) * 0.11 + t * 0.9) * Math.cos((x - y) * 0.07 - t);
          const dx = px - mx, dy = py - my;
          const d = Math.sqrt(dx * dx + dy * dy);
          const k = d < R ? (d / R) ** 2 : 1; // 0 at cursor → fully denoised
          const amp = 9 * k;
          const ox = (n1 + n2 * 0.6) * amp;
          const oy = (n2 - n1 * 0.5) * amp;
          const a = 0.1 + (1 - k) * 0.55 + (n2 + 1) * 0.04;
          ctx.globalAlpha = a;
          const s = 1.3 + (1 - k) * 0.9;
          ctx.fillRect(px + ox - s / 2, py + oy - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    size();
    reduce ? draw(0) : start();
    new ResizeObserver(() => { size(); if (reduce) draw(0); }).observe(field);
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(field);
    
    hero.addEventListener("pointermove", (e) => {
      const b = field.getBoundingClientRect();
      tx = e.clientX - b.left; ty = e.clientY - b.top;
      if (mx < -999) { mx = tx; my = ty; }
    });
    hero.addEventListener("pointerleave", () => { tx = -9999; ty = -9999; });
  }

  /* ───────── 3. Nav: hide on scroll down, show on scroll up, progress line, active section ───────── */
  const nav = $("[data-nav]");
  const bar = $("[data-progress]");
  let lastY = window.scrollY, ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = doc.scrollHeight - window.innerHeight;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > lastY && y > window.innerHeight * 0.6);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    lastY = y;
    if (hero && !reduce) hero.style.setProperty("--hp", Math.min(1, y / (window.innerHeight * 0.9)).toFixed(3));
    litWords();
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  const links = $$(".nav__links a");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id ? "true" : "false"));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ───────── 4. Reveal on enter ───────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
  $$("[data-reveal]").forEach((el, i) => {
    const sib = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal")) : [];
    const idx = sib.indexOf(el);
    if (idx > 0) el.style.setProperty("--d", `${Math.min(idx, 6) * 0.07}s`);
    io.observe(el);
  });

  /* ───────── 5. About: words light up as you read down the page ───────── */
  const lede = $("[data-words]");
  let words = [];
  if (lede) {
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(lede);
    words = $$(".w", lede);
  }
  function litWords() {
    if (!words.length) return;
    if (reduce) { words.forEach((w) => w.classList.add("is-lit")); return; }
    const b = lede.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.85 - b.top) / (b.height + vh * 0.35), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
  }
  litWords();

  /* ───────── 6. Work: a generative preview card follows the cursor ───────── */
  const preview = $("[data-preview]");
  if (preview && !reduce && window.matchMedia("(hover: hover)").matches) {
    const cv = $("canvas", preview);
    const c2 = cv.getContext("2d");
    const label = $("[data-preview-label]", preview);
    const palettes = [
      ["#f7f7f5", "#3b5b7a", "#111111"],
      ["#eef1f4", "#334155", "#9aa9b8"],
      ["#ffffff", "#111111", "#3b5b7a"],
      ["#f1ede6", "#3b5b7a", "#6b7280"],
    ];
    const paint = (seed, pi) => {
      const r = rng(seed);
      const [bg, a, b] = palettes[pi % palettes.length];
      const W = cv.width, H = cv.height;
      c2.fillStyle = bg; c2.fillRect(0, 0, W, H);
      c2.lineWidth = 1.1;
      // flow-field strands
      for (let i = 0; i < 140; i++) {
        let x = r() * W, y = r() * H;
        c2.strokeStyle = r() > 0.7 ? a : b;
        c2.globalAlpha = 0.25 + r() * 0.6;
        c2.beginPath(); c2.moveTo(x, y);
        for (let s = 0; s < 40; s++) {
          const ang = Math.sin(x * 0.012 + seed) * 2 + Math.cos(y * 0.015 - seed * 0.3) * 2;
          x += Math.cos(ang) * 3; y += Math.sin(ang) * 3;
          c2.lineTo(x, y);
        }
        c2.stroke();
      }
      c2.globalAlpha = 1;
    };

    let px = 0, py = 0, cx = 0, cy = 0, on = false, raf = 0;
    const loop = () => {
      cx += (px - cx) * 0.16; cy += (py - cy) * 0.16;
      preview.style.left = cx + "px"; preview.style.top = cy + "px";
      if (on || Math.abs(px - cx) > 0.5) raf = requestAnimationFrame(loop);
    };
    $$(".work__item").forEach((item, i) => {
      const link = $(".work__link", item);
      link.addEventListener("pointerenter", (e) => {
        paint(Number(item.dataset.seed) || i + 1, i);
        label.textContent = $(".work__title", item).textContent;
        if (!on) { cx = px = e.clientX + 180; cy = py = e.clientY; }
        on = true; preview.classList.add("is-on");
        cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      });
      link.addEventListener("pointermove", (e) => { px = e.clientX + 180; py = e.clientY; });
      link.addEventListener("pointerleave", () => { on = false; preview.classList.remove("is-on"); });
    });
  }

  /* ───────── 7. Toolkit: render skills as tokens with ids ───────── */
  const tokens = $("[data-tokens]");
  if (tokens) {
    const items = $$("li", tokens);
    const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 100000; };
    items.forEach((li, i) => {
      li.style.setProperty("--i", i);
      li.dataset.id = "id " + hash(li.textContent.trim() + i);
      li.tabIndex = 0;
    });
    const count = $("[data-token-count]");
    if (count) count.textContent = items.length;
    const tio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tokens.classList.add("is-in"); tio.disconnect(); } }, { threshold: 0.2 });
    tio.observe(tokens);
  }

  /* ───────── 7b. Cursor ring that grows over anything you can press ───────── */
  const ring = $("[data-cursor]");
  if (ring && !reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let rx = -100, ry = -100, cx = -100, cy = -100, live = false;
    const follow = () => {
      cx += (rx - cx) * 0.2; cy += (ry - cy) * 0.2;
      ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    };
    window.addEventListener("pointermove", (e) => {
      rx = e.clientX; ry = e.clientY;
      if (!live) { live = true; cx = rx; cy = ry; ring.classList.add("is-on"); requestAnimationFrame(follow); }
      const hot = e.target.closest && e.target.closest("a, button, input, [data-tokens] li");
      ring.classList.toggle("is-big", !!hot);
    }, { passive: true });
    document.addEventListener("pointerleave", () => ring.classList.remove("is-on"));
    document.addEventListener("pointerenter", () => live && ring.classList.add("is-on"));
  }

  /* ───────── 8. Contact: live local clock (Pakistan) and a magnetic email link ───────── */
  const clock = $("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" });
    const set = () => (clock.textContent = fmt.format(new Date()));
    set(); setInterval(set, 15000);
  }

  const magnet = $("[data-magnet]");
  if (magnet && !reduce && window.matchMedia("(hover: hover)").matches) {
    magnet.addEventListener("pointermove", (e) => {
      const b = magnet.getBoundingClientRect();
      const x = (e.clientX - b.left - b.width / 2) * 0.18;
      const y = (e.clientY - b.top - b.height / 2) * 0.3;
      magnet.style.transform = `translate(${x}px, ${y}px)`;
    });
    magnet.addEventListener("pointerleave", () => {
      magnet.style.transition = "transform .6s cubic-bezier(.22,1,.36,1), color .3s, border-color .3s";
      magnet.style.transform = "";
      setTimeout(() => (magnet.style.transition = ""), 600);
    });
  }
})();
