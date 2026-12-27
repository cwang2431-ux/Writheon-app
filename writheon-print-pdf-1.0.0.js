/* Writheon print PDF proof engine 1.0.0.
 * Generates deterministic, text-only, single-page PDF proofs from saved manuscript
 * content. It deliberately reports production blockers: Type 1 base fonts are not
 * embedded, rich layout/assets are not represented, and no independent PDF preflight
 * is performed. Never label this output publisher-ready.
 */
(function(root){
 'use strict';
 const PT=72, encoder=new TextEncoder();
 const TRIMS={'6 × 9 in':[6,9],'5 × 8 in':[5,8],'5.5 × 8.5 in':[5.5,8.5],'7 × 10 in':[7,10],'8.5 × 11 in':[8.5,11]};
 const clean=s=>String(s??'').replace(/\r/g,'').replace(/[\t ]+/g,' ').trim();
 const ascii=s=>{const v=String(s??'').replace(/[\r\n]/g,' ');for(const ch of v){if(ch.charCodeAt(0)<32||ch.charCodeAt(0)>126)throw new Error('This proof engine currently supports ASCII characters only. Unsupported character: '+ch);}return v;};
 const pdfString=s=>'('+ascii(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)').replace(/[\r\n]/g,' ')+')';
 function partsFor(p){
  const out=[{title:p.title||'Untitled book',body:'By '+(p.author||''),kind:'title'}];
  const keys=['titlePage','copyright','dedication','acknowledgements','foreword','preface','introduction','toc'];
  const labels={titlePage:'Additional Title Page Text',copyright:'Copyright',dedication:'Dedication',acknowledgements:'Acknowledgements',foreword:'Foreword',preface:'Preface',introduction:'Introduction',toc:'Contents',conclusion:'Conclusion',epilogue:'Epilogue',appendix:'Appendix',glossary:'Glossary',answerKey:'Answer Key',references:'References',aboutAuthor:'About the Author'};
  keys.forEach(k=>{const v=p.sections?.[k];if(v?.body?.trim())out.push({title:labels[k],body:v.body,kind:'section'});});
  (p.chapters||[]).forEach((c,i)=>{if(c?.title||c?.body)out.push({title:c.title||'Chapter '+(i+1),body:c.body||'',kind:'chapter'});});
  ['conclusion','epilogue','appendix','glossary','answerKey','references','aboutAuthor'].forEach(k=>{const v=p.sections?.[k];if(v?.body?.trim())out.push({title:labels[k],body:v.body,kind:'section'});});
  if(p.sources?.length)out.push({title:'Sources and References',body:p.sources.map(s=>[s.author,s.title,s.publisher,s.date,s.url].filter(Boolean).join('. ')).join('\n'),kind:'section'});
  if(out.length===1&&!String(out[0].body).trim())throw new Error('Add manuscript text before creating a print proof.');
  if(out.length===1&&!(p.chapters||[]).some(c=>String(c?.body||'').trim())&&!Object.values(p.sections||{}).some(v=>String(v?.body||'').trim()))throw new Error('Add manuscript text before creating a print proof.');
  return out;
 }
 function splitLines(text,maxChars){
  const result=[];
  String(text||'').split(/\n/).forEach(par=>{
   const line=clean(par);if(!line){result.push('');return;}
   let current='';
   line.split(/\s+/).forEach(word=>{
    if(word.length>maxChars){if(current){result.push(current);current='';}for(let i=0;i<word.length;i+=maxChars)result.push(word.slice(i,i+maxChars));return;}
    if(!current)current=word;else if((current+' '+word).length<=maxChars)current+=' '+word;else{result.push(current);current=word;}
   });
   if(current)result.push(current);
  });
  return result;
 }
 function makeLayout(p,opts={}){
  const trim=TRIMS[p.design?.trim]||TRIMS['6 × 9 in'],width=trim[0]*PT,height=trim[1]*PT;
  const fontSize=Math.max(8,Math.min(14,Number(opts.fontSize||11))),leading=fontSize*1.45;
  const outside=Number(opts.marginInches||0.7)*PT,inside=Number(opts.gutterInches||0.375)*PT;
  const direction=String(opts.readingDirection||p.design?.readingDirection||'ltr').toLowerCase()==='rtl'?'rtl':'ltr';
  const contentWidth=width-inside-outside;
  if(contentWidth<=fontSize*8||height<=outside*2+leading*4)throw new Error('The selected margins leave insufficient printable area.');
  const parts=partsFor(p),pages=[];let page=null,y=0;
  const leftMargin=number=>{const odd=number%2===1;return direction==='rtl'?(odd?outside:inside):(odd?inside:outside);};
  const newPage=()=>{page={lines:[],number:pages.length+1};pages.push(page);y=height-outside;};
  const add=(text,size=fontSize,indent=0,after=0)=>{if(!page)newPage();if(y<outside+leading){newPage();}page.lines.push({text,size,x:leftMargin(page.number)+indent,y});y-=leading+after;};
  parts.forEach((part,index)=>{
   if(index>0)newPage();
   const titleLines=splitLines(part.title,Math.max(12,Math.floor(contentWidth/(fontSize*.52))));
   titleLines.forEach((line,i)=>add(line,i===0?16:14,0, i===titleLines.length-1?18:0));
   if(part.kind==='title'){splitLines(part.body,70).forEach(line=>add(line,11,0,4));return;}
   const paras=String(part.body||'').split(/\n\s*\n/);
   paras.forEach(par=>{
    const lines=splitLines(par,Math.max(16,Math.floor(contentWidth/(fontSize*.52))));
    lines.forEach((line,i)=>add(line,fontSize,i===0?fontSize*1.2:0,i===lines.length-1?fontSize*.35:0));
    if(!lines.length)add('',fontSize,0,fontSize*.2);
   });
  });
  pages.forEach(pg=>{const footer='Page '+pg.number;pg.lines.push({footer,x:(width-footer.length*2.2)/2,y:outside*.45,size:8});});
  return {pages,trimInches:trim,widthPt:width,heightPt:height,fontSize,leading,parts:parts.length,readingDirection:direction,marginsPt:{inside,outside}};
 }
 function buildPdf(layout,p){
  const objects=[];
  const add=s=>(objects.push(s),objects.length);
  const catalogId=add(''),pagesId=add(''),fontId=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const pageIds=[];
  layout.pages.forEach(pg=>{
   let stream='';pg.lines.forEach(line=>{
    if(line.footer){stream+='BT /F1 '+line.size+' Tf '+line.x.toFixed(2)+' '+line.y.toFixed(2)+' Td '+pdfString(line.footer)+' Tj ET\n';return;}
    stream+='BT /F1 '+line.size+' Tf '+line.x.toFixed(2)+' '+line.y.toFixed(2)+' Td '+pdfString(line.text)+' Tj ET\n';
   });
   const bytes=encoder.encode(stream),streamObj='<< /Length '+bytes.length+' >>\nstream\n'+stream+'endstream';
   const contentId=add(streamObj);
   const pageId=add('<< /Type /Page /Parent '+pagesId+' 0 R /MediaBox [0 0 '+layout.widthPt+' '+layout.heightPt+'] /Resources << /Font << /F1 '+fontId+' 0 R >> >> /Contents '+contentId+' 0 R >>');
   pageIds.push(pageId);
  });
  objects[pagesId-1]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] >>';
  objects[catalogId-1]='<< /Type /Catalog /Pages '+pagesId+' 0 R >>';
  const infoId=add('<< /Title '+pdfString(p.title||'Writheon Print Proof')+' /Author '+pdfString(p.author||'')+' /Creator (Writheon Print Proof Engine 1.0.0) >>');
  let output='%PDF-1.4\n%Writheon\n',offsets=[0];
  objects.forEach((obj,i)=>{offsets.push(encoder.encode(output).length);output+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
  const xref=encoder.encode(output).length;
  output+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
  for(let i=1;i<offsets.length;i++)output+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
  output+='trailer\n<< /Size '+(objects.length+1)+' /Root '+catalogId+' 0 R /Info '+infoId+' 0 R >>\nstartxref\n'+xref+'\n%%EOF';
  return encoder.encode(output);
 }
 function create(project,options={}){
  if(!project||typeof project!=='object')throw new Error('Open a project before creating a print proof.');
  const layout=makeLayout(project,options),bytes=buildPdf(layout,project);
  const blockers=[
   {code:'FONT_NOT_EMBEDDED',message:'The proof uses a standard PDF base font; licensed font embedding is not implemented.'},
   {code:'TEXT_ONLY_LAYOUT',message:'Images, tables, footnotes, rich text styling and complex page composition are not included.'},
   {code:'NO_INDEPENDENT_PREFLIGHT',message:'No independent PDF preflight, font audit or visual page inspection has been run.'},
   {code:'PUBLISHER_PROFILE_UNVERIFIED',message:'The selected trim size is not a verified, current publisher/product profile.'}
  ];
  return {blob:new Blob([bytes],{type:'application/pdf'}),bytes,layout,report:{status:'proof-only',productionReady:false,pageCount:layout.pages.length,trimInches:layout.trimInches,mediaBoxPt:[layout.widthPt,layout.heightPt],font:'Helvetica (not embedded)',blockers}};
 }
 root.WritheonPrintPdf={create,makeLayout,_partsFor:partsFor};
})(typeof globalThis!=='undefined'?globalThis:window);
