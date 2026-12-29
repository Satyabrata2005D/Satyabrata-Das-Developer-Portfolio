import type { SkillCategory } from '../types/portfolio';

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    number: '01',
    label: 'Category 01',
    title: 'Programming Languages',
    iconKey: 'code',
    items: [
      { name: 'C', iconKey: 'c' },
      { name: 'Java', iconKey: 'java' },
      { name: 'JavaScript', iconKey: 'js' },
      { name: 'TypeScript', iconKey: 'ts' },
    ],
  },
  {
    number: '02',
    label: 'Category 02',
    title: 'Frontend Development',
    iconKey: 'web',
    items: [
      { name: 'HTML5', iconKey: 'html' },
      { name: 'CSS3', iconKey: 'css' },
      { name: 'React.js', iconKey: 'react' },
    ],
  },
  {
    number: '03',
    label: 'Category 03',
    title: 'Database & CS',
    iconKey: 'database',
    items: [
      { name: 'DBMS', iconKey: 'dbms' },
      { name: 'Data Structures', iconKey: 'ds' },
      { name: 'Algorithms', iconKey: 'algo' },
    ],
  },
  {
    number: '04',
    label: 'Category 04',
    title: 'Development Tools',
    iconKey: 'terminal',
    items: [
      { name: 'Git', iconKey: 'git' },
      { name: 'GitHub', iconKey: 'github' },
    ],
  },
];

export const FEATURED_PROJECT_TECHNOLOGIES = [
  'Next.js',
  'PostgreSQL',
  'MongoDB',
  'Node.js',
  'Express',
  'Redis',
  'Three.js',
  'Vite',
  'Tailwind CSS',
  'Vitest',
  'Playwright',
] as const;
