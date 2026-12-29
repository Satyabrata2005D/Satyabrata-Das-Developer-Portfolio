import type {
  CertificateRecord,
  DocumentPreviewPayload,
} from '../types/portfolio';
import {
  CLASS_10_SUBJECTS,
  CLASS_12_SUBJECTS,
  SEMESTER_RECORDS,
} from './education';

const driveView = (id: string) =>
  `https://drive.google.com/file/d/${id}/view?usp=sharing`;

export const RESUME_DOCUMENT = {
  id: 'resume',
  title: 'Satyabrata Das Resume',
  filename: 'Satyabrata Das Resume.pdf',
  summary:
    'B.Tech ECS (2024–2028) • Narula Institute of Technology • CGPA 7.83/10 on resume • Sure Savings, SvasthNexis, Orbinetra • NPTEL IoT Top 5%.',
  driveUrl: driveView('1BWsWytA425Le2qv5yx558716o0vrlV4L'),
  localPath: '/documents/resume/Satyabrata-Das-Resume.pdf',
  thumbnailPath: '/images/documents/resume-preview.webp',
} as const;

export const CERTIFICATES: CertificateRecord[] = [
  {
    id: 'nptel-iot',
    badge: '91% | Elite | Top 5%',
    issuer: 'NPTEL — IIT Kharagpur',
    title: 'Introduction to Internet of Things',
    mobileTitle: 'NPTEL — IIT Kharagpur (IoT)',
    duration: 'July–October 2026 • 12 Weeks • 4 Credits',
    metaDetail: 'Assignments: 25/25 • Exam: 66/75 • 82,864 Candidates',
    highlighted: true,
    iconKey: 'award',
    driveUrl: driveView('15yU4YD_m0RCp1g5fQh4ROB7pqY2-FMvS'),
    previewUrl: '/documents/certificates/nptel-iot-certificate.pdf',
    localPath: '/documents/certificates/nptel-iot-certificate.pdf',
    thumbnailPath: '/images/documents/nptel-iot-preview.webp',
    filename: 'SATYABRATA IOT CERTIFICATE NPTEL.pdf',
    summary:
      'Score: 91% (Online Assignments 25/25 + Proctored Exam 66/75) • Elite • Top 5% • 82,864 registered candidates • July–October 2026 (12-week course, 4 recommended credits).',
  },
  {
    id: 'gfg-dsa',
    issuer: 'GeeksforGeeks',
    title: 'Placement Tayyari: DSA & Soft Skills',
    mobileTitle: 'GeeksforGeeks — Placement Tayyari',
    duration: '1 October 2025 – 22 February 2026',
    metaDetail: 'Signed by Mr. Sandeep Jain, Founder & CEO',
    iconKey: 'verified',
    driveUrl: driveView('1X8-ah0KkmIKsp5b8Hw4eK4Nwx_iLVA2V'),
    previewUrl: '/documents/certificates/gfg-dsa-certificate.pdf',
    localPath: '/documents/certificates/gfg-dsa-certificate.pdf',
    thumbnailPath: '/images/documents/gfg-dsa-preview.webp',
    filename: 'GFG DSA CERTIFICATE.pdf',
    summary:
      'Training program completion: Placement Tayyari — DSA & Soft Skills for Students conducted by GeeksforGeeks (1 Oct 2025 – 22 Feb 2026).',
    verifiedPdfUrl:
      'https://media.geeksforgeeks.org/certificates/1776773802/0e8c62eec3b2fee9314fad5bf987e580.pdf',
  },
  {
    id: 'technovit-26',
    issuer: "Technovit'26 — VIT Chennai",
    title: 'Innovation Unbound',
    mobileTitle: "Technovit'26 — Innovation Unbound",
    duration: '3–4 September 2026 • Narula Institute of Technology',
    metaDetail: 'Certificate of Participation • Sponsored with Temenos',
    iconKey: 'trophy',
    driveUrl: driveView('1SsTrdt8BS0mLyYZxUY2Owdn5p4oQAzsp'),
    previewUrl: '/documents/certificates/innovation-unbound-certificate.pdf',
    localPath: '/documents/certificates/innovation-unbound-certificate.pdf',
    thumbnailPath: '/images/documents/innovation-unbound-preview.webp',
    filename: 'INNOVATION UNBOUND CERTIFICATE.pdf',
    summary:
      "Certificate of Participation for Innovation Unbound conducted as part of technoVIT'26 on 3–4 September 2026 at Vellore Institute of Technology, Chennai.",
  },
];

const buildSemesterDoc = (semIndex: number): DocumentPreviewPayload => {
  const sem = SEMESTER_RECORDS[semIndex];
  const page = semIndex + 1;
  return {
    title: `${sem.label} Grade Card (${sem.sgpa})`,
    subtitle: `MAKAUT • B.Tech ECS • Published ${sem.publishedDate}`,
    filename: 'SEMESTER RESULT (1 TO 5).pdf',
    description: `Provisional Grade Card — Page ${page} of uploaded PDF. Total Credits: ${sem.credits} • Total Credit Points: ${sem.creditPoints} • SGPA: ${sem.sgpa} • Result: Passed.`,
    privacyNote:
      'The official scanned PDF contains University Roll & Registration numbers and is excluded from search indexing. Enable PDF preview below only if you wish to inspect it.',
    isSensitiveAcademic: true,
    localPath: `/documents/academic/semester-result-1-to-5.pdf#page=${page}`,
    embedUrl: `/documents/academic/semester-result-1-to-5.pdf#page=${page}`,
    downloadUrl: '/documents/academic/semester-result-1-to-5.pdf',
    downloadFilename: 'SEMESTER RESULT (1 TO 5).pdf',
    subjectRows: sem.subjects,
    subjectColumns: ['Code', 'Paper Name', 'Type & Cr', 'Points', 'Grade'],
    subjectFootnote: `Semester total: ${sem.credits} credits, ${sem.creditPoints} credit points (${sem.sgpa}).`,
  };
};

