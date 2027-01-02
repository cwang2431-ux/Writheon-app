import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('manual cover text layers expose and persist bounded line spacing', () => {
  assert.match(html, /id="w15LayerSpacing"[^>]*min="80" max="200"/,
    'line spacing control must have a bounded 80–200 percent range');
  assert.match(core, /if\(\$\('w15LayerSpacing'\)\)\$\('w15LayerSpacing'\)\.value=Math\.max\(80,Math\.min\(200,Number\(layer\.lineSpacing\)\|\|112\)\)/,
    'selecting a layer must restore saved line spacing and default old layers to 112 percent');
  assert.match(core, /layer\.lineSpacing=Math\.max\(80,Math\.min\(200,Number\(\$\('w15LayerSpacing'\)\?\.value\)\|\|112\)\)/,
    'editing a layer must persist bounded line spacing');
  assert.match(core, /height=size\+\(Math\.max\(0,lines\.length-1\)\*size\*\(Math\.max\(80,Math\.min\(200,Number\(layer\.lineSpacing\)\|\|112\)\/100\)\)\)/,
    'pointer hit testing must use the actual line spacing');
  assert.match(core, /let lineHeight=size\*\(Math\.max\(80,Math\.min\(200,Number\(layer\.lineSpacing\)\|\|112\)\/100\)\)/,
    'canvas renderer must use the saved line spacing');
});
