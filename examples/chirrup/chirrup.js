(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = s => document.querySelector(s), hold = $(".hold"), pals = [...document.querySelectorAll(".pal")];
  requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add("ready"), 200));

  // Eyes follow the pointer.
  if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", e => pals.forEach(p => {
    const r = p.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    p.style.setProperty("--lx", (dx / d * k).toFixed(2)); p.style.setProperty("--ly", (dy / d * k).toFixed(2)); }));
  const hop = p => { p.classList.remove("hop"); void p.offsetWidth; p.classList.add("hop"); };
  pals.forEach(p => { p.addEventListener("click", () => hop(p)); p.addEventListener("animationend", e => e.animationName === "hop" && p.classList.remove("hop")); });

  // The brush repaints both characters, the word and the doodles.
  const PAINTS = [["#FFA51F", "#F0532D", "#FFC766", "#D8750B", "#4A63F2", "#B9E34B", "#26339F"], ["#FF8FB4", "#E5304F", "#FFC4D6", "#C24B78", "#0C7C66", "#FFC93C", "#064C3F"], ["#7ED0F7", "#2F62D9", "#C4EBFF", "#3B93C2", "#D43D2A", "#FFB3A1", "#8E1F12"]];
  let paint = 0; $(".brush").addEventListener("click", () => { paint = (paint + 1) % PAINTS.length; ["--p1", "--p2", "--p3", "--pside", "--b1", "--b3", "--bside"].forEach((v, i) => document.documentElement.style.setProperty(v, PAINTS[paint][i])); pals.forEach(hop); });

  // Open the chat: the two of them argue about lunch.
  const LINES = [["Soup again?", 0], ["Soup is a drink.", 1], ["You had cereal for dinner", 0], ["That was salad", 1]];
  const btn = $(".open"), chat = $(".chat"); let timers = [];
  btn.addEventListener("click", () => {
    const on = hold.classList.toggle("is-open"); btn.textContent = on ? "Close" : "Open"; btn.setAttribute("aria-expanded", on);
    timers.forEach(clearTimeout); chat.innerHTML = "";
    timers = on ? LINES.map(([text, who], i) => setTimeout(() => { const li = document.createElement("li"); if (who) li.className = "r"; li.textContent = text; chat.append(li); hop(pals[who]); }, still ? 0 : 350 + i * 1050)) : [];
  });

  const box = $("#more"); document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => { box.showModal(); document.getElementById(b.dataset.open).scrollIntoView({ block: "nearest" }); }));
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
})();
