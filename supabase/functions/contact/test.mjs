import assert from 'node:assert/strict';
import { contact } from './handler.mjs';
const body = {from_name:' Rahul ',reply_to:'r@example.com',message:'Hi',website:''};
const post = (payload, send, type='application/json') => contact(new Request('https://example.org/functions/v1/contact',{
  method:'POST',headers:{'Content-Type':type,Origin:'https://rahul82-ss.github.io'},
  body: typeof payload==='string'?payload:JSON.stringify(payload)
}),send);
let calls=0;
const send = async data => {calls++;return 200};
const bad=[null,[],42,'{','x'.repeat(16385),{}, ...[
 {from_name:1},{from_name:' '},{from_name:'A\nB'},{from_name:'a'.repeat(101)},
 {reply_to:'bad'},{reply_to:[]},{reply_to:'x'.repeat(255)},
 {message:' '},{message:false},{message:'a'.repeat(2501)},{message:'a\0'},
 {website:'spam'},{website:undefined},{to:'someone@example.org'}
].map(x=>({...body,...x}))];
for (const value of bad) assert.equal((await post(value,send)).status,400);
assert.equal((await post(body,send,'text/plain')).status,400);
assert.equal(calls,0);
let seen;
assert.equal((await post(body,async d=>{seen=d;return 200})).status,200);
assert.deepEqual(seen,{from_name:'Rahul',reply_to:body.reply_to,message:'Hi'});
assert.equal((await post({...body,from_name:'अ'.repeat(100),message:'a'.repeat(2500)},send)).status,200);
for (const code of [429,500])assert.equal((await post(body,async()=>code)).status,code===429?429:502);
console.log(bad.length+1,'invalid inputs blocked before send, valid cases and mock errors passed');
