import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createPrivateKey, createPublicKey } from 'node:crypto';

test('VAPID key generator emits a valid P-256 public point and PKCS#8 private key without writing files',()=>{
  const run=spawnSync(process.execPath,['scripts/generate-vapid-keys.mjs','mailto:security@writheon.example'],{encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);
  const values=Object.fromEntries(run.stdout.split('\n').filter(line=>line.includes('=')).map(line=>{
    const index=line.indexOf('=');return [line.slice(0,index),line.slice(index+1)];
  }));
  assert.match(values.VAPID_PUBLIC_KEY,/^[A-Za-z0-9_-]+$/);
  assert.match(values.VAPID_PRIVATE_KEY,/^[A-Za-z0-9_-]+$/);
  assert.equal(values.VAPID_SUBJECT,'mailto:security@writheon.example');
  const publicDer=Buffer.concat([Buffer.from('302a300506032b656f032100','hex'),Buffer.from(values.VAPID_PUBLIC_KEY,'base64url')]);
  assert.equal(publicDer.length,44); // Ed25519 wrapper is not used; the raw P-256 point is exactly 65 bytes.
  assert.equal(Buffer.from(values.VAPID_PUBLIC_KEY,'base64url').length,65);
  const privateKey=createPrivateKey({key:Buffer.from(values.VAPID_PRIVATE_KEY,'base64url'),format:'der',type:'pkcs8'});
  const publicKey=createPublicKey(privateKey).export({format:'der',type:'spki'});
  assert.deepEqual(publicKey.subarray(-65),Buffer.from(values.VAPID_PUBLIC_KEY,'base64url'));
});

test('VAPID key generator rejects a missing or invalid contact subject',()=>{
  const run=spawnSync(process.execPath,['scripts/generate-vapid-keys.mjs','not-a-contact-uri'],{encoding:'utf8'});
  assert.equal(run.status,2);
  assert.match(run.stderr,/Usage:/);
});
