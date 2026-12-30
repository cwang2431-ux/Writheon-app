/* Writheon 1.6 production document exports.
 * Dependency-free DOCX and EPUB 3 generation. These are editable/reflowable
 * manuscript exports, not publisher-certified print interiors or cover files.
 */
(function (root) {
  'use strict';
  const encoder = new TextEncoder();
  const xml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const cleanName = value => (String(value || 'Writheon-book').normalize('NFKD').replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '') || 'Writheon-book');
  function validIsbn(value) {
    const isbn=String(value||'').replace(/[\s-]/g,'').toUpperCase();
    if(/^\d{13}$/.test(isbn)){const sum=Array.from(isbn.slice(0,12)).reduce((total,ch,index)=>total+Number(ch)*(index%2?3:1),0);return (10-sum%10)%10===Number(isbn[12])?isbn:'';}
    if(/^\d{9}[\dX]$/.test(isbn)){const sum=Array.from(isbn).reduce((total,ch,index)=>total+(10-index)*(ch==='X'?10:Number(ch)),0);return sum%11===0?isbn:'';}
    return '';
  }

  function imageFromDataUrl(value) {
    const match=String(value||'').match(/^data:image\/(png|jpeg|jpg);base64,([A-Za-z0-9+/=\r\n]+)$/i);
    if(!match)return null;
    const mime=match[1].toLowerCase()==='png'?'image/png':'image/jpeg',extension=mime==='image/png'?'png':'jpg',encoded=match[2].replace(/\s+/g,''),alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const output=new Uint8Array(Math.floor(encoded.length*3/4)-(encoded.endsWith('==')?2:encoded.endsWith('=')?1:0));
    let buffer=0,bits=0,index=0;
    for(const character of encoded){if(character==='=')break;const value=alphabet.indexOf(character);if(value<0)return null;buffer=(buffer<<6)|value;bits+=6;if(bits>=8){bits-=8;output[index++]=(buffer>>bits)&255;}}
    return {mime,extension,bytes:output.subarray(0,index)};
  }


  function partsFor(project) {
    const result = [{id:'title-page',kind:'title',title:project.title || 'Untitled book',body:'By ' + (project.author || '')}];
    const front = ['titlePage','copyright','dedication','acknowledgements','foreword','preface','introduction','toc'];
    const back = ['conclusion','epilogue','appendix','glossary','answerKey','references','aboutAuthor'];
    const labels = {titlePage:'Additional Title Page Text',toc:'Table of Contents',copyright:'Copyright',dedication:'Dedication',acknowledgements:'Acknowledgements',foreword:'Foreword',preface:'Preface',introduction:'Introduction',conclusion:'Conclusion',epilogue:'Epilogue',appendix:'Appendix',glossary:'Glossary',answerKey:'Answer Key',references:'References',aboutAuthor:'About the Author'};
    front.forEach(key => { const item=project.sections?.[key]; if(item?.body?.trim()) result.push({id:key,kind:'section',title:labels[key],body:item.body}); });
    (project.chapters || []).forEach((chapter,index) => {
      if (chapter?.title || chapter?.body) result.push({id:'chapter-'+(index+1),kind:'chapter',title:chapter.title || 'Chapter '+(index+1),body:chapter.body || ''});
    });
    back.forEach(key => { const item=project.sections?.[key]; if(item?.body?.trim()) result.push({id:key,kind:'section',title:labels[key],body:item.body}); });
    if(project.sources?.length) result.push({id:'sources',kind:'section',title:'Sources and References',body:project.sources.map(s=>[s.author,s.title,s.publisher,s.date,s.url].filter(Boolean).join('. ')).join('\n')});
    if(!result.slice(1).some(part=>String(part.body||'').trim())) throw new Error('Add manuscript text before exporting.');
    return result;
  }

  function crc32(bytes) {
    let crc = -1;
    for (let i=0;i<bytes.length;i++) {
      crc ^= bytes[i];
      for (let j=0;j<8;j++) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
    }
    return (crc ^ -1) >>> 0;
  }

  function zipStore(files) {
    const local=[], central=[];
    let offset=0;
    files.forEach(file => {
      const name=encoder.encode(file.name), data=typeof file.data==='string'?encoder.encode(file.data):file.data;
      const crc=crc32(data), localHeader=new Uint8Array(30+name.length), lv=new DataView(localHeader.buffer);
      lv.setUint32(0,0x04034b50,true); lv.setUint16(4,20,true); lv.setUint16(6,0x0800,true);
      lv.setUint16(8,0,true); lv.setUint16(10,0,true); lv.setUint16(12,0,true);
      lv.setUint32(14,crc,true); lv.setUint32(18,data.length,true); lv.setUint32(22,data.length,true);
      lv.setUint16(26,name.length,true); lv.setUint16(28,0,true); localHeader.set(name,30);
      local.push(localHeader,data);
      const centralHeader=new Uint8Array(46+name.length), cv=new DataView(centralHeader.buffer);
      cv.setUint32(0,0x02014b50,true); cv.setUint16(4,20,true); cv.setUint16(6,20,true);
      cv.setUint16(8,0x0800,true); cv.setUint16(10,0,true); cv.setUint16(12,0,true); cv.setUint16(14,0,true);
      cv.setUint32(16,crc,true); cv.setUint32(20,data.length,true); cv.setUint32(24,data.length,true);
      cv.setUint16(28,name.length,true); cv.setUint16(30,0,true); cv.setUint16(32,0,true);
      cv.setUint16(34,0,true); cv.setUint16(36,0,true); cv.setUint32(38,0,true); cv.setUint32(42,offset,true);
      centralHeader.set(name,46); central.push(centralHeader); offset+=localHeader.length+data.length;
    });
    const centralSize=central.reduce((n,x)=>n+x.length,0), end=new Uint8Array(22), ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true); ev.setUint16(4,0,true); ev.setUint16(6,0,true);
    ev.setUint16(8,files.length,true); ev.setUint16(10,files.length,true);
    ev.setUint32(12,centralSize,true); ev.setUint32(16,offset,true); ev.setUint16(20,0,true);
    return new Blob([...local,...central,end],{type:'application/zip'});
  }

  function download(blob, filename) {
    if(!root.document) throw new Error('File downloads are only available in a browser.');
    const url=URL.createObjectURL(blob), anchor=document.createElement('a');
    anchor.href=url; anchor.download=filename; anchor.style.display='none';
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  function docxParagraph(text, style) {
    const runs=String(text ?? '').split(/\r?\n/).map((line,index)=>(index?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(line)+'</w:t>').join('');
    return '<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r>'+runs+'</w:r></w:p>';
  }

  function docx(project) {
    const parts=partsFor(project), paragraphs=[];
    parts.forEach((part,index)=>{
      if(index) paragraphs.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
      paragraphs.push(docxParagraph(part.title,part.kind==='title'?'Title':'Heading1'));
      if(part.kind==='title') paragraphs.push(docxParagraph(part.body,'Subtitle'));
      else String(part.body||'').split(/\n\s*\n/).forEach(p=>{if(p.trim())paragraphs.push(docxParagraph(p.trim(),'Normal'));});
    });
    const trim=String(project.design?.trim||'6 × 9 in'), dims={'6 × 9 in':[8640,12960],'5 × 8 in':[7200,11520],'5.5 × 8.5 in':[7920,12240],'7 × 10 in':[10080,14400],'8.5 × 11 in':[12240,15840]};
    const size=dims[trim]||dims['6 × 9 in'];
    const documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs.join('')+
      '<w:sectPr><w:pgSz w:w="'+size[0]+'" w:h="'+size[1]+'"/><w:pgMar w:top="1080" w:right="900" w:bottom="1080" w:left="900" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';
    const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:eastAsia="Georgia" w:cs="Georgia"/><w:sz w:val="25"/></w:rPr><w:pPr><w:spacing w:after="160" w:line="330" w:lineRule="exact"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="40"/></w:rPr><w:pPr><w:jc w:val="center"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:rPr><w:i/><w:sz w:val="24"/></w:rPr><w:pPr><w:jc w:val="center"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:rPr><w:b/><w:sz w:val="30"/></w:rPr><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="240"/></w:pPr></w:style></w:styles>';
    const files=[
      {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>'},
      {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>'},
      {name:'word/document.xml',data:documentXml},
      {name:'word/_rels/document.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
      {name:'word/styles.xml',data:styles},
      {name:'docProps/core.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+xml(project.title||'Untitled book')+'</dc:title><dc:creator>'+xml(project.author||'')+'</dc:creator></cp:coreProperties>'},
      {name:'docProps/app.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Writheon</Application></Properties>'}
    ];
    return zipStore(files);
  }

  function normalizeLanguage(value) { const raw=String(value||'en').trim(); const common={'US English':'en-US','UK English':'en-GB','British English':'en-GB','English':'en','Spanish':'es','French':'fr','German':'de'}; return common[raw] || (/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(raw)?raw:'en'); }

  function xhtml(title,body,language='en') {
    const paragraphs=String(body||'').split(/\n\s*\n/).filter(x=>x.trim()).map(p=>'<p>'+xml(p).replace(/\r?\n/g,'<br/>')+'</p>').join('');
    return '<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xml:lang="'+xml(language)+'"><head><title>'+xml(title)+'</title><link rel="stylesheet" type="text/css" href="../styles/book.css"/></head><body><h1>'+xml(title)+'</h1>'+paragraphs+'</body></html>';
  }

  function epub(project) {
    const parts=partsFor(project),stamp=new Date().toISOString().replace(/\.\d{3}Z$/,'Z'),isbn=validIsbn(project.publishingProfile?.isbn),uid=isbn||'urn:writheon:'+Date.now(),language=normalizeLanguage(project.language);
    const manifest=[],spine=[],files=[{name:'mimetype',data:'application/epub+zip'}];
    files.push({name:'META-INF/container.xml',data:'<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'});
    parts.forEach((part,index)=>{
      const id='part-'+index,href='text/'+part.id+'.xhtml';
      manifest.push('<item id="'+id+'" href="'+href+'" media-type="application/xhtml+xml"/>');
      spine.push('<itemref idref="'+id+'"/>');
      files.push({name:'OEBPS/'+href,data:xhtml(part.title,part.body,language)});
    });
    manifest.push('<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/><item id="css" href="styles/book.css" media-type="text/css"/>');
    const coverImage=imageFromDataUrl(project.cover?.imageData);
    if(coverImage){
      const imagePath='images/cover.'+coverImage.extension;
      manifest.push('<item id="cover-image" href="'+imagePath+'" media-type="'+coverImage.mime+'" properties="cover-image"/><item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>');
      files.push({name:'OEBPS/'+imagePath,data:coverImage.bytes});
      files.push({name:'OEBPS/cover.xhtml',data:'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xml:lang="'+xml(language)+'"><head><title>Cover</title><meta name="viewport" content="width=device-width, height=device-height"/></head><body><section epub:type="cover" xmlns:epub="http://www.idpf.org/2007/ops"><img src="'+imagePath+'" alt="Cover of '+xml(project.title||'Untitled book')+'"/></section></body></html>'});
      spine.unshift('<itemref idref="cover-page"/>');
    }

    const nav='<ol>'+parts.map((part,index)=>'<li><a href="text/'+part.id+'.xhtml">'+xml(part.title)+'</a></li>').join('')+'</ol>';
    files.push({name:'OEBPS/nav.xhtml',data:'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="'+xml(language)+'"><head><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1>'+nav+'</nav></body></html>'});
    const ncxPoints=parts.map((part,index)=>'<navPoint id="navPoint-'+(index+1)+'" playOrder="'+(index+1)+'"><navLabel><text>'+xml(part.title)+'</text></navLabel><content src="text/'+part.id+'.xhtml"/></navPoint>').join('');
    files.push({name:'OEBPS/toc.ncx',data:'<?xml version="1.0" encoding="UTF-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="'+xml(language)+'"><head><meta name="dtb:uid" content="'+xml(uid)+'"/><meta name="dtb:depth" content="1"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head><docTitle><text>'+xml(project.title||'Untitled book')+'</text></docTitle><navMap>'+ncxPoints+'</navMap></ncx>'});
    files.push({name:'OEBPS/styles/book.css',data:'body{font-family:Georgia,serif;font-size:12.5pt;line-height:1.32;margin:5%;}h1{text-align:center;page-break-before:always;font-size:1.5em;}p{margin:0 0 1em;text-indent:1.2em;}nav ol{list-style:none;} '});
    files.push({name:'OEBPS/package.opf',data:'<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" xmlns:dcterms="http://purl.org/dc/terms/" version="3.0" unique-identifier="bookid" xml:lang="'+xml(language)+'"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">'+xml(uid)+'</dc:identifier><dc:title>'+xml(project.title||'Untitled book')+'</dc:title><dc:creator>'+xml(project.author||'')+'</dc:creator>'+(project.publishingProfile?.publisherName?'<dc:publisher>'+xml(project.publishingProfile.publisherName)+'</dc:publisher>':'')+(project.publishingProfile?.copyrightYear?'<dc:date>'+xml(project.publishingProfile.copyrightYear)+'</dc:date>':'')+(isbn?'<meta property="identifier-type" refines="#bookid" scheme="onix:codelist5">'+(isbn.length===13?'15':'02')+'</meta>':'')+'<dc:language>'+xml(language)+'</dc:language><meta property="dcterms:modified">'+stamp+'</meta></metadata><manifest>'+manifest.join('')+'</manifest><spine toc="ncx">'+spine.join('')+'</spine></package>'});
    return zipStore(files);
  }

  async function verifyPackage(blob, format) {
    if(format!=='docx'&&format!=='epub')return {ok:false,reason:'unsupported-format',format};
    if (!(blob instanceof Blob) || blob.size < 22) return {ok:false,reason:'not-a-zip-blob'};
    const bytes = new Uint8Array(await blob.arrayBuffer()), view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const u16=(offset)=>view.getUint16(offset,true),u32=(offset)=>view.getUint32(offset,true);
    const decoder=new TextDecoder('utf-8',{fatal:true});
    let eocd=-1;
    for(let i=Math.max(0,bytes.length-65557);i<=bytes.length-22;i++)if(u32(i)===0x06054b50)eocd=i;
    if(eocd<0)return {ok:false,reason:'zip-end-record-missing'};
    const commentLength=u16(eocd+20),entryCount=u16(eocd+10),diskEntries=u16(eocd+8),centralSize=u32(eocd+12),centralOffset=u32(eocd+16);
    if(eocd+22+commentLength!==bytes.length||u16(eocd+4)!==0||u16(eocd+6)!==0||entryCount!==diskEntries||entryCount===0||centralOffset+centralSize!==eocd)return {ok:false,reason:'zip-directory-invalid'};
    let cursor=centralOffset,entries=[],seen=new Set();
    try{
      for(let index=0;index<entryCount;index++){
        if(cursor+46>eocd||u32(cursor)!==0x02014b50)return {ok:false,reason:'central-directory-entry-invalid'};
        const flags=u16(cursor+8),method=u16(cursor+10),crc=u32(cursor+16),compressed=u32(cursor+20),uncompressed=u32(cursor+24),nameLength=u16(cursor+28),extraLength=u16(cursor+30),entryComment=u16(cursor+32),localOffset=u32(cursor+42);
        if((flags&1)!==0||method!==0||compressed!==uncompressed||cursor+46+nameLength+extraLength+entryComment>eocd)return {ok:false,reason:'unsupported-or-corrupt-zip-entry'};
        const name=decoder.decode(bytes.subarray(cursor+46,cursor+46+nameLength));
        if(!name||name.startsWith('/')||name.split('/').includes('..')||seen.has(name))return {ok:false,reason:'unsafe-or-duplicate-entry-name'};
        seen.add(name);
        if(localOffset+30>centralOffset||u32(localOffset)!==0x04034b50)return {ok:false,reason:'local-file-header-missing'};
        const localFlags=u16(localOffset+6),localMethod=u16(localOffset+8),localCrc=u32(localOffset+14),localCompressed=u32(localOffset+18),localUncompressed=u32(localOffset+22),localNameLength=u16(localOffset+26),localExtraLength=u16(localOffset+28);
        const localName=decoder.decode(bytes.subarray(localOffset+30,localOffset+30+localNameLength));
        const dataStart=localOffset+30+localNameLength+localExtraLength,dataEnd=dataStart+uncompressed;
        if(localName!==name||localFlags!==flags||localMethod!==method||localCrc!==crc||localCompressed!==compressed||localUncompressed!==uncompressed||dataEnd>centralOffset)return {ok:false,reason:'local-central-entry-mismatch',entry:name};
        const data=bytes.subarray(dataStart,dataEnd);
        if(crc32(data)!==crc)return {ok:false,reason:'entry-crc-mismatch',entry:name};
        entries.push({name,data});
        cursor+=46+nameLength+extraLength+entryComment;
      }
    }catch(error){return {ok:false,reason:'zip-directory-decode-failed',message:String(error?.message||error)};}
    if(cursor!==eocd)return {ok:false,reason:'central-directory-size-mismatch'};
    const names=entries.map(entry=>entry.name),required=format==='docx'?['[Content_Types].xml','_rels/.rels','word/document.xml','word/styles.xml','docProps/core.xml']:['mimetype','META-INF/container.xml','OEBPS/package.opf','OEBPS/nav.xhtml','OEBPS/styles/book.css'];
    const missing=required.filter(name=>!seen.has(name));
    if(missing.length)return {ok:false,reason:'required-package-parts-missing',missing,entryCount};
    const textOf=name=>{const item=entries.find(entry=>entry.name===name);return item?decoder.decode(item.data):'';};
    const checks=[];
    if(format==='docx'){
      const types=textOf('[Content_Types].xml'),document=textOf('word/document.xml'),styles=textOf('word/styles.xml'),rels=textOf('_rels/.rels');
      checks.push(['content-types',types.includes('wordprocessingml.document.main+xml')],['document-body',document.includes('<w:body>')&&document.includes('<w:document')],['styles-part',styles.includes('<w:styles')],['default-font-georgia',styles.includes('w:ascii=\"Georgia\"')&&styles.includes('w:hAnsi=\"Georgia\"')],['default-font-size-12-5pt',styles.includes('w:sz w:val=\"25\"')],['default-line-spacing-16-5pt',styles.includes('w:line=\"330\" w:lineRule=\"exact\"')],['office-document-relationship',rels.includes('word/document.xml')]);
    }else if(format==='epub'){
      const mimetype=entries[0],container=textOf('META-INF/container.xml'),opf=textOf('OEBPS/package.opf'),nav=textOf('OEBPS/nav.xhtml');
      const bookCss=textOf('OEBPS/styles/book.css');\n      checks.push(['mimetype-first',mimetype.name==='mimetype'&&decoder.decode(mimetype.data)==='application/epub+zip'],['container-rootfile',container.includes('OEBPS/package.opf')],['epub3-package',opf.includes('version="3.0"')&&opf.includes('<manifest>')&&opf.includes('<spine')],['ncx-navigation',opf.includes('<spine toc="ncx">')&&seen.has('OEBPS/toc.ncx')],['dcterms-namespace',opf.includes('xmlns:dcterms="http://purl.org/dc/terms/"')&&opf.includes('property="dcterms:modified"')],['navigation-document',nav.includes('epub:type="toc"')],['default-font-georgia',bookCss.includes('font-family:Georgia,serif')],['default-font-size-12-5pt',bookCss.includes('font-size:12.5pt')],['default-line-spacing-16-5pt',bookCss.includes('line-height:1.32')]);
      const hrefs=[...opf.matchAll(/<item\b[^>]*\bhref="([^"]+)"/g)].map(match=>match[1]);
      const missingResources=hrefs.filter(href=>!seen.has('OEBPS/'+href));
      checks.push(['manifest-resources-present',missingResources.length===0]);
      if(missingResources.length)return {ok:false,reason:'epub-manifest-resource-missing',missing:missingResources,entryCount};
    }else return {ok:false,reason:'unsupported-format',format};
    const failed=checks.filter(([,ok])=>!ok).map(([name])=>name);
    if(failed.length)return {ok:false,reason:'package-structure-check-failed',failed,entryCount};
    return {ok:true,format,entryCount,entries:names,checks:checks.map(([name])=>name)};
  }

  async function verifiedExport(project,format,filename) {
    if(format!=='docx'&&format!=='epub')throw new Error('Unsupported document export format.');
    const blob=format==='docx'?docx(project):epub(project);
    const verification=await verifyPackage(blob,format);
    if(!verification.ok)throw new Error('Export package verification failed: '+verification.reason+(verification.entry?' ('+verification.entry+')':''));
    if(filename)download(blob,filename);
    return {blob,verification};
  }

  root.WritheonExport = {
    docx(project,filename){const blob=docx(project);if(filename)download(blob,filename);return blob;},
    epub(project,filename){const blob=epub(project);if(filename)download(blob,filename);return blob;},
    docxVerified(project,filename){return verifiedExport(project,'docx',filename);},
    epubVerified(project,filename){return verifiedExport(project,'epub',filename);},
    _zipStore:zipStore,
    verifyPackage,
    _partsFor:partsFor
  };
})(typeof globalThis!=='undefined'?globalThis:window);
