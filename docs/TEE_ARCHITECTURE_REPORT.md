# Security Audit & Trusted Execution Environment (TEE) Architecture Report

**Project:** Satyabrata Das — Developer Portfolio  
**Audit Date:** 2026-12-29  
**Scope:** Local workspace (`Satyabrata Das Developer Portfolio`), React/Vite SPA, `POST /api/contact` backend (`server/contactHandler.ts`, `api/contact.ts`), `vercel.json`, dependencies, secrets, and TEE hardware feasibility.

---

## 1. Existing Architecture & Infrastructure Compatibility Findings

| Layer | Finding | TEE Support? |
|---|---|---|
| **Local dev host** | `Darwin arm64` — **Apple M4** (`MacBook Air`) | **No** — no Intel SGX/TDX, AMD SEV-SNP, or AWS Nitro Enclaves. Apple Secure Enclave is not a programmable Node.js/web workload TEE. |
| **Frontend** | React 18 + TypeScript 5.6 + Vite 5.4 + Tailwind CSS v3 + React Router v6 | **No** — client-side static SPA running inside visitor browsers. |
| **Backend / Production Host** | `api/contact.ts` on **Vercel Serverless Functions** (`vercel.json`) | **No** — Vercel does not expose hardware confidential VMs, enclave device nodes, or remote attestation APIs. |
| **Database / Auth / Sessions** | None (stateless portfolio + SMTP inquiry relay) | N/A |
| **Email Transport** | Nodemailer → `smtp.gmail.com:465` (TLS), `SMTP_PASS` in `.env.local` (`chmod 600`) | Standard TLS in transit; **cannot be hardware-attested on Vercel.** |
| **Git Repository State** | Parent folder `/Users/satyabratadas/` is initialized as a git repo (no repo-local `.git` inside this folder yet). `.env.local` is untracked and has zero commit history. | Recommend running `git init` inside the portfolio directory before publishing to GitHub. |

### Honest TEE Verdict
**Real hardware TEE execution is NOT supported on your current infrastructure (Apple M4 macOS or Vercel Serverless).** Per your instructions:
- **Zero fake TEE claims, fake quotes, or mock attestation passes were deployed.**
- Instead, we built a **real, fail-closed modular TEE & attestation adapter (`server/tee/`)** ready for a future Confidential VM / Nitro Enclave deployment, paired with hardened conventional application security deployed right now.

---

## 2. Initial Security Audit Findings

### Resolved in This Audit
1. **CRITICAL (Dev/Preview LAN Exposure — `GHSA-p4f5-76q4-ffq7`):** `vite.config.ts` previously bound both `server` and `preview` to `host: true`, exposing Vite `5.4.21` to the local Wi-Fi network. **Fixed:** bound both to `127.0.0.1`.
2. **Academic PDF cache/crawl hardening:** `vercel.json` sent `X-Robots-Tag: noindex, nofollow` but no `Cache-Control: private, no-store`, and `public/robots.txt` did not disallow `/api/`. **Fixed** in both files. *(Note below: files in `public/documents/academic/` remain directly URL-accessible—see Remaining Risks.)*
3. **Missing Dependabot automation:** Added `.github/dependabot.yml` for weekly dependency security PRs once initialized as a GitHub repo.
4. **Prior hardening verified intact:** `ErrorBoundary`, strict `Content-Security-Policy` (`script-src 'self'`), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `COOP`, magic-byte file verification, prototype-pollution guard, CSRF origin guard, two-tier bounded rate limiter (`25` attempts / `10` deliveries per `10 min`, `5,000` max keys), `5`-send SMTP concurrency cap, `120s` upload timeout, and all 22 `target="_blank"` links carrying `rel="noopener noreferrer"`. Zero `dangerouslySetInnerHTML`, `eval`, or hardcoded secrets found; `dist/` contains zero SMTP/credential strings.

### Open Findings (Documented — Not Force-Upgraded to Avoid Breaking Builds)
`npm audit` reported **10 advisories** (3 critical, 3 high, 4 moderate); **every fix requires a major version bump**:
- **Dev/Test-only (`9` of `10`):** `vite@5.4.21` (`vite@8` major), `esbuild`, `vitest@2.1.9` (`vitest@5` major, incl. `tinypool`, `vite-node`, `@vitest/mocker`), `jsdom@25` (`jsdom@31` major, incl. `parse5`). Mitigated locally by binding Vite strictly to `127.0.0.1` and never exposing Vitest UI.
- **Runtime dependency (`1` chain):** `react-router-dom@6.28.1` / `react-router` (`moderate` open-redirect/SSR deserialization + `high` ReDoS in `matchPath` trailing-slash handling; fix requires `react-router-dom@7.18.8` major). **Practical risk is low** for this static client-side router (zero SSR hydration, zero user-controlled `redirect()`), but plan a controlled migration to `react-router-dom@7` and `vite@8`.
- **Direct access to academic PDFs:** `public/documents/academic/*.pdf` are served publicly as static assets. `X-Robots-Tag` and the UI toggle deter casual viewing and indexing, **not** someone who already has the exact URL. True confidentiality requires removing them from `public/` and serving them behind authenticated signed URLs.
- **Exposed App Password:** The Google App Password pasted into chat earlier must be revoked and replaced via **Google Account → Security → App passwords**.

