import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../writheon-progress-1.0.0.js',import.meta.url),'utf8');
const scope={};
vm.runInNewContext(source,{globalThis:scope,window:undefined});
const progress=scope.WritheonProgress;

test('chapter batch planner uses variable batch counts and preserves the target word total',()=>{
 for(const target of [350,800,1200,2400,3600,4800,7200]){
  const plan=progress.planChapterBatches(target,1200);
  assert.equal(plan.targetWords,target);
  assert.equal(plan.totalBatches,Math.max(1,Math.ceil(target/1200)));
  assert.equal(plan.batchTargets.reduce((sum,n)=>sum+n,0),target);
  assert.ok(plan.batchTargets.every(n=>n>0&&n<=1200));
 }
 assert.equal(progress.planChapterBatches(800).totalBatches,1);
 assert.equal(progress.planChapterBatches(2400).totalBatches,2);
 assert.equal(progress.planChapterBatches(4800).totalBatches,4);
});

test('chapter progress counts only saved batches and does not invent in-flight completion',()=>{
 const state=progress.chapterProgress({body:'saved first batch',generation:{status:'in-progress',completedBatches:1,totalBatches:4}});
 assert.equal(state.percent,25);
 assert.equal(state.completedBatches,1);
 assert.equal(state.totalBatches,4);
 assert.equal(state.status,'in-progress');
});

test('manuscript progress is weighted by chapter targets and recognizes partial chapters',()=>{
 const result=progress.manuscriptProgress([
  {targetWords:1000,body:'chapter one',generation:{status:'completed',completedBatches:2,totalBatches:2}},
  {targetWords:3000,body:'partial',generation:{status:'interrupted',completedBatches:1,totalBatches:3}}
 ]);
 assert.equal(result.totalChapters,2);
 assert.equal(result.completedChapters,1);
 assert.equal(result.completedBatches,3);
 assert.equal(result.totalBatches,5);
 assert.equal(result.percent,50);
});

test('project stage progress uses verified completed stages only',()=>{
 const result=progress.projectStageProgress([{status:'completed'},{status:'needs-review'},{status:'pending'}]);
 assert.equal(result.percent,33);
 assert.equal(result.completedStages,1);
 assert.equal(result.totalStages,3);
});

test('manuscript word-limit check includes existing chapters and replaces the edited chapter count',()=>{
 const project={wordTarget:30000,production:{maximumWords:30000},chapters:[{body:Array(29990).fill('word').join(' ')},{body:'old chapter words'}]};
 const exact=progress.checkManuscriptWordLimit(project,1,Array(10).fill('new').join(' '));
 assert.equal(exact.projectedWords,30000);assert.equal(exact.allowed,true);assert.equal(exact.remainingWords,7);
 const over=progress.checkManuscriptWordLimit(project,1,Array(11).fill('new').join(' '));
 assert.equal(over.projectedWords,30001);assert.equal(over.allowed,false);
});

test('manuscript word-limit check enforces the absolute 30000-word ceiling and handles empty projects',()=>{
 const project={wordTarget:45000,production:{maximumWords:45000},chapters:[{body:'one two'}]};
 const result=progress.checkManuscriptWordLimit(project,0,'one two three');
 assert.equal(result.maximumWords,30000);assert.equal(result.projectedWords,3);assert.equal(result.allowed,true);
 const full={wordTarget:30000,chapters:[{body:Array(30000).fill('x').join(' ')}]};
 assert.equal(progress.checkManuscriptWordLimit(full,0,Array(30001).fill('x').join(' ')).allowed,false);
 assert.equal(progress.checkManuscriptWordLimit({chapters:[]},0,'new words').projectedWords,2);
});

test('manuscript budget includes saved front and back matter when calculating remaining words',()=>{\n const project={wordTarget:30000,chapters:[{body:Array(29995).fill('chapter').join(' ')}],sections:{preface:{body:'one two three four five'}}};\n const result=progress.checkManuscriptWordLimit(project,0,Array(29995).fill('chapter').join(' '));\n assert.equal(result.projectedWords,30000);assert.equal(result.sectionWords,5);assert.equal(result.remainingWords,0);assert.equal(result.allowed,true);\n assert.equal(progress.checkManuscriptWordLimit(project,0,Array(29996).fill('chapter').join(' ')).allowed,false);\n});
