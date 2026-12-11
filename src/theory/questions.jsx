import React, { useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Maximize2, X } from 'lucide-react';
import { QUESTIONS, SOURCES, topicFor } from './bank.js';

function QuestionFigure({ question, number }) {
  const dialog = useRef(null);
  const path = import.meta.env.BASE_URL + 'theory/csgt-2025/' + question.id + '.webp';
  const alt = 'Hình minh họa của câu ' + number;
  return <div className="question-figure">
    <button type="button" className="figure-preview" onClick={() => dialog.current.showModal()} aria-label="Phóng to hình minh họa">
      <img key={path} src={path} alt={alt} />
      <span><Maximize2 size={14} /> Phóng to</span>
    </button>
    <dialog ref={dialog} className="theory-dialog figure-dialog" aria-label={alt} onClick={event => {
      if (event.target === dialog.current) dialog.current.close();
    }}>
      <div className="dialog-heading">
        <h2>{alt}</h2>
        <form method="dialog"><button className="button button-light" aria-label="Đóng hình"><X size={18} /></button></form>
      </div>
      <img src={path} alt={alt} loading="lazy" />
    </dialog>
  </div>;
}

export function QuestionCard({ question, position, total, selected, onSelect, mode, onPrevious, onNext }) {
  const study = mode === 'study';
  const showAnswer = mode === 'review' || ((study || mode === 'immediate') && selected !== undefined);
  const correct = selected === question.answer;
  return <article className="question-card card">
    <div className="question-meta">
      <span className="question-counter">Câu {position + 1}<span> / {total}</span></span>
      {study && <span className="question-topic">{topicFor(question.id).label}</span>}
      {study && question.critical && <span className="critical-label"><CircleAlert size={14} /> Điểm liệt</span>}
    </div>
    <h2 className="question-prompt">{question.prompt}</h2>
    {question.figure && <QuestionFigure key={question.id} question={question} number={study ? question.id : position + 1} />}
    <fieldset className="question-options">
      <legend>{onSelect ? 'Chọn một đáp án' : 'Đáp án'}</legend>
      {question.options.map((option, i) => {
        const chosen = selected === i;
        const isCorrect = showAnswer && i === question.answer;
        const isWrong = showAnswer && chosen && !isCorrect;
        const className = 'answer' + (isCorrect ? ' answer-correct' : isWrong ? ' answer-wrong' : chosen ? ' answer-chosen' : '');
        const content = <>
          <span className="answer-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
          <span>{option}</span>
          {isCorrect && <span className="answer-status"><Check size={17} /> <span>Đáp án đúng</span></span>}
          {isWrong && <span className="answer-status"><X size={17} /> <span>Đã chọn</span></span>}
        </>;
        return onSelect
          ? <label key={i} className={className}>
            <input type="radio" name={'q-' + question.id} value={i} checked={chosen} onChange={() => onSelect(i)} />
            {content}
          </label>
          : <div key={i} className={className}>{content}</div>;
      })}
    </fieldset>
    {showAnswer && <p className={'answer-feedback ' + (correct ? 'feedback-ok' : 'feedback-error')} role="status">
      {correct ? <Check size={17} /> : <CircleAlert size={17} />}
      {correct ? 'Bạn đã trả lời đúng.' : selected === undefined ? 'Bạn chưa trả lời câu này.' : 'Bạn đã trả lời sai.'}
    </p>}
    <div className="question-footer">
      <button type="button" className="button button-light" onClick={onPrevious} disabled={!onPrevious}>
        <ArrowLeft size={16} /> Câu trước
      </button>
      {study && <a className="source-question" href={SOURCES.pdf + '#page=' + question.page} target="_blank" rel="noreferrer">
        Câu gốc {question.id}
      </a>}
      <button type="button" className="button button-light" onClick={onNext} disabled={!onNext}>
        Câu sau <ArrowRight size={16} />
      </button>
    </div>
  </article>;
}

export function QuestionGrid({ ids, current, onJump, answers, showCorrectness = false }) {
  return <div className="question-grid">
    {ids.map((id, i) => {
      const selected = answers[id] !== undefined;
      const correct = answers[id] === QUESTIONS[id - 1].answer;
      const answeredClass = !selected ? '' : showCorrectness
        ? (correct ? 'grid-correct' : 'grid-wrong') : 'grid-answered';
      const status = !selected ? 'chưa trả lời' : showCorrectness
        ? (correct ? 'trả lời đúng' : 'trả lời sai') : 'đã trả lời';
      return <button type="button" key={id} onClick={() => onJump(i)}
        className={answeredClass} aria-current={current === i ? 'step' : undefined}
        aria-label={'Câu ' + (i + 1) + ', ' + status}>{i + 1}</button>;
    })}
  </div>;
}
