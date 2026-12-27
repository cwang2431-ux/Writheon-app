import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { base64UrlEncode } from '../cloudflare-groq-gateway/web-push.js';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function freePort() {
  const server = net.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

function startWrangler(port, persistDir, token, origin) {
  const child = spawn('npx', [
    '--yes','wrangler@4.177.0','dev','--local','--ip','127.0.0.1','--port',String(port),
    '--persist-to',persistDir,
    '--var','GROQ_API_KEY:local-test-key',
    '--var','WRITHEON_GATEWAY_TOKEN:'+token,
    '--var','ALLOWED_ORIGINS:'+origin,
    '--config','cloudflare-groq-gateway/wrangler.toml'
  ], { cwd:process.cwd(), stdio:['ignore','pipe','pipe'], env:process.env, detached:true });
  let output = '';
  const collect = chunk => { output = (output + chunk.toString()).slice(-30000); };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  return { child, get output() { return output; }, base:'http://127.0.0.1:'+port };
}

async function stopWrangler(server) {
  if (!server) return;
  const child = server.child;
  if (child.exitCode === null) {
    try { process.kill(-child.pid,'SIGTERM'); } catch { child.kill('SIGTERM'); }
    const exited = await Promise.race([
      new Promise(resolve => child.once('exit',resolve)),
      sleep(5000).then(() => false)
    ]);
    if (exited === false) {
      try { process.kill(-child.pid,'SIGKILL'); } catch { child.kill('SIGKILL'); }
      await Promise.race([new Promise(resolve => child.once('exit',resolve)),sleep(2000)]);
    }
  }
}

async function waitForReady(server, headers) {
  let lastError = '';
  for (let attempt=0; attempt<60; attempt++) {
    if (server.child.exitCode !== null) {
      throw new Error('Wrangler exited before becoming ready.\n'+server.output);
    }
    try {
      const response = await fetch(server.base+'/api/tasks', {
        headers, signal:AbortSignal.timeout(5000)
      });
      const data = await response.json().catch(()=>({}));
      if (response.ok && Array.isArray(data.tasks)) return;
      lastError = JSON.stringify(data);
    } catch (error) { lastError = error.message; }
    await sleep(500);
  }
  throw new Error('Wrangler local Worker did not become ready. '+lastError+'\n'+server.output);
}

function requestFor(server, headers) {
  return async (path, method='GET', body) => {
    const response = await fetch(server.base+path, {
      method,
      headers: body === undefined ? headers : {...headers,'Content-Type':'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal:AbortSignal.timeout(5000)
    });
    return { response, data:await response.json().catch(()=>({})) };
  };
}

test('SQLite Durable Object task records survive a Wrangler process restart', { timeout:120000 }, async () => {
  const persistDir = await mkdtemp(join(tmpdir(),'writheon-do-persist-'));
  const token = 'local-durable-object-test-token';
  const origin = 'https://writheon.example';
  const headers = { Origin:origin, 'X-Writheon-Token':token };
  let server = null;

  try {
    server = startWrangler(await freePort(),persistDir,token,origin);
    await waitForReady(server,headers);
    let request = requestFor(server,headers);

    const receiver = await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
    const pushSubscription = {
      endpoint:'https://fcm.googleapis.com/fcm/send/local-persistence-test',
      expirationTime:null,
      keys:{
        p256dh:base64UrlEncode(new Uint8Array(await crypto.subtle.exportKey('raw',receiver.publicKey))),
        auth:base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)))
      }
    };
    const registered = await request('/api/push/subscriptions','POST',pushSubscription);
    assert.equal(registered.response.status,201,JSON.stringify(registered.data));
    const subscriptionId = registered.data.subscription.id;
    assert.match(subscriptionId,/^[a-f0-9]{32}$/);
    const pushStatus = await request('/api/push/status');
    assert.equal(pushStatus.response.status,200);
    assert.equal(pushStatus.data.subscriptions,1);

    const payload = { model:'openai/gpt-oss-120b', messages:[{role:'user',content:'Local durable storage test only.'}] };
    const submission = { idempotencyKey:'local-do-test-0001', type:'groq.chat.completion', payload, maxAttempts:2, delayMs:120000 };
    const created = await request('/api/tasks','POST',submission);
    assert.equal(created.response.status,202,JSON.stringify(created.data));
    assert.equal(created.data.task.status,'queued');
    assert.equal(created.data.task.idempotencyKey,submission.idempotencyKey);
    const id = created.data.task.id;

    const byKey = await request('/api/tasks/by-key/'+submission.idempotencyKey);
    assert.equal(byKey.response.status,200);
    assert.equal(byKey.data.task.id,id);

    const duplicate = await request('/api/tasks','POST',submission);
    assert.equal(duplicate.response.status,200);
    assert.equal(duplicate.data.deduplicated,true);
    assert.equal(duplicate.data.task.id,id);

    const listed = await request('/api/tasks');
    assert.ok(listed.data.tasks.some(task=>task.id===id&&task.status==='queued'));

    const cancelled = await request('/api/tasks/'+id+'/cancel','POST',{});
    assert.equal(cancelled.response.status,200,JSON.stringify(cancelled.data));
    assert.equal(cancelled.data.task.status,'cancelled');
    const queuedPush = await request('/api/push/status');
    assert.equal(queuedPush.response.status,200);
    assert.ok(Object.values(queuedPush.data.deliveries||{}).reduce((sum,count)=>sum+count,0)>=1,'terminal task should create a durable push delivery record');

    await stopWrangler(server);
    server = null;

    // A fresh Wrangler process must read the exact same SQLite-backed task record.
    server = startWrangler(await freePort(),persistDir,token,origin);
    await waitForReady(server,headers);
    request = requestFor(server,headers);

    const afterRestart = await request('/api/tasks/'+id);
    assert.equal(afterRestart.response.status,200,JSON.stringify(afterRestart.data));
    assert.equal(afterRestart.data.task.id,id);
    assert.equal(afterRestart.data.task.idempotencyKey,submission.idempotencyKey);
    assert.equal(afterRestart.data.task.status,'cancelled');

    const recoveredByKey = await request('/api/tasks/by-key/'+submission.idempotencyKey);
    assert.equal(recoveredByKey.response.status,200);
    assert.equal(recoveredByKey.data.task.id,id);
    assert.equal(recoveredByKey.data.task.status,'cancelled');
    const persistedSubscriptions = await request('/api/push/subscriptions');
    assert.equal(persistedSubscriptions.response.status,200);
    assert.equal(persistedSubscriptions.data.subscriptions.length,1);
    assert.equal(persistedSubscriptions.data.subscriptions[0].id,subscriptionId);
    const removed = await request('/api/push/subscriptions/'+subscriptionId,'DELETE');
    assert.equal(removed.response.status,200);
    const afterRemoval = await request('/api/push/status');
    assert.equal(afterRemoval.data.subscriptions,0);
  } finally {
    await stopWrangler(server);
    await rm(persistDir,{recursive:true,force:true});
  }
});
