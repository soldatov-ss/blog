---
name: Sirene
description: The visual system of Serhii Soldatov's software blog. A cloth page, gold stitching, one leather patch.
colors:
  # Silk (light theme, the default)
  surface-canvas: '#faf4ec'
  surface-card: '#fffaf3'
  surface-tint: '#f3e6dc'
  ink: '#2c1822'
  ink-body: '#432c39'
  ink-muted: '#745d6a'
  rose: '#a8435a'
  on-rose: '#fffaf3'
  rose-blush: '#f3d3cf'
  thread: '#a37632'
  gold: '#86601c'
  teal: '#24686a'
  coral: '#e58a73'
  hairline: '#e8d8c6'
  surface-leather: '#2a151e'
  on-leather: '#f7ece3'
  on-leather-soft: '#e6d6d5'
  on-leather-muted: '#c7aeb6'
  thread-on-leather: '#e2bb6a'
  shape-wine: '#7a2f45'
  shape-rose: '#a8435a'
  shape-blush: '#e7b3ae'
  # Coliseum night (dark theme)
  night-surface-canvas: '#1b1117'
  night-surface-card: '#251820'
  night-surface-tint: '#33212b'
  night-ink: '#f7ece3'
  night-ink-body: '#e6d6d5'
  night-ink-muted: '#ab949d'
  night-rose: '#ef94a2'
  night-on-rose: '#1b1117'
  night-rose-blush: '#4a2632'
  night-thread: '#c99a4c'
  night-gold: '#e2bb6a'
  night-teal: '#80c9c2'
  night-hairline: '#3d2a33'
  night-surface-leather: '#2d1d25'
  night-surface-code: '#120b0f'
  night-shape-wine: '#8a3550'
  night-shape-rose: '#c05a72'
  night-shape-blush: '#6a2c42'
typography:
  display:
    fontFamily: "Fraunces, 'Iowan Old Style', Georgia, serif"
    fontSize: 'clamp(30px, 5.4vw, 46px)'
    fontWeight: 500
    lineHeight: 1.13
    letterSpacing: '-0.035em'
    fontVariation: "'SOFT' 100"
  headline:
    fontFamily: "Fraunces, 'Iowan Old Style', Georgia, serif"
    fontSize: 'clamp(24px, 3.6vw, 30px)'
    fontWeight: 500
    lineHeight: 1.27
    letterSpacing: '-0.025em'
    fontVariation: "'SOFT' 100"
  title:
    fontFamily: "Fraunces, 'Iowan Old Style', Georgia, serif"
    fontSize: '23px'
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: '-0.02em'
    fontVariation: "'SOFT' 100"
  lede:
    fontFamily: "'Bricolage Grotesque', 'Avenir Next', system-ui, sans-serif"
    fontSize: 'clamp(18px, 4.8vw, 20px)'
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "'Bricolage Grotesque', 'Avenir Next', system-ui, sans-serif"
    fontSize: 'clamp(17px, 4.6vw, 18px)'
    fontWeight: 400
    lineHeight: 1.67
  body-small:
    fontFamily: "'Bricolage Grotesque', 'Avenir Next', system-ui, sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.625
  ui:
    fontFamily: "'Bricolage Grotesque', 'Avenir Next', system-ui, sans-serif"
    fontSize: '15px'
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: '12.5px'
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: '0.04em'
  code:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: 'clamp(12.5px, 3.5vw, 14px)'
    fontWeight: 400
    lineHeight: 1.72
rounded:
  sm: '4px'
  md: '12px'
  lg: '20px'
  pill: '9999px'
spacing:
  '1': '4px'
  '2': '8px'
  '3': '12px'
  '4': '16px'
  '6': '24px'
  '8': '32px'
  '14': '56px'
  '18': '72px'
  gutter: 'clamp(20px, 5vw, 32px)'
