import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {community} from '../src/game/parish-life.js';
import {phrase,roomAction} from '../src/game/parish-activities.js';
import {naveMix,pianoMix} from '../src/game/parish-sound.js';

test('Âm thanh qua cửa, tường, hướng nhìn và khoảng cách',()=>{
  const site={x:0,z:0,width:8,open:1},ear={x:0,z:-5};
  const voice=naveMix(site,ear,0,false);
  assert.ok(voice.pan>0&&naveMix(site,ear,0,true).pan<0);
  assert.ok(naveMix(site,ear,Math.PI,false).pan<0);
  assert.ok(naveMix(site,ear,Math.PI,false).cutoff<voice.cutoff);
  assert.ok(naveMix(site,{x:2,z:-15},0,false).gain>voice.gain);
  const open=naveMix(site,{x:3,z:1},0,false);
  site.open=0;
  const shut=naveMix(site,{x:3,z:1},0,false);
  assert.ok(shut.gain<open.gain&&shut.cutoff<open.cutoff);
  assert.equal(naveMix(site,{x:3,z:30},0,false).gain,0);
});

const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.name+' · 16 phòng, đổi tầng, giờ đóng và rời giáo xứ',()=>{
  const p={},car={onFoot:p,datClock:0};
  function visit(h,r,hour){
    Object.assign(p,{x:h.x+r.side*5,z:h.z+r.z,upperHouse:r.level?h.key:undefined});
    car.datStartedAt=Date.UTC(2026,11,21,hour-7,community(site).delay+2)-car.datClock*90000;
    stepParish(route,car,.02);
    return car.roomVisit;
  }
  const hours=[[8,8,9,10,8,9,9,8],[8,6,8,10,8,8,5,8]];
  for(const [i,h] of site.houses.entries())for(const [n,r] of h.rooms.entries()){
    const v=visit(h,r,hours[i][n]);
    assert.equal(v.room,r);
    const act=a=>assert.ok(roomAction(car,v,a));
    act('join');
    if(r.type==='choir'){
      const mix=pianoMix(car);
      assert.ok(mix.gain>0);
      act(2);assert.ok(v.hint);
      for(const note of phrase)act(note);
      assert.equal(v.phase,'done');
      p.upperHouse=undefined;
      stepParish(route,car,.02);
      assert.ok(pianoMix(car).gain<mix.gain);
    }else if(r.type==='class'){
      act(1-v.plan.answer);assert.ok(v.hint);
      act(v.plan.answer);
    }else{
      for(const step of v.plan.steps){
        act('work');
        assert.ok(!roomAction(car,v,'work'),step);
        car.datClock+=1.7;
        stepParish(route,car,.02);
      }
    }
    assert.equal(v.phase,'done');
    assert.ok(!visit(h,r,23));
    assert.ok(!roomAction(car,v,'join'));
    assert.ok(!pianoMix(car));
  }
  visit(site.houses[0],site.houses[0].rooms[6],9);
  p.x=1e5;
  stepParish(route,car,.02);
  assert.ok(!car.roomVisit&&!car.roomActivity&&!car.rehearsal);
});
