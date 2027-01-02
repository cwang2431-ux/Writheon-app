import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../writheon-print-pdf-1.0.0.js',import.meta.url),'utf8');
const normalizerSource=await readFile(new URL('../writheon-manuscript-normalizer-1.0.0.js',import.meta.url),'utf8');
const context=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Blob});
vm.runInContext(normalizerSource,context);
vm.runInContext(source,context);
const engine=context.WritheonPrintPdf;
const project={title:'Print Proof Example',author:'A. Writer',design:{trim:'6 × 9 in'},sections:{dedication:{body:'For the readers.'}},chapters:[{title:'Opening Chapter',body:'A first paragraph with enough words to wrap across a line.\n\nA second paragraph.'},{title:'Next Chapter',body:'The next chapter starts on a new page.'}]};
test('creates a readable PDF 1.4 document with valid page tree and cross-reference table',()=>{
 const result=engine.create(project);
 const text=new TextDecoder('latin1').decode(result.bytes);
 assert.match(text,/^%PDF-1\.4/);
 assert.match(text,/\/Type \/Catalog/);
 assert.match(text,/\/Type \/Pages \/Count 4/);
 assert.match(text,/xref\n0 /);
 assert.match(text,/startxref\n\d+\n%%EOF$/);
 assert.match(text,/Print Proof Example/);
 assert.match(text,/Opening Chapter/);
});
test('paginates manuscript sections and chapter boundaries into physical trim-sized pages',()=>{
 const result=engine.create(project);
 assert.equal(result.report.pageCount,4);
 assert.deepEqual(Array.from(result.report.mediaBoxPt),[432,648]);
 assert.equal(result.report.status,'proof-only');
 assert.equal(result.report.productionReady,false);
 assert.ok(result.report.blockers.some(x=>x.code==='FONT_NOT_EMBEDDED'));
});
test('wraps long text and creates additional pages instead of silently clipping it',()=>{
 const long=Array.from({length:180},(_,i)=>'Paragraph '+i+' contains a substantial amount of manuscript text for pagination.').join('\n\n');
 const result=engine.create({...project,sections:{},chapters:[{title:'Long chapter',body:long}]});
 assert.ok(result.report.pageCount>4);
});
test('rejects empty manuscripts and unsupported glyphs rather than silently corrupting output',()=>{
 assert.throws(()=>engine.create({title:'Empty',author:'A',chapters:[],sections:{}}),/Add manuscript text/);
 assert.throws(()=>engine.create({...project,chapters:[{title:'Unicode',body:'Unsupported 漢字'}],sections:{}}),/ASCII characters only/);
 assert.throws(()=>engine.create({...project,title:'Café',chapters:[{title:'Unicode',body:'Plain text'}],sections:{}}),/ASCII characters only/);
});
test('creates an application/pdf Blob and reports publisher-readiness blockers',()=>{
 const result=engine.create(project);
 assert.equal(result.blob.type,'application/pdf');
 assert.equal(result.report.productionReady,false);
 assert.ok(result.report.blockers.length>=4);
});

test('PDF cross-reference offsets point to the exact object headers',()=>{
 const bytes=engine.create(project).bytes;
 const text=new TextDecoder('latin1').decode(bytes);
 const start=Number(text.match(/startxref\n(\d+)\n%%EOF$/)?.[1]);
 assert.ok(Number.isInteger(start)&&text.slice(start,start+5)==='xref\n');
 const lines=text.slice(start).split('\n');
 const count=Number(lines[1].split(' ')[1]);
 for(let id=1;id<count;id++){
  const offset=Number(lines[id+2].slice(0,10));
  assert.ok(text.slice(offset).startsWith(id+' 0 obj\n'),'xref entry '+id+' resolves to its PDF object');
 }
});

test('preserves the additional title-page section before copyright and dedication',()=>{
 const parts=engine._partsFor({...project,sections:{titlePage:{body:'Edition note'},copyright:{body:'Copyright 2026'},dedication:{body:'For the readers.'}}});
 assert.deepEqual(Array.from(parts.slice(1,4),part=>part.title),['Additional Title Page Text','Copyright','Dedication']);
});
test('mirrors the binding gutter correctly for left-to-right and right-to-left books',()=>{
 const ltr=engine.makeLayout(project,{marginInches:0.7,gutterInches:0.4,readingDirection:'ltr'});
 const rtl=engine.makeLayout(project,{marginInches:0.7,gutterInches:0.4,readingDirection:'rtl'});
 const firstText=page=>page.lines.find(line=>!line.footer);
 assert.equal(ltr.readingDirection,'ltr');
 assert.equal(rtl.readingDirection,'rtl');
 assert.equal(firstText(ltr.pages[2]).x,28.8,'LTR recto chapter page places gutter on the left');
 assert.equal(firstText(ltr.pages[3]).x,50.4,'LTR verso chapter page places gutter on the right');
 assert.equal(firstText(rtl.pages[2]).x,50.4,'RTL recto chapter page places gutter on the right');
 assert.equal(firstText(rtl.pages[3]).x,28.8,'RTL verso chapter page places gutter on the left');
 const footer=ltr.pages[0].lines.find(line=>line.footer);
 assert.ok(Math.abs(footer.x+footer.footer.length*2.2/2-216)<0.01,'page number is horizontally centred');
});

