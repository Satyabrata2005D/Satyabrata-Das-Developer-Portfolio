export const PROFILE = {
  brandFull: 'SATYABRATA',
  brandShort: 'SATYA',
  name: 'Satyabrata Das',
  greeting: "Hello, I'm Satyabrata",
  heroHeadline: 'Building Digital Experiences.',
  heroSubtitle:
    'Electronics and Computer Science Engineering student exploring software engineering, full-stack development and innovative digital products.',
  heroPanelEyebrow: 'Electronics & Computer Science Engineering',
  heroPanelStatement:
    'Building meaningful digital products through engineering, creativity and technology.',
  portraitPath:
    import.meta.env.VITE_PROFILE_IMAGE_SRC ||
    '/images/profile/satyabrata-portrait.webp',
  portraitFallbackPath: '/images/profile/satyabrata-portrait.jpg',
  collegeLogos: {
    mark: '/images/college/nit-logo-mark.png',
    full: '/images/college/nit-logo-full.png',
  },
  academicStatus: {
    institution: 'Narula Institute of Technology',
    affiliation: 'An Autonomous Institute • Affiliated to MAKAUT, West Bengal',
    location: 'Agarpara, Kolkata, West Bengal, India',
    degree: 'Bachelor of Technology',
    branch: 'Electronics & Computer Science (ECS)',
    programShort: 'B.Tech ECS | 2024–2028',
    yearSemester: '3rd Year | 6th Semester',
    session: '2024–2028',
    cgpa: '7.8 / 10',
    resumeCgpaNote: 'Resume lists 7.83/10; Sem 5 grade card pending upload',
    studentId: 'NIT/2024/0389',
    universityRoll: '430824010017',
    universityReg: '241270110281 of 2024–2025',
  },
  philosophy:
    '"Great software begins with understanding the problem, continues through thoughtful engineering and succeeds when it creates meaningful value."',
  aboutParagraphs: [
    'I am an Electronics and Computer Science Engineering undergraduate at Narula Institute of Technology with hands-on experience developing modular software solutions across FinTech and HealthTech domains.',
    'I enjoy translating complex real-world problems into structured digital solutions, exploring scalable application architectures, backend engineering, API-driven development, intelligent decision systems, data management and secure application design.',
  ],
  aboutMobileSummary:
    'B.Tech ECS undergraduate at Narula Institute of Technology (2024–2028, 3rd Year | 6th Sem, CGPA 7.8/10).',
  domainTags: [
    { label: 'FinTech', highlighted: true },
    { label: 'HealthTech', highlighted: true },
    { label: 'Software Engineering', highlighted: false },
    { label: 'System Architecture', highlighted: false },
  ],
  interestCards: [
    {
      number: '01',
      title: 'Full-Stack Development',
      mobileTitle: 'Full-Stack',
      description: 'End-to-end web interfaces and API-driven applications.',
    },
    {
      number: '02',
      title: 'System Architecture',
      mobileTitle: 'Architecture',
      description: 'Modular schemas, workflows, and maintainable boundaries.',
    },
    {
      number: '03',
      title: 'FinTech & HealthTech',
      mobileTitle: 'FinTech / Health',
      description: 'Resilient financial buffers and patient-centered workflows.',
    },
    {
      number: '04',
      title: 'Problem Solving',
      mobileTitle: 'Problem Solving',
      description: 'Data structures, algorithms, and structured engineering.',
    },
  ],
  approachSteps: [
    {
      number: '01',
      title: 'UNDERSTAND',
      description:
        'Understand the actual problem, identify users and establish requirements.',
    },
    {
      number: '02',
      title: 'ARCHITECT',
      description:
        'Plan the components, data models, APIs, workflows and architecture.',
    },
    {
      number: '03',
      title: 'BUILD',
      description:
        'Translate the design into clean, modular and maintainable software.',
    },
    {
      number: '04',
      title: 'VALIDATE',
      description:
        'Test the workflows, review edge cases and improve reliability.',
    },
  ],
  contact: {
    email: 'satyabrata2005n@gmail.com',
    phone: '+91 8617754155',
    phoneHref: 'tel:+918617754155',
    location: 'Kolkata, West Bengal, India',
  },
  socials: {
    github: 'https://github.com/Satyabrata2005D',
    githubRepos: 'https://github.com/Satyabrata2005D?tab=repositories',
    linkedin: 'https://www.linkedin.com/in/satyabrata-das-65b751326/',
    leetcode: 'https://leetcode.com/u/TVLLHcRBz7/',
    instagram: 'https://www.instagram.com/satya_2005_das/?hl=en',
    facebook: 'https://www.facebook.com/profile.php?id=61564787617624',
    x: 'https://x.com/Satya2005Das',
  },
} as const;
