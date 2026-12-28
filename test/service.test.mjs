import {test} from 'node:test';
import assert from 'node:assert/strict';
import {IntelligenceService} from '../src/service.mjs';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
const cap=(id,level)=>({id,level,task:'demo',run:()=>id,validate:()=>true});
test('profile persists across service instances',()=>{const s=storage();new IntelligenceService(s).updateProfile({maxLevel:0},0,true);assert.equal(new IntelligenceService(s).settings.profile.maxLevel,0)});
test('runtime uses persisted profile and disabled IDs',async()=>{const a=new IntelligenceService(storage());a.register(cap('a',0));a.register(cap('b',1));a.updateProfile({disabled:['a'],maxLevel:1},0,true);const result=await a.execute('demo',{});assert.equal(result.output,'b');assert.equal(result.profileRevision,1)});
test('stale revision denied',()=>{const a=new IntelligenceService(storage());a.updateProfile({maxLevel:1},0,true);assert.throws(()=>a.updateProfile({},0,true))});
test('rollback persists',()=>{const s=storage(),a=new IntelligenceService(s);a.updateProfile({maxLevel:0},0,true);a.rollbackProfile(0,1,true);assert.equal(new IntelligenceService(s).settings.profile.maxLevel,2)});
test('memory not implicitly injected',async()=>{const a=new IntelligenceService(storage());a.memory.put({id:'private',text:'private note'});a.register({id:'echo',level:0,task:'echo',run:x=>x,validate:()=>true});assert.deepEqual((await a.execute('echo',{text:'public'})).output,{text:'public'})});
test('clear profile requires confirmation',()=>{const a=new IntelligenceService(storage());a.updateProfile({maxLevel:0},0,true);assert.throws(()=>a.clearProfile());a.clearProfile(true);assert.equal(a.settings.revision,0)});
