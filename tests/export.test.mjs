import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../writheon-export-1.6.0.js', import.meta.url), 'utf8');
const context = vm.createContext({ TextEncoder, TextDecoder, Uint8Array, DataView, Blob, setTimeout, URL });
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
  for (const value of ['application/epub+zip','META-INF/container.xml','OEBPS/package.opf','OEBPS/nav.xhtml','OEBPS/toc.ncx','OEBPS/text/chapter-1.xhtml','<spine toc="ncx">','xml:lang="en-US"','<dc:language>en-US</dc:language>','<package xmlns="http://www.idpf.org/2007/opf" xmlns:dcterms="http://purl.org/dc/terms/" version="3.0" unique-identifier="bookid" xml:lang="en-US">','<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en-US">','Chapter One','navPoint id="navPoint-1" playOrder="1"','<content src="text/chapter-1.xhtml"/>']) assert.ok(archiveText.includes(value), 'EPUB contains '+value);
});

test('EPUB OPF uses a valid author-supplied ISBN and includes publisher/copyright metadata',async()=>{
 const profile={isbn:'978-0-306-40615-7',publisherName:'Example Press',copyrightYear:'2026'};
 const blob=engine.epub({...sample,publishingProfile:profile});
 const result=await engine.verifyPackage(blob,'epub');
 assert.equal(result.ok,true,JSON.stringify(result));
 const archiveText=new TextDecoder().decode(new Uint8Array(await blob.arrayBuffer()));
 for(const value of ['<dc:identifier id="bookid">9780306406157</dc:identifier>','<dc:publisher>Example Press</dc:publisher>','<dc:date>2026</dc:date>','scheme="onix:codelist5">15</meta>','<meta name="dtb:uid" content="9780306406157"']) assert.ok(archiveText.includes(value),'EPUB metadata contains '+value);
});
test('EPUB OPF uses a valid author-supplied ISBN and includes publisher/copyright metadata',async()=>{
 const profile={isbn:'978-0-306-40615-7',publisherName:'Example Press',copyrightYear:'2026'};
 const blob=engine.epub({...sample,publishingProfile:profile});
 const result=await engine.verifyPackage(blob,'epub');
 assert.equal(result.ok,true,JSON.stringify(result));
 const archiveText=new TextDecoder().decode(new Uint8Array(await blob.arrayBuffer()));
 for(const value of ['<dc:identifier id="bookid">9780306406157</dc:identifier>','<dc:publisher>Example Press</dc:publisher>','<dc:date>2026</dc:date>','scheme="onix:codelist5">15</meta>','<meta name="dtb:uid" content="9780306406157"']) assert.ok(archiveText.includes(value),'EPUB metadata contains '+value);
});
test('EPUB embeds saved front-cover artwork as a cover-image manifest item and first spine page',async()=>{
 const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/f5sAAAAASUVORK5CYII=';
 const blob=engine.epub({...sample,cover:{imageData:png}});
 const result=await engine.verifyPackage(blob,'epub');
 assert.equal(result.ok,true,JSON.stringify(result));
 const archiveText=new TextDecoder().decode(new Uint8Array(await blob.arrayBuffer()));
 for(const value of ['OEBPS/images/cover.png','OEBPS/cover.xhtml','properties="cover-image"','<itemref idref="cover-page"/>','<img src="images/cover.png"']) assert.ok(archiveText.includes(value),'EPUB contains '+value);
});
test('document export rejects an empty manuscript instead of producing a misleading file', () => {
  assert.throws(() => engine.docx({ title: 'Empty', author: 'Author', chapters: [], sections: {} }), /Add manuscript text/);
  assert.throws(() => engine.epub({ title: 'Empty', author: 'Author', chapters: [], sections: {} }), /Add manuscript text/);
});

test('DOCX and EPUB packages pass full directory, required-part and CRC verification', async () => {
  const docx = await engine.verifyPackage(engine.docx(sample), 'docx');
  const epub = await engine.verifyPackage(engine.epub(sample), 'epub');
  assert.equal(docx.ok, true, JSON.stringify(docx));
  assert.equal(docx.format, 'docx');
  assert.ok(docx.entryCount >= 6);
  assert.ok(docx.checks.includes('document-body'));
  assert.equal(epub.ok, true, JSON.stringify(epub));
  assert.equal(epub.format, 'epub');
  assert.ok(epub.entryCount >= 7);
  assert.ok(epub.checks.includes('mimetype-first'));
  assert.ok(epub.checks.includes('dcterms-namespace'));
  assert.ok(epub.checks.includes('manifest-resources-present'));
});

test('package verifier detects modified document data using CRC integrity checks', async () => {
  const original = engine.docx(sample);
  const bytes = new Uint8Array(await original.arrayBuffer());
  const marker = new TextEncoder().encode('Chapter One');
  let offset = -1;
  outer: for (let i = 0; i <= bytes.length - marker.length; i++) {
    for (let j = 0; j < marker.length; j++) if (bytes[i + j] !== marker[j]) continue outer;
    offset = i; break;
  }
  assert.ok(offset >= 0, 'sample chapter title exists in the DOCX archive');
  bytes[offset] ^= 1;
  const result = await engine.verifyPackage(new Blob([bytes]), 'docx');
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'entry-crc-mismatch');
});

test('package verifier rejects unsupported formats and malformed archives', async () => {
  const valid = engine.docx(sample);
  assert.equal((await engine.verifyPackage(valid, 'pdf')).reason, 'unsupported-format');
  assert.equal((await engine.verifyPackage(new Blob(['not a zip']), 'docx')).ok, false);
});

test('DOCX and EPUB exports use Writheon’s Georgia 12.5 pt and 16.5 pt default manuscript typography',async()=>{
 const docx=await engine.verifyPackage(engine.docx(sample),'docx');
 const epub=await engine.verifyPackage(engine.epub(sample),'epub');
 assert.equal(docx.ok,true,JSON.stringify(docx));
 assert.equal(epub.ok,true,JSON.stringify(epub));
 for(const check of ['default-font-georgia','default-font-size-12-5pt','default-line-spacing-16-5pt']){
  assert.ok(docx.checks.includes(check),'DOCX verification includes '+check);
  assert.ok(epub.checks.includes(check),'EPUB verification includes '+check);
 }
});

test('verified export APIs withhold download until package structure and CRC checks pass',async()=>{
 const docx=await engine.docxVerified(sample);
 const epub=await engine.epubVerified(sample);
 assert.equal(docx.verification.ok,true,JSON.stringify(docx.verification));
 assert.equal(epub.verification.ok,true,JSON.stringify(epub.verification));
 assert.equal(docx.verification.format,'docx');
 assert.equal(epub.verification.format,'epub');
 assert.ok(docx.verification.checks.includes('default-line-spacing-16-5pt'));
 assert.ok(epub.verification.checks.includes('default-line-spacing-16-5pt'));
});