test('uses saved semantic manuscript HTML and preserves headings, emphasis, lists and quotations',()=>{
 const rich={...project,sections:{},chapters:[],manuscriptHTML:'<article><h1 data-book-title="true">Print Proof Example</h1><p data-book-author="true">By A. Writer</p><article><h2>Chapter One</h2><p>A <strong>bold</strong> word and <em>italic</em> word with <u>underline</u>.</p><ul><li>First item</li></ul><blockquote><p>Quoted passage.</p></blockquote></article></article>'};
 const result=engine.create(rich);
 const pdf=new TextDecoder('latin1').decode(result.bytes);
 assert.equal(result.report.richTextPreserved,true);
 assert.equal(result.layout.pages.length,2,'the semantic article boundary begins a new page');
 assert.ok(result.layout.pages.some(page=>page.lines.some(line=>line.runs?.some(run=>run.marks.bold))));
 assert.ok(result.layout.pages.some(page=>page.lines.some(line=>line.runs?.some(run=>run.marks.italic))));
 assert.ok(result.layout.pages.some(page=>page.lines.some(line=>line.runs?.some(run=>run.marks.underline))));
 assert.match(pdf,/Helvetica-Bold/);
 assert.match(pdf,/Helvetica-Oblique/);
 assert.match(pdf,/ m .* l S/,'underline marks are emitted as PDF vector strokes');
 assert.match(pdf,/Chapter One/);
 assert.match(pdf,/First item/);
 assert.match(pdf,/Quoted passage/);
});
test('falls back to project chapter and section text when saved semantic HTML is absent',()=>{
 const result=engine.create({...project,manuscriptHTML:''});
 assert.equal(result.report.richTextPreserved,false);
 assert.match(new TextDecoder('latin1').decode(result.bytes),/Opening Chapter/);
});

test('uses the Writheon 12.5 pt and 16.5 pt house-style metrics in the text-only proof',()=>{
 const result=engine.create(project);
 assert.equal(result.layout.fontSize,12.5);
 assert.equal(result.layout.leading,16.5);
 assert.equal(result.report.fontSizePt,12.5);
 assert.equal(result.report.lineSpacingPt,16.5);
 assert.equal(result.report.font,'Helvetica standard base fonts (not embedded)');
});

test('avoids one-line paragraph orphans at PDF page boundaries',()=>{
 const longParagraph=Array.from({length:420},(_,i)=>'paragraphword'+i).join(' ');
 const layout=engine.makeLayout({...project,sections:{},chapters:[{title:'Long chapter',body:longParagraph}]});
 assert.ok(layout.pages.length>=3,'the fixture spans multiple pages');
 const contentPages=layout.pages.slice(1).map(page=>page.lines.filter(line=>!line.footer));
 for(let i=1;i<contentPages.length;i++){
  assert.ok(contentPages[i].length>=2,'continued paragraph page '+(i+2)+' must not contain only one line');
 }
});


test('keeps a three-line semantic paragraph together when only two lines remain on a page',()=>{
 const marker=Array.from({length:25},()=> 'WIDOWTOKEN').join(' ');
 let exercised=false;
 for(let count=1;count<=600&&!exercised;count++){
  const filler=Array.from({length:count},()=> 'filler').join(' ');
  const candidate={...project,manuscriptHTML:'<p>'+filler+'</p><p>'+marker+'</p>',chapters:[],sections:{}};
  const layout=engine.makeLayout(candidate);
  const perPage=layout.pages.map(page=>page.lines.filter(line=>(line.runs||[]).some(run=>run.text.includes('WIDOWTOKEN'))).length).filter(Boolean);
  if(perPage.length>1){
   exercised=true;
   assert.ok(perPage.every(lines=>lines!==1),'a semantic paragraph must not leave a single widow line on a page; distribution was '+perPage.join(','));
  }
 }
 assert.equal(exercised,true,'the fixture must force the marker paragraph across a physical page boundary');
});


