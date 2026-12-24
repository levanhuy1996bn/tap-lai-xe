import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COURSES, courseForVehicle } from '../src/courses.js';
import { moveTouchSteering } from '../src/drive-controls.js';
import { steeringWheelRange } from '../src/driving-settings.js';
import { advance, newSession, shift } from '../src/driving.js';
import { DEFAULT_VEHICLE, DAT_REGISTERED_VEHICLES, DAT_TRAINING_VEHICLES, SELECTABLE_VEHICLES, VEHICLES } from '../src/vehicles.js';
import { DAT_CARS } from '../src/dat-vehicle-types.js';
import { cabinGearPose } from '../src/cabin-gear-motion.js';

test('retired models can resume DAT while only current models are available for new drives and traffic', () => {
  for (const id of ['sedan', 'hatchback']) {
    assert.ok(DAT_REGISTERED_VEHICLES.some(vehicle => vehicle.id === id));
    for (const catalogue of [DAT_TRAINING_VEHICLES, SELECTABLE_VEHICLES, DAT_CARS]) {
      assert.ok(!catalogue.some(vehicle => vehicle.id === id));
    }
  }
  assert.ok(!SELECTABLE_VEHICLES.some(vehicle => vehicle.design === 'vfe34'));
  const electricModels = ['vf5', 'vf3'];
  for (const id of electricModels) {
    const model = SELECTABLE_VEHICLES.find(vehicle => vehicle.id === id);
    assert.equal(model.motor, 'electric');
    assert.ok(DAT_CARS.some(vehicle => vehicle.id === id));
  }
  assert.ok(DAT_TRAINING_VEHICLES.some(vehicle => vehicle.id === 'electric' && vehicle.design === 'vf5'));
});

test('electronic stalks return to centre while rotary and mechanical selectors retain their position', () => {
  for (const kind of ['bmw', 'glc', 'vf3']) {
    assert.ok(cabinGearPose(kind, 'P', 'R', .5).tilt > 0);
    assert.ok(cabinGearPose(kind, 'R', 'D', .5).tilt < 0);
    assert.ok(Math.abs(cabinGearPose(kind, 'P', 'R', 1).tilt) < .001);
    assert.equal(cabinGearPose(kind, 'D', 'P', .5).press, 1);
  }
  assert.ok(cabinGearPose('vf5', 'N', 'D', 1).tilt < 0);
  assert.equal(cabinGearPose('vf5', 'D', 'P', .5).press, 0);
  assert.ok(cabinGearPose('volvo', 'N', 'D', 1).tilt > 0);
});

test('the manual lever crosses neutral before moving into another gate', () => {
  const before = cabinGearPose('manual', '2', '3', 0);
  const neutral = cabinGearPose('manual', '2', '3', .5);
  const after = cabinGearPose('manual', '2', '3', 1);
  assert.ok(before.lateral < 0 && before.tilt > 0);
  assert.equal(neutral.tilt, 0);
  assert.equal(after.lateral, 0);
  assert.ok(after.tilt < 0);
});

test('vehicle geometry drives the parking guides and aligns the right tires in the same wheel track', () => {
  for (const vehicle of VEHICLES) {
    const vertical = courseForVehicle(COURSES['ghep-doc'], vehicle);
    const parallel = courseForVehicle(COURSES['ghep-ngang'], vehicle);
    const track = courseForVehicle(COURSES['vet-banh'], vehicle);
    const radius = vehicle.wheelbase / Math.tan(vehicle.steerLimit);

    assert.ok(Math.abs(vertical.staging.x - vertical.focus.x - radius) < 1e-10);
    assert.ok(Math.abs(parallel.turn.z - (parallel.staging.z + (parallel.zone.top + parallel.zone.bottom) / 2) / 2) < 1e-10);
    assert.ok(Math.abs(track.axis + vehicle.tireOffset - (track.zone.top + track.zone.bottom) / 2) < 1e-10);
    assert.equal(vehicle.tires.filter(tire => tire.front).length, 2);
    assert.ok(vehicle.tires.every(tire => tire.z === -vehicle.wheelbase || tire.z === 0));
    assert.deepEqual(vertical.zone, COURSES['ghep-doc'].zone);
  }
});

test('the ignition and steering return affect driving input', () => {
  const car = newSession(COURSES['ghep-doc'], undefined, DEFAULT_VEHICLE);
  shift(car, 'D');
  car.engineOn = false;
  const dt = 1 / 120;
  for (let frame = 0; frame < 60; frame++) advance(car, { throttle: true }, dt);
  assert.equal(car.speed, 0);
  car.engineOn = true;
  for (let frame = 0; frame < 25; frame++) advance(car, { throttle: true, left: true }, dt);
  assert.ok(car.speed > 0);
  const retained = car.steer;
  advance(car, { steeringReturn: false }, dt);
  assert.equal(car.steer, retained);
  advance(car, { steeringReturn: true }, dt);
  assert.ok(Math.abs(car.steer) < Math.abs(retained));
});

