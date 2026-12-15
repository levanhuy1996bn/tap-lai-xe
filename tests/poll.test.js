import test from 'node:test';
import assert from 'node:assert/strict';
import {pollVisible,pollMs} from '../src/game/poll.js';

function fixture(){
  const doc=new EventTarget(),host=new EventTarget(),tasks=new Map();
  host.navigator={onLine:true};
  host.setTimeout=(run,delay)=>{tasks.set(run,delay);return run};
  host.clearTimeout=key=>tasks.delete(key);
  return {host,doc,tasks};
}
test('passive reads back off, pause offline and restart on visibility',async()=>{
  const env=fixture(),{host,doc,tasks}=env;
  let calls=0;
  const stop=pollVisible(()=>++calls>2,pollMs.chat,env);
  await Promise.resolve();
  assert.deepEqual([...tasks.values()],[16000]);
  await [...tasks.keys()][0]();
  assert.deepEqual([...tasks.values()],[32000]);
  doc.hidden=true;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(tasks.size,0);
  host.navigator.onLine=false;
  doc.hidden=false;
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls,2);
  host.navigator.onLine=true;
  host.dispatchEvent(new Event('online'));
  await Promise.resolve();
  assert.deepEqual([...tasks.values()],[8000]);
  stop();
  host.dispatchEvent(new Event('online'));
  assert.equal(calls,3);
  assert.equal(tasks.size,0);
});
test('a slow read cannot overlap or reschedule after disposal',async()=>{
  const env=fixture();
  let done,count=0;
  const stop=pollVisible(()=>new Promise(resolve=>{done=resolve;count++}),pollMs.directory,env);
  env.host.dispatchEvent(new Event('online'));
  assert.equal(count,1);
  stop();
  done();
  await Promise.resolve();
  assert.equal(env.tasks.size,0);
});
