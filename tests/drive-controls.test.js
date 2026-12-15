import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coldStart, continueDriveShift, driveShortcut, requestDriveShift,
  toggleDriveEngine, toggleDriveHandbrake } from '../src/drive-controls.js';
import { advance, newSession } from '../src/driving.js';

test('turn signals, steering, and gear shortcuts are unambiguous on both transmissions', () => {
  const press = (code, manual = false, shiftKey = false) => driveShortcut({ code, shiftKey }, manual);

  for (const manual of [false, true]) {
    assert.deepEqual(press('Digit1', manual), { signal: 'left' });
    assert.deepEqual(press('Digit2', manual), { signal: 'right' });
    assert.deepEqual(press('Numpad2', manual), { signal: 'right' });
    assert.deepEqual(press('ArrowLeft', manual), { pedal: 'left' });
    assert.deepEqual(press('ArrowRight', manual), { pedal: 'right' });
    assert.deepEqual(press('ArrowDown', manual), {});
    assert.deepEqual(press('Space', manual), { pedal: 'brake' });
    assert.deepEqual(press('KeyS', manual), { pedal: 'brake' });
    assert.deepEqual(press('KeyA', manual), {});
  }
  for (const gear of ['P', 'R', 'N', 'D']) assert.deepEqual(press('Key' + gear), { gear });
  assert.deepEqual(press('KeyD', true), {});
  assert.deepEqual(press('Digit1', true, true), { gear: '1' });
  assert.deepEqual(press('Digit2', true, true), { gear: '2' });
  assert.deepEqual(press('Digit3', true), { gear: '3' });
  assert.deepEqual(press('Digit4'), {});
});

test('cold starts and automatic direction changes require the foot brake', () => {
  const car = coldStart(newSession());
  const brake = { brake: true };
  assert.equal(car.engineOn, false);
  assert.equal(car.handbrake, true);
  assert.equal(car.gear, 'P');
  toggleDriveEngine(car, {});
  assert.match(car.notice, /phanh chân/);
  assert.equal(car.engineOn, false);
  requestDriveShift(car, 'D', brake);
  assert.equal(car.gear, 'P');

  toggleDriveEngine(car, brake);
  assert.equal(car.engineOn, true);
  requestDriveShift(car, 'D', {});
  assert.equal(car.gear, 'P');
  requestDriveShift(car, 'D', brake);
  toggleDriveHandbrake(car, {});
  assert.equal(car.handbrake, true);
  toggleDriveHandbrake(car, brake);
  assert.equal(car.handbrake, false);
  assert.equal(car.gear, 'D');
  requestDriveShift(car, 'R', {});
  assert.equal(car.gear, 'D');

  car.speed = 1;
  const pending = requestDriveShift(car, 'R', brake);
  assert.equal(pending, 'R');
  assert.equal(continueDriveShift(car, pending, {}), null);
  assert.equal(car.gear, 'D');
  const retry = requestDriveShift(car, 'R', brake);
  car.speed = 0;
  assert.equal(continueDriveShift(car, retry, brake), null);
  assert.equal(car.gear, 'R');
});

test('automatic gears creep up to 9 km/h after both brakes are released', () => {
  for (const [gear, direction, progressivePedals] of [['D', 1, false], ['D', 1, true], ['R', -1, false], ['R', -1, true]]) {
    const car = coldStart(newSession({ start: { x: 0, z: 0, yaw: 0 }, lines: [], heightAt: () => 0 },
      { left: -100, right: 100, top: -100, bottom: 100 }));
    const drive = (brake, brakePressure) => {
      const input = { brake, handbrake: car.handbrake };
      if (progressivePedals) input.pedalPressure = { throttle: 0, brake: brakePressure };
      for (let step = 0; step < 480; step++) advance(car, input, 1 / 120);
    };
    const brake = { brake: true };
    toggleDriveEngine(car, brake);
    requestDriveShift(car, gear, brake);
    drive(false, 0);
    assert.equal(car.speed, 0);
    toggleDriveHandbrake(car, brake);
    drive(true, 1);
    assert.equal(car.speed, 0);
    drive(false, 0);
    assert.equal(car.speed * direction * 3.6, 9);
  }
});

test('road reverse accelerates above creep, releases and brakes for both transmissions',()=>{
  for(const manual of [false,true])for(const progressive of [false,true]){
    const car=newSession({start:{x:0,z:0,yaw:0},lines:[],heightAt:()=>0},
      {left:-100,right:100,top:-100,bottom:100});
    car.vehicle={...car.vehicle,transmission:manual?'manual':'automatic'};
    Object.assign(car,{engineOn:true,gear:'R',handbrake:false,clutch:0,speed:-2.5});
    function step(throttle,brake,seconds){
      const input={openRoad:true,driveSpeed:30,throttle,brake};
      if(progressive)input.pedalPressure={throttle:+throttle,brake:+brake};
      for(let n=0;n<seconds*120;n++)advance(car,input,1/120);
    }
    step(true,false,5);
    assert.ok(car.speed<-4.9&&car.speed>=-5,String(car.speed));
    step(false,false,1);
    assert.ok(car.speed>-4.9&&car.speed<0);
    step(false,true,1);
    assert.equal(car.speed,0);
  }
});
