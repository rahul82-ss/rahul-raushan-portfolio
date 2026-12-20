import assert from 'node:assert/strict'
let fn,proof,code,sent=0
globalThis.Deno={env:{get:()=> 'https://mock.invalid'},serve:f=>fn=f}
globalThis.fetch=async(url,opt)=>{
 const d=JSON.parse(opt.body)
 if(url.includes('/rpc/')){
 if(d.op==='request')proof=d.p
 return Response.json(d.p===proof)
 }
 if(d.template_id==='template_nqtsb7c')code=d.template_params.passcode
 else sent++
 return new Response('OK')
}
await import('./index.ts')
const fields={from_name:'Test',reply_to:'user@example.org',website:'',message:'Hi'}
const challenge=crypto.randomUUID()
async function run(extra,status){
 const r=await fn(new Request('https://mock.invalid',{method:'POST',headers:{origin:'https://rahul82-ss.github.io','content-type':'application/json'},body:JSON.stringify({...fields,...extra})}))
 assert.equal(r.status,status)
}
await run({},400)
await run({challenge,action:'request',reply_to:'bad'},400)
await run({challenge,action:'request'},202)
assert.match(code,/^[0-9]{6}$/)
const check={challenge,action:'verify',code}
await run({...check,message:'changed'},422)
await run({...check,reply_to:'other@example.org'},422)
assert.equal(sent,0)
await run(check,200)
assert.equal(sent,1)
console.log('passed')
let calls=0
const original=globalThis.fetch
globalThis.fetch=async(url,o)=>url.includes('/rpc/')?original(url,o):new Response('',{status:++calls===1?429:200})
await run(check,200)
assert.equal(calls,2)
calls=0
globalThis.fetch=async(url,o)=>{if(url.includes('/rpc/'))return original(url,o);calls++;throw Error()}
await run(check,502)
assert.equal(calls,1)
console.log('recovery passed')
