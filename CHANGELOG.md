# Changelog

## 2.0.0 (2026-12-25)

**UI Guru is now Singularity UI.**

- The skill is called `singularity-ui` and the repo is `21vsh/singularity-ui-skill`. Remove the old copy with
  `npx skills remove ui-guru` (or uninstall the `ui-guru` plugin), then install the new one, so the two do not both run.
- Project memory moves from `.ui-guru/` to `.singularity-ui/`. The skill renames an old folder when it finds one.
- In `smooth-scroll.js`, `window.uiGuruScroll` is now `window.singularityScroll`, and the `ui-guru:lock` and
  `ui-guru:unlock` events are `singularity-ui:lock` and `singularity-ui:unlock`.
- `UI_GURU_HISTORY` is now `SINGULARITY_UI_HISTORY`. The old name still works.
- New logo, README and skill description.

- **No opening question.** The skill reads the intent from the request and the project, decides, and starts building.
  It asks only when something costs money, publishes or deletes, or when two readings lead to two different products.
- **Pictures are made for the page.** New `references/images.md`: the client's own, then code, then any image tool the
  agent has, then licensed photos, then a designed placeholder. Includes the prompt recipe, the check and the limits.
- **A reference is a mood, not a layout.** Reference mode asks for a new composition and builds only the part shown.
- **Icons that act out their meaning:** `assets/icon-motion.css` and `icons.md` section 10.
- Ten new examples: seven heroes (Carp, Tilday, Chirrup, Attic, Idris Vale, Sedge, Kiln), a rota dashboard (Muster), a wall
  of 44 widgets (Component preview), and 24 animated icons (Fidget).
- Every example opens as a live page from the README, and the eight page previews there play their animations.
  All profile pictures use one style, DiceBear Glyphs.
- A home page with a before and after comparison, live examples and install commands. Example pages have their own
  titles and descriptions, and the generic versions are kept out of search results.
- `check.py` accepts a page path from any folder. Before, a relative path was looked up twice and the page went unchecked.
- `ui_lint.py`: a button with an icon and a label is no longer reported as icon-only.

- `check.py`: a stray `package.json` in the home or temp folder no longer turns that whole folder into the project.
- Icons: `react-icons` is allowed, one icon pack per project.
- The look is decided, not defaulted. New `scripts/decide.py` reads the trade from the brief and deals a style, one of
  38 original palettes, a type pairing, a hero composition and a section rhythm, avoiding what the last builds used.
  It prints a colour block with every text pair passing contrast, plus an opposite field (`[data-band]`).
  - `foundation.css` no longer ships a blue-on-white default or an unused dark theme: its greys are placeholders and
    `ui_lint.py` fails (`palette-unchosen`) until a palette is set. New warnings: `palette-default`, `theme-unasked`.
- No numbers above headings, no text under a button, no caption under a drawn visual, no subtitle by habit
  (house rule 1). `ui_lint.py`: `eyebrow-number`, `cta-note`, `visual-caption`, `subtitle-habit`, `two-tone-repeat`.
- A product window on a landing page is 4:3, whole and full at rest (`hero.md` 2b, `data-mockup`).
  `layout_probe.py`: `frame-ratio` fails, `frame-empty` warns.
- Monospace only for code, terminals, commands and keys, on every style (house rule 4). `mono-misuse` in both checks.
- `contrast.py` also checks the `[data-band]` colours, and `check.py` shows the result for every stylesheet.
- Section rhythm and one feature-card recipe in `layout.md` section 3.
- Examples: monospace kept to code in Corvo, Relay, Orrery and Quarry; the small print beside the main button removed
  in Pocket Garden and Switchyard. Corvo and Relay show
  their product window whole at 4:3. Numbers and figure captions removed in Atelier Noor, Relay and Sundial.
- The first deal is never plain white or near-black, more palettes suit AI and security products, and the band
  colours keep a bright accent instead of a brown one. `decide.py` prints a working `<link>` for every face it deals.
- Fontshare: one `<link>` per family. Two families in one link load the wrong font. `ui_lint.py`: `fontshare-pair` fails.
- `check.py` also runs copy, contrast and layout on the local pages the page links to, not only the home page.
- `copy_lint.py`: a bracketed placeholder such as [name] warns (`open-placeholder`) instead of failing, so a page
  can ship with a marked gap rather than an invented fact.
- Hero headlines: sans at 560 to 700, serif at 400 to 500; thin weights only from 80px up.
- Component examples recoloured from the palette library: market kit (pistachio and aubergine), day bento (rose), soft
  kit (sky and navy). One box model for all three, so nothing overlaps by accident.
