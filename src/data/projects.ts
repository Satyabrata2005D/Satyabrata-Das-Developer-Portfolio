import type { FlagshipProject, GitHubExperimentRepo } from '../types/portfolio';

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    number: '01',
    slug: 'svasthnexis',
    route: '/projects/svasthnexis',
    name: 'SVASTHNEXIS',
    titleDisplay: 'SVASTHNEXIS.',
    subtitle: 'Unified Healthcare Management Ecosystem',
    eyebrow:
      'HealthTech | Full-Stack Development | Enterprise System Architecture',
    mobileEyebrow: '01 • HealthTech Prototype',
    tagline:
      '"Connecting Healthcare Workflows Through Intelligent Architecture."',
    shortDescription:
      'A modular development prototype connecting six healthcare workspaces with role-based architecture, appointment and scheduling workflows, consent management, clinical encounter demonstrations, and audit concepts.',
    mobileDescription:
      'Connecting Healthcare Workflows Through Intelligent Architecture.',
    caseStudyIntro:
      'A modular healthcare ecosystem prototype that connects patients, doctors, hospitals, operations, customer care and platform administration through connected digital workflows.',
    image: '/images/projects/svasthnexis-dashboard.webp',
    imageAlt: 'SvasthNexis conceptual healthcare workspace visualization',
    imageCaption:
      'Development Prototype Visualization — Not a production healthcare system; modular 6-workspace demo.',
    caseStudyCaption:
      'Development Prototype Visualization — Intended for workflow demonstration, not a production healthcare system.',
    githubUrl: 'https://github.com/Satyabrata2005D/SVASTHNEXIS',
    stars: 1,
    lastUpdated: 'Nov 2026',
    theme: 'ivory',
    techStack: [
      'TypeScript',
      'React',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Redis',
      'MinIO',
      'Vite',
      'Tailwind CSS',
      'TanStack Query',
      'Vitest',
      'Zod',
    ],
    highlights: [
      'Patient & Doctor Workspaces',
      'Hospital Authority & Staff Ops',
      'Customer Care & Platform Admin',
      'Consent & Audit Architecture',
    ],
  },
  {
    number: '02',
    slug: 'sure-savings',
    route: '/projects/sure-savings',
    name: 'SURE SAVINGS',
    titleDisplay: 'SURE SAVINGS.',
    subtitle: 'Smart Income Buffer',
    eyebrow: 'FinTech | Financial Planning | Ledger Engineering',
    mobileEyebrow: '02 • FinTech | Ledger Engineering',
    tagline: '"Intelligent Financial Planning for Irregular Income."',
    shortDescription:
      'Built around double-entry ledger architecture, six-balance separation, financial volatility analysis, savings goals, emergency reserves, financial forecasting, and read-only AI financial explanation.',
    mobileDescription: 'Intelligent Financial Planning for Irregular Income.',
    caseStudyIntro:
      'An intelligent financial planning platform designed to help individuals with irregular income understand financial volatility, manage savings goals and build financial resilience.',
    image: '/images/projects/sure-savings-dashboard.webp',
    imageAlt: 'Sure Savings conceptual financial dashboard visualization',
    imageCaption:
      'Conceptual Interface Visualization — Active tracking/sandbox implementation, not regulated custody.',
    caseStudyCaption:
      'Conceptual Interface Visualization — Active tracking/sandbox implementation; no real customer money or regulated custody.',
    githubUrl: 'https://github.com/Satyabrata2005D/SURE-SAVINGS',
    stars: 0,
    lastUpdated: 'Dec 2026',
    theme: 'charcoal',
    techStack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'PostgreSQL (52 Tables + RLS)',
      'BigInt Integer-Paise',
      'Google Gemini',
      'Setu AA Sandbox',
    ],
    highlights: [
      'Six-balance separation',
      'Volatility & forecasting',
      'Savings & reserves',
      'Read-only AI explanation',
    ],
  },
  {
    number: '03',
    slug: 'orbinetra',
    route: '/projects/orbinetra',
    name: 'ORBINETRA',
    titleDisplay: 'ORBINETRA.',
    subtitle: 'The World. Unfiltered.',
    eyebrow: 'Global News Intelligence | 3D Web Development | MERN Stack',
    mobileEyebrow: '03 • Global News Intelligence',
    tagline: '"Explore the World Through Live News and Global Intelligence."',
    shortDescription:
      'An interactive 3D Earth platform for country exploration, live-news ingestion, historical event archives, country-based filtering, publisher attribution, and real-time updates.',
    mobileDescription:
      'Explore the World Through Live News and Global Intelligence.',
    caseStudyIntro:
      'A global live-news and historical-events discovery platform built around an interactive 3D Earth and country-based information exploration.',
    image: '/images/projects/orbinetra-globe.webp',
    imageAlt: 'Orbinetra 3D glowing Earth conceptual visualization',
    imageCaption:
      'Conceptual 3D Globe Visualization — Country-based news & archive discovery.',
    caseStudyCaption:
      'Conceptual 3D Globe Interface Visualization — Three.js spatial discovery with 2D fallback.',
    githubUrl: 'https://github.com/Satyabrata2005D/ORBINETRA-THE-WORLD.-UNFILTERED',
    stars: 0,
    lastUpdated: 'Dec 2026',
    theme: 'espresso',
    techStack: [
      'React 18',
      'Vite 6',
      'Three.js',
      'Framer Motion',
      'Node.js',
      'Express.js',
      'SSE',
      'MongoDB',
      'Zod',
      'Helmet',
    ],
    highlights: [
      'Interactive 3D Earth',
      'Country-based filtering',
      'Live-news ingestion (SSE)',
      'Publisher attribution',
    ],
  },
];

