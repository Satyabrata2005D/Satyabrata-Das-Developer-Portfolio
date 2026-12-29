export type ProjectSlug = 'svasthnexis' | 'sure-savings' | 'orbinetra';

export interface FlagshipProject {
  number: '01' | '02' | '03';
  slug: ProjectSlug;
  route: `/projects/${ProjectSlug}`;
  name: string;
  titleDisplay: string;
  subtitle: string;
  eyebrow: string;
  mobileEyebrow: string;
  tagline: string;
  shortDescription: string;
  mobileDescription: string;
  caseStudyIntro: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  caseStudyCaption: string;
  githubUrl: string;
  stars: number;
  lastUpdated: string;
  theme: 'ivory' | 'charcoal' | 'espresso';
  techStack: string[];
  highlights: string[];
}

export interface GitHubExperimentRepo {
  name: string;
  language: string;
  url: string;
  homepage: string | null;
  stars: number;
  forks: number;
  createdAt: string;
  pushedAt: string;
  description: string | null;
  readmeSummary: string | null;
  category: 'AI & Web' | 'Coursework & Practice' | 'ML & Systems';
  status: 'Active / Submission' | 'Live Demo' | 'Practice / Archive';
}

export interface SkillCategory {
  number: string;
  label: string;
  title: string;
  iconKey: 'code' | 'web' | 'database' | 'terminal';
  items: { name: string; iconKey: string }[];
}

export interface SubjectMarkRow {
  code: string;
  name: string;
  detail: string;
  score: string;
  grade: string;
}

export interface SemesterRecord {
  id: string;
  label: string;
  mobileLabel: string;
  sgpa?: string;
  status: 'verified' | 'pending';
  highlight?: boolean;
  subtitle: string;
  credits?: string;
  creditPoints?: string;
  publishedDate?: string;
  documentId?: string;
  subjects?: SubjectMarkRow[];
}

export interface BoardRecord {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  documentId: string;
  subjects?: SubjectMarkRow[];
}

export interface CertificateRecord {
  id: string;
  badge?: string;
  issuer: string;
  title: string;
  mobileTitle: string;
  duration: string;
  metaDetail?: string;
  highlighted?: boolean;
  iconKey: 'award' | 'verified' | 'trophy';
  driveUrl: string;
  previewUrl: string;
  localPath: string;
  thumbnailPath: string;
  filename: string;
  summary: string;
  verifiedPdfUrl?: string;
}

export interface DocumentPreviewPayload {
  title: string;
  subtitle: string;
  filename: string;
  description: string;
  privacyNote?: string;
  isSensitiveAcademic?: boolean;
  externalUrl?: string;
  embedUrl?: string;
  downloadUrl?: string;
  downloadFilename?: string;
  localPath?: string;
  thumbnailPath?: string;
  subjectRows?: SubjectMarkRow[];
  subjectColumns?: [string, string, string, string, string];
  subjectFootnote?: string;
}
