---
name: Metas 2027 · Périco
description: A personal year-planning tool drawn as a court seen from above, in one cobalt blue.
colors:
  cobalt: "#2a64f0"
  cobalt-hover: "#1d55e0"
  cobalt-text: "#1d55e0"
  cobalt-soft: "#dbe7ff"
  deep: "#16357f"
  on-cobalt: "#ffffff"
  cobalt-on-night: "#6ea8ff"
  surface: "#f5f7fb"
  raised: "#ffffff"
  high: "#eaeff7"
  ink: "#0a111e"
  ink-muted: "#56657e"
  line: "rgba(10, 17, 30, 0.12)"
  line-strong: "rgba(10, 17, 30, 0.32)"
  court: "#b9c8e8"
  night: "#0a111e"
  night-raised: "#141d30"
  night-high: "#1e2a42"
  on-night: "#e8eef8"
  night-muted: "#93a1ba"
  court-on-dark: "rgba(232, 238, 248, 0.18)"
  court-on-cobalt: "rgba(255, 255, 255, 0.38)"
  flame-core: "#cfe0ff"
  flame-mid: "#6ea8ff"
  flame-edge: "#2a64f0"
  surface-dark: "#0a111e"
  raised-dark: "#141d30"
  high-dark: "#1e2a42"
  ink-dark: "#e8eef8"
  ink-muted-dark: "#93a1ba"
  line-dark: "rgba(232, 238, 248, 0.1)"
  line-strong-dark: "rgba(232, 238, 248, 0.3)"
  cobalt-text-dark: "#6ea8ff"
  cobalt-soft-dark: "#1c2c4f"
  court-dark: "#2b3e63"
  night-dark: "#04080f"
typography:
  display:
    fontFamily: "Space Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: "2.5rem"
    letterSpacing: "-0.02em"
  display-wide:
    fontFamily: "Space Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: "3.25rem"
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Space Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: "1.875rem"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: "1.625rem"
    fontFeature: "\"cv11\", \"ss01\""
  caption:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.125rem"
    fontFeature: "\"cv11\", \"ss01\""
  label:
    fontFamily: "Space Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: "1rem"
    letterSpacing: "0.12em"
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: "48px"
    padding: "0 28px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
    textColor: "{colors.on-cobalt}"
  button-primary-disabled:
    backgroundColor: "{colors.high}"
    textColor: "{colors.ink-muted}"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: "48px"
    padding: "0 24px"
  button-secondary-hover:
    backgroundColor: "{colors.high}"
  button-back:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.full}"
    height: "48px"
    padding: "0 16px 0 12px"
  button-back-hover:
    backgroundColor: "{colors.high}"
    textColor: "{colors.ink}"
  chip:
    textColor: "{colors.ink-muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  chip-selected:
    backgroundColor: "{colors.cobalt-soft}"
    textColor: "{colors.cobalt-text}"
  segmented-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "48px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  night-block:
    backgroundColor: "{colors.night}"
    textColor: "{colors.on-night}"
    rounded: "{rounded.lg}"
    padding: "32px"
  status-ok:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  status-adjust:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
---

# Design System: Metas 2027 · Périco

## Overview

**Creative North Star: "The Court Seen From Above"**

The app is the Périco design system from the talk deck, adapted for the web: a cool, quiet sheet with one cobalt blue and straight court lines that run off the edges of the screen. Every screen is one decision. The court line at the top shows where you are, the work happens in the middle, and the single action always sits in the same place at the bottom. Hierarchy comes from weight, case and blue, never from more sizes, more colours or lifted surfaces.

Density is calm and generous: one column of reading text up to about 62ch, with an instrument beside it on wide screens (the dark glass stove, the life wheel, a list). Surfaces are flat. Depth is a tonal step (surface, raised, high) or a full inversion into night glass. Light is the primary theme and dark follows the system preference. Both themes use the same tokens, with re-pointed values.

The memorable material is the night glass of the four-burner stove with blue gas flames. Each flame is three flat layers of the brand blue, and its intensity is its size, never a glow. The system has no shadows, no gradients and no alert colour.

**Key Characteristics:**
- One hue: cobalt for action, current step and selection; everything else is ink on cool grey.
- Court lines as the signature: 2px thin rule, 6px net, square ends, bleeding to the viewport edge.
- Four type sizes (13, 17, 24, 36/48), Space Grotesk for titles, numbers and labels, Inter for reading and controls.
- Pills for every button, chip, tab and tag; generously rounded cards; fields at 8px.
- Flat throughout: tonal layering and night inversion instead of elevation.
- Lucide stroke icons at 2px, always paired with text.

