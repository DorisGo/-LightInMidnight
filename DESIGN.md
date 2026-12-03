---
name: Light In Midnight
description: Mobile recording and review with aligned date lists.
colors:
  bg: "#f4f6f3"
  paper: "#f8faf7"
  ink: "#203c40"
  accent: "#355b58"
  surface: "#e5ece5"
  muted: "#5d716b"
  line: "#d5dfd6"
  on-accent: "#fff"
  sky: "#203637"
  sky-deep: "#17292b"
  star: "#e4eee5"
  star-accent: "#bed9ca"
  night-field: "#0e1825"
  night-horizon: "#152732"
  night-edge: "#1b3038"
  night-bloom: "#23394888"
  night-label: "#b1c3c6"
  night-arc: "#98b8bb"
  night-foreground: "#e5eee9"
  night-dust: "#d9e7ed"
  night-today: "#decda3"
  night-session: "#f1e4c3"
  night-ongoing: "#c3d8d5"
  night-star: "#f4f1e6"
  night-glow: "#cfebf0"
typography:
  art-serif:
    fontFamily: "Cormorant Garamond, Noto Serif SC, Georgia, serif"
    fontStyle: "italic"
  headline:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 500
    letterSpacing: "-0.02em"
  title:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
  body:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  field:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
  label:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  date:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
  navigation:
    fontFamily: "DM Sans, Noto Sans SC, system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 400
  dial-numeral:
    fontFamily: "Cinzel, Times New Roman, serif"
    fontSize: "7.4px"
    fontWeight: 400
  dial-quarter:
    fontFamily: "Cinzel, Times New Roman, serif"
    fontSize: "8.6px"
    fontWeight: 600
  dial-time:
    fontFamily: "Cormorant Garamond, Noto Serif SC, Georgia, serif"
    fontSize: "8.4cqw"
    fontWeight: 400
  sky-year:
    fontFamily: "Cormorant Garamond, Noto Serif SC, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
rounded:
  compact: "4px"
  control: "5px"
  panel: "8px"
  dialog: "12px"
  sky-panel: "10px"
  sheet: "14px"
spacing:
  step-4: "4px"
  step-5: "5px"
  step-8: "8px"
  step-10: "10px"
  step-12: "12px"
  step-14: "14px"
  step-16: "16px"
  step-18: "18px"
  step-22: "22px"
  step-24: "24px"
  step-28: "28px"
components:
  roman-dial:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.accent}"
    width: "280px"
  night-sky:
    backgroundColor: "{colors.night-field}"
    textColor: "{colors.night-foreground}"
    rounded: "{rounded.sky-panel}"
    padding: "22px 14px 20px"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    padding: "11px 15px"
  button-export:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-secondary:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "11px 12px"
    typography: "{typography.field}"
  chip-status:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 13px"
  chip-status-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
  cover-reading:
    textColor: "{colors.ink}"
    padding: "5px"
    shadow: "3px 12px 20px ink at 18%"
  navigation:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.muted}"
    typography: "{typography.navigation}"
  record-row:
    textColor: "{colors.ink}"
    padding: "12px 0"
---
# Design System: Light In Midnight

## Overview

**Creative North Star: 日期列表**

The user-selected direction is 日期列表: pale green stone surfaces, deep teal text, aligned dates, and normal app controls. Content uses real covers and recording information; interface copy stays direct.

The working layout is a narrow mobile app with scrollable content and anchored bottom navigation. Ongoing records sit on a softly tinted home panel; record history uses ruled rows within review. Home does not duplicate recent history. The clock and annual star map remain functional views within the same theme roles.

**Key Characteristics:**
- Aligned date columns and real cover images.
- Pale green stone background with deep teal text and controls.
- Compact rectangular controls and restrained tonal separation.
- Shared semantic colors across palette and night preferences.

## Colors

The default palette combines pale green stone surfaces with deep teal text and a muted green accent. Frontmatter colors record the default paper/candle theme; `src/index.css` owns the complete paper/night × candle/indigo/amber matrix.

### Primary
- **Deep teal ink** (`ink`): primary text, line icons, annual export buttons, and selected annual tabs.
- **Muted teal accent** (`accent`): add/save actions, selected status chips, active navigation, and keyboard focus.
- **On-accent** (`on-accent`): text on filled accent controls; it changes with night palettes.

