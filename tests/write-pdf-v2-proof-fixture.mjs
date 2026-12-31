import { writeFile } from 'node:fs/promises';
import { createPrintEngine,sampleProject } from './print-pdf-v2-support.mjs';
const {engine}=await createPrintEngine();
const result=await engine.create(sampleProject('Café, naïve résumé — “quoted text”; Greek Ω and Cyrillic Ж.\nA second line verifies measured wrapping and embedded glyph mapping.'));
await writeFile('/tmp/writheon-embedded-font-proof.pdf',result.bytes);
console.log('Generated embedded-font PDF proof:',result.report.pageCount,'pages; Noto Serif embedded:',result.report.fontEmbedded);
