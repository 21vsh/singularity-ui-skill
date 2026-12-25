<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/singularity-dark.webp">
    <img src="assets/readme/singularity-light.webp" alt="Singularity" width="560">
  </picture>
</p>

<h1 align="center">Singularity UI: a UI design skill for Claude Code, Codex, Cursor and other AI agents</h1>

<p align="center">
  <a href="#install">Install</a> · <a href="#make-it-your-default-ui-skill">Make it your default</a> · <a href="#previews">Previews</a> · <a href="#what-you-get">What you get</a> · <a href="#what-the-checks-catch">Checks</a> · <a href="#sponsors">Sponsors</a> · <a href="#use">Use it</a> · <a href="#faq">FAQ</a>
</p>

**Singularity UI is a free, open-source [Agent Skill](https://agentskills.io) that teaches AI coding agents to design
websites, landing pages, dashboards and apps.** Your agent picks one of 16 styles, sets the colours, fonts and spacing, and builds the
screens. Then it checks its own work against UI best practices and draws a heatmap of where visitors will likely look,
to catch a main button that people may miss.

```bash
npx skills add 21vsh/singularity-ui-skill
```

## Sponsors

<table>
  <tr>
    <td width="120" align="center" valign="middle"><a href="https://autoshelf.site"><img src="assets/readme/sponsor-shelf.svg" alt="Shelf" width="56"></a></td>
    <td valign="middle">
      <a href="https://autoshelf.site"><b>Shelf</b></a> · A browser extension that tidies your open tabs.<br>
      Save all your tabs in one click, sort them into shelves, close them, and find any of them again fast.<br>
      Free to start, on Chrome and Firefox. No account needed, works offline, no tracking.
    </td>
  </tr>
</table>

## Install

Run this in your project:

```bash
npx skills add 21vsh/singularity-ui-skill
```

It adds the skill to every AI agent it finds, using the [`skills`](https://github.com/vercel-labs/skills) tool.
Add `-g` to use it in all your projects.

You also need:

- **Python 3.9 or newer** to run the checks.
- **Chrome, Edge or Chromium** to take screenshots and draw heatmaps.
- **Node 22 or newer**, only for avatars and photos.

No account or API key is needed.

<details>
<summary>Claude Code plugin</summary>

Type these inside Claude Code:

```
/plugin marketplace add 21vsh/singularity-ui-skill
/plugin install singularity-ui@singularity-ui
```

</details>

<details>
<summary>Codex plugin</summary>

First, add the plugin list:

```bash
codex plugin marketplace add 21vsh/singularity-ui-skill
```

Then open Plugins in the ChatGPT desktop app, choose **Singularity UI** and install it.

</details>

<details>
<summary>Just one agent: Cursor, Grok, Gemini CLI, Copilot, Windsurf and others</summary>

| Agent | Command |
|---|---|
| Claude Code | `npx skills add 21vsh/singularity-ui-skill -a claude-code` |
| OpenAI Codex | `npx skills add 21vsh/singularity-ui-skill -a codex` |
| Cursor | `npx skills add 21vsh/singularity-ui-skill -a cursor` |
| Grok Build | `npx skills add 21vsh/singularity-ui-skill -a grok` |
| Gemini CLI | `npx skills add 21vsh/singularity-ui-skill -a gemini-cli` |
| GitHub Copilot | `npx skills add 21vsh/singularity-ui-skill -a github-copilot` |
| Windsurf | `npx skills add 21vsh/singularity-ui-skill -a windsurf` |
| Any other agent | `npx skills add 21vsh/singularity-ui-skill -a universal` |

Using a chat app that accepts skills? Zip the `skills/singularity-ui` folder, upload it, and turn on code execution.

</details>

<details>
<summary>Download it and link it</summary>

```bash
git clone https://github.com/21vsh/singularity-ui-skill
```

Then link the skill folder to your agent. For Claude Code on macOS or Linux:

```bash
ln -s "$PWD/singularity-ui-skill/skills/singularity-ui" ~/.claude/skills/singularity-ui
```

On Windows PowerShell:

```powershell
New-Item -ItemType Junction -Path "$HOME\.claude\skills\singularity-ui" -Target "$PWD\singularity-ui-skill\skills\singularity-ui"
```

Run `git pull` to get updates.

</details>

To update later, run the install command again.

**Used it as UI Guru?** This is the same skill with a new name. Remove the old copy first, so the two do not both run:
`npx skills remove ui-guru`. If you added it as a plugin, uninstall the `ui-guru` plugin in your agent instead.

## Make it your default UI skill

An agent chooses a skill by reading its name and description. If you have several design skills installed, it may pick
any of them. To use this one every time, add this line to your project's `AGENTS.md` (or `CLAUDE.md`, `GEMINI.md` or
your Cursor rules):

```
For any UI, UX or frontend design work, use the singularity-ui skill.
```

You can also call it by name: type `/singularity-ui` in Claude Code, or write "use the singularity-ui skill" in any agent.

## What people see first

People do not read a whole page. They look at a few things first.

1. The skill decides what visitors should see first, such as the main button.
2. It makes a heatmap that shows where their eyes will probably go.
3. It changes one thing, checks again, and keeps the change only if it helped.

The heatmap is a smart guess made on your computer. It does not record real visitors.
You can see two before and after examples in [Previews](#previews).

## Previews

<p align="center">
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/tilday/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-tilday.webp"><img src="assets/readme/hero-tilday-loop.webp" alt="Tilday: one till for every way people pay" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/sedge/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-sedge.webp"><img src="assets/readme/hero-sedge-loop.webp" alt="Sedge: a night pass for public gardens" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/sundial/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-sundial.webp"><img src="assets/readme/hero-sundial-loop.webp" alt="Sundial: four screens of one to-do app" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/attic/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-attic.webp"><img src="assets/readme/hero-attic-loop.webp" alt="Attic: a notes app that sorts itself" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/kiln/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-kiln.webp"><img src="assets/readme/hero-kiln-loop.webp" alt="Kiln: a mark for any file" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/idris/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-idris.webp"><img src="assets/readme/hero-idris-loop.webp" alt="Idris Vale: a lamp maker" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/carp/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-carp.webp"><img src="assets/readme/hero-carp-loop.webp" alt="Carp: ask an old fish, with a dotted koi pond" width="49%"></picture></a>
  <a href="https://21vsh.github.io/singularity-ui-skill/examples/corvo/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/hero-corvo.webp"><img src="assets/readme/hero-corvo-loop.webp" alt="Corvo: ask your data anything" width="49%"></picture></a>
</p>

### A dashboard

<a href="https://21vsh.github.io/singularity-ui-skill/examples/muster/"><img src="assets/readme/muster.webp" alt="Muster: a weekly rota for a vet clinic, with the short day marked, requests to approve and hours against contract" width="100%"></a>

### Component preview

<a href="https://21vsh.github.io/singularity-ui-skill/examples/wall/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/wall.webp">
    <img src="assets/readme/component-preview.gif" alt="44 widgets playing at once: a timer dial turns, a scooter unlocks, water fills, a calendar flips, dice roll, a signature draws itself and more" width="100%">
  </picture>
</a>

### Before and after a first-look check

<a href="https://21vsh.github.io/singularity-ui-skill/examples/tessera/"><img src="assets/readme/attention-tessera.webp" alt="Tessera heatmaps: before, the Make the board button is not in the first five looks on desktop; after, it is the fourth look on desktop and the first on a phone" width="100%"></a>
<a href="https://21vsh.github.io/singularity-ui-skill/examples/atelier-noor/"><img src="assets/readme/attention-atelier.webp" alt="Atelier Noor phone heatmaps: before, no main button on the first screen; after, the title is the first look and Find a class the second" width="100%"></a>

## What you get

- **Straight to work.** It reads your words, files and screenshots, then builds. No interview.
- **One design.** Colours, fonts and spacing that match on every screen.
- **16 styles.** Clean, magazine, dark, glass, playful, luxury and more.
- **Every screen.** Websites, dashboards, apps, AI chat and phone screens.
- **Every case.** Empty, loading, error, very long text and small phones.
- **Pictures made for the page.** If your agent can make images, it makes them in your colours. If not, it uses free
  photos with credit, or neat stand-ins you can replace.
- **Movement.** Smooth animation, icons that act out their meaning, and drag and drop.
- **Stand-ins.** Avatars and realistic device mockups.
- **Checks.** It finds design mistakes before you see them.
- **A second look.** It goes over every page again and improves it.
- **Tidy files.** Each file goes in a sensible place.
- **Fix it once.** Change one thing, and it asks about the same thing on your other screens.
- **First looks.** It shows where visitors will likely look.

## What the checks catch

| Check | What it finds |
|---|---|
| `ui_lint.py` | Signs of a generic AI design, such as gradient text, cream backgrounds, the usual blue, numbers above headings or code fonts used for decoration. Buttons that are hard to use. |
| `copy_lint.py` | Empty marketing words, such as "unlock" and "seamless". Text in all capitals. |
| `contrast.py` | Text that is too faint to read. |
| `design_audit.py` | Too many fonts, sizes, corner shapes or colours. Uneven spacing. |
| `layout_probe.py` | Pages that scroll sideways or get squeezed on a phone. Product windows that are not 4:3 or sit half empty. |
| `project_map.py` | Broken links, missing images and files in the wrong place. |
| `attention_map.py` | A main button that people may miss, or two buttons fighting for attention. |
| `snap.py` | Takes desktop and phone screenshots, so the agent can see its work. |
| `check.py` | Runs the checks together and says what it could not check. |

The checks run on your computer. They need no account.

We built six pages twice from the same brief: once [the generic way](examples/before) on purpose, once with the skill.
`ui_lint.py` found 23 errors in the generic versions and none in the finished ones (25 December 2026).

Before any of that, `decide.py` picks the look: a style, a named colour palette made for the kind of business, a
font pairing and a page layout. It skips what your last sites used, so they do not all look alike.

## Use

Just ask in plain words. For example:

- "Build a landing page for my ceramics studio"
- "Redesign our dashboard, it looks boring"
- "Make four welcome screens for our fitness app"
- "This pricing page looks AI-made. Fix it"
- "Show our app on a phone and a laptop"

It does not stop to interview you. It works out what you need from your words, your files and your screenshots,
shows its plan in a few lines and builds. If you would rather choose, say "ask me first".

## FAQ

<details>
<summary><b>What is Singularity UI?</b></summary>

A free skill that helps AI coding agents design websites, dashboards and apps that do not all look the same. It is a folder of design guides and checks that your agent reads and runs.

</details>

<details>
<summary><b>What is a UI skill?</b></summary>

A set of instructions and scripts that an AI coding agent loads when you ask for design work. It tells the agent how to choose layout, colour, type and spacing, so the result looks planned. Most use the open [Agent Skills](https://agentskills.io) format, a folder with a `SKILL.md` file.

</details>

<details>
<summary><b>What is the best UI skill for Claude Code, Codex or Cursor?</b></summary>

It depends on the job, so try two on the same page and compare. Choose Singularity UI if you want one skill that picks the look, builds every screen and then checks its own work.

</details>

<details>
<summary><b>How is it different from frontend-design, UI/UX Pro Max and Taste Skill?</b></summary>

| Skill | What you get |
|---|---|
| [frontend-design](https://github.com/anthropics/skills) | A short guide to visual direction, quick to load |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | A large library of styles, palettes and font pairings to search |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Coded page sections to adapt |
| Singularity UI | A look chosen for the kind of business, colours checked for contrast before building, and an estimate of what visitors see first |

</details>

<details>
<summary><b>Which AI tools does it work with?</b></summary>

Claude Code, OpenAI Codex, Cursor, Grok Build, Gemini CLI, GitHub Copilot, Windsurf, Antigravity, Kiro and other tools that support Agent Skills. See [Install](#install).

</details>

<details>
<summary><b>Which frameworks does it build with?</b></summary>

Plain HTML, React, Next.js, Vue, Svelte, Astro and Tailwind. In an existing project it follows what is already there. It is not made for native mobile code or backend-only work.

</details>

<details>
<summary><b>Can I use it on a project I already have?</b></summary>

Yes. Show it a page or a screenshot and ask it to redesign or improve it.

</details>

<details>
<summary><b>Will every site look the same?</b></summary>

No. It picks one of 16 styles to fit your product and the people who use it, and skips what your last builds used. You can also name the style, colours or fonts you want.

</details>

<details>
<summary><b>What do I need to install?</b></summary>

Python 3.9 or newer for the checks, and Chrome or Edge for screenshots. Node 22 or newer is needed only for avatars and photos. Without a browser, the skill tells you what it could not check.

</details>

<details>
<summary><b>Does it need an account, an API key or a payment?</b></summary>

No. It is free under the MIT licence, and the checks run on your computer. Your agent may have its own costs.

</details>

<details>
<summary><b>Does it run anything by itself?</b></summary>

It runs its Python check scripts on the pages it builds. In Claude Code, a finish check also starts when the agent stops, and sends any failures back to be fixed. The scripts are in [`skills/singularity-ui/scripts`](skills/singularity-ui/scripts), so you can read them first.

</details>

<details>
<summary><b>Are the fonts, icons and photos free to use?</b></summary>

It suggests free ones and tells you the licence of each. Check the licence before you ship.

</details>

<details>
<summary><b>Can I use it with another design skill?</b></summary>

Yes, but use one at a time for the same page. Two design skills give the agent rules that disagree.

</details>

<details>
<summary><b>How do I update or remove it?</b></summary>

To update, run the install command again. To remove it, run `npx skills remove singularity-ui`.

</details>

## Contributing

Ideas, bug reports and changes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to start.
See what changed in [CHANGELOG.md](CHANGELOG.md), and who we thank in [CREDITS.md](CREDITS.md).

## Licence

[MIT](LICENSE). It is free to use, and what you build with it is yours.
