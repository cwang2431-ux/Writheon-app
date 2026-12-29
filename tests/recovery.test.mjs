import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../writheon-recovery-1.0.0.js',import.meta.url),'utf8');
const scope={};
vm.runInNewContext(source,{globalThis:scope,window:undefined});
const recovery=scope.WritheonRecovery;

test('diagnoses network interruption and provides checkpoint recovery steps',()=>{
 const result=recovery.diagnose(new Error('Network connection failed: offline'),'chapter generation');
 assert.equal(result.code,'network');
 assert.equal(result.action,'resume');
 assert.ok(result.steps.some(step=>/reconnect/i.test(step)));
 assert.ok(result.steps.some(step=>/checkpoint/i.test(step)));
});

test('diagnoses authentication and directs the user to connection settings',()=>{
 const result=recovery.diagnose('Provider returned HTTP 401: invalid API key','AI request');
 assert.equal(result.code,'authentication');
 assert.equal(result.action,'settings');
 assert.ok(result.steps.some(step=>/Test AI connection/i.test(step)));
});

test('diagnoses rate limits without recommending repeated retries',()=>{
 const result=recovery.diagnose('Provider capacity limit (HTTP 429)','chapter generation');
 assert.equal(result.code,'rate-limit');
 assert.equal(result.action,'resume');
 assert.ok(result.steps.some(step=>/Do not repeatedly submit/i.test(step)));
});

test('diagnoses context limits and explains how to reduce the request',()=>{
 const result=recovery.diagnose('Model context/token capacity reached','chapter generation');
 assert.equal(result.code,'context-limit');
 assert.equal(result.action,'writer');
 assert.ok(result.steps.some(step=>/reduce the chapter target/i.test(step)));
});

test('diagnoses storage failures and prioritizes backup before clearing data',()=>{
 const result=recovery.diagnose('QuotaExceededError: storage quota exceeded','project save');
 assert.equal(result.code,'storage');
 assert.equal(result.action,'backup');
 assert.ok(result.steps[0].includes('Do not clear browser data'));
});

test('preserves actionable fallback guidance for unknown errors',()=>{
 const result=recovery.diagnose('Unexpected operation failure','application');
 assert.equal(result.code,'unknown');
 assert.equal(result.action,'system');
 assert.ok(result.steps.length>=3);
});