test('keeps semantic headings with at least two following paragraph lines near a page boundary',()=>{
 const body=Array.from({length:90},(_,i)=>'bodyword'+i).join(' ');
 let exercised=false;
 for(let count=1;count<=700&&!exercised;count++){
  const filler=Array.from({length:count},()=> 'filler').join(' ');
  const candidate={...project,manuscriptHTML:'<p>'+filler+'</p><h2>KEEPWITHNEXT</h2><p>'+body+'</p>',chapters:[],sections:{}};
  const layout=engine.makeLayout(candidate);
  const pageIndex=layout.pages.findIndex(page=>page.lines.some(line=>(line.runs||[]).some(run=>run.text.includes('KEEPWITHNEXT'))));
  if(pageIndex<1)continue;
  const page=layout.pages[pageIndex];
  const headingIndex=page.lines.findIndex(line=>(line.runs||[]).some(run=>run.text.includes('KEEPWITHNEXT')));
  const previousLines=layout.pages[pageIndex-1].lines.filter(line=>!line.footer);
  const followingLines=page.lines.slice(headingIndex+1).filter(line=>!line.footer);
  if(headingIndex===0&&previousLines.length>=30){
   exercised=true;
   assert.ok(followingLines.length>=2,'a heading moved off a nearly full page must remain with at least two following paragraph lines');
  }
 }
 assert.equal(exercised,true,'the fixture must exercise a heading moved from a nearly full page');
});


test('resolves current KDP paperback gutter thresholds by final page count',()=>{
 const resolve=engine.resolveKdpPaperbackProfile;
 const cases=[[24,0.375],[150,0.375],[151,0.5],[300,0.5],[301,0.625],[500,0.625],[501,0.75],[700,0.75],[701,0.875],[828,0.875]];
 for(const [pages,gutter] of cases){
  const profile=resolve({trim:'6 × 9 in',paper:'white',ink:'black',pageCount:pages});
  assert.equal(profile.gutterInches,gutter,'page count '+pages);
  assert.equal(profile.status,'profiled-proof-only');
  assert.equal(profile.source,'https://kdp.amazon.com/en_US/help/topic/G201857950');
 }
 assert.throws(()=>resolve({pageCount:23}),/at least 24 pages/);
 assert.throws(()=>resolve({pageCount:829}),/conservative maximum/);
 assert.throws(()=>resolve({pageCount:777,paper:'cream'}),/conservative maximum/);
 assert.throws(()=>resolve({pageCount:150,bleed:true}),/bleed is not yet implemented/);
 assert.throws(()=>resolve({pageCount:150,readingDirection:'rtl'}),/left-to-right/);
 assert.throws(()=>resolve({pageCount:150,trim:'7 × 10 in'}),/supports only/);
});

test('applies a versioned KDP profile after pagination and pads the final page count to even',()=>{
 const manyChapters=Array.from({length:24},(_,i)=>({title:'Chapter '+(i+1),body:'A short chapter for profile pagination.'}));
 const result=engine.create({...project,sections:{},chapters:manyChapters},{profile:'kdp-paperback',paper:'white',ink:'black'});
 assert.equal(result.report.status,'proof-only');
 assert.equal(result.report.productionReady,false);
 assert.equal(result.report.profile.id,'kdp-paperback-black-white-no-bleed');
 assert.equal(result.report.profile.gutterInches,0.375);
 assert.equal(result.report.profile.outsideMarginInches,0.25);
 assert.equal(result.report.profile.bleed,false);
 assert.equal(result.report.pageCount%2,0,'KDP page count must be even');
 assert.equal(result.layout.profile.version,'2026-12-31.1');
 assert.ok(result.report.blockers.some(x=>x.code==='FONT_NOT_EMBEDDED'));
 assert.ok(result.report.blockers.some(x=>x.code==='PUBLISHER_PROFILE_UNVERIFIED'));
 const pdf=new TextDecoder('latin1').decode(result.bytes);
 assert.match(pdf,new RegExp('/Type /Pages /Count '+result.report.pageCount));
});

test('rejects a KDP profile when the manuscript layout is below the publisher minimum',()=>{
 assert.throws(()=>engine.create(project,{profile:'kdp-paperback',paper:'white',ink:'black'}),/at least 24 pages/);
});


test('recalculates the KDP gutter from the actual even-padded page count above 150 pages',()=>{
 const manyChapters=Array.from({length:150},(_,i)=>({title:'Chapter '+(i+1),body:'A short chapter for page-count threshold validation.'}));
 const result=engine.create({...project,sections:{},chapters:manyChapters},{profile:'kdp-paperback',paper:'white',ink:'black'});
 assert.equal(result.report.pageCount,152);
 assert.equal(result.report.profile.pageCountUsedForMargins,152);
 assert.equal(result.report.profile.gutterInches,0.5);
 assert.equal(result.layout.marginsPt.inside,36,'the 151–300 page tier uses a 0.5 inch inside gutter');
});
