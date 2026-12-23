import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {community} from '../src/game/parish-life.js';
import {courtyardAction} from '../src/game/parish-events.js';
import {journal} from '../src/game/parish-journal.js';
import {scopeAccount} from '../src/game/cloud.js';
import {overlapsFootprint,rectangleFootprint} from '../src/driving.js';

const route={objects:[],branchRails:[]};
installChurches(route);
function setup(t,site){
  const db=new Map(),old=globalThis.localStorage;
  globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  t.after(()=>{scopeAccount(null);globalThis.localStorage=old});
  const p={},car={onFoot:p,datClock:10};
  function move(x,z){
    Object.assign(p,{x:site.x+x,z:site.z+z});
    stepParish(route,car,.02);
    return car.courtyard;
  }
  function visit(min,day=21){
    car.datStartedAt=Date.UTC(2026,11,day,-7,min+community(site).delay)-car.datClock*90000;
    return move(0,13);
  }
  function approach(){
    const a=car.courtyard.event.host;
    return move(a.x*.76,a.z+1);
  }
  const act=action=>courtyardAction(car,car.courtyard,action);
  return {car,move,visit,act,approach};
}
for(const site of route.churches)test(site.name+' · ba ca, điểm làm việc và nhật ký',t=>{
  const {move,visit,act,approach}=setup(t,site);
  for(const [i,start] of [420,480,840].entries()){
    const v=visit(start+1);
    assert.equal(v.event,v.schedule[i]);
    assert.equal(act('join'),false);
    approach();
    assert.ok(act('wave')&&act('time')&&act('directions'));
    assert.ok(act('join'));
    assert.ok(!act('finish'));
    move(0,15);
    assert.ok(!act('work'));
    for(const [x,z] of v.event.points){
      const box=rectangleFootprint(site.x+x*.84,site.z+z+1.1,0,.56,.56);
      assert.ok(!site.walls.some(o=>overlapsFootprint(o.footprint,box)),[x,z].join(','));
      move(x*.84,z+1.1);
      assert.ok(act('work'));
    }
    approach();
    assert.ok(act('finish'));
    assert.ok(!act('finish'));
    assert.equal(journal(site.id).length,i+1);
    move(0,28);
    assert.ok(visit(start+2).event.done);
    approach();
    assert.ok(!act('join'));
  }
  assert.equal(visit(421,24).event.title,'Quà Giáng sinh');
  assert.equal(visit(421,27).event.title,'Quà Chúa nhật');
  assert.ok(!visit(421,22).event.done);
  scopeAccount('guest2');
  assert.ok(!visit(421).event.done);
  assert.deepEqual(journal(site.id),[]);
});
test('Hủy, ra khỏi sân, qua ca và qua ngày đều ngắt công việc',t=>{
  const {car,visit,approach,act,move}=setup(t,route.churches[0]);
  const v=visit(420);
  approach();assert.ok(act('join')&&act('cancel')&&act('join'));
  assert.equal(visit(480).joined,false);
  approach();assert.ok(act('join'));
  assert.equal(visit(600).event,undefined);
  visit(840);approach();assert.ok(act('join'));
  move(0,30);
  assert.equal(car.courtyard,null);
  assert.ok(!courtyardAction(car,v,'finish'));
  assert.ok(!visit(840,22).joined);
  assert.deepEqual(journal(v.site.id),[]);
});

test('Linh mục sau lễ chỉ đường và dừng lời chào khi trả lời',t=>{
  const site=route.churches[0];
  const {visit,move,act,car}=setup(t,site);
  visit(18*60+360);
  const priest=site.life.actors[0];
  assert.equal(priest.job,'welcome');
  for(let i=0;i<15;i++){
    car.datClock+=.1;
    move(priest.x,priest.z+1);
  }
  assert.equal(car.courtyard.actor,priest);
  assert.ok(act('directions'));
  assert.match(car.courtyard.reply,/Hang đá/);
  assert.equal(site.life.speech,null);
  move(0,19);
  assert.ok(!act('time'));
});
