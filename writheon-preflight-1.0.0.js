/* Writheon 1.0.0 manuscript preflight extension.
   Adds deterministic editorial/metadata checks to the existing WQAC baseline.
   It does not claim factual, legal, originality, accessibility or publisher certification. */
(()=>{'use strict';
 const prior=window.buildWQACReport;
 if(typeof prior!=='function'||window.WritheonPreflight)return;
 const clean=x=>String(x??'').replace(/\s+/g,' ').trim();
 const normal=x=>clean(x).toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const count=x=>(String(x??'').match(/\S+/g)||[]).length;
 const PLACEHOLDER_PATTERNS=[
  {code:'EDITORIAL_TODO',re:/\b(?:TODO|TBD|TK|FIXME|PLACEHOLDER)\b/gi,label:'unfinished editorial marker(s) such as TODO, TBD, TK or FIXME'},
  {code:'BRACKETED_INSTRUCTION',re:/\[(?:INSERT|ADD|REPLACE|WRITE|AUTHOR|BOOK TITLE|DATE|ISBN|SOURCE NEEDED)\b[^\]]*\]/gi,label:'bracketed drafting instruction(s) that still need completion'},
  {code:'LOREM_IPSUM',re:/\blorem ipsum\b/gi,label:'Lorem ipsum sample text'}
 ];
 function extend(p){
  const report=prior(p);
  if(!p||!report||!Array.isArray(report.findings))return report;
  const findings=report.findings.slice(),add=(severity,code,message)=>findings.push({severity,code,message});
  const chapters=Array.isArray(p.chapters)?p.chapters:[];
  const sections=p.sections&&typeof p.sections==='object'?p.sections:{};
  const bodies=chapters.map(c=>String(c?.body||''));
  const sectionBodies=Object.values(sections).map(s=>String(s?.body||''));
  const text=[...bodies,...sectionBodies].join('\n');
  let addedChecks=0;
  for(const item of PLACEHOLDER_PATTERNS){
   item.re.lastIndex=0;const hits=text.match(item.re)||[];
   addedChecks++;
   if(hits.length)add('major',item.code,String(hits.length)+' '+item.label+' remain in saved book content.');
  }
  const titles=chapters.map(c=>normal(c?.title)).filter(Boolean);
  const duplicates=[...new Set(titles.filter((t,i)=>titles.indexOf(t)!==i))];
  addedChecks++;
  if(duplicates.length)add('major','DUPLICATE_CHAPTER_TITLES','Duplicate chapter titles were found. Review whether these are intentional.');
  const profile=p.publishingProfile&&typeof p.publishingProfile==='object'?p.publishingProfile:{};
  addedChecks++;
  if((profile.destination&&!profile.selectedOutputFormat)||(!profile.destination&&profile.selectedOutputFormat)){
   add('major','INCOMPLETE_PUBLISHING_PROFILE','The publishing destination and selected output format do not both appear to be saved. Complete the offline publishing profile before production.');
  }
  addedChecks++;
  if(!clean(p.type))add('major','BOOK_TYPE_MISSING','Book type or category is missing from the project brief.');
  addedChecks++;
  const description=clean(p.description||p.bookDescription||p.backBlurb||p.cover?.back||'');
  if(!description)add('informational','BOOK_DESCRIPTION_REVIEW','No book description was detected in the standard project description fields. Confirm that the final sales/back-cover description is prepared in the appropriate publishing workflow.');
  addedChecks++;
  const chapterWords=bodies.map(count),short=chapterWords.map((n,i)=>({n,i})).filter(x=>x.n>0&&x.n<50);
  if(short.length)add('informational','SHORT_CHAPTER_REVIEW',String(short.length)+' chapter(s) contain fewer than 50 words. Confirm that short entries are intentional; this is not a minimum-length rule.');
  const sourceRows=Array.isArray(p.sources)?p.sources:[];
  addedChecks++;
  if(sourceRows.some(s=>!clean(s?.title)&&!clean(s?.url)))add('major','INCOMPLETE_SOURCE_RECORD','One or more source-register records lack both a title and a URL. Complete or remove each incomplete record.');
  addedChecks++;
  if(/paperback|hardcover|print|ingramspark|lulu/i.test(clean(profile.destination)+' '+clean(profile.selectedOutputFormat))&&!p.design){
   add('informational','PRINT_PROFILE_REVIEW','A print destination is selected but no saved interior design profile was detected. Verify trim size, margins, gutter, bleed and paper against the current platform template.');
  }
  const critical=findings.filter(x=>x.severity==='critical').length,major=findings.filter(x=>x.severity==='major').length;
  return {...report,checks:(Number(report.checks)||0)+addedChecks,findings,status:critical?'blocked':major?'needs-review':'baseline-passed',preflight:{version:'1.0.0',chapterWordCounts:chapterWords,duplicateChapterTitles:duplicates.length,placeholderPatterns:PLACEHOLDER_PATTERNS.length,checkedAt:new Date().toISOString()}};
 }
 window.WritheonPreflight={version:'1.0.0',extend};
 window.buildWQACReport=extend;
})();