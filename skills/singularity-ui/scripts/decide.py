#!/usr/bin/env python3
"""Singularity UI decide: deals the look of a new site, so it is never the default. Standard library only.

Left alone, a model picks the same page every time: near-white, one blue, a neutral sans. This script
decides instead. It reads the trade from the brief, deals a style, a palette made for that trade, a type
pairing, a hero composition and a section rhythm, skips what the last builds used, and prints a finished
colour block in which every text pair already passes contrast.

Usage:
  python decide.py "<the brief in a sentence>" [--project DIR]   deal, write .singularity-ui/palette.css, remember it
  python decide.py "<brief>" --trade devtool --style dark-precision --kind deep   fix any part yourself
  python decide.py "<brief>" --brand "#0a7a55"     the client has a colour: it becomes the accent
  python decide.py --palette fir-citron            print one palette, record nothing
  python decide.py --list [--trade saas]           see the library
  options: --again (deal again in this project), --seed N (repeatable), --no-record, --json

Kinds of ground: deep (a coloured dark), night (near-black), white (clean, one accent), tint (a light
colour you can name), field (a saturated colour is the page). "Light or dark" is not a decision; a named
palette with a reason is.

One deal per project: later pages use the same tokens. History is .singularity-ui/history.json in the project;
set SINGULARITY_UI_HISTORY to a file path to share it between projects (off by default).
"""
from __future__ import annotations

import argparse
import datetime
import json
import math
import os
import random
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from contrast import _LAB_TO_LMS, _LMS_TO_RGB, _apply, parse, ratio  # noqa: E402

LIB = json.loads(Path(__file__).with_name("decide.json").read_text(encoding="utf-8"))
KINDS = ("deep", "night", "white", "tint", "field")
LCH = tuple  # (L, C, H)

# Words in a brief that name its trade. The trade with the most distinct hits wins; ties go to the first.
# Every software brief says "teams" and "platform", so the general trades win only when no other trade is named.
GENERAL = ("saas", "consumer")
TRADE_WORDS = {
    "devtool": r"developers?|pull requests?|merge requests?|git\w*|apis?|sdks?|cli|code|deploy\w*|release notes?|changelogs?|open[- ]source|terminal|database",
    "security": r"security|secure|compliance|audit logs?|threats?|passwords?|identity|encrypt\w*|soc ?2",
    "fintech": r"bank\w*|payments?|invoic\w*|payroll|accounting|lending|insurance|invest\w*|wallets?|tax(?:es)?|expenses?",
    "ai": r"ai|llms?|agents?|assistants?|copilot|machine learning|prompts?|models?",
    "health": r"clinics?|dentists?|dental|doctors?|patients?|medical|therap\w+|health\w*|physio\w*|vets?",
    "wellness": r"yoga|pilates|spa|sauna|massage|meditation|retreats?|wellness|skincare|fitness|gym",
    "hospitality": r"hotels?|guest ?house|inn|lodge|hostels?|cabins?|travel|tours?|b&b|holiday",
    "food": r"restaurants?|caf[eé]s?|coffee|baker\w*|bistro|wine|bar|kitchen|food|menu|chefs?|chocolate",
    "fashion": r"fashion|clothing|apparel|jewell?ery|watches|perfume|couture|lookbook",
    "realestate": r"real estate|propert(?:y|ies)|architects?|interiors?|apartments?|homes for|lettings?|law firm|solicitors?",
    "retail": r"shop|store|e-?commerce|products? for sale|boutique|florist|bookshop|homeware|furniture|ceramics?|marketplace|auctions?|art prints?|collectors?|online store|sells?",
    "hardware": r"hardware|devices?|robots?|sensors?|keyboards?|cameras?|drones?|bikes?|speakers?|machines?",
    "education": r"courses?|schools?|students?|teach\w*|learn\w*|lessons?|kids|universit\w+|tutors?",
    "nonprofit": r"non-?profits?|charit\w+|donat\w+|foundation|climate|volunteers?|community garden",
    "games": r"games?|gaming|players?|esports|quests?",
    "events": r"events?|conferences?|festivals?|tickets?|weddings?|speakers? line-?up|meetups?",
    "media": r"films?|music|podcasts?|video|magazine|studio recordings?|records label|streaming|news",
    "portfolio": r"portfolio|freelance\w*|photographers?|illustrators?|my work|personal site",
    "agency": r"agency|agencies|consultanc\w+|branding|design studio|marketing studio",
    "consumer": r"mobile app|habits?|to-?do|friends|dating|recipes?|personal finance app|daily life|families|planner|calendar|focus timer|journal|to-?do list|reminders?",
    "saas": r"saas|software|teams?|dashboards?|platform|workflow|crm|b2b|projects? management|trial",
}


