import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('manual cover text layers expose, restore and render independent shadow presets', () => {
  assert.match(html, /id="w15LayerShadow"[^>]*onchange="w15UpdateSelectedLayer\(\)"/,
    'shadow control must be wired to the selected-layer update handler');
  assert.match(html, /<option value="none">None<\/option><option value="soft" selected>Soft<\/option><option value="strong">Strong<\/option>/,
    'shadow control must offer none, soft and strong presets');
  assert.match(core, /if\(\$\('w15LayerShadow'\)\)\$\('w15LayerShadow'\)\.value=\['none','soft','strong'\]\.includes\(layer\.shadow\)\?layer\.shadow:'soft'/,
    'selecting a layer must restore its preset and default older designs to soft');
  assert.match(core, /layer\.shadow=\['none','soft','strong'\]\.includes\(\$\('w15LayerShadow'\)\?\.value\)\?\$\('w15LayerShadow'\)\.value:'soft'/,
    'editing a layer must persist only supported shadow presets');
  assert.match(core, /x\.shadowColor=layer\.shadow==='none'\?'rgba\(0,0,0,0\)'/,
    'renderer must disable shadow when none is selected');
  assert.match(core, /x\.shadowBlur=layer\.shadow==='none'\?0:size\*\(layer\.shadow==='strong'\?\.18:\.07\)/,
    'renderer must apply the selected shadow strength');
});
