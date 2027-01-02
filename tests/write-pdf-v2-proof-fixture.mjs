import { writeFile } from 'node:fs/promises';
import { createPrintEngine,sampleProject } from './print-pdf-v2-support.mjs';
const {engine}=await createPrintEngine();
const body=Array.from({length:140},(_,i)=>'Paragraph '+i+': Café, naïve résumé — “quoted text”; Greek Ω and Cyrillic Ж verify embedded glyph mapping and measured wrapping.').join('\n\n');
const result=await engine.create(sampleProject(body));
await writeFile('/tmp/writheon-embedded-font-proof.pdf',result.bytes);
console.log('Generated embedded-font PDF proof:',result.report.pageCount,'pages; Noto Serif embedded:',result.report.fontEmbedded);
