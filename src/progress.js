export const THEORY_VERSION = 'B-2262-2025';
export const STUDY_PREFIX = `study:${THEORY_VERSION}:`;
export const ACTIVE_THEORY = `theory:${THEORY_VERSION}:active`;
export const THEORY_RESULT = `theory:${THEORY_VERSION}:result:`;
export const HISTORY_PREFIX = 'history:';

function read(storage, key, fallback) {
  try { return JSON.parse(storage?.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function legacyRecords(storage) {
  const prefix = `truong-lai-ao:${THEORY_VERSION}:`;
  const study = read(storage, prefix + 'study', {});
  const tests = read(storage, prefix + 'exams', {});
  const history = read(storage, 'truong-lai-ao:exam-history', []);
  const entries = Object.entries(study).filter(([id, answer]) => /^\d{1,3}$/.test(id) && Number.isInteger(answer))
    .map(([id, answer]) => [STUDY_PREFIX + id, answer, 1]);
  if (tests.attempt) entries.push([ACTIVE_THEORY, tests.attempt, tests.attempt.submittedAt ?? tests.attempt.startedAt]);
  for (const [deck, result] of Object.entries(tests.fixedResults ?? {})) entries.push([THEORY_RESULT + deck, result, 1]);
  if (tests.randomResult) entries.push([THEORY_RESULT + 'random', tests.randomResult, 1]);
  if (Array.isArray(history)) history.forEach((entry, i) => {
    if (typeof entry?.vehicle === 'string' && Number.isFinite(Date.parse(entry.date))) {
      entries.push([HISTORY_PREFIX + 'legacy:' + entry.date + ':' + i, { ...entry, kind: 'yard' }, Date.parse(entry.date)]);
    }
  });
  return Object.fromEntries(entries.map(([key, value, time]) => [key, {
    value, time: Number.isFinite(time) ? time : 1, pending: false,
  }]));
}

export function createProgressStore(storage, userId = null) {
  const key = 'truong-lai-ao:progress:' + (userId ?? 'guest');
  const initial = userId ? {} : legacyRecords(storage);
  let records = read(storage, key, initial);
  const listeners = new Set();

  function commit(next, persist = true) {
    records = next;
    if (persist) {
      try { storage?.setItem(key, JSON.stringify(records)); } catch { /* Keep the current browser session usable. */ }
    }
    listeners.forEach(listener => listener());
  }

  function merge(disk) {
    const next = { ...records };
    let changed = false;
    for (const [recordKey, entry] of Object.entries(disk)) {
      const current = next[recordKey];
      if (!current || current.time < entry.time || (current.time === entry.time && current.pending && !entry.pending)) {
        next[recordKey] = entry;
        changed = true;
      }
    }
    return changed ? next : records;
  }

  return {
    getSnapshot: () => records,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    refresh(storageKey) {
      if (storageKey !== key) return;
      const next = merge(read(storage, key, {}));
      if (next !== records) commit(next, false);
    },
    save(entries) {
      if (!entries.length) return;
      const next = { ...merge(read(storage, key, {})) };
      for (const [recordKey, value] of entries) {
        next[recordKey] = { value, time: Math.max(Date.now(), (next[recordKey]?.time ?? 0) + 1), pending: !!userId };
      }
      commit(next);
    },
    importMissing(guest) {
      const next = { ...merge(read(storage, key, {})) };
      let count = 0;
      for (const [recordKey, entry] of Object.entries(guest)) {
        if (Object.hasOwn(next, recordKey)) continue;
        next[recordKey] = { ...entry, pending: !!userId };
        count++;
      }
      if (count) commit(next);
      return count;
    },
    getPending() {
      return Object.entries(records).filter(([, entry]) => entry.pending).map(([record_key, entry]) => ({
        record_key, value: entry.value, changed_at: new Date(entry.time).toISOString(),
      }));
    },
    acceptRemote(rows) {
      const disk = merge(read(storage, key, {}));
      const next = { ...disk };
      let changed = disk !== records;
      for (const row of rows) {
        const time = Date.parse(row.changed_at);
        const previous = next[row.record_key];
        if (previous && (previous.time > time || (previous.time === time && !previous.pending))) continue;
        next[row.record_key] = { value: row.value, time, pending: false };
        changed = true;
      }
      if (changed) commit(next);
    },
  };
}

export function readHistory(records, kind) {
  return Object.entries(records).filter(([key, { value }]) => key.startsWith(HISTORY_PREFIX) && (!kind || value?.kind === kind))
    .map(([key, { value }]) => ({ ...value, key })).sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 30);
}