# ---------- colour ----------
def in_gamut(c: LCH) -> bool:
    L, C, H = c
    h = math.radians(H)
    lms = tuple(x ** 3 for x in _apply(_LAB_TO_LMS, (L, C * math.cos(h), C * math.sin(h))))
    return all(-0.0005 <= v <= 1.0005 for v in _apply(_LMS_TO_RGB, lms))


def fit(c: LCH) -> LCH:
    """Lower chroma until sRGB can show the colour, so the browser and the checker see the same one."""
    L, C, H = min(1.0, max(0.0, c[0])), max(0.0, c[1]), c[2] % 360
    while C > 0 and not in_gamut((L, C, H)):
        C -= 0.002
    return round(L, 3), round(max(0.0, C), 3), round(H, 1)


def css(c: LCH) -> str:
    return "oklch({:g} {:g} {:g})".format(*fit(c))


def to_lch(value: str) -> LCH:
    """Any CSS colour contrast.py can read -> OKLCH (for a client's brand colour)."""
    r, g, b = (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in parse(value)[:3])
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360)


def con(a: LCH, b: LCH) -> float:
    return ratio(css(a), css(b))


def is_dark(ground: LCH) -> bool:
    return con((1, 0, 0), ground) > con((0, 0, 0), ground)


def mix(a: LCH, b: LCH, t: float) -> LCH:
    """Step from a toward b, keeping a's hue unless a is grey."""
    return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] if a[1] > 0.004 else b[2]


def readable(c: LCH, grounds: list[LCH], need: float) -> LCH:
    """Move lightness away from the ground, keeping the hue, until c reads on every ground."""
    step = 0.01 if is_dark(grounds[0]) else -0.01
    L, C, H = c
    while min(con((L, C, H), g) for g in grounds) < need and 0 < L < 1:
        L += step
    return min(1.0, max(0.0, L)), C, H


def tokens(ground: LCH, ink: LCH, accent: LCH) -> dict[str, str]:
    """Every role token from three colours, with contrast repaired rather than hoped for."""
    dark = is_dark(ground)
    g2, g3 = mix(ground, ink, 0.045), mix(ground, ink, 0.09)
    # raised: a window or a card. Lighter than the page on a light ground, one step up on a dark one
    raised = g2 if dark else mix(ground, (1, ground[1] * 0.2, ground[2]), 0.45 if ground[1] > 0.06 else 0.7)
    grounds = [ground, g2]
    ink2 = readable(mix(ink, ground, 0.28), grounds + [g3], 4.7)
    ink3 = readable(mix(ink, ground, 0.40), grounds, 4.6)
    fill = readable(accent, grounds, 3.0)
    inks = [(0.99, 0.0, 0.0), (0.17, min(0.03, fill[1]), fill[2])]
    on = max(inks, key=lambda c: con(c, fill))
    if con(on, fill) < 4.6:  # a mid-tone accent: darken it until light text sits on it
        while con(inks[0], fill) < 4.6:
            fill = (fill[0] - 0.01, fill[1], fill[2])
        on = inks[0]
    hover = (fill[0] + (0.05 if con(on, (0, 0, 0)) < 3 else -0.05), fill[1], fill[2])
    if not 0.04 < hover[0] < 1:
        hover = (min(0.92, fill[0] + 0.09) if fill[0] < 0.5 else fill[0] - 0.07, fill[1], fill[2])
    status = {k: readable(c, grounds, 4.6) for k, c in
              {"positive": (0.58, 0.14, 155), "negative": (0.56, 0.2, 25), "warning": (0.62, 0.13, 75)}.items()}
    line, strong = (12, 24) if dark else (11, 24)
    t = {
        "ground": css(ground), "ground-2": css(g2), "ground-3": css(g3), "raised": css(raised),
        "ink": css(ink), "ink-2": css(ink2), "ink-3": css(ink3),
        "line": f"color-mix(in oklch, var(--ink) {line}%, transparent)",
        "line-strong": f"color-mix(in oklch, var(--ink) {strong}%, transparent)",
        "accent": css(fill), "accent-hover": css(hover), "accent-text": css(readable(fill, grounds, 4.6)),
        "accent-ink": css(on), "focus": css(readable(fill, grounds, 3.2)),
        **{k: css(v) for k, v in status.items()},
    }
    if dark:
        t["shadow-float"] = "0 8px 24px -4px oklch(0 0 0 / 0.45)"
        t["shadow-pop"] = "0 24px 56px -12px oklch(0 0 0 / 0.6)"
    return t


