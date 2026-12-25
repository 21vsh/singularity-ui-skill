(() => {
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches, sw = document.querySelector(".switch"), lamp = document.querySelector(".lamp");
  // The light goes out in a circle that grows from the switch.
  sw.addEventListener("click", async () => {
    const flip = () => { const on = root.classList.toggle("dark"); sw.setAttribute("aria-checked", on); sw.setAttribute("aria-label", on ? "Turn the lights on" : "Turn the lights off"); };
    kick = 26;
    if (still || !document.startViewTransition) return flip();
    const r = sw.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    await document.startViewTransition(flip).ready;
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 850, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
  });
  document.querySelectorAll("[name=c]").forEach(r => r.addEventListener("change", () => { root.style.setProperty("--hue", r.value); kick = -22; }));
  // The lamp turns lazily and leans toward the pointer.
  let kick = 0, a = 0, x = 0, y = 0, gx = 0, gy = 0, t0 = performance.now(); if (still) return;
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => { gx = e.clientX / innerWidth * 2 - 1; gy = e.clientY / innerHeight * 2 - 1; });
  const tick = t => { if (!document.hidden) { const dt = Math.min(48, t - t0); a += dt * .0035 + kick * dt * .004; kick *= Math.exp(-dt / 420); x += (gx - x) * .05; y += (gy + Math.sin(t * .0009) * .7 - y) * .05; lamp.style.setProperty("--a", (a + x * 7).toFixed(2)); lamp.style.setProperty("--px", x.toFixed(3)); lamp.style.setProperty("--py", y.toFixed(3)); } t0 = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();
