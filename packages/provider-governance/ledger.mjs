// Single-process, in-memory reservations. Not a distributed billing ledger.
export function createLedger(limit) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('invalid limit');
  let used=0, held=0;
  return Object.freeze({
    reserve(max) {
      if (!Number.isSafeInteger(max) || max<=0 || max>limit-used-held) return null;
      held+=max; let active=true;
      const settle=(actual)=>{
        if (!active) throw new Error('reservation closed');
        if (!Number.isSafeInteger(actual)||actual<0||actual>max) throw new RangeError('invalid settlement');
        active=false; held-=max; used+=actual;
      };
      return Object.freeze({settle,forfeit:()=>settle(max)});
    },
    snapshot:()=>({limit,used,held,remaining:limit-used-held})
  });
}
