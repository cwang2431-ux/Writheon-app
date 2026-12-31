import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const helper=html.match(/function getCoverSpineTextGuidance\(platform,pages\)\{[\s\S]*?\n\}/)?.[0];
assert.ok(helper,'publisher spine-text guidance helper must exist');
const context={};
vm.runInNewContext(helper,context);
const guidance=context.getCoverSpineTextGuidance;

test('KDP paperback blocks spine text below 79 pages',()=>{
 const result=guidance('Amazon KDP',78);
 assert.equal(result.allowed,false);
 assert.match(result.message,/below 79 interior pages/);
});

test('KDP paperback allows spine text from 79 pages with the correct safe-area warning',()=>{
 const result=guidance('Amazon KDP',79);
 assert.equal(result.allowed,true);
 assert.equal(result.draftAllowed,false,'the draft exporter waits for the conservative 80-page threshold');
 assert.match(result.message,/0\.0625 in from both spine edges/);
 assert.equal(guidance('Amazon KDP',80).draftAllowed,true);
});

test('Lulu retail distribution warns about its 100-page spine-text threshold without overblocking other channels',()=>{
 const result=guidance('Lulu',90);
 assert.equal(result.allowed,null);
 assert.equal(result.draftAllowed,false,'the Lulu draft exporter suppresses spine text below 100 pages');
 assert.match(result.message,/retail distribution requires at least 100 pages/);
 assert.equal(guidance('Lulu',100).draftAllowed,true);
});

test('the paperback calculator stores and displays publisher spine-text guidance',()=>{
 assert.match(html,/const spineGuidance=getCoverSpineTextGuidance\(platform,pages\)/);
 assert.match(html,/spineTextAllowed:spineGuidance\.allowed/);
 assert.match(html,/Spine text guidance: '\+spineGuidance\.message/);
});

test('the full-wrap PDF exporter uses the saved publisher-specific spine-text gate',()=>{
 const core=fs.readFileSync(new URL('../writheon-core-1.5.0.js',import.meta.url),'utf8');
 assert.ok(core.includes('calc.spineTextDraftAllowed===true'));
 assert.ok(!core.includes('calc.spineWidthInches>=0.25&&pages>=80'));
});

test('full-wrap audit and UI status record whether spine text was included or suppressed',()=>{
 const core=fs.readFileSync(new URL('../writheon-core-1.5.0.js',import.meta.url),'utf8');
 assert.ok(core.includes('spineTextIncluded:result.spineTextIncluded'));
 assert.ok(core.includes('Automatic spine text was '));
 assert.ok(core.includes('spineTextIncluded:result.spineTextIncluded,certified:false'));
});
