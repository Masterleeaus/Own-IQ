const validLevel=n=>Number.isInteger(n)&&n>=0&&n<=2;
export function profile(input={}) {
  if (!input || typeof input!=='object'||Array.isArray(input)) throw new TypeError('Invalid profile');
  const {maxLevel=2, tone='neutral', disabled=[]}=input;
  if(!validLevel(maxLevel)||!['neutral','concise','detailed'].includes(tone)||!Array.isArray(disabled)||disabled.some(x=>typeof x!=='string'||!x.trim())) throw new TypeError('Invalid profile');
  return Object.freeze({maxLevel,tone,disabled:Object.freeze([...new Set(disabled)].sort())});
}
export function proposeOptimisation(current,candidate,evidence) {
  const before=profile(current),after=profile(candidate);
  if(!Array.isArray(evidence)||evidence.length<20) return {status:'insufficient_evidence'};
  const ids=new Set();
  let baseline=0, improvement=0;
  for(const row of evidence){
    if(!row||typeof row.id!=='string'||!row.id||ids.has(row.id)||typeof row.beforeCorrect!=='boolean'||typeof row.afterCorrect!=='boolean'||!Number.isFinite(row.beforeMs)||!Number.isFinite(row.afterMs)||row.beforeMs<0||row.afterMs<0) throw new TypeError('Invalid evaluation');
    ids.add(row.id);baseline+=row.beforeMs;improvement+=row.beforeMs-row.afterMs;
    if(row.beforeCorrect&&!row.afterCorrect) return {status:'regression'};
    if(!row.afterCorrect) return {status:'candidate_failed'};
  }
  if(after.maxLevel>before.maxLevel||after.tone!==before.tone||JSON.stringify(after.disabled)!==JSON.stringify(before.disabled)) return {status:'preference_change_requires_manual_edit'};
  if(baseline===0||improvement/baseline<0.1) return {status:'no_material_gain'};
  return {status:'proposal',before,after,evidenceCount:ids.size,latencyGain:improvement/baseline};
}
export class ProfileHistory {
  #revisions;
  constructor(initial={}){this.#revisions=[profile(initial)]}
  export(){return JSON.stringify({version:1,revisions:this.#revisions});}
  static restore(raw){const data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.revisions)||!data.revisions.length||data.revisions.length>10000)throw new TypeError('Invalid profile history');const history=new ProfileHistory();history.#revisions=data.revisions.map(profile);return history;}
  get current(){return this.#revisions.at(-1)}
  get revision(){return this.#revisions.length-1}
  apply(next,expectedRevision,approved){
    if(approved!==true||expectedRevision!==this.revision) throw new Error('Approval or revision missing');
    this.#revisions.push(profile(next));return this.current;
  }
  rollback(target,expectedRevision,approved){
    if(!Number.isInteger(target)||target<0||target>=this.revision) throw new Error('Invalid rollback');
    return this.apply(this.#revisions[target],expectedRevision,approved);
  }
}
