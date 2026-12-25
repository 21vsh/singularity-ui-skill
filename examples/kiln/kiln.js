(() => {
  const cv = document.querySelector("canvas"), g = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches, low = document.createElement("canvas"), lg = low.getContext("2d");
  let W, H, dpr, N, cw, a, y0, yT, cx, heat = 0, px = null, py = 0, warm = [], embers = [], last = performance.now(), clock = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; low.width = Math.ceil(W / 10); low.height = Math.ceil(H / 10); N = W < 700 ? 13 : 2 * Math.round(W / 76) + 1; cw = W / N; cx = W / 2; a = W < 700 ? W * .47 : Math.min(W * .37, 640); y0 = H * (W < 700 ? .5 : .66); yT = H * (W < 700 ? .14 : .1); warm = Array(N).fill(0); };
  // heat 0 to 1 becomes black, ember, orange, straw, white
  const RAMP = [[0, 12, 8, 7], [.16, 30, 10, 7], [.36, 96, 22, 8], [.58, 204, 58, 12], [.78, 255, 122, 38], [.92, 255, 192, 108], [1, 255, 240, 214]];
  const colour = h => { h = Math.max(0, Math.min(1, h)); let i = 1; while (h > RAMP[i][0]) i++; const p = RAMP[i - 1], q = RAMP[i], k = (h - p[0]) / (q[0] - p[0]); return `rgb(${p[1] + (q[1] - p[1]) * k | 0},${p[2] + (q[2] - p[2]) * k | 0},${p[3] + (q[3] - p[3]) * k | 0})`; };
  const frame = t => {
    const dt = Math.min(48, t - last); last = t; if (!still) clock += dt; heat *= Math.exp(-dt / 900);
    if (!document.hidden) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#0A0706"; g.fillRect(0, 0, W, H);
      const inner = g.createRadialGradient(cx, H * 1.08, 0, cx, H * 1.08, H * .62); inner.addColorStop(0, `rgba(190,54,14,${.3 + heat * .5})`); inner.addColorStop(1, "rgba(120,24,8,0)"); g.fillStyle = inner; g.fillRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const x = i * cw, mid = x + cw / 2, dx = Math.abs(mid - cx), inside = dx < a, end = inside ? y0 - (y0 - yT) * Math.sqrt(1 - (dx / a) ** 2) : H + 40;
        const near = px === null ? 0 : Math.exp(-(((mid - px) / (cw * 2.2)) ** 2)); warm[i] += (near - warm[i]) * .06;
        const f = .86 + .1 * Math.sin(clock * .0011 + i * 1.37) + .06 * Math.sin(clock * .0029 + i * 2.9) + warm[i] * .24 + heat * .5, L = H * (.2 + .05 * Math.sin(clock * .0007 + i * .8) + warm[i] * .12 + heat * .3);
        const top = inside ? Math.max(-20, end - H * 1.1) : -20, G = g.createLinearGradient(0, top, 0, end), S = 14;
        for (let s = 0; s <= S; s++) { const y = top + (end - top) * s / S; let d; if (y < y0) { const e = Math.hypot((mid - cx) / a, (y - y0) / (y0 - yT)); d = (e - 1) * Math.min(a, y0 - yT) * .9; } else d = dx - a; G.addColorStop(s / S, colour(Math.exp(-Math.max(0, d) / L) * f)); }
        g.fillStyle = G; g.beginPath(); g.roundRect(x + 1.5, top, cw - 3, end - top, [0, 0, Math.min(16, cw * .24), Math.min(16, cw * .24)]); g.fill();
        const sh = g.createLinearGradient(x, 0, x + cw, 0); sh.addColorStop(0, "rgba(0,0,0,.42)"); sh.addColorStop(.32, "rgba(255,220,180,.05)"); sh.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = sh; g.fill();
      }
      if (!still && embers.length < 26 + heat * 60 && Math.random() < .3 + heat) embers.push({ x: cx + (Math.random() - .5) * a * 1.7, y: H + 6, v: .5 + Math.random() * 1.1, r: .7 + Math.random() * 1.5, p: Math.random() * 7, l: 1 });
      embers = embers.filter(e => (e.l -= dt * .00022) > 0); for (const e of embers) { e.y -= e.v * dt * .07; e.x += Math.sin(clock * .002 + e.p) * .35; g.globalAlpha = e.l * .9; g.fillStyle = "#FFB066"; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill(); } g.globalAlpha = 1;
      lg.filter = "contrast(1.5) brightness(.8) blur(3px)"; lg.globalCompositeOperation = "copy"; lg.drawImage(cv, 0, 0, low.width, low.height); g.globalCompositeOperation = "lighter"; g.globalAlpha = .42; g.imageSmoothingEnabled = true; g.drawImage(low, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    } if (!still) requestAnimationFrame(frame);
  };
  size(); requestAnimationFrame(frame); addEventListener("resize", () => { size(); if (still) requestAnimationFrame(frame); });
  if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) { addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; }); document.documentElement.addEventListener("pointerleave", () => px = null); }

  // A real SHA-256, worked out here in the browser.
  const out = document.querySelector(".out"), fire = async (name, buf) => { const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map(b => b.toString(16).padStart(2, "0")).join(""); heat = 1; out.textContent = `The mark for ${name} is `; const b = document.createElement("b"); b.textContent = h.match(/.{8}/g).slice(0, 4).join(" "); out.append(b); };
  document.getElementById("file").addEventListener("change", async e => { const f = e.target.files[0]; if (f) fire(f.name, await f.arrayBuffer()); });
  const WORDS = ["clay", "Clay", "clay.", "glaze"]; let k = 0; document.getElementById("try").addEventListener("click", () => { const w = WORDS[k++ % WORDS.length]; fire(`“${w}”`, new TextEncoder().encode(w)); });
})();
