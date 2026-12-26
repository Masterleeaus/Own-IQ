import test from 'node:test';
import assert from 'node:assert/strict';
import {runtimeOptions,registerUtilities,executeUtility} from './runtime-adapter.mjs';
test('maps balanced to neutral and restricts to level zero',()=>assert.deepEqual(runtimeOptions({tone:'balanced'}),{maxLevel:0,tone:'neutral',disabled:[]}));
test('registers and executes local utilities through injected contract',async()=>{const caps=[];const runtime={register:c=>caps.push(c),async execute(task,input,options){const cap=caps.find(c=>c.task===task);assert.equal(options.maxLevel,0);const output=cap.run(input);assert.equal(cap.validate(output,input),true);assert.equal(cap.validate('incorrect',input),false);return {status:'validated',output};}};registerUtilities(runtime);assert.equal(caps.length,3);assert.equal((await executeUtility(runtime,'checklist','one','',{tone:'concise'})).output,'☐ one');await assert.rejects(()=>executeUtility(runtime,'unknown','','',{tone:'balanced'}));});
