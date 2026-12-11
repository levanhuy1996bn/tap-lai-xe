import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recordExam } from '../src/exam-history.js';
import { createProgressStore, HISTORY_PREFIX, THEORY_RESULT } from '../src/progress.js';
import { AUTOMATIC_QUALIFICATION, MANUAL_QUALIFICATION, manualProfileProgress, qualificationProgress, QUALIFICATION_ID } from '../src/qualification.js';
import { BY_ID } from '../src/theory/bank.js';
import { createAttempt, readExams, updateExam } from '../src/theory/exams.js';

function storage() {
  const data = new Map();
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
}

function saveResult(store, id, kind, passed, day, qualification = QUALIFICATION_ID) {
  store.save([[HISTORY_PREFIX + id, {
    kind, qualification, passed, date: `2026-12-${day}T03:00:00.000Z`, points: passed ? 90 : 60,
  }]]);
}

test('qualification unlocks in order and a failed retake cannot erase a saved pass', () => {
  const disk = storage();
  const store = createProgressStore(disk, 'learner-a');
  const read = () => qualificationProgress(store.getSnapshot());
  saveResult(store, 'practice', 'theory', true, '11', 'practice');
  assert.equal(read().next.kind, 'theory');
  assert.deepEqual(read().stages.map(stage => stage.unlocked), [true, false, false]);
  saveResult(store, 'theory', 'theory', true, '11');
  saveResult(store, 'yard-fail', 'yard', false, '11');
  assert.equal(read().next.kind, 'yard');
  assert.equal(read().stages[1].latest.points, 60);
  assert.equal(read().stages[2].unlocked, false);
  saveResult(store, 'yard-pass', 'yard', true, '12');
  saveResult(store, 'yard-fail-2', 'yard', false, '13');
  assert.equal(read().next.kind, 'road');
  assert.equal(read().stages[1].passed.points, 90);
  assert.equal(read().stages[1].latest.points, 60);
  saveResult(store, 'road-pass', 'road', true, '13');
  assert.equal(qualificationProgress(createProgressStore(disk, 'learner-a').getSnapshot()).completed, true);
  assert.equal(qualificationProgress(createProgressStore(disk, 'learner-b').getSnapshot()).completed, false);
  assert.equal(store.getPending().length, 6);
});

test('driving history credits only hạng B runs started from the qualification', () => {
  const store = createProgressStore(storage(), 'learner');
  const run = { status: 'passed', score: 92, elapsed: 60, journal: [], car: { vehicle: { label: 'Xforce' } } };
  recordExam(store, run, {}, 'yard');
  recordExam(store, { ...run, car: { vehicle: { label: 'Xe tải', licence: 'C1' } } }, {}, 'yard', true);
  assert.equal(qualificationProgress(store.getSnapshot()).stages[1].passed, null);
  recordExam(store, run, {}, 'yard', true);
  assert.equal(qualificationProgress(store.getSnapshot()).stages[1].passed.points, 92);
  assert.equal(qualificationProgress(store.getSnapshot()).stages[2].unlocked, false);
});

test('qualification theory can resume and submit without replacing a practice attempt', () => {
  const disk = storage();
  const account = 'theory-learner';
  const startedAt = Date.parse('2026-12-11T03:00:00.000Z');
  let store = createProgressStore(disk, account);
  const practice = createAttempt(1, startedAt - 1000);
  const attempt = createAttempt(null, startedAt);
  updateExam(store, { type: 'start', attempt: practice }, false);
  updateExam(store, { type: 'start', attempt }, true);
  store = createProgressStore(disk, account);
  assert.equal(readExams(store.getSnapshot(), true).attempt.key, attempt.key);

  const submit = { type: 'submit', key: attempt.key, now: startedAt + 1000 };
  updateExam(store, submit, true);
  assert.equal(qualificationProgress(store.getSnapshot()).next.kind, 'theory');
  attempt.ids.forEach((id, position) => {
    updateExam(store, { type: 'position', key: attempt.key, position }, true);
    updateExam(store, { type: 'answer', key: attempt.key, option: BY_ID.get(id).answer, now: startedAt + 500 }, true);
  });
  updateExam(store, submit, true);
  updateExam(store, submit, true);
  assert.equal(readExams(store.getSnapshot(), false).attempt.key, practice.key);
  assert.equal(store.getSnapshot()[THEORY_RESULT + 'random'], undefined);
  const history = Object.keys(store.getSnapshot()).filter(key => key.startsWith(HISTORY_PREFIX));
  assert.equal(history.length, 1);
  const progress = qualificationProgress(store.getSnapshot());
  assert.equal(progress.stages[0].passed.points, 30);
  assert.equal(progress.next.kind, 'yard');
});

