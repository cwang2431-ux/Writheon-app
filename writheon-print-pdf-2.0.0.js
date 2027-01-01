/* Writheon embedded-font PDF proof engine 2.0.0.
 * Uses local pdf-lib + Fontkit and four statically-instanced, OFL-licensed Noto Serif faces.
 * Proof-only: this does not provide image/table/footnote composition, PDF/X, CMYK or publisher preflight.
 */
(function(root){
 'use strict';
 const legacy=root.WritheonPrintPdf;
 const PT=72;
 const TRIMS={'6 × 9 in':[6,9],'5 × 8 in':[5,8]};
 const FONT_FILES={
  regular:'NotoSerif-Regular.ttf',
  bold:'NotoSerif-Bold.ttf',
  italic:'NotoSerif-Italic.ttf',
  boldItalic:'NotoSerif-BoldItalic.ttf'
 };
 const FONT_BASE='./assets/fonts/';
 const clean=s=>String(s??'').replace(/\r/g,'').replace(/[\t ]+/g,' ').trim();
 const plainRuns=s=>[{text:String(s??''),marks:{}}];
 const styleKey=marks=>marks?.bold?(marks?.italic?'boldItalic':'bold'):(marks?.italic?'italic':'regular');
 const sameMarks=(a,b)=>JSON.stringify(a||{})===JSON.stringify(b||{});
 const mergeRun=(runs,text,marks)=>{
  if(!text)return;
  const last=runs[runs.length-1];
  if(last&&sameMarks(last.marks,marks))last.text+=text;
  else runs.push({text,marks:{...(marks||{})}});
 };
 async function loadBytes(){
  if(root.WritheonPrintFontBytes){
   const supplied=root.WritheonPrintFontBytes;
   const out={};
   for(const [key,file] of Object.entries(FONT_FILES)){
    const value=supplied[key]||supplied[file];
    if(!value)throw new Error('The local '+file+' font asset is missing.');
    out[key]=value instanceof Uint8Array?value:new Uint8Array(value);
   }
   return out;
  }
  const out={};
  for(const [key,file] of Object.entries(FONT_FILES)){
   const response=await fetch(FONT_BASE+file,{cache:'force-cache'});
   if(!response.ok)throw new Error('Unable to load the embedded '+file+' font ('+response.status+'). Reopen Writheon online once to refresh its app assets.');
   out[key]=new Uint8Array(await response.arrayBuffer());
  }
  return out;
 }
 function checkGlyphCoverage(bytes,fontkit,parts){
  const fonts={};
  for(const [key,data] of Object.entries(bytes))fonts[key]=fontkit.create(data);
  const missing=new Map();
  for(const part of parts){
   const runs=part.runs||[...plainRuns(part.title||''),...plainRuns(part.body||'')];
   for(const run of runs){
    const face=fonts[styleKey(run.marks)];
    for(const ch of String(run.text||'')){
     const cp=ch.codePointAt(0);
     if(cp===10||cp===13||cp===9||cp===32)continue;
     if(!face.hasGlyphForCodePoint(cp)){
      const list=missing.get(styleKey(run.marks))||new Set();list.add(cp);missing.set(styleKey(run.marks),list);
     }
    }
   }
  }
  if(missing.size){
   const details=[...missing.entries()].flatMap(([style,cps])=>[...cps].map(cp=>style+': U+'+cp.toString(16).toUpperCase().padStart(4,'0'))).slice(0,12);
   throw new Error('The selected Noto Serif font set does not contain every manuscript character. Unsupported glyphs: '+details.join(', ')+(details.length>=12?' …':'')+'. Replace or remove these characters before exporting this proof.');
  }
  return fonts;
 }
 function measure(runs,size,fonts){
  return (runs||[]).reduce((sum,run)=>sum+fonts[styleKey(run.marks)].widthOfTextAtSize(run.text,size),0);
 }
 function wrapRuns(runs,maxWidth,size,fonts){
  const lines=[[]];let width=0;
  const newLine=()=>{lines.push([]);width=0;};
  const add=(text,marks)=>{
   if(!text)return;
   mergeRun(lines[lines.length-1],text,marks);
   width+=fonts[styleKey(marks)].widthOfTextAtSize(text,size);
  };
  (runs||[]).forEach(run=>{
   const marks=run.marks||{};
   const tokens=String(run.text||'').replace(/\r/g,'').replace(/\t/g,' ').split(/(\n|\s+)/u).filter(Boolean);
   for(const token of tokens){
    if(token==='\n'){newLine();continue;}
    const isSpace=/^\s+$/u.test(token);
    if(isSpace){if(width>0&&width+fonts[styleKey(marks)].widthOfTextAtSize(token,size)<=maxWidth)add(token,marks);continue;}
    const tokenWidth=fonts[styleKey(marks)].widthOfTextAtSize(token,size);
    if(width>0&&width+tokenWidth>maxWidth)newLine();
    if(tokenWidth<=maxWidth){add(token,marks);continue;}
    let piece='';
    for(const cp of Array.from(token)){
     const candidate=piece+cp;
     if(piece&&width+fonts[styleKey(marks)].widthOfTextAtSize(candidate,size)>maxWidth){add(piece,marks);newLine();piece=cp;}
     else piece=candidate;
    }
    if(piece)add(piece,marks);
   }
  });
  return lines.filter((line,index)=>line.length||index===0);
 }
 function makeLayout(project,options,fonts,parts){
  const trim=TRIMS[project.design?.trim]||TRIMS['6 × 9 in'],width=trim[0]*PT,height=trim[1]*PT;
  const fontSize=Math.max(8,Math.min(14,Number(options.fontSize||12.5))),leading=Number(options.leadingPt||(fontSize===12.5?16.5:fontSize*1.32));
  const outside=Number(options.marginInches??0.7)*PT,inside=Number(options.gutterInches??0.375)*PT,vertical=Number(options.verticalMarginInches??outside/PT)*PT;
  const direction=String(options.readingDirection||project.design?.readingDirection||'ltr').toLowerCase()==='rtl'?'rtl':'ltr';
  if(direction==='rtl')throw new Error('Right-to-left PDF composition is not supported yet. This proof engine does not perform bidirectional text ordering or script shaping; switch the manuscript to a left-to-right profile only if that matches the manuscript language.');
  const contentWidth=width-inside-outside;
  if(contentWidth<=fontSize*8||height<=vertical*2+leading*4)throw new Error('The selected margins leave insufficient printable area.');
  const pages=[];let page=null,y=0;
  const leftMargin=number=>{const odd=number%2===1;return direction==='rtl'?(odd?outside:inside):(odd?inside:outside);};
  const newPage=()=>{page={lines:[],number:pages.length+1};pages.push(page);y=height-vertical;};
  const addLine=(runs,size=fontSize,indent=0,after=0,align='left')=>{
   if(!page)newPage();
   if(y<vertical+leading)newPage();
   const lineWidth=measure(runs,size,fonts);
   let x=leftMargin(page.number)+indent;
   if(align==='center')x+=(contentWidth-indent-lineWidth)/2;
   if(align==='right')x+=contentWidth-indent-lineWidth;
   page.lines.push({runs:(runs||[]).map(r=>({text:r.text,marks:r.marks||{}})),x,y,size,align,width:lineWidth});
   y-=leading+after;
  };
  const capacity=()=>page?Math.max(0,Math.floor((y-(vertical+leading))/leading)+1):0;
  const addParagraph=(lines,size,indent,after,align)=>{
   if(!lines.length){addLine([],size,indent,after,align);return;}
   let cursor=0;
   while(cursor<lines.length){
    if(!page)newPage();
    let available=capacity(),remaining=lines.length-cursor,take=Math.min(remaining,available);
    if(available<2&&remaining>1){newPage();available=capacity();take=Math.min(remaining,available);}
    if(remaining>available&&remaining-available===1){
     if(available<=2){newPage();available=capacity();take=Math.min(remaining,available);}
     else take=Math.max(2,available-2);
    }
    if(take<1){newPage();continue;}
    for(let i=0;i<take;i++){const last=cursor+i===lines.length-1;addLine(lines[cursor+i],size,indent,last?after:0,align);}
    cursor+=take;if(cursor<lines.length)newPage();
   }
  };
  parts.forEach((part,index)=>{
   if(part.kind==='section-start'){if(index>0)newPage();return;}
   if(part.kind==='title'||part.kind==='chapter'||part.kind==='section'){
    if(index>0)newPage();
    const titleRuns=part.runs||plainRuns(part.title||'');
    const titleSize=part.kind==='title'?16:14;
    const titleLines=wrapRuns(titleRuns,contentWidth,titleSize,fonts);
    titleLines.forEach((line,i)=>addLine(line,titleSize,0,i===titleLines.length-1?18:0,part.kind==='title'?'center':'left'));
    if(part.kind==='title'){
     wrapRuns(plainRuns(part.body||''),contentWidth,11,fonts).forEach(line=>addLine(line,11,0,4,'center'));
     return;
    }
    if(part.runs&&part.body){} 
   }
   if(part.kind==='heading'){
    const size=part.level===1?16:part.level===2?14:part.level===3?12:11;
    const lines=wrapRuns(part.runs||plainRuns(part.body||''),contentWidth,size,fonts);
    // Keep the heading with enough room for the next paragraph's widow/orphan
    // rules: a three-line paragraph needs three available lines, otherwise the
    // paragraph paginator moves the whole block and strands the heading.
    const headingSpacing=7+Math.max(0,lines.length-1)*2;
    const keepWithNextCapacity=lines.length+3+Math.ceil(headingSpacing/leading);
    if(page&&page.lines.length&&capacity()<keepWithNextCapacity)newPage();
    lines.forEach((line,i)=>addLine(line,size,0,i===0?7:2,part.align||'left'));
    return;
   }
   if(part.kind==='title')return;
   const isList=part.kind==='list-item',isQuote=part.kind==='blockquote',indent=isList?fontSize*1.5:isQuote?fontSize*2:0;
   let runs=part.runs||plainRuns(part.body||'');
   if(isList)runs=[{text:'• ',marks:{}},...runs];
   const lines=wrapRuns(runs,contentWidth-indent,fontSize,fonts);
   addParagraph(lines,fontSize,indent,fontSize*.35,isQuote?'left':part.align||'left');
  });
  pages.forEach(pg=>{const footer='Page '+pg.number;pg.footer=footer;});
  return {pages,trimInches:trim,widthPt:width,heightPt:height,fontSize,leading,parts:parts.length,readingDirection:direction,marginsPt:{inside,outside},contentWidth,richText:true};
 }
 async function buildPdf(layout,project,bytes){
  const PDFLib=root.PDFLib,fontkit=root.fontkit;
  if(!PDFLib?.PDFDocument||!fontkit?.create)throw new Error('The local PDF renderer libraries did not load. Refresh Writheon and try again.');
  const doc=await PDFLib.PDFDocument.create();
  doc.registerFontkit(fontkit);
  const embedded={};
  for(const [key,data] of Object.entries(bytes))embedded[key]=await doc.embedFont(data,{subset:true});
  doc.setTitle(String(project.title||'Writheon Print Proof'));
  doc.setAuthor(String(project.author||''));
  doc.setCreator('Writheon Embedded Print Proof Engine 2.0.0');
  doc.setProducer('Writheon + pdf-lib 1.17.1');
  const fixedDate=new Date('2000-01-01T00:00:00.000Z');doc.setCreationDate(fixedDate);doc.setModificationDate(fixedDate);
  for(const pg of layout.pages){
   const page=doc.addPage([layout.widthPt,layout.heightPt]);
   for(const line of pg.lines){
    let x=line.x;
    for(const run of line.runs){
     const font=embedded[styleKey(run.marks)];
     page.drawText(run.text,{x,y:line.y,size:line.size,font,color:PDFLib.rgb(0,0,0),lineHeight:layout.leading});
     const runWidth=font.widthOfTextAtSize(run.text,line.size);
     if(run.marks?.underline)page.drawLine({start:{x,y:line.y-1.5},end:{x:x+runWidth,y:line.y-1.5},thickness:0.5,color:PDFLib.rgb(0,0,0)});
     x+=runWidth;
    }
   }
   if(pg.footer)page.drawText(pg.footer,{x:(layout.widthPt-embedded.regular.widthOfTextAtSize(pg.footer,8))/2,y:22,size:8,font:embedded.regular,color:PDFLib.rgb(0,0,0)});
  }
  return new Uint8Array(await doc.save({useObjectStreams:false}));
 }
 function validateLayoutGeometry(layout){
  const failures=[];
  if(!Array.isArray(layout.pages)||layout.pages.length<1)failures.push('PDF layout contains no pages.');
  if(!(Number.isFinite(layout.widthPt)&&layout.widthPt>0&&Number.isFinite(layout.heightPt)&&layout.heightPt>0))failures.push('PDF page dimensions are invalid.');
  (layout.pages||[]).forEach((pg,index)=>{
   if(pg.number!==index+1)failures.push('Page numbering is not sequential at page '+(index+1)+'.');
   if(pg.intentionallyBlank&&pg.lines?.length)failures.push('An intentionally blank page contains text at page '+(index+1)+'.');
   (pg.lines||[]).forEach((line,lineIndex)=>{
    const label='Page '+(index+1)+', line '+(lineIndex+1)+': ';
    if(!Number.isFinite(line.x)||!Number.isFinite(line.y)||!Number.isFinite(line.width)||line.width<0){failures.push(label+'non-finite or negative text geometry.');return;}
    if(line.x< -0.1||line.x+line.width>layout.widthPt+0.1)failures.push(label+'text exceeds the horizontal page bounds.');
    if(line.y<0||line.y>layout.heightPt)failures.push(label+'text baseline exceeds the vertical page bounds.');
    if(!Array.isArray(line.runs))failures.push(label+'text runs are missing.');
   });
  });
  if(failures.length)throw new Error('PDF structural preflight blocked export: '+failures.slice(0,8).join(' '));
  return {passed:true,pageCount:layout.pages.length,pageBoxesChecked:layout.pages.length,textLinesChecked:(layout.pages||[]).reduce((n,p)=>n+(p.lines||[]).length,0),horizontalBoundsChecked:true,verticalBaselineBoundsChecked:true,intentionalBlankPagesChecked:true};
 }
 async function validateWrittenPdf(pdfBytes,layout){
  const reopened=await root.PDFLib.PDFDocument.load(pdfBytes,{updateMetadata:false});
  const pages=reopened.getPages();
  if(pages.length!==layout.pages.length)throw new Error('PDF structural preflight blocked export: written page count does not match the composed layout.');
  for(let i=0;i<pages.length;i++){
   const size=pages[i].getSize();
   if(Math.abs(size.width-layout.widthPt)>0.05||Math.abs(size.height-layout.heightPt)>0.05)throw new Error('PDF structural preflight blocked export: page '+(i+1)+' has an unexpected MediaBox.');
  }
  return {passed:true,pdfReopened:true,pageCount:pages.length,mediaBoxesChecked:pages.length,mediaBoxPt:[layout.widthPt,layout.heightPt]};
 }
 async function create(project,options={}){
  if(!project||typeof project!=='object')throw new Error('Open a project before creating a print proof.');
  if(!legacy||typeof legacy._partsFor!=='function'||typeof legacy.resolveKdpPaperbackProfile!=='function')throw new Error('The manuscript normalizer or print profile module has not loaded.');
  const parts=legacy._partsFor(project);
  const bytes=await loadBytes();
  const glyphFonts=checkGlyphCoverage(bytes,root.fontkit,parts);
  // Width metrics and PDF drawing use the exact same four embedded font faces.
  const fonts={};
  for(const [key,data] of Object.entries(bytes))fonts[key]=await (async()=>{const doc=await root.PDFLib.PDFDocument.create();doc.registerFontkit(root.fontkit);return doc.embedFont(data,{subset:true});})();
  let layout,profile=null;
  if(options.profile==='kdp-paperback'){
   let target=makeLayout(project,{...options,marginInches:0.25,verticalMarginInches:0.7,gutterInches:0.375},fonts,parts).pages.length;
   let stable=false;
   for(let pass=0;pass<8;pass++){
    const expected=target+(target%2);
    profile=legacy.resolveKdpPaperbackProfile({trim:project.design?.trim,paper:options.paper,ink:options.ink,pageCount:expected,bleed:options.bleed,readingDirection:options.readingDirection||project.design?.readingDirection});
    layout=makeLayout(project,{...options,marginInches:profile.outsideMarginInches,verticalMarginInches:profile.verticalMarginInches,gutterInches:profile.gutterInches,readingDirection:profile.readingDirection},fonts,parts);
    const actual=layout.pages.length+(layout.pages.length%2);
    if(actual===expected){stable=true;break;}
    target=actual;
   }
   if(!stable){
    layout=makeLayout(project,{...options,marginInches:0.25,verticalMarginInches:0.7,gutterInches:0.875,readingDirection:'ltr'},fonts,parts);
    const finalPages=layout.pages.length+(layout.pages.length%2);
    const verified=legacy.resolveKdpPaperbackProfile({trim:project.design?.trim,paper:options.paper,ink:options.ink,pageCount:finalPages,bleed:options.bleed,readingDirection:'ltr'});
    profile=Object.freeze({...verified,gutterInches:0.875,conservativeGutter:true});
   }
   if(layout.pages.length%2)layout.pages.push({lines:[],number:layout.pages.length+1,intentionallyBlank:true});
   layout.profile=profile;
  }else layout=makeLayout(project,options,fonts,parts);
  const layoutPreflight=validateLayoutGeometry(layout);\n  const pdfBytes=await buildPdf(layout,project,bytes);\n  const writtenPreflight=await validateWrittenPdf(pdfBytes,layout);
  const blockers=[
   {code:'TEXT_ONLY_ASSETS',message:'Images, tables, footnotes and complex page composition are not included.'},
   {code:'NO_PDFX_PREFLIGHT',message:'PDF/X, CMYK colour management, bleed and independent print preflight are not implemented.'},
   {code:'PUBLISHER_PROFILE_UNVERIFIED',message:profile?'A versioned KDP paperback layout profile was applied, but this proof has not passed production preflight or publisher preview.':'The selected trim size is not a verified, current publisher/product profile.'}
  ];
  return {blob:new Blob([pdfBytes],{type:'application/pdf'}),bytes:pdfBytes,layout,report:{status:'proof-only',productionReady:false,profile:profile?{id:profile.id,version:profile.version,source:profile.source,sourceVerifiedAt:profile.sourceVerifiedAt,pageCountUsedForMargins:profile.pageCount,gutterInches:profile.gutterInches,outsideMarginInches:profile.outsideMarginInches,paper:profile.paper,ink:profile.ink,bleed:profile.bleed}:null,pageCount:layout.pages.length,trimInches:layout.trimInches,mediaBoxPt:[layout.widthPt,layout.heightPt],structuralPreflight:{...layoutPreflight,...writtenPreflight},font:'Noto Serif (SIL Open Font License 1.1), four static faces embedded',fontEmbedded:true,fontSizePt:layout.fontSize,lineSpacingPt:layout.leading,richTextPreserved:true,blockers}};
 }
 root.WritheonPrintPdf={create,resolveKdpPaperbackProfile:legacy.resolveKdpPaperbackProfile,rendererVersion:'2.0.0',fontFamily:'Noto Serif'};
})(typeof globalThis!=='undefined'?globalThis:window);
