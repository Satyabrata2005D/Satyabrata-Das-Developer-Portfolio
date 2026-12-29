# Implementation & Design-to-Code Reference

## Source of Truth Hierarchy

All visual, typographic, structural, and copy decisions derive strictly from:

1. `design-reference/stitch-export/satyabrata._portfolio_desktop/screen.png`
2. `design-reference/stitch-export/satyabrata._portfolio_mobile/screen.png`
3. `design-reference/stitch-export/case_study_svasthnexis/screen.png`
4. `design-reference/stitch-export/case_study_sure_savings/screen.png`
5. `design-reference/stitch-export/case_study_orbinetra/screen.png`
6. Corresponding Stitch HTML files (`code.html`)
7. `design-reference/stitch-export/satyabrata._design_system.md`

## Design Tokens (`tailwind.config.ts`)

| Token | Hex | Role |
|---|---|---|
| `burnt-orange` | `#F45126` | Primary brand hero, CTAs, highlights |
| `bright-orange` | `#FF713B` | Hover accent |
| `deep-black` | `#080808` | Primary dark canvas & footer |
| `charcoal-surface` | `#111111` | Dark card container |
| `dark-espresso` | `#1A0D08` | Skills, Experiments, Education, Resume, Orbinetra |
| `warm-ivory` | `#F4F0E8` | Hero right panel, SvasthNexis, Academic Performance |
| `soft-white` | `#FBFAF8` | Light cards, hero headline |
| `muted-grey` | `#A7A09B` | Secondary dark-surface copy |
| `orange-glow` | `#FF9B72` | Focus ring & subtle accent |
| `dark-border` | `#302823` | Structural 1px dark borders |
| `light-primary` | `#B32A00` | Accessible orange accent on ivory |

Fonts are bundled locally via `@fontsource/bebas-neue` (`400`) and `@fontsource/manrope` (`400`, `600`, `700`).

## Flagship Project Order (Locked)

1. `01` — **SVASTHNEXIS** (`/projects/svasthnexis`) — Warm ivory HealthTech identity
2. `02` — **SURE SAVINGS** (`/projects/sure-savings`) — Charcoal FinTech identity
3. `03` — **ORBINETRA** (`/projects/orbinetra`) — Dark espresso 3D globe identity

## Additional Real GitHub Repositories (`/experiments`)

Verified from `https://api.github.com/users/Satyabrata2005D/repos` (excluding the 3 flagship repos):

- `ENTIVYRE` (`Python`)
- `PostGen-AI` (`TypeScript`)
- `AI_RECIPE_GENERATOR` (`HTML`)
- `ALL-HTML-PROJECT` (`HTML`)
- `PYTHON` (`Python` — "THERE IS ALL PYTHON PROGRAMMING CODE")

## Asset Status Notes

- **Profile portrait:** Real suit-and-tie photograph placed at `public/images/profile/satyabrata-portrait.webp` (+ `.jpg` fallback).
- **College logos:** Official Narula Institute of Technology marks placed at `public/images/college/nit-logo-mark.png` and `public/images/college/nit-logo-full.png`.
- **Project dashboards & globe:** `image_2.png`, `image_3.png`, and `image_4.png` converted to WebP inside `public/images/projects/`. Original PNGs remain untouched in `design-reference/stitch-export/`.
- **Resume & Certificates:** All 4 original PDFs saved inside `public/documents/resume/` and `public/documents/certificates/` with crisp WebP first-page thumbnails in `public/images/documents/`, plus original Google Drive backup links.
- **Academic PDFs:** `semester-result-1-to-5.pdf` (pages 1–4 verified; Sem 5 pending), `class-10-wbbse.pdf`, and `class-12-wbchse.pdf` saved inside `public/documents/academic/`, excluded from search engines via `public/robots.txt` and `X-Robots-Tag: noindex, nofollow`, and gated behind an explicit reveal toggle inside `DocumentModal`.
- **Verified discrepancy noted:** Supplied CGPA is `7.8/10` (through Sem 5), while `Satyabrata Das Resume.pdf` displays `7.83/10`. Both are accurately documented without inventing Semester 5 grades.
