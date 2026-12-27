import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
import { TextEncoder, TextDecoder } from 'node:util';

const source = await readFile(new URL('../writheon-export-1.6.0.js', import.meta.url), 'utf8');
const context = vm.createContext({ TextEncoder, TextDecoder, Uint8Array, DataView, Blob, setTimeout, URL });
vm.runInContext(source, context);

const sample = {
  title: 'Writheon EPUBCheck CI Fixture',
  language: 'en-US',
  author: 'Writheon Automated Test',
  design: { trim: '6 × 9 in' },
  sections: {
    copyright: { body: 'Automated conformance fixture. Not for publication.' },
    dedication: { body: 'For reliable publishing workflows.' }
  },
  chapters: [
    { title: 'Validation Chapter', body: 'This chapter exists to exercise the EPUB 3 package, navigation, XHTML, metadata, and resource references.' }
  ],
  sources: []
};

const epub = context.WritheonExport.epub(sample);
await writeFile('/tmp/writheon-epubcheck-fixture.epub', Buffer.from(await epub.arrayBuffer()));
