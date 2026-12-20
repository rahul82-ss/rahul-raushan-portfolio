import { contact } from './handler.mjs';
import routing from './routing.json' with { type: 'json' };

function secret(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Server configuration missing');
  return value;
}

async function permit(address: string) {
  const role = secret('SUPABASE_SERVICE_ROLE_KEY');
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(role),
    {name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac = await crypto.subtle.sign('HMAC',key,bytes.encode(address.toLowerCase()));
  const sender_hash = Array.from(new Uint8Array(mac),x=>x.toString(16).padStart(2,'0')).join('');
  const response = await fetch(secret('SUPABASE_URL')+'/rest/v1/rpc/contact_permit',{
    method:'POST', redirect:'error',
    headers:{'Content-Type':'application/json',apikey:role,Authorization:'Bearer '+role},
    body:JSON.stringify({sender_hash})
  });
  if (!response.ok) throw new Error('Limit check unavailable');
  return (await response.json()) === true;
}

Deno.serve((request: Request) => contact(request, async (fields: Record<string,string>) => {
  const accessToken = secret('EMAILJS_PRIVATE_KEY');
  if (!await permit(fields.reply_to)) return 429;
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
    body: JSON.stringify({
      service_id: routing.service, template_id: routing.template,
      user_id: routing.publicKey, accessToken, template_params: fields
    })
  });
  await response.body?.cancel();
  return response.status;
}));
