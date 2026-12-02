import type {
  AchievementEntry,
  CertificateAttachment,
  ExperienceEntry,
  ResearchManuscript,
  SkillCategoryGroup,
} from '../types/portfolio';
import type { EoqLabResult } from './engineeringLab';
import type { LineBalancingResult } from './engineeringLab';

export type ExperienceSortColumn = 'default' | 'organization' | 'category' | 'status' | 'period';
export type SortDirection = 'asc' | 'desc';

export function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const raw = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function buildCsvDocument(headers: string[], rows: Array<Array<string | number | boolean | undefined | null>>): string {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function extractPeriodSortKey(period: string): number {
  const normalized = period.trim().toLowerCase();
  const isPresent = normalized.includes('present');
  const yearMatches = normalized.match(/\b(20\d{2})\b/g);
  const lastYear = yearMatches ? Number(yearMatches[yearMatches.length - 1]) : 0;
  const firstYear = yearMatches ? Number(yearMatches[0]) : 0;

  let monthBoost = 0;
  for (const [abbr, idx] of Object.entries(MONTH_INDEX)) {
    if (normalized.includes(abbr)) {
      monthBoost = Math.max(monthBoost, idx + 1);
    }
  }

  const primaryYear = isPresent ? 2099 : lastYear || firstYear;
  return primaryYear * 100 + monthBoost;
}

export function sortExperiencesForLedger(
  items: ExperienceEntry[],
  column: ExperienceSortColumn,
  direction: SortDirection = 'asc',
): ExperienceEntry[] {
  if (column === 'default') {
    return direction === 'asc' ? [...items] : [...items].reverse();
  }

  const factor = direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    switch (column) {
      case 'organization':
        return a.organization.localeCompare(b.organization) * factor;
      case 'category':
        return (a.subCategory ?? a.category).localeCompare(b.subCategory ?? b.category) * factor;
      case 'status': {
        const diff = Number(b.isCurrent) - Number(a.isCurrent);
        if (diff !== 0) return diff * factor;
        return a.organization.localeCompare(b.organization);
      }
      case 'period':
      default: {
        const keyDiff = extractPeriodSortKey(a.period) - extractPeriodSortKey(b.period);
        if (keyDiff !== 0) return keyDiff * factor;
        return a.organization.localeCompare(b.organization);
      }
    }
  });
}

export function experiencesToCsv(items: ExperienceEntry[]): string {
  return buildCsvDocument(
    ['ID', 'Role', 'Organization', 'Track', 'Status', 'Period', 'Location', 'Responsibility', 'Contribution'],
    items.map((item) => [
      item.id,
      item.role,
      item.organization,
      item.subCategory ?? item.category,
      item.isCurrent ? 'Current' : 'Former',
      item.period,
      item.location,
      item.responsibility,
      item.actualContribution,
    ]),
  );
}

export function researchStudiesToCsv(studies: ResearchManuscript[]): string {
  return buildCsvDocument(
    ['Study ID', 'Title', 'Domain', 'Status', 'Benchmarks / Datasets', 'Methods', 'Central Question'],
    studies.map((s) => [
      s.id,
      s.cardTitle ?? s.title,
      s.domain,
      s.status,
      s.datasetsOrBenchmarks,
      s.methods.join(' | '),
      s.centralQuestion ?? s.researchQuestions?.[0] ?? '',
    ]),
  );
}

export function certificatesToCsv(certs: CertificateAttachment[]): string {
  return buildCsvDocument(
    ['ID', 'Title', 'Issuer', 'Category', 'Date', 'Attachment State', 'Credential ID', 'Verify URL'],
    certs.map((c) => [
      c.id,
      c.title,
      c.issuer,
      c.category,
      c.date,
      c.status === 'Verified Attachment' ? 'Attached File' : 'Pending Upload',
      c.credentialId ?? '',
      c.verificationUrl ?? '',
    ]),
  );
}

export function achievementsToCsv(awards: AchievementEntry[]): string {
  return buildCsvDocument(
    ['ID', 'Title', 'Placement', 'Organization', 'Category', 'Year', 'Details'],
    awards.map((a) => [a.id, a.title, a.placement, a.organization, a.category, a.year, a.details]),
  );
}

export function skillsMatrixToCsv(groups: SkillCategoryGroup[]): string {
  const rows: Array<Array<string>> = [];
  for (const group of groups) {
    for (const item of group.items) {
      rows.push([
        group.title,
        item.name,
        item.proficiency ?? 'Evidence-Linked',
        item.detail ?? '',
        (item.evidenceLinks ?? []).map((l) => `${l.kind}: ${l.label}`).join(' | '),
      ]);
    }
  }
  return buildCsvDocument(['Track', 'Skill / Method', 'Qualifier', 'Details', 'Linked Evidence'], rows);
}

export function eoqCurveToCsv(result: EoqLabResult): string {
  return buildCsvDocument(
    ['Order Quantity (Q)', 'Ordering Cost ($)', 'Holding Cost ($)', 'Total Relevant Cost ($)'],
    result.curvePoints.map((pt) => [pt.quantity, pt.orderingCost, pt.holdingCost, pt.totalCost]),
  );
}

export function lineBalancingToCsv(result: LineBalancingResult): string {
  return buildCsvDocument(
    ['Station', 'Assigned Tasks', 'Station Load (sec)', 'Takt Time (sec)', 'Idle Time (sec)', 'Utilization (%)'],
    result.stations.map((st) => [
      st.stationLabel,
      st.tasks.map((t) => `${t.code} (${t.timeSec}s)`).join(' + '),
      st.totalTimeSec,
      result.taktTimeSec,
      st.idleTimeSec,
      st.utilizationPercent,
    ]),
  );
}

export function triggerTextFileDownload(
  content: string,
  filename: string,
  mimeType = 'text/csv;charset=utf-8;',
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