export const DOCUMENT_LIBRARY: Record<string, DocumentPreviewPayload> = {
  'sem-1': buildSemesterDoc(0),
  'sem-2': buildSemesterDoc(1),
  'sem-3': buildSemesterDoc(2),
  'sem-4': buildSemesterDoc(3),
  'sem-combined': {
    title: 'SEMESTER RESULT (1 TO 5).pdf',
    subtitle: 'Combined B.Tech ECS Academic Transcript (Semesters 1–4 Verified)',
    filename: 'SEMESTER RESULT (1 TO 5).pdf',
    description:
      'Official Narula Institute of Technology / MAKAUT provisional grade cards for Semesters 1–4 (SGPA 7.48, 7.61, 8.56, 7.74). Semester 5 grade card is not yet included in the uploaded PDF.',
    privacyNote:
      'Contains personal roll and registration numbers. Blocked from search engine indexing via robots.txt & X-Robots-Tag.',
    isSensitiveAcademic: true,
    localPath: '/documents/academic/semester-result-1-to-5.pdf',
    embedUrl: '/documents/academic/semester-result-1-to-5.pdf',
    downloadUrl: '/documents/academic/semester-result-1-to-5.pdf',
    downloadFilename: 'SEMESTER RESULT (1 TO 5).pdf',
  },
  'class-10': {
    title: 'Class 10 Marksheet (WBBSE)',
    subtitle: 'Madhyamik Pariksha • 2022 • B.T. Road Govt. Sponsored High School',
    filename: 'CLASS 10 RESULT OF SATYABRATA DAS (WBBSE).pdf',
    description:
      'Grand Total: 513 / 700 (73.29%) • Overall Grade: A • Result: Passed.',
    privacyNote:
      'Contains personal photograph and roll identifiers. Blocked from search engine indexing.',
    isSensitiveAcademic: true,
    localPath: '/documents/academic/class-10-wbbse.pdf',
    embedUrl: '/documents/academic/class-10-wbbse.pdf',
    downloadUrl: '/documents/academic/class-10-wbbse.pdf',
    downloadFilename: 'CLASS 10 RESULT OF SATYABRATA DAS (WBBSE).pdf',
    subjectRows: CLASS_10_SUBJECTS,
    subjectColumns: ['Key', 'Subject', 'W + Int', 'Total', 'Grade'],
    subjectFootnote:
      'Grand Total: 513 / 700 (73.29%), Overall Grade: A (Very Good).',
  },
  'class-12': {
    title: 'Class 12 Marksheet (WBCHSE)',
    subtitle: 'Higher Secondary Examination • 2024',
    filename: 'CLASS 12 RESULT OF SATYABRATA DAS (WBCHSE).pdf',
    description:
      'Grand Total (Best 5): 358 / 500 (71.6%) • Overall Grade: A • Result: Passed.',
    privacyNote:
      'Contains personal roll identifiers and QR verification code. Blocked from search engine indexing.',
    isSensitiveAcademic: true,
    localPath: '/documents/academic/class-12-wbchse.pdf',
    embedUrl: '/documents/academic/class-12-wbchse.pdf',
    downloadUrl: '/documents/academic/class-12-wbchse.pdf',
    downloadFilename: 'CLASS 12 RESULT OF SATYABRATA DAS (WBCHSE).pdf',
    subjectRows: CLASS_12_SUBJECTS,
    subjectColumns: ['Code', 'Subject', 'Th + Pr', 'Total', 'Grade'],
    subjectFootnote:
      'WBCHSE best-5 total: BNGA (77) + ENGB (85) + CHEM (61) + PHYS (61) + COMS (74) = 358 / 500 (71.6%).',
  },
  resume: {
    title: 'Satyabrata Das — Resume',
    subtitle: 'Curriculum Vitae • Download to View Full PDF',
    filename: RESUME_DOCUMENT.filename,
    description:
      'Preview is blurred for privacy. Download the PDF below to view the complete resume.',
    externalUrl: RESUME_DOCUMENT.driveUrl,
    downloadUrl: RESUME_DOCUMENT.localPath,
    downloadFilename: RESUME_DOCUMENT.filename,
    localPath: RESUME_DOCUMENT.localPath,
    thumbnailPath: RESUME_DOCUMENT.thumbnailPath,
  },
};

for (const cert of CERTIFICATES) {
  DOCUMENT_LIBRARY[cert.id] = {
    title: cert.mobileTitle,
    subtitle: `${cert.issuer} • ${cert.duration}`,
    filename: cert.filename,
    description: cert.summary,
    externalUrl: cert.verifiedPdfUrl ?? cert.driveUrl,
    embedUrl: cert.localPath,
    downloadUrl: cert.localPath,
    downloadFilename: cert.filename,
    localPath: cert.localPath,
    thumbnailPath: cert.thumbnailPath,
  };
}
