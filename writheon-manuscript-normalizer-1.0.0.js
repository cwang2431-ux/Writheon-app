/* Writheon semantic manuscript normalizer 1.0.0.
 * Converts the editor's sanitized HTML allowlist into a deterministic, DOM-free AST.
 * It does not render or certify a print document.
 */
(function(root){
 'use strict';
 const ALLOWED=new Set(['ARTICLE','DIV','P','BR','STRONG','B','EM','I','U','UL','OL','LI','H1','H2','H3','H4','BLOCKQUOTE','SPAN']);
 const VOID=new Set(['BR']);
 const DROP_CONTENT=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH']);
 const DATA=new Set(['data-chapter','data-chapter-title','data-section','data-book-title','data-book-author']);
 const decode=s=>String(s||'').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(m,k)=>{
  const key=k.toLowerCase();
  if(key==='amp')return '&';if(key==='lt')return '<';if(key==='gt')return '>';if(key==='quot')return '"';if(key==='apos')return "'";
  if(key==='nbsp')return '\u00a0';
  const n=key.startsWith('#x')?parseInt(key.slice(2),16):parseInt(key.slice(1),10);
  return Number.isFinite(n)&&n>0&&n<=0x10ffff?String.fromCodePoint(n):'\ufffd';
 });
 function attrsOf(raw){
  const attrs={};const re=/([a-zA-Z_:][\w:.-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/g;let m;
  while((m=re.exec(raw))){const k=m[1].toLowerCase(),v=decode(m[2]??m[3]??m[4]??'');if(DATA.has(k))attrs[k]=v;
   if(k==='style'){const safe={};v.split(';').forEach(rule=>{const i=rule.indexOf(':');if(i<0)return;const p=rule.slice(0,i).trim().toLowerCase(),x=rule.slice(i+1).trim().toLowerCase();
    if(p==='text-align'&&['left','right','center','justify'].includes(x))safe[p]=x;
    if(p==='font-weight'&&['normal','bold','600','700','800','900'].includes(x))safe[p]=x;
    if(p==='font-style'&&['normal','italic'].includes(x))safe[p]=x;
    if(p==='text-decoration'&&['none','underline'].includes(x))safe[p]=x;
   });if(Object.keys(safe).length)attrs.style=safe;
  }
  }
  return attrs;
 }
 function normalize(html){
  const doc={type:'document',children:[]},stack=[doc];let blocked=0;
  const tokens=String(html||'').match(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+|</g)||[];
  for(const token of tokens){
   if(token.startsWith('<!--'))continue;
   const tagMatch=token.match(/^<\s*(\/?)\s*([a-zA-Z0-9]+)([\s\S]*?)>$/);
   if(!tagMatch){if(!blocked)stack[stack.length-1].children.push({type:'text',value:decode(token)});continue;}
   const closing=!!tagMatch[1],tag=tagMatch[2].toUpperCase();
   if(DROP_CONTENT.has(tag)){if(closing)blocked=Math.max(0,blocked-1);else blocked++;continue;}
   if(blocked)continue;
   if(closing){
    for(let i=stack.length-1;i>0;i--){if(stack[i].tag===tag){stack.length=i;break;}}
    continue;
   }
   if(!ALLOWED.has(tag))continue;
   const node={type:'element',tag,attrs:attrsOf(tagMatch[3]),children:[]};
   stack[stack.length-1].children.push(node);
   if(!VOID.has(tag)&&!token.endsWith('/>'))stack.push(node);
  }
  return doc;
 }
 function blocks(document){
  const out=[];
  function walk(node,context={}){
   if(node.type==='text'){if(node.value.trim())out.push({type:'paragraph',runs:[{text:node.value,marks:{}}]});return;}
   const tag=node.tag,style=node.attrs?.style||{},next={...context};
   if(tag==='ARTICLE'){out.push({type:'section-start',attrs:node.attrs||{},runs:[]});node.children.forEach(child=>walk(child,next));return;}
   if(tag==='STRONG'||tag==='B')next.bold=true;
   if(tag==='EM'||tag==='I')next.italic=true;
   if(tag==='U'||style['text-decoration']==='underline')next.underline=true;
   if(style['font-weight']==='bold'||Number(style['font-weight'])>=600)next.bold=true;
   if(style['font-style']==='italic')next.italic=true;
   if(['H1','H2','H3','H4'].includes(tag)){out.push({type:'heading',level:Number(tag[1]),attrs:node.attrs||{},runs:collect(node,next)});return;}
   if(tag==='P'){out.push({type:'paragraph',attrs:node.attrs||{},runs:collect(node,next),align:style['text-align']||null});return;}
   if(tag==='BLOCKQUOTE'){out.push({type:'blockquote',attrs:node.attrs||{},runs:collect(node,next)});return;}
   if(tag==='LI'){out.push({type:'list-item',attrs:node.attrs||{},runs:collect(node,next)});return;}
   if(tag==='BR'){out.push({type:'break',runs:[]});return;}
   node.children.forEach(child=>walk(child,next));
  }
  function collect(node,marks){
   const runs=[];
   function add(n,m){
    if(n.type==='text'){if(n.value)runs.push({text:n.value,marks:{bold:!!m.bold,italic:!!m.italic,underline:!!m.underline}});return;}
    const t=n.tag,s=n.attrs?.style||{},next={...m};
    if(t==='STRONG'||t==='B'||s['font-weight']==='bold'||Number(s['font-weight'])>=600)next.bold=true;
    if(t==='EM'||t==='I'||s['font-style']==='italic')next.italic=true;
    if(t==='U'||s['text-decoration']==='underline')next.underline=true;
    if(t==='BR'){runs.push({text:'\n',marks:{}});return;}
    n.children.forEach(c=>add(c,next));
   }
   node.children.forEach(c=>add(c,marks));
   return runs;
  }
  document.children.forEach(n=>walk(n));
  return out;
 }
 root.WritheonManuscriptNormalizer={normalize,blocks,version:'1.0.0'};
})(typeof globalThis!=='undefined'?globalThis:window);
