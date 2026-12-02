import {
  ACHIEVEMENTS,
  CERTIFICATES,
  EXPERIENCES,
  PROJECTS,
  RESEARCH_MANUSCRIPTS,
  VISUAL_ARCHIVE,
} from '../data/portfolio';

export type CommandItemKind =
  | 'Action'
  | 'Route'
  | 'Project'
  | 'Research'
  | 'Experience'
  | 'Award'
  | 'Certificate';

export type CommandActionId =
  | 'cv-preview'
  | 'cv-pdf'
  | 'cv-docx'
  | 'copy-cv'
  | 'copy-email'
  | 'toggle-theme'
  | 'start-tour';

export interface CommandSearchItem {
  id: string;
  title: string;
  subtitle: string;
  kind: CommandItemKind;
  route?: string;
  actionId?: CommandActionId;
  keywords: string;
}

const STATIC_ACTIONS: CommandSearchItem[] = [
  {
    id: 'action-cv-preview',
    title: 'Preview & Print Curriculum Vitae',
    subtitle: 'Open formatted interactive CV sheet synced with live credentials',
    kind: 'Action',
    actionId: 'cv-preview',
    keywords: 'cv resume print preview pdf word curriculum vitae',
  },
  {
    id: 'action-cv-pdf',
    title: 'Download CV (PDF)',
    subtitle: 'MD_Ibtashamur_Rahman_CV.pdf · Direct file download',
    kind: 'Action',
    actionId: 'cv-pdf',
    keywords: 'download cv pdf resume',
  },
  {
    id: 'action-cv-docx',
    title: 'Download CV (Word .docx)',
    subtitle: 'MD_Ibtashamur_Rahman_CV.docx · Editable document download',
    kind: 'Action',
    actionId: 'cv-docx',
    keywords: 'download cv word docx resume',
  },
  {
    id: 'action-copy-cv',
    title: 'Copy Plain-Text CV to Clipboard',
    subtitle: 'ATS-ready plain-text CV formatted directly from verified data',
    kind: 'Action',
    actionId: 'copy-cv',
    keywords: 'copy cv text ats resume clipboard plain text',
  },
  {
    id: 'action-copy-email',
    title: 'Copy Direct Email Address',
    subtitle: 'ibtarahman@gmail.com · Instant clipboard copy',
    kind: 'Action',
    actionId: 'copy-email',
    keywords: 'copy email contact mail ibtarahman',
  },
  {
    id: 'action-tour',
    title: 'Start Interactive Guided Tour (with Voice)',
    subtitle: 'Walk through 8 sections with voice narration controls',
    kind: 'Action',
    actionId: 'start-tour',
    keywords: 'tour guide voice speech narration walkthrough',
  },
  {
    id: 'action-theme',
    title: 'Switch Light / Dark Surface Theme',
    subtitle: 'Toggle between Drafting Vellum Light and Graphite Dark modes',
    kind: 'Action',
    actionId: 'toggle-theme',
    keywords: 'theme light dark mode contrast color',
  },
];

const STATIC_ROUTES: CommandSearchItem[] = [
  {
    id: 'route-home',
    title: 'Home Overview',
    subtitle: 'Hero, Academic Standing, Featured Systems & Summary',
    kind: 'Route',
    route: '/',
    keywords: 'home landing main overview',
  },
  {
    id: 'route-about',
    title: 'About & Academic Foundation',
    subtitle: 'SUST B.Sc. IPE, Notre Dame College, Education & Aspirations',
    kind: 'Route',
    route: '/about',
    keywords: 'about bio sust ndc education academic history',
  },
  {
    id: 'route-studio',
    title: '3D Engineering Studio',
    subtitle: 'Interactive Three.js Industrial & Production Systems Sandbox',
    kind: 'Route',
    route: '/studio',
    keywords: '3d studio threejs turbine CAD interactive simulation',
  },
  {
    id: 'route-projects',
    title: 'Engineering Software Projects',
    subtitle: 'FactoryMind, ForgeMind AI & TikaTrack Detailed Case Studies',
    kind: 'Route',
    route: '/projects',
    keywords: 'projects software engineering github vercel',
  },
  {
    id: 'route-ipe-lab',
    title: 'IPE Interactive Equation Calculators',
    subtitle: 'Live EOQ / Safety Stock & Conformal Maintenance Policy Playground',
    kind: 'Route',
    route: '/projects#ipe-lab',
    keywords: 'calculator eoq safety stock conformal policy lab ipe formulas',
  },
  {
    id: 'route-research',
    title: 'Research Manuscripts & Studies',
    subtitle: '3 Unpublished Benchmark & Simulation Studies (C-MAPSS, FEMTO, M5)',
    kind: 'Route',
    route: '/research',
    keywords: 'research manuscripts rul conformal dape m5 shap',
  },
  {
    id: 'route-innovation',
    title: 'Innovation & Case Competitions',
    subtitle: 'Venture Ideation, Problem-Solving Framework & Case Finals',
    kind: 'Route',
    route: '/innovation',
    keywords: 'innovation startups case competition framework',
  },
  {
    id: 'route-experience',
    title: 'Leadership, Governance & Outreach',
    subtitle: 'Executive Committees, Campus Ambassador & Volunteering Roles',
    kind: 'Route',
    route: '/experience',
    keywords: 'experience leadership ambassador fogg gdn ssa',
  },
  {
    id: 'route-awards',
    title: 'Awards & Academic Distinctions',
    subtitle: 'IT Olympiad 1st Place, Speak Up 2026, GPA 5.00 & Scholarships',
    kind: 'Route',
    route: '/awards',
    keywords: 'awards achievements distinctions competitions honors',
  },
  {
    id: 'route-archive',
    title: `Visual Achievement Archive (${VISUAL_ARCHIVE.length} Assets)`,
    subtitle: 'Photographs, Certificates, Letters & FOGG Video',
    kind: 'Route',
    route: '/archive',
    keywords: 'archive photos gallery media fogg video certificates',
  },
  {
    id: 'route-skills',
    title: 'Skills & Certificates',
    subtitle: 'Technical Competencies, Tools & Credential Archive',
    kind: 'Route',
    route: '/skills',
    keywords: 'skills python typescript or certificates credentials',
  },
  {
    id: 'route-contact',
    title: 'Contact & Direct Inquiries',
    subtitle: 'Email, Collaboration Form, Social Profiles & CV Links',
    kind: 'Route',
    route: '/contact',
    keywords: 'contact email linkedin github inquiry',
  },
];

