import {newId} from '../uuid.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, ClipboardList,
  Clock3, FileCheck, GraduationCap, ListChecks, Search, Shuffle, X,
} from 'lucide-react';
import { BY_ID, CRITICAL, findQuestions, FIXED_DECKS, gradeExam, QUESTIONS, RULES, SOURCES, TOPICS } from './bank.js';
import { createAttempt, examTitle, readExams, remainingSeconds, updateExam } from './exams.js';
import { QuestionCard, QuestionGrid } from './questions.jsx';
import { useProgress } from '../account.jsx';
import { STUDY_PREFIX } from '../progress.js';
import { qualificationProgress } from '../qualification.js';
import './theory.css';

const TABS = [
  { id: 'study', label: 'Ôn 600 câu', icon: BookOpen },
  { id: 'fixed', label: 'Đề cố định', icon: ClipboardList },
  { id: 'random', label: 'Thi ngẫu nhiên', icon: Shuffle },
];

const FEEDBACK_MODES = [
  { id: 'immediate', label: 'Chấm từng câu', detail: 'Hiện đúng sai ngay khi chọn.' },
  { id: 'after-submit', label: 'Chấm cuối bài', detail: 'Trả lời đủ 30 câu rồi nộp bài để xem điểm.' },
];

function savedStudy(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).filter(([id, option]) =>
      BY_ID.has(Number(id)) && Number.isInteger(option) && option >= 0 && option < BY_ID.get(Number(id)).options.length))
    : {};
}

const formatTime = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');

function ExamMetrics() {
  return <dl className="exam-metrics">
    <div><dt>Số câu</dt><dd>{RULES.total}</dd></div>
    <div><dt>Thời gian</dt><dd>{RULES.seconds / 60} <small>phút</small></dd></div>
    <div><dt>Điểm đạt</dt><dd>{RULES.required}<small>/{RULES.total}</small></dd></div>
  </dl>;
}

function Study({ answers, onAnswer }) {
  const [filters, setFilters] = useState({ topic: 'all', query: '', wrongSnapshot: answers });
  const [index, setIndex] = useState(0);
  const { topic, query, wrongSnapshot } = filters;
  const questions = findQuestions(query, topic, topic === 'wrong' ? wrongSnapshot : answers);
  const current = questions[Math.min(index, questions.length - 1)];
  const answeredCount = Object.keys(answers).length;
  const wrongCount = Object.entries(answers).filter(([id, choice]) => BY_ID.get(Number(id)).answer !== choice).length;
  const filterOptions = [
    { id: 'all', label: 'Tất cả câu hỏi', count: QUESTIONS.length },
    { id: 'critical', label: 'Câu điểm liệt', count: CRITICAL.length },
    ...TOPICS.map(group => ({ ...group, count: group.last - group.first + 1 })),
    { id: 'wrong', label: 'Làm lại câu sai', count: wrongCount },
  ];

  function changeFilter(next) {
    setFilters(current => ({ ...current, ...next, wrongSnapshot: next.topic === 'wrong' ? answers : current.wrongSnapshot }));
    setIndex(0);
  }

  return <div className="theory-columns study-columns">
    <aside className="study-panel card">
      <div className="study-progress">
        <div><strong>Tiến độ ôn tập</strong><span><b>{answeredCount}</b>/{QUESTIONS.length}</span></div>
        <progress aria-label="Tiến độ ôn tập" max={QUESTIONS.length} value={answeredCount} />
      </div>
      <div className="study-filters">
        <label className="search-label" htmlFor="question-search"><Search size={17} /><span className="sr-only">Tìm câu hỏi</span></label>
        <input id="question-search" value={query} onChange={event => changeFilter({ query: event.target.value })}
          placeholder="Tìm theo số câu hoặc từ khóa" autoComplete="off" />
        {query && <button type="button" className="clear-search" onClick={() => changeFilter({ query: '' })} aria-label="Xóa tìm kiếm"><X size={16} /></button>}
      </div>
      <div className="mobile-topics">
        <label htmlFor="question-topic">Chủ đề</label>
        <select id="question-topic" value={topic} onChange={event => changeFilter({ topic: event.target.value })}>
          {filterOptions.map(group => <option key={group.id} value={group.id}>{group.label} ({group.count})</option>)}
        </select>
      </div>
      <div className="topic-list">
        <h2>Chủ đề</h2>
        {filterOptions.map(group => <button key={group.id} type="button" aria-pressed={topic === group.id}
          onClick={() => changeFilter({ topic: group.id })}>
          <span>{group.label}</span><small>{group.count}</small>
        </button>)}
      </div>
    </aside>
    {current ? <QuestionCard question={current} position={index} total={questions.length} mode="study"
      selected={answers[current.id]} onSelect={option => onAnswer(current.id, option)}
      onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
      onNext={index + 1 < questions.length ? () => setIndex(index + 1) : undefined} />
      : <div className="card empty-questions">
        {topic === 'wrong' && !query ? <Check size={26} /> : <Search size={26} />}
        <h2>{topic === 'wrong' && !query ? 'Chưa có câu sai để ôn lại' : 'Không tìm thấy câu hỏi'}</h2>
        <button className="button button-light" type="button" onClick={() => changeFilter({ topic: 'all', query: '' })}>Xem tất cả câu hỏi</button>
      </div>}
  </div>;
}