- Cascading menus and picker feel, from the Linear team's talk: a submenu is the same surface as its parent
  (`components.md` §4, kit `assets/menu.css`), plus `ux-details.md` §6 (pickers, tooltip timing, motion with a
  purpose, instant feel) and three checklist lines.
- Six detail rules from real use, each with a check:
  - Dividers go between items only: no line above the first row or below the last (`layout.md` §4,
    `.divided` in `foundation.css`). `layout_probe.py`: `edge-divider`.
  - One height per row: every boxed item in a header or toolbar row shares `--control-h`, icon buttons square
    (`layout.md` §6b). `layout_probe.py`: `row-heights`.
  - Select chevrons sit as far from the right edge as the text from the left (`components.md` §4).
    `ui_lint.py`: `select-arrow`.
  - Keycaps share one height and line up in columns down a shortcut list (`components.md` §15, `kbd` in
    `foundation.css`). `layout_probe.py`: `kbd-align`.
  - Inner scroll areas reserve their scrollbar and tabbed panels keep one height, so switching tabs moves
    nothing (`components.md` §18, `.scroll-y`). `ui_lint.py`: `scrollbar-shift`.
  - Live or waiting status pills get a breathing dot: `.ld-breathe` and `.pill-live` in `loaders.css`.
  - Atelier Noor, Neap, Pocket Garden, Relay and Quarry fixed to match.
- Two new examples in the Previews grid: Corvo (AI product hero, Warm Glow) and Fernpay (iOS payments
  app, Fintech Premium, three iPhone screens).
- Taste: new `references/taste.md` (30 guides now). How studios decide (the visitor, the one belief, the proof,
  the one idea), then the type, colour, section-flow, imagery, motion and copy values measured on award-level
  studio and product sites, and a taste checklist. Read before choosing a direction.
- No house font and no house icon set. `typography.md` and `icons.md` now start with a method to choose for each
  project; the faces and sets they list, and those in the style files, are candidates. `foundation.css` ships
  `choose-...` placeholders and `ui_lint.py` fails (`font-unchosen`) until real fonts are set.
- Icons: how good sets are drawn (24 grid, keylines, one stroke, caps and joins, knockouts, modifier badges, line,
  solid and duotone styles), where to find free sets, and a new `icon-stroke-mix` warning for mixed stroke widths.
- Mockups are generated from scratch for each project. The device kit (`assets/mockups`) and the mockups example
  are gone; `references/mockups.md` gives real device proportions, the method (lay the UI out at the device's
  resolution, then scale) and a zero-mistake checklist.
- Mobile app screens: patterns from category-leading learning, money, food, chat and health apps
  (`screens.md` section 7).
- First looks: large headlines now count for more, so small colour blocks no longer outrank them.
- First looks: new `references/attention.md` (28 guides now). Every screen gets one main thing and a planned order
  of first looks. After the refine pass the agent estimates where attention goes, changes one thing, measures
  again and keeps only what helped at 1440 and 390. Existing sites are measured before anything is touched.
- New `attention_map.py` (9 check scripts now): renders a page or a running localhost app, gives every element a share
  of the screen's attention, lists the likely first looks, draws a heatmap, and compares versions or before and
  after. It runs locally and is an estimate, not eye tracking. `check.py` reports it.
- Signature patterns: new `references/signature-patterns.md` (29 guides now). Ten service and project lists, ten menus and
  six hero entrances, each with when to use it and what to watch for. One per page, and only if it shows content.
- House rule 13, "Attention follows intent". No preloader for show.
- House rule 14, "No cream". No cream, beige or pastel-paper backgrounds unless the user asks. `ui_lint.py` warns
  (`cream-ground`). The style guides and examples now use clean white, deep dark or strong colour instead.
- Relay has a lighter slate dark theme, so its terminal is easy to read. Atelier Noor is white and cobalt.
  Sundial sits on tomato red.
- Four more micro-interactions with ready code: cards that expand (`expandCard`), icon morphs (`.ico-swap`),
  buttons that grow (`.btn-expand`) and slides that follow the direction you went (`showPanel`).
- New example, `examples/neap`: a tide clock in Technical Line with fold-out rows. Tessera and Atelier Noor went
  through the attention loop: one clear main button each.
