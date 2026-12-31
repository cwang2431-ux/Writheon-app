import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const helper="function getAIModel(task='writing'){const ai=db.ai||{},overrides=ai.taskModels||{},override=String(overrides[task]||'').trim();return override||String(ai.model||'openai/gpt-oss-120b').trim()||'openai/gpt-oss-120b';}";
assert.ok(html.includes(helper),'the app exposes the tested task-model selector');

function choose(ai,task){
 const context={db:{ai}};
 vm.runInNewContext(helper,context);
 return context.getAIModel(task);
}

test('task-specific model overrides take precedence and are trimmed',()=>{
 assert.equal(choose({model:'default-model',taskModels:{planning:'  planner-model  '}},'planning'),'planner-model');
});
test('blank or missing task overrides fall back to the saved default model',()=>{
 assert.equal(choose({model:'default-model',taskModels:{editing:' '}},'editing'),'default-model');
 assert.equal(choose({model:'default-model',taskModels:{}},'cover'),'default-model');
});
test('model settings expose one optional override for each supported task category',()=>{
 for(const id of ['modelPlanning','modelWriting','modelEditing','modelSections','modelCover'])assert.ok(html.includes('id="'+id+'"'),id+' setting exists');
 assert.match(html,/taskFields=\{planning:'modelPlanning',writing:'modelWriting',editing:'modelEditing',sections:'modelSections',cover:'modelCover'\}/);
 assert.match(html,/modelOverrides=db\.ai\.taskModels\|\|\{\}/);
});
test('AI request routes use the matching task model rather than the global model',()=>{
 for(const task of ['planning','writing','editing','sections','cover'])assert.ok(html.includes("getAIModel('"+task+"')"),task+' model routing exists');
 assert.match(html,/model:getAIModel\('planning'\)/);
 assert.match(html,/model:getAIModel\('sections'\)/);
 assert.match(html,/model:getAIModel\('cover'\)/);
 assert.match(html,/model:getAIModel\('editing'\)/);
});


const endpointHelper=html.match(/function aiEndpoint\(path\)\{[\s\S]*?return path;\}/)?.[0];
assert.ok(endpointHelper,'the app exposes its gateway URL router');
function routeAI(url,mode='worker'){
 const context={db:{integrations:{aiMode:mode,gatewayUrl:url,gatewayToken:'test-token'}}};
 vm.runInNewContext(endpointHelper,context);
 return context.aiEndpoint('https://api.groq.com/openai/v1/chat/completions');
}
test('worker gateway routing removes every trailing slash before appending the API route',()=>{
 assert.equal(routeAI('https://gateway.example///'),'https://gateway.example/api/groq/openai/v1/chat/completions');
 assert.equal(routeAI('https://gateway.example/'),'https://gateway.example/api/groq/openai/v1/chat/completions');
});
test('direct mode keeps the provider URL unchanged',()=>{
 assert.equal(routeAI('https://gateway.example///','direct'),'https://api.groq.com/openai/v1/chat/completions');
});
test('saved gateway URL normalization removes repeated trailing slashes',()=>{
 assert.ok(html.includes(".trim().replace(/\\/+$/,'')"),'gateway URL save path strips all trailing slashes');
});
