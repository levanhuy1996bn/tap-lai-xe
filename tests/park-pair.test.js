import test from 'node:test';
import assert from 'node:assert/strict';
import {pairUp,stepPair,leavePair,validOffer} from '../src/game/park-pair.js';
import {compactPose,validPose,shouldSend} from '../src/game/realtime-convoy.js';
import {footPose} from '../src/game/appearance.js';
import {loopSeconds} from '../src/game/sky-loop.js';
import {crossing} from '../src/game/islands.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {generateDatExploration} from '../src/dat.js';
import {spawn} from '../src/game/convoy.js';

function player(id,x){
  return {onFoot:{x,z:302,yaw:0,facing:0,running:false,moving:false,outfit:0,
    look:{skin:0,hair:0,pants:0,accessory:0}},convoy:{room:{sessionId:id},
    connected:true,blocked:[],team:{members:[{id:'a'},{id:'b'}]},peers:new Map()}};
}
function send(a,b){
  const p=a.onFoot,id=a.convoy.room.sessionId;
  const frame=compactPose({id,x:-537,z:320,yaw:0,speed:0,steer:0,clock:1,signal:null,
    foot:footPose({...p,...p.ride?.origin}),park:p.ride?.park});
  assert.ok(validPose(frame));
  b.convoy.peers.set(id,{...structuredClone(frame),at:performance.now()});
  return frame;
}
function start(kind){
  const a=player('a',-554),b=player('b',-555);
  const before=send(a,b);send(b,a);
  assert.ok(pairUp(a,'b',kind,1000));
  assert.ok(shouldSend(before,send(a,b),1));
  assert.equal(b.onFoot.ride,undefined);
  assert.ok(pairUp(b,'a',kind,2000));
  send(b,a);stepPair(a,2100);send(a,b);
  return [a,b];
}
for(const [kind,length] of [['cable',loopSeconds],['yacht',crossing]]){
  test(kind+' · đi đôi, hai chỗ riêng suốt chuyến và về đúng ga',()=>{
    const [a,b]=start(kind);
    let min=Infinity;
    for(let i=0;i<length*30;i++){
      for(const car of [a,b])stepPair(car,6000+i*1000/30);
      const p=a.onFoot,q=b.onFoot;
      assert.equal(p.ride.friend.x,q.x);
      assert.equal(q.ride.friend.z,p.z);
      min=Math.min(min,Math.hypot(p.x-q.x,p.z-q.z));
    }
    assert.ok(min>.5,'minimum separation '+min);
    for(const car of [a,b])stepPair(car,6000+length*1000);
    assert.equal(a.onFoot.x,-554);assert.equal(b.onFoot.x,-555);
    assert.ok(!a.onFoot.ride&&!b.onFoot.ride);
  });
}
test('Mất mạng, chặn bạn, hủy và từ chối dữ liệu sai',()=>{
  for(const cancel of [a=>a.convoy.connected=false,a=>a.convoy.blocked.push('b'),a=>leavePair(a)]){
    const [a,b]=start('yacht');
    stepPair(a,25000);cancel(a);
    if(a.onFoot.ride)stepPair(a,26000);
    send(a,b);stepPair(b,26000);
    assert.ok(!a.onFoot.ride&&!b.onFoot.ride);
  }
  assert.ok(!validOffer({kind:'cable',to:'x',sent:100,start:Infinity}));
  const a=player('a',-554),b=player('b',-570);
  send(b,a);assert.ok(!pairUp(a,'b','cable'));
});
test('Ga Hồ Sen có chỗ đứng cho cả hai, quầy vé và bồn hoa chặn người đi bộ',()=>{
  const route=generateDatExploration('park-pair',['city']);
  const {car}=spawn(route,'xforce',0);
  Object.assign(car,{x:-537,z:320,onFoot:{x:-554,z:302}});
  for(const x of [-554,-555])assert.ok(clearForPlayer(route,car,{x,z:302,yaw:0}));
  for(const type of ['Quầy vé','Bồn hoa','Trụ cổng']){
    const obstacles=route.objects.filter(o=>o.name===type);
    assert.ok(obstacles.length,type);
    for(const o of obstacles)assert.ok(!clearForPlayer(route,car,{x:o.x,z:o.z,yaw:0}),type);
  }
});

test('Hai máy khách đoàn xe trao đổi lời mời và xác nhận trên kênh giả lập',async t=>{
  const {createConvoy}=await import('../src/game/realtime-convoy.js');
  globalThis.window=new EventTarget();
  globalThis.location=new URL('https://example.test/doan-xe');
  const receivers={},room=crypto.randomUUID(),clients=[];
  const noop=()=>{};
  t.after(()=>{
    for(const net of clients)net.close();
    delete globalThis.window;
    delete globalThis.location;
  });
  for(const me of ['a','b']){
    const channel={
      on(type,{event},fn){if(event==='pose')receivers[me]=fn;return this},
      subscribe(cb){cb('SUBSCRIBED')},async track(){},
      send(packet){receivers[me==='a'?'b':'a'](structuredClone(packet))}
    };
    const data={room,me,topic:'private',slot:0,start:Date.now(),
      team:{region:'city',members:['a','b'].map(id=>({id,vehicle:'xforce'}))}};
    const client={channel:()=>channel,removeChannel:noop,rpc:()=>({abortSignal:async()=>({data})})};
    const net=createConvoy(client,{run:noop,team:noop,ranking:noop,chat:noop,status:noop});
    clients.push(net);
    await net.join('public');
    assert.ok(net.run.route.district);
    Object.assign(net.run.car,{x:-537,z:320,speed:0,steer:0,onFoot:player(me,-554).onFoot});
  }
  const [a,b]=clients,now=Date.now();
  a.pose(null);b.pose(null);
  assert.ok(pairUp(a.run.car,'b','cable',now));
  a.pose(null);
  assert.ok(pairUp(b.run.car,'a','cable',now+100));
  b.pose(null);stepPair(a.run.car,now+200);a.pose(null);
  for(const client of clients)stepPair(client.run.car,now+60000);
  assert.equal(a.run.car.onFoot.ride.friend.x,b.run.car.onFoot.x);
  assert.ok(a.run.car.onFoot.ride.inside);
  a.input.brake=true;a.pose(null);
  assert.equal(b.peers.get('a').foot.x,-554);
  assert.equal(b.peers.get('a').brake,true);
});
