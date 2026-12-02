import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCommandIndex, filterCommandItems } from './commandSearch';

test('buildCommandIndex includes CV actions, routes, 3 projects, and 3 research manuscripts', () => {
  const items = buildCommandIndex();
  const ids = new Set(items.map((item) => item.id));

  assert.ok(ids.has('action-cv-preview'));
  assert.ok(ids.has('action-cv-pdf'));
  assert.ok(ids.has('action-cv-docx'));
  assert.ok(ids.has('action-copy-cv'));
  assert.ok(ids.has('action-copy-email'));
  assert.ok(ids.has('route-ipe-lab'));
  assert.ok(ids.has('route-archive'));
  assert.ok(ids.has('project-factorymind'));
  assert.ok(ids.has('project-forgemind-ai'));
  assert.ok(ids.has('project-tikatrack'));

  const researchCount = items.filter((item) => item.kind === 'Research').length;
  assert.equal(researchCount, 3);
});

test('filterCommandItems performs multi-term matching and ranks exact title prefixes first', () => {
  const items = buildCommandIndex();

  const forgeResults = filterCommandItems(items, 'forgemind');
  assert.ok(forgeResults.length >= 1);
  assert.equal(forgeResults[0]?.id, 'project-forgemind-ai');

  const multiTerm = filterCommandItems(items, 'download word');
  assert.ok(multiTerm.some((item) => item.id === 'action-cv-docx'));

  const noMatch = filterCommandItems(items, 'zzzz_nonexistent_token_999');
  assert.equal(noMatch.length, 0);
});
