import test from 'node:test';
import assert from 'node:assert/strict';
import {createLedger} from './ledger.mjs';
import {createRegistry} from './registry.mjs';
import {createDispatcher} from './dispatcher.mjs';
const grant={plan:'free',resource:'provider',funding:'free_quota',authorized:true,consent:true,maxUnits:6};
function setup(g=grant,execute=async()=>({value:'ok',units:4})){
 const registry=createRegistry(),ledger=createLedger(10);
 let calls=0;
 registry.register({id:'test',kind:'provider',execute:async(...args)=>{calls++;return execute(...args)}});
 const dispatch=createDispatcher({registry,ledger,authorize:async()=>g});
 return {dispatch,ledger,calls:()=>calls};
}
test('ledger rejects overlapping overspend',()=>{const l=createLedger(10);const r=l.reserve(7);assert.equal(l.reserve(4),null);r.settle(2);assert.equal(l.snapshot().remaining,8);assert.throws(()=>r.settle(1));});
test('denial makes no call',async()=>{const s=setup({...grant,consent:false});assert.equal((await s.dispatch({id:'test'})).ok,false);assert.equal(s.calls(),0);});
test('successful call settles actual usage',async()=>{const s=setup();assert.equal((await s.dispatch({id:'test'})).ok,true);assert.equal(s.ledger.snapshot().used,4);});
test('parallel requests cannot exceed allowance',async()=>{const s=setup();const outcomes=await Promise.all([s.dispatch({id:'test'}),s.dispatch({id:'test'})]);assert.equal(outcomes.filter(x=>x.ok).length,1);assert.equal(s.calls(),1);});
test('uncertain failure forfeits reservation',async()=>{const s=setup(grant,async()=>{throw Error('failed')});assert.equal((await s.dispatch({id:'test'})).ok,false);assert.equal(s.ledger.snapshot().used,6);});
test('invalid usage fails closed',async()=>{const s=setup(grant,async()=>({units:7}));assert.equal((await s.dispatch({id:'test'})).ok,false);assert.equal(s.ledger.snapshot().used,6);});
test('client grant is ignored',async()=>{const s=setup(null);assert.equal((await s.dispatch({id:'test',grant})).ok,false);assert.equal(s.calls(),0);});
test('local works without reservation',async()=>{const r=createRegistry(),l=createLedger(0);r.register({id:'local',kind:'local',execute:()=>42});const d=createDispatcher({registry:r,ledger:l,authorize:()=>({plan:'free',resource:'local',funding:'none'})});assert.deepEqual(await d({id:'local'}),{ok:true,value:42});});
