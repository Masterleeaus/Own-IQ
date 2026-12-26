// Capability discovery is offline and does not contact providers.
const fundingModes=new Set(['none','free_quota','supported_subscription','user_api']);
export function createCatalog(){
 const entries=new Map();
 return Object.freeze({
  add({id,kind,capabilities,funding,evidence}){
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,63}$/.test(id)||!['local','provider'].includes(kind)||!Array.isArray(capabilities)||!capabilities.length||capabilities.some(c=>typeof c!=='string'||!c.trim())||!fundingModes.has(funding)) throw new TypeError('invalid capability descriptor');
   if((kind==='local')!==(funding==='none')) throw new TypeError('funding mismatch');
   if(kind==='provider' && (typeof evidence!=='string'||!evidence.startsWith('https://'))) throw new TypeError('provider documentation required');
   if(entries.has(id)) throw new Error('duplicate descriptor');
   entries.set(id,Object.freeze({id,kind,capabilities:Object.freeze([...new Set(capabilities)]),funding,evidence:kind==='provider'?evidence:null}));
  },
  discover(capability){return [...entries.values()].filter(x=>x.capabilities.includes(capability)).sort((a,b)=>Number(a.kind!=='local')-Number(b.kind!=='local')||a.id.localeCompare(b.id));}
 });
}
