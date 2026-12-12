---
name: Mietproof
description: A bench instrument that answers German rental law in English and shows every step of its work.
colors:
  void: "#09090b"
  surface: "#18181b"
  hairline: "#27272a"
  hairline-strong: "#3f3f46"
  ink: "#f4f4f5"
  ink-body: "#d4d4d8"
  ink-muted: "#a1a1aa"
  ink-faint: "#71717a"
  ink-dim: "#52525b"
  verification: "#34d399"
  verification-deep: "#059669"
  caution: "#fbbf24"
  failure: "#fb7185"
  meter-bm25: "#d95926"
  meter-dense: "#3987e5"
  meter-fused: "#199e70"
  data-neutral: "#a1a1aa"
typography:
  display:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.08em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.5
  stat:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  xl2: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  rail: "56px"
  rail-sidebar: "256px"
  rail-diagnose: "540px"
  content: "768px"
components:
  button-send:
    backgroundColor: "{colors.verification-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    size: "32px"
  button-send-hover:
    backgroundColor: "#10b981"
  button-secondary:
    backgroundColor: "rgba(24,24,27,0.6)"
    textColor: "#e4e4e7"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  button-ghost:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    padding: "6px"
  card:
    backgroundColor: "rgba(24,24,27,0.5)"
    rounded: "{rounded.xl}"
  stat-tile:
    backgroundColor: "rgba(24,24,27,0.5)"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "10px 12px"
  composer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl2}"
    padding: "8px 12px"
  pill:
    backgroundColor: "rgba(39,39,42,0.7)"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.md}"
    padding: "1px 6px"
  tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "6px"
---

# Design System: Mietproof

## Overview

**Creative North Star: "The Bench Instrument"**

The interface is a bench instrument on which a legal answer is machined in the open.
It is dense and live: steps tick in one by one, bars grow with real scores, and every readout shows the actual value the backend produced, never a mock.
The dark zinc workbench stays quiet so the measurements can be loud.
Nothing on screen is decorative data.

Density is earned, not spread evenly.
The chat column stays airy and readable at 14px prose.
The Diagnose rail packs the measurements tight: 10-11px mono, compact tiles, hairline tables.
The one accent, Verification Green, is rare by design, so "green on screen" always means "something passed".
The brand voice is plain short sentences, and the interface copy follows it: labels name the step, hints explain the mechanism in one line.

**Key Characteristics:**

- Dark zinc workbench: `#09090b` ground, `#18181b` surfaces, 1px `#27272a` hairlines, flat at rest.
- One accent, Verification Green, reserved for verified, live, passing, and the send action.
- A three-light status system: green pass, amber warn, rose fail. No fourth severity.
- Every measurement wears JetBrains Mono with tabular numerals.
- Motion is functional and replayable, with a global reduced-motion kill switch.

## Colors

The palette is a near-monochrome zinc ramp carrying all structure, plus one accent and two status lights, plus a validated categorical palette that only marks data identity.

