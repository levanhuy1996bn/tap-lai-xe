import test from 'node:test';
import assert from 'node:assert/strict';
import {liturgy,bellMix,bellRange} from '../src/game/liturgy.js';
import {stepParish,serviceAt} from '../src/game/parish.js';
import {installChurches,stepChurchDoors} from '../src/game/churches.js';

function at(day,hour,minute=0){
  return {datStartedAt:Date.UTC(2026,11,day,hour-7,minute),datClock:0};
}
test('Lịch chuông theo giờ Việt Nam và giờ lễ thường',()=>{
  assert.deepEqual(liturgy(at(23,5)).events.map(e=>e.label),['18:00']);
  assert.deepEqual(liturgy(at(20,5)).events.map(e=>e.label),['16:00','18:00','20:00']);
  for(const [d,h,m] of [[23,18,0],[20,16,0],[20,18,0],[20,20,0]]){
    assert.equal(liturgy(at(d,h,m-19)).chime,null);
    assert.equal(liturgy(at(d,h,m-18)).chime,0);
    assert.equal(liturgy(at(d,h,m)).elapsed,0);
    assert.equal(liturgy(at(d,h,m+9)).chime,null);
  }
  assert.equal(liturgy(at(24,18)).chime,null);
  assert.equal(liturgy(at(24,19)).choirOnly,true);
  assert.equal(liturgy(at(24,21)).nightMass,true);
  assert.equal(liturgy(at(25,21)).nightMass,false);
});
test('Lễ 24/12 qua nửa đêm, không khởi động lại bài giảng',()=>{
  const night=liturgy(at(24,21));
  const midnight=liturgy(at(25,0));
  assert.equal(midnight.start,night.start);
  assert.equal(midnight.elapsed,120);
  assert.equal(midnight.bell,'midnight');
  assert.equal(midnight.chime,0);
  assert.equal(midnight.festive,true);
  assert.equal(liturgy(at(25,0,42)).chime,null);
  assert.equal(liturgy(at(25,4)).festive,false);
  assert.equal(liturgy(at(24,0)).festive,false);
});
test('Chuông nhỏ dần, mất âm cao và đổi hướng khi quay người',()=>{
  const site={x:0,z:0,width:7};
  const near=bellMix({x:35,z:0},site),far=bellMix({x:400,z:0},site);
  assert.ok(near.level>far.level&&far.level>0);
  assert.ok(near.cutoff>far.cutoff);
  assert.ok(far.pan<0&&bellMix({x:400,z:0,yaw:Math.PI},site).pan>0);
  assert.equal(bellMix({x:bellRange,z:0},site).level,0);
});
const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · đón lễ, giảng, ca kết lễ và đóng cửa',()=>{
  const car={...at(24,21),x:site.x,z:site.z+9};
  function advance(t){
    car.datClock=t;
    stepParish(route,car,.02);
    stepChurchDoors(route,null,1);
  }
  advance(0);
  assert.equal(site.open,1);
  assert.equal(site.silent,false);
  advance(120);
  assert.equal(site.people.filter(a=>a.sit===1).length,12);
  assert.equal(serviceAt(site.time,site.id).singing,false);
  advance(site.duration-14);
  assert.equal(serviceAt(site.time,site.id).singing,true);
  advance(site.duration+30);
  assert.equal(site.silent,true);
  assert.equal(site.open,0);
  car.x+=400;
  advance(120);
  assert.equal(car.parish,null);
  assert.equal(car.liturgy.bell,'midnight');
});

for(const site of route.churches)test(site.id+' · hai lễ đầu Chúa nhật kết thúc trước chuông kế tiếp',()=>{
  for(const h of [16,18]){
    const car={...at(20,h),x:site.x,z:site.z-5};
    const seen=new Set();
    for(let i=0;i<68;i++){
      car.datClock=i;
      stepParish(route,car,.05);
      if(site.mass)seen.add(site.mass.title);
    }
    for(const name of ['Nhập lễ','Bài giảng','Hiệp lễ','Kết lễ'])assert.ok(seen.has(name),name);
    assert.equal(site.silent,true);
  }
});
