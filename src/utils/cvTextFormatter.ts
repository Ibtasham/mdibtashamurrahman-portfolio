import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  RESEARCH_MANUSCRIPTS,
  SKILL_CATEGORIES,
} from '../data/portfolio';

export function buildPlainTextCv(): string {
  const lines: string[] = [];

  lines.push(PROFILE.name.toUpperCase());
  lines.push(`${PROFILE.headline}`);
  lines.push(`${PROFILE.department} · ${PROFILE.university} (${PROFILE.academicStanding})`);
  lines.push(
    `${PROFILE.publicLocation} | ${PROFILE.email} | GitHub: ${PROFILE.links.github} | LinkedIn: ${PROFILE.links.linkedin}`,
  );
  lines.push('');

  lines.push('PROFILE SUMMARY');
  lines.push('------------------------------------------------------------');
  lines.push(`${PROFILE.summary} ${PROFILE.extendedBio}`);
  lines.push('');

  lines.push('EDUCATION');
  lines.push('------------------------------------------------------------');
  for (const edu of EDUCATION) {
    lines.push(`${edu.institution} (${edu.location}) — ${edu.period}`);
    lines.push(`  ${edu.degree} | ${edu.field} | ${edu.grade}`);
    for (const detail of edu.details.slice(0, 2)) {
      lines.push(`  - ${detail}`);
    }
  }
  lines.push('');

  lines.push('ENGINEERING SOFTWARE SYSTEMS');
  lines.push('------------------------------------------------------------');
  for (const project of PROJECTS) {
    lines.push(`${project.title} — ${project.tagline} [${project.developmentStage}]`);
    lines.push(`  ${project.mainContribution}`);
    lines.push(`  Stack: ${project.stack.join(', ')}`);
    if (project.liveDemoUrl) {
      lines.push(`  Live Demo: ${project.liveDemoUrl}`);
    }
  }
  lines.push('');

  lines.push('UNPUBLISHED RESEARCH MANUSCRIPTS (BENCHMARKS & SIMULATION)');
  lines.push('------------------------------------------------------------');
  RESEARCH_MANUSCRIPTS.forEach((paper, idx) => {
    lines.push(`${idx + 1}. ${paper.title}`);
    lines.push(`   Scope: ${paper.domain} | ${paper.datasetsOrBenchmarks} | Status: ${paper.status}`);
    lines.push(`   Focus: ${paper.keyFocus}`);
  });
  lines.push('');

  lines.push('LEADERSHIP, GOVERNANCE & CAMPUS REPRESENTATION');
  lines.push('------------------------------------------------------------');
  const executiveRoles = EXPERIENCES.filter((e) => e.category === 'executive').slice(0, 5);
  const ambassadorRoles = EXPERIENCES.filter((e) => e.category === 'ambassador').slice(0, 6);
  lines.push('Executive Committee Governance:');
  for (const exp of executiveRoles) {
    lines.push(`  - ${exp.role}, ${exp.organization} (${exp.period})`);
  }
  lines.push('Campus Ambassador & Lead Highlights:');
  for (const exp of ambassadorRoles) {
    lines.push(`  - ${exp.role}, ${exp.organization} (${exp.period} · ${exp.location})`);
  }
  lines.push('');

  lines.push('HONORS & COMPETITIONS');
  lines.push('------------------------------------------------------------');
  for (const ach of ACHIEVEMENTS.slice(0, 7)) {
    lines.push(`- ${ach.placement} — ${ach.title} (${ach.organization}, ${ach.year})`);
  }
  lines.push('');

  lines.push('CORE TECHNICAL COMPETENCIES');
  lines.push('------------------------------------------------------------');
  for (const group of SKILL_CATEGORIES.slice(0, 5)) {
    lines.push(`- ${group.title}: ${group.items.map((item) => item.name).join(', ')}`);
  }

  return lines.join('\n');
}
