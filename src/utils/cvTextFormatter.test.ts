import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlainTextCv } from './cvTextFormatter';

test('buildPlainTextCv formats verified credentials without fabricated or removed items', () => {
  const text = buildPlainTextCv();

  assert.ok(text.includes('MD IBTASHAMUR RAHMAN'));
  assert.ok(text.includes('ibtarahman@gmail.com'));
  assert.ok(text.includes('FactoryMind'));
  assert.ok(text.includes('ForgeMind AI'));
  assert.ok(text.includes('TikaTrack'));
  assert.ok(text.includes('UNPUBLISHED RESEARCH MANUSCRIPTS'));
  assert.ok(text.includes('Huawei Bangladesh'));
  assert.ok(!text.toLowerCase().includes('hult prize'));
});