### Neutral
- **Green stone** (`bg`): application canvas and field fill.
- **Light paper** (`paper`): recording dialogs, sheets, and annual export controls.
- **Green panel** (`surface`): cover fallback surfaces. Home ongoing records float directly on the canvas, with no enclosing panel.
- **Muted green text** (`muted`): dates, subtitles, hints, and inactive navigation.
- **Tinted separator** (`line`): row dividers, navigation border, and field outlines.

### Annual sky
- **Night field / horizon / edge / bloom:** the annual sky owns a deep blue field with a restrained upper glow. This component-local night palette is an explicit user preference, independent of the ordinary app canvas.
- **Night foreground / label / arc:** year, metadata and duration lines use separate legible roles. Real data stars, sessions and the today marker have distinct bright accents; faint decorative background dots are hidden from assistive technology and do not contribute to counts.
- **Atlas alternative:** paper atlas mode maps the field and marks to surface, ink and accent, and removes data glow. The previous `sky` and `star` theme roles remain available to legacy/lab views.

**The Semantic Theme Rule.** Use the existing color roles so palette, night, and annual sky preferences continue to work.

Indigo and amber are user-selectable palette alternatives, not additional simultaneous accents. Night mode remaps every canvas/text/control role and enables dark native controls. `primary` and `primary-light` are compatibility aliases for ink and muted.

## Typography

**Display Font / Body Font:** DM Sans, Noto Sans SC, system-ui, sans-serif.

Both `sans` and the retained `serif` alias resolve to this same family. Ordinary interface hierarchy uses size, medium weight, and modest negative tracking. The restored Roman dial uses Cinzel numerals; its central time, the italic home date and annual sky year use the intentional Cormorant Garamond / Noto Serif SC art-serif.

### Hierarchy
- **Headline:** page headings use the headline token; the home date is a separate local treatment (20px, weight 500, line-height 1.4, tracking −0.025em).
- **Title:** section and ongoing-record titles use the title token. Preview titles use a larger local treatment (21px, weight 500, line-height 1.5).
- **Body:** list titles and controls use the body scale; list titles carry medium weight. Recording fields use the field token.
- **Label:** subtitles and helper information use label/date sizes and muted color. Navigation uses the smallest documented role.
- **Numbers:** date columns use tabular numerals; the body globally uses lining numerals.

**The Shared Sans Rule.** Both interface font aliases resolve to the same sans family. Cinzel belongs to the explicitly requested Roman dial and the year within the annual sky; it does not replace interface headings.

## Layout

The app shell is centered and capped at 430px. Its content flexes within the available height; each page scrolls above bottom navigation. The primary horizontal gutter is 22px, with 24px used by timeline groups and settings sections. Header top padding is 26px. The appearance section starts with 24px of top separation. These are existing component dimensions, not a universal grid.

Review rows use a fixed date column (30px), a horizontal gap (14px), cover, and flexible title/metadata. Ongoing home covers are 104px wide, reduced to 92px on narrow phones. The home Roman clock is centered below the date, up to 280px wide, with directly operable record points and a separate expansion control. Below 350px the home gutter becomes 18px and the clock is capped at 260px while staying within available width. The expanded dial uses the available dialog width (up to 560px with 12px side padding), followed by an accessible recent-seven-day record list.

Bottom navigation allocates each destination a minimum 64px width and 48px height. It includes bottom safe-area padding. New-record actions and ordinary form controls use approximately 44–46px minimum heights; compact status controls retain their observed smaller heights.

Annual covers use a configurable equal-column grid, defaulting to three columns with 24px row and 18px column gaps. Book/film artwork uses a 204:282 portrait ratio; music is square. Cover-size and full-year overview controls may change density without changing cover geometry. The overview is a full-height dialog; the export preview can extend to 560px wide.

## Elevation & Depth

Main content is flat: tinted panels, thin separators, and selected-state borders convey grouping. Dialogs use dimmed backdrops. The quick-add sheet retains an upward ambient shadow; segmented controls use a small selected-state shadow.

### Shadow Vocabulary
- **Quick-add sheet:** `0 -12px 40px color-mix(in srgb, var(--ink) 14%, transparent)`.
- **Selected settings segment:** `0 1px 3px color-mix(in srgb, var(--ink) 10%, transparent)`.
- **Selected timeline segment:** the same small shadow with ink at 8%.

**The Flat Content Rule.** Separate recording content with tint and thin rules; reserve elevation for transient controls and sheets.

The preview enters with a short upward movement (12px over 0.2s); quick-add uses the same panel entrance over 0.22s. Reduced-motion preference removes animation and transitions globally.

## Shapes

