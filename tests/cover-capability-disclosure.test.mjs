import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function section(id) {
  const start = html.indexOf(`id="page-${id}"`);
  assert.notEqual(start, -1, `missing page-${id}`);
  const next = html.indexOf('<section', start + 8);
  return html.slice(start, next === -1 ? undefined : next);
}

test('Cover Studio accurately discloses current front-cover composition limits', () => {
  const cover = section('cover');
  assert.match(cover, /front-cover PNG/i, 'describe the current front-cover output');
  assert.match(cover, /full-wrap|print-ready|spine/i, 'surface the distinction from a complete print wrap');
});

test('manual Design Studio does not present itself as a complete layered editor', () => {
  const studio = section('designStudio');
  assert.match(studio, /initial editable canvas/i);
  assert.match(studio, /not yet the full layered professional editor/i);
});

test('print-wrap workflow distinguishes validation from an exported preview', () => {
  const source = html.toLowerCase();
  assert.match(source, /spine/i);
  assert.match(source, /back.cover/i);
  assert.match(source, /print.ready/i);
});