- `attention_map.py` counts a photo collage as one picture, so one card no longer takes four of the first looks.
- Codex plugin marketplace file at `.agents/plugins/marketplace.json`.
- README: new logo and banner, shorter page in a new order, sponsor table, fold-out install steps, attention showcases.

## 1.4.0: File structure (2026-12-08)

- Organised files: new `references/project-structure.md`. The agent plans the folder tree before the first
  component, sized to the project: one screen's files sit beside it, shared files are shared, tokens, images
  and repeated copy each have one home. Existing projects keep their own habits, and nothing moves without a yes.
- One correction, the whole site: new `references/change-requests.md` (27 guides now) and a "Follow-up changes"
  section in `SKILL.md`. When the user changes something, the agent works out the reason, changes it there,
  finds the same thing on every screen, asks, applies what was confirmed and logs it in `.ui-guru/decisions.md`.
- New `project_map.py` (8 check scripts now): reads every link, import and image path, reports broken links,
  dead pages, import loops, misplaced, crowded, duplicate and unused files, and writes `.ui-guru/map.md`.
  `--impact FILE` lists the screens a file reaches. `--where TERM` finds a token, colour, length, class,
  component or wording across the site, sorted into certain, likely and unsure. `check.py` reports it.
- README: new banner.

## 1.3.1 (2026-12-05)

- README: the Shelf sponsor moves above the previews, left-aligned, as a linked logo with no URL line.

## 1.3.0 (2026-12-05)

Found by building six fresh test pages (SaaS landing, ops dashboard, store, AI chat, pricing, docs) and
reading them at 1440 and 390 px.

- New `layout_probe.py`: measures the rendered page in headless Chrome or Edge. Sideways overflow fails the
  check; squeezed columns, tables that hide their key columns, tight tracking on small text and oversized
  headings in sidebars warn. `check.py` runs it with the other checks.
- `ui_lint.py`: warns on a bare `1fr` grid track (the cause of the docs page scrolling sideways on a phone).
- `foundation.css`: every list loses its bullets and the 40px indent unless it sits in `.prose`; new `.h-ui` and `.h-card` for
  headings that are labels, not display titles.
- `design_audit.py`: font tokens the page redefines no longer count the kit's default family.
- New `references/ux-details.md` (25 guides now): flows, forms, disabled buttons, kept scroll position, tap targets,
  surface and motion details. `ui_lint.py` warns on `disabled-no-reason`.
- From three UI/UX tip videos (30 before and after pairs, transcribed and read frame by frame): a do and
  don't table in `ux-details.md`; `foundation.css` now presses every button to 0.97 and ships `.fade-x` and
  `.fade-y` edge fades; `motion.css` adds `--ease-strong`; `ui_lint.py` warns on `border-grey-hex` and
  `popover-origin`.
- Rules: grid tracks, class lists, narrow rows, tables at 390 px, label headings (`layout.md`), tracking by size
  (`typography.md`), phone tables (`components.md`), two new checklist lines.
- Drag and drop: `interaction-patterns.md` section 12 (the drag test for boards, calendars and ordered lists, the
  anatomy, keyboard moves and a "Move to" menu path for WCAG 2.2 SC 2.5.7, libraries per stack). New
  `assets/drag.js` + `drag.css` (ghost, slot, FLIP, edge auto-scroll, long press on touch, keyboard, live
  region) with a preview, `assets/drag.html`. Pointers in `mobile-motion.md`, `stacks.md`, `screens.md`.
- Icon buttons: `components.md` section 2 decides icon only, icon + label or words; steppers, close, more,
  refresh and view modes are icon buttons with an `aria-label` and a tooltip. Pagination and date steppers
  use caret icon buttons.
- `ui_lint.py`: `icon-button-name` (error), `text-stepper` and `drag-missing` (warnings), with tests.
- README: UI Guru logo and palette, animated component previews (GIFs), table of contents, sponsors.
  Shelf branding removed from the component sheets and the laptop mockup icon.

## 1.2.0 (2026-11-30)

- Public release.
- Plugin manifests for Codex, Cursor and the plugin-marketplace format (also read by Grok Build).
- `AGENTS.md`, `llms.txt` and `CITATION.cff` so agents and language models can read the repo.
- Typography guide: free commercial-use sources, condensed poster faces, new pairings.
- Rebuilt examples: Shelf day widgets, Shelf Market, Mellow, Tessera and Sundial.
- Stop hook finds the skill in `.agents`, `.grok` and `.codex` skill folders.

## 1.0.0 (2026-11-29)

- First version: workflow, 24 reference guides, 16 styles, checks and examples.