function FixedDecks({ results, feedback, onFeedback, onStart }) {
  return <section aria-labelledby="fixed-heading" className="fixed-section">
    <div className="section-heading">
      <div><h2 id="fixed-heading">20 đề luyện cố định</h2><p>Câu hỏi và thứ tự được giữ nguyên qua mỗi lần làm.</p></div>
      <span><FileCheck size={17} /> {Object.keys(results).length}/20 đề đã làm</span>
    </div>
    <fieldset className="grading-options">
      <legend>Cách chấm</legend>
      {FEEDBACK_MODES.map(mode => <label key={mode.id}>
        <input type="radio" name="fixed-feedback" value={mode.id} checked={feedback === mode.id}
          onChange={() => onFeedback(mode.id)} />
        <span><strong>{mode.label}</strong><small>{mode.detail}</small></span>
      </label>)}
    </fieldset>
    <div className="fixed-decks">
      {FIXED_DECKS.map(({ number }) => {
        const result = results[number];
        const label = String(number).padStart(2, '0');
        return <button type="button" key={number} className="card deck-card" onClick={() => onStart(number)}
          aria-label={'Làm đề ' + label}>
          <span className="deck-icon"><ClipboardList size={19} /></span>
          <strong>Đề {label}</strong>
          <small>{result ? <>Lần gần nhất · <b className={result.passed ? 'passed-ink' : 'failed-ink'}>{result.correct}/{RULES.total}</b></> : '30 câu · 20 phút'}</small>
          <ChevronRight className="deck-chevron" size={18} />
        </button>;
      })}
    </div>
  </section>;
}

function RandomDeck({ result, onStart }) {
  return <div className="theory-columns random-columns">
    <section className="random-card" aria-labelledby="random-heading">
      <div className="random-icon"><Shuffle size={27} /></div>
      <h2 id="random-heading">Thi thử đề ngẫu nhiên</h2>
      <p>Mỗi lượt lấy một đề mới theo cấu trúc hạng B. Kết quả hiện sau khi nộp bài hoặc hết giờ.</p>
      <button type="button" className="button theory-primary" onClick={() => onStart(null)}>
        Bắt đầu thi thử <ArrowRight size={18} />
      </button>
      {result && <p className="random-last">Lần gần nhất · {result.correct}/{RULES.total} · {result.passed ? 'Đạt' : 'Chưa đạt'}</p>}
    </section>
    <section className="card exam-rules">
      <h2><ListChecks size={19} /> Cấu trúc đề hạng B</h2>
      <ExamMetrics />
      <p className="rule-important"><CircleAlert size={19} /> Trả lời đúng câu điểm liệt để đạt.</p>
      <ul>
        {TOPICS.map(topic => <li key={topic.id}><span>{topic.label}</span><b>{topic.examCount} câu</b></li>)}
        <li><span>Câu điểm liệt</span><b>1 câu</b></li>
      </ul>
    </section>
  </div>;
}

