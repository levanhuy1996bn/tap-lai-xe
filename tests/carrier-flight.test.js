import test from 'node:test';
import {PerspectiveCamera,Vector3} from 'three';
import assert from 'node:assert/strict';
import {flight,stepFlight,command} from '../src/game/carrier-flight.js';

function until(f,phase,keys=new Set()){
  for(let i=0;i<6000&&f.phase!==phase&&f.phase!=='failed';i++)stepFlight(f,keys,1/60);
  assert.equal(f.phase,phase,f.reason||f.phase);
}
for(const fps of [20,60,120]){
  test('đáp, đảo hướng, neo theo boong và về Hải Minh ở '+fps+' FPS',()=>{
    const f=flight(),keys=new Set();
    command(f,'start');
    const last=f.eye.clone(),look=f.aim.clone().sub(last).normalize(),dir=look.clone();
    const camera=new PerspectiveCamera(57,390/844,1,3200),ndc=new Vector3();
    let maxAngle=0,drift=0,peak=0,parked=0,x;
    for(let i=0;i<fps*90&&f.phase!=='done';i++){
      if(f.phase==='roll'||f.phase==='runway')f.brake=true;
      if(f.phase==='parked'){
        if(!parked)x=f.local.x;
        parked++;
        drift=Math.max(drift,Math.abs(x-f.local.x));
        if(parked>=fps*5)command(f,'launch');
      }
      if(f.phase==='launch')command(f,'rotate');
      f.turn=Math.floor(i/(fps*4))%2?1:-1;
      stepFlight(f,keys,1/fps);
      camera.position.copy(f.eye);camera.lookAt(f.aim);camera.updateMatrixWorld();
      ndc.copy(f.pos).project(camera);
      assert.ok(Math.abs(ndc.x)<.7&&Math.abs(ndc.y)<.65&&ndc.z<1,'Máy bay ngoài khung dọc');
      peak=Math.max(peak,f.eye.distanceTo(last)*fps);
      dir.copy(f.aim).sub(f.eye).normalize();
      maxAngle=Math.max(maxAngle,dir.angleTo(look)*fps);
      last.copy(f.eye);look.copy(dir);
      assert.notEqual(f.phase,'failed',f.reason);
    }
    assert.equal(f.phase,'done');
    assert.ok(parked>=fps*5&&drift<1e-9&&f.deckError<1e-9);
    assert.ok(peak<45&&maxAngle<.6,JSON.stringify({peak,maxAngle}));
    assert.ok(Math.abs(f.touch.z+1)<1&&Math.abs(f.touch.sink)<3.3);
    console.log({fps,peak,maxAngle,drift,deckError:f.deckError});
  });
}
test('không phanh, không nâng mũi hoặc đáp sai đều trượt bài',()=>{
  for(const failure of ['brake','rotate','side','high','low']){
    const f=flight();
    command(f,'start');
    if(['brake','rotate'].includes(failure)){
      until(f,'roll');
      if(failure==='rotate'){
        f.brake=true;until(f,'parked');
        command(f,'launch');command(f,'rotate');
        assert.equal(f.phase,'launch');
      }
    }
    until(f,'failed',new Set([{side:'right',high:'up',low:'down'}[failure]]));
    assert.ok(f.reason);
  }
});
test('tạm dừng giữ cả camera và tàu, bay thủ công trên tuyến thẳng',()=>{
  const f=flight(),keys=new Set();
  f.paused=true;command(f,'start');assert.equal(f.phase,'ready');
  f.paused=false;f.turn=0;f.assist=false;command(f,'start');
  stepFlight(f,keys,3);
  const before=JSON.stringify(f);
  f.paused=true;stepFlight(f,keys,4);
  f.paused=false;assert.equal(JSON.stringify(f),before);
  until(f,'roll');
});
