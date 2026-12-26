import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Memory} from '../src/memory.mjs';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('notes survive new instance',()=>{const s=storage();new Memory(s).put({id:'a',text:'Hello'});assert.equal(new Memory(s).list()[0].text,'Hello')});
test('search and delete',()=>{const m=new Memory(storage());m.put({id:'a',text:'Hello'});assert.equal(m.search('HELLO').length,1);m.remove('a');assert.deepEqual(m.list(),[])});
test('export import requires confirmation',()=>{const a=new Memory(storage()),b=new Memory(storage());a.put({id:'a',text:'Hello'});assert.throws(()=>b.import(a.export()));b.import(a.export(),{confirmed:true});assert.deepEqual(a.list(),b.list())});
test('invalid import preserves data',()=>{const m=new Memory(storage());m.put({id:'a',text:'Hello'});assert.throws(()=>m.import('{"version":1,"notes":[{}]}',{confirmed:true}));assert.equal(m.list().length,1)});
test('clear requires confirmation',()=>{const m=new Memory(storage());m.put({id:'a',text:'Hello'});assert.throws(()=>m.clear());m.clear({confirmed:true});assert.deepEqual(m.list(),[])});
test('upsert and duplicate import',()=>{const m=new Memory(storage());m.put({id:'a',text:'Hello'});m.put({id:'a',text:'Updated'});assert.equal(m.list().length,1);assert.throws(()=>m.import(JSON.stringify({version:1,notes:[...m.list(),...m.list()]}),{confirmed:true}))});
