import {Runtime} from './runtime.mjs';
import {Memory} from './memory.mjs';
import {ProfileHistory,proposeOptimisation} from './profile.mjs';
const KEY='owniq.profile.v1';
// Single-writer local host; trusted capabilities only. No automatic memory sharing.
export class IntelligenceService {
 #storage; #runtime=new Runtime(); #memory;
 constructor(storage){this.#memory=new Memory(storage);this.#storage=storage;this.#history();}
 #history(){const raw=this.#storage.getItem(KEY);return raw===null?new ProfileHistory():ProfileHistory.restore(raw);}
 get settings(){const h=this.#history();return {revision:h.revision,profile:h.current};}
 register(cap){this.#runtime.register(cap);}
 async execute(task,input){const h=this.#history();const result=await this.#runtime.execute(task,input,h.current);return {...result,profileRevision:h.revision};}
 updateProfile(next,revision,confirmed=false){const h=this.#history();h.apply(next,revision,confirmed);this.#storage.setItem(KEY,h.export());return this.settings;}
 rollbackProfile(target,revision,confirmed=false){const h=this.#history();h.rollback(target,revision,confirmed);this.#storage.setItem(KEY,h.export());return this.settings;}
 propose(candidate,evidence){const h=this.#history();return {...proposeOptimisation(h.current,candidate,evidence),revision:h.revision};}
 get memory(){return this.#memory;}
 exportProfile(){return this.#history().export();}
 clearProfile(confirmed=false){if(confirmed!==true)throw new Error('Confirmation required');this.#storage.removeItem(KEY);}
}
