# SATYABRATA. — Developer Portfolio

Production React, TypeScript, Vite, and Tailwind CSS implementation of Satyabrata Das's Google Stitch AI portfolio design, stored inside `Satyabrata Das Developer Portfolio`.

## Project Structure

```text
Satyabrata Das Developer Portfolio/
├── design-reference/
│   ├── stitch-export.zip          # Original untouched Stitch export archive
│   └── stitch-export/             # Extracted design system, HTML, screenshots & images
├── public/
│   ├── images/
│   │   ├── profile/               # Drop-in slot for real suit-and-tie portrait
│   │   └── projects/              # Optimized WebP project dashboards & globe
│   ├── documents/
│   │   ├── resume/                # Local drop-in slot for Satyabrata Das Resume.pdf
│   │   ├── academic/              # Local drop-in slot for academic PDFs
│   │   └── certificates/          # Local drop-in slot for certificate PDFs
│   └── icons/favicon.svg
├── src/
│   ├── app/                       # Router + Home, 3 Case Studies, Experiments, 404
│   ├── components/                # Navbar, Mobile Drawer, PortraitFrame, DocumentModal, Footer
│   ├── sections/                  # All 11 homepage sections in exact Stitch sequence
│   ├── data/                      # Structured profile, skills, projects, education, documents
│   ├── hooks/                     # Scroll-spy active section & document modal state
│   ├── lib/                       # Contact validation/mailto helper & class utils
│   ├── styles/                    # Tailwind CSS entry & design tokens
│   └── types/                     # Shared TypeScript interfaces
├── tests/                         # Vitest unit/integration tests
├── docs/IMPLEMENTATION.md         # Detailed architecture, token & verification notes
├── .env.example
├── tailwind.config.ts
└── vite.config.ts
```

## Setup & Commands

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server (http://localhost:5173)
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint check
npm test             # Run Vitest suite
npm run build        # Production build to dist/
npm run preview      # Preview production build (http://localhost:4173)
```

## Real Portrait & Local PDFs

1. **Profile portrait:** Place your real suit-and-tie photograph at:
   `public/images/profile/satyabrata-portrait.jpg`
   (or override `VITE_PROFILE_IMAGE_SRC` in `.env`).
   The unrelated placeholder human portrait in `design-reference/stitch-export/satyabrata._portfolio_desktop/images/image_1.png` is intentionally **not** used.
2. **Resume & Certificates:** Pre-wired to the original Google Drive URLs found inside the Stitch export (`preview`, `view`, and `download`). You can also place local copies inside `public/documents/resume/` and `public/documents/certificates/`.
3. **Academic Marksheet PDFs:** Place `SEMESTER RESULT (1 TO 5).pdf`, `CLASS 10 RESULT OF SATYABRATA DAS (WBBSE).pdf`, and `CLASS 12 RESULT OF SATYABRATA DAS (WBCHSE).pdf` inside `public/documents/academic/`.

## Environment Configuration

Copy `.env.example` to `.env`:

- `VITE_CONTACT_ENDPOINT` — optional form POST endpoint (e.g., Formspree). When unset, the contact form validates inputs and provides a pre-filled `mailto:` draft addressed to `satyabrata2005n@gmail.com`.
- `VITE_PROFILE_IMAGE_SRC` — optional override for the profile portrait path.

## Deployment

Build produces static assets in `dist/` with client-side routing (`/` plus `/projects/svasthnexis`, `/projects/sure-savings`, `/projects/orbinetra`, and `/experiments`). Configure your host (Vercel, Netlify, Cloudflare Pages) with an SPA fallback rewrite to `index.html`.

---

## Live Portfolio Deployment

Explore the live deployed portfolio website — including the 3D orbital tech radar, flagship project case studies, interactive academic records, certificates, resume vault, and working contact form:

**Live Deployment Link:** [https://satyabrata-das-developer-portfolio.vercel.app/](https://satyabrata-das-developer-portfolio.vercel.app/)

[![Visit Live Portfolio](https://img.shields.io/badge/Live_Portfolio-Visit_Site-F45126?style=for-the-badge&logo=vercel&logoColor=white)](https://satyabrata-das-developer-portfolio.vercel.app/)
