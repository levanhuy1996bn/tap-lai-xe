import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {compactPose,routeStops,createConvoy,validPose,shouldSend,peerSignalLit} from '../src/game/realtime-convoy.js';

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
  globalThis.location=new URL('https://example.test/doan-xe');
  const sessions=new Set(),ops=[];
  const result={room:crypto.randomUUID(),me:'a',topic:'private',slot:0,start:Date.now(),
    team:{members:[{id:'a',vehicle:'xforce'}]}};
  let offline=true;
  let pose;
  const channel={on(type,{event},handler){if(event==='pose')pose=handler;return this},subscribe(cb){cb('SUBSCRIBED')},async track(){}};
  const client={channel:()=>channel,removeChannel(){},rpc(_,args){
    sessions.add(args.p_session);ops.push(args.p_op);
    return {abortSignal:async()=>offline&&args.p_op==='sync'?{error:Error('offline')}:{data:result}};
  }};
  const noop=()=>{};
  const net=createConvoy(client,{run:noop,team:noop,ranking:noop,chat:noop,status:noop});
  t.after(()=>{net.close();delete globalThis.window;delete globalThis.location});
  await net.join('public');
  assert.equal(net.link,'https://example.test/doan-xe#room/'+result.room);
  await wait(500);
  assert.equal(net.connected,false);
  offline=false;
  Object.assign(result.team.members[0],{x:16,z:4,yaw:1});
  result.team.goal={route:[{label:'A'}],stage:0};
  net.run.car.speed=7;
  window.dispatchEvent(new Event('online'));
  await wait(500);
  assert.equal(net.connected,true);
  assert.equal(sessions.size,1);
  assert.ok(ops.includes('resume'));
  assert.equal(net.run.car.x,16);
  assert.equal(net.run.car.speed,0);
  assert.equal(net.team.goal.route[0].label,'A');
  net.team.members.push({id:'b',vehicle:'xforce'});
  const payload={id:'b',x:1,z:2,yaw:0,speed:0,steer:0,clock:5,signal:null};
  pose({payload});
  pose({payload:{...payload,x:2,clock:4}});
  assert.equal(net.peers.get('b').x,1);
  pose({payload:{...payload,x:3,clock:6}});
  assert.equal(net.peers.get('b').x,3);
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

test('parked peer signals keep blinking between idle packets',()=>{
  const peer={signal:'left',clock:0,at:100};
  assert.equal(peerSignalLit(peer,'right',100),false);
  for(const t of [100,860,1620]){
    assert.equal(peerSignalLit(peer,'left',t),true);
    assert.equal(peerSignalLit(peer,'left',t+380),false);
  }
  assert.equal(peerSignalLit({...peer,signal:'both'},'right',100),true);
});

test('seven stops fit server limits in either direction',async()=>{
  const {generateDatExploration,datPoint}=await import('../src/dat.js');
  const {DAT_REGIONS}=await import('../src/dat-frontier.js');
  const route=generateDatExploration('test',DAT_REGIONS);
  for(const progress of [route.startAt,route.main.length-25]){
    let prev=datPoint(route.main,progress,2);
    const stops=routeStops({route,progress},'crossCountry');
    assert.equal(stops.length,7);
    for(const stop of stops){
      const d=Math.hypot(stop.x-prev.x,stop.z-prev.z);
      assert.ok(d>=200&&d<=850);
      prev=stop;
    }
  }
});

import {sharedStage} from '../src/game/rally.js';
test('shared route waits for drivers including offline seats but skips passengers',()=>{
  const goal={token:'abc',stage:0,route:[{label:'A'},{label:'B'}]};
  const team={goal,members:[{id:'a',arrived:true},{id:'b',arrived:true,away:true},{id:'c',riding:'a'}]};
  assert.deepEqual(sharedStage(team).waiting.map(m=>m.id),['b']);
  assert.deepEqual(sharedStage(team).request,{token:'abc',stage:0});
  team.members[1].away=false;
  goal.stage++;
  assert.equal(sharedStage(team).waiting.length,0);
  assert.equal(sharedStage(team).final,true);
  assert.equal(sharedStage({...team,trip:{}}),null);
});

test('Equipment transitions send immediately while inactive poses stay compact',()=>{
  const car={id:'rig',x:4,z:2,yaw:0,speed:0,steer:0,clock:1,signal:null};
  const idle=compactPose(car),active=compactPose({...car,tool:true});
  assert.equal('tool' in idle,false);
  assert.equal(active.tool,true);
  assert.equal(validPose(active),true);
  assert.equal(validPose({...active,tool:'true'}),false);
  assert.equal(shouldSend(idle,active,200),true);
  assert.equal(shouldSend(active,idle,200),true);
  assert.equal(shouldSend(active,{...active,clock:2},1000),false);
});
