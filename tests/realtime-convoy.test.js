import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {createConvoy,validPose,shouldSend} from '../src/game/realtime-convoy.js';

test('pose validation and idle heartbeat',()=>{
  const p={id:'a',x:1,z:2,yaw:0,speed:0,steer:0,clock:0,signal:null};
  assert.ok(validPose(p));
  assert.ok(!validPose({...p,x:NaN}));
  assert.ok(!validPose({...p,speed:100}));
  assert.equal(shouldSend(p,p,200),false);
  assert.equal(shouldSend(p,p,2400),true);
  assert.equal(shouldSend(p,{...p,brake:true},200),true);
});

test('online retries with the original seat after failed sync',async t=>{
  globalThis.window=new EventTarget();
  globalThis.location={href:'https://example.test/'};
  const sessions=new Set();
  const result={room:crypto.randomUUID(),me:'a',topic:'private',slot:0,start:Date.now(),
    team:{members:[{id:'a',vehicle:'xforce'}]}};
  let offline=true;
  const channel={on(){return this},subscribe(cb){cb('SUBSCRIBED')},async track(){}};
  const client={channel:()=>channel,removeChannel(){},rpc(_,args){
    sessions.add(args.p_session);
    return {abortSignal:async()=>offline&&args.p_op==='sync'?{error:Error('offline')}:{data:result}};
  }};
  const noop=()=>{};
  const net=createConvoy(client,{run:noop,team:noop,ranking:noop,chat:noop,status:noop});
  t.after(()=>{net.close();delete globalThis.window;delete globalThis.location});
  await net.join('public');
  await wait(500);
  assert.equal(net.connected,false);
  offline=false;
  window.dispatchEvent(new Event('online'));
  await wait(500);
  assert.equal(net.connected,true);
  assert.equal(sessions.size,1);
});

test('convoy sends gestures and validates the avatar without moving the parked car',()=>{
  const foot={x:3,z:1,facing:0,stride:0,moving:false,running:false,waving:false,
    outfit:0,look:{skin:0,hair:1,pants:2,accessory:3}};
  const frame={id:'a',x:1,z:2,yaw:0,speed:0,steer:0,clock:0,signal:null,foot};
  assert.ok(validPose(frame));
  assert.ok(!validPose({...frame,foot:{...foot,x:100}}));
  assert.ok(!validPose({...frame,foot:{...foot,look:{...foot.look,hair:100}}}));
  assert.ok(!validPose({...frame,foot:{...foot,stride:NaN}}));
  assert.ok(shouldSend(frame,{...frame,foot:{...foot,waving:true}},200));
  assert.ok(shouldSend(frame,{...frame,foot:null},200));
  assert.equal(shouldSend(frame,structuredClone(frame),200),false);
});
