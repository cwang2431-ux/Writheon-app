(function(root){
'use strict';
function planChapterBatches(targetWords,maxBatchWords=1200){
 const target=Math.max(1,Math.floor(Number(targetWords)||1));
 const ceiling=Math.max(300,Math.min(1500,Math.floor(Number(maxBatchWords)||1200)));
 const total=Math.max(1,Math.ceil(target/ceiling));
 const base=Math.floor(target/total),remainder=target%total;
 const targets=Array.from({length:total},(_,i)=>base+(i<remainder?1:0));
 return {targetWords:target,maxBatchWords:ceiling,totalBatches:total,batchTargets:targets};
}
function chapterProgress(chapter){
 const body=String(chapter?.body||'').trim(),generation=chapter?.generation;
 if(generation&&Number.isFinite(Number(generation.totalBatches))&&Number(generation.totalBatches)>0){
  const total=Math.max(1,Number(generation.totalBatches)),done=Math.max(0,Math.min(total,Number(generation.completedBatches)||0));
  return {status:String(generation.status||'queued'),completedBatches:done,totalBatches:total,percent:Math.round(done/total*100),hasSavedText:!!body};
 }
 return {status:body?'drafted':'not-started',completedBatches:body?1:0,totalBatches:1,percent:body?100:0,hasSavedText:!!body};
}
function manuscriptProgress(chapters){
 const list=Array.isArray(chapters)?chapters:[];if(!list.length)return {percent:0,completedChapters:0,totalChapters:0,completedBatches:0,totalBatches:0};
 let weighted=0,weightTotal=0,completedChapters=0,completedBatches=0,totalBatches=0;
 for(const chapter of list){
  const state=chapterProgress(chapter),weight=Math.max(1,Number(chapter?.targetWords)||1);
  weighted+=state.percent*weight;weightTotal+=weight;
  if(state.percent===100)completedChapters++;
  completedBatches+=state.completedBatches;totalBatches+=state.totalBatches;
 }
 return {percent:Math.round(weighted/weightTotal),completedChapters,totalChapters:list.length,completedBatches,totalBatches};
}
function countWords(text){return String(text||'').trim()?(String(text).trim().match(/\S+/g)||[]).length:0;}
function checkManuscriptWordLimit(project,chapterIndex,candidateBody){
 const chapters=Array.isArray(project?.chapters)?project.chapters:[],cap=Math.min(30000,Math.max(1,Number(project?.production?.maximumWords||project?.wordTarget||30000)||30000));
 const currentWords=chapters.reduce((sum,chapter)=>sum+countWords(chapter?.body),0),sectionWords=Object.values(project?.sections||{}).reduce((sum,section)=>sum+countWords(section?.body),0),oldBody=countWords(chapters[chapterIndex]?.body),candidateWords=countWords(candidateBody),projectedWords=currentWords+sectionWords-oldBody+candidateWords;
 return {allowed:projectedWords<=cap,maximumWords:cap,currentWords,sectionWords,previousChapterWords:oldBody,candidateChapterWords:candidateWords,projectedWords,remainingWords:Math.max(0,cap-currentWords-sectionWords)};
}
function projectStageProgress(stages){
 const list=Array.isArray(stages)?stages:[],completed=list.filter(x=>x?.status==='completed').length;
 return {percent:list.length?Math.round(completed/list.length*100):0,completedStages:completed,totalStages:list.length};
}
root.WritheonProgress=Object.freeze({planChapterBatches,chapterProgress,manuscriptProgress,projectStageProgress,checkManuscriptWordLimit});
})(typeof window!=='undefined'?window:globalThis);
