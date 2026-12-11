import { BY_ID, FIXED_DECKS, gradeExam, randomDeck, RULES } from './bank.js';
import { ACTIVE_THEORY, HISTORY_PREFIX, THEORY_RESULT } from '../progress.js';
import { BASE_QUALIFICATION, qualificationProgress } from '../qualification.js';

export const EMPTY_EXAMS = { attempt: null, fixedResults: {}, randomResult: null };

export function createAttempt(fixedNumber, now = Date.now(), feedback = 'after-submit') {
  const preset = fixedNumber ? FIXED_DECKS[fixedNumber - 1] : null;
  return {
    key: String(now) + ':' + (fixedNumber ?? 'random'),
    fixedNumber,
    feedback: fixedNumber && feedback === 'immediate' ? 'immediate' : 'after-submit',
    ids: preset ? preset.ids : randomDeck(),
    position: 0,
    answers: {},
    startedAt: now,
    deadline: now + RULES.seconds * 1000,
    rulesVersion: RULES.version,
    submittedAt: null,
  };
}

export function validExams(value) {
  if (!value || typeof value !== 'object' || !value.fixedResults) return EMPTY_EXAMS;
  const attempt = value.attempt;
  if (attempt && (attempt.rulesVersion !== RULES.version || !Array.isArray(attempt.ids)
    || attempt.ids.length !== RULES.total || new Set(attempt.ids).size !== RULES.total
    || !attempt.ids.every(id => BY_ID.has(id)) || !Number.isFinite(attempt.deadline)
    || !Number.isInteger(attempt.position) || !attempt.ids[attempt.position] || !attempt.answers)) {
    return { ...value, attempt: null };
  }
  if (attempt && attempt.feedback !== 'after-submit' && !(attempt.fixedNumber && attempt.feedback === 'immediate')) {
    return { ...value, attempt: { ...attempt, feedback: 'after-submit' } };
  }
  return value;
}

export function applyExam(exams, action) {
  const attempt = exams.attempt;
  if (action.type === 'start') return { ...exams, attempt: action.attempt };
  if (!attempt || action.key !== attempt.key) return exams;
  if (action.type === 'position') {
    return { ...exams, attempt: { ...attempt, position: action.position } };
  }
  if (attempt.submittedAt !== null) return exams;
  const expired = action.now >= attempt.deadline;
  if (action.type === 'submit' && !expired && attempt.feedback !== 'immediate'
    && !attempt.ids.every(id => attempt.answers[id] !== undefined)) return exams;
  if (action.type === 'submit' || expired) {
    const submittedAt = Math.min(action.now, attempt.deadline);
    const { correct, passed } = gradeExam(attempt.ids, attempt.answers);
    const result = { correct, passed };
    return {
      attempt: { ...attempt, submittedAt },
      fixedResults: attempt.fixedNumber ? { ...exams.fixedResults, [attempt.fixedNumber]: result } : exams.fixedResults,
      randomResult: attempt.fixedNumber ? exams.randomResult : result,
    };
  }
  if (action.type === 'answer') {
    const id = attempt.ids[attempt.position];
    if (attempt.feedback === 'immediate' && attempt.answers[id] !== undefined) return exams;
    return { ...exams, attempt: { ...attempt, answers: { ...attempt.answers, [id]: action.option } } };
  }
  return exams;
}

export function remainingSeconds(attempt, now) {
  return Math.max(0, Math.ceil((attempt.deadline - now) / 1000));
}

export const examTitle = number => number ? 'Đề cố định ' + String(number).padStart(2, '0') : 'Đề ngẫu nhiên';

const qualificationTrack = qualification => qualification === true ? BASE_QUALIFICATION : qualification;
const attemptKey = track => track ? ACTIVE_THEORY + ':' + track.id : ACTIVE_THEORY;

export function readExams(records, qualification) {
  if (qualification) return validExams({ ...EMPTY_EXAMS, attempt: records[attemptKey(qualificationTrack(qualification))]?.value ?? null });
  const fixedResults = {};
  for (const { number } of FIXED_DECKS) {
    const result = records[THEORY_RESULT + number]?.value;
    if (result) fixedResults[number] = result;
  }
  return validExams({ ...EMPTY_EXAMS, attempt: records[ACTIVE_THEORY]?.value ?? null,
    fixedResults, randomResult: records[THEORY_RESULT + 'random']?.value ?? null });
}

export function updateExam(store, action, qualification) {
  const records = store.getSnapshot();
  const track = qualificationTrack(qualification);
  if (track && action.type === 'start' && qualificationProgress(records, track).stages[0].passed) return;
  const current = readExams(records, qualification);
  const next = applyExam(current, action);
  if (next === current) return;
  const entries = [[attemptKey(track), next.attempt]];
  if (next.attempt.submittedAt !== null && current.attempt?.submittedAt === null) {
    const { fixedNumber, submittedAt } = next.attempt;
    const result = fixedNumber ? next.fixedResults[fixedNumber] : next.randomResult;
    const entry = { kind: 'theory', date: new Date(submittedAt).toISOString(),
      title: track ? 'Lý thuyết · ' + track.title : examTitle(fixedNumber),
      points: result.correct, total: RULES.total, passed: result.passed };
    if (track) {
      entry.qualification = track.id;
      entries.push([HISTORY_PREFIX + track.id + ':theory:' + next.attempt.key, entry]);
    } else entries.push([THEORY_RESULT + (fixedNumber ?? 'random'), result],
      [HISTORY_PREFIX + 'theory:' + next.attempt.key, entry]);
  }
  store.save(entries);
}
