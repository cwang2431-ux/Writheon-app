import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('both Writheon dictation entry points request explicit secure-context microphone permission',()=>{
  assert.match(html,/async function requestWritheonMicrophone\(status\)/);
  assert.match(html,/if\(!window\.isSecureContext\)/);
  assert.match(html,/navigator\.mediaDevices\.getUserMedia\(\{audio:true\}\)/);
  assert.match(html,/stream\.getTracks\(\)\.forEach\(track=>track\.stop\(\)\)/);
  const guide=html.slice(html.indexOf('async function guideListen()'),html.indexOf('function cleanChapterOutput'));
  const dict=html.slice(html.indexOf('let activeDictation=null;'),html.indexOf('function esc('));
  assert.match(guide,/await requestWritheonMicrophone\(status\)/);
  assert.match(guide,/rec\.start\(\)/);
  assert.match(dict,/async function dictate\(\)/);
  assert.match(dict,/await requestWritheonMicrophone\(status\)/);
  assert.match(dict,/rec\.start\(\)/);
});

test('dictation retains visible permission-denied and keyboard/type fallback guidance',()=>{
  assert.match(html,/Microphone permission was not granted or the microphone could not start/);
  assert.match(html,/Use your Android keyboard microphone or type instead/);
  assert.match(html,/Allow microphone access in Chrome site settings and Android app permissions/);
});
