#!/usr/bin/env node
// Generate Web Push VAPID key material locally. Nothing is written to disk.
import { generateKeyPairSync } from 'node:crypto';

const subject = process.argv[2] || '';
if (!(subject.startsWith('mailto:') || subject.startsWith('https://'))) {
  process.stderr.write('Usage: node scripts/generate-vapid-keys.mjs mailto:you@example.com\n');
  process.exit(2);
}
const pair = generateKeyPairSync('ec', {
  namedCurve: 'prime256v1',
  publicKeyEncoding: { type: 'spki', format: 'der' },
  privateKeyEncoding: { type: 'pkcs8', format: 'der' }
});
const publicDer = pair.publicKey;
const publicPoint = publicDer.subarray(publicDer.length - 65);
if (publicPoint.length !== 65 || publicPoint[0] !== 4) throw new Error('Unexpected P-256 public key encoding.');
const encode = value => Buffer.from(value).toString('base64url');
process.stdout.write([
  'VAPID_PUBLIC_KEY=' + encode(publicPoint),
  'VAPID_PRIVATE_KEY=' + encode(pair.privateKey),
  'VAPID_SUBJECT=' + subject,
  '',
  'Store VAPID_PRIVATE_KEY only as a Cloudflare Worker secret. Do not commit it or put it in browser settings.',
  'The private key is PKCS#8 DER encoded and base64url encoded for Writheon.',
  ''
].join('\n'));
