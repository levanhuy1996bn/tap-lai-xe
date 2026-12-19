import test from 'node:test';
import assert from 'node:assert/strict';
import {Float32BufferAttribute} from 'three';
import {recordDent,deformPanel,panelContact} from '../src/game/body-damage.js';
import {composePhoto,photoCrop,compositions} from '../src/game/photo.js';
import {rectangleFootprint} from '../src/driving.js';

const car={x:0,z:0,yaw:0,vehicle:{body:{halfWidth:1,front:-3,rear:1}}};
test('Góc máy giữ thời tiết và khung ảnh cắt cân giữa',()=>{
  const photo={weather:'rain',hour:8};
  for(const id of Object.keys(compositions)){
    const p=composePhoto(car,photo,id);
    assert.equal(p.weather,'rain');
    assert.equal(p.hour,8);
    assert.ok(p.orbit>=0&&p.orbit<360);
  }
  assert.deepEqual(photoCrop(1280,800,1),[240,0,800,800]);
  assert.deepEqual(photoCrop(800,1280,2),[0,440,800,400]);
});
test('Điểm va chạm theo hướng xe, nhiều cú va cùng chỗ cộng dồn',()=>{
  const c={...car,yaw:Math.PI/2,hitSide:'front',damage:15};
  const post=rectangleFootprint(-3,0.6,0,.1,.1);
  assert.ok(Math.abs(panelContact(c,post,'front').x+.6)<.001);
  recordDent(c,post,0);
  c.damage=25;
  recordDent(c,post,15);
  assert.equal(c.dents[0].severity,25);
  c.damage=35;c.hitSide='left';
  recordDent(c,null,25);
  assert.equal(c.dents.length,2);
  const points=new Float32BufferAttribute([-1,.68,-1,1,.68,-1],3);
  deformPanel(points,c.dents[1]);
  assert.ok(points.getX(0)>-1);
  assert.equal(points.getX(1),1);
  recordDent(c,null,0);
  assert.equal(c.dents.length,1);
});
