import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { randomUUID } from 'node:crypto';
const source=fs.readFileSync('src/app/api/contact/route.ts','utf8');
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const payload={name:'Local Test',email:'test@example.invalid',projectType:'Other',message:'Mocked local test only'};
async function run(env,provider,body=payload){
 const exports={};let calls=0;let message;
 vm.runInNewContext(code,{exports,process:{env},crypto:{randomUUID},require:(name)=>{
  if(name==='next/server')return {NextResponse:{json:(body,options)=>({body,status:options.status})}};
  if(name==='resend')return {Resend:class{emails={send:async(input)=>{calls++;message=input;return provider();}}}};
  throw Error('Unexpected import '+name);
 }});
 return {response:await exports.POST({json:async()=>body}),calls,message};
}
const env={RESEND_API_KEY:'mock-only',CONTACT_FROM_EMAIL:'Website <verified@example.invalid>',CONTACT_EMAIL:'recipient@example.invalid'};
assert.equal((await run({},()=>({}))).response.status,503);
assert.equal((await run({RESEND_API_KEY:'mock-only'},()=>({}))).response.status,503);
assert.equal((await run({RESEND_API_KEY:'mock-only',CONTACT_FROM_EMAIL:env.CONTACT_FROM_EMAIL},()=>({}))).response.status,503);
for(const error of ['invalid credentials','provider rejection'])assert.equal((await run(env,()=>({error:{message:error}}))).response.status,500);
assert.equal((await run(env,()=>{throw Error('provider timeout');})).response.status,500);
const invalid=await run(env,()=>({}),{...payload,email:'invalid'});assert.equal(invalid.response.status,400);assert.equal(invalid.calls,0);
const first=await run(env,()=>({data:{id:'mock'}}));const second=await run(env,()=>({data:{id:'mock2'}}));
assert.equal(first.response.status,200);assert.notEqual(first.response.body.submissionId,second.response.body.submissionId);
assert.equal(first.message.to[0],env.CONTACT_EMAIL);assert.equal(first.message.from,env.CONTACT_FROM_EMAIL);assert.equal(first.message.replyTo,payload.email);
console.log('Contact handler: 9 mocked scenarios passed; no network requests.');
