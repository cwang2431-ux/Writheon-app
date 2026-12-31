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

const completionHelper=html.match(/function extractChatCompletionText\(response,maxTokens=5000\)\{[\s\S]*?return text\.trim\(\);\}/)?.[0];
assert.ok(completionHelper,'Prompt-to-Publishing exposes a testable final-text parser');
function parseCompletion(response,maxTokens=5000){
 const context={};
 vm.runInNewContext(completionHelper,context);
 return context.extractChatCompletionText(response,maxTokens);
}
test('completion parser accepts standard string and text-block responses',()=>{
 assert.equal(parseCompletion({choices:[{message:{content:'  Ready  '},finish_reason:'stop'}]}),'Ready');
 assert.equal(parseCompletion({choices:[{message:{content:[{type:'text',text:'Plan '},{type:'text',text:'ready'}]},finish_reason:'stop'}]}),'Plan ready');
});
test('completion-limit responses produce an actionable error, not a generic empty-text message',()=>{
 assert.throws(()=>parseCompletion({choices:[{message:{content:null,reasoning:'must not be exposed'},finish_reason:'length'}]},128),/128-token completion limit/);
});
test('tool-call and filtered responses explain why no final text is available',()=>{
 assert.throws(()=>parseCompletion({choices:[{message:{content:null},finish_reason:'tool_calls'}]},128),/tool call instead of plain text/);
 assert.throws(()=>parseCompletion({choices:[{message:{content:null},finish_reason:'content_filter'}]},128),/filtered this response/);
});
test('the configured GPT-OSS model is the Groq-hosted model ID, not a direct OpenAI API route',()=>{
 assert.match(html,/id="modelId" value="openai\\/gpt-oss-120b"/);
 assert.match(html,/not <code>openai\\/gpt-oss-120120b<\\/code>/);
 assert.match(html,/api\\.groq\\.com\\/openai\\/v1\\/chat\\/completions/);
 assert.doesNotMatch(html,/https:\\/\\/api\\.openai\\.com\\/v1/);
});
