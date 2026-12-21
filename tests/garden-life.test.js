import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches,togglePew} from '../src/game/churches.js';
import {nearGardenSeat,toggleGardenSeat,flock,birdPose} from '../src/game/garden-life.js';
import {gardenMix} from '../src/game/garden-audio.js';
import {walk} from '../src/game/on-foot.js';
import {cityAction} from '../src/game/city-actions.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';

const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · ghế đá, bồ câu và tiếng nước',()=>{
  assert.equal(site.garden.benches.length,24);
  assert.equal(site.garden.pools.length,2);
  for(const b of site.garden.benches){
    const x=site.x+b.x,z=site.z+b.z;
    const p={x,z:z-b.side,yaw:0,moving:true,running:true};
    assert.ok(!site.walls.some(w=>overlapsFootprint(w.footprint,rectangleFootprint(p.x,p.z,0,.48,.48))),JSON.stringify(b));
    assert.equal(toggleGardenSeat(route,p),true);
    assert.equal(p.activity.seat.garden,site.id);
    assert.equal(p.activity.seat.facing,b.side>0?0:Math.PI);
    assert.equal(togglePew(route,p),false);
    assert.equal(cityAction(route,{onFoot:p}),undefined);
    walk(route,{onFoot:p},{throttle:true},.1);
    assert.equal(p.moving,false);
    assert.ok(toggleGardenSeat(route,p));
    assert.ok(!p.activity);
    assert.equal(p.z,z-b.side);
    assert.equal(nearGardenSeat(route,{...p,bike:{}}),undefined);
    assert.equal(nearGardenSeat(route,{...p,carrying:true}),undefined);
  }
  const birds=flock(site);
  assert.equal(birds.length,12);
  for(const b of birds){
    const p={x:b.x-1,z:b.z};
    birdPose(b,p,0);
    const pose=birdPose(b,p,1);
    assert.ok(pose.y>1&&pose.x>b.x);
    assert.equal(birdPose(b,{x:0,z:0},7).y,.26);
  }
  const f=site.garden.pools[1];
  const car={x:site.x+f.x+f.r+1,z:site.z+f.z,yaw:0,datClock:0,datStartedAt:Date.UTC(2026,11,21,3)};
  const near=gardenMix(route,car);
  assert.ok(near.water>.8&&near.pan<0&&near.birds>0);
  car.yaw=Math.PI;
  assert.ok(gardenMix(route,car).pan>0);
  car.datStartedAt=Date.UTC(2026,11,21,15);
  assert.equal(gardenMix(route,car).birds,0);
  car.z+=14;
  assert.ok(gardenMix(route,car).water<near.water);
  assert.equal(gardenMix(route,{...car,x:site.x,z:site.z-6}),undefined);
});
