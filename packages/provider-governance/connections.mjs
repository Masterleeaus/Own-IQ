// Local connection metadata only; no secrets. Host must persist and authenticate changes.
export function createConnections({now=Date.now}={}){
 const entries=new Map();
 const key=(p,a)=>JSON.stringify([p,a]);
 return Object.freeze({
  connect({providerId,accountId,funding,expiresAt,consent}){
   if(typeof providerId!=='string'||!providerId||typeof accountId!=='string'||!accountId||!['free_quota','supported_subscription','user_api'].includes(funding)||consent!==true||!Number.isSafeInteger(expiresAt)||expiresAt<=now()) throw new TypeError('invalid connection');
   const k=key(providerId,accountId),previous=entries.get(k);
   const entry=Object.freeze({providerId,accountId,funding,expiresAt,revision:(previous?.revision??0)+1,revoked:false});
   entries.set(k,entry);return entry;
  },
  revoke(providerId,accountId){
   const k=key(providerId,accountId),entry=entries.get(k);
   if(!entry)return false;
   entries.set(k,Object.freeze({...entry,revoked:true,revision:entry.revision+1}));return true;
  },
  status(providerId,accountId){
   const entry=entries.get(key(providerId,accountId));
   return !entry?'disconnected':entry.revoked?'revoked':entry.expiresAt<=now()?'expired':'connected';
  },
  permits({providerId,accountId,funding,revision}){
   const entry=entries.get(key(providerId,accountId));
   return !!entry&&!entry.revoked&&entry.expiresAt>now()&&entry.funding===funding&&entry.revision===revision;
  }
 });
}
