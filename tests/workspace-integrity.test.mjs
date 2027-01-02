import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = readFileSync(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

function matches(text, regex) {
  return [...text.matchAll(regex)].map(match => match[1]);
}

test('every navigation workspace resolves to a page section', () => {
  const navigationPages = matches(html, /data-page="([^"]+)"/g);
  const pageSections = new Set(matches(html, /id="page-([^"]+)"/g));
  assert.ok(navigationPages.length > 0, 'navigation should expose workspace destinations');
  assert.equal(new Set(navigationPages).size, navigationPages.length, 'navigation page keys must be unique');
  const missing = [...new Set(navigationPages)].filter(page => !pageSections.has(page));
  assert.deepEqual(missing, [], 'every navigation destination must have a matching page section');
});

test('main document has no duplicate element IDs', () => {
  const ids = matches(html, /\bid="([^"]+)"/g);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, [], 'duplicate IDs can break navigation and control targeting');
});

test('every inline click handler calls a registered application function', () => {
  const handlers = matches(html, /\bonclick="([^"]*)"/g);
  const called = new Set(handlers.flatMap(handler =>
    matches(handler, /(?:^|[^\w.$])([A-Za-z_$][\w$]*)\s*\(/g)
  ));
  const sources = html + '\n' + core;
  const registered = new Set([
    ...matches(sources, /(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g),
    ...matches(sources, /window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?function\b/g),
    ...matches(sources, /window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g)
  ]);
  // Also recognize explicit window aliases to already-declared functions, e.g.
  // window.w15RenderSystem = render. This verifies the alias target exists
  // rather than treating every assignment as a valid handler.
  const aliases = [...sources.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=\s*([A-Za-z_$][\w$]*)\s*;/g)];
  for (const [, publicName, targetName] of aliases) {
    if (registered.has(targetName)) registered.add(publicName);
  }
  const browserBuiltins = new Set([
    'alert','confirm','prompt','setTimeout','clearTimeout','setInterval','clearInterval',
    'requestAnimationFrame','cancelAnimationFrame','parseInt','parseFloat','encodeURIComponent',
    'decodeURIComponent','isNaN','Number','String','Boolean','Array','Object','JSON','Math',
    'Date','Promise','URL','Blob','File','Map','Set','RegExp'
  ]);
  const unresolved = [...called].filter(name => !registered.has(name) && !browserBuiltins.has(name));
  assert.deepEqual(unresolved, [], 'inline controls must not reference missing application handlers');
});
