import test from 'node:test';
import assert from 'node:assert/strict';
import {frameHistory} from '../src/game/frame-history.js';
import {buildIndex,lowerBound} from '../src/game/traffic-order.js';
import {nearJunction,prepareTraffic,stopRows} from '../src/game/traffic-index.js';
import {compactPose,shouldSend,validPose} from '../src/game/realtime-convoy.js';

test('frame report keeps a rolling window, ignores suspension and resets CPU peaks',()=>{
  const history=frameHistory();
  history.record(3,800,900);
  history.record(.4,10,22);
  for(let i=0;i<240;i++)history.record(i<12?.07:.016,1,3);
  assert.deepEqual(history.report(),{frames:241,seconds:5,slow:13,p95:16,worst:70,simulationMs:10,drawMs:22});
  assert.equal(history.report().drawMs,0);
  history.record(.08,2,3);
  for(let i=0;i<12;i++)history.record(.07,1,3);
  assert.equal(history.report().p95,70);
});

test('worker index matches full scans for both directions and boundary stations',t=>{
  const rows=Array.from({length:80},(_,i)=>({at:(i*71)%80*20,crossingAt:i*19,stopAt:i%2?i*19-5:undefined}));
  assert.equal(stopRows(rows,1),undefined);
  const previous=globalThis.Worker;
  t.after(()=>{globalThis.Worker=previous});
  globalThis.Worker=class {
    postMessage(data){this.onmessage({data:buildIndex(data)})}
    terminate(){}
  };
  prepareTraffic(rows);
  for(let at=-50;at<1700;at+=3){
    assert.equal(nearJunction(rows,at,38),rows.some(j=>Math.abs(j.at-at)<38));
    for(const d of [-1,1]){
      const stops=stopRows(rows,d);
      const start=lowerBound(stops,d*at);
      const expected=rows.map(j=>d===1?j.stopAt??j.crossingAt-2.2:-(j.at+7.7)).filter(n=>n>=at*d);
      assert.equal(stops[start]?.[0]??Infinity,Math.min(...expected));
    }
  }
  globalThis.Worker=class {constructor(){throw Error('blocked')}};
  const offline=rows.slice();
  prepareTraffic(offline);
  assert.ok(nearJunction(offline,0,10));
  assert.equal(stopRows(offline,1),undefined);
});

test('smaller full poses preserve signals, brake release, compatibility and suppress tiny drift',()=>{
  const raw={id:'00000000-0000-4000-8000-000000000001',x:1234.1234567891,z:23.78123456789,
    yaw:.987654321234,speed:12.023456788,steer:.00123456789,clock:150.9287654321,signal:null,brake:false,foot:null};
  const frame=compactPose(raw);
  assert.ok(validPose(frame));
  assert.ok(JSON.stringify(frame).length<.8*JSON.stringify(raw).length);
  assert.ok(Math.abs(raw.x-frame.x)<.0051);
  assert.equal(shouldSend(frame,compactPose({...raw,x:raw.x+.0001}),200),false);
  assert.ok(shouldSend({...frame,brake:true},frame,200));
  assert.ok(shouldSend(frame,{...frame,signal:'left'},200));
});
