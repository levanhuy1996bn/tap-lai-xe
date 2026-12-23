import {behindClosedDoors,shrineOccluded} from '../src/game/church-view.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {parishView,parishInterval} from '../src/game/parish-view.js';

test('Chọn tần suất theo mép khu sinh hoạt, tách riêng nhà mục vụ',()=>{
  assert.equal(parishInterval(0,-21,true,false),1/30);
  assert.equal(parishInterval(0,12,false,false),0);
  assert.equal(parishInterval(0,45,true,false),1/15);
  assert.equal(parishInterval(0,85,false,false),1/8);
  assert.equal(parishInterval(10,7,true,true),1/30);
  assert.equal(parishInterval(67,0,false,true),1/15);
});
test('Camera quay nhanh, đổi góc, chuyển tầng và lùi thời gian cập nhật ngay',()=>{
  const origin={x:240,z:-500,y:3},eye=new PerspectiveCamera(60,1,.1,120);
  const view=parishView();
  eye.position.set(240,4,-415);
  assert.ok(view.update(eye,origin,1,true,false));
  assert.ok(view.visible(0,-15));
  assert.ok(!view.visible(0,94));
  assert.ok(!view.update(eye,origin,1.01,true,false));
  eye.rotation.y=Math.PI;
  assert.ok(view.update(eye,origin,1.02,true,false));
  assert.ok(!view.visible(0,-15));
  assert.ok(view.visible(0,94));
  eye.zoom=2;eye.updateProjectionMatrix();
  assert.ok(view.update(eye,origin,1.03,true,false));
  eye.position.set(240,8,-505);
  assert.ok(view.update(eye,origin,1.04,true,true));
  assert.ok(view.visible(0,0,4));
  assert.ok(!view.visible(0,0,0));
  assert.ok(view.update(eye,origin,0,true,true));
});

test('Mở cửa, xoay camera vào cung thánh hay chụp ảnh đều khôi phục nội thất',()=>{
  const site={x:3,y:0,z:5,width:7,open:0},car={onFoot:{z:30}},eye={x:3,y:2,z:32};
  assert.ok(behindClosedDoors(site,car,eye));
  assert.ok(!behindClosedDoors(site,{...car,photo:{}},eye));
  assert.ok(!behindClosedDoors(site,car,{...eye,z:-2}));
  assert.ok(!behindClosedDoors(site,car,{...eye,x:15}));
  assert.ok(!behindClosedDoors({...site,open:.01},car,eye));
});

test('Hang đá chỉ ẩn khi tường chắn trọn hình chiếu kể cả lúc mở cửa',()=>{
  const site={x:40,z:200,y:0,width:9.5,style:'anh-sao',open:0};
  const eye={x:40,y:2,z:245};
  assert.ok(shrineOccluded(site,eye));
  assert.ok(!shrineOccluded(site,{...eye,x:51}));
  assert.ok(!shrineOccluded(site,{...eye,z:159}));
  assert.ok(!shrineOccluded(site,{...eye,y:14}));
  assert.ok(shrineOccluded({...site,open:.01},eye));
  const narrow={...site,style:'an-binh',width:7};
  const near={...eye,z:210};
  assert.ok(shrineOccluded(narrow,near));
  assert.ok(!shrineOccluded({...narrow,open:1},near));
  assert.ok(!shrineOccluded({...site,style:'thien-an',width:6},eye));
  assert.ok(!shrineOccluded(site,eye,true));
});