def band_of(p: dict) -> tuple[LCH, LCH, LCH]:
    """The palette's opposite field, for the one section that flips."""
    ground, ink, accent = (tuple(p[k]) for k in ("ground", "ink", "accent"))
    hue = accent[2] if accent[1] > 0.04 else ground[2]
    if is_dark(ground):
        warm = 35 <= ground[2] <= 115  # a warm pale band would read as cream (house rule 14)
        chroma = 0.0 if ground[1] < 0.001 else 0.003 if warm else min(0.03, max(0.006, ground[1]))
        # a yellow darkened for a pale ground turns to mud: the page's own deep colour is the button there
        muddy = 55 <= accent[2] <= 125 or accent[1] < 0.01
        button = (min(ground[0] + 0.08, 0.42), ground[1] * 1.6, ground[2]) if muddy else (min(accent[0], 0.45), min(accent[1], 0.13), accent[2])
        return (0.94, chroma, ground[2]), (0.22, min(0.03, ground[1]), ground[2]), button
    if p["kind"] == "field" and accent[0] < 0.3:
        # the button on a coloured page is near-black, so on the dark band the page's own colour is the button
        return (0.23, min(0.05, max(0.022, ink[1])), 255.0 if 28 <= ink[2] <= 115 else ink[2]), (0.97, 0.01, ground[2]), ground
    if 28 <= accent[2] <= 115 and accent[1] > 0.04:
        # an orange or a yellow darkened to a full section turns brown: take the ink's hue, and keep the accent bright
        cool = ink[2] if ink[1] >= 0.008 and not 28 <= ink[2] <= 115 else 255.0
        return (0.23, min(0.05, max(0.022, ink[1])), cool), (0.97, min(0.012, ink[1]), cool), (max(accent[0], 0.76), min(accent[1], 0.16), accent[2])
    return (0.24, min(0.06, max(0.008, accent[1] * 0.45)), hue), (0.97, min(0.012, ink[1]), hue), (max(accent[0], 0.84), min(accent[1], 0.12), hue)


def block(p: dict) -> str:
    head = f'  --palette: "{p["id"]}";\n'
    base = tokens(*(tuple(p[k]) for k in ("ground", "ink", "accent")))
    scheme = "dark" if is_dark(tuple(p["ground"])) else "light"
    out = [f"/* {p['id']}: {p['why']}. Dealt by decide.py; change it here, nowhere else. */", ":root {", head.rstrip()]
    out += [f"  --{k}: {v};" for k, v in base.items()] + [f"  color-scheme: {scheme};", "}"]
    band = band_of(p)
    out += ["/* The opposite field: put data-band on a full-width section. Every role flips with it. */", "[data-band] {"]
    out += [f"  --{k}: {v};" for k, v in tokens(*band).items()]
    out += [f"  color-scheme: {'dark' if is_dark(band[0]) else 'light'};", "  background: var(--ground);", "  color: var(--ink);", "}"]
    return "\n".join(out) + "\n"


def name_of(c: LCH) -> str:
    L, C, H = c
    if C < 0.012 or (C < 0.03 and L < 0.25):
        return "white" if L > 0.97 else "silver" if L > 0.8 else "near-black" if L < 0.2 else "grey"
    names = ((18, "rose"), (40, "red"), (62, "orange"), (92, "gold"), (118, "citron"), (165, "green"), (215, "teal"),
             (250, "sky blue"), (280, "blue"), (320, "purple"), (350, "plum"), (361, "rose"))
    hue = next(n for top, n in names if H % 360 < top)
    return ("deep " if L < 0.35 else "pale " if L > 0.88 and C < 0.06 else "") + hue


