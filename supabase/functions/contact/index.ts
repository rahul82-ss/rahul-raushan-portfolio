import { contact } from './handler.mjs';

function secret(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing server configuration');
  return value;
}

Deno.serve((request: Request) => contact(request, async (fields: Record<string,string>) => {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify({
      service_id: secret('EMAILJS_SERVICE_ID'),
      template_id: secret('EMAILJS_TEMPLATE_ID'),
      user_id: secret('EMAILJS_PUBLIC_KEY'),
      accessToken: secret('EMAILJS_PRIVATE_KEY'),
      template_params: fields
    })
  });
  await response.body?.cancel();
  return response.status;
}));
