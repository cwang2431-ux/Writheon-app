import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('manual cover text layers expose, restore and render italic styling', () => {
  assert.match(html, /id="w15LayerStyle"[^>]*onchange="w15UpdateSelectedLayer\(\)"/,
    'layer editor must expose a style control wired to the update handler');
  assert.match(html, /<option value="normal">Upright<\/option><option value="italic">Italic<\/option>/,
    'style control must offer upright and italic choices');
  assert.match(core, /if\(\$\('w15LayerStyle'\)\)\$\('w15LayerStyle'\)\.value=layer\.style==='italic'\?'italic':'normal'/,
    'selecting a layer must restore saved style and default older layers to upright');
  assert.match(core, /layer\.style=\$\('w15LayerStyle'\)\?\.value==='italic'\?'italic':'normal'/,
    'editing a layer must persist selected style');
  assert.match(core, /ctx\.font=\(layer\.style==='italic'\?'italic ':' '\)\+\(layer\.weight==='bold'/,
    'pointer hit testing must measure italic text with matching font metrics');
  assert.match(core, /x\.font=\(layer\.style==='italic'\?'italic ':' '\)\+\(layer\.weight==='bold'/,
    'canvas renderer must apply saved italic styling');
});
