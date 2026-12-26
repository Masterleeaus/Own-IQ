// Explicit user-owned notes. No network, inference or implicit collection.
// Storage adapter: getItem/setItem/removeItem (e.g. browser localStorage).
const KEY='owniq.memory.v1';
const validate=(r)=>{
 if(!r||typeof r.id!=='string'||!r.id.trim()||r.id.length>128||typeof r.text!=='string'||!r.text.trim()||r.text.length>16000)throw new TypeError('Invalid note');
 return {id:r.id,text:r.text};
};
export class Memory {
 #storage;
 constructor(storage){if(!storage||!['getItem','setItem','removeItem'].every(k=>typeof storage[k]==='function'))throw new TypeError('Storage adapter required');this.#storage=storage;}
 #read(){const raw=this.#storage.getItem(KEY);return raw===null?[]:this.#parse(raw);}
 #parse(raw){const data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.notes)||data.notes.length>1000)throw new TypeError('Invalid memory snapshot');const notes=data.notes.map(validate);if(new Set(notes.map(n=>n.id)).size!==notes.length)throw new TypeError('Duplicate note');return notes;}
 #save(notes){if(notes.length>1000)throw new RangeError('Memory limit');this.#storage.setItem(KEY,JSON.stringify({version:1,notes}));}
 list(){return this.#read();}
 put(note){const next=validate(note);const notes=this.#read().filter(n=>n.id!==next.id);this.#save([...notes,next]);return next;}
 remove(id){const notes=this.#read();this.#save(notes.filter(n=>n.id!==id));}
 search(query){if(typeof query!=='string'||!query.trim())return [];const term=query.trim().toLowerCase();return this.#read().filter(n=>n.text.toLowerCase().includes(term));}
 export(){return JSON.stringify({version:1,notes:this.#read()});}
 import(raw,{confirmed=false}={}){if(confirmed!==true)throw new Error('Replacement requires confirmation');const notes=this.#parse(raw);this.#save(notes);}
 clear({confirmed=false}={}){if(confirmed!==true)throw new Error('Deletion requires confirmation');this.#storage.removeItem(KEY);}
}
