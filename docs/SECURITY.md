# Security & Traffic Resilience Architecture

This document explains the protections implemented inside **Satyabrata Das Developer Portfolio**, plus what must be enabled at the hosting/edge layer. No website is "100% unhackable"—security is layered defense-in-depth.

## 1. Implemented in This Repository

### Traffic & Crash Resilience
- **Static Edge CDN Caching (`vercel.json`):** Hashed bundles under `/assets/(.*)` carry `Cache-Control: public, max-age=31536000, immutable`, so viral traffic spikes are absorbed by the CDN instead of hitting Node.js compute.
- **React Crash Boundary (`src/components/ErrorBoundary.tsx`):** Wraps the router so an unexpected rendering error displays a clean recovery screen rather than white-screening the site.
- **SMTP Concurrency Cap (`server/contactHandler.ts`):** Limits simultaneous outgoing Gmail SMTP TLS sessions to `5` (returning HTTP `503` with `Retry-After: 10` under overload rather than exhausting memory or sockets).
- **Memory-Bounded Rate Limiting:** Per-IP sliding windows (`25` total attempts / `10 min` burst shield + `10` accepted email deliveries / `10 min`, plus `60s` SHA-256 duplicate-submission dedup) capped at `5,000` tracked entries to prevent spoofed-IP OOM attacks.
- **Payload & Timeout Caps:** `4.4 MB` JSON limit (safely under Vercel's `4.5 MB` serverless body limit), `3 MB` decoded attachment limit, `120s` SMTP/fetch timeouts, and Vercel `maxDuration: 60`.

### Browser & Injection Protections
- **Strict Security Headers (`vercel.json` + Vite preview middleware):**
  - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`
  - `Strict-Transport-Security` (2 years + preload on production HTTPS)
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY` (anti-clickjacking)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` disabling camera, microphone, geolocation, payment, USB
  - `Cross-Origin-Opener-Policy: same-origin` & `X-Permitted-Cross-Domain-Policies: none`
  - `X-Robots-Tag: noindex, nofollow` on `/documents/academic/(.*)`
- **XSS & Safe Links Audit:** Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `javascript:` URLs in `src/`. All 22 `target="_blank"` links include `rel="noopener noreferrer"`. User text in outgoing HTML emails is fully HTML-escaped.
- **CSRF Origin Guard:** `POST /api/contact` rejects cross-origin browser submissions whose `Origin` host does not match `Host` (`403 Forbidden`).
- **Prototype-Pollution & Deep-Nesting Defense:** Rejects `__proto__`, `constructor`, `prototype` keys and JSON nesting deeper than 6 levels.
- **CRLF Header-Injection Defense:** Rejects CR/LF in `name`, `email`, and `subject`, strips control characters, and sends `From` strictly as the authenticated `SMTP_USER` (visitor email is only used in `Reply-To`).
- **Zero Client Secrets:** `SMTP_PASS` lives exclusively in git-ignored `.env.local` (local, `chmod 600`) and hosting Environment Variables (production)—never prefixed with `VITE_`.

### Attachment Malware & Spoofing Defenses
- **Extension + MIME Allowlist:** Permits only `PDF`, `DOC`, `DOCX`, `TXT`, `CSV`, `XLS/XLSX`, `PPT/PPTX`, `JPG/JPEG`, `PNG`, `WEBP`, `GIF`, and `ZIP`. Blocks `.exe`, `.dll`, `.bat`, `.sh`, `.js`, `.html`, `.php`, `.svg`, etc.
- **Binary Magic-Byte Verification (`verifyFileMagicBytes`):** Reads actual decoded file headers—blocking disguised Windows (`MZ`), Linux (`ELF`), macOS (`Mach-O`) binaries, scripts (`#!/`, `<?php`), and active markup (`<script`, `<html`, `<svg`) even if renamed to `resume.pdf` or `photo.png`.
- **Filename Sanitization:** Strips path traversal (`../`, `/`, `\`), control characters, and caps length at `120` chars.
- **Honest Antivirus Caveat:** Magic-byte verification blocks spoofed binaries and scripts, **not** zero-day macro exploits or phishing links embedded inside genuinely formatted PDF/Office documents. Rely on Gmail's built-in attachment scanner before opening files, and consider adding a cloud AV scanner (e.g., VirusTotal API or ClamAV service) if handling high-risk public uploads.

## 2. Hosting & Edge DDoS Protection (Vercel)

Code alone cannot stop volumetric L3/L4/L7 DDoS floods. When deploying to Vercel:
1. **Automatic DDoS Mitigation:** Enabled automatically on **every Vercel plan, including Hobby**, at no extra cost (traffic blocked by DDoS/WAF is not billed).
2. **Environment Variables:** Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (use a newly rotated Google App Password), and `CONTACT_RECEIVER` in **Vercel Project Settings → Environment Variables**.
3. **Recommended Staged Vercel Firewall Rules (run after `npm i -g vercel` and `vercel link`):**
   ```bash
   # Stage Bot Protection in log mode first, inspect traffic, then switch to challenge
   vercel firewall managed-rulesets update bot-protection --action log --yes

   # Stage generous per-IP rate limit on /api/contact (start in log mode, then enforce)
   vercel firewall rules add "Rate limit contact API" \
     --condition '{"type":"path","op":"pre","value":"/api/contact"}' \
     --condition '{"type":"method","op":"eq","value":"POST"}' \
     --action rate_limit \
     --rate-limit-window 60 \
     --rate-limit-requests 15 \
     --rate-limit-keys ip \
     --rate-limit-action log \
     --yes

   # Stage exploit-probe blocker (.env, .git, wp-admin)
   vercel firewall rules add "Block exploit probes" \
     --condition '{"type":"path","op":"inc","value":["/wp-admin","/.env","/.git/config","/phpmyadmin"]}' \
     --action log --yes

   vercel firewall diff
   # Review in Vercel Dashboard → Firewall → Traffic, then publish:
   vercel firewall publish
   ```
4. **Emergency Response:** Enable **Attack Mode** in the Vercel Firewall dashboard during an active flood (`vercel firewall attack-mode enable --duration 1h`).
5. **Distributed Rate Limiting:** Because `createContactGuard()` is in-memory per runtime instance, serverless cold starts reset counters. Combine with Vercel WAF rules above (or Upstash Redis) for cross-instance enforcement.

## 3. Protecting Your Other Project Repositories

This workspace only hosts the portfolio website itself. To harden **SvasthNexis**, **Sure Savings**, and **Orbinetra** end-to-end inside their own repositories:
- Enable **GitHub Secret Scanning + Push Protection** and **Dependabot alerts / security updates** in each repo's **Settings → Code security**.
- Add branch protection on `main` requiring CI checks (`typecheck`, `lint`, `test`, `build`).
- Apply the same baseline inside each app: strict input validation (Zod/Joi), parameterized DB queries / RLS, CSRF + CSP + security headers, rate limiting, and zero secrets committed to Git.
- Rotate the Google App Password previously pasted into chat via **Google Account → Security → App passwords**.