test('manual profile uses both DAT thresholds and retains an existing profile', () => {
  const targets = { automatic: 710_000, manual: 810_000 };
  const ready = { automatic_passed: true, automatic: 710_000, manual: 810_000 };
  assert.equal(manualProfileProgress({ ...ready, automatic: 709_999 }, targets).canEnroll, false);
  assert.equal(manualProfileProgress({ ...ready, automatic_passed: false }, targets).canEnroll, false);
  assert.equal(manualProfileProgress(ready, targets).canEnroll, true);
  assert.equal(manualProfileProgress(ready, targets).examOpen, false);
  assert.equal(manualProfileProgress({ ...ready, already_manual: true }, targets).canEnroll, false);
  const enrolled = { ...ready, enrolled_at: '2026-12-11T04:00:00Z' };
  assert.equal(manualProfileProgress({ ...enrolled, manual: 809_999 }, targets).examOpen, false);
  assert.equal(manualProfileProgress(enrolled, targets).examOpen, true);
  assert.equal(manualProfileProgress(enrolled, targets).canEnroll, false);
});

test('automatic supplemental attempts accept old vehicle labels and keep manual training results separate', () => {
  const store = createProgressStore(storage(), 'learner');
  const run = (vehicle, passed = true) => ({ status: passed ? 'passed' : 'failed', score: passed ? 90 : 70,
    elapsed: 60, journal: [], car: { vehicle } });
  const automatic = { id: 'xforce', label: 'Mitsubishi Xforce Ultimate' };
  const manual = { id: 'manual', label: 'Sedan xanh đậm', transmission: 'manual' };

  saveResult(store, 'base-theory', 'theory', true, '11');
  store.save([[HISTORY_PREFIX + 'old-auto-yard', { kind: 'yard', qualification: QUALIFICATION_ID, passed: true,
    vehicle: 'Sedan bạc', points: 91, date: '2026-12-11T03:00:00Z' }]]);
  recordExam(store, run(manual), {}, 'road', true);
  assert.equal(qualificationProgress(store.getSnapshot()).completed, true);
  assert.equal(qualificationProgress(store.getSnapshot(), AUTOMATIC_QUALIFICATION).next.kind, 'road');
  recordExam(store, run(automatic), {}, 'road', AUTOMATIC_QUALIFICATION);
  assert.equal(qualificationProgress(store.getSnapshot(), AUTOMATIC_QUALIFICATION).completed, true);
  assert.equal(qualificationProgress(store.getSnapshot(), MANUAL_QUALIFICATION).next.kind, 'theory');

  const now = Date.parse('2026-12-11T03:00:00Z');
  const attempt = createAttempt(null, now);
  updateExam(store, { type: 'start', attempt }, MANUAL_QUALIFICATION);
  assert.equal(readExams(store.getSnapshot(), MANUAL_QUALIFICATION).attempt.key, attempt.key);
  assert.equal(readExams(store.getSnapshot(), true).attempt, null);

  saveResult(store, 'manual-theory', 'theory', true, '11', MANUAL_QUALIFICATION.id);
  recordExam(store, run(automatic), {}, 'yard', MANUAL_QUALIFICATION);
  assert.equal(qualificationProgress(store.getSnapshot(), MANUAL_QUALIFICATION).next.kind, 'yard');
  recordExam(store, run(manual), {}, 'yard', MANUAL_QUALIFICATION);
  assert.equal(qualificationProgress(store.getSnapshot(), MANUAL_QUALIFICATION).next.kind, 'road');
  recordExam(store, run(manual), {}, 'road', MANUAL_QUALIFICATION);
  assert.equal(qualificationProgress(store.getSnapshot(), MANUAL_QUALIFICATION).completed, true);
});