export function buildCommandIndex(): CommandSearchItem[] {
  const projectItems: CommandSearchItem[] = PROJECTS.map((p) => ({
    id: `project-${p.id}`,
    title: p.title,
    subtitle: p.tagline,
    kind: 'Project',
    route: `/projects/${p.id}`,
    keywords: `${p.categoryLabel} ${p.stack.join(' ')} ${p.context}`,
  }));

  const researchItems: CommandSearchItem[] = RESEARCH_MANUSCRIPTS.map((r) => ({
    id: `research-${r.id}`,
    title: r.cardTitle ?? r.title,
    subtitle: `${r.domain} · ${r.datasetsOrBenchmarks}`,
    kind: 'Research',
    route: `/research/${r.id}`,
    keywords: `${r.title} ${r.methods.join(' ')} ${r.researchArea ?? ''}`,
  }));

  const expItems: CommandSearchItem[] = EXPERIENCES.map((e) => ({
    id: `exp-${e.id}`,
    title: `${e.role} — ${e.organization}`,
    subtitle: `${e.period} · ${e.location}`,
    kind: 'Experience',
    route: `/experience/${e.id}`,
    keywords: `${e.category} ${e.subCategory ?? ''} ${e.organizationCode}`,
  }));

  const awardItems: CommandSearchItem[] = ACHIEVEMENTS.map((a) => ({
    id: `award-${a.id}`,
    title: a.title,
    subtitle: `${a.placement} · ${a.organization} (${a.year})`,
    kind: 'Award',
    route: '/awards',
    keywords: `${a.category} ${a.organizationCode}`,
  }));

  const certItems: CommandSearchItem[] = CERTIFICATES.filter(
    (c) => c.status === 'Verified Attachment',
  ).map((c) => ({
    id: `cert-${c.id}`,
    title: c.title,
    subtitle: `${c.issuer} · ${c.date} (${c.fileType ?? 'Attachment'})`,
    kind: 'Certificate',
    route: '/skills#certificates-gallery',
    keywords: `${c.category} ${c.organizationCode} verified`,
  }));

  return [
    ...STATIC_ACTIONS,
    ...STATIC_ROUTES,
    ...projectItems,
    ...researchItems,
    ...expItems,
    ...awardItems,
    ...certItems,
  ];
}

export function filterCommandItems(
  items: CommandSearchItem[],
  query: string,
  maxResults = 16,
): CommandSearchItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return items.slice(0, maxResults);
  }

  const terms = trimmed.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: CommandSearchItem; score: number }> = [];

  for (const item of items) {
    const titleLower = item.title.toLowerCase();
    const haystack = `${titleLower} ${item.subtitle.toLowerCase()} ${item.kind.toLowerCase()} ${item.keywords.toLowerCase()}`;

    const matchesAll = terms.every((term) => haystack.includes(term));
    if (!matchesAll) continue;

    let score = 1;
    if (titleLower.startsWith(trimmed)) score += 6;
    else if (titleLower.includes(trimmed)) score += 3;
    if (item.kind === 'Action' || item.kind === 'Project' || item.kind === 'Research') {
      score += 1;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults).map((entry) => entry.item);
}
