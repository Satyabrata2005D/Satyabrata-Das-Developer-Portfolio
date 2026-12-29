export const HOME_NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'certificates', label: 'Certificates', href: '#certificates' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export const MOBILE_DRAWER_ITEMS = [
  { label: 'Home', href: '#home', accent: false },
  { label: 'About', href: '#about', accent: false },
  { label: 'Skills', href: '#skills', accent: false },
  { label: 'Projects', href: '#projects', accent: false },
  { label: 'Academic', href: '#academic-results', accent: false },
  { label: 'Resume & Certificates', href: '#certificates', accent: true },
  { label: 'Contact', href: '#contact', accent: false },
] as const;

export const CASE_STUDY_NAV_ITEMS = [
  { label: 'Home', to: '/#home', active: false },
  { label: 'Projects', to: '/#projects', active: true },
  { label: 'Education', to: '/#education', active: false },
  { label: 'Contact', to: '/#contact', active: false },
] as const;
