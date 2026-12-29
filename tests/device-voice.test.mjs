import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');

function fakeSelect(){
 const listeners={};
 const element={
  options:[],
  disabled:false,
  _value:'',
  addEventListener(type,handler){listeners[type]=handler;},
  append(option){this.options.push(option);},
  fire(type){listeners[type]?.({target:this});},
  set innerHTML(value){
   this._value='';
   this.options=[];
   if(String(value).includes('System default voice'))this.options.push({value:'',textContent:'System default voice'});
  },
  get innerHTML(){return '';},
  set value(value){
   const wanted=String(value??'');
   this._value=this.options.some(option=>option.value===wanted)?wanted:'';
  },
  get value(){return this.options.some(option=>option.value===this._value)?this._value:'';}
 };
 return element;
}
function loadVoiceInitializer(savedVoice='',initialVoices=[]){
 const select=fakeSelect(),status={textContent:''};
 let voices=initialVoices.slice(),refresh;
 const speechSynthesis={
  getVoices:()=>voices,
  addEventListener(type,handler){if(type==='voiceschanged')refresh=handler;}
 };
 const sandbox={
  db:{settings:{deviceVoice:savedVoice}},
  window:{speechSynthesis},
  document:{
   getElementById(id){return id==='globalDeviceVoice'?select:id==='deviceVoiceStatus'?status:null;},
   createElement(){return {value:'',textContent:''};}
  }
 };
 vm.runInNewContext(html.slice(html.indexOf('function initDeviceVoices(){'),html.indexOf('function saveGlobalVoice()'))+'\nglobalThis.runInit=initDeviceVoices;',sandbox);
 sandbox.runInit();
 return {select,status,setVoices(value){voices=value;refresh?.();},speechSynthesis};
}

test('phone TTS voice list is populated from Android/browser voices and restores the saved choice',()=>{
 const h=loadVoiceInitializer('English Voice');
 h.setVoices([{name:'English Voice',lang:'en-US',localService:true},{name:'French Voice',lang:'fr-FR',localService:false}]);
 assert.equal(h.select.value,'English Voice');
 assert.equal(h.select.options.length,3);
 assert.match(h.select.options[1].textContent,/English Voice/);
 assert.match(h.select.options[1].textContent,/on device/);
 assert.match(h.status.textContent,/2 phone\/browser voice\(s\) available/);
});

test('phone TTS keeps a saved voice visible while the operating system temporarily omits it',()=>{
 const h=loadVoiceInitializer('Previously Installed Voice');
 assert.equal(h.select.value,'Previously Installed Voice');
 assert.match(h.select.options[1].textContent,/not currently available/);
 assert.match(h.status.textContent,/retained the preference/);
});

test('selecting System default remains selected even if the browser later refreshes its voice list',()=>{
 const h=loadVoiceInitializer('English Voice',[{name:'English Voice',lang:'en-US'}]);
 h.select.value='';
 h.select.fire('change');
 h.setVoices([{name:'English Voice',lang:'en-US'},{name:'Spanish Voice',lang:'es-ES'}]);
 assert.equal(h.select.value,'');
 assert.equal(h.select.options[0].value,'');
});

test('phone voice selection previews immediately and writes the selected voice into the active preference',()=>{
 const start=html.indexOf('function previewSettingsVoice(){');
 const end=html.indexOf('function saveAllSettings()',start);
 const source=html.slice(start,end);
 const calls=[];
 const select={value:'English Voice'};
 const status={textContent:''};
 const sandbox={
  db:{settings:{}},
  window:{speechSynthesis:{getVoices:()=>[{name:'English Voice'}]}},
  document:{getElementById(id){return id==='globalDeviceVoice'?select:id==='globalVoiceRate'?{value:'1.15'}:id==='deviceVoiceStatus'?status:null;}},
  speakText(value){calls.push(value);return true;}
 };
 vm.runInNewContext(source+'\nglobalThis.runPreview=previewSettingsVoice;',sandbox);
 assert.equal(sandbox.runPreview(),true);
 assert.equal(sandbox.db.settings.deviceVoice,'English Voice');
 assert.equal(sandbox.db.settings.voiceRate,1.15);
 assert.equal(calls.length,1);
 assert.match(status.textContent,/Previewing English Voice/);
 assert.match(html,/<select id="globalDeviceVoice" onchange="previewSettingsVoice\(\)">/);
});

test('an unavailable phone TTS voice is not silently substituted during preview',()=>{
 const start=html.indexOf('function previewSettingsVoice(){');
 const end=html.indexOf('function saveAllSettings()',start);
 const source=html.slice(start,end);
 let spoken=0;
 const select={value:'Missing Voice'};
 const status={textContent:''};
 const sandbox={
  db:{settings:{}},
  window:{speechSynthesis:{getVoices:()=>[{name:'Other Voice'}]}},
  document:{getElementById(id){return id==='globalDeviceVoice'?select:id==='globalVoiceRate'?{value:'1'}:id==='deviceVoiceStatus'?status:null;}},
  speakText(){spoken++;return true;}
 };
 vm.runInNewContext(source+'\nglobalThis.runPreview=previewSettingsVoice;',sandbox);
 assert.equal(sandbox.runPreview(),false);
 assert.equal(spoken,0);
 assert.match(status.textContent,/not currently available/);
});

test('microphone permission remains a separate, user-triggered input permission',()=>{
 assert.match(html,/onclick="requestWritheonMicrophonePermission\(\)"/);
 assert.match(html,/navigator\.mediaDevices\?\.getUserMedia/);
 assert.match(html,/TTS playback does not need microphone permission/);
});
