import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const fontRoot=new URL('../assets/fonts/',import.meta.url);
const vendorRoot=new URL('../vendor/',import.meta.url);
const sourceRoot=new URL('../',import.meta.url);

export async function createPrintEngine(){
  const context=vm.createContext({TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,Blob,Promise,Date,console});
  for(const file of ['pdf-lib-1.17.1.min.js','pdf-lib-fontkit-1.1.1.umd.min.js']){
    const source=await readFile(new URL(file,vendorRoot),'utf8');
    vm.runInContext(source,context,{filename:file,timeout:30000});
  }
  const legacy=await readFile(new URL('writheon-print-pdf-1.0.0.js',sourceRoot),'utf8');
  vm.runInContext(legacy,context,{filename:'writheon-print-pdf-1.0.0.js'});
  const v2=await readFile(new URL('writheon-print-pdf-2.0.0.js',sourceRoot),'utf8');
  vm.runInContext(v2,context,{filename:'writheon-print-pdf-2.0.0.js'});
  const fontBytes={};
  const names={regular:'NotoSerif-Regular.ttf',bold:'NotoSerif-Bold.ttf',italic:'NotoSerif-Italic.ttf',boldItalic:'NotoSerif-BoldItalic.ttf'};
  for(const [key,file] of Object.entries(names))fontBytes[key]=new Uint8Array(await readFile(new URL(file,fontRoot)));
  context.WritheonPrintFontBytes=fontBytes;
  return {context,engine:context.WritheonPrintPdf};
}

export function sampleProject(body='Café, naïve résumé — “quoted text”; Greek Ω and Cyrillic Ж.'){
  return {title:'Unicode Print Proof',author:'Karl Wong',design:{trim:'6 × 9 in'},sections:{},chapters:[{title:'A Measured Chapter',body}]};
}
