import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const normalizer=await readFile(new URL('writheon-manuscript-normalizer-1.0.0.js',root),'utf8');
const engine=await readFile(new URL('writheon-print-pdf-1.0.0.js',root),'utf8');
const context=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Blob});
vm.runInContext(normalizer,context);
vm.runInContext(engine,context);
const project={
 title:'Writheon Semantic PDF Verification',
 author:'Writheon Quality Assurance',
 design:{trim:'6 × 9 in',readingDirection:'ltr'},
 chapters:[],sections:{},
 manuscriptHTML:'<article><h1 data-book-title="true">Writheon Semantic PDF Verification</h1><p data-book-author="true">By Writheon Quality Assurance</p></article><article><h2>Semantic Chapter</h2><p>This paragraph checks normal text, <strong>bold emphasis</strong>, <em>italic emphasis</em>, and <u>underlined text</u>.</p><ul><li>First list item</li><li>Second list item</li></ul><blockquote><p>A quotation is retained in the proof.</p></blockquote><p>Final paragraph for independent PDF text extraction.</p></article>'
};
const result=context.WritheonPrintPdf.create(project);
if(result.report.productionReady!==false||result.report.richTextPreserved!==true)throw new Error('Unexpected PDF proof readiness report');
const output=process.env.WRITHEON_PDF_FIXTURE||'/tmp/writheon-semantic-pdf-proof.pdf';
await writeFile(output,result.bytes);
process.stdout.write(JSON.stringify({output,pageCount:result.report.pageCount,bytes:result.bytes.length,productionReady:result.report.productionReady,richTextPreserved:result.report.richTextPreserved})+'\n');
