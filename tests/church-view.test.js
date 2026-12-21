import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches} from '../src/game/churches.js';
import {enclosedNave,easeAngle} from '../src/game/church-view.js';
import {nextRecording} from '../src/game/parish-audio.js';
import {stepParish,serviceAt} from '../src/game/parish.js';

const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.name+' · khung hình và tải trước bài giảng',()=>{
  const {x,z,y}=site;
  const car={onFoot:{x,z:z-10},datStartedAt:Date.UTC(2026,11,24,14),datClock:30};
  const eye={x,y:y+2,z:z-7};
  stepParish(route,car,.02);
  assert.equal(enclosedNave(car,eye),true);
  assert.equal(enclosedNave({...car,photo:true},eye),false);
  assert.equal(enclosedNave(car,{...eye,z:z+1}),false);
  site.open=.01;
  assert.equal(enclosedNave(car,eye),false);
  site.open=0;
  const tracks=site.readings.tracks;
  for(const [index,track] of tracks.entries()){
    car.datClock=track.begin+.1;
    stepParish(route,car,.02);
    const service=serviceAt(site.mass.audio,site.id);
    assert.equal(service.clip,track.clip);
    const next=tracks[index+1];
    assert.equal(nextRecording(site,site.style,service),next?site.style+'-'+next.clip:null);
  }
});
test('Quay theo cung ngắn và độc lập tần số khung hình',()=>{
  function turn(fps){
    let yaw=Math.PI-.2;
    for(let i=0;i<fps;i++)yaw=easeAngle(yaw,-Math.PI+.2,6,1/fps);
    return yaw;
  }
  assert.ok(turn(30)>Math.PI);
  assert.ok(Math.abs(turn(30)-turn(60))<1e-10);
});
