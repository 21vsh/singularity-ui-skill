(() => {
  const $ = s => document.querySelector(s), icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], NEED = [6, 6, 6, 6, 6, 3, 1], NUM = ["no", "one", "two", "three", "four", "five", "six"];
  const KIND = { E: { t: "8 to 16", n: "Early", h: 8, a: 8, b: 16 }, L: { t: "12 to 20", n: "Late", h: 8, a: 12, b: 20 }, N: { t: "20 to 8", n: "Night", h: 12, a: 20, b: 24 } };
  const ROLE = { vet: "Vet", nurse: "Nurse", desk: "Front desk" };
  const STAFF = [["Priya Nair", "vet", 40, "EELEE--"], ["Tom Achebe", "vet", 32, "L-EL-N-"], ["Elif Demir", "vet", 40, "LLE-VVV"], ["Linnea Berg", "nurse", 40, "EEEEE--"], ["Mateo Ruiz", "nurse", 32, "-LL-LE-"], ["Hana Sato", "nurse", 40, "LE-EL-E"], ["Owen Clarke", "desk", 40, "EEEEE--"], ["Zainab Yusuf", "desk", 24, "--L-LE-"]]
    .map(([name, role, hours, week]) => ({ name, first: name.split(" ")[0], role, hours, week, img: `avatars/${name.toLowerCase().replace(" ", "-")}.svg` }));
  const START = new Date(2027, 2, 8), TODAY = 2;
  let week = 0, pick = TODAY, undo = null, timer;
  const weeks = {}, make = w => STAFF.map((p, i) => [...(w ? STAFF.filter(q => q.role === p.role).at((STAFF.filter(q => q.role === p.role).indexOf(p) + w) % 2 - 1).week : p.week)].map(k => w && k === "V" ? "-" : k));
  const rota = () => weeks[week] ??= make(week), at = (d, r = rota()) => r.filter(x => KIND[x[d]]).length;
  let asks = [
    { p: 3, text: "Off Thursday and Friday for her sister’s wedding", go: r => { r[3][3] = r[3][4] = "V"; } },
    { p: 4, text: "Can Owen take his Saturday early?", go: r => { r[4][5] = "-"; r[6][5] = "E"; } },
    { p: 7, text: "Called in ill for today’s late shift", go: r => { r[7][2] = "V"; } }];

  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);
  const gaps = r => NEED.map((n, d) => n - at(d, r)), shortText = r => { const g = gaps(r), s = DAYS.filter((_, d) => g[d] > 0), t = g.reduce((a, b) => a + Math.max(0, b), 0); return !s.length ? "" : s.length === 1 ? `${s[0]} is ${NUM[t]} ${t > 1 ? "people" : "person"} short` : `${list(s)} are short`; };

  function draw(fresh) {
    const r = rota(), g = gaps(r), date = d => new Date(START.getFullYear(), START.getMonth(), START.getDate() + week * 7 + d), a = date(0), b = date(6), mo = x => x.toLocaleDateString("en-GB", { month: "short" });
    $("#range").textContent = a.getMonth() === b.getMonth() ? `${a.getDate()} to ${b.getDate()} ${mo(b)}` : `${a.getDate()} ${mo(a)} to ${b.getDate()} ${mo(b)}`;
    const say = shortText(r), filled = NEED.reduce((s, n, d) => s + Math.min(n, at(d)), 0), all = NEED.reduce((x, y) => x + y);
    if ($("#say").textContent !== (say || "The week is covered")) $("#say").textContent = say || "The week is covered"; $("#sub").textContent = `Otter Lane Vets has ${filled} of ${all} shifts filled.`;
    $("#fix").className = say ? "btn" : "btn calm"; $("#fix").innerHTML = say ? icon("magic-wand-fill") + "Fill the gap" : icon("printer-bold") + "Print the week";
    let h = `<span class="corner">8 people</span>` + DAYS.map((n, d) => `<button type="button" class="dayh${g[d] > 0 ? " short" : ""}${!week && d === TODAY ? " now" : ""}" data-d="${d}" aria-pressed="${pick === d}" aria-label="${n}, ${at(d)} of ${NEED[d]} filled"><span>${n.slice(0, 3)}<b>${date(d).getDate()}</b></span><span class="pips">${Array.from({ length: Math.max(NEED[d], at(d)) }, (_, i) => `<i class="${i >= at(d) ? "gap" : i >= NEED[d] ? "extra" : ""}"></i>`).join("")}</span></button>`).join("");
    STAFF.forEach((p, i) => {
      h += `<div class="who ${p.role}" data-role="${p.role}"><img src="${p.img}" alt="" width="36" height="36"><span>${p.first} <span class="last-name">${p.name.split(" ")[1]}</span><small>${ROLE[p.role]}</small></span></div>`;
      r[i].forEach((k, d) => {
        const c = `cell${g[d] > 0 ? " short" : ""}${pick === d ? " pick" : ""}`; let inner;
        if (KIND[k]) inner = `<button type="button" class="shift ${p.role}${k === "N" ? " night" : ""}${fresh === `${i}-${d}` ? " new" : ""}" data-p="${i}" data-d="${d}" aria-label="${p.name}, ${DAYS[d]}, ${KIND[k].t}. Arrow keys move it.">${k === "N" ? `<span>${icon("moon-stars-fill")}${KIND[k].t}</span>` : KIND[k].t}<small>${KIND[k].n}</small></button>`;
        else if (k === "V") { const f = r[i][d - 1] !== "V", l = r[i][d + 1] !== "V"; inner = `<div class="away${f ? " first" : ""}${l ? " last" : ""}">${f || pick === d && innerWidth < 768 ? icon("airplane-tilt-fill") + "Away" : ""}</div>`; }
        else inner = `<button type="button" class="add" data-p="${i}" data-d="${d}" aria-label="Give ${p.name} a shift on ${DAYS[d]}">${icon("plus-bold")}</button>`;
        h += `<div class="${c}" data-role="${p.role}" data-p="${i}" data-d="${d}">${inner}</div>`;
      });
    });
    $("#grid").innerHTML = h; filter(); drawAsks(); drawDay(); drawBars();
  }
  const filter = () => { const on = new Set([...document.querySelectorAll(".roles :checked")].map(x => x.value)); document.querySelectorAll("#grid [data-role]").forEach(e => e.classList.toggle("dim", !on.has(e.dataset.role))); };
  function drawAsks() {
    $("#count").textContent = asks.length; $("#count").classList.toggle("none", !asks.length);
    $("#asks").innerHTML = asks.map((a, i) => { const base = weeks[0] ??= make(0), t = base.map(x => [...x]); a.go(t); const was = shortText(base), will = shortText(t), bad = gaps(t).some((g, d) => g > 0 && g > gaps(base)[d]);
      return `<li><div class="ask"><img src="${STAFF[a.p].img}" alt="" width="40" height="40"><div><b>${STAFF[a.p].name}</b><p>${a.text}</p></div></div><p class="effect${bad ? " bad" : ""}">${icon(bad ? "warning-fill" : "check-bold")}${bad ? will.replace(" is ", " would be ").replace(" are ", " would be ") : was === will ? "Cover stays the same" : "Still covered"}</p><div class="yn"><button type="button" class="yes" data-i="${i}">Approve</button><button type="button" data-i="${i}">Decline</button></div></li>`; }).join("") || `<li class="none">Nothing is waiting. Go and see the dogs.</li>`;
  }
  function drawDay() {
    const d = week ? pick : TODAY, r = rota(), W = 560, H = 176, hrs = Array.from({ length: 14 }, (_, i) => i + 7), on = hrs.map(h => r.filter(x => KIND[x[d]] && KIND[x[d]].a <= h && h < KIND[x[d]].b).length), need = hrs.map(h => h < 8 || h >= 20 ? 0 : d > 4 ? 1 : h < 12 || h >= 17 ? 3 : 5), top = 8, base = H - 26, y = v => base - v / top * (base - 6), w = W / hrs.length;
    $("#todayh").textContent = !week ? "In the building today" : `In the building on ${DAYS[d]}`;
    let path = ""; need.forEach((n, i) => { path += `${i ? "L" : "M"}${i * w} ${y(n)}L${(i + 1) * w} ${y(n)}`; });
    $("#day").innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Staff on shift for each hour, highest ${Math.max(...on)} people">${hrs.map((h, i) => `<rect class="hit" x="${i * w}" y="0" width="${w}" height="${base}" data-t="${h}:00, ${on[i]} on shift, ${need[i]} needed" data-x="${(i + .5) / hrs.length}"/><rect class="col" x="${i * w + 2}" y="${on[i] ? y(on[i]) : base - 3}" width="${w - 4}" height="${on[i] ? base - y(on[i]) : 3}" rx="5" pointer-events="none"/>`).join("")}<path class="need" d="${path}" vector-effect="non-scaling-stroke" pointer-events="none"/></svg><div class="hrs" aria-hidden="true">${hrs.map(h => `<span>${h % 3 ? "" : h}</span>`).join("")}</div><div class="tip"></div>`;
  }
  function drawBars() {
    const r = rota(), max = 52; if ($("#bars").children.length !== STAFF.length) $("#bars").innerHTML = STAFF.map(p => `<li><span>${p.first}</span><div class="track ${p.role}"><i style="width:0"></i><u style="left:${p.hours / max * 100}%"></u></div><b></b></li>`).join("");
    requestAnimationFrame(() => STAFF.forEach((p, i) => { const h = r[i].reduce((s, k, d) => s + (KIND[k]?.h || 0) + (k === "V" && d < 5 ? 8 : 0), 0), li = $("#bars").children[i]; li.querySelector("i").style.width = Math.min(100, h / max * 100) + "%"; const b = li.querySelector("b"); b.textContent = `${h} h`; b.className = h > p.hours ? "over" : ""; li.title = `${p.name}: ${h} of ${p.hours} hours`; }));
  }

  // Every change goes through here, so every change can be undone.
  function change(fn, text, fresh) { const w = week, before = rota().map(x => [...x]), ab = [...asks]; fn(rota()); draw(fresh); toast(text, () => { weeks[w] = before; asks = ab; week = w; draw(); }); }
  function toast(text, back) { undo = back; $("#toast").innerHTML = `<span>${text}</span>${back ? `<button type="button">Undo</button>` : ""}`; $("#toast").classList.add("on"); clearTimeout(timer); timer = setTimeout(() => $("#toast").classList.remove("on"), 6000); }
  $("#toast").addEventListener("click", e => { if (e.target.closest("button")) { undo?.(); $("#toast").classList.remove("on"); } });
  function move(p, d, p2, d2) { const r = rota(), k = r[p][d], to = r[p2]?.[d2]; if (to === undefined || (p === p2 && d === d2) || to === "V") return false; const swap = !!KIND[to]; change(r => { r[p][d] = swap ? to : "-"; r[p2][d2] = k; }, swap ? `${STAFF[p].first} and ${STAFF[p2].first} swapped` : p === p2 ? `${STAFF[p].first} moved to ${DAYS[d2]}` : `${STAFF[p2].first} takes ${DAYS[d2]}, ${KIND[k].t}`, `${p2}-${d2}`); return true; }

  const grid = $("#grid"); let drag = null, moved = false;
  grid.addEventListener("pointerdown", e => { const s = e.target.closest(".shift"); if (!s || e.button || e.pointerType === "touch") return; drag = { s, x: e.clientX, y: e.clientY }; moved = false; });
  addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 5) return; if (!moved) { moved = true; drag.s.classList.add("drag"); drag.s.style.pointerEvents = "none"; drag.s.parentElement.style.zIndex = 9; } drag.s.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-4, Math.min(4, dx / 30))}deg)`; const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".cell"); if (c !== drag.over) { drag.over?.classList.remove("over"); drag.over = c; c?.classList.add("over"); } });
  addEventListener("pointerup", () => { if (!drag) return; const { s, over } = drag; drag = null; if (!moved) return; over?.classList.remove("over"); const ok = over && move(+s.dataset.p, +s.dataset.d, +over.dataset.p, +over.dataset.d); if (!ok) { s.classList.remove("drag"); s.style.pointerEvents = ""; s.style.transform = ""; s.parentElement.style.zIndex = ""; } setTimeout(() => moved = false); });
  grid.addEventListener("keydown", e => { const s = e.target.closest(".shift"), v = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!s || !v) return; e.preventDefault(); const p = +s.dataset.p, d = +s.dataset.d; if (move(p, d, p + v[0], d + v[1])) grid.querySelector(`.shift[data-p="${p + v[0]}"][data-d="${d + v[1]}"]`)?.focus(); });
  grid.addEventListener("click", e => {
    if (moved) return; const h = e.target.closest(".dayh"), a = e.target.closest(".add"), s = e.target.closest(".shift");
    if (h) { pick = +h.dataset.d; draw(); grid.querySelector(`.dayh[data-d="${pick}"]`).focus(); }
    if (a) { const p = +a.dataset.p, d = +a.dataset.d; change(r => { r[p][d] = "E"; }, `${STAFF[p].first} takes ${DAYS[d]}, ${KIND.E.t}`, `${p}-${d}`); }
    if (s) { const p = +s.dataset.p, d = +s.dataset.d, k = rota()[p][d], q = s.getBoundingClientRect(), el = $("#pop");
      el.innerHTML = `<b>${STAFF[p].name}</b><p>${DAYS[d]}, ${KIND[k].h} hours</p><div class="kinds">${Object.entries(KIND).map(([id, v]) => `<button type="button" data-k="${id}" aria-pressed="${id === k}">${v.n}<small>${v.t}</small></button>`).join("")}</div><button type="button" class="drop" data-k="-">${icon("trash")}Take the shift off</button>`;
      el.onclick = x => { const b = x.target.closest("[data-k]"); if (!b) return; el.hidePopover(); if (b.dataset.k !== k) change(r => { r[p][d] = b.dataset.k; }, b.dataset.k === "-" ? `${STAFF[p].first} is off on ${DAYS[d]}` : `${STAFF[p].first} works ${KIND[b.dataset.k].t}`, `${p}-${d}`); };
      el.showPopover(); el.style.left = Math.max(12, Math.min(innerWidth - 276, q.left)) + "px"; el.style.top = (q.bottom + 218 > innerHeight ? Math.max(12, q.top - 214) : q.bottom + 6) + "px"; }
  });
  $("#asks").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const a = asks[+b.dataset.i], yes = b.classList.contains("yes"); b.closest("li").classList.add("go"); setTimeout(() => { week = 0; change(r => { if (yes) a.go(r); asks = asks.filter(x => x !== a); }, yes ? `Approved. ${STAFF[a.p].first} has been told.` : `Declined. ${STAFF[a.p].first} has been told.`); }, 200); });
  // Fill the gap: the free person with the most contract hours left, same day off, no night before.
  $("#fix").addEventListener("click", () => { const r = rota(), d = gaps(r).findIndex(g => g > 0); if (d < 0) return print(); const best = STAFF.map((p, i) => ({ i, left: p.hours - r[i].reduce((s, k) => s + (KIND[k]?.h || 0), 0) })).filter(x => r[x.i][d] === "-" && r[x.i][d - 1] !== "N").sort((a, b) => b.left - a.left)[0]; if (!best) return toast(`Everyone is already working or away on ${DAYS[d]}`); pick = d; change(r => { r[best.i][d] = "E"; }, `${STAFF[best.i].first} takes ${DAYS[d]}, ${KIND.E.t}`, `${best.i}-${d}`); });
  $("#prev").addEventListener("click", () => { week--; draw(); }); $("#next").addEventListener("click", () => { week++; draw(); });
  document.querySelector(".roles").addEventListener("change", filter);
  $("#day").addEventListener("pointermove", e => { const t = e.target.dataset?.t, tip = $("#day .tip"); tip.classList.toggle("on", !!t); if (t) { tip.textContent = t; const w = $("#day").clientWidth; tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, e.target.dataset.x * w - tip.offsetWidth / 2)) + "px"; } }); $("#day").addEventListener("pointerleave", () => $("#day .tip").classList.remove("on"));
  const root = document.documentElement, dark = () => root.dataset.theme === "dark", sync = () => { $("#theme").setAttribute("aria-label", dark() ? "Switch to light" : "Switch to dark"); $("#theme use").setAttribute("href", dark() ? "#i-sun" : "#i-moon"); };
  $("#theme").addEventListener("click", () => { root.dataset.theme = dark() ? "light" : "dark"; try { localStorage.setItem("muster-theme", root.dataset.theme); } catch {} sync(); }); sync();
  document.querySelector("nav").addEventListener("click", e => { const a = e.target.closest("a"); if (a) { document.querySelectorAll("nav a").forEach(x => x.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); } });
  draw();
})();