# ---------- dealing ----------
def read_trade(brief: str) -> str | None:
    hits = {trade: len({m.group(0).lower() for m in re.finditer(rf"\b(?:{rx})\b", brief, re.I)}) for trade, rx in TRADE_WORDS.items()}
    for group in ([t for t in hits if t not in GENERAL], GENERAL):
        best = max(group, key=lambda t: hits[t])
        if hits[best]:
            return best
    return None


def history_file(project: Path) -> Path:
    shared = os.environ.get("SINGULARITY_UI_HISTORY") or os.environ.get("UI_GURU_HISTORY")
    return Path(shared) if shared else project / ".singularity-ui" / "history.json"


def read_history(f: Path) -> list[dict]:
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
        return [b for b in d.get("builds", []) if isinstance(b, dict)]
    except (OSError, ValueError, AttributeError):
        return []


def fresh(options: list, used: list, rng: random.Random):
    """A random pick from what was not used lately; when all were, the one used longest ago."""
    new = [o for o in options if o not in used]
    return rng.choice(new) if new else min(options, key=lambda o: len(used) - 1 - used[::-1].index(o) if o in used else -1)


def deal(trade: str, a: argparse.Namespace, builds: list[dict], rng: random.Random) -> dict:
    last = lambda key, n: [b[key] for b in builds[-n:] if b.get(key)]  # noqa: E731
    # Plain white and near-black are what every model reaches for by itself, and most projects are dealt only
    # once. So the first deal is always a ground with a colour you can name, and two plain ones never follow
    # each other. The client wants white or black: --kind white, --kind night.
    no_plain = not a.kind and (last("kind", 1) or ["white"])[0] in ("white", "night")
    t = LIB["trades"][trade]
    pool = LIB["palettes"]
    if a.brand:
        brand = to_lch(a.brand)
        pool = [dict(p, id=f"{p['id'].split('-')[0]}-brand", accent=list(brand), why="the client's own colour, on a ground that lets it speak")
                for p in pool if con(brand, tuple(p["ground"])) >= 3]
        if not pool:
            sys.exit(f"decide: {a.brand} reaches 3:1 on no ground in the library; give a darker or lighter brand colour")

    def fits(style: str) -> list[dict]:
        kinds = [a.kind] if a.kind else LIB["styles"][style]
        return [p for p in pool if trade in p["trades"] and p["kind"] in kinds]

    if a.style:
        style = a.style
    else:
        usable = [s for s in t["styles"] if fits(s)] or t["styles"]
        if no_plain:
            usable = [s for s in usable if any(p["kind"] not in ("white", "night") for p in fits(s))] or usable
        style = fresh(usable, last("style", 2), rng)
    options = fits(style) or [p for p in pool if p["kind"] in ([a.kind] if a.kind else LIB["styles"][style])]
    options = [p for p in options if p["id"] not in last("palette", 12)] or options
    if no_plain:
        options = [p for p in options if p["kind"] not in ("white", "night")] or options
    # the kind first, so the biggest group does not always win; a ground with a colour you can name (deep, tint,
    # field) is twice as likely as plain white or near-black, the two every model reaches for by itself
    kinds = [k for k in sorted({p["kind"] for p in options}) for _ in range(1 if k in ("white", "night") else 2)]
    kind = fresh(kinds, last("kind", 1), rng)
    ids = [p["id"] for p in options if p["kind"] == kind]
    pid = fresh(ids, last("palette", 12), rng)
    palette = next(p for p in options if p["id"] == pid)
    types = [x for x in LIB["types"] if style in x["styles"]]
    face = fresh([x["display"] for x in types], last("display", 4), rng)
    return {
        "trade": trade, "style": style, "kind": kind, "palette": pid, "_palette": palette,
        "type": next({k: x[k] for k in ("display", "text", "mono")} for x in types if x["display"] == face), "display": face,
        "hero": fresh(t["heroes"], last("hero", 1), rng), "rhythm": fresh(list(LIB["rhythms"]), last("rhythm", 1), rng),
    }


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("brief", nargs="?", default="")
    ap.add_argument("--project", default=".")
    ap.add_argument("--trade", choices=sorted(LIB["trades"]))
    ap.add_argument("--style", choices=sorted(LIB["styles"]))
    ap.add_argument("--kind", choices=KINDS)
    ap.add_argument("--brand")
    ap.add_argument("--palette")
    ap.add_argument("--seed", type=int)
    ap.add_argument("--again", action="store_true")
    ap.add_argument("--no-record", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)

    if a.list:
        for p in LIB["palettes"]:
            if not a.trade or a.trade in p["trades"]:
                print(f"{p['id']:20} {p['kind']:6} {name_of(tuple(p['ground']))} + {name_of(tuple(p['accent']))}: {p['why']}  [{', '.join(p['trades'])}]")
        return 0
    if a.palette:
        p = next((p for p in LIB["palettes"] if p["id"] == a.palette), None)
        if not p:
            print(f"decide: no palette called {a.palette}; see --list")
            return 2
        print(block(p), end="")
        return 0
    if a.brand:
        try:
            parse(a.brand)
        except (ValueError, IndexError):
            print(f"decide: cannot read the colour {a.brand}")
            return 2

    trade = a.trade or read_trade(a.brief)
    if not trade:
        print("decide: the brief names no trade I know. Pass --trade, one of: " + ", ".join(sorted(LIB["trades"])))
        return 2
    project = Path(a.project)
    out = project / ".singularity-ui" / "palette.css"
    if out.is_file() and not (a.again or a.no_record):
        m = re.search(r'--palette:\s*"([^"]+)"', out.read_text(encoding="utf-8", errors="replace"))
        print(f"decide: this project already has its palette ({m.group(1) if m else 'custom'}) in {out.as_posix()}. "
              "Every page uses it. To start over: --again")
        return 0

    hist = history_file(project)
    builds = read_history(hist)
    d = deal(trade, a, builds, random.Random(a.seed))
    p = d.pop("_palette")
    text = block(p)
    if not a.no_record:
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(text, encoding="utf-8")
        entry = {"date": datetime.date.today().isoformat(), **{k: d[k] for k in ("trade", "style", "kind", "palette", "display", "hero", "rhythm")},
                 "fonts": list(dict.fromkeys([d["type"]["display"], d["type"]["text"]])), "accent": tokens(*(tuple(p[k]) for k in ("ground", "ink", "accent")))["accent"]}
        hist.parent.mkdir(parents=True, exist_ok=True)
        hist.write_text(json.dumps({"builds": [*builds, entry]}, indent=1) + "\n", encoding="utf-8")
    if a.json:
        print(json.dumps({**d, "css": text}, indent=1))
        return 0

    faces = " + ".join(dict.fromkeys([d["type"]["display"], d["type"]["text"]]))
    print(f"Trade:   {trade}{'' if a.trade else ' (read from the brief; wrong? pass --trade)'}")
    print(f"Style:   {d['style']}  ->  references/styles/{d['style']}.md")
    print(f"Palette: {d['palette']} ({d['kind']}): {name_of(tuple(p['ground']))} ground, {name_of(tuple(p['accent']))} accent: {p['why']}")
    print(f"Type:    {faces}  (check languages and licence in references/typography.md)")
    for face in dict.fromkeys([d["type"]["display"], d["type"]["text"]]):
        print(f'         <link rel="stylesheet" href="{LIB["fonts"][face]}">')
    if d["type"]["mono"]:
        print(f"Mono:    {d['type']['mono']}, only if the page shows code, a terminal or commands; otherwise load none")
    print(f"Hero:    composition {d['hero']} in references/hero.md section 2")
    print(f"Rhythm:  {d['rhythm']}: {LIB['rhythms'][d['rhythm']]}")
    print("\nTake the deal. Change a part only for a reason in the brief (a brand colour, a licensed font, no photographs),")
    print("and say the reason. Then write one sentence on why this palette fits THIS client: what in their work it answers.\n")
    if not a.no_record:
        print(f"Colour block written to {out.as_posix()}: paste it over the :root colours in foundation.css.\n")
    print(text, end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())