Ordinary controls, input fields, segments share modest corners (`control`). Smaller options use `compact`; entry containers use `panel`; previews, clock, and poster dialogs use `dialog`. The quick-add sheet has `sheet` corners only on its upper edge. Clock and palette swatches remain circular. Annual covers keep their natural rectangular or square silhouette.

Borders are generally 1px and theme-derived. Focus uses a 2px accent outline with 4px offset globally; recording fields use 2px offset. Icons are thin outlined SVGs, generally 16–24px; bottom navigation uses a 1.4px stroke.

## Components

### Buttons

Primary add/save controls use accent and on-accent, compact corners, and normal-weight text. Annual export is a distinct ink-on-background filled variant; its secondary action is ink-outlined. Hover-capable pointers apply the shared brightness filter (0.94). Disabled controls reduce opacity and remove the active cursor. Keyboard focus keeps the accent outline.

### Chips

Status chips use a thin separator-colored outline and compact rectangular corners. Pressed states fill with accent and on-accent. Quick-add metadata chips use a faint ink tint; their option tray uses a slightly stronger tint, with paper fill for the active option.

### Cards / Containers

Ongoing records use a surface-colored panel with 15px internal padding, a 16px content gap, and compact corners. Record history in review uses open rows with bottom rules rather than independent cards. Dialogs use paper fill with bounded height and internal scrolling.

### Inputs / Fields

Recording fields use background fill, a thin line outline, compact corners, and field-size text. The quick-add search field has 12px padding and a 46px minimum height. Multi-line notes preserve readable line spacing; native date controls inherit the chosen mode. Focus changes to a visible accent outline.

### Navigation

Bottom navigation has a thin upper separator and canvas fill. Muted labels and line icons become accent-colored for the active route. Timeline and settings segmented controls put the selected segment on a canvas-colored surface with a small shadow. Annual category tabs use a bottom ink rule for selection.

### Date rows and cover grid

Review aligns dates in a fixed-width column before cover and title. Dates are compact and muted; title remains the primary row text. Annual grids show aligned, unrotated cover images with a lowercase month and title below. Excluded export works lower opacity and gain a dashed cover outline. The clock and star map remain navigable visualizations rather than decorative backgrounds for the list. The Roman dial retains 24 hours, concentric daily record rings, a single time hand and digital minutes. The annual sky places real single-day records by date angle across a broad radial field; lasting records retain duration arcs. Month abbreviations sit at the perimeter, while year and count sit in its header. Bright record points and faint decorative dust are visually distinct; only records open details. Neither visualization uses continuous decorative animation.

## Do's and Don'ts

### Do:
- **Do** use the semantic color roles for new controls.
- **Do** keep dates aligned and numerals tabular in date columns.
- **Do** show complete rectangular or square covers according to media format.
- **Do** keep keyboard focus visible and respect reduced motion.
- **Do** use direct labels for recording, review, and settings.

### Don't:
- **Don't** reintroduce scattered or rotated covers into working lists.
- **Don't** add quotes, lyrical headings, emotional prompts, or personified empty states.
- **Don't** add shelf boards, film perforations, or record decorations to cover grids.
- **Don't** replace user palette, night, or annual star-map preferences with fixed default colors.

Home ongoing records use two staggered columns of 104px covers (92px on narrow phones), slight alternating rotation and a soft offset cover shadow. Titles and visible log/finish controls stay upright. Missing covers use the existing category symbol. This user-confirmed floating treatment is limited to current reading; review retains aligned date lists.

## Restored original clock and sky

User confirmed the original Renaissance clock, Cormorant Garamond italic date and softly glowing circular annual sky in the supplied screenshots. Home now uses the original rosette, inner Roman chapter ring, outer day rings, sun/moon ornaments and central time at up to 330px. The annual sky restores a centered serif year, factual record count, radial placement and subtle twinkling halos; reduced motion disables twinkling. Candle, Indigo and Amber original themes are available alongside Teal, Blue gray and Warm brown under distinct persisted palette IDs. Cormorant Garamond and Noto Serif SC are intentional art typography; ordinary controls remain sans serif. No lyrical captions or quotes return. This section supersedes earlier compact-clock and blue-field-only descriptions.

Home starts directly with the date and Renaissance dial, with no brand/add header. The central clock time remains the add-record button and regains keyboard focus after the sheet closes. Current-reading heading uses art-serif italic at 22px; the in-progress count uses the same family at 16px.

首页钟盘右下角不显示放大入口；保留中央时间新增与记录星点详情。
