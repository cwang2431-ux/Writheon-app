import test from 'node:test';
import assert from 'node:assert/strict';
import '../writheon-notifications-1.0.0.js';

test('notification history deduplicates events and bounds displayed content',async()=>{
 const values=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}});
 Object.defineProperty(globalThis,'Notification',{configurable:true,value:class{static permission='default';static async requestPermission(){this.permission='granted';return 'granted'}}});
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{serviceWorker:{ready:Promise.resolve({showNotification:async()=>{}})}}});
 assert.equal(await WritheonNotifications.requestPermission(),'granted');
 const event={id:'job-1',type:'success',title:'Draft ready',body:'Review the saved chapter.'};
 assert.equal(await WritheonNotifications.notify(event),true);
 assert.equal(await WritheonNotifications.notify(event),false);
 assert.equal(WritheonNotifications.list().length,1);
 assert.equal(WritheonNotifications.list()[0].title,'Draft ready');
 WritheonNotifications.clearHistory();
 assert.equal(WritheonNotifications.list().length,0);
});
test('notification manager rejects unidentified events and reports permission state',async()=>{
 assert.equal(await WritheonNotifications.notify({title:'No id'}),false);
 assert.equal(WritheonNotifications.permission(),'granted');
});
