import {z} from "zod";

const schema = z.strictObject({
  from_name: z.string().max(100).regex(/^[^\p{Cc}\u2028\u2029]+$/u).trim().min(1),
  reply_to: z.string().max(254).pipe(z.email()),
  message: z.string().max(2500).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]+$/).trim().min(1),
  website: z.literal("")
});
const origin = "https://rahul82-ss.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};
const reply = (status,message) => Response.json({message},{status,headers});

async function read(request) {
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8",{fatal:true});
  let bytes=0, text="";
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 16384) {
      await reader.cancel();
      throw Error();
    }
    text += decoder.decode(value,{stream:true});
  }
  return z.discriminatedUnion("action",[
    schema.extend({action:z.literal("request"),challenge:z.uuid()}),
    schema.extend({action:z.literal("verify"),challenge:z.uuid(),code:z.string().regex(/^[0-9]{6}$/)})
  ]).parse(JSON.parse(text+decoder.decode()));
}

export async function contact(request,send) {
  if (request.headers.get("origin") !== origin) return reply(403,"Forbidden");
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (request.method !== "POST") return reply(405,"Method not allowed");
  let data;
  try {
    if (new URL(request.url).search ||
      !/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get("content-type")||"")) throw Error();
    data = await read(request);
  } catch {
    return reply(400,"Invalid contact details");
  }

  try {
    const status = await send(data);
    if (status===202) return reply(202,"Code requested");
    if (status===422) return reply(422,"Incorrect or expired code");
    if (status===200) return reply(200,"Message accepted");
    if (status===429) return reply(429,"Please try again later");
  } catch {
    // Do not log personal details or provider credentials.
  }
  return reply(502,"Could not confirm sending");
}
