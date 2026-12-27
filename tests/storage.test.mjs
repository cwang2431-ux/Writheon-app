import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../writheon-storage-1.0.0.js', import.meta.url), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const storage = sandbox.window.WritheonStorage;
const defaults = () => ({ projects: [], active: null, trash: [], ai: { key: '', model: 'openai/gpt-oss-120b' } });

test('loads an empty database without reporting corruption', () => {
  const result = storage.loadDatabase(null, defaults);
  assert.equal(result.status, 'empty');
  assert.equal(result.database.projects.length, 0);
});

test('loads valid saved projects and preserves their saved content', () => {
  const saved = { active: 'p1', projects: [{ id: 'p1', title: 'Saved', chapters: [{ title: 'One', body: 'Saved chapter.' }] }] };
  const result = storage.loadDatabase(JSON.stringify(saved), defaults);
  assert.equal(result.status, 'loaded');
  assert.equal(result.database.projects[0].chapters[0].body, 'Saved chapter.');
});

test('preserves the exact unreadable storage string for recovery instead of discarding it', () => {
  const raw = '{broken saved project JSON';
  const result = storage.loadDatabase(raw, defaults);
  assert.equal(result.status, 'corrupt');
  assert.equal(result.recoveryRaw, raw);
  assert.match(result.error, /JSON/);
  assert.equal(result.database.projects.length, 0);
});

test('detects structurally invalid saved project collections', () => {
  const result = storage.loadDatabase(JSON.stringify({ projects: [{ id: 'p1', chapters: {} }] }), defaults);
  assert.equal(result.status, 'corrupt');
  assert.match(result.error, /invalid chapter list/);
  const duplicate = storage.loadDatabase(JSON.stringify({ projects: [{ id: 'p1', chapters: [] }, { id: 'p1', chapters: [] }] }), defaults);
  assert.match(duplicate.error, /duplicate project IDs/);
});

test('normalizes legacy string chapters without losing their text', () => {
  const result = storage.loadDatabase(JSON.stringify({ projects: [{ id: 'p1', chapters: ['Legacy saved words'] }] }), defaults);
  assert.equal(result.status, 'loaded');
  assert.equal(result.database.projects[0].chapters[0].title, 'Chapter 1');
  assert.equal(result.database.projects[0].chapters[0].body, 'Legacy saved words');
});

test('reports inaccessible browser storage separately from corrupt data', () => {
  const result = storage.loadDatabase(null, defaults, new Error('Storage denied'));
  assert.equal(result.status, 'unavailable');
  assert.match(result.error, /Storage denied/);
  assert.equal(result.recoveryRaw, null);
});

test('normalizes numeric legacy project IDs and preserves the active project', () => {
  const saved = { active: 42, projects: [{ id: 42, title: 'Legacy numeric ID', chapters: [] }] };
  const result = storage.loadDatabase(JSON.stringify(saved), defaults);
  assert.equal(result.status, 'loaded');
  assert.equal(result.database.projects[0].id, '42');
  assert.equal(result.database.active, '42');
});