function ConfirmDialog({ kind, unanswered, onCancel, onConfirm }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  const submitting = kind === 'submit';
  return <dialog ref={ref} className="theory-dialog" aria-labelledby="exam-confirm-title" onCancel={onCancel}>
    <h2 id="exam-confirm-title">{submitting ? 'Nộp bài thi thử' : 'Bắt đầu một đề khác'}</h2>
    <p>{submitting ? (unanswered ? 'Bạn còn ' + unanswered + ' câu chưa trả lời.' : 'Bạn đã trả lời đủ 30 câu.')
      : 'Bài đang làm sẽ được thay bằng đề bạn vừa chọn.'}</p>
    <div className="dialog-actions">
      <button type="button" className="button button-light" onClick={onCancel} autoFocus>Quay lại</button>
      <button type="button" className="button theory-primary" onClick={onConfirm}>{submitting ? 'Nộp bài' : 'Bắt đầu đề mới'}</button>
    </div>
  </dialog>;
}

function Exam({ attempt, now, dispatch, onExit, onRestart, qualification = false }) {
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all');
  const finished = attempt.submittedAt !== null;
  const immediate = attempt.feedback === 'immediate';
  const expired = finished && attempt.submittedAt === attempt.deadline;
  const seconds = remainingSeconds(attempt, now);
  const result = finished ? gradeExam(attempt.ids, attempt.answers) : null;
  const answered = Object.keys(attempt.answers).length;
  const unanswered = attempt.ids.length - answered;
  const reviewPositions = attempt.ids.map((id, i) => i).filter(i => {
    const id = attempt.ids[i];
    return reviewFilter === 'all' || attempt.answers[id] !== BY_ID.get(id).answer;
  });
  const index = attempt.position;
  const question = BY_ID.get(attempt.ids[index]);
  const selected = attempt.answers[question.id];
  const canSelect = !finished && (!immediate || selected === undefined);
  const canSubmit = immediate || unanswered === 0;
  const navIndex = reviewPositions.indexOf(index);
  const send = (type, payload = {}) => dispatch({ type, key: attempt.key, now: Date.now(), ...payload });
  const jump = position => send('position', { position });

  return <section aria-label={examTitle(attempt.fixedNumber)} className="exam-session">
    <div className="exam-session-bar">
      <button type="button" className="button button-light" onClick={onExit}><ArrowLeft size={16} /> {qualification ? 'Kỳ sát hạch' : attempt.fixedNumber ? 'Danh sách đề' : 'Thi ngẫu nhiên'}</button>
      <div className="exam-session-title">
        <strong>{qualification ? 'Lý thuyết · ' + qualification.title : examTitle(attempt.fixedNumber)}</strong>
        {attempt.fixedNumber && <span>{immediate ? 'Chấm từng câu' : 'Chấm cuối bài'}</span>}
      </div>
      {finished && qualification && result.passed ? <a className="button theory-primary" href={qualification.home}>Xem tiến độ <ArrowRight size={16} /></a>
        : finished ? <button type="button" className="button theory-primary" onClick={() => onRestart(attempt.fixedNumber, attempt.feedback)}>
        {attempt.fixedNumber ? 'Làm lại đề' : 'Tạo đề mới'}
      </button> : <span className={'exam-clock' + (seconds <= 60 ? ' clock-low' : '')}>
        <Clock3 size={18} /><time aria-label="Thời gian còn lại">{formatTime(seconds)}</time>
      </span>}
    </div>

    {finished && <div className={'result-banner ' + (result.passed ? 'result-pass' : 'result-fail')} role="status">
      <span className="result-icon">{result.passed ? <Check size={25} /> : <CircleAlert size={25} />}</span>
      <div>
        <h2>{result.passed ? 'Đạt' : 'Chưa đạt'} {qualification ? 'phần lý thuyết' : 'bài thi thử'}</h2>
        <p>{expired && 'Hết giờ, bài đã tự nộp. '}{result.criticalMiss ? 'Câu điểm liệt chưa đúng. ' : ''}
          {unanswered ? 'Bỏ trống ' + unanswered + ' câu.' : 'Đã trả lời cả 30 câu.'}</p>
      </div>
      <strong>{result.correct}<small>/{RULES.total}</small></strong>
    </div>}

    <div className="theory-columns exam-columns">
      <QuestionCard question={question} position={index} total={attempt.ids.length}
        mode={finished ? 'review' : immediate ? 'immediate' : 'exam'}
        selected={selected} onSelect={canSelect ? option => send('answer', { option }) : undefined}
        onPrevious={navIndex > 0 ? () => jump(reviewPositions[navIndex - 1]) : undefined}
        onNext={navIndex + 1 < reviewPositions.length ? () => jump(reviewPositions[navIndex + 1]) : undefined} />
      <aside className="card exam-navigator">
        <h2>{finished ? 'Xem lại bài' : 'Câu hỏi trong đề'}</h2>
        <p>{answered}/{attempt.ids.length} câu đã trả lời</p>
        <progress aria-label="Số câu đã trả lời" max={attempt.ids.length} value={answered} />
        <QuestionGrid ids={attempt.ids} current={index} onJump={position => {
          setReviewFilter('all');
          jump(position);
        }} answers={attempt.answers} showCorrectness={finished || immediate} />
        {finished ? <button className="button button-light review-wrong" type="button" disabled={result.correct === attempt.ids.length}
          aria-pressed={reviewFilter === 'wrong'} onClick={() => {
            if (reviewFilter === 'wrong') setReviewFilter('all');
            else {
              setReviewFilter('wrong');
              jump(attempt.ids.findIndex(id => attempt.answers[id] !== BY_ID.get(id).answer));
            }
          }}> {reviewFilter === 'wrong' ? 'Xem tất cả câu' : 'Xem câu sai và bỏ trống'}</button>
          : <>
            <button className="button theory-primary submit-exam" type="button" disabled={!canSubmit}
              onClick={() => setConfirmSubmit(true)}>Nộp bài <FileCheck size={17} /></button>
            {!canSubmit && <p>Trả lời đủ {attempt.ids.length} câu để nộp bài.</p>}
          </>}
      </aside>
    </div>

    {confirmSubmit && !finished && <ConfirmDialog kind="submit" unanswered={unanswered}
      onCancel={() => setConfirmSubmit(false)} onConfirm={() => {
        setConfirmSubmit(false);
        send('submit');
      }} />}
  </section>;
}

