import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceExam, advanceExamClock, newExam, startExam } from '../src/driving-exam.js';
import { advanceExamTraffic, botInput, newExamTraffic, trafficSnapshot } from '../src/exam-traffic.js';
import { VEHICLES } from '../src/vehicles.js';

const truck = VEHICLES.find(vehicle => vehicle.licence === 'C1');
const dt = 1 / 120;

test('both C1 trucks finish every exercise in order and wait at least two lessons apart', () => {
  const player = newExam({ vehicle: truck, random: () => 0.2 });
  const traffic = newExamTraffic(player.intersection, player.profile);
  const [first, second] = traffic;
  const driver = { exam: player, routeIndex: 0, parkingStep: 'approach' };
  const { route } = player.profile;
  const received = [player, first.exam, second.exam].map(() => new Set());
  let watchedGap = false;
  let sawQueue = false;
  let scoreAtFinish;
  const finishOrder = [];

  startExam(player);
  advanceExamClock(player, 0, 'left');
  for (let tick = 1; tick < 1200 / dt; tick++) {
    if (player.status === 'running') {
      advanceExamClock(player, tick * dt * 1000);
      if (driver.routeIndex !== player.routeIndex) {
        driver.routeIndex = player.routeIndex;
        driver.parkingStep = 'approach';
      }
      const input = botInput(driver, route[player.routeIndex]);
      if (player.hazard && !player.hazard.cleared) Object.assign(input, { throttle: false, brake: true, clutch: 1, hazards: true });
      advanceExam(player, input, dt, traffic.filter(bot => bot.visible).map(bot => bot.exam.car));
    }
    if (player.status === 'passed') scoreAtFinish ??= [player.score, player.elapsed];
    advanceExamTraffic(traffic, player, dt);
    for (const [index, exam] of [player, first.exam, second.exam].entries()) {
      if (exam.status === 'passed' && !finishOrder.includes(index)) finishOrder.push(index);
      if (exam.stage.received) received[index].add(route[exam.routeIndex].lesson);
      if (exam.routeIndex > 0) {
        const previous = route[exam.routeIndex - 1];
        if (previous.kind !== 'link') received[index].add(previous.lesson);
      }
    }

    const states = trafficSnapshot(traffic);
    const stage = route[player.routeIndex];
    const lesson = stage.kind === 'link' ? route[player.routeIndex - 1].lesson : stage.lesson;
    if (player.status === 'running' && first.exam.status === 'running') {
      assert.ok(lesson - states[0].lesson >= 2);
      assert.ok(player.routeIndex > first.exam.routeIndex);
    }
    if (first.exam.status === 'running' && second.exam.status === 'running') {
      watchedGap = true;
      assert.ok(states[0].lesson - states[1].lesson >= 2);
      assert.ok(first.exam.routeIndex > second.exam.routeIndex);
    }
    sawQueue ||= states.some(state => state.holding === 'Chờ xe trước cách 2 bài');
    if (traffic.every(bot => bot.exam.status === 'passed')) break;
  }

  assert.ok(watchedGap);
  assert.ok(sawQueue);
  assert.deepEqual([player.parkingBay, first.exam.parkingBay, second.exam.parkingBay], [1, 2, 3]);
  assert.ok(first.releasedAt >= 20 && second.releasedAt - first.releasedAt >= 20);
  assert.deepEqual(finishOrder, [0, 1, 2], JSON.stringify([player, first.exam, second.exam].map(({ journal }) => journal)));
  assert.deepEqual([player.score, player.elapsed], scoreAtFinish);
  for (const [index, exam] of [player, first.exam, second.exam].entries()) {
    assert.equal(exam.car.vehicle.licence, 'C1');
    assert.equal(exam.status, 'passed', JSON.stringify(exam.journal));
    assert.equal(exam.score, 100, JSON.stringify(exam.journal));
    assert.equal(received[index].size, 10);
  }
});
