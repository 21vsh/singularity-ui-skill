// Thoughts in orbit: curved panels on a cylinder around the head. Two WebGL canvases share one scene;
// the back one draws what is behind the portrait, the front one what is before it.
(() => {
  const scene = document.querySelector(".scene"), img = scene.querySelector("img"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W0 = 640, H0 = 420;
  const card = (draw, bg) => { const c = document.createElement("canvas"); c.width = W0; c.height = H0; const g = c.getContext("2d"); g.beginPath(); g.roundRect(3, 3, W0 - 6, H0 - 6, 44); g.clip(); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W0, H0); } draw(g); return c; };
  // opened from disk, browsers will not hand photos to WebGL: those cards stay out and the notes carry on
  const photo = (src, fy) => new Promise(ok => { const i = new Image(); i.onload = () => { const c = card(g => { const k = W0 / i.width, h = i.height * k; g.drawImage(i, 0, (H0 - h) * fy, W0, h); }); try { c.getContext("2d").getImageData(0, 0, 1, 1); ok(c); } catch { ok(null); } }; i.onerror = () => ok(null); i.src = src; });
  const note = (lines, bg, ink) => card(g => { g.fillStyle = ink; g.font = '400 70px "Hedvig Letters Serif", serif'; g.textBaseline = "alphabetic"; g.letterSpacing = "-2px"; lines.forEach((l, i) => g.fillText(l, 48, H0 - 52 - (lines.length - 1 - i) * 72)); }, bg);
  const voice = card(g => { g.fillStyle = "#fff"; g.beginPath(); g.arc(98, 210, 46, 0, 7); g.fill(); g.fillStyle = "#2B3FD6"; g.beginPath(); g.moveTo(84, 184); g.lineTo(124, 210); g.lineTo(84, 236); g.fill(); g.fillStyle = "#fff"; for (let i = 0; i < 22; i++) { const h = 22 + Math.abs(Math.sin(i * 1.7) * Math.sin(i * .37 + .6)) * 150; g.beginPath(); g.roundRect(180 + i * 18.5, 210 - h / 2, 8, h, 4); g.fill(); } }, "#2B3FD6");
  const door = card(g => { g.lineWidth = 9; g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#14361F"; g.strokeRect(236, 70, 168, 350); g.beginPath(); g.roundRect(268, 106, 104, 110, 6); g.moveTo(376, 262); g.arc(370, 262, 6, 0, 7); g.moveTo(110, 418); g.lineTo(530, 418); g.moveTo(470, 418); g.lineTo(470, 330); g.moveTo(470, 360); g.bezierCurveTo(440, 340, 436, 310, 440, 296); g.moveTo(470, 340); g.bezierCurveTo(496, 326, 506, 300, 502, 280); g.stroke(); }, "#7CCB92");

  Promise.all([document.fonts.load('400 70px "Hedvig Letters Serif"').catch(() => 0), photo("assets/coast.webp", .62), photo("assets/tree.webp", .72), photo("assets/lake.webp", .5), img.decode().catch(() => 0)]).then(([, coast, tree, lake]) => {
    // angle, height and tilt as they float; "sorted" places each on one of two tidy shelves
    const P = [
      { t: tree, a: 0.15, y: 0.8, h: .2, r: .07 }, { t: note(["Paint the", "door green?"], "#FFFFFF", "#1B2210"), a: 1.05, y: -.56, h: .22, r: -.06 },
      { t: lake, a: 1.62, y: .34, h: .23, r: .05 }, { t: voice, a: 2.4, y: -.4, h: .18, r: .09 }, { t: note(["Call Nana", "back"], "#FF7A4D", "#2B0D03"), a: 2.95, y: .82, h: .21, r: -.07 },
      { t: coast, a: 3.75, y: -.5, h: .24, r: .05 }, { t: door, a: 4.45, y: .7, h: .2, r: -.05 }, { t: note(["A lamp", "made of ice"], "#C9B8FF", "#1E1046"), a: 5.25, y: -.62, h: .22, r: .07 },
    ].filter(p => p.t);
    P.forEach((p, i) => { p.sa = i / P.length * Math.PI * 2 * 1; p.sy = -.52; });

    const VS = `#version 300 es
      in vec2 q; uniform float a, y, h, r, arc, R; uniform vec2 tilt, size, mid; uniform float D; out vec2 uv; out float z; out float inside;
      void main(){ uv = q; vec2 c = (q - .5) * vec2(arc * R, h); c = mat2(cos(r), sin(r), -sin(r), cos(r)) * c; float t = a + c.x / R; vec3 p = vec3(sin(t) * R, y + c.y, cos(t) * R); z = cos(t);
        p.yz = mat2(cos(tilt.x), sin(tilt.x), -sin(tilt.x), cos(tilt.x)) * p.yz; p.xy = mat2(cos(tilt.y), sin(tilt.y), -sin(tilt.y), cos(tilt.y)) * p.xy;
        float k = D / (D - p.z); gl_Position = vec4((mid + p.xy * k) / size * 2. - 1., 0., 1.); }`;
    const FS = `#version 300 es
      precision highp float; in vec2 uv; in float z; uniform sampler2D s; uniform float front; uniform vec3 fog; out vec4 o;
      void main(){ if (front * z < 0.) discard; vec2 u = z > 0. ? vec2(uv.x, 1. - uv.y) : vec2(1. - uv.x, 1. - uv.y); vec4 c = texture(s, u); float f = smoothstep(.1, -1., z) * .5; o = vec4(mix(c.rgb, fog * c.a, f), c.a); }`;
    const SEG = 28, strip = new Float32Array((SEG + 1) * 4); for (let i = 0; i <= SEG; i++) strip.set([i / SEG, 0, i / SEG, 1], i * 4);
    const view = (cv, front) => {
      const g = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) return null;
      const pr = g.createProgram(); [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([k, src]) => { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); g.attachShader(pr, s); }); g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, strip, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "q"); const loc = g.getAttribLocation(pr, "q"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      const aniso = g.getExtension("EXT_texture_filter_anisotropic"); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      const tex = P.map(p => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p.t); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; });
      const u = {}; ["a", "y", "h", "r", "arc", "R", "tilt", "size", "mid", "D", "front", "fog"].forEach(n => u[n] = g.getUniformLocation(pr, n)); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      return { cv, g, u, tex, front };
    };
    const views = [view(scene.querySelector(".back"), -1), view(scene.querySelector(".front"), 1)]; if (views.some(v => !v)) return;

    let W, H, p, mid, dpr; const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = scene.clientWidth; H = scene.clientHeight; const b = img.offsetHeight; p = b / 1.224; const left = img.offsetLeft - img.offsetWidth * .46; mid = [left + img.offsetWidth * .455, H - (img.offsetTop + b * .315)]; views.forEach(v => { v.cv.width = W * dpr; v.cv.height = H * dpr; v.g.viewport(0, 0, v.cv.width, v.cv.height); }); clear(); };
    let spin = -.35, vel = 0, sort = 0, goal = 0, tx = 0, ty = 0, gx = 0, gy = 0, drag = null, last = performance.now(), raf = 0, seen = true;
    // Words stay readable: a card rounding the right side dips under the link, one rounding the left goes over or under the headline.
    const link = document.querySelector("header .link"), h1 = document.querySelector("h1");
    let safe, head; const clear = () => { const s = scene.getBoundingClientRect(), l = link.getBoundingClientRect(), r = document.createRange(); r.setStart(h1, 0); r.setEndBefore(h1.querySelector("em")); const w = r.getBoundingClientRect();
      safe = { x: l.left - s.left, y: s.bottom - l.bottom }; head = { x: w.right > s.left && w.bottom > s.top ? w.right - s.left : -1e9, t: s.bottom - w.top, b: s.bottom - w.bottom }; };
    const ease = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    const steer = (a, y, hh, r, tilt, R, over) => {
      const D = p * 2.6, w = hh * W0 / H0, half = w / R / 2, tall = hh / 2 + Math.abs(r) * w / 2; let right = -1e9, left = 1e9, top = -1e9, low = 1e9;
      for (let i = -2; i <= 2; i++) for (const e of [1, -1]) { const t = a + half * i / 2, X = Math.sin(t) * R, Z = Math.cos(t) * R, Y = y + tall * e, y1 = Math.cos(tilt[0]) * Y - Math.sin(tilt[0]) * Z, z1 = Math.sin(tilt[0]) * Y + Math.cos(tilt[0]) * Z, k = D / (D - z1),
        sx = mid[0] + (Math.cos(tilt[1]) * X - Math.sin(tilt[1]) * y1) * k, sy = mid[1] + (Math.sin(tilt[1]) * X + Math.cos(tilt[1]) * y1) * k; right = Math.max(right, sx); left = Math.min(left, sx); top = Math.max(top, sy); low = Math.min(low, sy); }
      const byLink = Math.max(0, top - safe.y + 10) * ease((right - safe.x + p * .34) / (p * .3)), near = ease((head.x + p * .36 - left) / (p * .32));
      return (Math.max(0, head.t - low + 6) * over - Math.max(0, top - head.b + 6) * (1 - over)) * near - byLink;
    };
    const draw = () => {
      const R = p * .56, s = sort * sort * (3 - 2 * sort), mix = (a, b) => a + (b - a) * s, order = P.map((q, i) => ({ q, i, a: mix(q.a, q.sa + (q.sa - q.a > Math.PI ? -Math.PI * 2 : 0)) + spin })).sort((m, n) => Math.cos(m.a) - Math.cos(n.a));
      const tilt = [.16 + ty * .09, -.1 * (1 - s * .5) + tx * .05];
      for (const o of order) { const { q, i, a } = o; o.hh = mix(q.h, .285) * p; o.y = (mix(q.y, q.sy) * .5 + (still ? 0 : Math.sin(last * .0006 + i * 1.9) * .012 * (1 - s))) * p; o.y += steer(a, o.y, o.hh, q.r * (1 - s), tilt, R, q.y > .5 ? 1 - ease(s) : 0); }
      for (const v of views) { const { g, u } = v; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform1f(u.R, R); g.uniform2f(u.tilt, tilt[0], tilt[1]); g.uniform2f(u.size, W, H); g.uniform2f(u.mid, mid[0], mid[1]); g.uniform1f(u.D, p * 2.6); g.uniform1f(u.front, v.front); g.uniform3f(u.fog, .87, .93, .62);
        for (const { q, i, a, y, hh } of order) { g.bindTexture(g.TEXTURE_2D, v.tex[i]); g.uniform1f(u.a, a); g.uniform1f(u.y, y); g.uniform1f(u.h, hh); g.uniform1f(u.r, q.r * (1 - s)); g.uniform1f(u.arc, hh * W0 / H0 / R); g.drawArrays(g.TRIANGLE_STRIP, 0, (SEG + 1) * 2); } }
    };
    const frame = now => { const dt = Math.min(50, now - last); last = now; sort += (goal - sort) * (1 - Math.exp(-dt / 260)); tx += (gx - tx) * .06; ty += (gy - ty) * .06; if (!drag) { vel *= Math.exp(-dt / 700); spin += (vel + (still ? 0 : .00013)) * dt; } draw(); raf = seen && !document.hidden && (!still || Math.abs(goal - sort) > .001 || drag || Math.abs(vel) > .00001) ? requestAnimationFrame(frame) : 0; };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    size(); wake(); new ResizeObserver(() => { size(); draw(); }).observe(scene);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(scene); document.addEventListener("visibilitychange", wake);
    const btn = document.querySelector(".sort"); btn.addEventListener("click", () => { goal = goal ? 0 : 1; btn.setAttribute("aria-pressed", !!goal); btn.lastElementChild.textContent = goal ? "Let them drift" : "Sort these"; vel = .0011; wake(); });
    scene.addEventListener("pointerdown", e => { drag = { x: e.clientX, t: performance.now() }; scene.setPointerCapture(e.pointerId); wake(); });
    scene.addEventListener("pointermove", e => { if (!drag) return; const d = e.clientX - drag.x, t = performance.now(); spin += d * .0042; vel = d * .0042 / Math.max(8, t - drag.t); drag = { x: e.clientX, t }; });
    ["pointerup", "pointercancel"].forEach(n => scene.addEventListener(n, () => drag = null));
    if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { gx = e.clientX / innerWidth * 2 - 1; gy = e.clientY / innerHeight * 2 - 1; });
  });
})();
