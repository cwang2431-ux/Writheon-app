/* Writheon 1.5.0 — Offline-first orchestration and publishing-control foundation.
   This module extends the 1.4.0 project schema additively. It does not claim complete
   platform certification, full cover-editor parity, or production PDF/EPUB export. */
(()=>{
'use strict';
const VERSION='1.5.0';
const STAGES=[
 {id:'brief',label:'Project brief and publishing destination',page:'promptStudio',kind:'brief'},
 {id:'plan',label:'Book plan and structure',page:'director',kind:'plan'},
 {id:'characters',label:'Character Personality and Character Bible',page:'characters',kind:'characters'},
 {id:'narrative',label:'POV and Narrative Architecture',page:'narrative',kind:'narrative'},
 {id:'manuscript',label:'Manuscript writing',page:'writer',kind:'manuscript'},
 {id:'frontback',label:'Front matter, back matter and book sections',page:'parts',kind:'attest'},
 {id:'editing',label:'Editing, revision and continuity review',page:'manuscript',kind:'attest'},
 {id:'interior',label:'Interior design and formatting',page:'design',kind:'attest'},
 {id:'pagination',label:'Complete-book pagination and interior review',page:'design',kind:'attest'},
 {id:'cover',label:'Cover design after final pagination',page:'designStudio',kind:'cover'},
 {id:'quality',label:'Final QAC publishing compliance',page:'quality',kind:'quality'},
 {id:'export',label:'Final production and export',page:'export',kind:'export'}
];
const RULES=[
 {id:'kdp-pb-cover-pdf',platform:'Amazon KDP',product:'Paperback',area:'Cover',requirement:'Single PDF containing back cover, spine and front cover; one continuous cover image.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201953020',verified:'2026-12-24'},
 {id:'kdp-pb-bleed',platform:'Amazon KDP',product:'Paperback',area:'Cover',requirement:'0.125 in (3.2 mm) bleed on top, bottom and outside edges; preserve safe text placement.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201953020',verified:'2026-12-24'},
 {id:'kdp-pb-resolution',platform:'Amazon KDP',product:'Paperback',area:'Cover and interior images',requirement:'Minimum 300 DPI effective image resolution at final placed size.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'kdp-pb-fonts',platform:'Amazon KDP',product:'Paperback',area:'Interior and cover',requirement:'Embed fonts in submitted files; flatten transparent objects/layers as required for submission.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'kdp-pb-minfont',platform:'Amazon KDP',product:'Paperback',area:'Interior',requirement:'Minimum interior font size 7 pt (verify special content and current rules).',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'kdp-pb-gutter',platform:'Amazon KDP',product:'Paperback',area:'Interior margins',requirement:'Minimum gutter by page count: 24–150: 0.375 in; 151–300: 0.5 in; 301–500: 0.625 in; 501–700: 0.75 in; 701–828: 0.875 in. Outside margins depend on bleed.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'kdp-pb-spinetext',platform:'Amazon KDP',product:'Paperback',area:'Spine',requirement:'Spine text requires at least 79 pages; confirm current template and product-specific eligibility.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201953020',verified:'2026-12-24'},
 {id:'kdp-hc-cover',platform:'Amazon KDP',product:'Hardcover',area:'Cover',requirement:'Single PDF including back, spine, front and case wrap; dimensions must come from the KDP template/calculator for the exact specifications.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/GDTKFJPNQCBTMRV6',verified:'2026-12-24'},
 {id:'kdp-hc-wrap',platform:'Amazon KDP',product:'Hardcover',area:'Cover',requirement:'Cover background wrap and safe zones differ from paperback; use the current hardcover template, hinge, wrap and barcode zones.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/GDTKFJPNQCBTMRV6',verified:'2026-12-24'},
 {id:'kdp-hc-interior',platform:'Amazon KDP',product:'Hardcover',area:'Interior',requirement:'Separate interior manuscript and full cover file; trim, margins, bleed and page-count rules apply.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/GKYZRXFBZH2LDXAK',verified:'2026-12-24'},
 {id:'kdp-kindle-cover',platform:'Amazon KDP',product:'Kindle ebook',area:'Marketing cover',requirement:'Accepted JPEG, PNG, non-animated GIF or TIFF; recommended 2560 px high × 1600 px wide; RGB recommended; 300 DPI recommended. Do not upscale a low-resolution image and claim quality.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G6GTK3T3NUHKLEFX',verified:'2026-12-24'},
 {id:'kdp-kindle-dimensions',platform:'Amazon KDP',product:'Kindle ebook',area:'Marketing cover',requirement:'At least 500 px on longest side, no more than 10,000 px per side, max 50 MB, valid non-corrupt image; recommended 2560 × 1600 px portrait ratio.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G6GTK3T3NUHKLEFX',verified:'2026-12-24'},
 {id:'kdp-pb-file',platform:'Amazon KDP',product:'Paperback',area:'Manuscript file',requirement:'Bleed interiors require PDF; no-bleed manuscripts accept listed formats including PDF, DOC, DOCX, RTF, HTML or TXT. Confirm current upload rules.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'kdp-file-limits',platform:'Amazon KDP',product:'Print',area:'Files',requirement:'File-size, font embedding, image embedding, flattening and unsupported object restrictions apply; recheck the official submission guidelines before export.',status:'official-cached',source:'https://kdp.amazon.com/en_US/help/topic/G201857950',verified:'2026-12-24'},
 {id:'ingram-cover-resolution',platform:'IngramSpark',product:'Print books',area:'Cover',requirement:'Starter guide specifies 300 PPI cover artwork, CMYK, 0.125 in bleed, and a PDF using the current Lightning Source cover template. Confirm latest account/product template and PDF preset.',status:'official-cached-review-required',source:'https://www.ingramspark.com/hubfs/downloads/file-creation-guide.pdf',verified:'2026-12-24'},
 {id:'ingram-ebook-files',platform:'IngramSpark',product:'Ebook',area:'Interior and cover',requirement:'Ebook submission uses an EPUB interior and separate front-cover JPG. Current IngramSpark guidance describes EPUB 2 or 3, a 100 MB maximum, an internal cover image, matching title/author metadata, and no print page numbers. Confirm the current account upload specification and retailer-specific acceptance.',status:'official-cached-review-required',source:'https://www.ingramspark.com/plan-your-book/ebooks',verified:'2026-12-30'},
 {id:'ingram-ebook-isbn',platform:'IngramSpark',product:'Ebook',area:'Metadata and rights',requirement:'An ebook edition requires its own ISBN distinct from print editions. Confirm ISBN ownership, territories, rights and retailer availability in the current account before submission.',status:'official-cached-review-required',source:'https://www.ingramspark.com/plan-your-book/ebooks',verified:'2026-12-30'},
 {id:'ingram-cover-safety',platform:'IngramSpark',product:'Print books',area:'Cover',requirement:'Starter guide recommends 0.25 in type safety, with spine text safety depending on spine width; do not infer spine dimensions without the current template.',status:'official-cached-review-required',source:'https://www.ingramspark.com/hubfs/downloads/file-creation-guide.pdf',verified:'2026-12-24'},
 {id:'lulu-interior-pdf',platform:'Lulu',product:'Print books',area:'Interior',requirement:'Single-page-layout PDF including all interior pages; embed fonts, flatten transparency, use applicable page size/bleed, avoid trim/bleed marks and password protection.',status:'official-cached',source:'https://help.lulu.com/en/support/solutions/articles/64000255519-print-ready-pdf-requirements',verified:'2026-12-24'},
 {id:'lulu-ebook-epub',platform:'Lulu',product:'Ebook',area:'File validation',requirement:'Retail-distribution ebooks must be EPUB and are checked against EPUB 3.3; run EPUBCheck v5. Use a complete sequential navigation/NCX table of contents and verify UTF-8/UTF-16 text encoding.',status:'official-cached-review-required',source:'https://help.lulu.com/en/support/solutions/articles/64000255463',verified:'2026-12-30'},
 {id:'lulu-ebook-content',platform:'Lulu',product:'Ebook',area:'Content and metadata',requirement:'Retail EPUBs require accurate title, subtitle, author, copyright date and ebook ISBN metadata; images must be RGB and readable. Interactive/fillable elements, invalid links, truncated or obscured content can cause rejection. Confirm current content rules and retailer policies.',status:'official-cached-review-required',source:'https://help.lulu.com/en/support/solutions/articles/64000255463',verified:'2026-12-30'},
 {id:'lulu-interior-images',platform:'Lulu',product:'Print books',area:'Interior images',requirement:'Images should be 300 PPI; the cited Lulu guidance sets 600 PPI as the upper limit. Confirm current product-specific guidance.',status:'official-cached',source:'https://help.lulu.com/en/support/solutions/articles/64000255519-print-ready-pdf-requirements',verified:'2026-12-24'},
 {id:'lulu-cover-pdf',platform:'Lulu',product:'Print books',area:'Cover',requirement:'Single-page integrated-spread PDF with back cover, spine and front cover; use the current custom template generated for binding, paper, trim and final page count.',status:'official-cached',source:'https://help.lulu.com/en/support/solutions/articles/64000282777-upload-your-cover-file',verified:'2026-12-24'},
 {id:'lulu-cover-safety',platform:'Lulu',product:'Print books',area:'Cover',requirement:'Cited print-cover guidance specifies 300–600 PPI images, embedded fonts, flattened transparency, 0.125 in bleed and product-dependent safety margins.',status:'official-cached',source:'https://help.lulu.com/en/support/solutions/articles/64000282777-upload-your-cover-file',verified:'2026-12-24'},
 {id:'lulu-distribution-files',platform:'Lulu',product:'Retail distribution',area:'Interior and cover',requirement:'Distribution requires separate PDF interior and PDF cover files; metadata, title/copyright pages, pagination and cover metadata must match distribution rules.',status:'official-cached',source:'https://help.lulu.com/en/support/solutions/articles/64000255462',verified:'2026-12-24'}
];
const $=id=>document.getElementById(id); const now=()=>new Date().toISOString();
function p(){return typeof project==='function'?project():null}
function persist15(){
 try{
  const database=typeof db!=='undefined'?db:window.db;
  if(!database||!Array.isArray(database.projects))return false;
  if(typeof storageRecovery!=='undefined'&&(storageRecovery?.status==='unavailable'||(storageRecovery?.status==='corrupt'&&!storageRecovery.copySaved&&!storageRecovery.downloaded)))return false;
  if(typeof persist==='function')persist();
  else{
   database.savedAt=new Date().toISOString();
   database.persistRevision=(Number(database.persistRevision)||0)+1;
   localStorage.setItem('writheon_foundation_v01',JSON.stringify(database));
  }
  const raw=localStorage.getItem('writheon_foundation_v01');
  if(!raw)return false;
  const revision=Number(database.persistRevision)||0;
  const activeId=JSON.stringify(database.active);
  const savedAt=JSON.stringify(database.savedAt);
  return raw.includes('"persistRevision":'+revision)&&raw.includes('"active":'+activeId)&&raw.includes('"savedAt":'+savedAt);
 }catch(error){
  console.error('Writheon local save verification failed:',error);
  return false;
 }
}
window.w15VerifyLocalSave=persist15;
function ensure(pj){if(!pj)return null;pj.core=pj.core||{};let c=pj.core;c.schemaVersion=VERSION;c.registry=c.registry||{};c.registry.standards=c.registry.standards||{version:'2026-12-24.1',rules:RULES,profiles:['Amazon KDP Kindle ebook','Amazon KDP Paperback','Amazon KDP Hardcover','IngramSpark Print books','Lulu Print books','Lulu Retail distribution'],lastVerifiedAt:'2026-12-24',updatePolicy:'manual-verified'};c.registry.audit=c.registry.audit||[];c.registry.dependencies=c.registry.dependencies||[];c.metadata=c.metadata&&typeof c.metadata==='object'?c.metadata:{};c.departmentNetwork=c.departmentNetwork&&typeof c.departmentNetwork==='object'?c.departmentNetwork:{sequence:0,events:[]};c.departmentNetwork.events=Array.isArray(c.departmentNetwork.events)?c.departmentNetwork.events:[];c.departmentNetwork.events.forEach(e=>{if(!Array.isArray(e.deliveries)){let legacyStatus=e.status==='recorded'?'recorded':'queued';e.deliveries=(Array.isArray(e.consumers)?e.consumers:[]).map(consumer=>({consumer,status:legacyStatus,attempts:0,claimedBy:null,leaseUntil:null,retryable:false,legacyMigration:true}));}syncDepartmentEventStatus(e);});c.workflow15=c.workflow15&&typeof c.workflow15==='object'?c.workflow15:{stages:[],current:'brief',lastUpdated:now(),completionNotified:false,exportNotified:false};if(!['manual','hybrid','automatic'].includes(c.workflow15.executionMode))c.workflow15.executionMode='manual';c.workflow15.stages=Array.isArray(c.workflow15.stages)?c.workflow15.stages:[];c.workflow15.stages=STAGES.map(s=>{let old=c.workflow15.stages.find(x=>x.id===s.id);return {...s,...(old||{}),status:old?.status||'pending'};});c.integrity=c.integrity&&typeof c.integrity==='object'?c.integrity:{};c.designStudio=c.designStudio||{orientation:'portrait',width:1600,height:2560,bg:'#17233b',textColor:'#ffffff',title:'',subtitle:'',author:'',titleSize:90,imageData:null,fit:'cover'};c.auditMeta=c.auditMeta||{qacLastRun:null,sheriffLastRun:null,chainNote:'Local append-only evidence log; not tamper-proof against device owner or browser developer tools.'};return pj}
function log(pj,type,actor,message,details={}){let c=ensure(pj)?.core;if(!c)return;let prev=c.registry.audit[0]?.id||'GENESIS';let entry={id:'evt-'+Date.now()+'-'+Math.random().toString(16).slice(2),at:now(),type,actor,message,details,previous:prev};c.registry.audit.unshift(entry);c.registry.audit=c.registry.audit.slice(0,300);let event=publishDepartmentEvent(pj,type,actor,message,{...details,auditEntryId:entry.id});if(event)event.at=entry.at;c.activity=c.activity||[];c.activity.unshift(entry);c.activity=c.activity.slice(0,300);c.changeSequence=(c.changeSequence||0)+1;}
function route(stage){return stage.page}
function activeStages(pj){ensure(pj);return pj.core.workflow15.stages.filter(s=>!(s.id==='characters'&&!/(^|[^a-z])fiction([^a-z]|$)|novel|short stor|drama|screenplay/i.test(pj.type||'')))}
function words(s){return (String(s||'').match(/\S+/g)||[]).length}
function fingerprintValue(value){let raw=JSON.stringify(value??null),hash=2166136261;for(let i=0;i<raw.length;i++){hash^=raw.charCodeAt(i);hash=Math.imul(hash,16777619)}return 'fnv1a-'+(hash>>>0).toString(16)}
function editingFingerprint(pj){return fingerprintValue({chapters:(pj.chapters||[]).map(ch=>({title:String(ch.title||''),body:String(ch.body||'')})),narrativePlan:pj.narrativePlan||{},characterBible:pj.characterBible||{},sections:pj.sections||{}})}
window.w15EditingFingerprint=editingFingerprint;
function stageCheck(pj,s){let chapters=pj.chapters||[],filled=chapters.filter(c=>String(c.body||'').trim());switch(s.kind){case'brief':return pj.title&&pj.author&&pj.type&&pj.audience&&(pj.publishingProfile?.destination&&pj.publishingProfile?.selectedOutputFormat)?{ok:true,msg:'Project identity, audience and publishing destination are recorded.'}:{ok:false,msg:'Complete the book title, author, book type, intended audience, publishing destination and product format. Use Save publishing profile (offline) if you are not using AI automation.'};case'plan':return chapters.length&&chapters.every(c=>String(c.title||'').trim())?{ok:true,msg:'A chapter structure is saved.'}:{ok:false,msg:'Create and title the chapter plan before continuing.'};case'characters':{let chars=pj.characterBible?.characters||[],report=pj.core?.characterDevelopment?.lastReview;if(!chars.length)return {ok:false,msg:'Create and save at least one Character Bible profile. This stage is optional for nonfiction projects.'};if(!report||report.fingerprint!==fingerprintValue(chars))return {ok:false,msg:'Run a fresh Character Development review after saving or changing character profiles.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve the blocking Character Development findings before completing this stage.'};return {ok:true,msg:'Character profiles have current review evidence with no blocking structural findings.'};}case'narrative':{let report=pj.core?.narrativeArchitecture?.lastReview,narrativeFingerprint=fingerprintValue({plan:pj.narrativePlan||{},chapterTitles:(pj.chapters||[]).map(ch=>String(ch.title||''))});if(!pj.narrativePlan?.pov||!pj.narrativePlan?.tense||!pj.narrativePlan?.narrator||!pj.narrativePlan?.knowledgeScope)return {ok:false,msg:'Save the point of view, narrator, tense and narrator knowledge scope.'};if(!report||report.fingerprint!==narrativeFingerprint)return {ok:false,msg:'Run a fresh Narrative Architecture review after saving or changing narrative controls or chapter titles.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve the blocking Narrative Architecture findings before completing this stage.'};return {ok:true,msg:'Narrative architecture has current review evidence with no blocking structural findings.'};}case'manuscript':return filled.length===chapters.length&&chapters.length>0?{ok:true,msg:`All ${chapters.length} planned chapters contain saved text.`}:{ok:false,msg:`${filled.length} of ${chapters.length} planned chapters contain saved text.`};case'interior':{let editingStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='editing'),editingReport=pj.core?.editing?.lastReview;if(!editingReport||editingReport.fingerprint!==editingFingerprint(pj)||!editingStage||editingStage.status!=='completed'||editingStage.userAttested!==true)return {ok:false,msg:'Complete a fresh Editing and Continuity review and record the author sign-off before starting Interior Design.'};let report=pj.core?.interiorDesign?.lastReview,fp=interiorDesignFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Interior Design review after changing specifications, manuscript content or editing sign-off.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve missing or unsupported interior specifications before confirming this stage.'};return s.userAttested?{ok:true,msg:'Current Interior Design review has no blocking specification gaps and author confirmation is recorded.'}:{ok:null,msg:'Review the Interior Design report and production checklist, then confirm the specifications.'};}case'cover':{let paginationStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='pagination');if(!paginationStage||paginationStage.status!=='completed'||paginationStage.userAttested!==true)return {ok:false,msg:'Complete and confirm the current Pagination and Proofing stage before continuing to Cover Design.'};let report=pj.core?.coverDesign?.lastReview,fp=coverDesignFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Cover Design review after changing artwork, cover settings or upstream production reports.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve blocking cover artwork or upstream production evidence issues before confirming this stage.'};return s.userAttested?{ok:true,msg:'Current Cover Design report has no blocking issues and author confirmation is recorded. This is not a print-wrap certification.'}:{ok:null,msg:'Review the Cover Design report and rights/print checklist, then confirm the front-cover composition.'};}case'quality':return hasFullPlatformQacApproval(pj.core)?{ok:true,msg:'Full platform-specific QAC validation passed.'}:{ok:false,msg:'Full platform-specific QAC validation is not yet implemented/certified in this release. The current structural baseline cannot approve publication.'};case'export':return pj.core?.integrity?.lastExport?.status==='download-requested'&&pj.core?.integrity?.lastExport?.packageVerified===true?{ok:true,msg:'A DOCX/EPUB package was generated and verified, and a browser download was requested. Confirm the file in Downloads; Writheon cannot verify the saved file.'}:{ok:false,msg:'Generate and verify a supported DOCX/EPUB package before export handover.'};case'attest':if(s.id==='frontback'){let report=pj.core?.bookSections?.lastReview,fp=bookSectionsFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Book Sections review after the latest section or project metadata change.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve blocking section placeholders or incomplete factual fields before confirming this stage.'};return s.userAttested?{ok:true,msg:'Current Book Sections report has no blocking placeholders and the author has confirmed the section review.'}:{ok:null,msg:'Review the Book Sections report and checklist, then confirm the stage.'};}if(s.id==='cover'){let report=pj.core?.coverDesign?.lastReview,fp=coverDesignFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Cover Design review after changing artwork, cover settings or upstream production reports.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve blocking cover artwork or upstream production evidence issues before confirming this stage.'};return s.userAttested?{ok:true,msg:'Current Cover Design report has no blocking issues and author confirmation is recorded. This is not a print-wrap certification.'}:{ok:null,msg:'Review the Cover Design report and rights/print checklist, then confirm the front-cover composition.'};}if(s.id==='pagination'){let interiorStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='interior');if(!interiorStage||interiorStage.status!=='completed'||interiorStage.userAttested!==true)return {ok:false,msg:'Complete and confirm the current Interior Design stage before continuing to Pagination and Proofing.'};let report=pj.core?.pagination?.lastReview,fp=paginationFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Pagination and Proofing review after the latest manuscript, section or interior-specification change.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve blocking chapter or source-section issues before confirming pagination readiness.'};return s.userAttested?{ok:true,msg:'Current Pagination and Proofing report has no blocking structural issues and author confirmation is recorded.'}:{ok:null,msg:'Review the Pagination and Proofing report and checklist, then confirm the stage.'};}if(s.id==='interior'){let report=pj.core?.interiorDesign?.lastReview,fp=interiorDesignFingerprint(pj);if(!report||report.fingerprint!==fp)return {ok:false,msg:'Run a fresh Interior Design review after changing specifications or manuscript content.'};if(report.blockingFindingCount)return {ok:false,msg:'Resolve missing or unsupported interior specifications before confirming this stage.'};return s.userAttested?{ok:true,msg:'Current Interior Design review has no blocking specification gaps and author confirmation is recorded.'}:{ok:null,msg:'Review the Interior Design report and production checklist, then confirm the specifications.'};}if(s.id==='editing'){let review=pj.core?.editing?.lastReview;if(!review||review.fingerprint!==editingFingerprint(pj))return {ok:false,msg:'Run a fresh Editing and Continuity review after the latest manuscript or narrative changes.'};return s.userAttested?{ok:true,msg:'The current Editing and Continuity report was reviewed and user confirmation is recorded.'}:{ok:null,msg:'Review the Editing and Continuity findings and checklist, then confirm. This is not an automated semantic copyedit.'};}return s.userAttested?{ok:true,msg:'User confirmed this production-stage review.'}:{ok:null,msg:'Review this stage and confirm it is complete. Writheon will retain the attestation and rerun affected checks after later changes.'};default:return {ok:false,msg:'No validation rule is registered for this stage.'}}}
window.w15CheckStage=function(stageId){let pj=p();if(!pj)return {ok:false,msg:'No active project.'};ensure(pj);let stage=activeStages(pj).find(item=>item.id===String(stageId||''));return stage?stageCheck(pj,stage):{ok:false,msg:'Unknown workflow stage.'};};
function current(pj){let a=activeStages(pj);return a.find(s=>s.status!=='completed')||null}
function pct(pj){let a=activeStages(pj);return a.length?Math.round(a.filter(s=>s.status==='completed').length/a.length*100):0}
function notify(title,msg){let el=document.createElement('div');el.className='w15-toast';el.setAttribute('role','status');el.innerHTML='<b>'+esc15(title)+'</b><div>'+esc15(msg)+'</div>';document.body.appendChild(el);setTimeout(()=>el.remove(),6500)}
function esc15(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){let pj=p();if(!pj)return;ensure(pj);if(typeof window.renderWritheonErrorPanel==='function')window.renderWritheonErrorPanel(pj);let stages=activeStages(pj),done=stages.filter(s=>s.status==='completed').length,cur=current(pj);$('sysProjectTitle').textContent=pj.title||'Untitled project';$('sysProjectStatus').textContent=cur?'Current stage: '+cur.label:'All configured stages are marked complete.';$('sysConnection').textContent=navigator.onLine?'Online · local-first':'Offline · local mode';$('sysProgressLabel').textContent=`${done} of ${stages.length} stages completed`;$('sysProgressPct').textContent=pct(pj)+'%';$('sysProgressBar').style.width=pct(pj)+'%';let manuscript=window.WritheonProgress?.manuscriptProgress(pj.chapters||[])||{percent:0,completedChapters:0,totalChapters:(pj.chapters||[]).length,completedBatches:0,totalBatches:0};let mp=$('w15ManuscriptPercent'),mb=$('w15ManuscriptBar'),md=$('w15ManuscriptDetail'),ts=$('w15CurrentTaskState'),td=$('w15CurrentTaskDetail'),rb=$('w15ResumeProjectBtn');if(mp)mp.textContent=manuscript.percent+'%';if(mb)mb.style.width=manuscript.percent+'%';if(md)md.textContent=manuscript.completedChapters+' of '+manuscript.totalChapters+' chapters complete · '+manuscript.completedBatches+' of '+manuscript.totalBatches+' writing batches saved.';let production=pj.production||{},chapterIndex=Number(production.currentChapterIndex),chapter=Number.isInteger(chapterIndex)?pj.chapters?.[chapterIndex]:null,generation=chapter?.generation||{},state=String(production.status||'not-started');if(ts)ts.textContent=state==='writing'?'In progress':state==='paused'?'Paused':state==='interrupted'?'Interrupted':state==='drafted'?'Drafting complete':state==='chapter-complete'?'Chapter complete':'No active task';if(td){if(['writing','paused','interrupted'].includes(state)&&chapter){let total=Math.max(1,Number(generation.totalBatches)||Number(production.currentBatchTotal)||1),batch=generation.status==='completed'?total:Math.min(total,Math.max(1,Number(generation.activeBatch)||0,Number(generation.completedBatches||0)+1,Number(production.currentBatchIndex||0)+1));td.textContent='Chapter '+(chapterIndex+1)+' · batch '+batch+' of '+total+' · '+(Number(generation.completedBatches)||0)+' batch(es) confirmed saved.'+(production.lastError?' Last issue: '+production.lastError:'');}else td.textContent=state==='drafted'?'All planned chapter drafts are saved. Review the manuscript before moving to editing.':state==='chapter-complete'?'The last chapter batch sequence is complete. Continue with the next chapter when ready.':'No writing operation is currently running.';}if(rb)rb.hidden=!(pj.chapters||[]).some(ch=>{let x=window.WritheonProgress?.chapterProgress(ch);return !String(ch.body||'').trim()||x?.percent<100;});let list=$('sysStages');list.innerHTML='';stages.forEach((s,i)=>{let chk=stageCheck(pj,s);let d=document.createElement('div');d.className='item';let badge=s.status==='completed'?'Completed':(s===cur?'Current':'Pending');d.innerHTML=`<div class="stage-copy"><b>${i+1}. ${esc15(s.label)}</b><small>${esc15(chk.msg)}</small></div><span class="pill">${badge}</span>`;list.append(d)});$('sysContinue').disabled=!cur;$('sysContinue').textContent=cur?'Save stage & continue':'Project stages completed';$('w15StandardsSummary').innerHTML='';pj.core.registry.standards.rules.forEach(r=>{let d=document.createElement('div');d.className='item';d.innerHTML=`<div><b>${esc15(r.platform)} · ${esc15(r.product)}</b><div class="muted">${esc15(r.area)} — ${esc15(r.requirement)}</div><a href="${esc15(r.source)}" target="_blank" rel="noopener">Official source ↗</a></div><span class="pill">Cached</span>`;$('w15StandardsSummary').append(d)});let q=pj.core.quality?.lastRun,pr=pj.core.quality?.productionReadiness,e=pj.core.editing?.lastReview;$('w15AuditSummary').innerHTML=`<div class="item"><div><b>QAC</b><div class="muted">Last result: ${esc15(q?.status||'Not run')} · ${esc15(q?.checkedAt||'No evidence')}</div></div></div><div class="item"><div><b>Production readiness</b><div class="muted">${esc15(pr?.status||'Not run')} · ${esc15(pr?.blockingFindingCount??0)} blocking findings · full platform validation: ${pr?.fullPlatformValidation===true?'available':'not implemented'} · publication clearance: ${esc15(pr?.publicationClearance||'not assessed')}</div>${(pr?.findings||[]).slice(0,6).map(item=>'<div class="muted">'+esc15(item.code)+': '+esc15(item.message)+'</div>').join('')}</div></div><div class="item"><div><b>Sheriff</b><div class="muted">Independent audit: ${esc15(pj.core.auditMeta.sheriffLastRun?.status||'Not run')}</div></div></div><div class="item"><div><b>Editing and Continuity</b><div class="muted">Review: ${esc15(e?.status||'Not run')} · ${esc15(e?.findingCount??0)} structural flags · ${esc15(e?.manualReviewStatus||'No human review recorded')}</div>${(e?.findings||[]).slice(0,6).map(item=>'<div class="muted">'+esc15(item.code)+': '+esc15(item.message)+'</div>').join('')}<div class="muted">Human checklist: ${esc15(e?.manualReviewItems?.length||0)} items · ${esc15(e?.scope||'No report generated.')}</div></div></div><div class="item"><div><b>Book Sections</b><div class="muted">Review: ${esc15(pj.core.bookSections?.lastReview?.status||'Not run')} · ${esc15(pj.core.bookSections?.lastReview?.completedRecommendedSections??0)}/${esc15(pj.core.bookSections?.lastReview?.recommendedSectionCount??0)} recommended sections saved · ${esc15(pj.core.bookSections?.lastReview?.blockingFindingCount??0)} blocking placeholders</div></div></div><div class="item"><div><b>Interior Design</b><div class="muted">Review: ${esc15(pj.core.interiorDesign?.lastReview?.status||'Not run')} · ${esc15(pj.core.interiorDesign?.lastReview?.blockingFindingCount??0)} blocking specification gaps · ${esc15(pj.core.interiorDesign?.lastReview?.contentMetrics?.wordCount??0)} words measured</div></div></div><div class="item"><div><b>Pagination and Proofing</b><div class="muted">Review: ${esc15(pj.core.pagination?.lastReview?.status||'Not run')} · ${esc15(pj.core.pagination?.lastReview?.blockingFindingCount??0)} blocking proofing issues · ${esc15(pj.core.pagination?.lastReview?.contentMetrics?.wordCount??0)} words checked</div></div></div><div class="item"><div><b>Cover Design</b><div class="muted">Review: ${esc15(pj.core.coverDesign?.lastReview?.status||'Not run')} · ${esc15(pj.core.coverDesign?.lastReview?.blockingFindingCount??0)} blocking artwork/upstream gaps · ${esc15(pj.core.coverDesign?.lastReview?.cover?.edition||'No edition selected')}</div></div></div><div class="item"><div><b>Character Development</b><div class="muted">Review: ${esc15(pj.core.characterDevelopment?.lastReview?.status||'Not run')} · ${esc15(pj.core.characterDevelopment?.lastReview?.blockingFindingCount??0)} blocking profile gaps</div></div></div><div class="item"><div><b>Narrative Architecture</b><div class="muted">Review: ${esc15(pj.core.narrativeArchitecture?.lastReview?.status||'Not run')} · ${esc15(pj.core.narrativeArchitecture?.lastReview?.blockingFindingCount??0)} blocking control gaps</div></div></div>`;let act=$('w15Activity');act.innerHTML='';(pj.core.registry.audit||[]).slice(0,20).forEach(e=>{let d=document.createElement('div');d.className='item';d.innerHTML=`<div><b>${esc15(e.message)}</b><div class="muted">${esc15(e.actor)} · ${new Date(e.at).toLocaleString()}</div></div><span class="pill">${esc15(e.type)}</span>`;act.append(d)});if(!act.children.length)act.textContent='No events recorded yet.';
let executionMode=pj.core.workflow15.executionMode||'manual',modeSelect=$('w15ExecutionMode'),runQueueButton=$('w15AutoRunButton'),stopQueueButton=$('w15AutoRunStop'),runnerState=window.w15QueueRunnerState||{running:false};if(modeSelect)modeSelect.value=executionMode;if(runQueueButton)runQueueButton.disabled=runnerState.running||executionMode==='manual';if(stopQueueButton)stopQueueButton.disabled=!runnerState.running;let runnerStatus=$('w15AutoRunStatus');if(runnerStatus&&!runnerState.running){runnerStatus.textContent=executionMode==='manual'?'Manual mode: run registered tasks one at a time with their individual Run buttons. Manual-workspace tasks require your work.':executionMode==='hybrid'?'Hybrid mode: start the batch runner when you choose. Manual-workspace tasks remain queued.':'Automatic mode: registered handlers run when tasks are queued while this page remains open. Manual-workspace tasks remain queued; this is not background execution.';}let queue=$('w15QueueSummary');if(queue){queue.innerHTML='';let events=pj.core.departmentNetwork.events||[];let deliveries=events.flatMap(e=>e.deliveries||[]);let counts=deliveries.reduce((a,d)=>(a[d.status]=(a[d.status]||0)+1,a),{});let summary=document.createElement('div');summary.className='item';summary.textContent='Consumer tasks · Queued '+(counts.queued||0)+' · Running '+(counts.running||0)+' · Completed '+(counts.completed||0)+' · Blocked '+(counts.blocked||0)+' · Failed '+(counts.failed||0);queue.append(summary);events.slice(0,12).forEach(e=>{let d=document.createElement('div');d.className='item';d.dataset.eventId=e.id;let label=document.createElement('div');let title=document.createElement('b');title.textContent=e.type+' · '+e.message;let detail=document.createElement('div');detail.className='muted';detail.textContent=(e.deliveries||[]).map(x=>x.consumer+': '+x.status+' (attempts '+(x.attempts||0)+(x.claimedBy?', '+x.claimedBy:'')+')').join(' · ')||((e.consumers||[]).join(', ')+' · '+e.status);label.append(title,detail);d.append(label);(e.deliveries||[]).filter(x=>x.status==='queued'&&window.w15HasDepartmentHandler(x.consumer)).forEach(delivery=>{let btn=document.createElement('button');btn.className='secondary';btn.textContent='Run '+delivery.consumer;btn.addEventListener('click',async()=>{btn.disabled=true;btn.textContent='Running '+delivery.consumer;let result=await window.w15RunDepartmentDelivery(e.id,delivery.consumer,'writheon-ui-worker');$('sysMessage').textContent=result.ok?'Department task '+result.status+': '+(result.message||delivery.consumer):'Department task did not run: '+(result.reason||'unknown error');render()});d.append(btn)});(e.deliveries||[]).filter(x=>x.status==='failed'&&x.retryable===true).forEach(delivery=>{let btn=document.createElement('button');btn.className='secondary';btn.textContent='Retry '+delivery.consumer;btn.addEventListener('click',()=>{let result=window.w15RetryDepartmentEvent(e.id,delivery.consumer);$('sysMessage').textContent=result.ok?'Task returned to queue. A department worker must still claim and execute it.':'Retry unavailable: '+result.reason;render()});d.append(btn)});queue.append(d)});if(!events.length)queue.textContent='No department handoffs recorded yet.';}}
function mark(pj,s){let ck=stageCheck(pj,s);if(ck.ok===false)return {ok:false,msg:ck.msg};if(ck.ok===null){if(!s.userAttested)return {ok:false,msg:ck.msg+' Use the stage confirmation control to record your decision.'};}s.status='completed';s.completedAt=now();s.validation=ck.msg;log(pj,'stage-completed','workflow-engine',s.label,{validation:ck.msg});return {ok:true,msg:ck.msg}}
window.w15Continue=function(){let pj=p();if(!pj){alert('Open or create a project first.');return}ensure(pj);let s=current(pj);if(!s){w15Completion(pj);return}if(s.kind==='attest'||s.id==='interior'||s.id==='cover'||(s.kind==='characters'&&stageCheck(pj,s).ok===null)){let ok=confirm(s.label+'\n\n'+stageCheck(pj,s).msg+'\n\nConfirm that you have completed this stage?');if(!ok)return;s.userAttested=true;}let result=mark(pj,s);if(!result.ok){$('sysMessage').textContent=result.msg;notify('Stage not complete',result.msg);if(s.id==='brief'&&typeof showPage==='function'){if(!pj.publishingProfile?.destination||!pj.publishingProfile?.selectedOutputFormat)showPage('promptStudio');else if(!pj.title||!pj.author||!pj.type||!pj.audience)showPage('director')}if(s.id==='characters'&&typeof showPage==='function')showPage('characters');return}let next=current(pj);pj.core.workflow15.current=next?.id||'complete';pj.core.workflow15.lastUpdated=now();persist15();render();if(next){$('sysMessage').textContent='Saved and registered: '+s.label+'. Next: '+next.label;notify('Stage saved',s.label+' completed. Moving to '+next.label+'.');if(typeof showPage==='function')showPage(route(next));}else{w15Completion(pj)}};
function hasFullPlatformQacApproval(core){let q=core?.quality?.lastRun;return q?.status==='baseline-passed'&&core?.quality?.fullPlatformValidation===true;}
function w15Completion(pj){let a=activeStages(pj);if(a.some(s=>s.status!=='completed'))return;if(!hasFullPlatformQacApproval(pj.core)){notify('Final approval unavailable','Workflow stages may be complete, but full platform-specific QAC validation is not implemented. Publication clearance remains blocked.');return}if(!pj.core.workflow15.completionNotified){pj.core.workflow15.completionNotified=true;pj.core.workflow15.completedAt=now();log(pj,'project-completed','completion-engine','Project workflow completed and QAC baseline passed');persist15();notify('Project completed','All configured stages are complete and QAC checks passed. Your book is ready for the supported export workflow.');}render()}
window.w15RunQAC=function(){
 let pj=p();if(!pj)return;
 let report=typeof buildWQACReport==='function'?buildWQACReport(pj):{status:'blocked',findings:[{severity:'critical',message:'Existing WQAC engine unavailable.'}]};
 report.projectFingerprint=typeof wqacFingerprint==='function'?wqacFingerprint(pj):null;report.stale=false;
 pj.core.quality=pj.core.quality||{};pj.core.quality.lastRun=report;pj.core.quality.releaseStatus=report.status;
 let qualityStage=pj.core.workflow15.stages.find(stage=>stage.id==='quality');
 if(qualityStage){qualityStage.status='needs-review';qualityStage.userAttested=false;}
 let readiness=buildProductionReadinessReport(pj,null);
 pj.core.auditMeta.qacLastRun={status:report.status,checkedAt:report.checkedAt,checks:report.checks,findings:report.findings?.length||0,productionReadinessStatus:readiness.status,productionReadinessFindings:readiness.findings.length};
 log(pj,'qac-run','QAC',`QAC inspection completed: ${report.status}`,{checks:report.checks,findings:report.findings});
 let event=publishDepartmentEvent(pj,'qac-run','QAC',`QAC inspection completed: ${report.status}`,{reportStatus:report.status,checks:report.checks,findings:report.findings?.length||0,projectFingerprint:report.projectFingerprint});
 persist15();render();
 let msg=`QAC result: ${report.status}. ${report.findings?.length||0} finding(s). The quality-control department task is queued for its recorded review.`;
 notify('QAC inspection',msg);$('sysMessage').textContent=msg;
 return {report,event};
};
window.w15RunSheriff=function(){let pj=p();if(!pj)return;let q=pj.core.quality?.lastRun,readiness=pj.core.quality?.productionReadiness,issues=[];if(!q)issues.push('No QAC evidence exists.');else if(typeof wqacFingerprint==='function'&&q.projectFingerprint!==wqacFingerprint(pj))issues.push('QAC evidence is stale against the current project.');if(q&&q.status!=='baseline-passed')issues.push('The structural QAC baseline has findings or is not fully passed.');if(!readiness)issues.push('No cross-department production-readiness report exists.');else{if(readiness.fingerprint!==productionReadinessFingerprint(pj))issues.push('The cross-department production-readiness report is stale.');if(readiness.blockingFindingCount)issues.push(readiness.blockingFindingCount+' blocking cross-department evidence issue(s) remain.');if(readiness.fullPlatformValidation!==true)issues.push('Full platform-specific validation is not implemented; publication clearance remains unavailable.');}let required=['brief','plan','characters','manuscript','frontback','editing','interior','pagination','cover','quality'];for(let id of required){let s=activeStages(pj).find(x=>x.id===id);if(s&&s.status==='completed'){let ck=stageCheck(pj,s);if(ck.ok===false)issues.push('Stage '+id+' marked complete although current evidence fails: '+ck.msg)}}let result={status:issues.length?'intervention-required':'audit-clear',at:now(),issues,checkedQacAt:q?.checkedAt||null,productionReadinessFingerprint:readiness?.fingerprint||null,scope:'Local independent consistency audit; not tamper-proof and not an external auditor.'};pj.core.auditMeta.sheriffLastRun=result;log(pj,'sheriff-audit','Sheriff',`Sheriff audit: ${result.status}`,result);persist15();render();$('w15SheriffStatus').textContent=result.status==='audit-clear'?'Sheriff audit clear. No discrepancy detected in available local evidence.':'Sheriff intervention required: '+issues.join(' ');notify('Sheriff audit',result.status==='audit-clear'?'No discrepancy detected.':issues.join(' '));}

window.savePublishingProfileManual=function(){let pj=p();if(!pj)return alert('Create or open a project first.');if(typeof collectPromptPublishingProfile!=='function')return alert('Publishing profile form is unavailable.');let profile=collectPromptPublishingProfile();if(!profile.destination||!profile.selectedOutputFormat){alert('Select both a publishing destination and output format.');return}if(profile.destination==='other-platform'&&!profile.platformName){alert('Enter the name of the other platform.');return}if(profile.destination==='amazon-kdp'&&!profile.selectedOutputFormat.startsWith('Amazon KDP')){alert('The selected output does not match Amazon KDP.');return}if(profile.destination==='ingramspark'&&!profile.selectedOutputFormat.startsWith('IngramSpark ')){alert('Choose an IngramSpark ebook, paperback or hardcover format that matches the selected destination.');return}if(profile.destination==='lulu'&&!profile.selectedOutputFormat.startsWith('Lulu ')){alert('Choose a Lulu ebook, paperback or hardcover format that matches the selected destination.');return}if(profile.destination==='lulu'&&!['bookstore-only','retail-distribution'].includes(profile.luluDistributionChannel)){alert('Choose Lulu Bookstore only or Retail Distribution. ISBN requirements differ.');return}if(profile.destination==='local-print'&&/^(Amazon KDP|IngramSpark|Lulu) /.test(profile.selectedOutputFormat)){alert('Choose a generic local-print format rather than a platform-specific profile.');return}let old=JSON.stringify(pj.publishingProfile||{});pj.publishingProfile=profile;pj.production=pj.production||{};pj.production.outputFormat=profile.selectedOutputFormat;pj.core.metadata.destination=profile.destination;pj.core.metadata.formats=profile.formats;log(pj,'publishing-profile-saved','publishing-standards','Publishing destination and product format saved',{destination:profile.destination,format:profile.selectedOutputFormat});if(old!==JSON.stringify(profile))window.w15MarkDependency('platform',profile);persist15();notify('Publishing profile saved','Destination and product format are stored locally.');};
const MANUAL_WORKSPACE_CONSUMERS=new Set(['book-director','manuscript','design-studio','publishing']);
function departmentConsumers(type,actor){let map={'stage-completed':['workflow-engine','dependency-manager','project-memory','next-department'],'book-sections-review-requested':['book-sections'],'interior-design-review-requested':['interior-design'],'pagination-review-requested':['pagination','cover-design'],'cover-design-review-requested':['cover-design'],'cover-specification-saved':['cover-design','quality-control','export','workflow-engine','project-memory'],'interior-specification-saved':['interior-design','pagination','cover-design','quality-control','export','workflow-engine','project-memory'],'book-section-saved':['book-sections','editing','interior-design','pagination','quality-control','export','workflow-engine','project-memory'],'book-section-deleted':['book-sections','editing','interior-design','pagination','quality-control','export','workflow-engine','project-memory'],'character-saved':['character-development','narrative-architecture','manuscript'],'character-deleted':['character-development','narrative-architecture','manuscript','editing'],'narrative-plan-saved':['narrative-architecture','manuscript','editing'],'design-saved':['design-studio','cover-design','quality-control','publishing'],'publishing-profile-saved':['publishing-standards','interior-design','cover-design','quality-control','export'],'dependency-invalidated':['dependency-manager','editing','interior-design','pagination','cover-design','project-memory','workflow-engine','quality-control','export','publishing'],'manuscript.chapter.saved':['manuscript','editing','project-memory'],'qac-run':['quality-control','sheriff','workflow-engine','project-memory'],'sheriff-audit':['sheriff','project-memory','workflow-engine'],'export-requested':['export','project-memory']};let consumer=String(actor||'').trim();return map[type]||(consumer&&consumer!=='project-memory'&&(MANUAL_WORKSPACE_CONSUMERS.has(consumer)||typeof departmentHandlers[consumer]==='function')?[consumer,'project-memory']:['project-memory']);}
function syncDepartmentEventStatus(event){
 let deliveries=Array.isArray(event.deliveries)?event.deliveries:[];
 if(!deliveries.length)return event.status||'recorded';
 let states=deliveries.map(d=>d.status);
 event.attempts=deliveries.reduce((n,d)=>n+(Number(d.attempts)||0),0);
 if(states.every(s=>s==='completed'))event.status='completed';
 else if(states.some(s=>s==='failed'))event.status='failed';
 else if(states.some(s=>s==='running'))event.status='running';
 else if(states.some(s=>s==='blocked'))event.status='blocked';
 else if(states.some(s=>s==='queued'))event.status='queued';
 else event.status='recorded';
 return event.status;
}
function publishDepartmentEvent(pj,type,source,message,details={}){let c=ensure(pj)?.core;if(!c)return null;let n=c.departmentNetwork;n.sequence=(n.sequence||0)+1;let consumers=departmentConsumers(type,source);let executionModeAtCreation=c.workflow15.executionMode||'manual';let event={id:'dept-'+n.sequence+'-'+Date.now(),sequence:n.sequence,at:now(),type,source,executionModeAtCreation,autoResumeEligible:executionModeAtCreation==='hybrid'||executionModeAtCreation==='automatic',consumers,deliveries:consumers.map(consumer=>({consumer,status:'queued',attempts:0,claimedBy:null,leaseUntil:null,retryable:false})),status:'queued',attempts:0,message,details};n.events.unshift(event);n.events=n.events.slice(0,500);if(c.workflow15.executionMode==='automatic'){window.w15AutoRunPendingEventIds=window.w15AutoRunPendingEventIds||new Set();window.w15AutoRunPendingEventIds.add(event.id);if(!window.w15QueueRunnerState?.running&&typeof window.w15DrainAutoDepartmentQueue==='function')setTimeout(()=>window.w15DrainAutoDepartmentQueue(),0);}return event;}
window.w15EmitDepartmentEvent=function(type,source,message,details={}){let pj=p();if(!pj)return null;let event=publishDepartmentEvent(pj,String(type||'project-event'),String(source||'user'),String(message||'Project event recorded'),details);persist15();render();return event;};
window.w15GetDepartmentEvents=function(limit=50){let pj=p();if(!pj)return [];ensure(pj);return pj.core.departmentNetwork.events.slice(0,Math.max(1,Math.min(500,Number(limit)||50)));};
const departmentHandlers=Object.create(null);
departmentHandlers['dependency-manager']=function(event,pj){
 let core=ensure(pj)?.core;
 if(!core)return {status:'blocked',message:'Shared dependency registry is unavailable.'};
 let ledger=Array.isArray(core.registry.dependencies)?core.registry.dependencies:[];
 let pending=ledger.filter(item=>item.status==='review-required');
 let stageReviews=activeStages(pj).filter(stage=>stage.status==='needs-review').map(stage=>({stage:stage.id,label:stage.label,reason:stage.invalidatedReason||'An upstream project dependency changed.'}));
 let report={at:now(),sourceEventId:event.id,sourceEventType:event.type,pendingChanges:pending.length,stageReviews,changes:pending.slice(0,50).map(item=>({id:item.id,kind:item.kind,at:item.at,affected:item.affected||[]})),note:'Dependency evaluation only. It identifies affected work; it does not approve, rewrite, or complete any stage.'};
 core.registry.dependencyEvaluation=report;
 return {status:'completed',message:stageReviews.length?'Dependency evaluation found stages requiring review.':'Dependency evaluation completed; no completed stages currently require review.',details:{pendingChanges:pending.length,stagesRequiringReview:stageReviews.length,sourceEventId:event.id}};
};
departmentHandlers['workflow-engine']=function(event,pj){
 let core=ensure(pj)?.core;
 if(!core)return {status:'blocked',message:'Shared workflow state is unavailable.'};
 let stages=activeStages(pj),issues=[],ready=[];
 for(let stage of stages){
  let check=stageCheck(pj,stage);
  if(stage.status==='completed'&&check.ok===false){
   stage.status='needs-review';stage.invalidatedAt=now();issues.push({stage:stage.id,message:check.msg});
  }else if(stage.status!=='completed'&&check.ok===false){
   ready.push({stage:stage.id,status:'blocked',message:check.msg});
  }else if(stage.status!=='completed'&&check.ok===null&&!stage.userAttested){
   ready.push({stage:stage.id,status:'needs-user-confirmation',message:check.msg});
  }else if(stage.status!=='completed'){
   ready.push({stage:stage.id,status:'ready',message:check.msg});
  }
 }
 let next=stages.find(stage=>stage.status!=='completed')||null;
 core.workflow15.current=next?.id||'complete';
 core.workflow15.lastEvaluation={
  at:now(),sourceEventId:event.id,sourceEventType:event.type,
  nextStage:next?.id||null,completedStages:stages.filter(stage=>stage.status==='completed').map(stage=>stage.id),
  readiness:ready,invalidatedStages:issues,allStagesMarkedComplete:!next,
  note:'Workflow evaluation only. It does not write manuscript content, approve user attestations, pass QAC, or submit files.'
 };
 core.workflow15.lastUpdated=core.workflow15.lastEvaluation.at;
 return {status:'completed',message:issues.length?'Workflow reconciled; one or more completed stages require review.':'Workflow evaluated; next required action is recorded.',details:{nextStage:core.workflow15.current,invalidatedStages:issues.length,blockedStages:ready.filter(item=>item.status==='blocked').length,needsUserConfirmation:ready.filter(item=>item.status==='needs-user-confirmation').length,allStagesMarkedComplete:!next}};
};
departmentHandlers['next-department']=function(event,pj){
 let core=ensure(pj)?.core;
 if(!core)return {status:'blocked',message:'Workflow state is unavailable for department routing.'};
 let stages=activeStages(pj),next=stages.find(stage=>stage.status!=='completed');
 if(!next){
  let approved=hasFullPlatformQacApproval(core);
  let record={at:now(),sourceEventId:event.id,sourceEventType:event.type,stageId:null,department:null,consumer:null,readiness:approved?'workflow-complete':'awaiting-full-platform-quality-approval',handlerRegistered:false,automaticExecution:false,message:approved?'All configured stages are complete.':'Configured stages are complete, but full platform-specific QAC approval is still required.'};
  core.workflow15.nextDepartmentHandoff=record;
  return {status:'completed',message:record.message,details:record};
 }
 const routes={
  brief:{department:'Book Director',consumer:'book-director',mode:'manual-workspace'},
  plan:{department:'Book Director',consumer:'book-director',mode:'manual-workspace'},
  characters:{department:'Character Development and Narrative Architecture',consumer:'character-development',mode:'registered-handler',requiredHandlers:['character-development','narrative-architecture']},
  manuscript:{department:'Manuscript Studio',consumer:'manuscript',mode:'manual-workspace'},
  frontback:{department:'Book Sections',consumer:'book-sections',mode:'registered-handler'},
  editing:{department:'Editing and Continuity',consumer:'editing',mode:'registered-handler'},
  interior:{department:'Interior Design',consumer:'interior-design',mode:'registered-handler'},
  pagination:{department:'Pagination and Proofing',consumer:'pagination',mode:'registered-handler'},
  cover:{department:'Cover Design Studio',consumer:'cover-design',mode:'registered-handler'},
  quality:{department:'Quality Control and Sheriff',consumer:'quality-control',mode:'registered-handler',requiredHandlers:['quality-control','sheriff']},
  export:{department:'Export Department',consumer:'export',mode:'registered-handler'}
 };
 let target=routes[next.id]||{department:next.label,consumer:'project-memory',mode:'manual-workspace'};
 let check=stageCheck(pj,next),registered=typeof departmentHandlers[target.consumer]==='function';
 let requiredHandlers=Array.isArray(target.requiredHandlers)?target.requiredHandlers:(target.mode==='registered-handler'?[target.consumer]:[]);
 let handlerAvailability=requiredHandlers.map(consumer=>({consumer,registered:typeof departmentHandlers[consumer]==='function'}));
 let missingHandlers=handlerAvailability.filter(item=>!item.registered).map(item=>item.consumer);
 let allHandlersRegistered=missingHandlers.length===0;
 let readiness=check.ok===false?'blocked-by-prerequisite':check.ok===null?'needs-user-confirmation':missingHandlers.length?'handler-unavailable':'ready';
 let record={at:now(),sourceEventId:event.id,sourceEventType:event.type,stageId:next.id,stageLabel:next.label,department:target.department,consumer:target.consumer,executionMode:target.mode,readiness,prerequisite:check.msg,handlerRegistered:registered,requiredHandlers,handlerAvailability,missingHandlers,allHandlersRegistered,automaticExecution:false,message:requiredHandlers.length?(allHandlersRegistered?'All required department handlers are available, but they have not been automatically executed.':'Required department handler(s) are not registered: '+missingHandlers.join(', ')):registered?'A department handler is available, but it has not been automatically executed.':'Continue in the manual department workspace; automatic execution is not registered for this department.'};
 core.workflow15.nextDepartmentHandoff=record;
 return {status:'completed',message:'Next-department routing recommendation recorded for '+target.department+'. '+record.message,details:record};
};
departmentHandlers['project-memory']=function(event,pj){let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Project memory is unavailable.'};core.metadata.departmentInbox=Array.isArray(core.metadata.departmentInbox)?core.metadata.departmentInbox:[];if(!core.metadata.departmentInbox.some(item=>item.eventId===event.id&&item.consumer==='project-memory'))core.metadata.departmentInbox.unshift({eventId:event.id,sequence:event.sequence,type:event.type,source:event.source,message:event.message,details:event.details||{},receivedAt:now(),consumer:'project-memory'});core.metadata.departmentInbox=core.metadata.departmentInbox.slice(0,300);return {status:'completed',message:'Event stored in shared project memory.',details:{inboxEntries:core.metadata.departmentInbox.length}};};
departmentHandlers['export']=async function(event,pj){
 let core=ensure(pj)?.core,format=String(event.details?.format||'').toLowerCase();
 if(!core)return {status:'blocked',message:'Project export registry is unavailable.'};
 if(!['docx','epub'].includes(format))return {status:'blocked',message:'This export handler currently supports DOCX and EPUB only.',details:{requestedFormat:format,supportedFormats:['docx','epub']}};
 if(!window.WritheonExport||typeof window.WritheonExport[format]!=='function')return {status:'blocked',message:'The document export module is unavailable. Refresh Writheon and try again.'};
 let blob;
 try{blob=window.WritheonExport[format](pj);}catch(error){return {status:'blocked',message:String(error?.message||error||'The manuscript could not be packaged.'),details:{format,packageGenerated:false}};}
 if(!(blob instanceof Blob)||blob.size<4)return {status:'failed',message:'The export engine did not return a valid non-empty file.',details:{format,packageGenerated:false}};
 if(typeof window.WritheonExport.verifyPackage!=='function')return {status:'blocked',message:'The full document-package verifier is unavailable. No download was requested.',details:{format,packageGenerated:true,packageVerified:false}};
 let verification=await window.WritheonExport.verifyPackage(blob,format);
 if(!verification.ok)return {status:'failed',message:'The generated document package failed structural verification. No download was requested.',details:{format,packageGenerated:true,packageVerified:false,verification}};
 let filename=(String(pj.title||'Writheon-manuscript').normalize('NFKD').replace(/[^a-z0-9_-]+/gi,'-').replace(/^-+|-+$/g,'')||'Writheon-manuscript')+'.'+format;
 let mime=format==='docx'?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'application/epub+zip';
 let url='',anchor=null;
 try{
  url=URL.createObjectURL(blob);anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.style.display='none';document.body.appendChild(anchor);anchor.click();
 }catch(error){core.integrity.lastExportAttempt={format,filename,status:'download-request-failed',at:now(),packageVerified:true,byteSize:blob.size,error:String(error?.message||error)};return {status:'failed',message:'The file package was verified, but the browser download could not be requested.',details:{format,filename,byteSize:blob.size,packageVerified:true}};}
 finally{if(anchor)anchor.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),1500);}
 let record={format,filename,mime,byteSize:blob.size,generatedAt:now(),status:'download-requested',downloadStatus:'requested-not-confirmed',packageVerified:true,archiveEntryCount:verification.entryCount,verificationChecks:verification.checks,projectRevision:core.changeSequence||0,chapterCount:(pj.chapters||[]).length,scope:'DOCX/EPUB archive structure, required parts and CRC integrity verified; browser download requested. Writheon cannot confirm the file was saved, opened successfully, or accepted by a publisher.'};
 core.integrity.lastExportAttempt={...record};
 core.integrity.lastExport={...record};
 persist15();
 notify('Export prepared',filename+' was generated and the browser download was requested. Check Downloads; the save itself cannot be confirmed here.');
 return {status:'completed',message:'Export package generated and verified; browser download requested, not confirmed saved.',details:{...record}};
};
window.w15RequestExport=async function(format){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};
 let normalized=String(format||'').toLowerCase();
 let event=publishDepartmentEvent(pj,'export-requested','export-engine','Generate '+normalized.toUpperCase()+' manuscript export',{format:normalized});
 if(!event)return {ok:false,reason:'event-not-created'};
 persist15();render();
 return await window.w15RunDepartmentDelivery(event.id,'export','writheon-export-ui-worker');
};
departmentHandlers['publishing-standards']=function(event,pj){
 let core=ensure(pj)?.core;
 if(!core)return {status:'blocked',message:'Publishing standards registry is unavailable.'};
 let profile=pj.publishingProfile||{},destination=String(profile.destination||''),format=String(profile.selectedOutputFormat||'');
 if(!destination||!format||destination==='undecided')return {status:'blocked',message:'Select a publishing destination and product format before standards review.',details:{requiresUserInput:true,destination,format}};
 let platform='',products=[];
 if(destination==='amazon-kdp'){
  platform='Amazon KDP';
  if(/Kindle ebook|ebook/i.test(format))products.push('Kindle ebook');
  if(/paperback/i.test(format))products.push('Paperback');
  if(/hardcover/i.test(format))products.push('Hardcover');
 }else if(destination==='ingramspark'||destination==='lulu'){
  platform=destination==='ingramspark'?'IngramSpark':'Lulu';
  if(/ebook/i.test(format))products.push('Ebook');
  if(/paperback|hardcover/i.test(format))products.push('Print books');
 }else if(destination==='other-platform'){
  let requested=String(profile.platformName||'').trim().toLowerCase();
  platform=RULES.map(rule=>rule.platform).find(name=>name.toLowerCase()===requested)||'';
  if(platform==='IngramSpark'||platform==='Lulu'){if(/ebook/i.test(format))products.push('Ebook');if(/paperback|hardcover|print/i.test(format))products.push('Print books');}
  if(platform==='Lulu'&&/retail|distribution/i.test(format))products.push('Retail distribution');
 }else if(destination==='local-print'){
  return {status:'blocked',message:'No verified local-printer profile is configured. Add a supported printer standards profile before review.',details:{requiresUserInput:true,destination,format,coverage:'not-configured'}};
 }
 products=[...new Set(products)];
 if(!platform||!products.length)return {status:'blocked',message:'The selected destination or product format has no matching cached standards profile.',details:{destination,platformName:profile.platformName||null,format,coverage:'not-found'}};
 let applicable=RULES.filter(rule=>rule.platform===platform&&products.some(product=>rule.product===product||(rule.product==='Print'&&['Paperback','Hardcover'].includes(product))));
 if(!applicable.length)return {status:'blocked',message:'The standards registry contains no rules for this platform/product combination.',details:{platform,products,coverage:'no-matching-rules'}};
 let checkedAt=now(),staleDays=90;
 let rules=applicable.map(rule=>({id:rule.id,platform:rule.platform,product:rule.product,area:rule.area,requirement:rule.requirement,source:rule.source,registryStatus:rule.status,verified:rule.verified,stale:!rule.verified||((Date.now()-Date.parse(rule.verified+'T00:00:00Z'))>staleDays*86400000),reviewRequired:rule.status==='official-cached-review-required'}));
 let report={status:'review-required',checkedAt,sourceEventId:event.id,registryVersion:core.registry.standards?.version||null,destination,platform,selectedOutputFormat:format,products,rules,ruleCount:rules.length,staleRuleCount:rules.filter(rule=>rule.stale).length,additionalReviewCount:rules.filter(rule=>rule.reviewRequired).length,scope:'Cached reference checklist only. No file inspection, live publisher-rule verification, technical preflight or publication certification was performed.',decision:'No compliance pass or publisher approval is implied.'};
 core.registry.publishingStandardsReview=report;
 return {status:'completed',message:'Publishing standards checklist prepared. Review each requirement and verify current publisher guidance; this is not a compliance certification.',details:{platform,products,ruleCount:rules.length,staleRuleCount:report.staleRuleCount,additionalReviewCount:report.additionalReviewCount,reviewStatus:report.status,sourceEventId:event.id}};
};
departmentHandlers['character-development']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared Character Bible record is unavailable.'};
 let characters=Array.isArray(pj.characterBible?.characters)?pj.characterBible.characters:[];
 if(!characters.length)return {status:'blocked',message:'Save at least one character profile before requesting Character Development review.'};
 const fields=[['personality','Personality and temperament'],['values','Core values'],['strengths','Strengths'],['flaws','Flaws and limitations'],['motivations','Motivations and goals'],['fears','Fears'],['emotionalNeeds','Emotional needs'],['judgment','Judgment and decision-making'],['communication','Communication style'],['relationships','Relationship patterns'],['boundaries','Boundaries'],['backstory','Backstory'],['contradictions','Contradictions and internal conflicts'],['habits','Habits and mannerisms'],['behavioralLimits','Realistic behavioural limits']];
 const blockingFields=new Set(['personality','flaws','motivations','boundaries','behavioralLimits']);
 let findings=[],covered=0,requiredTotal=characters.length*fields.length,blockingFindingCount=0;
 characters.forEach((character,index)=>{
  let name=String(character.name||'').trim();
  if(!name){findings.push({code:'MISSING_CHARACTER_NAME',severity:'blocking',characterIndex:index,message:'Character profile '+(index+1)+' has no name.'});blockingFindingCount++;}
  fields.forEach(([key,label])=>{
   if(String(character[key]||'').trim()){covered++;return;}
   let blocking=blockingFields.has(key);if(blocking)blockingFindingCount++;
   findings.push({code:'MISSING_CHARACTER_FIELD',severity:blocking?'blocking':'review',characterIndex:index,characterName:name,field:key,message:(name||'Character '+(index+1))+' is missing '+label+'.'});
  });
 });
 let names=characters.map(c=>String(c.name||'').trim().toLocaleLowerCase()).filter(Boolean),duplicates=[...new Set(names.filter((name,index)=>names.indexOf(name)!==index))];
 duplicates.forEach(name=>{blockingFindingCount++;findings.push({code:'DUPLICATE_CHARACTER_PROFILE',severity:'blocking',characterName:name,message:'More than one Character Bible profile uses the name "'+name+'".'});});
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:fingerprintValue(characters),characterCount:characters.length,fieldCountPerCharacter:fields.length,fieldCoverage:{completed:covered,total:requiredTotal,percent:requiredTotal?Math.round(covered/requiredTotal*100):0},findings,findingCount:findings.length,blockingFindingCount,manualReviewItems:[
  'Confirm each character has an individual voice, temperament and decision pattern.',
  'Check that strengths, flaws, motivations, fears and needs influence believable choices.',
  'Check that boundaries, relationships and emotional limits remain consistent.',
  'Confirm backstory and contradictions create meaningful development rather than arbitrary behaviour.',
  'Check that characters change only when supported by events and motivation.',
  'Confirm every character remains distinct from the other profiles.'
 ],scope:'Deterministic profile-field completeness and duplicate-name checks only. This handler does not assess psychological realism, diagnose people, infer personality, verify cultural accuracy or prove character behaviour is coherent in the manuscript.',decision:'A completed handler delivery means this profile review was generated. Blocking missing fields must be resolved before the fiction Character stage can pass; a human must still review character quality.'};
 core.characterDevelopment=core.characterDevelopment||{};core.characterDevelopment.lastReview=report;
 return {status:'completed',message:'Character Development review report prepared. Complete blocking profile fields and review the human checklist.',details:{characterCount:characters.length,findingCount:findings.length,blockingFindingCount,fieldCoverage:report.fieldCoverage,sourceEventId:event.id}};
};
departmentHandlers['narrative-architecture']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared narrative architecture record is unavailable.'};
 let plan=pj.narrativePlan||{},chapters=Array.isArray(pj.chapters)?pj.chapters:[],findings=[],blockingFindingCount=0;
 const add=(code,severity,message,details={})=>{findings.push({code,severity,message,...details});if(severity==='blocking')blockingFindingCount++;};
 for(const [key,label] of [['pov','Point of view'],['tense','Tense'],['narrator','Narrator assignment'],['knowledgeScope','Narrator knowledge scope']]){
  if(!String(plan[key]||'').trim())add('MISSING_NARRATIVE_CONTROL','blocking','Narrative architecture is missing '+label+'.',{field:key});
 }
 let pov=String(plan.pov||'').toLowerCase(),assignments=String(plan.sceneAssignments||'').trim();
 if((pov.includes('alternating')||pov.includes('hybrid')||pov.includes('mixed'))&&!assignments)add('MISSING_SCENE_ASSIGNMENTS','blocking','Alternating or hybrid POV requires explicit chapter/scene assignments.');
 let refs=[...assignments.matchAll(/chapter\s+(\d+)/gi)].map(match=>Number(match[1]));
 refs.filter(number=>chapters.length&&number>chapters.length).forEach(number=>add('SCENE_ASSIGNMENT_OUT_OF_RANGE','review','Scene assignment references Chapter '+number+', but the current plan contains '+chapters.length+' chapter(s).',{chapterNumber:number}));
 if(assignments&&chapters.length===0)add('SCENE_ASSIGNMENTS_WITHOUT_CHAPTER_PLAN','review','Scene assignments exist, but no chapter plan is currently saved.');
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:fingerprintValue({plan,chapterTitles:chapters.map(ch=>String(ch.title||''))}),pov:plan.pov||null,narrator:plan.narrator||null,tense:plan.tense||null,chapterCount:chapters.length,sceneAssignmentsPresent:!!assignments,knowledgeScopePresent:!!String(plan.knowledgeScope||'').trim(),findings,findingCount:findings.length,blockingFindingCount,manualReviewItems:[
  'Confirm the selected POV and narrator remain consistent unless a deliberate switch is planned.',
  'Check tense and any intentional tense changes across chapters and scenes.',
  'Confirm each scene assignment identifies the correct POV character or narrator.',
  'Check that the narrator reveals only information permitted by the stated knowledge scope.',
  'Check that chapter order and scene assignments agree with the current outline.',
  'Review transitions between narrators, chapters and time periods for clarity.'
 ],scope:'Deterministic presence checks for narrative controls and chapter references only. This handler does not read prose to detect accidental POV/tense shifts, establish semantic continuity, verify chronology or judge narrative quality.',decision:'A completed handler delivery means the narrative controls were reviewed structurally. Blocking missing controls must be resolved before the fiction Character stage can pass; a human must still review narrative consistency.'};
 core.narrativeArchitecture=core.narrativeArchitecture||{};core.narrativeArchitecture.lastReview=report;
 return {status:'completed',message:'Narrative Architecture review report prepared. Resolve blocking control gaps and review the human checklist.',details:{findingCount:findings.length,blockingFindingCount,chapterCount:chapters.length,sourceEventId:event.id}};
};
function interiorDesignFingerprint(pj){let chapters=(pj.chapters||[]).map(ch=>({title:String(ch.title||''),body:String(ch.body||'')})),sections=pj.sections||{},normalized={};Object.keys(sections).sort().forEach(key=>{let value=sections[key]||{};normalized[key]={brief:String(value.brief||''),facts:String(value.facts||''),body:String(value.body||'')}});let editingStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='editing');return fingerprintValue({title:String(pj.title||''),author:String(pj.author||''),type:String(pj.type||''),language:String(pj.language||''),wordTarget:Number(pj.wordTarget)||0,design:pj.design||{},publishingProfile:pj.publishingProfile||{},chapters,sections:normalized,editingEvidence:{reportFingerprint:pj.core?.editing?.lastReview?.fingerprint||null,stageStatus:editingStage?.status||'missing',userAttested:!!editingStage?.userAttested}});}
window.w15InteriorDesignFingerprint=interiorDesignFingerprint;
function coverDesignFingerprint(pj){let d=pj.core?.designStudio||{},cover=pj.cover||{},image=String(cover.imageData||d.imageData||''),paginationStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='pagination');return fingerprintValue({title:String(pj.title||''),author:String(pj.author||''),design:{cover:String(pj.design?.cover||''),blurb:String(pj.design?.blurb||'')},coverSettings:{platform:String(cover.platform||''),edition:String(cover.edition||''),trim:String(cover.trim||''),isbn:String(cover.isbn||''),barcode:String(cover.barcode||''),subtitle:String(cover.subtitle||''),visual:String(cover.visual||''),back:String(cover.back||''),bio:String(cover.bio||''),imageName:String(cover.imageName||'')},composition:{orientation:d.orientation||'',width:Number(d.width)||0,height:Number(d.height)||0,bg:d.bg||'',textColor:d.textColor||'',title:d.title||'',subtitle:d.subtitle||'',author:d.author||'',titleSize:Number(d.titleSize)||0,fit:d.fit||'',layers:d.layers||[]},imageFingerprint:image?fingerprintValue(image):null,interiorReportFingerprint:pj.core?.interiorDesign?.lastReview?.fingerprint||null,paginationReportFingerprint:pj.core?.pagination?.lastReview?.fingerprint||null,paginationEvidence:{stageStatus:paginationStage?.status||'missing',userAttested:!!paginationStage?.userAttested},publishingProfile:pj.publishingProfile||{}});}
window.w15CoverDesignFingerprint=coverDesignFingerprint;
function paginationFingerprint(pj){let chapters=(pj.chapters||[]).map(ch=>({title:String(ch.title||''),body:String(ch.body||'')})),sections=pj.sections||{},normalized={};Object.keys(sections).sort().forEach(key=>{let value=sections[key]||{};normalized[key]={brief:String(value.brief||''),facts:String(value.facts||''),body:String(value.body||'')}});let interiorStage=pj.core?.workflow15?.stages?.find(stage=>stage.id==='interior');return fingerprintValue({title:String(pj.title||''),author:String(pj.author||''),design:pj.design||{},publishingProfile:pj.publishingProfile||{},interiorEvidence:{reportFingerprint:pj.core?.interiorDesign?.lastReview?.fingerprint||null,stageStatus:interiorStage?.status||'missing',userAttested:!!interiorStage?.userAttested},bookSectionsReportFingerprint:pj.core?.bookSections?.lastReview?.fingerprint||null,chapters,sections:normalized});}
window.w15PaginationFingerprint=paginationFingerprint;
function bookSectionsFingerprint(pj){let sections=pj.sections||{},normalized={};Object.keys(sections).sort().forEach(key=>{let value=sections[key]||{};normalized[key]={brief:String(value.brief||''),facts:String(value.facts||''),body:String(value.body||'')}});return fingerprintValue({title:String(pj.title||''),author:String(pj.author||''),type:String(pj.type||''),audience:String(pj.audience||''),dedication:String(pj.dedication||''),sections:normalized});}
function recommendedBookSectionKeys(pj){let type=String(pj.type||'').toLowerCase(),educ=/educat|workbook|guide|math|textbook|school|study/.test(type),fiction=/(^|[^a-z])fiction([^a-z]|$)|novel|short stor|story/i.test(type);let keys=['titlePage','copyright','toc'];if(pj.dedication)keys.push('dedication');if(educ)keys.push('introduction','conclusion','glossary','appendix','answerKey','references','aboutAuthor');else if(fiction)keys.push('dedication','acknowledgements','foreword','epilogue','aboutAuthor');else keys.push('dedication','acknowledgements','preface','introduction','conclusion','references','appendix','aboutAuthor');return [...new Set(keys)];}
departmentHandlers['book-sections']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared Book Sections project record is unavailable.'};
 let sections=pj.sections||{},recommended=recommendedBookSectionKeys(pj),labels={titlePage:'Title page',copyright:'Copyright page',dedication:'Dedication',acknowledgements:'Acknowledgements',foreword:'Foreword',preface:'Preface',introduction:'Introduction',toc:'Table of contents',conclusion:'Conclusion',epilogue:'Epilogue',glossary:'Glossary',appendix:'Appendix / supplementary material',references:'References / bibliography',answerKey:'Answer key and worked solutions',aboutAuthor:'About the author'};
 let findings=[],blockingFindingCount=0,completedRecommended=0,wordCount=0,completedOptional=0;
 const add=(code,severity,message,details={})=>{findings.push({code,severity,message,...details});if(severity==='blocking')blockingFindingCount++;};
 recommended.forEach(key=>{
  let section=sections[key]||{},body=String(section.body||'').trim();
  if(body){completedRecommended++;wordCount+=(body.match(/\S+/g)||[]).length;}else add('RECOMMENDED_SECTION_EMPTY','review',(labels[key]||key)+' is recommended for this project but has no saved body.',{section:key});
 });
 Object.keys(sections).forEach(key=>{let body=String(sections[key]?.body||'').trim();if(!recommended.includes(key)&&body){completedOptional++;wordCount+=(body.match(/\S+/g)||[]).length;}if(body){let placeholders=[...body.matchAll(/\[(?:AUTHOR TO COMPLETE|TODO|TBD|TK|INSERT [^\]]+)\]|\b(?:TODO|TBD|TK)\b/gi)];placeholders.forEach(match=>add('UNRESOLVED_SECTION_PLACEHOLDER','blocking','Unresolved author placeholder in '+(labels[key]||key)+': '+match[0]+'.',{section:key,placeholder:match[0]}));}});
 let emptySavedBriefs=Object.entries(sections).filter(([key,value])=>String(value?.brief||'').trim()&&!String(value?.body||'').trim()).map(([key])=>key);
 emptySavedBriefs.forEach(key=>add('SECTION_BRIEF_WITHOUT_DRAFT','review',(labels[key]||key)+' has a saved brief but no section draft.',{section:key}));
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:bookSectionsFingerprint(pj),recommendedSections:recommended,sectionCount:Object.keys(sections).length,completedRecommendedSections:completedRecommended,recommendedSectionCount:recommended.length,optionalSectionsWithContent:completedOptional,wordCount,blockingFindingCount,findingCount:findings.length,findings,manualReviewItems:[
  'Confirm the title page matches the approved book title, subtitle and author name.',
  'Verify copyright ownership, year, ISBN and legal wording from author-supplied facts; do not assume placeholders are correct.',
  'Confirm dedication, acknowledgements, foreword and author biography are accurate and approved by the people named.',
  'Check the introduction and preface do not repeat the opening chapter unnecessarily.',
  'Refresh and verify the table of contents after the chapter order and final page layout are settled.',
  'Check references, glossary, appendices, answer keys and supplementary material for completeness and correct cross-references.',
  'Confirm front matter and back matter appear in the intended order for the selected publishing product.',
  'Resolve every bracketed author placeholder before publication.'
 ],scope:'Deterministic saved-section completeness, recommended-section coverage and unresolved placeholder checks only. This handler does not verify legal ownership, copyright law, ISBN validity, factual claims, citations, endorsements, permissions, pagination or publisher-specific front/back matter rules.',decision:'A completed delivery means the structural Book Sections report was generated. The report remains review-required; the author must resolve blocking placeholders and explicitly confirm the human checklist.'};
 core.bookSections=core.bookSections||{};core.bookSections.lastReview=report;
 return {status:'completed',message:'Book Sections structural report prepared. Resolve blocking placeholders and review the section checklist before confirming the stage.',details:{sectionCount:report.sectionCount,recommendedSectionCount:recommended.length,completedRecommendedSections:completedRecommended,wordCount,findingCount:findings.length,blockingFindingCount,sourceEventId:event.id}};
};
departmentHandlers['interior-design']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared Interior Design project record is unavailable.'};
 let editingStage=activeStages(pj).find(stage=>stage.id==='editing'),editingReport=core.editing?.lastReview,editingFresh=!!editingReport&&editingReport.fingerprint===editingFingerprint(pj),editingConfirmed=!!editingStage&&editingStage.status==='completed'&&editingStage.userAttested===true;
 if(!editingFresh||!editingConfirmed)return {status:'blocked',message:'Complete a fresh Editing and Continuity review and record the author sign-off before starting Interior Design.',details:{editingReportFresh:editingFresh,editingStageStatus:editingStage?.status||'missing',editingUserAttested:!!editingStage?.userAttested,requiresEditingSignoff:true}};
 let design=pj.design||{},findings=[],blockingFindingCount=0;
 const add=(code,severity,message,details={})=>{findings.push({code,severity,message,...details});if(severity==='blocking')blockingFindingCount++;};
 const trims=['6 × 9 in','5 × 8 in','5.5 × 8.5 in','7 × 10 in','8.5 × 11 in'];
 const bindings=['Paperback','Hardcover','Kindle ebook','Paperback + ebook','Hardcover + ebook'];
 const interiors=['Black & white, cream paper','Black & white, white paper','Standard colour','Premium colour'];
 const styles=['Clean literary','Modern nonfiction','Academic / reference','Workbook / instructional','Illustrated / visual','Choose for me based on the book'];
 [['trim',trims,'Trim size'],['binding',bindings,'Binding / output product'],['interior',interiors,'Interior ink and paper'],['style',styles,'Interior design direction']].forEach(([key,allowed,label])=>{
  let value=String(design[key]||'').trim();
  if(!value)add('MISSING_INTERIOR_SPECIFICATION','blocking',label+' has not been selected.',{field:key});
  else if(!allowed.includes(value))add('UNSUPPORTED_INTERIOR_SPECIFICATION','blocking',label+' is not one of the supported saved options.',{field:key,value});
 });
 let print=/Paperback|Hardcover/.test(String(design.binding||'')),ebook=/ebook|Kindle/i.test(String(design.binding||''));
 if(!print&&ebook)add('DIGITAL_ONLY_TRIM','review','Trim size is not used by a Kindle ebook. The saved trim selection is retained for reference only.');
 if(print&&!pj.publishingProfile?.destination)add('MISSING_PUBLISHING_DESTINATION','review','Choose a publishing destination before finalizing print specifications.');
 if(!Array.isArray(pj.chapters)||!pj.chapters.length)add('NO_CHAPTER_STRUCTURE','review','No chapter structure is currently saved; pagination estimates will be unavailable.');
 let chapterWords=(pj.chapters||[]).reduce((n,ch)=>n+words(ch.body||''),0),sectionWords=Object.values(pj.sections||{}).reduce((n,section)=>n+words(section?.body||''),0),wordCount=chapterWords+sectionWords;
 if(wordCount===0)add('NO_SAVED_CONTENT','review','No manuscript or book-section text is available for a rough length estimate.');
 let pageRange=wordCount?{low:Math.max(1,Math.ceil(wordCount/300)),high:Math.max(1,Math.ceil(wordCount/250))}:null;
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:interiorDesignFingerprint(pj),specifications:{trim:design.trim||null,binding:design.binding||null,interior:design.interior||null,style:design.style||null,printProduct:print,digitalProduct:ebook},contentMetrics:{chapterCount:(pj.chapters||[]).length,sectionCount:Object.keys(pj.sections||{}).length,wordCount,roughPageRange:pageRange,estimateBasis:'Approximate 250–300 words per page; not a layout, pagination or publisher calculation.'},findingCount:findings.length,blockingFindingCount,findings,manualReviewItems:[
  'Confirm trim size and binding match the selected publisher product and current official specifications.',
  'Verify paper colour and ink choice against the actual print product and image requirements.',
  'Check inside, outside, top, bottom and gutter margins against the final page count and binding.',
  'Confirm fonts are licensed for embedding and remain readable at the chosen trim size.',
  'Review chapter-opening pages, running headers, folios, section breaks and front/back matter order.',
  'Inspect tables, images, captions, equations, footnotes, hyperlinks and accessibility in the final exported file.',
  'Check widows, orphans, blank pages, overflow, clipped elements and unexpected page breaks.',
  'Recalculate the spine and full-wrap cover template only after final pagination and paper selection.'
 ],scope:'Deterministic specification completeness and rough manuscript-length estimate only. No interior pages are typeset or rendered; no margins, fonts, page breaks, pagination, image resolution, embedded font licensing or publisher rules are technically preflighted or certified.',decision:'A completed delivery means the Interior Design specification review report was generated. It is not a completed interior layout or print-ready file. Author confirmation is still required.'};
 core.interiorDesign=core.interiorDesign||{};core.interiorDesign.lastReview=report;
 return {status:'completed',message:'Interior Design specification report prepared. Resolve blocking specification gaps and review the production checklist.',details:{specifications:report.specifications,wordCount,roughPageRange:pageRange,findingCount:findings.length,blockingFindingCount,sourceEventId:event.id}};
};
departmentHandlers['pagination']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared Pagination and Proofing project record is unavailable.'};
 let chapters=Array.isArray(pj.chapters)?pj.chapters:[],sections=pj.sections||{},findings=[],blockingFindingCount=0;
 const add=(code,severity,message,details={})=>{findings.push({code,severity,message,...details});if(severity==='blocking')blockingFindingCount++;};
 let interiorStage=core.workflow15?.stages?.find(stage=>stage.id==='interior'),interiorConfirmed=!!interiorStage&&interiorStage.status==='completed'&&interiorStage.userAttested===true;
 let interiorReport=core.interiorDesign?.lastReview,interiorFresh=!!interiorReport&&interiorReport.fingerprint===interiorDesignFingerprint(pj)&&!interiorReport.blockingFindingCount;
 if(!interiorConfirmed)add('INTERIOR_STAGE_NOT_CONFIRMED','blocking','The author has not completed and confirmed the Interior Design stage.');
 if(!interiorFresh)add('INTERIOR_REVIEW_NOT_CURRENT','blocking','Run and resolve the Interior Design specification review before preparing pagination proofing.');
 let sectionReport=core.bookSections?.lastReview,sectionsFresh=!!sectionReport&&sectionReport.fingerprint===bookSectionsFingerprint(pj)&&!sectionReport.blockingFindingCount;
 if(!sectionsFresh)add('BOOK_SECTIONS_REVIEW_NOT_CURRENT','blocking','Run and resolve the Book Sections review before preparing pagination proofing.');
 if(!chapters.length)add('NO_CHAPTERS','blocking','No chapter structure is saved.');
 let seen=new Map(),chapterMetrics=[];
 chapters.forEach((chapter,index)=>{
  let title=String(chapter.title||'').trim(),body=String(chapter.body||''),count=words(body),paragraphs=body.split(/\n\s*\n/).filter(part=>part.trim());
  chapterMetrics.push({chapterIndex:index,title:title||'Untitled chapter',wordCount:count,paragraphCount:paragraphs.length});
  if(!title)add('MISSING_CHAPTER_TITLE','blocking','Chapter '+(index+1)+' has no saved title.',{chapterIndex:index});
  if(!body.trim())add('EMPTY_CHAPTER','blocking','Chapter '+(index+1)+' contains no saved text.',{chapterIndex:index});
  let key=title.toLocaleLowerCase();if(key&&seen.has(key))add('DUPLICATE_CHAPTER_TITLE','review','Chapter '+(index+1)+' repeats the title of chapter '+(seen.get(key)+1)+'.',{chapterIndex:index,otherChapterIndex:seen.get(key)});else if(key)seen.set(key,index);
  let tokens=[...body.matchAll(/\[(?:AUTHOR TO COMPLETE|TODO|TBD|TK|INSERT [^\]]+)\]|\b(?:TODO|TBD|TK)\b/gi)];
  tokens.forEach(match=>add('UNRESOLVED_CHAPTER_PLACEHOLDER','blocking','Chapter '+(index+1)+' contains unresolved placeholder '+match[0]+'.',{chapterIndex:index,placeholder:match[0]}));
  paragraphs.forEach((paragraph,pIndex)=>{if(words(paragraph)>500)add('VERY_LONG_PARAGRAPH','review','Chapter '+(index+1)+' paragraph '+(pIndex+1)+' exceeds 500 words; inspect page flow and readability.',{chapterIndex:index,paragraphIndex:pIndex,wordCount:words(paragraph)});});
 });
 let sectionWordCount=Object.values(sections).reduce((n,section)=>n+words(section?.body||''),0),chapterWordCount=chapters.reduce((n,ch)=>n+words(ch.body||''),0),wordCount=chapterWordCount+sectionWordCount;
 let pageRange=interiorReport?.contentMetrics?.roughPageRange||null;
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:paginationFingerprint(pj),interiorReportFingerprint:interiorReport?.fingerprint||null,bookSectionsReportFingerprint:sectionReport?.fingerprint||null,chapterCount:chapters.length,chapterMetrics,contentMetrics:{chapterWordCount,sectionWordCount,wordCount,roughPageRange:pageRange,estimateBasis:'Inherited from the Interior Design estimate of approximately 250–300 words per page; not actual pagination.'},findingCount:findings.length,blockingFindingCount,findings,manualReviewItems:[
  'Open the complete exported proof and verify every page visually at the intended reading size.',
  'Confirm chapter-opening pages, section breaks, running headers and folio placement are consistent.',
  'Verify the table of contents, cross-references and any page-number references against the final proof.',
  'Inspect blank pages, unexpected page breaks, widows, orphans, clipped text and overflow.',
  'Check tables, figures, equations, footnotes, captions and images for splitting or clipping.',
  'Confirm front matter and back matter order, page-numbering conventions and any intentionally unnumbered pages.',
  'Review margins and gutter after final page count and binding are known.',
  'Recheck cover spine width and full-wrap template only after actual pagination is finalized.'
 ],scope:'Deterministic chapter structure, text presence, placeholder and long-paragraph checks only. The page range is a rough estimate inherited from Interior Design. No PDF page rendering, page-number calculation, typesetting, margin/gutter preflight, widows/orphans detection or publisher certification is performed.',decision:'A completed delivery means the Pagination and Proofing checklist was generated. It does not mean exact pagination or a page-by-page proof has been completed; author inspection and confirmation remain required.'};
 core.pagination=core.pagination||{};core.pagination.lastReview=report;
 return {status:'completed',message:'Pagination and Proofing report prepared. Resolve blocking structural findings and inspect the final rendered proof manually.',details:{chapterCount:chapters.length,wordCount,roughPageRange:pageRange,findingCount:findings.length,blockingFindingCount,sourceEventId:event.id}};
};
departmentHandlers['cover-design']=function(event,pj){
 let core=ensure(pj)?.core;if(!core)return {status:'blocked',message:'Shared Cover Design project record is unavailable.'};
 let cover=pj.cover||{},composition=core.designStudio||{},image=String(cover.imageData||composition.imageData||''),findings=[],blockingFindingCount=0;
 const add=(code,severity,message,details={})=>{findings.push({code,severity,message,...details});if(severity==='blocking')blockingFindingCount++;};
 let paginationStage=core.workflow15?.stages?.find(stage=>stage.id==='pagination'),paginationConfirmed=!!paginationStage&&paginationStage.status==='completed'&&paginationStage.userAttested===true;
 if(!paginationConfirmed)add('PAGINATION_STAGE_NOT_CONFIRMED','blocking','The author has not completed and confirmed the current Pagination and Proofing stage.');
 let title=String(composition.title||pj.title||'').trim(),author=String(composition.author||pj.author||'').trim(),edition=String(cover.edition||'Ebook'),print=edition!=='Ebook';
 if(!image)add('MISSING_COVER_ARTWORK','blocking','No saved cover composition is available. Import or create artwork and save the composition first.');
 else if(!/^data:image\/png;base64,/i.test(image))add('UNSUPPORTED_COVER_IMAGE','blocking','The saved cover composition is not a PNG data image.');
 if(!title)add('MISSING_COVER_TITLE','blocking','The cover has no saved title text or project title.');
 if(!author)add('MISSING_COVER_AUTHOR','blocking','The cover has no saved author text or project author.');
 let width=Number(composition.width)||0,height=Number(composition.height)||0;
 if(width<1000||height<1500)add('LOW_OR_UNKNOWN_COVER_PIXEL_DIMENSIONS','review','Saved composition dimensions are below or unknown relative to common print-cover pixel requirements. Check effective resolution at the final physical size.',{width,height});
 if(print){
  let interior=core.interiorDesign?.lastReview,pagination=core.pagination?.lastReview;
  if(!interior||interior.fingerprint!==interiorDesignFingerprint(pj)||interior.blockingFindingCount)add('INTERIOR_REVIEW_NOT_CURRENT','blocking','A current, non-blocking Interior Design review is required for a print cover.');
  if(!pagination||pagination.fingerprint!==paginationFingerprint(pj)||pagination.blockingFindingCount)add('PAGINATION_REVIEW_NOT_CURRENT','blocking','A current, non-blocking Pagination and Proofing review is required before reviewing a print cover.');
  if(!cover.isbn)add('ISBN_NOT_ENTERED','review','No ISBN is saved. Enter only an ISBN that has actually been assigned to this edition.');
  if(!cover.barcode||String(cover.barcode).includes('Let platform'))add('BARCODE_PLAN_REVIEW','review','Confirm whether the selected printer will supply the barcode or whether you will supply a verified barcode file.');
 }
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,fingerprint:coverDesignFingerprint(pj),cover:{platform:cover.platform||null,edition,trim:cover.trim||null,subtitle:cover.subtitle||null,hasVisualConcept:!!String(cover.visual||'').trim(),hasBackDescription:!!String(cover.back||'').trim(),hasAuthorBiography:!!String(cover.bio||'').trim(),hasArtwork:!!image,artworkMimeType:image.match(/^data:([^;]+)/i)?.[1]||null,pixelDimensions:width&&height?{width,height}:null,hasAssignedIsbn:!!cover.isbn,barcodePlan:cover.barcode||null,fullWrapAvailable:false},upstream:{interiorReportCurrent:!!core.interiorDesign?.lastReview&&core.interiorDesign.lastReview.fingerprint===interiorDesignFingerprint(pj),paginationReportCurrent:!!core.pagination?.lastReview&&core.pagination.lastReview.fingerprint===paginationFingerprint(pj)},findingCount:findings.length,blockingFindingCount,findings,manualReviewItems:[
  'Confirm the exact title, subtitle, author name and edition wording on the cover.',
  'Check title and author legibility at thumbnail size and at the final physical size.',
  'Confirm artwork ownership, licences, model/property releases and permissions where applicable.',
  'Inspect contrast, colour, crop, image quality and safe areas at the intended trim size.',
  'Use the current platform template to verify bleed, safe zones, barcode reserve and full-wrap dimensions.',
  'For print, calculate spine width only from the final verified page count and selected paper/binding.',
  'Verify any ISBN and barcode belong to this exact edition; never use an unassigned or invented number.',
  'Check the final cover file in the publisher previewer before upload.'
 ],scope:'Deterministic saved-artwork presence, image MIME type, composition metadata and upstream report freshness checks only. This review does not verify image rights, effective DPI, colour profile, bleed, safe zones, barcode validity, spine width, full-wrap geometry or publisher acceptance. The saved image is a front-cover composition, not a validated print wrap.',decision:'A completed delivery means the front-cover composition review report was generated. Author confirmation records review of the checklist only; it does not certify a print-ready full-wrap file.'};
 core.coverDesign=core.coverDesign||{};core.coverDesign.lastReview=report;
 return {status:'completed',message:'Cover Design review report prepared. Resolve blocking artwork/upstream gaps and inspect rights, resolution and print-template requirements manually.',details:{edition,hasArtwork:!!image,pixelDimensions:report.cover.pixelDimensions,findingCount:findings.length,blockingFindingCount,sourceEventId:event.id}};
};
departmentHandlers['editing']=function(event,pj){
 let core=ensure(pj)?.core;
 if(!core)return {status:'blocked',message:'Shared manuscript and editing record is unavailable.'};
 let chapters=Array.isArray(pj.chapters)?pj.chapters:[];
 if(!chapters.length||!chapters.some(ch=>String(ch.body||'').trim()))return {status:'blocked',message:'Add manuscript chapter text before requesting an Editing and Continuity review.',details:{requiresManuscript:true,chapterCount:chapters.length}};
 let findings=[],chapterMetrics=[],allText=chapters.map(ch=>String(ch.body||'')).join('\n\n');
 const add=(code,severity,message,location={})=>findings.push({code,severity,message,...location});
 const titleSeen=new Map();
 chapters.forEach((chapter,index)=>{
  let title=String(chapter.title||'').trim(),body=String(chapter.body||''),count=words(body);
  chapterMetrics.push({chapterIndex:index,title:title||'Untitled chapter',wordCount:count,paragraphCount:body.split(/\n\s*\n/).filter(part=>part.trim()).length});
  if(!title)add('MISSING_CHAPTER_TITLE','review','Chapter '+(index+1)+' has no saved title.',{chapterIndex:index});
  let key=title.toLocaleLowerCase();
  if(key&&titleSeen.has(key))add('DUPLICATE_CHAPTER_TITLE','review','Chapter title duplicates chapter '+(titleSeen.get(key)+1)+'.',{chapterIndex:index,otherChapterIndex:titleSeen.get(key)});
  else if(key)titleSeen.set(key,index);
  if(!body.trim())add('EMPTY_CHAPTER','major','Chapter '+(index+1)+' contains no saved manuscript text.',{chapterIndex:index});
  else if(count<40)add('SHORT_CHAPTER_DRAFT','informational','Chapter '+(index+1)+' is unusually short; confirm that it is intentional.',{chapterIndex:index,wordCount:count});
 });
 let characterList=Array.isArray(pj.characterBible?.characters)?pj.characterBible.characters:[];
 characterList.forEach((character,index)=>{
  let name=String(character.name||'').trim();
  if(name&&!allText.toLocaleLowerCase().includes(name.toLocaleLowerCase()))add('CHARACTER_NAME_NOT_FOUND','informational','Character Bible name "'+name+'" was not found in the current manuscript text. Confirm whether this character should appear.',{characterIndex:index,characterName:name});
 });
 let names=characterList.map(x=>String(x.name||'').trim().toLocaleLowerCase()).filter(Boolean);
 let duplicateNames=[...new Set(names.filter((name,index)=>names.indexOf(name)!==index))];
 duplicateNames.forEach(name=>add('DUPLICATE_CHARACTER_PROFILE','review','The Character Bible contains more than one profile named "'+name+'".',{characterName:name}));
 let plan=pj.narrativePlan||{};
 let manualReviewItems=[
  {id:'pov-consistency',label:'Confirm point of view and narrator remain consistent across chapters.'},
  {id:'tense-consistency',label:'Confirm tense remains consistent, including intentional tense shifts.'},
  {id:'character-voice',label:'Check character voice, motivations, knowledge and behaviour against the Character Bible.'},
  {id:'timeline-continuity',label:'Check dates, ages, travel, chronology and elapsed time.'},
  {id:'relationship-continuity',label:'Check relationships, names, titles and changes in character status.'},
  {id:'setting-continuity',label:'Check locations, physical details, objects and setting facts.'},
  {id:'plot-thread-continuity',label:'Check setup, payoffs, unresolved threads and cause-and-effect between chapters.'},
  {id:'author-voice',label:'Confirm the language, terminology and intended author voice are preserved.'}
 ].map(item=>({...item,status:'pending'}));
 let fingerprint=editingFingerprint(pj),revision=Number(core.content?.manuscriptRevision)||0,previous=core.editing?.lastReview;
 if(previous&&previous.fingerprint!==fingerprint){
  let stage=core.workflow15.stages.find(item=>item.id==='editing');
  if(stage)stage.userAttested=false;
 }
 let report={status:'review-required',checkedAt:now(),sourceEventId:event.id,manuscriptRevision:revision,fingerprint,chapterCount:chapters.length,totalWords:words(allText),chapterMetrics,findings,findingCount:findings.length,manualReviewItems,manualReviewStatus:'pending-user-review',narrativeControls:{pov:plan.pov||null,narrator:plan.narrator||null,tense:plan.tense||null,sceneAssignmentsPresent:!!String(plan.sceneAssignments||'').trim(),knowledgeScopePresent:!!String(plan.knowledgeScope||'').trim()},scope:'Deterministic structural checks and a human review checklist only. This handler does not rewrite text or establish grammar correctness, semantic continuity, factual accuracy, plagiarism/originality, legal compliance or specialist validity.',decision:'No editing pass or continuity approval is implied. A human must review the checklist and explicitly confirm the stage.'};
 core.editing=core.editing||{};core.editing.lastReview=report;core.editing.lastRunAt=report.checkedAt;
 return {status:'completed',message:'Editing and Continuity review report prepared. Review the findings and complete the human checklist before confirming the stage.',details:{chapterCount:chapters.length,totalWords:report.totalWords,findingCount:findings.length,manualReviewItems:manualReviewItems.length,manuscriptRevision:revision,reviewStatus:report.status,sourceEventId:event.id}};
};
function productionReadinessFingerprint(pj){let c=pj.core||{},stages=activeStages(pj).map(stage=>({id:stage.id,status:stage.status,userAttested:!!stage.userAttested}));return fingerprintValue({qac:c.quality?.lastRun?.projectFingerprint||null,qacStatus:c.quality?.lastRun?.status||null,qacCheckedAt:c.quality?.lastRun?.checkedAt||null,qacFindings:(c.quality?.lastRun?.findings||[]).length,bookSections:c.bookSections?.lastReview?.fingerprint||null,character:c.characterDevelopment?.lastReview?.fingerprint||null,narrative:c.narrativeArchitecture?.lastReview?.fingerprint||null,editing:c.editing?.lastReview?.fingerprint||null,interior:c.interiorDesign?.lastReview?.fingerprint||null,pagination:c.pagination?.lastReview?.fingerprint||null,cover:c.coverDesign?.lastReview?.fingerprint||null,standards:{destination:c.registry?.publishingStandardsReview?.destination||null,format:c.registry?.publishingStandardsReview?.selectedOutputFormat||null,checkedAt:c.registry?.publishingStandardsReview?.checkedAt||null,staleRuleCount:c.registry?.publishingStandardsReview?.staleRuleCount??null},export:c.integrity?.lastExport?{status:c.integrity.lastExport.status,packageVerified:c.integrity.lastExport.packageVerified,at:c.integrity.lastExport.at}:null,stages});}
function buildProductionReadinessReport(pj,sourceEventId=null){
 let core=ensure(pj)?.core,findings=[],upstreamReports=[];
 const add=(severity,code,message,department)=>findings.push({severity,code,message,department});
 const check=(department,report,expectedFingerprint,required=true)=>{
  let fresh=!!report&&(!expectedFingerprint||report.fingerprint===expectedFingerprint),blocking=Number(report?.blockingFindingCount)||0;
  upstreamReports.push({department,status:report?.status||'missing',fresh,blockingFindingCount:blocking,checkedAt:report?.checkedAt||null});
  if(required&&!report)add('blocking','MISSING_UPSTREAM_REVIEW',department+' review has not been run.',department);
  else if(required&&!fresh)add('blocking','STALE_UPSTREAM_REVIEW',department+' review does not match the current saved project data.',department);
  else if(required&&blocking)add('blocking','UPSTREAM_BLOCKING_FINDINGS',department+' review contains '+blocking+' blocking finding(s).',department);
 };
 let q=core.quality?.lastRun;
 if(!q)add('blocking','QAC_NOT_RUN','The deterministic WQAC baseline has not been run.','QAC');
 else{
  if(typeof wqacFingerprint==='function'&&q.projectFingerprint!==wqacFingerprint(pj))add('blocking','QAC_STALE','The WQAC baseline no longer matches the current manuscript and project data.','QAC');
  if(q.status==='blocked')add('blocking','QAC_CRITICAL_FINDINGS','The WQAC baseline found critical structural issues.','QAC');
  else if(q.status==='needs-review')add('review','QAC_MAJOR_FINDINGS','The WQAC baseline found major structural issues that require review.','QAC');
 }
 check('Book Sections',core.bookSections?.lastReview,bookSectionsFingerprint(pj));
 if(activeStages(pj).some(stage=>stage.id==='characters')){
  check('Character Development',core.characterDevelopment?.lastReview,fingerprintValue(pj.characterBible?.characters||[]));
  check('Narrative Architecture',core.narrativeArchitecture?.lastReview,fingerprintValue({plan:pj.narrativePlan||{},chapterTitles:(pj.chapters||[]).map(ch=>String(ch.title||''))}));
 }
 check('Editing and Continuity',core.editing?.lastReview,editingFingerprint(pj));
 check('Interior Design',core.interiorDesign?.lastReview,interiorDesignFingerprint(pj));
 check('Pagination and Proofing',core.pagination?.lastReview,paginationFingerprint(pj));
 check('Cover Design',core.coverDesign?.lastReview,coverDesignFingerprint(pj));
 let profile=pj.publishingProfile||{},standards=core.registry?.publishingStandardsReview;
 if(profile.destination&&profile.selectedOutputFormat){
  if(!standards)add('review','PUBLISHING_STANDARDS_NOT_REVIEWED','No cached Publishing Standards review is recorded for the selected destination and product.','Publishing Standards');
  else if(standards.destination!==profile.destination||standards.selectedOutputFormat!==profile.selectedOutputFormat)add('blocking','PUBLISHING_STANDARDS_STALE','Publishing Standards review does not match the current destination or product.','Publishing Standards');
  else {
   if(standards.staleRuleCount)add('review','PUBLISHING_RULES_STALE','One or more cached publishing rules are stale and require current official-source verification.','Publishing Standards');
   if(standards.additionalReviewCount)add('review','PUBLISHING_RULES_REQUIRE_REVIEW',standards.additionalReviewCount+' cached publisher rules require manual review; this checklist is not a compliance pass.','Publishing Standards');
  }
 }
 let stageConsistency=[];
 for(let stage of activeStages(pj)){
  if(stage.status!=='completed'||stage.id==='quality'||stage.id==='export')continue;
  let result=stageCheck(pj,stage);
  stageConsistency.push({stageId:stage.id,status:stage.status,checkOk:result.ok,message:result.msg});
  if(result.ok!==true)add('blocking','COMPLETED_STAGE_EVIDENCE_FAILED','Stage '+stage.id+' is marked completed but its current evidence is not confirmed: '+result.msg,stage.label);
 }
 let fullPlatformValidation=core.quality?.fullPlatformValidation===true;
 if(!fullPlatformValidation)add('scope-limit','FULL_PLATFORM_VALIDATION_NOT_IMPLEMENTED','Full semantic, factual, legal, originality, technical-preflight and live publisher-rule validation is not implemented; publication clearance is unavailable.','QAC');
 let blockingFindingCount=findings.filter(item=>item.severity==='blocking').length,reviewFindingCount=findings.filter(item=>item.severity==='review').length;
 let report={status:blockingFindingCount?'blocked':reviewFindingCount?'review-required':'baseline-only',checkedAt:now(),sourceEventId, fingerprint:productionReadinessFingerprint(pj),fullPlatformValidation,publicationClearance:'not-approved',blockingFindingCount,reviewFindingCount,findings,upstreamReports,stageConsistency,decision:'This cross-department report is an evidence consistency check, not a publication approval or external audit. Full platform validation remains unavailable.'};
 core.quality.productionReadiness=report;
 return report;
}
window.w15BuildProductionReadinessReport=buildProductionReadinessReport;
departmentHandlers['quality-control']=function(event,pj){
 if(typeof buildWQACReport!=='function')return {status:'blocked',message:'Structural QAC engine is unavailable in this application session.',details:{requiresImplementation:true}};
 let report=buildWQACReport(pj);
 report.projectFingerprint=typeof wqacFingerprint==='function'?wqacFingerprint(pj):null;
 report.stale=false;
 pj.core.quality=pj.core.quality||{};
 pj.core.quality.lastRun=report;
 pj.core.quality.releaseStatus=report.status;
 let qualityStage=pj.core.workflow15?.stages?.find(stage=>stage.id==='quality');if(qualityStage){qualityStage.status='needs-review';qualityStage.userAttested=false;}
 let readiness=buildProductionReadinessReport(pj,event.id);
 pj.core.auditMeta=pj.core.auditMeta||{};
 pj.core.auditMeta.qacLastRun={status:report.status,checkedAt:report.checkedAt,checks:report.checks,findings:report.findings?.length||0,productionReadinessStatus:readiness.status,productionReadinessFindings:readiness.findings.length,sourceEventId:event.id};
 return {status:'completed',message:'Structural QAC and cross-department evidence consistency review executed. This is not publication clearance.',details:{reportStatus:report.status,checks:report.checks,findings:report.findings?.length||0,productionReadinessStatus:readiness.status,productionReadinessBlocking:readiness.blockingFindingCount,fullPlatformValidation:readiness.fullPlatformValidation,sourceEventId:event.id}};
};
departmentHandlers['sheriff']=function(event,pj){
 let q=pj.core.quality?.lastRun,readiness=pj.core.quality?.productionReadiness,issues=[];
 if(!q)issues.push('No QAC evidence exists.');
 else if(typeof wqacFingerprint==='function'&&q.projectFingerprint!==wqacFingerprint(pj))issues.push('QAC evidence is stale against the current project.');
 if(q&&q.status!=='baseline-passed')issues.push('The structural QAC baseline has findings or is not fully passed.');
 if(!readiness)issues.push('No cross-department production-readiness report exists.');
 else{
  if(readiness.fingerprint!==productionReadinessFingerprint(pj))issues.push('The cross-department production-readiness report is stale.');
  if(readiness.blockingFindingCount)issues.push(readiness.blockingFindingCount+' blocking cross-department evidence issue(s) remain.');
  if(readiness.fullPlatformValidation!==true)issues.push('Full platform-specific validation is not implemented; publication clearance remains unavailable.');
 }
 let required=['brief','plan','characters','manuscript','frontback','editing','interior','pagination','cover','quality'];
 for(let id of required){let stage=activeStages(pj).find(x=>x.id===id);if(stage&&stage.status==='completed'){let check=stageCheck(pj,stage);if(check.ok===false)issues.push('Stage '+id+' is marked complete although its current evidence fails: '+check.msg);}}
 let result={status:issues.length?'intervention-required':'audit-clear',at:now(),issues,checkedQacAt:q?.checkedAt||null,productionReadinessFingerprint:readiness?.fingerprint||null,sourceEventId:event.id,scope:'Local independent consistency audit; not tamper-proof and not an external auditor. It cannot certify semantic accuracy, legal compliance, originality or publisher acceptance.'};
 pj.core.auditMeta=pj.core.auditMeta||{};pj.core.auditMeta.sheriffLastRun=result;
 return {status:'completed',message:'Independent local consistency audit executed; inspect the intervention findings.',details:result};
};
window.w15RegisterDepartmentHandler=function(consumer,handler){consumer=String(consumer||'').trim();if(!consumer||typeof handler!=='function')return {ok:false,reason:'invalid-handler'};departmentHandlers[consumer]=handler;return {ok:true,consumer};};
window.w15HasDepartmentHandler=function(consumer){return typeof departmentHandlers[String(consumer||'').trim()]==='function';};
window.w15ClaimDepartmentEvent=function(consumer,workerId,eventId){
 let pj=p();if(!pj)return null;ensure(pj);consumer=String(consumer||'').trim();workerId=String(workerId||'').trim();if(!consumer||!workerId)return null;
 let event=pj.core.departmentNetwork.events.find(e=>(!eventId||e.id===eventId)&&Array.isArray(e.deliveries)&&e.deliveries.some(d=>d.consumer===consumer&&(d.status==='queued'||(d.status==='running'&&d.leaseUntil&&Date.parse(d.leaseUntil)<=Date.now()))));
 if(!event)return null;
 let delivery=event.deliveries.find(d=>d.consumer===consumer&&(d.status==='queued'||(d.status==='running'&&d.leaseUntil&&Date.parse(d.leaseUntil)<=Date.now())));
 if(!delivery)return null;
 delivery.status='running';delivery.claimedBy=workerId;delivery.claimedAt=now();delivery.leaseUntil=new Date(Date.now()+5*60*1000).toISOString();delivery.attempts=(delivery.attempts||0)+1;delivery.updatedAt=now();delivery.retryable=false;
 syncDepartmentEventStatus(event);event.updatedAt=now();persist15();render();return {...JSON.parse(JSON.stringify(event)),claimedDelivery:JSON.parse(JSON.stringify(delivery))};
};
window.w15HeartbeatDepartmentEvent=function(eventId,consumer,workerId){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);
 let event=pj.core.departmentNetwork.events.find(e=>e.id===eventId);if(!event)return {ok:false,reason:'event-not-found'};
 let delivery=event.deliveries?.find(d=>d.consumer===String(consumer||''));if(!delivery)return {ok:false,reason:'delivery-not-found'};
 if(delivery.status!=='running'||delivery.claimedBy!==String(workerId||''))return {ok:false,reason:'claim-mismatch'};
 if(delivery.leaseUntil&&Date.parse(delivery.leaseUntil)<=Date.now())return {ok:false,reason:'lease-expired'};
 delivery.leaseUntil=new Date(Date.now()+5*60*1000).toISOString();delivery.heartbeatAt=now();delivery.updatedAt=delivery.heartbeatAt;event.updatedAt=delivery.updatedAt;
 persist15();return {ok:true,leaseUntil:delivery.leaseUntil};
};
window.w15ResolveDepartmentEvent=function(eventId,consumer,workerId,outcome,message,details={}){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);
 let event=pj.core.departmentNetwork.events.find(e=>e.id===eventId);if(!event)return {ok:false,reason:'event-not-found'};
 let delivery=event.deliveries?.find(d=>d.consumer===String(consumer||''));if(!delivery)return {ok:false,reason:'delivery-not-found'};
 if(delivery.status!=='running'||delivery.claimedBy!==String(workerId||''))return {ok:false,reason:'claim-mismatch'};
 if(delivery.leaseUntil&&Date.parse(delivery.leaseUntil)<=Date.now())return {ok:false,reason:'lease-expired'};
 if(!['completed','blocked','failed'].includes(outcome))return {ok:false,reason:'invalid-outcome'};
 delivery.status=outcome;delivery.resolvedAt=now();delivery.updatedAt=delivery.resolvedAt;delivery.resultMessage=String(message||'');delivery.resultDetails=details&&typeof details==='object'?details:{};delivery.retryable=outcome==='failed';delivery.claimedBy=null;delivery.leaseUntil=null;
 syncDepartmentEventStatus(event);event.updatedAt=delivery.updatedAt;persist15();render();return {ok:true,status:delivery.status,eventStatus:event.status};
};
window.w15RunDepartmentDelivery=async function(eventId,consumer,workerId='writheon-local-worker'){let pj=p();if(!pj)return {ok:false,reason:'no-project'};let claim=window.w15ClaimDepartmentEvent(consumer,workerId,eventId);if(!claim)return {ok:false,reason:'not-claimable'};let handler=departmentHandlers[String(consumer||'')];if(typeof handler!=='function'){let blocked=window.w15ResolveDepartmentEvent(eventId,consumer,workerId,'blocked','No execution handler is registered for this department.',{requiresImplementation:true});return {...blocked,reason:'handler-not-registered'};}try{let result=await handler(claim,pj)||{};let status=['completed','blocked','failed'].includes(result.status)?result.status:'blocked';let resolved=window.w15ResolveDepartmentEvent(eventId,consumer,workerId,status,String(result.message||'Department handler returned no explanation.'),result.details||{});persist15();render();return {...resolved,consumer,eventId,message:String(result.message||''),details:result.details||{}};}catch(error){let message=String(error?.message||error||'Department handler failed');let failed=window.w15ResolveDepartmentEvent(eventId,consumer,workerId,'failed',message,{handlerException:true});persist15();render();return {...failed,reason:'handler-exception',message};}};
function departmentDeliveryClaimable(delivery){return delivery?.status==='queued'||(delivery?.status==='running'&&delivery.leaseUntil&&Date.parse(delivery.leaseUntil)<=Date.now());}
window.w15QueueRunnerState={running:false,stopRequested:false,executed:0,completed:0,blocked:0,failed:0,skipped:0,currentTask:null};
window.w15AutoRunPendingEventIds=window.w15AutoRunPendingEventIds||new Set();
window.w15StopReadyDepartmentQueue=function(){let state=window.w15QueueRunnerState;if(!state?.running)return {ok:false,reason:'not-running'};state.stopRequested=true;let el=document.getElementById('w15AutoRunStatus');if(el)el.textContent='Stop requested. The current department task will finish before the runner pauses.';return {ok:true,stopRequested:true};};
window.w15RunReadyDepartmentQueue=async function(options={}){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};
 let eventFilter=typeof options==='string'?options:String(options?.eventId||''),eventFilters=Array.isArray(options?.eventIds)?new Set(options.eventIds):eventFilter?new Set([eventFilter]):null,automaticRun=options?.automatic===true,maxTasks=Math.max(1,Math.min(100,Number(options?.maxTasks)||30)),workerId=String(options?.workerId||'writheon-auto-runner');
 let state=window.w15QueueRunnerState;
 if(state.running)return {ok:false,reason:'already-running'};
 Object.assign(state,{running:true,stopRequested:false,executed:0,completed:0,blocked:0,failed:0,skipped:0,currentTask:null});
 let attempted=new Set();
 const queueCounts=()=>{let automated=0,manual=0;for(let event of window.w15GetDepartmentEvents(500)){if(eventFilters&&!eventFilters.has(event.id))continue;for(let delivery of event.deliveries||[]){if(!departmentDeliveryClaimable(delivery))continue;if(window.w15HasDepartmentHandler(delivery.consumer))automated++;else if(delivery.status==='queued')manual++;}}return {automated,manual};};
 const updateStatus=message=>{let el=document.getElementById('w15AutoRunStatus');if(el)el.textContent=message;let run=document.getElementById('w15AutoRunButton'),stop=document.getElementById('w15AutoRunStop');if(run)run.disabled=state.running||pj.core.workflow15.executionMode==='manual';if(stop)stop.disabled=!state.running;};
 updateStatus('Department task runner started. Manual-workspace tasks will remain queued.');
 try{
  while(state.executed<maxTasks&&!state.stopRequested){
   let next=null,events=window.w15GetDepartmentEvents(500).slice().reverse();
   for(let event of events){
    if(eventFilters&&!eventFilters.has(event.id))continue;
    for(let delivery of event.deliveries||[]){
     let key=event.id+'|'+delivery.consumer;
     if(departmentDeliveryClaimable(delivery)&&window.w15HasDepartmentHandler(delivery.consumer)&&!attempted.has(key)){next={eventId:event.id,consumer:delivery.consumer,message:event.message,key};break;}
    }
    if(next)break;
   }
   if(!next)break;
   attempted.add(next.key);state.currentTask=next.consumer+' — '+next.message;
   updateStatus('Running '+next.consumer+': '+next.message+' · '+state.executed+' of '+maxTasks+' task limit.');
   let result=await window.w15RunDepartmentDelivery(next.eventId,next.consumer,workerId);
   if(!result.ok)state.skipped++;
   else if(result.status==='completed')state.completed++;
   else if(result.status==='blocked')state.blocked++;
   else if(result.status==='failed')state.failed++;
   state.executed++;
   updateStatus('Processed '+state.executed+' task(s): '+state.completed+' completed, '+state.blocked+' blocked, '+state.failed+' failed. Current: '+next.consumer+'.');
  }
  if(automaticRun&&eventFilters){
   for(let id of eventFilters){let event=window.w15GetDepartmentEvents(500).find(item=>item.id===id),queued=event?.deliveries?.some(delivery=>departmentDeliveryClaimable(delivery)&&window.w15HasDepartmentHandler(delivery.consumer));if(!queued)window.w15AutoRunPendingEventIds.delete(id);}
  }
  let remaining=queueCounts(),stopped=state.stopRequested,limitReached=state.executed>=maxTasks&&remaining.automated>0;
  let summary='Task run '+(stopped?'paused':limitReached?'reached its task limit':'finished')+': '+state.completed+' completed, '+state.blocked+' blocked, '+state.failed+' failed, '+state.skipped+' skipped. '+remaining.automated+' registered task(s) remain queued; '+remaining.manual+' manual-workspace task(s) remain queued.';
  updateStatus(summary);
  return {ok:true,executed:state.executed,completed:state.completed,blocked:state.blocked,failed:state.failed,skipped:state.skipped,queuedAutomated:remaining.automated,queuedManual:remaining.manual,stopped,limitReached,summary};
 }catch(error){
  let message=String(error?.message||error||'Department task runner failed');updateStatus('Task runner stopped with an error: '+message);return {ok:false,reason:'runner-exception',message,executed:state.executed};
 }finally{
  state.running=false;state.currentTask=null;let run=document.getElementById('w15AutoRunButton'),stop=document.getElementById('w15AutoRunStop');if(run)run.disabled=pj.core.workflow15.executionMode==='manual';if(stop)stop.disabled=true;
 }
};
window.w15AutoDrainPromise=window.w15AutoDrainPromise||null;
window.w15AutoDrainLastResult=null;
window.w15DrainAutoDepartmentQueue=async function(){
 if(window.w15AutoDrainPromise)return window.w15AutoDrainPromise;
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);if(pj.core.workflow15.executionMode!=='automatic')return {ok:false,reason:'automatic-mode-not-selected'};
 const drainPromise=(async()=>{
  let total={executed:0,completed:0,blocked:0,failed:0,skipped:0},cycles=0,last=null,busyWaits=0;
  while(pj.core.workflow15.executionMode==='automatic'&&window.w15AutoRunPendingEventIds.size&&cycles<10){
   if(window.w15QueueRunnerState.running){
    if(busyWaits++>=200){last={ok:false,reason:'runner-busy-timeout'};break;}
    await new Promise(resolve=>setTimeout(resolve,25));
    continue;
   }
   let ids=[...window.w15AutoRunPendingEventIds];
   last=await window.w15RunReadyDepartmentQueue({eventIds:ids,maxTasks:100,automatic:true});
   if(!last.ok&&last.reason==='already-running')continue;
   if(!last.ok||last.stopped||last.executed===0)break;
   for(let key of ['executed','completed','blocked','failed','skipped'])total[key]+=last[key]||0;
   cycles++;
  }
  window.w15AutoDrainLastResult={...total,ok:!!last?.ok,cycles,pendingEvents:window.w15AutoRunPendingEventIds.size,last};
  return window.w15AutoDrainLastResult;
 })();
 window.w15AutoDrainPromise=drainPromise;
 try{return await drainPromise;}finally{if(window.w15AutoDrainPromise===drainPromise)window.w15AutoDrainPromise=null;}
};
window.w15AutoResumeTimer=null;
window.w15ResumeAutoDepartmentQueue=function(){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);if(pj.core.workflow15.executionMode!=='automatic')return {ok:false,reason:'automatic-mode-not-selected'};
 if(window.w15AutoResumeTimer){clearTimeout(window.w15AutoResumeTimer);window.w15AutoResumeTimer=null;}
 let nextLease=Infinity,queuedEvents=0,nowMs=Date.now();
 for(let event of window.w15GetDepartmentEvents(500)){
  if(event.autoResumeEligible!==true)continue;
  let claimable=(event.deliveries||[]).some(delivery=>window.w15HasDepartmentHandler(delivery.consumer)&&departmentDeliveryClaimable(delivery));
  if(claimable){window.w15AutoRunPendingEventIds.add(event.id);queuedEvents++;}
  else for(let delivery of event.deliveries||[])if(delivery.status==='running'&&delivery.leaseUntil&&Date.parse(delivery.leaseUntil)>nowMs&&window.w15HasDepartmentHandler(delivery.consumer))nextLease=Math.min(nextLease,Date.parse(delivery.leaseUntil));
 }
 if(window.w15AutoRunPendingEventIds.size&&!window.w15QueueRunnerState.running)setTimeout(()=>window.w15DrainAutoDepartmentQueue(),0);
 if(nextLease<Infinity)window.w15AutoResumeTimer=setTimeout(()=>window.w15ResumeAutoDepartmentQueue(),Math.max(1000,nextLease-Date.now()+100));
 let result={ok:true,queuedEvents,nextLeaseAt:nextLease<Infinity?new Date(nextLease).toISOString():null,pendingEventCount:window.w15AutoRunPendingEventIds.size};window.w15AutoResumeLastResult=result;return result;
};
window.w15SetExecutionMode=function(mode){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);
 if(!['manual','hybrid','automatic'].includes(mode))return {ok:false,reason:'invalid-mode'};
 pj.core.workflow15.executionMode=mode;
 if(mode!=='automatic'){window.w15AutoRunPendingEventIds.clear();if(window.w15AutoResumeTimer){clearTimeout(window.w15AutoResumeTimer);window.w15AutoResumeTimer=null;}if(window.w15QueueRunnerState.running)window.w15StopReadyDepartmentQueue();}
 persist15();render();
 if(mode==='automatic')window.w15AutoRunPendingEventIds.clear();
 return {ok:true,mode};
};
window.w15RetryDepartmentEvent=function(eventId,consumer){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);
 let event=pj.core.departmentNetwork.events.find(e=>e.id===eventId);if(!event)return {ok:false,reason:'event-not-found'};
 let delivery=event.deliveries?.find(d=>d.consumer===String(consumer||''));if(!delivery)return {ok:false,reason:'delivery-not-found'};
 if(delivery.status!=='failed'||delivery.retryable!==true)return {ok:false,reason:'not-retryable'};
 delivery.status='queued';delivery.retryable=false;delivery.claimedBy=null;delivery.leaseUntil=null;delivery.updatedAt=now();delivery.retryRequestedAt=delivery.updatedAt;
 syncDepartmentEventStatus(event);event.updatedAt=delivery.updatedAt;persist15();render();return {ok:true,status:delivery.status,eventStatus:event.status};
};
window.w15RenderSystem=render;
// Character Bible and narrative architecture — locally editable and saved with the shared project.
function characterData(pj){if(!pj.characterBible||Array.isArray(pj.characterBible))pj.characterBible={characters:Array.isArray(pj.characterBible)?pj.characterBible:[]};if(!Array.isArray(pj.characterBible.characters))pj.characterBible.characters=[];return pj.characterBible}
function renderCharacters(){let pj=p();if(!pj)return;ensure(pj);let b=characterData(pj),list=$('w15CharacterList');if(list){list.innerHTML='';b.characters.forEach((c,i)=>{let d=document.createElement('div');d.className='item';d.innerHTML=`<div><b>${esc15(c.name)}</b><div class="muted">${esc15(c.personality||'Personality not described')}</div></div><button class="smallbtn danger" onclick="w15DeleteCharacter(${i})">Delete</button>`;list.append(d)});if(!list.children.length)list.textContent='No character profiles saved.'}let n=pj.narrativePlan||{};if($('w15POV'))$('w15POV').value=n.pov||'First person';if($('w15Narrator'))$('w15Narrator').value=n.narrator||'';if($('w15Tense'))$('w15Tense').value=n.tense||'Past tense';if($('w15ScenePOV'))$('w15ScenePOV').value=n.sceneAssignments||'';if($('w15KnowledgeScope'))$('w15KnowledgeScope').value=n.knowledgeScope||''}
window.w15SaveCharacter=function(){let pj=p();if(!pj)return alert('Open a project first.');let name=$('w15CharName').value.trim();if(!name)return alert('Enter a character name.');let fields={name,personality:$('w15CharPersonality').value,values:$('w15CharValues').value,strengths:$('w15CharStrengths').value,flaws:$('w15CharFlaws').value,motivations:$('w15CharMotivations').value,fears:$('w15CharFears').value,emotionalNeeds:$('w15CharNeeds').value,judgment:$('w15CharJudgment').value,communication:$('w15CharCommunication').value,relationships:$('w15CharRelationships').value,boundaries:$('w15CharBoundaries').value,backstory:$('w15CharBackstory').value,contradictions:$('w15CharContradictions').value,habits:$('w15CharHabits').value,behavioralLimits:$('w15CharLimits').value,updated:now()};let bible=characterData(pj);let idx=bible.characters.findIndex(x=>x.name.toLowerCase()===name.toLowerCase());if(idx>=0)bible.characters[idx]=fields;else bible.characters.push(fields);log(pj,'character-saved','character-development','Saved character profile: '+name,{characterCount:bible.characters.length});window.w15MarkDependency('character-bible',{change:'character-profile-saved',character:name,characterCount:bible.characters.length});persist15();renderCharacters();$('w15CharacterStatus').textContent='Saved '+name+' to the project Character Bible.';if($('w15CharacterReviewStatus'))$('w15CharacterReviewStatus').textContent='Character profile saved. Run the Character Development review to check consistency and completeness.';notify('Character saved',name+' has been added to the Character Bible.')};
window.w15DeleteCharacter=function(i){let pj=p();if(!pj)return;let bible=characterData(pj);if(!bible.characters[i])return;if(!confirm('Delete this character profile?'))return;let name=bible.characters[i].name;bible.characters.splice(i,1);log(pj,'character-deleted','character-development','Deleted character profile: '+name);window.w15MarkDependency('character-bible',{change:'character-profile-deleted',character:name,characterCount:bible.characters.length});persist15();renderCharacters()};
window.w15SaveNarrative=function(){let pj=p();if(!pj)return alert('Open a project first.');pj.narrativePlan={pov:$('w15POV').value,narrator:$('w15Narrator').value,tense:$('w15Tense').value,sceneAssignments:$('w15ScenePOV').value,knowledgeScope:$('w15KnowledgeScope').value,updated:now()};log(pj,'narrative-plan-saved','narrative-architecture','Saved narrative point-of-view and tense controls',pj.narrativePlan);window.w15MarkDependency('narrative-architecture',{change:'narrative-controls-saved'});persist15();$('w15NarrativeStatus').textContent='Narrative architecture saved. Drafting prompts will receive these controls.';if($('w15NarrativeReviewStatus'))$('w15NarrativeReviewStatus').textContent='Narrative settings saved. Run the Narrative Architecture review to check consistency.';notify('Narrative plan saved','POV, narrator, tense and knowledge scope saved.')};
window.w15LoadNarrative=function(){let pj=p();if(!pj)return;let plan=pj.narrativePlan||{};for(const [id,key] of [['w15POV','pov'],['w15Narrator','narrator'],['w15Tense','tense'],['w15ScenePOV','sceneAssignments'],['w15KnowledgeScope','knowledgeScope']]){let el=$(id);if(el&&plan[key]!==undefined)el.value=plan[key];}let report=pj.core?.narrativeArchitecture?.lastReview,status=$('w15NarrativeReviewStatus');if(status)status.textContent=report?'Last narrative review: '+report.blockingFindingCount+' blocking finding(s), '+report.findingCount+' total finding(s). Save changes and rerun the review if the plan has changed.':'Narrative architecture has not yet been reviewed.';};
async function runWorkspaceReview(type,consumer,message,statusId){let pj=p();if(!pj)return {status:'blocked',message:'Open a project first.'};let events=window.w15GetDepartmentEvents(100),event=events.find(item=>item.type===type&&item.deliveries?.some(delivery=>delivery.consumer===consumer&&['queued','retryable'].includes(delivery.status)));if(!event){event=publishDepartmentEvent(pj,type,consumer,message,{requestedAt:now()});persist15();render();}let delivery=event.deliveries?.find(item=>item.consumer===consumer);if(delivery?.status==='completed'){let report=consumer==='character-development'?pj.core?.characterDevelopment?.lastReview:pj.core?.narrativeArchitecture?.lastReview;let status=$ (statusId);if(status)status.textContent=report?'Review already completed: '+report.blockingFindingCount+' blocking finding(s), '+report.findingCount+' total finding(s).':'Review delivery completed.';return {status:'completed',report};}let result=await window.w15RunDepartmentDelivery(event.id,consumer);let status=$ (statusId);if(status)status.textContent=(result.status==='completed'?'Review completed: ': 'Review '+result.status+': ')+(result.message||'See System & Progress for the task record.');return result;}
window.w15LoadCharacterReview=function(){let pj=p();if(!pj)return;let report=pj.core?.characterDevelopment?.lastReview,status=$('w15CharacterReviewStatus');if(status)status.textContent=report?'Last Character Development review: '+report.blockingFindingCount+' blocking finding(s), '+report.findingCount+' total finding(s). Save changes and rerun the review if a profile has changed.':'Character profiles have not yet been reviewed.';};
window.w15RunCharacterReview=function(){return runWorkspaceReview('character-saved','character-development','Character Development review requested','w15CharacterReviewStatus');};
window.w15RunNarrativeReview=function(){return runWorkspaceReview('narrative-plan-saved','narrative-architecture','Narrative Architecture review requested','w15NarrativeReviewStatus');};

