import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function freePort() {
  const server = net.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('Wrangler local runtime persists task records in the SQLite Durable Object', { timeout: 90000 }, async () => {
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const token = 'local-durable-object-test-token';
  const origin = 'https://writheon.example';
  const child = spawn('npx', [
    '--yes','wrangler@4.177.0','dev','--local','--ip','127.0.0.1','--port',String(port),
    '--var','GROQ_API_KEY:local-test-key',
    '--var','WRITHEON_GATEWAY_TOKEN:'+token,
    '--var','ALLOWED_ORIGINS:'+origin,
    '--config','cloudflare-groq-gateway/wrangler.toml'
  ], { cwd: process.cwd(), stdio:['ignore','pipe','pipe'], env:process.env, detached:true });

  let output = '';
  child.stdout.on('data', chunk => { output += chunk.toString(); });
  child.stderr.on('data', chunk => { output += chunk.toString(); });
  const headers = { 'Origin':origin, 'X-Writheon-Token':token };
  const request = async (path, method='GET', body) => {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? headers : {...headers,'Content-Type':'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal:AbortSignal.timeout(5000)
    });
    return { response, data:await response.json().catch(()=>({})) };
  };

  try {
    let ready = false;
    let lastError = '';
    for (let attempt=0; attempt<60; attempt++) {
      if (child.exitCode !== null) throw new Error('Wrangler exited before becoming ready.\n' + output);
      try {
        const result = await request('/api/tasks');
        if (result.response.ok && Array.isArray(result.data.tasks)) { ready=true; break; }
        lastError = JSON.stringify(result.data);
      } catch (error) { lastError = error.message; }
      await sleep(500);
    }
    assert.equal(ready,true,'Wrangler local Worker did not become ready. '+lastError+'\n'+output);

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

    const readBack = await request('/api/tasks/'+id);
    assert.equal(readBack.response.status,200);
    assert.equal(readBack.data.task.status,'cancelled');
  } finally {
    try { process.kill(-child.pid,'SIGTERM'); } catch { child.kill('SIGTERM'); }
    await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(5000)]);
  }
});
