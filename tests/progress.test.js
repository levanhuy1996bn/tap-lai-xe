import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgressStore, HISTORY_PREFIX, readHistory, STUDY_PREFIX } from '../src/progress.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}

test('legacy progress stays with guests until they import it, without replacing account answers', () => {
  const storage = memoryStorage({ 'truong-lai-ao:B-2262-2025:study': '{"1":1,"2":0}' });
  const guest = createProgressStore(storage);
  const first = createProgressStore(storage, 'first');
  const second = createProgressStore(storage, 'second');
  assert.equal(Object.keys(first.getSnapshot()).length, 0);
  first.save([[STUDY_PREFIX + '1', 0]]);
  assert.equal(first.importMissing(guest.getSnapshot()), 1);
  assert.equal(first.getSnapshot()[STUDY_PREFIX + '1'].value, 0);
  assert.equal(guest.getSnapshot()[STUDY_PREFIX + '1'].value, 1);
  assert.equal(first.getPending().length, 2);
  assert.deepEqual(second.getSnapshot(), {});
});

test('a write made while syncing survives an older acknowledgment and a browser restart', () => {
  const storage = memoryStorage();
  const key = STUDY_PREFIX + '1';
  const store = createProgressStore(storage, 'first');
  store.save([[key, 0]]);
  const uploaded = store.getPending();
  store.save([[key, 2]]);
  store.acceptRemote(uploaded);
  const reopened = createProgressStore(storage, 'first');
  assert.equal(reopened.getPending()[0].value, 2);
  reopened.acceptRemote(reopened.getPending());
  assert.equal(reopened.getPending().length, 0);
  assert.equal(reopened.getSnapshot()[key].value, 2);
});

test('records from another tab survive a local write and history belongs to the correct activity', () => {
  const storage = memoryStorage();
  const left = createProgressStore(storage, 'first');
  const right = createProgressStore(storage, 'first');
  left.save([[HISTORY_PREFIX + 'yard', { date: '2026-12-10T00:00:00Z', kind: 'yard' }]]);
  right.save([[HISTORY_PREFIX + 'road', { date: '2026-12-11T00:00:00Z', kind: 'road' }]]);
  left.refresh('truong-lai-ao:progress:first');
  assert.deepEqual(readHistory(left.getSnapshot()).map(entry => entry.kind), ['road', 'yard']);
  assert.equal(readHistory(left.getSnapshot(), 'yard').length, 1);
});
