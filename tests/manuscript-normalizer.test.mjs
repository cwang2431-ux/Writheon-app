import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../writheon-manuscript-normalizer-1.0.0.js',import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(source,context);
const normalizer=context.WritheonManuscriptNormalizer;
test('normalizes editor HTML without requiring browser DOM APIs',()=>{
 const doc=normalizer.normalize('<article><h1>Title</h1><p>One <strong>bold</strong> sentence.</p></article>');
 assert.equal(doc.type,'document');
 assert.equal(doc.children[0].tag,'ARTICLE');
 const blocks=normalizer.blocks(doc);
 assert.equal(blocks[0].type,'section-start');
 assert.equal(blocks[1].type,'heading');
 assert.equal(blocks[1].level,1);
 assert.equal(blocks[2].type,'paragraph');
 assert.deepEqual(Array.from(blocks[2].runs,r=>r.text),['One ','bold',' sentence.']);
 assert.equal(blocks[2].runs[1].marks.bold,true);
});
test('preserves headings, paragraphs, lists, quotations and inline emphasis as semantic nodes',()=>{
 const doc=normalizer.normalize('<h2>Section</h2><p><em>Italic</em> and <u>underlined</u>.</p><ul><li>First</li><li>Second</li></ul><blockquote><p>Quoted text</p></blockquote>');
 const blocks=normalizer.blocks(doc);
 assert.deepEqual(Array.from(blocks,b=>b.type),['heading','paragraph','list-item','list-item','blockquote']);
 assert.equal(blocks[1].runs[0].marks.italic,true);
 assert.equal(blocks[1].runs[2].marks.underline,true);
 assert.equal(blocks[4].runs[0].text,'Quoted text');
});
test('retains approved editor data attributes and safe inline alignment only',()=>{
 const doc=normalizer.normalize('<p data-section="dedication" onclick="evil()" style="text-align:center;color:red;font-weight:bold">Text</p>');
 const p=doc.children[0];
 assert.equal(p.attrs['data-section'],'dedication');
 assert.equal(p.attrs.onclick,undefined);
 assert.deepEqual({...p.attrs.style},{'text-align':'center','font-weight':'bold'});
});
test('drops executable script and style content and ignores unsupported elements',()=>{
 const doc=normalizer.normalize('<p>Before</p><script>alert(1)</script><iframe>unsafe</iframe><p>After</p>');
 const blocks=normalizer.blocks(doc);
 assert.equal(blocks.length,2);
 assert.equal(blocks[0].runs[0].text,'Before');
 assert.equal(blocks[1].runs[0].text,'After');
});
test('decodes common and numeric HTML entities without interpreting decoded markup as tags',()=>{
 const doc=normalizer.normalize('<p>A &amp; B &#8212; &#x27; &lt;safe&gt;</p>');
 const blocks=normalizer.blocks(doc);
 assert.equal(blocks[0].runs.map(r=>r.text).join(''),'A & B — \' <safe>');
});

test('retains article boundaries so print layout can begin each section on a new page',()=>{
 const doc=normalizer.normalize('<article><p>First section</p></article><article><p>Second section</p></article>');
 const blocks=normalizer.blocks(doc);
 assert.deepEqual(Array.from(blocks,b=>b.type),['section-start','paragraph','section-start','paragraph']);
});
