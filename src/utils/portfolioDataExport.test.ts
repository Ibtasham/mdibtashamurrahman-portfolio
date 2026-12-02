import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  CERTIFICATES,
  EXPERIENCES,
  RESEARCH_MANUSCRIPTS,
  SKILL_CATEGORIES,
} from '../data/portfolio';
import { computeEoqInventoryLab, computeLineBalancingLab } from './engineeringLab';
import {
  achievementsToCsv,
  buildCsvDocument,
  certificatesToCsv,
  eoqCurveToCsv,
  escapeCsvCell,
  experiencesToCsv,
  extractPeriodSortKey,
  lineBalancingToCsv,
  researchStudiesToCsv,
  skillsMatrixToCsv,
  sortExperiencesForLedger,
} from './portfolioDataExport';

test('escapeCsvCell handles commas, quotes, newlines, and nullish values per RFC-4180', () => {
  assert.equal(escapeCsvCell('plain'), 'plain');
  assert.equal(escapeCsvCell('Sylhet, Bangladesh'), '"Sylhet, Bangladesh"');
  assert.equal(escapeCsvCell('Say "Hi"'), '"Say ""Hi"""');
  assert.equal(escapeCsvCell('line1\nline2'), '"line1\nline2"');
  assert.equal(escapeCsvCell(undefined), '');
  assert.equal(escapeCsvCell(null), '');
});

test('buildCsvDocument and portfolio dataset CSV serializers produce complete header and row counts', () => {
  const simple = buildCsvDocument(['A', 'B'], [
    ['1', 'alpha, beta'],
    ['2', 'gamma'],
  ]);
  assert.equal(simple, 'A,B\r\n1,"alpha, beta"\r\n2,gamma');

  const expCsv = experiencesToCsv(EXPERIENCES);
  const expLines = expCsv.split('\r\n');
  assert.equal(expLines.length, EXPERIENCES.length + 1);
  assert.ok(expLines[0]?.startsWith('ID,Role,Organization'));

  const resCsv = researchStudiesToCsv(RESEARCH_MANUSCRIPTS);
  assert.equal(resCsv.split('\r\n').length, RESEARCH_MANUSCRIPTS.length + 1);

  const certCsv = certificatesToCsv(CERTIFICATES);
  assert.equal(certCsv.split('\r\n').length, CERTIFICATES.length + 1);

  const achCsv = achievementsToCsv(ACHIEVEMENTS);
  assert.equal(achCsv.split('\r\n').length, ACHIEVEMENTS.length + 1);

  const skillCsv = skillsMatrixToCsv(SKILL_CATEGORIES);
  const totalSkillRows = SKILL_CATEGORIES.reduce((sum, g) => sum + g.items.length, 0);
  assert.equal(skillCsv.split('\r\n').length, totalSkillRows + 1);
});

test('sortExperiencesForLedger sorts accurately by organization, category, status, and chronological period', () => {
  assert.ok(extractPeriodSortKey('Nov 2026 – Present') > extractPeriodSortKey('Aug 2024 – May 2025'));

  const byOrg = sortExperiencesForLedger(EXPERIENCES, 'organization', 'asc');
  for (let i = 1; i < byOrg.length; i += 1) {
    assert.ok(byOrg[i - 1]!.organization.localeCompare(byOrg[i]!.organization) <= 0);
  }

  const byStatusAsc = sortExperiencesForLedger(EXPERIENCES, 'status', 'asc');
  const firstFormerIdx = byStatusAsc.findIndex((item) => !item.isCurrent);
  assert.ok(firstFormerIdx > 0);
  assert.ok(byStatusAsc.slice(0, firstFormerIdx).every((item) => item.isCurrent));
  assert.ok(byStatusAsc.slice(firstFormerIdx).every((item) => !item.isCurrent));

  const byPeriodDesc = sortExperiencesForLedger(EXPERIENCES, 'period', 'desc');
  assert.ok(byPeriodDesc[0]?.period.toLowerCase().includes('present'));
});

test('engineering lab CSV serializers export EOQ curve points and Line Balancing stations cleanly', () => {
  const eoq = computeEoqInventoryLab({
    annualDemand: 6000,
    orderingCost: 85,
    holdingCost: 6,
    leadTimeDays: 7,
    dailyDemandStdDev: 5,
    serviceLevel: '95',
  });
  const eoqCsv = eoqCurveToCsv(eoq);
  assert.equal(eoqCsv.split('\r\n').length, eoq.curvePoints.length + 1);

  const line = computeLineBalancingLab({
    presetId: 'garment-cell',
    shiftMinutes: 480,
    dailyTargetUnits: 320,
    speedMultiplierPercent: 100,
  });
  const lineCsv = lineBalancingToCsv(line);
  assert.equal(lineCsv.split('\r\n').length, line.stations.length + 1);
});
