import test from 'node:test';
import assert from 'node:assert/strict';
import {runTool,tools} from './local-tools.mjs';
import {load,save,clear,normalize,defaults,parseBackup,encodeBackup} from './storage.mjs';
test('word and line counts',()=>{assert.equal(runTool('words','one two\nthree'),'Words: 3\nCharacters: 13\nLines: 2');assert.equal(runTool('words',''),'Words: 0\nCharacters: 0\nLines: 0');});
test('checklist preserves text',()=>assert.equal(runTool('checklist',' a\n\n b '),'☐ a\n☐ b'));
test('goals and note remain separate',()=>assert.match(runTool('focus','note','goal'),/goal[\s\S]*note/));
test('invalid inputs rejected',()=>{assert.throws(()=>runTool('unknown'));assert.throws(()=>runTool('words',null));assert.throws(()=>runTool('words','x'.repeat(20001)));});
test('unique catalogue IDs',()=>assert.equal(new Set(tools.map(t=>t.id)).size,tools.length));
test('storage round trip and deletion',()=>{const data=new Map();const s={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};assert.deepEqual(load(s),defaults());assert.equal(save(s,{name:'Ada',tone:'bad'}).tone,'balanced');assert.equal(load(s).name,'Ada');clear(s);assert.deepEqual(load(s),defaults());});
test('invalid storage and limits',()=>{assert.deepEqual(load({getItem:()=>'{'}),defaults());assert.equal(normalize({name:'x'.repeat(200)}).name.length,100);});

test('versioned backup round trip',()=>{const data={...defaults(),name:'Ada',note:'Private note'};assert.deepEqual(parseBackup(encodeBackup(data)),data);});
test('legacy backup compatibility',()=>assert.deepEqual(parseBackup(JSON.stringify(defaults())),defaults()));
test('invalid backups rejected',()=>{for(const raw of ['{}','null','[]','{','{"schema":"unknown","data":{}}'])assert.throws(()=>parseBackup(raw));assert.throws(()=>parseBackup(JSON.stringify({...defaults(),tone:'invalid'})));assert.throws(()=>parseBackup('x'.repeat(200001)));});