components:
  leather-patch:
    backgroundColor: '{colors.surface-leather}'
    textColor: '{colors.on-leather}'
    rounded: '{rounded.lg}'
    padding: '12px'
  button-on-leather:
    backgroundColor: '{colors.on-leather}'
    textColor: '{colors.ink}'
    typography: '{typography.ui}'
    rounded: '{rounded.pill}'
    padding: '0 22px'
    height: '46px'
  button-on-leather-hover:
    backgroundColor: '{colors.thread-on-leather}'
  button-outline:
    textColor: '{colors.rose}'
    typography: '{typography.ui}'
    rounded: '{rounded.pill}'
    padding: '0 20px'
    height: '44px'
  button-outline-hover:
    backgroundColor: '{colors.rose-blush}'
  chip:
    backgroundColor: '{colors.surface-tint}'
    textColor: '{colors.ink-body}'
    typography: '{typography.ui}'
    rounded: '{rounded.pill}'
    padding: '0 16px'
    height: '44px'
  chip-hover:
    backgroundColor: '{colors.rose-blush}'
    textColor: '{colors.ink}'
  chip-selected:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.surface-canvas}'
  code-block:
    backgroundColor: '{colors.surface-tint}'
    textColor: '{colors.ink}'
    typography: '{typography.code}'
    rounded: '{rounded.md}'
    padding: '18px 20px 20px'
  inline-code:
    backgroundColor: '{colors.surface-tint}'
    textColor: '{colors.ink}'
    rounded: '{rounded.sm}'
    padding: '2px 6px'
  contents-disclosure:
    backgroundColor: '{colors.surface-card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    height: '48px'
  top-button:
    backgroundColor: '{colors.surface-card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.pill}'
    size: '48px'
---

# Design System: Sirene

## Overview

**Creative North Star: "The Sewn Page"**

The page is cloth, and everything on it is stitched on. Sirene began as a look borrowed from the coliseum of Sirene in _Clair Obscur: Expedition 33_, a Belle Époque world of silk, gold thread and woven cloth, and it has been pared back until only the parts that help a reader remain. The page is quiet ivory. A faint woven canvas shows at its top and bottom edges. A dashed gold line, the stitch, is the only rule. One dark leather patch with gold stitching marks the single most important thing on the home page. Soft rose and wine shapes rest in the top-right corner of the home page, and nowhere else.

This is a blog for developers reading long essays about changing software that people already rely on. Most arrive from a shared link, on a phone, wanting one essay. So the system is restrained: decoration lives at the edges, the reading column is flat and calm, and code sits in the page as part of the text. The character comes from material and from the serif headings, never from effects.

The owner rejected these during design, and they stay out: herringbone tweed bands, stitched borders on every card, undyed flax canvas ("an old bag"), metal, wood, spider webs, node graphs, squared-paper grids, and any dark block that competes with the leather patch.

**Key Characteristics:**

- One material idea: cloth, thread, one piece of leather.
- Ornament at the top and bottom of a page; nothing behind text that is read at length.
- Serif for headings only; a warm grotesque for everything else; mono for small labels and code.
- Two themes with the same structure: Silk (light, default) and Coliseum night (dark).
- First person, plain voice. The word for a post is "essay".

## Colors

Ivory, plum, rose and gold: a warm, low-saturation palette with one action colour and no pure black, white or grey.

### Primary

- **Sirene Rose** (`rose`): the one action colour. Links in prose, outlined buttons, the active menu underline, the focus ring. On the dark theme it lightens to `night-rose`.

### Secondary

- **Gold Thread** (`thread`): every stitch, the floret mark, list bullets. It is a mark colour, not a text colour. On leather it brightens to `thread-on-leather`.
- **Gold Leaf** (`gold`): gold as text, used only for the one italic accent word in a display headline and for function names in code.

### Tertiary

- **Sea Teal** (`teal`): code keywords only.
- **Wine, Rose and Blush shapes** (`shape-wine`, `shape-rose`, `shape-blush`): the three soft circles in the home page corner and on the share image. Decoration only, never behind text.
- **Coral** (`coral`): the centre dot of the floret.

### Neutral

- **Unbleached Silk** (`surface-canvas`): the page.
- **Card Ivory** (`surface-card`): the contents disclosure, the Top button, the two home header buttons.
- **Silk Tint** (`surface-tint`): chips, code blocks, inline code.
- **Plum Ink** (`ink`): headings and high-emphasis text.
- **Body Plum** (`ink-body`): prose, menu links, and any small text that sits on the weave.
- **Muted Plum** (`ink-muted`): dates, read time, labels. Only on flat ivory, never on the weave.
- **Hairline** (`hairline`): plain 1px dividers between list rows, chip outlines, code block outline.
- **Leather** (`surface-leather`): the patch. Text on it uses `on-leather`, `on-leather-soft` and `on-leather-muted`.

### Named Rules

**The One Rose Rule.** Rose is the only colour that means "you can act on this". Nothing decorative is rose except the shapes in the corner.

**The One Leather Rule.** The leather patch is the only dark surface in the light theme, and it appears once per site visit: the latest essay on the home page. It is never used at the end of an article, and code blocks never go dark in the light theme.

**The Same Hue at Night Rule.** In the dark theme the patch is the page's own plum, one small step lighter (`night-surface-leather`), with a faint gold outline. It must not shift toward red.

