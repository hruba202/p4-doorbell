import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=readFileSync(new URL('../custom_components/p4_doorbell/panel.js',import.meta.url),'utf8');
const url='/voip-stack/voip-stack-card.js?v=2026.10.1-exact';
function fixture(resources=[{url,type:'module'}]) {
  const registry=new Map();
  const ctx=vm.createContext({HTMLElement:class {},URL,window:{location:{href:'http://ha.local/p4-doorbell',origin:'http://ha.local'}},customElements:{get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)}});
  vm.runInContext(source,ctx);
  const panel=new (registry.get('p4-doorbell-panel'))();
  let requests=0,imports=[];
  panel._hass={callWS:async command=>{assert.equal(command.type,'lovelace/resources');requests++;return resources;}};
  panel.importVoipCard=async value=>{imports.push(value);registry.set('voip-stack-card',class {});};
  return {panel,registry,imports,get requests(){return requests;}};
}
test('public command, exact URL and concurrent loading',async()=>{
 const f=fixture();await Promise.all([f.panel.ensureVoipCard(),f.panel.ensureVoipCard()]);assert.equal(f.requests,1);assert.deepEqual(f.imports,[url]);
});
test('already loaded card avoids another engine',async()=>{
 const f=fixture();f.registry.set('voip-stack-card',class {});await f.panel.ensureVoipCard();assert.equal(f.requests,0);assert.equal(f.imports.length,0);
});
test('missing or unsuitable resource never imports',async()=>{
 for(const rows of [[],[{url,type:'css'}],[{url:'https://other.test'+url,type:'module'}],[null,{}, {url:12,type:'module'}]]) {
 const f=fixture(rows);await assert.rejects(f.panel.ensureVoipCard());assert.equal(f.imports.length,0);}
});
test('ambiguous versions rejected, identical duplicates allowed',async()=>{
 const bad=fixture([{url,type:'module'},{url:url+'2',type:'module'}]);await assert.rejects(bad.panel.ensureVoipCard());assert.equal(bad.imports.length,0);
 const good=fixture([{url,type:'module'},{url,type:'module'}]);await good.panel.ensureVoipCard();assert.deepEqual(good.imports,[url]);
});
test('WebSocket failure can retry',async()=>{
 const f=fixture();const working=f.panel._hass.callWS;f.panel._hass.callWS=async()=>{throw Error('unauthorized');};
 await assert.rejects(f.panel.ensureVoipCard());f.panel._hass.callWS=working;await f.panel.ensureVoipCard();assert.deepEqual(f.imports,[url]);
});
test('bad response, failed import and missing registration fail',async()=>{
 const bad=fixture({});await assert.rejects(bad.panel.ensureVoipCard());
 const failed=fixture();failed.panel.importVoipCard=async()=>{throw Error('network');};await assert.rejects(failed.panel.ensureVoipCard());
 const missing=fixture();missing.panel.importVoipCard=async()=>{};await assert.rejects(missing.panel.ensureVoipCard());
});
test('absolute URL retained exactly',async()=>{
 const absolute='http://ha.local'+url;const f=fixture([{url:absolute,type:'module'}]);await f.panel.ensureVoipCard();assert.deepEqual(f.imports,[absolute]);
});
test('no backend resource discovery',()=>{
 const backend=readFileSync(new URL('../custom_components/p4_doorbell/__init__.py',import.meta.url),'utf8');
 assert.ok(!backend.includes('hass.data.get("lovelace")'));assert.ok(!backend.includes('resources.async_'));assert.ok(!source.includes('this.data.module_url'));
});