### Primary
- **Verification Green** (#34d399, deep #059669): the accent for verified answers, live indicators, passing checks, the scope-gate answer zone, and the send button.
  It appears at 10-25% opacity tints for backgrounds (`emerald-500/10`, `/15`, `/25`) and full strength only for small icons and text.
  If green is visible, something passed or is running.

### Secondary
- **Caution Amber** (#fbbf24): warnings and partial truths - out-of-scope declines, verifier feedback, failed checks that get retried, gap notes.
- **Failure Rose** (#fb7185): hard failures - refusals, request errors, failed quote checks.
  Both wear the same tint grammar as the accent: 5-10% background, 25-40% border, full-strength icon and text.

### Tertiary
- **Meter Orange** (#d95926): the BM25 keyword-search arm in every chart and hit row.
- **Meter Blue** (#3987e5): the dense semantic-search arm.
- **Meter Green** (#199e70): the fused ranking arm.
- These three are a validated categorical set (CVD-safe, 3:1 contrast on the dark surfaces) in fixed order, never cycled.
  A fourth series takes #c98500, then #d55181, #008300, #9085e9; anything past the palette folds to **Data Neutral** (#a1a1aa).

### Neutral
- **Void** (#09090b): the app ground; also the stroke color that separates chart marks from the background.
- **Surface** (#18181b): cards, composer, active tabs; usually at 50-70% opacity over the void.
- **Hairline** (#27272a): every resting border; **Hairline Strong** (#3f3f46) for hover and emphasized borders.
- **Ink** (#f4f4f5): primary text and strong values; **Ink Body** (#d4d4d8): answers and prose.
- **Ink Muted** (#a1a1aa): secondary text, the neutral chart mark, and every informative string under 14px - hints, labels, timings, disclaimers.
- **Ink Faint** (#71717a): 14px-and-larger secondary text and non-text marks only. It fails WCAG AA below 14px and never carries information there.
- **Ink Dim** (#52525b): the quietest text - footnotes, disabled states, axis labels.

### Named Rules
**The Green Means Verified Rule.** Emerald marks verified, live, passing, and the single primary action.
It is never decoration, never a heading color, never a large fill.

**The Three-Light Rule.** State is exactly green (pass), amber (warn), rose (fail).
No blues or purples for state; blue belongs to the dense-search meter only.

**The Data Colors Never Dress Text Rule.** The meter palette marks identity on bars, dots, and swatches only.
Text never wears a meter color.

## Typography

**Display Font:** Inter (fallback ui-sans-serif, system-ui)
**Body Font:** Inter (fallback ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono (fallback ui-monospace)

**Character:** One workmanlike sans carries all prose, and a mono does all the measuring.
The mono is the second voice of the interface: whenever the system reports a fact, it switches to JetBrains Mono, which reads as instrument output rather than copy.

### Hierarchy
- **Display** (600, 20px, 1.4): the empty-state headline only. One per screen.
- **Title** (600, 14px, 1.35): rail and panel titles, session titles, step labels.
- **Body** (400, 14px, 1.625): answers and chat, in a max-768px column; the answer prose itself caps at 68ch with `text-wrap: pretty`.
- **Small body** (400, 12px, 1.4): hints, explanations, intro copy, and the per-answer disclaimer.
- **Label** (600, 11px, +0.08em tracking, uppercase): section headers and the "Sources" heading.
- **Data** (400-500, 11px mono, tabular numerals): every number, score, §, duration, token count, and request id. 11px is the floor for functional text anywhere in the system; the instrument density lives in spacing, not in shrinking type.
- **Stat value** (500, 16px mono, tabular numerals): the headline number in a stat tile - the one data size allowed to lead.

### Named Rules
**The Mono Measures Rule.** If it is a number, a score, a §, a duration, or an identifier, it is JetBrains Mono with tabular numerals.
Prose never wears mono; mono never carries more than a line of prose.

## Layout

A three-region workbench in one full-height flex row.
The session sidebar is 256px and hides below 768px.
The chat region flexes; its content column is capped at 768px and centered.
The Diagnose rail is a 540px peer column from 1280px up; below that it becomes a right drawer (max 600px) over a dimmed scrim, and "wide" mode swaps it to a full-width workbench capped at 1024px.
Header rails are 56px tall with a 1px bottom hairline.

The rhythm is compact and instrument-like: 12px card padding, 8px grid gaps, 12px message-block padding, 4-8px between related items.
Section headers pair an uppercase 11px label with a one-line 12px hint.
Answer-area micro-labels (the status badge, the "Sources" heading, the `[n]` chips) sit at the 11px floor - functional text never goes below it; only the law's own wording keeps a smaller allowance, and it does not get one here.
Everything scrolls inside its own region; the page itself never scrolls.

## Elevation & Depth

The system is flat.
1px hairline borders carry all structure; surface opacity steps (50-70% `#18181b` over the void) do the rest.
Shadows appear only when a layer truly detaches from the bench: the mobile drawer and the floating tooltip.
The single sanctioned glow is the idle emerald pulse behind the empty-state mark; it says "the machine is on" and appears nowhere else.

### Shadow Vocabulary
- **Drawer lift** (`shadow-2xl`): the Diagnose drawer and any layer over the scrim.
- **Idle glow** (`shadow-lg shadow-emerald-950/50` plus a blurred `emerald-500/10` halo): the empty-state mark only.

### Named Rules
**The Flat-Until-Floating Rule.** Resting surfaces have no shadow.
A shadow is permission to float; if a layer cannot be dismissed or dragged, it does not get one.

## Shapes

The radius ladder is 6px (icon buttons, pills), 8px (secondary buttons, tabs, hit bars' track ends), 12px (cards, tiles, callouts, citation cards), 16px (composer, user bubble), and fully round for bars, status dots, avatars, and the shimmer track.
Borders are always 1px.
The user bubble is 16px rounded with a 6px top-right notch, the one asymmetric silhouette in the system.
Empty states use dashed hairline borders.
Chart marks are crisp: 3px timeline bars, 1.5px progress tracks, 2-4.5px scatter dots stroked with the void color so they read on any surface.

## Components

### Buttons
- **Shape:** 8-12px radius; the send button is a 32px square with 12px radius.
- **Primary (send):** Verification Green fill (#059669), white icon, brightens to #10b981 on hover; 30% opacity when disabled.
- **Secondary ("New chat", "Diagnose"):** 60% surface fill, hairline-strong border, 14px medium text; border brightens on hover.
- **Ghost (icon actions):** no fill, muted icon, surface tint on hover; destructive hover turns the icon rose.

### Tabs
- **Style:** compact text tabs in a scrollable rail under a hairline; active tab gets a surface fill and ink text; pending steps sit at ink-dim until they run.
- **State:** each tab carries a status icon (the three-light system) and, in wide mode, its mono duration.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** 50% surface over the void.
- **Shadow Strategy:** none; see The Flat-Until-Floating Rule.
- **Border:** 1px hairline, brightening to hairline-strong on interactive hover.
- **Internal Padding:** 12px (10px for stat tiles).

### Inputs / Fields
- **Style:** the composer is a 16px-rounded surface field with the send button docked inside at the bottom right; the textarea is transparent and grows to 160px.
- **Focus:** the field border shifts to 50% Verification Green; the textarea itself never shows a ring.
- **Disabled:** 30% opacity on the send action while a request runs.

### Callouts
- **Style:** 12px radius, tinted border and 5-10% tinted background, leading status icon.
- **Tones:** info (zinc), pass (green), warn (amber), fail (rose) - the three-light system plus neutral.

### Pills
- **Style:** 6px radius, 70% surface fill, hairline border, 10px mono text, 1px vertical padding.
- **Use:** chunk references, German legal terms, query tokens, verifier check labels.
  Failed checks turn rose; struck-through query tokens show words the statute does not contain.

### Citation Card (signature)
- **Shape:** 12px radius, hairline border, 10px padding, two-column grid on wider screens.
- **Content:** a mono `[n]` chip on 80% hairline-strong, the § reference in mono, the German original in italics inside „" quotes, and the English gloss beneath in ink-faint.
- **Behavior:** the whole card links to the official source; the external-link icon brightens on hover.

### Thinking Feed (signature)
- **Shape:** a vertical timeline with a 1px spine; each node is a 14px status icon on the void, a medium 12px title, and a mono 10px duration.
- **Behavior:** steps replay at reading speed with staggered pop-ins (60-140ms); bars grow left-to-right over 0.7s; the active title shimmers; a skip control hands the reader the answer immediately.
- **Voice:** every body line is the real query, hit list, or check result - never a spinner-only step.

### Scope Gate (signature)
- **Shape:** a 6px track with the answer zone tinted green past the floor tick; the measured confidence rides as a 12px dot.
- **Behavior:** the fill grows on entry; the mono formula above it shows the exact arithmetic that produced the number.

## Do's and Don'ts

### Do:
- **Do** put every measurement in JetBrains Mono with `tabular-nums`.
- **Do** keep status to the three lights: green pass, amber warn, rose fail.
- **Do** use tint grammar for state backgrounds: 5-10% fill, 25-40% border, full-strength icon.
- **Do** replay real values in every visualization; each readout traces to the backend.
- **Do** keep the categorical meter palette in fixed order and fold overflow to Data Neutral.
- **Do** respect the reduced-motion kill switch for every new animation.

### Don't:
- **Don't** add gradient text, glassy blur cards, or decorative gradients. Two sanctioned exceptions, both "the machine is on" signals: the grayscale shimmer on the thinking feed's active title, and the empty-state mark's emerald tile gradient with its blurred halo.
- **Don't** put a shadow on a resting card; shadows are for floating layers only.
- **Don't** invent state colors outside green/amber/rose, or data colors outside the validated meter set.
- **Don't** cycle or reorder the meter palette for variety.
- **Don't** use emoji, mascots, or chatty illustrations; personality comes from precision.
- **Don't** animate without a purpose: motion replays the pipeline or marks a state change, nothing else.
