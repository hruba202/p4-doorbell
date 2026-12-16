import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const registry=new Map();
vm.runInNewContext(readFileSync(new URL('../custom_components/p4_doorbell/panel.js',import.meta.url),'utf8'),
 {HTMLElement:class{},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)}});
function fixture(result){
 const p=new (registry.get('p4-doorbell-panel'))();
 p.data={visit:'visit',phones:[{device_id:'panel',call_id:'call-1',state:'ringing',native_group:true}]};
 p.el={phone:{value:'panel'}};p.mountedPhone='panel';p.updateButtons=()=>{};p.refresh=async()=>{};
 p.error=e=>p.failure=e.message;p.posts=[];p.api=async x=>p.posts.push(JSON.parse(x.body));
 p.phoneCard={_accountSnapshot:{call_id:'call-1',state:'ringing'},_answer:async opts=>{
  assert.equal(opts.callId,'call-1');assert.equal(opts.sendVideo,false);return result}};
 return p;
}
test('native answer receipt gates reply and carries exact generation',async()=>{
 const p=fixture({call_id:'call-1',state:'in_call',generation:7});await p.replyFromCard();
 assert.equal(p.posts.length,1);assert.equal(p.posts[0].generation,7);assert.equal(p.posts[0].answered,true);
});
test('failed, superseded or different call cannot trigger reply/hangup',async()=>{
 for(const result of [undefined,{call_id:'other',state:'in_call',generation:7},
  {call_id:'call-1',state:'ringing',generation:7},{call_id:'call-1',state:'in_call'},
  {call_id:'call-1',state:'in_call',generation:7,superseded:true}]){
  const p=fixture(result);await p.replyFromCard();assert.equal(p.posts.length,0);assert.ok(p.failure);
 }
});
test('stale card and double click do not answer',async()=>{
 const p=fixture(null);p.phoneCard._accountSnapshot.call_id='other';await p.replyFromCard();assert.equal(p.posts.length,0);
 p.sending=true;p.failure='';await p.replyFromCard();assert.equal(p.failure,'');
});
