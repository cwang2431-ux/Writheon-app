import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('manual cover text layers expose, persist and render bounded opacity', () => {
  assert.match(html, /id="w15LayerOpacity"[^>]*min="0" max="100"/,
    'opacity control must offer a 0–100 percent range');
  assert.match(core, /if\(\$\('w15LayerOpacity'\)\)\$\('w15LayerOpacity'\)\.value=Math\.max\(0,Math\.min\(100,Number\(layer\.opacity\?\?100\)\)\)/,
    'selecting a layer must restore opacity and default old layers to fully opaque');
  assert.match(core, /layer\.opacity=Math\.max\(0,Math\.min\(100,Number\(\$\('w15LayerOpacity'\)\?\.value\?\?100\)\)\)/,
    'editing a layer must persist bounded opacity');
  assert.match(core, /x\.globalAlpha=Math\.max\(0,Math\.min\(100,Number\(layer\.opacity\?\?100\)\)\)\/100/,
    'renderer must apply opacity to the selected text layer');
  assert.match(core, /x\.globalAlpha=1;\}\);x\.restore\(\)/,
    'renderer must reset alpha after each layer to prevent opacity leaking to other layers');
});
