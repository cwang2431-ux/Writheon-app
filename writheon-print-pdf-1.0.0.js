/* Writheon print PDF proof engine 1.2.0.
 * Deterministic text PDF proof. Uses the sanitized manuscript AST when available,
 * preserving heading, paragraph, list, quotation, alignment and inline emphasis.
 * Still proof-only: standard unembedded fonts, ASCII-only, no images/tables/footnotes,
 * no independent PDF preflight and no publisher acceptance.
 */
(function(root){
 'use strict';
 const PT=72,encoder=new TextEncoder();
 const KDP_SOURCE='https://kdp.amazon.com/en_US/help/topic/G201857950';
 const KDP_PROFILE_VERSION='2026-12-31.1';
 const TRIMS={'6 × 9 in':[6,9],'5 × 8 in':[5,8],'5.5 × 8.5 in':[5.5,8.5],'7 × 10 in':[7,10],'8.5 × 11 in':[8.5,11]};
 const clean=s=>String(s??'').replace(/\r/g,'').replace(/[\t ]+/g,' ').trim();
 const ascii=s=>{const v=String(s??'').replace(/[\r\n]/g,' ');for(const ch of v){if(ch.charCodeAt(0)<32||ch.charCodeAt(0)>126)throw new Error('This proof engine currently supports ASCII characters only. Unsupported character: '+ch);}return v;};
 const pdfString=s=>'('+ascii(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')+')';
 const plainRuns=s=>[{text:String(s??''),marks:{}}];
 function semanticParts(p){
  const n=root.WritheonManuscriptNormalizer;
  if(!p.manuscriptHTML||!n||typeof n.normalize!=='function'||typeof n.blocks!=='function')return null;
  const doc=n.normalize(p.manuscriptHTML),blocks=n.blocks(doc),out=[];let seenArticle=false;
  blocks.forEach(b=>{
   if(b.type==='section-start'){if(seenArticle)out.push({title:'',body:'',kind:'section-start'});seenArticle=true;return;}
   if(b.attrs?.['data-book-title']!==undefined||b.attrs?.['data-book-author']!==undefined)return;
   const runs=(b.runs||[]).filter(r=>r.text).map(r=>({text:r.text,marks:r.marks||{}}));
   if(!runs.length&&b.type!=='break')return;
   out.push({title:'',body:'',kind:b.type,runs,level:b.level||0,align:b.align||null});
  });
  return out.length?out:null;
 }
 function partsFor(p){
  const out=[{title:p.title||'Untitled book',body:'By '+(p.author||''),kind:'title'}];
  const semantic=semanticParts(p);
  if(semantic){out.push(...semantic);return out;}
  const keys=['titlePage','copyright','dedication','acknowledgements','foreword','preface','introduction','toc'];
  const labels={titlePage:'Additional Title Page Text',copyright:'Copyright',dedication:'Dedication',acknowledgements:'Acknowledgements',foreword:'Foreword',preface:'Preface',introduction:'Introduction',toc:'Contents',conclusion:'Conclusion',epilogue:'Epilogue',appendix:'Appendix',glossary:'Glossary',answerKey:'Answer Key',references:'References',aboutAuthor:'About the Author'};
  keys.forEach(k=>{const v=p.sections?.[k];if(v?.body?.trim())out.push({title:labels[k],body:v.body,kind:'section'});});
  (p.chapters||[]).forEach((c,i)=>{if(c?.title||c?.body)out.push({title:c.title||'Chapter '+(i+1),body:c.body||'',kind:'chapter'});});
  ['conclusion','epilogue','appendix','glossary','answerKey','references','aboutAuthor'].forEach(k=>{const v=p.sections?.[k];if(v?.body?.trim())out.push({title:labels[k],body:v.body,kind:'section'});});
  if(p.sources?.length)out.push({title:'Sources and References',body:p.sources.map(s=>[s.author,s.title,s.publisher,s.date,s.url].filter(Boolean).join('. ')).join('\n'),kind:'section'});
  if(out.length===1&&!(p.chapters||[]).some(c=>String(c?.body||'').trim())&&!Object.values(p.sections||{}).some(v=>String(v?.body||'').trim()))throw new Error('Add manuscript text before creating a print proof.');
  return out;
 }
 function wrapRuns(runs,maxChars){
  const lines=[[]];let length=0;
  const push=(text,marks)=>{if(!text)return;const last=lines[lines.length-1];const prev=last[last.length-1];if(prev&&JSON.stringify(prev.marks)===JSON.stringify(marks))prev.text+=text;else last.push({text,marks:{...marks}});};
  (runs||[]).forEach(run=>{
   const marks=run.marks||{},parts=String(run.text||'').replace(/\r/g,'').replace(/\t/g,' ').split(/(\s+)/).filter(Boolean);
   parts.forEach(token=>{
    if(token.includes('\n')){token.split('\n').forEach((piece,i)=>{if(piece){if(length+piece.length>maxChars&&length){lines.push([]);length=0;}push(piece,marks);length+=piece.length;}if(i<token.split('\n').length-1){lines.push([]);length=0;}});return;}
    if(/^\s+$/.test(token)){if(length&&length<maxChars){push(token,marks);length+=token.length;}return;}
    if(length&&length+token.length>maxChars){lines.push([]);length=0;}
    if(token.length>maxChars){for(let i=0;i<token.length;i+=maxChars){const part=token.slice(i,i+maxChars);if(length&&length+part.length>maxChars){lines.push([]);length=0;}push(part,marks);length+=part.length;if(i+maxChars<token.length){lines.push([]);length=0;}}}
    else{push(token,marks);length+=token.length;}
   });
  });
  return lines.filter((line,i)=>line.length||i===0);
 }

 function resolveKdpPaperbackProfile(input={}){
  const trim=input.trim||'6 × 9 in',paper=String(input.paper||'white').toLowerCase(),ink=String(input.ink||'black').toLowerCase();
  const pageCount=Math.ceil(Number(input.pageCount||0)),bleed=!!input.bleed,direction=String(input.readingDirection||'ltr').toLowerCase();
  if(!['6 × 9 in','5 × 8 in'].includes(trim))throw new Error('The initial KDP paperback profile supports only 6 × 9 in and 5 × 8 in trim sizes.');
  if(ink!=='black'||!['white','cream'].includes(paper))throw new Error('The initial KDP paperback profile supports black ink with white or cream paper only.');
  if(bleed)throw new Error('KDP interior bleed is not yet implemented in the PDF writer. Select no bleed for this proof.');
  if(direction!=='ltr')throw new Error('This initial KDP paperback profile supports left-to-right books only.');
  if(!Number.isInteger(pageCount)||pageCount<24)throw new Error('KDP paperback interiors require at least 24 pages; the current layout has '+pageCount+'.');
  const maxPages=paper==='cream'?776:828;
  if(pageCount>maxPages)throw new Error('The current profile cannot verify this page count. Its conservative maximum is '+maxPages+' pages for '+paper+' paper.');
  const gutter=pageCount<=150?0.375:pageCount<=300?0.5:pageCount<=500?0.625:pageCount<=700?0.75:0.875;
  return Object.freeze({id:'kdp-paperback-black-'+paper+'-no-bleed',version:KDP_PROFILE_VERSION,source:KDP_SOURCE,sourceVerifiedAt:'2026-12-31',trim,paper,ink,bleed:false,readingDirection:'ltr',pageCount,gutterInches:gutter,outsideMarginInches:0.25,verticalMarginInches:0.7,minimumFontSizePt:7,minimumImageDpi:300,minimumPageCount:24,maximumPageCount:maxPages,pageSizeInches:TRIMS[trim].slice(),pageSizeRule:'single-page PDF equals selected trim; no bleed',status:'profiled-proof-only'});
 }
 function makeLayout(p,opts={}){
  const trim=TRIMS[p.design?.trim]||TRIMS['6 × 9 in'],width=trim[0]*PT,height=trim[1]*PT;
  const fontSize=Math.max(8,Math.min(14,Number(opts.fontSize||12.5))),leading=Number(opts.leadingPt||(fontSize===12.5?16.5:fontSize*1.32));
  const outside=Number(opts.marginInches??0.7)*PT,inside=Number(opts.gutterInches??0.375)*PT,vertical=Number(opts.verticalMarginInches??outside/PT)*PT;
  const direction=String(opts.readingDirection||p.design?.readingDirection||'ltr').toLowerCase()==='rtl'?'rtl':'ltr';
  const contentWidth=width-inside-outside;
  if(contentWidth<=fontSize*8||height<=vertical*2+leading*4)throw new Error('The selected margins leave insufficient printable area.');
  const parts=partsFor(p),pages=[];let page=null,y=0;
  const leftMargin=number=>{const odd=number%2===1;return direction==='rtl'?(odd?outside:inside):(odd?inside:outside);};
  const newPage=()=>{page={lines:[],number:pages.length+1};pages.push(page);y=height-vertical;};
  const addLine=(runs,size=fontSize,indent=0,after=0,align='left')=>{
   if(!page)newPage();if(y<vertical+leading)newPage();
   const textLength=runs.reduce((n,r)=>n+r.text.length,0),approx=textLength*size*.52;
   let x=leftMargin(page.number)+indent;
   if(align==='center')x+=(contentWidth-indent-approx)/2;
   if(align==='right')x+=contentWidth-indent-approx;
   page.lines.push({runs:runs.map(r=>({text:r.text,marks:r.marks||{}})),x,y,size,align});
   y-=leading+after;
  };
  const lineCapacity=()=>page?Math.max(0,Math.floor((y-(vertical+leading))/leading)+1):0;
  const addParagraph=(lines,size,indent,after,align)=>{
   if(!lines.length){addLine([],size,indent,after,align);return;}
   let cursor=0;
   while(cursor<lines.length){
    if(!page)newPage();
    let capacity=lineCapacity(),remaining=lines.length-cursor;
    if(capacity<2&&remaining>1){newPage();capacity=lineCapacity();}
    let take=Math.min(remaining,capacity);
    // Keep at least two paragraph lines together across a page boundary.
    if(remaining>capacity&&remaining-capacity===1){
     // A two-line remainder cannot be split 2+1 without stranding a widow.
     // Move the whole short remainder to the next page instead.
     if(capacity<=2){newPage();capacity=lineCapacity();}
     else take=Math.max(2,capacity-2);
    }
    if(take<1){newPage();continue;}
    for(let i=0;i<take;i++){
     const isLast=cursor+i===lines.length-1;
     addLine(lines[cursor+i],size,indent,isLast?after:0,align);
    }
    cursor+=take;
    if(cursor<lines.length)newPage();
   }
  };
  parts.forEach((part,index)=>{
   if(part.kind==='section-start'){if(index>0)newPage();return;}
   if(index>0&&part.kind==='title')newPage();
   if(part.kind==='title'||part.kind==='chapter'||part.kind==='section'){
    if(index>0)newPage();
    const titleLines=wrapRuns(plainRuns(part.title),Math.max(12,Math.floor(contentWidth/(fontSize*.52))));
    titleLines.forEach((line,i)=>addLine(line,part.kind==='title'?16:14,0,i===titleLines.length-1?18:0,part.kind==='title'?'center':'left'));
    if(part.kind==='title'){wrapRuns(plainRuns(part.body),70).forEach(line=>addLine(line,11,0,4,'center'));return;}
   }
   if(part.kind==='heading'){
    const size=part.level===1?16:part.level===2?14:part.level===3?12:11;
    const headingLines=wrapRuns(part.runs,Math.max(12,Math.floor(contentWidth/(size*.52))));
    if(page&&page.lines.length&&lineCapacity()<headingLines.length+2)newPage();
    headingLines.forEach((line,i)=>addLine(line,size,0,i===0?7:2,part.align||'left'));
    return;
   }
   const isList=part.kind==='list-item',isQuote=part.kind==='blockquote',indent=isList?fontSize*1.5:isQuote?fontSize*2:0;
   let runs=part.runs||plainRuns(part.body||'');
   if(isList)runs=[{text:'- ',marks:{}},...runs];
   const max=Math.max(12,Math.floor((contentWidth-indent)/(fontSize*.52)));
   const lines=wrapRuns(runs,max);
   addParagraph(lines,fontSize,indent,fontSize*.35,isQuote?'left':part.align||'left');
  });
  pages.forEach(pg=>{const footer='Page '+pg.number;pg.lines.push({footer,x:(width-footer.length*2.2)/2,y:vertical*.45,size:8});});
  return {pages,trimInches:trim,widthPt:width,heightPt:height,fontSize,leading,parts:parts.length,readingDirection:direction,marginsPt:{inside,outside},richText:!!semanticParts(p)};
 }
 function buildPdf(layout,p){
  const objects=[],add=s=>(objects.push(s),objects.length);
  const catalogId=add(''),pagesId=add('');
  const fontIds={
   regular:add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),
   bold:add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),
   italic:add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>'),
   boldItalic:add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>')
  };
  const pageIds=[];
  layout.pages.forEach(pg=>{
   let stream='';
   pg.lines.forEach(line=>{
    if(line.footer){stream+='BT /F1 '+line.size+' Tf '+line.x.toFixed(2)+' '+line.y.toFixed(2)+' Td '+pdfString(line.footer)+' Tj ET\n';return;}
    let x=line.x,underlines=[];stream+='BT ';
    line.runs.forEach(run=>{
     const bold=!!run.marks.bold,italic=!!run.marks.italic,key=bold?(italic?'boldItalic':'bold'):(italic?'italic':'regular'),font=key==='regular'?'F1':key==='bold'?'F2':key==='italic'?'F3':'F4';
     const txt=pdfString(run.text);
     stream+='/'+font+' '+line.size+' Tf '+(x===line.x?line.x.toFixed(2)+' '+line.y.toFixed(2)+' Td ':'')+txt+' Tj ';
     const width=run.text.length*line.size*.52;
     if(run.marks.underline)underlines.push([x,width,line.y-1.5]);
     x+=width;
    });
    stream+='ET\n';
    underlines.forEach(u=>{stream+=u[0].toFixed(2)+' '+u[2].toFixed(2)+' m '+(u[0]+u[1]).toFixed(2)+' '+u[2].toFixed(2)+' l S\n';});
   });
   const bytes=encoder.encode(stream),contentId=add('<< /Length '+bytes.length+' >>\nstream\n'+stream+'endstream');
   const pageId=add('<< /Type /Page /Parent '+pagesId+' 0 R /MediaBox [0 0 '+layout.widthPt+' '+layout.heightPt+'] /Resources << /Font << /F1 '+fontIds.regular+' 0 R /F2 '+fontIds.bold+' 0 R /F3 '+fontIds.italic+' 0 R /F4 '+fontIds.boldItalic+' 0 R >> >> /Contents '+contentId+' 0 R >>');
   pageIds.push(pageId);
  });
  objects[pagesId-1]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] >>';
  objects[catalogId-1]='<< /Type /Catalog /Pages '+pagesId+' 0 R >>';
  const infoId=add('<< /Title '+pdfString(p.title||'Writheon Print Proof')+' /Author '+pdfString(p.author||'')+' /Creator (Writheon Print Proof Engine 1.2.0) >>');
  let output='%PDF-1.4\n%Writheon\n',offsets=[0];
  objects.forEach((obj,i)=>{offsets.push(encoder.encode(output).length);output+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
  const xref=encoder.encode(output).length;output+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
  for(let i=1;i<offsets.length;i++)output+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
  output+='trailer\n<< /Size '+(objects.length+1)+' /Root '+catalogId+' 0 R /Info '+infoId+' 0 R >>\nstartxref\n'+xref+'\n%%EOF';
  return encoder.encode(output);
 }
 
 function create(project,options={}){
  if(!project||typeof project!=='object')throw new Error('Open a project before creating a print proof.');
  let layout,profile=null;
  if(options.profile==='kdp-paperback'){
   let targetPages=makeLayout(project,{...options,profile:undefined,marginInches:0.25,verticalMarginInches:0.7,gutterInches:0.375}).pages.length;
   let stable=false,largestGutter=0.375;
   for(let pass=0;pass<8;pass++){
    const expectedPages=targetPages+(targetPages%2);
    profile=resolveKdpPaperbackProfile({trim:project.design?.trim,paper:options.paper,ink:options.ink,pageCount:expectedPages,bleed:options.bleed,readingDirection:options.readingDirection||project.design?.readingDirection});
    largestGutter=Math.max(largestGutter,profile.gutterInches);
    layout=makeLayout(project,{...options,profile:undefined,marginInches:profile.outsideMarginInches,verticalMarginInches:profile.verticalMarginInches,gutterInches:profile.gutterInches,readingDirection:profile.readingDirection});
    const actualPages=layout.pages.length+(layout.pages.length%2);
    if(actualPages===expectedPages){stable=true;break;}
    targetPages=actualPages;
   }
   if(!stable){
    // If the page-count/gutter calculation oscillates at a threshold, use the
    // largest supported gutter rather than risk undersizing the binding margin.
    layout=makeLayout(project,{...options,profile:undefined,marginInches:0.25,verticalMarginInches:0.7,gutterInches:0.875,readingDirection:'ltr'});
    const finalPages=layout.pages.length+(layout.pages.length%2);
    const verified=resolveKdpPaperbackProfile({trim:project.design?.trim,paper:options.paper,ink:options.ink,pageCount:finalPages,bleed:options.bleed,readingDirection:'ltr'});
    profile=Object.freeze({...verified,gutterInches:0.875,conservativeGutter:true});
   }
   if(layout.pages.length%2)layout.pages.push({lines:[],number:layout.pages.length+1,intentionallyBlank:true});
   layout.profile=profile;
  }else layout=makeLayout(project,options);
  const bytes=buildPdf(layout,project);
  const blockers=[
   {code:'FONT_NOT_EMBEDDED',message:'The proof uses standard PDF base fonts; licensed font embedding is not implemented.'},
   {code:'TEXT_ONLY_ASSETS',message:'Images, tables, footnotes, and complex page composition are not included.'},
   {code:'NO_INDEPENDENT_PREFLIGHT',message:'No independent PDF preflight, font audit or visual page inspection has been run.'},
   {code:'PUBLISHER_PROFILE_UNVERIFIED',message:profile?'A versioned KDP paperback layout profile was applied, but this proof has not passed production preflight or publisher preview.':'The selected trim size is not a verified, current publisher/product profile.'}
  ];
  return {blob:new Blob([bytes],{type:'application/pdf'}),bytes,layout,report:{status:'proof-only',productionReady:false,profile:profile?{id:profile.id,version:profile.version,source:profile.source,sourceVerifiedAt:profile.sourceVerifiedAt,pageCountUsedForMargins:profile.pageCount,gutterInches:profile.gutterInches,outsideMarginInches:profile.outsideMarginInches,paper:profile.paper,ink:profile.ink,bleed:profile.bleed}:null,pageCount:layout.pages.length,trimInches:layout.trimInches,mediaBoxPt:[layout.widthPt,layout.heightPt],font:'Helvetica standard base fonts (not embedded)',fontSizePt:layout.fontSize,lineSpacingPt:layout.leading,richTextPreserved:layout.richText,blockers}};
 }
 root.WritheonPrintPdf={create,makeLayout,resolveKdpPaperbackProfile,_partsFor:partsFor};
})(typeof globalThis!=='undefined'?globalThis:window);