export const SVASTHNEXIS_WORKSPACES = [
  {
    title: '01. Patient Workspace',
    description:
      'Provider discovery, demo slot reservation, appointment requests, consent grants, and personal timeline.',
  },
  {
    title: '02. Doctor Workspace',
    description:
      'Appointment review, clinical encounter signing, and linked record amendment demonstrations.',
  },
  {
    title: '03. Hospital Authority',
    description:
      'OPD flow overview, care teams, facility resources, and sandbox payment summaries.',
  },
  {
    title: '04. Staff Operations',
    description:
      'Employee verification work queues, service operations, and audit activity monitoring.',
  },
  {
    title: '05. Customer Care',
    description:
      'Support ticket workflows with explicit RBAC denial demonstration for clinical chart access.',
  },
  {
    title: '06. Platform Administration',
    description:
      'Lifecycle governance, role-based access control, and tamper-evident audit stream.',
  },
] as const;

export const SURE_SAVINGS_LEDGER_FLOW = [
  {
    step: '01 INFLOW',
    description:
      'Irregular & recurring income logged with exact BigInt integer-paise arithmetic and banker’s rounding.',
  },
  {
    step: '02 VOLATILITY',
    description:
      'Rolling period-windowed cash-flow analysis computing volatility-adjusted safe baseline (I_safe) & 40%–75% saving rate.',
  },
  {
    step: '03 BUFFER',
    description:
      'Double-entry ledger (SUM(DEBIT) === SUM(CREDIT)) separating Planned, Self-Reported, Pending, Verified, Emergency & Locked balances.',
  },
  {
    step: '04 FORECAST',
    description:
      'Multi-goal portfolio allocation, SHA-256 v2 audit logs, Force RLS, and read-only Google Gemini AI explanations.',
  },
] as const;

export const SURE_SAVINGS_SIX_BALANCES = [
  'Planned Allocation',
  'Self-Reported Savings',
  'Pending Deposit',
  'Verified Deposited Balance',
  'Available Emergency Balance',
  'Locked Commitment Balance',
] as const;

