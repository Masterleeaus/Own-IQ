export const KEY='owniq.preferences.v1';
export function defaults(){return {name:'',tone:'balanced',goals:'',note:''};}
export function normalize(value){const v=value&&typeof value==='object'?value:{};const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';return {name:str(v.name,100),tone:['balanced','concise','detailed'].includes(v.tone)?v.tone:'balanced',goals:str(v.goals,10000),note:str(v.note,20000)};}
export function load(storage){try{return normalize(JSON.parse(storage.getItem(KEY)));}catch{return defaults();}}
export function save(storage,value){const next=normalize(value);storage.setItem(KEY,JSON.stringify(next));return next;}
export function clear(storage){storage.removeItem(KEY);return defaults();}