## Colors

A single cobalt blue on cool blue-greys, with a near-black "night" used as glass.

### Primary
- **Court Cobalt** (cobalt): the only brand hue. It fills the primary pill, the 6px current-step bar, completed court segments, selected flame and confidence values, the text selection and the input caret. It is a fill colour, not a text colour on light surfaces.
- **Cobalt Ink** (cobalt-text): blue for text and strokes that must stay legible, such as station numbers, rising deltas, "Completo" marks and the focus outline. It deepens in light mode and lifts to the sky-blue value in dark mode.
- **Cobalt Hover** (cobalt-hover): the pressed or hovered state of cobalt fills only.
- **Cobalt Wash** (cobalt-soft): the soft highlight for selected chips, the "maintenance" zone tag and hover tints on scale cells. In dark mode it becomes a deep navy wash.
- **Deep Court** (deep): the second, quieter blue fill. It marks low-confidence values (0 to 6) and "kept despite low confidence" badges, so that "needs attention" is told without an alert colour.
- **Sky on Night** (cobalt-on-night): the blue that reads on night glass, identical in both themes. It is used for focus labels, rank numerals and focus outlines inside night blocks. Flame-mid shares this value.

### Neutral
- **Cool Paper** (surface): the page in light mode, and the background of the sticky action bar. In dark mode it becomes night navy.
- **Sheet White** (raised): cards, segmented tracks and secondary pills sit one step up from the page.
- **Mist** (high): hover fill, disabled primary fill, skeletons and code wells, one step further.
- **Night Ink** (ink): body text, and the active segment fill (ink with surface text) so tabs never compete with the cobalt action.
- **Slate Muted** (ink-muted): ledes, captions, unreached stations and the "Falta" line.
- **Hairline** (line): card borders, table rules and the top border of the action bar.
- **Field Edge** (line-strong): a web extension for every field, segmented track and secondary pill border, and for scrollbars. It holds 3:1 against the surface.
- **Court Blue-Grey** (court): the 2px court rule across the top and unreached station ticks. In dark mode it becomes a deep court navy.
- **Night Glass** (night, night-raised, night-high, on-night, night-muted): the inverted material for the stove, the Big 3 summary and the focus zone. In dark mode night drops to its darker value so the glass sits below the page instead of merging with it.
- **Court on Dark** (court-on-dark): court lines drawn on night glass, and the 2px ring that outlines night blocks in dark mode. **Court on Cobalt** (court-on-cobalt) is reserved for lines drawn over a cobalt fill (see the monogram).

### Tertiary
- **Gas Flame** (flame-edge, flame-mid, flame-core): three flat, stacked tones of the brand blue, from the cobalt edge to the near-white core. They exist only inside the burner drawing.

### Named Rules
**The One Blue Rule.** Cobalt is the only hue in the system. It marks the action, the current step and the selection. Any other emphasis is weight, size or ink.

**The No Alarm Rule.** There is no red, amber or green. "Needs adjustment" is an ink fill or deep blue, and "fine" is cobalt. Whether something is wrong is said in words, never in an alert colour.

**The Night Glass Rule.** Night is a material, not a theme. Use it for the instrument and the decided focus. Text on night uses on-night and night-muted, and blue on night is always cobalt-on-night.

## Typography

**Display Font:** Space Grotesk (with Helvetica Neue, Arial)
**Body Font:** Inter (with system-ui, -apple-system, Segoe UI), features cv11 and ss01 on
**Label Font:** Space Grotesk, uppercase and tracked

**Character:** A tight, slightly mechanical grotesk for titles, numbers and labels, like court markings, over a neutral, highly legible Inter for reading and filling in.

### Hierarchy
- **Display** (700, 36px below 640px and 48px above, letter-spacing -0.02em, balanced): one h1 per screen, and the large rank numerals (1, 2, 3) of the Big 3 at -0.03em.
- **Title** (600 to 700, 24px, -0.01em): section and card headings, the reflection question, burner names, zone numerals and objective titles.
- **Body** (400 to 600, 17px, 26px line height): ledes (ink-muted, max 62ch), paragraphs, controls and button text at 600. Field text for titles switches to Space Grotesk at the same size.
- **Caption** (Inter 400 to 500, 13px): metadata, hints, the "Falta" line, chip and tag text, and table cells.
- **Label** (Space Grotesk 600, 13px, 0.12em, uppercase): station numbers ("01" to "07", "Fim"), table column heads, table captions, zone headings and small section headings. Numbers in labels use tabular figures.