---

## 3. TEE Technology Evaluation & Feasibility Matrix

| Technology | Memory Protection | Attestation Mechanism | Hosting Availability | Est. Monthly Cost (Always-On) | Verdict for This Portfolio |
|---|---|---|---|---|---|
| **AWS Nitro Enclaves** | Isolated VM slice without shell/network/persistent storage; vsock only | Nitro Security Module `COSE_Sign1` signed by AWS Nitro Root CA + KMS attestation conditions | EC2 (`c6i`/`m6i`+ Nitro instances) | **~\$60–\$140+/mo** | Best fit for isolated **SMTP key vault / signing enclave** if migrating later |
| **AMD SEV-SNP** (GCP / Azure) | Hardware-encrypted VM memory, hypervisor isolation | AMD KDS VCEK-signed SNP attestation report | GCP Confidential VM (`n2d`/`c3d`), Azure `DCasv5` | **~\$45–\$130+/mo** | Simplest lift-and-shift for containerized Node.js `/api/contact` backend |
| **Intel TDX** (GCP / Azure / AWS) | Hardware-isolated Trust Domain memory | Intel DCAP Quote verified via Intel PCS/QVL | Newer cloud tiers (`c3` / `DCesv5`) | **~\$80–\$180+/mo** | Strong VM-level isolation, higher cost & narrower regional availability |
| **Intel SGX** | Process-level encrypted EPC enclave | Intel DCAP Quote | Azure `DCsv3` (specialized SDK/Gramine) | **~\$75–\$160+/mo** | High engineering complexity; poor fit for Node.js/Nodemailer workload |
| **Vercel Serverless (Current)** | Standard microVM isolation, no confidential compute | None | Vercel Hobby / Pro | **\$0/mo (Hobby)** | **Keep for now** — free automatic DDoS mitigation & zero cost |

> **Cost approval gate:** Moving `/api/contact` to a Confidential VM adds **~\$45–\$140+/month** plus ops overhead (image builds, patching, KMS fees, VPC/TLS termination). For a student developer portfolio with no database, auth, or payments, **this is not justified today**—no migration was performed without your explicit approval.

---

## 4. Target Architecture & Data-Flow Diagrams

### Current Production Architecture (Standard Non-TEE)
```mermaid
flowchart LR
  V["Visitor Browser (Strict CSP + ErrorBoundary)"] -->|HTTPS TLS 1.3| CDN["Vercel Edge CDN & Automatic DDoS/WAF"]
  CDN -->|"Static /assets/* (immutable cache)"| SPA["React 18 SPA"]
  CDN -->|"POST /api/contact (no-store)"| FN["Vercel Serverless Function (api/contact.ts)"]
  FN -->|"Validation + Magic Bytes + Rate Limit + CSRF"| ENV["Server Env Secrets (SMTP_PASS)"]
  FN -->|"TLS 465 SMTP"| GMAIL["Gmail SMTP (satyabrataprojectsworkspaces@gmail.com)"]
```

### Future Optional Confidential-Compute Architecture (Requires Paid Cloud Approval)
```mermaid
flowchart LR
  V["Visitor Browser"] -->|HTTPS| CDN["Vercel Edge CDN (SPA + DDoS/WAF)"]
  CDN -->|"POST /api/contact (TLS proxy)"| CVM["Confidential VM / Enclave (AMD SEV-SNP or AWS Nitro)"]
  CVM -->|"1. Hardware Attestation Report + Nonce"| VER["Verifier / Cloud KMS (AMD KDS / Nitro Root CA)"]
  VER -->|"2. Checks Measurement, SVN, debug=false, Signature"| KMS["KMS / Secret Manager"]
  KMS -->|"3. Releases SMTP Key iff Verified"| CVM
  CVM -->|"4. Sends Inquiry (TLS 465)"| GMAIL["Gmail SMTP"]
```

### Trust Boundaries & Key Management
- **Untrusted:** Visitor browser, uploaded files, HTTP headers, cross-origin requests.
- **Edge-protected:** Static SPA bundle (`dist/`), TLS termination, volumetric DDoS absorption.
- **Server-trusted (non-TEE today):** `api/contact.ts` + `SMTP_PASS` environment variable.
- **Future Attestation-Gated (`server/tee/keyProvisioner.ts`):** `createAttestedKeyProvisioner()` refuses to release KMS credentials unless `verifyAttestationReport()` verifies platform allowlist, `debugEnabled === false`, constant-time nonce match, freshness TTL, rollback `svn >= minSvn`, constant-time approved measurement match, **and** a real vendor cryptographic `signatureVerifier`.

