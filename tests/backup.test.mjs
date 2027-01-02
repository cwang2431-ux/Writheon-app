import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../writheon-backup-1.0.0.js', import.meta.url), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const backup = sandbox.window.WritheonBackup;

const valid = () => ({
  active: 'project-1',
  projects: [{ id: 'project-1', title: 'Test book', chapters: [{ title: 'Chapter 1', body: 'Saved text.' }] }]
});

test('validates a structurally sound project backup', () => {
  assert.equal(backup.validateBackup(valid()).valid, true);
});

test('rejects malformed roots, missing project lists and invalid project records', () => {
  assert.equal(backup.validateBackup(null).valid, false);
  assert.equal(backup.validateBackup({}).error, 'Backup is missing its projects list.');
  assert.equal(backup.validateBackup({ projects: [null] }).valid, false);
  assert.equal(backup.validateBackup({ projects: [{ id: 'x', chapters: {} }] }).valid, false);
});

test('rejects duplicate project IDs and malformed chapter content', () => {
  assert.match(backup.validateBackup({ projects: [
    { id: 'same', chapters: [] }, { id: 'same', chapters: [] }
  ] }).error, /duplicate project IDs/);
  assert.match(backup.validateBackup({ projects: [
    { id: 'p', chapters: [{ title: 42, body: 'Text' }] }
  ] }).error, /chapter title/);
  assert.match(backup.validateBackup({ projects: [
    { id: 'p', chapters: [{ title: 'Chapter', body: {} }] }
  ] }).error, /Chapter text/);
});

test('enforces project and chapter count limits', () => {
  assert.match(backup.validateBackup({ projects: Array.from({ length: 501 }, (_, i) => ({ id: 'p'+i, chapters: [] })) }).error, /more than 500/);
  assert.match(backup.validateBackup({ projects: [{ id: 'p', chapters: Array(2001).fill('x') }] }).error, /too many chapters/);
});

test('prepares imports without replacing local provider credentials or gateway settings', () => {
  const imported = valid();
  imported.ai = { key: 'attacker-or-old-key', model: 'some-model' };
  imported.integrations = { gatewayToken: 'backup-token', gatewayUrl: 'https://old.example' };
  const current = {
    ai: { key: 'current-secret' },
    integrations: { gatewayToken: 'current-gateway-token', gatewayUrl: 'https://current.example', aiMode: 'worker' }
  };
  const prepared = backup.prepareBackupImport(imported, current);
  assert.equal(prepared.ai.key, 'current-secret');
  assert.equal(prepared.integrations.gatewayToken, 'current-gateway-token');
  assert.equal(prepared.integrations.gatewayUrl, 'https://current.example');
  assert.equal(prepared.integrations.aiMode, 'worker');
  assert.equal(prepared.ai.model, 'some-model');
  assert.equal(imported.ai.key, 'attacker-or-old-key');
});

test('normalizes legacy string chapters and clears invalid active project references', () => {
  const imported = { active: 'missing', projects: [{ id: 'p', chapters: ['Legacy chapter text'] }] };
  const prepared = backup.prepareBackupImport(imported, {});
  assert.equal(prepared.active, null);
  assert.equal(prepared.projects[0].chapters[0].title, 'Chapter 1');
  assert.equal(prepared.projects[0].chapters[0].body, 'Legacy chapter text');
});


test('uses a safe default model when an older backup has no model setting', () => {
  const prepared = backup.prepareBackupImport({ projects: [{ id: 'p', chapters: [] }] }, {});
  assert.equal(prepared.ai.model, 'openai/gpt-oss-120b');
});
