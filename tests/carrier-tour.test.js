import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {newTour,advanceTour,navigateTour,shuttlePose,stops,crossing} from '../src/game/carrier-tour.js';
import {quays} from '../src/game/harbor.js';
import {vessels} from '../src/game/harbor-helm.js';

test('khách chỉ lên tàu ở cảng và xuống bến sau đủ hai lượt',()=>{
  const t=newTour();
  assert.equal(navigateTour(t,'return'),false);
  assert.ok(navigateTour(t,'depart'));
  advanceTour(t,crossing/2);
  assert.equal(t.progress,.5);
  assert.equal(navigateTour(t,1),false);
  assert.equal(navigateTour(t,'return'),false);
  advanceTour(t,crossing/2);
  assert.equal(t.phase,'visit');
  assert.equal(navigateTour(t,3),false);
  assert.ok(navigateTour(t,'return'));
  assert.equal(navigateTour(t,0),false);
  advanceTour(t,crossing+1);
  assert.equal(t.phase,'landed');
  assert.equal(t.progress,0);
  assert.equal(navigateTour(t,'depart'),false);
});
test('hai chiều tránh cầu cảng, đê chắn sóng và thân tàu sân bay',()=>{
  const t=newTour(),p=new Vector3(),dir=new Vector3();
  const {beam,length}=vessels.passenger;
  const blocks=[...quays,{x:164,z:364,w:196,d:48}];
  for(const action of ['depart','return']){
    assert.ok(navigateTour(t,action));
    for(let i=0;i<=crossing*60;i++){
      const a=shuttlePose(t,p,dir);
      const w=(Math.abs(Math.sin(a))*length+Math.abs(Math.cos(a))*beam)/2;
      const d=(Math.abs(Math.cos(a))*length+Math.abs(Math.sin(a))*beam)/2;
      for(const b of blocks)assert.ok(Math.abs(p.x-b.x)>w+b.w/2||Math.abs(p.z-b.z)>d+b.d/2,JSON.stringify({p,b}));
      if(i<crossing*60)advanceTour(t,1/60);
    }
  }
  assert.equal(t.phase,'landed');
});
test('đi bộ trong ba vùng an toàn và đổi tầng',()=>{
  const t=newTour();
  navigateTour(t,'depart');advanceTour(t,crossing);
  assert.deepEqual(stops.map(s=>s.y),[-8,0,10]);
  for(const [i,s] of stops.entries()){
    assert.ok(navigateTour(t,i));
    assert.equal(t.x,s.start);
    advanceTour(t,60,-1);
    assert.equal(t.x,s.min);
    advanceTour(t,60,1);
    assert.equal(t.x,s.max);
    advanceTour(t,1,1);
    assert.equal(t.moving,false);
  }
});
