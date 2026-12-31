import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('offline User Guide accurately distinguishes verified DOCX/EPUB exports from proof-only PDF',()=>{
  assert.match(html,/Writheon checks the generated package structure and CRC integrity before requesting a browser download/);
  assert.match(html,/DOCX uses Georgia 12\.5 pt with 16\.5 pt line spacing/);
  assert.match(html,/EPUB uses Georgia 12\.5 pt with 1\.32 line height/);
  assert.match(html,/PDF renderer is proof-only, with unembedded fonts and limited layout/);
  assert.doesNotMatch(html,/does not certify KDP-ready DOCX, EPUB or print PDF/);
});
