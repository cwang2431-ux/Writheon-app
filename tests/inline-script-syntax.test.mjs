import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('all inline application scripts parse before the browser loads Writheon',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)]
    .filter(match=>!/\bsrc=/i.test(match[0].slice(0,match[0].indexOf('>'))));
  assert.ok(scripts.length>0,'at least one inline application script is present');
  scripts.forEach((match,index)=>{
    try { new vm.Script(match[1],{filename:'index.html:inline-script-'+index}); }
    catch(error) { assert.fail('inline script '+index+' failed to parse: '+error.stack); }
  });
});
