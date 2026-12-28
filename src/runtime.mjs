import {profile} from './profile.mjs';
// OwnIQ local-only runtime. Trusted, registered capabilities only.
// No provider network access, host permission grants, or action execution authority.
export class Runtime {
  #capabilities = new Map();
  register(cap) {
    if (!cap || typeof cap.id !== 'string' || !cap.id.trim() || typeof cap.task !== 'string' || !cap.task.trim() || !Number.isInteger(cap.level) || cap.level < 0 || cap.level > 2 || typeof cap.run !== 'function' || typeof cap.validate !== 'function') throw new TypeError('Invalid local capability');
    if (this.#capabilities.has(cap.id)) throw new Error('Duplicate capability');
    this.#capabilities.set(cap.id,Object.freeze({...cap}));
  }
  async execute(task,input,options={}) {
    const {maxLevel,disabled}=profile(options);
    const excluded=new Set(disabled);
    if (typeof task !== 'string' || !Number.isInteger(maxLevel) || maxLevel<0 || maxLevel>2) throw new TypeError('Invalid policy');
    const snapshot=structuredClone(input);
    const trace=[];
    const candidates=[...this.#capabilities.values()].filter(c=>c.task===task && c.level<=maxLevel && !excluded.has(c.id)).sort((a,b)=>a.level-b.level || (a.id<b.id?-1:a.id>b.id?1:0));
    for (const cap of candidates) {
      try {
        const output=await cap.run(structuredClone(snapshot));
        if (await cap.validate(structuredClone(output),structuredClone(snapshot))===true) {
          trace.push({id:cap.id,status:'accepted'});
          return {status:'validated',output,capability:cap.id,trace,externalCalls:0};
        }
        trace.push({id:cap.id,status:'rejected'});
      } catch {
        trace.push({id:cap.id,status:'error'});
      }
    }
    return {status:'unresolved',trace,externalCalls:0};
  }
}
