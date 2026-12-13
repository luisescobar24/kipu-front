---
name: Kipu
description: Spanish-language workspace for researching public medical procurement in Peru.
colors:
  canvas: "#f4f7f7"
  paper: "#ffffff"
  ink: "#163137"
  muted: "#52666b"
  line: "#dce5e5"
  accent: "#176b63"
  accent-strong: "#10574f"
  selected: "#e6f2ef"
  warning: "#82581a"
  warning-bg: "#fff4df"
  danger: "#9f352b"
  focus: "#277d76"
  field-line: "#bacccc"
  control-line: "#b9cccc"
  primary-hover: "#0c4942"
  outline-hover: "#eef5f3"
  control-hover: "#eaf2f0"
  link-hover: "#073f37"
  match-ink: "#185b48"
  neutral-bg: "#edf1f2"
  neutral-ink: "#4c6167"
typography:
  headline:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "2rem"
    fontWeight: 650
    lineHeight: 1.22
    letterSpacing: "-0.025em"
  headline-compact:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.65rem"
    fontWeight: 650
    lineHeight: 1.22
    letterSpacing: "-0.025em"
  title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  item-title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 650
    lineHeight: 1.4
  body:
    # Native disclosure section titles use the documented section-title step.
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-compact:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 550
    lineHeight: 1.55
  input:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  metadata:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  section-title:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 650
    lineHeight: 1.4
  dashboard-number:
    fontFamily: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.85rem"
    fontWeight: 650
    lineHeight: 1.55
rounded:
  badge: "5px"
  field: "7px"
  control: "8px"
  radius: "14px"
  dialog: "16px"
spacing:
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "20": "20px"
  "24": "24px"
  "28": "28px"
  "32": "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent-strong}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-outline-hover:
    backgroundColor: "{colors.outline-hover}"
  button-subtle:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.field}"
    padding: "9px 11px"
  navigation:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "11px 14px"
  navigation-current:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.accent-strong}"
  badge-match:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.match-ink}"
    rounded: "{rounded.badge}"
    padding: "4px 8px"
  badge-review:
    backgroundColor: "{colors.warning-bg}"
    textColor: "{colors.warning}"
    rounded: "{rounded.badge}"
    padding: "4px 8px"
  badge-neutral:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.neutral-ink}"
    rounded: "{rounded.badge}"
    padding: "4px 8px"
  data-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "{spacing.24}"
  record-link:
    backgroundColor: "transparent"
    textColor: "{colors.accent-strong}"
    padding: "8px 0"
---

# Design System: Kipu

## Overview

**Creative North Star: "Kipu · Operate"**

Kipu is a working interface for reading procurement records in Spanish. Its established petroleum green identity, cool light canvas and white panels support repeated searching, comparison and source checking. Compact headings and visible labels keep the content ahead of decoration.

The implemented system uses one system sans family, tabular figures and restrained outlines. Desktop and mobile keep the same named destinations and controls; grids change to preserve useful reading width. This record describes the shipped implementation in `src/ui/theme.css`, with local detail conventions from `src/intelligence.css`, rather than proposing a new identity. `PRODUCT.md` supplies the Kipu name, Spanish interface and continuity of green; `docs/SUPERFICIES.md` records the confirmed Operate direction.

**Key Characteristics:**

- Petroleum green identifies actions, selected destinations and record links.
- White working surfaces sit on a cool neutral canvas with thin boundaries.
- A compact system sans hierarchy supports long record names and tabular data.
- Responsive layouts retain visible navigation labels and explicit state text.

## Colors

One petroleum green accent family is supported by cool neutrals and semantic amber/red states. The frontmatter owns the exact values; CSS custom properties of the same name remain the implementation source for the eleven root colors. Sidecar tonal ramps are synthesized swatch previews, not additional implementation tokens.

### Primary

- **Petroleum green** (`accent`): status dots, selected-tab underline, progress and the most recent chart bar.
- **Deep petroleum** (`accent-strong`): primary buttons, active navigation text, links and the brand mark.
- **Pale green selection** (`selected`): current navigation, medical-match badges and keyword tags.
- **Primary hover**, **outline hover**, **control hover** and **link hover** retain their observed component roles. They are interaction states, not additional brand accents.
- **Focus green** (`focus`): the shared keyboard focus outline.

### Neutral

- **Cool canvas** (`canvas`) fills the page; **white paper** (`paper`) fills the header, fields and panels.
- **Deep ink** (`ink`) carries headings and primary content; **muted slate** (`muted`) carries labels, explanatory text and dates.
- **Soft divider** (`line`) separates panels, rows and metric bands. **Field line** and **control line** retain the two slightly different implemented input/button strokes.
- **Neutral badge background** and **neutral badge ink** distinguish unclassified or unrecorded states from medical matches.

