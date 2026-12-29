import type { BoardRecord, SemesterRecord } from '../types/portfolio';

export const ACADEMIC_TIMELINE = [
  {
    year: '2024',
    title: 'Beginning of B.Tech Journey',
    description:
      'Joined Narula Institute of Technology in Electronics & Computer Science Engineering.',
  },
  {
    year: '2025',
    title: 'Academic Progression',
    description:
      'Deepened core CS foundations in DBMS, DSA, OOP with Java, and Computer Architecture.',
  },
  {
    year: '2026',
    title: 'Third-Year & Project Development',
    description:
      '3rd Year | 6th Semester — Building FinTech, HealthTech, ML & 3D web systems.',
  },
  {
    year: '2028',
    title: 'Expected Graduation',
    description:
      'Scheduled completion of B.Tech in Electronics & Computer Science Engineering.',
  },
] as const;

export const SEMESTER_RECORDS: SemesterRecord[] = [
  {
    id: 'sem-1',
    label: 'Semester 01',
    mobileLabel: 'Sem 01',
    sgpa: '7.48 SGPA',
    status: 'verified',
    subtitle: 'Verified Grade Card',
    credits: '22.0',
    creditPoints: '164.50',
    publishedDate: '20/02/2025',
    documentId: 'sem-1',
    subjects: [
      { code: 'CS(ECS)102', name: 'Programming for Problem Solving', detail: 'T • 3.0 cr', score: '15.0 pts', grade: 'D (5)' },
      { code: 'ECS101', name: 'Basic Electrical & Electronics Engineering', detail: 'T • 3.0 cr', score: '15.0 pts', grade: 'D (5)' },
      { code: 'HU(ECS)101', name: 'Quantitative Aptitude', detail: 'T • 1.0 cr', score: '8.0 pts', grade: 'A (8)' },
      { code: 'HU104', name: 'Environmental Science', detail: 'T • 2.0 cr', score: '12.0 pts', grade: 'C (6)' },
      { code: 'HU105', name: 'Indian Knowledge System', detail: 'T • 1.0 cr', score: '8.0 pts', grade: 'A (8)' },
      { code: 'M(ECS)101', name: 'Engineering Mathematics - I', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'PH(ECS)101', name: 'Engineering Physics', detail: 'T • 3.0 cr', score: '27.0 pts', grade: 'E (9)' },
      { code: 'CS(ECS)192', name: 'Programming for Problem Solving Lab', detail: 'P • 1.5 cr', score: '15.0 pts', grade: 'O (10)' },
      { code: 'ECS191', name: 'Basic Electrical & Electronics Engg. Lab', detail: 'P • 1.5 cr', score: '15.0 pts', grade: 'O (10)' },
      { code: 'ME(ECS)191', name: 'Engineering Graphics and Design Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'PH(ECS)191', name: 'Engineering Physics Lab', detail: 'P • 1.5 cr', score: '15.0 pts', grade: 'O (10)' },
    ],
  },
  {
    id: 'sem-2',
    label: 'Semester 02',
    mobileLabel: 'Sem 02',
    sgpa: '7.61 SGPA',
    status: 'verified',
    subtitle: 'Verified Grade Card',
    credits: '18.0',
    creditPoints: '137.00',
    publishedDate: '08/07/2025',
    documentId: 'sem-2',
    subjects: [
      { code: 'CH(ECS)201', name: 'Engineering Chemistry', detail: 'T • 2.0 cr', score: '14.0 pts', grade: 'B (7)' },
      { code: 'ECS201', name: 'Data Structure and Algorithm', detail: 'T • 3.0 cr', score: '18.0 pts', grade: 'C (6)' },
      { code: 'HU201', name: 'Professional Communication', detail: 'T • 2.0 cr', score: '16.0 pts', grade: 'A (8)' },
      { code: 'HU202', name: 'Values and Ethics', detail: 'T • 2.0 cr', score: '16.0 pts', grade: 'A (8)' },
      { code: 'HU203', name: 'Constitution of India', detail: 'T • 1.0 cr', score: '8.0 pts', grade: 'A (8)' },
      { code: 'M(ECS)201', name: 'Engineering Mathematics - II', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'CH(ECS)291', name: 'Engineering Chemistry Lab', detail: 'P • 1.0 cr', score: '9.0 pts', grade: 'E (9)' },
      { code: 'ECS291', name: 'Data Structure and Algorithm Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'HU291', name: 'Professional Communication Lab', detail: 'P • 1.0 cr', score: '8.0 pts', grade: 'A (8)' },
      { code: 'ME(ECS)291', name: 'Workshop & Manufacturing Practices Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
    ],
  },
  {
    id: 'sem-3',
    label: 'Semester 03',
    mobileLabel: 'Sem 03',
    sgpa: '8.56 SGPA',
    status: 'verified',
    highlight: true,
    subtitle: 'Verified Grade Card',
    credits: '21.5',
    creditPoints: '184.00',
    publishedDate: '02/04/2026',
    documentId: 'sem-3',
    subjects: [
      { code: 'EC(ECS)301', name: 'Electromagnetic Theory & Transmission Line', detail: 'T • 3.0 cr', score: '24.0 pts', grade: 'A (8)' },
      { code: 'ECS301', name: 'Digital Electronics Circuits', detail: 'T • 3.0 cr', score: '24.0 pts', grade: 'A (8)' },
      { code: 'ECS302', name: 'Computer Organization and Architecture', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'ECS303', name: 'Object Oriented Programming with Java', detail: 'T • 3.0 cr', score: '27.0 pts', grade: 'E (9)' },
      { code: 'EE(ECS)301', name: 'Circuit Theory and Networks', detail: 'T • 3.0 cr', score: '27.0 pts', grade: 'E (9)' },
      { code: 'ECS391', name: 'Digital Electronics Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'ECS392', name: 'Computer Organization & Architecture Lab', detail: 'P • 1.5 cr', score: '15.0 pts', grade: 'O (10)' },
      { code: 'ECS393', name: 'Object Oriented Programming with Java Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'EE(ECS)391', name: 'Circuits and Networks Lab', detail: 'P • 1.0 cr', score: '10.0 pts', grade: 'O (10)' },
      { code: 'M(ECS)391', name: 'Numerical Method Lab', detail: 'P • 1.0 cr', score: '9.0 pts', grade: 'E (9)' },
    ],
  },
  {
    id: 'sem-4',
    label: 'Semester 04',
    mobileLabel: 'Sem 04',
    sgpa: '7.74 SGPA',
    status: 'verified',
    subtitle: 'Verified Grade Card',
    credits: '19.5',
    creditPoints: '151.00',
    publishedDate: '15/07/2026',
    documentId: 'sem-4',
    subjects: [
      { code: 'EC(ECS)401', name: 'Analog Electronics Circuits', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'ECS401', name: 'Microprocessors and Microcontrollers', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'ECS402', name: 'Operating Systems', detail: 'T • 3.0 cr', score: '21.0 pts', grade: 'B (7)' },
      { code: 'ECS403', name: 'Database Management System', detail: 'T • 3.0 cr', score: '18.0 pts', grade: 'C (6)' },
      { code: 'EC(ECS)491', name: 'Analog Electronics Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'ECS491', name: 'Microprocessors & Microcontrollers Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'ECS492', name: 'Operating Systems Lab', detail: 'P • 1.5 cr', score: '13.5 pts', grade: 'E (9)' },
      { code: 'ECS493', name: 'Database Management System Lab', detail: 'P • 1.5 cr', score: '15.0 pts', grade: 'O (10)' },
      { code: 'ECS494', name: 'Python Programming Lab', detail: 'P • 1.0 cr', score: '10.0 pts', grade: 'O (10)' },
      { code: 'HU(ECS)491', name: 'Technical Report Writing & Seminar - I', detail: 'P • 0.5 cr', score: '4.5 pts', grade: 'E (9)' },
    ],
  },
  {
    id: 'sem-5',
    label: 'Semester 05',
    mobileLabel: 'Sem 05',
    status: 'pending',
    subtitle: 'Uploaded PDF contains Semesters 1–4 only.',
  },
];

export const CLASS_10_SUBJECTS = [
  { code: 'FL', name: 'First Language (BFL)', detail: '66 + 10', score: '76 / 100', grade: 'A' },
  { code: 'SL', name: 'Second Language (ESL)', detail: '73 + 10', score: '83 / 100', grade: 'A+' },
  { code: 'MATH', name: 'Mathematics', detail: '72 + 10', score: '82 / 100', grade: 'A+' },
  { code: 'PSCI', name: 'Physical Science', detail: '50 + 10', score: '60 / 100', grade: 'A' },
  { code: 'LSCI', name: 'Life Science', detail: '55 + 10', score: '65 / 100', grade: 'A' },
  { code: 'HIST', name: 'History', detail: '50 + 10', score: '60 / 100', grade: 'A' },
  { code: 'GEOG', name: 'Geography', detail: '77 + 10', score: '87 / 100', grade: 'A+' },
];

export const CLASS_12_SUBJECTS = [
  { code: 'BNGA', name: 'Bengali (A)', detail: '57/A + 20/O', score: '77 / 100', grade: 'A' },
  { code: 'ENGB', name: 'English (B)', detail: '65/A+ + 20/O', score: '85 / 100', grade: 'A+' },
  { code: 'CHEM', name: 'Chemistry', detail: '31/C + 30/O', score: '61 / 100', grade: 'B+' },
  { code: 'MATH', name: 'Mathematics (Best-5 excluded)', detail: '31/P + 20/O', score: '51 / 100', grade: 'B' },
  { code: 'PHYS', name: 'Physics', detail: '31/C + 30/O', score: '61 / 100', grade: 'B+' },
  { code: 'COMS', name: 'Computer Science', detail: '44/B+ + 30/O', score: '74 / 100', grade: 'A' },
];

export const BOARD_RECORDS: BoardRecord[] = [
  {
    id: 'combined',
    eyebrow: 'Combined Transcript',
    title: 'SEMESTER RESULTS PDF',
    subtitle: 'SEMESTER RESULT (1 TO 5).pdf • Sem 1–4 Verified',
    buttonLabel: 'View Results',
    documentId: 'sem-combined',
  },
  {
    id: 'class-10',
    eyebrow: 'WBBSE • 2022',
    title: 'CLASS 10 — 73.29%',
    subtitle: 'B.T. Road Govt. Sponsored High School • 513/700',
    buttonLabel: 'View Marksheet',
    documentId: 'class-10',
    subjects: CLASS_10_SUBJECTS,
  },
  {
    id: 'class-12',
    eyebrow: 'WBCHSE • 2024',
    title: 'CLASS 12 — 71.6%',
    subtitle: 'Higher Secondary Examination • 358/500 (Best 5)',
    buttonLabel: 'View Marksheet',
    documentId: 'class-12',
    subjects: CLASS_12_SUBJECTS,
  },
];

export const MASKED_IDENTIFIERS = {
  collegeStudentId: 'NIT/2024/0389',
  universityRoll: '430824010017',
  universityReg: '241270110281 of 2024–2025',
  class10Roll: '717211N · No. 0072',
  class12Roll: '410511 · No. 1499',
} as const;
