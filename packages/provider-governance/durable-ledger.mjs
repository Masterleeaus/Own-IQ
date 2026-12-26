// Transactional storage contract: transact must serialize updates per scope and
// commit durably before resolving. Scope must be derived by the trusted host.
const integer=x=>Number.isSafeInteger(x)&&x>=0;
export function createDurableLedger({store,scope,limit}){
 if(typeof store?.transact!=='function'||typeof scope!=='string'||!scope||!integer(limit))throw new TypeError('invalid ledger');
 const change=fn=>store.transact(scope,state=>{
  const s=state??{limit,used:0,held:0,reservations:[]};
  if(s.limit!==limit||!integer(s.used)||!integer(s.held)||s.used>limit-s.held||!Array.isArray(s.reservations))throw new Error('invalid ledger state');
  return fn(s);
 });
 return Object.freeze({
  async reserve(id,max){
   if(typeof id!=='string'||!id||!integer(max)||max===0)return false;
   return change(s=>{
    if(s.reservations.some(r=>r.id===id)||max>s.limit-s.used-s.held)return {state:s,result:false};
    return {state:{...s,held:s.held+max,reservations:[...s.reservations,{id,max,status:'held'}]},result:true};
   });
  },
  async settle(id,actual){
   return change(s=>{
    const r=s.reservations.find(r=>r.id===id);
    if(!r||r.status!=='held'||!integer(actual)||actual>r.max)return {state:s,result:false};
    return {state:{...s,held:s.held-r.max,used:s.used+actual,reservations:s.reservations.map(x=>x.id===id?{...x,status:'settled',actual}:x)},result:true};
   });
  },
  async snapshot(){return change(s=>({state:s,result:{limit:s.limit,used:s.used,held:s.held,remaining:s.limit-s.used-s.held}}));}
 });
}
