import test from 'node:test';
import assert from 'node:assert/strict';
import {admit} from './policy.mjs';
import {createRegistry} from './registry.mjs';
for (const plan of ['free','plus','pro']) {
  test(plan+' local works',()=>assert.equal(admit({plan,resource:'local',funding:'none'}).allowed,true));
  test(plan+' external defaults deny',()=>assert.equal(admit({plan,resource:'provider'}).allowed,false));
  test(plan+' approved user quota',()=>assert.equal(admit({plan,resource:'provider',funding:'free_quota',authorized:true,consent:true,quotaReserved:true}).allowed,true));
  test(plan+' paid API needs spend approval',()=>assert.equal(admit({plan,resource:'provider',funding:'user_api',authorized:true,consent:true,quotaReserved:true}).allowed,false));
  test(plan+' exhausted quota denies',()=>assert.equal(admit({plan,resource:'provider',funding:'free_quota',authorized:true,consent:true,quotaReserved:false}).allowed,false));
  test(plan+' hosted requires budget',()=>assert.equal(admit({plan,resource:'hosted-ai',funding:'owniq',hostedGrant:true}).allowed,false));
  test(plan+' hosted funded admission',()=>assert.equal(admit({plan,resource:'hosted-ai',funding:'owniq',hostedGrant:true,budgetReserved:true}).allowed,plan!=='free'));
}
test('unknown plans deny',()=>assert.equal(admit({plan:'unknown',resource:'local',funding:'none'}).allowed,false));
test('malformed consent denies',()=>assert.equal(admit({plan:'free',resource:'provider',funding:'free_quota',authorized:true,consent:'true',quotaReserved:true}).allowed,false));
test('registry is empty by default',()=>assert.deepEqual(createRegistry().list(),[]));
test('duplicate adapters rejected',()=>{const r=createRegistry();const a={id:'local-test',kind:'local',execute:()=>null};r.register(a);assert.throws(()=>r.register(a));});
