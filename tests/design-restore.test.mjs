import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');

function select(value='',choices=[]){
 return {options:choices.map(choice=>({value:choice,textContent:choice})),value};
}
function loadDesignHarness(activeProject){
 const fields={
  trim:select('6 × 9 in',['6 × 9 in','5 × 8 in','5.5 × 8.5 in','7 × 10 in','8.5 × 11 in']),
  binding:select('Paperback',['Paperback','Hardcover','Kindle ebook','Paperback + ebook','Hardcover + ebook']),
  interior:select('Black & white, cream paper',['Black & white, cream paper','Black & white, white paper','Standard colour','Premium colour']),
  designStyle:select('Clean literary',['Clean literary','Modern nonfiction','Academic / reference','Workbook / instructional','Illustrated / visual','Choose for me based on the book']),
  coverConcept:{value:''},backBlurb:{value:''},designSaveStatus:{textContent:''}
 };
 const document={getElementById:id=>fields[id]||null};
 const start=html.indexOf('function loadDesignBrief(){');
 const end=html.indexOf('function saveDesign(){',start);
 assert.ok(start>=0&&end>start,'design loader is present');
 const sandbox={project:()=>activeProject,document};
 vm.runInNewContext(html.slice(start,end)+'\nglobalThis.runLoad=loadDesignBrief;',sandbox);
 return {run:()=>sandbox.runLoad(),fields};
}

test('Book Design restores saved project settings ahead of publishing-profile defaults',()=>{
 const h=loadDesignHarness({
  design:{trim:'5 × 8 in',binding:'Hardcover',interior:'Standard colour',style:'Academic / reference',cover:'Saved visual concept',blurb:'Saved back-cover copy'},
  publishingProfile:{selectedOutputFormat:'Amazon KDP paperback',printSpecifications:{trim:'6 × 9 in',binding:'Paperback',paper:'Black & white, cream paper'}}
 });
 h.run();
 assert.equal(h.fields.trim.value,'5 × 8 in');
 assert.equal(h.fields.binding.value,'Hardcover');
 assert.equal(h.fields.interior.value,'Standard colour');
 assert.equal(h.fields.designStyle.value,'Academic / reference');
 assert.equal(h.fields.coverConcept.value,'Saved visual concept');
 assert.equal(h.fields.backBlurb.value,'Saved back-cover copy');
 assert.match(h.fields.designSaveStatus.textContent,/saved design brief has been restored/i);
});

test('Book Design initializes from publishing profile when no prior design has been saved',()=>{
 const h=loadDesignHarness({
  type:'Educational mathematics workbook',
  design:{},
  publishingProfile:{selectedOutputFormat:'Amazon KDP paperback',printSpecifications:{trim:'8.5 × 11 in',binding:'Paperback',paper:'Black & white, white paper'}}
 });
 h.run();
 assert.equal(h.fields.trim.value,'8.5 × 11 in');
 assert.equal(h.fields.binding.value,'Paperback');
 assert.equal(h.fields.interior.value,'Black & white, white paper');
 assert.equal(h.fields.designStyle.value,'Workbook / instructional');
 assert.match(h.fields.designSaveStatus.textContent,/defaults loaded from your saved publishing profile/i);
});

test('Book Design recommends a literary interior for fiction and illustrated style for picture books',()=>{
 const fiction=loadDesignHarness({type:'Fiction novel',design:{},publishingProfile:{}});
 fiction.run();
 assert.equal(fiction.fields.designStyle.value,'Clean literary');
 const picture=loadDesignHarness({type:'Children picture book',design:{},publishingProfile:{}});
 picture.run();
 assert.equal(picture.fields.designStyle.value,'Illustrated / visual');
});

test('Book Design page navigation reloads the saved brief each time it opens',()=>{
 assert.match(html,/if\(page==='design'\)\{loadDesignBrief\(\);\}/);
 assert.match(html,/<p id="designSaveStatus" class="muted" role="status" aria-live="polite">/);
});

test('Book Design saves without discarding other saved design metadata',()=>{
 const fields={
  trim:{value:'5 × 8 in'},binding:{value:'Paperback'},interior:{value:'Black & white, cream paper'},
  designStyle:{value:'Clean literary'},coverConcept:{value:'New concept'},backBlurb:{value:'New blurb'},
  designSaveStatus:{textContent:''}
 };
 const activeProject={design:{existingNote:'keep this'}};
 let saveResult=true;
 const sandbox={
  project:()=>activeProject,
  document:{getElementById:id=>fields[id]||null},
  persist:()=>saveResult
 };
 const start=html.indexOf('function saveDesign(){');
 const end=html.indexOf('function checkAccountingEquation()',start);
 assert.ok(start>=0&&end>start,'design saver is present');
 vm.runInNewContext(html.slice(start,end)+'\nglobalThis.runSave=saveDesign;',sandbox);
 assert.equal(sandbox.runSave(),true);
 assert.equal(activeProject.design.existingNote,'keep this');
 assert.equal(activeProject.design.trim,'5 × 8 in');
 assert.equal(activeProject.design.cover,'New concept');
 assert.match(fields.designSaveStatus.textContent,/saved to this project/i);
});

test('Book Design reports a failed local save instead of claiming it succeeded',()=>{
 const fields={
  trim:{value:'6 × 9 in'},binding:{value:'Paperback'},interior:{value:'Black & white, cream paper'},
  designStyle:{value:'Clean literary'},coverConcept:{value:''},backBlurb:{value:''},
  designSaveStatus:{textContent:''}
 };
 const sandbox={project:()=>({design:{}}),document:{getElementById:id=>fields[id]||null},persist:()=>false};
 const start=html.indexOf('function saveDesign(){'),end=html.indexOf('function checkAccountingEquation()',start);
 vm.runInNewContext(html.slice(start,end)+'\nglobalThis.runSave=saveDesign;',sandbox);
 assert.equal(sandbox.runSave(),false);
 assert.match(fields.designSaveStatus.textContent,/could not be saved/i);
});


test('Save Design & Continue cannot advance when the design brief failed to save',()=>{
 assert.match(html,/else if\(page==='page-design'\)\{return saveDesign\(\);\}/);
 assert.match(html,/if\(saveCurrentWorkflowPage\(\)===false\)return/);
});
