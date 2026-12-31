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

test('semantic article boundaries start a new page without losing heading or body text',async()=>{
 const {engine}=await createPrintEngine();
 const base=sampleProject();
 const manuscriptHTML='<article><h1>Opening Section</h1><p>Opening section content is preserved.</p></article><article><h1>Second Section</h1><p>Second section content is preserved.</p></article>';
 const result=await engine.create({...base,manuscriptHTML,chapters:[]});
 const pageTexts=result.layout.pages.map(page=>page.lines.flatMap(line=>(line.runs||[]).map(run=>run.text)).join(''));
 const openingPage=pageTexts.findIndex(text=>text.includes('Opening Section'));
 const secondPage=pageTexts.findIndex(text=>text.includes('Second Section'));
 assert.notEqual(openingPage,-1,'opening section heading must be rendered');
 assert.notEqual(secondPage,-1,'second section heading must be rendered');
 assert.notEqual(openingPage,secondPage,'each semantic article must begin on its own page');
 assert.match(pageTexts[openingPage],/Opening section content is preserved/);
 assert.doesNotMatch(pageTexts[openingPage],/Second Section/);
 assert.match(pageTexts[secondPage],/Second section content is preserved/);
});
