// No external provider enabled by default. Register only reviewed adapters.
export function createRegistry() {
  const entries = new Map();
  return Object.freeze({
    register(descriptor) {
      const {id,kind,execute} = descriptor ?? {};
      if (typeof id !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(id) || !['local','provider'].includes(kind) || typeof execute !== 'function') throw new TypeError('invalid adapter');
      if (entries.has(id)) throw new Error('duplicate adapter');
      entries.set(id,Object.freeze({id,kind,execute}));
    },
    get(id) { return entries.get(id); },
    list() { return [...entries.values()].map(({id,kind})=>({id,kind})); }
  });
}