export default function Theory({ qualification = false }) {
  const { store, records } = useProgress();
  const study = useMemo(() => savedStudy(Object.fromEntries(Object.entries(records).filter(([key]) => key.startsWith(STUDY_PREFIX))
    .map(([key, { value }]) => [key.slice(STUDY_PREFIX.length), value]))), [records]);
  const exams = useMemo(() => readExams(records, qualification), [records, qualification]);
  const [tab, setTab] = useState('study');
  const [feedback, setFeedback] = useState('after-submit');
  const [inExam, setInExam] = useState(false);
  const [replacement, setReplacement] = useState(null);
  const [now, setNow] = useState(Date.now);
  const attempt = exams.attempt;
  const pending = attempt && attempt.submittedAt === null;

  function dispatch(action) {
    updateExam(store, action, qualification);
  }

  useEffect(() => {
    if (!pending) return;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (time >= attempt.deadline) updateExam(store, { type: 'submit', key: attempt.key, now: time }, qualification);
    }
    tick();
    const interval = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [pending, attempt?.deadline, attempt?.key, store, qualification]);

  function openExam(fixedNumber) {
    setTab(fixedNumber ? 'fixed' : 'random');
    setInExam(true);
    window.scrollTo(0, 0);
  }

  function startNew(fixedNumber, feedbackMode) {
    const next = createAttempt(fixedNumber, Date.now(), feedbackMode);
    if (qualification) next.key = newId();
    setNow(next.startedAt);
    dispatch({ type: 'start', attempt: next });
    openExam(fixedNumber);
  }

  function start(fixedNumber, feedbackMode = 'after-submit') {
    if (!pending) startNew(fixedNumber, feedbackMode);
    else if (attempt.fixedNumber === fixedNumber && attempt.feedback === feedbackMode) openExam(fixedNumber);
    else setReplacement({ fixedNumber, feedbackMode });
  }

  if (qualification) {
    const achieved = qualificationProgress(records, qualification).stages[0].passed;
    const showAttempt = attempt && (pending || inExam || achieved);
    return <main className="shell theory-shell">
      {showAttempt ? <Exam key={attempt.key} attempt={attempt} now={now} dispatch={dispatch} qualification={qualification}
        onExit={() => { window.location.hash = qualification.home; }} onRestart={startNew} /> :
        <section className="card driving-gate">
          <h1>Lý thuyết · {qualification.title}</h1>
          <p>30 câu trong 20 phút. Cần đúng ít nhất {RULES.required} câu và trả lời đúng câu điểm liệt.</p>
          <div className="account-actions">
            {!achieved && <button className="button theory-primary" type="button" onClick={() => startNew(null, 'after-submit')}>
              {attempt ? 'Thi lại lý thuyết' : 'Bắt đầu thi lý thuyết'}
            </button>}
            <a className="button button-light" href={qualification.home}>Về kỳ sát hạch</a>
          </div>
        </section>}
    </main>;
  }

  return <main className="shell theory-shell">
    <div className="theory-intro">
      <div>
        <div className="breadcrumb"><GraduationCap size={17} /> Ôn sát hạch <ChevronRight size={14} /> Hạng B</div>
        <h1>Ôn lý thuyết lái xe<span>.</span></h1>
        <p>Học từng câu, luyện theo đề và thi thử trong 20 phút.</p>
      </div>
      {tab === 'study' && <div className="theory-bank-stat" aria-label="Ngân hàng 600 câu, gồm 60 câu điểm liệt">
        <div><BookOpen size={19} /><strong>600</strong><span>Câu hỏi CSGT</span></div>
        <div><CircleAlert size={19} /><strong>60</strong><span>Câu điểm liệt</span></div>
      </div>}
    </div>
    <nav className="theory-tabs" aria-label="Chế độ luyện lý thuyết">
      {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={id === tab} onClick={() => {
        setTab(id);
        setInExam(false);
      }}><Icon size={18} /> {label}</button>)}
    </nav>

    {inExam && attempt ? <Exam key={attempt.key} attempt={attempt} now={now} dispatch={dispatch}
      onExit={() => setInExam(false)} onRestart={startNew} /> : <>
      {attempt && <div className="resume-exam">
        {pending ? <Clock3 size={18} /> : <FileCheck size={18} />}
        <span>{examTitle(attempt.fixedNumber)} · {pending ? 'Còn ' + formatTime(remainingSeconds(attempt, now)) : 'Đã nộp bài'}</span>
        <button className="button button-light" type="button" onClick={() => openExam(attempt.fixedNumber)}>
          {pending ? 'Làm tiếp' : 'Xem kết quả'}
        </button>
      </div>}
      {tab === 'study' && <Study answers={study} onAnswer={(id, option) => store.save([[STUDY_PREFIX + id, option]])} />}
      {tab === 'fixed' && <FixedDecks results={exams.fixedResults} feedback={feedback}
        onFeedback={setFeedback} onStart={number => start(number, feedback)} />}
      {tab === 'random' && <RandomDeck result={exams.randomResult} onStart={start} />}
    </>}

    <footer className="theory-sources">
      <span>Bộ câu hỏi 2025 · Cấu trúc đề áp dụng đến 28/02/2027</span>
      <a href={SOURCES.bank} target="_blank" rel="noreferrer">Ngân hàng câu hỏi Cục CSGT</a>
      <a href={SOURCES.rules} target="_blank" rel="noreferrer">Công văn 2262/CSGT-P5</a>
    </footer>
    {replacement && <ConfirmDialog kind="replace" onCancel={() => setReplacement(null)} onConfirm={() => {
      startNew(replacement.fixedNumber, replacement.feedbackMode);
      setReplacement(null);
    }} />}
  </main>;
}
