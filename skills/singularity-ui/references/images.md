# Images made for the page

A page with a picture made for it looks designed. The same page with a stock photo looks like a template.
Read this when a hero, card, gallery or empty state needs a picture that code cannot draw.

## 1. Where the picture comes from (first one that fits)

1. **The client's own.** Files in the project, their product, their shots. Look in the folder before anything else.
2. **Drawn in code**, for what is graphic by nature: product UI, charts, diagrams, patterns, halftones (`mockups.md`,
   `hero.md`). Sharp at every size, animates, weighs almost nothing. Objects, scenes, places and people are not in this
   list: a CSS vase looks like a CSS vase.
3. **Generated**, for every object, scene, place or person. Use any image tool you have, without asking which: a built-in one, an image MCP or connector,
   or ChatGPT, Gemini or similar in a browser where the user is already signed in. Sections 2 to 5.
4. **Licensed photos.** `scripts/photos.mjs`, credited (`placeholders.md` 2b). For real places, food, nature.
5. **A designed placeholder.** `placeholders.md` 2, marked `data-placeholder`. Never a grey box, never a gap.

No image tool? Go to 4 or 5 and keep building. Say in the report which pictures to replace and give the prompt for each,
so the user can make them in one go.

**Limits.** Never ask for an API key or a password. Never buy credits, start a trial or accept new terms: if a limit
or a paywall appears, stop there, use what you have and say so. Do not put the client's private details in a prompt.

## 2. Decide before you prompt

Write one line per picture: **what it does on the page** (shows the product, sets the place, carries the one idea),
its **slot** (ratio, where text sits, which edge it bleeds off) and its **kind** (cutout object, full-bleed scene,
portrait, texture). A picture with no job is left out. One strong picture beats four.

Pick the page colours first, then ask for the picture in those colours. A picture that arrives in its own palette
is why generated pages look generated.

## 3. The prompt

Say these in order, in plain words, 60 to 120 words in all:

| Part | Say | Example |
|---|---|---|
| Subject | one thing, with material and wear | a five-armed toy jack cast in soft matte silicone, one seam visible |
| View | camera height, lens, crop | three-quarter view from slightly above, 85mm, fills the frame |
| Light | one source, its direction, what the shadow does | one warm light inside the object, glow fading along each arm |
| Colour | the page's own hex values | body #F0524A, core #FF8A2B, nothing else |
| Ground | a flat hex, or "transparent" for a cutout | plain #F4F2F1, no horizon, no shadow on the floor |
| Room for text | which part stays empty and quiet | the left 45% is empty |
| Finish | what it should pass for | product photograph, fine grain, no gloss |
| Not | what must not appear | no text, no logo, no hands, no props, no border |

- **A series is one shoot.** Repeat the view, light, ground and finish sentences word for word; change only the subject.
- **Generate each object on its own.** Composition is your job, in CSS. A collage from the tool cannot be moved, layered
  or cropped for a phone.
- Ask for 1.5 to 2 times the size shown. Two or three tries per picture, then change the idea rather than the wording.

## 4. Check it like a retoucher (open it at full size)

- [ ] Hands, eyes, teeth, straps, wheels, reflections: count and follow them. One wrong finger and it is out.
- [ ] No letters, almost-letters, logos or watermarks anywhere, including on small objects.
- [ ] A cutout has **real transparency**: place it on white, on black and on the page colour. A painted checkerboard, a
      pale halo or a leftover shadow box fails. Cut it again or feather the edge by a pixel.
- [ ] Its light agrees with the page's shadows and with the other pictures.
- [ ] It does not resemble a known person, brand, character or artist's work.
- [ ] It still reads at 390px. If not, crop a phone version.

## 5. Put it on the page

- WebP (quality 80 to 86; keep alpha), long side at twice the shown size, hero under 350 KB, others under 150 KB.
- `width`, `height`, real `alt`; hero with `fetchpriority="high"`, the rest `loading="lazy"`. Name the file for what it
  shows (`lamp.webp`). Mark it `data-generated` and list it in the report with its prompt.
- Join it to the page: cut it by the edge, let a heading pass behind it, let a card overlap it, give it the page's shadow
  colour. A generated picture alone in a rounded box is the giveaway.
- Motion belongs to the page (`parallax.js`, a slow turn, a light that switches), not to a filter over the picture.

## 6. What a generated picture may not say

- Never shown as the client's real staff, customers, premises, results or product. An invented person is an illustration of
  a mood, with no name, job or quote attached.
- For a real shop, clinic, dish or listing use real photos, or a marked placeholder until they arrive.
- Reviewers and account pictures stay DiceBear avatars.
- Never a real person's face, a real brand, or "in the style of" a living artist.