**The Weave Contrast Rule.** Text placed on the woven texture uses `ink-body` or darker. `ink-muted` and `rose` text fall below 4.5:1 on the weave and are not allowed there.

## Typography

**Display Font:** Fraunces at weight 500 with `SOFT` 100 (with Iowan Old Style, Georgia)
**Body Font:** Bricolage Grotesque at weight 400 (with Avenir Next, system-ui)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SF Mono, Menlo)

**Character:** A soft, rounded serif over a warm grotesque. The serif carries the voice in headings; the grotesque stays out of the way for long reading.

### Hierarchy

- **Display** (500, 30 to 46px fluid, 1.13): article titles and the Essays index heading. One per page. The home page has no display heading; it opens with a paragraph.
- **Headline** (500, 24 to 30px fluid, 1.27): section headings inside an essay, "More essays", "Related essays". The patch title is the same face at 26 to 38px.
- **Title** (500, 23px, 1.3): essay titles in lists. Related-essay titles step down to 21px.
- **Lede** (400, 18 to 20px fluid, 1.6): the home intro, the standfirst under an article title.
- **Body** (400, 17 to 18px fluid, 1.67): essay prose. Maximum measure 680px, roughly 70 characters.
- **Body small** (400, 16px): summaries under titles.
- **UI** (500, 15px): menu, buttons, chips, footer links.
- **Label** (400, 12.5px, 0.04em, uppercase): dates, read time, "On this page", "Share this essay".
- **Code** (400, 12.5 to 14px fluid, 1.72): code blocks. Inline code is 0.86em.

### Named Rules

**The Serif Is for Headings Rule.** Fraunces never sets body text, labels or buttons.

**The No Kicker Rule.** No small label sits above a heading. Meta information goes below the summary or beside the title.

**The Even Lines Rule.** Headings use `text-wrap: balance`. Dates never break across lines, and a wrapped meta line starts with its separator dot, never ends with one.

## Layout

A single centred container, 1080px at most, with a fluid gutter of 20 to 32px. Pages are one column with two exceptions: essay list rows and the article body.

- **Essay list row:** date (124px), then title and summary (summary capped at 640px), then read time right-aligned (110px). At 760px and below the read time joins the date on one line above the title.
- **Article:** a 220px left rail and a reading column with a 64px gap. The column is 680px, roughly 70 characters, and everything in it shares that width: title, lede, prose and code blocks (long lines scroll). The rail holds "All essays" beside the title and the contents list beside the body; the contents list stays in view while scrolling.
- **At 900px and below:** the rail disappears. The contents list becomes a closed "On this page · 9 sections" disclosure above the body. The home corner shapes are hidden.
- **At 520px and below:** the RSS link leaves the header (it stays in the footer). The topic filter becomes one row that scrolls sideways.
- **Rhythm:** 24px between paragraphs, 56px above a section heading, 72 to 80px between page sections.
- **Header:** not sticky. Floret, three menu links, RSS, theme toggle. No name.
- **Top button:** fixed in the bottom-right corner on article pages, shown after the reader scrolls down a screen.

### Named Rules

**The Weave at the Edges Rule.** The woven texture covers the top of every page, behind the header and the page's opening, and fades out; it returns behind the footer. The middle of the page, where lists and essays are read, is flat `surface-canvas`.

**The Corner Rule.** The soft shapes belong to the top-right corner of the home page and enter from the corner itself, not from the right edge alone. Other pages have no shapes.

## Elevation & Depth

Flat. Depth comes from tone and from the stitch, not from shadows. Only two things lift off the page.

### Shadow Vocabulary

- **Patch** (`box-shadow: inset 0 1px 0 rgba(255,226,190,0.14), 0 0 0 1px rgba(20,8,4,0.35), 0 22px 44px -22px rgba(40,14,22,0.7)`): the leather patch.
- **Float** (`box-shadow: 0 1px 0 rgba(44,24,34,0.04), 0 10px 24px -14px rgba(84,36,52,0.22)`): the Top button.

### Named Rules

**The Two Shadows Rule.** Nothing else casts a shadow. Lists, code blocks, chips and boxes separate by a hairline, a tint or a stitch.

## Shapes

Soft and round, with the stitch as the signature line.

- **Pills** (9999px) for every button and chip.
- **Blocks** (12px) for code blocks, the contents disclosure and the RSS box (14px).
- **The patch** (20px outside, 11px on its inner stitched border, set 12px in from the edge).
- **The stitch:** a 2px dashed line, 7px dash and 5px gap, in `thread`. It is drawn so both ends finish on a dash. It appears under the article header, above the footer, around the RSS box (1.5px), inside the patch, and either side of the floret at the end of an essay.
- **The floret:** a four-petal line mark with a coral centre. It is the home link (30px, bare, no disc behind it), the end-of-essay ornament and the footer mark (24px). It is the same drawing everywhere.
- **Circles:** the corner shapes are plain overlapping circles with one dashed arc.
- **List bullets:** a 6px gold diamond.

