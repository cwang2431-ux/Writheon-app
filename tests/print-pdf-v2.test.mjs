import test from 'node:test';
import assert from 'node:assert/strict';
import { createPrintEngine,sampleProject } from './print-pdf-v2-support.mjs';

test('PDF 2.0 proof embeds four licensed Noto Serif faces and preserves Unicode',async()=>{
 const {engine,context}=await createPrintEngine();
 const result=await engine.create(sampleProject());
 assert.equal(result.report.status,'proof-only');
 assert.equal(result.report.productionReady,false);
 assert.equal(result.report.fontEmbedded,true);
 assert.match(result.report.font,/Noto Serif/);
 const faceNames=Object.values(context.WritheonPrintFontBytes).map(bytes=>context.fontkit.create(bytes).postscriptName);
 assert.equal(new Set(faceNames).size,4,'each embedded style has a distinct PostScript name');
 assert.ok(result.bytes.length>10000);
 const raw=new TextDecoder('latin1').decode(result.bytes);
 assert.match(raw,/\/FontFile2/);
 assert.match(raw,/\/ToUnicode/);
 assert.equal(result.report.pageCount,result.layout.pages.length);
 const runs=result.layout.pages.flatMap(page=>page.lines).flatMap(line=>line.runs);
 assert.ok(runs.some(run=>run.marks.bold),'bold emphasis is preserved');
 assert.ok(runs.some(run=>run.marks.italic),'italic emphasis is preserved');
 assert.ok(runs.some(run=>run.marks.bold&&run.marks.italic),'combined bold-italic emphasis is preserved');
});

test('measured line widths never exceed the printable content width',async()=>{
 const {engine}=await createPrintEngine();
 const body=Array.from({length:100},(_,i)=>'Paragraph '+i+' — proportional typography, café naïve résumé, Ω and Ж.').join('\n\n');
 const base=sampleProject();
 const result=await engine.create({...base,manuscriptHTML:'',chapters:[{title:'Long chapter',body}]});
 assert.ok(result.report.pageCount>2);
 for(const page of result.layout.pages)for(const line of page.lines)assert.ok(line.width<=result.layout.contentWidth+0.05,'line overflow: '+line.width+' > '+result.layout.contentWidth);
});

test('unsupported glyphs fail with an explicit blocker instead of being dropped',async()=>{
 const {engine}=await createPrintEngine();
 await assert.rejects(()=>engine.create(sampleProject('A manuscript with an unsupported emoji 😀.')),/does not contain every manuscript character|Unsupported glyphs/);
});

test('KDP proof remains even-page padded and explicitly proof-only',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject('A short but complete proof paragraph.');
 const chapters=Array.from({length:24},(_,i)=>({title:'Chapter '+(i+1),body:'A complete chapter with enough text to create a real chapter page.'}));
 const result=await engine.create({...base,manuscriptHTML:'',chapters},{profile:'kdp-paperback',paper:'white',ink:'black',bleed:false});
 assert.equal(result.report.productionReady,false);
 assert.equal(result.report.pageCount%2,0);
 assert.equal(result.report.profile.bleed,false);
});
test('right-to-left manuscripts fail closed until bidirectional shaping is implemented',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject('A short right-to-left proof fixture.');
 await assert.rejects(()=>engine.create({...base,design:{...base.design,readingDirection:'rtl'}}),/Right-to-left PDF composition is not supported yet/);
 await assert.rejects(()=>engine.create(base,{readingDirection:'rtl'}),/Right-to-left PDF composition is not supported yet/);
});

test('fallback chapter titles render once and chapter body is retained',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const result=await engine.create({...base,manuscriptHTML:'',chapters:[{title:'A Distinct Chapter Heading',body:'The chapter body must remain in the proof.'}]});
 const pageText=result.layout.pages.flatMap(page=>page.lines).map(line=>(line.runs||[]).map(run=>run.text).join('')).join('\n');
 assert.equal(pageText.split('A Distinct Chapter Heading').length-1,1,'chapter heading must not be duplicated');
 assert.match(pageText,/The chapter body must remain in the proof/);
});

test('fallback chapter boundaries begin on separate pages and preserve chapter text',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const result=await engine.create({...base,manuscriptHTML:'',chapters:[
  {title:'First Chapter Boundary',body:'First chapter body remains intact.'},
  {title:'Second Chapter Boundary',body:'Second chapter body remains intact.'}
 ]});
 const pageTexts=result.layout.pages.map(page=>page.lines.flatMap(line=>(line.runs||[]).map(run=>run.text)).join(''));
 const firstPage=pageTexts.findIndex(text=>text.includes('First Chapter Boundary'));
 const secondPage=pageTexts.findIndex(text=>text.includes('Second Chapter Boundary'));
 assert.notEqual(firstPage,-1,'first chapter heading must be rendered');
 assert.notEqual(secondPage,-1,'second chapter heading must be rendered');
 assert.notEqual(firstPage,secondPage,'each fallback chapter must begin on a new page');
 assert.match(pageTexts[firstPage],/First chapter body remains intact/);
 assert.match(pageTexts[secondPage],/Second chapter body remains intact/);
});

test('all composed text stays inside the printable page rectangle',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const body=Array.from({length:180},(_,i)=>'Paragraph '+(i+1)+' keeps measured typography within the printable rectangle. Café naïve résumé Ω Ж.').join('\n\n');
 const result=await engine.create({...base,manuscriptHTML:'',chapters:[{title:'Geometry Boundary Review',body}]});
 const vertical=0.7*72,top=result.layout.heightPt-vertical;
 assert.ok(result.report.pageCount>3,'fixture must exercise multiple page breaks');
 for(const page of result.layout.pages){
  for(const line of page.lines){
   assert.ok(line.y>=vertical+result.layout.leading-0.1,'baseline crossed bottom text boundary on page '+page.number+': '+line.y);
   assert.ok(line.y<=top+0.1,'baseline crossed top text boundary on page '+page.number+': '+line.y);
   assert.ok(line.x>=0,'text begins outside the page on page '+page.number);
   assert.ok(line.x+line.width<=result.layout.widthPt+0.1,'text ends outside the page on page '+page.number);
  }
 }
});

