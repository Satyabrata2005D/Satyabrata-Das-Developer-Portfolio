---
name: "SATYABRATA. — Editorial & Cinematic Developer Portfolio"
description: "Unifies burnt-orange & warm-ivory editorial composition with deep-black cinematic 3D depth, Bebas Neue display typography, and Manrope interface typography."
---

## Overview

**SATYABRATA.** is the personal portfolio design system for Satyabrata Das — an Electronics and Computer Science Engineering undergraduate building FinTech, HealthTech, and global data systems. The system fuses two complementary visual languages into one cohesive identity: high-contrast **Burnt Orange & Warm Ivory editorial** framing for the homepage hero and academic records, and **Deep Black & Dark Espresso cinematic depth** for technical capabilities, flagship project showcases, and interactive case studies.

## Colors

The palette anchors on `#F45126` (Burnt Orange) and `#FF713B` (Bright Orange) for brand identity, `#080808` (Deep Black), `#111111` (Dark Surface), and `#1A0D08` (Dark Espresso) for cinematic sections, and `#F4F0E8` (Warm Ivory) and `#FBFAF8` (Soft White) for editorial panels and document-heavy academic views. Secondary text uses `#A7A09B` (Muted Grey) on dark surfaces, while structural dividers use `#302823` (Dark Border) and `#FF9B72` (Orange Glow) for subtle illumination.

```yaml
colors:
  burnt-orange: "#F45126"
  on-burnt-orange: "#080808"
  bright-orange: "#FF713B"
  on-bright-orange: "#080808"
  deep-black: "#080808"
  charcoal-surface: "#111111"
  dark-espresso: "#1A0D08"
  warm-ivory: "#F4F0E8"
  soft-white: "#FBFAF8"
  muted-grey: "#A7A09B"
  orange-glow: "#FF9B72"
  dark-border: "#302823"
  success: "#2E7D32"
  on-success: "#FFFFFF"
  warning: "#B25E09"
  on-warning: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  light:
    primary: "#B32A00"
    on-primary: "#FFFFFF"
    primary-container: "#FFDBD2"
    on-primary-container: "#3C0800"
    surface: "#F4F0E8"
    on-surface: "#080808"
    surface-container: "#FBFAF8"
    surface-container-low: "#F4F0E8"
    surface-container-high: "#EAE3D7"
    on-surface-variant: "#56423D"
    outline: "#8F7068"
    outline-variant: "#D8CFC2"
  dark:
    primary: "#F45126"
    on-primary: "#080808"
    primary-container: "#3C0800"
    on-primary-container: "#FFDBD2"
    surface: "#080808"
    on-surface: "#FBFAF8"
    surface-container: "#111111"
    surface-container-low: "#1A0D08"
    surface-container-high: "#1E1714"
    on-surface-variant: "#A7A09B"
    outline: "#302823"
    outline-variant: "#302823"
```

## Typography

Two principal font families govern the entire portfolio: **Bebas Neue** for condensed uppercase editorial display headlines, project numbers, and section titles, and **Manrope** for all interface navigation, body copy, technical descriptions, academic tables, and buttons. Every display/headline level above `32px` includes a `-mobile` counterpart.

```yaml
typography:
  display-xl:
    fontFamily: "Bebas Neue"
    fontSize: 96px
    fontWeight: 400
    lineHeight: 88px
    letterSpacing: 1.5px
  display-xl-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0.8px
  display-lg:
    fontFamily: "Bebas Neue"
    fontSize: 64px
    fontWeight: 400
    lineHeight: 62px
    letterSpacing: 1.2px
  display-lg-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0.6px
  headline-lg:
    fontFamily: "Bebas Neue"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 46px
    letterSpacing: 1px
  headline-lg-mobile:
    fontFamily: "Bebas Neue"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0.5px
  headline-md:
    fontFamily: "Bebas Neue"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0.8px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.8px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 1.2px
```

## Layout & Spacing

Desktop layouts target a `1440px` reference viewport with a `1320px` maximum content container, 12-column grid, and `72px`–`90px` outer margins on wide viewports. Tablet targets `768px` and Mobile targets `390px` (collapsing multi-column grids to 1–2 columns with zero horizontal overflow). Spacing follows a strict `8px` base rhythm (`4px` micro-step).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
  page-margin-mobile: 20px
  page-margin-desktop: 60px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** (`#080808` → `#111111` → `#1A0D08` in dark sections; `#F4F0E8` → `#FBFAF8` in ivory sections) paired with crisp `1px` `#302823` borders in dark mode and subtle warm borders in light mode. Ambient orange illumination (`rgba(244, 81, 38, 0.14)`) is reserved strictly for hero focal depth and active interactive focus—never decorative neon blobs.

## Shapes

Corner radii follow a disciplined hierarchy: `8px` for small inputs, chips, and badges; `16px`–`22px` for cards and project containers; `24px`–`32px` for large editorial showcase panels; and `9999px` for navigation pills and primary pill CTAs.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 22px
  xl: 28px
  2xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and intentional: interactive hover/focus transitions land in `150ms` (`ease-out`), while modal/drawer and section reveals decelerate over `280ms` (`cubic-bezier(0.2, 0, 0, 1)`). Only `transform`, `opacity`, and color properties animate—never layout geometry.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, engineering-led, direct, and grounded in real academic and project facts.
- **Capitalisation:** Uppercase condensed display for section headings and hero statements; sentence case for descriptions and case-study narratives; uppercase tracked labels (`0.8px`–`1.2px`) for eyebrows and pills.
- **Accuracy & Restraint:** Never invent employment history, internships, awards, project metrics, or Semester 5 SGPA. Clearly label project visuals as conceptual interface visualizations and preserve prototype/development status disclosures.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
