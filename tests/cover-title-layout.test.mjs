import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Cover Studio wraps long titles and scales typography to the canvas', () => {
  const wrapStart = html.indexOf('function w15WrapCanvasText(');
  const drawStart = html.indexOf('function renderCoverArtwork()', wrapStart);
  const drawEnd = html.indexOf('\nfunction downloadCoverArtwork()', drawStart);
  assert.notEqual(wrapStart, -1, 'cover text wrapping helper must exist');
  assert.notEqual(drawStart, -1, 'cover artwork renderer must exist');
  assert.notEqual(drawEnd, -1, 'cover artwork renderer must have a clear end');
  const source = html.slice(wrapStart, drawEnd);

  assert.match(source, /measureText\(candidate\)\.width>maxWidth/,
    'title wrapping must use measured rendered text width');
  assert.match(source, /maxLines=3/,
    'long title layout must be bounded to avoid uncontrolled overflow');
  assert.match(source, /Math\.min\(92,Math\.max\(34,c\.width\*\.058\)\)/,
    'title typography must scale with the actual canvas width');
  assert.match(source, /titleY=c\.height\*\.68/,
    'title placement must be derived from canvas dimensions');
  assert.match(source, /lines\.forEach/,
    'wrapped title lines must all be rendered');
});