// Manual cover editor canvas
let coverImg=null;
function canvas(){return $('w15CoverCanvas')}
window.w15OrientationChanged=function(){let o=$('w15Orientation').value;if(o==='portrait'){$('w15CanvasW').value=1600;$('w15CanvasH').value=2560}else if(o==='landscape'){$('w15CanvasW').value=2560;$('w15CanvasH').value=1600}else if(o==='square'){$('w15CanvasW').value=2000;$('w15CanvasH').value=2000}window.w15DrawCover()};
window.w15CheckDpi=function(){let el=$('w15DpiStatus');if(!el)return;if(!coverImg){el.textContent='Choose an image to estimate effective print resolution.';return}let wi=Math.max(.1,Number($('w15PrintWidth').value)||6),he=Math.max(.1,Number($('w15PrintHeight').value)||9),dpi=Math.min(coverImg.width/wi,coverImg.height/he);el.textContent=`Approximate effective resolution: ${Math.floor(dpi)} PPI at ${wi} × ${he} inches. KDP print image minimum is generally 300 DPI/PPI. ${dpi>=300?'This image meets that resolution threshold for the entered placement size.':'This image is below 300 PPI at the entered size; use a higher-resolution original or reduce its printed size. Upscaling does not restore missing detail.'}`;el.className='muted '+(dpi>=300?'good':'bad')};
window.w15EnableCoverDrag=function(c){if(!c||c.dataset.w15DragBound)return;c.dataset.w15DragBound='1';c.style.touchAction='none';let drag=null;const point=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};const bounds=(layer,ctx)=>{const size=Math.max(8,Math.min(500,Number(layer.fontSize)||40)),maxWidth=c.width*.82;ctx.save();ctx.font=(layer.style==='italic'?'italic ':'')+(layer.weight==='bold'?'bold ':'')+size+'px Georgia,serif';const words=String(layer.text||'').split(/\s+/),lines=[];let line='';words.forEach(word=>{const candidate=line?line+' '+word:word;if(line&&ctx.measureText(candidate).width>maxWidth){lines.push(line);line=word}else line=candidate});if(line)lines.push(line);const width=Math.min(maxWidth,Math.max(1,...lines.map(value=>ctx.measureText(value).width))),height=size+(Math.max(0,lines.length-1)*size*(Math.max(80,Math.min(200,Number(layer.lineSpacing)||112))/100)),x=Math.max(0,Math.min(100,Number(layer.x)||0))*c.width/100,y=Math.max(0,Math.min(100,Number(layer.y)||0))*c.height/100,align=layer.align||'center',left=align==='left'?x:align==='right'?x-width:x-width/2,top=y-(height/2),pad=Math.max(8,size*.12);ctx.restore();return{left:left-pad,right:left+width+pad,top:top-pad,bottom:top+height+pad,x,y}};c.addEventListener('pointerdown',event=>{if(event.button!==0)return;const pnt=point(event),ctx=c.getContext('2d'),pj=p();if(!pj)return;const layers=pj.core.designStudio.layers||[];for(let i=layers.length-1;i>=0;i--){const layer=layers[i];if(layer.type!=='text'||!String(layer.text||'').trim())continue;const box=bounds(layer,ctx);if(pnt.x>=box.left&&pnt.x<=box.right&&pnt.y>=box.top&&pnt.y<=box.bottom){window.w15SelectLayer(layer.id);drag={id:layer.id,offsetX:pnt.x-box.x,offsetY:pnt.y-box.y,moved:false,pointerId:event.pointerId};c.setPointerCapture(event.pointerId);event.preventDefault();return}}});c.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.pointerId)return;const pnt=point(event),pj=p();if(!pj)return;const layer=(pj.core.designStudio.layers||[]).find(item=>item.id===drag.id);if(!layer)return;const x=Math.max(0,Math.min(100,(pnt.x-drag.offsetX)/c.width*100)),y=Math.max(0,Math.min(100,(pnt.y-drag.offsetY)/c.height*100));if(Math.abs(x-(Number(layer.x)||0))>.05||Math.abs(y-(Number(layer.y)||0))>.05){layer.x=x;layer.y=y;drag.moved=true;window.w15DrawCover()}event.preventDefault()});const finish=()=>{if(!drag)return;const current=drag;drag=null;if(current.moved){const pj=p();if(pj){persist15();log(pj,'cover-layer-moved','cover-design-studio','Moved cover text layer',{id:current.id});notify('Layer position saved','The moved text layer was saved to this project.')}}};c.addEventListener('pointerup',finish);c.addEventListener('pointercancel',finish);};
window.w15DrawCover=function(){let c=canvas();if(!c)return;window.w15EnableCoverDrag(c);let w=Math.max(300,Math.min(8000,Number($('w15CanvasW').value)||1600)),h=Math.max(300,Math.min(8000,Number($('w15CanvasH').value)||2560));c.width=w;c.height=h;let x=c.getContext('2d');x.fillStyle=$('w15Bg').value||'#17233b';x.fillRect(0,0,w,h);if(coverImg){let fit=$('w15ImageFit').value;if(fit==='contain'){let sc=Math.min(w/coverImg.width,h/coverImg.height),dw=coverImg.width*sc,dh=coverImg.height*sc;x.drawImage(coverImg,(w-dw)/2,(h-dh)/2,dw,dh)}else{let sc=Math.max(w/coverImg.width,h/coverImg.height),sw=w/sc,sh=h/sc,sx=(coverImg.width-sw)/2,sy=(coverImg.height-sh)/2;x.drawImage(coverImg,sx,sy,sw,sh,0,0,w,h)}}let pj=p();if(pj){ensure(pj);let d=pj.core.designStudio;d.layers=Array.isArray(d.layers)?d.layers:[];if(!d.layers.length)d.layers=[{id:'title',name:'Title',type:'text',text:'',x:50,y:28,fontSize:90,color:'#ffffff',align:'center',weight:'bold'},{id:'subtitle',name:'Subtitle',type:'text',text:'',x:50,y:62,fontSize:31,color:'#ffffff',align:'center',weight:'normal'},{id:'author',name:'Author',type:'text',text:'',x:50,y:91,fontSize:32,color:'#ffffff',align:'center',weight:'normal'}];let values={title:$('w15Title').value,subtitle:$('w15Subtitle').value,author:$('w15Author').value};d.layers.forEach(layer=>{if(values[layer.id]!==undefined)layer.text=values[layer.id]});let selected=d.layers.find(layer=>layer.id===selectedCoverLayerId);if(selected&&$('w15LayerText')&&document.activeElement!==$('w15LayerText'))$('w15LayerText').value=selected.text||'';x.save();x.textBaseline='middle';d.layers.filter(layer=>layer.type==='text'&&String(layer.text||'').trim()).forEach(layer=>{let size=Math.max(8,Math.min(500,Number(layer.fontSize)||40)),px=Math.max(0,Math.min(100,Number(layer.x)||0))*w/100,py=Math.max(0,Math.min(100,Number(layer.y)||0))*h/100;x.textAlign=['left','center','right'].includes(layer.align)?layer.align:'center';x.fillStyle=layer.color||'#ffffff';x.globalAlpha=Math.max(0,Math.min(100,Number(layer.opacity??100)))/100;x.shadowColor=layer.shadow==='none'?'rgba(0,0,0,0)':'rgba(0,0,0,'+(layer.shadow==='strong'?.8:.38)+')';x.shadowBlur=layer.shadow==='none'?0:size*(layer.shadow==='strong'?.18:.07);x.font=(layer.style==='italic'?'italic ':'')+(layer.weight==='bold'?'bold ':'')+size+'px Georgia,serif';let maxWidth=w*.82,words=String(layer.text).split(/\\s+/),lines=[],line='';words.forEach(word=>{let candidate=line?line+' '+word:word;if(line&&x.measureText(candidate).width>maxWidth){lines.push(line);line=word}else line=candidate});if(line)lines.push(line);let lineHeight=size*(Math.max(80,Math.min(200,Number(layer.lineSpacing)||112))/100),startY=py-(lines.length-1)*lineHeight/2;lines.forEach((value,index)=>x.fillText(value,px,startY+index*lineHeight,maxWidth));x.globalAlpha=1;});x.restore();renderCoverLayers()}else{x.fillStyle=$('w15TextColor').value||'#fff';x.font='bold 90px Georgia,serif';x.textAlign='center';wrapText(x,$('w15Title').value,w*.82,h*.28,100)}window.w15CheckDpi()};let selectedCoverLayerId='title';
function commitCoverLayerMutation(action,details={}){let pj=p();if(!pj)return false;log(pj,'cover-layer-'+action,'cover-design-studio','Cover text layer '+action,details);if(!persist15()){notify('Layer change not verified','The change is visible in this session, but browser storage did not confirm it. Save the design again after checking device storage.');return false;}return true;}
function renderCoverLayers(){let pj=p(),list=$('w15LayerList');if(!pj||!list)return;let layers=pj.core.designStudio.layers||[];list.innerHTML='';layers.forEach(layer=>{let b=document.createElement('button');b.type='button';b.className='smallbtn '+(layer.id===selectedCoverLayerId?'':'secondary');b.textContent=(layer.name||'Text layer')+' · '+(layer.text||'').slice(0,28);b.onclick=()=>window.w15SelectLayer(layer.id);list.append(b)});if(!layers.length)list.textContent='No text layers.'}
window.w15SetTitleSize=function(value){let pj=p();if(!pj)return;let layer=pj.core.designStudio.layers?.find(x=>x.id==='title');if(layer)layer.fontSize=Math.max(8,Math.min(500,Number(value)||90));window.w15DrawCover()};window.w15SetBaseTextColor=function(value){let pj=p();if(!pj)return;['title','subtitle','author'].forEach(id=>{let layer=pj.core.designStudio.layers?.find(x=>x.id===id);if(layer)layer.color=value});window.w15DrawCover()};
window.w15GetSelectedLayerId=function(){return selectedCoverLayerId};
window.w15SelectLayer=function(id){let pj=p();if(!pj)return;let layer=pj.core.designStudio.layers?.find(x=>x.id===id);if(!layer)return;selectedCoverLayerId=id;$('w15LayerText').value=layer.text||'';$('w15LayerX').value=layer.x??50;$('w15LayerY').value=layer.y??50;$('w15LayerSize').value=layer.fontSize||60;$('w15LayerColor').value=layer.color||'#ffffff';$('w15LayerAlign').value=layer.align||'center';if($('w15LayerWeight'))$('w15LayerWeight').value=layer.weight==='bold'?'bold':'normal';if($('w15LayerStyle'))$('w15LayerStyle').value=layer.style==='italic'?'italic':'normal';if($('w15LayerSpacing'))$('w15LayerSpacing').value=Math.max(80,Math.min(200,Number(layer.lineSpacing)||112));if($('w15LayerOpacity'))$('w15LayerOpacity').value=Math.max(0,Math.min(100,Number(layer.opacity??100)));if($('w15LayerShadow'))$('w15LayerShadow').value=['none','soft','strong'].includes(layer.shadow)?layer.shadow:'soft';renderCoverLayers()};
window.w15UpdateSelectedLayer=function(){let pj=p();if(!pj)return;let layer=pj.core.designStudio.layers?.find(x=>x.id===selectedCoverLayerId);if(!layer)return;layer.text=$('w15LayerText').value;layer.x=Math.max(0,Math.min(100,Number($('w15LayerX').value)||0));layer.y=Math.max(0,Math.min(100,Number($('w15LayerY').value)||0));layer.fontSize=Math.max(8,Math.min(500,Number($('w15LayerSize').value)||40));layer.color=$('w15LayerColor').value;layer.align=$('w15LayerAlign').value;layer.weight=$('w15LayerWeight')?.value==='bold'?'bold':'normal';layer.style=$('w15LayerStyle')?.value==='italic'?'italic':'normal';layer.lineSpacing=Math.max(80,Math.min(200,Number($('w15LayerSpacing')?.value)||112));layer.opacity=Math.max(0,Math.min(100,Number($('w15LayerOpacity')?.value??100)));layer.shadow=['none','soft','strong'].includes($('w15LayerShadow')?.value)?$('w15LayerShadow').value:'soft';window.w15DrawCover();commitCoverLayerMutation('updated',{id:layer.id});};
window.w15AddTextLayer=function(){let pj=p();if(!pj)return alert('Open a project first.');ensure(pj);let layers=pj.core.designStudio.layers;if(!Array.isArray(layers))layers=pj.core.designStudio.layers=[];let n=layers.filter(x=>x.id.startsWith('custom-')).length+1,layer={id:'custom-'+Date.now(),name:'Text layer '+n,type:'text',text:'New text',x:50,y:50,fontSize:48,color:'#ffffff',align:'center',weight:'normal'};layers.push(layer);selectedCoverLayerId=layer.id;window.w15SelectLayer(layer.id);window.w15DrawCover();commitCoverLayerMutation('added',{id:layer.id,name:layer.name});};
window.w15DeleteSelectedLayer=function(){let pj=p();if(!pj)return;let layers=pj.core.designStudio.layers||[];if(['title','subtitle','author'].includes(selectedCoverLayerId))return notify('Protected layer','The title, subtitle and author layers cannot be deleted.');let index=layers.findIndex(x=>x.id===selectedCoverLayerId);if(index<0)return;const deletedId=layers[index].id;layers.splice(index,1);selectedCoverLayerId='title';window.w15SelectLayer(selectedCoverLayerId);window.w15DrawCover();commitCoverLayerMutation('deleted',{id:deletedId,remaining:layers.length});};
window.w15MoveSelectedLayer=function(direction){let pj=p();if(!pj)return;let layers=pj.core.designStudio.layers||[],index=layers.findIndex(x=>x.id===selectedCoverLayerId);if(index<0)return;let target=Math.max(0,Math.min(layers.length-1,index+(Number(direction)||0)));if(target===index)return;let [layer]=layers.splice(index,1);layers.splice(target,0,layer);renderCoverLayers();window.w15DrawCover();commitCoverLayerMutation('reordered',{id:layer.id,from:index,to:target});};
window.w15DuplicateSelectedLayer=function(){let pj=p();if(!pj)return;let layers=pj.core.designStudio.layers||[],source=layers.find(x=>x.id===selectedCoverLayerId);if(!source)return;let copy={...source,id:'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:'Copy of '+(source.name||'layer'),x:Math.min(95,Number(source.x??50)+3),y:Math.min(95,Number(source.y??50)+3)};layers.splice(layers.indexOf(source)+1,0,copy);selectedCoverLayerId=copy.id;window.w15SelectLayer(copy.id);window.w15DrawCover();commitCoverLayerMutation('duplicated',{sourceId:source.id,id:copy.id});};

function wrapText(ctx,text,maxWidth,y,lineH){let words=String(text||'').split(/\s+/).filter(Boolean),line='',lines=[];for(let word of words){let t=line?line+' '+word:word;if(ctx.measureText(t).width>maxWidth&&line){lines.push(line);line=word}else line=t}if(line)lines.push(line);let start=y-(lines.length-1)*lineH/2;lines.forEach((l,i)=>ctx.fillText(l,ctx.canvas.width/2,start+i*lineH))}
window.w15LoadCoverImage=function(input){let f=input.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){alert('Choose an image file.');return}let reader=new FileReader();reader.onerror=()=>notify('Image import failed','The browser could not read the selected image file.');reader.onload=()=>{let pj=p();if(pj){ensure(pj)}let img=new Image();img.onload=()=>{coverImg=img;if(pj)pj.core.designStudio.sourceImageData=reader.result;window.w15DrawCover();let saved=persist15();$('w15DesignStatus').textContent=`Loaded ${f.name} · ${img.width} × ${img.height} px. ${saved?'Image source saved with this project.':'Storage could not confirm the image save; save the design again after checking device storage.'} Effective print resolution depends on final physical size.`;if(!saved)notify('Image save not verified','The image is loaded in this session, but browser storage did not confirm persistence. Save the design again after checking device storage.');};img.onerror=()=>notify('Image import failed','The selected file could not be decoded as an image. The project was not updated.');img.src=reader.result};reader.readAsDataURL(f)};
window.w15SaveDesign=function(){let pj=p();if(!pj)return alert('Open a project first.');let c=canvas();let d=pj.core.designStudio;Object.assign(d,{orientation:$('w15Orientation').value,width:c.width,height:c.height,bg:$('w15Bg').value,textColor:$('w15TextColor').value,title:$('w15Title').value,subtitle:$('w15Subtitle').value,author:$('w15Author').value,titleSize:Number($('w15TitleSize').value),fit:$('w15ImageFit').value,imageData:c.toDataURL('image/png'),updated:now()});pj.cover=pj.cover||{};pj.cover.imageData=d.imageData;pj.cover.imageName='Writheon Design Studio manual composition';if(typeof window.w15MarkDependency==='function')window.w15MarkDependency('cover-artwork',{change:'cover-composition-saved'});log(pj,'design-saved','design-studio','Saved editable manual cover composition',{width:c.width,height:c.height,orientation:d.orientation});persist15();$('w15DesignStatus').textContent='Design and composition settings saved locally with this project.';notify('Design saved','Your editable composition has been saved locally.')};
window.w15ExportCover=function(){let pj=p();if(!pj)return alert('Open a project first.');ensure(pj);window.w15DrawCover();let coverCanvas=canvas();if(!coverCanvas||typeof coverCanvas.toBlob!=='function'){notify('PNG unavailable','The cover canvas is not ready for image export.');return}coverCanvas.toBlob(blob=>{if(!blob){notify('PNG unavailable','The browser could not create the cover image. No export was recorded.');return}let url='',a=null,filename=(pj.title||'writheon-cover').replace(/[^a-z0-9-_]+/gi,'-')+'-front-cover.png';try{url=URL.createObjectURL(blob);a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();pj.core.integrity.lastExportAttempt={kind:'front-cover-png',status:'download-requested',at:now(),filename,notPrintWrap:true};log(pj,'export-requested','export-engine','Requested front-cover PNG download',{filename});persist15();notify('Download requested','Check your browser downloads for the front-cover PNG. Writheon cannot confirm that the browser saved the file. This is not a complete KDP print-wrap PDF.');}catch(error){pj.core.integrity.lastExportAttempt={kind:'front-cover-png',status:'request-failed',at:now(),filename,error:String(error?.message||error),notPrintWrap:true};persist15();notify('Download could not be requested',String(error?.message||error));}finally{if(a)a.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),1500)}},'image/png')};
window.w15ExportCoverJpg=function(){let pj=p();if(!pj)return alert('Open a project first.');ensure(pj);window.w15DrawCover();let coverCanvas=canvas();if(!coverCanvas||typeof coverCanvas.toBlob!=='function'){notify('JPG unavailable','The cover canvas is not ready for image export.');return}coverCanvas.toBlob(blob=>{if(!blob){notify('JPG unavailable','The browser could not create the JPEG image. No export was recorded.');return}let url='',a=null,filename=(pj.title||'writheon-cover').replace(/[^a-z0-9-_]+/gi,'-')+'-ebook-front-cover.jpg';try{url=URL.createObjectURL(blob);a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();pj.core.integrity.lastExportAttempt={kind:'ebook-front-cover-jpg',status:'download-requested',at:now(),filename,width:coverCanvas.width,height:coverCanvas.height,notPrintWrap:true};log(pj,'export-requested','export-engine','Requested ebook front-cover JPG download',{filename,width:coverCanvas.width,height:coverCanvas.height});persist15();notify('Download requested','Check your browser downloads for the ebook front-cover JPG. This is a separate image file, not a complete print wrap or publisher certification.');}catch(error){pj.core.integrity.lastExportAttempt={kind:'ebook-front-cover-jpg',status:'request-failed',at:now(),filename,error:String(error?.message||error),notPrintWrap:true};persist15();notify('Download could not be requested',String(error?.message||error));}finally{if(a)a.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),1500)}},'image/jpeg',0.92)};

