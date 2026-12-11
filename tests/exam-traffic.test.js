import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, examSignal, newExam, startExam } from '../src/driving-exam.js';
import { EXAM_ROUTE, OTHER_CLASS_ROADS, pathPoint } from '../src/exam-layout.js';
import { advanceExamTraffic, newExamTraffic, trafficSnapshot } from '../src/exam-traffic.js';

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
    assert.equal(bot.exam.score, 100);
    assert.equal(visited[index].size, EXAM_ROUTE.length);
  }
  assert.deepEqual([player.parkingBay, ...traffic.map(bot => bot.exam.parkingBay)], [1, 2, 3]);
  assert.ok(traffic[1].releasedAt - traffic[0].releasedAt >= 20);
  assert.ok(sawRedLight);
  assert.equal(player.score, 100);
  assert.deepEqual(player.journal, []);
});

test('both parking exercises have three separate bays and the other classes have distinct branches', () => {
  const parking = EXAM_ROUTE.filter(stage => stage.bays);
  assert.deepEqual(parking.map(stage => stage.course.id), ['ghep-doc', 'ghep-ngang']);
  for (const stage of parking) {
    assert.deepEqual(stage.bays.map(bay => bay.bay), [1, 2, 3]);
    assert.ok(stage.bays.every((bay, index) => !index || stage.bays[index - 1].zone.right < bay.zone.left));
    assert.ok(stage.bays.every(bay => stage.entry < bay.zone.left && stage.exit > bay.staging.x));
  }
  assert.deepEqual(OTHER_CLASS_ROADS.map(({ section, className }) => [section, className]),
    [['Nối', 'C'], ['S', 'C'], ['Z', 'C'], ['P', 'C']]);
});

test('the four approaches alternate in opposing pairs every 15 seconds', () => {
  const exam = playerWithPermission();
  for (const [millis, seconds, expected] of [
    [0, 15, ['red', 'green', 'red', 'green']],
    [14999, 1, ['red', 'green', 'red', 'green']],
    [15000, 15, ['green', 'red', 'green', 'red']],
    [30000, 15, ['red', 'green', 'red', 'green']],
  ]) {
    advanceExamClock(exam, millis);
    const lights = [1, 2, 3, 4].map(pass => examSignal(exam, pass));
    assert.deepEqual(lights.map(light => light.color), expected);
    assert.ok(lights.every(light => light.seconds === seconds));
  }
});

test('a bot waits before an occupied parking bay and resumes once it is clear', () => {
  const player = playerWithPermission();
  const traffic = newExamTraffic();
  const [bot] = traffic;
  const parkingIndex = EXAM_ROUTE.findIndex(stage => stage.course?.id === 'ghep-doc');
  const connector = EXAM_ROUTE[parkingIndex - 1];
  const waitingPoint = pathPoint(connector, connector.length - 3.8);
  const occupiedPoint = pathPoint(EXAM_ROUTE[parkingIndex], 7);

  player.elapsed = 10;
  player.routeIndex = parkingIndex;
  player.parkingBay = bot.exam.parkingBay;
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