---

## 5. Threat Model Summary (OWASP Top 10 / ASVS & TEE Risks)

| Threat | Surface | Mitigation | Status |
|---|---|---|---|
| **XSS / Script Injection** | React DOM, HTML emails | Zero DOM sinks, `escapeHtml()` in emails, strict CSP (`script-src 'self'`) | Verified |
| **CSRF** | `POST /api/contact` | Same-origin `Origin` vs `Host` check (`403`) | Verified |
| **SQL Injection** | Database | No database present in portfolio | N/A |
| **SSRF** | Backend outbound calls | Zero user-controlled URLs; outbound target hardcoded to `SMTP_HOST` | Verified |
| **Malicious File Uploads** | Attachment dropzone | Extension+MIME allowlist, magic-byte inspection (`MZ`/`ELF`/`Mach-O`/`<?php`/`#!/`/`<script`/`<svg` blocked), `3 MB` cap, filename sanitization | Verified *(see AV caveat)* |
| **DoS / OOM / API Abuse** | High traffic, spoofed IPs | Immutable CDN assets, Vercel automatic DDoS, `25`/`10` per-10m bounded limiter (`5,000` max keys), `5`-send SMTP concurrency cap | Verified *(in-memory per instance)* |
| **Header Injection** | Email headers | CR/LF rejection, control-char stripping, `From` locked to `SMTP_USER` | Verified |
| **Prototype Pollution** | JSON parser | `hasDangerousObjectKeys()` + max depth `6` | Verified |
| **Secret Exposure** | Repo / client bundle | `.gitignore`, `.env.local` (`chmod 600`), zero secrets in `dist/`, Dependabot | Verified *(rotate pasted password!)* |
| **Dependency Supply Chain** | npm tree | `npm audit` completed; `.github/dependabot.yml` added | Open major bumps noted above |
| **TEE Replay / Rollback / Debug** | Future enclave | Constant-time nonce, TTL check, `minSvn`, `debugEnabled === false`, fail-closed verifier | Implemented in `server/tee/` *(unit-tested; no hardware yet)* |
| **TEE Side-Channels** | Hardware cache/timing | Constant-time string comparisons used in policy checks; CPU microarchitectural mitigations require vendor microcode/BIOS updates on cloud host | Host-dependent / Not deployed |

---

## 6. Implementation Status Matrix

### A. Implemented and Verified
- Strict CSP (`script-src 'self'`), HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `COOP`, immutable `/assets/` cache, `no-store` on `/api/` & `/documents/academic/`.
- `ErrorBoundary` crash recovery in `src/components/ErrorBoundary.tsx`.
- Vite dev/preview locked to `127.0.0.1` (mitigating LAN RCE exposure).
- Full `POST /api/contact` security stack (validation, CR/LF stripping, HTML escaping, magic-byte checks, CSRF origin check, prototype-pollution shield, bounded two-tier rate limiter, concurrency cap, sanitized logs).
- `public/robots.txt` blocking `/documents/academic/` and `/api/`.
- `.github/dependabot.yml` configured.
- `server/tee/` fail-closed attestation policy & pluggable key provisioner (`tests/tee-security.test.ts` passing).

### B. Implemented but Not Yet Tested on Real Cloud Hardware
- `server/tee/attestationPolicy.ts` vendor `signatureVerifier` callback contract (tested via injected mock verifier only—never claimed as hardware attestation).
- Vercel production headers/functions config in `vercel.json` (ready for deploy; not yet linked via `vercel link`).

### C. Designed but Not Deployed
- Optional migration of `POST /api/contact` to AMD SEV-SNP / AWS Nitro Enclaves with KMS attestation policy and Upstash Redis distributed rate limiting (pending explicit cost approval).
- Real-time malware scanning API (ClamAV / VirusTotal) for genuine PDF/Office macros.

### D. Not Supported by Current Infrastructure
- Hardware memory encryption, enclave isolation, remote vendor attestation quotes, and attestation-bound KMS key release on Apple M4 macOS or Vercel Serverless.

---

## 7. Files Created / Modified in This Phase
- **Created:** `server/tee/types.ts`, `server/tee/attestationPolicy.ts`, `server/tee/keyProvisioner.ts`, `tests/tee-security.test.ts`, `.github/dependabot.yml`, `docs/TEE_ARCHITECTURE_REPORT.md`
- **Modified:** `server/contactHandler.ts` (delegates env parsing cleanly to `server/tee/keyProvisioner.ts`), `vite.config.ts` (`host: '127.0.0.1'`), `vercel.json` (`no-store` headers on `/api/` and `/documents/academic/`), `public/robots.txt` (`Disallow: /api/`).
