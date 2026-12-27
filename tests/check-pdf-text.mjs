import { readFile } from 'node:fs/promises';

const path=process.argv[2]||'/tmp/writheon-semantic-pdf-proof.txt';
const extracted=await readFile(path,'utf8');
const normalized=extracted.normalize('NFKC').replace(/\\s+/gu,' ').trim();
const expected=[
 'Writheon Semantic PDF Verification',
 'Semantic Chapter',
 'bold emphasis',
 'italic emphasis',
 'underlined text',
 'First list item',
 'A quotation is retained in the proof.'
];
const missing=expected.filter(phrase=>!normalized.includes(phrase));
if(missing.length){
 process.stderr.write('PDF text extraction is missing expected content: '+missing.join(' | ')+'\\n');
 process.stderr.write('Normalized extracted text: '+normalized+'\\n');
 process.exitCode=1;
}else{
 process.stdout.write('Poppler extracted all '+expected.length+' expected semantic content phrases.\\n');
}
