import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceBoat,stepHelm,helmCommand,mooring,blockedBoat} from '../src/game/harbor-helm.js';

function cruise(kind){
  const b=practiceBoat(kind);
  helmCommand(b,'cast');
  helmCommand(b,'up');
  return b;
}
for(const kind of ['motor','passenger']){
  test(kind+' · rời cầu, đảo lực đẩy, hãm và neo lại',()=>{
    const b=cruise(kind);
    const [out,reverse,stop]=kind==='motor'?[5.4,8.8,3.4]:[4.6,8.2,3.8];
    stepHelm(b,out);
    helmCommand(b,'moor');
    assert.ok(!b.docked);
    helmCommand(b,'down');helmCommand(b,'down');
    stepHelm(b,.1);
    assert.ok(b.speed>0);
    stepHelm(b,reverse-.1);
    assert.ok(b.speed<0);
    helmCommand(b,'up');helmCommand(b,'up');
    stepHelm(b,stop);
    helmCommand(b,'neutral');
    stepHelm(b,3);
    assert.ok(mooring(b).ready);
    helmCommand(b,'moor');
    assert.ok(b.docked);
    const {x,z}=b;
    stepHelm(b,90);
    assert.deepEqual([b.x,b.z],[x,z]);
  });
  test(kind+' · cả hai vị trí neo và các điều kiện cập bến',()=>{
    const b=practiceBoat(kind);
    helmCommand(b,'cast');
    b.x=45-b.x;
    assert.equal(mooring(b).index,1);
    assert.ok(mooring(b).ready);
    for(const patch of [{yaw:.3},{speed:.8},{z:39},{throttle:1},{engine:.45},{spin:.09},{sway:-.6}]){
      const bad={...b,...patch};
      helmCommand(bad,'moor');
      assert.ok(!bad.docked);
    }
    helmCommand(b,'moor');
    assert.equal(b.berth,1);
  });
  test(kind+' · dòng trôi, sóng, quay và dừng mô phỏng',()=>{
    const b=practiceBoat(kind);
    Object.assign(b,{x:110,z:98});
    helmCommand(b,'cast');stepHelm(b,2);
    assert.ok(b.x>110.6&&Math.abs(b.heave)>.01&&b.pitch!==0);
    helmCommand(b,'up');helmCommand(b,'left');
    stepHelm(b,5);
    assert.ok(b.spin>0&&b.yaw>0&&b.roll!==0);
    helmCommand(b,'center');helmCommand(b,'neutral');
    const speed=b.speed;
    stepHelm(b,.1);
    assert.ok(b.speed>speed*.9);
    helmCommand(b,'pause');
    const paused={...b};stepHelm(b,30);
    assert.deepEqual(b,paused);
    for(const index of [1,2,0]){helmCommand(b,'view');assert.equal(b.view,index)}
  });
  test(kind+' · không xuyên đê, bến, tàu hàng hay phao',()=>{
    const b=cruise(kind);
    for(const [x,z] of [[100,20],[200,28],[73,175],[50,156],[0,24],[250,25],[-10,30],[310,140]])
      assert.ok(blockedBoat(b,x,z,0));
    Object.assign(b,{z:125,x:30,speed:10});
    stepHelm(b,4);
    assert.ok(b.z<152-b.spec.length/2);
    assert.equal(b.throttle,0);
    assert.equal(b.speed,0);
  });
}
test('Tàu khách tăng tốc và quay chậm hơn tàu máy nhỏ',()=>{
  const [a,b]=['motor','passenger'].map(kind=>{
    const boat=cruise(kind);
    Object.assign(boat,{x:90,z:88});
    helmCommand(boat,'right');
    stepHelm(boat,4);
    return boat;
  });
  assert.ok(a.speed>b.speed&&a.yaw<b.yaw&&b.yaw<0);
});
test('Có thể lùi khi dòng ép thân tàu vào cạnh đê',()=>{
  const b=practiceBoat('motor');
  Object.assign(b,{docked:false,x:132-b.spec.beam/2-.151,z:156});
  helmCommand(b,'down');stepHelm(b,2);
  assert.ok(b.speed<-.4&&b.z<155.5);
  assert.ok(!blockedBoat(b,b.x,b.z,b.yaw));
});
