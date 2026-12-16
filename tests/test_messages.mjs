import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=readFileSync(new URL('../custom_components/p4_doorbell/panel.js',import.meta.url),'utf8');
const registry=new Map();
vm.runInNewContext(source,{HTMLElement:class{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)}});
const panel=()=>new (registry.get('p4-doorbell-panel'))();
const row={source:'p4',file:'20261205T120000_000001Z_'+'a'.repeat(32)+'.wav',time:'2026-12-05T12:00:00Z',recipient:'shared',read:false};
test('only explicit source and shared recipient, no personal inboxes',()=>{
 const p=panel();const rows=[row,...['roza','anni','tata','monika',undefined].map(recipient=>({...row,recipient})),{...row,source:'annahp'}];
 assert.equal(p.selectedDoorMessages(rows,'p4').length,1);
 assert.equal(p.selectedDoorMessages(rows,'').length,0);
});
test('reject unsafe source, filenames and missing metadata',()=>{
 const p=panel();
 for(const s of ['../p4','p4/../','<img>'])assert.equal(p.selectedDoorMessages([row],s).length,0);
 for(const file of ['../file.wav','a.wav','<img src=x>'])assert.equal(p.selectedDoorMessages([{...row,file}],'p4').length,0);
 assert.equal(p.selectedDoorMessages([{...row,read:undefined}],'p4').length,0);
});
test('source code keeps phone mounted across tabs, no family settings writes',()=>{
 const method=source.slice(source.indexOf('  setView('),source.indexOf('  selectedDoorMessages('));
 assert.ok(!method.includes('replaceChildren'));assert.ok(!method.includes('mountPhone'));
 assert.ok(!source.includes('audio.play('));
 assert.ok(!source.includes("inboxRequest('family',{method:'POST'"));
 assert.ok(source.includes('URL.revokeObjectURL'));assert.ok(source.includes('generation!==this.mailGeneration'));
});
