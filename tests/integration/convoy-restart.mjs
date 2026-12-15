import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {Client} from 'colyseus.js';
import {versions} from '../../src/game/convoy.js';

const port='25693';
const client=new Client('ws://127.0.0.1:'+port);
const options=()=>({...versions,guest:crypto.randomUUID()});
let server;
async function start(){
  server=spawn(process.execPath,['server/start.js'],{env:{CONVOY_PORT:port},stdio:['ignore','pipe','inherit']});
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{if(server.exitCode)throw Error('startup failed')})]);
}
async function stop(){
  if(server?.exitCode!==null)return;
  server.kill('SIGTERM');
  await once(server,'exit');
}
try{
  await start();
  const a=await client.joinOrCreate('convoy',options());
  a.onMessage('*',()=>{});
  const b=await client.joinOrCreate('convoy',options());
  b.onMessage('*',()=>{});
  assert.equal(a.roomId,b.roomId);
  const token=a.reconnectionToken;
  const gone=new Promise(resolve=>a.onLeave(resolve));
  await stop();
  await gone;
  await start();
  await assert.rejects(client.reconnect(token));
  const fresh=await client.joinOrCreate('convoy',options());
  fresh.onMessage('*',()=>{});
  assert.notEqual(fresh.roomId,a.roomId);
  await fresh.leave();
  console.log('Restart and public matching passed');
}finally{await stop()}
