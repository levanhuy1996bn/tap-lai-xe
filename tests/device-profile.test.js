import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceProfile,resolveGraphics} from '../src/game/device-profile.js';
import {loadDrivingSettings} from '../src/driving-settings.js';

test('automatic graphics respects device hints and falls back without browser APIs',()=>{
  assert.equal(deviceProfile({}).quality,'normal');
  const fast={cores:8,memory:8,maxTexture:16384};
  assert.equal(deviceProfile(fast).quality,'high');
  for(const hints of [{maxTexture:4096},{memory:4},{cores:2},{touch:true}]){
    assert.equal(deviceProfile({...fast,...hints}).quality,'low');
  }
  assert.ok(deviceProfile({memory:2}).saver);
  assert.ok(deviceProfile({saveData:true}).saver);
});
test('unplugged battery threshold is reversible and never overwrites manual graphics',()=>{
  const prefs={quality:'ultra',autoGraphics:true,batterySaver:false};
  const hints={battery:{level:.2,charging:false}};
  assert.equal(resolveGraphics(prefs,hints).batterySaver,true);
  assert.equal(resolveGraphics({...prefs,autoGraphics:false},hints).quality,'ultra');
  hints.battery.charging=true;
  assert.equal(resolveGraphics(prefs,hints).batterySaver,false);
  assert.equal(prefs.quality,'ultra');
});
test('existing explicit quality stays manual',t=>{
  globalThis.localStorage={getItem:()=>'{"quality":"high"}'};
  t.after(()=>{delete globalThis.localStorage});
  assert.equal(loadDrivingSettings().autoGraphics,false);
  globalThis.localStorage.getItem=()=>null;
  assert.equal(loadDrivingSettings().autoGraphics,true);
});
