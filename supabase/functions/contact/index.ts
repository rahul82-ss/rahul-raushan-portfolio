import { contact } from './handler.mjs';
import routing from './routing.json' with { type: 'json' };

function secret(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Server configuration missing');
  return value;
}

async function permit(fields: Record<string,string>, code:string) {
  const role = secret('SUPABASE_SERVICE_ROLE_KEY');
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(role),
    {name:'HMAC',hash:'SHA-256'},false,['sign']);
  async function digest(address:string){
  const mac = await crypto.subtle.sign('HMAC',key,bytes.encode(address));
  return Array.from(new Uint8Array(mac),x=>x.toString(16).padStart(2,'0')).join('');
  }
  const {action:op,challenge:c,from_name,reply_to,message}=fields;
  const s=await digest(reply_to.toLowerCase());
  const p=await digest(JSON.stringify(['contact-v1',c,from_name,reply_to,message,code]));
  const response = await fetch(secret('SUPABASE_URL')+'/rest/v1/rpc/contact_code',{
    method:'POST', redirect:'error',
    headers:{'Content-Type':'application/json',apikey:role,Authorization:'Bearer '+role},
    body:JSON.stringify({op,s,c,p})
  });
  if (!response.ok) throw new Error('Limit check unavailable');
  return (await response.json()) === true;
}

Deno.serve((request: Request) => contact(request, async (fields: Record<string,string>) => {
  const accessToken = secret('EMAILJS_PRIVATE_KEY');
  const issuing=fields.action==='request';
  let code=fields.code;
  if(issuing){
    let n;
    do { n=crypto.getRandomValues(new Uint32Array(1))[0]; } while(n>=4294000000);
    code=String(n%1000000).padStart(6,'0');
  }
  if (!await permit(fields,code)) return issuing ? 429 : 422;
  const {from_name,reply_to,message}=fields;
  const params=issuing ? {email:reply_to,passcode:code} : {from_name,reply_to,message};
  const deliver = () => fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
    body: JSON.stringify({
      service_id: routing.service, template_id: issuing ? 'template_nqtsb7c' : routing.template,
      user_id: routing.publicKey, accessToken, template_params: params
    })
  });
  // Only a definite rate-limit rejection is safe to retry.
  let response;
  try {
    response=await deliver();
    if(response.status===429){
      await response.body?.cancel();
      await new Promise(resolve=>setTimeout(resolve,1500));
      response=await deliver();
    }
  } catch {
    console.warn('contact transport unavailable',fields.action);
    return 502;
  }
  if(response.status!==200) console.warn('contact provider status',fields.action,response.status);
  response.body?.cancel().catch(()=>{});
  return response.status===200 ? (issuing ? 202 : 200) : 502;
}));
