import test from 'node:test';
import assert from 'node:assert/strict';
import {createConnections} from './connections.mjs';
import {createDurableLedger} from './durable-ledger.mjs';
const descriptor={providerId:'p',accountId:'a',funding:'free_quota',expiresAt:100,consent:true};
test('connect requires explicit consent',()=>assert.throws(()=>createConnections({now:()=>0}).connect({...descriptor,consent:false})));
test('revocation invalidates old grant',()=>{const c=createConnections({now:()=>0}),g=c.connect(descriptor);assert.equal(c.permits(g),true);c.revoke('p','a');assert.equal(c.permits(g),false);assert.equal(c.status('p','a'),'revoked');});
test('reconnect invalidates earlier revision',()=>{const c=createConnections({now:()=>0}),a=c.connect(descriptor),b=c.connect(descriptor);assert.equal(c.permits(a),false);assert.equal(c.permits(b),true);});
test('expiry and account isolation',()=>{let n=0;const c=createConnections({now:()=>n}),g=c.connect(descriptor);assert.equal(c.permits({...g,accountId:'b'}),false);n=100;assert.equal(c.status('p','a'),'expired');assert.equal(c.permits(g),false);});
function memoryStore(){const data=new Map();return {async transact(k,fn){const {state,result}=fn(data.get(k));data.set(k,state);return result;}};}
test('shared transactional state survives ledger recreation',async()=>{const store=memoryStore(),opts={store,scope:'a',limit:10};const a=createDurableLedger(opts);assert.equal(await a.reserve('r',7),true);const b=createDurableLedger(opts);assert.equal(await b.reserve('s',4),false);assert.equal(await b.settle('r',3),true);assert.equal((await a.snapshot()).remaining,7);});
test('duplicate request and settlement rejected',async()=>{const l=createDurableLedger({store:memoryStore(),scope:'a',limit:10});assert.equal(await l.reserve('r',3),true);assert.equal(await l.reserve('r',3),false);assert.equal(await l.settle('r',4),false);assert.equal(await l.settle('r',2),true);assert.equal(await l.settle('r',2),false);assert.equal(await l.reserve('r',1),false);});
test('parallel reservations respect scope ceiling',async()=>{const l=createDurableLedger({store:memoryStore(),scope:'a',limit:10});assert.deepEqual(await Promise.all([l.reserve('x',6),l.reserve('y',6)]),[true,false]);});
test('separate scopes independent',async()=>{const store=memoryStore(),a=createDurableLedger({store,scope:'a',limit:1}),b=createDurableLedger({store,scope:'b',limit:1});assert.equal(await a.reserve('x',1),true);assert.equal(await b.reserve('x',1),true);});