test('digital steering starts gently, reaches full lock when held, and eases back to center', () => {
  const car = newSession(undefined, undefined, DEFAULT_VEHICLE);
  const dt = 1 / 120;
  const input = { progressiveSteering: true, right: true };
  function step(count, controls = input) {
    for (let i = 0; i < count; i++) advance(car, controls, dt);
  }

  step(12);
  const shortPress = car.steer;
  assert.ok(shortPress > 0 && shortPress < car.vehicle.steerLimit * .08);
  step(12);
  assert.ok(car.steer - shortPress > shortPress * 2);
  step(120);
  assert.ok(car.steer < car.vehicle.steerLimit);
  step(60);
  assert.equal(car.steer, car.vehicle.steerLimit);

  step(12, { progressiveSteering: true, steeringReturn: false });
  assert.equal(car.steer, car.vehicle.steerLimit);
  step(12, { progressiveSteering: true });
  assert.ok(car.steer < car.vehicle.steerLimit && car.steer > car.vehicle.steerLimit * .92);
  step(120, { progressiveSteering: true });
  assert.equal(car.steer, 0);

  step(24, { ...input, analogSteering: true, right: .5 });
  assert.equal(car.steer, car.vehicle.steerLimit / 2);
});

test('touch steering turns progressively in the direction of the drag', () => {
  const car = newSession(undefined, undefined, DEFAULT_VEHICLE);
  const dt = 1 / 120;
  const angles = [];
  for (const direction of [-1, 1]) {
    const drag = { x: 0, y: 0, deadZone: 10, value: 0, halfRange: Math.PI * 3, previous: null };
    moveTouchSteering(drag, 0, -45);
    const value = moveTouchSteering(drag, 45 * direction, 0);
    const input = { progressiveSteering: true, touchSteering: true, mobileControls: true,
      left: Math.max(0, -value), right: Math.max(0, value) };
    for (let i = 0; i < 12; i++) advance(car, input, dt);
    const earlier = car.steer * direction;
    assert.ok(earlier > 0 && earlier < .03);
    for (let i = 0; i < 60; i++) advance(car, input, dt);
    assert.ok(car.steer * direction > earlier * 3);
    const beforeRelease = Math.abs(car.steer);
    advance(car, { progressiveSteering: true, mobileControls: true }, dt);
    assert.ok(Math.abs(car.steer) < beforeRelease && Math.abs(car.steer) > beforeRelease * .95);
    for (let i = 0; i < 120; i++) advance(car, { progressiveSteering: true, mobileControls: true }, dt);
    assert.equal(car.steer, 0);
    angles.push(earlier);
  }
  assert.equal(angles[0], angles[1]);
});

test('touch steering accumulates full turns, respects its stops and re-anchors across the centre', () => {
  const range = steeringWheelRange(DEFAULT_VEHICLE, { wheelRange: null });
  assert.equal(range, 1404);
  assert.equal(steeringWheelRange(DEFAULT_VEHICLE, { wheelRange: 900 }), 900);
  const drag = { x: 0, y: 0, deadZone: 10, value: 0, halfRange: range * Math.PI / 360, previous: null };
  const rotate = step => moveTouchSteering(drag, Math.sin(step * Math.PI / 12) * 45, -Math.cos(step * Math.PI / 12) * 45);
  rotate(0);
  let previous = 0;
  for (let i = 1; i <= 50; i++) {
    const next = rotate(i);
    assert.ok(next >= previous);
    previous = next;
  }
  assert.equal(drag.value, 1);
  assert.ok(rotate(49) < 1);
  const old = drag.value;
  moveTouchSteering(drag, 1, -2);
  rotate(60);
  assert.equal(drag.value, old);
  for (let i = 59; i >= -48; i--) rotate(i);
  assert.equal(drag.value, -1);
});

test('gallery vehicles have finite steering, acceleration and a driver inside the body',async()=>{
  const {FLEET_GALLERY}=await import('../src/vehicles.js');
  for(const vehicle of FLEET_GALLERY){
    const {body,eye,acceleration,steerLimit,id}=vehicle;
    assert.ok(acceleration>0&&steerLimit>0&&steerLimit<Math.PI/2,id);
    assert.ok(Math.abs(eye[0])<body.halfWidth&&eye[1]>0&&eye[2]>body.front&&eye[2]<body.rear,id);
  }
});
