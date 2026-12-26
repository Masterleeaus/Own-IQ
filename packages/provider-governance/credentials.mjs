// Ephemeral credential references only. Host supplies platform-backed secret storage.
// Never serialize credentials, include them in traces, or accept them via task input.
export function createCredentialBroker({readSecret,authorize}){
 if(typeof readSecret!=='function'||typeof authorize!=='function') throw new TypeError('trusted host required');
 return Object.freeze({
  async withCredential({providerId,accountId},operation){
   if(typeof providerId!=='string'||!providerId||typeof accountId!=='string'||!accountId||typeof operation!=='function') throw new TypeError('invalid credential request');
   if(await authorize({providerId,accountId})!==true) throw new Error('credential access denied');
   try {
    const secret=await readSecret({providerId,accountId});
    if(typeof secret!=='string'||!secret) throw new Error('unavailable');
    return await operation(secret);
   } catch {throw new Error('credential operation failed');}
  }
 });
}
