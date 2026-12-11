import questions from './questions-2025.json' with { type: 'json' };
import { THEORY_VERSION } from '../progress.js';

export const RULES = Object.freeze({
  version: THEORY_VERSION,
  total: 30,
  seconds: 20 * 60,
  required: 27,
});

export const SOURCES = {
  bank: 'https://xaydungchinhsach.chinhphu.vn/600-cau-hoi-dung-cho-sat-hach-lai-xe-co-gioi-duong-bo-119250513095211625.htm',
  rules: 'https://xaydungchinhsach.chinhphu.vn/huong-dan-su-dung-bo-600-cau-hoi-dung-de-sat-hach-lai-xe-co-gioi-duong-bo-119250513110514585.htm',
  pdf: 'https://taplai.app/tai-lieu/bo-600-cau-hoi-sat-hach-lai-xe-cuc-csgt.pdf',
};

export const TOPICS = [
  { id: 'rules', label: 'Quy tắc giao thông', first: 1, last: 180, examCount: 8 },
  { id: 'culture', label: 'Văn hóa và an toàn', first: 181, last: 205, examCount: 1 },
  { id: 'technique', label: 'Kỹ thuật lái xe', first: 206, last: 263, examCount: 1 },
  { id: 'mechanics', label: 'Cấu tạo và sửa chữa', first: 264, last: 300, examCount: 1 },
  { id: 'signs', label: 'Báo hiệu đường bộ', first: 301, last: 485, examCount: 9 },
  { id: 'situations', label: 'Sa hình và tình huống', first: 486, last: 600, examCount: 9 },
];

export const QUESTIONS = questions;
export const BY_ID = new Map(questions.map(question => [question.id, question]));
export const CRITICAL = questions.filter(question => question.critical);
export const topicFor = id => TOPICS.find(topic => id >= topic.first && id <= topic.last);

const pools = [
  ...TOPICS.map(topic => ({
    count: topic.examCount,
    ids: questions.filter(q => !q.critical && q.id >= topic.first && q.id <= topic.last).map(q => q.id),
  })),
  { count: 1, ids: CRITICAL.map(q => q.id) },
];

function shuffle(items, random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const target = Math.floor(random() * (i + 1));
    [result[i], result[target]] = [result[target], result[i]];
  }
  return result;
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const fixedPools = pools.map(({ count, ids }, i) => ({
  count, ids: shuffle(ids, seededRandom(2262 + i)),
}));

export const FIXED_DECKS = Array.from({ length: 20 }, (_, i) => ({
  number: i + 1,
  ids: shuffle(fixedPools.flatMap(({ count, ids }) =>
    Array.from({ length: count }, (_, j) => ids[(i * count + j) % ids.length])),
  seededRandom(60000 + i)),
}));

export function randomDeck(random = Math.random) {
  return shuffle(pools.flatMap(({ count, ids }) => shuffle(ids, random).slice(0, count)), random);
}

export function gradeExam(ids, answers) {
  let correct = 0;
  let answered = 0;
  let criticalMiss = null;
  for (const id of ids) {
    const question = BY_ID.get(id);
    const answer = answers[id];
    if (answer !== undefined) answered++;
    if (answer === question.answer) correct++;
    else if (question.critical) criticalMiss = id;
  }
  return { correct, answered, criticalMiss, passed: correct >= RULES.required && criticalMiss === null };
}

export function findQuestions(query, topic, latestAnswers) {
  const needle = searchable(query.trim());
  return questions.filter(question => {
    if (topic === 'critical' && !question.critical) return false;
    if (topic === 'wrong' && (latestAnswers[question.id] === undefined || latestAnswers[question.id] === question.answer)) return false;
    if (!['all', 'critical', 'wrong'].includes(topic) && topicFor(question.id).id !== topic) return false;
    if (/^\d+$/.test(needle)) return question.id === Number(needle);
    return !needle || searchable(question.prompt).includes(needle);
  });
}

function searchable(text) {
  return text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}