Semantic states use **amber text and wash** (`warning`, `warning-bg`) for review or activity warnings and **red** (`danger`) for field errors. Match badges use their dedicated **match ink**. These are functional state colors, not secondary brand palettes.

### Named Rules

**The Selection Rule.** Use the pale green fill with deep petroleum text to identify the current navigation destination; retain the visible destination label and `aria-current="page"`.

**The State Text Rule.** Keep a written state beside a colored badge or status dot; color alone does not explain a record's coverage or operational condition.

## Typography

**Interface Font:** Segoe UI Variable, then Segoe UI, system-ui and sans-serif. No separate display or mono face is implemented.

**Character:** A compact, familiar sans hierarchy gives procurement text and numbers room to wrap. Fixed rem sizes and modest weight changes establish hierarchy; there is no global geometric type ratio.

### Hierarchy

- **Headline** (`headline`): the page h1; changes to `headline-compact` at the phone breakpoint.
- **Title** (`title`): main panel h2. Local content headings also use an observed `1.4rem`, and phone panel titles may use `1.125rem`.
- **Item title** (`item-title`): card h3, with price-item headings locally set to `0.9375rem`.
- **Body** (`body`): the desktop base. Phones use `body-compact`; paragraphs have an implemented maximum of `75ch`.
- **Label** (`label`): filter labels. Buttons use the distinct `button` role; navigation uses the same size with weight 600 and inherited line height.
- **Metadata** and **caption**: dates, source notes, secondary entity text and compact annotations. Smaller text supports the primary record rather than replacing it.
- **Dashboard number** (`dashboard-number`): the commercial summary strip; decreases to `1.5rem` on phones. Search summary figures and queue counts also use `1.5rem` on desktop, with search figures at `1.3rem` on phones.

### Named Rules

**The Comparable Numbers Rule.** Use `font-variant-numeric: tabular-nums` for metrics, amounts and service facts so changing values retain stable alignment.

## Layout

The shared shell is centered with width `min(1440px, calc(100% - 64px))`. The white header has an 84px minimum-height row. The workspace starts 32px below it. Repeated internal spacing centers on the frontmatter's 8–32px steps, with component-specific insets retained where the code requires them.

The opportunities workspace uses a 252px filter column and a flexible result column separated by 28px. At 901px and above, the sidebar date fields stack in one column; their inner wrappers allow shrinking and the controls are capped at the available width. Dashboard panels use 24px gaps and padding. Commercial content starts with a two-to-one main/aside grid; services and historical-price sections use two columns. Three-column metric strips use divider lines rather than raised cards. Long descriptions wrap; result tables have deliberate column widths.

- **At 1180px and below:** shell gutters become 20px; the filter column becomes 230px with a 20px gap. Header labels compress selectively, result actions wrap, and commercial process signals can move below the record text.
- **At 900px and below:** shell gutters become 16px. Navigation becomes a separate three-column header row. Opportunities and commercial grids become one column; advanced filters collapse behind a labeled control. Commercial family coverage appears before the record list, initially in three columns. Service panels stack.
- **At 600px and below:** navigation icons sit above their visible labels. Page headings and dashboard refresh controls stack. Search-result rows become two-column record blocks with record and description spanning both columns; historical operational tables retain horizontal scrolling. Families, prices, suppliers and service facts become one column; queue counts remain two columns. Dashboard panel padding becomes 20px vertically and 16px horizontally.

The body has a 320px minimum width. The operations table has a 670px minimum width inside its scroll container; the detail intelligence table uses 490px. These table exceptions preserve column relationships instead of compressing cells beyond their content.

Supplier product evidence stays inside native disclosures under each company. Summaries have a 44px minimum target; evidence rows wrap within the dialog and retain the existing text/link hierarchy, with `.875rem` supporting text. Item disclosures can show the catalog code, unknown equipment compatibility and scoped technical excerpts. These are local detail conventions; they introduce no new global tokens or animated state.

## Elevation & Depth

The working surface is flat: panels, metric bands and tables are separated by background changes and thin divider lines, without resting card shadows. Elevation is reserved for overlays already implemented by the app.

### Shadow Vocabulary

- **Dialog** (`0 18px 90px #102f3440`): native modal sheet, with backdrop `#18333891`.
- **Toast** (`0 8px 28px #173d3726`): fixed feedback near the bottom center.

### Named Rules

**The Overlay Depth Rule.** Preserve flat data panels; use the implemented shadows for dialogs and toasts that sit above the workspace.

## Shapes