test('KDP paperback gutter profile uses every documented page-count band',async()=>{
 const {engine}=await createPrintEngine();
 const expected=new Map([[24,0.375],[150,0.375],[151,0.5],[300,0.5],[301,0.625],[500,0.625],[501,0.75],[700,0.75],[701,0.875],[828,0.875]]);
 for(const [pageCount,gutter] of expected){
  const profile=engine.resolveKdpPaperbackProfile({trim:'6 × 9 in',paper:'white',ink:'black',pageCount,bleed:false,readingDirection:'ltr'});
  assert.equal(profile.gutterInches,gutter,'unexpected gutter at '+pageCount+' pages');
  assert.equal(profile.pageCount,pageCount);
 }
});
test('KDP paperback profile rejects page counts outside its validated range',async()=>{
 const {engine}=await createPrintEngine();
 assert.throws(()=>engine.resolveKdpPaperbackProfile({pageCount:23,paper:'white',ink:'black'}),/at least 24 pages/);
 assert.throws(()=>engine.resolveKdpPaperbackProfile({pageCount:829,paper:'white',ink:'black'}),/conservative maximum/);
 assert.throws(()=>engine.resolveKdpPaperbackProfile({pageCount:777,paper:'cream',ink:'black'}),/conservative maximum/);
});
test('KDP paperback profile rejects unsupported bleed, trim, ink and reading direction',async()=>{
 const {engine}=await createPrintEngine();
 const base={pageCount:120,paper:'white',ink:'black'};
 assert.throws(()=>engine.resolveKdpPaperbackProfile({...base,bleed:true}),/bleed is not yet implemented/);
 assert.throws(()=>engine.resolveKdpPaperbackProfile({...base,trim:'8.5 × 11 in'}),/supports only/);
 assert.throws(()=>engine.resolveKdpPaperbackProfile({...base,ink:'colour'}),/black ink/);
 assert.throws(()=>engine.resolveKdpPaperbackProfile({...base,readingDirection:'rtl'}),/left-to-right/);
});

test('semantic article boundaries start distinct pages and preserve inline emphasis',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const manuscriptHTML='<article><h1>Semantic First Chapter</h1><p>First chapter keeps <strong>bold wording</strong> and <em>italic wording</em>.</p></article><article><h1>Semantic Second Chapter</h1><p>Second chapter remains intact.</p></article>';
 const result=await engine.create({...base,chapters:[],manuscriptHTML});
 const pageTexts=result.layout.pages.map(page=>page.lines.flatMap(line=>(line.runs||[]).map(run=>run.text)).join(''));
 const firstPage=pageTexts.findIndex(value=>value.includes('Semantic First Chapter'));
 const secondPage=pageTexts.findIndex(value=>value.includes('Semantic Second Chapter'));
 assert.notEqual(firstPage,-1,'first semantic heading must be rendered');
 assert.notEqual(secondPage,-1,'second semantic heading must be rendered');
 assert.notEqual(firstPage,secondPage,'each semantic article must begin on a new page');
 assert.match(pageTexts[firstPage],/First chapter keeps bold wording and italic wording/);
 assert.match(pageTexts[secondPage],/Second chapter remains intact/);
 const runs=result.layout.pages[firstPage].lines.flatMap(line=>line.runs||[]);
 assert.ok(runs.some(run=>run.text==='bold wording'&&run.marks.bold),'semantic bold emphasis is retained');
 assert.ok(runs.some(run=>run.text==='italic wording'&&run.marks.italic),'semantic italic emphasis is retained');
});


test('semantic headings keep at least two following paragraph lines on the same page',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const filler=Array.from({length:22},(_,i)=>'<p>Filler '+(i+1)+'.</p>').join('');
 const body='The paragraph following this heading must remain together with its heading. '.repeat(12);
 const manuscriptHTML=filler+'<h4>Transition Heading</h4><h2>Keep With Next Boundary</h2><p>'+body+'</p>';
 const result=await engine.create({...base,chapters:[],manuscriptHTML});
 const page=result.layout.pages.find(pg=>pg.lines.some(line=>(line.runs||[]).some(run=>run.text.includes('Keep With Next Boundary'))));
 assert.ok(page,'the semantic heading must be rendered');
 const headingIndex=page.lines.findIndex(line=>(line.runs||[]).some(run=>run.text.includes('Keep With Next Boundary')));
 const followingBodyLines=page.lines.slice(headingIndex+1).filter(line=>(line.runs||[]).some(run=>run.text.trim()));
 assert.ok(followingBodyLines.length>=2,'heading must retain at least two following paragraph lines on its page');
});

test('PDF proof reopens successfully and reports page-box and text-geometry preflight evidence',async()=>{
 const {engine}=await createPrintEngine();
 const result=await engine.create(sampleProject('A structurally checked proof with measured text geometry.'));
 const check=result.report.structuralPreflight;
 assert.equal(check.passed,true);
 assert.equal(check.pdfReopened,true);
 assert.equal(check.pageCount,result.report.pageCount);
 assert.equal(check.pageBoxesChecked,result.report.pageCount);
 assert.equal(check.mediaBoxesChecked,result.report.pageCount);
 assert.ok(check.textLinesChecked>0);
 assert.deepEqual(check.mediaBoxPt,result.report.mediaBoxPt);
});
