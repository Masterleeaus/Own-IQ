export const KEY='owniq.preferences.v1';
export function defaults(){return {name:'',tone:'balanced',goals:'',note:''};}
export function normalize(value){const v=value&&typeof value==='object'?value:{};const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';return {name:str(v.name,100),tone:['balanced','concise','detailed'].includes(v.tone)?v.tone:'balanced',goals:str(v.goals,10000),note:str(v.note,20000)};}
export function load(storage){try{return normalize(JSON.parse(storage.getItem(KEY)));}catch{return defaults();}}
export function save(storage,value){const next=normalize(value);storage.setItem(KEY,JSON.stringify(next));return next;}
export function clear(storage){storage.removeItem(KEY);return defaults();}

export function parseBackup(text){if(typeof text!=='string'||text.length>200000)throw new RangeError('Backup too large');const raw=JSON.parse(text);if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new TypeError('Invalid backup');const data=raw.schema==='owniq.local.v1'?raw.data:raw;if(!data||typeof data!=='object'||Array.isArray(data))throw new TypeError('Invalid backup data');const keys=['name','tone','goals','note'];if(!keys.every(k=>Object.hasOwn(data,k)&&typeof data[k]==='string'))throw new TypeError('Missing or invalid fields');if(data.name.length>100||data.goals.length>10000||data.note.length>20000||!['balanced','concise','detailed'].includes(data.tone))throw new RangeError('Invalid field values');return normalize(data);}
export function encodeBackup(data){return JSON.stringify({schema:'owniq.local.v1',data:normalize(data)},null,2);}
