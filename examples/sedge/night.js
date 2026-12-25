(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, card = document.querySelector(".card"), stand = document.querySelector(".stand"), cv = document.querySelector("canvas"), g = cv.getContext("2d");
  // Reeds pressed into the card: a pale line with a dark one beside it reads as an emboss.
  const reeds = card.querySelector(".reeds"); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let out = "";
  for (let i = 0; i < 17; i++) { const x = 6 + i * 18 + rnd() * 8, h = 120 + rnd() * 190, lean = (rnd() - .5) * 90, d = `M${x.toFixed(1)} 436C${x.toFixed(1)} ${(430 - h * .45).toFixed(1)} ${(x + lean * .3).toFixed(1)} ${(430 - h * .8).toFixed(1)} ${(x + lean).toFixed(1)} ${(430 - h).toFixed(1)}`, w = 5 + rnd() * 6; out += `<path d="${d}" stroke="#1F7A5A" stroke-opacity=".5" stroke-width="${w.toFixed(1)}" transform="translate(2.500 3)"/><path d="${d}" stroke="url(#r)" stroke-width="${w.toFixed(1)}"/>`; }
  reeds.innerHTML = out;
  const mirror = document.createElement("div"); mirror.className = "mirror"; mirror.setAttribute("aria-hidden", "true"); const copy = card.cloneNode(true); copy.tabIndex = -1; copy.inert = true; mirror.append(copy); stand.append(mirror);

  let W, H, dpr, flies = [], px = null, py = 0, gx = 0, gy = 0, rx = 0, ry = 0, turn = 0, goal = 0, age = 0, last = performance.now(), rings = [], next = 0;
  const glow = document.createElement("canvas"); glow.width = glow.height = 64; { const q = glow.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,250,190,1)"); r.addColorStop(.12, "rgba(244,240,130,.9)"); r.addColorStop(.4, "rgba(206,226,90,.22)"); r.addColorStop(1, "rgba(180,220,80,0)"); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const n = W < 700 ? 26 : 54; flies = Array.from({ length: n }, () => ({ x: Math.random() * W, y: H * (.12 + Math.random() * .8), s: 7 + Math.random() * 15, a: Math.random() * 7, v: .3 + Math.random() * .7, p: Math.random() * 7 })); };
  const frame = t => {
    const dt = Math.min(48, t - last); last = t; if (!document.hidden) {
      rx += (gx - rx) * .06; ry += (gy - ry) * .06; turn += (goal - turn) * (1 - Math.exp(-dt / 170));
      // The card stands straight for a moment, then leans into the light and starts to float.
      age += dt; const u = Math.min(1, Math.max(0, (age - 800) / 1500)), lean = u * u * (3 - 2 * u);
      if (!still) for (const c of [card, copy]) for (const [k, v] of [["--lean", lean], ["--rx", rx * lean], ["--ry", ry * lean], ["--turn", turn], ["--f", Math.sin((age - 800) * .0011) * 9 * lean]]) c.style.setProperty(k, v.toFixed(3));
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const b = stand.getBoundingClientRect(), o = cv.getBoundingClientRect(), wx = b.left - o.left + b.width / 2, wy = b.bottom - o.top + innerHeight * .035;
      if (t > next) { rings.push(0); next = t + 1500; } rings = rings.map(r => r + dt * .00023).filter(r => r < 1);
      g.lineWidth = 1.4; for (const r of rings) { g.strokeStyle = `rgba(206,246,224,${.42 * (1 - r) * Math.min(1, r * 7)})`; g.beginPath(); g.ellipse(wx, wy, b.width * (.3 + r * 1.05), b.width * (.05 + r * .19), 0, 0, 7); g.stroke(); }
      g.globalCompositeOperation = "lighter";
      for (const f of flies) { f.a += (Math.random() - .5) * .12; let vx = Math.cos(f.a) * f.v, vy = Math.sin(f.a) * f.v * .6; if (px !== null) { const dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy); if (d < 260 && d > 26) { vx += dx / d * 1.1; vy += dy / d * 1.1; } } f.x = (f.x + vx * dt * .05 + W) % W; f.y += vy * dt * .05; if (f.y < H * .06 || f.y > H * .96) f.a = -f.a;
        const k = Math.max(0, Math.sin(t * .0013 * f.v + f.p)); g.globalAlpha = .12 + k * .88; const s = f.s * (1 + k * .7); g.drawImage(glow, f.x - s, f.y - s, s * 2, s * 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    } if (!still) requestAnimationFrame(frame);
  };
  size(); requestAnimationFrame(frame); addEventListener("resize", () => { size(); if (still) requestAnimationFrame(frame); });
  card.addEventListener("click", () => { goal = goal ? 0 : 1; card.classList.toggle("back", !!goal); card.setAttribute("aria-label", goal ? "Turn the card back" : "Turn the card over"); rings.push(0); });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) { addEventListener("pointermove", e => { px = e.clientX; py = e.clientY + scrollY; gx = e.clientX / innerWidth * 2 - 1; gy = e.clientY / innerHeight * 2 - 1; }); document.documentElement.addEventListener("pointerleave", () => px = null); }
})();
