import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const guide=fs.readFileSync(new URL('../USER_GUIDE.md',import.meta.url),'utf8');

test('offline User Guide accurately distinguishes verified DOCX/EPUB exports from proof-only PDF',()=>{
  assert.match(html,/Writheon checks the generated package structure and CRC integrity before requesting a browser download/);
  assert.match(html,/DOCX uses Georgia 12\.5 pt with 16\.5 pt line spacing/);
  assert.match(html,/EPUB uses Georgia 12\.5 pt with 1\.32 line height/);
  assert.match(html,/PDF renderer is proof-only, with unembedded fonts and limited layout/);
  assert.doesNotMatch(html,/does not certify KDP-ready DOCX, EPUB or print PDF/);
  assert.match(guide,/layered front-cover Design Studio and structurally verified DOCX\/EPUB exports/);
  assert.match(guide,/Canva connection is owner-confirmed as an existing feature to preserve/);
  assert.match(guide,/## Android access and installation status/);
  assert.match(html,/const FINAL_HOME_ICON_APPROVED=true/);
  assert.match(html,/assets\/writheon-logo-master\.png/);
  assert.match(guide,/approved 500 × 500 Writheon logo/);
  assert.match(guide,/installable PWA preview/);
  assert.doesNotMatch(guide,/does not include a complete layered cover editor.*production EPUB\/DOCX engine/);
});
