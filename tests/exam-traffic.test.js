import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, examSignal, newExam, startExam } from '../src/driving-exam.js';
import { EXAM_ROUTE, examProfile, pathPoint, pointDistance, toWorld } from '../src/exam-layout.js';
import { advanceExamTraffic, newExamTraffic, trafficSnapshot } from '../src/exam-traffic.js';
import { DEFAULT_VEHICLE } from '../src/vehicles.js';

const dt = 1 / 120;

function playerWithPermission() {
  const player = newExam();
  startExam(player);
  advanceExamClock(player, 0, 'left');
  return player;
}

test('bots wait for the player to leave and each completes all 11 exercises', () => {
  const player = playerWithPermission();
  const traffic = newExamTraffic();
  for (let i = 0; i < 22 / dt; i++) {
    player.elapsed = i * dt;
    advanceExamTraffic(traffic, player, dt);
  }
  assert.ok(traffic.every(bot => bot.exam.status === 'ready'));

  Object.assign(player.car, { x: -90, z: 45 });
  advanceExamTraffic(traffic, player, dt);
  assert.ok(traffic.every(bot => bot.exam.status === 'ready'));

  player.routeIndex = EXAM_ROUTE.findIndex(stage => stage.kind === 'finish');
  const visited = traffic.map(() => new Set());
  let sawRedLight = false;
  for (let i = 22 / dt; i < 820 / dt; i++) {
    player.elapsed = i * dt;
    if (player.elapsed >= 315) player.status = 'passed';
    advanceExamTraffic(traffic, player, dt);
    traffic.forEach((bot, index) => {
      if (bot.visible) visited[index].add(bot.exam.routeIndex);
    });
    const [first, second] = trafficSnapshot(traffic);
    if (first.status === 'running' && second.status === 'running') {
      assert.ok(first.lesson - second.lesson >= 2);
      assert.ok(traffic[0].exam.routeIndex > traffic[1].exam.routeIndex);
    }
    sawRedLight ||= traffic.some(bot => {
      const pass = EXAM_ROUTE[bot.exam.routeIndex].pass;
      return bot.visible && pass && examSignal(bot.exam, pass).color === 'red';
    });
    if (traffic.every(bot => bot.exam.status === 'passed')) break;
  }
  for (const [index, bot] of traffic.entries()) {
    assert.equal(bot.exam.status, 'passed', JSON.stringify(bot.exam.journal));
    assert.equal(bot.exam.score, 100, JSON.stringify(bot.exam.journal));
    assert.equal(visited[index].size, EXAM_ROUTE.length);
  }
  assert.deepEqual([player.parkingBay, ...traffic.map(bot => bot.exam.parkingBay)], [1, 2, 3]);
  assert.ok(traffic[1].releasedAt - traffic[0].releasedAt >= 20);
  assert.ok(sawRedLight);
  assert.equal(player.score, 100);
  assert.deepEqual(player.journal, []);
});

test('vertical parking has two separate B sites and one C1 site', () => {
  const routes = [examProfile({ licence: 'B' }, 1).route, examProfile({ licence: 'B' }, 2).route,
    examProfile({ licence: 'C1' }).route];
  const sites = routes.map(route => route.find(stage => stage.site));
  const [b1, b2, c1] = sites;
  assert.ok(b1.frame.x < c1.frame.x / examProfile({ licence: 'C1' }).scale);
  assert.ok(b2.bays[0].zone.left - b2.mouth < 17);
  assert.equal(b2.entryMark, b2.entry);
  assert.ok(b2.entryMark - b2.mouth < 2);
  assert.ok(c1.apron.bottom - c1.apron.top > b1.apron.bottom - b1.apron.top + 2);
  for (const site of sites) {
    const zone = site.bays[0].zone;
    assert.ok(Math.abs(zone.bottom - zone.top - (site === c1 ? 6.92 : 5.39)) < 1e-6);
    assert.ok(Math.abs(zone.right - zone.left - (site === c1 ? 2.65 : 2.41)) < 1e-6);
  }
  for (const [index, stage] of sites.entries()) {
    const route = routes[index];
    const exit = route[route.indexOf(stage) + 1];
    assert.ok(stage.returnThroughEntry);
    const { left, right, top, bottom } = stage.bays[0].zone;
    assert.ok(Math.abs(stage.apron.bottom - top) < 1e-7);
    if (stage.licence === 'B') {
      const ratio = (stage.apron.bottom - stage.apron.top) / (DEFAULT_VEHICLE.body.halfWidth * 2);
      assert.ok(ratio > 3.4 && ratio < 3.6);
    }
    const mouth = pathPoint(stage, 0);
    const bay = toWorld(stage.frame, (left + right) / 2, (top + bottom) / 2);
    const across = (bay.z - mouth.z) * Math.cos(mouth.angle) - (bay.x - mouth.x) * Math.sin(mouth.angle);
    assert.ok(across < 0);
    assert.ok(pointDistance(pathPoint(stage, 0), pathPoint(exit, 0)) < .001);
    assert.ok(Math.cos(pathPoint(stage, 0).angle - pathPoint(exit, 0).angle) < -.99);
  }
  assert.deepEqual(sites.map(stage => [stage.site, stage.bays.length]), [['B1', 1], ['B2', 1], ['C1', 1]]);
  for (const [index, stage] of sites.entries()) {
    assert.ok(sites.slice(index + 1).every(other => pointDistance(stage.frame, other.frame) > 12));
  }
  const crossingIndex = EXAM_ROUTE.findIndex(stage => stage.pass === 2);
  const [crossing, firstTurn, parking] = EXAM_ROUTE.slice(crossingIndex, crossingIndex + 3);
  assert.equal(parking, b1);
  assert.ok(firstTurn.length < 32);
  assert.ok(pointDistance(pathPoint(crossing, crossing.length), pathPoint(firstTurn, 0)) < 0.01);
  assert.ok(pointDistance(pathPoint(firstTurn, firstTurn.length), pathPoint(b1, 0)) < 0.01);

  const parallel = EXAM_ROUTE.find(stage => stage.course?.id === 'ghep-ngang');
  assert.deepEqual(parallel.bays.map(bay => bay.bay), [1, 2, 3]);
  assert.ok(parallel.bays.every((bay, index) => !index || parallel.bays[index - 1].zone.right < bay.zone.left));
});