### Named Rules
**The Four Sizes Rule.** The app uses only 13, 17, 24 and 36/48. Hierarchy comes from weight, case and blue, never from a fifth size. Drawings (the wheel and the stove) are the only exemption.

**The Grotesk Numbers Rule.** Every number a person reads as a value (step marks, ranks, scores, years) is set in Space Grotesk with tabular figures.

## Layout

A centred column with a maximum width of 72rem and side gutters of 20px, 32px from 640px and 48px from 1024px. The court rule and the sticky action bar bleed past the gutter, out to the viewport edge. Top to bottom: a header with the monogram and "Metas 2027", the court-line step nav as an 8-column grid (7 steps plus "Fim"), the work area, and a sticky footer bar.

The work area is one column on mobile, in the order text, controls, instrument, notes. From 1024px it splits 5:7, with text, controls and notes on the left and the instrument sticky on the right from the top. Station names hide below 768px, where a single label line ("Roda da Vida · etapa 2 de 7 · 1 concluída") replaces them. The stove grid goes from one to two columns at 520px.

Spacing uses a 4px base. Gaps of 4, 8, 12, 16, 24, 32 and 48px are used. Text blocks stack at 16px, sections at 48px, and the footer sits 56px below the content. Cards pad at 20 to 24px, and 32px from 640px.

## Elevation & Depth

The system is fully flat. There are no box shadows, drop shadows, gradients, glows or blurs anywhere. Depth is tonal: page (surface) → card (raised, with a hairline border) → well or hover (high). The strongest step is inversion into night glass. In dark mode, night blocks add a 2px court-on-dark ring so the glass keeps its edge. The sticky footer separates with a 1px hairline and an opaque surface fill, not a shadow.

### Named Rules
**The Flat Court Rule.** Nothing floats. If a surface needs to stand apart, step its tone or invert it to night. Never lift it.

**The One Filled Line Rule.** Only the current step is a filled 6px line. Completed segments are thin cobalt, and everything else is court grey.

## Shapes

Pills and straight lines. Every interactive object with a label (primary and secondary buttons, back link, chips, toggles, segmented tracks and tabs, status tags and confidence badges) is fully rounded. Containers are generously rounded: cards at 16px and night blocks at 24px; fields, score inputs and small swatches stay at 8px so typing surfaces read as precise, not soft. Against these soft shapes, the court lines are perfectly straight with square ends, 2px for the thin rule and 6px for the net, and they run edge to edge rather than stopping inside a box.

The monogram is a cobalt rounded square with a white P drawn as a heavy square-ended stroke, crossed by a thin translucent court line.

### Named Rules
**The Pill Rule.** If you can press it and it has a word on it, it is a pill.

**The Court Line Rule.** Lines are straight, square-ended and either 2px or 6px, and they leave the frame. No dashed decoration and no rounded caps. The unlit burner ring is the one dashed stroke, and it reads as "off".

## Components

### Buttons
Confident and few. There is one primary per screen, always bottom right.
- **Shape:** pill (full radius), 48px tall.
- **Primary:** cobalt fill, white text, 600 weight, 28px side padding, trailing 18px arrow. It is always in the sticky bar, labelled with a verb ("Avançar").
- **Hover / Focus:** a colour-only transition to cobalt-hover. Focus is a 2px cobalt-text outline at a 2px offset.
- **Disabled:** mist fill, muted text, not-allowed cursor, and a "Falta: …" line beside it (below it on mobile) naming what is missing.
- **Secondary:** raised fill, 1px field-edge border, ink text, with hover to mist. It is used for recovery actions and "add" actions.
- **Back:** borderless pill in muted ink with a leading arrow and the previous step's name ("Voltar" on mobile), with hover to mist.
- **Small:** 13px pill with a field-edge border, 12 to 16px side padding, used for inline tools ("Exportar JSON", "Ajustar prioridades"). The dashed-border variant is reserved for "add another".

### Chips
- **Style:** pill with a 1px field-edge border, Space Grotesk 600 at 13px and muted text.
- **State:** selected becomes a cobalt-soft fill with cobalt-text and a leading 14px check, and the border goes transparent. Hover goes to the mist fill.

