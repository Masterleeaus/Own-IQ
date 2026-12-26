// Pure admission policy; host must supply verified grants, consent and reservations.
const plans = new Set(['free','plus','pro']);
const hosted = new Set(['hosted-ai','hosted-compute','hosted-storage']);
const yes = (reason) => ({allowed:true,reason});
const no = (reason) => ({allowed:false,reason});
export function admit(request) {
  if (!request || typeof request !== 'object' || Array.isArray(request)) return no('invalid_request');
  const {plan,resource,funding,authorized,consent,quotaReserved,spendApproved,hostedGrant,budgetReserved} = request;
  if (!plans.has(plan)) return no('unknown_plan');
  if (resource === 'local') return funding === 'none' ? yes('device_only') : no('invalid_funding');
  if (resource === 'provider') {
    if (authorized !== true || consent !== true) return no('authorization_required');
    if (quotaReserved !== true) return no('quota_unavailable');
    if (funding === 'free_quota' || funding === 'supported_subscription') return yes('user_allowance');
    if (funding === 'user_api' && spendApproved === true) return yes('user_funded');
    return no('funding_not_approved');
  }
  if (!hosted.has(resource)) return no('unknown_resource');
  if (plan === 'free') return no('free_hosted_forbidden');
  return funding === 'owniq' && hostedGrant === true && budgetReserved === true ? yes('funded_hosted') : no('hosted_budget_required');
}
export const provisionalPricesAUD = Object.freeze({free:0,plus:4.99,pro:9.99});
