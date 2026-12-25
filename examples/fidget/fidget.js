(() => {
  const $ = s => document.querySelector(s), root = document.documentElement.style, hosts = [...document.querySelectorAll(".im-host")], say = $("#say"), rest = say.textContent, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let speed = 1, hold = 0, last = -1, back;
  const play = b => { if (still) return; b.classList.remove("im-play"); b.offsetWidth; b.classList.add("im-play"); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove("im-play"), 1700 / speed); };
  const set = (id, fn) => { const i = $(id), f = () => { i.nextElementSibling.textContent = fn(+i.value); }; i.addEventListener("input", f); f(); };
  set("#w", v => { root.setProperty("--im-w", v); return v; });
  set("#s", v => { speed = v; root.setProperty("--im-d", 700 / v + "ms"); return v + "×"; });
  $("#s").addEventListener("change", () => hosts.slice(0, 6).forEach((b, i) => setTimeout(() => play(b), i * 90)));
  $("fieldset").addEventListener("change", e => { root.setProperty("--part", e.target.value); hosts.forEach((b, i) => setTimeout(() => play(b), (i % 6 + (i / 6 | 0)) * 60)); });

  // Press one: it plays, and its SVG lands on the clipboard with the current weight.
  $("#set").addEventListener("click", async e => {
    const b = e.target.closest(".im-host"); if (!b) return; hold = performance.now() + 4000; play(b);
    const s = b.querySelector("svg").cloneNode(true); s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); s.setAttribute("style", `--im-w: ${$("#w").value}`);
    let ok = true; try { await navigator.clipboard.writeText(s.outerHTML); } catch { ok = false; }
    hosts.forEach(x => x.classList.toggle("ok", x === b)); say.textContent = ok ? `${b.dataset.n} is on your clipboard. Add icon-motion.css and it moves.` : "Your browser blocked the clipboard. Try once more."; clearTimeout(back); back = setTimeout(() => { b.classList.remove("ok"); say.textContent = rest; }, 2600);
  });
  $("#set").addEventListener("pointermove", () => hold = performance.now() + 1800);

  // Left alone, one of them always gives in. First load: a wave from the corner.
  hosts.forEach((b, i) => setTimeout(() => play(b), 300 + (i % 6 + (i / 6 | 0)) * 110));
  setInterval(() => { if (document.hidden || performance.now() < hold) return; let n; do n = Math.random() * hosts.length | 0; while (n === last); last = n; play(hosts[n]); }, 850);
})();