function fitWrapCopy(ctx,text,maxWidth,maxHeight,basePt,minPt,ppi){
 const paragraphs=String(text||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
 if(!paragraphs.length)return {fontPx:0,lineHeight:0,lines:[]};
 for(let pt=basePt;pt>=minPt;pt-=0.5){
  const fontPx=pt*ppi/72,lineHeight=fontPx*1.3,lines=[];
  ctx.font=fontPx+'px Georgia,serif';
  paragraphs.forEach((paragraph,index)=>{
   let line='';
   paragraph.split(/\s+/).forEach(word=>{
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word;}else line=next;
   });
   if(line)lines.push(line);
   if(index<paragraphs.length-1)lines.push('');
  });
  const height=lines.filter(Boolean).length*lineHeight+lines.filter(x=>!x).length*lineHeight*0.45;
  if(height<=maxHeight)return {fontPx,lineHeight,lines};
 }
 return null;
}
function pdfFromJpeg(jpegBytes,pixelWidth,pixelHeight,pageWidthPt,pageHeightPt){
 const encoder=new TextEncoder(),objects={};
 const enc=value=>encoder.encode(value);
 const content=enc('q\n'+pageWidthPt.toFixed(2)+' 0 0 '+pageHeightPt.toFixed(2)+' 0 0 cm\n/Im0 Do\nQ\n');
 objects[1]=[enc('<< /Type /Catalog /Pages 2 0 R >>')];
 objects[2]=[enc('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')];
 objects[3]=[enc('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pageWidthPt.toFixed(2)+' '+pageHeightPt.toFixed(2)+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>')];
 objects[4]=[enc('<< /Type /XObject /Subtype /Image /Width '+pixelWidth+' /Height '+pixelHeight+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpegBytes.length+' >>\nstream\n'),jpegBytes,enc('\nendstream')];
 objects[5]=[enc('<< /Length '+content.length+' >>\nstream\n'),content,enc('endstream')];
 const parts=[],offsets=[0];let offset=0;
 const push=bytes=>{parts.push(bytes);offset+=bytes.length;};
 push(enc('%PDF-1.4\n%Writheon\n'));
 for(let id=1;id<=5;id++){offsets[id]=offset;push(enc(id+' 0 obj\n'));objects[id].forEach(push);push(enc('\nendobj\n'));}
 const xrefOffset=offset;
 let xref='xref\n0 6\n0000000000 65535 f \n';
 for(let id=1;id<=5;id++)xref+=String(offsets[id]).padStart(10,'0')+' 00000 n \n';
 push(enc(xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xrefOffset+'\n%%EOF\n'));
 return new Blob(parts,{type:'application/pdf'});
}
window.w15BuildFullWrapPdf=async function(){
 const pj=p();if(!pj)return {ok:false,message:'Open a project before exporting a full-wrap PDF.'};ensure(pj);
 const cover=pj.cover||{},calc=cover.printSpecCalculation;
 const fail=message=>{const status=$('w15FullWrapStatus');if(status)status.textContent=message;return {ok:false,message};};
 if(cover.edition!=='Paperback')return fail('This export supports paperback editions only. Hardcover wraps require a separate printer-specific board and hinge template.');
 if(!['Amazon KDP','Lulu'].includes(cover.platform))return fail('Choose Amazon KDP or Lulu paperback. Other printers require their exact current cover template; Writheon will not guess their dimensions.');
 const pages=Number(cover.printPageCount),trimMatch=String(cover.trim||'').match(/([0-9]+(?:\.[0-9]+)?)\s*×\s*([0-9]+(?:\.[0-9]+)?)/);
 if(!trimMatch||!Number.isInteger(pages)||pages<24)return fail('Enter a valid trim size and final interior page count before exporting.');
 const trimWidth=Number(trimMatch[1]),trimHeight=Number(trimMatch[2]);
 if(!Number.isFinite(trimWidth)||!Number.isFinite(trimHeight)||trimWidth<=0||trimHeight<=0)return fail('The selected trim dimensions are invalid. Return to Cover Setup and choose a supported trim size.');
 if(!calc||calc.status!=='planning-estimate-only'||calc.platform!==cover.platform||calc.edition!==cover.edition||calc.pages!==pages||calc.trim!==cover.trim||calc.paper!==(cover.printPaper||'White')||!Number.isFinite(calc.spineWidthInches)||!Number.isFinite(calc.bleedInches)||!Number.isFinite(calc.spreadWidthInches)||!Number.isFinite(calc.spreadHeightInches)||Math.abs(calc.bleedInches-0.125)>0.000001||calc.spineWidthInches<=0)return fail('The cover measurements are missing or stale. Return to Cover Setup and recalculate the paperback dimensions.');
 const kdpSpineFactors={'White':0.002252,'Cream':0.0025,'Standard Color':0.002252,'Premium Color':0.002347};
 const expectedSpine=cover.platform==='Amazon KDP'?pages*kdpSpineFactors[cover.printPaper||'White']:pages/444+0.06;
 if(!Number.isFinite(expectedSpine)||Math.abs(calc.spineWidthInches-Number(expectedSpine.toFixed(6)))>0.000001)return fail('The saved spine width does not match the selected printer, paper and final page-count formula. Return to Cover Setup and recalculate the paperback dimensions.');
 const expectedWidth=(2*trimWidth)+calc.spineWidthInches+(2*calc.bleedInches),expectedHeight=trimHeight+(2*calc.bleedInches);
 if(Math.abs(calc.spreadWidthInches-expectedWidth)>0.01||Math.abs(calc.spreadHeightInches-expectedHeight)>0.01)return fail('The saved cover measurements do not pass the spread-dimension consistency check. Recalculate them.');
 if(!String(cover.back||'').trim())return fail('Add the back-cover description in Cover Setup before exporting the full wrap.');
 const d=pj.core.designStudio||{},ppi=300,oldWidth=Number($('w15CanvasW')?.value)||Number(d.width)||1600,oldHeight=Number($('w15CanvasH')?.value)||Number(d.height)||2560,oldPrintWidth=Number($('w15PrintWidth')?.value)||6,oldPrintHeight=Number($('w15PrintHeight')?.value)||9;let resized=false;const restoreCanvas=()=>{if(!resized)return;$('w15CanvasW').value=String(oldWidth);$('w15CanvasH').value=String(oldHeight);$('w15PrintWidth').value=String(oldPrintWidth);$('w15PrintHeight').value=String(oldPrintHeight);window.w15DrawCover();resized=false;};
 if(!d.sourceImageData&&!d.imageData&&!cover.imageData)return fail('Save a front-cover composition in Design Studio before exporting.');
 let savedCompositionImage=null;
 if(!d.sourceImageData&&d.imageData){
  try{await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{savedCompositionImage=img;resolve()};img.onerror=()=>reject(new Error('The saved front-cover composition could not be reopened.'));img.src=d.imageData;});}
  catch(error){return fail(error.message);}
 }else if(!coverImg&&(d.sourceImageData||cover.imageData)){
  const sourceImageData=d.sourceImageData||cover.imageData;
  try{await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{coverImg=img;resolve()};img.onerror=()=>reject(new Error('The imported front-cover image could not be reopened.'));img.src=sourceImageData;});}
  catch(error){return fail(error.message);}
 }
 const resolutionImage=savedCompositionImage||coverImg;
 if(resolutionImage&&(resolutionImage.width/trimWidth<300||resolutionImage.height/trimHeight<300))return fail('The saved or imported front-cover artwork is below 300 PPI at this trim size. Use a higher-resolution original or reduce its printed size; Writheon will not upscale and claim missing detail is restored.');
 const widthPx=Math.round(calc.spreadWidthInches*ppi),heightPx=Math.round(calc.spreadHeightInches*ppi);
 if(widthPx>8000||heightPx>8000||widthPx*heightPx>24000000)return fail('This cover would exceed the safe 300-PPI canvas limit on this device. Choose a smaller supported trim size or prepare the cover on a device with more memory.');
 try{
  let front;
  if(savedCompositionImage){
   if(!window.w15VerifyLocalSave())return fail('The saved front-cover composition could not be verified in browser storage. Check device storage and retry.');
   front=document.createElement('canvas');front.width=Math.round(trimWidth*ppi);front.height=Math.round(trimHeight*ppi);
   const frontContext=front.getContext('2d');
   if(!frontContext)return fail('This browser could not allocate the saved front-cover canvas.');
   frontContext.drawImage(savedCompositionImage,0,0,front.width,front.height);
  }else{
   window.w15SaveDesign();
   if(!window.w15VerifyLocalSave())return fail('The front-cover composition could not be verified as saved. Check device storage and retry.');
   $('w15PrintWidth').value=String(trimWidth);$('w15PrintHeight').value=String(trimHeight);
   $('w15CanvasW').value=String(Math.round(trimWidth*ppi));$('w15CanvasH').value=String(Math.round(trimHeight*ppi));resized=true;
   window.w15DrawCover();
   front=canvas();
  }
  const wrap=document.createElement('canvas');wrap.width=widthPx;wrap.height=heightPx;
  const ctx=wrap.getContext('2d');if(!ctx){restoreCanvas();return fail('This browser could not allocate the full-wrap canvas. Close other tabs and retry.');}
  const bleed=calc.bleedInches*ppi,backX=bleed,backY=bleed,panelW=trimWidth*ppi,panelH=trimHeight*ppi,spineW=calc.spineWidthInches*ppi,spineX=backX+panelW,frontX=spineX+spineW;
  const background=d.bg||'#17233b',textColor=d.textColor||'#ffffff';
  ctx.fillStyle=background;ctx.fillRect(0,0,widthPx,heightPx);
  ctx.fillStyle=background;ctx.fillRect(0,0,backX+panelW,heightPx);
  ctx.fillStyle=background;ctx.fillRect(spineX,0,spineW,heightPx);
  ctx.drawImage(front,frontX,0,panelW+bleed,heightPx);
  const margin=0.55*ppi,copyX=backX+margin,copyWidth=panelW-2*margin;
  ctx.fillStyle=textColor;ctx.textAlign='left';ctx.textBaseline='top';
  const description=fitWrapCopy(ctx,cover.back,copyWidth,panelH*0.62,14,8,ppi);
  if(!description){restoreCanvas();return fail('The back-cover description is too long to fit safely. Shorten the copy and try again.');}
  ctx.font=description.fontPx+'px Georgia,serif';let y=backY+0.65*ppi;
  description.lines.forEach(line=>{if(line){ctx.fillText(line,copyX,y);y+=description.lineHeight;}else y+=description.lineHeight*0.45;});
  if(String(cover.bio||'').trim()){
   const bioWidth=panelW-3.0*ppi,bioHeight=panelH*0.18;
   const bio=fitWrapCopy(ctx,cover.bio,bioWidth,bioHeight,9,7,ppi);
   if(!bio){restoreCanvas();return fail('The author biography is too long for the reserved back-cover area. Shorten it and try again.');}
   ctx.font=bio.fontPx+'px Georgia,serif';y=backY+panelH*0.72;
   bio.lines.forEach(line=>{if(line){ctx.fillText(line,copyX,y);y+=bio.lineHeight;}else y+=bio.lineHeight*0.4;});
  }
  const barcodeW=2.0*ppi,barcodeH=1.2*ppi;
  ctx.fillStyle='#ffffff';ctx.fillRect(backX+panelW-barcodeW-margin*0.25,backY+panelH-barcodeH-margin*0.25,barcodeW,barcodeH);
  const spineTextIncluded=calc.spineWidthInches>=0.25&&calc.spineTextDraftAllowed===true;
  if(spineTextIncluded){
   ctx.save();ctx.translate(spineX+spineW/2,heightPx/2);ctx.rotate(-Math.PI/2);
   ctx.fillStyle=textColor;ctx.textAlign='center';ctx.textBaseline='middle';
   const spineTitle=String(pj.title||'').trim(),spineAuthor=String(pj.author||'').trim(),maxSpineLength=panelH-ppi;
   const fontPx=Math.max(28,Math.min(48,spineW*0.22));
   ctx.font='bold '+fontPx+'px Georgia,serif';ctx.fillText(spineTitle,0,-fontPx*0.65,maxSpineLength);
   ctx.font=Math.max(24,fontPx*0.72)+'px Georgia,serif';ctx.fillText(spineAuthor,0,fontPx*0.9,maxSpineLength);
   ctx.restore();
  }
  const jpeg=await new Promise((resolve,reject)=>wrap.toBlob(blob=>blob?resolve(blob):reject(new Error('The browser could not encode the full-wrap artwork.')),'image/jpeg',0.96));
  const bytes=new Uint8Array(await jpeg.arrayBuffer()),pageWidthPt=calc.spreadWidthInches*72,pageHeightPt=calc.spreadHeightInches*72,blob=pdfFromJpeg(bytes,widthPx,heightPx,pageWidthPt,pageHeightPt);
  restoreCanvas();
  const result={ok:true,blob,filename:(pj.title||'writheon-book').replace(/[^a-z0-9-_]+/gi,'-')+'-paperback-full-wrap-draft.pdf',widthInches:calc.spreadWidthInches,heightInches:calc.spreadHeightInches,spineWidthInches:calc.spineWidthInches,spineTextIncluded,pixelsPerInch:ppi,barcodeReserved:true,certified:false};
  const status=$('w15FullWrapStatus');if(status)status.textContent='Full-wrap PDF draft created at 300 PPI with a blank barcode reserve. Automatic spine text '+(spineTextIncluded?'included':'suppressed by publisher rule')+'. This is not printer-certified; compare it with the latest official printer template before upload.';
  return result;
 }catch(error){restoreCanvas();return fail('Full-wrap PDF draft could not be created: '+String(error?.message||error));}
};
window.w15ExportFullWrapPdf=async function(){
 const pj=p();if(!pj)return alert('Open a project first.');
 const result=await window.w15BuildFullWrapPdf();
 if(!result.ok){notify('Full-wrap export unavailable',result.message);return result;}
 let url='',anchor=null;
 try{
  url=URL.createObjectURL(result.blob);anchor=document.createElement('a');anchor.href=url;anchor.download=result.filename;anchor.style.display='none';document.body.appendChild(anchor);anchor.click();
  pj.core.integrity.lastExportAttempt={kind:'paperback-full-wrap-pdf-draft',status:'download-requested',at:now(),filename:result.filename,widthInches:result.widthInches,heightInches:result.heightInches,spineWidthInches:result.spineWidthInches,pixelsPerInch:result.pixelsPerInch,barcodeReserved:true,spineTextIncluded:result.spineTextIncluded,certified:false};
  log(pj,'export-requested','export-engine','Requested formula-based paperback full-wrap PDF draft',{filename:result.filename,platform:pj.cover.platform,dimensions:[result.widthInches,result.heightInches],spineWidth:result.spineWidthInches,pixelsPerInch:result.pixelsPerInch,spineTextIncluded:result.spineTextIncluded,certified:false});
  if(!persist15())return {ok:false,message:'The export request was made, but its audit record could not be verified in browser storage.'};
  notify('Full-wrap PDF requested','Check browser downloads. Automatic spine text was '+(result.spineTextIncluded?'included':'suppressed by publisher rule')+'. This is a formula-based draft with a blank barcode reserve, not a printer-certified file. Verify it against the latest official cover template.');
  const status=$('w15FullWrapStatus');if(status)status.textContent='Download requested: '+result.filename+'. Automatic spine text '+(result.spineTextIncluded?'included':'suppressed by publisher rule')+'. Verify the PDF against the latest official printer template before upload.';
  return {ok:true,filename:result.filename,spineTextIncluded:result.spineTextIncluded,certified:false};
 }catch(error){notify('Full-wrap PDF download failed',String(error?.message||error));return {ok:false,message:String(error?.message||error)};}
 finally{if(anchor)anchor.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),2000);}
};

