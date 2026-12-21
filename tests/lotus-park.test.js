import test from 'node:test';
import assert from 'node:assert/strict';
import {districts,avenueX,inArcade} from '../src/game/lotus-park.js';
import {checkParkVisit} from '../src/game/winter-tickets.js';
import {generateDatExploration} from '../src/dat.js';
import {overlapsFootprint,rectangleFootprint} from '../src/driving.js';

test('Hồ Sen có mười lô riêng và hành lang đi bộ liên tục từ khu tuyết',()=>{
  const lots=districts.flatMap(zone=>zone.lots);
  assert.equal(lots.length,10);
  const pads=lots.map(({x,z,w,d})=>rectangleFootprint(x,z,0,w,d));
  const world=generateDatExploration('ho-sen',['city']);
  const objects=[...world.objects,...world.branchRails].filter(p=>p.footprint&&inArcade(p.x,p.z,12));
  for(const [i,pad] of pads.entries()){
    assert.ok(!pads.slice(i+1).some(q=>overlapsFootprint(pad,q)));
    assert.ok(!objects.some(o=>!['Sàn trò chơi','Quầy vé','Bàn vận hành'].includes(o.name)&&overlapsFootprint(pad,o.footprint)));
    for(const dx of [-9,9])for(const dz of [-12,12]){
      assert.equal(world.heightAt(pad.x+dx,pad.z+dz),0);
      assert.ok(inArcade(pad.x+dx,pad.z+dz));
    }
  }
  for(const r of world.sideRoads)assert.ok(!r.points.some(p=>inArcade(p.x,p.z,3)));
  const car={parkPass:true,onFoot:{}};
  for(let z=320;z<=633;z++){
    const x=z<383?-553:Math.max(avenueX,-553-(z-383)*.65);
    Object.assign(car.onFoot,{x,z});
    checkParkVisit(car);
    assert.ok(car.parkPass,'Mất vé tại '+z);
    const body=rectangleFootprint(x,z,0,1.3,1.3);
    assert.ok(!world.objects.some(o=>o.footprint&&overlapsFootprint(body,o.footprint)),'Vật cản tại '+z);
  }
  car.onFoot.x=-520;
  checkParkVisit(car);
  assert.ok(!car.parkPass);
});

test('Hai trò mỗi khu, ghế về đúng vị trí và không lấn hàng chờ',async()=>{
  const {rides,ridePose,snowPark}=await import('../src/game/winter.js');
  const ids=new Set();
  for(const zone of districts){
    const pair=rides.filter(r=>r.zone===zone);
    assert.equal(pair.length,2);
    for(const r of pair){
      ids.add(r.id);
      const a=ridePose(r.id,0),b=ridePose(r.id,1);
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.001);
      assert.ok(Math.cos(a.yaw-b.yaw)>.999);
      for(let frame=0;frame<=500;frame++){
        const p=ridePose(r.id,frame/500);
        assert.ok(inArcade(snowPark.x+p.x,snowPark.z+p.z));
        assert.ok(Math.abs(p.x-r.x)<7&&p.z>r.z-1&&p.z<r.z+13,r.id);
      }
    }
  }
  assert.equal(ids.size,10);
});