Working panels use the shared `radius`; controls use `control`, fields use `field`, and compact state badges use `badge`. The dialog uses its larger `dialog` radius. Boundaries are normally 1px. The brand mark keeps its existing asymmetric lower-left corner; that logo silhouette is not a general card shape. Status dots, the email icon and detail supplier-rank markers use circles for their specific roles.

## Components

### Buttons

Compact, labeled actions align their icon and text on one baseline.

- **Shape and size:** control radius, minimum height 44px, 9px icon gap and the frontmatter's button padding. Small variants use `0.8125rem` text and 13px horizontal padding.
- **Primary:** deep petroleum with white text. **Outline:** white with the control-line stroke and ink text. **Subtle:** transparent with muted text; it has no separate implemented hover fill.
- **Hover:** color changes run for 160ms and apply inside `(hover: hover) and (pointer: fine)`.
- **Press:** buttons and icon buttons scale to `.98` when active and not focus-visible; the button transform transition lasts 120ms with `cubic-bezier(.23, 1, .32, 1)`.
- **Focus and disabled:** shared 3px focus outline with 3px offset; disabled buttons use `.55` opacity and a waiting cursor. Icon actions have a 44px minimum target and an accessible name.

### Chips

State badges are labels, not filters or buttons. They use compact corners, `0.75rem` text, weight 550, line height 1.45 and the frontmatter's badge padding. Match, review and neutral color assignments are distinct. Keyword tags reuse the match colors with 6px by 10px padding and `0.8125rem` text. Static badges have no hover, focus or press state.

### Cards / Containers

White panels have a shared rounded outline and no resting shadow. Filters and chart/entity cards use 20px desktop padding; dashboard data panels use 24px. Title rows align headings with a small link or state label. Lists within panels use divider lines rather than a new nested card for every item. Phone padding follows Layout.

### Inputs / Fields

Filter fields use white backgrounds, ink text, the field-line stroke, field radius and a 44px minimum height. Search fields reserve 35px on the left for a 17px inline SVG icon. Placeholder text uses the existing muted `#64777b`. Keep a visible label, petroleum caret and shared keyboard focus outline. Validation text uses the danger color and a live alert in the filter form. The separate detail cost simulator currently uses 42px number inputs; this local convention is not the default filter field.

### Navigation

The header exposes Oportunidades, Análisis comercial and Estado del sistema with inline stroke SVGs. Default links are muted; current links use the Selection Rule; fine-pointer hover uses control-hover. The desktop row is centered, while tablet and phone layouts retain all three named destinations in a dedicated row. Dataset tabs are separate buttons with `aria-pressed`, a 3px selected underline and a 48px minimum height. The implemented routes are hash based; navigation must keep the current filters.

### Record links and evidence lists

Record-opening buttons appear as deep petroleum underlined text, weight 650, left aligned with an 8px vertical inset and a 44px minimum target. Long identifiers may wrap anywhere. Record lists keep entity text, observed dates and coverage signals next to the record; these signals can wrap below it at compact widths. Price references keep the offer/adjudication/contract label and currency/unit context beside their figures.

### Feedback and motion

Loading, empty, error and pending states use explicit text. Operational source failures show a readable explanation and recovery behavior rather than an internal error code alone. Missing reference prices remain explicitly unknown. The current spinner rotates linearly in 750ms; skeleton blocks are static. The native dialog constrains its height to the viewport and scrolls; toast messages appear near the bottom center. There is no implemented list entrance sequence. Reduced-motion preference disables animations and reduces transitions to `.01ms`.

## Do's and Don'ts

### Do:

- **Do** preserve the Kipu name, Spanish interface and petroleum green identity.
- **Do** use the existing shell, shared panel radius, thin boundaries and spacing steps for new workspace surfaces.
- **Do** keep visible labels, written coverage states, keyboard focus and source context beside records and numbers.
- **Do** use tabular figures for comparable amounts, counts and service facts.
- **Do** follow the observed breakpoint behavior and retain useful table scrolling where the implementation preserves column relationships.
- **Do** keep control motion brief and honor reduced-motion preference.

### Don't:

- **Don't** infer an interactive chip from the static status-badge styling.
- **Don't** apply the overlay shadows to ordinary data panels.
- **Don't** substitute green or amber alone for a written state.
- **Don't** promote local legacy detail styles or decorative uppercase captions into reusable global type roles.

Not canonized: `src/intelligence.css` still carries local warm ivory/ochre surfaces, hard-coded gray/olive text, `.85rem`/`.9rem` detail text and 42px simulator fields. Visible uppercase mini-captions also remain in the optional search breakdown. These are extraction exceptions, not new global palette/type rules; this documentation pass does not repair application code. Font rendering may vary with the installed system family, and screenshot evidence cannot establish every dialog or interaction state; exact state values above come from the source.