function loadDesign(){let pj=p();if(!pj)return;ensure(pj);let d=pj.core.designStudio;$('w15Orientation').value=d.orientation||'portrait';$('w15CanvasW').value=d.width||1600;$('w15CanvasH').value=d.height||2560;$('w15Bg').value=d.bg||'#17233b';$('w15TextColor').value=d.textColor||'#fff';$('w15Title').value=d.title||pj.title||'';$('w15Subtitle').value=d.subtitle||'';$('w15Author').value=d.author||pj.author||'';$('w15TitleSize').value=d.titleSize||90;$('w15ImageFit').value=d.fit||'cover';d.layers=Array.isArray(d.layers)&&d.layers.length?d.layers:[{id:'title',name:'Title',type:'text',text:$('w15Title').value,x:50,y:28,fontSize:Number(d.titleSize)||90,color:d.textColor||'#ffffff',align:'center',weight:'bold'},{id:'subtitle',name:'Subtitle',type:'text',text:$('w15Subtitle').value,x:50,y:62,fontSize:31,color:d.textColor||'#ffffff',align:'center',weight:'normal'},{id:'author',name:'Author',type:'text',text:$('w15Author').value,x:50,y:91,fontSize:32,color:d.textColor||'#ffffff',align:'center',weight:'normal'}];selectedCoverLayerId='title';renderCoverLayers();window.w15SelectLayer(selectedCoverLayerId);coverImg=null;let source=d.sourceImageData||(!d.updated?pj.cover?.imageData:null);if(source){let img=new Image();img.onload=()=>{coverImg=img;window.w15DrawCover()};img.src=source}else{coverImg=null;window.w15DrawCover()}}
// Explicit dependency graph: source changes invalidate only downstream production stages.
const DEPENDENCY_GRAPH={
 'page-count':['interior','pagination','cover','quality','export'],
 manuscript:['editing','interior','pagination','cover','quality','export'],
 'character-bible':['characters','manuscript','editing','interior','pagination','cover','quality','export'],
 'narrative-architecture':['characters','manuscript','editing','interior','pagination','cover','quality','export'],
 title:['cover','quality','export'],
 author:['cover','quality','export'],
 platform:['interior','cover','quality','export'],
 design:['quality','export'],
 'cover-specification':['cover','quality','export'],
 'cover-artwork':['cover','quality','export'],
 'interior-specification':['interior','pagination','cover','quality','export'],
 frontback:['frontback','editing','interior','pagination','quality','export']
};
window.w15MarkDependency=function(kind,detail){
 let pj=p();if(!pj)return {ok:false,reason:'no-project'};ensure(pj);
 kind=String(kind||'').trim().toLowerCase();
 let affected=DEPENDENCY_GRAPH[kind];
 if(!affected)return {ok:false,reason:'unknown-dependency',kind};
 let revision=(Number(pj.core.registry.dependencySequence)||0)+1;
 pj.core.registry.dependencySequence=revision;
 let changed=[];
 affected.forEach(id=>{
  let stage=pj.core.workflow15.stages.find(x=>x.id===id);
  if(!stage)return;
  if(['frontback','editing','interior','pagination','cover'].includes(id))stage.userAttested=false;
  if(stage.status==='completed'){
   stage.status='needs-review';stage.invalidatedAt=now();stage.invalidatedReason='Upstream dependency changed: '+kind;changed.push(id);
  }else if(stage.status==='needs-review'){
   stage.invalidatedAt=now();stage.invalidatedReason='Upstream dependency changed: '+kind;changed.push(id);
  }
 });
 let entry={id:'dep-'+revision+'-'+Date.now(),sequence:revision,kind,detail:detail||{},at:now(),affected:changed,status:'review-required'};
 pj.core.registry.dependencies=pj.core.registry.dependencies||[];
 pj.core.registry.dependencies.unshift(entry);
 pj.core.registry.dependencies=pj.core.registry.dependencies.slice(0,300);
 log(pj,'dependency-invalidated','dependency-manager','Change to '+kind+' requires downstream review',{dependencyId:entry.id,detail,affected:changed});
 persist15();render();
 return {ok:true,entry,affected:changed};
};
window.w15GetDependencyLedger=function(limit=50){
 let pj=p();if(!pj)return [];ensure(pj);
 return pj.core.registry.dependencies.slice(0,Math.max(1,Math.min(300,Number(limit)||50)));
};
// Stage-specific explicit confirmation for qualitative manual steps.
window.w15ConfirmStage=function(id){let pj=p();if(!pj)return;ensure(pj);let s=pj.core.workflow15.stages.find(x=>x.id===id);if(!s)return;if(id==='editing'){let check=stageCheck(pj,s);if(check.ok===false){notify('Editing review required',check.msg);return;}}s.userAttested=true;persist15();render()};
function init(){let pj=p();if(pj){ensure(pj);if(!pj.core.workflow15.initialized){pj.core.workflow15.initialized=true;log(pj,'architecture-upgrade','writheon-core','Writheon 1.5.0 offline-first orchestration core initialised');persist15()}render();if(pj.core.workflow15.executionMode==='automatic'&&typeof window.w15ResumeAutoDepartmentQueue==='function'){window.w15AutoResumeStartedAt=now();setTimeout(()=>window.w15ResumeAutoDepartmentQueue(),0)}}window.addEventListener('online',()=>{if($('sysConnection'))render()});window.addEventListener('offline',()=>{if($('sysConnection'))render()});const oldShow=window.showPage;if(typeof oldShow==='function'){window.showPage=function(page){oldShow(page);if(page==='control')render();if(page==='designStudio')loadDesign();if(page==='characters')renderCharacters()}}const oldActivate=window.activate;if(typeof oldActivate==='function'){window.activate=function(id){let result=oldActivate(id),activeProject=p();if(activeProject)ensure(activeProject);if(activeProject?.core.workflow15.executionMode==='automatic'&&typeof window.w15ResumeAutoDepartmentQueue==='function'){window.w15AutoResumeStartedAt=now();setTimeout(()=>window.w15ResumeAutoDepartmentQueue(),0)}return result}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

function saveCurrentStageData(stage,advance=false){
 const fail=message=>({ok:false,message});
 if(!stage||!stage.id)return fail('No active workflow stage is available to save.');
 if(!p())return fail('Open a project before saving workflow progress.');
 try{
  let promptDraftSaved=false;
  if(stage.id==='brief'){
   if(!document.getElementById('page-director')?.classList.contains('hidden')&&typeof saveBrief==='function')saveBrief(true);
   const promptPage=document.getElementById('page-promptStudio');
   if(promptPage&&!promptPage.classList.contains('hidden')){
    const activeProject=p();
    activeProject.promptDraft={text:$('masterPrompt')?.value||'',maximumWords:Number($('promptWords')?.value)||30000,chapterCount:Number($('promptChapters')?.value)||10,mode:$('promptMode')?.value||'guided',updated:now()};
    if(!persist15())return fail('The Prompt-to-Publishing draft could not be verified in browser storage. Check device storage and retry.');
    promptDraftSaved=true;
   }
   if(typeof collectPromptPublishingProfile!=='function')return fail('Publishing profile form is unavailable. Open Prompt-to-Publishing and select a destination and output format.');
   const profile=collectPromptPublishingProfile();
   if(!profile.destination||!profile.selectedOutputFormat)return fail(promptDraftSaved?'Your prompt draft was saved and verified. Select a publishing destination and output format before continuing.':'Select a publishing destination and output format before continuing.');
   if(profile.destination==='other-platform'&&!profile.platformName)return fail('Enter the name of the other publishing platform before saving.');
   if(profile.destination==='amazon-kdp'&&!profile.selectedOutputFormat.startsWith('Amazon KDP'))return fail('The selected output format does not match Amazon KDP.');
   if(profile.destination==='local-print'&&profile.selectedOutputFormat.startsWith('Amazon KDP'))return fail('Choose a non-KDP print format for a local printer.');
   if(typeof window.savePublishingProfileManual!=='function')return fail('Publishing profile save controls are unavailable. Refresh Writheon and try again.');
   window.savePublishingProfileManual();
   const savedProfile=p().publishingProfile||{};const profileMatches=savedProfile.destination===profile.destination&&savedProfile.platformName===profile.platformName&&savedProfile.selectedOutputFormat===profile.selectedOutputFormat&&JSON.stringify(savedProfile.formats||[])===JSON.stringify(profile.formats||[])&&JSON.stringify(savedProfile.printSpecifications||{})===JSON.stringify(profile.printSpecifications||{});if(!profileMatches)return fail('The publishing profile did not pass validation and was not confirmed as saved.');
  }else if(stage.id==='plan'){
   if(typeof saveBrief!=='function')return fail('Book setup save controls are unavailable. Refresh Writheon and try again.');
   saveBrief(true);
   if(typeof wizard!=='undefined'&&wizard<4){
    if(typeof updateWizard!=='function')return fail('Book setup navigation is unavailable. Refresh Writheon and try again.');
    if(!persist15())return fail('Book setup step could not be verified in browser storage. Check device storage and retry.');
    if(!advance)return {ok:true,continue:false,message:'Book setup step '+wizard+' of 4 saved and verified. Use Save & Continue when you are ready to advance.'};
    wizard++;updateWizard();
    return {ok:true,continue:false,message:'Book setup step '+wizard+' of 4 saved and verified. Continue through the remaining setup steps.'};
   }
   if(typeof wizard!=='undefined'&&wizard>=4&&advance){
    const pj=p(),target=Number(pj.chaptersTarget)||1;
    if(!Array.isArray(pj.chapters))pj.chapters=[];
    if(!pj.chapters.length)pj.chapters=Array.from({length:target},(_,i)=>({title:'Chapter '+(i+1),body:'',status:'Planned',outline:''}));
    else if(pj.chapters.length<target){for(let i=pj.chapters.length;i<target;i++)pj.chapters.push({title:'Chapter '+(i+1),body:'',status:'Planned',outline:''});}
    else if(pj.chapters.length>target)pj.chapters=pj.chapters.slice(0,target);
   }
  }else if(stage.id==='characters'){
   const name=$('w15CharName')?.value?.trim(),existing=typeof characterData==='function'?(characterData(p())?.characters||[]):[];
   if(name&&typeof window.w15SaveCharacter==='function')window.w15SaveCharacter();
   else if(!existing.length)return fail('Enter and save at least one character profile before saving this stage.');
   else persist15();
  }else if(stage.id==='narrative'){
   if(typeof window.w15SaveNarrative==='function')window.w15SaveNarrative();else return fail('Narrative save controls are unavailable. Refresh Writheon and try again.');
  }else if(stage.id==='manuscript'||stage.id==='editing'){
   if(typeof saveManuscript==='function')saveManuscript();else return fail('Manuscript save controls are unavailable. Refresh Writheon and try again.');
  }else if(stage.id==='interior'||stage.id==='pagination'){
   if(typeof saveDesign==='function')saveDesign();else return fail('Interior design save controls are unavailable. Refresh Writheon and try again.');
  }else if(stage.id==='frontback'){
   if(typeof saveBookPart!=='function')return fail('Book Sections save controls are unavailable. Refresh Writheon and try again.');
   saveBookPart(false);
  }else if(stage.id==='cover'){
   if(typeof window.w15SaveDesign==='function')window.w15SaveDesign();else return fail('Cover Design save controls are unavailable. Refresh Writheon and try again.');
  }else if(stage.id==='export'){
   const printerFields=['printerName','printerEmail','printerSpecs'].map(id=>$(id)?.value?.trim()||'');
   if(printerFields.some(Boolean)){
    if(typeof savePrinterProfile!=='function')return fail('Printer profile save controls are unavailable. Refresh Writheon and try again.');
    savePrinterProfile();
   }else persist15();
  }else persist15();
  if(!persist15())return fail('Writheon could not verify this save in browser storage. Your current screen remains open. Check available device storage, then try Save progress again.');
  return {ok:true,message:stage.label+' data was saved and verified in this browser.'};
 }catch(error){return fail('Could not save this stage: '+(error?.message||String(error)));}
}
window.w15SaveCurrentStageData=saveCurrentStageData;
function renderStageActionBar(){
 const active=document.querySelector('main section:not(.hidden)');
 let bar=document.getElementById('w15StageActionBar');
 if(!active||!active.id){if(bar)bar.hidden=true;return;}
 const pj=p(),stage=pj?current(pj):null;
 if(!stage){if(bar)bar.hidden=true;return;}const allowedPages=stage.id==='brief'?['promptStudio','director']:[route(stage)];if(!allowedPages.includes(active.id.replace('page-',''))){if(bar)bar.hidden=true;return;}
 if(!bar){bar=document.createElement('div');bar.id='w15StageActionBar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Workflow save and continue controls');bar.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:1000;padding:10px max(12px,env(safe-area-inset-left)) calc(10px + env(safe-area-inset-bottom));background:var(--panel,#fff);border-top:1px solid var(--line,#ccc);box-shadow:0 -4px 18px #0002;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap';document.body.appendChild(bar);document.body.style.paddingBottom='82px';}
 bar.hidden=false;bar.innerHTML='';
 const label=document.createElement('span');label.style.cssText='font-size:13px;flex:1 1 180px;min-width:140px';label.textContent='Current stage: '+stage.label;bar.appendChild(label);
 const status=document.createElement('span');status.id='w15StageSaveFeedback';status.setAttribute('role','status');status.style.cssText='font-size:12px;flex:1 1 180px;min-width:140px';bar.appendChild(status);
 const save=document.createElement('button');save.type='button';save.className='secondary';save.textContent='Save progress';save.addEventListener('click',()=>{save.disabled=true;let result=saveCurrentStageData(stage,false);save.disabled=false;status.textContent=result.message; if(!result.ok)notify('Save needs attention',result.message);else notify('Progress saved',result.message);});bar.appendChild(save);
 const next=document.createElement('button');next.type='button';next.textContent='Save & Continue';next.addEventListener('click',()=>{next.disabled=true;let result=saveCurrentStageData(stage,true);next.disabled=false;if(!result.ok){status.textContent=result.message;notify('Cannot continue yet',result.message);return;}status.textContent=result.message;if(result.continue===false){notify('Setup step saved',result.message);return;}status.textContent+=' Checking stage requirements…';window.w15Continue();});bar.appendChild(next);
}

// Re-render after legacy project save, preserving the existing function contract.
if(typeof window.persist==='function'){const oldPersist=window.persist;window.persist=function(){let pj=p();if(pj)ensure(pj);let out=oldPersist.apply(this,arguments);if(pj&&$('sysProjectTitle'))render();return out}}
if(typeof window.showPage==='function'&&!window.showPage.__w15FooterWrapped){const oldShowPage=window.showPage;const wrappedShowPage=function(){const result=oldShowPage.apply(this,arguments);setTimeout(renderStageActionBar,0);return result};wrappedShowPage.__w15FooterWrapped=true;window.showPage=wrappedShowPage;}
window.w15RenderStageActionBar=renderStageActionBar;
})();
