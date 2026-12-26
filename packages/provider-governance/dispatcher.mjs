import {admit} from './policy.mjs';
// authorize and ledger must originate from trusted host, not client payloads.
// External adapter must enforce the reserved ceiling before making a request.
export function createDispatcher({registry,authorize,ledger}) {
  return async function dispatch({id,input}) {
    const adapter=registry.get(id);
    if (!adapter) return {ok:false,reason:'unknown_adapter'};
    const grant=await authorize(id);
    if (!grant || grant.resource!==adapter.kind) return {ok:false,reason:'grant_mismatch'};
    if (adapter.kind==='local') {
      const decision=admit(grant);
      if (!decision.allowed) return {ok:false,reason:decision.reason};
      return {ok:true,value:await adapter.execute(input)};
    }
    // Reject unauthorized requests before reserving anything.
    const decision=admit({...grant,quotaReserved:true});
    if (!decision.allowed) return {ok:false,reason:decision.reason};
    const reservation=ledger.reserve(grant.maxUnits);
    if (!reservation) return {ok:false,reason:'quota_unavailable'};
    try {
      const result=await adapter.execute(input,{maxUnits:grant.maxUnits});
      reservation.settle(result.units);
      return {ok:true,value:result.value};
    } catch {
      // A failed or uncertain remote call may still have consumed resources.
      reservation.forfeit();
      return {ok:false,reason:'provider_failed'};
    }
  };
}
