import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/feedback.js';

const env={VITE_SUPABASE_URL:'https://example.invalid',VITE_SUPABASE_PUBLISHABLE_KEY:'public',
  SUPABASE_SECRET_KEY:'secret',TURNSTILE_HOSTNAME:'example.invalid',TURNSTILE_SECRET_KEY:'test'};
const owner=crypto.randomUUID();
const payload={ticket:crypto.randomUUID(),body:'Test feedback',proof:'single-use',category:'idea',build:'9.9.1.test'};
async function invoke(body=payload,ip='test'){
  const res={setHeader(){},status(status){this.code=status;return this},json(data){return [this.code,data]}};
  return handler({method:'POST',headers:{'content-type':'application/json','x-real-ip':ip,
    authorization:'Bearer '+ 'x'.repeat(30)},body},res);
}
test('only a valid challenge and a verified user can submit feedback',async t=>{
  const original=process.env;
  process.env={...env};
  t.after(()=>{process.env=original});
  const proof={success:true,hostname:env.TURNSTILE_HOSTNAME,action:'feedback'};
  let calls=[],responses=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    calls.push({url,options});
    const [data,status=200]=responses.shift();
    return Response.json(data,{status});
  });
  process.env.FEEDBACK_PAUSED='1';
  assert.equal((await invoke())[0],503);
  delete process.env.FEEDBACK_PAUSED;
  assert.equal((await invoke({...payload,body:'a'.repeat(1001)}))[0],400);
  assert.equal(calls.length,0);
  for(const invalid of [{success:false},{...proof,hostname:'other.invalid'},{...proof,action:'other'}]){
    responses=[[invalid]];
    assert.equal((await invoke())[0],403);
  }
  assert.equal(calls.length,3);
  assert.ok(calls.every(c=>new URL(c.url).hostname==='challenges.cloudflare.com'));
  responses=[[proof],[{},401]];
  assert.equal((await invoke())[0],401);
  responses=[[proof],[{id:owner}],[payload.ticket]];
  assert.deepEqual(await invoke({...payload,p_owner:'ignored'}),[200,{ticket:payload.ticket}]);
  const last=calls.at(-1);
  assert.equal(JSON.parse(last.options.body).p_owner,owner);
  assert.equal(last.options.headers.apikey,'secret');
  assert.ok(calls.slice(0,-1).every(c=>c.options.headers?.apikey!=='secret'));
  responses=[[proof],[{id:owner}],[{message:'daily'},400]];
  assert.deepEqual(await invoke(),[429,{code:'daily'}]);
  for(let i=0;i<20;i++)await invoke({},'burst');
  assert.equal((await invoke(payload,'burst'))[0],429);
});