## Components

### Buttons

Tactile and few. A page has at most one filled button.

- **Shape:** pill (9999px), 44 to 46px tall.
- **On leather:** ivory fill (`on-leather`) with plum text and a small arrow. Hover turns the fill to `thread-on-leather`.
- **Outline:** 1px rose border, rose text, transparent fill; hover fills with `rose-blush`. Used for "Copy link", "RSS feed" and "All 23 topics".
- **Icon:** the theme toggle and the code Copy button are bare icons with no fill. Hover turns them rose.
- **Focus:** a 2px rose outline with a 2px offset on every interactive element.

### Chips

- **Style:** `surface-tint` fill, `ink-body` text, a 1px `hairline` inset outline, pill, 44px tall.
- **State:** hover uses `rose-blush`. The selected filter chip inverts to `ink` on `surface-canvas`.
- **Use:** topic filter on the Essays index (All, the five most-used topics, then "All 23 topics"), and the tags at the end of an essay. Not on the home page.

### Cards / Containers

- **Leather patch:** see Signature Component.
- **RSS box:** no fill, 1.5px stitched outline, 14px radius, plum text, one outline button. It is deliberately quiet.
- **Contents disclosure (phones):** `surface-card`, 1px hairline, 12px radius, 48px row, closed by default.

### Code

- **Block:** `surface-tint` with a 1px hairline in the light theme; `night-surface-code` with a hairline at night. A header bar carries the language label and a Copy button.
- **Highlighting:** keywords teal, strings rose, function names gold, comments muted italic.
- **Overflow:** blocks scroll sideways, show a soft edge when there is more to see, and are reachable by keyboard.
- **Inline:** tint chip, 4px radius.

### Navigation

- **Header:** UI type at 15px. The current section has a 2px rose underline. Links turn rose on hover.
- **Header buttons:** bare "RSS" text and a bare icon. On the home page only, both sit on `surface-card` discs, because the corner shapes are behind them.
- **Article rail:** 15px links in `ink-muted`; the current section is `ink` at weight 550 with a short rose dash.
- **Footer:** stitch, floret, copyright, four links. "Back to top" appears in the footer on pages without the Top button.

### Share row

A "Share this essay" label, then the Copy link outline button, then the networks as underlined text links kept together on one line.

### Leather Patch (signature component)

The latest essay on the home page. Dark plum leather with a faint grain, a 2px gold stitched border set 12px in, the essay title in Fraunces, a one-paragraph summary, then one ivory button with the date and read time beside it. Everything is left-aligned. On the share image the same patch is centred over the corner shapes and carries the site's one-line description and the author's name.

### Share image

One universal image for every page, 1200×630: ivory weave, the soft shapes in two opposite corners with stitched arcs, and the leather patch in the centre with the floret, "Changing software that people _already_ rely on" and "Serhii Soldatov". No tags, read time, code or domain.

## Do's and Don'ts

### Do:

- **Do** keep reading areas flat: essay text and essay lists sit on plain `surface-canvas`.
- **Do** use the leather patch once, for the latest essay on the home page.
- **Do** make code blocks light in the light theme and dark in the dark theme.
- **Do** show the floret bare, with nothing behind it, everywhere it appears.
- **Do** put read time on the right of a list row on wide screens, and beside the date on narrow ones.
- **Do** keep every tap target at least 44px tall, except links inside running text.
- **Do** call a post an "essay" in every label, link and heading.
- **Do** keep the header free of the author's name and not sticky.

### Don't:

- **Don't** put a solid disc behind header buttons on pages that have no shapes behind them; it reads as a spot rubbed out of the cloth.
- **Don't** use coloured labels that look like a selected state. A topic shown beside an essay is muted, or not shown.
- **Don't** put topic chips on the home page.
- **Don't** use the leather patch for the RSS box or anything at the end of an article.
- **Don't** bring back herringbone bands, stitched borders on every card, flax canvas, metal, wood, spider webs, node graphs or squared-paper grids.
- **Don't** place the corner shapes so they enter from the right edge only, or use them on any page but home.
- **Don't** set muted or rose text on the woven texture.
- **Don't** put a small label above a heading.
- **Don't** let the dark-theme patch drift toward red; it stays the page's own plum.