test('the four approaches alternate in opposing pairs every 15 seconds', () => {
  const exam = playerWithPermission();
  for (const [millis, seconds, expected] of [
    [0, 15, ['red', 'green', 'red', 'green']],
    [12000, 3, ['red', 'amber', 'red', 'amber']],
    [14999, 1, ['red', 'amber', 'red', 'amber']],
    [15000, 15, ['green', 'red', 'green', 'red']],
    [27000, 3, ['amber', 'red', 'amber', 'red']],
    [30000, 15, ['red', 'green', 'red', 'green']],
  ]) {
    advanceExamClock(exam, millis);
    const lights = [1, 2, 3, 4].map(pass => examSignal(exam, pass));
    assert.deepEqual(lights.map(light => light.color), expected);
    assert.ok(lights.every(light => light.seconds === (light.color === 'green' ? seconds - 3 : seconds)));
  }
});

test('a bot waits before an occupied parking bay and resumes once it is clear', () => {
  const player = newExam({ parkingBay: 2 });
  startExam(player);
  advanceExamClock(player, 0, 'left');
  const traffic = newExamTraffic();
  const [bot] = traffic;
  const { route } = player.profile;
  const parkingIndex = route.findIndex(stage => stage.course?.id === 'ghep-doc');
  const connector = route[parkingIndex - 1];
  const waitingPoint = pathPoint(connector, connector.length - 3.8);
  const occupiedPoint = pathPoint(route[parkingIndex], 7);

  player.elapsed = 10;
  player.routeIndex = parkingIndex;
  Object.assign(player.car, occupiedPoint);
  startExam(bot.exam);
  advanceExamClock(bot.exam, 0, 'left');
  bot.exam.routeIndex = parkingIndex - 1;
  bot.exam.stage.progress = connector.length - 5;
  bot.visible = true;
  Object.assign(bot.exam.car, waitingPoint, { yaw: waitingPoint.angle - Math.PI / 2, gear: 'D' });

  advanceExamTraffic(traffic, player, dt);
  assert.equal(bot.holding, 'Chờ ô ghép');
  assert.equal(bot.exam.car.speed, 0);
  assert.equal(bot.time, 0);

  Object.assign(player.car, { x: -90, z: 45 });
  player.routeIndex = EXAM_ROUTE.findIndex(stage => stage.kind === 'speed');
  advanceExamTraffic(traffic, player, dt);
  assert.equal(bot.holding, null);
  assert.ok(bot.exam.car.speed > 0);
});

test('a bot holds before the next exercise without timing out and resumes at a two-lesson gap', () => {
  const player = playerWithPermission();
  const traffic = newExamTraffic();
  const [bot] = traffic;
  const connector = EXAM_ROUTE[1];
  const waitingPoint = pathPoint(connector, connector.length - 3.85);
  player.routeIndex = EXAM_ROUTE.findIndex(stage => stage.course?.stop?.type === 'hill');
  Object.assign(player.car, { x: -20, z: 66 });

  startExam(bot.exam);
  advanceExamClock(bot.exam, 0, 'left');
  bot.exam.routeIndex = 1;
  bot.exam.stage.progress = connector.length - 3.85;
  bot.visible = true;
  Object.assign(bot.exam.car, waitingPoint, { yaw: -waitingPoint.angle - Math.PI / 2, gear: 'D' });

  for (let tick = 0; tick < 100 / dt; tick++) {
    player.elapsed = tick * dt;
    advanceExamTraffic(traffic, player, dt);
  }
  assert.equal(bot.holding, 'Chờ xe trước cách 2 bài');
  assert.equal(bot.exam.status, 'running');
  assert.equal(bot.exam.routeIndex, 1);
  assert.equal(bot.exam.elapsed, 0);
  assert.equal(bot.exam.car.speed, 0);

  player.routeIndex = EXAM_ROUTE.findIndex(stage => stage.course?.id === 'vet-banh');
  advanceExamTraffic(traffic, player, dt);
  assert.equal(bot.holding, null);
  assert.ok(bot.exam.car.speed > 0);
});

test('a player fault only changes the player score', () => {
  const player = playerWithPermission();
  const traffic = newExamTraffic();
  const start = EXAM_ROUTE[0];
  Object.assign(player.car, pathPoint(start, start.entryAt));

  advanceExam(player, { belt: false, signal: 'left' }, dt);
  advanceExamTraffic(traffic, player, dt);

  assert.equal(player.score, 95);
  assert.equal(player.journal[0].label, 'Chưa thắt dây an toàn');
  assert.ok(traffic.every(bot => bot.exam.score === 100 && bot.exam.journal.length === 0));
});
