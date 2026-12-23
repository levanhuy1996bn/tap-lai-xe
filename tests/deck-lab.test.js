import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {deckLab,liftCommand,changeLoad,stepDeck,shipMatrix,platform} from '../src/game/deck-lab.js';
import * as models from '../src/deck-lab-model.js';

test('20 lượt thang khi tàu đổi hướng và gió, sai số dưới 0.001 mm',()=>{
  const s=deckLab(),ship=new Group(),v=new Vector3();
  const children=[new Group(),new Group(),new Group()];
  ship.add(...children);
  for(let i=0;i<20;i++){
    s.turn=i%3-1;s.wind=[0,7,16][i%3];
    assert.ok(liftCommand(s));
    assert.equal(liftCommand(s),false);
    for(let j=0;j<360;j++){
      stepDeck(s,1,1,1/60);
      ship.position.set(s.x,s.y,s.z);
      ship.rotation.set(s.roll,s.heading,s.pitch,'YZX');
      const matrix=shipMatrix(s);
      [s.person,s.plane,{...platform,y:s.lift}].forEach(({x,y,z},k)=>{
        assert.equal(y,s.lift);
        children[k].position.set(x,y,z);
        children[k].getWorldPosition(v);
        assert.ok(v.distanceTo(new Vector3(x,y,z).applyMatrix4(matrix))<1e-6);
      });
    }
    assert.equal(s.lift,i%2?0:-8);
    assert.equal(s.person.x,-42);
  }
  assert.ok(s.heading!==0);
});
test('mép thang, hố trống, tạm dừng và biên boong',()=>{
  const s=deckLab();
  stepDeck(s,-1,0,.85);
  assert.equal(liftCommand(s),false);
  stepDeck(s,-1,0,1);
  assert.ok(liftCommand(s));
  s.paused=true;
  stepDeck(s,0,0,6);
  assert.equal(s.lift,0);
  s.paused=false;
  stepDeck(s,0,0,6);
  stepDeck(s,1,0,4);
  assert.ok(s.person.x<-46);
  assert.equal(s.person.y,0);
  stepDeck(s,-1,0,20);
  assert.ok(s.person.x>=-96);
});
test('kéo máy bay vào khoang rồi nâng riêng người',()=>{
  const s=deckLab();
  liftCommand(s);stepDeck(s,0,0,6);
  s.control='plane';stepDeck(s,1,0,7);
  assert.ok(s.plane.x>-11);
  assert.ok(liftCommand(s));stepDeck(s,0,0,6);
  assert.equal(s.plane.y,-8);
  assert.equal(s.person.y,0);
});
test('tải mô hình hữu hạn và không thêm máy bay đè người',()=>{
  const s=deckLab();
  for(const n of [9,4,0])assert.ok(changeLoad(s,n));
  Object.assign(s.person,{x:0,z:-14});
  assert.equal(changeLoad(s,9),false);
  assert.equal(s.load,0);
  for(const build of Object.values(models)){
    const g=build();
    assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0);
    assert.ok(g.attributes.position.count<15000);
    g.dispose();
  }
});
