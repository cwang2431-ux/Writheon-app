import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('manual cover text layers expose and persist regular or bold font weight', () => {
  assert.match(html, /id="w15LayerWeight"[^>]*onchange="w15UpdateSelectedLayer\(\)"/,
    'layer editor must expose a font-weight control wired to the update handler');
  assert.match(html, /<option value="normal">Regular<\/option><option value="bold">Bold<\/option>/,
    'font-weight control must offer explicit regular and bold choices');
  assert.match(core, /if\(\$\('w15LayerWeight'\)\)\$\('w15LayerWeight'\)\.value=layer\.weight==='bold'\?'bold':'normal'/,
    'selecting a layer must restore its saved font weight');
  assert.match(core, /layer\.weight=\$\('w15LayerWeight'\)\?\.value==='bold'\?'bold':'normal'/,
    'editing a layer must persist the selected font weight');
  assert.match(core, /x\.font=\(layer\.weight==='bold'\?'bold ':' '\)\+size\+'px Georgia,serif'/,
    'cover renderer must apply the saved font weight');
});
