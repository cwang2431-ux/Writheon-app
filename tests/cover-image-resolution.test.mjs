import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('cover artwork import preserves enough source pixels for supported large trim sizes', () => {
  const start = html.indexOf('function loadCoverImage(input)');
  const end = html.indexOf('\nfunction renderCoverArtwork()', start);
  assert.notEqual(start, -1, 'cover image importer must exist');
  assert.notEqual(end, -1, 'cover renderer must follow importer');
  const importer = html.slice(start, end);

  assert.match(importer, /3300\/Math\.max\(img\.width,img\.height\)/,
    'do not cap source artwork at 1800 px: 8.5 × 11 in at 300 PPI needs 3300 px on its long edge');
  assert.doesNotMatch(importer, /1800\/Math\.max\(img\.width,img\.height\)/,
    'the old 1800 px cap downsampled larger print artwork below its potential print resolution');
  assert.match(importer, /Math\.min\(1,/,
    'never upscale a smaller imported image and falsely imply added detail');
});
