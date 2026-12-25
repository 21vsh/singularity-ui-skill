// The pond: carp printed as halftone. Each fish is a spine that follows its head; every grid cell the body
// covers becomes a dot, bigger where the fish is thicker. The water is the same grid with tiny dots that swell in the wake.
(() => {
  const cv = document.getElementById("pond"), g = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = 11, N = 26;
  const INK = { red: "#E8472B", black: "#16323B", white: "#FFFFFF", pearl: "#F4FBFA", gold: "#F0A91B", amber: "#FFD36B" };
  const KINDS = [
    { len: 380, fat: 50, v: 0.62, a: "white", b: "red", c: "black", cut: [0.1, 0.52], seed: 3 },
    { len: 330, fat: 43, v: 0.74, a: "red", b: "black", c: "white", cut: [0.08, 0.5], seed: 23 },
    { len: 300, fat: 38, v: 0.8, a: "gold", b: "gold", c: "amber", cut: [0, 0.42], seed: 5 },
    { len: 280, fat: 35, v: 0.88, a: "white", b: "red", c: "red", cut: [0.02, 0.7], seed: 11 },
  ];
  let rings = [], W, H, cols, rows, dpr, fish = [], food = [], atlas = {}, wake, pointer = null, raf = 0, last = 0, clock = 0, deep = 0;

  const noise = (x, y, s) => { // smooth value noise, 0 to 1
    const h = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
    const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  };
  const tile = (tone, k) => { // k 0 to 8 is the dot size
    const id = tone + k; if (atlas[id]) return atlas[id];
    const c = document.createElement("canvas"); c.width = c.height = Math.ceil((C + 2) * dpr);
    const t = c.getContext("2d"); t.scale(dpr, dpr); t.fillStyle = INK[tone]; t.beginPath(); t.arc(C / 2 + 1, C / 2 + 1, C * (0.13 + k * 0.047), 0, 7); t.fill();
    return atlas[id] = c;
  };
  const place = (f, x, y, dir) => { f.dir = dir; f.spine = Array.from({ length: N }, (_, i) => [x - Math.cos(dir) * i * f.len / N, y - Math.sin(dir) * i * f.len / N]); };
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    cols = Math.ceil(W / C); rows = Math.ceil(H / C); atlas = {}; wake = new Float32Array(cols * rows);
    const small = W < 700, k = small ? 0.62 : Math.min(1.25, Math.max(0.9, W / 1440));
    const spots = small ? [[0.55, 0.2, 0.35], [0.3, 0.36, 2.9]] : [[0.36, 0.3, 0.42], [0.8, 0.27, 2.75], [0.6, 0.52, -0.35], [0.13, 0.42, -1.0]];
    deep = H * (small ? 0.42 : 0.62);
    fish = spots.map(([x, y, d], i) => { const q = KINDS[i], f = { ...q, len: q.len * k, fat: q.fat * k, phase: i * 1.7, turn: 0 }; place(f, x * W + Math.cos(d) * f.len / 2, y * H + Math.sin(d) * f.len / 2, d); return f; });
  };

  const swim = (f, dt) => {
    const [x, y] = f.spine[0]; f.phase += dt * 0.005 * f.v * (f.rush > 0 ? 2.2 : 1); f.rush = Math.max(0, (f.rush || 0) - dt);
    let want = f.dir + (noise(clock * 0.00022 + f.seed, f.seed, 1) - 0.5) * 2.4;
    const m = 90, toMid = Math.atan2(deep / 2 - y, W / 2 - x);
    if (x < m || x > W - m || y < m || y > deep) want = toMid;
    const crumb = food.reduce((b, c) => { const d = Math.hypot(c.x - x, c.y - y); return !b || d < b.d ? { c, d } : b; }, null);
    if (crumb) { want = Math.atan2(crumb.c.y - y, crumb.c.x - x); if (crumb.d < 26) { crumb.c.gone = true; } }
    else if (pointer) { const d = Math.hypot(pointer.x - x, pointer.y - y); if (d < 150) { want = Math.atan2(y - pointer.y, x - pointer.x); f.rush = Math.max(f.rush, 260); } }
    let da = ((want - f.dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    f.turn += (Math.max(-1, Math.min(1, da)) * (crumb ? 0.0021 : 0.0011) - f.turn) * 0.08; f.dir += f.turn * dt;
    const sp = f.v * (f.rush > 0 ? 2.1 : crumb ? 1.5 : 1) * dt * 0.052, wob = Math.sin(f.phase) * 0.22;
    f.spine[0] = [x + Math.cos(f.dir + wob) * sp, y + Math.sin(f.dir + wob) * sp];
    const seg = f.len / N;
    for (let i = 1; i < N; i++) { const [px, py] = f.spine[i - 1], [cx, cy] = f.spine[i], d = Math.hypot(px - cx, py - cy) || 1; f.spine[i] = [px - (px - cx) / d * seg, py - (py - cy) / d * seg]; }
  };

  const body = t => t < 0.12 ? 0.52 + 0.4 * Math.sin(t / 0.12 * Math.PI / 2) : Math.max(0.16, 0.92 + 0.08 * Math.sin((t - 0.12) * 6) - Math.pow((t - 0.12) / 0.76, 1.7) * 0.86);
  const paint = f => {
    const seen = new Map(), put = (x, y, tone, k, soft) => { const i = Math.floor(x / C), j = Math.floor(y / C); if (i < 0 || j < 0 || i >= cols || j >= rows) return; const id = j * cols + i, was = seen.get(id); if (!was || (was.soft && !soft)) seen.set(id, { i, j, tone, k, soft }); };
    for (let q = 0; q < N * 2; q++) {
      const at = q / 2, i = Math.min(N - 2, Math.floor(at)), r = at - i, t = at / (N - 1), A = f.spine[i], B = f.spine[i + 1];
      const x = A[0] + (B[0] - A[0]) * r, y = A[1] + (B[1] - A[1]) * r, dx = A[0] - B[0], dy = A[1] - B[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      if (t < 0.84) {
        const w = f.fat * body(t);
        for (let s = -w; s <= w; s += C * 0.45) {
          const e = Math.abs(s) / w, n = noise(t * 5.5, s / f.fat * 1.3 + 4, f.seed);
          const tone = t < f.cut[0] ? f.a : n > 0.56 ? f.b : n < 0.3 ? f.c : f.a;
          put(x + nx * s, y + ny * s, tone, Math.max(1, Math.round((1 - e * 0.72) * 8 - (n > 0.75 ? 1 : 0))), e > 0.93);
        }
      } else { // tail: two lobes that open and lag behind the body
        const o = (t - 0.84) / 0.16, w = f.fat * (0.25 + o * 1.15), lag = Math.sin(f.phase - 1.9) * f.fat * 0.5 * o;
        for (let s = -w; s <= w; s += C * 0.45) { if (o > 0.45 && Math.abs(s) < w * (o - 0.3) * 0.72) continue; put(x + nx * (s + lag) - dx / L * o * f.fat * 0.9, y + ny * (s + lag) - dy / L * o * f.fat * 0.9, f.a, o > 0.6 ? 1 : 2, o > 0.4); }
      }
    }
    const fin = (t, len, side, sweep) => { const i = Math.round(t * (N - 1)), A = f.spine[i], B = f.spine[i + 1], dir = Math.atan2(A[1] - B[1], A[0] - B[0]), flap = Math.sin(f.phase * 0.8 + side) * 0.18;
      for (let a = -0.42; a <= 0.42; a += 0.14) for (let r = f.fat * 0.8; r < f.fat * len * (1 - Math.abs(a) * 0.6); r += C * 0.5) { const z = dir + side * (sweep + flap + a); put(A[0] + Math.cos(z) * r, A[1] + Math.sin(z) * r, f.a, r > f.fat * len * 0.62 ? 0 : 1, true); } };
    fin(0.24, 2.0, 1, 2.05); fin(0.24, 2.0, -1, 2.05); fin(0.58, 1.35, 1, 2.35); fin(0.58, 1.35, -1, 2.35);
    for (const [id, c] of seen) { g.drawImage(tile(c.tone, c.k), c.i * C - 1, c.j * C - 1, C + 2, C + 2); if (!c.soft) wake[id] = 1; }
  };

  const frame = now => {
    raf = still ? 0 : requestAnimationFrame(frame);
    const dt = Math.min(48, now - last || 16); if (dt < 24 && !still) return; last = now; clock += dt;
    if (!still) fish.forEach(f => swim(f, dt));
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    rings = rings.filter(r => (r.r += dt * 0.16) < 420);
    g.fillStyle = "#2E8C8A"; g.beginPath();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const id = j * cols + i; wake[id] *= still ? 1 : 0.972; if ((i + j) % 2) continue;
      const x = i * C + C / 2, y = j * C + C / 2; let r = 0.75 + wake[id] * 2.3 + Math.max(0, noise(i * 0.09 + clock * 0.00025, j * 0.09, 9) - 0.6) * 2.6;
      for (const o of rings) { const d = Math.abs(Math.hypot(x - o.x, y - o.y) - o.r); if (d < 26) r += (1 - d / 26) * 2.4 * (1 - o.r / 420); }
      g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.283);
    }
    g.globalAlpha = 0.42; g.fill();
    g.globalAlpha = 1; food = food.filter(c => !c.gone && (c.life -= dt) > 0);
    for (const c of food) g.drawImage(tile("gold", 6), Math.floor(c.x / C) * C - 1, Math.floor(c.y / C) * C - 1, C + 2, C + 2);
    fish.forEach(paint);
  };
  const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
  const drop = (x, y, n = 3) => { rings.push({ x, y, r: 0 }); for (let i = 0; i < n; i++) food.push({ x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 70, life: 9000 }); };

  size(); start();
  let rt; addEventListener("resize", () => { if (cv.clientWidth === W && Math.abs(cv.clientHeight - H) < 120) return; clearTimeout(rt); rt = setTimeout(() => { size(); start(); }, 120); });
  document.addEventListener("visibilitychange", () => document.hidden ? cancelAnimationFrame(raf) : start());
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) { addEventListener("pointermove", e => pointer = { x: e.clientX, y: e.clientY }); document.documentElement.addEventListener("pointerleave", () => pointer = null); }
  addEventListener("pointerdown", e => { if (!still && !e.target.closest("a, button, form")) { drop(e.clientX, e.clientY); } });
  document.querySelector(".feed").addEventListener("click", () => { pointer = null; if (!still) { drop(W * 0.3, deep * 0.6, 4); drop(W * 0.72, deep * 0.4, 4); } });

  // The question box. The page is a demo, so it knows a few answers and says so when it does not.
  const form = document.getElementById("ask"), q = form.q, reply = form.querySelector(".reply"), out = reply.querySelector("p");
  const KNOWN = [
    [/sleep|night|rest/i, "Yes, with their eyes open, because fish have no eyelids. At night a carp sinks near the bottom, holds still and breathes slowly for hours. Leave a dark corner in the pond and they will use it."],
    [/deep|depth|size/i, "Aim for about 1.2 metres for koi. Deep water stays cooler in summer, does not freeze to the bottom in winter, and keeps the fish out of reach of a heron. Goldfish are content with about 60 centimetres."],
    [/know|owner|recogni|remember/i, "They learn fast who brings the food. Koi can tell one person from another by shape, step and voice, and many will come to the surface before the lid is off. Feed at the same time and place each day and it takes about two weeks."],
    [/name|call/i, "Going by looks: Marmalade for an orange one, Biscuit for a pale one, Admiral for anything with a big tail. If it hides all day, Colin."],
  ];
  const say = text => { out.innerHTML = ""; text.split(" ").forEach((w, i) => { const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i); s.style.display = "inline-block"; s.textContent = w; out.append(s, " "); }); reply.classList.add("open"); };
  const mark = () => form.classList.toggle("empty", !q.value.trim());
  form.addEventListener("submit", e => { e.preventDefault(); if (!q.value.trim()) { q.focus(); return; } fish.forEach(f => f.rush = 700); rings.push({ x: W * 0.7, y: deep, r: 0 }); say((KNOWN.find(k => k[0].test(q.value)) || [, "That one is out of my depth. This is a demo pond, and I only know about sleep, depth, names and whether koi know you."])[1]); });
  q.addEventListener("input", () => { mark(); reply.classList.remove("open"); });
  q.addEventListener("keydown", e => { if (e.key === "Escape") { q.value = ""; reply.classList.remove("open"); mark(); } });
  document.querySelectorAll(".ideas button").forEach(b => b.addEventListener("click", () => { q.value = b.textContent; mark(); form.requestSubmit(); }));
})();
