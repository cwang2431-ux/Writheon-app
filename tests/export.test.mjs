import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../writheon-export-1.6.0.js', import.meta.url), 'utf8');
const context = vm.createContext({ TextEncoder, Uint8Array, DataView, Blob, setTimeout, URL });
vm.runInContext(source, context);
const engine = context.WritheonExport;
const sample = {
  title: 'A & B: A New Book',
  language: 'US English',
  author: 'Author Name',
  design: { trim: '6 × 9 in' },
  sections: { dedication: { body: 'For everyone\nwho kept going.' }, copyright: { body: 'Copyright belongs to the author.' } },
  chapters: [{ title: 'Chapter One', body: 'First paragraph.\n\nSecond paragraph.' }],
  sources: [{ author: 'Researcher', title: 'A Source', publisher: 'Publisher', date: '2026', url: 'https://example.test' }]
};

test('DOCX export creates a valid stored ZIP package with editable Word document parts', async () => {
  const blob = engine.docx(sample);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(new DataView(bytes.buffer).getUint32(0, true), 0x04034b50);
  const archiveText = new TextDecoder().decode(bytes);
  for (const value of ['[Content_Types].xml','word/document.xml','word/styles.xml','A &amp; B: A New Book','Chapter One','Sources and References']) assert.ok(archiveText.includes(value), 'DOCX contains '+value);
});

test('EPUB export creates an EPUB 3 package with required mimetype, navigation, spine and XHTML content', async () => {
  const blob = engine.epub(sample);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.equal(new DataView(bytes.buffer).getUint32(0, true), 0x04034b50);
  const archiveText = new TextDecoder().decode(bytes);
  for (const value of ['application/epub+zip','META-INF/container.xml','OEBPS/package.opf','OEBPS/nav.xhtml','OEBPS/text/chapter-1.xhtml','<spine>','xml:lang="en-US"','<dc:language>en-US</dc:language>','Chapter One']) assert.ok(archiveText.includes(value), 'EPUB contains '+value);
});

test('document export rejects an empty manuscript instead of producing a misleading file', () => {
  assert.throws(() => engine.docx({ title: 'Empty', author: 'Author', chapters: [], sections: {} }), /Add manuscript text/);
  assert.throws(() => engine.epub({ title: 'Empty', author: 'Author', chapters: [], sections: {} }), /Add manuscript text/);
});
