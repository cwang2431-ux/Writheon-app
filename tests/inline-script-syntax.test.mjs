import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('all inline application scripts parse before the browser loads Writheon',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const scripts=[...html.matchAll(/<script(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)<\\/script>/gi)];
  assert.ok(scripts.length>0,'at least one inline application script is present');
  scripts.forEach((match,index)=>{
    assert.doesNotThrow(()=>new vm.Script(match[1],{filename:'index.html:inline-script-'+index}),'inline script '+index+' must be valid JavaScript');
  });
});
