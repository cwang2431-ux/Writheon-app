import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('async function autoGeneratePlannedMatter(){');
const end=html.indexOf('async function startPromptAutoPilot(){',start);
assert.ok(start>=0&&end>start,'checkpointed matter generator must be present');
const source=html.slice(start,end);

function makeProject(overrides={}){
 return {
  title:'Test Book',
  type:'Nonfiction book',
  audience:'General readers',
  purpose:'Explain the topic clearly',
  tone:'Clear and practical',
  wordTarget:1000,
  production:{
   maximumWords:1000,
   pipeline:{
    matter:{
     plannedSections:['introduction','conclusion'],
     sectionBudgets:{introduction:60,conclusion:60},
     completedSections:[],
     status:'pending'
    }
   }
  },
  promptPlan:{front_matter:['titlePage','introduction'],back_matter:['conclusion']},
  chapters:[{title:'Chapter One',outline:'The key ideas',body:'Chapter one contains saved material.'}],
  sections:{},
  ...overrides
 };
}
function harness(p,response='Generated section text.',pause=false){
 let saves=0,calls=[];
 const sandbox={
  project:()=>p,
  words:value=>(String(value||'').trim().match(/\S+/g)||[]).length,
  persist:()=>{saves++;},
  promptStatus:()=>{},
  promptPauseRequested:pause,
  promptChat:async(messages)=>{calls.push(messages);return typeof response==='function'?response(messages,calls.length):response;}
 };
 vm.runInNewContext(source+'\nglobalThis.runMatter=autoGeneratePlannedMatter;',sandbox);
 return {run:()=>sandbox.runMatter(),calls:()=>calls,saves:()=>saves,project:p};
}

test('Prompt-to-Publish generates only planned introduction and conclusion sections with saved checkpoints',async()=>{
 const h=harness(makeProject(),messages=>messages[1].content.includes('Section: Introduction')?'Introduction content saved.':'Conclusion content saved.');
 const result=await h.run();
 assert.equal(result.ok,true);
 assert.equal(result.completed,2);
 assert.equal(h.project.sections.introduction.body,'Introduction content saved.');
 assert.equal(h.project.sections.conclusion.body,'Conclusion content saved.');
 assert.equal(h.project.production.pipeline.matter.status,'complete');
 assert.equal(h.saves()>=4,true);
});

test('Prompt-to-Publish never overwrites a section already written by the author',async()=>{
 const p=makeProject({sections:{introduction:{body:'Karl wrote this introduction himself.'}}});
 const h=harness(p,'New conclusion content.');
 const result=await h.run();
 assert.equal(result.ok,true);
 assert.equal(h.project.sections.introduction.body,'Karl wrote this introduction himself.');
 assert.equal(h.project.sections.conclusion.body,'New conclusion content.');
 assert.equal(h.calls().length,1);
});

test('Prompt-to-Publish pauses between planned sections and preserves the checkpoint',async()=>{
 const h=harness(makeProject(),'Generated section text.',true);
 const result=await h.run();
 assert.equal(result.paused,true);
 assert.equal(result.ok,false);
 assert.equal(h.project.production.pipeline.matter.status,'paused');
 assert.equal(h.calls().length,0);
});

test('Prompt-to-Publish refuses to save a section that still exceeds its word allocation',async()=>{
 const p=makeProject({
  wordTarget:5,
  production:{maximumWords:5,pipeline:{matter:{plannedSections:['introduction'],sectionBudgets:{introduction:20},completedSections:[],status:'pending'}}},
  promptPlan:{front_matter:['introduction'],back_matter:[]},
  chapters:[{title:'Chapter One',body:'one two three four'}]
 });
 const h=harness(p,(messages)=>messages[0].content.startsWith('Edit the supplied')?'still too many words':'this section has more than one word');
 await assert.rejects(h.run(),/exceeded its 1-word allocation/);
 assert.equal(h.project.sections.introduction,undefined);
 assert.equal(h.project.chapters[0].body,'one two three four');
 assert.equal(h.calls().length,2);
});

test('Prompt-to-Publish does not fabricate chapter sections when none were planned',async()=>{
 const p=makeProject({
  production:{maximumWords:1000,pipeline:{}},
  promptPlan:{front_matter:['titlePage','copyright'],back_matter:[]}
 });
 const h=harness(p);
 const result=await h.run();
 assert.equal(result.ok,true);
 assert.equal(result.notRequired,true);
 assert.equal(h.calls().length,0);
 assert.equal(h.project.production.pipeline.matter.status,'not-required');
});

test('Prompt-to-Publish waits until all chapters are saved before generating front/back matter',async()=>{
 const p=makeProject({chapters:[{title:'Chapter One',body:''}]});
 const h=harness(p);
 await assert.rejects(h.run(),/until every planned chapter has been drafted and saved/);
 assert.equal(h.calls().length,0);
});

test('Prompt-to-Publish reserves word budget for planned introduction and conclusion sections',()=>{
 const planStart=html.indexOf('async function planFromPrompt()');
 const planEnd=html.indexOf('async function startPromptAutoPilot()',planStart);
 const plan=html.slice(planStart,planEnd);
 assert.match(plan,/const plannedMatterSections=/);
 assert.match(plan,/const matterBudget=/);
 assert.match(plan,/const chapterBudget=cap-matterBudget/);
 assert.match(plan,/chapterBudget<data\.chapters\.length/);
 assert.match(plan,/matterSectionBudgets/);
});

test('AutoPilot continues from copyediting into planned matter and stops at a human design checkpoint',()=>{
 const autoStart=html.indexOf('async function startPromptAutoPilot(){');
 const autoEnd=html.indexOf('function pausePromptAutoPilot',autoStart);
 const autopilot=html.slice(autoStart,autoEnd);
 assert.match(autopilot,/await autoGeneratePlannedMatter\(\)/);
 assert.match(autopilot,/nextHumanCheckpoint='book-design-and-cover-review'/);
 assert.match(autopilot,/Writheon has not certified or submitted the book/);
});

test('Prompt Studio keeps AutoPilot resumable while planned introduction or conclusion sections remain',()=>{
 assert.match(html,/needsMatter=missingMatter\.length>0/);
 assert.match(html,/Continue planned book sections/);
 assert.match(html,/planned introduction\/conclusion section\(s\) remaining/);
});
