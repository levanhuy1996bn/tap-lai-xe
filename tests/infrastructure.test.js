import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,datPoint,advanceDat} from '../src/dat.js';
import {controlGap,liftAngle,tunnelShade,restricted,updateInfrastructure,workDirection} from '../src/game/infrastructure.js';
import {navigate,roadGraph} from '../src/game/navigation.js';

const route=generateDatExploration('vdo3');
const site=kind=>route.infrastructure.find(s=>s.kind===kind);
function approach(s,offset){
  const run=newDatRun(route);
  Object.assign(run.car,datPoint(route.main,s.at+offset,2),{yaw:-s.angle-Math.PI/2,datTraffic:[]});
  updateInfrastructure(run,0);
  return run;
}
test('drawbridge waits for the tail of a trailer, then lifts and reopens',()=>{
  const s=site('lift'),run=approach(s,25),car=run.car;
  const light=car.roads.signals.get(s.id);
  light.phase=4;
  car.semi={...datPoint(route.main,s.at+21,2),yaw:car.yaw};
  updateInfrastructure(run,2);
  assert.equal(liftAngle(light.phase),0);
  car.semi=null;
  updateInfrastructure(run,6);
  assert.ok(liftAngle(light.phase)>1&&light.closed);
  assert.ok(car.roads.obstacles.includes(s.gates[0]));
  updateInfrastructure(run,17);
  assert.equal(liftAngle(light.phase),0);
  assert.ok(!light.closed&&!car.roads.obstacles.length);
});
test('red bridge stops a driving car, and a pedestrian keeps the deck down',()=>{
  const s=site('lift'),run=approach(s,-31),car=run.car;
  car.roads.signals.get(s.id).phase=10;
  Object.assign(car,{engineOn:true,gear:'D',speed:9,handbrake:false,started:true,trafficQuality:'off'});
  for(let i=0;i<120;i++)advanceDat(run,{throttle:true},1/60);
  assert.ok(Math.hypot(car.x-s.x,car.z-s.z)>18);
  assert.ok(Math.hypot(car.x-s.x,car.z-s.z)<26);
  car.onFoot={...s,yaw:0};
  updateInfrastructure(run,.1);
  assert.equal(liftAngle(car.roads.signals.get(s.id).phase),0);
});
test('works alternate with a clearance interval and release traffic past the line',()=>{
  assert.deepEqual([0,16,24,40,48].map(workDirection),[1,0,-1,0,1]);
  const s=site('works'),{car}=approach(s,-35);
  const light=car.roads.signals.get(s.id);
  for(const d of [-1,1]){
    const bot={direction:d,at:s.at-30*d};
    light.direction=-d;
    assert.ok(controlGap(car,bot,3)<10);
    light.direction=d;
    assert.ok(controlGap(car,bot,3)>35);
    light.direction=0;
    bot.at=s.at-12*d;
    assert.ok(controlGap(car,bot,3)>35);
  }
});
test('tunnel exposure ramps at both ends and leaves the neighbouring road alone',()=>{
  const s=site('tunnel');
  for(const d of [-1,1]){
    const levels=[0,23,34].map(v=>tunnelShade(s,datPoint(route.main,s.at+d*v)));
    assert.equal(levels[0],1);
    assert.ok(levels[1]>0&&levels[1]<1);
    assert.equal(levels[2],0);
  }
  assert.equal(tunnelShade(s,datPoint(route.main,s.at,s.width+4)),0);
});
test('heavy vehicle bans use local hours and GPS can bypass every signed section',()=>{
  const truck={id:'truck-c1'};
  assert.deepEqual([5,6,8.99,9,16,19].map(h=>restricted(h,truck)),[false,true,true,false,true,false]);
  assert.equal(restricted(7,{id:'xforce'}),false);
  const limits=route.infrastructure.filter(s=>s.kind==='limit'),graph=roadGraph(route);
  assert.ok(limits.length);
  for(const s of limits){
    const road=route.sideRoads.find(r=>r.kind==='regional-road'&&Math.abs(r.length*.68-s.at)<.01);
    const a=datPoint(road,s.at-55),b=datPoint(road,s.at+55);
    for(const [x,y] of [[a,b],[b,a]]){
      const path=navigate(graph,x,y,null,limits);
      assert.ok(path.detour&&path.metres>navigate(graph,x,y).metres);
    }
  }
});
test('a ban affects heavy vehicles only and never traps a driver beyond the line',()=>{
  const s=site('limit'),run=approach(site('works'),-40),car=run.car;
  const gate=s.gates.find(g=>g.direction===1);
  function check(hour,vehicle,dx){
    Object.assign(car,{datStartedAt:Date.UTC(2026,11,18,hour-7),datClock:0,
      x:gate.x+dx*Math.cos(gate.angle),z:gate.z+dx*Math.sin(gate.angle),yaw:-gate.angle-Math.PI/2});
    car.vehicle={...car.vehicle,id:vehicle};
    updateInfrastructure(run,0);
    return car.roads.obstacles.includes(gate);
  }
  assert.ok(check(8,'truck-c1',-12));
  assert.match(car.roads.alert,/3,5/);
  assert.ok(!check(8,'truck-c1',1));
  assert.ok(!check(8,'xforce',-12));
  assert.ok(!check(9,'truck-c1',-12));
});

test('convoy clocks agree despite different simulation speeds and hold for peers',t=>{
  const s=site('lift'),runs=[approach(s,-40),approach(s,-45)];
  const now=Date.now();
  t.mock.method(Date,'now',()=>now);
  for(const [i,run] of runs.entries()){
    const car=run.car;
    car.datStartedAt=now-(813-Math.abs(Math.round(s.x))%80)*1000;
    car.datClock=20*i;
    car.convoy={room:{sessionId:'a'},team:{members:[{id:'a'},{id:'b',x:s.x+200,z:s.z+200}]},peers:new Map()};
    updateInfrastructure(run,0);
    const signal=car.roads.signals.get(s.id);
    assert.equal(signal.phase,13);
    car.convoy.peers.set('b',{x:s.x,z:s.z});
    updateInfrastructure(run,0);
    assert.equal(liftAngle(signal.phase),0);
  }
});

test('freight counts toward the 3.5 tonne restriction',()=>{
  assert.equal(restricted(7,{}, {kg:2000}),false);
  assert.equal(restricted(7,{}, {kg:2001}),true);
});