### Segmented control and flame selector
- **Segmented:** a raised pill track with a field-edge border and 4px inset. The active segment is an ink fill with surface text, so it never competes with the cobalt action. Inactive segments are muted, with hover to mist. Segments can carry a 13px caption under a Grotesk title.
- **Flame selector (on night):** a night-raised pill track. The selected option is a cobalt fill, inactive options are night-muted, and hover goes to night-high. Focus uses the cobalt-on-night outline.

### Cards / Containers
- **Corner Style:** 16px. Night blocks use 24px.
- **Background:** raised with a 1px hairline. A nested editor card sits on surface at 40 to 60% opacity.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** hairline. A card that needs attention (low confidence) switches its border to cobalt and keeps the same fill.
- **Internal Padding:** 20 to 24px, and 32px from 640px.

### Inputs / Fields
- **Style:** 1px field-edge border, surface or raised fill, 8px radius, 12px by 16px padding, muted placeholder. Title fields set their text in Space Grotesk at the title or body size and keep an Inter placeholder.
- **Focus:** the border shifts to cobalt and the default outline is suppressed. The caret and native accents are cobalt.
- **On night:** night fill, translucent white border and on-night text, with focus to cobalt.

### Navigation (court steps)
The signature component. A full-bleed 2px court rule runs across the top. Below it, an 8-column grid of stations each carries a 12px tick on its left edge, a label-style number and a 13px Grotesk name. Completed stations turn their segment and tick cobalt. The current station is a 6px cobalt bar, the only filled line, which slides to the next station on advance (left transition, 500ms, ease-out-expo). Reachable stations are links with a mist hover, and unreachable ones are inert with aria-disabled.

### Night block (stove and focus)
The memorable material. It is a night panel with a 24px radius and on-night text. The stove draws a court inside it (a 2px frame and centre line, and a 6px net across the middle in court-on-dark, hidden below 520px). Each burner is drawn from above: grate and pan support in night-high, a burner cap whose ring turns cobalt when lit and is dashed court-on-dark when off, and 16 flame tongues in the three flat flame tones. Intensity scales the flame (off, low 0.38, medium 0.66, high 1) with a 2.2s flicker that stops under reduced motion.

### Confidence scale
An 11-cell grid (0 to 10) of rounded cells in Space Grotesk numerals, 44px tall (36px compact). A selected value of 7 or more is cobalt, and a selected value below 7 is deep blue with on-night text. Unselected cells in the OK zone carry a faint cobalt border, and the others carry a hairline. Captions under it read "impossível / até 6: ajustar / certeza".

### Status tags
Small pills in 13px. "Realista" is cobalt, "Ajustar" is ink with surface text, the soft state is cobalt-soft with cobalt-text, and the neutral state is a field-edge outline with muted text.

## Do's and Don'ts

### Do:
- **Do** keep exactly one cobalt primary pill per screen, in the sticky bottom bar, and name what is missing next to it when it is disabled.
- **Do** say state with weight, case, ink fills and the two blues (cobalt for fine, deep or ink for needs-adjusting), always with a word.
- **Do** use only the four text sizes (13, 17, 24, 36/48) and set numbers in Space Grotesk with tabular figures.
- **Do** draw court lines straight and square-ended at 2px or 6px, and let them run to the viewport edge.
- **Do** use night glass for instruments and the decided focus, with cobalt-on-night for any blue on it and a 2px court-on-dark ring in dark mode.
- **Do** give fields the field-edge border (3:1) and a cobalt border on focus, and keep the 2px cobalt-text focus outline on everything else.
- **Do** use Lucide stroke icons at 2px, 16 to 18px, beside a word and never alone as the only label.
- **Do** honour prefers-reduced-motion. Flicker and other loops stop, and the court bar still moves by transition only.

### Don't:
- **Don't** add a second hue or any alert colour (red, amber, green), even for errors or low confidence.
- **Don't** use box shadows, gradients, glows or blur. The flame is three flat layers, and its intensity is its size.
- **Don't** introduce a fifth type size or a display face other than Space Grotesk.
- **Don't** use square or slightly rounded buttons, chips or tags. Anything pressable with a word on it is a pill.
- **Don't** fill more than one court line at 6px. The current step is the only filled line.
- **Don't** colour body text cobalt on light surfaces. Use cobalt-text for blue words, and cobalt only for fills.
- **Don't** replace the court-line nav with numbered dots or a card wizard with lifted panels.
- **Don't** place a small uppercase label above a heading as a kicker. Labels head tables, zones and stations. They do not introduce titles.