export const ORBINETRA_MODULES = [
  {
    title: '3D GLOBE INTERFACE',
    description:
      'Lazy-loaded Three.js WebGL rotating Earth with clickable global news hub beacons, Fresnel glow, reduced-motion support, and 2D orbital fallback.',
  },
  {
    title: 'NEWS INGESTION',
    description:
      '21 active RSS/Atom global feeds out of the box (BBC, NPR, The Hindu, DW, Al Jazeera, NHK, etc.) plus Server-Sent Events (/api/news/stream) and multi-provider adapters.',
  },
  {
    title: 'HISTORICAL ARCHIVES',
    description:
      'ISO 3166-1 country selector distinguishing News About Country vs. Domestic Publishers, plus dual publishedAt vs. eventOccurredAt UTC archives across 10 years.',
  },
] as const;

/**
 * Verified remaining original non-fork public repositories from
 * https://api.github.com/users/Satyabrata2005D/repos (no invented repos or stats).
 */
export const ADDITIONAL_GITHUB_REPOS: GitHubExperimentRepo[] = [
  {
    name: 'ENTIVYRE',
    language: 'Python',
    url: 'https://github.com/Satyabrata2005D/ENTIVYRE',
    homepage: null,
    stars: 1,
    forks: 0,
    createdAt: '2026-09-27',
    pushedAt: '2026-10-18',
    description:
      'Amazon ML Challenge 2026 submission system — air-gapped Business Entity Resolution pipeline resolving records across 3 noisy sources with streaming low-memory ingestion and Macro F0.5 optimization.',
    readmeSummary:
      'Modular Python package (`entivyre/`) enforcing strict dataset immutability, zero external network calls, and `matching_results.tsv` / `candidate_pairs.tsv` contracts.',
    category: 'ML & Systems',
    status: 'Active / Submission',
  },
  {
    name: 'PostGen-AI',
    language: 'TypeScript',
    url: 'https://github.com/Satyabrata2005D/PostGen-AI',
    homepage: 'https://post-gen-ai-rho.vercel.app',
    stars: 0,
    forks: 0,
    createdAt: '2026-08-08',
    pushedAt: '2026-08-08',
    description:
      'Next.js TypeScript web application deployed on Vercel. Repository README contains the default create-next-app documentation.',
    readmeSummary: null,
    category: 'AI & Web',
    status: 'Live Demo',
  },
  {
    name: 'AI_RECIPE_GENERATOR',
    language: 'HTML',
    url: 'https://github.com/Satyabrata2005D/AI_RECIPE_GENERATOR',
    homepage: 'https://ai-recipe-generator-one-theta.vercel.app',
    stars: 0,
    forks: 0,
    createdAt: '2026-07-17',
    pushedAt: '2026-08-26',
    description:
      'HTML web experiment deployed on Vercel. Repository README contains only the title heading.',
    readmeSummary: null,
    category: 'AI & Web',
    status: 'Live Demo',
  },
  {
    name: 'ALL-HTML-PROJECT',
    language: 'HTML',
    url: 'https://github.com/Satyabrata2005D/ALL-HTML-PROJECT',
    homepage: null,
    stars: 0,
    forks: 0,
    createdAt: '2025-09-20',
    pushedAt: '2026-08-24',
    description: 'Collection of HTML-based web practice projects.',
    readmeSummary: 'README note: "THIS WEBSITE IS BUILD BASED ON HTML ONLY".',
    category: 'Coursework & Practice',
    status: 'Practice / Archive',
  },
  {
    name: 'PYTHON',
    language: 'Python',
    url: 'https://github.com/Satyabrata2005D/PYTHON',
    homepage: null,
    stars: 0,
    forks: 0,
    createdAt: '2026-06-05',
    pushedAt: '2026-06-05',
    description: 'THERE IS ALL PYTHON PROGRAMMING CODE',
    readmeSummary: null,
    category: 'Coursework & Practice',
    status: 'Practice / Archive',
  },
];
